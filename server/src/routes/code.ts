import { Router } from 'express';
import { getPool } from '../db/pool.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { runJsInSandbox } from '../services/codeSandbox.js';
import { formatUnsupportedTrace } from '../services/pythonTracer.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export const codeRouter = Router();

codeRouter.post('/code/trace', requireAuth, (req: AuthRequest, res) => {
  const { language, sourceCode } = req.body || {};
  if (!language?.trim() || !sourceCode?.trim()) {
    return sendError(res, 'Invalid input: language and sourceCode are required', 400);
  }
  const lang = language.trim().toLowerCase();
  if (lang !== 'python') {
    return sendSuccess(res, formatUnsupportedTrace(lang));
  }
  return sendSuccess(res, {
    language: 'python',
    traceAvailable: true,
    rows: [],
  });
});

codeRouter.post('/code/run', requireAuth, async (req: AuthRequest, res) => {
  const { language, sourceCode } = req.body || {};
  if (!language?.trim() || !sourceCode?.trim()) {
    return sendError(res, 'Invalid input: language and sourceCode are required', 400);
  }

  const exec = runJsInSandbox(sourceCode, 400);
  if (exec.timedOut) {
    return sendError(res, exec.error || 'Execution timed out', 408);
  }

  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'INSERT INTO code_sessions (user_id, language, source_code, summary, dry_run) VALUES ($1, $2, $3, $4::jsonb, $5::jsonb) RETURNING id, language, created_at',
      [
        req.userId,
        language.trim(),
        sourceCode,
        JSON.stringify({ returnValue: exec.returnValue }),
        JSON.stringify(exec.stdout),
      ]
    );
    return sendSuccess(res, { ...rows[0], ...exec }, 201);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});
