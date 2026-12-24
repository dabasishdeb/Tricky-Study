import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { FocusTimerPage } from '../FocusTimerPage';

describe('FocusTimerPage', () => {
  it('switches between Focus (25m), Short Break (5m), and Long Break (15m)', () => {
    render(
      <AppProvider>
        <FocusTimerPage />
      </AppProvider>
    );

    expect(screen.getByTestId('focus-display')).toHaveTextContent('25:00');
    fireEvent.click(screen.getByRole('tab', { name: /Short Break/i }));
    expect(screen.getByTestId('focus-display')).toHaveTextContent('05:00');
    fireEvent.click(screen.getByRole('tab', { name: /Long Break/i }));
    expect(screen.getByTestId('focus-display')).toHaveTextContent('15:00');
  });
});
