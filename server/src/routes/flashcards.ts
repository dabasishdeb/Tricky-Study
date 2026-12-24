import { Router } from 'express';
import { getPool } from '../db/pool.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { calculateSM2Server, type SM2Rating } from '../services/sm2Service.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export const flashcardsRouter = Router();

const VALID_RATINGS = new Set<SM2Rating>(['again', 'hard', 'good', 'easy']);

flashcardsRouter.get('/flashcards', requireAuth, async (req: AuthRequest, res) => {
  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'SELECT id, front, back, tags, repetitions, interval_days, ease_factor, next_review_at FROM flashcards WHERE user_id = $1 ORDER BY next_review_at ASC',
      [req.userId]
    );
    return sendSuccess(res, rows);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});

flashcardsRouter.post('/flashcards', requireAuth, async (req: AuthRequest, res) => {
  const { front, back, tags } = req.body || {};
  if (!front?.trim() || !back?.trim()) {
    return sendError(res, 'Invalid input: front and back are required', 400);
  }

  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'INSERT INTO flashcards (user_id, front, back, tags) VALUES ($1, $2, $3, $4) RETURNING id, front, back, tags, repetitions, interval_days, ease_factor, next_review_at',
      [req.userId, front.trim(), back.trim(), String(tags || '').trim()]
    );
    return sendSuccess(res, rows[0], 201);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});

flashcardsRouter.post('/flashcards/:id/review', requireAuth, async (req: AuthRequest, res) => {
  const rating = req.body?.rating as SM2Rating;
  if (!VALID_RATINGS.has(rating)) {
    return sendError(res, 'Invalid rating: must be again, hard, good, or easy', 400);
  }

  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'SELECT id, repetitions, interval_days, ease_factor FROM flashcards WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );
    if (rows.length === 0) return sendError(res, 'Flashcard not found', 404);

    const prev = {
      repetitions: Number(rows[0].repetitions),
      intervalDays: Number(rows[0].interval_days),
      easeFactor: Number(rows[0].ease_factor),
    };
    const next = calculateSM2Server(prev, rating);

    const updated = await pool.query(
      "UPDATE flashcards SET repetitions = $1, interval_days = $2, ease_factor = $3, next_review_at = NOW() + ($2 || ' days')::interval WHERE id = $4 AND user_id = $5 RETURNING id, front, back, repetitions, interval_days, ease_factor, next_review_at",
      [next.repetitions, next.intervalDays, next.easeFactor, req.params.id, req.userId]
    );

    await pool.query(
      'INSERT INTO flashcard_reviews (user_id, flashcard_id, rating, repetitions, interval_days, ease_factor) VALUES ($1, $2, $3, $4, $5, $6)',
      [req.userId, req.params.id, rating, next.repetitions, next.intervalDays, next.easeFactor]
    );

    return sendSuccess(res, updated.rows[0]);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});

flashcardsRouter.post('/flashcards/from-mistakes', requireAuth, async (req: AuthRequest, res) => {
  const { mistakes } = req.body || {};
  if (!Array.isArray(mistakes) || mistakes.length === 0) {
    return sendError(res, 'Invalid input: non-empty mistakes array required', 400);
  }

  try {
    const pool = getPool();
    const created = [];
    for (const m of mistakes) {
      if (!m?.prompt || !m?.correctAnswer) continue;
      const { rows } = await pool.query(
        'INSERT INTO flashcards (user_id, front, back, tags) VALUES ($1, $2, $3, $4) RETURNING id, front, back, tags',
        [req.userId, String(m.prompt).trim(), String(m.correctAnswer).trim(), String(m.topic || 'mistake-loop')]
      );
      created.push(rows[0]);
    }
    return sendSuccess(res, created, 201);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});
