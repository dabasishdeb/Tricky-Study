import { useEffect, useState } from 'react';
import {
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
    { id: 'pdf-assistant' as const, label: lang === 'bn' ? 'PDF অ্যাসিস্ট্যান্ট' : 'PDF Assistant', icon: Sparkles },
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
    <div className="min-h-screen relative overflow-x-hidden bg-slate-100 dark:bg-[#070d18] text-[var(--text-primary)]">
      {/* Ambient Spatial Background Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-blue-500/15 dark:bg-blue-600/20 blur-3xl" />
        <div className="absolute top-1/3 right-0 w-96 h-96 rounded-full bg-indigo-500/12 dark:bg-sky-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 rounded-full bg-cyan-500/10 dark:bg-indigo-600/15 blur-3xl" />
      </div>

      {/* Main Spatial Shell */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-3 sm:px-6 pt-4 pb-24 flex flex-col gap-4">
        {/* Top Minimal Header */}
        <header className="glass-card rounded-2xl px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="flex items-center gap-2 cursor-pointer"
              aria-label={t.dashboard.backHome}
            >
              <img
                src="/tricky-study-logo.jpg"
                alt="Tricky Study"
                className="h-8 w-auto rounded-md bg-white px-1 object-contain shadow-sm"
              />
            </button>
            <span className="hidden sm:inline-block text-xs font-medium text-[var(--text-muted)] border-l border-[var(--border-strong)] pl-3">
              {user ? `${lang === 'bn' ? 'স্বাগতম' : 'Welcome'}, ${user.name}` : t.dashboard.title}
            </span>
          </div>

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
              className="w-9 h-9 inline-flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/70 text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] cursor-pointer transition-colors"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Spatial Row: Left Pill Rail | Center Bento Glass Panel | Right Floating Tools Panel */}
        <div className="flex flex-col lg:flex-row items-stretch gap-4 animate-ref-in">
          {/* Left Floating Vertical Pill Icon Rail */}
          <nav
            aria-label="Primary quick navigation"
            className="hidden lg:flex flex-col items-center justify-center gap-2.5 self-center py-4 px-2 rounded-full glass-card"
          >
            {[
              { id: 'upload' as const, icon: UploadCloud, label: lang === 'bn' ? 'আপলোড' : 'Upload' },
              { id: 'study' as const, icon: BookOpen, label: lang === 'bn' ? 'স্টাডি' : 'Study' },
              { id: 'flashcards' as const, icon: Brain, label: lang === 'bn' ? 'ফ্ল্যাশকার্ড' : 'Flashcards' },
              { id: 'quiz' as const, icon: CheckCircle2, label: lang === 'bn' ? 'কুইজ' : 'Quiz' },
              { id: 'settings' as const, icon: Settings, label: lang === 'bn' ? 'সেটিংস' : 'Settings' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  onClick={() => navigate(item.id)}
                  className="w-11 h-11 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-white hover:bg-blue-600 transition-all cursor-pointer"
                >
                  <Icon className="w-5 h-5" />
                </button>
              );
            })}
          </nav>

          {/* Center Frosted Bento Grid */}
          <main className="flex-1 min-w-0 glass-card rounded-3xl p-4 sm:p-5 flex flex-col gap-4">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              {/* Left Column: Circular Streak Dial + Quick Actions */}
              <div className="xl:col-span-4 flex flex-col gap-4">
                <div className="rounded-2xl p-5 bg-[var(--bg-secondary)]/60 dark:bg-slate-900/50 border border-[var(--border-subtle)] flex flex-col items-center justify-between gap-4">
                  <div className="w-full flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span>{t.dashboard.streakTitle}</span>
                    </div>
                    <Flame className="w-4 h-4 text-[var(--warning)]" />
                  </div>

                  {/* Circular SVG Dial */}
                  <div className="relative w-36 h-36 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                      <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-300/40 dark:text-white/10" />
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        fill="none"
                        stroke="#2563eb"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={314}
                        strokeDashoffset={Math.max(0, 314 - Math.min(streak, 30) / 30 * 314)}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span data-testid="streak-count" className="text-4xl font-extrabold tracking-tight">{streak}</span>
                      <span className="text-xs text-[var(--text-muted)]">{t.dashboard.daysLabel}</span>
                    </div>
                  </div>

                  <Button
                    onClick={handleLogStudy}
                    disabled={loggedToday}
                    size="sm"
                    className="w-full"
                    leftIcon={loggedToday ? <CheckCircle2 className="w-4 h-4" /> : undefined}
                  >
                    {loggedToday ? t.dashboard.loggedBtn : t.dashboard.logStudyBtn}
                  </Button>
                </div>

                {/* Quick Action Pill Buttons */}
                <div className="rounded-2xl p-4 bg-[var(--bg-secondary)]/60 dark:bg-slate-900/50 border border-[var(--border-subtle)] flex flex-col gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {lang === 'bn' ? 'দ্রুত অ্যাকশন' : 'Quick Actions'}
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('upload')}
                      className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
                    >
                      <UploadCloud className="w-4 h-4" />
                      <span className="text-[11px] font-semibold">{lang === 'bn' ? 'আপলোড' : 'Upload'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('focus')}
                      className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-[var(--bg-tertiary)] hover:bg-blue-600/15 transition-colors cursor-pointer"
                    >
                      <Timer className="w-4 h-4 text-blue-500" />
                      <span className="text-[11px] font-semibold">{lang === 'bn' ? 'ফোকাস' : 'Focus'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('exam')}
                      className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-[var(--bg-tertiary)] hover:bg-blue-600/15 transition-colors cursor-pointer"
                    >
                      <Award className="w-4 h-4 text-indigo-500" />
                      <span className="text-[11px] font-semibold">{lang === 'bn' ? 'এক্সাম' : 'Exam'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right 8 Columns: Active Document Hero + Chart & Progress */}
              <div className="xl:col-span-8 flex flex-col gap-4">
                {/* Active Study Session Hero Card */}
                <div className="rounded-2xl p-5 bg-gradient-to-br from-slate-800 via-slate-900 to-blue-950 text-white border border-white/10 shadow-xl flex flex-col justify-between min-h-[180px] gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold">
                      <span className={`w-2 h-2 rounded-full ${activeDoc ? 'bg-emerald-400' : 'bg-slate-400'}`} />
                      {activeDoc ? (lang === 'bn' ? 'সক্রিয় ডকুমেন্ট' : 'Active Document') : (lang === 'bn' ? 'ডকুমেন্ট নেই' : 'No Document')}
                    </span>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2.5 py-1 rounded-full bg-white/10">{lang === 'bn' ? 'পৃষ্ঠা' : 'Pages'}: {activeDoc ? activeDoc.pages.length : 0}</span>
                      <span className="px-2.5 py-1 rounded-full bg-white/10">{lang === 'bn' ? 'কার্ড' : 'Cards'}: {activeDoc ? activeDoc.flashcards.length : 0}</span>
                      <span className="px-2.5 py-1 rounded-full bg-white/10">{lang === 'bn' ? 'কুইজ' : 'Quiz'}: {activeDoc ? activeDoc.quizQuestions.length : 0}</span>
                    </div>
                  </div>

                  <div>
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                      {activeDoc ? activeDoc.title : (lang === 'bn' ? 'আপনার প্রথম লেকচার বা নোট আপলোড করুন' : 'Upload your first lecture or note')}
                    </h1>
                    <p className="text-sm text-slate-300 mt-1 line-clamp-2">
                      {activeDoc ? activeDoc.gist : t.dashboard.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(activeDoc ? 'study' : 'upload')}
                      className="px-4 py-2 rounded-full bg-white text-slate-900 text-xs font-bold hover:bg-blue-50 transition-colors cursor-pointer"
                    >
                      {activeDoc ? (lang === 'bn' ? 'স্টাডি ভিউ খুলুন' : 'Open Study View') : (lang === 'bn' ? 'এখনই আপলোড করুন' : 'Upload Now')}
                    </button>
                    {activeDoc && (
                      <button
                        type="button"
                        onClick={() => navigate('chat')}
                        className="px-4 py-2 rounded-full bg-white/15 text-white text-xs font-semibold hover:bg-white/25 transition-colors cursor-pointer"
                      >
                        {lang === 'bn' ? 'এআই চ্যাট' : 'AI Doc Chat'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Bottom Sub-Grid: Progress + Mistake Chart */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="flex flex-col gap-3 rounded-2xl">
                    <h2 className="text-sm font-bold">{t.dashboard.chaptersTitle}</h2>
                    {chapterProgress[lang].length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)]">
                        {lang === 'bn' ? 'এখনো কোনো অধ্যায়ের অগ্রগতি নেই।' : 'No chapter progress recorded yet.'}
                      </p>
                    ) : (
                      <div className="flex flex-col gap-3">
                        {chapterProgress[lang].map((ch) => (
                          <ProgressBar key={ch.name} label={ch.name} value={ch.value} showValue />
                        ))}
                      </div>
                    )}
                  </Card>

                  <Card className="flex flex-col gap-3 rounded-2xl">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      <BarChart3 className="w-4 h-4 text-blue-500" />
                      <span>{t.dashboard.mistakesTitle}</span>
                    </div>
                    {!hasMistakeData ? (
                      <EmptyState
                        icon={<BarChart3 className="w-5 h-5" />}
                        title={t.dashboard.emptyMistakesTitle}
                        description={t.dashboard.emptyMistakesDesc}
                      />
                    ) : (
                      <div data-testid="mistake-chart" className="w-full h-44">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={mistakeData[lang]}>
                            <XAxis dataKey="topic" stroke="var(--text-muted)" fontSize={11} />
                            <YAxis stroke="var(--text-muted)" fontSize={11} allowDecimals={false} />
                            <Tooltip />
                            <Bar dataKey="mistakes" fill="#2563eb" radius={[8, 8, 8, 8]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </Card>
                </div>

                {/* Memory Trick Effectiveness */}
                <Card data-testid="trick-effectiveness-card" className="flex flex-col gap-2.5 rounded-2xl">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold">
                      {lang === 'bn' ? 'মেমোরি ট্রিক কার্যকারিতা' : 'Memory Trick Effectiveness'}
                    </h2>
                    {trickStats?.status === 'ready' && trickStats.bestTechnique && (
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--success-soft)] text-[var(--success)]">
                        {lang === 'bn' ? `সেরা: ${trickStats.bestTechnique}` : `Best for you: ${trickStats.bestTechnique}`}
                      </span>
                    )}
                  </div>
                  {!trickStats || trickStats.status === 'insufficient_data' ? (
                    <p className="text-xs text-[var(--text-muted)]">
                      {lang === 'bn' ? 'এখনো পর্যাপ্ত ডেটা নেই (প্রতিটি কৌশলে কমপক্ষে ২০টি রিভিউ প্রয়োজন)।' : 'Not enough data yet (need at least 20 reviews per technique).'}
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                      {trickStats.stats.map((s) => (
                        <div key={s.technique} className="p-2.5 rounded-xl bg-[var(--bg-tertiary)]">
                          <p className="font-semibold uppercase">{s.technique}</p>
                          <p>{s.successes}/{s.n} ({Math.round(s.rate * 100)}%)</p>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            </div>
          </main>

          {/* Right Floating Glass Panel: Study Tools List */}
          <aside className="w-full lg:w-72 shrink-0 glass-card rounded-3xl p-4 flex flex-col gap-3">
            <h2 className="text-sm font-bold px-1">
              {lang === 'bn' ? 'সব স্টাডি টুলস' : 'Study Tools'}
            </h2>
            <div className="flex flex-col gap-1.5 max-h-[520px] overflow-y-auto pr-1">
              {studyTools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => navigate(tool.id)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-[var(--bg-secondary)]/50 hover:bg-blue-600/15 border border-transparent hover:border-blue-500/30 transition-all cursor-pointer text-left"
                  >
                    <span className="w-8 h-8 rounded-full bg-blue-600/15 text-blue-500 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-medium truncate">{tool.label}</span>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>

      {/* Bottom Floating Mode Dock */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full glass-card shadow-2xl">
        {[
          { id: 'upload' as const, label: lang === 'bn' ? 'আপলোড' : 'Upload' },
          { id: 'study' as const, label: lang === 'bn' ? 'স্টাডি ভিউ' : 'Study' },
          { id: 'flashcards' as const, label: lang === 'bn' ? 'ফ্ল্যাশকার্ড' : 'Flashcards' },
          { id: 'quiz' as const, label: lang === 'bn' ? 'কুইজ' : 'Quiz' },
          { id: 'math' as const, label: lang === 'bn' ? 'গণিত' : 'Math' },
          { id: 'code' as const, label: lang === 'bn' ? 'কোড' : 'Code' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.id)}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold hover:bg-white hover:text-slate-900 dark:hover:bg-blue-600 dark:hover:text-white transition-all cursor-pointer"
          >
            {item.label}
          </button>
        ))}
        <div className="w-8 h-8 ml-1 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
          {(user?.name?.[0] || 'T').toUpperCase()}
        </div>
      </div>
    </div>
  );
}
