// Data for learn.thestembee.com. Row-level security decides what each family
// can read; these queries only shape it for the pages.
import { supabase } from "@/integrations/supabase/client";
import { sendNotification } from "@/lib/workshops";

/** The main site, for sign-in and the parent dashboard. */
export const MAIN_SITE_URL = (import.meta.env.VITE_MAIN_SITE_URL as string | undefined) ?? "https://thestembee.com";

export const signInUrl = (returnTo = window.location.href) =>
  `${MAIN_SITE_URL}/login?next=${encodeURIComponent(returnTo)}`;
export const signUpUrl = (returnTo = window.location.href) =>
  `${MAIN_SITE_URL}/signup?next=${encodeURIComponent(returnTo)}`;

const must = <T,>(result: { data: T; error: { message: string } | null }): T => {
  if (result.error) throw new Error(result.error.message);
  return result.data;
};

export type Learner = { id: string; full_name: string; grade: string | null; isSelf: boolean };

/** The children a parent can learn as, plus the student's own record for a student login. */
export const fetchLearners = async (userId: string): Promise<Learner[]> => {
  const [links, own] = await Promise.all([
    supabase.from("parent_students").select("students(id, full_name, grade)").eq("parent_id", userId),
    supabase.from("students").select("id, full_name, grade").eq("user_id", userId),
  ]);
  const children = (must(links) as { students: { id: string; full_name: string; grade: string | null } | null }[])
    .map((row) => row.students)
    .filter(Boolean)
    .map((s) => ({ ...s!, isSelf: false }));
  const self = must(own).map((s) => ({ ...s, isSelf: true }));
  const seen = new Set<string>();
  return [...self, ...children]
    .filter((learner) => (seen.has(learner.id) ? false : (seen.add(learner.id), true)))
    .sort((a, b) => Number(b.isSelf) - Number(a.isSelf) || a.full_name.localeCompare(b.full_name));
};

export type CatalogCourse = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  description: string | null;
  level: string | null;
  age_group: string | null;
  thumbnail_url: string | null;
  language_label: string;
  lessonCount: number;
  lessonIds: string[];
};

/** Every published self-paced course, with how many lessons it has. */
export const fetchCatalog = async (): Promise<CatalogCourse[]> => {
  const courses = must(
    await supabase
      .from("courses")
      .select("id, slug, title, summary, description, level, age_group, thumbnail_url, language_label, course_modules(lessons(id))")
      .eq("is_published", true)
      .eq("is_self_paced", true)
      .order("title"),
  ) as (Omit<CatalogCourse, "lessonCount" | "lessonIds"> & { course_modules: { lessons: { id: string }[] }[] })[];

  return courses.map(({ course_modules, ...course }) => {
    const lessonIds = course_modules.flatMap((module) => module.lessons.map((lesson) => lesson.id));
    return { ...course, lessonCount: lessonIds.length, lessonIds };
  });
};

export type AccessRow = { course_id: string; status: "pending" | "active" | "revoked" };

/** Which courses this child has access to, or has asked for. */
export const fetchAccess = async (studentId: string): Promise<AccessRow[]> =>
  must(await supabase.from("course_access").select("course_id, status").eq("student_id", studentId)) as AccessRow[];

export const requestCourseAccess = async (studentId: string, courseId: string) => {
  const row = must(await supabase.rpc("request_course_access", { p_student_id: studentId, p_course_id: courseId })) as {
    id: string;
    status: AccessRow["status"];
  };
  // Confirmation email to the parent (payment instructions) and a copy to STEMbee; best-effort.
  if (row.status === "pending") void sendNotification("access_requested", row.id);
  return row;
};

export type OutlineLesson = {
  id: string;
  title: string;
  kind: "video" | "reading" | "quiz" | "project";
  duration_minutes: number | null;
  is_preview: boolean;
  position: number;
};
export type OutlineModule = { id: string; title: string; position: number; lessons: OutlineLesson[] };
export type CourseOutline = Omit<CatalogCourse, "lessonCount" | "lessonIds"> & {
  access_instructions: string | null;
  modules: OutlineModule[];
};

/** A published self-paced course with its modules and lessons in order, or null if there is none. */
export const fetchCourseOutline = async (slug: string): Promise<CourseOutline | null> => {
  const row = must(
    await supabase
      .from("courses")
      .select(
        "id, slug, title, summary, description, level, age_group, thumbnail_url, language_label, access_instructions, course_modules(id, title, position, lessons(id, title, kind, duration_minutes, is_preview, position))",
      )
      .eq("slug", slug)
      .eq("is_published", true)
      .eq("is_self_paced", true)
      .maybeSingle(),
  ) as (Omit<CourseOutline, "modules"> & { course_modules: OutlineModule[] }) | null;
  if (!row) return null;

  const { course_modules, ...course } = row;
  return {
    ...course,
    modules: [...course_modules]
      .sort((a, b) => a.position - b.position)
      .map((module) => ({ ...module, lessons: [...module.lessons].sort((a, b) => a.position - b.position) })),
  };
};

// ---- Progress, lessons, quizzes, projects, certificates --------------------

export type ProgressRow = {
  lesson_id: string;
  status: "started" | "completed";
  last_position_seconds: number;
  updated_at: string;
};

export const fetchProgress = async (studentId: string): Promise<ProgressRow[]> =>
  must(
    await supabase
      .from("lesson_progress")
      .select("lesson_id, status, last_position_seconds, updated_at")
      .eq("student_id", studentId),
  ) as ProgressRow[];

export type Completion = { course_id: string; completed_at: string; certificate_code: string };

export const fetchCompletions = async (studentId: string): Promise<Completion[]> =>
  must(await supabase.from("course_completions").select("course_id, completed_at, certificate_code").eq("student_id", studentId));

export type QuizAttempt = { lesson_id: string; score: number; total: number; created_at: string };

export const fetchQuizAttempts = async (studentId: string): Promise<QuizAttempt[]> =>
  must(
    await supabase.from("quiz_attempts").select("lesson_id, score, total, created_at").eq("student_id", studentId).order("created_at", { ascending: false }),
  );

export type Submission = {
  id: string;
  lesson_id: string;
  link_url: string | null;
  note: string | null;
  status: "submitted" | "reviewed";
  feedback: string | null;
  submitted_at: string;
};

export const fetchSubmissions = async (studentId: string): Promise<Submission[]> =>
  must(
    await supabase
      .from("project_submissions")
      .select("id, lesson_id, link_url, note, status, feedback, submitted_at")
      .eq("student_id", studentId),
  ) as Submission[];

export type LessonDetail = {
  content: { youtube_video_id: string | null; notes: string | null; project_instructions: string | null } | null;
  materials: { id: string; title: string; storage_path: string }[];
  questions: { id: string; question: string; options: string[] }[];
};

/** The protected parts of a lesson; empty when the lesson is locked for this family. */
export const fetchLessonDetail = async (lessonId: string): Promise<LessonDetail> => {
  const [content, materials, questions] = await Promise.all([
    supabase.from("lesson_content").select("youtube_video_id, notes, project_instructions").eq("lesson_id", lessonId).maybeSingle(),
    supabase.from("lesson_materials").select("id, title, storage_path").eq("lesson_id", lessonId).order("created_at"),
    supabase.from("quiz_questions").select("id, question, options").eq("lesson_id", lessonId).order("position"),
  ]);
  return { content: must(content), materials: must(materials), questions: must(questions) };
};

export const recordProgress = async (studentId: string, lessonId: string, positionSeconds: number, completed: boolean) =>
  must(
    await supabase.rpc("record_lesson_progress", {
      p_student_id: studentId,
      p_lesson_id: lessonId,
      p_position_seconds: Math.max(0, Math.floor(positionSeconds)),
      p_completed: completed,
    }),
  );

export type QuizResult = {
  score: number;
  total: number;
  passed: boolean;
  results: { question_id: string; correct: boolean; correct_index: number; explanation: string | null }[];
};

export const submitQuiz = async (studentId: string, lessonId: string, answers: number[]): Promise<QuizResult> =>
  must(await supabase.rpc("submit_quiz", { p_student_id: studentId, p_lesson_id: lessonId, p_answers: answers })) as QuizResult;

export const submitProject = async (studentId: string, lessonId: string, link: string, note: string) =>
  must(await supabase.rpc("submit_project", { p_student_id: studentId, p_lesson_id: lessonId, p_link_url: link, p_note: note }));

/** A short-lived download link for a worksheet. */
export const materialDownloadUrl = async (path: string): Promise<string> => {
  const { data, error } = await supabase.storage.from("lesson-materials").createSignedUrl(path, 60 * 10, { download: true });
  if (error || !data) throw new Error(error?.message ?? "Download failed");
  return data.signedUrl;
};

export type CertificateView = { name: string; course_title: string; completed_at: string };

/** A certificate by its code. Shows the full name to the family it belongs to, the first name to anyone else. */
export const fetchCertificate = async (code: string): Promise<CertificateView | null> => {
  const own = await supabase
    .from("course_completions")
    .select("completed_at, students(full_name), courses(title)")
    .eq("certificate_code", code.toUpperCase())
    .maybeSingle();
  const row = own.data as { completed_at: string; students: { full_name: string } | null; courses: { title: string } | null } | null;
  if (row?.students && row.courses) return { name: row.students.full_name, course_title: row.courses.title, completed_at: row.completed_at };

  const { data } = await supabase.rpc("verify_certificate", { p_code: code });
  const verified = data as { first_name: string; course_title: string; completed_at: string } | null;
  return verified ? { name: verified.first_name, course_title: verified.course_title, completed_at: verified.completed_at } : null;
};

// ---- Progress maths shared by pages ----------------------------------------

export const allLessons = (outline: CourseOutline) => outline.modules.flatMap((m) => m.lessons);

export const courseProgress = (outline: CourseOutline, progress: ProgressRow[]) => {
  const lessons = allLessons(outline);
  const done = new Set(progress.filter((p) => p.status === "completed").map((p) => p.lesson_id));
  const completed = lessons.filter((l) => done.has(l.id)).length;
  return { completed, total: lessons.length, percent: lessons.length ? Math.round((completed / lessons.length) * 100) : 0, done };
};

/** The lesson to continue with: the first one not yet finished. */
export const nextLesson = (outline: CourseOutline, progress: ProgressRow[]) => {
  const { done } = courseProgress(outline, progress);
  return allLessons(outline).find((l) => !done.has(l.id)) ?? null;
};
