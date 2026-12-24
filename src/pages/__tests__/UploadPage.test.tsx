import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { UploadPage } from '../UploadPage';

vi.mock('tesseract.js', () => ({
  default: {
    recognize: vi.fn().mockResolvedValue({
      data: { text: 'সালোকসংশ্লেষণ অধ্যায় ১ ।\nপ্রথম লাইন' },
    }),
  },
}));

function renderUploadPage() {
  return render(
    <AppProvider>
      <UploadPage />
    </AppProvider>
  );
}

describe('UploadPage', () => {
  it('accepts a valid file and shows preview', () => {
    renderUploadPage();
    const input = screen.getByTestId('file-input') as HTMLInputElement;
    const validFile = new File(['print("Hello")'], 'notes.py', { type: 'text/x-python' });

    fireEvent.change(input, { target: { files: [validFile] } });
    expect(screen.getByText('notes.py')).toBeInTheDocument();
  });

  it('rejects an invalid file type with a clear error message', () => {
    renderUploadPage();
    const input = screen.getByTestId('file-input') as HTMLInputElement;
    const invalidFile = new File(['binary'], 'malware.exe', { type: 'application/x-msdownload' });

    fireEvent.change(input, { target: { files: [invalidFile] } });
    expect(screen.getByRole('alert')).toHaveTextContent(/unsupported file type/i);
  });

  it('rejects an oversized file (>10 MB) with a clear error message', () => {
    renderUploadPage();
    const input = screen.getByTestId('file-input') as HTMLInputElement;
    const oversizedFile = new File(['a'], 'huge.pdf', { type: 'application/pdf' });
    Object.defineProperty(oversizedFile, 'size', { value: 11 * 1024 * 1024 });

    fireEvent.change(input, { target: { files: [oversizedFile] } });
    expect(screen.getByRole('alert')).toHaveTextContent(/10 MB/i);
  });

  it('extracts Bangla text via OCR with post-fix normalization', async () => {
    renderUploadPage();
    const input = screen.getByTestId('file-input') as HTMLInputElement;
    const imageFile = new File(['img-bytes'], 'lecture.png', { type: 'image/png' });

    fireEvent.change(input, { target: { files: [imageFile] } });
    fireEvent.click(screen.getByRole('button', { name: /run ocr/i }));

    await waitFor(() => {
      expect(screen.getByTestId('ocr-result')).toHaveTextContent('সালোকসংশ্লেষণ অধ্যায় ১।');
    });
  });

  it('saves mode selection in state', () => {
    renderUploadPage();
    const mathTab = screen.getByRole('tab', { name: /math/i });
    fireEvent.click(mathTab);
    expect(mathTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('selected-mode')).toHaveTextContent(/math/i);
  });
});
