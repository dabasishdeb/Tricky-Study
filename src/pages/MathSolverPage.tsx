import { useState } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {
  ArrowLeft,
  Languages,
  Sun,
  Moon,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Calculator,
  Image as ImageIcon,
  Bus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card, Input, Tabs, EmptyState } from '../components/ui';

type Difficulty = 'easy' | 'medium' | 'hard';

export interface MathSolverPageProps {
  initialSolved?: boolean;
}

const FORMULA_LATEX = String.raw`\text{Final Price} = P \times \left(1 - \frac{r}{100}\right)`;

const emptyMathData = {
  intuition: '',
  steps: [] as { title: string; reasoning: string }[],
  realLife: '',
  mistakes: [] as string[],
  practice: {
    easy: '',
    medium: '',
    hard: '',
  },
};

export function MathSolverPage({ initialSolved = false }: MathSolverPageProps) {
  const { t, toggleLang, theme, toggleTheme, goBack } = useApp();
  const [problemInput, setProblemInput] = useState('');
  const [solved, setSolved] = useState(initialSolved);
  const [openSteps, setOpenSteps] = useState<Record<number, boolean>>({});
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');

  const data = emptyMathData;
  const formulaHtml = katex.renderToString(FORMULA_LATEX, {
    throwOnError: false,
    displayMode: true,
  });

  const toggleStep = (idx: number) => {
    setOpenSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const difficultyTabs = [
    { id: 'easy', label: t.math.difficulties.easy },
    { id: 'medium', label: t.math.difficulties.medium },
    { id: 'hard', label: t.math.difficulties.hard },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={goBack}
          >
            {t.math.backHome}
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

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">{t.math.title}</h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">{t.math.subtitle}</p>
        </div>

        {/* Problem Input */}
        <Card className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <Input
            value={problemInput}
            onChange={(e) => setProblemInput(e.target.value)}
            placeholder={t.math.inputPlaceholder}
          />
          <div className="flex gap-2 shrink-0">
            <Button
              variant="outline"
              leftIcon={<ImageIcon className="w-4 h-4" />}
              onClick={() => {
                setProblemInput('20% discount on ৳500');
                setSolved(true);
              }}
            >
              {t.math.imagePlaceholderBtn}
            </Button>
            <Button
              onClick={() => setSolved(true)}
              disabled={!problemInput.trim()}
            >
              {t.math.solveBtn}
            </Button>
          </div>
        </Card>

        {!solved ? (
          <EmptyState
            icon={<Calculator className="w-6 h-6" />}
            title={t.math.emptyTitle}
            description={t.math.emptyDesc}
          />
        ) : (
          <div className="flex flex-col gap-6">
            {/* Intuition Card First */}
            <Card data-testid="intuition-card" className="border-l-4 border-l-[var(--accent-primary)]">
              <div className="flex items-center gap-2 text-[var(--accent-primary)] font-semibold text-sm mb-1.5">
                <Lightbulb className="w-4 h-4" />
                <span>{t.math.intuitionTitle}</span>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-secondary)]">{data.intuition}</p>
            </Card>

            {/* KaTeX Formula Block */}
            <Card>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-2">
                {t.math.formulaTitle}
              </p>
              <div
                data-testid="formula-block"
                className="overflow-x-auto py-2"
                dangerouslySetInnerHTML={{ __html: formulaHtml }}
              />
            </Card>

            {/* Collapsible Step-by-Step Panel */}
            <Card className="flex flex-col gap-3">
              <h2 className="text-lg font-bold">{t.math.stepsTitle}</h2>
              {data.steps.map((step, idx) => {
                const isOpen = Boolean(openSteps[idx]);
                return (
                  <div
                    key={step.title}
                    className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-tertiary)]/50"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleStep(idx)}
                      className="w-full flex items-center justify-between gap-2 p-3.5 text-left text-sm font-semibold cursor-pointer"
                    >
                      <span>{step.title}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <p className="px-3.5 pb-3.5 text-sm text-[var(--text-secondary)]">
                        {step.reasoning}
                      </p>
                    )}
                  </div>
                );
              })}
            </Card>

            {/* Real-Life Example + Common Mistakes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Card>
                <div className="flex items-center gap-2 text-[var(--secondary-accent)] font-semibold text-sm mb-2">
                  <Bus className="w-4 h-4" />
                  <span>{t.math.realLifeTitle}</span>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">{data.realLife}</p>
              </Card>

              <Card>
                <div className="flex items-center gap-2 text-[var(--warning)] font-semibold text-sm mb-2">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{t.math.mistakesTitle}</span>
                </div>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--text-secondary)]">
                  {data.mistakes.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </Card>
            </div>

            {/* Practice Problems */}
            <Card className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-lg font-bold">{t.math.practiceTitle}</h2>
                <Tabs
                  items={difficultyTabs}
                  activeId={difficulty}
                  onChange={(id) => setDifficulty(id as Difficulty)}
                />
              </div>
              <p
                data-testid="practice-problem"
                className="p-4 rounded-[var(--radius-md)] bg-[var(--bg-tertiary)] text-sm sm:text-base"
              >
                {data.practice[difficulty]}
              </p>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
