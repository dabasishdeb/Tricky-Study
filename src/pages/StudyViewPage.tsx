import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Languages,
  Sun,
  Moon,
  Lightbulb,
  Hash,
  BookMarked,
  Eye,
  FileText,
  ShieldCheck,
  Download,
  Volume2,
  Square,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card, Tabs, EmptyState } from '../components/ui';
import { downloadSummaryPDF } from '../utils/exportUtils';
import { downloadExamPrepPDF } from '../utils/examPrepPdf';
import { translateToBangla } from '../utils/translator';

type SummaryLevel = 'gist' | 'keyPoints' | 'detailed';

export interface StudyViewPageProps {
  hasDocument?: boolean;
}

const emptySummaries = {
  gist: { source: '', text: '' },
  keyPoints: { source: '', points: [] as string[] },
  detailed: { source: '', text: '' },
};

export function StudyViewPage({ hasDocument = true }: StudyViewPageProps) {
  const { t, lang, toggleLang, theme, toggleTheme, navigate, goBack, activeDoc } = useApp();
  const [level, setLevel] = useState<SummaryLevel>('gist');
  const [outputLang, setOutputLang] = useState<'en' | 'bn'>(lang);
  const [speaking, setSpeaking] = useState(false);
  const [voiceGender, setVoiceGender] = useState<'female' | 'male'>('female');

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const pickVoice = (targetLang: 'en' | 'bn', gender: 'female' | 'male') => {
    const voices = window.speechSynthesis.getVoices();
    const langPrefix = targetLang === 'bn' ? 'bn' : 'en';
    const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
    const natural = matching.filter((v) => /natural|neural|online|google/i.test(v.name));
    const pool = natural.length > 0 ? natural : matching;

    const femalePattern = /female|zira|aria|jenny|samantha|victoria|karen|moira|tessa|kalpana|heera|nadia|tanisha|nabanita|ava|emma|maya|priya/i;
    const malePattern = /male|david|mark|guy|andrew|brian|pradeep|bashkar|ravi|daniel|george|james|christopher|eric|ryan/i;
    const pattern = gender === 'female' ? femalePattern : malePattern;

    return pool.find((v) => pattern.test(v.name)) || matching.find((v) => pattern.test(v.name)) || pool[0] || matching[0] || null;
  };

  const speakText = (textToRead: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = outputLang === 'bn' ? 'bn-BD' : 'en-US';
    const voice = pickVoice(outputLang, voiceGender);
    if (voice) utterance.voice = voice;
    utterance.pitch = voiceGender === 'female' ? 1.04 : 0.92;
    utterance.rate = 0.96;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleReadAloud = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      stopSpeaking();
      return;
    }
    const textToRead =
      level === 'gist'
        ? summaryData.gist.text
        : level === 'keyPoints'
        ? summaryData.keyPoints.points.join('. ')
        : summaryData.detailed.text;
    speakText(textToRead);
  };
  const [bnGist, setBnGist] = useState<string | null>(null);
  const [bnDetailed, setBnDetailed] = useState<string | null>(null);
  const [bnBreakdowns, setBnBreakdowns] = useState<
    Record<number, { summary: string; trick: string; realLifeExample: string }>
  >({});

  useEffect(() => {
    if (outputLang !== 'bn' || !activeDoc) return;
    let cancelled = false;
    translateToBangla(activeDoc.gist).then((res) => {
      if (!cancelled) setBnGist(res);
    });
    translateToBangla(activeDoc.detailed).then((res) => {
      if (!cancelled) setBnDetailed(res);
    });
    activeDoc.pageBreakdowns.slice(0, 12).forEach(async (pb) => {
      const [s, tr, ex] = await Promise.all([
        translateToBangla(pb.summary),
        translateToBangla(pb.trick),
        translateToBangla(pb.realLifeExample),
      ]);
      if (!cancelled) {
        setBnBreakdowns((prev) => ({
          ...prev,
          [pb.page]: { summary: s, trick: tr, realLifeExample: ex },
        }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [outputLang, activeDoc]);

  const summaryData = activeDoc
    ? {
        gist: {
          text: outputLang === 'bn' && bnGist ? bnGist : activeDoc.gist,
          source: `Page ${activeDoc.keyPoints[0]?.page || 1}`,
        },
        keyPoints: {
          points: activeDoc.keyPoints.map((kp) => kp.text),
          source: `Page ${activeDoc.keyPoints[0]?.page || 1}`,
        },
        detailed: {
          text: outputLang === 'bn' && bnDetailed ? bnDetailed : activeDoc.detailed,
          source: `Pages 1–${activeDoc.pages.length}`,
        },
      }
    : emptySummaries;
  const tricksData = activeDoc
    ? outputLang === 'bn'
      ? [
          {
            key: 'mnemonic' as const,
            icon: Lightbulb,
            content: `"${activeDoc.keyTerms.slice(0, 3).join(', ') || activeDoc.title}" — এই মূল শব্দগুলোর সাথে "${activeDoc.title}"-এর প্রতিটি ধাপ মিলিয়ে মনে রাখুন।`,
          },
          {
            key: 'acronym' as const,
            icon: Hash,
            content: `${activeDoc.keyTerms
              .slice(0, 4)
              .map((term) => term[0]?.toUpperCase() || '')
              .join('')} → ${activeDoc.keyTerms.slice(0, 4).join(' + ') || activeDoc.title}`,
          },
          {
            key: 'story' as const,
            icon: BookMarked,
            content: `"${activeDoc.title}"-কে একটি ধারাবাহিক গল্প হিসেবে কল্পনা করুন: ${activeDoc.gist}`,
          },
          {
            key: 'visual' as const,
            icon: Eye,
            content: `মাঝখানে "${activeDoc.title}" রেখে চারপাশে ${activeDoc.keyTerms.slice(0, 3).join(', ') || 'মূল ধারণা'} দিয়ে একটি মাইন্ড-ম্যাপ কল্পনা করুন।`,
          },
        ]
      : [
          {
            key: 'mnemonic' as const,
            icon: Lightbulb,
            content: `Focus on "${activeDoc.keyTerms.slice(0, 3).join(', ') || activeDoc.title}" — link each term to its role in ${activeDoc.title}.`,
          },
          {
            key: 'acronym' as const,
            icon: Hash,
            content: `${activeDoc.keyTerms
              .slice(0, 4)
              .map((term) => term[0]?.toUpperCase() || '')
              .join('')} → ${activeDoc.keyTerms.slice(0, 4).join(' + ') || activeDoc.title}`,
          },
          {
            key: 'story' as const,
            icon: BookMarked,
            content: `Think of "${activeDoc.title}" as a step-by-step system: ${activeDoc.gist}`,
          },
          {
            key: 'visual' as const,
            icon: Eye,
            content: `Picture a mind-map with "${activeDoc.title}" at the center, branching out to ${activeDoc.keyTerms.slice(0, 3).join(', ') || 'key concepts'}.`,
          },
        ]
    : [];

  const tabItems = [
    { id: 'gist', label: t.study.tabs.gist },
    { id: 'keyPoints', label: t.study.tabs.keyPoints },
    { id: 'detailed', label: t.study.tabs.detailed },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={goBack}
          >
            {t.study.backHome}
          </Button>

          <div className="flex items-center gap-2">
            {hasDocument && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setVoiceGender((g) => (g === 'female' ? 'male' : 'female'));
                  }}
                  className="px-2.5 h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] cursor-pointer transition-colors"
                >
                  {voiceGender === 'female'
                    ? outputLang === 'bn' ? 'নারী কণ্ঠ' : 'Female'
                    : outputLang === 'bn' ? 'পুরুষ কণ্ঠ' : 'Male'}
                </button>
                <Button
                  variant={speaking ? 'primary' : 'outline'}
                  size="sm"
                  leftIcon={speaking ? <Square className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  onClick={handleReadAloud}
                >
                  {speaking
                    ? outputLang === 'bn' ? 'থামান (Stop)' : 'Stop'
                    : outputLang === 'bn' ? 'শুনুন' : 'Read Aloud'}
                </Button>
                <Button
                  variant="secondary"
                size="sm"
                leftIcon={<Download className="w-4 h-4" />}
                onClick={() => {
                  if (activeDoc) {
                    downloadExamPrepPDF(`${activeDoc.title.replace(/\s+/g, '-')}-Exam-Prep-${outputLang}.pdf`, activeDoc, outputLang);
                  } else {
                    downloadSummaryPDF('tricky-study-summary.pdf', t.study.title, `${summaryData.gist.text}\n\n${summaryData.detailed.text}`);
                  }
                }}
              >
                {outputLang === 'bn' ? 'PDF ডাউনলোড' : 'Download PDF'}
              </Button>
              </>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('upload')}
            >
              {t.study.uploadNew}
            </Button>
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

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {!hasDocument ? (
          <EmptyState
            icon={<FileText className="w-6 h-6" />}
            title={t.study.emptyTitle}
            description={t.study.emptyDesc}
            action={<Button onClick={() => navigate('upload')}>{t.study.emptyAction}</Button>}
          />
        ) : (
          <div className="flex flex-col gap-8">
            {/* Title */}
            <div>
              <div className="flex items-center gap-2 text-[var(--accent-primary)] text-sm font-semibold mb-1">
                <BookOpen className="w-4 h-4" />
                <span>{t.brand}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold mb-1">
              {activeDoc ? activeDoc.title : t.study.title}
            </h1>
              <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                {activeDoc
                  ? `${activeDoc.pages.length} ${outputLang === 'bn' ? 'পৃষ্ঠা' : 'Pages'} • ${activeDoc.keyTerms.slice(0, 3).join(' • ')}`
                  : t.study.subtitle}
              </p>
            </div>

            {/* 3-Level Summary Tabs + Output Language Selector */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <Tabs
                  items={tabItems}
                  activeId={level}
                  onChange={(id) => setLevel(id as SummaryLevel)}
                />
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[var(--text-muted)]">
                    {lang === 'bn' ? 'উত্তরের ভাষা:' : 'Output:'}
                  </span>
                  <Tabs
                    items={[
                      { id: 'en', label: 'English' },
                      { id: 'bn', label: 'বাংলা' },
                    ]}
                    activeId={outputLang}
                    onChange={(id) => setOutputLang(id as 'en' | 'bn')}
                  />
                </div>
              </div>

              <Card data-testid="summary-content" className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    {t.study.tabs[level]}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-[var(--radius-full)] text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                    {summaryData[level].source}
                  </span>
                </div>

                {level === 'gist' && (
                  <p className="text-base sm:text-lg font-medium leading-relaxed">
                    {summaryData.gist.text}
                  </p>
                )}

                {level === 'keyPoints' && (
                  <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[var(--text-secondary)]">
                    {summaryData.keyPoints.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                )}

                {level === 'detailed' && (
                  <div className="flex flex-col gap-3">
                    {summaryData.detailed.text
                      .split(/\n\n+/)
                      .filter(Boolean)
                      .map((para, idx) => (
                        <p
                          key={idx}
                          className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed p-3 rounded-[var(--radius-md)] bg-[var(--bg-tertiary)]/50 border border-[var(--border-subtle)]"
                        >
                          {para}
                        </p>
                      ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Memory Tricks Section */}
            <section>
              <h2 className="text-xl font-bold mb-4">{t.study.memoryTricksTitle}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {tricksData.map((trick) => {
                  const Icon = trick.icon;
                  return (
                    <Card key={trick.key} hoverable className="flex flex-col gap-2.5">
                      <div className="flex items-center gap-2 text-[var(--secondary-accent)] font-semibold text-sm">
                        <Icon className="w-4 h-4" />
                        <span>{t.study.tricks[trick.key]}</span>
                      </div>
                      <p className="text-sm text-[var(--text-secondary)]">{trick.content}</p>
                    </Card>
                  );
                })}
              </div>
            </section>

            {/* Page-by-Page Breakdown + Final Overall Summary */}
            {activeDoc && activeDoc.pageBreakdowns.length > 0 && (
              <section className="flex flex-col gap-4">
                <h2 className="text-xl font-bold">
                  {outputLang === 'bn'
                    ? `পৃষ্ঠাভিত্তিক সারাংশ ও উদাহরণ (${activeDoc.pageBreakdowns.length} পৃষ্ঠা)`
                    : `Page-by-Page Summary & Examples (${activeDoc.pageBreakdowns.length} Pages)`}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeDoc.pageBreakdowns.map((pb) => {
                    const tr = outputLang === 'bn' ? bnBreakdowns[pb.page] : undefined;
                    return (
                      <Card key={pb.page} className="flex flex-col gap-2 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-[var(--radius-full)] bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                            {outputLang === 'bn' ? `পৃষ্ঠা ${pb.page}` : `Page ${pb.page}`}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            leftIcon={<Volume2 className="w-3.5 h-3.5" />}
                            onClick={() => speakText(tr ? tr.summary : pb.summary)}
                          >
                            {outputLang === 'bn' ? 'শুনুন' : 'Listen'}
                          </Button>
                        </div>
                        <p className="font-medium text-[var(--text-primary)] leading-relaxed">
                          {tr ? tr.summary : pb.summary}
                        </p>
                        <p className="text-xs text-[var(--secondary-accent)]">
                          <strong>{outputLang === 'bn' ? 'ট্রিক:' : 'Trick:'}</strong>{' '}
                          {tr ? tr.trick : pb.trick}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          <strong>{outputLang === 'bn' ? 'বাস্তব উদাহরণ:' : 'Real-Life Example:'}</strong>{' '}
                          {tr ? tr.realLifeExample : pb.realLifeExample}
                        </p>
                      </Card>
                    );
                  })}
                </div>

                <Card className="border-l-4 border-l-[var(--secondary-accent)]">
                  <h3 className="font-bold text-base mb-1">
                    {outputLang === 'bn' ? 'চূড়ান্ত সামগ্রিক সারাংশ' : 'Final Overall Summary'}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap">
                    {activeDoc.detailed}
                  </p>
                </Card>
              </section>
            )}

            {/* Copyright Notice */}
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{t.study.copyrightNotice}</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
