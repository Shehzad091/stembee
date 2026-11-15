import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { adminClient, anonClient, createUser, deleteCreatedUsers, sqlAsUser, type TestUser } from "./helpers";

const service = () => adminClient();
const hours = (n: number) => new Date(Date.now() + n * 3_600_000).toISOString();

let parentA: TestUser;
let parentB: TestUser;
let admin: TestUser;
let childA: string;
let childB: string;
const ids: Record<string, string> = {};

const must = async <T>(query: PromiseLike<{ data: T; error: { message: string } | null }>) => {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
};

const register = (
  client: SupabaseClient,
  workshop: string,
  student: string,
  email: string,
  extra: Record<string, unknown> = {},
) =>
  client.rpc("register_for_workshop", {
    p_workshop_id: ids[workshop],
    p_student_name: student,
    p_guardian_name: "Test Guardian",
    p_guardian_email: email,
    p_guardian_consent: true,
    p_student_age: 10,
    ...extra,
  });

const confirmedCount = async (workshop: string) => {
  const { count } = await service()
    .from("workshop_registrations")
    .select("id", { count: "exact", head: true })
    .eq("workshop_id", ids[workshop])
    .eq("status", "confirmed");
  return count;
};

beforeAll(async () => {
  parentA = await createUser("parent-a");
  parentB = await createUser("parent-b");
  admin = await createUser("admin", ["admin"]);
  childA = ((await must(parentA.client.rpc("add_child", { p_full_name: "Child A" }))) as { id: string }).id;
  childB = ((await must(parentB.client.rpc("add_child", { p_full_name: "Child B" }))) as { id: string }).id;

  const tag = Date.now();
  const base = { title: "Test Workshop", starts_at: hours(72), seat_limit: 5, status: "published" };
  const rows = await must(
    service()
      .from("workshops")
      .insert([
        { ...base, slug: `race-${tag}` },
        { ...base, slug: `small-${tag}`, seat_limit: 1 },
        { ...base, slug: `family-${tag}` },
        { ...base, slug: `closed-${tag}`, registration_closes_at: hours(-1) },
        { ...base, slug: `past-${tag}`, starts_at: hours(-24) },
        { ...base, slug: `draft-${tag}`, status: "draft" },
      ])
      .select("id, slug"),
  );
  for (const row of rows) ids[row.slug.split("-")[0]] = row.id;
});

afterAll(async () => {
  const all = Object.values(ids);
  await service().from("workshop_registrations").delete().in("workshop_id", all);
  await service().from("workshops").delete().in("id", all);
  await service().from("students").delete().in("id", [childA, childB]);
  await deleteCreatedUsers();
});

describe("public workshop listing", () => {
  it("shows a visitor published workshops but not drafts", async () => {
    const { data, error } = await anonClient().from("workshops").select("id").in("id", [ids.race, ids.draft]);
    expect(error).toBeNull();
    expect(data).toEqual([{ id: ids.race }]);
  });

  it("includes the workshop that is on the live site", async () => {
    const { data } = await anonClient()
      .from("workshops")
      .select("title, seat_limit, is_free")
      .eq("slug", "ai-ml-workshop-for-kids")
      .single();
    expect(data).toEqual({ title: "AI & Machine Learning for Kids", seat_limit: 5, is_free: true });
  });

  it("does not let a visitor or a parent change a workshop", async () => {
    const asVisitor = await anonClient().from("workshops").update({ seat_limit: 999 }).eq("id", ids.race);
    expect(asVisitor.error).not.toBeNull();
    await parentA.client.from("workshops").update({ seat_limit: 999 }).eq("id", ids.race);

    const check = await must(service().from("workshops").select("seat_limit").eq("id", ids.race).single());
    expect(check.seat_limit).toBe(5);
  });
});

describe("seat limit", () => {
  it("confirms exactly 5 of 20 simultaneous registrations for 5 seats", async () => {
    const results = await Promise.all(
      Array.from({ length: 20 }, (_, i) => register(anonClient(), "race", `Racer ${i}`, `racer${i}@example.com`)),
    );
    expect(results.every((r) => r.error === null)).toBe(true);

    const statuses = results.map((r) => (r.data as { status: string }).status);
    expect(statuses.filter((s) => s === "confirmed")).toHaveLength(5);
    expect(statuses.filter((s) => s === "waitlisted")).toHaveLength(15);
    expect(await confirmedCount("race")).toBe(5);
  });

  it("reports no seats left on the public page", async () => {
    const { data, error } = await anonClient().rpc("workshop_seats_left", { p_workshop_id: ids.race });
    expect(error).toBeNull();
    expect(data).toBe(0);
  });

  it("refuses a direct insert from the browser, logged in or not", async () => {
    const row = {
      workshop_id: ids.family,
      student_name: "Direct",
      guardian_name: "Direct",
      guardian_email: "direct@example.com",
      guardian_consent: true,
    };
    const asVisitor = await anonClient().from("workshop_registrations").insert(row);
    const asParent = await parentA.client.from("workshop_registrations").insert(row);
    expect(asVisitor.error).not.toBeNull();
    expect(asParent.error).not.toBeNull();
    expect(await confirmedCount("family")).toBe(0);
  });

  it("holds even against the service role and an admin promoting from the waitlist", async () => {
    const forced = await service().from("workshop_registrations").insert({
      workshop_id: ids.race,
      student_name: "Forced",
      guardian_name: "Forced",
      guardian_email: "forced@example.com",
      guardian_consent: true,
      status: "confirmed",
    });
    expect(forced.error?.message).toMatch(/full/i);

    const waiting = await must(
      service().from("workshop_registrations").select("id").eq("workshop_id", ids.race).eq("status", "waitlisted").limit(1).single(),
    );
    const promoted = await admin.client.from("workshop_registrations").update({ status: "confirmed" }).eq("id", waiting.id);
    expect(promoted.error?.message).toMatch(/full/i);
    expect(await confirmedCount("race")).toBe(5);
  });

  it("does not let the seat limit drop below the seats already taken", async () => {
    const { error } = await admin.client.from("workshops").update({ seat_limit: 3 }).eq("id", ids.race);
    expect(error?.message).toMatch(/seat limit/i);
  });

  it("frees a seat when a registration is cancelled, and an admin can then promote", async () => {
    const first = await register(parentA.client, "small", "Child A", parentA.email, { p_student_id: childA });
    const second = await register(parentB.client, "small", "Child B", parentB.email, { p_student_id: childB });
    expect((first.data as { status: string }).status).toBe("confirmed");
    expect((second.data as { status: string }).status).toBe("waitlisted");

    const cancel = await parentA.client.rpc("cancel_workshop_registration", {
      p_registration_id: (first.data as { id: string }).id,
    });
    expect(cancel.error).toBeNull();

    const seats = await anonClient().rpc("workshop_seats_left", { p_workshop_id: ids.small });
    expect(seats.data).toBe(1);

    const promote = await admin.client
      .from("workshop_registrations")
      .update({ status: "confirmed" })
      .eq("id", (second.data as { id: string }).id);
    expect(promote.error).toBeNull();
    expect(await confirmedCount("small")).toBe(1);
  });
});

describe("registration rules", () => {
  it("refuses the same child twice", async () => {
    const first = await register(anonClient(), "family", "Sam", "sam-parent@example.com");
    const again = await register(anonClient(), "family", " sam ", "SAM-PARENT@example.com");
    expect(first.error).toBeNull();
    expect(again.error?.message).toMatch(/already registered/i);
  });

  it("refuses registration without guardian consent", async () => {
    const { error } = await register(anonClient(), "family", "No Consent", "nc@example.com", { p_guardian_consent: false });
    expect(error?.message).toMatch(/consent/i);
  });

  it("refuses an invalid email address", async () => {
    const { error } = await register(anonClient(), "family", "Bad Email", "not-an-email");
    expect(error).not.toBeNull();
  });

  it("refuses registration after it has closed or the workshop has started", async () => {
    const closed = await register(anonClient(), "closed", "Late", "late@example.com");
    const past = await register(anonClient(), "past", "Late", "late@example.com");
    expect(closed.error?.message).toMatch(/closed/i);
    expect(past.error?.message).toMatch(/closed/i);
  });

  it("refuses registration for a workshop that is not published", async () => {
    const { error } = await register(anonClient(), "draft", "Early", "early@example.com");
    expect(error?.message).toMatch(/not found/i);
  });

  it("does not let a parent register another family's child", async () => {
    const { error } = await register(parentA.client, "family", "Child B", parentA.email, { p_student_id: childB });
    expect(error).not.toBeNull();
  });

  it("stops one email address flooding a workshop", async () => {
    for (let i = 0; i < 5; i++) {
      const ok = await register(anonClient(), "family", `Flood ${i}`, "flood@example.com");
      expect(ok.error).toBeNull();
    }
    const sixth = await register(anonClient(), "family", "Flood 6", "flood@example.com");
    expect(sixth.error?.message).toMatch(/limit/i);
  });
});

describe("who can read registrations", () => {
  it("shows a parent only their own", async () => {
    const { data, error } = await parentA.client.from("workshop_registrations").select("student_id, guardian_email");
    expect(error).toBeNull();
    expect(data).toEqual([{ student_id: childA, guardian_email: parentA.email }]);
  });

  it("gives a parent nothing when asking for another family's registration", async () => {
    const { data } = await parentA.client.from("workshop_registrations").select("id").eq("student_id", childB);
    expect(data).toEqual([]);
  });

  it("shows nothing to a visitor, including what they just registered", async () => {
    const { data } = await anonClient().from("workshop_registrations").select("id");
    expect(data ?? []).toEqual([]);
  });

  it("does not let a parent cancel or edit another family's registration", async () => {
    const theirs = await must(service().from("workshop_registrations").select("id").eq("student_id", childB).single());
    const cancel = await parentA.client.rpc("cancel_workshop_registration", { p_registration_id: theirs.id });
    expect(cancel.error).not.toBeNull();

    await parentA.client.from("workshop_registrations").update({ status: "cancelled" }).eq("id", theirs.id);
    const check = await must(service().from("workshop_registrations").select("status").eq("id", theirs.id).single());
    expect(check.status).toBe("confirmed");
  });

  it("lets an admin see every registration", async () => {
    const { data } = await admin.client.from("workshop_registrations").select("id").eq("workshop_id", ids.race);
    expect(data).toHaveLength(20);
  });
});

describe("claiming guest registrations after signing up", () => {
  it("attaches registrations made with the same confirmed email, and no one else's", async () => {
    const newcomer = await createUser("newcomer");
    await must(register(anonClient(), "family", "Guest Kid", newcomer.email));
    await must(register(anonClient(), "family", "Someone Else", "someone-else@example.com"));

    const before = await newcomer.client.from("workshop_registrations").select("id");
    expect(before.data).toEqual([]);

    const claimed = await newcomer.client.rpc("claim_guest_records");
    expect(claimed.error).toBeNull();
    expect(claimed.data).toBe(1);

    const after = await newcomer.client.from("workshop_registrations").select("student_name");
    expect(after.data).toEqual([{ student_name: "Guest Kid" }]);
  });

  it("claims nothing for an account whose email is not confirmed", async () => {
    const email = `unconfirmed-${Date.now()}@test.stembee.local`;
    await must(register(anonClient(), "family", "Unconfirmed Kid", email));

    const created = await service().auth.admin.createUser({ email, password: "Test-password-1!", email_confirm: false });
    const userId = created.data.user!.id;
    try {
      // An unconfirmed account cannot sign in, so call the function as that user in SQL.
      const [{ claimed }] = await sqlAsUser<{ claimed: number }>(userId, "select public.claim_guest_records() as claimed");
      expect(claimed).toBe(0);

      const rows = await must(service().from("workshop_registrations").select("user_id").eq("guardian_email", email));
      expect(rows).toEqual([{ user_id: null }]);
    } finally {
      await service().auth.admin.deleteUser(userId);
    }
  });
});
