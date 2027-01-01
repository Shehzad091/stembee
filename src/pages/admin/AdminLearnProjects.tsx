import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { listSubmissions, reviewSubmission, type Submission } from "@/lib/adminLearn";
import { formatDateTime, ListState, PageHeader, useAction } from "./shared";

const Review = ({ submission }: { submission: Submission }) => {
  const { run, busy } = useAction();
  const [feedback, setFeedback] = useState(submission.feedback ?? "");
  return (
    <form
      className="mt-3 space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        run(() => reviewSubmission(submission.id, feedback), "Feedback saved");
      }}
    >
      <Textarea aria-label={`Feedback for ${submission.students?.full_name}`} rows={2} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Something encouraging and one thing to try next" required />
      <Button type="submit" size="sm" disabled={busy}>{submission.status === "reviewed" ? "Update feedback" : "Send feedback"}</Button>
    </form>
  );
};

const AdminLearnProjects = () => {
  const { data, isLoading, error } = useQuery({ queryKey: ["admin", "learn-projects"], queryFn: listSubmissions });
  const [showAll, setShowAll] = useState(false);
  const rows = (data ?? []).filter((s) => showAll || s.status === "submitted");

  return (
    <>
      <PageHeader title="Learn projects" description="Mini projects students have submitted. Families see your feedback on the lesson page." />
      <div className="mb-4 flex gap-2" role="tablist" aria-label="Which projects">
        <Button role="tab" aria-selected={!showAll} size="sm" variant={!showAll ? "default" : "outline"} onClick={() => setShowAll(false)}>Waiting for feedback</Button>
        <Button role="tab" aria-selected={showAll} size="sm" variant={showAll ? "default" : "outline"} onClick={() => setShowAll(true)}>All</Button>
      </div>
      <ListState isLoading={isLoading} error={error} isEmpty={rows.length === 0} emptyText={showAll ? "No projects submitted yet." : "Nothing waiting for feedback."}>
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((s) => (
            <article key={s.id} className="rounded-lg border p-4" aria-label={`${s.students?.full_name}: ${s.lessons?.title}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{s.students?.full_name}</p>
                  <p className="text-sm text-muted-foreground">{s.lessons?.course_modules?.courses?.title} · {s.lessons?.title}</p>
                </div>
                <Badge variant={s.status === "reviewed" ? "default" : "secondary"}>{s.status === "reviewed" ? "Reviewed" : "New"}</Badge>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Submitted {formatDateTime(s.submitted_at)}</p>
              {s.link_url && (
                <a href={s.link_url} target="_blank" rel="noopener noreferrer" className="mt-2 block break-all text-sm font-medium text-primary hover:underline">
                  {s.link_url}
                </a>
              )}
              {s.note && <p className="mt-2 whitespace-pre-line text-sm">{s.note}</p>}
              <Review submission={s} />
            </article>
          ))}
        </div>
      </ListState>
    </>
  );
};

export default AdminLearnProjects;
