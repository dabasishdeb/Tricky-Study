import {
  BookOpen,
  Sparkles,
  Brain,
  Calculator,
  Languages,
  ArrowRight,
  Sun,
  Moon,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card } from '../components/ui';

const featureIcons = [BookOpen, Brain, Calculator, Languages];

export function LandingPage() {
  const { t, lang, toggleLang, theme, toggleTheme, navigate } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[var(--radius-md)] bg-[var(--accent-primary)] text-white flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">{t.brand}</span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--text-secondary)]">
            <a href="#features" className="hover:text-[var(--text-primary)] transition-colors">
              {t.nav.features}
            </a>
            <a href="#how-it-works" className="hover:text-[var(--text-primary)] transition-colors">
              {t.nav.howItWorks}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLang}
              aria-label="Switch language"
              leftIcon={<Languages className="w-4 h-4" />}
            >
              {t.nav.toggleLang}
            </Button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t.nav.toggleTheme}
              className="w-9 h-9 inline-flex items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <Button
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => navigate('login')}
            >
              {t.nav.login}
            </Button>
            <Button size="sm" onClick={() => navigate('login')}>
              {t.nav.getStarted}
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-20 sm:pb-24">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[var(--radius-full)] bg-[var(--accent-soft)] text-[var(--accent-primary)] text-xs sm:text-sm font-semibold mb-6">
              <Sparkles className="w-4 h-4" />
              <span>{t.landing.badge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] mb-5 leading-tight">
              {t.landing.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] mb-8 max-w-2xl mx-auto">
              {t.landing.heroSubtitle}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
              <Button
                size="lg"
                fullWidth
                className="sm:w-auto"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => navigate('login')}
              >
                {t.landing.ctaPrimary}
              </Button>
              <Button
                variant="outline"
                size="lg"
                fullWidth
                className="sm:w-auto"
                onClick={() => navigate('login')}
              >
                {t.landing.ctaSecondary}
              </Button>
            </div>

            {/* Trust Stats */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />
                {t.landing.stats.students}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />
                {t.landing.stats.subjects}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />
                {t.landing.stats.recall}
              </span>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section
          id="features"
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 py-14 sm:py-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold mb-3">{t.landing.featuresTitle}</h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                {t.landing.featuresSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {t.landing.features.map((feat, idx) => {
                const Icon = featureIcons[idx] || BookOpen;
                return (
                  <Card key={feat.title} hoverable className="flex flex-col gap-3">
                    <div className="w-10 h-10 rounded-[var(--radius-md)] bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-base text-[var(--text-primary)]">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)]">{feat.desc}</p>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-14 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-10">
            {t.landing.howTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.landing.steps.map((item) => (
              <Card key={item.step} className="relative">
                <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-[var(--radius-full)] bg-[var(--secondary-soft)] text-[var(--secondary-accent)] mb-3">
                  {lang === 'bn' ? `ধাপ ${item.step}` : `STEP ${item.step}`}
                </span>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-[var(--text-secondary)]">{item.desc}</p>
              </Card>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-[var(--text-muted)]">
          <span>{t.landing.footerNote}</span>
          <span>{t.tagline}</span>
        </div>
      </footer>
    </div>
  );
}
