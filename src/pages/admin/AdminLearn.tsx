import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { listLearnCourses, saveLearnSettings, type LearnCourseRow } from "@/lib/adminLearn";
import { emptyToNull, Field, ListState, PageHeader, useAction } from "./shared";

const SettingsForm = ({ course, onDone }: { course: LearnCourseRow; onDone: () => void }) => {
  const { run, busy } = useAction();
  const [form, setForm] = useState({
    is_self_paced: course.is_self_paced,
    summary: course.summary ?? "",
    thumbnail_url: course.thumbnail_url ?? "",
    language_label: course.language_label ?? "Urdu + English",
    access_instructions: course.access_instructions ?? "",
  });
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const ok = await run(
          () =>
            saveLearnSettings(course.id, {
              is_self_paced: form.is_self_paced,
              summary: emptyToNull(form.summary),
              thumbnail_url: emptyToNull(form.thumbnail_url),
              language_label: form.language_label.trim() || "Urdu + English",
              access_instructions: emptyToNull(form.access_instructions),
            }),
          "Learn settings saved",
        );
        if (ok) onDone();
      }}
    >
      <label className="flex items-center gap-3 text-sm font-medium">
        <Switch checked={form.is_self_paced} onCheckedChange={(checked) => setForm((c) => ({ ...c, is_self_paced: checked }))} />
        Show this course on STEMbee Learn
      </label>
      <p className="text-xs text-muted-foreground">
        The course must also be <strong>Published</strong> on the Courses page to be visible.
      </p>
      <Field label="Short summary for the course card" htmlFor="learn-summary">
        <Textarea id="learn-summary" rows={2} value={form.summary} onChange={set("summary")} />
      </Field>
      <Field label="Picture link (optional)" htmlFor="learn-thumb" hint="A link to an image. Leave empty for a colourful default.">
        <Input id="learn-thumb" value={form.thumbnail_url} onChange={set("thumbnail_url")} placeholder="https://" />
      </Field>
      <Field label="Language" htmlFor="learn-language">
        <Input id="learn-language" value={form.language_label} onChange={set("language_label")} />
      </Field>
      <Field label="How to pay (shown when a parent requests access)" htmlFor="learn-instructions" hint="For example the fee, JazzCash or bank details, and where to send the receipt.">
        <Textarea id="learn-instructions" rows={4} value={form.access_instructions} onChange={set("access_instructions")} />
      </Field>
      <DialogFooter>
        <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </form>
  );
};

const AdminLearn = () => {
  const { data: courses, isLoading, error } = useQuery({ queryKey: ["admin", "learn-courses"], queryFn: listLearnCourses });
  const [editing, setEditing] = useState<LearnCourseRow | null>(null);

  return (
    <>
      <PageHeader
        title="STEMbee Learn courses"
        description="Self-paced courses on learn.thestembee.com. Turn a course on, then build its modules and lessons."
      />
      <ListState isLoading={isLoading} error={error} isEmpty={(courses ?? []).length === 0} emptyText="Add a course on the Courses page first.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Course</TableHead>
              <TableHead>On Learn</TableHead>
              <TableHead>Content</TableHead>
              <TableHead>Requests</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(courses ?? []).map((course) => (
              <TableRow key={course.id}>
                <TableCell>
                  <p className="font-medium">{course.title}</p>
                  {!course.is_published && <p className="text-xs text-muted-foreground">Hidden on the Courses page</p>}
                </TableCell>
                <TableCell>
                  <Badge variant={course.is_self_paced && course.is_published ? "default" : "secondary"}>
                    {course.is_self_paced ? (course.is_published ? "Live" : "On, but course hidden") : "Off"}
                  </Badge>
                </TableCell>
                <TableCell>{course.moduleCount} modules · {course.lessonCount} lessons</TableCell>
                <TableCell>
                  {course.pendingRequests > 0 ? (
                    <Link to="/admin/learn/access" className="font-semibold text-primary hover:underline">{course.pendingRequests} waiting</Link>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => setEditing(course)}>Settings</Button>
                    <Button size="sm" asChild>
                      <Link to={`/admin/learn/${course.id}`}>Build lessons</Link>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListState>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing?.title}: Learn settings</DialogTitle>
            <DialogDescription>How this course appears on learn.thestembee.com.</DialogDescription>
          </DialogHeader>
          {editing && <SettingsForm course={editing} onDone={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminLearn;
