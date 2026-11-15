// Data access for the admin console. Every call goes through the normal
// browser client, so it only works because row-level security recognises the
// signed-in user as an admin. Nothing here uses a privileged key.
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { sendNotification } from "@/lib/workshops";

type Tables = Database["public"]["Tables"];
export type AppRole = Database["public"]["Enums"]["app_role"];
export type Profile = Tables["profiles"]["Row"];
export type Student = Tables["students"]["Row"];
export type Course = Tables["courses"]["Row"];
export type Batch = Tables["batches"]["Row"];
export type Enrollment = Tables["enrollments"]["Row"];
export type Workshop = Tables["workshops"]["Row"];
export type WorkshopRegistration = Tables["workshop_registrations"]["Row"];
export type TrialBooking = Tables["trial_bookings"]["Row"];
export type TrialSettingsRow = Tables["trial_settings"]["Row"];

export const ROLES: AppRole[] = ["parent", "student", "instructor", "admin"];

const must = <T,>(result: { data: T; error: { message: string } | null }): T => {
  if (result.error) throw new Error(result.error.message);
  return result.data;
};

// ---- Users and roles -------------------------------------------------------

export type UserWithRoles = Profile & { roles: AppRole[] };

export const listUsers = async (): Promise<UserWithRoles[]> => {
  const [profiles, roles] = await Promise.all([
    supabase.from("profiles").select("*").order("created_at", { ascending: false }),
    supabase.from("user_roles").select("user_id, role"),
  ]);
  const byUser = new Map<string, AppRole[]>();
  for (const row of must(roles)) byUser.set(row.user_id, [...(byUser.get(row.user_id) ?? []), row.role]);
  return must(profiles).map((profile) => ({ ...profile, roles: byUser.get(profile.id) ?? [] }));
};

export const grantRole = async (userId: string, role: AppRole) =>
  must(await supabase.from("user_roles").insert({ user_id: userId, role }).select());

export const revokeRole = async (userId: string, role: AppRole) =>
  must(await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", role).select());

export const findProfileByEmail = async (email: string): Promise<Profile | null> =>
  must(await supabase.from("profiles").select("*").eq("email", email.trim().toLowerCase()).maybeSingle());

export const inviteUser = async (input: { email: string; fullName: string; role: AppRole; studentId?: string }) => {
  const { data, error } = await supabase.functions.invoke("admin-invite-user", {
    body: { email: input.email, full_name: input.fullName, role: input.role, student_id: input.studentId ?? null },
  });
  if (error) {
    // The function explains refusals in its JSON body.
    const detail = await (error as { context?: Response }).context?.json?.().catch(() => null);
    throw new Error(detail?.error ?? error.message);
  }
  return data as { user_id: string };
};

// ---- Students --------------------------------------------------------------

export type StudentWithParents = Student & {
  parent_students: { relationship: string | null; profiles: Pick<Profile, "id" | "full_name" | "email"> | null }[];
};

export const listStudents = async (): Promise<StudentWithParents[]> =>
  must(
    await supabase
      .from("students")
      .select("*, parent_students(relationship, profiles(id, full_name, email))")
      .order("created_at", { ascending: false }),
  ) as StudentWithParents[];

export type StudentInput = Pick<Student, "full_name" | "date_of_birth" | "grade" | "school" | "city" | "country">;

export const saveStudent = async (input: StudentInput, id?: string) =>
  id
    ? must(await supabase.from("students").update(input).eq("id", id).select())
    : must(await supabase.from("students").insert(input).select());

export const deleteStudent = async (id: string) => must(await supabase.from("students").delete().eq("id", id).select());

export const linkParent = async (studentId: string, parentEmail: string, relationship: string) => {
  const parent = await findProfileByEmail(parentEmail);
  if (!parent) throw new Error("No account uses that email address. Ask the parent to sign up first.");
  return must(
    await supabase
      .from("parent_students")
      .insert({ parent_id: parent.id, student_id: studentId, relationship: relationship || null })
      .select(),
  );
};

export const unlinkParent = async (studentId: string, parentId: string) =>
  must(await supabase.from("parent_students").delete().eq("student_id", studentId).eq("parent_id", parentId).select());

export const setStudentLogin = async (studentId: string, email: string | null) => {
  let userId: string | null = null;
  if (email) {
    const account = await findProfileByEmail(email);
    if (!account) throw new Error("No account uses that email address. Invite the student from Users first.");
    userId = account.id;
  }
  return must(await supabase.from("students").update({ user_id: userId }).eq("id", studentId).select());
};

// ---- Courses and batches ---------------------------------------------------

export const listCourses = async (): Promise<Course[]> =>
  must(await supabase.from("courses").select("*").order("title"));

export type CourseInput = Pick<
  Course,
  "slug" | "title" | "description" | "age_group" | "level" | "default_total_classes" | "is_published"
>;

export const saveCourse = async (input: CourseInput, id?: string) =>
  id
    ? must(await supabase.from("courses").update(input).eq("id", id).select())
    : must(await supabase.from("courses").insert(input).select());

export type BatchWithDetails = Batch & {
  courses: Pick<Course, "title"> | null;
  profiles: Pick<Profile, "full_name"> | null;
  class_sessions: { count: number }[];
  enrollments: { status: Enrollment["status"] }[];
};

export const listBatches = async (): Promise<BatchWithDetails[]> =>
  must(
    await supabase
      .from("batches")
      .select("*, courses(title), profiles(full_name), class_sessions(count), enrollments(status)")
      .order("created_at", { ascending: false }),
  ) as unknown as BatchWithDetails[];

export const listInstructors = async (): Promise<UserWithRoles[]> =>
  (await listUsers()).filter((user) => user.roles.includes("instructor"));

export type BatchInput = Pick<
  Batch,
  | "course_id"
  | "name"
  | "instructor_id"
  | "start_date"
  | "days_of_week"
  | "start_time"
  | "duration_minutes"
  | "total_classes"
  | "capacity"
  | "status"
>;

export const saveBatch = async (input: BatchInput, id?: string) =>
  id
    ? must(await supabase.from("batches").update(input).eq("id", id).select())
    : must(await supabase.from("batches").insert(input).select());

export const generateSessions = async (batchId: string): Promise<number> =>
  must(await supabase.rpc("generate_sessions", { p_batch_id: batchId }));

// ---- Enrollments -----------------------------------------------------------

export type EnrollmentWithDetails = Enrollment & {
  students: Pick<Student, "full_name"> | null;
  batches: (Pick<Batch, "name"> & { courses: Pick<Course, "title"> | null }) | null;
};

export const listEnrollments = async (): Promise<EnrollmentWithDetails[]> =>
  must(
    await supabase
      .from("enrollments")
      .select("*, students(full_name), batches(name, courses(title))")
      .order("requested_at", { ascending: false }),
  ) as EnrollmentWithDetails[];

export const setEnrollmentStatus = async (id: string, status: Enrollment["status"]) => {
  const rows = must(await supabase.from("enrollments").update({ status }).eq("id", id).select());
  if (status === "active") void sendNotification("enrollment_activated", id);
  return rows;
};

export const createEnrollment = async (studentId: string, batchId: string) =>
  must(await supabase.from("enrollments").insert({ student_id: studentId, batch_id: batchId, status: "active" }).select());

// ---- Workshops -------------------------------------------------------------

export const listAllWorkshops = async (): Promise<Workshop[]> =>
  must(await supabase.from("workshops").select("*").order("starts_at", { ascending: false }));

export type WorkshopInput = Pick<
  Workshop,
  | "slug"
  | "title"
  | "description"
  | "starts_at"
  | "duration_minutes"
  | "age_min"
  | "age_max"
  | "format"
  | "is_free"
  | "price"
  | "seat_limit"
  | "registration_closes_at"
  | "status"
>;

export const saveWorkshop = async (input: WorkshopInput, id?: string) =>
  id
    ? must(await supabase.from("workshops").update(input).eq("id", id).select())
    : must(await supabase.from("workshops").insert(input).select());

export const listRegistrations = async (workshopId: string): Promise<WorkshopRegistration[]> =>
  must(await supabase.from("workshop_registrations").select("*").eq("workshop_id", workshopId).order("created_at"));

export const setRegistrationStatus = async (id: string, status: WorkshopRegistration["status"]) =>
  must(await supabase.from("workshop_registrations").update({ status }).eq("id", id).select());

// ---- Trial bookings --------------------------------------------------------

export const listTrialBookings = async (): Promise<TrialBooking[]> =>
  must(await supabase.from("trial_bookings").select("*").order("slot_start", { ascending: false }).limit(500));

export const setTrialStatus = async (id: string, status: TrialBooking["status"]) =>
  must(await supabase.from("trial_bookings").update({ status }).eq("id", id).select());

export const getTrialSettings = async (): Promise<TrialSettingsRow> =>
  must(await supabase.from("trial_settings").select("*").single());

export const saveTrialSettings = async (
  input: Pick<TrialSettingsRow, "slot_capacity" | "slot_times_utc" | "min_notice_hours" | "max_days_ahead">,
) => must(await supabase.from("trial_settings").update(input).eq("id", true).select());

// ---- Overview --------------------------------------------------------------

export const getOverviewCounts = async () => {
  const count = async (query: PromiseLike<{ count: number | null; error: { message: string } | null }>) => {
    const { count: n, error } = await query;
    if (error) throw new Error(error.message);
    return n ?? 0;
  };
  const head = { count: "exact" as const, head: true };
  const [students, pendingEnrollments, activeEnrollments, upcomingTrials, waitlisted] = await Promise.all([
    count(supabase.from("students").select("id", head)),
    count(supabase.from("enrollments").select("id", head).eq("status", "pending")),
    count(supabase.from("enrollments").select("id", head).eq("status", "active")),
    count(supabase.from("trial_bookings").select("id", head).eq("status", "booked").gt("slot_start", new Date().toISOString())),
    count(supabase.from("workshop_registrations").select("id", head).eq("status", "waitlisted")),
  ]);
  return { students, pendingEnrollments, activeEnrollments, upcomingTrials, waitlisted };
};
