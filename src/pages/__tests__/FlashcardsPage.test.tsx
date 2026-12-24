import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { FlashcardsPage } from '../FlashcardsPage';

function renderFlashcards() {
  return render(
    <AppProvider>
      <FlashcardsPage />
    </AppProvider>
  );
}

describe('FlashcardsPage', () => {
  it('flips the card on click and reveals rating buttons', () => {
    renderFlashcards();

    const card = screen.getByTestId('flashcard-btn');
    expect(card).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(card);
    expect(card).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /good/i })).toBeInTheDocument();
  });

  it('supports keyboard shortcuts (Space to flip, 1-4 to rate)', () => {
    renderFlashcards();

    fireEvent.keyDown(window, { key: ' ' });
    expect(screen.getByTestId('flashcard-btn')).toHaveAttribute('aria-pressed', 'true');

    fireEvent.keyDown(window, { key: '3' }); // Good
    expect(screen.getByText(/2 \/ 4/i)).toBeInTheDocument();
  });

  it('completes the session after rating all cards', () => {
    renderFlashcards();

    for (let i = 0; i < 4; i++) {
      fireEvent.click(screen.getByTestId('flashcard-btn'));
      fireEvent.click(screen.getByRole('button', { name: /good/i }));
    }

    expect(screen.getByText(/Session Complete/i)).toBeInTheDocument();
  });
});
