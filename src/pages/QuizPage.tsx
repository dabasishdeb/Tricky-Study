import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Languages,
  Sun,
  Moon,
  Clock,
  Pause,
  Play,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card, Input, ProgressBar, EmptyState } from '../components/ui';

type QuestionType = 'mcq' | 'short' | 'blank';

interface QuizQuestion {
  id: string;
  type: QuestionType;
  en: {
    prompt: string;
    options?: string[];
    answer: string;
    explanation: string;
    source: string;
  };
  bn: {
    prompt: string;
    options?: string[];
    answer: string;
    explanation: string;
    source: string;
  };
}

const emptyQuestions: QuizQuestion[] = [];

const INITIAL_SECONDS = 60;

export function QuizPage() {
  const { t, lang, toggleLang, theme, toggleTheme, goBack, activeDoc } = useApp();
  const [index, setIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);
  const [paused, setPaused] = useState(false);

  const questions = activeDoc && activeDoc.quizQuestions.length > 0
    ? activeDoc.quizQuestions.map((q) => ({
        id: q.id,
        type: q.type,
        en: q,
        bn: q,
      }))
    : emptyQuestions;

  const current = questions[index][lang];
  const currentType = questions[index].type;

  useEffect(() => {
    if (paused || finished) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [paused, finished]);

  const handleCheck = () => {
    if (!userAnswer.trim() || checked) return;
    const match = userAnswer.trim().toLowerCase() === current.answer.trim().toLowerCase();
    setIsCorrect(match);
    if (match) setScore((s) => s + 1);
    setChecked(true);
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setUserAnswer('');
      setChecked(false);
      setIsCorrect(false);
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setUserAnswer('');
    setChecked(false);
    setIsCorrect(false);
    setScore(0);
    setFinished(false);
    setSecondsLeft(INITIAL_SECONDS);
    setPaused(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={goBack}
          >
            {t.quiz.backHome}
          </Button>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLang}
              leftIcon={<Languages className="w-4 h-4" />}
            >
              {t.nav.toggleLang}
            </Button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t.nav.toggleTheme}
              className="w-9 h-9 inline-flex items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-6">
        {/* Title & Timer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">{t.quiz.title}</h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">{t.quiz.subtitle}</p>
          </div>

          {!finished && (
            <div className="flex items-center gap-2">
              <span
                data-testid="quiz-timer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-md)] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-sm font-semibold tabular-nums"
              >
                <Clock className="w-4 h-4 text-[var(--accent-primary)]" />
                {secondsLeft}s
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPaused((p) => !p)}
                leftIcon={paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              >
                {paused ? t.quiz.resume : t.quiz.pause}
              </Button>
            </div>
          )}
        </div>

        <ProgressBar
          value={finished ? questions.length : index + 1}
          max={questions.length}
          label={`${finished ? questions.length : index + 1} / ${questions.length}`}
          showValue
        />

        {!activeDoc ? (
          <EmptyState
            icon={<CheckCircle2 className="w-6 h-6" />}
            title={lang === 'bn' ? 'কোনো ডকুমেন্ট আপলোড করা হয়নি' : 'No document uploaded yet'}
            description={
              lang === 'bn'
                ? 'আপনার নিজের লেকচার থেকে কুইজ তৈরি করতে প্রথমে একটি PDF, PPTX, ছবি বা নোট আপলোড করুন।'
                : 'Upload a PDF, PPTX, image, or note first to generate quiz questions from your material.'
            }
            action={
              <Button onClick={() => goBack()}>
                {lang === 'bn' ? 'ড্যাশবোর্ডে ফিরুন' : 'Back to Dashboard'}
              </Button>
            }
          />
        ) : finished ? (
          <Card className="flex flex-col items-center text-center py-10 gap-4">
            <div className="w-14 h-14 rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold">{t.quiz.summaryTitle}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{t.quiz.summaryDesc}</p>
            <div className="px-6 py-3 rounded-[var(--radius-lg)] bg-[var(--bg-tertiary)] border border-[var(--border-subtle)]">
              <p className="text-xs text-[var(--text-muted)] uppercase font-semibold">
                {t.quiz.scoreLabel}
              </p>
              <p data-testid="quiz-score" className="text-3xl font-extrabold text-[var(--accent-primary)]">
                {score} / {questions.length}
              </p>
            </div>
            <Button leftIcon={<RotateCcw className="w-4 h-4" />} onClick={handleRestart}>
              {t.quiz.restart}
            </Button>
          </Card>
        ) : (
          <Card className="flex flex-col gap-5">
            <p className="text-base sm:text-lg font-semibold">{current.prompt}</p>

            {currentType === 'mcq' && current.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {current.options.map((opt) => {
                  const selected = userAnswer === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={checked}
                      onClick={() => setUserAnswer(opt)}
                      className={`p-3.5 text-left rounded-[var(--radius-md)] border text-sm font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-tertiary)]/50 hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {(currentType === 'short' || currentType === 'blank') && (
              <Input
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                disabled={checked}
                placeholder={
                  currentType === 'short' ? t.quiz.placeholderShort : t.quiz.placeholderBlank
                }
              />
            )}

            {checked && (
              <div
                data-testid="quiz-feedback"
                className={`p-4 rounded-[var(--radius-md)] border text-sm flex flex-col gap-1.5 ${
                  isCorrect
                    ? 'bg-[var(--success-soft)] border-[var(--success)]/30 text-[var(--success)]'
                    : 'bg-[var(--danger-soft)] border-[var(--danger)]/30 text-[var(--danger)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )}
                    {isCorrect ? t.quiz.correct : t.quiz.incorrect}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-[var(--radius-full)] bg-[var(--bg-secondary)] text-[var(--text-primary)]">
                    {current.source}
                  </span>
                </div>
                <p className="text-[var(--text-primary)]">{current.explanation}</p>
              </div>
            )}

            <div className="flex justify-end gap-2">
              {!checked ? (
                <Button onClick={handleCheck} disabled={!userAnswer.trim()}>
                  {t.quiz.checkAnswer}
                </Button>
              ) : (
                <Button onClick={handleNext}>
                  {index + 1 >= questions.length ? t.quiz.finish : t.quiz.next}
                </Button>
              )}
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
