export type SM2Rating = 'again' | 'hard' | 'good' | 'easy';

export interface SM2State {
  repetitions: number;
  interval: number; // in days
  easeFactor: number;
}

const ratingQuality: Record<SM2Rating, number> = {
  again: 1,
  hard: 3,
  good: 4,
  easy: 5,
};

/**
 * Pure SM-2 spaced repetition calculation.
 */
export function calculateSM2(prev: SM2State, rating: SM2Rating): SM2State {
  const q = ratingQuality[rating];

  // Update ease factor: EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  const nextEF = Math.max(
    1.3,
    Number((prev.easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2))
  );

  if (rating === 'again') {
    return {
      repetitions: 0,
      interval: 1,
      easeFactor: nextEF,
    };
  }

  const nextReps = prev.repetitions + 1;
  let nextInterval: number;

  if (nextReps === 1) {
    nextInterval = rating === 'easy' ? 4 : 1;
  } else if (nextReps === 2) {
    nextInterval = rating === 'easy' ? 8 : 6;
  } else {
    const multiplier = rating === 'hard' ? 1.2 : rating === 'easy' ? nextEF * 1.3 : nextEF;
    nextInterval = Math.max(1, Math.round(prev.interval * multiplier));
  }

  return {
    repetitions: nextReps,
    interval: nextInterval,
    easeFactor: nextEF,
  };
}
