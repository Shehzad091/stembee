import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, FileText, HelpCircle, LoaderCircle, Lock, PlayCircle, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { fetchAccess, fetchCourseOutline, requestCourseAccess, signInUrl, type OutlineLesson } from "@/lib/learn";
import { AccessBadge } from "../CourseCard";
import { useLearner } from "../LearnerContext";

const KIND_ICON = { video: PlayCircle, reading: FileText, quiz: HelpCircle, project: Wrench } as const;

const LessonRow = ({ lesson, unlocked }: { lesson: OutlineLesson; unlocked: boolean }) => {
  const Icon = KIND_ICON[lesson.kind];
  const open = unlocked || lesson.is_preview;
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <Icon className={`h-5 w-5 shrink-0 ${open ? "text-orange-500" : "text-slate-300"}`} aria-hidden="true" />
      <span className={`flex-1 font-medium ${open ? "" : "text-slate-400"}`}>{lesson.title}</span>
      {lesson.is_preview && !unlocked && (
        <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-800">Free preview</span>
      )}
      {lesson.duration_minutes && <span className="text-xs text-slate-500">{lesson.duration_minutes} min</span>}
      {!open && <Lock className="h-4 w-4 text-slate-300" aria-label="Locked" />}
    </li>
  );
};

const CoursePage = () => {
  const { slug = "" } = useParams();
  const { user } = useAuth();
  const { current } = useLearner();
  const queryClient = useQueryClient();
  const [requesting, setRequesting] = useState(false);
  const [requestError, setRequestError] = useState("");

  const outline = useQuery({ queryKey: ["learn", "course", slug], queryFn: () => fetchCourseOutline(slug) });
  const access = useQuery({
    queryKey: ["learn", "access", current?.id ?? null],
    queryFn: () => fetchAccess(current!.id),
    enabled: Boolean(current),
  });

  if (outline.isLoading) {
    return (
      <div className="flex justify-center py-20" role="status" aria-label="Loading course">
        <LoaderCircle className="h-9 w-9 animate-spin text-orange-500" />
      </div>
    );
  }

  const course = outline.data;
  if (!course) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-2xl font-extrabold">Course not found</h1>
        <Link to="/" className="mt-4 inline-block font-semibold text-orange-600 hover:underline">Back to all courses</Link>
      </div>
    );
  }

  const status = access.data?.find((row) => row.course_id === course.id)?.status;
  const unlocked = status === "active";
  const lessonCount = course.modules.reduce((sum, module) => sum + module.lessons.length, 0);

  const request = async () => {
    if (!current) return;
    setRequesting(true);
    setRequestError("");
    try {
      await requestCourseAccess(current.id, course.id);
      await queryClient.invalidateQueries({ queryKey: ["learn", "access"] });
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setRequesting(false);
    }
  };

  return (
    <>
      <Link to="/" className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:underline">
        <ArrowLeft className="h-4 w-4" /> All courses
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {user && current && <AccessBadge status={status} />}
            <span className="text-sm font-semibold text-slate-500">
              {lessonCount} {lessonCount === 1 ? "lesson" : "lessons"} · {course.language_label}
              {course.age_group ? ` · ${course.age_group}` : ""}
            </span>
          </div>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl">{course.title}</h1>
          {(course.summary ?? course.description) && <p className="mt-3 text-lg text-slate-600">{course.summary ?? course.description}</p>}

          <div className="mt-8 space-y-6">
            {course.modules.length === 0 && (
              <p className="rounded-3xl bg-white p-6 text-slate-600 shadow-sm">Lessons for this course are being prepared.</p>
            )}
            {course.modules.map((module, index) => (
              <section key={module.id} aria-label={module.title} className="overflow-hidden rounded-3xl bg-white shadow-sm">
                <h2 className="border-b border-orange-100 bg-orange-50 px-4 py-3 text-lg font-extrabold">
                  <span className="mr-2 text-orange-500">{index + 1}.</span>
                  {module.title}
                </h2>
                <ul className="divide-y divide-slate-100">
                  {module.lessons.map((lesson) => (
                    <LessonRow key={lesson.id} lesson={lesson} unlocked={unlocked} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>

        <aside className="h-fit rounded-3xl bg-white p-6 shadow-md lg:sticky lg:top-24" aria-label="Access">
          {!user ? (
            <>
              <h2 className="text-lg font-extrabold">Start this course</h2>
              <p className="mt-2 text-sm text-slate-600">Sign in to watch the free preview and ask for access.</p>
              <Button asChild className="mt-4 w-full bg-orange-500 font-bold hover:bg-orange-600">
                <a href={signInUrl()}>Sign in</a>
              </Button>
            </>
          ) : !current ? (
            <>
              <h2 className="text-lg font-extrabold">Who's learning?</h2>
              <p className="mt-2 text-sm text-slate-600">Choose your child on the home page first.</p>
              <Button asChild variant="outline" className="mt-4 w-full">
                <Link to="/">Choose a child</Link>
              </Button>
            </>
          ) : unlocked ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-green-600" aria-hidden="true" />
              <h2 className="mt-2 text-lg font-extrabold">Unlocked for {current.full_name.split(" ")[0]}!</h2>
              <p className="mt-2 text-sm text-slate-600">Every lesson in this course is open.</p>
            </div>
          ) : status === "pending" ? (
            <>
              <h2 className="text-lg font-extrabold">Request sent</h2>
              <p className="mt-2 text-sm text-slate-600">
                STEMbee will unlock this course for {current.full_name.split(" ")[0]} once payment is received.
              </p>
              {course.access_instructions && (
                <p className="mt-4 whitespace-pre-line rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">{course.access_instructions}</p>
              )}
            </>
          ) : (
            <>
              <h2 className="text-lg font-extrabold">Get this course for {current.full_name.split(" ")[0]}</h2>
              {course.access_instructions ? (
                <p className="mt-3 whitespace-pre-line rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">{course.access_instructions}</p>
              ) : (
                <p className="mt-2 text-sm text-slate-600">Ask for access, and STEMbee will get in touch about payment.</p>
              )}
              {requestError && <p role="alert" className="mt-3 text-sm text-red-600">{requestError}</p>}
              <Button onClick={request} disabled={requesting} className="mt-4 w-full bg-orange-500 font-bold hover:bg-orange-600">
                {requesting ? "Sending..." : "Request access"}
              </Button>
            </>
          )}
        </aside>
      </div>
    </>
  );
};

export default CoursePage;
