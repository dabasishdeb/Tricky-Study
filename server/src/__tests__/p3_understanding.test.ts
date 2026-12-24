import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app.js';
import { env } from '../config/env.js';
import { runJsInSandbox } from '../services/codeSandbox.js';
import { solveMathExpression } from '../routes/math.js';
import { evaluateFeynman } from '../routes/feynman.js';

describe('P3 Understanding: Math, Code Sandbox & Feynman', () => {
  beforeEach(() => {
    env.jwtSecret = 'test-secret-key';
  });

  it('solveMathExpression computes real percentage discount', () => {
    const res = solveMathExpression('20% discount on 500');
    expect(res.answer).toBe('400');
    expect(res.steps).toHaveLength(3);
  });

  it('runJsInSandbox executes valid code and times out on infinite loop', () => {
    const ok = runJsInSandbox('let s = 0; for (let i = 1; i <= 4; i++) { if (i % 2 === 0) s += i; } console.log(s); s;', 300);
    expect(ok.timedOut).toBe(false);
    expect(ok.stdout).toEqual(['6']);
    expect(ok.returnValue).toBe('6');

    const loop = runJsInSandbox('while (true) {}', 100);
    expect(loop.timedOut).toBe(true);
    expect(loop.error).toMatch(/timed out/i);
  });

  it('POST /api/code/run returns 408 on infinite-loop code', async () => {
    const app = createApp();
    const token = jwt.sign({ userId: 'u-1' }, env.jwtSecret);
    const res = await request(app)
      .post('/api/code/run')
      .set('Authorization', `Bearer ${token}`)
      .send({ language: 'javascript', sourceCode: 'while (true) {}' });
    expect(res.status).toBe(408);
    expect(res.body.success).toBe(false);
  });

  it('evaluateFeynman scores explanation and lists missing key terms', () => {
    const res = evaluateFeynman('Propositional logic uses truth tables.', ['Propositional', 'Quantifiers']);
    expect(res.score).toBe(50);
    expect(res.missing).toEqual(['Quantifiers']);
  });
});
