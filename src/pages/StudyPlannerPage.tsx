import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Languages,
  Sun,
  Moon,
  Calendar,
  CheckSquare,
  Square,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card, Input, EmptyState, ProgressBar } from '../components/ui';

interface PlanTask {
  id: string;
  subject: string;
  exam_date: string;
  daily_hours: number;
  scheduled_date: string;
  task_title: string;
  done: boolean;
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export function StudyPlannerPage() {
  const { t, lang, toggleLang, theme, toggleTheme, goBack, user, activeDoc } = useApp();
  const [subject, setSubject] = useState(activeDoc?.title || 'Information System Design');
  const [dailyHours, setDailyHours] = useState(2);
  const [examDate, setExamDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  });
  const [plan, setPlan] = useState<PlanTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const userId = user?.email || 'demo-user-id';

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/planner`, { headers: { 'x-user-id': userId } })
      .then((r) => r.json())
      .then((res) => {
        if (!active) return;
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          setPlan(res.data);
        } else if (res.error) {
          setError(res.error);
        }
      })
      .catch(() => {
        if (active) setError('Backend/Database not connected. Start server with DATABASE_URL.');
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const handleGenerate = async () => {
    setError(null);
    setLoading(true);
    try {
      const r = await fetch(`${API_BASE}/planner/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
        body: JSON.stringify({ subject, examDate, dailyHours }),
      });
      const res = await r.json();
      if (!res.success) throw new Error(res.error || 'Failed to generate plan');
      setPlan(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate plan');
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = async (id: string) => {
    try {
      const r = await fetch(`${API_BASE}/planner/${id}/toggle`, {
        method: 'PATCH',
        headers: { 'x-user-id': userId },
      });
      const res = await r.json();
      if (res.success && res.data) {
        setPlan((prev) => prev.map((d) => (d.id === id ? res.data : d)));
      }
    } catch {
      setError('Failed to update task');
    }
  };

  const handleReschedule = async () => {
    try {
      const r = await fetch(`${API_BASE}/planner/reschedule`, {
        method: 'POST',
        headers: { 'x-user-id': userId },
      });
      const res = await r.json();
      if (res.success && Array.isArray(res.data)) setPlan(res.data);
    } catch {
      setError('Failed to reschedule missed tasks');
    }
  };

  const completedCount = plan.filter((d) => d.done).length;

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
            {t.planner.backHome}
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

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">{t.planner.title}</h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">{t.planner.subtitle}</p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 p-3.5 rounded-[var(--radius-md)] bg-[var(--danger-soft)] text-[var(--danger)] text-sm font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Card className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <Input
            label={t.planner.subjectLabel}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          <Input
            label={t.planner.hoursLabel}
            type="number"
            min={1}
            max={12}
            value={dailyHours}
            onChange={(e) => setDailyHours(Number(e.target.value) || 1)}
          />
          <Input
            label={lang === 'bn' ? 'পরীক্ষার তারিখ' : 'Exam Date'}
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
          />
          <div className="sm:col-span-3 flex justify-end gap-2">
            {plan.length > 0 && (
              <Button variant="outline" onClick={handleReschedule} leftIcon={<RefreshCw className="w-4 h-4" />}>
                {lang === 'bn' ? 'মিস হওয়া টাস্ক রিসিডিউল' : 'Reschedule Missed'}
              </Button>
            )}
            <Button onClick={handleGenerate} disabled={loading} leftIcon={<Calendar className="w-4 h-4" />}>
              {t.planner.generateBtn}
            </Button>
          </div>
        </Card>

        {plan.length === 0 ? (
          <EmptyState
            icon={<Calendar className="w-6 h-6" />}
            title={t.planner.emptyTitle}
            description={t.planner.emptyDesc}
          />
        ) : (
          <div data-testid="study-plan-list" className="flex flex-col gap-4">
            <ProgressBar
              value={completedCount}
              max={plan.length}
              label={`${completedCount} / ${plan.length} ${t.planner.completedLabel}`}
              showValue
            />
            {plan.map((item) => (
              <Card key={item.id} className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleDay(item.id)}
                  className="flex items-center gap-3 text-left cursor-pointer"
                >
                  {item.done ? (
                    <CheckSquare className="w-5 h-5 text-[var(--success)] shrink-0" />
                  ) : (
                    <Square className="w-5 h-5 text-[var(--text-muted)] shrink-0" />
                  )}
                  <div>
                    <p className={`text-sm font-semibold ${item.done ? 'line-through text-[var(--text-muted)]' : ''}`}>
                      {item.scheduled_date} · {item.daily_hours}h
                    </p>
                    <p className="text-sm text-[var(--text-secondary)]">{item.task_title}</p>
                  </div>
                </button>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
