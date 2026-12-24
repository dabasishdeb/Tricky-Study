import { useState } from 'react';
import {
  ArrowLeft,
  Languages,
  Sun,
  Moon,
  Bell,
  UserCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card } from '../components/ui';

export function SettingsPage() {
  const { t, lang, toggleLang, theme, toggleTheme, navigate, goBack } = useApp();
  const [notifications, setNotifications] = useState(true);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={goBack}
          >
            {t.settings.backHome}
          </Button>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">{t.settings.title}</h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">{t.settings.subtitle}</p>
        </div>

        {/* Language */}
        <Card className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Languages className="w-5 h-5 text-[var(--accent-primary)] shrink-0" />
            <div>
              <p className="font-semibold text-sm">{t.settings.langLabel}</p>
              <p className="text-xs text-[var(--text-muted)]">{t.settings.langDesc}</p>
            </div>
          </div>
          <Button
            data-testid="settings-lang-toggle"
            variant="outline"
            size="sm"
            onClick={toggleLang}
          >
            {lang === 'en' ? 'English → বাংলা' : 'বাংলা → English'}
          </Button>
        </Card>

        {/* Theme */}
        <Card className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {theme === 'light' ? (
              <Sun className="w-5 h-5 text-[var(--warning)] shrink-0" />
            ) : (
              <Moon className="w-5 h-5 text-[var(--accent-primary)] shrink-0" />
            )}
            <div>
              <p className="font-semibold text-sm">{t.settings.themeLabel}</p>
              <p className="text-xs text-[var(--text-muted)]">{t.settings.themeDesc}</p>
            </div>
          </div>
          <Button
            data-testid="settings-theme-toggle"
            variant="outline"
            size="sm"
            onClick={toggleTheme}
          >
            {theme === 'light' ? t.settings.light : t.settings.dark}
          </Button>
        </Card>

        {/* Notifications */}
        <Card className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-[var(--secondary-accent)] shrink-0" />
            <div>
              <p className="font-semibold text-sm">{t.settings.notifLabel}</p>
              <p className="text-xs text-[var(--text-muted)]">{t.settings.notifDesc}</p>
            </div>
          </div>
          <Button
            data-testid="settings-notif-toggle"
            variant={notifications ? 'primary' : 'outline'}
            size="sm"
            aria-pressed={notifications}
            onClick={() => setNotifications((n) => !n)}
          >
            {notifications ? t.settings.enabled : t.settings.disabled}
          </Button>
        </Card>

        {/* Account Section */}
        <Card data-testid="account-section" className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <UserCircle2 className="w-8 h-8 text-[var(--text-muted)] shrink-0" />
            <div>
              <p className="font-semibold text-sm">{t.settings.accountTitle}</p>
              <p className="text-xs text-[var(--text-primary)]">{t.settings.accountName}</p>
              <p className="text-xs text-[var(--text-muted)]">{t.settings.accountEmail}</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => navigate('login')}>
            {t.settings.signOutBtn}
          </Button>
        </Card>
      </main>
    </div>
  );
}
