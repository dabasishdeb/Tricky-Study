import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app.js';
import { env } from '../config/env.js';
import { calculateSM2Server } from '../services/sm2Service.js';
import { scoreQuizAttempt } from '../routes/quizzes.js';

describe('P2 Practice: Server SM-2, Flashcards, Quiz & Exam', () => {
  beforeEach(() => {
    env.jwtSecret = 'test-secret-key';
  });

  it('calculateSM2Server updates interval and ease factor per rating', () => {
    const r1 = calculateSM2Server({ repetitions: 0, intervalDays: 0, easeFactor: 2.5 }, 'good');
    expect(r1.repetitions).toBe(1);
    expect(r1.intervalDays).toBe(1);

    const r2 = calculateSM2Server(r1, 'good');
    expect(r2.repetitions).toBe(2);
    expect(r2.intervalDays).toBe(6);

    const reset = calculateSM2Server(r2, 'again');
    expect(reset.repetitions).toBe(0);
    expect(reset.intervalDays).toBe(1);
  });

  it('scoreQuizAttempt computes score and weakTopics accurately', () => {
    const res = scoreQuizAttempt([
      { topic: 'Propositional Logic', userAnswer: 'De Morgan', correctAnswer: 'De Morgan' },
      { topic: 'Wumpus World', userAnswer: 'Stench', correctAnswer: 'Breeze' },
    ]);
    expect(res.score).toBe(1);
    expect(res.totalQuestions).toBe(2);
    expect(res.weakTopics).toEqual(['Wumpus World']);
  });

  it('POST /api/flashcards/:id/review rejects invalid rating with 400', async () => {
    const app = createApp();
    const token = jwt.sign({ userId: 'u-1' }, env.jwtSecret);
    const res = await request(app)
      .post('/api/flashcards/fc-1/review')
      .set('Authorization', `Bearer ${token}`)
      .send({ rating: 'invalid' });
    expect(res.status).toBe(400);
  });

  it('POST /api/quizzes/submit rejects empty answers with 400', async () => {
    const app = createApp();
    const token = jwt.sign({ userId: 'u-1' }, env.jwtSecret);
    const res = await request(app)
      .post('/api/quizzes/submit')
      .set('Authorization', `Bearer ${token}`)
      .send({ mode: 'exam', answers: [] });
    expect(res.status).toBe(400);
  });
});
