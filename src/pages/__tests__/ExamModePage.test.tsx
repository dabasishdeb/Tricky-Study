import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { ExamModePage } from '../ExamModePage';

function renderExamMode() {
  return render(
    <AppProvider>
      <ExamModePage />
    </AppProvider>
  );
}

describe('ExamModePage', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts exam, runs timer, and auto-submits at time-up', () => {
    renderExamMode();

    fireEvent.click(screen.getByRole('button', { name: /30s/i }));
    fireEvent.click(screen.getByRole('button', { name: /Start Exam/i }));

    expect(screen.getByTestId('exam-timer')).toHaveTextContent('30s');

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByTestId('exam-timer')).toHaveTextContent('25s');

    act(() => {
      vi.advanceTimersByTime(25000);
    });
    expect(screen.getByTestId('exam-result')).toBeInTheDocument();
  });

  it('generates weak-topic list from wrong answers on submit', () => {
    renderExamMode();

    fireEvent.click(screen.getByRole('button', { name: /Start Exam/i }));

    // Q1: pick wrong answer ("Hemoglobin")
    fireEvent.click(screen.getByRole('button', { name: /Hemoglobin/i }));
    fireEvent.click(screen.getByRole('button', { name: /Next/i }));

    // Q2: pick correct answer ("Stroma")
    fireEvent.click(screen.getByRole('button', { name: /Stroma/i }));
    fireEvent.click(screen.getByRole('button', { name: /Submit Exam/i }));

    expect(screen.getByTestId('exam-score')).toHaveTextContent('1 / 2');
    expect(screen.getByTestId('weak-topics')).toHaveTextContent(/Light Absorption/i);
    expect(screen.getByTestId('revise-next')).toBeInTheDocument();
  });
});
