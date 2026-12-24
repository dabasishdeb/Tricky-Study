import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app.js';
import { env } from '../config/env.js';
import { buildDockerArgs } from '../services/dockerSandbox.js';
import { buildPythonTraceScript, formatUnsupportedTrace } from '../services/pythonTracer.js';
import { verifyMathAnswer } from '../services/mathVerifier.js';

describe('P5b: Verified Code & Math', () => {
  beforeEach(() => {
    env.jwtSecret = 'test-secret-key';
  });

  it('P5b-1: buildDockerArgs enforces no network, read-only fs, non-root, and 128m memory', () => {
    const args = buildDockerArgs({ image: 'python:3.11-alpine', cmd: ['python', '-c', 'print(1)'] });
    expect(args).toContain('--network=none');
    expect(args).toContain('--read-only');
    expect(args).toContain('65534:65534');
    expect(args).toContain('--memory=128m');
  });

  it('P5b-2: Python trace script uses sys.settrace; unsupported languages return notice & no rows', async () => {
    const script = buildPythonTraceScript('x = 1\ny = x + 2');
    expect(script).toContain('sys.settrace');

    const unsupported = formatUnsupportedTrace('cpp');
    expect(unsupported.traceAvailable).toBe(false);
    expect(unsupported.notice).toBe('Trace not available for this language yet');
    expect(unsupported.rows).toEqual([]);

    const app = createApp();
    const token = jwt.sign({ userId: 'u-1' }, env.jwtSecret);
    const res = await request(app)
      .post('/api/code/trace')
      .set('Authorization', `Bearer ${token}`)
      .send({ language: 'javascript', sourceCode: 'let x = 1;' });
    expect(res.status).toBe(200);
    expect(res.body.data.notice).toBe('Trace not available for this language yet');
    expect(res.body.data.rows).toEqual([]);
  });

  it('P5b-4: verifyMathAnswer returns Verified, Mismatch, and Not verified accurately', () => {
    const eqOk = verifyMathAnswer('2x + 4 = 10', '3');
    expect(eqOk.badge).toBe('Verified by solver');

    const derivOk = verifyMathAnswer('d/dx (3x^2)', '6x');
    expect(derivOk.badge).toBe('Verified by solver');

    const mismatch = verifyMathAnswer('2x + 4 = 10', '99');
    expect(mismatch.badge).toBe('Mismatch: check carefully');
    expect(mismatch.solverAnswer).toBe('3');
    expect(mismatch.proposedAnswer).toBe('99');

    const wordProb = verifyMathAnswer('A train leaves Dhaka at 8am...', '10');
    expect(wordProb.badge).toBe('Not verified');
  });
});
