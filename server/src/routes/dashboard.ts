import { Router } from 'express';
import { getPool } from '../db/pool.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export const dashboardRouter = Router();

dashboardRouter.get('/dashboard', requireAuth, async (req: AuthRequest, res) => {
  try {
    const pool = getPool();
    const [reviewsRes, attemptsRes, summariesRes] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS count FROM flashcard_reviews WHERE user_id = $1', [req.userId]),
      pool.query('SELECT score, total_questions, weak_topics FROM quiz_attempts WHERE user_id = $1', [req.userId]),
      pool.query('SELECT COUNT(*)::int AS count FROM summaries WHERE user_id = $1', [req.userId]),
    ]);

    const weakTopicCounts: Record<string, number> = {};
    for (const row of attemptsRes.rows) {
      const topics = Array.isArray(row.weak_topics) ? row.weak_topics : [];
      for (const topic of topics) {
        weakTopicCounts[String(topic)] = (weakTopicCounts[String(topic)] || 0) + 1;
      }
    }

    return sendSuccess(res, {
      totalReviews: reviewsRes.rows[0]?.count || 0,
      totalSummaries: summariesRes.rows[0]?.count || 0,
      totalQuizzes: attemptsRes.rows.length,
      mistakePattern: Object.entries(weakTopicCounts).map(([topic, mistakes]) => ({ topic, mistakes })),
    });
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});
