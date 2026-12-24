import type { Response } from 'express';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  error: string | null;
}

export function sendSuccess<T>(res: Response, data: T, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
    error: null,
  } satisfies ApiResponse<T>);
}

export function sendError(res: Response, error: string, statusCode = 500) {
  return res.status(statusCode).json({
    success: false,
    data: null,
    error,
  } satisfies ApiResponse<null>);
}
