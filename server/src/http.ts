// The shared pieces of every route: who is calling, and how errors leave the building.
import crypto from 'node:crypto';

import type { Context, MiddlewareHandler } from 'hono';
import { z } from 'zod';

import { config } from './config.js';
import { one, pool } from './db.js';
import type { PersonRow } from './rules.js';
import { Fail, sha256 } from './util.js';

export type Env = { Variables: { me: PersonRow } };

// Finds the signed-in person from the token on the request. No token, an expired one, or a
// suspended or deleted account all get the same answer, which says nothing about why.
export const signedIn: MiddlewareHandler<Env> = async (c, next) => {
  const header = c.req.header('authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) throw new Fail(401, 'sign_in_needed');
  const me = await one<PersonRow>(
    `select p.* from sessions s join people p on p.id = s.person_id
     where s.token_hash = $1 and s.expires_at > now() and p.status in ('active', 'paused')`, [sha256(token)],
  );
  if (!me) throw new Fail(401, 'sign_in_needed');
  pool.query('update sessions set last_seen_at = now() where token_hash = $1', [sha256(token)]).catch(() => {});
  c.set('me', me);
  await next();
};

// Two steps for the team: a signed-in account marked as staff, and the team passphrase.
// To anyone without both, these addresses do not exist.
export const staffOnly: MiddlewareHandler<Env> = async (c, next) => {
  if (c.get('me').role !== 'staff') throw new Fail(404, 'not_found');
  if (config.staffKey) {
    const given = Buffer.from(c.req.header('x-staff-key') ?? '');
    const want = Buffer.from(config.staffKey);
    if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) throw new Fail(404, 'not_found');
  } else if (!config.devCodes) {
    throw new Fail(404, 'not_found');
  }
  await next();
};

// Reads the request body against a shape. Anything that does not fit is refused.
export async function body<T extends z.ZodTypeAny>(c: Context, shape: T): Promise<z.infer<T>> {
  let raw: unknown;
  try { raw = await c.req.json(); } catch { throw new Fail(400, 'bad_request'); }
  const parsed = shape.safeParse(raw);
  if (!parsed.success) throw new Fail(400, 'bad_request');
  return parsed.data;
}
export const uuid = (v: string) => { if (!/^[0-9a-f-]{36}$/i.test(v)) throw new Fail(404, 'not_found'); return v; };
