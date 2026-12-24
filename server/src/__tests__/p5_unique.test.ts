import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app.js';
import { env } from '../config/env.js';

describe('P5 Unique: Mistake Loop & Privacy Dashboard', () => {
  beforeEach(() => {
    env.jwtSecret = 'test-secret-key';
  });

  it('POST /api/flashcards/from-mistakes rejects empty mistakes with 400', async () => {
    const app = createApp();
    const token = jwt.sign({ userId: 'u-1' }, env.jwtSecret);
    const res = await request(app)
      .post('/api/flashcards/from-mistakes')
      .set('Authorization', `Bearer ${token}`)
      .send({ mistakes: [] });
    expect(res.status).toBe(400);
  });

  it('GET /api/privacy/summary rejects unauthenticated requests with 401', async () => {
    const app = createApp();
    const res = await request(app).get('/api/privacy/summary');
    expect(res.status).toBe(401);
  });

  it('DELETE /api/privacy/account requires { confirm: true }', async () => {
    const app = createApp();
    const token = jwt.sign({ userId: 'u-1' }, env.jwtSecret);
    const res = await request(app)
      .delete('/api/privacy/account')
      .set('Authorization', `Bearer ${token}`)
      .send({ confirm: false });
    expect(res.status).toBe(400);
  });
});
