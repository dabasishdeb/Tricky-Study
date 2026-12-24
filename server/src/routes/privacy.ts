import { Router } from 'express';
import { getPool } from '../db/pool.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export const privacyRouter = Router();

privacyRouter.get('/privacy/summary', requireAuth, async (req: AuthRequest, res) => {
  try {
    const pool = getPool();
    const [docs, summaries, cards, attempts] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS count FROM documents WHERE user_id = $1', [req.userId]),
      pool.query('SELECT COUNT(*)::int AS count FROM summaries WHERE user_id = $1', [req.userId]),
      pool.query('SELECT COUNT(*)::int AS count FROM flashcards WHERE user_id = $1', [req.userId]),
      pool.query('SELECT COUNT(*)::int AS count FROM quiz_attempts WHERE user_id = $1', [req.userId]),
    ]);
    return sendSuccess(res, {
      documents: docs.rows[0]?.count || 0,
      summaries: summaries.rows[0]?.count || 0,
      flashcards: cards.rows[0]?.count || 0,
      quizAttempts: attempts.rows[0]?.count || 0,
    });
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});

privacyRouter.delete('/privacy/account', requireAuth, async (req: AuthRequest, res) => {
  if (req.body?.confirm !== true) {
    return sendError(res, 'Confirmation required: send { confirm: true }', 400);
  }
  try {
    const pool = getPool();
    await pool.query('DELETE FROM users WHERE id = $1', [req.userId]);
    return sendSuccess(res, { deleted: true });
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});
