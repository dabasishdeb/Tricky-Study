import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app.js';
import { env } from '../config/env.js';
import { retrieveGroundedAnswer } from '../routes/chat.js';

describe('P4 Tools: Dashboard, Doc Chat (RAG) & Export', () => {
  beforeEach(() => {
    env.jwtSecret = 'test-secret-key';
  });

  it('retrieveGroundedAnswer cites page when found and says "Not found in your document." otherwise', () => {
    const pages = [
      { page: 7, text: 'Propositional logic uses truth tables and inference rules.' },
    ];
    const hit = retrieveGroundedAnswer(pages, 'What does propositional logic use?');
    expect(hit.answer).toContain('truth tables');
    expect(hit.source).toBe('Page 7');

    const miss = retrieveGroundedAnswer(pages, 'Explain quantum entanglement');
    expect(miss.answer).toBe('Not found in your document.');
    expect(miss.source).toBeNull();
  });

  it('POST /api/chat/ask returns grounded response with source', async () => {
    const app = createApp();
    const token = jwt.sign({ userId: 'u-1' }, env.jwtSecret);
    const res = await request(app)
      .post('/api/chat/ask')
      .set('Authorization', `Bearer ${token}`)
      .send({
        question: 'What is Wumpus World?',
        pages: [{ page: 12, text: 'Wumpus World is a classic AI environment with pits and breeze rules.' }],
      });
    expect(res.status).toBe(200);
    expect(res.body.data.source).toBe('Page 12');
  });

  it('GET /api/dashboard and /api/export/flashcards.csv reject unauthenticated requests with 401', async () => {
    const app = createApp();
    expect((await request(app).get('/api/dashboard')).status).toBe(401);
    expect((await request(app).get('/api/export/flashcards.csv')).status).toBe(401);
  });
});
