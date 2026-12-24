import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { DashboardPage } from '../DashboardPage';

function renderDashboard(hasMistakeData = true) {
  return render(
    <AppProvider>
      <DashboardPage hasMistakeData={hasMistakeData} />
    </AppProvider>
  );
}

describe('DashboardPage', () => {
  it('increments daily streak on mock daily activity', () => {
    renderDashboard(true);

    expect(screen.getByTestId('streak-count')).toHaveTextContent('5');
    fireEvent.click(screen.getByRole('button', { name: /Log Today's Study/i }));
    expect(screen.getByTestId('streak-count')).toHaveTextContent('6');
  });

  it('displays accurate chapter-wise progress percentages', () => {
    renderDashboard(true);

    expect(screen.getByText('80%')).toBeInTheDocument();
    expect(screen.getByText('45%')).toBeInTheDocument();
  });

  it('renders mistake pattern chart with filled data and empty state when empty', () => {
    const { unmount } = renderDashboard(true);
    expect(screen.getByTestId('mistake-chart')).toBeInTheDocument();
    unmount();

    renderDashboard(false);
    expect(screen.getByText(/No mistake data yet/i)).toBeInTheDocument();
  });
});
