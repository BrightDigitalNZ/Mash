// One connection pool for the whole server, and two small helpers.
import pg from 'pg';

import { config } from './config.js';

// Dates of birth come back as plain 'YYYY-MM-DD' text, not as a moment in a time zone.
pg.types.setTypeParser(1082, (v) => v);

export const pool = new pg.Pool({ connectionString: config.databaseUrl, max: 10 });

export type Db = { query: <T extends pg.QueryResultRow = any>(text: string, params?: unknown[]) => Promise<pg.QueryResult<T>> };

export async function q<T extends pg.QueryResultRow = any>(text: string, params: unknown[] = [], db: Db = pool): Promise<T[]> {
  return (await db.query<T>(text, params)).rows;
}
export async function one<T extends pg.QueryResultRow = any>(text: string, params: unknown[] = [], db: Db = pool): Promise<T | undefined> {
  return (await db.query<T>(text, params)).rows[0];
}

// Runs several statements as one: all of them happen, or none do.
export async function tx<T>(fn: (db: Db) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('begin');
    const out = await fn(client);
    await client.query('commit');
    return out;
  } catch (e) {
    await client.query('rollback');
    throw e;
  } finally {
    client.release();
  }
}
