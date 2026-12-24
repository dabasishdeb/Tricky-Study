import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { SettingsPage } from '../SettingsPage';

function renderSettingsPage() {
  return render(
    <AppProvider>
      <SettingsPage />
    </AppProvider>
  );
}

describe('SettingsPage', () => {
  it('toggles language and theme and persists in state', () => {
    renderSettingsPage();

    const langBtn = screen.getByTestId('settings-lang-toggle');
    fireEvent.click(langBtn);
    expect(document.documentElement.lang).toBe('bn');

    const themeBtn = screen.getByTestId('settings-theme-toggle');
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('toggles notifications and renders account section', () => {
    renderSettingsPage();

    const notifBtn = screen.getByTestId('settings-notif-toggle');
    expect(notifBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(notifBtn);
    expect(notifBtn).toHaveAttribute('aria-pressed', 'false');

    expect(screen.getByTestId('account-section')).toBeInTheDocument();
  });
});
