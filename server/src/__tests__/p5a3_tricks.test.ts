import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app.js';
import { env } from '../config/env.js';
import { detectLanguage, validateTrickOutput } from '../routes/tricks.js';

describe('P5a-3: Memory Tricks API', () => {
  beforeEach(() => {
    env.jwtSecret = 'test-secret-key';
  });

  it('detectLanguage and validateTrickOutput enforce Bangla/English script check', () => {
    expect(detectLanguage('সালোকসংশ্লেষণ')).toBe('bn');
    expect(detectLanguage('Propositional Logic')).toBe('en');

    expect(validateTrickOutput({ content: 'English only' }, 'bn').valid).toBe(false);
    expect(validateTrickOutput({ content: 'বাংলা কৌশল' }, 'bn').valid).toBe(true);
  });

  it('POST /api/tricks/generate rejects missing fields with 400', async () => {
    const app = createApp();
    const token = jwt.sign({ userId: 'u-1' }, env.jwtSecret);
    const res = await request(app)
      .post('/api/tricks/generate')
      .set('Authorization', `Bearer ${token}`)
      .send({ flashcardId: '' });
    expect(res.status).toBe(400);
  });

  it('GET /api/tricks/stats rejects unauthenticated requests with 401', async () => {
    const app = createApp();
    const res = await request(app).get('/api/tricks/stats');
    expect(res.status).toBe(401);
  });
});
