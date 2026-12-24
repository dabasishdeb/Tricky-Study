import { describe, it, expect, vi } from 'vitest';
import { getInitialMigrationSql, runMigrations } from '../migrate.js';

describe('Module 2: Database Schema & Migrations', () => {
  const sql = getInitialMigrationSql();

  it('defines all 8 required tables', () => {
    const requiredTables = [
      'users',
      'documents',
      'summaries',
      'flashcards',
      'flashcard_reviews',
      'quiz_attempts',
      'math_sessions',
      'code_sessions',
    ];

    for (const table of requiredTables) {
      expect(sql).toMatch(new RegExp(`CREATE TABLE IF NOT EXISTS ${table}\\b`, 'i'));
    }
  });

  it('defines user_id indexes on all user-owned tables', () => {
    const indexedTables = [
      'documents',
      'summaries',
      'flashcards',
      'flashcard_reviews',
      'quiz_attempts',
      'math_sessions',
      'code_sessions',
    ];

    for (const table of indexedTables) {
      expect(sql).toMatch(
        new RegExp(`CREATE INDEX IF NOT EXISTS idx_${table}_user_id ON ${table}\\(user_id\\)`, 'i')
      );
    }
  });

  it('does not store raw copyrighted full text in documents table', () => {
    const docsMatch = sql.match(/CREATE TABLE IF NOT EXISTS documents\s*\(([\s\S]*?)\);/i);
    expect(docsMatch).not.toBeNull();
    const docsBody = docsMatch![1];
    expect(docsBody).not.toMatch(/\braw_text\b|\bfull_text\b/i);
  });

  it('runs migrations cleanly against a queryable database client', async () => {
    const mockDb = { query: vi.fn().mockResolvedValue({ rows: [] }) };
    await runMigrations(mockDb);
    expect(mockDb.query).toHaveBeenCalledTimes(1);
    expect(mockDb.query).toHaveBeenCalledWith(sql);
  });
});
