import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FileText, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  deleteMaterial,
  deleteQuestion,
  getLessonContent,
  listMaterials,
  listQuestions,
  saveLessonContent,
  saveQuestion,
  updateLesson,
  uploadMaterial,
  type Lesson,
  type LessonKind,
  type QuizQuestion,
} from "@/lib/adminLearn";
import { youtubeIdFrom, youtubeWatchUrl } from "@/lib/youtube";
import { Field, numberOrNull, selectClassName, useAction } from "./shared";

const KINDS: { value: LessonKind; label: string }[] = [
  { value: "video", label: "Video lesson" },
  { value: "reading", label: "Reading" },
  { value: "quiz", label: "Quiz" },
  { value: "project", label: "Mini project" },
];

const Details = ({ lesson }: { lesson: Lesson }) => {
  const { run, busy } = useAction();
  const [form, setForm] = useState({
    title: lesson.title,
    kind: lesson.kind,
    duration: lesson.duration_minutes?.toString() ?? "",
    is_preview: lesson.is_preview,
    is_published: lesson.is_published,
  });

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        run(
          () =>
            updateLesson(lesson.id, {
              title: form.title.trim(),
              kind: form.kind,
              duration_minutes: numberOrNull(form.duration),
              is_preview: form.is_preview,
              is_published: form.is_published,
            }),
          "Lesson saved",
        );
      }}
    >
      <Field label="Lesson title" htmlFor="lesson-title">
        <Input id="lesson-title" value={form.title} onChange={(e) => setForm((c) => ({ ...c, title: e.target.value }))} required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Type" htmlFor="lesson-kind">
          <select id="lesson-kind" className={selectClassName} value={form.kind} onChange={(e) => setForm((c) => ({ ...c, kind: e.target.value as LessonKind }))}>
            {KINDS.map((k) => (
              <option key={k.value} value={k.value}>{k.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Length (minutes)" htmlFor="lesson-duration">
          <Input id="lesson-duration" type="number" min={1} value={form.duration} onChange={(e) => setForm((c) => ({ ...c, duration: e.target.value }))} />
        </Field>
      </div>
      <label className="flex items-center gap-3 text-sm font-medium">
        <Switch checked={form.is_published} onCheckedChange={(checked) => setForm((c) => ({ ...c, is_published: checked }))} />
        Published (families can see it)
      </label>
      <label className="flex items-center gap-3 text-sm font-medium">
        <Switch checked={form.is_preview} onCheckedChange={(checked) => setForm((c) => ({ ...c, is_preview: checked }))} />
        Free preview (any signed-in family can watch it)
      </label>
      <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save details"}</Button>
    </form>
  );
};

const VideoAndNotes = ({ lesson }: { lesson: Lesson }) => {
  const { run, busy } = useAction();
  const { data: content, isLoading } = useQuery({ queryKey: ["admin", "lesson-content", lesson.id], queryFn: () => getLessonContent(lesson.id) });
  const [link, setLink] = useState("");
  const [notes, setNotes] = useState("");
  const [instructions, setInstructions] = useState("");

  useEffect(() => {
    if (content !== undefined) {
      setLink(content?.youtube_video_id ? youtubeWatchUrl(content.youtube_video_id) : "");
      setNotes(content?.notes ?? "");
      setInstructions(content?.project_instructions ?? "");
    }
  }, [content]);

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading...</p>;
  const videoId = link.trim() ? youtubeIdFrom(link) : null;
  const linkProblem = link.trim() !== "" && !videoId;

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (linkProblem) return;
        run(() => saveLessonContent(lesson.id, { youtube_video_id: videoId, notes: notes.trim() || null, project_instructions: instructions.trim() || null }), "Lesson content saved");
      }}
    >
      <Field label="YouTube video link" htmlFor="lesson-video" hint="Upload to YouTube as Unlisted and Made for kids, then paste the link here.">
        <Input id="lesson-video" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://youtu.be/..." />
      </Field>
      {linkProblem && <p role="alert" className="text-sm text-destructive">That doesn't look like a YouTube video link.</p>}
      {videoId && (
        <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
          <iframe
            title="Video preview"
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`}
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
      <Field label="Notes for the lesson (optional)" htmlFor="lesson-notes" hint="Shown under the video. Keep it short and simple.">
        <Textarea id="lesson-notes" rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>
      {lesson.kind === "project" && (
        <Field label="Project instructions" htmlFor="lesson-project" hint="What to build, and where to share it (for example a Scratch project link).">
          <Textarea id="lesson-project" rows={5} value={instructions} onChange={(e) => setInstructions(e.target.value)} />
        </Field>
      )}
      <Button type="submit" disabled={busy || linkProblem}>{busy ? "Saving..." : "Save content"}</Button>
    </form>
  );
};

const Worksheets = ({ lesson }: { lesson: Lesson }) => {
  const { run, busy } = useAction();
  const { data: materials = [] } = useQuery({ queryKey: ["admin", "materials", lesson.id], queryFn: () => listMaterials(lesson.id) });
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");

  return (
    <div className="space-y-4">
      {materials.length === 0 ? (
        <p className="text-sm text-muted-foreground">No worksheets yet.</p>
      ) : (
        <ul className="divide-y rounded-md border">
          {materials.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-3 p-3 text-sm">
              <span className="flex items-center gap-2"><FileText className="h-4 w-4" />{m.title}</span>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Delete ${m.title}`}
                disabled={busy}
                onClick={() => window.confirm(`Delete ${m.title}?`) && run(() => deleteMaterial(m), "Worksheet deleted")}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form
        className="space-y-3 rounded-md border p-3"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!file) return;
          const ok = await run(() => uploadMaterial(lesson.id, file, title), "Worksheet uploaded");
          if (ok) {
            setFile(null);
            setTitle("");
            (event.target as HTMLFormElement).reset();
          }
        }}
      >
        <Field label="File (PDF, image, Scratch .sb3, up to 25 MB)" htmlFor="material-file">
          <Input id="material-file" type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required />
        </Field>
        <Field label="Name shown to students" htmlFor="material-title">
          <Input id="material-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Worksheet 1" />
        </Field>
        <Button type="submit" disabled={busy || !file}>{busy ? "Uploading..." : "Upload"}</Button>
      </form>
    </div>
  );
};

const emptyQuestion = { question: "", options: ["", "", ""], answer_index: 0, explanation: "" };

const QuestionForm = ({ lessonId, question, position, onDone }: { lessonId: string; question?: QuizQuestion; position: number; onDone: () => void }) => {
  const { run, busy } = useAction();
  const [form, setForm] = useState(
    question ? { question: question.question, options: [...question.options], answer_index: question.answer_index, explanation: question.explanation ?? "" } : emptyQuestion,
  );
  const setOption = (i: number, value: string) => setForm((c) => ({ ...c, options: c.options.map((o, j) => (j === i ? value : o)) }));

  return (
    <form
      className="space-y-3 rounded-md border p-3"
      onSubmit={async (event) => {
        event.preventDefault();
        if (await run(() => saveQuestion(lessonId, form, position, question?.id), question ? "Question updated" : "Question added")) onDone();
      }}
    >
      <Field label="Question" htmlFor={`q-${question?.id ?? "new"}`}>
        <Input id={`q-${question?.id ?? "new"}`} value={form.question} onChange={(e) => setForm((c) => ({ ...c, question: e.target.value }))} required />
      </Field>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Answers (tick the correct one)</legend>
        {form.options.map((option, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              type="radio"
              name={`correct-${question?.id ?? "new"}`}
              aria-label={`Option ${i + 1} is correct`}
              checked={form.answer_index === i}
              onChange={() => setForm((c) => ({ ...c, answer_index: i }))}
            />
            <Input aria-label={`Option ${i + 1}`} value={option} onChange={(e) => setOption(i, e.target.value)} placeholder={`Option ${i + 1}`} />
          </div>
        ))}
        {form.options.length < 6 && (
          <Button type="button" variant="outline" size="sm" onClick={() => setForm((c) => ({ ...c, options: [...c.options, ""] }))}>Add option</Button>
        )}
      </fieldset>
      <Field label="Explanation shown after answering (optional)" htmlFor={`e-${question?.id ?? "new"}`}>
        <Input id={`e-${question?.id ?? "new"}`} value={form.explanation} onChange={(e) => setForm((c) => ({ ...c, explanation: e.target.value }))} />
      </Field>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={busy}>{busy ? "Saving..." : "Save question"}</Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  );
};

const Quiz = ({ lesson }: { lesson: Lesson }) => {
  const { run, busy } = useAction();
  const { data: questions = [] } = useQuery({ queryKey: ["admin", "questions", lesson.id], queryFn: () => listQuestions(lesson.id) });
  const [editing, setEditing] = useState<string | "new" | null>(null);

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Students pass with 60% or more. Correct answers are never sent to their browser before they answer.</p>
      {questions.map((q, i) =>
        editing === q.id ? (
          <QuestionForm key={q.id} lessonId={lesson.id} question={q} position={q.position} onDone={() => setEditing(null)} />
        ) : (
          <div key={q.id} className="rounded-md border p-3 text-sm">
            <div className="flex items-start justify-between gap-2">
              <p className="font-medium">{i + 1}. {q.question}</p>
              <div className="flex gap-1">
                <Button size="sm" variant="outline" onClick={() => setEditing(q.id)}>Edit</Button>
                <Button size="sm" variant="ghost" aria-label="Delete question" disabled={busy} onClick={() => window.confirm("Delete this question?") && run(() => deleteQuestion(q.id), "Question deleted")}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <ul className="mt-2 space-y-0.5">
              {q.options.map((o, j) => (
                <li key={j} className={j === q.answer_index ? "font-semibold text-green-700" : "text-muted-foreground"}>
                  {j === q.answer_index ? "✓ " : "• "}{o}
                </li>
              ))}
            </ul>
          </div>
        ),
      )}
      {editing === "new" ? (
        <QuestionForm lessonId={lesson.id} position={(questions.at(-1)?.position ?? 0) + 1} onDone={() => setEditing(null)} />
      ) : (
        <Button variant="outline" onClick={() => setEditing("new")}>Add a question</Button>
      )}
    </div>
  );
};

/** Everything about one lesson, in tabs. */
const LessonEditor = ({ lesson }: { lesson: Lesson }) => (
  <Tabs defaultValue="details">
    <TabsList className="flex-wrap">
      <TabsTrigger value="details">Details</TabsTrigger>
      <TabsTrigger value="content">Video & notes</TabsTrigger>
      <TabsTrigger value="worksheets">Worksheets</TabsTrigger>
      <TabsTrigger value="quiz">Quiz</TabsTrigger>
    </TabsList>
    <TabsContent value="details" className="pt-4"><Details lesson={lesson} /></TabsContent>
    <TabsContent value="content" className="pt-4"><VideoAndNotes lesson={lesson} /></TabsContent>
    <TabsContent value="worksheets" className="pt-4"><Worksheets lesson={lesson} /></TabsContent>
    <TabsContent value="quiz" className="pt-4"><Quiz lesson={lesson} /></TabsContent>
  </Tabs>
);

export default LessonEditor;
