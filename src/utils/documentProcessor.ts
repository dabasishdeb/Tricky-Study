import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
import Tesseract from 'tesseract.js';

// Configure PDF.js worker via CDN matching installed version
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

export interface PageText {
  page: number;
  text: string;
}

export interface GeneratedFlashcard {
  id: string;
  q: string;
  a: string;
  page: number;
}

export interface GeneratedQuizQuestion {
  id: string;
  type: 'mcq' | 'short' | 'blank';
  topic: string;
  prompt: string;
  options?: string[];
  answer: string;
  explanation: string;
  source: string;
}

export interface PageBreakdown {
  page: number;
  summary: string;
  trick: string;
  realLifeExample: string;
}

export interface ProcessedDocument {
  title: string;
  fileName: string;
  pages: PageText[];
  rawText: string;
  gist: string;
  keyPoints: { text: string; page: number }[];
  detailed: string;
  keyTerms: string[];
  flashcards: GeneratedFlashcard[];
  quizQuestions: GeneratedQuizQuestion[];
  pageBreakdowns: PageBreakdown[];
}

export function postFixBanglaText(text: string): string {
  return text
    .normalize('NFC')
    .replace(/\u200B|\u200C|\u200D|\uFFFD|\u2261/g, '')
    .replace(/\s+([।,;:!?])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasGarbledBangla(text: string): boolean {
  if (/[\u2261\uFFFD]/.test(text)) return true;
  // Detect isolated matra/vowel sign followed by whitespace or another matra
  if (/[\u09BE-\u09CD]\s+[\u09BE-\u09CD]/.test(text)) return true;
  // Detect unusually high ratio of orphan Bangla matras
  const matras = (text.match(/[\u09BE-\u09CC]/g) || []).length;
  const chars = text.replace(/\s+/g, '').length;
  return chars > 20 && /[\u0980-\u09FF]/.test(text) && matras > chars * 0.42;
}

async function ocrPdfPage(page: pdfjsLib.PDFPageProxy): Promise<string> {
  const viewport = page.getViewport({ scale: 2.0 });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  await page.render({ canvasContext: ctx, viewport, canvas }).promise;
  const result = await Tesseract.recognize(canvas, 'ben+eng');
  return postFixBanglaText(result.data.text);
}

export async function extractPagesFromFile(file: File): Promise<PageText[]> {
  const ext = '.' + (file.name.split('.').pop()?.toLowerCase() || '');

  if (ext === '.pdf') {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    const pages: PageText[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      let text = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      if ((!text || text.length < 30 || hasGarbledBangla(text)) && typeof document !== 'undefined') {
        try {
          const ocrText = await ocrPdfPage(page);
          if (ocrText.length > 15) text = ocrText;
          else text = postFixBanglaText(text);
        } catch {
          text = postFixBanglaText(text);
        }
      } else {
        text = postFixBanglaText(text);
      }

      if (text) pages.push({ page: i, text });
    }
    return pages.length > 0 ? pages : [{ page: 1, text: `Uploaded PDF: ${file.name}` }];
  }

  if (ext === '.pptx') {
    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const slideNames = Object.keys(zip.files)
      .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
      .sort((a, b) => {
        const na = Number(a.match(/slide(\d+)\.xml/i)?.[1] || 0);
        const nb = Number(b.match(/slide(\d+)\.xml/i)?.[1] || 0);
        return na - nb;
      });

    const pages: PageText[] = [];
    for (let i = 0; i < slideNames.length; i++) {
      const xml = await zip.files[slideNames[i]].async('string');
      const text = (xml.match(/<a:t[^>]*>([^<]*)<\/a:t>/g) || [])
        .map((tag) => tag.replace(/<[^>]+>/g, ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (text) pages.push({ page: i + 1, text });
    }
    return pages.length > 0 ? pages : [{ page: 1, text: `Uploaded PPTX: ${file.name}` }];
  }

  if (file.type.startsWith('image/')) {
    const result = await Tesseract.recognize(file, 'eng+ben');
    const text = postFixBanglaText(result.data.text);
    return [
      {
        page: 1,
        text: text || `Image uploaded: ${file.name} (no readable text detected).`,
      },
    ];
  }

  const text = await file.text();
  return [{ page: 1, text: text.trim() || `Uploaded file: ${file.name}` }];
}

function cleanSlideNoise(text: string): string {
  return text
    .replace(/CSE\s*\d{4}\s*[:—–-][^•\n]+?(?=\s+[A-Z][a-z]+|\s+\d{1,3}$|$)/gi, '')
    .replace(/\b(?:SECTION|WEEK|CHAPTER|SLIDE)\s*\d+\s*[:—–-]?/gi, '')
    .replace(/\b(Primary Source|Bloom's)[^•.\n]+/gi, '')
    .replace(/\s+\d{1,3}$/, '')
    .replace(/[•●▪]/g, '. ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractSentences(pages: PageText[]): { text: string; page: number }[] {
  const results: { text: string; page: number }[] = [];
  for (const p of pages) {
    const cleaned = cleanSlideNoise(p.text);
    const parts = cleaned
      .split(/(?<=[.!?।])\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 25 && !/^(SECTION|SLIDE|PAGE)\s*\d*$/i.test(s));
    for (const s of parts) {
      results.push({ text: s, page: p.page });
    }
  }
  return results;
}

function extractKeyTerms(text: string): string[] {
  const words = text.match(/\b[A-Za-z\u0980-\u09FF]{5,}\b/g) || [];
  const stop = new Set([
    'which', 'their', 'there', 'these', 'those', 'about', 'would', 'could',
    'should', 'where', 'while', 'using', 'between', 'through', 'because',
  ]);
  const freq = new Map<string, number>();
  for (const w of words) {
    const lower = w.toLowerCase();
    if (stop.has(lower)) continue;
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word]) => word);
}

export function processDocument(fileName: string, pages: PageText[]): ProcessedDocument {
  const title = fileName.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
  const rawText = pages.map((p) => p.text).join('\n\n');
  const sentences = extractSentences(pages);
  const keyTerms = extractKeyTerms(rawText);

  const gist =
    sentences[0]?.text ||
    rawText.slice(0, 180) ||
    `Study summary for ${title}`;

  const keyPoints =
    sentences.length > 0
      ? sentences.slice(0, 5)
      : [{ text: rawText.slice(0, 200), page: 1 }];

  const detailed =
    sentences.length > 0
      ? sentences
          .slice(0, 6)
          .map((s, idx) => `Topic ${idx + 1} (Page ${s.page}): ${s.text}`)
          .join('\n\n')
      : rawText.slice(0, 1000);

  const flashcards: GeneratedFlashcard[] = keyPoints.slice(0, 4).map((kp, idx) => {
    const term = keyTerms[idx] || title;
    return {
      id: `fc-${idx + 1}`,
      q: `What does "${title}" state about ${term}?`,
      a: kp.text,
      page: kp.page,
    };
  });

  const quizQuestions: GeneratedQuizQuestion[] = keyPoints.slice(0, 3).map((kp, idx) => {
    const answerTerm = keyTerms[idx] || kp.text.split(/\s+/)[0] || 'concept';
    const cleanSnippet = kp.text.replace(/\s+/g, ' ').slice(0, 110);

    if (idx === 0) {
      const distractors = keyTerms.filter((t) => t !== answerTerm).slice(0, 3);
      while (distractors.length < 3) distractors.push(`Concept ${distractors.length + 2}`);
      const options = [answerTerm, ...distractors].sort();
      return {
        id: `q-${idx + 1}`,
        type: 'mcq',
        topic: answerTerm,
        prompt: `In ${title}, which key concept is directly described by: "${cleanSnippet}"?`,
        options,
        answer: answerTerm,
        explanation: kp.text,
        source: `Page ${kp.page}`,
      };
    }
    if (idx === 1) {
      return {
        id: `q-${idx + 1}`,
        type: 'short',
        topic: answerTerm,
        prompt: `Which core term in ${title} applies to: "${cleanSnippet}"?`,
        answer: answerTerm,
        explanation: kp.text,
        source: `Page ${kp.page}`,
      };
    }
    const blanked = kp.text.replace(new RegExp(`\\b${answerTerm}\\b`, 'i'), '______');
    return {
      id: `q-${idx + 1}`,
      type: 'blank',
      topic: answerTerm,
      prompt:
        blanked === kp.text
          ? `Complete the statement (${title}): ______ is a key concept in "${cleanSnippet}".`
          : blanked,
      answer: answerTerm,
      explanation: kp.text,
      source: `Page ${kp.page}`,
    };
  });

  const pageBreakdowns: PageBreakdown[] = pages.map((p) => {
    // Remove trailing slide numbers and repetitive course-code footers
    const cleaned = p.text
      .replace(/\s+\d{1,3}$/, '')
      .replace(/[•●▪]/g, '. ')
      .replace(/\s+/g, ' ')
      .trim();

    const sentences = cleaned
      .split(/(?<=[.!?।])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 18);

    const summary =
      sentences.slice(0, 2).join(' • ') || cleaned.slice(0, 220);

    const pageTerms = extractKeyTerms(cleaned);
    const mainTerm = pageTerms[0] || title;
    const secondTerm = pageTerms[1] || 'core rule';

    return {
      page: p.page,
      summary,
      trick: `Anchor "${mainTerm}" with "${secondTerm}" — recall how ${mainTerm} leads to the result on Page ${p.page}.`,
      realLifeExample: `Think of "${mainTerm}" like a real-world checklist: just as you check clues before making a decision, ${mainTerm} helps verify the right outcome.`,
    };
  });

  return {
    title,
    fileName,
    pages,
    rawText,
    gist,
    keyPoints,
    detailed,
    keyTerms,
    flashcards,
    quizQuestions,
    pageBreakdowns,
  };
}

export function answerFromDocument(doc: ProcessedDocument, question: string): { text: string; source: string } {
  const qWords = question
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 3);

  let bestPage = doc.pages[0]?.page || 1;
  let bestSentence = doc.gist;
  let bestScore = -1;

  for (const kp of extractSentences(doc.pages)) {
    const lower = kp.text.toLowerCase();
    const score = qWords.reduce((acc, w) => acc + (lower.includes(w) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      bestSentence = kp.text;
      bestPage = kp.page;
    }
  }

  return {
    text: bestSentence,
    source: `Page ${bestPage}`,
  };
}
