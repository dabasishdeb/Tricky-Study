import { getPool } from './pool.js';
import { runMigrations } from './migrate.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  const pool = getPool();
  await runMigrations(pool);
  const m2 = path.join(__dirname, 'migrations', '002_study_plans.sql');
  if (fs.existsSync(m2)) {
    await pool.query(fs.readFileSync(m2, 'utf-8'));
  }
  console.log('Migrations completed successfully.');
  await pool.end();
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
