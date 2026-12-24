import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { StudyViewPage } from '../StudyViewPage';
import { processDocument } from '../../utils/documentProcessor';

function renderStudyView(withDoc = true) {
  if (withDoc) {
    const doc = processDocument('ISD Lecture 1.pdf', [
      {
        page: 12,
        text: 'Information System Design focuses on requirements analysis, data modeling, and system architecture for scalable software.',
      },
    ]);
    localStorage.setItem('studymate_active_doc', JSON.stringify(doc));
  } else {
    localStorage.removeItem('studymate_active_doc');
  }

  return render(
    <AppProvider>
      <StudyViewPage hasDocument={withDoc} />
    </AppProvider>
  );
}

describe('StudyViewPage (P1.3 Live Summary)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('switches between the 3 summary level tabs and renders real document data', () => {
    renderStudyView(true);

    const gistTab = screen.getByRole('tab', { name: /one-line gist/i });
    expect(gistTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('summary-content')).toHaveTextContent(/Information System Design/i);

    const keyPointsTab = screen.getByRole('tab', { name: /key points/i });
    fireEvent.click(keyPointsTab);
    expect(keyPointsTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('summary-content')).toHaveTextContent(/requirements analysis/i);

    const detailedTab = screen.getByRole('tab', { name: /detailed explanation/i });
    fireEvent.click(detailedTab);
    expect(detailedTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('summary-content')).toHaveTextContent(/Page 12/i);
  });

  it('displays source reference badges on summary blocks', () => {
    renderStudyView(true);
    expect(screen.getAllByText(/Page 12/i).length).toBeGreaterThan(0);
  });

  it('displays the personal study copyright notice', () => {
    renderStudyView(true);
    expect(screen.getByText(/For personal study use only\./i)).toBeInTheDocument();
  });

  it('renders memory tricks cards (mnemonic, acronym, short story, visual cue)', () => {
    renderStudyView(true);
    expect(screen.getByText(/Mnemonic/i)).toBeInTheDocument();
    expect(screen.getByText(/Acronym/i)).toBeInTheDocument();
    expect(screen.getByText(/Short Story/i)).toBeInTheDocument();
    expect(screen.getByText(/Visual Cue/i)).toBeInTheDocument();
  });

  it('shows empty state when no document is loaded', () => {
    renderStudyView(false);
    expect(screen.getByText(/No document loaded/i)).toBeInTheDocument();
    expect(screen.queryByTestId('summary-content')).not.toBeInTheDocument();
  });
});
