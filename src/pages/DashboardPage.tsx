import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Languages,
  Sun,
  Moon,
  Flame,
  BarChart3,
  BookOpen,
  CheckCircle2,
  UploadCloud,
  Brain,
  Calculator,
  Code2,
  Sparkles,
  Award,
  MessageSquare,
  Calendar,
  Download,
  Settings,
  Timer,
  ClipboardList,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { Button, Card, ProgressBar, EmptyState } from '../components/ui';

export interface DashboardPageProps {
  hasMistakeData?: boolean;
}

const chapterProgress = {
  en: [] as { name: string; value: number }[],
  bn: [] as { name: string; value: number }[],
};

const mistakeData = {
  en: [] as { topic: string; mistakes: number }[],
  bn: [] as { topic: string; mistakes: number }[],
};

const reviseNextList = {
  en: [] as { title: string; target: 'study' | 'flashcards' | 'math' }[],
  bn: [] as { title: string; target: 'study' | 'flashcards' | 'math' }[],
};

export function DashboardPage({ hasMistakeData = true }: DashboardPageProps) {
  const { t, lang, toggleLang, theme, toggleTheme, navigate, user, activeDoc } = useApp();
  const [streak, setStreak] = useState(5);
  const [loggedToday, setLoggedToday] = useState(false);
  const [trickStats, setTrickStats] = useState<{
    status: 'insufficient_data' | 'ready';
    bestTechnique: string | null;
    stats: { technique: string; n: number; successes: number; rate: number }[];
  } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('studymate_token');
    if (!token) return;
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4000/api'}/tricks/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) setTrickStats(res.data);
      })
      .catch(() => {});
  }, []);

  const studyTools = [
    { id: 'upload' as const, label: lang === 'bn' ? 'আপলোড ও OCR' : 'Upload & OCR', icon: UploadCloud },
    { id: 'study' as const, label: lang === 'bn' ? 'স্টাডি ভিউ' : 'Study View', icon: BookOpen },
    { id: 'flashcards' as const, label: lang === 'bn' ? 'ফ্ল্যাশকার্ড' : 'Flashcards', icon: Brain },
    { id: 'quiz' as const, label: lang === 'bn' ? 'কুইজ' : 'Quiz', icon: CheckCircle2 },
    { id: 'math' as const, label: lang === 'bn' ? 'গণিত সমাধান' : 'Math Solver', icon: Calculator },
    { id: 'code' as const, label: lang === 'bn' ? 'কোড ব্যাখ্যা' : 'Code Explainer', icon: Code2 },
    { id: 'feynman' as const, label: lang === 'bn' ? 'ফাইনম্যান মোড' : 'Feynman Mode', icon: Sparkles },
    { id: 'exam' as const, label: lang === 'bn' ? 'এক্সাম মোড' : 'Exam Mode', icon: Award },
    { id: 'chat' as const, label: lang === 'bn' ? 'নোটস এআই চ্যাট' : 'AI Doc Chat', icon: MessageSquare },
    { id: 'planner' as const, label: lang === 'bn' ? 'স্টাডি প্ল্যানার' : 'Study Planner', icon: Calendar },
    { id: 'focus' as const, label: lang === 'bn' ? 'ফোকাস টাইমার' : 'Focus Timer', icon: Timer },
    { id: 'assignments' as const, label: lang === 'bn' ? 'অ্যাসাইনমেন্ট' : 'Assignments', icon: ClipboardList },
    { id: 'export' as const, label: lang === 'bn' ? 'এক্সপোর্ট' : 'Export CSV/PDF', icon: Download },
    { id: 'settings' as const, label: lang === 'bn' ? 'সেটিংস' : 'Settings', icon: Settings },
  ];

  const handleLogStudy = () => {
    if (loggedToday) return;
    setStreak((s) => s + 1);
    setLoggedToday(true);
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Desktop Glassmorphism Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col glass-sidebar text-slate-100 sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-white/10">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-base tracking-tight">Tricky Study</span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1">
          {studyTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => navigate(tool.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer text-left"
              >
                <Icon className="w-4 h-4 text-blue-400 shrink-0" />
                <span className="truncate">{tool.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 text-xs text-slate-400 flex items-center justify-between">
          <span className="truncate">{user ? user.name : (lang === 'bn' ? 'অতিথি' : 'Guest')}</span>
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="text-blue-400 hover:text-blue-300 cursor-pointer"
          >
            {lang === 'bn' ? 'হোম' : 'Home'}
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/75 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft className="w-4 h-4" />}
              onClick={() => navigate('landing')}
            >
              {t.dashboard.backHome}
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
                className="w-9 h-9 inline-flex items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] cursor-pointer transition-colors"
              >
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-6 animate-ref-in">
          <div className="glass-card rounded-[var(--radius-lg)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold mb-1 tracking-tight">
                {user ? `${lang === 'bn' ? 'স্বাগতম' : 'Welcome'}, ${user.name} — ` : ''}
                {t.dashboard.title}
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-secondary)]">{t.dashboard.subtitle}</p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('upload')}
              leftIcon={<UploadCloud className="w-4 h-4" />}
            >
              {lang === 'bn' ? 'নতুন ডকুমেন্ট আপলোড' : 'Upload Document'}
            </Button>
          </div>

          {/* KPI Overview Cards (Real Data Only) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card glass-glow-hover rounded-[var(--radius-lg)] p-4 flex flex-col gap-1">
              <span className="text-xs font-medium text-[var(--text-muted)]">{lang === 'bn' ? 'দৈনিক স্ট্রিক' : 'Daily Streak'}</span>
              <span className="text-2xl font-extrabold text-[var(--warning)]">{streak} {t.dashboard.daysLabel}</span>
            </div>
            <div className="glass-card glass-glow-hover rounded-[var(--radius-lg)] p-4 flex flex-col gap-1">
              <span className="text-xs font-medium text-[var(--text-muted)]">{lang === 'bn' ? 'সক্রিয় ডকুমেন্ট' : 'Active Document'}</span>
              <span className="text-base font-bold truncate">{activeDoc ? activeDoc.title : (lang === 'bn' ? 'নেই' : 'None')}</span>
            </div>
            <div className="glass-card glass-glow-hover rounded-[var(--radius-lg)] p-4 flex flex-col gap-1">
              <span className="text-xs font-medium text-[var(--text-muted)]">{lang === 'bn' ? 'পৃষ্ঠা সংখ্যা' : 'Total Pages'}</span>
              <span className="text-2xl font-extrabold text-blue-500">{activeDoc ? activeDoc.pages.length : 0}</span>
            </div>
            <div className="glass-card glass-glow-hover rounded-[var(--radius-lg)] p-4 flex flex-col gap-1">
              <span className="text-xs font-medium text-[var(--text-muted)]">{lang === 'bn' ? 'ফ্ল্যাশকার্ড' : 'Flashcards'}</span>
              <span className="text-2xl font-extrabold text-emerald-500">{activeDoc ? activeDoc.flashcards.length : 0}</span>
            </div>
          </div>

          {/* Study Tools Quick Access (Mobile/Tablet & Grid) */}
          <section>
            <h2 className="text-base font-bold mb-3">
              {lang === 'bn' ? 'সব স্টাডি টুলস' : 'All Study Tools'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
              {studyTools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => navigate(tool.id)}
                    className="glass-card glass-glow-hover flex flex-col items-center justify-center gap-2 p-3.5 rounded-[var(--radius-md)] cursor-pointer text-center"
                  >
                    <Icon className="w-5 h-5 text-[var(--accent-primary)]" />
                    <span className="text-xs font-semibold">{tool.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

        {/* Top Row: Streak + Chapter Progress */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="flex flex-col justify-between gap-4">
            <div className="flex items-center gap-2 text-[var(--warning)] font-semibold text-sm">
              <Flame className="w-5 h-5" />
              <span>{t.dashboard.streakTitle}</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span data-testid="streak-count" className="text-4xl font-extrabold">
                {streak}
              </span>
              <span className="text-sm text-[var(--text-muted)]">{t.dashboard.daysLabel}</span>
            </div>
            <Button
              onClick={handleLogStudy}
              disabled={loggedToday}
              leftIcon={loggedToday ? <CheckCircle2 className="w-4 h-4" /> : undefined}
            >
              {loggedToday ? t.dashboard.loggedBtn : t.dashboard.logStudyBtn}
            </Button>
          </Card>

          <Card className="lg:col-span-2 flex flex-col gap-4">
            <h2 className="text-base font-bold">{t.dashboard.chaptersTitle}</h2>
            <div className="flex flex-col gap-3.5">
              {chapterProgress[lang].map((ch) => (
                <ProgressBar
                  key={ch.name}
                  label={ch.name}
                  value={ch.value}
                  showValue
                />
              ))}
            </div>
          </Card>
        </div>

        {/* Bottom Row: Mistake Pattern Chart + Revise Next */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-base font-bold">
              <BarChart3 className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>{t.dashboard.mistakesTitle}</span>
            </div>

            {!hasMistakeData ? (
              <EmptyState
                icon={<BarChart3 className="w-6 h-6" />}
                title={t.dashboard.emptyMistakesTitle}
                description={t.dashboard.emptyMistakesDesc}
              />
            ) : (
              <div data-testid="mistake-chart" className="w-full h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mistakeData[lang]}>
                    <XAxis dataKey="topic" stroke="var(--text-muted)" fontSize={12} />
                    <YAxis stroke="var(--text-muted)" fontSize={12} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="mistakes" fill="var(--accent-primary)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <Card className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-base font-bold">
              <BookOpen className="w-4 h-4 text-[var(--secondary-accent)]" />
              <span>{t.dashboard.reviseNextTitle}</span>
            </div>
            <div className="flex flex-col gap-2.5">
              {reviseNextList[lang].map((item) => (
                <div
                  key={item.title}
                  className="flex items-center justify-between gap-3 p-3 rounded-[var(--radius-md)] bg-[var(--bg-tertiary)]/60 border border-[var(--border-subtle)]"
                >
                  <span className="text-sm font-medium">{item.title}</span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => navigate(item.target)}
                  >
                    {t.dashboard.reviseBtn}
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Memory Trick Effectiveness (P5a-4) */}
        <Card data-testid="trick-effectiveness-card" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold">
              {lang === 'bn' ? 'মেমোরি ট্রিক কার্যকারিতা' : 'Memory Trick Effectiveness'}
            </h2>
            {trickStats?.status === 'ready' && trickStats.bestTechnique && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-[var(--radius-full)] bg-[var(--success-soft)] text-[var(--success)]">
                {lang === 'bn' ? `সেরা: ${trickStats.bestTechnique}` : `Best for you: ${trickStats.bestTechnique}`}
              </span>
            )}
          </div>
          {!trickStats || trickStats.status === 'insufficient_data' ? (
            <p className="text-sm text-[var(--text-muted)]">
              {lang === 'bn' ? 'এখনো পর্যাপ্ত ডেটা নেই (প্রতিটি কৌশলে কমপক্ষে ২০টি রিভিউ প্রয়োজন)।' : 'Not enough data yet (need at least 20 reviews per technique).'}
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              {trickStats.stats.map((s) => (
                <div key={s.technique} className="p-2.5 rounded-[var(--radius-sm)] bg-[var(--bg-tertiary)]">
                  <p className="font-semibold uppercase">{s.technique}</p>
                  <p>{s.successes}/{s.n} ({Math.round(s.rate * 100)}%)</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </main>
      </div>
    </div>
  );
}
