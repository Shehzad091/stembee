import type { ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress as ProgressBar } from "@/components/ui/progress";
import type { Progress, UpcomingSession, WorkshopRegistrationRow } from "@/lib/dashboard";

export const formatWhen = (iso: string) =>
  new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));

export const Loading = ({ label }: { label: string }) => (
  <div className="flex justify-center py-16" role="status" aria-label={label}>
    <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
  </div>
);

export const ErrorNote = ({ error }: { error: unknown }) => (
  <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
    We could not load your dashboard. {error instanceof Error ? error.message : ""} Please refresh the page.
  </p>
);

export const Section = ({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) => (
  <section aria-label={title} className="mt-8">
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-xl font-bold">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

export const EmptyState = ({ children }: { children: ReactNode }) => (
  <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">{children}</div>
);

const statusLabel: Record<string, string> = {
  pending: "Waiting for approval",
  active: "Enrolled",
  completed: "Completed",
  confirmed: "Seat confirmed",
  waitlisted: "On the waiting list",
};

export const StatusBadge = ({ status }: { status: string }) => (
  <Badge variant={status === "active" || status === "confirmed" ? "default" : "secondary"}>{statusLabel[status] ?? status}</Badge>
);

/** One course for one student: status, and the class counts once enrolled. */
export const CourseProgress = ({ course, action }: { course: Progress; action?: ReactNode }) => {
  const total = course.total_classes ?? 0;
  const held = course.classes_held ?? 0;
  const attended = course.classes_attended ?? 0;

  return (
    <div className="rounded-lg border p-4" data-testid="course-progress">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{course.course_title}</p>
          <p className="text-sm text-muted-foreground">{course.batch_name}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={course.status ?? ""} />
          {action}
        </div>
      </div>
      {course.status !== "pending" && (
        <>
          <ProgressBar value={total ? (held / total) * 100 : 0} className="mt-4 h-2" aria-label={`${held} of ${total} classes held`} />
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-muted-foreground">Classes held</dt>
              <dd className="font-semibold">{held} of {total}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Attended</dt>
              <dd className="font-semibold">
                {attended} of {held}
                {course.classes_late ? ` (${course.classes_late} late)` : ""}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Absent</dt>
              <dd className="font-semibold">{course.classes_absent ?? 0}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Remaining</dt>
              <dd className="font-semibold">{course.classes_remaining ?? 0}</dd>
            </div>
          </dl>
        </>
      )}
    </div>
  );
};

export const UpcomingClasses = ({ sessions, emptyText }: { sessions: UpcomingSession[]; emptyText: string }) =>
  sessions.length === 0 ? (
    <EmptyState>{emptyText}</EmptyState>
  ) : (
    <ul className="divide-y rounded-lg border">
      {sessions.map((session) => (
        <li key={session.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
          <div>
            <p className="font-semibold">{session.batches?.courses?.title}</p>
            <p className="text-sm text-muted-foreground">
              Class {session.session_number}
              {session.topic ? ` · ${session.topic}` : ""} · {session.batches?.name}
            </p>
          </div>
          <div className="text-right text-sm">
            <p className="font-medium">{formatWhen(session.starts_at)}</p>
            {session.meeting_url && (
              <a href={session.meeting_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
                Join class
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  );

export const WorkshopList = ({
  registrations,
  emptyText,
  onCancel,
}: {
  registrations: WorkshopRegistrationRow[];
  emptyText: ReactNode;
  onCancel?: (registration: WorkshopRegistrationRow) => void;
}) =>
  registrations.length === 0 ? (
    <EmptyState>{emptyText}</EmptyState>
  ) : (
    <ul className="divide-y rounded-lg border">
      {registrations.map((registration) => {
        const upcoming = registration.workshops && new Date(registration.workshops.starts_at).getTime() > Date.now();
        return (
          <li key={registration.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
            <div>
              <p className="font-semibold">{registration.workshops?.title}</p>
              <p className="text-sm text-muted-foreground">
                {registration.student_name}
                {registration.workshops ? ` · ${formatWhen(registration.workshops.starts_at)}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={registration.status} />
              {onCancel && upcoming && (
                <button type="button" className="text-sm text-destructive hover:underline" onClick={() => onCancel(registration)}>
                  Cancel
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );

export const StatCard = ({ label, value }: { label: string; value: ReactNode }) => (
  <Card>
    <CardHeader className="pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
    </CardHeader>
    <CardContent>
      <p className="text-2xl font-bold">{value}</p>
    </CardContent>
  </Card>
);
