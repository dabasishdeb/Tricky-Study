import { Router } from 'express';
import { getPool } from '../db/pool.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import {
  assignTechnique,
  computeTechniqueStats,
  type ReviewRecord,
  type Technique,
} from '../services/trickEffectiveness.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export const tricksRouter = Router();

export function detectLanguage(text: string): 'bn' | 'en' {
  return /[\u0980-\u09FF]/.test(text) ? 'bn' : 'en';
}

export function validateTrickOutput(
  payload: unknown,
  expectedLang: 'bn' | 'en'
): { valid: boolean; content?: string } {
  if (typeof payload !== 'object' || payload === null || !('content' in payload)) {
    return { valid: false };
  }
  const content = String((payload as { content: unknown }).content || '').trim();
  if (!content) return { valid: false };
  if (expectedLang === 'bn' && !/[\u0980-\u09FF]/.test(content)) {
    return { valid: false };
  }
  return { valid: true, content };
}

tricksRouter.post('/tricks/generate', requireAuth, async (req: AuthRequest, res) => {
  const { flashcardId, sourceText } = req.body || {};
  if (!flashcardId || !sourceText?.trim()) {
    return sendError(res, 'Invalid input: flashcardId and sourceText are required', 400);
  }

  const language = detectLanguage(sourceText);
  try {
    const pool = getPool();
    const revRes = await pool.query(
      `SELECT fr.flashcard_id, mt.technique, fr.rating,
              EXTRACT(EPOCH FROM (fr.reviewed_at - f.created_at)) / 3600 AS hours_diff
       FROM flashcard_reviews fr
       JOIN flashcards f ON f.id = fr.flashcard_id
       JOIN memory_tricks mt ON mt.flashcard_id = fr.flashcard_id
       WHERE fr.user_id = $1`,
      [req.userId]
    );

    const records: ReviewRecord[] = revRes.rows.map((r) => ({
      flashcardId: r.flashcard_id,
      technique: r.technique as Technique,
      rating: r.rating,
      hoursSinceCreatedOrPrev: Number(r.hours_diff || 0),
      isFirstAfter24h: true,
    }));

    const effectiveness = computeTechniqueStats(records);
    const assignedTechnique = assignTechnique(effectiveness);

    const snippet = sourceText.trim().slice(0, 120);
    const content =
      assignedTechnique === 'none'
        ? snippet
        : language === 'bn'
        ? `[${assignedTechnique}] মনে রাখার কৌশল: ${snippet}`
        : `[${assignedTechnique}] Memory cue: ${snippet}`;

    const { rows } = await pool.query(
      'INSERT INTO memory_tricks (user_id, flashcard_id, technique, content, language) VALUES ($1, $2, $3, $4, $5) RETURNING id, flashcard_id, technique, content, language, created_at',
      [req.userId, flashcardId, assignedTechnique, content, language]
    );
    return sendSuccess(res, rows[0], 201);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});

tricksRouter.patch('/tricks/:id', requireAuth, async (req: AuthRequest, res) => {
  const { content } = req.body || {};
  if (!content?.trim()) {
    return sendError(res, 'Invalid input: content is required', 400);
  }
  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'UPDATE memory_tricks SET content = $1 WHERE id = $2 AND user_id = $3 RETURNING id, technique, content, language',
      [content.trim(), req.params.id, req.userId]
    );
    if (rows.length === 0) return sendError(res, 'Trick not found', 404);
    return sendSuccess(res, rows[0]);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});

tricksRouter.delete('/tricks/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'DELETE FROM memory_tricks WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.userId]
    );
    if (rows.length === 0) return sendError(res, 'Trick not found', 404);
    return sendSuccess(res, { deleted: true });
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});

tricksRouter.get('/tricks/stats', requireAuth, async (req: AuthRequest, res) => {
  try {
    const pool = getPool();
    const revRes = await pool.query(
      `SELECT fr.flashcard_id, mt.technique, fr.rating,
              EXTRACT(EPOCH FROM (fr.reviewed_at - f.created_at)) / 3600 AS hours_diff
       FROM flashcard_reviews fr
       JOIN flashcards f ON f.id = fr.flashcard_id
       JOIN memory_tricks mt ON mt.flashcard_id = fr.flashcard_id
       WHERE fr.user_id = $1`,
      [req.userId]
    );
    const records: ReviewRecord[] = revRes.rows.map((r) => ({
      flashcardId: r.flashcard_id,
      technique: r.technique as Technique,
      rating: r.rating,
      hoursSinceCreatedOrPrev: Number(r.hours_diff || 0),
      isFirstAfter24h: true,
    }));
    return sendSuccess(res, computeTechniqueStats(records));
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});

tricksRouter.get('/tricks/export.csv', requireAuth, async (req: AuthRequest, res) => {
  try {
    const pool = getPool();
    const revRes = await pool.query(
      `SELECT fr.flashcard_id, mt.technique, fr.rating,
              EXTRACT(EPOCH FROM (fr.reviewed_at - f.created_at)) / 3600 AS hours_diff
       FROM flashcard_reviews fr
       JOIN flashcards f ON f.id = fr.flashcard_id
       JOIN memory_tricks mt ON mt.flashcard_id = fr.flashcard_id
       WHERE fr.user_id = $1`,
      [req.userId]
    );
    const records: ReviewRecord[] = revRes.rows.map((r) => ({
      flashcardId: r.flashcard_id,
      technique: r.technique as Technique,
      rating: r.rating,
      hoursSinceCreatedOrPrev: Number(r.hours_diff || 0),
      isFirstAfter24h: true,
    }));
    const result = computeTechniqueStats(records);
    const lines = [
      'technique,n,successes,rate',
      ...result.stats.map((s) => `${s.technique},${s.n},${s.successes},${s.rate}`),
    ];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="trick-effectiveness.csv"');
    return res.status(200).send(lines.join('\n'));
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});
