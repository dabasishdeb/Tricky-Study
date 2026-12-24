import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getPool } from '../db/pool.js';
import { env } from '../config/env.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export const authRouter = Router();

authRouter.post('/auth/signup', async (req, res) => {
  if (!env.jwtSecret) {
    return sendError(res, 'Setup error: JWT_SECRET is not configured', 500);
  }
  const { name, phone, email, password } = req.body || {};
  const identifier = (phone || email || '').trim().toLowerCase();
  if (!name?.trim() || !identifier || !password || String(password).length < 6) {
    return sendError(res, 'Invalid input: name, phone/email, and password (min 6 chars) required', 400);
  }

  try {
    const pool = getPool();
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [identifier]);
    if (existing.rows.length > 0) {
      return sendError(res, 'Account already exists', 409);
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const { rows } = await pool.query(
      'INSERT INTO users (email, password_hash, full_name) VALUES ($1, $2, $3) RETURNING id, email, full_name, preferred_lang',
      [identifier, passwordHash, name.trim()]
    );
    const user = rows[0];
    const token = jwt.sign({ userId: user.id }, env.jwtSecret, { expiresIn: '7d' });
    return sendSuccess(res, { token, user }, 201);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});

authRouter.post('/auth/login', async (req, res) => {
  if (!env.jwtSecret) {
    return sendError(res, 'Setup error: JWT_SECRET is not configured', 500);
  }
  const { phone, email, password } = req.body || {};
  const identifier = (phone || email || '').trim().toLowerCase();
  if (!identifier || !password) {
    return sendError(res, 'Invalid input: phone/email and password required', 400);
  }

  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'SELECT id, email, full_name, password_hash, preferred_lang FROM users WHERE email = $1',
      [identifier]
    );
    if (rows.length === 0 || !rows[0].password_hash) {
      return sendError(res, 'Invalid credentials', 401);
    }
    const valid = await bcrypt.compare(String(password), rows[0].password_hash);
    if (!valid) {
      return sendError(res, 'Invalid credentials', 401);
    }
    const user = {
      id: rows[0].id,
      email: rows[0].email,
      full_name: rows[0].full_name,
      preferred_lang: rows[0].preferred_lang,
    };
    const token = jwt.sign({ userId: user.id }, env.jwtSecret, { expiresIn: '7d' });
    return sendSuccess(res, { token, user });
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});

authRouter.get('/auth/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'SELECT id, email, full_name, preferred_lang FROM users WHERE id = $1',
      [req.userId]
    );
    if (rows.length === 0) return sendError(res, 'User not found', 404);
    return sendSuccess(res, rows[0]);
  } catch (err) {
    return sendError(res, err instanceof Error ? err.message : 'Database error', 500);
  }
});
