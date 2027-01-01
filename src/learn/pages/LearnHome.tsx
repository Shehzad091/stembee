import { useQuery } from "@tanstack/react-query";
import { LoaderCircle, Sparkles, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import { PlayCircle } from "lucide-react";
import { badgesFor } from "@/lib/badges";
import {
  fetchAccess,
  fetchCatalog,
  fetchCompletions,
  fetchProgress,
  fetchQuizAttempts,
  fetchSubmissions,
  MAIN_SITE_URL,
  signInUrl,
  signUpUrl,
  type CatalogCourse,
} from "@/lib/learn";
import CourseCard from "../CourseCard";
import { Avatar } from "../LearnLayout";
import { useLearner } from "../LearnerContext";

const Loading = ({ label }: { label: string }) => (
  <div className="flex justify-center py-20" role="status" aria-label={label}>
    <LoaderCircle className="h-9 w-9 animate-spin text-orange-500" />
  </div>
);

const Catalog = ({ studentId }: { studentId: string | null }) => {
  const catalog = useQuery({ queryKey: ["learn", "catalog"], queryFn: fetchCatalog });
  const access = useQuery({
    queryKey: ["learn", "access", studentId],
    queryFn: () => fetchAccess(studentId!),
    enabled: Boolean(studentId),
  });
  const progress = useQuery({
    queryKey: ["learn", "progress", studentId],
    queryFn: () => fetchProgress(studentId!),
    enabled: Boolean(studentId),
  });

  if (catalog.isLoading) return <Loading label="Loading courses" />;
  if (catalog.error)
    return (
      <p role="alert" className="rounded-2xl bg-red-50 p-6 text-red-700">
        We could not load the courses. Please refresh the page.
      </p>
    );

  const statusOf = (courseId: string) => access.data?.find((row) => row.course_id === courseId)?.status;
  const doneIds = new Set((progress.data ?? []).filter((p) => p.status === "completed").map((p) => p.lesson_id));
  const percentOf = (course: CatalogCourse) =>
    course.lessonCount ? Math.round((course.lessonIds.filter((id) => doneIds.has(id)).length / course.lessonCount) * 100) : 0;
  const courses = catalog.data ?? [];
  const mine = courses.filter((course) => statusOf(course.id) === "active");
  const others = courses.filter((course) => statusOf(course.id) !== "active");

  if (courses.length === 0) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-orange-200 bg-white p-10 text-center">
        <Sparkles className="mx-auto h-10 w-10 text-orange-400" aria-hidden="true" />
        <h2 className="mt-3 text-xl font-extrabold">Courses are on their way!</h2>
        <p className="mt-2 text-slate-600">New self-paced courses will appear here soon.</p>
      </div>
    );
  }

  return (
    <>
      {studentId && (
        <section aria-label="My courses" className="mb-12">
          <h2 className="mb-4 text-2xl font-extrabold sm:text-2xl">My courses</h2>
          {mine.length === 0 ? (
            <p className="rounded-3xl bg-white p-6 text-slate-600 shadow-sm">
              No courses unlocked yet. Pick one below and ask for access. It opens as soon as STEMbee approves it.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {mine.map((course) => (
                <CourseCard key={course.id} course={course} status="active" percent={percentOf(course)} />
              ))}
            </div>
          )}
        </section>
      )}

      {others.length > 0 && (
        <section aria-label="Explore courses">
          <h2 className="mb-4 text-2xl font-extrabold">{studentId ? "Explore more courses" : "Explore courses"}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((course) => (
              <CourseCard key={course.id} course={course} status={statusOf(course.id)} />
            ))}
          </div>
        </section>
      )}
    </>
  );
};

const ContinueAndAchievements = ({ studentId }: { studentId: string }) => {
  const catalog = useQuery({ queryKey: ["learn", "catalog"], queryFn: fetchCatalog });
  const progress = useQuery({ queryKey: ["learn", "progress", studentId], queryFn: () => fetchProgress(studentId) });
  const attempts = useQuery({ queryKey: ["learn", "attempts", studentId], queryFn: () => fetchQuizAttempts(studentId) });
  const submissions = useQuery({ queryKey: ["learn", "submissions", studentId], queryFn: () => fetchSubmissions(studentId) });
  const completions = useQuery({ queryKey: ["learn", "completions", studentId], queryFn: () => fetchCompletions(studentId) });

  const rows = progress.data ?? [];
  const completed = rows.filter((r) => r.status === "completed").length;
  const badges = badgesFor({
    completedLessons: completed,
    perfectQuizzes: (attempts.data ?? []).filter((a) => a.total > 0 && a.score === a.total).length,
    projectsSubmitted: (submissions.data ?? []).length,
    coursesCompleted: (completions.data ?? []).length,
  });

  // The most recent lesson still in progress, to pick up where they left off.
  const latest = [...rows].filter((r) => r.status === "started").sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0];
  const latestCourse = latest ? catalog.data?.find((c) => c.lessonIds.includes(latest.lesson_id)) : undefined;
  const courseTitle = (id: string) => catalog.data?.find((c) => c.id === id)?.title ?? "Course";

  if (rows.length === 0) return null;

  return (
    <div className="mb-12 grid gap-6 lg:grid-cols-[1fr_1fr]">
      {latest && latestCourse ? (
        <Link
          to={`/courses/${latestCourse.slug}/lessons/${latest.lesson_id}`}
          className="flex items-center gap-4 rounded-3xl bg-gradient-to-br from-orange-500 to-yellow-400 p-6 text-white shadow-md transition hover:-translate-y-1 hover:shadow-xl"
        >
          <PlayCircle className="h-14 w-14 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-orange-50">Continue learning</p>
            <p className="text-xl font-extrabold">{latestCourse.title}</p>
          </div>
        </Link>
      ) : (
        <div className="flex items-center gap-4 rounded-3xl bg-gradient-to-br from-orange-500 to-yellow-400 p-6 text-white shadow-md">
          <p className="text-5xl" aria-hidden="true">⭐</p>
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-orange-50">Stars collected</p>
            <p className="text-3xl font-extrabold">{completed}</p>
          </div>
        </div>
      )}

      <section aria-label="My badges" className="rounded-3xl bg-white p-6 shadow-md">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-extrabold">My badges</h2>
          <p className="text-sm font-bold text-orange-600">⭐ {completed} {completed === 1 ? "star" : "stars"}</p>
        </div>
        <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6">
          {badges.map((b) => (
            <li key={b.id} title={b.description} className={`flex flex-col items-center gap-1 rounded-2xl p-2 text-center ${b.earned ? "bg-amber-50" : "opacity-35 grayscale"}`}>
              <span className="text-3xl" aria-hidden="true">{b.emoji}</span>
              <span className="text-xs font-bold leading-tight">{b.title}</span>
              <span className="sr-only">{b.earned ? "earned" : `not yet: ${b.description}`}</span>
            </li>
          ))}
        </ul>
        {(completions.data ?? []).length > 0 && (
          <div className="mt-5 border-t border-orange-100 pt-4">
            <h3 className="font-extrabold">🎓 Certificates</h3>
            <ul className="mt-2 space-y-1">
              {(completions.data ?? []).map((c) => (
                <li key={c.certificate_code}>
                  <Link to={`/certificates/${c.certificate_code}`} className="font-semibold text-orange-600 hover:underline">{courseTitle(c.course_id)}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
};

const WhoIsLearning = () => {
  const { learners, choose } = useLearner();

  if (learners.length === 0) {
    return (
      <section aria-label="Who's learning?" className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center shadow-md">
        <UserPlus className="mx-auto h-12 w-12 text-orange-400" aria-hidden="true" />
        <h1 className="mt-3 text-2xl font-extrabold">Add your child to get started</h1>
        <p className="mt-2 text-slate-600">
          Add each child once on your STEMbee dashboard, then come back here to choose who's learning.
        </p>
        <Button asChild className="mt-6 bg-orange-500 font-bold hover:bg-orange-600">
          <a href={`${MAIN_SITE_URL}/dashboard`}>Add a child</a>
        </Button>
      </section>
    );
  }

  return (
    <section aria-label="Who's learning?" className="py-6 text-center">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Who's learning today?</h1>
      <div className="mt-10 flex flex-wrap justify-center gap-6">
        {learners.map((learner) => (
          <button
            key={learner.id}
            type="button"
            onClick={() => choose(learner.id)}
            className="flex w-40 flex-col items-center gap-3 rounded-3xl bg-white p-6 shadow-md transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
          >
            <Avatar name={learner.full_name} size="lg" />
            <span className="text-lg font-bold">{learner.full_name}</span>
            {learner.grade && <span className="text-sm text-slate-500">{learner.grade}</span>}
          </button>
        ))}
      </div>
      <a href={`${MAIN_SITE_URL}/dashboard`} className="mt-10 inline-block text-sm font-semibold text-orange-600 hover:underline">
        Add another child
      </a>
    </section>
  );
};

const LearnHome = () => {
  const { user } = useAuth();
  const { current, loading } = useLearner();

  if (!user) {
    return (
      <>
        <section className="mb-12 overflow-hidden rounded-[2rem] bg-gradient-to-br from-orange-500 via-orange-400 to-yellow-400 px-6 py-12 text-white sm:px-12">
          <h1 className="max-w-2xl text-3xl font-black sm:text-5xl">Learn coding, AI and robotics at your own pace</h1>
          <p className="mt-4 max-w-xl text-lg text-orange-50">
            Short videos, fun quizzes and hands-on projects made for kids, with stars and certificates along the way.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-white font-bold text-orange-600 hover:bg-orange-50">
              <a href={signUpUrl()}>Create a free account</a>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white bg-transparent font-bold text-white hover:bg-white/15 hover:text-white">
              <a href={signInUrl()}>Sign in</a>
            </Button>
          </div>
        </section>
        <Catalog studentId={null} />
      </>
    );
  }

  if (loading) return <Loading label="Loading your family" />;
  if (!current) return <WhoIsLearning />;

  return (
    <>
      <h1 className="mb-8 text-3xl font-extrabold">Hi {current.full_name.split(" ")[0]}! 👋</h1>
      <ContinueAndAchievements studentId={current.id} />
      <Catalog studentId={current.id} />
    </>
  );
};

export default LearnHome;
