// A person's own account: profile, photos, permissions, membership, feedback, and the two
// rights everyone has: a copy of their information, and deletion.
import { Hono } from 'hono';
import { z } from 'zod';

import { config } from '../config.js';
import { one, pool, q, tx } from '../db.js';
import { type Env, body, signedIn, uuid } from '../http.js';
import { AGE_RANGES, type IntroRow, type PersonRow, access, age, blockedBetween, hasConsent, photoUrl, profileComplete } from '../rules.js';
import { Fail, checkPhotoSignature, randomCode } from '../util.js';

export const me = new Hono<Env>();
me.use('*', signedIn);

const short = (max: number) => z.string().trim().max(max);
const extrasShape = z.object({
  job: short(40), height: short(12), education: short(60), pets: short(60), music: short(80), starSign: short(20),
  languages: z.array(short(30)).max(8), interests: z.array(short(24)).max(5),
  prompts: z.array(z.object({ question: short(60), answer: short(120) })).max(3),
  voiceIntro: z.object({ seconds: z.number().int().min(1).max(20) }).nullable(),
}).partial().strict();
// Religion and politics are left out on purpose: they are protected kinds of information and
// the pilot has no need for them.
const prefsShape = z.record(z.string().max(20), z.array(short(30)).max(6)).refine((v) => Object.keys(v).length <= 8);

async function view(p: PersonRow) {
  const photos = await q<{ id: string; status: string }>('select id, status from photos where person_id = $1 order by position, created_at', [p.id]);
  const consents = await q<{ purpose: string }>('select distinct purpose from consents where person_id = $1 and withdrawn_at is null', [p.id]);
  return {
    firstName: p.first_name, age: age(p), ageRange: p.age_range, city: p.city, gender: p.gender, wantsToMeet: p.wants_to_meet, isSingle: p.is_single,
    blurb: p.blurb, extras: p.extras, dealPrefs: p.deal_prefs, openToSuggestions: p.open_to_suggestions, readReceipts: p.read_receipts,
    membership: p.membership, paidAt: p.paid_at, paused: p.status === 'paused', staff: p.role === 'staff',
    profileComplete: profileComplete(p), photos: photos.map((x) => ({ ...x, url: photoUrl(x.id, p.id) })), consents: consents.map((x) => x.purpose),
    price: { cents: config.priceCents, currency: config.currency },
  };
}

me.get('/', async (c) => c.json(await view(c.get('me'))));

me.patch('/', async (c) => {
  const p = c.get('me');
  const input = await body(c, z.object({
    firstName: short(20).min(1), ageRange: z.enum(AGE_RANGES), city: short(40), gender: z.enum(['woman', 'man', 'non-binary']), wantsToMeet: z.enum(['women', 'men', 'everyone']),
    isSingle: z.boolean(), blurb: short(400), extras: extrasShape, dealPrefs: prefsShape, openToSuggestions: z.boolean(), readReceipts: z.boolean(), paused: z.boolean(),
  }).partial().strict());
  const row = await one<PersonRow>(
    `update people set first_name = coalesce($2, first_name), city = coalesce($3, city), gender = coalesce($4, gender),
       wants_to_meet = coalesce($5, wants_to_meet), age_range = coalesce($13, age_range), is_single = coalesce($6, is_single), blurb = coalesce($7, blurb),
       extras = coalesce($8, extras), deal_prefs = coalesce($9, deal_prefs), open_to_suggestions = coalesce($10, open_to_suggestions),
       read_receipts = coalesce($11, read_receipts), status = case when $12::boolean is null then status when $12 then 'paused' else 'active' end,
       updated_at = now()
     where id = $1 returning *`,
    [p.id, input.firstName ?? null, input.city ?? null, input.gender ?? null, input.wantsToMeet ?? null, input.isSingle ?? null, input.blurb ?? null,
      input.extras ? JSON.stringify(input.extras) : null, input.dealPrefs ? JSON.stringify(input.dealPrefs) : null,
      input.openToSuggestions ?? null, input.readReceipts ?? null, input.paused ?? null, input.ageRange ?? null],
  );
  return c.json(await view(row!));
});

// --- permissions -------------------------------------------------------------------
// terms: agreeing to the terms and privacy policy, which everyone does, friends included.
const PURPOSES = ['terms', 'matching', 'sensitive_information', 'photos'] as const;
me.post('/consents', async (c) => {
  const { purpose } = await body(c, z.object({ purpose: z.enum(PURPOSES) }));
  const id = c.get('me').id;
  if (!(await hasConsent(id, purpose))) await pool.query('insert into consents (person_id, purpose, wording_version) values ($1, $2, $3)', [id, purpose, config.consentVersion]);
  return c.json({ ok: true });
});
me.delete('/consents/:purpose', async (c) => {
  // Withdrawing takes effect at once: every rule that depends on it checks the record each time.
  await pool.query('update consents set withdrawn_at = now() where person_id = $1 and purpose = $2 and withdrawn_at is null', [c.get('me').id, c.req.param('purpose')]);
  return c.json({ ok: true });
});

// --- photos ------------------------------------------------------------------------
me.post('/photos', async (c) => {
  const p = c.get('me');
  const input = await body(c, z.object({ contentType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'video/mp4']), dataBase64: z.string().min(100) }));
  const bytes = Buffer.from(input.dataBase64, 'base64');
  if (bytes.length > config.maxPhotoBytes) throw new Fail(413, 'photo_too_large');
  const count = await one<{ n: string }>('select count(*) as n from photos where person_id = $1', [p.id]);
  if (Number(count!.n) >= config.maxPhotos) throw new Fail(409, 'photo_limit');
  const key = randomCode(18);
  const row = await tx(async (db) => {
    await db.query('insert into photo_blobs (storage_key, bytes) values ($1, $2)', [key, bytes]);
    return one<{ id: string; status: string }>(
      `insert into photos (person_id, storage_key, content_type, position, status) values ($1, $2, $3, $4, $5) returning id, status`,
      [p.id, key, input.contentType, Number(count!.n), config.autoApprovePhotos ? 'approved' : 'pending'], db,
    );
  });
  return c.json({ ...row, url: photoUrl(row!.id, p.id) });
});
me.delete('/photos/:id', async (c) => {
  const row = await one<{ storage_key: string }>('delete from photos where id = $1 and person_id = $2 returning storage_key', [uuid(c.req.param('id')), c.get('me').id]);
  if (row) await pool.query('delete from photo_blobs where storage_key = $1', [row.storage_key]);
  return c.json({ ok: true });
});

// --- membership --------------------------------------------------------------------
me.post('/checkout', async (c) => {
  // Payment itself happens with the app store or a payment page. This only says where to go.
  // The membership switches on when the payment is recorded, never because the app says so.
  const p = c.get('me');
  if (p.membership === 'paid') return c.json({ alreadyPaid: true });
  await pool.query(`insert into events (person_id, kind) values ($1, 'checkout_opened')`, [p.id]);
  return c.json({ url: config.paymentUrl ? `${config.paymentUrl}${config.paymentUrl.includes('?') ? '&' : '?'}client_reference_id=${p.id}` : null });
});

me.post('/feedback', async (c) => {
  const { body: text } = await body(c, z.object({ body: z.string().trim().min(3).max(2000) }));
  await pool.query('insert into feedback (person_id, body) values ($1, $2)', [c.get('me').id, text]);
  return c.json({ ok: true });
});

// --- a copy of everything, and deletion --------------------------------------------
me.get('/export', async (c) => {
  const p = c.get('me');
  return c.json({
    profile: await view(p),
    phone: p.phone, ...(p.date_of_birth ? { dateOfBirth: p.date_of_birth } : {}), createdAt: p.created_at,
    consents: await q('select purpose, wording_version, given_at, withdrawn_at from consents where person_id = $1 order by given_at', [p.id]),
    linesAboutYou: await q('select how_they_know, line, status, created_at from endorsements where about_person = $1', [p.id]),
    linesYouWrote: await q('select how_they_know, line, status, created_at from endorsements where by_person = $1', [p.id]),
    yourDecisions: await q(
      `select case when a_person = $1 then a_decision else b_decision end as decision, case when a_person = $1 then a_decided_at else b_decided_at end as decided_at
       from introductions where a_person = $1 or b_person = $1`, [p.id]),
    messagesYouSent: await q('select kind, body, created_at from messages where from_person = $1 order by created_at', [p.id]),
    reportsYouMade: await q('select reason, status, created_at from reports where reporter = $1', [p.id]),
    payments: await q('select amount_cents, currency, status, paid_at, refunded_at from payments where person_id = $1', [p.id]),
    feedback: await q('select body, created_at from feedback where person_id = $1', [p.id]),
  });
});

me.delete('/', async (c) => {
  // Everything tied to the person goes in one step: profile, photos, lines, introductions,
  // chats and sign-ins. Reports and payment records stay, with the person's link removed,
  // because the team must be able to show what it did.
  const id = c.get('me').id;
  await tx(async (db) => {
    await db.query('delete from photo_blobs where storage_key in (select storage_key from photos where person_id = $1)', [id]);
    await db.query('delete from people where id = $1', [id]);
    await db.query(`insert into events (kind) values ('account_deleted')`);
  });
  return c.json({ deleted: true });
});

// A photo. It is fetched from a signed address that names the viewer and lasts an hour, so
// an image can load in a browser without the sign-in token. The signature only proves who
// is asking. Whether they may see it is checked again here, every time: the owner always
// can, and anyone else needs a current introduction that entitles them to the full profile.
export const photos = new Hono<Env>();
photos.get('/:id', async (c) => {
  const id = uuid(c.req.param('id'));
  const { v = '', e = '', s = '' } = c.req.query();
  if (!checkPhotoSignature(config.photoSecret, id, v, e, s)) throw new Fail(404, 'not_found');
  const viewer = await one<PersonRow>(`select * from people where id = $1 and status in ('active', 'paused')`, [uuid(v)]);
  const photo = await one<{ person_id: string; storage_key: string; content_type: string; status: string }>('select * from photos where id = $1', [id]);
  if (!viewer || !photo) throw new Fail(404, 'not_found');
  if (photo.person_id !== viewer.id) {
    if (photo.status !== 'approved' || (await blockedBetween(viewer.id, photo.person_id))) throw new Fail(404, 'not_found');
    const intros = await q<IntroRow>('select * from introductions where (a_person = $1 and b_person = $2) or (a_person = $2 and b_person = $1)', [viewer.id, photo.person_id]);
    let ok = false;
    for (const i of intros) { const a = await access(i, viewer); if (a.visible && a.full) ok = true; }
    if (!ok) throw new Fail(404, 'not_found');
  }
  const blob = await one<{ bytes: Buffer }>('select bytes from photo_blobs where storage_key = $1', [photo.storage_key]);
  if (!blob) throw new Fail(404, 'not_found');
  return new Response(new Uint8Array(blob.bytes), { headers: { 'Content-Type': photo.content_type, 'Cache-Control': 'private, max-age=300' } });
});
