import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { MathSolverPage } from '../MathSolverPage';

function renderMathSolver(initialSolved = true) {
  return render(
    <AppProvider>
      <MathSolverPage initialSolved={initialSolved} />
    </AppProvider>
  );
}

describe('MathSolverPage', () => {
  it('shows empty state when no problem is solved yet', () => {
    renderMathSolver(false);
    expect(screen.getByText(/No math problem solved yet/i)).toBeInTheDocument();
  });

  it('renders KaTeX formula block and intuition card', () => {
    renderMathSolver(true);
    expect(screen.getByTestId('intuition-card')).toBeInTheDocument();
    const formulaBlock = screen.getByTestId('formula-block');
    expect(formulaBlock.innerHTML).toContain('katex');
  });

  it('expands and collapses step-by-step reasoning', () => {
    renderMathSolver(true);
    const step1Btn = screen.getByRole('button', { name: /Step 1/i });
    expect(step1Btn).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(step1Btn);
    expect(step1Btn).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(step1Btn);
    expect(step1Btn).toHaveAttribute('aria-expanded', 'true');
  });

  it('switches practice problem difficulty between Easy, Medium, and Hard', () => {
    renderMathSolver(true);

    const mediumTab = screen.getByRole('tab', { name: /Medium/i });
    fireEvent.click(mediumTab);
    expect(mediumTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('practice-problem')).toHaveTextContent(/bus fare/i);

    const hardTab = screen.getByRole('tab', { name: /Hard/i });
    fireEvent.click(hardTab);
    expect(hardTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('practice-problem')).toHaveTextContent(/compound/i);
  });
});
