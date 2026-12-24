import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface Queryable {
  query: (sql: string) => Promise<unknown>;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function getInitialMigrationSql(): string {
  const filePath = path.join(__dirname, 'migrations', '001_initial_schema.sql');
  return fs.readFileSync(filePath, 'utf-8');
}

export async function runMigrations(db: Queryable): Promise<void> {
  const sql = getInitialMigrationSql();
  await db.query(sql);
}
