import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { ExportPage } from '../ExportPage';
import * as exportUtils from '../../utils/exportUtils';

function renderExportPage() {
  return render(
    <AppProvider>
      <ExportPage />
    </AppProvider>
  );
}

describe('ExportPage', () => {
  it('downloads CSV file and shows success toast', () => {
    const downloadSpy = vi.spyOn(exportUtils, 'downloadTextFile').mockImplementation(() => {});
    renderExportPage();

    fireEvent.click(screen.getByRole('button', { name: /Download CSV/i }));

    expect(downloadSpy).toHaveBeenCalledWith(
      'studymate-flashcards.csv',
      expect.stringContaining('front,back,tags'),
      'text/csv;charset=utf-8;'
    );
    expect(screen.getByRole('status')).toHaveTextContent(/CSV exported/i);
    downloadSpy.mockRestore();
  });

  it('downloads PDF file and shows success toast', () => {
    const pdfSpy = vi.spyOn(exportUtils, 'downloadSummaryPDF').mockImplementation(() => {});
    renderExportPage();

    fireEvent.click(screen.getByRole('button', { name: /Download PDF/i }));

    expect(pdfSpy).toHaveBeenCalledWith(
      'studymate-summary.pdf',
      expect.stringContaining('Photosynthesis'),
      expect.any(String)
    );
    expect(screen.getByRole('status')).toHaveTextContent(/PDF exported/i);
    pdfSpy.mockRestore();
  });
});
