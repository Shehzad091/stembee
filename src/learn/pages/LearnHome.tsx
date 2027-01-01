import { useQuery } from "@tanstack/react-query";
import { LoaderCircle, Sparkles, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { fetchAccess, fetchCatalog, MAIN_SITE_URL, signInUrl, signUpUrl } from "@/lib/learn";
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

  if (catalog.isLoading) return <Loading label="Loading courses" />;
  if (catalog.error)
    return (
      <p role="alert" className="rounded-2xl bg-red-50 p-6 text-red-700">
        We could not load the courses. Please refresh the page.
      </p>
    );

  const statusOf = (courseId: string) => access.data?.find((row) => row.course_id === courseId)?.status;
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
                <CourseCard key={course.id} course={course} status="active" />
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
      <Catalog studentId={current.id} />
    </>
  );
};

export default LearnHome;
