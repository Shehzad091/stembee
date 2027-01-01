import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import {
  addChild,
  cancelEnrollmentRequest,
  cancelWorkshopRegistration,
  fetchOpenBatches,
  fetchParentDashboard,
  fetchProfile,
  requestEnrollment,
  saveProfile,
  updateChild,
  fetchLearnSummary,
  type ChildOverview,
  type LearnCourseSummary,
  type Profile,
} from "@/lib/dashboard";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { CourseProgress, EmptyState, ErrorNote, formatWhen, Loading, Section, UpcomingClasses, WorkshopList } from "./shared";

type DialogState =
  | { kind: "profile" }
  | { kind: "child"; child: ChildOverview | null }
  | { kind: "enroll"; child: ChildOverview }
  | null;

/** Runs an action, reports the result, and reloads the dashboard. */
const useDashboardAction = () => {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const run = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true);
    try {
      await action();
      toast({ title: success });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      return true;
    } catch (error) {
      toast({ title: "That did not work", description: error instanceof Error ? error.message : "Please try again.", variant: "destructive" });
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { run, busy };
};

const ProfileForm = ({ profile, userId, onDone }: { profile: Profile | null; userId: string; onDone: () => void }) => {
  const { run, busy } = useDashboardAction();
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (await run(() => saveProfile(userId, { fullName, phone }), "Profile saved")) onDone();
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="profile-name">Your full name</Label>
        <Input id="profile-name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="profile-phone">Phone or WhatsApp number</Label>
        <Input id="profile-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
      </div>
      <DialogFooter>
        <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save profile"}</Button>
      </DialogFooter>
    </form>
  );
};

const ChildForm = ({ child, onDone }: { child: ChildOverview | null; onDone: () => void }) => {
  const { run, busy } = useDashboardAction();
  const [form, setForm] = useState({
    fullName: child?.full_name ?? "",
    dateOfBirth: child?.date_of_birth ?? "",
    grade: child?.grade ?? "",
    school: child?.school ?? "",
    relationship: child?.relationship ?? "",
  });
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const ok = child
          ? await run(() => updateChild(child.id, form), `${form.fullName} updated`)
          : await run(() => addChild(form), `${form.fullName} added`);
        if (ok) onDone();
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="child-name">Child's full name</Label>
        <Input id="child-name" value={form.fullName} onChange={set("fullName")} required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="child-dob">Date of birth</Label>
          <Input id="child-dob" type="date" value={form.dateOfBirth} onChange={set("dateOfBirth")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="child-grade">Grade</Label>
          <Input id="child-grade" value={form.grade} onChange={set("grade")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="child-school">School</Label>
          <Input id="child-school" value={form.school} onChange={set("school")} />
        </div>
        {!child && (
          <div className="space-y-1.5">
            <Label htmlFor="child-relationship">Your relationship</Label>
            <Input id="child-relationship" placeholder="Mother, father, guardian" value={form.relationship} onChange={set("relationship")} />
          </div>
        )}
      </div>
      <DialogFooter>
        <Button type="submit" disabled={busy}>{busy ? "Saving..." : child ? "Save changes" : "Add child"}</Button>
      </DialogFooter>
    </form>
  );
};

const EnrollForm = ({ child, userId, onDone }: { child: ChildOverview; userId: string; onDone: () => void }) => {
  const { run, busy } = useDashboardAction();
  const { data: batches, isLoading } = useQuery({ queryKey: ["dashboard", "open-batches"], queryFn: fetchOpenBatches });
  const [batchId, setBatchId] = useState("");

  const taken = new Set(child.courses.map((course) => course.batch_id));
  const options = (batches ?? []).filter((batch) => !taken.has(batch.id));

  if (isLoading) return <Loading label="Loading courses" />;
  if (options.length === 0) {
    return (
      <EmptyState>
        No batches are open for enrollment right now. <Link to="/book-trial" className="font-semibold text-primary hover:underline">Book a free trial class</Link> and we will recommend a course.
      </EmptyState>
    );
  }

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (await run(() => requestEnrollment(userId, child.id, batchId), "Request sent. We will confirm it shortly.")) onDone();
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="enroll-batch">Course and batch</Label>
        <select
          id="enroll-batch"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={batchId}
          onChange={(e) => setBatchId(e.target.value)}
          required
        >
          <option value="">Choose...</option>
          {options.map((batch) => (
            <option key={batch.id} value={batch.id!} disabled={batch.seats_left === 0}>
              {batch.course_title} — {batch.name}
              {batch.seats_left === 0 ? " (full)" : batch.seats_left != null ? ` (${batch.seats_left} places left)` : ""}
            </option>
          ))}
        </select>
      </div>
      <DialogFooter>
        <Button type="submit" disabled={busy}>{busy ? "Sending..." : "Request a place"}</Button>
      </DialogFooter>
    </form>
  );
};

const LEARN_URL = (import.meta.env.VITE_LEARN_SITE_URL as string | undefined) ?? "https://learn.thestembee.com";

/** Self-paced courses on STEMbee Learn for one child. */
const LearnProgress = ({ courses }: { courses: LearnCourseSummary[] }) => (
  <div className="mt-4 rounded-lg bg-amber-50/60 p-4" data-testid="learn-progress">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="font-semibold">STEMbee Learn (at home)</p>
      <a href={LEARN_URL} className="text-sm font-semibold text-primary hover:underline">Open STEMbee Learn</a>
    </div>
    {courses.length === 0 ? (
      <p className="mt-1 text-sm text-muted-foreground">No self-paced courses yet. Browse them on STEMbee Learn.</p>
    ) : (
      <ul className="mt-2 space-y-2">
        {courses.map((c) => {
          const percent = c.total ? Math.round((c.completed / c.total) * 100) : 0;
          return (
            <li key={c.course_id} className="text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <a href={`${LEARN_URL}/courses/${c.slug}`} className="font-medium hover:underline">{c.title}</a>
                <span className="text-muted-foreground">
                  {c.status === "pending"
                    ? "Waiting for approval"
                    : c.certificate_code
                      ? "Completed 🎓"
                      : `${c.completed} of ${c.total} lessons`}
                </span>
              </div>
              {c.status === "active" && <ProgressBar value={percent} className="mt-1 h-1.5" aria-label={`${c.title}: ${percent}% complete`} />}
            </li>
          );
        })}
      </ul>
    )}
  </div>
);

const ParentDashboard = () => {
  const { user } = useAuth();
  const userId = user!.id;
  const { run, busy } = useDashboardAction();
  const [dialog, setDialog] = useState<DialogState>(null);
  const close = () => setDialog(null);

  const profileQuery = useQuery({ queryKey: ["dashboard", "profile", userId], queryFn: () => fetchProfile(userId) });
  const { data, isLoading, error } = useQuery({ queryKey: ["dashboard", "parent", userId], queryFn: () => fetchParentDashboard(userId) });
  const childIds = (data?.children ?? []).map((child) => child.id);
  const learn = useQuery({
    queryKey: ["dashboard", "learn", childIds.join(",")],
    queryFn: () => fetchLearnSummary(childIds),
    enabled: childIds.length > 0,
  });

  if (isLoading || profileQuery.isLoading) return <Loading label="Loading your dashboard" />;
  if (error || !data) return <ErrorNote error={error} />;

  const profile = profileQuery.data ?? null;
  const profileDone = Boolean(profile?.profile_completed_at);
  const hasChild = data.children.length > 0;
  const hasWorkshop = data.workshopRegistrations.length > 0;
  const hasCourse = data.children.some((child) => child.courses.length > 0);
  // A new account: nothing recorded yet, so there is nothing to show but where to start.
  const isNew = !hasChild && !hasWorkshop && data.trialBookings.length === 0;

  const steps = [
    { done: profileDone, title: "Complete your profile", text: "Add your phone number so we can reach you about classes.", action: <Button size="sm" variant={profileDone ? "outline" : "default"} onClick={() => setDialog({ kind: "profile" })}>{profileDone ? "Edit profile" : "Complete profile"}</Button> },
    { done: hasChild, title: "Add a child", text: "Create a record for each child who will learn with us.", action: <Button size="sm" variant={hasChild ? "outline" : "default"} onClick={() => setDialog({ kind: "child", child: null })}>Add a child</Button> },
    { done: hasCourse, title: "Browse courses", text: "See what we teach and find the right level.", action: <Button size="sm" variant="outline" asChild><Link to="/courses">Browse courses</Link></Button> },
    { done: hasWorkshop, title: "Register for a free workshop", text: "A relaxed first class to try things out.", action: <Button size="sm" variant="outline" asChild><Link to="/workshops">See workshops</Link></Button> },
  ];

  const checklist = (
    <ol className="divide-y rounded-lg border" aria-label="Getting started">
      {steps.map((step) => (
        <li key={step.title} className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-start gap-3">
            {step.done ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" aria-label="Done" />
            ) : (
              <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-label="Not done yet" />
            )}
            <div>
              <p className="font-semibold">{step.title}</p>
              <p className="text-sm text-muted-foreground">{step.text}</p>
            </div>
          </div>
          {step.action}
        </li>
      ))}
    </ol>
  );

  return (
    <>
      {isNew ? (
        <section aria-label="Welcome">
          <h2 className="text-xl font-bold">Welcome to STEMbee</h2>
          <p className="mb-4 mt-1 text-muted-foreground">Your account is ready. Here is how to get started.</p>
          {checklist}
        </section>
      ) : (
        <>
          {(!profileDone || !hasChild) && (
            <Section title="Finish setting up">{checklist}</Section>
          )}

          <Section
            title="My children"
            action={<Button size="sm" variant="outline" onClick={() => setDialog({ kind: "child", child: null })}>Add a child</Button>}
          >
            {!hasChild ? (
              <EmptyState>No children added yet. Add a child to enroll them in a course.</EmptyState>
            ) : (
              <div className="space-y-4">
                {data.children.map((child) => (
                  <article key={child.id} className="rounded-xl border bg-card p-5" aria-label={child.full_name}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-bold">{child.full_name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {[child.grade, child.school].filter(Boolean).join(" · ") || "No grade or school added yet"}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => setDialog({ kind: "child", child })}>Edit</Button>
                        <Button size="sm" onClick={() => setDialog({ kind: "enroll", child })}>Enroll in a course</Button>
                      </div>
                    </div>
                    <div className="mt-4 space-y-3">
                      {child.courses.length === 0 ? (
                        <EmptyState>{child.full_name} is not enrolled in a course yet.</EmptyState>
                      ) : (
                        child.courses.map((course) => (
                          <CourseProgress
                            key={course.enrollment_id}
                            course={course}
                            action={
                              course.status === "pending" ? (
                                <button
                                  type="button"
                                  className="text-sm text-destructive hover:underline"
                                  disabled={busy}
                                  onClick={() => {
                                    if (window.confirm("Withdraw this enrollment request?")) {
                                      run(() => cancelEnrollmentRequest(course.enrollment_id!), "Request withdrawn");
                                    }
                                  }}
                                >
                                  Withdraw
                                </button>
                              ) : undefined
                            }
                          />
                        ))
                      )}
                    </div>
                                      <LearnProgress courses={learn.data?.get(child.id) ?? []} />
                  </article>
                ))}
              </div>
            )}
          </Section>

          <Section title="Upcoming classes">
            <UpcomingClasses sessions={data.upcomingSessions} emptyText="No classes are scheduled yet. They appear here once an enrollment is confirmed." />
          </Section>

          <Section title="Workshops" action={<Button size="sm" variant="outline" asChild><Link to="/workshops">See workshops</Link></Button>}>
            <WorkshopList
              registrations={data.workshopRegistrations}
              emptyText="You have not registered for a workshop yet."
              onCancel={(registration) => {
                if (window.confirm(`Cancel ${registration.student_name}'s registration?`)) {
                  run(() => cancelWorkshopRegistration(registration.id), "Registration cancelled");
                }
              }}
            />
          </Section>

          {data.trialBookings.length > 0 && (
            <Section title="Trial classes">
              <ul className="divide-y rounded-lg border">
                {data.trialBookings.map((booking) => (
                  <li key={booking.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                    <p className="font-semibold">Free trial class{booking.child_grade ? ` · ${booking.child_grade}` : ""}</p>
                    <p className="text-sm font-medium">{formatWhen(booking.slot_start)}</p>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </>
      )}

      <Dialog open={dialog !== null} onOpenChange={(open) => !open && close()}>
        <DialogContent>
          {dialog?.kind === "profile" && (
            <>
              <DialogHeader>
                <DialogTitle>Your profile</DialogTitle>
                <DialogDescription>Only you and STEMbee staff can see this.</DialogDescription>
              </DialogHeader>
              <ProfileForm profile={profile} userId={userId} onDone={close} />
            </>
          )}
          {dialog?.kind === "child" && (
            <>
              <DialogHeader>
                <DialogTitle>{dialog.child ? `Edit ${dialog.child.full_name}` : "Add a child"}</DialogTitle>
                <DialogDescription>Only you and STEMbee staff can see your child's details.</DialogDescription>
              </DialogHeader>
              <ChildForm child={dialog.child} onDone={close} />
            </>
          )}
          {dialog?.kind === "enroll" && (
            <>
              <DialogHeader>
                <DialogTitle>Enroll {dialog.child.full_name}</DialogTitle>
                <DialogDescription>We confirm every request, usually within a day.</DialogDescription>
              </DialogHeader>
              <EnrollForm child={dialog.child} userId={userId} onDone={close} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ParentDashboard;
