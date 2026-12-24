import { describe, it, expect } from 'vitest';
import { calculateSM2, type SM2State } from '../sm2';

const initial: SM2State = {
  repetitions: 0,
  interval: 0,
  easeFactor: 2.5,
};

describe('calculateSM2', () => {
  it('resets repetitions and sets interval to 1 on "again"', () => {
    const prev: SM2State = { repetitions: 3, interval: 15, easeFactor: 2.5 };
    const next = calculateSM2(prev, 'again');
    expect(next.repetitions).toBe(0);
    expect(next.interval).toBe(1);
    expect(next.easeFactor).toBeLessThan(prev.easeFactor);
  });

  it('decreases ease factor slightly and grows interval conservatively on "hard"', () => {
    const first = calculateSM2(initial, 'hard');
    expect(first.repetitions).toBe(1);
    expect(first.interval).toBe(1);
    expect(first.easeFactor).toBeLessThan(2.5);

    const second = calculateSM2({ repetitions: 2, interval: 6, easeFactor: 2.5 }, 'hard');
    expect(second.repetitions).toBe(3);
    expect(second.interval).toBe(7); // round(6 * 1.2)
  });

  it('follows standard SM-2 intervals (1, 6, interval * EF) on "good"', () => {
    const r1 = calculateSM2(initial, 'good');
    expect(r1.repetitions).toBe(1);
    expect(r1.interval).toBe(1);

    const r2 = calculateSM2(r1, 'good');
    expect(r2.repetitions).toBe(2);
    expect(r2.interval).toBe(6);

    const r3 = calculateSM2(r2, 'good');
    expect(r3.repetitions).toBe(3);
    expect(r3.interval).toBe(Math.round(6 * r2.easeFactor));
  });

  it('increases ease factor and applies bonus interval on "easy"', () => {
    const r1 = calculateSM2(initial, 'easy');
    expect(r1.repetitions).toBe(1);
    expect(r1.interval).toBe(4);
    expect(r1.easeFactor).toBeGreaterThan(2.5);
  });
});
