import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listStudents } from "@/lib/admin";
import { grantAccess, listAccessRequests, listLearnCourses, setAccessStatus } from "@/lib/adminLearn";
import { Field, formatDateTime, ListState, PageHeader, selectClassName, useAction } from "./shared";

const UnlockDialog = () => {
  const { run, busy } = useAction();
  const [open, setOpen] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const { data: students } = useQuery({ queryKey: ["admin", "students"], queryFn: listStudents, enabled: open });
  const { data: courses } = useQuery({ queryKey: ["admin", "learn-courses"], queryFn: listLearnCourses, enabled: open });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Unlock a course</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Unlock a course for a child</DialogTitle>
          <DialogDescription>For example after payment in person. The parent gets an email.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            if (await run(() => grantAccess(studentId, courseId), "Course unlocked")) setOpen(false);
          }}
        >
          <Field label="Child" htmlFor="unlock-student">
            <select id="unlock-student" className={selectClassName} value={studentId} onChange={(e) => setStudentId(e.target.value)} required>
              <option value="">Choose a child...</option>
              {(students ?? []).map((s) => (
                <option key={s.id} value={s.id}>{s.full_name}</option>
              ))}
            </select>
          </Field>
          <Field label="Course" htmlFor="unlock-course">
            <select id="unlock-course" className={selectClassName} value={courseId} onChange={(e) => setCourseId(e.target.value)} required>
              <option value="">Choose a course...</option>
              {(courses ?? []).filter((c) => c.is_self_paced).map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </Field>
          <DialogFooter>
            <Button type="submit" disabled={busy}>{busy ? "Unlocking..." : "Unlock"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const AdminLearnAccess = () => {
  const { data, isLoading, error } = useQuery({ queryKey: ["admin", "learn-access"], queryFn: listAccessRequests });
  const { run, busy } = useAction();
  const [filter, setFilter] = useState<"pending" | "active" | "revoked" | "all">("pending");
  const rows = (data ?? []).filter((r) => filter === "all" || r.status === filter);
  const count = (s: string) => (data ?? []).filter((r) => r.status === s).length;

  return (
    <>
      <PageHeader
        title="Learn access"
        description="Parents ask for a course; approve it once payment has arrived. Approving unlocks every lesson for that child and emails the parent."
        action={<UnlockDialog />}
      />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
        {(["pending", "active", "revoked", "all"] as const).map((s) => (
          <Button key={s} role="tab" aria-selected={filter === s} size="sm" variant={filter === s ? "default" : "outline"} onClick={() => setFilter(s)}>
            {s === "pending" ? "Waiting" : s === "active" ? "Unlocked" : s === "revoked" ? "Revoked" : "All"}
            {s !== "all" && ` (${count(s)})`}
          </Button>
        ))}
      </div>
      <ListState isLoading={isLoading} error={error} isEmpty={rows.length === 0} emptyText="Nothing here.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Child</TableHead>
              <TableHead>Course</TableHead>
              <TableHead>Parent</TableHead>
              <TableHead>Requested</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">{r.students?.full_name}{r.students?.grade ? <span className="block text-xs text-muted-foreground">{r.students.grade}</span> : null}</TableCell>
                <TableCell>{r.courses?.title}</TableCell>
                <TableCell>
                  {r.requester ? (
                    <>
                      <p>{r.requester.full_name}</p>
                      <p className="text-xs text-muted-foreground">{r.requester.email}{r.requester.phone ? ` · ${r.requester.phone}` : ""}</p>
                    </>
                  ) : "—"}
                </TableCell>
                <TableCell>{formatDateTime(r.requested_at)}</TableCell>
                <TableCell>
                  <Badge variant={r.status === "active" ? "default" : "secondary"}>{r.status === "active" ? "Unlocked" : r.status === "pending" ? "Waiting" : "Revoked"}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    {r.status !== "active" && (
                      <Button size="sm" disabled={busy} onClick={() => run(() => setAccessStatus(r.id, "active"), `Unlocked for ${r.students?.full_name ?? "the child"}`)}>
                        {r.status === "pending" ? "Approve" : "Unlock again"}
                      </Button>
                    )}
                    {r.status !== "revoked" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        disabled={busy}
                        onClick={() => window.confirm(r.status === "active" ? "Revoke access? The child will no longer be able to open the lessons." : "Decline this request?") && run(() => setAccessStatus(r.id, "revoked"), "Access revoked")}
                      >
                        {r.status === "active" ? "Revoke" : "Decline"}
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListState>
    </>
  );
};

export default AdminLearnAccess;
