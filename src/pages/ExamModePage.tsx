import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Languages,
  Sun,
  Moon,
  Clock,
  Award,
  AlertTriangle,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card, ProgressBar } from '../components/ui';

interface ExamQuestion {
  id: string;
  en: { topic: string; prompt: string; options: string[]; answer: string };
  bn: { topic: string; prompt: string; options: string[]; answer: string };
}

const examBank: ExamQuestion[] = [];

const chapters = {
  en: [] as string[],
  bn: [] as string[],
};

export function ExamModePage() {
  const { t, lang, toggleLang, theme, toggleTheme, navigate, goBack, activeDoc } = useApp();
  const [phase, setPhase] = useState<'setup' | 'active' | 'result'>('setup');
  const [chapter, setChapter] = useState(0);
  const [questionCount, setQuestionCount] = useState(2);
  const [timeLimit, setTimeLimit] = useState(60);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(60);

  const sourceBank: ExamQuestion[] =
    activeDoc && activeDoc.quizQuestions.length > 0
      ? activeDoc.quizQuestions.map((q) => ({
          id: q.id,
          en: {
            topic: q.topic,
            prompt: q.prompt,
            options: q.options || [q.answer, 'None of the above'],
            answer: q.answer,
          },
          bn: {
            topic: q.topic,
            prompt: q.prompt,
            options: q.options || [q.answer, 'উপরের কোনোটিই নয়'],
            answer: q.answer,
          },
        }))
      : examBank;

  const activeQuestions = sourceBank.slice(0, Math.min(questionCount, sourceBank.length));

  useEffect(() => {
    if (phase !== 'active') return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPhase('result');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const handleStart = () => {
    setIndex(0);
    setAnswers({});
    setSecondsLeft(timeLimit);
    setPhase('active');
  };

  const currentQ = activeQuestions[index];
  const selectedAns = currentQ ? answers[currentQ.id] || '' : '';

  const score = activeQuestions.reduce((acc, q) => {
    return acc + (answers[q.id] === q[lang].answer ? 1 : 0);
  }, 0);

  const weakTopics = activeQuestions
    .filter((q) => answers[q.id] !== q[lang].answer)
    .map((q) => q[lang].topic);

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
            {t.exam.backHome}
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
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">{t.exam.title}</h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">{t.exam.subtitle}</p>
        </div>

        {phase === 'setup' && (
          <Card className="flex flex-col gap-5">
            <div>
              <p className="text-sm font-semibold mb-2">{t.exam.chapterLabel}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {chapters[lang].map((ch, idx) => (
                  <Button
                    key={ch}
                    variant={chapter === idx ? 'primary' : 'outline'}
                    onClick={() => setChapter(idx)}
                  >
                    {ch}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold mb-2">{t.exam.questionsLabel}</p>
              <div className="flex gap-2">
                {[2, 3].map((cnt) => (
                  <Button
                    key={cnt}
                    variant={questionCount === cnt ? 'primary' : 'outline'}
                    onClick={() => setQuestionCount(cnt)}
                  >
                    {cnt}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold mb-2">{t.exam.timeLimitLabel}</p>
              <div className="flex gap-2">
                {[30, 60, 120].map((sec) => (
                  <Button
                    key={sec}
                    variant={timeLimit === sec ? 'primary' : 'outline'}
                    onClick={() => setTimeLimit(sec)}
                  >
                    {sec}s
                  </Button>
                ))}
              </div>
            </div>

            <Button size="lg" onClick={handleStart}>
              {t.exam.startBtn}
            </Button>
          </Card>
        )}

        {phase === 'active' && currentQ && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-[var(--text-secondary)]">
                {index + 1} / {activeQuestions.length}
              </span>
              <span
                data-testid="exam-timer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-md)] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-sm font-semibold tabular-nums"
              >
                <Clock className="w-4 h-4 text-[var(--accent-primary)]" />
                {secondsLeft}s
              </span>
            </div>

            <ProgressBar value={index + 1} max={activeQuestions.length} />

            <Card className="flex flex-col gap-4">
              <p className="text-base sm:text-lg font-semibold">{currentQ[lang].prompt}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentQ[lang].options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAnswers((a) => ({ ...a, [currentQ.id]: opt }))}
                    className={`p-3.5 text-left rounded-[var(--radius-md)] border text-sm font-medium transition-colors cursor-pointer ${
                      selectedAns === opt
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-tertiary)]/50 hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              <div className="flex justify-end">
                {index + 1 < activeQuestions.length ? (
                  <Button onClick={() => setIndex((i) => i + 1)}>{t.exam.nextBtn}</Button>
                ) : (
                  <Button onClick={() => setPhase('result')}>{t.exam.submitBtn}</Button>
                )}
              </div>
            </Card>
          </div>
        )}

        {phase === 'result' && (
          <div data-testid="exam-result" className="flex flex-col gap-5">
            <Card className="flex flex-col items-center text-center py-8 gap-3">
              <Award className="w-10 h-10 text-[var(--accent-primary)]" />
              <h2 className="text-xl font-bold">{t.exam.resultTitle}</h2>
              <p className="text-xs uppercase font-semibold text-[var(--text-muted)]">
                {t.exam.scoreLabel}
              </p>
              <p data-testid="exam-score" className="text-3xl font-extrabold text-[var(--accent-primary)]">
                {score} / {activeQuestions.length}
              </p>
            </Card>

            <Card data-testid="weak-topics">
              <div className="flex items-center gap-2 text-[var(--warning)] font-semibold text-sm mb-2">
                <AlertTriangle className="w-4 h-4" />
                <span>{t.exam.weakTopicsTitle}</span>
              </div>
              {weakTopics.length === 0 ? (
                <p className="text-sm text-[var(--text-secondary)]">{t.exam.noWeakTopics}</p>
              ) : (
                <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--text-secondary)]">
                  {weakTopics.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              )}
            </Card>

            <Card data-testid="revise-next" className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <BookOpen className="w-4 h-4 text-[var(--accent-primary)]" />
                <span>{t.exam.reviseNextTitle}</span>
              </div>
              <Button variant="secondary" size="sm" onClick={() => navigate('study')}>
                {t.study.tabs.keyPoints}
              </Button>
            </Card>

            <Button
              variant="outline"
              leftIcon={<RotateCcw className="w-4 h-4" />}
              onClick={() => setPhase('setup')}
            >
              {t.exam.retakeBtn}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
