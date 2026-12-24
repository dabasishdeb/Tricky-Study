import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { generateSchedule, rescheduleMissedTasks } from '../services/plannerService.js';

describe('Feature 1: Study Planner', () => {
  it('generateSchedule creates tasks from today until examDate', () => {
    const tasks = generateSchedule({
      subject: 'ISD',
      examDate: '2026-12-13',
      dailyHours: 2,
      today: '2026-12-10',
    });
    expect(tasks).toHaveLength(3);
    expect(tasks[0].scheduled_date).toBe('2026-12-10');
    expect(tasks[0].task_title).toContain('ISD');
  });

  it('rescheduleMissedTasks moves incomplete past tasks to today+', () => {
    const updated = rescheduleMissedTasks(
      [
        { id: '1', scheduled_date: '2026-12-08', done: false },
        { id: '2', scheduled_date: '2026-12-09', done: true },
      ],
      '2026-12-10'
    );
    expect(updated[0].scheduled_date).toBe('2026-12-10');
    expect(updated[1].scheduled_date).toBe('2026-12-09');
  });

  it('GET /api/planner rejects unauthenticated requests with 401', async () => {
    const app = createApp();
    const res = await request(app).get('/api/planner');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/planner/generate validates input and returns 400 on missing fields', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/planner/generate')
      .set('x-user-id', 'user-123')
      .send({ subject: '' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
