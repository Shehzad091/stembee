import http from "node:http";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { adminClient, anonClient, callFunction, createUser, deleteCreatedUsers, type TestUser } from "./helpers";

// A stand-in for the email provider. The local edge functions are configured
// (supabase/functions/.env) to post here instead of to Resend, so these tests
// see exactly what would have been sent and no real email leaves the machine.
type Sent = { to: string[]; subject: string; html: string; text: string; from: string };
const outbox: Sent[] = [];
let failNext = false;
const provider = http.createServer((req, res) => {
  let raw = "";
  req.on("data", (chunk) => (raw += chunk));
  req.on("end", () => {
    if (failNext) {
      failNext = false;
      res.writeHead(500).end("{}");
      return;
    }
    outbox.push(JSON.parse(raw));
    res.writeHead(200, { "Content-Type": "application/json" }).end('{"id":"test"}');
  });
});

const service = () => adminClient();
const tag = `notify-${Date.now()}`;
// Two days ahead, so these never compete with the slots tests/db/trial-bookings.test.ts fills.
const slot = (time: string) => `${new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10)}T${time}:00.000Z`;

let parent: TestUser;
let admin: TestUser;
let teacher: TestUser;
let workshopId: string;
const cleanup: (() => Promise<unknown>)[] = [];

beforeAll(async () => {
  await new Promise<void>((resolve) => provider.listen(54399, "0.0.0.0", resolve));
  parent = await createUser("parent");
  admin = await createUser("admin", ["admin"]);
  teacher = await createUser("teacher", ["instructor"]);

  const workshop = await service()
    .from("workshops")
    .insert({ slug: tag, title: "Robots <b>101</b>", starts_at: new Date(Date.now() + 5 * 86_400_000).toISOString(), seat_limit: 1, status: "published" })
    .select("id")
    .single();
  workshopId = workshop.data!.id;
});

beforeEach(() => {
  outbox.length = 0;
});

afterAll(async () => {
  for (const step of cleanup.reverse()) await step();
  await service().from("workshop_registrations").delete().eq("workshop_id", workshopId);
  await service().from("workshops").delete().eq("id", workshopId);
  await service().from("trial_bookings").delete().like("email", `%${tag}%`);
  await deleteCreatedUsers();
  await new Promise((resolve) => provider.close(resolve));
});

const bookTrial = async (who: string, time: string) => {
  const { data, error } = await anonClient().rpc("book_trial", {
    p_parent_name: "Sara <script>alert(1)</script>",
    p_email: who,
    p_phone: "1",
    p_slot_start: slot(time),
    p_time_zone: "Asia/Karachi",
  });
  if (error) throw new Error(error.message);
  return (data as { id: string }).id;
};

describe("notify: trial booking", () => {
  it("emails the parent and the admin, with the class time in the parent's time zone", async () => {
    const who = `sara-${tag}@example.com`;
    const id = await bookTrial(who, "14:00");

    const result = await callFunction("notify", { kind: "trial_booking", id });
    expect(result).toEqual({ status: 200, body: { sent: true } });

    expect(outbox.map((m) => m.to)).toEqual([[who], ["admin@test.stembee.local"]]);
    const [toParent, toAdmin] = outbox;
    expect(toParent.subject).toBe("Your STEMbee trial class is booked");
    expect(toParent.text).toContain("7:00 PM (Asia/Karachi)"); // 14:00 UTC
    expect(toParent.text).toContain("https://zoom.example/j/test");
    expect(toParent.from).toBe("STEMbee <noreply@test.stembee.local>");
    expect(toAdmin.subject).toBe("[STEMbee admin] Your STEMbee trial class is booked");
  });

  it("escapes what the parent typed, so it cannot inject HTML into the email", async () => {
    const id = await bookTrial(`xss-${tag}@example.com`, "14:30");
    await callFunction("notify", { kind: "trial_booking", id });
    expect(outbox[0].html).toContain("Sara &lt;script&gt;alert(1)&lt;/script&gt;");
    expect(outbox[0].html).not.toContain("<script>");
  });

  it("sends only once, however many times it is called", async () => {
    const id = await bookTrial(`once-${tag}@example.com`, "15:00");
    const results = await Promise.all(
      Array.from({ length: 5 }, () => callFunction("notify", { kind: "trial_booking", id })),
    );
    expect(results.filter((r) => r.body.sent === true)).toHaveLength(1);

    const again = await callFunction("notify", { kind: "trial_booking", id });
    expect(again.body).toEqual({ sent: false, reason: "Nothing to send" });
    expect(outbox.filter((m) => m.to[0].startsWith("once-"))).toHaveLength(1);
  });

  it("can be retried if the email provider fails", async () => {
    const who = `retry-${tag}@example.com`;
    const id = await bookTrial(who, "15:30");

    failNext = true;
    const failed = await callFunction("notify", { kind: "trial_booking", id });
    expect(failed.status).toBe(502);
    expect(outbox).toHaveLength(0);

    const retried = await callFunction("notify", { kind: "trial_booking", id });
    expect(retried.body).toEqual({ sent: true });
    expect(outbox[0].to).toEqual([who]);
  });

  it("answers the same for an unknown record, and rejects a malformed request", async () => {
    const unknown = await callFunction("notify", { kind: "trial_booking", id: "00000000-0000-4000-8000-000000000000" });
    expect(unknown.body).toEqual({ sent: false, reason: "Nothing to send" });

    const badKind = await callFunction("notify", { kind: "profiles", id: "00000000-0000-4000-8000-000000000000" });
    const badId = await callFunction("notify", { kind: "trial_booking", id: "1 or 1=1" });
    expect(badKind.status).toBe(400);
    expect(badId.status).toBe(400);
    expect(outbox).toHaveLength(0);
  });
});

describe("notify: workshop registration", () => {
  const register = async (student: string, who: string) => {
    const { data, error } = await anonClient().rpc("register_for_workshop", {
      p_workshop_id: workshopId,
      p_student_name: student,
      p_guardian_name: "Guardian",
      p_guardian_email: who,
      p_guardian_consent: true,
    });
    if (error) throw new Error(error.message);
    return data as { id: string; status: string };
  };

  it("tells the parent whether the seat is confirmed or waitlisted", async () => {
    const first = await register("First", `first-${tag}@example.com`);
    const second = await register("Second", `second-${tag}@example.com`);

    await callFunction("notify", { kind: "workshop_registration", id: first.id });
    await callFunction("notify", { kind: "workshop_registration", id: second.id });

    const toParents = outbox.filter((m) => !m.subject.startsWith("[STEMbee admin]"));
    expect(toParents.map((m) => m.subject)).toEqual([
      "Your seat is confirmed: Robots <b>101</b>",
      "You are on the waiting list: Robots <b>101</b>",
    ]);
    expect(toParents[0].html).toContain("Robots &lt;b&gt;101&lt;/b&gt;");
    expect(toParents[0].text).toContain("Student: First");
  });
});

describe("notify: enrollment", () => {
  it("emails the parent when they request a place and again when it is approved", async () => {
    const child = (await parent.client.rpc("add_child", { p_full_name: "Ali" })).data as { id: string };
    const course = await service().from("courses").insert({ slug: `c-${tag}`, title: "Scratch Test", is_published: true }).select("id").single();
    const batch = await service()
      .from("batches")
      .insert({ course_id: course.data!.id, name: "Weekend", instructor_id: teacher.id, total_classes: 8, status: "open" })
      .select("id")
      .single();
    cleanup.push(async () => {
      await service().from("enrollments").delete().eq("batch_id", batch.data!.id);
      await service().from("batches").delete().eq("id", batch.data!.id);
      await service().from("courses").delete().eq("id", course.data!.id);
      await service().from("students").delete().eq("id", child.id);
    });

    const enrollment = await parent.client
      .from("enrollments")
      .insert({ student_id: child.id, batch_id: batch.data!.id, requested_by: parent.id })
      .select("id")
      .single();
    const id = enrollment.data!.id;

    // Approval email is refused while the request is still pending.
    const early = await callFunction("notify", { kind: "enrollment_activated", id });
    expect(early.body).toEqual({ sent: false, reason: "Nothing to send" });

    await callFunction("notify", { kind: "enrollment_requested", id });
    expect(outbox[0].to).toEqual([parent.email]);
    expect(outbox[0].subject).toBe("We received your enrollment request: Scratch Test");
    expect(outbox[0].text).toContain("Student: Ali");
    expect(outbox[0].text).toContain("Batch: Weekend");

    outbox.length = 0;
    await admin.client.from("enrollments").update({ status: "active" }).eq("id", id);
    const approved = await callFunction("notify", { kind: "enrollment_activated", id });
    expect(approved.body).toEqual({ sent: true });
    expect(outbox[0].to).toEqual([parent.email]);
    expect(outbox[0].subject).toBe("Enrollment confirmed: Scratch Test");
  });
});

describe("admin-invite-user", () => {
  const tokenOf = async (user: TestUser) => (await user.client.auth.getSession()).data.session!.access_token;
  const invite = { email: `invited-${tag}@test.stembee.local`, full_name: "New Teacher", role: "instructor" };

  it("rejects a caller who is not signed in", async () => {
    const result = await callFunction("admin-invite-user", invite);
    expect(result.status).toBe(401);
  });

  it("rejects a signed-in caller who is not an admin", async () => {
    const asParent = await callFunction("admin-invite-user", invite, await tokenOf(parent));
    const asTeacher = await callFunction("admin-invite-user", invite, await tokenOf(teacher));
    expect(asParent.status).toBe(403);
    expect(asTeacher.status).toBe(403);

    const { data } = await service().from("profiles").select("id").eq("email", invite.email);
    expect(data).toEqual([]);
  });

  it("rejects an unknown role", async () => {
    const result = await callFunction("admin-invite-user", { ...invite, role: "superuser" }, await tokenOf(admin));
    expect(result.status).toBe(400);
  });

  it("lets an admin invite an instructor, who gets that role and no other", async () => {
    const result = await callFunction("admin-invite-user", invite, await tokenOf(admin));
    expect(result.status).toBe(200);
    const userId = result.body.user_id as string;
    cleanup.push(() => service().auth.admin.deleteUser(userId));

    const roles = await service().from("user_roles").select("role, granted_by").eq("user_id", userId);
    expect(roles.data).toEqual([{ role: "instructor", granted_by: admin.id }]);

    const profile = await service().from("profiles").select("full_name, email").eq("id", userId).single();
    expect(profile.data).toEqual({ full_name: "New Teacher", email: invite.email });
  });
});

describe("notify: course access on STEMbee Learn", () => {
  it("emails the parent when they request a course, with payment instructions, and again when it is unlocked", async () => {
    const child = (await parent.client.rpc("add_child", { p_full_name: "Hamza Ali" })).data as { id: string };
    const course = await service()
      .from("courses")
      .insert({ slug: `learn-${tag}`, title: "Scratch at Home", is_published: true, is_self_paced: true, access_instructions: "Pay Rs 3,000 by JazzCash." })
      .select("id")
      .single();
    cleanup.push(async () => {
      await service().from("courses").delete().eq("id", course.data!.id);
      await service().from("students").delete().eq("id", child.id);
    });

    const request = await parent.client.rpc("request_course_access", { p_student_id: child.id, p_course_id: course.data!.id });
    const id = (request.data as { id: string }).id;

    const early = await callFunction("notify", { kind: "access_approved", id });
    expect(early.body).toEqual({ sent: false, reason: "Nothing to send" });

    const asked = await callFunction("notify", { kind: "access_requested", id });
    expect(asked.body).toEqual({ sent: true });
    expect(outbox[0].to).toEqual([parent.email]);
    expect(outbox[0].subject).toBe("We received your request: Scratch at Home");
    expect(outbox[0].text).toContain("How to pay: Pay Rs 3,000 by JazzCash.");
    expect(outbox[0].text).toContain(`/courses/learn-${tag}`);

    outbox.length = 0;
    await admin.client.from("course_access").update({ status: "active" }).eq("id", id);
    const unlocked = await callFunction("notify", { kind: "access_approved", id });
    expect(unlocked.body).toEqual({ sent: true });
    expect(outbox[0].subject).toBe("Scratch at Home is unlocked for Hamza");
    expect(outbox[0].text).toContain("Start learning:");

    const again = await callFunction("notify", { kind: "access_approved", id });
    expect(again.body).toEqual({ sent: false, reason: "Nothing to send" });
  });
});
