import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import {
  analyzePdfFile,
  answerPdfQuestion,
  getCachedJob,
  type DocTypeMode,
  type OutputLang,
} from '../services/pdfAssistantService.js';

const UPLOAD_DIR = path.resolve(process.cwd(), '.cache', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const upload = multer({
  dest: UPLOAD_DIR,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB limit
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed.'));
    }
  },
});

export const pdfAssistantRouter = Router();

pdfAssistantRouter.post('/pdf-assistant/analyze', upload.single('file'), async (req, res) => {
  const file = req.file;
  if (!file) {
    return sendError(res, 'PDF file is required.', 400);
  }

  const totalPages = Number(req.body.totalPages || 1);
  if (!Number.isFinite(totalPages) || totalPages < 1 || totalPages > 1000) {
    fs.unlink(file.path, () => {});
    return sendError(res, 'PDF must be between 1 and 1000 pages.', 400);
  }

  const toggleLang: OutputLang = req.body.lang === 'en' ? 'en' : 'bn';
  const docTypeMode: DocTypeMode =
    req.body.docType === 'slides' || req.body.docType === 'document' ? req.body.docType : 'auto';
  const userPrompt = typeof req.body.prompt === 'string' ? req.body.prompt : '';

  try {
    const result = await analyzePdfFile({
      filePath: file.path,
      originalName: file.originalname,
      mimeType: file.mimetype || 'application/pdf',
      totalPages,
      toggleLang,
      userPrompt,
      docTypeMode,
    });
    return sendSuccess(res, result);
  } catch (err: any) {
    return sendError(res, err?.message || 'Failed to analyze PDF.', 500);
  } finally {
    fs.unlink(file.path, () => {});
  }
});

pdfAssistantRouter.get('/pdf-assistant/status/:jobId', (req, res) => {
  const job = getCachedJob(req.params.jobId);
  if (!job) return sendError(res, 'Job not found.', 404);
  return sendSuccess(res, job);
});

pdfAssistantRouter.post('/pdf-assistant/qa', async (req, res) => {
  const { fileUri, mimeType, question, lang } = req.body || {};
  if (!fileUri || !question || typeof question !== 'string') {
    return sendError(res, 'fileUri and question are required.', 400);
  }
  const toggleLang: OutputLang = lang === 'en' ? 'en' : 'bn';
  try {
    const answer = await answerPdfQuestion({
      fileUri,
      mimeType: mimeType || 'application/pdf',
      question,
      toggleLang,
    });
    return sendSuccess(res, answer);
  } catch (err: any) {
    return sendError(res, err?.message || 'Failed to answer question.', 500);
  }
});
