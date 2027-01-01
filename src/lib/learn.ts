// Data for learn.thestembee.com. Row-level security decides what each family
// can read; these queries only shape it for the pages.
import { supabase } from "@/integrations/supabase/client";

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
  ) as (Omit<CatalogCourse, "lessonCount"> & { course_modules: { lessons: { id: string }[] }[] })[];

  return courses.map(({ course_modules, ...course }) => ({
    ...course,
    lessonCount: course_modules.reduce((sum, module) => sum + module.lessons.length, 0),
  }));
};

export type AccessRow = { course_id: string; status: "pending" | "active" | "revoked" };

/** Which courses this child has access to, or has asked for. */
export const fetchAccess = async (studentId: string): Promise<AccessRow[]> =>
  must(await supabase.from("course_access").select("course_id, status").eq("student_id", studentId)) as AccessRow[];

export const requestCourseAccess = async (studentId: string, courseId: string) =>
  must(await supabase.rpc("request_course_access", { p_student_id: studentId, p_course_id: courseId }));

export type OutlineLesson = {
  id: string;
  title: string;
  kind: "video" | "reading" | "quiz" | "project";
  duration_minutes: number | null;
  is_preview: boolean;
  position: number;
};
export type OutlineModule = { id: string; title: string; position: number; lessons: OutlineLesson[] };
export type CourseOutline = Omit<CatalogCourse, "lessonCount"> & {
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
