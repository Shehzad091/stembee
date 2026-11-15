import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  createEnrollment,
  listBatches,
  listEnrollments,
  listStudents,
  setEnrollmentStatus,
  type Enrollment,
} from "@/lib/admin";
import { Field, formatDateTime, ListState, PageHeader, selectClassName, useAction } from "./shared";

const EnrollDialog = () => {
  const { run, busy } = useAction();
  const [open, setOpen] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [batchId, setBatchId] = useState("");
  const { data: students } = useQuery({ queryKey: ["admin", "students"], queryFn: listStudents, enabled: open });
  const { data: batches } = useQuery({ queryKey: ["admin", "batches"], queryFn: listBatches, enabled: open });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Enroll a student</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enroll a student</DialogTitle>
          <DialogDescription>Creates an active enrollment straight away.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            if (await run(() => createEnrollment(studentId, batchId), "Student enrolled")) setOpen(false);
          }}
        >
          <Field label="Student" htmlFor="enroll-student">
            <select id="enroll-student" className={selectClassName} value={studentId} onChange={(e) => setStudentId(e.target.value)} required>
              <option value="">Choose a student...</option>
              {(students ?? []).map((student) => (
                <option key={student.id} value={student.id}>{student.full_name}</option>
              ))}
            </select>
          </Field>
          <Field label="Batch" htmlFor="enroll-batch">
            <select id="enroll-batch" className={selectClassName} value={batchId} onChange={(e) => setBatchId(e.target.value)} required>
              <option value="">Choose a batch...</option>
              {(batches ?? [])
                .filter((batch) => batch.status !== "completed" && batch.status !== "cancelled")
                .map((batch) => (
                  <option key={batch.id} value={batch.id}>{batch.courses?.title} — {batch.name}</option>
                ))}
            </select>
          </Field>
          <DialogFooter>
            <Button type="submit" disabled={busy}>{busy ? "Enrolling..." : "Enroll"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const AdminEnrollments = () => {
  const { data: enrollments, isLoading, error } = useQuery({ queryKey: ["admin", "enrollments"], queryFn: listEnrollments });
  const { run, busy } = useAction();
  const [filter, setFilter] = useState<Enrollment["status"] | "all">("pending");

  const shown = (enrollments ?? []).filter((enrollment) => filter === "all" || enrollment.status === filter);
  const countOf = (status: Enrollment["status"]) => (enrollments ?? []).filter((e) => e.status === status).length;

  return (
    <>
      <PageHeader
        title="Enrollments"
        description="Parents request a place; you approve it. Approving sends the parent a confirmation email."
        action={<EnrollDialog />}
      />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
        {(["pending", "active", "completed", "cancelled", "all"] as const).map((status) => (
          <Button
            key={status}
            role="tab"
            aria-selected={filter === status}
            variant={filter === status ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(status)}
          >
            {status}
            {status !== "all" && ` (${countOf(status)})`}
          </Button>
        ))}
      </div>
      <ListState isLoading={isLoading} error={error} isEmpty={shown.length === 0} emptyText={`No ${filter === "all" ? "" : filter} enrollments.`}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Course</TableHead>
              <TableHead>Batch</TableHead>
              <TableHead>Requested</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((enrollment) => {
              const name = enrollment.students?.full_name ?? "Student";
              const act = (status: Enrollment["status"], message: string) =>
                run(() => setEnrollmentStatus(enrollment.id, status), message);
              return (
                <TableRow key={enrollment.id}>
                  <TableCell className="font-medium">{name}</TableCell>
                  <TableCell>{enrollment.batches?.courses?.title ?? "—"}</TableCell>
                  <TableCell>{enrollment.batches?.name ?? "—"}</TableCell>
                  <TableCell>{formatDateTime(enrollment.requested_at)}</TableCell>
                  <TableCell>
                    <Badge variant={enrollment.status === "active" ? "default" : "secondary"}>{enrollment.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      {enrollment.status === "pending" && (
                        <Button size="sm" disabled={busy} onClick={() => act("active", `${name} is enrolled`)}>Approve</Button>
                      )}
                      {enrollment.status === "active" && (
                        <Button size="sm" variant="outline" disabled={busy} onClick={() => act("completed", `${name} marked as completed`)}>
                          Mark completed
                        </Button>
                      )}
                      {(enrollment.status === "pending" || enrollment.status === "active") && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          disabled={busy}
                          onClick={() => {
                            if (window.confirm(`Cancel ${name}'s enrollment?`)) act("cancelled", "Enrollment cancelled");
                          }}
                        >
                          Cancel
                        </Button>
                      )}
                      {enrollment.status === "cancelled" && (
                        <Button size="sm" variant="outline" disabled={busy} onClick={() => act("pending", "Enrollment reopened")}>Reopen</Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </ListState>
    </>
  );
};

export default AdminEnrollments;
