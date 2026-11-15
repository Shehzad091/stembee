import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  generateSessions,
  listBatches,
  listCourses,
  listInstructors,
  saveBatch,
  type Batch,
  type BatchWithDetails,
} from "@/lib/admin";
import { emptyToNull, Field, ListState, numberOrNull, PageHeader, selectClassName, useAction } from "./shared";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const STATUSES: Batch["status"][] = ["draft", "open", "running", "completed", "cancelled"];

const describeSchedule = (batch: Batch) => {
  if (!batch.days_of_week?.length || !batch.start_time) return "Not scheduled";
  return `${batch.days_of_week.map((day) => DAYS[day]).join(", ")} at ${batch.start_time.slice(0, 5)}`;
};

const BatchForm = ({ batch, onDone }: { batch: BatchWithDetails | null; onDone: () => void }) => {
  const { run, busy } = useAction();
  const { data: courses } = useQuery({ queryKey: ["admin", "courses"], queryFn: listCourses });
  const { data: instructors } = useQuery({ queryKey: ["admin", "instructors"], queryFn: listInstructors });
  const [form, setForm] = useState({
    course_id: batch?.course_id ?? "",
    name: batch?.name ?? "",
    instructor_id: batch?.instructor_id ?? "",
    start_date: batch?.start_date ?? "",
    days_of_week: batch?.days_of_week ?? ([] as number[]),
    start_time: batch?.start_time?.slice(0, 5) ?? "",
    duration_minutes: batch?.duration_minutes?.toString() ?? "60",
    total_classes: batch?.total_classes?.toString() ?? "",
    capacity: batch?.capacity?.toString() ?? "",
    status: batch?.status ?? ("draft" as Batch["status"]),
  });
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));
  const toggleDay = (day: number) =>
    setForm((current) => ({
      ...current,
      days_of_week: current.days_of_week.includes(day)
        ? current.days_of_week.filter((d) => d !== day)
        : [...current.days_of_week, day].sort(),
    }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const ok = await run(
      () =>
        saveBatch(
          {
            course_id: form.course_id,
            name: form.name.trim(),
            instructor_id: emptyToNull(form.instructor_id),
            start_date: emptyToNull(form.start_date),
            days_of_week: form.days_of_week.length ? form.days_of_week : null,
            start_time: emptyToNull(form.start_time),
            duration_minutes: numberOrNull(form.duration_minutes),
            total_classes: Number(form.total_classes),
            capacity: numberOrNull(form.capacity),
            status: form.status,
          },
          batch?.id,
        ),
      batch ? "Batch updated" : "Batch added",
    );
    if (ok) onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Course" htmlFor="batch-course">
        <select id="batch-course" className={selectClassName} value={form.course_id} onChange={set("course_id")} required>
          <option value="">Choose a course...</option>
          {(courses ?? []).map((course) => (
            <option key={course.id} value={course.id}>{course.title}</option>
          ))}
        </select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Batch name" htmlFor="batch-name" hint="e.g. Weekend 4 PM">
          <Input id="batch-name" value={form.name} onChange={set("name")} required />
        </Field>
        <Field label="Instructor" htmlFor="batch-instructor" hint="Give someone the instructor role in Users & roles first.">
          <select id="batch-instructor" className={selectClassName} value={form.instructor_id} onChange={set("instructor_id")}>
            <option value="">Not assigned</option>
            {(instructors ?? []).map((user) => (
              <option key={user.id} value={user.id}>{user.full_name}</option>
            ))}
          </select>
        </Field>
        <Field label="Start date" htmlFor="batch-start">
          <Input id="batch-start" type="date" value={form.start_date} onChange={set("start_date")} />
        </Field>
        <Field label="Class time (Pakistan time)" htmlFor="batch-time">
          <Input id="batch-time" type="time" value={form.start_time} onChange={set("start_time")} />
        </Field>
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Class days</legend>
        <div className="flex flex-wrap gap-2">
          {DAYS.map((label, day) => (
            <label key={label} className="flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-sm">
              <input type="checkbox" checked={form.days_of_week.includes(day)} onChange={() => toggleDay(day)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Total classes" htmlFor="batch-total">
          <Input id="batch-total" type="number" min={1} value={form.total_classes} onChange={set("total_classes")} required />
        </Field>
        <Field label="Minutes" htmlFor="batch-duration">
          <Input id="batch-duration" type="number" min={1} value={form.duration_minutes} onChange={set("duration_minutes")} />
        </Field>
        <Field label="Capacity" htmlFor="batch-capacity">
          <Input id="batch-capacity" type="number" min={1} value={form.capacity} onChange={set("capacity")} />
        </Field>
        <Field label="Status" htmlFor="batch-status">
          <select id="batch-status" className={selectClassName} value={form.status} onChange={set("status")}>
            {STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </Field>
      </div>
      <DialogFooter>
        <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save batch"}</Button>
      </DialogFooter>
    </form>
  );
};

const AdminBatches = () => {
  const { data: batches, isLoading, error } = useQuery({ queryKey: ["admin", "batches"], queryFn: listBatches });
  const { run, busy } = useAction();
  const [editing, setEditing] = useState<{ batch: BatchWithDetails | null } | null>(null);

  return (
    <>
      <PageHeader
        title="Batches"
        description="A batch is one scheduled run of a course. Parents can request a place while it is open."
        action={<Button onClick={() => setEditing({ batch: null })}>Add a batch</Button>}
      />
      <ListState isLoading={isLoading} error={error} isEmpty={(batches ?? []).length === 0} emptyText="No batches yet.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Course / batch</TableHead>
              <TableHead>Instructor</TableHead>
              <TableHead>Schedule</TableHead>
              <TableHead>Students</TableHead>
              <TableHead>Sessions</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(batches ?? []).map((batch) => {
              const sessions = batch.class_sessions[0]?.count ?? 0;
              const active = batch.enrollments.filter((enrollment) => enrollment.status === "active").length;
              return (
                <TableRow key={batch.id}>
                  <TableCell>
                    <p className="font-medium">{batch.courses?.title}</p>
                    <p className="text-xs text-muted-foreground">{batch.name}</p>
                  </TableCell>
                  <TableCell>{batch.profiles?.full_name ?? "Not assigned"}</TableCell>
                  <TableCell>{describeSchedule(batch)}</TableCell>
                  <TableCell>{active}{batch.capacity ? ` / ${batch.capacity}` : ""}</TableCell>
                  <TableCell>{sessions} / {batch.total_classes}</TableCell>
                  <TableCell>
                    <Badge variant={batch.status === "open" || batch.status === "running" ? "default" : "secondary"}>{batch.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      {sessions < batch.total_classes && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={busy}
                          onClick={() => run(() => generateSessions(batch.id), "Class sessions created from the schedule")}
                        >
                          Generate sessions
                        </Button>
                      )}
                      <Button variant="outline" size="sm" onClick={() => setEditing({ batch })}>Edit</Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </ListState>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing?.batch ? "Edit batch" : "Add a batch"}</DialogTitle>
            <DialogDescription>Set the schedule, then generate the class sessions.</DialogDescription>
          </DialogHeader>
          {editing && <BatchForm batch={editing.batch} onDone={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminBatches;
