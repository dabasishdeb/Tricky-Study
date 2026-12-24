import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app.js';
import { env } from '../config/env.js';

describe('P1.1 Auth: JWT & Protected Routes', () => {
  beforeEach(() => {
    env.jwtSecret = 'test-secret-key';
  });

  it('POST /api/auth/signup rejects invalid input with 400', async () => {
    const app = createApp();
    const res = await request(app).post('/api/auth/signup').send({ name: '', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/auth/me rejects missing token with 401', async () => {
    const app = createApp();
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/missing token/i);
  });

  it('GET /api/auth/me rejects invalid token with 401', async () => {
    const app = createApp();
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(res.status).toBe(401);
  });

  it('sign & verify JWT round-trip succeeds', () => {
    const token = jwt.sign({ userId: 'u-1' }, env.jwtSecret, { expiresIn: '1h' });
    const decoded = jwt.verify(token, env.jwtSecret) as { userId: string };
    expect(decoded.userId).toBe('u-1');
  });
});
