// The rules that protect people, tested the way an outsider would attack them: by calling
// the server directly with someone else's token, or with none.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import { call, codeFrom, config, fresh, join, lineFor, pool, staff, suggest } from './helpers.js';

before(fresh);
after(() => pool.end());

test('nothing about anyone is reachable without signing in', async () => {
  for (const path of ['/me', '/me/export', '/intros', '/matches', '/endorsements', '/friends', '/invitations', '/admin/summary', '/admin/people']) {
    const r = await call('GET', path);
    assert.equal(r.status, 401, path);
    assert.deepEqual(r.json, { error: 'sign_in_needed' }, path);
  }
});

test('an under-18 date of birth cannot create an account', async () => {
  const phone = '+64211234001';
  const start = await call('POST', '/auth/start', { body: { phone } });
  const today = new Date();
  const seventeen = `${today.getUTCFullYear() - 17}-01-01`;
  const r = await call('POST', '/auth/verify', { body: { phone, code: start.json.devCode, dateOfBirth: seventeen } });
  assert.equal(r.status, 403);
  assert.equal(r.json.error, 'adults_only');
  assert.equal((await pool.query('select count(*)::int as n from people where phone = $1', [phone])).rows[0].n, 0);
  // The used code is gone, so the same code cannot be retried with a different date.
  const again = await call('POST', '/auth/verify', { body: { phone, code: start.json.devCode, dateOfBirth: '1990-01-01' } });
  assert.equal(again.status, 401);
});

test('a wrong sign-in code is refused, and five wrong tries lock the code', async () => {
  const phone = '+64211234002';
  const start = await call('POST', '/auth/start', { body: { phone } });
  const wrong = start.json.devCode === '000000' ? '111111' : '000000';
  for (let i = 0; i < 5; i++) assert.equal((await call('POST', '/auth/verify', { body: { phone, code: wrong, dateOfBirth: '1990-01-01' } })).status, 401);
  assert.equal((await call('POST', '/auth/verify', { body: { phone, code: start.json.devCode, dateOfBirth: '1990-01-01' } })).status, 401);
});

test('the full path: ask, line, suggestion, private yes from each, chat', async () => {
  config.autoApprove = true;
  const mia = await join('Mia', { gender: 'woman', wantsToMeet: 'men' });
  const tom = await join('Tom', { single: false });
  const leo = await join('Leo', { gender: 'man', wantsToMeet: 'women' });
  const stranger = await join('Sam', { gender: 'man', wantsToMeet: 'women' });

  // Mia asks Tom. The link shows Tom who is asking and nothing else.
  const ask = await call('POST', '/invitations', { token: mia.token });
  const preview = await call('GET', `/invitations/by-code/${ask.json.code}`);
  assert.deepEqual(preview.json, { state: 'open', kind: 'ask', from: 'Mia' });

  const reply = await call('POST', `/invitations/by-code/${ask.json.code}/reply`, { token: tom.token, body: { howTheyKnow: 'Flatmates', line: 'Best cook I know. Terrible at karaoke.' } });
  assert.equal(reply.status, 200);

  // The line is Mia's to keep or hide. Until she keeps it, it is on no profile.
  const mine = await call('GET', '/endorsements', { token: mia.token });
  assert.equal(mine.json[0].status, 'pending');
  assert.equal((await call('PATCH', `/endorsements/${mine.json[0].id}`, { token: stranger.token, body: { status: 'approved' } })).status, 404);
  await call('PATCH', `/endorsements/${mine.json[0].id}`, { token: mia.token, body: { status: 'approved' } });

  // Tom thinks of Leo. Leo's link does not name Mia.
  const inv = await call('POST', `/endorsements/${reply.json.endorsementId}/meet-invitations`, { token: tom.token, body: { why: 'Same sense of humour' } });
  const meetPreview = await call('GET', `/invitations/by-code/${inv.json.code}`);
  assert.deepEqual(meetPreview.json, { state: 'open', kind: 'meet', from: 'Tom', why: 'Same sense of humour' });
  assert.ok(!JSON.stringify(meetPreview.json).includes('Mia'));

  const accepted = await call('POST', `/invitations/by-code/${inv.json.code}/accept`, { token: leo.token });
  const introId = accepted.json.introductionId;

  // Leo is asked first and sees Mia in full, with the line she kept.
  const leoSees = await call('GET', '/intros', { token: leo.token });
  assert.equal(leoSees.json.length, 1);
  assert.equal(leoSees.json[0].firstName, 'Mia');
  assert.equal(leoSees.json[0].lines[0].line, 'Best cook I know. Terrible at karaoke.');
  assert.equal(leoSees.json[0].via, 'Tom');
  // Mia sees nothing yet: Leo has not answered.
  assert.deepEqual((await call('GET', '/intros', { token: mia.token })).json, []);
  assert.equal((await call('GET', `/intros/${introId}`, { token: mia.token })).status, 404);

  // Leo says yes. Now Mia sees him. It is her first, so it is free and in full.
  assert.deepEqual((await call('POST', `/intros/${introId}/decision`, { token: leo.token, body: { decision: 'yes' } })).json, { matched: false, matchId: null });
  const miaSees = await call('GET', '/intros', { token: mia.token });
  assert.equal(miaSees.json[0].firstName, 'Leo');
  assert.equal(miaSees.json[0].locked, false);

  // Mia says yes. A chat opens.
  const yes = await call('POST', `/intros/${introId}/decision`, { token: mia.token, body: { decision: 'yes' } });
  assert.equal(yes.json.matched, true);
  const matchId = yes.json.matchId;
  await call('POST', `/matches/${matchId}/messages`, { token: mia.token, body: { text: 'Hi Leo' } });
  await call('POST', `/matches/${matchId}/messages`, { token: leo.token, body: { text: 'Hi Mia. Tom says you cook.' } });
  const chat = await call('GET', `/matches/${matchId}/messages`, { token: mia.token });
  assert.deepEqual(chat.json.messages.map((m: any) => [m.mine, m.text]), [[true, 'Hi Leo'], [false, 'Hi Mia. Tom says you cook.']]);

  // Someone who is not part of it gets nothing, whichever door they try.
  for (const [method, path, body] of [
    ['GET', `/intros/${introId}`], ['POST', `/intros/${introId}/decision`, { decision: 'yes' }], ['GET', `/matches/${matchId}/messages`],
    ['POST', `/matches/${matchId}/messages`, { text: 'hello' }], ['POST', `/matches/${matchId}/read`, {}], ['POST', `/intros/${introId}/block`, {}],
    ['POST', `/intros/${introId}/report`, { reason: 'Something else' }], ['POST', `/matches/${matchId}/unmatch`, {}],
  ] as const) {
    assert.equal((await call(method, path, { token: stranger.token, body })).status, 404, `${method} ${path}`);
  }
  // The friend who introduced them cannot read the chat or see the introduction either.
  assert.equal((await call('GET', `/matches/${matchId}/messages`, { token: tom.token })).status, 404);
  assert.deepEqual((await call('GET', '/intros', { token: tom.token })).json, []);
  // The Friends tab shows Tom a status for Mia, and nothing about who she met.
  const friendsTab = await call('GET', '/friends', { token: tom.token });
  assert.deepEqual(Object.keys(friendsTab.json[0]).sort(), ['firstName', 'howTheyKnow', 'id', 'line', 'picks', 'status']);
  assert.equal(friendsTab.json[0].status, 'live');
});

test('a "no" is never visible to the other person', async () => {
  config.autoApprove = true;
  const single = await join('Ana', { gender: 'woman', wantsToMeet: 'men' });
  const friend = await join('Bea', { single: false });
  const pick = await join('Cal', { gender: 'man', wantsToMeet: 'women' });
  const { endorsementId } = await lineFor(single, friend);
  const { introId } = await suggest(friend, endorsementId, pick);
  await call('POST', `/intros/${introId}/decision`, { token: pick.token, body: { decision: 'no' } });
  // Ana never learns there was anyone. Cal no longer sees it either.
  assert.deepEqual((await call('GET', '/intros', { token: single.token })).json, []);
  assert.equal((await call('GET', `/intros/${introId}`, { token: single.token })).status, 404);
  assert.deepEqual((await call('GET', '/intros', { token: pick.token })).json, []);

  // The other way round: the pick says yes, the single passes, and the pick is not told.
  const pick2 = await join('Dan', { gender: 'man', wantsToMeet: 'women' });
  const second = await suggest(friend, endorsementId, pick2);
  await call('POST', `/intros/${second.introId}/decision`, { token: pick2.token, body: { decision: 'yes' } });
  await call('POST', `/intros/${second.introId}/decision`, { token: single.token, body: { decision: 'no' } });
  const dan = await call('GET', '/intros', { token: pick2.token });
  assert.equal(dan.json.length, 1);
  assert.equal(dan.json[0].myDecision, 'yes');
  assert.equal(dan.json[0].matchId, null);
  assert.ok(!('theirDecision' in dan.json[0]));
});

test('without a membership, the second introduction arrives with no name and no photo', async () => {
  config.autoApprove = true;
  const single = await join('Eve', { gender: 'woman', wantsToMeet: 'men' });
  const friend = await join('Fay', { single: false });
  const { endorsementId } = await lineFor(single, friend);
  const first = await join('Gus', { gender: 'man', wantsToMeet: 'women' });
  const second = await join('Hal', { gender: 'man', wantsToMeet: 'women' });
  const one = await suggest(friend, endorsementId, first);
  const two = await suggest(friend, endorsementId, second);
  await call('POST', `/intros/${one.introId}/decision`, { token: first.token, body: { decision: 'yes' } });
  await call('POST', `/intros/${two.introId}/decision`, { token: second.token, body: { decision: 'yes' } });

  const list = (await call('GET', '/intros', { token: single.token })).json;
  const locked = list.find((i: any) => i.id === two.introId);
  assert.equal(list.find((i: any) => i.id === one.introId).firstName, 'Gus');
  assert.equal(locked.locked, true);
  assert.deepEqual(Object.keys(locked).sort(), ['age', 'askedFirst', 'city', 'id', 'locked', 'matchId', 'myDecision', 'via', 'viaFriendOf', 'why']);
  assert.ok(!JSON.stringify(locked).includes('Hal'));
  assert.equal((await call('GET', `/intros/${two.introId}`, { token: single.token })).status, 403);
  assert.equal((await call('POST', `/intros/${two.introId}/decision`, { token: single.token, body: { decision: 'yes' } })).status, 403);

  // The app cannot switch membership on by itself.
  assert.equal((await call('PATCH', '/me', { token: single.token, body: { membership: 'paid' } })).status, 400);
  // A recorded payment opens the rest.
  const kane = await staff();
  await call('POST', `/admin/people/${single.id}/payment`, { token: kane.token, body: { provider: 'manual' } });
  assert.equal((await call('GET', `/intros/${two.introId}`, { token: single.token })).json.firstName, 'Hal');
});

test('an invitation works once, expires, can be cancelled, and then reveals nothing', async () => {
  const single = await join('Ivy');
  const friend = await join('Jon', { single: false });
  const other = await join('Kit', { single: false });
  const ended = { state: 'ended' };

  const used = await call('POST', '/invitations', { token: single.token });
  await call('POST', `/invitations/by-code/${used.json.code}/reply`, { token: friend.token, body: { howTheyKnow: 'Work', line: 'Funniest person in any room.' } });
  assert.deepEqual((await call('GET', `/invitations/by-code/${used.json.code}`)).json, ended);
  assert.equal((await call('POST', `/invitations/by-code/${used.json.code}/reply`, { token: other.token, body: { howTheyKnow: 'Work', line: 'A second go at the same link.' } })).status, 404);

  const expired = await call('POST', '/invitations', { token: single.token });
  await pool.query(`update invitations set expires_at = now() - interval '1 minute' where id = $1`, [expired.json.id]);
  assert.deepEqual((await call('GET', `/invitations/by-code/${expired.json.code}`)).json, ended);

  const cancelled = await call('POST', '/invitations', { token: single.token });
  assert.equal((await call('DELETE', `/invitations/${cancelled.json.id}`, { token: other.token })).status, 200); // someone else: no effect
  assert.equal((await call('GET', `/invitations/by-code/${cancelled.json.code}`)).json.state, 'open');
  await call('DELETE', `/invitations/${cancelled.json.id}`, { token: single.token });
  assert.deepEqual((await call('GET', `/invitations/by-code/${cancelled.json.code}`)).json, ended);

  assert.deepEqual((await call('GET', '/invitations/by-code/not-a-real-code')).json, ended);
  // The link itself carries only the code.
  assert.match(used.json.url, /#c=[A-Za-z0-9_-]{40,}$/);
  assert.equal(codeFrom(used.json.url), used.json.code);
  // The code is not stored: only a hash of it is.
  assert.equal((await pool.query('select count(*)::int as n from invitations where code_hash = $1', [used.json.code])).rows[0].n, 0);
  // A person cannot answer their own link.
  const own = await call('POST', '/invitations', { token: single.token });
  assert.equal((await call('POST', `/invitations/by-code/${own.json.code}/reply`, { token: single.token, body: { howTheyKnow: 'Me', line: 'I am excellent, honestly.' } })).status, 409);
});

test('a suggested pair waits for a person at Nudge unless automatic approval is on', async () => {
  config.autoApprove = false;
  const single = await join('Lea', { gender: 'woman', wantsToMeet: 'men' });
  const friend = await join('Max', { single: false });
  const pick = await join('Ned', { gender: 'man', wantsToMeet: 'women' });
  const { endorsementId } = await lineFor(single, friend);
  const { introId } = await suggest(friend, endorsementId, pick);
  assert.deepEqual((await call('GET', '/intros', { token: pick.token })).json, []);
  const kane = await staff();
  const queue = await call('GET', '/admin/introductions', { token: kane.token });
  const row = queue.json.find((r: any) => r.id === introId);
  assert.equal(row.fitsBothPreferences, true);
  await call('POST', `/admin/introductions/${introId}/review`, { token: kane.token, body: { review: 'approved' } });
  assert.equal((await call('GET', '/intros', { token: pick.token })).json.length, 1);

  // With automatic approval on, a pair that does not fit both preferences still waits.
  config.autoApprove = true;
  const mismatch = await join('Oli', { gender: 'man', wantsToMeet: 'men' });
  const m = await suggest(friend, endorsementId, mismatch);
  assert.equal((await pool.query('select review from introductions where id = $1', [m.introId])).rows[0].review, 'pending');
});

test('a request can be passed on: the second friend invites, and both names are shown', async () => {
  config.autoApprove = true;
  const single = await join('Pia', { gender: 'woman', wantsToMeet: 'men' });
  const tom = await join('Tom', { single: false });
  const sam = await join('Sam', { single: false });
  const outsider = await join('Uli', { single: false });
  const pick = await join('Raf', { gender: 'man', wantsToMeet: 'women' });
  const { endorsementId } = await lineFor(single, tom, 'Kind, sharp, terrible at mini golf.');

  // Someone the request was never passed to cannot invite for Pia, or pass it on.
  assert.equal((await call('POST', `/endorsements/${endorsementId}/meet-invitations`, { token: outsider.token, body: {} })).status, 404);
  assert.equal((await call('POST', `/endorsements/${endorsementId}/pass-invitations`, { token: outsider.token })).status, 404);

  const pass = await call('POST', `/endorsements/${endorsementId}/pass-invitations`, { token: tom.token });
  assert.match(pass.json.url, /\/introduce#c=/);
  // Before signing in, Sam learns who passed it and nothing about Pia.
  assert.deepEqual((await call('GET', `/invitations/by-code/${pass.json.code}`)).json, { state: 'open', kind: 'pass', from: 'Tom' });
  // Pia is told her request was passed on, and not to whom.
  const piaLines = (await call('GET', '/endorsements', { token: single.token })).json;
  assert.equal(piaLines[0].passedOn, true);
  assert.ok(!JSON.stringify(piaLines).includes('Sam'));
  const taken = await call('POST', `/invitations/by-code/${pass.json.code}/accept`, { token: sam.token });
  assert.deepEqual(taken.json, { kind: 'pass', endorsementId, firstName: 'Pia', line: 'Kind, sharp, terrible at mini golf.' });
  // The link is spent.
  assert.equal((await call('POST', `/invitations/by-code/${pass.json.code}/accept`, { token: outsider.token })).status, 404);

  // Sam invites Raf. Raf's card for Pia names Sam, and says whose friend Sam is.
  const inv = await call('POST', `/endorsements/${endorsementId}/meet-invitations`, { token: sam.token, body: { why: 'Just a hunch' } });
  assert.equal(inv.status, 200);
  const accepted = await call('POST', `/invitations/by-code/${inv.json.code}/accept`, { token: pick.token });
  const card = (await call('GET', '/intros', { token: pick.token })).json[0];
  assert.equal(card.firstName, 'Pia');
  assert.equal(card.via, 'Sam');
  assert.equal(card.viaFriendOf, 'Tom');
  await call('POST', `/intros/${accepted.json.introductionId}/decision`, { token: pick.token, body: { decision: 'yes' } });
  const hers = (await call('GET', '/intros', { token: single.token })).json[0];
  assert.equal(hers.via, 'Sam');
  assert.equal(hers.viaFriendOf, 'Tom');
  // Sam never sees Pia's profile, her introductions or anything else about her.
  assert.deepEqual((await call('GET', '/intros', { token: sam.token })).json, []);
  assert.deepEqual((await call('GET', '/friends', { token: sam.token })).json, []);
  // An ordinary introduction, straight from the friend, names only the friend.
  const direct = await join('Vin', { gender: 'man', wantsToMeet: 'women' });
  await suggest(tom, endorsementId, direct);
  const plain = (await call('GET', '/intros', { token: direct.token })).json[0];
  assert.equal(plain.via, 'Tom');
  assert.equal(plain.viaFriendOf, null);
});

test('an age range replaces the date of birth: not needed to sign up, shown as a range', async () => {
  config.autoApprove = true;
  // Signing up with only a phone number and a code.
  const phone = '+64215559301';
  const start = await call('POST', '/auth/start', { body: { phone } });
  const made = await call('POST', '/auth/verify', { body: { phone, code: start.json.devCode } });
  assert.equal(made.status, 200);
  assert.equal(made.json.isNew, true);
  const token = made.json.token;
  await call('PATCH', '/me', { token, body: { firstName: 'Rua', city: 'Auckland', gender: 'woman', wantsToMeet: 'men', isSingle: true } });
  // Without an age range the profile is not finished, so nobody can be shown it.
  assert.equal((await call('GET', '/me', { token })).json.profileComplete, false);
  // Only the listed ranges are accepted, and none starts under 18.
  for (const bad of ['16-17', '17', '0-18', '30']) assert.equal((await call('PATCH', '/me', { token, body: { ageRange: bad } })).status, 400, bad);
  assert.equal((await call('PATCH', '/me', { token, body: { ageRange: '26-30' } })).status, 200);
  const me = (await call('GET', '/me', { token })).json;
  assert.equal(me.profileComplete, true);
  assert.equal(me.age, '26–30');
  assert.equal(me.ageRange, '26-30');
  await call('POST', '/me/consents', { token, body: { purpose: 'terms' } });
  await call('POST', '/me/consents', { token, body: { purpose: 'matching' } });
  // Someone she is introduced to sees the range, never a date.
  const rua = { token, phone, id: (await pool.query('select id from people where phone = $1', [phone])).rows[0].id as string, name: 'Rua' };
  const friend = await join('Ari', { single: false });
  const pick = await join('Tama', { gender: 'man', wantsToMeet: 'women' });
  const { endorsementId } = await lineFor(rua, friend);
  await suggest(friend, endorsementId, pick);
  const card = (await call('GET', '/intros', { token: pick.token })).json[0];
  assert.equal(card.firstName, 'Rua');
  assert.equal(card.age, '26–30');
  assert.ok(!JSON.stringify(card).includes('dateOfBirth'));
  // Her export holds no date of birth, because she never gave one.
  assert.ok(!('dateOfBirth' in (await call('GET', '/me/export', { token })).json));
});
