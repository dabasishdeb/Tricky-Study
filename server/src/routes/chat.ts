import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export const chatRouter = Router();

export interface DocPage {
  page: number;
  text: string;
}

export function retrieveGroundedAnswer(
  pages: DocPage[],
  question: string
): { answer: string; source: string | null } {
  const qWords = question
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 3);

  let bestScore = 0;
  let bestSentence = '';
  let bestPage = 1;

  for (const p of pages) {
    const sentences = p.text.split(/(?<=[.!?।])\s+/).filter((s) => s.trim().length > 10);
    for (const s of sentences) {
      const lower = s.toLowerCase();
      const score = qWords.reduce((acc, w) => acc + (lower.includes(w) ? 1 : 0), 0);
      if (score > bestScore) {
        bestScore = score;
        bestSentence = s.trim();
        bestPage = p.page;
      }
    }
  }

  if (bestScore === 0 || !bestSentence) {
    return { answer: 'Not found in your document.', source: null };
  }

  return { answer: bestSentence, source: `Page ${bestPage}` };
}

chatRouter.post('/chat/ask', requireAuth, (req, res) => {
  const { question, pages } = req.body || {};
  if (!question?.trim() || !Array.isArray(pages)) {
    return sendError(res, 'Invalid input: question and pages array are required', 400);
  }
  const result = retrieveGroundedAnswer(pages, question.trim());
  return sendSuccess(res, result);
});
