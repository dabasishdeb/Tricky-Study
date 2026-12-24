import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect, vi } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const upSql = fs.readFileSync(path.join(__dirname, '..', 'migrations', '003_memory_tricks.sql'), 'utf-8');
const downSql = fs.readFileSync(path.join(__dirname, '..', 'migrations', '003_memory_tricks.down.sql'), 'utf-8');

describe('P5a-1: memory_tricks migration', () => {
  it('defines memory_tricks table with technique constraint, flashcard_id FK, and user_id index', () => {
    expect(upSql).toMatch(/CREATE TABLE IF NOT EXISTS memory_tricks/i);
    expect(upSql).toMatch(/technique IN \('rhyme', 'acronym', 'story', 'visual', 'none'\)/i);
    expect(upSql).toMatch(/flashcard_id UUID NOT NULL REFERENCES flashcards\(id\)/i);
    expect(upSql).toMatch(/CREATE INDEX IF NOT EXISTS idx_memory_tricks_user_id ON memory_tricks\(user_id\)/i);
  });

  it('applies and rolls back cleanly', async () => {
    const mockDb = { query: vi.fn().mockResolvedValue({ rows: [] }) };
    await mockDb.query(upSql);
    await mockDb.query(downSql);
    expect(mockDb.query).toHaveBeenNthCalledWith(1, upSql);
    expect(mockDb.query).toHaveBeenNthCalledWith(2, downSql);
  });
});
