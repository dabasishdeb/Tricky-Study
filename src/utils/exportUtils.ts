import { jsPDF } from 'jspdf';

export interface ExportFlashcard {
  front: string;
  back: string;
  tags: string;
}

function escapeCsvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export function generateAnkiCSV(cards: ExportFlashcard[]): string {
  const header = 'front,back,tags';
  const rows = cards.map(
    (c) => `${escapeCsvCell(c.front)},${escapeCsvCell(c.back)},${escapeCsvCell(c.tags)}`
  );
  return [header, ...rows].join('\n');
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function createSummaryPDFDoc(title: string, summaryText: string): jsPDF {
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text(title, 14, 22);
  doc.setFontSize(12);
  const lines = doc.splitTextToSize(summaryText, 180);
  doc.text(lines, 14, 34);
  return doc;
}

export function downloadSummaryPDF(
  filename: string,
  title: string,
  summaryText: string
): void {
  const doc = createSummaryPDFDoc(title, summaryText);
  doc.save(filename);
}
