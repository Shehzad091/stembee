import { useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitQuiz, type QuizResult } from "@/lib/learn";

type Question = { id: string; question: string; options: string[] };

/** One question at a time, big buttons, then the score with the right answers. */
const QuizPanel = ({ studentId, lessonId, questions, onFinished }: { studentId: string; lessonId: string; questions: Question[]; onFinished: (result: QuizResult) => void }) => {
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (questions.length === 0) {
    return <p className="rounded-3xl bg-white p-6 text-slate-600 shadow-sm">This quiz has no questions yet.</p>;
  }

  if (result) {
    return (
      <section aria-label="Quiz result" className="rounded-3xl bg-white p-6 shadow-md">
        <div className="text-center">
          <p className="text-5xl" aria-hidden="true">{result.passed ? (result.score === result.total ? "🏆" : "🌟") : "💪"}</p>
          <h2 className="mt-2 text-2xl font-extrabold">
            {result.score} out of {result.total}
          </h2>
          <p className="mt-1 text-slate-600">
            {result.passed ? (result.score === result.total ? "Perfect score! Amazing work!" : "Well done, you passed!") : "Good try! Watch the lesson again and have another go."}
          </p>
        </div>
        <ol className="mt-6 space-y-3">
          {questions.map((q, i) => {
            const r = result.results.find((x) => x.question_id === q.id);
            return (
              <li key={q.id} className={`rounded-2xl p-4 ${r?.correct ? "bg-green-50" : "bg-red-50"}`}>
                <p className="flex items-start gap-2 font-semibold">
                  {r?.correct ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" aria-label="Correct" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" aria-label="Not quite" />}
                  {i + 1}. {q.question}
                </p>
                {!r?.correct && r && <p className="mt-1 pl-7 text-sm">Answer: <strong>{q.options[r.correct_index]}</strong></p>}
                {r?.explanation && <p className="mt-1 pl-7 text-sm text-slate-600">{r.explanation}</p>}
              </li>
            );
          })}
        </ol>
        {!result.passed && (
          <Button
            className="mt-6 w-full"
            variant="outline"
            onClick={() => {
              setResult(null);
              setAnswers(questions.map(() => null));
              setStep(0);
            }}
          >
            <RotateCcw className="mr-2 h-4 w-4" /> Try again
          </Button>
        )}
      </section>
    );
  }

  const q = questions[step];
  const last = step === questions.length - 1;

  const submit = async () => {
    setSubmitting(true);
    setError("");
    try {
      const r = await submitQuiz(studentId, lessonId, answers.map((a) => (a === null ? -1 : a)));
      setResult(r);
      onFinished(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-label="Quiz" className="rounded-3xl bg-white p-6 shadow-md">
      <p className="text-sm font-bold text-orange-600">Question {step + 1} of {questions.length}</p>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-orange-100" aria-hidden="true">
        <div className="h-full rounded-full bg-orange-500 transition-all" style={{ width: `${((step + 1) / questions.length) * 100}%` }} />
      </div>
      <h2 className="mt-5 text-xl font-extrabold">{q.question}</h2>
      <div role="radiogroup" aria-label={q.question} className="mt-4 grid gap-3">
        {q.options.map((option, i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={answers[step] === i}
            onClick={() => setAnswers((a) => a.map((v, j) => (j === step ? i : v)))}
            className={`rounded-2xl border-2 px-4 py-3 text-left text-lg font-semibold transition ${
              answers[step] === i ? "border-orange-500 bg-orange-50" : "border-slate-200 hover:border-orange-300"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      <div className="mt-6 flex justify-between gap-3">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Back</Button>
        {last ? (
          <Button className="bg-orange-500 font-bold hover:bg-orange-600" disabled={answers.some((a) => a === null) || submitting} onClick={submit}>
            {submitting ? "Checking..." : "Check my answers"}
          </Button>
        ) : (
          <Button className="bg-orange-500 font-bold hover:bg-orange-600" disabled={answers[step] === null} onClick={() => setStep((s) => s + 1)}>
            Next
          </Button>
        )}
      </div>
    </section>
  );
};

export default QuizPanel;
