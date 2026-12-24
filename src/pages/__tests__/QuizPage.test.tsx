import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { QuizPage } from '../QuizPage';

function renderQuiz() {
  return render(
    <AppProvider>
      <QuizPage />
    </AppProvider>
  );
}

describe('QuizPage', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('scores MCQ, short answer, and fill-in-the-blank with instant explanation and summary', () => {
    renderQuiz();

    // Q1: MCQ (correct)
    fireEvent.click(screen.getByRole('button', { name: /Chlorophyll/i }));
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    expect(screen.getByTestId('quiz-feedback')).toHaveTextContent(/Page 12/i);
    fireEvent.click(screen.getByRole('button', { name: /Next/i }));

    // Q2: Short answer (correct)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ATP' } });
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    expect(screen.getByTestId('quiz-feedback')).toHaveTextContent(/Page 14/i);
    fireEvent.click(screen.getByRole('button', { name: /Next/i }));

    // Q3: Fill-in-the-blank (incorrect)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'nitrogen' } });
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    expect(screen.getByTestId('quiz-feedback')).toHaveTextContent(/Page 13/i);
    fireEvent.click(screen.getByRole('button', { name: /Finish/i }));

    // Summary: 2 / 3
    expect(screen.getByTestId('quiz-score')).toHaveTextContent('2 / 3');
  });

  it('auto-submits quiz when timer reaches 0', () => {
    renderQuiz();

    act(() => {
      vi.advanceTimersByTime(60000);
    });

    expect(screen.getByTestId('quiz-score')).toBeInTheDocument();
  });

  it('pauses the timer when pause button is clicked', () => {
    renderQuiz();

    const timerTextBefore = screen.getByTestId('quiz-timer').textContent;
    fireEvent.click(screen.getByRole('button', { name: /Pause/i }));

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(screen.getByTestId('quiz-timer').textContent).toBe(timerTextBefore);
  });
});
