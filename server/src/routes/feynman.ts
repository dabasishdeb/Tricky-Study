import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export const feynmanRouter = Router();

export function evaluateFeynman(explanation: string, keyTerms: string[]) {
  const lower = explanation.toLowerCase();
  const terms = keyTerms.length > 0 ? keyTerms : ['concept'];
  const matched = terms.filter((t) => lower.includes(t.toLowerCase()));
  const missing = terms.filter((t) => !lower.includes(t.toLowerCase()));
  const score = Math.max(10, Math.round((matched.length / terms.length) * 100));
  const wordCount = explanation.trim().split(/\s+/).length;
  const errors = wordCount < 8 ? ['Explanation is too brief; elaborate on the key concepts.'] : [];
  return { score, matched, missing, errors, wordCount };
}

feynmanRouter.post('/feynman/evaluate', requireAuth, (req, res) => {
  const { explanation, keyTerms } = req.body || {};
  if (!explanation?.trim()) {
    return sendError(res, 'Invalid input: explanation is required', 400);
  }
  const result = evaluateFeynman(
    explanation.trim(),
    Array.isArray(keyTerms) ? keyTerms.map(String) : []
  );
  return sendSuccess(res, result);
});
