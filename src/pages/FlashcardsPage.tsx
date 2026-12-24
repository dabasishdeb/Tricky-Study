import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Languages,
  Sun,
  Moon,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Card, ProgressBar, EmptyState } from '../components/ui';
import { calculateSM2, type SM2Rating, type SM2State } from '../utils/sm2';

interface FlashcardItem {
  id: string;
  en: { q: string; a: string };
  bn: { q: string; a: string };
}

const emptyDeck: FlashcardItem[] = [];

const initialSM2: SM2State = { repetitions: 0, interval: 0, easeFactor: 2.5 };

export function FlashcardsPage() {
  const { t, lang, toggleLang, theme, toggleTheme, goBack, activeDoc } = useApp();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [sm2Map, setSm2Map] = useState<Record<string, SM2State>>({});

  const deck = activeDoc && activeDoc.flashcards.length > 0
    ? activeDoc.flashcards.map((fc) => ({
        id: fc.id,
        en: { q: fc.q, a: fc.a },
        bn: { q: fc.q, a: fc.a },
      }))
    : emptyDeck;
  const currentCard = deck[index] || deck[0];

  const handleRate = useCallback(
    (rating: SM2Rating) => {
      if (!flipped || completed) return;
      const prev = sm2Map[currentCard.id] || initialSM2;
      const next = calculateSM2(prev, rating);
      setSm2Map((m) => ({ ...m, [currentCard.id]: next }));

      if (index + 1 >= deck.length) {
        setCompleted(true);
      } else {
        setIndex((i) => i + 1);
        setFlipped(false);
      }
    },
    [flipped, completed, sm2Map, currentCard, index, deck.length]
  );

  const handleRestart = () => {
    setIndex(0);
    setFlipped(false);
    setCompleted(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (completed) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped) {
        if (e.key === '1') handleRate('again');
        if (e.key === '2') handleRate('hard');
        if (e.key === '3') handleRate('good');
        if (e.key === '4') handleRate('easy');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [completed, flipped, handleRate]);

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
            {t.flashcards.backHome}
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

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">{t.flashcards.title}</h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">{t.flashcards.subtitle}</p>
        </div>

        {/* Session Progress */}
        <ProgressBar
          value={completed ? deck.length : index}
          max={deck.length}
          label={`${completed ? deck.length : index + 1} / ${deck.length}`}
          showValue
        />

        {!activeDoc ? (
          <EmptyState
            icon={<RotateCcw className="w-6 h-6" />}
            title={lang === 'bn' ? 'কোনো ডকুমেন্ট আপলোড করা হয়নি' : 'No document uploaded yet'}
            description={
              lang === 'bn'
                ? 'আপনার নিজের লেকচার থেকে ফ্ল্যাশকার্ড তৈরি করতে প্রথমে একটি ফাইল আপলোড করুন।'
                : 'Upload a PDF, PPTX, image, or note first to generate flashcards from your material.'
            }
            action={
              <Button onClick={() => goBack()}>
                {lang === 'bn' ? 'ড্যাশবোর্ডে ফিরুন' : 'Back to Dashboard'}
              </Button>
            }
          />
        ) : completed ? (
          <Card className="flex flex-col items-center text-center py-10 gap-4">
            <div className="w-14 h-14 rounded-full bg-[var(--success-soft)] text-[var(--success)] flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold">{t.flashcards.completeTitle}</h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-sm">
              {t.flashcards.completeDesc}
            </p>
            <Button leftIcon={<RotateCcw className="w-4 h-4" />} onClick={handleRestart}>
              {t.flashcards.restart}
            </Button>
          </Card>
        ) : (
          <>
            {/* Flip Card */}
            <button
              type="button"
              data-testid="flashcard-btn"
              aria-pressed={flipped}
              onClick={() => setFlipped((f) => !f)}
              className="w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)] rounded-[var(--radius-lg)]"
              style={{ perspective: '1000px' }}
            >
              <div className={`flip-card-inner relative w-full min-h-[240px] ${flipped ? 'is-flipped' : ''}`}>
                {/* Front */}
                <Card className="flip-card-face absolute inset-0 flex flex-col justify-between p-6 sm:p-8">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                    {t.flashcards.frontLabel}
                  </span>
                  <p className="text-lg sm:text-xl font-semibold text-center my-4">
                    {currentCard[lang].q}
                  </p>
                  <span className="text-xs text-center text-[var(--text-muted)]">
                    {t.flashcards.tapToFlip}
                  </span>
                </Card>

                {/* Back */}
                <Card className="flip-card-face flip-card-back absolute inset-0 flex flex-col justify-between p-6 sm:p-8 border-[var(--accent-primary)]/40">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--secondary-accent)]">
                    {t.flashcards.backLabel}
                  </span>
                  <p className="text-lg sm:text-xl font-semibold text-center my-4">
                    {currentCard[lang].a}
                  </p>
                  <span className="text-xs text-center text-[var(--text-muted)]">
                    {sm2Map[currentCard.id]
                      ? `${t.flashcards.nextInterval} ${sm2Map[currentCard.id].interval} ${t.flashcards.days}`
                      : ''}
                  </span>
                </Card>
              </div>
            </button>

            {/* SM-2 Rating Buttons */}
            {flipped && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <Button variant="danger" onClick={() => handleRate('again')}>
                  1 · {t.flashcards.ratings.again}
                </Button>
                <Button variant="outline" onClick={() => handleRate('hard')}>
                  2 · {t.flashcards.ratings.hard}
                </Button>
                <Button variant="secondary" onClick={() => handleRate('good')}>
                  3 · {t.flashcards.ratings.good}
                </Button>
                <Button variant="primary" onClick={() => handleRate('easy')}>
                  4 · {t.flashcards.ratings.easy}
                </Button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
