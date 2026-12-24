import { Router } from 'express';
import { getPool } from '../db/pool.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { verifyMathAnswer } from '../services/mathVerifier.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export const mathRouter = Router();

mathRouter.post('/math/verify', requireAuth, (req: AuthRequest, res) => {
  const { problemText, proposedAnswer } = req.body || {};
  if (!problemText?.trim() || proposedAnswer === undefined) {
    return sendError(res, 'Invalid input: problemText and proposedAnswer are required', 400);
  }
  return sendSuccess(res, verifyMathAnswer(problemText.trim(), String(proposedAnswer)));
});

export function solveMathExpression(problemText: string): {
  answer: string;
  formulaLatex: string;
  steps: { title: string; reasoning: string }[];
} {
  // Percentage discount pattern: e.g. "20% discount on 500"
  const discountMatch = problemText.match(/(\d+(?:\.\d+)?)\s*%\s*(?:discount|off)\s*(?:on|of)?\s*(\d+(?:\.\d+)?)/i);
  if (discountMatch) {
    const r = Number(discountMatch[1]);
    const p = Number(discountMatch[2]);
    const discount = (p * r) / 100;
    const finalPrice = p - discount;
    return {
      answer: String(finalPrice),
      formulaLatex: String.raw`\text{Final} = ${p} \times \left(1 - \frac{${r}}{100}\right) = ${finalPrice}`,
      steps: [
        { title: 'Step 1: Identify values', reasoning: `Original = ${p}, Rate = ${r}%` },
        { title: 'Step 2: Compute discount', reasoning: `${p} × (${r} / 100) = ${discount}` },
        { title: 'Step 3: Subtract discount', reasoning: `${p} - ${discount} = ${finalPrice}` },
      ],
    };
  }

  return {
    answer: 'See steps',
    formulaLatex: String.raw`\text{Problem: } \text{${problemText.replace(/\\/g, '')}}`,
    steps: [
      { title: 'Step 1: Parse problem', reasoning: `Analyzed input: ${problemText}` },
    ],
  };
}

mathRouter.post('/math/solve', requireAuth, async (req: AuthRequest, res) => {
  const { problemText } = req.body || {};
  if (!problemText?.trim()) {
    return sendError(res, 'Invalid input: problemText is required', 400);
  }

  const solved = solveMathExpression(problemText.trim());
  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'INSERT INTO math_sessions (user_id, problem_text, intuition, formula_latex, steps, real_life_example) VALUES ($1, $2, $3, $4, $5::jsonb, $6) RETURNING id, problem_text, formula_latex, steps, created_at',
      [
        req.userId,
        problemText.trim(),
        `Computed result: ${solved.answer}`,
        solved.formulaLatex,
        JSON.stringify(solved.steps),
        'Applied arithmetic calculation.',
      ]
    );
    return sendSuccess(res, { ...rows[0], answer: solved.answer }, 201);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});
