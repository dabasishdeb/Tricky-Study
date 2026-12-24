import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { CodeExplainerPage } from '../CodeExplainerPage';

function renderCodeExplainer() {
  return render(
    <AppProvider>
      <CodeExplainerPage />
    </AppProvider>
  );
}

describe('CodeExplainerPage', () => {
  it('switches programming language and updates syntax-highlighted code', () => {
    renderCodeExplainer();

    // Default Python
    expect(screen.getByTestId('code-panel')).toHaveTextContent('def sum_even');

    // Switch to JavaScript
    fireEvent.click(screen.getByRole('tab', { name: 'JavaScript' }));
    expect(screen.getByTestId('code-panel')).toHaveTextContent('function sumEven');

    // Switch to C++
    fireEvent.click(screen.getByRole('tab', { name: 'C++' }));
    expect(screen.getByTestId('code-panel')).toHaveTextContent('int sumEven');
  });

  it('shows explanation when a code line is clicked', () => {
    renderCodeExplainer();

    const line2Btn = screen.getByTestId('code-line-1');
    fireEvent.click(line2Btn);

    expect(screen.getByTestId('line-explanation')).toHaveTextContent(/total/i);
  });

  it('renders the dry-run table with step-by-step variable values', () => {
    renderCodeExplainer();

    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();
    expect(table).toHaveTextContent('Step');
    expect(table).toHaveTextContent('total');
  });

  it('responds to "What if I change this?" input', () => {
    renderCodeExplainer();

    const input = screen.getByPlaceholderText(/What if/i);
    fireEvent.change(input, { target: { value: 'Change i % 2 == 0 to i % 2 != 0' } });
    fireEvent.click(screen.getByRole('button', { name: /Ask/i }));

    expect(screen.getByTestId('what-if-response')).toBeInTheDocument();
  });
});
