import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { LoginPage } from '../LoginPage';

function renderLoginPage() {
  return render(
    <AppProvider>
      <LoginPage />
    </AppProvider>
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows validation errors for invalid phone number and short password', () => {
    renderLoginPage();

    const phoneInput = screen.getByLabelText(/Phone Number/i);
    const passwordInput = screen.getByLabelText(/Password/i);

    fireEvent.change(phoneInput, { target: { value: '123' } });
    fireEvent.change(passwordInput, { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: /Log In/i }));

    expect(screen.getByText(/valid phone number/i)).toBeInTheDocument();
    expect(screen.getByText(/at least 6 characters/i)).toBeInTheDocument();
  });

  it('switches between Login and Signup tabs and submits valid phone + password', () => {
    renderLoginPage();

    fireEvent.click(screen.getByRole('tab', { name: /Sign Up/i }));
    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Arafat Rahman' },
    });
    fireEvent.change(screen.getByLabelText(/Phone Number/i), {
      target: { value: '01712345678' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'secret123' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Welcome/i);
  });
});
