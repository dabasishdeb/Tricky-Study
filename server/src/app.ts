import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { requestLogger } from './middleware/logger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { healthRouter } from './routes/health.js';
import { authRouter } from './routes/auth.js';
import { summariesRouter } from './routes/summaries.js';
import { flashcardsRouter } from './routes/flashcards.js';
import { quizzesRouter } from './routes/quizzes.js';
import { mathRouter } from './routes/math.js';
import { codeRouter } from './routes/code.js';
import { feynmanRouter } from './routes/feynman.js';
import { dashboardRouter } from './routes/dashboard.js';
import { chatRouter } from './routes/chat.js';
import { exportRouter } from './routes/export.js';
import { privacyRouter } from './routes/privacy.js';
import { tricksRouter } from './routes/tricks.js';
import { plannerRouter } from './routes/planner.js';
import { pdfAssistantRouter } from './routes/pdfAssistant.js';

export function createApp() {
  const app = express();

  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json({ limit: '2mb' }));
  app.use(requestLogger);

  app.use('/api', healthRouter);
  app.use('/api', authRouter);
  app.use('/api', summariesRouter);
  app.use('/api', flashcardsRouter);
  app.use('/api', quizzesRouter);
  app.use('/api', mathRouter);
  app.use('/api', codeRouter);
  app.use('/api', feynmanRouter);
  app.use('/api', dashboardRouter);
  app.use('/api', chatRouter);
  app.use('/api', exportRouter);
  app.use('/api', privacyRouter);
  app.use('/api', tricksRouter);
  app.use('/api', plannerRouter);
  app.use('/api', pdfAssistantRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
