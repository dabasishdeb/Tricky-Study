import { useState, type ChangeEvent } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  ArrowLeft,
  UploadCloud,
  Printer,
  Send,
  AlertTriangle,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card } from '../components/ui';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

interface SlideExplanation {
  index: number;
  pageRange: string;
  title: string;
  explanation: string;
  realLifeExample: string;
  visualsAndFormulas?: string;
}

interface ImportantTopic {
  topic: string;
  priority: 'Must' | 'Should' | 'Good to know';
  reason: string;
  pages: string;
}

interface AnalysisResult {
  fileHash: string;
  fileName: string;
  fileUri: string;
  mimeType: string;
  totalPages: number;
  detectedType: 'slides' | 'document';
  outputLang: 'bn' | 'en';
  overallSummary: string;
  sections: SlideExplanation[];
  importantTopics: ImportantTopic[];
  completedBatches: number;
  totalBatches: number;
  modelUsed: string;
  cached: boolean;
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const MAX_BYTES = 50 * 1024 * 1024;

export function PdfAssistantPage() {
  const { goBack } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [outputLang, setOutputLang] = useState<'bn' | 'en'>('bn');
  const [docType, setDocType] = useState<'auto' | 'slides' | 'document'>('auto');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const [question, setQuestion] = useState('');
  const [qaLoading, setQaLoading] = useState(false);
  const [qaList, setQaList] = useState<{ q: string; a: string; pages: string; modelUsed: string }[]>([]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    setError(null);
    if (!selected) return;
    if (selected.type !== 'application/pdf' && !selected.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files are supported.');
      return;
    }
    if (selected.size > MAX_BYTES) {
      setError('File exceeds the 50 MB limit.');
      return;
    }
    try {
      const buf = await selected.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      if (pdf.numPages > 1000) {
        setError('PDF exceeds the 1000-page limit.');
        return;
      }
      setFile(selected);
      setPageCount(pdf.numPages);
    } catch {
      setError('Could not read this PDF file. Please verify it is not corrupted or password-locked.');
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('totalPages', String(pageCount));
      form.append('lang', outputLang);
      form.append('docType', docType);
      form.append('prompt', prompt);

      const res = await fetch(`${API_BASE}/pdf-assistant/analyze`, {
        method: 'POST',
        body: form,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || `Request failed (${res.status})`);
      }
      setResult(json.data as AnalysisResult);
    } catch (err: any) {
      setError(err?.message || 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleAsk = async () => {
    if (!result || !question.trim()) return;
    setQaLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/pdf-assistant/qa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileUri: result.fileUri,
          mimeType: result.mimeType,
          question,
          lang: outputLang,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to answer question.');
      }
      setQaList((prev) => [
        ...prev,
        { q: question, a: json.data.answer, pages: json.data.pages, modelUsed: json.data.modelUsed },
      ]);
      setQuestion('');
    } catch (err: any) {
      setError(err?.message || 'Q&A failed.');
    } finally {
      setQaLoading(false);
    }
  };

  const handlePrintPdf = () => {
    if (!result) return;
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) {
      setError('Pop-up blocked. Please allow pop-ups to open the print PDF view.');
      return;
    }
    const isBn = result.outputLang === 'bn';
    const sectionsHtml = result.sections
      .map(
        (s) => `
      <section class="card">
        <div class="card-head">
          <span class="badge">${isBn ? 'পৃষ্ঠা' : 'Page'} ${s.pageRange}</span>
          <h3>${s.title}</h3>
        </div>
        <p>${s.explanation}</p>
        <p class="example"><strong>${isBn ? 'বাস্তব উদাহরণ:' : 'Real-life example:'}</strong> ${s.realLifeExample}</p>
        ${
          s.visualsAndFormulas
            ? `<p class="visual"><strong>${isBn ? 'ডায়াগ্রাম / সূত্র / কোড:' : 'Diagrams / Formulas / Code:'}</strong> ${s.visualsAndFormulas}</p>`
            : ''
        }
      </section>`
      )
      .join('');

    const topicsHtml = result.importantTopics
      .map(
        (it) => `
      <tr>
        <td><strong>${it.topic}</strong></td>
        <td><span class="prio prio-${it.priority.toLowerCase().replace(/\s+/g, '-')}">${it.priority}</span></td>
        <td>${it.reason}</td>
        <td>${it.pages}</td>
      </tr>`
      )
      .join('');

    win.document.write(`<!doctype html>
<html lang="${result.outputLang}">
<head>
  <meta charset="UTF-8" />
  <title>${result.fileName} — Study Notes</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    body { font-family: 'Plus Jakarta Sans', 'Noto Sans Bengali', sans-serif; color: #0f172a; margin: 32px; line-height: 1.7; }
    h1 { font-size: 22px; margin-bottom: 4px; }
    .meta { color: #475569; font-size: 12px; margin-bottom: 20px; border-bottom: 2px solid #0f172a; padding-bottom: 10px; }
    .summary { background: #f1f5f9; border-left: 4px solid #0f172a; padding: 14px 16px; border-radius: 6px; margin-bottom: 20px; }
    .card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px 16px; margin-bottom: 14px; break-inside: avoid; }
    .card-head { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
    .card-head h3 { margin: 0; font-size: 15px; }
    .badge { background: #1d4ed8; color: #fff; font-size: 11px; padding: 2px 8px; border-radius: 999px; font-weight: 600; }
    .example { background: #f0fdf4; padding: 8px 10px; border-radius: 6px; font-size: 13px; }
    .visual { background: #eff6ff; padding: 8px 10px; border-radius: 6px; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
    th { background: #0f172a; color: #fff; }
    .prio { font-weight: 700; font-size: 11px; padding: 2px 8px; border-radius: 999px; }
    .prio-must { background: #fee2e2; color: #b91c1c; }
    .prio-should { background: #fef3c7; color: #92400e; }
    .prio-good-to-know { background: #e0f2fe; color: #075985; }
    @media print { body { margin: 16px; } }
  </style>
</head>
<body>
  <h1>${result.fileName}</h1>
  <div class="meta">
    ${isBn ? 'মোট পৃষ্ঠা' : 'Total pages'}: ${result.totalPages} •
    ${isBn ? 'ধরন' : 'Type'}: ${result.detectedType} •
    Model: ${result.modelUsed}
  </div>
  <div class="summary">
    <strong>${isBn ? 'সংক্ষিপ্ত সারসংক্ষেপ' : 'Overall Summary'}</strong>
    <p>${result.overallSummary}</p>
  </div>
  ${sectionsHtml}
  <h2>${isBn ? 'গুরুত্বপূর্ণ টপিকসমূহ' : 'Important Topics'}</h2>
  <table>
    <thead>
      <tr>
        <th>${isBn ? 'টপিক' : 'Topic'}</th>
        <th>${isBn ? 'গুরুত্ব' : 'Priority'}</th>
        <th>${isBn ? 'কারণ' : 'Reason'}</th>
        <th>${isBn ? 'পৃষ্ঠা' : 'Pages'}</th>
      </tr>
    </thead>
    <tbody>${topicsHtml}</tbody>
  </table>
</body>
</html>`);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 400);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] pb-16">
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />} onClick={goBack}>
            Back
          </Button>
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-500" />
            <span className="font-bold text-sm sm:text-base">PDF Study Assistant</span>
          </div>
          {result && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Printer className="w-4 h-4" />}
              onClick={handlePrintPdf}
            >
              Print / PDF
            </Button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        {/* Free-tier privacy warning */}
        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-sm">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <p>
            <strong>Privacy notice:</strong> This tool uses the Gemini API free tier. Google may use free-tier uploaded PDF data to improve its products. Do not upload sensitive or confidential files.
          </p>
        </div>

        {/* Upload & Controls */}
        <Card className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Output:</span>
              <div className="inline-flex rounded-lg border border-[var(--border-subtle)] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOutputLang('bn')}
                  className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    outputLang === 'bn' ? 'bg-blue-600 text-white' : 'bg-[var(--bg-secondary)]'
                  }`}
                >
                  বাংলা
                </button>
                <button
                  type="button"
                  onClick={() => setOutputLang('en')}
                  className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    outputLang === 'en' ? 'bg-blue-600 text-white' : 'bg-[var(--bg-secondary)]'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Type:</span>
              {(['auto', 'slides', 'document'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDocType(m)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize cursor-pointer border ${
                    docType === m
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col items-center justify-center gap-2 p-8 border-2 border-dashed border-[var(--border-strong)] rounded-2xl cursor-pointer hover:border-blue-500 transition-colors bg-[var(--bg-tertiary)]/40">
            <UploadCloud className="w-8 h-8 text-blue-500" />
            <span className="text-sm font-semibold">
              {file ? `${file.name} (${pageCount} pages)` : 'Select a PDF (Bangla, English, or mixed — max 50 MB / 1000 pages)'}
            </span>
            <input type="file" accept="application/pdf,.pdf" onChange={handleFileChange} className="hidden" />
          </label>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={2}
            placeholder="Optional instruction in Bangla, English, or Banglish (e.g., 'sohoj vabe banglay bujhao', or 'explain in English')..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm"
          />

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-muted)]">
              {loading
                ? 'Uploading to Gemini Files API & processing in ~10-page batches...'
                : 'Cached by file hash + language so stopped jobs can resume.'}
            </span>
            <Button
              onClick={handleAnalyze}
              disabled={!file || loading}
              leftIcon={<Sparkles className="w-4 h-4" />}
            >
              {loading ? 'Analyzing...' : 'Analyze PDF'}
            </Button>
          </div>
        </Card>

        {/* Results */}
        {result && (
          <div className="flex flex-col gap-5">
            <Card className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold">
                  {result.outputLang === 'bn' ? 'সংক্ষিপ্ত সারসংক্ষেপ' : 'Overall Summary'}
                </h2>
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-600/15 text-blue-600 dark:text-blue-400 font-semibold">
                    {result.detectedType}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--bg-tertiary)] font-semibold">
                    Model: {result.modelUsed}
                  </span>
                  {result.cached && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 font-semibold">
                      Cached
                    </span>
                  )}
                </div>
              </div>
              <p className="text-sm leading-relaxed">{result.overallSummary}</p>
            </Card>

            {/* Per-Slide / Section Explanations */}
            <div className="flex flex-col gap-4">
              {result.sections.map((s, idx) => (
                <Card key={`${s.pageRange}-${idx}`} className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-xs font-bold">
                      {result.outputLang === 'bn' ? 'পৃষ্ঠা' : 'Page'} {s.pageRange}
                    </span>
                    <h3 className="font-bold text-base">{s.title}</h3>
                  </div>
                  <p className="text-sm leading-relaxed">{s.explanation}</p>
                  <p className="text-sm p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <strong>{result.outputLang === 'bn' ? 'বাস্তব উদাহরণ:' : 'Real-life example:'}</strong> {s.realLifeExample}
                  </p>
                  {s.visualsAndFormulas && (
                    <p className="text-sm p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20">
                      <strong>{result.outputLang === 'bn' ? 'ডায়াগ্রাম / সূত্র / কোড:' : 'Diagrams / Formulas / Code:'}</strong> {s.visualsAndFormulas}
                    </p>
                  )}
                </Card>
              ))}
            </div>

            {/* Important Topics */}
            {result.importantTopics.length > 0 && (
              <Card className="flex flex-col gap-3">
                <h2 className="text-lg font-bold">
                  {result.outputLang === 'bn' ? 'গুরুত্বপূর্ণ টপিকসমূহ' : 'Important Topics'}
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] text-left">
                        <th className="py-2 pr-3">Topic</th>
                        <th className="py-2 pr-3">Priority</th>
                        <th className="py-2 pr-3">Reason</th>
                        <th className="py-2">Pages</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.importantTopics.map((it, i) => (
                        <tr key={i} className="border-b border-[var(--border-subtle)]/60">
                          <td className="py-2 pr-3 font-semibold">{it.topic}</td>
                          <td className="py-2 pr-3">
                            <span
                              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                it.priority === 'Must'
                                  ? 'bg-red-500/15 text-red-600'
                                  : it.priority === 'Should'
                                  ? 'bg-amber-500/15 text-amber-600'
                                  : 'bg-sky-500/15 text-sky-600'
                              }`}
                            >
                              {it.priority}
                            </span>
                          </td>
                          <td className="py-2 pr-3">{it.reason}</td>
                          <td className="py-2">{it.pages}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {/* Q&A */}
            <Card className="flex flex-col gap-3">
              <h2 className="text-lg font-bold">Q&A from this PDF</h2>
              <div className="flex gap-2">
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
                  placeholder="Ask in Bangla, English, or Banglish..."
                  className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2 text-sm"
                />
                <Button onClick={handleAsk} disabled={qaLoading || !question.trim()} leftIcon={<Send className="w-4 h-4" />}>
                  {qaLoading ? '...' : 'Ask'}
                </Button>
              </div>
              {qaList.map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[var(--bg-tertiary)] text-sm flex flex-col gap-1">
                  <p className="font-semibold">Q: {item.q}</p>
                  <p>{item.a}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Pages: {item.pages} • Model: {item.modelUsed}
                  </p>
                </div>
              ))}
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
