// Runs the dashboards' real queries (src/lib/dashboard.ts) against the local
// database as different users, to prove each dashboard shows only that user's
// own records.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { adminClient, createUser, deleteCreatedUsers, type TestUser } from "./helpers";

const current = vi.hoisted(() => ({ client: null as unknown }));
vi.mock("@/integrations/supabase/client", () => ({
  get supabase() {
    return current.client;
  },
}));

import {
  addChild,
  fetchAttendanceSheet,
  fetchInstructorDashboard,
  fetchParentDashboard,
  fetchStudentDashboard,
  requestEnrollment,
  saveAttendanceSheet,
  saveProfile,
  fetchProfile,
} from "@/lib/dashboard";

const service = () => adminClient();
const as = (user: TestUser) => {
  current.client = user.client as SupabaseClient;
};
const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

let parentA: TestUser;
let parentB: TestUser;
let adminParent: TestUser; // an admin who is also a parent
let teacher: TestUser;
let otherTeacher: TestUser;
let studentLogin: TestUser;
let childA: string;
let childB: string;
let adminChild: string;
let courseId: string;
let batch: string;
let otherBatch: string;
let workshopId: string;

beforeAll(async () => {
  parentA = await createUser("parent-a");
  parentB = await createUser("parent-b");
  adminParent = await createUser("admin-parent", ["admin"]);
  teacher = await createUser("teacher", ["instructor"]);
  otherTeacher = await createUser("other-teacher", ["instructor"]);
  studentLogin = await createUser("student", ["student"]);

  as(parentA);
  childA = ((await addChild({ fullName: "Child A", dateOfBirth: "", grade: "Grade 5", school: "School A", relationship: "mother" })) as { id: string }).id;
  as(parentB);
  childB = ((await addChild({ fullName: "Child B", dateOfBirth: "", grade: "", school: "", relationship: "" })) as { id: string }).id;
  as(adminParent);
  adminChild = ((await addChild({ fullName: "Admin Child", dateOfBirth: "", grade: "", school: "", relationship: "" })) as { id: string }).id;

  const tag = Date.now();
  const course = await service().from("courses").insert({ slug: `dash-${tag}`, title: "Dashboard Course", is_published: true }).select("id").single();
  courseId = course.data!.id;
  const schedule = { course_id: courseId, total_classes: 6, days_of_week: [0, 1, 2, 3, 4, 5, 6], start_time: "10:00", start_date: day(-2), status: "open" };
  const batches = await service()
    .from("batches")
    .insert([
      { ...schedule, name: "Main", instructor_id: teacher.id },
      { ...schedule, name: "Other", instructor_id: otherTeacher.id },
    ])
    .select("id, name");
  batch = batches.data!.find((b) => b.name === "Main")!.id;
  otherBatch = batches.data!.find((b) => b.name === "Other")!.id;
  for (const id of [batch, otherBatch]) await service().rpc("generate_sessions", { p_batch_id: id });

  await service().from("enrollments").insert([
    { student_id: childA, batch_id: batch, status: "active" },
    { student_id: childB, batch_id: otherBatch, status: "active" },
  ]);
  await service().from("students").update({ user_id: studentLogin.id }).eq("id", childA);

  const workshop = await service()
    .from("workshops")
    .insert({ slug: `dash-ws-${tag}`, title: "Dashboard Workshop", starts_at: new Date(Date.now() + 5 * 86_400_000).toISOString(), seat_limit: 5, status: "published" })
    .select("id")
    .single();
  workshopId = workshop.data!.id;
  for (const [user, student, name] of [[parentA, childA, "Child A"], [parentB, childB, "Child B"]] as const) {
    await user.client.rpc("register_for_workshop", {
      p_workshop_id: workshopId, p_student_name: name, p_guardian_name: "G", p_guardian_email: user.email, p_guardian_consent: true, p_student_id: student,
    });
  }
});

afterAll(async () => {
  await service().from("workshop_registrations").delete().eq("workshop_id", workshopId);
  await service().from("workshops").delete().eq("id", workshopId);
  await service().from("enrollments").delete().in("batch_id", [batch, otherBatch]);
  await service().from("batches").delete().in("id", [batch, otherBatch]);
  await service().from("courses").delete().eq("id", courseId);
  await service().from("students").delete().in("id", [childA, childB, adminChild]);
  await deleteCreatedUsers();
});

describe("instructor dashboard", () => {
  it("lists only the instructor's own batches and classes", async () => {
    as(teacher);
    const data = await fetchInstructorDashboard(teacher.id);
    expect(data.batches.map((b) => b.id)).toEqual([batch]);
    expect(data.sessions.length).toBe(6);
    expect(data.sessions.every((s) => s.batch_id === batch)).toBe(true);
  });

  it("shows the class list for a session and saves attendance, then a correction", async () => {
    as(teacher);
    const { sessions } = await fetchInstructorDashboard(teacher.id);
    const [first, second] = sessions; // two and one days ago

    const sheet = await fetchAttendanceSheet(first.id, batch);
    expect(sheet).toEqual([{ studentId: childA, studentName: "Child A", status: null }]);

    await saveAttendanceSheet(first.id, sheet, [{ ...sheet[0], status: "present" }]);
    const saved = await fetchAttendanceSheet(first.id, batch);
    expect(saved[0].status).toBe("present");

    await saveAttendanceSheet(first.id, saved, [{ ...saved[0], status: "late" }]);
    expect((await fetchAttendanceSheet(first.id, batch))[0].status).toBe("late");

    const sheet2 = await fetchAttendanceSheet(second.id, batch);
    await saveAttendanceSheet(second.id, sheet2, [{ ...sheet2[0], status: "absent" }]);

    const rows = await service().from("attendance").select("id").eq("student_id", childA);
    expect(rows.data).toHaveLength(2); // one record per class, not one per save
  });

  it("gives another instructor an empty class list for a batch they do not teach", async () => {
    as(otherTeacher);
    const { sessions } = await fetchInstructorDashboard(otherTeacher.id);
    expect(sessions.every((s) => s.batch_id === otherBatch)).toBe(true);

    const mainSession = (await service().from("class_sessions").select("id").eq("batch_id", batch).limit(1).single()).data!.id;
    expect(await fetchAttendanceSheet(mainSession, batch)).toEqual([]);
  });
});

describe("parent dashboard", () => {
  it("shows the parent's own child with real class counts", async () => {
    as(parentA);
    const data = await fetchParentDashboard(parentA.id);

    expect(data.children.map((c) => c.full_name)).toEqual(["Child A"]);
    expect(data.children[0].courses).toHaveLength(1);
    expect(data.children[0].courses[0]).toMatchObject({
      course_title: "Dashboard Course",
      status: "active",
      total_classes: 6,
      classes_held: 2,
      classes_attended: 1,
      classes_late: 1,
      classes_absent: 1,
      classes_remaining: 4,
    });
  });

  it("shows only upcoming classes from the child's own batch", async () => {
    as(parentA);
    const data = await fetchParentDashboard(parentA.id);
    expect(data.upcomingSessions.length).toBeGreaterThan(0);
    expect(data.upcomingSessions.every((s) => s.batch_id === batch)).toBe(true);
    expect(data.upcomingSessions.every((s) => new Date(s.starts_at).getTime() > Date.now())).toBe(true);
  });

  it("shows only the parent's own workshop registrations", async () => {
    as(parentA);
    const data = await fetchParentDashboard(parentA.id);
    expect(data.workshopRegistrations.map((r) => [r.student_name, r.workshops?.title])).toEqual([["Child A", "Dashboard Workshop"]]);
  });

  it("shows nothing of another family, even when asked with their user id", async () => {
    as(parentA);
    const data = await fetchParentDashboard(parentB.id);
    expect(data).toEqual({ children: [], upcomingSessions: [], workshopRegistrations: [], trialBookings: [] });
  });

  it("shows an admin who is also a parent only their own child, not every student", async () => {
    as(adminParent);
    const data = await fetchParentDashboard(adminParent.id);
    expect(data.children.map((c) => c.full_name)).toEqual(["Admin Child"]);
    expect(data.workshopRegistrations).toEqual([]);
  });

  it("starts empty for a brand-new account", async () => {
    const newcomer = await createUser("newcomer");
    as(newcomer);
    expect(await fetchParentDashboard(newcomer.id)).toEqual({
      children: [], upcomingSessions: [], workshopRegistrations: [], trialBookings: [],
    });
    const profile = await fetchProfile(newcomer.id);
    expect(profile?.profile_completed_at).toBeNull();

    await saveProfile(newcomer.id, { fullName: "New Parent", phone: "+92 300 0000000" });
    const saved = await fetchProfile(newcomer.id);
    expect(saved).toMatchObject({ full_name: "New Parent", phone: "+92 300 0000000" });
    expect(saved?.profile_completed_at).not.toBeNull();
  });

  it("lets a parent request a place, which shows as waiting for approval", async () => {
    as(parentB);
    await requestEnrollment(parentB.id, childB, batch);
    const data = await fetchParentDashboard(parentB.id);
    const statuses = data.children[0].courses.map((c) => [c.batch_name, c.status]).sort();
    expect(statuses).toEqual([["Main", "pending"], ["Other", "active"]]);
  });
});

describe("student dashboard", () => {
  it("shows a student their own courses, classes and attendance", async () => {
    as(studentLogin);
    const data = await fetchStudentDashboard(studentLogin.id);
    expect(data.student?.full_name).toBe("Child A");
    expect(data.courses.map((c) => c.course_title)).toEqual(["Dashboard Course"]);
    expect(data.recentAttendance.map((a) => a.status).sort()).toEqual(["absent", "late"]);
    expect(data.upcomingSessions.every((s) => s.batch_id === batch)).toBe(true);
    expect(data.workshopRegistrations.map((r) => r.student_name)).toEqual(["Child A"]);
  });

  it("is empty for a login that is not linked to a student record", async () => {
    as(parentB);
    const data = await fetchStudentDashboard(parentB.id);
    expect(data.student).toBeNull();
    expect(data.courses).toEqual([]);
  });
});
