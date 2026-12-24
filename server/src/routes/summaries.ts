import { Router } from 'express';
import { getPool } from '../db/pool.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { generateTopicExplanations } from '../services/llmService.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export const summariesRouter = Router();

summariesRouter.post('/summaries/explain-topic', async (req, res) => {
  const { pages, lang } = req.body || {};
  if (!Array.isArray(pages) || pages.length === 0) {
    return sendError(res, 'Invalid input: non-empty pages array is required', 400);
  }
  try {
    const topics = await generateTopicExplanations(pages, lang === 'bn' ? 'bn' : 'en');
    return sendSuccess(res, { topics });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'LLM error';
    const status = msg.startsWith('Setup error') ? 503 : 500;
    return sendError(res, msg, status);
  }
});

summariesRouter.get('/summaries', requireAuth, async (req: AuthRequest, res) => {
  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'SELECT id, title, gist, key_points, detailed, memory_tricks, source_page, lang, created_at FROM summaries WHERE user_id = $1 ORDER BY created_at DESC',
      [req.userId]
    );
    return sendSuccess(res, rows);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});

summariesRouter.post('/summaries', requireAuth, async (req: AuthRequest, res) => {
  const { title, gist, keyPoints, detailed, memoryTricks, sourcePage, lang } = req.body || {};
  if (!title?.trim() || !gist?.trim() || !detailed?.trim()) {
    return sendError(res, 'Invalid input: title, gist, and detailed summary are required', 400);
  }

  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'INSERT INTO summaries (user_id, title, gist, key_points, detailed, memory_tricks, source_page, lang) VALUES ($1, $2, $3, $4::jsonb, $5, $6::jsonb, $7, $8) RETURNING id, title, gist, key_points, detailed, memory_tricks, source_page, lang, created_at',
      [
        req.userId,
        title.trim(),
        gist.trim(),
        JSON.stringify(Array.isArray(keyPoints) ? keyPoints : []),
        detailed.trim(),
        JSON.stringify(memoryTricks || {}),
        sourcePage || 'Page 1',
        lang === 'bn' ? 'bn' : 'en',
      ]
    );
    return sendSuccess(res, rows[0], 201);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});
