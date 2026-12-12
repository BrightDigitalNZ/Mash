// Brings a database up to date. Each file in migrations/ runs once, in name order.
// Safe when several copies of the server start at the same moment: they queue behind a lock.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { pool } from './db.js';

function migrationsDir(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  for (const dir of [path.join(here, '..', 'migrations'), path.join(process.cwd(), 'migrations'), path.join(here, 'migrations')]) {
    if (fs.existsSync(dir)) return dir;
  }
  throw new Error('migrations folder not found');
}

export async function migrate() {
  const dir = migrationsDir();
  const client = await pool.connect();
  try {
    await client.query('begin');
    await client.query('select pg_advisory_xact_lock(727274)');
    await client.query('create table if not exists schema_migrations (name text primary key, ran_at timestamptz not null default now())');
    const done = new Set((await client.query('select name from schema_migrations')).rows.map((r) => r.name));
    for (const name of fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()) {
      if (done.has(name)) continue;
      await client.query(fs.readFileSync(path.join(dir, name), 'utf8'));
      await client.query('insert into schema_migrations (name) values ($1)', [name]);
      console.log('migrated', name);
    }
    await client.query('commit');
  } catch (e) {
    await client.query('rollback');
    throw e;
  } finally {
    client.release();
  }
}

// Once per running copy of the server, however many requests arrive together.
let once: Promise<void> | null = null;
export const migrated = () => (once ??= migrate().catch((e) => { once = null; throw e; }));

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  migrate().then(() => pool.end()).catch((e) => { console.error(e); process.exit(1); });
}
