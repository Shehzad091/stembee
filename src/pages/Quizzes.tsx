import { useEffect, useMemo, useState } from 'react';
import { BarChart3, BookOpen, CheckCircle2, CircleX, Gauge, GraduationCap, PlayCircle, Trophy } from 'lucide-react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

type QuizSummary = {
  id: string;
  title: string;
  description: string;
  level: string;
  grade: string;
  points: number;
  plays: number;
  accent: string;
  thumbnail: string;
  questionCount: number;
};

type QuizQuestion = {
  id: number;
  question: string;
  options: string[];
  answerIndex?: number;
  solution?: string;
};

type QuizDetail = Omit<QuizSummary, 'questionCount'> & {
  questions: QuizQuestion[];
};

type SubmissionResultItem = {
  questionNumber: number;
  question: string;
  options: string[];
  selectedIndex: number;
  selectedOption: string;
  correctIndex: number;
  correctOption: string;
  isCorrect: boolean;
  solution: string;
};

type SubmissionResult = {
  quizId: string;
  score: number;
  totalQuestions: number;
  points: number;
  accuracy: number;
  playedAt: string;
  results: SubmissionResultItem[];
};

type QuizScreen = 'catalog' | 'playing' | 'result';
const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');
const apiUrl = (path: string) => `${API_BASE}${path}`;
type OfflineQuiz = QuizSummary & {
  questions: Required<QuizQuestion>[];
};

const Quizzes = () => {
  const [screen, setScreen] = useState<QuizScreen>('catalog');
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [activeQuiz, setActiveQuiz] = useState<QuizDetail | null>(null);
  const [loadingQuizId, setLoadingQuizId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [offlineMode, setOfflineMode] = useState(false);
  const [offlineQuizzes, setOfflineQuizzes] = useState<OfflineQuiz[]>([]);

  const totalQuestions = activeQuiz?.questions.length ?? 0;
  const answeredCount = answers.filter((item) => item >= 0).length;
  const progress = totalQuestions === 0 ? 0 : Math.round((answeredCount / totalQuestions) * 100);

  const activeSummary = useMemo(
    () => (activeQuiz ? quizzes.find((quiz) => quiz.id === activeQuiz.id) ?? null : null),
    [activeQuiz, quizzes],
  );

  useEffect(() => {
    const loadCatalog = async () => {
      setCatalogLoading(true);
      setCatalogError(null);
      try {
        const response = await fetch(apiUrl('/api/quizzes'));
        if (!response.ok) throw new Error('Unable to load quizzes');
        const payload = (await response.json()) as { quizzes: QuizSummary[] };
        setQuizzes(payload.quizzes);
        setOfflineMode(false);
      } catch (error) {
        try {
          const fallbackResponse = await fetch('/data/quizzes.json');
          if (!fallbackResponse.ok) throw new Error('Fallback data unavailable');
          const fallbackPayload = (await fallbackResponse.json()) as { quizzes: OfflineQuiz[] };
          const summary = fallbackPayload.quizzes.map((quiz) => ({
            id: quiz.id,
            title: quiz.title,
            description: quiz.description,
            level: quiz.level,
            grade: quiz.grade,
            points: quiz.points,
            plays: quiz.plays,
            accent: quiz.accent,
            thumbnail: quiz.thumbnail,
            questionCount: quiz.questions.length,
          }));
          setOfflineQuizzes(fallbackPayload.quizzes);
          setQuizzes(summary);
          setOfflineMode(true);
        
        } catch {
          setCatalogError(
            `Quiz service is unreachable. Start backend with "npm run server". ${error instanceof Error ? `Details: ${error.message}` : ''}`.trim(),
          );
        }
      } finally {
        setCatalogLoading(false);
      }
    };

    loadCatalog();
  }, []);

  const startQuiz = async (quizId: string) => {
    setLoadingQuizId(quizId);
    setCatalogError(null);
    if (offlineMode) {
      const localQuiz = offlineQuizzes.find((quiz) => quiz.id === quizId);
      if (!localQuiz) {
        setCatalogError('Unable to start this quiz in offline mode.');
        setLoadingQuizId(null);
        return;
      }
      setActiveQuiz(localQuiz);
      setCurrentQuestion(0);
      setAnswers(new Array(localQuiz.questions.length).fill(-1));
      setSelectedOption(null);
      setResult(null);
      setScreen('playing');
      setLoadingQuizId(null);
      return;
    }
    try {
      const response = await fetch(apiUrl(`/api/quizzes/${quizId}`));
      if (!response.ok) throw new Error('Unable to start this quiz');
      const payload = (await response.json()) as { quiz: QuizDetail };
      setActiveQuiz(payload.quiz);
      setCurrentQuestion(0);
      setAnswers(new Array(payload.quiz.questions.length).fill(-1));
      setSelectedOption(null);
      setResult(null);
      setScreen('playing');
    } catch (error) {
      setCatalogError(error instanceof Error ? error.message : 'Unable to start this quiz');
    } finally {
      setLoadingQuizId(null);
    }
  };

  const backToCatalog = () => {
    setScreen('catalog');
    setActiveQuiz(null);
    setCurrentQuestion(0);
    setAnswers([]);
    setSelectedOption(null);
    setResult(null);
    setIsSubmitting(false);
  };

  const submitCurrentAnswer = async () => {
    if (!activeQuiz || selectedOption === null || isSubmitting) return;

    const nextAnswers = [...answers];
    nextAnswers[currentQuestion] = selectedOption;
    setAnswers(nextAnswers);

    if (currentQuestion < activeQuiz.questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setSelectedOption(null);
      return;
    }

    if (offlineMode) {
      const localQuiz = offlineQuizzes.find((quiz) => quiz.id === activeQuiz.id);
      if (!localQuiz) {
        setCatalogError('Unable to submit in offline mode.');
        setScreen('catalog');
        return;
      }
      let localScore = 0;
      const localResults: SubmissionResultItem[] = localQuiz.questions.map((question, index) => {
        const selectedIndex = Number.isInteger(nextAnswers[index]) ? nextAnswers[index] : -1;
        const isCorrect = selectedIndex === question.answerIndex;
        if (isCorrect) {
          localScore += 1;
        }
        return {
          questionNumber: index + 1,
          question: question.question,
          options: question.options,
          selectedIndex,
          selectedOption: selectedIndex >= 0 ? question.options[selectedIndex] : 'Not answered',
          correctIndex: question.answerIndex,
          correctOption: question.options[question.answerIndex],
          isCorrect,
          solution: question.solution,
        };
      });
      setResult({
        quizId: localQuiz.id,
        score: localScore,
        totalQuestions: localQuiz.questions.length,
        points: localScore * 100,
        accuracy: Math.round((localScore / localQuiz.questions.length) * 100),
        playedAt: new Date().toISOString(),
        results: localResults,
      });
      setScreen('result');
      setQuizzes((prev) =>
        prev.map((quiz) => (quiz.id === localQuiz.id ? { ...quiz, plays: quiz.plays + 1 } : quiz)),
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(apiUrl(`/api/quizzes/${activeQuiz.id}/submit`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: nextAnswers }),
      });
      if (!response.ok) throw new Error('Unable to submit quiz');
      const submission = (await response.json()) as SubmissionResult;
      setResult(submission);
      setScreen('result');
      setQuizzes((prev) =>
        prev.map((quiz) => (quiz.id === submission.quizId ? { ...quiz, plays: quiz.plays + 1 } : quiz)),
      );
    } catch {
      setCatalogError('Unable to submit quiz right now.');
      setScreen('catalog');
    } finally {
      setIsSubmitting(false);
    }
  };

  const goToQuestion = (index: number) => {
    if (!activeQuiz || index < 0 || index >= activeQuiz.questions.length) return;
    setCurrentQuestion(index);
    setSelectedOption(answers[index] >= 0 ? answers[index] : null);
  };

  const retryQuiz = () => {
    if (!activeQuiz) return;
    setCurrentQuestion(0);
    setAnswers(new Array(activeQuiz.questions.length).fill(-1));
    setSelectedOption(null);
    setResult(null);
    setScreen('playing');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-orange-50 to-amber-100">
      <Navigation />

      <section className="container mx-auto px-4 py-10">
        {catalogError && (
          <div className="mb-4 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-red-700">{catalogError}</div>
        )}

        {screen === 'catalog' && (
          <div className="space-y-8">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-gray-900">Coding Quizzes</h1>
              <p className="mt-2 text-gray-600">Practice with interactive quizzes and instant solutions.</p>
            </div>

            {catalogLoading ? (
              <p className="text-center text-slate-600">Loading quizzes...</p>
            ) : (
              <div className="mx-auto grid max-w-6xl gap-5 justify-items-center lg:grid-cols-3">
                {quizzes.map((quiz) => (
                  <Card
                    key={quiz.id}
                    className="w-full max-w-sm overflow-hidden rounded-2xl border border-orange-400 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="relative h-44 w-full">
                      <img src={quiz.thumbnail} alt={quiz.title} className="h-full w-full object-cover" />
                      <div className={`absolute inset-0 bg-gradient-to-t ${quiz.accent} opacity-20`} />
                      <div className="absolute -bottom-3 left-3 rounded-md bg-white px-2.5 py-1 text-base font-semibold text-slate-900 shadow-sm">
                        Q:{quiz.questionCount}
                      </div>
                      <div className="absolute -bottom-3 right-3 rounded-md bg-white px-2.5 py-1 text-base font-semibold text-slate-900 shadow-sm">
                        Plays: {quiz.plays}
                      </div>
                    </div>

                    <CardHeader className="pt-6 pb-2">
                      <CardTitle className="text-2xl leading-tight text-slate-900">{quiz.title}</CardTitle>
                      <CardDescription className="text-sm">{quiz.description}</CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-3">
                      <div className="space-y-2 text-base text-slate-800">
                        <div className="flex items-center gap-3">
                          <GraduationCap className="h-4 w-4 text-slate-500" />
                          <span>Grade: {quiz.grade}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <BarChart3 className="h-4 w-4 text-slate-500" />
                          <span>{quiz.level}</span>
                        </div>
                      </div>

                      <Button
                        variant="outline"
                        className="h-11 w-full rounded-xl border-2 border-red-400 text-lg font-semibold text-red-500 hover:bg-red-50 hover:text-red-600"
                        disabled={loadingQuizId === quiz.id}
                        onClick={() => startQuiz(quiz.id)}
                      >
                        <PlayCircle className="mr-2 h-4 w-4" />
                        {loadingQuizId === quiz.id ? 'Loading...' : 'Play now'}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {screen === 'playing' && activeQuiz && (
          <div className="mx-auto max-w-5xl space-y-6">
            <Card className="border-0 shadow-md">
              <CardContent className="grid gap-4 p-4 md:grid-cols-4">
                <div className="rounded-md bg-slate-100 p-3">
                  <p className="text-xs uppercase text-slate-500">Max Points</p>
                  <p className="text-lg font-bold">{activeQuiz.points}</p>
                </div>
                <div className="rounded-md bg-slate-100 p-3">
                  <p className="text-xs uppercase text-slate-500">Answered</p>
                  <p className="text-lg font-bold">{answeredCount}/{totalQuestions}</p>
                </div>
                <div className="rounded-md bg-slate-100 p-3">
                  <p className="text-xs uppercase text-slate-500">Current Question</p>
                  <p className="text-lg font-bold">{currentQuestion + 1}</p>
                </div>
                <div className="rounded-md bg-slate-100 p-3">
                  <p className="text-xs uppercase text-slate-500">Progress</p>
                  <p className="text-lg font-bold">{progress}%</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{activeQuiz.title}</CardTitle>
                <CardDescription>
                  Question {currentQuestion + 1} of {activeQuiz.questions.length}
                </CardDescription>
                <Progress value={((currentQuestion + 1) / activeQuiz.questions.length) * 100} />
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-lg font-medium">{activeQuiz.questions[currentQuestion].question}</p>
                <div className="grid gap-2">
                  {activeQuiz.questions[currentQuestion].options.map((option, index) => (
                    <button
                      key={option}
                      type="button"
                      className={`rounded-md border p-3 text-left transition ${
                        selectedOption === index
                          ? 'border-blue-600 bg-blue-50 text-blue-900'
                          : 'border-slate-300 bg-white hover:bg-slate-50'
                      }`}
                      onClick={() => setSelectedOption(index)}
                    >
                      <span className="font-semibold">{String.fromCharCode(65 + index)}.</span> {option}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <Button variant="outline" onClick={() => goToQuestion(currentQuestion - 1)} disabled={currentQuestion === 0}>
                    Previous
                  </Button>
                  <Button variant="outline" onClick={backToCatalog}>
                    Quit Quiz
                  </Button>
                  <Button className="ml-auto" onClick={submitCurrentAnswer} disabled={selectedOption === null || isSubmitting}>
                    {currentQuestion === activeQuiz.questions.length - 1 ? 'Finish Quiz' : 'Submit & Next'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {screen === 'result' && activeQuiz && result && (
          <div className="mx-auto max-w-5xl space-y-6">
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Trophy className="h-6 w-6 text-amber-500" />
                  Score Card
                </CardTitle>
                <CardDescription>{activeSummary?.title ?? activeQuiz.title}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-4">
                <div className="rounded-md bg-slate-100 p-3">
                  <p className="text-xs uppercase text-slate-500">Score</p>
                  <p className="text-2xl font-bold">{result.score}/{result.totalQuestions}</p>
                </div>
                <div className="rounded-md bg-green-100 p-3">
                  <p className="text-xs uppercase text-green-700">Correct</p>
                  <p className="text-2xl font-bold text-green-800">{result.score}</p>
                </div>
                <div className="rounded-md bg-red-100 p-3">
                  <p className="text-xs uppercase text-red-700">Incorrect</p>
                  <p className="text-2xl font-bold text-red-800">{result.totalQuestions - result.score}</p>
                </div>
                <div className="rounded-md bg-blue-100 p-3">
                  <p className="text-xs uppercase text-blue-700">Accuracy</p>
                  <p className="text-2xl font-bold text-blue-800">{result.accuracy}%</p>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              {result.results.map((entry) => (
                <Card key={`${result.quizId}-${entry.questionNumber}`} className="border-0 shadow-sm">
                  <CardContent className="space-y-2 pt-5">
                    <p className="font-semibold">
                      Q{entry.questionNumber}. {entry.question}
                    </p>
                    <p className={`flex items-center gap-2 ${entry.isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                      {entry.isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <CircleX className="h-4 w-4" />}
                      Your answer: {entry.selectedOption}
                    </p>
                    <p className="text-green-700">Correct answer: {entry.correctOption}</p>
                    <p className="text-slate-700">Solution: {entry.solution}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button onClick={retryQuiz}>
                <Gauge className="mr-2 h-4 w-4" />
                Play Again
              </Button>
              <Button variant="outline" onClick={backToCatalog}>
                <BookOpen className="mr-2 h-4 w-4" />
                Back to All Quizzes
              </Button>
            </div>
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
};

export default Quizzes;
