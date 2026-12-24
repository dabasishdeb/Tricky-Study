import React, { useEffect, useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  Image as ImageIcon,
  Code2,
  Sparkles,
  ArrowLeft,
  Languages,
  Sun,
  Moon,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractPagesFromFile, processDocument } from '../utils/documentProcessor';
import {
  Button,
  Card,
  Tabs,
  ProgressBar,
  Toast,
  EmptyState,
  Skeleton,
} from '../components/ui';

type StudyMode = 'auto' | 'memorize' | 'math' | 'code';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_EXTENSIONS = ['.pdf', '.pptx', '.jpg', '.jpeg', '.png', '.txt', '.py', '.c', '.cpp', '.java', '.js'];

export function UploadPage() {
  const { t, toggleLang, theme, toggleTheme, navigate, goBack, setActiveDoc } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<StudyMode>('auto');
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [textPreview, setTextPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [ocrStatus, setOcrStatus] = useState<'idle' | 'running' | 'done' | 'error'>('idle');
  const [ocrProgress, setOcrProgress] = useState(0);
  const [extractedText, setExtractedText] = useState<string>('');
  const [inputTab, setInputTab] = useState<'file' | 'text'>('file');
  const [pastedTitle, setPastedTitle] = useState('');
  const [pastedText, setPastedText] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const validateAndLoadFile = (selected: File) => {
    setError(null);
    setOcrStatus('idle');
    setOcrProgress(0);

    const ext = '.' + (selected.name.split('.').pop()?.toLowerCase() || '');
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setError(t.upload.errors.invalidType);
      return;
    }

    if (selected.size > MAX_FILE_SIZE) {
      setError(t.upload.errors.tooLarge);
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setTextPreview(null);
    setPreviewUrl(null);

    if (selected.type.startsWith('image/') || ext === '.pdf') {
      setPreviewUrl(URL.createObjectURL(selected));
    } else {
      const reader = new FileReader();
      reader.onload = () => setTextPreview(String(reader.result || ''));
      reader.readAsText(selected);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) validateAndLoadFile(selected);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) validateAndLoadFile(dropped);
  };

  const handleClear = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setTextPreview(null);
    setError(null);
    setOcrStatus('idle');
    setOcrProgress(0);
  };

  const handleRunOcr = async () => {
    if (!file) return;
    setError(null);
    setOcrStatus('running');
    setOcrProgress(30);
    try {
      const pages = await extractPagesFromFile(file);
      setOcrProgress(75);
      const processed = processDocument(file.name, pages);
      setActiveDoc(processed);
      setExtractedText(processed.rawText);
      setOcrProgress(100);
      setOcrStatus('done');
    } catch (err) {
      setOcrStatus('error');
      setError(err instanceof Error ? err.message : 'Failed to extract text from file.');
    }
  };

  const modeTabs = [
    { id: 'auto', label: t.upload.modes.auto },
    { id: 'memorize', label: t.upload.modes.memorize },
    { id: 'math', label: t.upload.modes.math },
    { id: 'code', label: t.upload.modes.code },
  ];

  const isImage = file?.type.startsWith('image/');
  const isPdf = file?.name.toLowerCase().endsWith('.pdf');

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
            {t.upload.backHome}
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

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold mb-1.5">{t.upload.title}</h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">{t.upload.subtitle}</p>
        </div>

        {/* Input Type & Mode Selector */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Tabs
            items={[
              { id: 'file', label: 'Upload File (PDF / PPTX / Image / Code)' },
              { id: 'text', label: 'Paste Text / Notes' },
            ]}
            activeId={inputTab}
            onChange={(id) => setInputTab(id as 'file' | 'text')}
          />
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-[var(--text-secondary)]">
              {t.upload.modeLabel}:
            </span>
            <Tabs
              items={modeTabs}
              activeId={mode}
              onChange={(id) => setMode(id as StudyMode)}
            />
          </div>
          <span data-testid="selected-mode" className="sr-only">
            {mode}
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 px-4 py-3 rounded-[var(--radius-md)] border border-[var(--danger)]/40 bg-[var(--danger-soft)] text-[var(--danger)] text-sm font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {inputTab === 'text' ? (
          <Card className="flex flex-col gap-4 mb-6">
            <input
              type="text"
              value={pastedTitle}
              onChange={(e) => setPastedTitle(e.target.value)}
              placeholder="Topic / Title (e.g., Information System Design - Lecture 3)"
              className="w-full h-11 px-3.5 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-secondary)] text-sm"
            />
            <textarea
              rows={6}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Paste your lecture notes, problem, or any text here..."
              className="w-full p-3.5 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-secondary)] text-sm resize-y"
            />
            <div className="flex justify-end gap-2">
              <Button
                disabled={!pastedText.trim()}
                onClick={() => {
                  const processed = processDocument(pastedTitle.trim() || 'Pasted Notes', [
                    { page: 1, text: pastedText.trim() },
                  ]);
                  setActiveDoc(processed);
                  navigate('study');
                }}
              >
                Process & Open Study View
              </Button>
            </div>
          </Card>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Dropzone Card */}
          <Card className="flex flex-col justify-between gap-5">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center text-center p-8 sm:p-10 rounded-[var(--radius-lg)] border-2 border-dashed transition-colors ${
                isDragging
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-tertiary)]/50'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center mb-4">
                <UploadCloud className="w-6 h-6" />
              </div>
              <h2 className="text-base font-semibold mb-1">{t.upload.dropTitle}</h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-sm mb-5">
                {t.upload.dropSubtitle}
              </p>

              <input
                ref={inputRef}
                data-testid="file-input"
                type="file"
                accept={ALLOWED_EXTENSIONS.join(',')}
                onChange={handleFileChange}
                className="sr-only"
              />
              <Button variant="secondary" onClick={() => inputRef.current?.click()}>
                {t.upload.browseBtn}
              </Button>
            </div>

            {file && (
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-tertiary)]">
                <div className="flex items-center gap-3 min-w-0">
                  {isImage ? (
                    <ImageIcon className="w-5 h-5 text-[var(--accent-primary)] shrink-0" />
                  ) : isPdf ? (
                    <FileText className="w-5 h-5 text-[var(--danger)] shrink-0" />
                  ) : (
                    <Code2 className="w-5 h-5 text-[var(--secondary-accent)] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    onClick={handleRunOcr}
                    disabled={ocrStatus === 'running'}
                    leftIcon={<Sparkles className="w-4 h-4" />}
                  >
                    {t.upload.runOcr}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClear}
                    aria-label={t.upload.clearFile}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {/* Preview & OCR Panel */}
          <Card className="flex flex-col gap-4">
            <h2 className="text-base font-semibold">{t.upload.previewTitle}</h2>

            {!file ? (
              <EmptyState
                icon={<FileText className="w-6 h-6" />}
                title={t.upload.emptyPreviewTitle}
                description={t.upload.emptyPreviewDesc}
              />
            ) : (
              <div className="flex flex-col gap-4">
                {isImage && previewUrl && (
                  <img
                    src={previewUrl}
                    alt={file.name}
                    className="w-full max-h-64 object-contain rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-tertiary)]"
                  />
                )}

                {isPdf && previewUrl && (
                  <iframe
                    src={previewUrl}
                    title={file.name}
                    className="w-full h-64 rounded-[var(--radius-md)] border border-[var(--border-subtle)]"
                  />
                )}

                {textPreview !== null && (
                  <pre className="p-4 rounded-[var(--radius-md)] bg-[var(--bg-tertiary)] border border-[var(--border-subtle)] text-xs sm:text-sm overflow-x-auto max-h-64">
                    <code>{textPreview || '// Empty file'}</code>
                  </pre>
                )}

                {ocrStatus === 'running' && (
                  <div className="flex flex-col gap-3 pt-2">
                    <ProgressBar
                      value={ocrProgress}
                      label={t.upload.ocrRunning}
                      showValue
                    />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                )}

                {ocrStatus === 'done' && (
                  <div className="flex flex-col gap-3 pt-2">
                    <Toast message={t.upload.ocrDone} type="success" />
                    <div
                      data-testid="ocr-result"
                      className="p-4 rounded-[var(--radius-md)] bg-[var(--bg-tertiary)] border border-[var(--border-subtle)] text-sm whitespace-pre-wrap"
                    >
                      <p className="text-xs font-semibold text-[var(--text-muted)] mb-2">
                        {t.upload.ocrResultTitle}
                      </p>
                      {extractedText}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" onClick={() => navigate('study')}>
                        Study View
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => navigate('flashcards')}>
                        Flashcards
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => navigate('quiz')}>
                        Quiz
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => navigate('chat')}>
                        AI Doc Chat
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
        )}
      </main>
    </div>
  );
}
