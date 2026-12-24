import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { StudyPlannerPage } from '../StudyPlannerPage';

describe('StudyPlannerPage (live API)', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/planner/generate')) {
        return Promise.resolve({
          json: () =>
            Promise.resolve({
              success: true,
              data: [
                {
                  id: 't1',
                  subject: 'ISD',
                  exam_date: '2026-12-13',
                  daily_hours: 2,
                  scheduled_date: '2026-12-10',
                  task_title: 'ISD: Read summary & key concepts',
                  done: false,
                },
              ],
              error: null,
            }),
        });
      }
      if (url.endsWith('/toggle')) {
        return Promise.resolve({
          json: () =>
            Promise.resolve({
              success: true,
              data: {
                id: 't1',
                subject: 'ISD',
                exam_date: '2026-12-13',
                daily_hours: 2,
                scheduled_date: '2026-12-10',
                task_title: 'ISD: Read summary & key concepts',
                done: true,
              },
              error: null,
            }),
        } as Response);
      }
      return Promise.resolve({
        json: () => Promise.resolve({ success: true, data: [], error: null }),
      } as Response);
    })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('generates a study plan via /api/planner/generate and toggles completion', async () => {
    render(
      <AppProvider>
        <StudyPlannerPage />
      </AppProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Generate Plan/i }));

    await waitFor(() => {
      expect(screen.getByTestId('study-plan-list')).toHaveTextContent('ISD: Read summary');
    });

    fireEvent.click(screen.getByText(/ISD: Read summary/i));

    await waitFor(() => {
      expect(screen.getByText(/1 \/ 1 completed/i)).toBeInTheDocument();
    });
  });
});
