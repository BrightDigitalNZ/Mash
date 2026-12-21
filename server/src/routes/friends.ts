// Invitations and the lines friends write. Three kinds of link:
//   ask:  a single asks a friend to write a line and introduce them
//   join: a friend has written a line about a single who is not on Nudge yet
//   meet: a friend invites someone they know to meet a single
// A link carries a long random code and nothing else. It works once, lasts 14 days, and its
// sender can cancel it. A used, expired or cancelled link gets one answer that reveals nothing.
import { Hono } from 'hono';
import { z } from 'zod';

import { config } from '../config.js';
import { type Db, one, pool, q, tx } from '../db.js';
import { type Env, body, signedIn, uuid } from '../http.js';
import { type PersonRow, blockedBetween, reviewFor } from '../rules.js';
import { Fail, days, randomCode, sha256 } from '../util.js';

export const friends = new Hono<Env>();

type Invitation = {
  id: string; kind: 'ask' | 'join' | 'meet' | 'pass'; from_person: string; about_person: string | null; endorsement_id: string | null;
  why: string | null; expires_at: Date; opened_at: Date | null; used_at: Date | null; cancelled_at: Date | null; created_at: Date;
};
const linkFor = (kind: string, code: string) => `${config.appUrl}/${kind === 'ask' || kind === 'pass' ? 'introduce' : kind === 'join' ? 'invite' : 'meet'}#c=${code}`;

async function makeInvitation(db: Db, kind: Invitation['kind'], from: string, about: string | null, endorsement: string | null, why: string | null) {
  const code = randomCode();
  const row = await one<{ id: string }>(
    `insert into invitations (code_hash, kind, from_person, about_person, endorsement_id, why, expires_at) values ($1, $2, $3, $4, $5, $6, $7) returning id`,
    [sha256(code), kind, from, about, endorsement, why, days(config.invitationDays)], db,
  );
  return { id: row!.id, code, url: linkFor(kind, code) };
}
const live = (i: Invitation | undefined): i is Invitation => !!i && !i.used_at && !i.cancelled_at && i.expires_at > new Date();
const byCode = (code: string, db: Db = pool) => one<Invitation>('select * from invitations where code_hash = $1', [sha256(code)], db);
const person = (id: string, db: Db = pool) => one<PersonRow>(`select * from people where id = $1 and status in ('active', 'paused')`, [id], db);

// --- opening a link, before signing in -----------------------------------------------
// Shows only what the person needs to decide whether to carry on. Never a photo, never a
// profile, and for a "meet" link not even the single's name.
friends.get('/invitations/by-code/:code', async (c) => {
  const inv = await byCode(c.req.param('code'));
  const from = live(inv) ? await person(inv.from_person) : undefined;
  if (!live(inv) || !from) return c.json({ state: 'ended' });
  if (!inv.opened_at) {
    await pool.query('update invitations set opened_at = now() where id = $1 and opened_at is null', [inv.id]);
    await pool.query(`insert into events (person_id, kind, ref) values ($1, 'invitation_opened', $2)`, [inv.from_person, inv.id]);
  }
  const base = { state: 'open', kind: inv.kind, from: from.first_name };
  // A passed-on request says who passed it, and nothing about the single until sign-in.
  if (inv.kind === 'ask' || inv.kind === 'pass') return c.json(base);
  if (inv.kind === 'meet') return c.json({ ...base, why: inv.why });
  const line = await one<{ line: string; how_they_know: string }>('select line, how_they_know from endorsements where id = $1', [inv.endorsement_id]);
  return c.json({ ...base, line: line?.line, howTheyKnow: line?.how_they_know });
});

friends.use('*', signedIn);

// --- the single asks friends -----------------------------------------------------------
friends.post('/invitations', async (c) => {
  // One link per friend. The single sends it from their own phone.
  const made = await tx((db) => makeInvitation(db, 'ask', c.get('me').id, c.get('me').id, null, null));
  await pool.query(`insert into events (person_id, kind, ref) values ($1, 'friend_request', $2)`, [c.get('me').id, made.id]);
  return c.json(made);
});
friends.get('/invitations', async (c) => {
  const rows = await q<Invitation>('select * from invitations where from_person = $1 order by created_at desc', [c.get('me').id]);
  return c.json(rows.map((i) => ({
    id: i.id, kind: i.kind, createdAt: i.created_at,
    state: i.cancelled_at ? 'cancelled' : i.used_at ? 'replied' : i.expires_at < new Date() ? 'expired' : i.opened_at ? 'opened' : 'sent',
  })));
});
friends.delete('/invitations/:id', async (c) => {
  await pool.query('update invitations set cancelled_at = now() where id = $1 and from_person = $2 and used_at is null', [uuid(c.req.param('id')), c.get('me').id]);
  return c.json({ ok: true });
});

// The friend who wrote a line may invite people for it. So may anyone the request was passed to.
async function mayInviteFor(db: Db, endorsementId: string, personId: string) {
  const e = await one<{ id: string; about_person: string | null; by_person: string }>('select id, about_person, by_person from endorsements where id = $1', [endorsementId], db);
  if (!e) throw new Fail(404, 'not_found');
  if (e.by_person !== personId && !(await one('select 1 from helpers where endorsement_id = $1 and person_id = $2', [e.id, personId], db))) throw new Fail(404, 'not_found');
  return e;
}

const lineShape = z.object({ howTheyKnow: z.string().trim().min(1).max(40), line: z.string().trim().min(10).max(150) });

// --- a friend answers an "ask" link ------------------------------------------------------
friends.post('/invitations/by-code/:code/reply', async (c) => {
  const me = c.get('me');
  const input = await body(c, lineShape);
  if (!me.first_name.trim()) throw new Fail(409, 'name_needed');
  const out = await tx(async (db) => {
    const inv = await byCode(c.req.param('code'), db);
    if (!live(inv) || inv.kind !== 'ask' || !inv.about_person) throw new Fail(404, 'ended');
    if (inv.about_person === me.id) throw new Fail(409, 'own_link');
    if (!(await person(inv.about_person, db)) || (await blockedBetween(me.id, inv.about_person, db))) throw new Fail(404, 'ended');
    const e = await one<{ id: string }>(
      'insert into endorsements (about_person, by_person, how_they_know, line) values ($1, $2, $3, $4) returning id',
      [inv.about_person, me.id, input.howTheyKnow, input.line], db,
    );
    await db.query('update invitations set used_at = now(), used_by = $2 where id = $1', [inv.id, me.id]);
    await db.query(`insert into events (person_id, kind, ref) values ($1, 'friend_replied', $2)`, [inv.about_person, inv.id]);
    return { endorsementId: e!.id };
  });
  return c.json(out);
});

// --- a friend starts it themselves: a line about a single who is not here yet -----------------
friends.post('/endorsements', async (c) => {
  const me = c.get('me');
  const input = await body(c, lineShape);
  if (!me.first_name.trim()) throw new Fail(409, 'name_needed');
  const out = await tx(async (db) => {
    const e = await one<{ id: string }>('insert into endorsements (by_person, how_they_know, line) values ($1, $2, $3) returning id', [me.id, input.howTheyKnow, input.line], db);
    const inv = await makeInvitation(db, 'join', me.id, null, e!.id, null);
    return { endorsementId: e!.id, ...inv };
  });
  return c.json(out);
});

// --- a friend invites someone to meet the single they wrote about ---------------------------
friends.post('/endorsements/:id/meet-invitations', async (c) => {
  const me = c.get('me');
  const input = await body(c, z.object({ why: z.string().trim().max(80).optional() }));
  const out = await tx(async (db) => {
    const e = await mayInviteFor(db, uuid(c.req.param('id')), me.id);
    const n = await one<{ n: string }>(`select count(*) as n from invitations where endorsement_id = $1 and kind = 'meet' and from_person = $2`, [e.id, me.id], db);
    if (Number(n!.n) >= config.maxMeetInvitesPerLine) throw new Fail(429, 'too_many');
    return makeInvitation(db, 'meet', me.id, e.about_person, e.id, input.why ?? null);
  });
  await pool.query(`insert into events (person_id, kind, ref) values ($1, 'suggestion_sent', $2)`, [me.id, out.id]);
  return c.json(out);
});

// --- nobody comes to mind: pass the request to a friend who knows more single people ---------
friends.post('/endorsements/:id/pass-invitations', async (c) => {
  const me = c.get('me');
  const out = await tx(async (db) => {
    const e = await mayInviteFor(db, uuid(c.req.param('id')), me.id);
    const n = await one<{ n: string }>(`select count(*) as n from invitations where endorsement_id = $1 and kind = 'pass' and from_person = $2`, [e.id, me.id], db);
    if (Number(n!.n) >= config.maxMeetInvitesPerLine) throw new Fail(429, 'too_many');
    return makeInvitation(db, 'pass', me.id, e.about_person, e.id, null);
  });
  await pool.query(`insert into events (person_id, kind, ref) values ($1, 'passed_on', $2)`, [me.id, out.id]);
  return c.json(out);
});

// --- the person on the other end accepts -----------------------------------------------------
friends.post('/invitations/by-code/:code/accept', async (c) => {
  const me = c.get('me');
  const out = await tx(async (db) => {
    const inv = await byCode(c.req.param('code'), db);
    if (!live(inv) || inv.kind === 'ask') throw new Fail(404, 'ended');
    if (inv.from_person === me.id) throw new Fail(409, 'own_link');
    if (await blockedBetween(me.id, inv.from_person, db)) throw new Fail(404, 'ended');
    if (inv.kind === 'pass') {
      // This person may now invite people for the single, on the strength of the friend's line.
      const e = await one<{ id: string; about_person: string | null; by_person: string; line: string; status: string }>('select id, about_person, by_person, line, status from endorsements where id = $1', [inv.endorsement_id], db);
      const single = e?.about_person ? await person(e.about_person, db) : undefined;
      if (!e || !single || single.id === me.id || e.by_person === me.id || (await blockedBetween(me.id, single.id, db))) throw new Fail(404, 'ended');
      await db.query('insert into helpers (endorsement_id, person_id, via_person) values ($1, $2, $3) on conflict do nothing', [e.id, me.id, inv.from_person]);
      await db.query('update invitations set used_at = now(), used_by = $2 where id = $1', [inv.id, me.id]);
      // The single's first name, and the friend's line only if the single has kept it.
      return { kind: 'pass' as const, endorsementId: e.id, firstName: single.first_name, line: e.status === 'approved' ? e.line : null };
    }
    if (inv.kind === 'join') {
      // The friend's line now belongs to this person. It stays hidden until they keep it.
      const e = await one('update endorsements set about_person = $2 where id = $1 and about_person is null returning id', [inv.endorsement_id, me.id], db);
      if (!e) throw new Fail(404, 'ended');
      await db.query('update invitations set used_at = now(), used_by = $2, about_person = $2 where id = $1', [inv.id, me.id]);
      await db.query(`update invitations set about_person = $2 where endorsement_id = $1 and kind = 'meet' and about_person is null`, [inv.endorsement_id, me.id]);
      await db.query('update people set is_single = true where id = $1', [me.id]);
      return { kind: 'join' as const };
    }
    // meet: the single may have joined since the link was made, so read the line again.
    const e = await one<{ about_person: string | null; by_person: string }>('select about_person, by_person from endorsements where id = $1', [inv.endorsement_id], db);
    const aId = e?.about_person ?? null;
    const a = aId ? await person(aId, db) : undefined;
    if (!a || a.id === me.id || (await blockedBetween(me.id, a.id, db))) throw new Fail(404, 'ended');
    const fresh = (await one<PersonRow>('select * from people where id = $1', [me.id], db))!;
    const intro = await one<{ id: string }>(
      `insert into introductions (a_person, b_person, via_person, invitation_id, why, review, via_friend) values ($1, $2, $3, $4, $5, $6, $7)
       on conflict (a_person, b_person) do update set via_person = introductions.via_person returning id`,
      [a.id, me.id, inv.from_person, inv.id, inv.why, reviewFor(a, fresh), e && e.by_person !== inv.from_person ? e.by_person : null], db,
    );
    await db.query('update invitations set used_at = now(), used_by = $2 where id = $1', [inv.id, me.id]);
    await db.query(`insert into events (person_id, kind, ref) values ($1, 'suggestion_joined', $2)`, [a.id, intro!.id]);
    return { kind: 'meet' as const, introductionId: intro!.id };
  });
  return c.json(out);
});

// --- what friends wrote about me ---------------------------------------------------------
friends.get('/endorsements', async (c) => {
  const rows = await q(
    `select e.id, p.first_name as by, e.how_they_know, e.line, e.status, e.pinned, e.created_at,
       (select count(*) from invitations i where i.endorsement_id = e.id and i.kind = 'meet') as suggested,
       (select count(*) from invitations i where i.endorsement_id = e.id and i.kind = 'pass') as passed
     from endorsements e join people p on p.id = e.by_person where e.about_person = $1 order by e.created_at`, [c.get('me').id]);
  // The single is told when a friend passes their request on. Not to whom.
  return c.json(rows.map((r) => ({ id: r.id, by: r.by, howTheyKnow: r.how_they_know, line: r.line, status: r.status, pinned: r.pinned, hasPeopleInMind: Number(r.suggested) > 0, passedOn: Number(r.passed) > 0 })));
});
friends.patch('/endorsements/:id', async (c) => {
  const input = await body(c, z.object({ status: z.enum(['approved', 'declined']).optional(), pinned: z.boolean().optional() }));
  const row = await one(
    `update endorsements set status = coalesce($3, status), pinned = coalesce($4, pinned), decided_at = case when $3::text is null then decided_at else now() end
     where id = $1 and about_person = $2 returning id`, [uuid(c.req.param('id')), c.get('me').id, input.status ?? null, input.pinned ?? null]);
  if (!row) throw new Fail(404, 'not_found');
  return c.json({ ok: true });
});

// --- the Friends tab: people I have written about. Status only, never who they met. ------------
friends.get('/friends', async (c) => {
  const rows = await q(
    `select e.id, e.line, e.how_they_know, e.status as line_status, e.created_at, p.first_name, p.is_single,
       (select count(*) from invitations i where i.endorsement_id = e.id and i.kind = 'meet') as picks
     from endorsements e left join people p on p.id = e.about_person where e.by_person = $1 order by e.created_at desc`, [c.get('me').id]);
  return c.json(rows.map((r) => ({
    id: r.id, firstName: r.first_name ?? null, line: r.line, howTheyKnow: r.how_they_know, picks: Number(r.picks),
    status: !r.first_name ? 'invited' : r.line_status === 'approved' ? 'live' : 'joined',
  })));
});
