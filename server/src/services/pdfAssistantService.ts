import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';

export type OutputLang = 'bn' | 'en';
export type DocTypeMode = 'auto' | 'slides' | 'document';

export interface SlideExplanation {
  index: number;
  pageRange: string;
  title: string;
  explanation: string;
  realLifeExample: string;
  visualsAndFormulas?: string;
}

export interface ImportantTopic {
  topic: string;
  priority: 'Must' | 'Should' | 'Good to know';
  reason: string;
  pages: string;
}

export interface PdfAnalysisResult {
  fileHash: string;
  fileName: string;
  fileUri: string;
  mimeType: string;
  totalPages: number;
  detectedType: 'slides' | 'document';
  outputLang: OutputLang;
  overallSummary: string;
  sections: SlideExplanation[];
  importantTopics: ImportantTopic[];
  completedBatches: number;
  totalBatches: number;
  modelUsed: string;
  cached: boolean;
  updatedAt: string;
}

const CACHE_DIR = path.resolve(process.cwd(), '.cache', 'pdf-assistant');
const BATCH_SIZE = 10;

function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

function getCachePath(key: string) {
  ensureCacheDir();
  return path.join(CACHE_DIR, `${key}.json`);
}

export function resolveOutputLanguage(toggleLang: OutputLang, userText?: string): OutputLang {
  if (!userText || !userText.trim()) return toggleLang;
  const text = userText.toLowerCase();
  if (/in\s+english|english\s+e|ingreji|ইংরেজি/.test(text)) return 'en';
  if (/in\s+bangla|in\s+bengali|bangla\s*y|bangla\s+te|বাংলা/.test(text)) return 'bn';
  // Detect Bangla script
  if (/[\u0980-\u09FF]/.test(text)) return 'bn';
  // Detect common Banglish words -> answer in Bangla
  const banglishPattern =
    /\b(eta|eita|ota|ki|kivabe|keno|bujhao|bujhai|sohoj|amar|amake|korbo|koro|porbo|bolo|bolen|banglay|bangla|nai|ache|hobe|ta|gula|er|jonno|sob|aro|ektu)\b/i;
  if (banglishPattern.test(text)) return 'bn';
  return toggleLang;
}

function getClient(): GoogleGenAI {
  if (!env.geminiApiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server/.env');
  }
  return new GoogleGenAI({ apiKey: env.geminiApiKey });
}

async function generateWithRetryAndFallback(
  ai: GoogleGenAI,
  contents: unknown[],
  systemInstruction: string
): Promise<{ text: string; modelUsed: string }> {
  const models = [env.geminiModel, env.geminiFallback].filter(Boolean);
  let lastError: unknown;

  for (const model of models) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await Promise.race([
          ai.models.generateContent({
            model,
            contents: contents as any,
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
            },
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error(`Request timed out after 30s on ${model}`)), 30000)
          ),
        ]);
        const text = res.text || '';
        if (!text) throw new Error(`Empty response from ${model}`);
        return { text, modelUsed: model };
      } catch (err: any) {
        lastError = err;
        const msg = String(err?.message || err);
        const isRateLimit = err?.status === 429 || /429|quota|rate limit/i.test(msg);
        if (isRateLimit && attempt < 2) {
          await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
          continue;
        }
        break;
      }
    }
  }

  const msg = String((lastError as any)?.message || lastError);
  if (/429|quota|rate limit/i.test(msg)) {
    throw new Error('Gemini free-tier quota is temporarily exhausted on both primary and fallback models. Please try again shortly.');
  }
  throw lastError instanceof Error ? lastError : new Error(msg);
}

export function getCachedJob(jobId: string): PdfAnalysisResult | null {
  const p = getCachePath(jobId);
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8')) as PdfAnalysisResult;
  } catch {
    return null;
  }
}

export async function analyzePdfFile(opts: {
  filePath: string;
  originalName: string;
  mimeType: string;
  totalPages: number;
  toggleLang: OutputLang;
  userPrompt?: string;
  docTypeMode: DocTypeMode;
}): Promise<PdfAnalysisResult> {
  const buffer = fs.readFileSync(opts.filePath);
  const fileHash = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 24);
  const outputLang = resolveOutputLanguage(opts.toggleLang, opts.userPrompt);
  const cacheKey = `${fileHash}_${outputLang}_${opts.docTypeMode}`;
  const cacheFile = getCachePath(cacheKey);

  const existing = getCachedJob(cacheKey);
  if (existing && existing.completedBatches >= existing.totalBatches) {
    return { ...existing, cached: true };
  }

  const ai = getClient();
  let fileUri = existing?.fileUri || '';
  if (!fileUri) {
    const uploaded = await ai.files.upload({
      file: opts.filePath,
      config: { mimeType: opts.mimeType || 'application/pdf', displayName: opts.originalName },
    });
    fileUri = uploaded.uri || '';
    if (!fileUri) throw new Error('Gemini Files API did not return a file URI.');
  }

  const totalPages = Math.max(1, Math.min(1000, opts.totalPages || 1));
  const totalBatches = Math.ceil(totalPages / BATCH_SIZE);
  const langLabel = outputLang === 'bn' ? 'natural, clear Bangla (বাংলা)' : 'clear, beginner-friendly English';

  const result: PdfAnalysisResult = existing || {
    fileHash,
    fileName: opts.originalName,
    fileUri,
    mimeType: opts.mimeType || 'application/pdf',
    totalPages,
    detectedType: opts.docTypeMode === 'auto' ? 'slides' : opts.docTypeMode,
    outputLang,
    overallSummary: '',
    sections: [],
    importantTopics: [],
    completedBatches: 0,
    totalBatches,
    modelUsed: env.geminiModel,
    cached: false,
    updatedAt: new Date().toISOString(),
  };

  for (let batch = result.completedBatches; batch < totalBatches; batch++) {
    const startPage = batch * BATCH_SIZE + 1;
    const endPage = Math.min(totalPages, (batch + 1) * BATCH_SIZE);

    const prompt = `Analyze pages ${startPage} to ${endPage} of the attached PDF.
Output language: ${langLabel}. Keep necessary technical terms in English.
Document mode: ${opts.docTypeMode === 'auto' ? 'auto-detect whether it is slides or a document' : opts.docTypeMode}.
User extra instruction (if any): ${opts.userPrompt || 'None'}

For EVERY slide (or document section) in pages ${startPage}-${endPage}, explain:
- title
- clear, complete beginner-friendly explanation
- relatable real-life example
- visualsAndFormulas (explain any diagrams, tables, formulas, or code present)

${batch === 0 ? 'Also provide "detectedType" ("slides" or "document") and a short "overallSummary".' : ''}
${batch === totalBatches - 1 ? 'Also provide "importantTopics": array of { "topic", "priority": "Must" | "Should" | "Good to know", "reason" (one line), "pages" }.' : ''}

Return strictly valid JSON:
{
  "detectedType": "slides" | "document",
  "overallSummary": "string (only required on first batch)",
  "sections": [{"index": 1, "pageRange": "${startPage}", "title": "string", "explanation": "string", "realLifeExample": "string", "visualsAndFormulas": "string"}],
  "importantTopics": [{"topic": "string", "priority": "Must", "reason": "string", "pages": "1-3"}]
}`;

    const systemInstruction =
      'You are an accurate PDF study assistant. Ground every statement ONLY in the attached PDF. Never invent facts. Understand Bangla, English, and Banglish.';

    const { text, modelUsed } = await generateWithRetryAndFallback(
      ai,
      [{ fileData: { fileUri, mimeType: result.mimeType } }, { text: prompt }],
      systemInstruction
    );

    const parsed = JSON.parse(text) as {
      detectedType?: 'slides' | 'document';
      overallSummary?: string;
      sections?: SlideExplanation[];
      importantTopics?: ImportantTopic[];
    };

    if (batch === 0) {
      if (opts.docTypeMode === 'auto' && parsed.detectedType) {
        result.detectedType = parsed.detectedType;
      }
      if (parsed.overallSummary) result.overallSummary = parsed.overallSummary;
    }
    if (Array.isArray(parsed.sections)) {
      result.sections.push(...parsed.sections);
    }
    if (Array.isArray(parsed.importantTopics) && parsed.importantTopics.length > 0) {
      result.importantTopics = parsed.importantTopics;
    }

    result.completedBatches = batch + 1;
    result.modelUsed = modelUsed;
    result.updatedAt = new Date().toISOString();
    fs.writeFileSync(cacheFile, JSON.stringify(result, null, 2), 'utf8');
  }

  return result;
}

export async function answerPdfQuestion(opts: {
  fileUri: string;
  mimeType: string;
  question: string;
  toggleLang: OutputLang;
}): Promise<{ answer: string; pages: string; modelUsed: string }> {
  const outputLang = resolveOutputLanguage(opts.toggleLang, opts.question);
  const langLabel = outputLang === 'bn' ? 'natural Bangla (বাংলা)' : 'clear English';
  const ai = getClient();

  const prompt = `Answer the user's question using ONLY the attached PDF.
Cite exact page numbers in "pages".
If the answer is not in the PDF, say so clearly in ${langLabel}.
Keep necessary technical terms in English.
Question: ${opts.question}

Return ONLY valid JSON:
{"answer":"string","pages":"string (e.g. 3, 5-6 or Not found)"}`;

  const { text, modelUsed } = await generateWithRetryAndFallback(
    ai,
    [{ fileData: { fileUri: opts.fileUri, mimeType: opts.mimeType || 'application/pdf' } }, { text: prompt }],
    'Answer strictly from the attached PDF. Never guess or hallucinate facts.'
  );

  const parsed = JSON.parse(text) as { answer?: string; pages?: string };
  return {
    answer: parsed.answer || '',
    pages: parsed.pages || 'Not found',
    modelUsed,
  };
}
