import { describe, it, expect } from 'vitest';
import {
  ALL_TECHNIQUES,
  assignTechnique,
  computeTechniqueStats,
  type ReviewRecord,
  type Technique,
} from '../services/trickEffectiveness.js';

function makeReviews(technique: Technique, count: number, successes: number): ReviewRecord[] {
  return Array.from({ length: count }, (_, i) => ({
    flashcardId: `${technique}-${i}`,
    technique,
    rating: i < successes ? 'good' : 'hard',
    hoursSinceCreatedOrPrev: 25,
    isFirstAfter24h: true,
  }));
}

describe('P5a-2: Trick Effectiveness & Assignment', () => {
  it('returns insufficient_data when any technique has 19 reviews (boundary 19 vs 20)', () => {
    const reviews: ReviewRecord[] = [
      ...makeReviews('rhyme', 20, 18),
      ...makeReviews('acronym', 20, 14),
      ...makeReviews('story', 20, 12),
      ...makeReviews('visual', 20, 10),
      ...makeReviews('none', 19, 8), // 19 < 20
    ];
    const res = computeTechniqueStats(reviews);
    expect(res.status).toBe('insufficient_data');
    expect(res.bestTechnique).toBeNull();
  });

  it('returns ready and picks bestTechnique when all 5 techniques (including none) have >= 20 reviews', () => {
    const reviews: ReviewRecord[] = [
      ...makeReviews('rhyme', 20, 18), // 0.90
      ...makeReviews('acronym', 20, 14),
      ...makeReviews('story', 20, 12),
      ...makeReviews('visual', 20, 10),
      ...makeReviews('none', 20, 8),
    ];
    const res = computeTechniqueStats(reviews);
    expect(res.status).toBe('ready');
    expect(res.bestTechnique).toBe('rhyme');
    const rhymeStat = res.stats.find((s) => s.technique === 'rhyme');
    expect(rhymeStat).toEqual({ technique: 'rhyme', n: 20, successes: 18, rate: 0.9 });
  });

  it('ignores reviews under 24 hours', () => {
    const res = computeTechniqueStats([
      {
        flashcardId: 'fc-1',
        technique: 'story',
        rating: 'easy',
        hoursSinceCreatedOrPrev: 12,
        isFirstAfter24h: true,
      },
    ]);
    expect(res.stats.find((s) => s.technique === 'story')?.n).toBe(0);
  });

  it('assigns 70% best technique and 30% exploration after threshold, and random including none before', () => {
    const insufficient = computeTechniqueStats([]);
    expect(ALL_TECHNIQUES).toContain(assignTechnique(insufficient, () => 0.99)); // includes 'none'

    const ready = computeTechniqueStats([
      ...makeReviews('visual', 20, 19),
      ...makeReviews('rhyme', 20, 10),
      ...makeReviews('acronym', 20, 10),
      ...makeReviews('story', 20, 10),
      ...makeReviews('none', 20, 5),
    ]);
    expect(assignTechnique(ready, () => 0.5)).toBe('visual'); // < 0.7 -> exploit
    expect(assignTechnique(ready, () => 0.85)).not.toBe('visual'); // >= 0.7 -> explore
  });
});
