export type VerificationBadge =
  | 'Verified by solver'
  | 'Mismatch: check carefully'
  | 'Not verified';

export interface MathVerificationResult {
  badge: VerificationBadge;
  solverAnswer: string | null;
  proposedAnswer: string | null;
}

export function verifyMathAnswer(
  problemText: string,
  proposedAnswer: string
): MathVerificationResult {
  // Linear equation: ax + b = c (e.g., "2x + 4 = 10")
  const eqMatch = problemText.replace(/\s+/g, '').match(/^(-?\d*)x([+-]\d+)=(-?\d+)$/i);
  if (eqMatch) {
    const a = eqMatch[1] === '' || eqMatch[1] === '+' ? 1 : eqMatch[1] === '-' ? -1 : Number(eqMatch[1]);
    const b = Number(eqMatch[2]);
    const c = Number(eqMatch[3]);
    if (a !== 0) {
      const x = (c - b) / a;
      const solverAnswer = String(x);
      const match = proposedAnswer.trim() === solverAnswer || proposedAnswer.trim() === `x=${solverAnswer}`;
      return {
        badge: match ? 'Verified by solver' : 'Mismatch: check carefully',
        solverAnswer,
        proposedAnswer,
      };
    }
  }

  // Power rule derivative: d/dx (ax^n) (e.g., "d/dx (3x^2)")
  const derivMatch = problemText.replace(/\s+/g, '').match(/^d\/dx\(?(\d*)x\^(\d+)\)?$/i);
  if (derivMatch) {
    const a = derivMatch[1] ? Number(derivMatch[1]) : 1;
    const n = Number(derivMatch[2]);
    const coeff = a * n;
    const exp = n - 1;
    const solverAnswer = exp === 1 ? `${coeff}x` : exp === 0 ? `${coeff}` : `${coeff}x^${exp}`;
    const match = proposedAnswer.replace(/\s+/g, '').toLowerCase() === solverAnswer.toLowerCase();
    return {
      badge: match ? 'Verified by solver' : 'Mismatch: check carefully',
      solverAnswer,
      proposedAnswer,
    };
  }

  return {
    badge: 'Not verified',
    solverAnswer: null,
    proposedAnswer,
  };
}
