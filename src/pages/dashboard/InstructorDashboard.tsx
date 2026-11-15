import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import {
  fetchAttendanceSheet,
  fetchInstructorDashboard,
  saveAttendanceSheet,
  saveSessionDetails,
  type AttendanceSheetRow,
  type AttendanceStatus,
  type InstructorSession,
} from "@/lib/dashboard";
import { EmptyState, ErrorNote, formatWhen, Loading, Section } from "./shared";

const OPTIONS: AttendanceStatus[] = ["present", "late", "absent"];

const AttendanceSheet = ({ session, onDone }: { session: InstructorSession; onDone: () => void }) => {
  const queryClient = useQueryClient();
  const { data: saved, isLoading, error } = useQuery({
    queryKey: ["dashboard", "sheet", session.id],
    queryFn: () => fetchAttendanceSheet(session.id, session.batch_id),
  });
  const [rows, setRows] = useState<AttendanceSheetRow[]>([]);
  const [topic, setTopic] = useState(session.topic ?? "");
  const [meetingUrl, setMeetingUrl] = useState(session.meeting_url ?? "");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (saved) setRows(saved);
  }, [saved]);

  if (isLoading) return <Loading label="Loading the class list" />;
  if (error || !saved) return <ErrorNote error={error} />;

  const mark = (studentId: string, status: AttendanceStatus) =>
    setRows((current) => current.map((row) => (row.studentId === studentId ? { ...row, status } : row)));

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      if (topic !== (session.topic ?? "") || meetingUrl !== (session.meeting_url ?? "")) {
        await saveSessionDetails(session.id, { topic, meetingUrl });
      }
      await saveAttendanceSheet(session.id, saved, rows);
      toast({ title: "Saved" });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      onDone();
    } catch (err) {
      toast({ title: "That did not work", description: err instanceof Error ? err.message : "Please try again.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="session-topic">Topic</Label>
          <Input id="session-topic" value={topic} onChange={(e) => setTopic(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="session-link">Class link</Label>
          <Input id="session-link" type="url" placeholder="https://" value={meetingUrl} onChange={(e) => setMeetingUrl(e.target.value)} />
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState>No students are enrolled in this batch yet.</EmptyState>
      ) : (
        <ul className="divide-y rounded-lg border">
          {rows.map((row) => (
            <li key={row.studentId} className="flex flex-wrap items-center justify-between gap-3 p-3">
              <span className="font-medium">{row.studentName}</span>
              <div role="radiogroup" aria-label={`Attendance for ${row.studentName}`} className="flex gap-1.5">
                {OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={row.status === option}
                    onClick={() => mark(row.studentId, option)}
                    className={`rounded-md border px-3 py-1.5 text-sm capitalize transition-colors ${
                      row.status === option ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}

      <DialogFooter>
        <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </form>
  );
};

const InstructorDashboard = () => {
  const { user } = useAuth();
  const userId = user!.id;
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard", "instructor", userId],
    queryFn: () => fetchInstructorDashboard(userId),
  });
  const [open, setOpen] = useState<InstructorSession | null>(null);

  if (isLoading) return <Loading label="Loading your dashboard" />;
  if (error || !data) return <ErrorNote error={error} />;

  if (data.batches.length === 0) {
    return (
      <section aria-label="Welcome">
        <h2 className="text-xl font-bold">Welcome to STEMbee</h2>
        <EmptyState>You have no batches yet. Your classes will appear here once an admin assigns you to a batch.</EmptyState>
      </section>
    );
  }

  const now = Date.now();
  // Attendance can be marked from an hour before the class.
  const toMark = data.sessions.filter((session) => new Date(session.starts_at).getTime() - 3_600_000 <= now);
  const upcoming = data.sessions.filter((session) => new Date(session.starts_at).getTime() - 3_600_000 > now);

  const renderSession = (session: InstructorSession, canMark: boolean) => {
    const marked = session.attendance[0]?.count ?? 0;
    return (
      <li key={session.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="font-semibold">{session.batches?.courses?.title} · {session.batches?.name}</p>
          <p className="text-sm text-muted-foreground">
            Class {session.session_number}
            {session.topic ? ` · ${session.topic}` : ""} · {formatWhen(session.starts_at)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canMark && <Badge variant={marked > 0 ? "default" : "secondary"}>{marked > 0 ? `${marked} marked` : "Not marked"}</Badge>}
          <Button size="sm" variant={canMark && marked === 0 ? "default" : "outline"} onClick={() => setOpen(session)}>
            {canMark ? (marked > 0 ? "Edit attendance" : "Mark attendance") : "Class details"}
          </Button>
        </div>
      </li>
    );
  };

  return (
    <>
      <Section title="My batches">
        <ul className="grid gap-3 sm:grid-cols-2">
          {data.batches.map((batch) => (
            <li key={batch.id} className="rounded-lg border p-4">
              <p className="font-semibold">{batch.courses?.title}</p>
              <p className="text-sm text-muted-foreground">{batch.name}</p>
              <p className="mt-2 text-sm">
                {batch.enrollments.filter((enrollment) => enrollment.status === "active").length} students · {batch.total_classes} classes
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Attendance to mark">
        {toMark.length === 0 ? (
          <EmptyState>No classes from the last 7 days. Attendance opens an hour before each class.</EmptyState>
        ) : (
          <ul className="divide-y rounded-lg border">{toMark.map((session) => renderSession(session, true))}</ul>
        )}
      </Section>

      <Section title="Upcoming classes">
        {upcoming.length === 0 ? (
          <EmptyState>No classes in the next two weeks.</EmptyState>
        ) : (
          <ul className="divide-y rounded-lg border">{upcoming.map((session) => renderSession(session, false))}</ul>
        )}
      </Section>

      <Dialog open={open !== null} onOpenChange={(isOpen) => !isOpen && setOpen(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle>{open.batches?.courses?.title} · Class {open.session_number}</DialogTitle>
                <DialogDescription>{formatWhen(open.starts_at)}. Attendance can be corrected for 7 days after the class.</DialogDescription>
              </DialogHeader>
              <AttendanceSheet session={open} onDone={() => setOpen(null)} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default InstructorDashboard;
