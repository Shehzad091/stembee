// Data for the signed-in user's own dashboards. Row-level security already
// limits every query to what the user may see; the explicit filters below make
// each dashboard show only what belongs to that role (an admin who is also a
// parent sees just their own children on the parent dashboard, not everyone).
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { sendNotification } from "@/lib/workshops";

type Tables = Database["public"]["Tables"];
export type Profile = Tables["profiles"]["Row"];
export type Student = Tables["students"]["Row"];
export type Progress = Database["public"]["Views"]["student_course_progress"]["Row"];
export type AttendanceStatus = Database["public"]["Enums"]["attendance_status"];

const must = <T,>(result: { data: T; error: { message: string } | null }): T => {
  if (result.error) throw new Error(result.error.message);
  return result.data;
};

// ---- Profile ---------------------------------------------------------------

export const fetchProfile = async (userId: string): Promise<Profile | null> =>
  must(await supabase.from("profiles").select("*").eq("id", userId).maybeSingle());

export const saveProfile = async (userId: string, input: { fullName: string; phone: string }) =>
  must(
    await supabase
      .from("profiles")
      .update({ full_name: input.fullName.trim(), phone: input.phone.trim(), profile_completed_at: new Date().toISOString() })
      .eq("id", userId)
      .select(),
  );

/** Attaches bookings and registrations made as a guest with this account's confirmed email. */
export const claimGuestRecords = async (): Promise<number> => {
  const { data, error } = await supabase.rpc("claim_guest_records");
  return error ? 0 : (data ?? 0);
};

// ---- Shared shapes ---------------------------------------------------------

export type UpcomingSession = {
  id: string;
  batch_id: string;
  session_number: number;
  starts_at: string;
  duration_minutes: number | null;
  topic: string | null;
  meeting_url: string | null;
  status: Database["public"]["Enums"]["session_status"];
  batches: { name: string; courses: { title: string } | null } | null;
};

export type WorkshopRegistrationRow = Tables["workshop_registrations"]["Row"] & {
  workshops: { title: string; slug: string; starts_at: string } | null;
};

const upcomingSessionsFor = async (batchIds: string[]): Promise<UpcomingSession[]> => {
  if (batchIds.length === 0) return [];
  return must(
    await supabase
      .from("class_sessions")
      .select("id, batch_id, session_number, starts_at, duration_minutes, topic, meeting_url, status, batches(name, courses(title))")
      .in("batch_id", batchIds)
      .eq("status", "scheduled")
      .gte("starts_at", new Date().toISOString())
      .order("starts_at")
      .limit(10),
  ) as UpcomingSession[];
};

// ---- Parent ----------------------------------------------------------------

export type ChildOverview = Student & { relationship: string | null; courses: Progress[] };

export type ParentDashboardData = {
  children: ChildOverview[];
  upcomingSessions: UpcomingSession[];
  workshopRegistrations: WorkshopRegistrationRow[];
  trialBookings: Tables["trial_bookings"]["Row"][];
};

export const fetchParentDashboard = async (userId: string): Promise<ParentDashboardData> => {
  const links = must(
    await supabase.from("parent_students").select("relationship, students(*)").eq("parent_id", userId),
  ) as { relationship: string | null; students: Student | null }[];

  const students = links.filter((link) => link.students).map((link) => ({ ...link.students!, relationship: link.relationship }));
  const studentIds = students.map((student) => student.id);

  const [progress, registrations, trials] = await Promise.all([
    studentIds.length
      ? supabase.from("student_course_progress").select("*").in("student_id", studentIds)
      : Promise.resolve({ data: [] as Progress[], error: null }),
    supabase
      .from("workshop_registrations")
      .select("*, workshops(title, slug, starts_at)")
      .or([`user_id.eq.${userId}`, studentIds.length ? `student_id.in.(${studentIds.join(",")})` : ""].filter(Boolean).join(","))
      .neq("status", "cancelled")
      .order("created_at", { ascending: false }),
    supabase
      .from("trial_bookings")
      .select("*")
      .eq("user_id", userId)
      .eq("status", "booked")
      .gte("slot_start", new Date().toISOString())
      .order("slot_start"),
  ]);

  const courses = must(progress).filter((row) => row.status !== "cancelled");
  const activeBatchIds = [...new Set(courses.filter((row) => row.status === "active").map((row) => row.batch_id!))];

  return {
    children: students
      .sort((a, b) => a.full_name.localeCompare(b.full_name))
      .map((student) => ({ ...student, courses: courses.filter((row) => row.student_id === student.id) })),
    upcomingSessions: await upcomingSessionsFor(activeBatchIds),
    workshopRegistrations: must(registrations) as WorkshopRegistrationRow[],
    trialBookings: must(trials),
  };
};

export const addChild = async (input: { fullName: string; dateOfBirth: string; grade: string; school: string; relationship: string }) =>
  must(
    await supabase.rpc("add_child", {
      p_full_name: input.fullName,
      p_date_of_birth: input.dateOfBirth || null,
      p_grade: input.grade,
      p_school: input.school,
      p_relationship: input.relationship,
    }),
  );

export const updateChild = async (id: string, input: { fullName: string; dateOfBirth: string; grade: string; school: string }) =>
  must(
    await supabase
      .from("students")
      .update({
        full_name: input.fullName.trim(),
        date_of_birth: input.dateOfBirth || null,
        grade: input.grade.trim() || null,
        school: input.school.trim() || null,
      })
      .eq("id", id)
      .select(),
  );

export type OpenBatch = Database["public"]["Views"]["batch_catalog"]["Row"];

export const fetchOpenBatches = async (): Promise<OpenBatch[]> =>
  must(await supabase.from("batch_catalog").select("*").order("course_title"));

export const requestEnrollment = async (userId: string, studentId: string, batchId: string) => {
  const row = must(
    await supabase
      .from("enrollments")
      .insert({ student_id: studentId, batch_id: batchId, requested_by: userId })
      .select("id")
      .single(),
  );
  void sendNotification("enrollment_requested", row.id);
  return row;
};

export const cancelEnrollmentRequest = async (enrollmentId: string) =>
  must(await supabase.rpc("cancel_enrollment", { p_enrollment_id: enrollmentId }));

export const cancelWorkshopRegistration = async (registrationId: string) =>
  must(await supabase.rpc("cancel_workshop_registration", { p_registration_id: registrationId }));

// ---- Student ---------------------------------------------------------------

export type AttendanceEntry = {
  id: string;
  status: AttendanceStatus;
  class_sessions: { session_number: number; starts_at: string; topic: string | null; batches: { courses: { title: string } | null } | null } | null;
};

export type StudentDashboardData = {
  student: Student | null;
  courses: Progress[];
  upcomingSessions: UpcomingSession[];
  recentAttendance: AttendanceEntry[];
  workshopRegistrations: WorkshopRegistrationRow[];
};

export const fetchStudentDashboard = async (userId: string): Promise<StudentDashboardData> => {
  const student = must(await supabase.from("students").select("*").eq("user_id", userId).maybeSingle());
  if (!student) {
    return { student: null, courses: [], upcomingSessions: [], recentAttendance: [], workshopRegistrations: [] };
  }

  const [progress, attendance, registrations] = await Promise.all([
    supabase.from("student_course_progress").select("*").eq("student_id", student.id),
    supabase
      .from("attendance")
      .select("id, status, class_sessions(session_number, starts_at, topic, batches(courses(title)))")
      .eq("student_id", student.id)
      .order("marked_at", { ascending: false })
      .limit(10),
    supabase
      .from("workshop_registrations")
      .select("*, workshops(title, slug, starts_at)")
      .eq("student_id", student.id)
      .neq("status", "cancelled"),
  ]);

  const courses = must(progress).filter((row) => row.status !== "cancelled");
  return {
    student,
    courses,
    upcomingSessions: await upcomingSessionsFor(courses.filter((row) => row.status === "active").map((row) => row.batch_id!)),
    recentAttendance: must(attendance) as AttendanceEntry[],
    workshopRegistrations: must(registrations) as WorkshopRegistrationRow[],
  };
};

// ---- Instructor ------------------------------------------------------------

export type InstructorSession = UpcomingSession & { attendance: { count: number }[] };

export type InstructorDashboardData = {
  batches: (Tables["batches"]["Row"] & { courses: { title: string } | null; enrollments: { status: string }[] })[];
  /** Classes from the last 7 days (still open for marking) up to the next 14. */
  sessions: InstructorSession[];
};

export const fetchInstructorDashboard = async (userId: string): Promise<InstructorDashboardData> => {
  const batches = must(
    await supabase
      .from("batches")
      .select("*, courses(title), enrollments(status)")
      .eq("instructor_id", userId)
      .in("status", ["open", "running"])
      .order("start_date"),
  ) as InstructorDashboardData["batches"];

  if (batches.length === 0) return { batches, sessions: [] };

  const from = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const to = new Date(Date.now() + 14 * 86_400_000).toISOString();
  const sessions = must(
    await supabase
      .from("class_sessions")
      .select("id, batch_id, session_number, starts_at, duration_minutes, topic, meeting_url, status, batches(name, courses(title)), attendance(count)")
      .in("batch_id", batches.map((batch) => batch.id))
      .neq("status", "cancelled")
      .gte("starts_at", from)
      .lte("starts_at", to)
      .order("starts_at"),
  ) as InstructorSession[];

  return { batches, sessions };
};

export type AttendanceSheetRow = { studentId: string; studentName: string; status: AttendanceStatus | null };

export const fetchAttendanceSheet = async (sessionId: string, batchId: string): Promise<AttendanceSheetRow[]> => {
  const [enrollments, attendance] = await Promise.all([
    supabase.from("enrollments").select("student_id, students(full_name)").eq("batch_id", batchId).eq("status", "active"),
    supabase.from("attendance").select("student_id, status").eq("session_id", sessionId),
  ]);
  const marked = new Map(must(attendance).map((row) => [row.student_id, row.status]));
  return (must(enrollments) as { student_id: string; students: { full_name: string } | null }[])
    .map((row) => ({
      studentId: row.student_id,
      studentName: row.students?.full_name ?? "Student",
      status: marked.get(row.student_id) ?? null,
    }))
    .sort((a, b) => a.studentName.localeCompare(b.studentName));
};

/** Saves the sheet: one record per student, created the first time and corrected after that. */
export const saveAttendanceSheet = async (sessionId: string, before: AttendanceSheetRow[], after: AttendanceSheetRow[]) => {
  const was = new Map(before.map((row) => [row.studentId, row.status]));
  for (const row of after) {
    if (!row.status || row.status === was.get(row.studentId)) continue;
    if (was.get(row.studentId)) {
      must(
        await supabase.from("attendance").update({ status: row.status }).eq("session_id", sessionId).eq("student_id", row.studentId).select(),
      );
    } else {
      must(await supabase.from("attendance").insert({ session_id: sessionId, student_id: row.studentId, status: row.status }).select());
    }
  }
};

export const saveSessionDetails = async (sessionId: string, input: { topic: string; meetingUrl: string }) =>
  must(
    await supabase
      .from("class_sessions")
      .update({ topic: input.topic.trim() || null, meeting_url: input.meetingUrl.trim() || null })
      .eq("id", sessionId)
      .select(),
  );

// ---- STEMbee Learn (self-paced) progress for the parent dashboard -----------

export type LearnCourseSummary = {
  course_id: string;
  title: string;
  slug: string;
  status: "pending" | "active" | "revoked";
  completed: number;
  total: number;
  certificate_code: string | null;
};

/** Each child's self-paced courses on STEMbee Learn, with how far they have got. */
export const fetchLearnSummary = async (studentIds: string[]): Promise<Map<string, LearnCourseSummary[]>> => {
  const byStudent = new Map<string, LearnCourseSummary[]>();
  if (studentIds.length === 0) return byStudent;

  const [access, progress, completions] = await Promise.all([
    supabase
      .from("course_access")
      .select("student_id, course_id, status, courses(title, slug, course_modules(lessons(id)))")
      .in("student_id", studentIds)
      .neq("status", "revoked"),
    supabase.from("lesson_progress").select("student_id, lesson_id").in("student_id", studentIds).eq("status", "completed"),
    supabase.from("course_completions").select("student_id, course_id, certificate_code").in("student_id", studentIds),
  ]);

  const done = new Set(must(progress).map((p) => `${p.student_id}:${p.lesson_id}`));
  const certs = new Map(must(completions).map((c) => [`${c.student_id}:${c.course_id}`, c.certificate_code]));
  type AccessRow = {
    student_id: string;
    course_id: string;
    status: LearnCourseSummary["status"];
    courses: { title: string; slug: string; course_modules: { lessons: { id: string }[] }[] } | null;
  };

  for (const row of must(access) as AccessRow[]) {
    if (!row.courses) continue;
    const lessonIds = row.courses.course_modules.flatMap((m) => m.lessons.map((l) => l.id));
    const summary: LearnCourseSummary = {
      course_id: row.course_id,
      title: row.courses.title,
      slug: row.courses.slug,
      status: row.status,
      completed: lessonIds.filter((id) => done.has(`${row.student_id}:${id}`)).length,
      total: lessonIds.length,
      certificate_code: certs.get(`${row.student_id}:${row.course_id}`) ?? null,
    };
    byStudent.set(row.student_id, [...(byStudent.get(row.student_id) ?? []), summary]);
  }
  return byStudent;
};
