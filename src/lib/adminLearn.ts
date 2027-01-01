// Admin data access for STEMbee Learn: course builder, access requests and
// project reviews. Works only because row-level security recognises the
// signed-in user as an admin.
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { sendNotification } from "@/lib/workshops";

type Tables = Database["public"]["Tables"];
export type Course = Tables["courses"]["Row"];
export type Module = Tables["course_modules"]["Row"];
export type Lesson = Tables["lessons"]["Row"];
export type LessonContent = Tables["lesson_content"]["Row"];
export type Material = Tables["lesson_materials"]["Row"];
export type QuizQuestion = Tables["quiz_questions"]["Row"] & { answer_index: number; explanation: string | null };
export type LessonKind = Database["public"]["Enums"]["lesson_kind"];

const must = <T,>(result: { data: T; error: { message: string } | null }): T => {
  if (result.error) throw new Error(result.error.message);
  return result.data;
};

// ---- Courses ---------------------------------------------------------------

export type LearnCourseRow = Course & { moduleCount: number; lessonCount: number; pendingRequests: number };

export const listLearnCourses = async (): Promise<LearnCourseRow[]> => {
  const [courses, pending] = await Promise.all([
    supabase.from("courses").select("*, course_modules(id, lessons(id))").order("title"),
    supabase.from("course_access").select("course_id").eq("status", "pending"),
  ]);
  const pendingBy = new Map<string, number>();
  for (const row of must(pending)) pendingBy.set(row.course_id, (pendingBy.get(row.course_id) ?? 0) + 1);
  return (must(courses) as (Course & { course_modules: { lessons: { id: string }[] }[] })[]).map(({ course_modules, ...course }) => ({
    ...course,
    moduleCount: course_modules.length,
    lessonCount: course_modules.reduce((sum, m) => sum + m.lessons.length, 0),
    pendingRequests: pendingBy.get(course.id) ?? 0,
  }));
};

export type LearnSettings = Pick<Course, "is_self_paced" | "summary" | "thumbnail_url" | "language_label" | "access_instructions">;

export const saveLearnSettings = async (courseId: string, input: LearnSettings) =>
  must(await supabase.from("courses").update(input).eq("id", courseId).select());

export const getCourse = async (courseId: string): Promise<Course> =>
  must(await supabase.from("courses").select("*").eq("id", courseId).single());

// ---- Modules and lessons ---------------------------------------------------

export type ModuleWithLessons = Module & { lessons: Lesson[] };

export const getCourseTree = async (courseId: string): Promise<ModuleWithLessons[]> => {
  const modules = must(
    await supabase.from("course_modules").select("*, lessons(*)").eq("course_id", courseId).order("position"),
  ) as ModuleWithLessons[];
  return modules.map((m) => ({ ...m, lessons: [...m.lessons].sort((a, b) => a.position - b.position) }));
};

export const addModule = async (courseId: string, title: string, position: number) =>
  must(await supabase.from("course_modules").insert({ course_id: courseId, title, position }).select().single());

export const updateModule = async (id: string, input: Partial<Pick<Module, "title" | "is_published" | "position">>) =>
  must(await supabase.from("course_modules").update(input).eq("id", id).select());

export const deleteModule = async (id: string) => must(await supabase.from("course_modules").delete().eq("id", id).select());

export const addLesson = async (moduleId: string, title: string, kind: LessonKind, position: number) =>
  must(
    await supabase
      .from("lessons")
      .insert({ module_id: moduleId, title, kind, position, is_preview: false, is_published: false })
      .select()
      .single(),
  );

export const updateLesson = async (
  id: string,
  input: Partial<Pick<Lesson, "title" | "kind" | "duration_minutes" | "is_preview" | "is_published" | "position" | "module_id">>,
) => must(await supabase.from("lessons").update(input).eq("id", id).select());

export const deleteLesson = async (id: string) => must(await supabase.from("lessons").delete().eq("id", id).select());

/** Swap two items' positions, for the up and down arrows. */
export const swapPositions = async (table: "course_modules" | "lessons", a: { id: string; position: number }, b: { id: string; position: number }) => {
  must(await supabase.from(table).update({ position: b.position }).eq("id", a.id).select());
  must(await supabase.from(table).update({ position: a.position }).eq("id", b.id).select());
};

// ---- Lesson content --------------------------------------------------------

export const getLessonContent = async (lessonId: string): Promise<LessonContent | null> =>
  must(await supabase.from("lesson_content").select("*").eq("lesson_id", lessonId).maybeSingle());

export const saveLessonContent = async (
  lessonId: string,
  input: Pick<LessonContent, "youtube_video_id" | "notes" | "project_instructions">,
) => must(await supabase.from("lesson_content").upsert({ lesson_id: lessonId, ...input }).select());

// ---- Worksheets ------------------------------------------------------------

export const listMaterials = async (lessonId: string): Promise<Material[]> =>
  must(await supabase.from("lesson_materials").select("*").eq("lesson_id", lessonId).order("created_at"));

const safeFileName = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/-+/g, "-")
    .slice(-80) || "file";

export const uploadMaterial = async (lessonId: string, file: File, title: string) => {
  const path = `${lessonId}/${Date.now()}-${safeFileName(file.name)}`;
  const upload = await supabase.storage.from("lesson-materials").upload(path, file, { contentType: file.type || undefined });
  if (upload.error) throw new Error(upload.error.message);
  return must(
    await supabase
      .from("lesson_materials")
      .insert({ lesson_id: lessonId, title: title.trim() || file.name, storage_path: path, size_bytes: file.size })
      .select(),
  );
};

export const deleteMaterial = async (material: Material) => {
  await supabase.storage.from("lesson-materials").remove([material.storage_path]);
  return must(await supabase.from("lesson_materials").delete().eq("id", material.id).select());
};

// ---- Quiz ------------------------------------------------------------------

export const listQuestions = async (lessonId: string): Promise<QuizQuestion[]> => {
  const questions = must(await supabase.from("quiz_questions").select("*").eq("lesson_id", lessonId).order("position"));
  if (questions.length === 0) return [];
  const answers = must(await supabase.from("quiz_answers").select("*").in("question_id", questions.map((q) => q.id)));
  const byQuestion = new Map(answers.map((a) => [a.question_id, a]));
  return questions.map((q) => ({
    ...q,
    answer_index: byQuestion.get(q.id)?.answer_index ?? 0,
    explanation: byQuestion.get(q.id)?.explanation ?? null,
  }));
};

export type QuestionInput = { question: string; options: string[]; answer_index: number; explanation: string };

export const saveQuestion = async (lessonId: string, input: QuestionInput, position: number, id?: string) => {
  const options = input.options.map((o) => o.trim()).filter(Boolean);
  if (options.length < 2) throw new Error("Give at least two answer options.");
  if (input.answer_index < 0 || input.answer_index >= options.length) throw new Error("Choose which option is correct.");
  const question = id
    ? must(await supabase.from("quiz_questions").update({ question: input.question.trim(), options }).eq("id", id).select().single())
    : must(await supabase.from("quiz_questions").insert({ lesson_id: lessonId, question: input.question.trim(), options, position }).select().single());
  must(
    await supabase
      .from("quiz_answers")
      .upsert({ question_id: question.id, answer_index: input.answer_index, explanation: input.explanation.trim() || null })
      .select(),
  );
  return question;
};

export const deleteQuestion = async (id: string) => must(await supabase.from("quiz_questions").delete().eq("id", id).select());

// ---- Access requests -------------------------------------------------------

export type AccessRequest = Tables["course_access"]["Row"] & {
  students: { full_name: string; grade: string | null } | null;
  courses: { title: string } | null;
  requester: { full_name: string; email: string; phone: string | null } | null;
};

export const listAccessRequests = async (): Promise<AccessRequest[]> => {
  const rows = must(
    await supabase
      .from("course_access")
      .select("*, students(full_name, grade), courses(title)")
      .order("requested_at", { ascending: false }),
  ) as Omit<AccessRequest, "requester">[];
  const requesterIds = [...new Set(rows.map((r) => r.requested_by).filter(Boolean))] as string[];
  const profiles = requesterIds.length
    ? must(await supabase.from("profiles").select("id, full_name, email, phone").in("id", requesterIds))
    : [];
  const byId = new Map(profiles.map((p) => [p.id, p]));
  return rows.map((r) => ({ ...r, requester: r.requested_by ? byId.get(r.requested_by) ?? null : null }));
};

export const setAccessStatus = async (id: string, status: "active" | "revoked" | "pending") => {
  const rows = must(await supabase.from("course_access").update({ status }).eq("id", id).select());
  if (status === "active") void sendNotification("access_approved", id);
  return rows;
};

/** Give a child access straight away, for example after payment in person. */
export const grantAccess = async (studentId: string, courseId: string) => {
  const existing = must(
    await supabase.from("course_access").select("id").eq("student_id", studentId).eq("course_id", courseId).maybeSingle(),
  );
  if (existing) return setAccessStatus(existing.id, "active");
  const row = must(await supabase.rpc("admin_grant_course_access", { p_student_id: studentId, p_course_id: courseId }));
  void sendNotification("access_approved", (row as { id: string }).id);
  return row;
};

// ---- Project reviews -------------------------------------------------------

export type Submission = Tables["project_submissions"]["Row"] & {
  students: { full_name: string } | null;
  lessons: { title: string; course_modules: { courses: { title: string } | null } | null } | null;
};

export const listSubmissions = async (): Promise<Submission[]> =>
  must(
    await supabase
      .from("project_submissions")
      .select("*, students(full_name), lessons(title, course_modules(courses(title)))")
      .order("submitted_at", { ascending: false }),
  ) as Submission[];

export const reviewSubmission = async (id: string, feedback: string) =>
  must(await supabase.from("project_submissions").update({ feedback: feedback.trim(), status: "reviewed" }).eq("id", id).select());
