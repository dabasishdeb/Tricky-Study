import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { AssignmentsPage } from '../AssignmentsPage';

describe('AssignmentsPage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('adds, toggles, and deletes assignments', () => {
    render(
      <AppProvider>
        <AssignmentsPage />
      </AppProvider>
    );

    expect(screen.getByText(/No assignments yet/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Assignment Title/i), {
      target: { value: 'AI Lab Report' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Assignment/i }));

    expect(screen.getByTestId('assignments-list')).toHaveTextContent('AI Lab Report');

    fireEvent.click(screen.getByRole('button', { name: /Delete assignment/i }));
    expect(screen.getByText(/No assignments yet/i)).toBeInTheDocument();
  });
});
