import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { listCourses, saveCourse, type Course } from "@/lib/admin";
import { emptyToNull, Field, ListState, numberOrNull, PageHeader, useAction } from "./shared";

const CourseForm = ({ course, onDone }: { course: Course | null; onDone: () => void }) => {
  const { run, busy } = useAction();
  const [form, setForm] = useState({
    title: course?.title ?? "",
    slug: course?.slug ?? "",
    description: course?.description ?? "",
    age_group: course?.age_group ?? "",
    level: course?.level ?? "",
    default_total_classes: course?.default_total_classes?.toString() ?? "",
    is_published: course?.is_published ?? false,
  });
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const ok = await run(
      () =>
        saveCourse(
          {
            title: form.title.trim(),
            slug: form.slug.trim(),
            description: emptyToNull(form.description),
            age_group: emptyToNull(form.age_group),
            level: emptyToNull(form.level),
            default_total_classes: numberOrNull(form.default_total_classes),
            is_published: form.is_published,
          },
          course?.id,
        ),
      course ? "Course updated" : "Course added",
    );
    if (ok) onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Title" htmlFor="course-title">
        <Input id="course-title" value={form.title} onChange={set("title")} required />
      </Field>
      <Field label="Web address name" htmlFor="course-slug" hint="Lowercase letters, numbers and hyphens, e.g. scratch-basics.">
        <Input id="course-slug" value={form.slug} onChange={set("slug")} pattern="[a-z0-9]+(-[a-z0-9]+)*" required />
      </Field>
      <Field label="Description" htmlFor="course-description">
        <Textarea id="course-description" value={form.description} onChange={set("description")} rows={3} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Age group" htmlFor="course-age">
          <Input id="course-age" value={form.age_group} onChange={set("age_group")} />
        </Field>
        <Field label="Level" htmlFor="course-level">
          <Input id="course-level" value={form.level} onChange={set("level")} />
        </Field>
        <Field label="Usual number of classes" htmlFor="course-classes">
          <Input id="course-classes" type="number" min={1} value={form.default_total_classes} onChange={set("default_total_classes")} />
        </Field>
      </div>
      <label className="flex items-center gap-3 text-sm font-medium">
        <Switch checked={form.is_published} onCheckedChange={(checked) => setForm((current) => ({ ...current, is_published: checked }))} />
        Published (visible to everyone)
      </label>
      <DialogFooter>
        <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save course"}</Button>
      </DialogFooter>
    </form>
  );
};

const AdminCourses = () => {
  const { data: courses, isLoading, error } = useQuery({ queryKey: ["admin", "courses"], queryFn: listCourses });
  const [editing, setEditing] = useState<{ course: Course | null } | null>(null);

  return (
    <>
      <PageHeader
        title="Courses"
        description="The course catalogue. A course becomes bookable when it has an open batch."
        action={<Button onClick={() => setEditing({ course: null })}>Add a course</Button>}
      />
      <ListState isLoading={isLoading} error={error} isEmpty={(courses ?? []).length === 0} emptyText="No courses yet.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Level</TableHead>
              <TableHead>Age group</TableHead>
              <TableHead>Classes</TableHead>
              <TableHead>Visibility</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(courses ?? []).map((course) => (
              <TableRow key={course.id}>
                <TableCell>
                  <p className="font-medium">{course.title}</p>
                  <p className="text-xs text-muted-foreground">{course.slug}</p>
                </TableCell>
                <TableCell>{course.level ?? "—"}</TableCell>
                <TableCell>{course.age_group ?? "—"}</TableCell>
                <TableCell>{course.default_total_classes ?? "—"}</TableCell>
                <TableCell>
                  <Badge variant={course.is_published ? "default" : "secondary"}>{course.is_published ? "Published" : "Hidden"}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" onClick={() => setEditing({ course })}>Edit</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListState>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing?.course ? `Edit ${editing.course.title}` : "Add a course"}</DialogTitle>
            <DialogDescription>Shown on the public site once published.</DialogDescription>
          </DialogHeader>
          {editing && <CourseForm course={editing.course} onDone={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminCourses;
