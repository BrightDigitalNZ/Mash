// A simple brake on how fast one caller can hit the server. Counts live in this process's
// memory, which is right for one always-on server. Behind several servers this would need
// a shared counter.
import type { MiddlewareHandler } from 'hono';

import { Fail, sha256 } from './util.js';

const hits = new Map<string, number[]>();

export function allow(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  if (max <= 0) return true;
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) { hits.set(key, recent); return false; }
  recent.push(now);
  hits.set(key, recent);
  return true;
}
export const forget = () => hits.clear();

// Who is calling: their sign-in if they have one, otherwise the address the request came from.
export function caller(headers: { get(name: string): string | null | undefined }): string {
  const auth = headers.get('authorization') ?? '';
  if (auth.startsWith('Bearer ')) return 't:' + sha256(auth.slice(7)).slice(0, 24);
  return 'a:' + ((headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown');
}

export const limit = (max: () => number, windowMs: number, scope = ''): MiddlewareHandler => async (c, next) => {
  if (!allow(scope + caller(c.req.raw.headers), max(), windowMs)) throw new Fail(429, 'slow_down');
  await next();
};

// Drop old counters now and then so the map cannot grow without end.
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some((t) => now - t < 3_600_000)) hits.delete(k); }, 600_000).unref();
