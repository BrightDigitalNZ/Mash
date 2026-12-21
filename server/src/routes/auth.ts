// Signing in with a phone number and a texted code. Adults only.
import { Hono } from 'hono';
import { z } from 'zod';

import { config } from '../config.js';
import { one, pool, tx } from '../db.js';
import { type Env, body, signedIn } from '../http.js';
import { sendSignInCode } from '../outside.js';
import type { PersonRow } from '../rules.js';
import { Fail, ageOn, days, minutes, normalisePhone, randomCode, sameSecret, sha256, sixDigits, validDate } from '../util.js';

export const auth = new Hono<Env>();

auth.post('/start', async (c) => {
  const { phone: raw, accessKey } = await body(c, z.object({ phone: z.string().max(30), accessKey: z.string().max(100).optional() }));
  const phone = normalisePhone(raw);
  if (!phone) throw new Fail(400, 'phone_not_valid');
  // Closed testing: with no way to send a text, only someone holding the tester code may go on.
  const canText = !!(config.sms.accountSid && config.sms.authToken && config.sms.from);
  const tester = !!config.testAccessKey && !canText;
  if (tester && !sameSecret(accessKey ?? '', config.testAccessKey)) throw new Fail(403, 'test_access_needed');
  if (!canText && !tester && !config.devCodes) throw new Fail(403, 'sign_in_closed');
  const recent = await one(`select 1 from login_codes where phone = $1 and created_at > now() - interval '30 seconds'`, [phone]);
  if (recent) throw new Fail(429, 'wait_a_moment');
  const code = sixDigits();
  await pool.query(
    `insert into login_codes (phone, code_hash, attempts, expires_at, created_at) values ($1, $2, 0, $3, now())
     on conflict (phone) do update set code_hash = excluded.code_hash, attempts = 0, expires_at = excluded.expires_at, created_at = now()`,
    [phone, sha256(phone + code), minutes(config.codeMinutes)],
  );
  await sendSignInCode(phone, code);
  // The answer is the same whether or not the number already has an account.
  return c.json(config.devCodes || tester ? { sent: true, devCode: code } : { sent: true });
});

auth.post('/verify', async (c) => {
  const input = await body(c, z.object({ phone: z.string().max(30), code: z.string().regex(/^\d{6}$/), dateOfBirth: z.string().optional() }));
  const phone = normalisePhone(input.phone);
  if (!phone) throw new Fail(400, 'phone_not_valid');
  const row = await one<{ code_hash: string; attempts: number; expires_at: Date }>('select * from login_codes where phone = $1', [phone]);
  if (!row || row.expires_at < new Date() || row.attempts >= 5) throw new Fail(401, 'code_not_valid');
  if (row.code_hash !== sha256(phone + input.code)) {
    await pool.query('update login_codes set attempts = attempts + 1 where phone = $1', [phone]);
    throw new Fail(401, 'code_not_valid');
  }
  const existing = await one<PersonRow>('select * from people where phone = $1', [phone]);
  if (existing && existing.status === 'suspended') throw new Fail(403, 'account_suspended');

  let personId = existing?.id;
  if (!existing && input.dateOfBirth) {
    // A new account no longer needs a date of birth: people give an age range on their
    // profile instead, and every range is 18 or over. An older app may still send one, and
    // then it has to make the person 18 or over.
    if (!validDate(input.dateOfBirth) || ageOn(input.dateOfBirth) > 110) throw new Fail(400, 'date_of_birth_not_valid');
    if (ageOn(input.dateOfBirth) < 18) {
      await pool.query('delete from login_codes where phone = $1', [phone]);
      throw new Fail(403, 'adults_only');
    }
  }
  const token = randomCode();
  await tx(async (db) => {
    if (!personId) {
      const made = await one<{ id: string }>('insert into people (phone, date_of_birth) values ($1, $2) returning id', [phone, input.dateOfBirth ?? null], db);
      personId = made!.id;
      await db.query(`insert into events (person_id, kind) values ($1, 'account_created')`, [personId]);
    }
    await db.query('delete from login_codes where phone = $1', [phone]);
    await db.query('insert into sessions (token_hash, person_id, expires_at) values ($1, $2, $3)', [sha256(token), personId, days(config.sessionDays)]);
  });
  return c.json({ token, isNew: !existing });
});

auth.post('/sign-out', signedIn, async (c) => {
  const token = (c.req.header('authorization') ?? '').slice(7).trim();
  await pool.query('delete from sessions where token_hash = $1', [sha256(token)]);
  return c.json({ ok: true });
});
