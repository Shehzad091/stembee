import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { adminClient, anonClient, createUser, deleteCreatedUsers, sqlAsOwner, type TestUser } from "./helpers";

const service = () => adminClient();

/** A valid slot: `daysAhead` days from now at the given UTC time. */
const slot = (daysAhead: number, time: string) => {
  const date = new Date(Date.now() + daysAhead * 86_400_000).toISOString().slice(0, 10);
  return `${date}T${time}:00.000Z`;
};

let parentA: TestUser;
let parentB: TestUser;
let admin: TestUser;
const tag = `trial-${Date.now()}`;
const email = (name: string) => `${name}-${tag}@example.com`;

const book = (client: SupabaseClient, who: string, slotStart: string, extra: Record<string, unknown> = {}) =>
  client.rpc("book_trial", {
    p_parent_name: "Test Parent",
    p_email: who,
    p_phone: "+92 300 0000000",
    p_slot_start: slotStart,
    p_child_grade: "Grade 4",
    p_time_zone: "Asia/Karachi",
    ...extra,
  });

beforeAll(async () => {
  parentA = await createUser("parent-a");
  parentB = await createUser("parent-b");
  admin = await createUser("admin", ["admin"]);
});

afterAll(async () => {
  await service().from("trial_bookings").delete().like("email", `%${tag}%`);
  await service().from("trial_bookings").delete().in("email", [parentA.email, parentB.email]);
  await deleteCreatedUsers();
});

describe("booking a trial class", () => {
  it("lets a guest book a valid slot", async () => {
    const { data, error } = await book(anonClient(), email("guest"), slot(1, "14:00"));
    expect(error).toBeNull();
    expect((data as { id: string }).id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("books exactly 3 of 10 simultaneous requests for one slot", async () => {
    const results = await Promise.all(
      Array.from({ length: 10 }, (_, i) => book(anonClient(), email(`race${i}`), slot(1, "15:00"))),
    );
    expect(results.filter((r) => r.error === null)).toHaveLength(3);
    expect(results.filter((r) => /fully booked/i.test(r.error?.message ?? ""))).toHaveLength(7);
  });

  it("holds the capacity even against the service role", async () => {
    const { error } = await service().from("trial_bookings").insert({
      parent_name: "Forced",
      email: email("forced"),
      phone: "1",
      slot_start: slot(1, "15:00"),
    });
    expect(error?.message).toMatch(/fully booked/i);
  });

  it("refuses a direct insert from the browser, logged in or not", async () => {
    const row = { parent_name: "Direct", email: email("direct"), phone: "1", slot_start: slot(1, "16:00") };
    const asVisitor = await anonClient().from("trial_bookings").insert(row);
    const asParent = await parentA.client.from("trial_bookings").insert(row);
    expect(asVisitor.error).not.toBeNull();
    expect(asParent.error).not.toBeNull();
  });

  it("refuses a time that is not a trial slot", async () => {
    const { error } = await book(anonClient(), email("odd"), slot(1, "14:10"));
    expect(error?.message).toMatch(/not a trial class slot/i);
  });

  it("refuses a slot in the past, too soon, or too far ahead", async () => {
    const past = await book(anonClient(), email("past"), slot(-1, "14:00"));
    const far = await book(anonClient(), email("far"), slot(10, "14:00"));
    expect(past.error?.message).toMatch(/too soon/i);
    expect(far.error?.message).toMatch(/too far ahead/i);
  });

  it("refuses an invalid email address", async () => {
    const { error } = await book(anonClient(), "not-an-email", slot(1, "16:00"));
    expect(error).not.toBeNull();
  });

  it("stops one email address piling up bookings", async () => {
    const who = email("greedy");
    expect((await book(anonClient(), who, slot(1, "16:00"))).error).toBeNull();
    expect((await book(anonClient(), who, slot(1, "16:30"))).error).toBeNull();
    const third = await book(anonClient(), who, slot(1, "17:00"));
    expect(third.error?.message).toMatch(/already have trial classes/i);
  });
});

describe("slot availability", () => {
  it("gives counts per slot and no personal data", async () => {
    const { data, error } = await anonClient().rpc("trial_slot_availability");
    expect(error).toBeNull();

    const full = (data as { slot_start: string; booked: number; capacity: number }[]).find(
      (row) => new Date(row.slot_start).toISOString() === slot(1, "15:00"),
    );
    expect(full).toMatchObject({ booked: 3, capacity: 3 });
    expect(Object.keys(full!).sort()).toEqual(["booked", "capacity", "slot_start"]);
  });

  it("lets the booking page read the slot settings, but only an admin change them", async () => {
    const read = await anonClient().from("trial_settings").select("slot_capacity, min_notice_hours").single();
    expect(read.data).toEqual({ slot_capacity: 3, min_notice_hours: 3 });

    await parentA.client.from("trial_settings").update({ slot_capacity: 99 }).eq("id", true);
    const check = await service().from("trial_settings").select("slot_capacity").single();
    expect(check.data!.slot_capacity).toBe(3);
  });
});

describe("who can read bookings", () => {
  beforeAll(async () => {
    expect((await book(parentA.client, parentA.email, slot(2, "13:00"))).error).toBeNull();
    expect((await book(parentB.client, parentB.email, slot(2, "13:00"))).error).toBeNull();
  });

  it("shows a parent only their own bookings", async () => {
    const { data, error } = await parentA.client.from("trial_bookings").select("email");
    expect(error).toBeNull();
    expect(data).toEqual([{ email: parentA.email }]);
  });

  it("shows nothing to a visitor, which the old table did not guarantee", async () => {
    const { data } = await anonClient().from("trial_bookings").select("id");
    expect(data ?? []).toEqual([]);
  });

  it("does not let a parent change or delete a booking", async () => {
    await parentA.client.from("trial_bookings").update({ status: "cancelled" }).eq("email", parentB.email);
    await parentA.client.from("trial_bookings").delete().eq("email", parentB.email);
    const check = await service().from("trial_bookings").select("status").eq("email", parentB.email).single();
    expect(check.data!.status).toBe("booked");
  });

  it("lets an admin see and update every booking", async () => {
    const all = await admin.client.from("trial_bookings").select("id").in("email", [parentA.email, parentB.email]);
    expect(all.data).toHaveLength(2);

    const update = await admin.client.from("trial_bookings").update({ status: "attended" }).eq("email", parentB.email);
    expect(update.error).toBeNull();
  });

  it("attaches a guest's booking to their account once they sign up with that email", async () => {
    const newcomer = await createUser("newcomer");
    expect((await book(anonClient(), newcomer.email, slot(2, "13:30"))).error).toBeNull();

    const claimed = await newcomer.client.rpc("claim_guest_records");
    expect(claimed.data).toBe(1);

    const mine = await newcomer.client.from("trial_bookings").select("email");
    expect(mine.data).toEqual([{ email: newcomer.email }]);
    await service().from("trial_bookings").delete().eq("email", newcomer.email);
  });
});

describe("importing bookings from the old table", () => {
  it("copies readable rows, skips unreadable ones, and keeps the old table closed", async () => {
    await sqlAsOwner(`
      create table public.trial_bookings_legacy (
        id text primary key, name text, email text, phone text, grade text,
        date text, time_slot text, time_zone text, zoom_link text, created_at timestamptz
      );
      alter table public.trial_bookings_legacy enable row level security;
      revoke all on public.trial_bookings_legacy from anon, authenticated;
      insert into public.trial_bookings_legacy values
        ('bk-1', 'Old One', 'OLD1-${tag}@example.com', '1', 'Grade 3', '2026-05-20T00:00:00.000Z', '14:30', 'Asia/Karachi', null, '2026-05-10T10:00:00Z'),
        ('bk-2', 'Old Two', 'old2-${tag}@example.com', '2', 'Grade 4', 'Wed May 20 2026', '15:00 - 15:30', null, null, null),
        ('bk-3', 'Broken', 'old3-${tag}@example.com', '3', 'Grade 5', 'not a date', 'whenever', null, null, null);
    `);

    try {
      const [counts] = await sqlAsOwner<{ imported: number; skipped: number }>(
        "select * from private.import_legacy_trial_bookings()",
      );
      expect(counts).toEqual({ imported: 2, skipped: 1 });

      const rows = await service()
        .from("trial_bookings")
        .select("parent_name, email, slot_start, time_zone")
        .like("email", `old%-${tag}@example.com`)
        .order("parent_name");
      expect(rows.data).toEqual([
        { parent_name: "Old One", email: `old1-${tag}@example.com`, slot_start: "2026-05-20T14:30:00+00:00", time_zone: "Asia/Karachi" },
        { parent_name: "Old Two", email: `old2-${tag}@example.com`, slot_start: "2026-05-20T15:00:00+00:00", time_zone: "UTC" },
      ]);

      const legacy = await anonClient().from("trial_bookings_legacy").select("id");
      expect(legacy.data ?? []).toEqual([]);
    } finally {
      await sqlAsOwner("drop table public.trial_bookings_legacy");
    }
  });
});
