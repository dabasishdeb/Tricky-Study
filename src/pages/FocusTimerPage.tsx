import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Languages,
  Sun,
  Moon,
  Play,
  Pause,
  RotateCcw,
  Timer,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card, Tabs } from '../components/ui';

type TimerMode = 'focus' | 'short' | 'long';

const MODE_SECONDS: Record<TimerMode, number> = {
  focus: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

export function FocusTimerPage() {
  const { t, lang, toggleLang, theme, toggleTheme, goBack } = useApp();
  const [mode, setMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(MODE_SECONDS.focus);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('tricky_focus_sessions') || 0);
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (mode === 'focus') {
            setSessions((s) => {
              const next = s + 1;
              try {
                localStorage.setItem('tricky_focus_sessions', String(next));
              } catch {
                // ignore
              }
              return next;
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode]);

  const switchMode = (next: TimerMode) => {
    setRunning(false);
    setMode(next);
    setSecondsLeft(MODE_SECONDS[next]);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={goBack}
          >
            {lang === 'bn' ? 'ড্যাশবোর্ডে ফিরুন' : 'Back to Dashboard'}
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

      <main className="flex-1 max-w-xl w-full mx-auto px-4 sm:px-6 py-10 flex flex-col gap-6">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">
            {lang === 'bn' ? 'ফোকাস টাইমার (Pomodoro)' : 'Focus Timer (Pomodoro)'}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {lang === 'bn'
              ? '২৫ মিনিট মনোযোগ দিয়ে পড়ুন, ৫ মিনিট বিরতি নিন'
              : '25 min deep focus, 5 min short break'}
          </p>
        </div>

        <div className="flex justify-center">
          <Tabs
            items={[
              { id: 'focus', label: lang === 'bn' ? 'ফোকাস (২৫মি)' : 'Focus (25m)' },
              { id: 'short', label: lang === 'bn' ? 'ছোট বিরতি (৫মি)' : 'Short Break (5m)' },
              { id: 'long', label: lang === 'bn' ? 'বড় বিরতি (১৫মি)' : 'Long Break (15m)' },
            ]}
            activeId={mode}
            onChange={(id) => switchMode(id as TimerMode)}
          />
        </div>

        <Card className="flex flex-col items-center py-10 gap-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-primary)]">
            <Timer className="w-4 h-4" />
            <span>
              {lang === 'bn' ? `সম্পন্ন সেশন: ${sessions}` : `Completed Sessions: ${sessions}`}
            </span>
          </div>

          <div
            data-testid="focus-display"
            className="text-6xl sm:text-7xl font-extrabold tabular-nums tracking-tight"
          >
            {mins}:{secs}
          </div>

          <div className="flex items-center gap-3">
            <Button
              size="lg"
              onClick={() => setRunning((r) => !r)}
              leftIcon={running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            >
              {running ? (lang === 'bn' ? 'বিরতি' : 'Pause') : lang === 'bn' ? 'শুরু করুন' : 'Start'}
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(MODE_SECONDS[mode]);
              }}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              {lang === 'bn' ? 'রিসেট' : 'Reset'}
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
