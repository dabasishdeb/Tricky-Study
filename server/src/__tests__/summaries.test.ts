import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app.js';
import { env } from '../config/env.js';

describe('P1.3 Summaries API', () => {
  beforeEach(() => {
    env.jwtSecret = 'test-secret-key';
  });

  it('GET /api/summaries rejects unauthenticated requests with 401', async () => {
    const app = createApp();
    const res = await request(app).get('/api/summaries');
    expect(res.status).toBe(401);
  });

  it('POST /api/summaries rejects missing fields with 400', async () => {
    const app = createApp();
    const token = jwt.sign({ userId: 'u-1' }, env.jwtSecret);
    const res = await request(app)
      .post('/api/summaries')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: '' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
