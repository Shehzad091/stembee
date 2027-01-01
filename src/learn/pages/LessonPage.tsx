import { useCallback, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, CheckCircle2, Download, FileText, LoaderCircle, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import {
  allLessons,
  fetchAccess,
  fetchCourseOutline,
  fetchLessonDetail,
  fetchProgress,
  fetchSubmissions,
  materialDownloadUrl,
  recordProgress,
  signInUrl,
} from "@/lib/learn";
import ProjectPanel from "../ProjectPanel";
import QuizPanel from "../QuizPanel";
import YouTubePlayer from "../YouTubePlayer";
import { useLearner } from "../LearnerContext";

const Centered = ({ children }: { children: React.ReactNode }) => <div className="mx-auto max-w-lg py-16 text-center">{children}</div>;

const LessonPage = () => {
  const { slug = "", lessonId = "" } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { current } = useLearner();
  const studentId = current?.id ?? null;

  const outline = useQuery({ queryKey: ["learn", "course", slug], queryFn: () => fetchCourseOutline(slug) });
  const access = useQuery({ queryKey: ["learn", "access", studentId], queryFn: () => fetchAccess(studentId!), enabled: Boolean(studentId) });
  const progress = useQuery({ queryKey: ["learn", "progress", studentId], queryFn: () => fetchProgress(studentId!), enabled: Boolean(studentId) });
  const submissions = useQuery({ queryKey: ["learn", "submissions", studentId], queryFn: () => fetchSubmissions(studentId!), enabled: Boolean(studentId) });
  const detail = useQuery({ queryKey: ["learn", "lesson", lessonId, user?.id ?? null], queryFn: () => fetchLessonDetail(lessonId), enabled: Boolean(user) });

  const lastSaved = useRef(0);
  const refreshProgress = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["learn", "progress"] });
    queryClient.invalidateQueries({ queryKey: ["learn", "completions"] });
  }, [queryClient]);

  const markDone = useCallback(
    async (seconds = 0) => {
      if (!studentId) return;
      try {
        await recordProgress(studentId, lessonId, seconds, true);
        toast({ title: "⭐ Lesson complete!", description: "Great job, keep going!" });
        refreshProgress();
      } catch (e) {
        toast({ title: "Could not save your progress", description: e instanceof Error ? e.message : undefined, variant: "destructive" });
      }
    },
    [studentId, lessonId, refreshProgress],
  );

  const saveProgress = useCallback(
    (seconds: number) => {
      if (!studentId || Math.abs(seconds - lastSaved.current) < 5) return;
      lastSaved.current = seconds;
      recordProgress(studentId, lessonId, seconds, false).catch(() => undefined);
    },
    [studentId, lessonId],
  );

  if (outline.isLoading) {
    return (
      <div className="flex justify-center py-20" role="status" aria-label="Loading lesson">
        <LoaderCircle className="h-9 w-9 animate-spin text-orange-500" />
      </div>
    );
  }

  const course = outline.data;
  const lessons = course ? allLessons(course) : [];
  const index = lessons.findIndex((l) => l.id === lessonId);
  const lesson = lessons[index];
  if (!course || !lesson) {
    return (
      <Centered>
        <h1 className="text-2xl font-extrabold">Lesson not found</h1>
        <Link to={`/courses/${slug}`} className="mt-4 inline-block font-semibold text-orange-600 hover:underline">Back to the course</Link>
      </Centered>
    );
  }

  const module = course.modules.find((m) => m.lessons.some((l) => l.id === lesson.id))!;
  const unlocked = access.data?.some((a) => a.course_id === course.id && a.status === "active") ?? false;
  const mine = progress.data?.find((p) => p.lesson_id === lesson.id);
  const done = mine?.status === "completed";
  const prev = lessons[index - 1];
  const next = lessons[index + 1];
  const canOpen = (l: typeof lesson) => unlocked || l.is_preview;

  if (!user) {
    return (
      <Centered>
        <Lock className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
        <h1 className="mt-3 text-2xl font-extrabold">Sign in to watch</h1>
        <Button asChild className="mt-5 bg-orange-500 font-bold hover:bg-orange-600"><a href={signInUrl()}>Sign in</a></Button>
      </Centered>
    );
  }
  if (!current) {
    return (
      <Centered>
        <h1 className="text-2xl font-extrabold">Who's learning?</h1>
        <p className="mt-2 text-slate-600">Choose your child first.</p>
        <Button asChild variant="outline" className="mt-5"><Link to="/">Choose a child</Link></Button>
      </Centered>
    );
  }
  if (!canOpen(lesson)) {
    return (
      <Centered>
        <Lock className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
        <h1 className="mt-3 text-2xl font-extrabold">This lesson is locked</h1>
        <p className="mt-2 text-slate-600">Ask for access to {course.title} to open every lesson.</p>
        <Button asChild className="mt-5 bg-orange-500 font-bold hover:bg-orange-600"><Link to={`/courses/${slug}`}>See the course</Link></Button>
      </Centered>
    );
  }

  const content = detail.data?.content;
  const questions = detail.data?.questions ?? [];
  const materials = detail.data?.materials ?? [];
  const submission = submissions.data?.find((s) => s.lesson_id === lesson.id);

  const download = async (path: string) => {
    try {
      window.location.assign(await materialDownloadUrl(path));
    } catch (e) {
      toast({ title: "Download failed", description: e instanceof Error ? e.message : undefined, variant: "destructive" });
    }
  };

  return (
    <article aria-label={lesson.title} className="mx-auto max-w-4xl">
      <Link to={`/courses/${slug}`} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:underline">
        <ArrowLeft className="h-4 w-4" /> {course.title}
      </Link>
      <p className="text-sm font-semibold text-slate-500">{module.title} · Lesson {index + 1} of {lessons.length}</p>
      <h1 className="mt-1 flex flex-wrap items-center gap-3 text-3xl font-black">
        {lesson.title}
        {done && <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-green-800"><CheckCircle2 className="h-4 w-4" />Done</span>}
      </h1>

      <div className="mt-6 space-y-6">
        {detail.isLoading ? (
          <div className="flex justify-center py-10" role="status" aria-label="Loading lesson content"><LoaderCircle className="h-8 w-8 animate-spin text-orange-500" /></div>
        ) : (
          <>
            {content?.youtube_video_id && (
              <YouTubePlayer
                videoId={content.youtube_video_id}
                startAt={done ? 0 : mine?.last_position_seconds ?? 0}
                onProgress={(seconds) => saveProgress(seconds)}
                onComplete={(seconds) => !done && markDone(seconds)}
              />
            )}

            {content?.notes && <section aria-label="Notes" className="whitespace-pre-line rounded-3xl bg-white p-6 text-lg leading-relaxed shadow-sm">{content.notes}</section>}

            {materials.length > 0 && (
              <section aria-label="Worksheets" className="rounded-3xl bg-white p-6 shadow-sm">
                <h2 className="text-lg font-extrabold">📄 Worksheets</h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {materials.map((m) => (
                    <li key={m.id}>
                      <button type="button" onClick={() => download(m.storage_path)} className="flex w-full items-center gap-3 rounded-2xl border-2 border-orange-100 p-3 text-left font-semibold hover:border-orange-300">
                        <FileText className="h-5 w-5 text-orange-500" aria-hidden="true" />
                        <span className="flex-1">{m.title}</span>
                        <Download className="h-4 w-4 text-slate-400" aria-label="Download" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {questions.length > 0 && (
              <QuizPanel
                key={lesson.id}
                studentId={current.id}
                lessonId={lesson.id}
                questions={questions}
                onFinished={(r) => {
                  refreshProgress();
                  queryClient.invalidateQueries({ queryKey: ["learn", "attempts"] });
                  if (r.passed && !done) toast({ title: "⭐ Lesson complete!", description: "Quiz passed!" });
                }}
              />
            )}

            {lesson.kind === "project" && (
              <ProjectPanel
                key={lesson.id}
                studentId={current.id}
                lessonId={lesson.id}
                instructions={content?.project_instructions ?? null}
                submission={submission}
                onSubmitted={() => {
                  refreshProgress();
                  queryClient.invalidateQueries({ queryKey: ["learn", "submissions"] });
                  toast({ title: "🚀 Project submitted!", description: "Your teacher will take a look." });
                }}
              />
            )}

            {!content && questions.length === 0 && lesson.kind !== "project" && (
              <p className="rounded-3xl bg-white p-6 text-slate-600 shadow-sm">This lesson is being prepared. Check back soon!</p>
            )}

            {!done && (lesson.kind === "video" || lesson.kind === "reading") && questions.length === 0 && (
              <div className="text-center">
                <Button size="lg" variant="outline" onClick={() => markDone(mine?.last_position_seconds ?? 0)}>
                  <CheckCircle2 className="mr-2 h-5 w-5" /> I've finished this lesson
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <nav aria-label="Lesson navigation" className="mt-10 flex justify-between gap-3 border-t border-orange-100 pt-6">
        {prev ? (
          <Button variant="outline" onClick={() => navigate(`/courses/${slug}/lessons/${prev.id}`)}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Previous
          </Button>
        ) : <span />}
        {next && canOpen(next) ? (
          <Button className="bg-orange-500 font-bold hover:bg-orange-600" onClick={() => navigate(`/courses/${slug}/lessons/${next.id}`)}>
            Next lesson <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button variant="outline" onClick={() => navigate(`/courses/${slug}`)}>Back to the course</Button>
        )}
      </nav>
    </article>
  );
};

export default LessonPage;
