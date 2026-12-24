import { useState } from 'react';
import {
  ArrowLeft,
  Languages,
  Sun,
  Moon,
  Sparkles,
  AlertCircle,
  ListChecks,
  Award,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card, ProgressBar, Skeleton } from '../components/ui';

export function FeynmanPage() {
  const { t, lang, toggleLang, theme, toggleTheme, goBack, activeDoc } = useApp();
  const [explanation, setExplanation] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle');
  const [analysis, setAnalysis] = useState<{ score: number; errors: string[]; missing: string[] }>({
    score: 0,
    errors: [],
    missing: [],
  });

  const wordCount = explanation.trim() ? explanation.trim().split(/\s+/).length : 0;

  const handleSubmit = () => {
    if (!explanation.trim()) return;
    const targetTerms =
      activeDoc && activeDoc.keyTerms.length > 0
        ? activeDoc.keyTerms.slice(0, 5)
        : ['Carbon dioxide (CO₂)', 'Chlorophyll', 'Oxygen (O₂)', 'glucose'];

    const lower = explanation.toLowerCase();
    const matched = targetTerms.filter((term) => lower.includes(term.split(' ')[0].toLowerCase()));
    const missing = targetTerms.filter((term) => !lower.includes(term.split(' ')[0].toLowerCase()));
    const score = Math.max(20, Math.round((matched.length / targetTerms.length) * 100));
    const errors =
      wordCount < 10
        ? [
            lang === 'bn'
              ? 'ব্যাখ্যাটি অনেক সংক্ষিপ্ত — আরও বিস্তারিত লিখুন।'
              : 'Explanation is too brief — add more detail and key terms.',
          ]
        : [];

    setAnalysis({ score, errors, missing });
    setStatus('done');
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
            {t.feynman.backHome}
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

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">{t.feynman.title}</h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">{t.feynman.subtitle}</p>
        </div>

        {/* Topic Prompt */}
        <Card className="border-l-4 border-l-[var(--accent-primary)]">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)] mb-1">
            {t.feynman.promptLabel}
          </p>
          <p className="text-base sm:text-lg font-semibold">
            {activeDoc ? activeDoc.title : t.feynman.promptTopic}
          </p>
        </Card>

        {/* Explanation Input */}
        <Card className="flex flex-col gap-3">
          <textarea
            rows={5}
            value={explanation}
            onChange={(e) => {
              setExplanation(e.target.value);
              if (status === 'done') setStatus('idle');
            }}
            placeholder={t.feynman.textareaPlaceholder}
            className="w-full p-3.5 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] text-sm sm:text-base resize-y"
          />

          <div className="flex items-center justify-between gap-3">
            <span data-testid="word-count" className="text-xs font-medium text-[var(--text-muted)]">
              {wordCount} {t.feynman.wordsLabel}
            </span>

            <Button
              onClick={handleSubmit}
              disabled={!explanation.trim() || status === 'loading'}
              leftIcon={<Sparkles className="w-4 h-4" />}
            >
              {status === 'loading' ? t.feynman.analyzing : t.feynman.submitBtn}
            </Button>
          </div>
        </Card>

        {/* Loading State */}
        {status === 'loading' && (
          <Card data-testid="feynman-loading" className="flex flex-col gap-3">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </Card>
        )}

        {/* Mock AI Feedback Panel */}
        {status === 'done' && (
          <div data-testid="feynman-feedback" className="flex flex-col gap-5">
            <Card className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-semibold text-sm">
                  <Award className="w-4 h-4 text-[var(--accent-primary)]" />
                  {t.feynman.scoreTitle}
                </span>
                <span
                  data-testid="feynman-score"
                  className="text-2xl font-extrabold text-[var(--accent-primary)]"
                >
                  {analysis.score}%
                </span>
              </div>
              <ProgressBar value={analysis.score} color="accent" />
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Card>
                <div className="flex items-center gap-2 text-[var(--warning)] font-semibold text-sm mb-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{t.feynman.errorsTitle}</span>
                </div>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--text-secondary)]">
                  {analysis.errors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
              </Card>

              <Card data-testid="missing-points">
                <div className="flex items-center gap-2 text-[var(--danger)] font-semibold text-sm mb-2">
                  <ListChecks className="w-4 h-4" />
                  <span>{t.feynman.missingTitle}</span>
                </div>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--text-secondary)]">
                  {analysis.missing.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
