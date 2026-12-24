import { Router } from 'express';
import { sendSuccess } from '../utils/apiResponse.js';

export const healthRouter = Router();

healthRouter.get('/health', (_req, res) => {
  return sendSuccess(res, {
    status: 'ok',
    service: 'studymate-api',
    timestamp: new Date().toISOString(),
  });
});
