import { Router } from 'express';
import { getPool } from '../db/pool.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export const quizzesRouter = Router();

export interface SubmittedAnswer {
  topic: string;
  userAnswer: string;
  correctAnswer: string;
}

export function scoreQuizAttempt(answers: SubmittedAnswer[]) {
  let score = 0;
  const weakTopics = new Set<string>();
  for (const a of answers) {
    const isCorrect =
      String(a.userAnswer || '').trim().toLowerCase() ===
      String(a.correctAnswer || '').trim().toLowerCase();
    if (isCorrect) {
      score += 1;
    } else if (a.topic) {
      weakTopics.add(a.topic);
    }
  }
  return {
    score,
    totalQuestions: answers.length,
    weakTopics: [...weakTopics],
  };
}

quizzesRouter.get('/quizzes/attempts', requireAuth, async (req: AuthRequest, res) => {
  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'SELECT id, mode, score, total_questions, weak_topics, created_at FROM quiz_attempts WHERE user_id = $1 ORDER BY created_at DESC',
      [req.userId]
    );
    return sendSuccess(res, rows);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});

quizzesRouter.post('/quizzes/submit', requireAuth, async (req: AuthRequest, res) => {
  const { mode, answers } = req.body || {};
  if (!Array.isArray(answers) || answers.length === 0) {
    return sendError(res, 'Invalid input: non-empty answers array required', 400);
  }

  const result = scoreQuizAttempt(answers);

  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'INSERT INTO quiz_attempts (user_id, mode, score, total_questions, weak_topics, answers) VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb) RETURNING id, mode, score, total_questions, weak_topics, created_at',
      [
        req.userId,
        mode === 'exam' ? 'exam' : 'quiz',
        result.score,
        result.totalQuestions,
        JSON.stringify(result.weakTopics),
        JSON.stringify(answers),
      ]
    );
    return sendSuccess(res, rows[0], 201);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});
