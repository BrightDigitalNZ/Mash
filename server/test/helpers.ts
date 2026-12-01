// Shared by every test: a clean database, the server itself, and short ways to make
// people and walk them through an introduction. Tests call the server exactly as the
// app does, so what passes here is what a phone would get.
process.env.DATABASE_URL ??= 'postgres://postgres@127.0.0.1:5433/nudge_test';
process.env.DEV_CODES = '1';

const { createApp } = await import('../src/app.js');
const { config } = await import('../src/config.js');
const { pool } = await import('../src/db.js');
const { migrate } = await import('../src/migrate.js');

export { config, pool };
export const app = createApp();

let ready: Promise<void> | null = null;
export function fresh() {
  ready ??= (async () => {
    await pool.query('drop schema public cascade; create schema public;');
    await migrate();
  })();
  return ready;
}

export type Res = { status: number; json: any };
export async function call(method: string, path: string, opts: { token?: string; body?: unknown } = {}): Promise<Res> {
  const res = await app.request(path, {
    method,
    headers: { ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}), ...(opts.body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  let json: any = null;
  try { json = JSON.parse(text); } catch { json = text; }
  return { status: res.status, json };
}

let n = 0;
export const newPhone = () => `+6421${String(1000000 + ++n + Math.floor(Math.random() * 8000000)).slice(0, 7)}`;

export type Who = { token: string; phone: string; id: string; name: string };
type Profile = { gender?: string; wantsToMeet?: string; single?: boolean; dob?: string; city?: string; consent?: boolean };

// Signs someone up the way the app does: code by text, date of birth, then a profile.
export async function join(name: string, p: Profile = {}): Promise<Who> {
  const phone = newPhone();
  const start = await call('POST', '/auth/start', { body: { phone } });
  const verify = await call('POST', '/auth/verify', { body: { phone, code: start.json.devCode, dateOfBirth: p.dob ?? '1992-05-14' } });
  const token = verify.json.token as string;
  await call('PATCH', '/me', { token, body: { firstName: name, city: p.city ?? 'Auckland', gender: p.gender ?? 'woman', wantsToMeet: p.wantsToMeet ?? 'men', isSingle: p.single ?? true } });
  if (p.consent !== false) await call('POST', '/me/consents', { token, body: { purpose: 'matching' } });
  const id = (await pool.query('select id from people where phone = $1', [phone])).rows[0].id as string;
  return { token, phone, id, name };
}
export const codeFrom = (url: string) => url.split('#c=')[1];

// A single asks a friend, the friend writes a line, and the single keeps it.
export async function lineFor(single: Who, friend: Who, line = 'Best cook I know. Terrible at karaoke.') {
  const ask = await call('POST', '/invitations', { token: single.token });
  const reply = await call('POST', `/invitations/by-code/${ask.json.code}/reply`, { token: friend.token, body: { howTheyKnow: 'Flatmates, 3 years', line } });
  await call('PATCH', `/endorsements/${reply.json.endorsementId}`, { token: single.token, body: { status: 'approved' } });
  return { endorsementId: reply.json.endorsementId as string, askCode: ask.json.code as string };
}
// The friend invites someone to meet the single. Returns the introduction it creates.
export async function suggest(friend: Who, endorsementId: string, pick: Who, why = 'Same sense of humour') {
  const inv = await call('POST', `/endorsements/${endorsementId}/meet-invitations`, { token: friend.token, body: { why } });
  const accepted = await call('POST', `/invitations/by-code/${inv.json.code}/accept`, { token: pick.token });
  return { introId: accepted.json.introductionId as string, code: inv.json.code as string, status: accepted.status };
}
export async function staff(name = 'Kane'): Promise<Who> {
  const who = await join(name, { single: false });
  await pool.query(`update people set role = 'staff' where id = $1`, [who.id]);
  return who;
}
