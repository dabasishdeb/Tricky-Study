import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { FeynmanPage } from '../FeynmanPage';

function renderFeynman() {
  return render(
    <AppProvider>
      <FeynmanPage />
    </AppProvider>
  );
}

describe('FeynmanPage', () => {
  it('blocks empty submit', () => {
    renderFeynman();
    const submitBtn = screen.getByRole('button', { name: /Get Feedback/i });
    expect(submitBtn).toBeDisabled();
  });

  it('computes clarity score and missing key points from explanation', () => {
    renderFeynman();

    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, {
      target: { value: 'Plants use chlorophyll and sunlight to make glucose.' },
    });

    expect(screen.getByTestId('word-count')).toHaveTextContent('8');

    const submitBtn = screen.getByRole('button', { name: /Get Feedback/i });
    expect(submitBtn).not.toBeDisabled();
    fireEvent.click(submitBtn);

    expect(screen.getByTestId('feynman-feedback')).toBeInTheDocument();
    expect(screen.getByTestId('feynman-score')).toHaveTextContent('50%');
    expect(screen.getByTestId('missing-points')).toHaveTextContent(/Carbon dioxide/i);
  });
});
