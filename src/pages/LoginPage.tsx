import React, { useState } from 'react';
import {
  ArrowLeft,
  Languages,
  Sun,
  Moon,
  Phone,
  Lock,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card, Input, Tabs, Toast } from '../components/ui';

type AuthMode = 'login' | 'signup';

interface StoredAccount {
  name: string;
  email: string;
  password: string;
}

function getStoredAccounts(): Record<string, StoredAccount> {
  try {
    const raw = localStorage.getItem('studymate_accounts');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStoredAccount(acc: StoredAccount) {
  try {
    const all = getStoredAccounts();
    all[acc.email.toLowerCase()] = acc;
    localStorage.setItem('studymate_accounts', JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

export function LoginPage() {
  const { t, toggleLang, theme, toggleTheme, navigate, loginUser } = useApp();
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [submitted, setSubmitted] = useState(false);

  const authTabs = [
    { id: 'login', label: t.auth.loginTab },
    { id: 'signup', label: t.auth.signupTab },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; email?: string; password?: string } = {};

    if (mode === 'signup' && !name.trim()) {
      nextErrors.name = t.auth.errors.requiredName;
    }
    const cleanPhone = email.replace(/[\s-]/g, '').trim();
    if (!/^\+?\d{10,15}$/.test(cleanPhone)) {
      nextErrors.email = t.auth.errors.invalidEmail;
    }
    if (password.length < 6) {
      nextErrors.password = t.auth.errors.shortPassword;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const accounts = getStoredAccounts();

    if (mode === 'signup') {
      if (accounts[cleanPhone]) {
        setErrors({ email: 'An account with this phone number already exists.' });
        return;
      }
      const newAcc: StoredAccount = { name: name.trim(), email: cleanPhone, password };
      saveStoredAccount(newAcc);
      setSubmitted(true);
      loginUser({ name: newAcc.name, email: newAcc.email });
      navigate('dashboard');
    } else {
      const existing = accounts[cleanPhone];
      if (!existing || existing.password !== password) {
        setErrors({ password: 'Invalid phone number or password.' });
        return;
      }
      setSubmitted(true);
      loginUser({ name: existing.name, email: existing.email });
      navigate('dashboard');
    }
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
            onClick={() => navigate('landing')}
          >
            {t.auth.backHome}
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

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md flex flex-col gap-5">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-1">
              {mode === 'login' ? t.auth.titleLogin : t.auth.titleSignup}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">{t.auth.subtitle}</p>
          </div>

          <div className="flex justify-center">
            <Tabs
              items={authTabs}
              activeId={mode}
              onChange={(id) => {
                setMode(id as AuthMode);
                setErrors({});
                setSubmitted(false);
              }}
            />
          </div>

          {submitted && <Toast message={t.auth.successMsg} type="success" />}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {mode === 'signup' && (
              <Input
                label={t.auth.nameLabel}
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
                leftIcon={<User className="w-4 h-4" />}
              />
            )}

            <Input
              label={t.auth.emailLabel}
              type="tel"
              placeholder="017XXXXXXXX"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              leftIcon={<Phone className="w-4 h-4" />}
            />

            <Input
              label={t.auth.passwordLabel}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              leftIcon={<Lock className="w-4 h-4" />}
            />

            <Button type="submit" fullWidth size="lg">
              {mode === 'login' ? t.auth.loginBtn : t.auth.signupBtn}
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
}
