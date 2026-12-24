import { useState } from 'react';
import {
  ArrowLeft,
  Languages,
  Sun,
  Moon,
  FileSpreadsheet,
  FileText,
  Download,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card, Toast } from '../components/ui';
import {
  generateAnkiCSV,
  downloadTextFile,
  downloadSummaryPDF,
  type ExportFlashcard,
} from '../utils/exportUtils';

export function ExportPage() {
  const { t, toggleLang, theme, toggleTheme, goBack, activeDoc } = useApp();
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleExportCSV = () => {
    const cards: ExportFlashcard[] = activeDoc && activeDoc.flashcards.length > 0
      ? activeDoc.flashcards.map((fc) => ({
          front: fc.q,
          back: fc.a,
          tags: activeDoc.title.toLowerCase().replace(/\s+/g, '-'),
        }))
      : [];
    const csv = generateAnkiCSV(cards);
    downloadTextFile('tricky-study-flashcards.csv', csv, 'text/csv;charset=utf-8;');
    setToastMsg(t.export.csvToast);
  };

  const handleExportPDF = () => {
    if (!activeDoc) return;
    const title = `${activeDoc.title} — Tricky Study Summary`;
    const summary = activeDoc.detailed;
    downloadSummaryPDF('tricky-study-summary.pdf', title, summary);
    setToastMsg(t.export.pdfToast);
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
            onClick={goBack}
          >
            {t.export.backHome}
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

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">{t.export.title}</h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">{t.export.subtitle}</p>
        </div>

        {toastMsg && (
          <div>
            <Toast
              message={toastMsg}
              type="success"
              onClose={() => setToastMsg(null)}
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card hoverable className="flex flex-col justify-between gap-5">
            <div className="flex flex-col gap-2">
              <div className="w-10 h-10 rounded-[var(--radius-md)] bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold">{t.export.csvTitle}</h2>
              <p className="text-sm text-[var(--text-secondary)]">{t.export.csvDesc}</p>
            </div>
            <Button
              onClick={handleExportCSV}
              leftIcon={<Download className="w-4 h-4" />}
            >
              {t.export.csvBtn}
            </Button>
          </Card>

          <Card hoverable className="flex flex-col justify-between gap-5">
            <div className="flex flex-col gap-2">
              <div className="w-10 h-10 rounded-[var(--radius-md)] bg-[var(--secondary-soft)] text-[var(--secondary-accent)] flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold">{t.export.pdfTitle}</h2>
              <p className="text-sm text-[var(--text-secondary)]">{t.export.pdfDesc}</p>
            </div>
            <Button
              variant="secondary"
              onClick={handleExportPDF}
              leftIcon={<Download className="w-4 h-4" />}
            >
              {t.export.pdfBtn}
            </Button>
          </Card>
        </div>
      </main>
    </div>
  );
}
