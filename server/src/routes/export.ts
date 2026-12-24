import { Router } from 'express';
import { getPool } from '../db/pool.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { sendError } from '../utils/apiResponse.js';

export const exportRouter = Router();

function escapeCsv(val: string): string {
  return `"${String(val).replace(/"/g, '""')}"`;
}

exportRouter.get('/export/flashcards.csv', requireAuth, async (req: AuthRequest, res) => {
  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'SELECT front, back, tags FROM flashcards WHERE user_id = $1 ORDER BY created_at ASC',
      [req.userId]
    );
    const lines = [
      'front,back,tags',
      ...rows.map((r) => `${escapeCsv(r.front)},${escapeCsv(r.back)},${escapeCsv(r.tags || '')}`),
    ];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="tricky-study-flashcards.csv"');
    return res.status(200).send(lines.join('\n'));
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});
