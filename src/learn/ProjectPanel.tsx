import { useState } from "react";
import { MessageSquareHeart, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitProject, type Submission } from "@/lib/learn";

const ProjectPanel = ({
  studentId,
  lessonId,
  instructions,
  submission,
  onSubmitted,
}: {
  studentId: string;
  lessonId: string;
  instructions: string | null;
  submission: Submission | undefined;
  onSubmitted: () => void;
}) => {
  const [link, setLink] = useState(submission?.link_url ?? "");
  const [note, setNote] = useState(submission?.note ?? "");
  const [editing, setEditing] = useState(!submission);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return (
    <section aria-label="Project" className="space-y-4 rounded-3xl bg-white p-6 shadow-md">
      <h2 className="text-xl font-extrabold">🛠️ Your mini project</h2>
      {instructions && <p className="whitespace-pre-line text-slate-700">{instructions}</p>}

      {submission?.feedback && (
        <div className="rounded-2xl bg-green-50 p-4">
          <p className="flex items-center gap-2 font-bold text-green-800"><MessageSquareHeart className="h-5 w-5" /> Feedback from your teacher</p>
          <p className="mt-1 whitespace-pre-line text-green-900">{submission.feedback}</p>
        </div>
      )}

      {submission && !editing ? (
        <div className="rounded-2xl bg-orange-50 p-4">
          <p className="font-bold">✅ Submitted!{submission.status === "submitted" ? " Your teacher will take a look." : ""}</p>
          {submission.link_url && <a href={submission.link_url} target="_blank" rel="noopener noreferrer" className="mt-1 block break-all text-sm font-semibold text-orange-700 hover:underline">{submission.link_url}</a>}
          {submission.note && <p className="mt-1 text-sm text-slate-600">{submission.note}</p>}
          <Button variant="outline" size="sm" className="mt-3" onClick={() => setEditing(true)}>Send a new version</Button>
        </div>
      ) : (
        <form
          className="space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            setBusy(true);
            setError("");
            try {
              await submitProject(studentId, lessonId, link, note);
              setEditing(false);
              onSubmitted();
            } catch (e) {
              setError(e instanceof Error ? e.message : "Please try again.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="project-link">Link to your project</Label>
            <Input id="project-link" type="url" placeholder="https://scratch.mit.edu/projects/..." value={link} onChange={(e) => setLink(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="project-note">Tell your teacher about it (optional)</Label>
            <Textarea id="project-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={busy || (!link.trim() && !note.trim())} className="bg-orange-500 font-bold hover:bg-orange-600">
            <Send className="mr-2 h-4 w-4" />{busy ? "Sending..." : "Submit my project"}
          </Button>
        </form>
      )}
    </section>
  );
};

export default ProjectPanel;
