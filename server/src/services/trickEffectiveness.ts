export type Technique = 'rhyme' | 'acronym' | 'story' | 'visual' | 'none';

export const ALL_TECHNIQUES: Technique[] = ['rhyme', 'acronym', 'story', 'visual', 'none'];

export interface ReviewRecord {
  flashcardId: string;
  technique: Technique;
  rating: 'again' | 'hard' | 'good' | 'easy';
  hoursSinceCreatedOrPrev: number;
  isFirstAfter24h: boolean;
}

export interface TechniqueStat {
  technique: Technique;
  n: number;
  successes: number;
  rate: number;
}

export interface EffectivenessResult {
  status: 'insufficient_data' | 'ready';
  bestTechnique: Technique | null;
  stats: TechniqueStat[];
}

export const MIN_REVIEWS_THRESHOLD = 20;

export function computeTechniqueStats(reviews: ReviewRecord[]): EffectivenessResult {
  const counts = new Map<Technique, { n: number; successes: number }>();
  for (const t of ALL_TECHNIQUES) {
    counts.set(t, { n: 0, successes: 0 });
  }

  for (const r of reviews) {
    if (!r.isFirstAfter24h || r.hoursSinceCreatedOrPrev < 24) continue;
    const entry = counts.get(r.technique);
    if (!entry) continue;
    entry.n += 1;
    if (r.rating === 'good' || r.rating === 'easy') {
      entry.successes += 1;
    }
  }

  const stats: TechniqueStat[] = ALL_TECHNIQUES.map((t) => {
    const { n, successes } = counts.get(t)!;
    return {
      technique: t,
      n,
      successes,
      rate: n > 0 ? Number((successes / n).toFixed(4)) : 0,
    };
  });

  const allMeetThreshold = stats.every((s) => s.n >= MIN_REVIEWS_THRESHOLD);
  if (!allMeetThreshold) {
    return { status: 'insufficient_data', bestTechnique: null, stats };
  }

  const best = [...stats].sort((a, b) => b.rate - a.rate)[0];
  return {
    status: 'ready',
    bestTechnique: best.technique,
    stats,
  };
}

export function assignTechnique(
  effectiveness: EffectivenessResult,
  rng: () => number = Math.random
): Technique {
  if (effectiveness.status === 'insufficient_data' || !effectiveness.bestTechnique) {
    const idx = Math.floor(rng() * ALL_TECHNIQUES.length) % ALL_TECHNIQUES.length;
    return ALL_TECHNIQUES[idx];
  }

  // 70% exploit best technique, 30% explore others
  if (rng() < 0.7) {
    return effectiveness.bestTechnique;
  }
  const others = ALL_TECHNIQUES.filter((t) => t !== effectiveness.bestTechnique);
  const idx = Math.floor(rng() * others.length) % others.length;
  return others[idx];
}
