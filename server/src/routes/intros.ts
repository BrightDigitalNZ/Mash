// Introductions, the private yes and no, matches, chat, and the three safety controls:
// report, block and unmatch. Another person is only ever named by the introduction that
// connects you to them, so there is no way to ask the server about someone by their id.
import { Hono } from 'hono';
import { z } from 'zod';

import { type Db, one, pool, q, tx } from '../db.js';
import { type Env, body, signedIn, uuid } from '../http.js';
import { alertStaff, checkText } from '../outside.js';
import { type IntroRow, type PersonRow, access, age, blockedBetween, card, photoUrl } from '../rules.js';
import { Fail } from '../util.js';

export const intros = new Hono<Env>();
intros.use('*', signedIn);

const getIntro = (id: string, db: Db = pool) => one<IntroRow>('select * from introductions where id = $1', [id], db);
const getPerson = (id: string, db: Db = pool) => one<PersonRow>('select * from people where id = $1', [id], db);
const firstName = async (id: string | null) => (id ? (await one<{ first_name: string }>('select first_name from people where id = $1', [id]))?.first_name ?? null : null);

async function summary(intro: IntroRow, viewer: PersonRow) {
  const acc = await access(intro, viewer);
  if (!acc.visible || !acc.side) return null;
  const other = (await getPerson(acc.side === 'a' ? intro.b_person : intro.a_person))!;
  const mine = acc.side === 'a' ? intro.a_decision : intro.b_decision;
  const match = await one<{ id: string }>('select id from matches where introduction_id = $1 and ended_at is null', [intro.id]);
  // When the request was passed on, both names are shown: who invited, and whose friend they are.
  const base = { id: intro.id, via: await firstName(intro.via_person), viaFriendOf: await firstName(intro.via_friend), why: intro.why, myDecision: mine, matchId: match?.id ?? null, askedFirst: acc.side === 'b' };
  if (!acc.full) {
    // Not a member yet, and not the free one: no name and no face leave the server.
    return { ...base, locked: true as const, age: age(other), city: other.city };
  }
  return { ...base, locked: false as const, ...(await card(other, viewer.id)) };
}

intros.get('/intros', async (c) => {
  const viewer = c.get('me');
  const rows = await q<IntroRow>(`select * from introductions where (a_person = $1 or b_person = $1) and review = 'approved' order by created_at`, [viewer.id]);
  const out = [];
  for (const r of rows) {
    const s = await summary(r, viewer);
    if (!s) continue;
    out.push(s);
    const side = r.a_person === viewer.id ? 'a' : 'b';
    pool.query(`update introductions set ${side}_shown_at = coalesce(${side}_shown_at, now()) where id = $1`, [r.id]).catch(() => {});
  }
  return c.json(out);
});

intros.get('/intros/:id', async (c) => {
  const intro = await getIntro(uuid(c.req.param('id')));
  const s = intro ? await summary(intro, c.get('me')) : null;
  if (!s) throw new Fail(404, 'not_found');
  if (s.locked) throw new Fail(403, 'membership_needed');
  return c.json(s);
});

intros.post('/intros/:id/decision', async (c) => {
  const viewer = c.get('me');
  const { decision } = await body(c, z.object({ decision: z.enum(['yes', 'no']) }));
  const out = await tx(async (db) => {
    const intro = await one<IntroRow>('select * from introductions where id = $1 for update', [uuid(c.req.param('id'))], db);
    const acc = intro ? await access(intro, viewer, db) : null;
    if (!intro || !acc?.visible || !acc.side) throw new Fail(404, 'not_found');
    if (!acc.full) throw new Fail(403, 'membership_needed');
    const mine = acc.side === 'a' ? intro.a_decision : intro.b_decision;
    if (mine) throw new Fail(409, 'already_decided');
    await db.query(`update introductions set ${acc.side}_decision = $2, ${acc.side}_decided_at = now() where id = $1`, [intro.id, decision]);
    await db.query(`insert into events (person_id, kind, ref) values ($1, $2, $3)`, [viewer.id, decision === 'yes' ? 'said_yes' : 'said_no', intro.id]);
    const theirs = acc.side === 'a' ? intro.b_decision : intro.a_decision;
    if (decision === 'yes' && theirs === 'yes') {
      const m = await one<{ id: string }>('insert into matches (introduction_id) values ($1) on conflict (introduction_id) do update set ended_at = null returning id', [intro.id], db);
      await db.query(`insert into events (person_id, kind, ref) values ($1, 'mutual_yes', $2)`, [viewer.id, intro.id]);
      return { matched: true, matchId: m!.id };
    }
    // A "no" is recorded and nobody is told. A lone "yes" waits for the other answer.
    return { matched: false, matchId: null };
  });
  return c.json(out);
});

// --- matches and chat -----------------------------------------------------------------
type MatchCtx = { match: { id: string; introduction_id: string; tell_friend_a: boolean; tell_friend_b: boolean }; intro: IntroRow; side: 'a' | 'b'; other: PersonRow };
async function matchFor(matchId: string, viewer: PersonRow, db: Db = pool): Promise<MatchCtx> {
  const match = await one<MatchCtx['match']>('select * from matches where id = $1 and ended_at is null', [uuid(matchId)], db);
  const intro = match ? await getIntro(match.introduction_id, db) : undefined;
  const side = intro ? (intro.a_person === viewer.id ? 'a' : intro.b_person === viewer.id ? 'b' : null) : null;
  if (!match || !intro || !side) throw new Fail(404, 'not_found');
  const other = await getPerson(side === 'a' ? intro.b_person : intro.a_person, db);
  if (!other || other.status !== 'active' || (await blockedBetween(viewer.id, other.id, db))) throw new Fail(404, 'not_found');
  return { match, intro, side, other };
}

intros.get('/matches', async (c) => {
  const viewer = c.get('me');
  const rows = await q<{ id: string }>(
    `select m.id from matches m join introductions i on i.id = m.introduction_id
     where m.ended_at is null and (i.a_person = $1 or i.b_person = $1) order by m.created_at desc`, [viewer.id]);
  const out = [];
  for (const r of rows) {
    try {
      const ctx = await matchFor(r.id, viewer);
      const last = await one<{ kind: string; body: string; created_at: Date; from_person: string }>(
        'select kind, body, created_at, from_person from messages where match_id = $1 and (held = false or from_person = $2) order by created_at desc limit 1', [r.id, viewer.id]);
      const unread = await one<{ n: string }>('select count(*) as n from messages where match_id = $1 and from_person <> $2 and read_at is null and held = false', [r.id, viewer.id]);
      const photo = await one<{ id: string }>(`select id from photos where person_id = $1 and status = 'approved' order by position, created_at limit 1`, [ctx.other.id]);
      out.push({
        id: r.id, introductionId: ctx.intro.id, firstName: ctx.other.first_name, photo: photo ? photoUrl(photo.id, viewer.id) : null, via: await firstName(ctx.intro.via_person),
        last: last ? { kind: last.kind, text: last.kind === 'text' ? last.body : '', at: last.created_at, mine: last.from_person === viewer.id } : null,
        unread: Number(unread!.n), tellFriend: ctx.side === 'a' ? ctx.match.tell_friend_a : ctx.match.tell_friend_b,
      });
    } catch { /* blocked or gone: leave it out */ }
  }
  return c.json(out);
});

intros.get('/matches/:id/messages', async (c) => {
  const viewer = c.get('me');
  const ctx = await matchFor(c.req.param('id'), viewer);
  const after = c.req.query('after');
  const rows = await q(
    `select id, from_person, kind, body, hearted, held, created_at, read_at from messages
     where match_id = $1 and (held = false or from_person = $2) and ($3::timestamptz is null or created_at > $3) order by created_at limit 200`,
    [ctx.match.id, viewer.id, after && !Number.isNaN(Date.parse(after)) ? after : null]);
  // Read receipts work only when both people have them switched on.
  const receipts = viewer.read_receipts && ctx.other.read_receipts;
  return c.json({
    readReceipts: receipts,
    messages: rows.map((m) => ({
      id: m.id, mine: m.from_person === viewer.id, kind: m.kind, text: m.body, hearted: m.hearted, held: m.from_person === viewer.id ? m.held : undefined,
      at: m.created_at, read: m.from_person === viewer.id && receipts ? !!m.read_at : undefined,
    })),
  });
});

intros.post('/matches/:id/messages', async (c) => {
  const viewer = c.get('me');
  const { text } = await body(c, z.object({ text: z.string().trim().min(1).max(2000) }));
  const ctx = await matchFor(c.req.param('id'), viewer);
  const check = checkText(text);
  const row = await one<{ id: string; created_at: Date }>(
    'insert into messages (match_id, from_person, kind, body, held) values ($1, $2, $3, $4, $5) returning id, created_at', [ctx.match.id, viewer.id, 'text', text, check.hold]);
  if (check.hold) {
    // Not delivered. A person looks at it. The copy in the report is what they read.
    await pool.query(`insert into reports (reporter, reported, reason, context, urgent) values (null, $1, 'Held by the automatic check', $2, false)`,
      [viewer.id, JSON.stringify({ matchId: ctx.match.id, message: text })]);
    await alertStaff('A message was held by the automatic check.');
  }
  return c.json({ id: row!.id, at: row!.created_at, held: check.hold });
});

intros.post('/matches/:id/read', async (c) => {
  const viewer = c.get('me');
  const ctx = await matchFor(c.req.param('id'), viewer);
  await pool.query('update messages set read_at = now() where match_id = $1 and from_person <> $2 and read_at is null and held = false', [ctx.match.id, viewer.id]);
  return c.json({ ok: true });
});

intros.post('/messages/:id/heart', async (c) => {
  const viewer = c.get('me');
  const msg = await one<{ id: string; match_id: string; from_person: string; hearted: boolean }>('select id, match_id, from_person, hearted from messages where id = $1 and held = false', [uuid(c.req.param('id'))]);
  if (!msg || msg.from_person === viewer.id) throw new Fail(404, 'not_found');
  await matchFor(msg.match_id, viewer);
  await pool.query('update messages set hearted = not hearted where id = $1', [msg.id]);
  return c.json({ hearted: !msg.hearted });
});

// Telling the friend it worked needs a yes from both people, given separately.
intros.post('/matches/:id/tell-friend', async (c) => {
  const viewer = c.get('me');
  const { tell } = await body(c, z.object({ tell: z.boolean() }));
  const ctx = await matchFor(c.req.param('id'), viewer);
  await pool.query(`update matches set tell_friend_${ctx.side} = $2 where id = $1`, [ctx.match.id, tell]);
  return c.json({ ok: true });
});

// --- unmatch, block, report -------------------------------------------------------------
intros.post('/matches/:id/unmatch', async (c) => {
  const viewer = c.get('me');
  const ctx = await matchFor(c.req.param('id'), viewer);
  await pool.query('update matches set ended_at = now(), ended_by = $2 where id = $1', [ctx.match.id, viewer.id]);
  return c.json({ ok: true });
});

async function otherOf(introId: string, viewer: PersonRow) {
  const intro = await getIntro(uuid(introId));
  const side = intro ? (intro.a_person === viewer.id ? 'a' : intro.b_person === viewer.id ? 'b' : null) : null;
  if (!intro || !side) throw new Fail(404, 'not_found');
  return { intro, otherId: side === 'a' ? intro.b_person : intro.a_person };
}
async function blockNow(db: Db, blocker: string, blocked: string, introId: string) {
  await db.query('insert into blocks (blocker, blocked) values ($1, $2) on conflict do nothing', [blocker, blocked]);
  await db.query('update matches set ended_at = now(), ended_by = $2 where introduction_id = $1 and ended_at is null', [introId, blocker]);
}

intros.post('/intros/:id/block', async (c) => {
  const viewer = c.get('me');
  const { intro, otherId } = await otherOf(c.req.param('id'), viewer);
  await tx((db) => blockNow(db, viewer.id, otherId, intro.id));
  return c.json({ ok: true });
});

const REASONS = ['Rude or abusive', 'Made me feel unsafe', 'Unwanted photo or message', 'Not who they say they are', 'Something else'] as const;
intros.post('/intros/:id/report', async (c) => {
  const viewer = c.get('me');
  const input = await body(c, z.object({ reason: z.enum(REASONS), detail: z.string().trim().max(1000).optional() }));
  const { intro, otherId } = await otherOf(c.req.param('id'), viewer);
  const other = await getPerson(otherId);
  // Keep a copy of what was reported: the profile as it stood, and the recent chat.
  const match = await one<{ id: string }>('select id from matches where introduction_id = $1', [intro.id]);
  const chat = match ? await q('select from_person, kind, body, created_at from messages where match_id = $1 order by created_at desc limit 50', [match.id]) : [];
  const urgent = input.reason === 'Made me feel unsafe';
  const report = await tx(async (db) => {
    const r = await one<{ id: string }>(
      'insert into reports (reporter, reported, reason, context, urgent) values ($1, $2, $3, $4, $5) returning id',
      [viewer.id, otherId, input.reason, JSON.stringify({ detail: input.detail ?? '', introductionId: intro.id, profile: other ? { firstName: other.first_name, blurb: other.blurb, extras: other.extras } : null, chat: chat.reverse() }), urgent], db);
    await blockNow(db, viewer.id, otherId, intro.id);
    return r!;
  });
  await alertStaff(`${urgent ? 'URGENT. ' : ''}New report ${report.id}: ${input.reason}. Answer within 24 hours.`);
  return c.json({ ok: true });
});
