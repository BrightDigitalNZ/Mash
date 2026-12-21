// The team's side. Only an account marked as staff can reach any of this; to everyone else
// these addresses do not exist. Looking at a person's profile or chat needs a reason, and
// every look is written to a log that cannot be edited from here.
import { Hono } from 'hono';
import { z } from 'zod';

import { config } from '../config.js';
import { one, pool, q, tx } from '../db.js';
import { type Env, body, signedIn, staffOnly, uuid } from '../http.js';
import { type PersonRow, age, fits } from '../rules.js';
import { Fail, sameSecret } from '../util.js';

export const admin = new Hono<Env>();

// Joining the team. A signed-in person who gives the team passphrase becomes staff. This
// is how the first member of the team gets in, with no need to touch the database.
admin.post('/join', signedIn, async (c) => {
  if (!config.staffKey || !sameSecret(c.req.header('x-staff-key') ?? '', config.staffKey)) throw new Fail(404, 'not_found');
  await pool.query(`update people set role = 'staff' where id = $1`, [c.get('me').id]);
  await pool.query('insert into staff_audit (staff_id, action, subject_type, subject_id, reason) values ($1, $2, $3, $4, $5)', [c.get('me').id, 'joined the team', 'person', c.get('me').id, 'gave the team passphrase']);
  return c.json({ ok: true });
});

admin.use('*', signedIn, staffOnly);

const log = (staff: string, action: string, type: string, id: string | null, reason = '') =>
  pool.query('insert into staff_audit (staff_id, action, subject_type, subject_id, reason) values ($1, $2, $3, $4, $5)', [staff, action, type, id, reason]);
const count = async (sql: string, params: unknown[] = []) => Number((await one<{ n: string }>(sql, params))!.n);

// The pilot's numbers. People, pairs, invitations, introductions, payments and refunds are
// counted separately, because one person can appear in several pairs.
admin.get('/summary', async (c) => c.json({
  people: await count(`select count(*) as n from people where status <> 'deleted'`),
  singles: await count(`select count(*) as n from people where is_single and status = 'active'`),
  enrolledSingles: await count(`select count(distinct p.id) as n from people p join consents k on k.person_id = p.id and k.purpose = 'matching' and k.withdrawn_at is null where p.is_single`),
  friendRequests: await count(`select count(*) as n from invitations where kind = 'ask'`),
  friendRequestsOpened: await count(`select count(*) as n from invitations where kind = 'ask' and opened_at is not null`),
  friendReplies: await count(`select count(*) as n from invitations where kind = 'ask' and used_at is not null`),
  linesWritten: await count('select count(*) as n from endorsements'),
  suggestionsSent: await count(`select count(*) as n from invitations where kind = 'meet'`),
  introductions: await count('select count(*) as n from introductions'),
  introductionsWaitingForReview: await count(`select count(*) as n from introductions where review = 'pending'`),
  introductionsShownToBoth: await count('select count(*) as n from introductions where a_shown_at is not null and b_shown_at is not null'),
  mutualYes: await count('select count(*) as n from matches'),
  payments: await count(`select count(*) as n from payments where status = 'paid'`),
  refunds: await count(`select count(*) as n from payments where status = 'refunded'`),
  openReports: await count(`select count(*) as n from reports where status = 'open'`),
  reportsOlderThan24Hours: await count(`select count(*) as n from reports where status = 'open' and created_at < now() - interval '24 hours'`),
  photosWaiting: await count(`select count(*) as n from photos where status = 'pending'`),
}));

// --- suggested pairs waiting for a person to check them ---------------------------------
admin.get('/introductions', async (c) => {
  const rows = await q(`select * from introductions where review = $1 order by created_at limit 200`, [c.req.query('review') ?? 'pending']);
  const out = [];
  for (const r of rows) {
    const [a, b, via] = await Promise.all([r.a_person, r.b_person, r.via_person].map((id) => (id ? one<PersonRow>('select * from people where id = $1', [id]) : undefined)));
    const brief = (p?: PersonRow) => (p ? { firstName: p.first_name, age: age(p), city: p.city, gender: p.gender, wantsToMeet: p.wants_to_meet, isSingle: p.is_single } : null);
    out.push({ id: r.id, createdAt: r.created_at, review: r.review, why: r.why, a: brief(a), b: brief(b), via: via?.first_name ?? null, fitsBothPreferences: !!a && !!b && fits(a, b), sameCity: !!a && !!b && a.city === b.city });
  }
  await log(c.get('me').id, 'listed', 'introductions', null, 'review queue');
  return c.json(out);
});
admin.post('/introductions/:id/review', async (c) => {
  const { review } = await body(c, z.object({ review: z.enum(['approved', 'rejected']) }));
  const row = await one('update introductions set review = $2 where id = $1 returning id', [uuid(c.req.param('id')), review]);
  if (!row) throw new Fail(404, 'not_found');
  await log(c.get('me').id, review, 'introduction', c.req.param('id'));
  return c.json({ ok: true });
});

// --- reports -------------------------------------------------------------------------------
admin.get('/reports', async (c) => {
  const rows = await q(`select id, reason, urgent, status, created_at, answered_at, reported, reporter from reports where status = $1 order by urgent desc, created_at limit 200`, [c.req.query('status') ?? 'open']);
  return c.json(rows.map((r) => ({ id: r.id, reason: r.reason, urgent: r.urgent, status: r.status, createdAt: r.created_at, answeredAt: r.answered_at, hoursOpen: Math.round((Date.now() - new Date(r.created_at).getTime()) / 3_600_000) })));
});
admin.get('/reports/:id', async (c) => {
  const reason = (c.req.query('reason') ?? '').trim();
  if (reason.length < 3) throw new Fail(400, 'reason_needed');
  const r = await one('select * from reports where id = $1', [uuid(c.req.param('id'))]);
  if (!r) throw new Fail(404, 'not_found');
  await log(c.get('me').id, 'viewed', 'report', r.id, reason);
  return c.json({ id: r.id, reason: r.reason, urgent: r.urgent, status: r.status, createdAt: r.created_at, context: r.context, notes: r.notes, reportedPersonId: r.reported, reporterPersonId: r.reporter });
});
admin.post('/reports/:id/answer', async (c) => {
  const input = await body(c, z.object({ notes: z.string().trim().min(3).max(2000), action: z.enum(['none', 'suspend']), close: z.boolean().optional() }));
  const staff = c.get('me').id;
  await tx(async (db) => {
    const r = await one<{ reported: string | null }>(
      `update reports set status = $2, answered_at = coalesce(answered_at, now()), answered_by = $3, notes = $4 where id = $1 returning reported`,
      [uuid(c.req.param('id')), input.close ? 'closed' : 'answered', staff, input.notes], db);
    if (!r) throw new Fail(404, 'not_found');
    if (input.action === 'suspend' && r.reported) {
      await db.query(`update people set status = 'suspended' where id = $1`, [r.reported]);
      await db.query('delete from sessions where person_id = $1', [r.reported]);
    }
  });
  await log(staff, `answered:${input.action}`, 'report', c.req.param('id'));
  return c.json({ ok: true });
});

// --- people ------------------------------------------------------------------------------
admin.get('/people', async (c) => {
  const rows = await q<PersonRow>(`select * from people where status <> 'deleted' order by created_at desc limit 500`);
  await log(c.get('me').id, 'listed', 'people', null, 'directory');
  return c.json(rows.map((p) => ({ id: p.id, firstName: p.first_name, city: p.city, isSingle: p.is_single, membership: p.membership, status: p.status, role: p.role, createdAt: p.created_at })));
});
admin.get('/people/:id', async (c) => {
  const reason = (c.req.query('reason') ?? '').trim();
  if (reason.length < 3) throw new Fail(400, 'reason_needed');
  const p = await one<PersonRow>('select * from people where id = $1', [uuid(c.req.param('id'))]);
  if (!p) throw new Fail(404, 'not_found');
  await log(c.get('me').id, 'viewed', 'person', p.id, reason);
  return c.json({
    id: p.id, firstName: p.first_name, age: age(p), city: p.city, gender: p.gender, wantsToMeet: p.wants_to_meet, isSingle: p.is_single, blurb: p.blurb, extras: p.extras,
    membership: p.membership, status: p.status, createdAt: p.created_at,
    payments: await q('select id, amount_cents, currency, provider, status, paid_at, refunded_at, refund_reason from payments where person_id = $1 order by paid_at', [p.id]),
    reportsAgainst: await count('select count(*) as n from reports where reported = $1', [p.id]),
  });
});
admin.post('/people/:id/status', async (c) => {
  const { status, reason } = await body(c, z.object({ status: z.enum(['active', 'suspended']), reason: z.string().trim().min(3).max(500) }));
  const id = uuid(c.req.param('id'));
  await pool.query('update people set status = $2 where id = $1', [id, status]);
  if (status === 'suspended') await pool.query('delete from sessions where person_id = $1', [id]);
  await log(c.get('me').id, status, 'person', id, reason);
  return c.json({ ok: true });
});

// Deleting someone's account for them: a deletion request by email, or a test account.
// The same as deleting it yourself, with the reason logged. Payment records and reports stay,
// with the link to the person removed.
admin.post('/people/:id/delete', async (c) => {
  const { reason } = await body(c, z.object({ reason: z.string().trim().min(3).max(500) }));
  const id = uuid(c.req.param('id'));
  if (id === c.get('me').id) throw new Fail(409, 'own_account');
  const gone = await tx(async (db) => {
    await db.query('delete from photo_blobs where storage_key in (select storage_key from photos where person_id = $1)', [id]);
    const row = await one('delete from people where id = $1 returning id', [id], db);
    if (row) await db.query(`insert into events (kind) values ('account_deleted')`);
    return !!row;
  });
  if (!gone) throw new Fail(404, 'not_found');
  await log(c.get('me').id, 'deleted account', 'person', id, reason);
  return c.json({ deleted: true });
});

// --- payments and refunds ---------------------------------------------------------------------
// Until the app stores report purchases to this server directly, a named person records
// each payment and each refund here. The membership follows the record.
admin.post('/people/:id/payment', async (c) => {
  const input = await body(c, z.object({ provider: z.enum(['manual', 'app_store', 'play_store', 'stripe']), providerRef: z.string().trim().max(200).optional() }));
  const id = uuid(c.req.param('id'));
  await tx(async (db) => {
    await db.query('insert into payments (person_id, amount_cents, currency, provider, provider_ref) values ($1, $2, $3, $4, $5)', [id, config.priceCents, config.currency, input.provider, input.providerRef ?? null]);
    await db.query(`update people set membership = 'paid', paid_at = now() where id = $1`, [id]);
    await db.query(`insert into events (person_id, kind) values ($1, 'payment')`, [id]);
  });
  await log(c.get('me').id, 'recorded payment', 'person', id);
  return c.json({ ok: true });
});
admin.post('/payments/:id/refund', async (c) => {
  const { reason } = await body(c, z.object({ reason: z.string().trim().min(3).max(500) }));
  await tx(async (db) => {
    const p = await one<{ person_id: string | null }>(`update payments set status = 'refunded', refunded_at = now(), refund_reason = $2 where id = $1 and status = 'paid' returning person_id`, [uuid(c.req.param('id')), reason], db);
    if (!p) throw new Fail(404, 'not_found');
    // A refund ends the membership, as the guarantee terms say.
    if (p.person_id) await db.query(`update people set membership = 'free', paid_at = null where id = $1`, [p.person_id]);
    await db.query(`insert into events (person_id, kind) values ($1, 'refund')`, [p.person_id]);
  });
  await log(c.get('me').id, 'refunded', 'payment', c.req.param('id'), reason);
  return c.json({ ok: true });
});

// --- photos waiting to be checked ------------------------------------------------------------
admin.get('/photos', async (c) => c.json(await q(`select id, person_id, content_type, created_at from photos where status = 'pending' order by created_at limit 200`)));
admin.get('/photos/:id/file', async (c) => {
  const photo = await one<{ storage_key: string; content_type: string }>('select storage_key, content_type from photos where id = $1', [uuid(c.req.param('id'))]);
  const blob = photo ? await one<{ bytes: Buffer }>('select bytes from photo_blobs where storage_key = $1', [photo.storage_key]) : undefined;
  if (!photo || !blob) throw new Fail(404, 'not_found');
  await log(c.get('me').id, 'viewed', 'photo', c.req.param('id'), 'photo check');
  return new Response(new Uint8Array(blob.bytes), { headers: { 'Content-Type': photo.content_type, 'Cache-Control': 'no-store' } });
});
admin.post('/photos/:id/review', async (c) => {
  const { status } = await body(c, z.object({ status: z.enum(['approved', 'rejected']) }));
  await pool.query('update photos set status = $2 where id = $1', [uuid(c.req.param('id')), status]);
  await log(c.get('me').id, status, 'photo', c.req.param('id'));
  return c.json({ ok: true });
});

admin.get('/feedback', async (c) => c.json(await q('select id, body, created_at from feedback order by created_at desc limit 200')));
admin.get('/audit', async (c) => c.json(await q(
  `select a.created_at, p.first_name as staff, a.action, a.subject_type, a.subject_id, a.reason from staff_audit a left join people p on p.id = a.staff_id order by a.created_at desc limit 500`)));
