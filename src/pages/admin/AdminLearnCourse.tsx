import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowLeft, ArrowUp, Eye, EyeOff, FileText, HelpCircle, PlayCircle, Plus, Trash2, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  addLesson,
  addModule,
  deleteLesson,
  deleteModule,
  getCourse,
  getCourseTree,
  swapPositions,
  updateModule,
  type Lesson,
  type LessonKind,
} from "@/lib/adminLearn";
import LessonEditor from "./LessonEditor";
import { ListState, PageHeader, selectClassName, useAction } from "./shared";

const KIND_ICON = { video: PlayCircle, reading: FileText, quiz: HelpCircle, project: Wrench } as const;

const AddLessonForm = ({ moduleId, position }: { moduleId: string; position: number }) => {
  const { run, busy } = useAction();
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<LessonKind>("video");
  return (
    <form
      className="flex flex-wrap items-center gap-2 border-t p-3"
      onSubmit={async (event) => {
        event.preventDefault();
        if (await run(() => addLesson(moduleId, title.trim(), kind, position), "Lesson added")) setTitle("");
      }}
    >
      <Input aria-label="New lesson title" placeholder="New lesson title" value={title} onChange={(e) => setTitle(e.target.value)} required className="min-w-48 flex-1" />
      <select aria-label="New lesson type" className={`${selectClassName} w-40`} value={kind} onChange={(e) => setKind(e.target.value as LessonKind)}>
        <option value="video">Video</option>
        <option value="reading">Reading</option>
        <option value="quiz">Quiz</option>
        <option value="project">Project</option>
      </select>
      <Button type="submit" size="sm" disabled={busy}><Plus className="mr-1 h-4 w-4" />Add lesson</Button>
    </form>
  );
};

const AdminLearnCourse = () => {
  const { courseId = "" } = useParams();
  const { run, busy } = useAction();
  const course = useQuery({ queryKey: ["admin", "learn-course", courseId], queryFn: () => getCourse(courseId) });
  const tree = useQuery({ queryKey: ["admin", "learn-tree", courseId], queryFn: () => getCourseTree(courseId) });
  const [newModule, setNewModule] = useState("");
  const [editing, setEditing] = useState<Lesson | null>(null);
  const modules = tree.data ?? [];

  // Keep the open editor in step with the latest saved lesson.
  const editingLesson = editing ? modules.flatMap((m) => m.lessons).find((l) => l.id === editing.id) ?? editing : null;

  return (
    <>
      <Link to="/admin/learn" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" /> All Learn courses
      </Link>
      <PageHeader
        title={course.data ? `Build: ${course.data.title}` : "Build course"}
        description="Add modules, then lessons. New lessons start hidden: publish each one when its video and content are ready."
      />

      <ListState isLoading={tree.isLoading} error={tree.error} isEmpty={false} emptyText="">
        <div className="space-y-5">
          {modules.map((module, mi) => (
            <section key={module.id} aria-label={module.title} className="overflow-hidden rounded-lg border">
              <div className="flex flex-wrap items-center gap-2 bg-muted/40 p-3">
                <span className="font-semibold text-muted-foreground">{mi + 1}.</span>
                <Input
                  aria-label="Module title"
                  defaultValue={module.title}
                  className="max-w-sm font-semibold"
                  onBlur={(e) => {
                    const title = e.target.value.trim();
                    if (title && title !== module.title) run(() => updateModule(module.id, { title }), "Module renamed");
                  }}
                />
                {!module.is_published && <Badge variant="secondary">Hidden</Badge>}
                <div className="ml-auto flex gap-1">
                  <Button size="sm" variant="ghost" aria-label="Move module up" disabled={busy || mi === 0} onClick={() => run(() => swapPositions("course_modules", module, modules[mi - 1]), "Moved")}>
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" aria-label="Move module down" disabled={busy || mi === modules.length - 1} onClick={() => run(() => swapPositions("course_modules", module, modules[mi + 1]), "Moved")}>
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" aria-label={module.is_published ? "Hide module" : "Show module"} disabled={busy} onClick={() => run(() => updateModule(module.id, { is_published: !module.is_published }), module.is_published ? "Module hidden" : "Module shown")}>
                    {module.is_published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Delete module"
                    disabled={busy}
                    onClick={() => window.confirm(`Delete "${module.title}" and all its lessons? This cannot be undone.`) && run(() => deleteModule(module.id), "Module deleted")}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <ul className="divide-y">
                {module.lessons.map((lesson, li) => {
                  const Icon = KIND_ICON[lesson.kind];
                  return (
                    <li key={lesson.id} className="flex flex-wrap items-center gap-2 p-3">
                      <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                      <button type="button" className="flex-1 text-left font-medium hover:underline" onClick={() => setEditing(lesson)}>
                        {lesson.title}
                      </button>
                      {lesson.is_preview && <Badge variant="outline">Free preview</Badge>}
                      <Badge variant={lesson.is_published ? "default" : "secondary"}>{lesson.is_published ? "Published" : "Draft"}</Badge>
                      <Button size="sm" variant="ghost" aria-label="Move lesson up" disabled={busy || li === 0} onClick={() => run(() => swapPositions("lessons", lesson, module.lessons[li - 1]), "Moved")}>
                        <ArrowUp className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" aria-label="Move lesson down" disabled={busy || li === module.lessons.length - 1} onClick={() => run(() => swapPositions("lessons", lesson, module.lessons[li + 1]), "Moved")}>
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setEditing(lesson)}>Edit</Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label="Delete lesson"
                        disabled={busy}
                        onClick={() => window.confirm(`Delete "${lesson.title}"? Students' progress on it will be lost.`) && run(() => deleteLesson(lesson.id), "Lesson deleted")}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </li>
                  );
                })}
                {module.lessons.length === 0 && <li className="p-3 text-sm text-muted-foreground">No lessons yet.</li>}
              </ul>
              <AddLessonForm moduleId={module.id} position={(module.lessons.at(-1)?.position ?? 0) + 1} />
            </section>
          ))}

          <form
            className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed p-3"
            onSubmit={async (event) => {
              event.preventDefault();
              if (await run(() => addModule(courseId, newModule.trim(), (modules.at(-1)?.position ?? 0) + 1), "Module added")) setNewModule("");
            }}
          >
            <Input aria-label="New module title" placeholder="New module, for example: Getting started" value={newModule} onChange={(e) => setNewModule(e.target.value)} required className="max-w-md" />
            <Button type="submit" disabled={busy}><Plus className="mr-1 h-4 w-4" />Add module</Button>
          </form>
        </div>
      </ListState>

      <Dialog open={editingLesson !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingLesson?.title}</DialogTitle>
            <DialogDescription>Changes are saved to the live course straight away.</DialogDescription>
          </DialogHeader>
          {editingLesson && <LessonEditor key={editingLesson.id} lesson={editingLesson} />}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminLearnCourse;
