import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { adminClient, anonClient, createUser, deleteCreatedUsers, type TestUser } from "./helpers";

const service = () => adminClient();
const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const everyDay = [0, 1, 2, 3, 4, 5, 6];

let parentA: TestUser;
let parentB: TestUser;
let admin: TestUser;
let teacher: TestUser;
let otherTeacher: TestUser;
let childA: string;
let childB: string;
let outsider: string; // parent B's second child, enrolled nowhere
let courseId: string;
let batch: string; // teacher's; sessions on the last 5 days
let otherBatch: string; // otherTeacher's; child B enrolled
let oldBatch: string; // teacher's; sessions a month ago
let futureBatch: string; // teacher's; sessions start in 10 days
let sessions: { id: string; session_number: number }[];

const must = async <T>(query: PromiseLike<{ data: T; error: { message: string } | null }>) => {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
};

const addChild = async (parent: TestUser, name: string) =>
  ((await must(parent.client.rpc("add_child", { p_full_name: name }))) as { id: string }).id;

const sessionsOf = async (batchId: string) =>
  must(service().from("class_sessions").select("id, session_number").eq("batch_id", batchId).order("session_number"));

beforeAll(async () => {
  parentA = await createUser("parent-a");
  parentB = await createUser("parent-b");
  admin = await createUser("admin", ["admin"]);
  teacher = await createUser("teacher", ["instructor"]);
  otherTeacher = await createUser("other-teacher", ["instructor"]);
  childA = await addChild(parentA, "Child A");
  childB = await addChild(parentB, "Child B");
  outsider = await addChild(parentB, "Outsider");

  const course = await must(
    service().from("courses").insert({ slug: `att-course-${Date.now()}`, title: "Attendance Course", is_published: true }).select("id").single(),
  );
  courseId = course.id;

  const schedule = { course_id: courseId, total_classes: 4, days_of_week: everyDay, start_time: "10:00", duration_minutes: 60, status: "running" };
  const batches = await must(
    service()
      .from("batches")
      .insert([
        { ...schedule, name: "Main", instructor_id: teacher.id, start_date: day(-5) },
        { ...schedule, name: "Other", instructor_id: otherTeacher.id, start_date: day(-5) },
        { ...schedule, name: "Old", instructor_id: teacher.id, start_date: day(-30) },
        { ...schedule, name: "Future", instructor_id: teacher.id, start_date: day(10) },
      ])
      .select("id, name"),
  );
  const byName = (name: string) => batches.find((b) => b.name === name)!.id;
  batch = byName("Main");
  otherBatch = byName("Other");
  oldBatch = byName("Old");
  futureBatch = byName("Future");

  await must(
    service().from("enrollments").insert([
      { student_id: childA, batch_id: batch, status: "active" },
      { student_id: childB, batch_id: otherBatch, status: "active" },
      { student_id: childA, batch_id: oldBatch, status: "active" },
      { student_id: childA, batch_id: futureBatch, status: "active" },
    ]).select("id"),
  );
});

afterAll(async () => {
  const ids = [batch, otherBatch, oldBatch, futureBatch];
  await service().from("enrollments").delete().in("batch_id", ids);
  await service().from("batches").delete().in("id", ids);
  await service().from("courses").delete().eq("id", courseId);
  await service().from("students").delete().in("id", [childA, childB, outsider]);
  await deleteCreatedUsers();
});

describe("generating sessions", () => {
  it("is refused for an instructor or a parent", async () => {
    const asTeacher = await teacher.client.rpc("generate_sessions", { p_batch_id: batch });
    const asParent = await parentA.client.rpc("generate_sessions", { p_batch_id: batch });
    expect(asTeacher.error).not.toBeNull();
    expect(asParent.error).not.toBeNull();
  });

  it("creates one session per class from the batch schedule", async () => {
    for (const id of [batch, otherBatch, oldBatch, futureBatch]) {
      const { data, error } = await admin.client.rpc("generate_sessions", { p_batch_id: id });
      expect(error).toBeNull();
      expect(data).toBe(4);
    }
    sessions = await sessionsOf(batch);
    expect(sessions.map((s) => s.session_number)).toEqual([1, 2, 3, 4]);
  });

  it("uses the batch's time zone for the class time", async () => {
    const first = await must(service().from("class_sessions").select("starts_at").eq("id", sessions[0].id).single());
    // 10:00 in Asia/Karachi is 05:00 UTC.
    expect(new Date(first.starts_at).toISOString()).toBe(`${day(-5)}T05:00:00.000Z`);
  });

  it("adds nothing when run again", async () => {
    const { data } = await admin.client.rpc("generate_sessions", { p_batch_id: batch });
    expect(data).toBe(0);
  });

  it("refuses a session beyond the batch's total number of classes", async () => {
    const { error } = await admin.client
      .from("class_sessions")
      .insert({ batch_id: batch, session_number: 5, starts_at: new Date().toISOString() });
    expect(error?.message).toMatch(/total number of classes/i);
  });
});

describe("who can see class sessions", () => {
  it("shows an enrolled family their batch's sessions only", async () => {
    const { data } = await parentA.client.from("class_sessions").select("batch_id");
    const seen = new Set(data!.map((row) => row.batch_id));
    expect(seen.has(batch)).toBe(true);
    expect(seen.has(otherBatch)).toBe(false);
  });

  it("shows an instructor only the sessions of batches they teach", async () => {
    const { data } = await otherTeacher.client.from("class_sessions").select("batch_id");
    expect(data!.length).toBe(4);
    expect(data!.every((row) => row.batch_id === otherBatch)).toBe(true);
  });

  it("shows nothing to a visitor who is not logged in", async () => {
    const { data } = await anonClient().from("class_sessions").select("id");
    expect(data ?? []).toEqual([]);
  });

  it("lets the instructor set a topic but not renumber the session", async () => {
    const topic = await teacher.client.from("class_sessions").update({ topic: "Loops" }).eq("id", sessions[0].id);
    expect(topic.error).toBeNull();

    const renumber = await teacher.client.from("class_sessions").update({ session_number: 4 }).eq("id", sessions[0].id);
    expect(renumber.error).not.toBeNull();
  });

  it("does not let a parent edit a session", async () => {
    await parentA.client.from("class_sessions").update({ topic: "Hacked" }).eq("id", sessions[0].id);
    const check = await must(service().from("class_sessions").select("topic").eq("id", sessions[0].id).single());
    expect(check.topic).toBe("Loops");
  });
});

describe("marking attendance", () => {
  it("lets the instructor mark their own class, and records who marked it", async () => {
    const { data, error } = await teacher.client
      .from("attendance")
      .insert({ session_id: sessions[0].id, student_id: childA, status: "present" })
      .select("status, marked_by")
      .single();
    expect(error).toBeNull();
    expect(data).toEqual({ status: "present", marked_by: teacher.id });
  });

  it("marks the session as held", async () => {
    const check = await must(service().from("class_sessions").select("status").eq("id", sessions[0].id).single());
    expect(check.status).toBe("held");
  });

  it("refuses a second record for the same student and session", async () => {
    const { error } = await teacher.client
      .from("attendance")
      .insert({ session_id: sessions[0].id, student_id: childA, status: "absent" });
    expect(error).not.toBeNull();
  });

  it("lets the instructor correct a record", async () => {
    await must(teacher.client.from("attendance").insert({ session_id: sessions[1].id, student_id: childA, status: "absent" }).select("id"));
    const { error } = await teacher.client
      .from("attendance")
      .update({ status: "late" })
      .eq("session_id", sessions[1].id)
      .eq("student_id", childA);
    expect(error).toBeNull();
  });

  it("refuses a student who is not enrolled in the batch", async () => {
    const { error } = await teacher.client
      .from("attendance")
      .insert({ session_id: sessions[2].id, student_id: outsider, status: "present" });
    expect(error?.message).toMatch(/not enrolled/i);
  });

  it("refuses an instructor marking another instructor's class", async () => {
    const theirs = await sessionsOf(otherBatch);
    const { error } = await teacher.client
      .from("attendance")
      .insert({ session_id: theirs[0].id, student_id: childB, status: "present" });
    expect(error).not.toBeNull();
  });

  it("does not let an instructor forge who marked a record", async () => {
    const { error } = await teacher.client
      .from("attendance")
      .insert({ session_id: sessions[2].id, student_id: childA, status: "absent", marked_by: otherTeacher.id });
    expect(error).not.toBeNull();
  });

  it("refuses a parent or a visitor writing attendance", async () => {
    const asParent = await parentA.client
      .from("attendance")
      .insert({ session_id: sessions[2].id, student_id: childA, status: "present" });
    const asVisitor = await anonClient()
      .from("attendance")
      .insert({ session_id: sessions[2].id, student_id: childA, status: "present" });
    expect(asParent.error).not.toBeNull();
    expect(asVisitor.error).not.toBeNull();

    await parentA.client.from("attendance").update({ status: "present" }).eq("student_id", childA);
    await parentA.client.from("attendance").delete().eq("student_id", childA);
    const check = await must(service().from("attendance").select("status").eq("student_id", childA).order("marked_at"));
    expect(check.map((row) => row.status).sort()).toEqual(["late", "present"]);
  });

  it("refuses an instructor marking a class that has not happened yet", async () => {
    const future = await sessionsOf(futureBatch);
    const { error } = await teacher.client
      .from("attendance")
      .insert({ session_id: future[0].id, student_id: childA, status: "present" });
    expect(error?.message).toMatch(/before the class/i);
  });

  it("locks a class for the instructor after 7 days, but not for an admin", async () => {
    const old = await sessionsOf(oldBatch);
    const asTeacher = await teacher.client
      .from("attendance")
      .insert({ session_id: old[0].id, student_id: childA, status: "present" });
    expect(asTeacher.error?.message).toMatch(/locked/i);

    const asAdmin = await admin.client
      .from("attendance")
      .insert({ session_id: old[0].id, student_id: childA, status: "present" });
    expect(asAdmin.error).toBeNull();
  });

  it("refuses attendance for a cancelled class", async () => {
    await must(service().from("class_sessions").update({ status: "cancelled" }).eq("id", sessions[3].id).select("id"));
    const { error } = await teacher.client
      .from("attendance")
      .insert({ session_id: sessions[3].id, student_id: childA, status: "present" });
    expect(error?.message).toMatch(/cancelled/i);
  });
});

describe("who can read attendance", () => {
  beforeAll(async () => {
    const theirs = await sessionsOf(otherBatch);
    await must(
      otherTeacher.client.from("attendance").insert({ session_id: theirs[0].id, student_id: childB, status: "present" }).select("id"),
    );
  });

  it("shows a parent only their own child's attendance", async () => {
    const { data, error } = await parentA.client.from("attendance").select("student_id");
    expect(error).toBeNull();
    expect(data!.length).toBeGreaterThan(0);
    expect(data!.every((row) => row.student_id === childA)).toBe(true);
  });

  it("gives a parent nothing when asking for another child's attendance", async () => {
    const { data } = await parentA.client.from("attendance").select("id").eq("student_id", childB);
    expect(data).toEqual([]);
  });

  it("shows an instructor only attendance from their own classes", async () => {
    const { data } = await otherTeacher.client.from("attendance").select("student_id");
    expect(data).toEqual([{ student_id: childB }]);
  });

  it("shows nothing to a visitor who is not logged in", async () => {
    const { data } = await anonClient().from("attendance").select("id");
    expect(data ?? []).toEqual([]);
  });
});

describe("class counts", () => {
  beforeAll(async () => {
    await must(teacher.client.from("attendance").insert({ session_id: sessions[2].id, student_id: childA, status: "absent" }).select("id"));
  });

  it("reports held, attended, late, absent and remaining for the child", async () => {
    // Sessions 1-3 held (present, late, absent); session 4 cancelled; 4 classes in total.
    const { data, error } = await parentA.client
      .from("student_course_progress")
      .select("student_id, total_classes, classes_held, classes_attended, classes_late, classes_absent, classes_remaining")
      .eq("batch_id", batch)
      .single();
    expect(error).toBeNull();
    expect(data).toEqual({
      student_id: childA,
      total_classes: 4,
      classes_held: 3,
      classes_attended: 2,
      classes_late: 1,
      classes_absent: 1,
      classes_remaining: 1,
    });
  });

  it("shows a parent only their own children's counts", async () => {
    const { data } = await parentA.client.from("student_course_progress").select("student_id");
    expect(data!.every((row) => row.student_id === childA)).toBe(true);

    const other = await parentA.client.from("student_course_progress").select("student_id").eq("student_id", childB);
    expect(other.data).toEqual([]);
  });

  it("shows nothing to a visitor who is not logged in", async () => {
    const { data } = await anonClient().from("student_course_progress").select("student_id");
    expect(data ?? []).toEqual([]);
  });
});
