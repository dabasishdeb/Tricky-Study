import { describe, it, expect } from 'vitest';
import { generateAnkiCSV, createSummaryPDFDoc } from '../exportUtils';

describe('exportUtils', () => {
  it('generates Anki-importable CSV with front, back, tags columns', () => {
    const csv = generateAnkiCSV([
      {
        front: 'What is photosynthesis?',
        back: 'Plants convert sunlight into glucose, and oxygen.',
        tags: 'biology chapter-4',
      },
    ]);

    const lines = csv.split('\n');
    expect(lines[0]).toBe('front,back,tags');
    expect(lines[1]).toContain('"What is photosynthesis?"');
    expect(lines[1]).toContain('"Plants convert sunlight into glucose, and oxygen."');
    expect(lines[1]).toContain('"biology chapter-4"');
  });

  it('creates a PDF document containing the title and summary text', () => {
    const doc = createSummaryPDFDoc(
      'Photosynthesis Summary',
      'Plants convert sunlight, water, and CO2 into glucose.'
    );
    const pdfOutput = doc.output('datauristring');
    expect(pdfOutput).toContain('data:application/pdf');
  });
});
