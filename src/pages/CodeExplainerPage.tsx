import { useState } from 'react';
import {
  ArrowLeft,
  Languages,
  Sun,
  Moon,
  Code2,
  Lightbulb,
  Table,
  HelpCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card, Input, Tabs } from '../components/ui';

type ProgLang = 'python' | 'javascript' | 'c' | 'cpp' | 'java';

const codeSnippets: Record<ProgLang, string[]> = {
  python: [
    'def sum_even(n):',
    '    total = 0',
    '    for i in range(1, n + 1):',
    '        if i % 2 == 0:',
    '            total += i',
    '    return total',
  ],
  javascript: [
    'function sumEven(n) {',
    '  let total = 0;',
    '  for (let i = 1; i <= n; i++) {',
    '    if (i % 2 === 0) total += i;',
    '  }',
    '  return total;',
    '}',
  ],
  c: [
    'int sumEven(int n) {',
    '  int total = 0;',
    '  for (int i = 1; i <= n; i++) {',
    '    if (i % 2 == 0) total += i;',
    '  }',
    '  return total;',
    '}',
  ],
  cpp: [
    'int sumEven(int n) {',
    '  int total = 0;',
    '  for (int i = 1; i <= n; i++) {',
    '    if (i % 2 == 0) total += i;',
    '  }',
    '  return total;',
    '}',
  ],
  java: [
    'static int sumEven(int n) {',
    '  int total = 0;',
    '  for (int i = 1; i <= n; i++) {',
    '    if (i % 2 == 0) total += i;',
    '  }',
    '  return total;',
    '}',
  ],
};

const lineExplanations = {
  en: [
    'Defines a function that takes an integer n as the upper limit.',
    'Initializes the accumulator variable total to 0.',
    'Loops i from 1 up to n (inclusive).',
    'Checks whether i is even using the modulo (%) operator.',
    'Adds i to total when the condition is true.',
    'Returns the final sum of all even numbers.',
    'Closes the function block.',
  ],
  bn: [
    'একটি ফাংশন তৈরি করে যা ইনপুট হিসেবে পূর্ণসংখ্যা n নেয়।',
    'যোগফল জমা রাখার জন্য total ভেরিয়েবলটি 0 দিয়ে শুরু করে।',
    '১ থেকে n পর্যন্ত প্রতিটি সংখ্যার জন্য লুপ চালায়।',
    'মডুলো (%) অপারেটর দিয়ে i জোড় সংখ্যা কি না তা পরীক্ষা করে।',
    'শর্ত সত্য হলে total-এর সাথে i যোগ করে।',
    'সব জোড় সংখ্যার চূড়ান্ত যোগফল রিটার্ন করে।',
    'ফাংশন ব্লক শেষ করে।',
  ],
};

const KEYWORDS = new Set([
  'def',
  'for',
  'in',
  'if',
  'return',
  'function',
  'let',
  'int',
  'static',
]);

function highlightLine(line: string) {
  return line.split(/(\s+|[(){}:;,=]+)/).map((token, idx) => {
    if (KEYWORDS.has(token)) {
      return (
        <span key={idx} className="text-[var(--accent-primary)] font-semibold">
          {token}
        </span>
      );
    }
    if (/^\d+$/.test(token)) {
      return (
        <span key={idx} className="text-[var(--secondary-accent)]">
          {token}
        </span>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

const dryRunRows = [
  { step: 1, i: 1, even: 'false', total: 0 },
  { step: 2, i: 2, even: 'true', total: 2 },
  { step: 3, i: 3, even: 'false', total: 2 },
  { step: 4, i: 4, even: 'true', total: 6 },
];

export function CodeExplainerPage() {
  const { t, lang, toggleLang, theme, toggleTheme, goBack } = useApp();
  const [progLang, setProgLang] = useState<ProgLang>('python');
  const [selectedLine, setSelectedLine] = useState(0);
  const [whatIfInput, setWhatIfInput] = useState('');
  const [whatIfReply, setWhatIfReply] = useState<string | null>(null);

  const langTabs = [
    { id: 'python', label: 'Python' },
    { id: 'javascript', label: 'JavaScript' },
    { id: 'c', label: 'C' },
    { id: 'cpp', label: 'C++' },
    { id: 'java', label: 'Java' },
  ];

  const lines = codeSnippets[progLang];
  const explanationText =
    lineExplanations[lang][selectedLine] || lineExplanations[lang][0];

  const handleWhatIf = () => {
    if (!whatIfInput.trim()) return;
    setWhatIfReply(
      lang === 'bn'
        ? `বিশ্লেষণ ("${whatIfInput}"): শর্ত পরিবর্তন করলে লুপটি জোড় সংখ্যার বদলে বিজোড় সংখ্যাগুলো যোগ করবে (n=4 হলে ফলাফল 1 + 3 = 4 হবে)।`
        : `Analysis ("${whatIfInput}"): Changing the condition will sum odd numbers instead of even numbers (for n=4, result becomes 1 + 3 = 4).`
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={goBack}
          >
            {t.code.backHome}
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

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">{t.code.title}</h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">{t.code.subtitle}</p>
        </div>

        {/* Language Selector */}
        <Tabs
          items={langTabs}
          activeId={progLang}
          onChange={(id) => {
            setProgLang(id as ProgLang);
            setSelectedLine(0);
          }}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Code Panel */}
          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Code2 className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>{langTabs.find((l) => l.id === progLang)?.label}</span>
            </div>

            <div
              data-testid="code-panel"
              className="rounded-[var(--radius-md)] bg-[var(--bg-tertiary)] border border-[var(--border-subtle)] p-3 font-mono text-xs sm:text-sm overflow-x-auto"
            >
              {lines.map((line, idx) => {
                const isSelected = idx === selectedLine;
                return (
                  <button
                    key={idx}
                    type="button"
                    data-testid={`code-line-${idx}`}
                    onClick={() => setSelectedLine(idx)}
                    className={`w-full text-left flex items-start gap-3 px-2.5 py-1 rounded-[var(--radius-sm)] transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--accent-soft)]'
                        : 'hover:bg-[var(--bg-secondary)]/60'
                    }`}
                  >
                    <span className="text-[var(--text-muted)] select-none w-5 text-right shrink-0">
                      {idx + 1}
                    </span>
                    <pre className="whitespace-pre">{highlightLine(line)}</pre>
                  </button>
                );
              })}
            </div>

            {/* Line Explanation */}
            <div
              data-testid="line-explanation"
              className="p-3.5 rounded-[var(--radius-md)] bg-[var(--accent-soft)]/60 border border-[var(--accent-primary)]/20 text-sm"
            >
              <p className="text-xs font-semibold text-[var(--accent-primary)] mb-1">
                {t.code.lineExplainTitle} (#{selectedLine + 1})
              </p>
              <p>{explanationText}</p>
            </div>
          </Card>

          {/* Summary & Analogy */}
          <div className="flex flex-col gap-5">
            <Card className="flex flex-col gap-2.5 text-sm">
              <h2 className="text-base font-bold">{t.code.summaryTitle}</h2>
              <p>
                <strong>{t.code.purposeLabel}:</strong>{' '}
                {lang === 'bn'
                  ? '১ থেকে n পর্যন্ত সব জোড় সংখ্যার যোগফল বের করা।'
                  : 'Calculates the sum of all even integers from 1 to n.'}
              </p>
              <p>
                <strong>{t.code.inputsLabel}:</strong> <code>n</code> (integer, e.g. 4)
              </p>
              <p>
                <strong>{t.code.outputsLabel}:</strong> <code>total</code> (integer, e.g. 6)
              </p>
              <p>
                <strong>{t.code.flowLabel}:</strong>{' '}
                {lang === 'bn'
                  ? 'লুপ (১..n) → শর্ত (i % 2 == 0) → যোগফল আপডেট → রিটার্ন।'
                  : 'Loop (1..n) → Condition (i % 2 == 0) → Accumulate → Return.'}
              </p>
            </Card>

            <Card>
              <div className="flex items-center gap-2 text-[var(--secondary-accent)] font-semibold text-sm mb-1.5">
                <Lightbulb className="w-4 h-4" />
                <span>{t.code.analogyTitle}</span>
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                {lang === 'bn'
                  ? 'একটি ঝুড়িতে শুধু জোড় নম্বরের টোকেনগুলো আলাদা করে যোগ করার মতো।'
                  : 'Like sorting numbered tickets and only dropping the even-numbered ones into a jar to add them up.'}
              </p>
            </Card>
          </div>
        </div>

        {/* Dry-Run Table */}
        <Card className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-base font-bold">
            <Table className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>{t.code.dryRunTitle} (n = 4)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="py-2 px-3">Step</th>
                  <th className="py-2 px-3">i</th>
                  <th className="py-2 px-3">i % 2 == 0</th>
                  <th className="py-2 px-3">total</th>
                </tr>
              </thead>
              <tbody>
                {dryRunRows.map((row) => (
                  <tr
                    key={row.step}
                    className="border-b border-[var(--border-subtle)]/60 last:border-0"
                  >
                    <td className="py-2 px-3 font-medium">{row.step}</td>
                    <td className="py-2 px-3 font-mono">{row.i}</td>
                    <td className="py-2 px-3 font-mono">{row.even}</td>
                    <td className="py-2 px-3 font-mono font-semibold text-[var(--accent-primary)]">
                      {row.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* What if I change this? */}
        <Card className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-base font-bold">
            <HelpCircle className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>{t.code.whatIfTitle}</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              value={whatIfInput}
              onChange={(e) => setWhatIfInput(e.target.value)}
              placeholder={t.code.whatIfPlaceholder}
            />
            <Button onClick={handleWhatIf} disabled={!whatIfInput.trim()}>
              {t.code.askBtn}
            </Button>
          </div>
          {whatIfReply && (
            <p
              data-testid="what-if-response"
              className="p-3.5 rounded-[var(--radius-md)] bg-[var(--bg-tertiary)] text-sm text-[var(--text-secondary)]"
            >
              {whatIfReply}
            </p>
          )}
        </Card>
      </main>
    </div>
  );
}
