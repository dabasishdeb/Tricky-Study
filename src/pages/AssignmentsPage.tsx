import { useState } from 'react';
import {
  ArrowLeft,
  Languages,
  Sun,
  Moon,
  Plus,
  CheckSquare,
  Square,
  Trash2,
  ClipboardList,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card, Input, EmptyState } from '../components/ui';

interface AssignmentItem {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  done: boolean;
}

export function AssignmentsPage() {
  const { t, lang, toggleLang, theme, toggleTheme, goBack } = useApp();
  const [items, setItems] = useState<AssignmentItem[]>(() => {
    try {
      const saved = localStorage.getItem('tricky_assignments');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [dueDate, setDueDate] = useState('');

  const persist = (next: AssignmentItem[]) => {
    setItems(next);
    try {
      localStorage.setItem('tricky_assignments', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAdd = () => {
    if (!title.trim()) return;
    const next: AssignmentItem[] = [
      ...items,
      {
        id: `asg-${Date.now()}`,
        title: title.trim(),
        subject: subject.trim() || 'General',
        dueDate: dueDate || new Date().toISOString().slice(0, 10),
        done: false,
      },
    ];
    persist(next);
    setTitle('');
    setSubject('');
  };

  const toggleItem = (id: string) => {
    persist(items.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  };

  const removeItem = (id: string) => {
    persist(items.filter((it) => it.id !== id));
  };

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

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">
            {lang === 'bn' ? 'অ্যাসাইনমেন্ট ট্র্যাকার' : 'Assignments Tracker'}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {lang === 'bn'
              ? 'আপনার হোমওয়ার্ক ও অ্যাসাইনমেন্টের ডেডলাইন ট্র্যাক করুন'
              : 'Track your homework and assignment deadlines'}
          </p>
        </div>

        <Card className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <Input
            label={lang === 'bn' ? 'অ্যাসাইনমেন্ট' : 'Assignment Title'}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={lang === 'bn' ? 'যেমন: ল্যাব রিপোর্ট ৩' : 'e.g., Lab Report 3'}
          />
          <Input
            label={lang === 'bn' ? 'বিষয়' : 'Subject'}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="CSE 3201"
          />
          <Input
            label={lang === 'bn' ? 'জমা দেওয়ার তারিখ' : 'Due Date'}
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
          <div className="sm:col-span-3 flex justify-end">
            <Button onClick={handleAdd} disabled={!title.trim()} leftIcon={<Plus className="w-4 h-4" />}>
              {lang === 'bn' ? 'যোগ করুন' : 'Add Assignment'}
            </Button>
          </div>
        </Card>

        {items.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="w-6 h-6" />}
            title={lang === 'bn' ? 'কোনো অ্যাসাইনমেন্ট নেই' : 'No assignments yet'}
            description={
              lang === 'bn'
                ? 'উপরের ফর্ম থেকে আপনার প্রথম অ্যাসাইনমেন্ট যোগ করুন।'
                : 'Add your first assignment above to track its deadline.'
            }
          />
        ) : (
          <div data-testid="assignments-list" className="flex flex-col gap-3">
            {items.map((item) => (
              <Card key={item.id} className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  className="flex items-center gap-3 text-left cursor-pointer"
                >
                  {item.done ? (
                    <CheckSquare className="w-5 h-5 text-[var(--success)] shrink-0" />
                  ) : (
                    <Square className="w-5 h-5 text-[var(--text-muted)] shrink-0" />
                  )}
                  <div>
                    <p className={`text-sm font-semibold ${item.done ? 'line-through text-[var(--text-muted)]' : ''}`}>
                      {item.title}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {item.subject} · {item.dueDate}
                    </p>
                  </div>
                </button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Delete assignment"
                  onClick={() => removeItem(item.id)}
                >
                  <Trash2 className="w-4 h-4 text-[var(--danger)]" />
                </Button>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
