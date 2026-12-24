import { Router } from 'express';
import { getPool } from '../db/pool.js';
import { generateSchedule, rescheduleMissedTasks } from '../services/plannerService.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export const plannerRouter = Router();

function getUserId(req: { headers: Record<string, unknown> }): string | null {
  const raw = req.headers['x-user-id'];
  return typeof raw === 'string' && raw.trim() ? raw.trim() : null;
}

plannerRouter.get('/planner', async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return sendError(res, 'Unauthorized: missing user_id', 401);

  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'SELECT id, subject, exam_date, daily_hours, scheduled_date, task_title, done FROM study_plans WHERE user_id = $1 ORDER BY scheduled_date ASC',
      [userId]
    );
    return sendSuccess(res, rows);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});

plannerRouter.post('/planner/generate', async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return sendError(res, 'Unauthorized: missing user_id', 401);

  const { subject, examDate, dailyHours } = req.body || {};
  if (!subject || !examDate || !dailyHours || dailyHours < 1 || dailyHours > 12) {
    return sendError(res, 'Invalid input: subject, examDate, and dailyHours (1-12) are required', 400);
  }

  try {
    const pool = getPool();
    const tasks = generateSchedule({ subject, examDate, dailyHours: Number(dailyHours) });

    await pool.query('DELETE FROM study_plans WHERE user_id = $1 AND subject = $2', [
      userId,
      subject,
    ]);

    const inserted = [];
    for (const task of tasks) {
      const { rows } = await pool.query(
        'INSERT INTO study_plans (user_id, subject, exam_date, daily_hours, scheduled_date, task_title, done) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, subject, exam_date, daily_hours, scheduled_date, task_title, done',
        [userId, subject, examDate, task.daily_hours, task.scheduled_date, task.task_title, false]
      );
      inserted.push(rows[0]);
    }
    return sendSuccess(res, inserted, 201);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});

plannerRouter.patch('/planner/:id/toggle', async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return sendError(res, 'Unauthorized: missing user_id', 401);

  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'UPDATE study_plans SET done = NOT done WHERE id = $1 AND user_id = $2 RETURNING id, subject, exam_date, daily_hours, scheduled_date, task_title, done',
      [req.params.id, userId]
    );
    if (rows.length === 0) return sendError(res, 'Task not found', 404);
    return sendSuccess(res, rows[0]);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});

plannerRouter.post('/planner/reschedule', async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return sendError(res, 'Unauthorized: missing user_id', 401);

  try {
    const pool = getPool();
    const today = new Date().toISOString().slice(0, 10);
    const { rows } = await pool.query(
      'SELECT id, scheduled_date::text, done FROM study_plans WHERE user_id = $1 ORDER BY scheduled_date ASC',
      [userId]
    );
    const updated = rescheduleMissedTasks(rows, today);
    for (const item of updated) {
      await pool.query('UPDATE study_plans SET scheduled_date = $1 WHERE id = $2 AND user_id = $3', [
        item.scheduled_date,
        item.id,
        userId,
      ]);
    }
    const refreshed = await pool.query(
      'SELECT id, subject, exam_date, daily_hours, scheduled_date, task_title, done FROM study_plans WHERE user_id = $1 ORDER BY scheduled_date ASC',
      [userId]
    );
    return sendSuccess(res, refreshed.rows);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});
