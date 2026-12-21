// Block, report, permissions, photos, chat extras, deletion and staff access.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import { call, config, fresh, join, lineFor, pool, staff, suggest, type Who } from './helpers.js';

before(fresh);
after(() => pool.end());

// Two people who have both said yes, plus the friend who introduced them.
async function matched(a = 'Ana', b = 'Ben'): Promise<{ single: Who; pick: Who; friend: Who; introId: string; matchId: string }> {
  config.autoApprove = true;
  const single = await join(a, { gender: 'woman', wantsToMeet: 'men' });
  const friend = await join('Tom', { single: false });
  const pick = await join(b, { gender: 'man', wantsToMeet: 'women' });
  const { endorsementId } = await lineFor(single, friend);
  const { introId } = await suggest(friend, endorsementId, pick);
  await call('POST', `/intros/${introId}/decision`, { token: pick.token, body: { decision: 'yes' } });
  const yes = await call('POST', `/intros/${introId}/decision`, { token: single.token, body: { decision: 'yes' } });
  return { single, pick, friend, introId, matchId: yes.json.matchId };
}

test('blocking is immediate and works in both directions', async () => {
  const { single, pick, introId, matchId } = await matched();
  await call('POST', `/matches/${matchId}/messages`, { token: pick.token, body: { text: 'Hello' } });
  assert.equal((await call('POST', `/intros/${introId}/block`, { token: single.token })).status, 200);
  for (const who of [single, pick]) {
    assert.deepEqual((await call('GET', '/intros', { token: who.token })).json, []);
    assert.deepEqual((await call('GET', '/matches', { token: who.token })).json, []);
    assert.equal((await call('GET', `/matches/${matchId}/messages`, { token: who.token })).status, 404);
    assert.equal((await call('POST', `/matches/${matchId}/messages`, { token: who.token, body: { text: 'still there?' } })).status, 404);
    assert.equal((await call('GET', `/intros/${introId}`, { token: who.token })).status, 404);
  }
});

test('a report opens a case with a copy of what was reported, blocks, and reaches staff', async () => {
  const { single, pick, introId, matchId } = await matched('Cat', 'Dev');
  await call('POST', `/matches/${matchId}/messages`, { token: pick.token, body: { text: 'You owe me a reply' } });
  const r = await call('POST', `/intros/${introId}/report`, { token: single.token, body: { reason: 'Made me feel unsafe', detail: 'Kept pushing after I said no.' } });
  assert.equal(r.status, 200);
  assert.deepEqual((await call('GET', '/matches', { token: pick.token })).json, []);

  const kane = await staff();
  const open = (await call('GET', '/admin/reports', { token: kane.token })).json;
  const mine = open.find((x: any) => x.reason === 'Made me feel unsafe');
  assert.equal(mine.urgent, true);
  // Opening the case needs a reason, and the look is logged.
  assert.equal((await call('GET', `/admin/reports/${mine.id}`, { token: kane.token })).status, 400);
  const full = await call('GET', `/admin/reports/${mine.id}?reason=${encodeURIComponent('Handling the report')}`, { token: kane.token });
  assert.equal(full.json.context.chat[0].body, 'You owe me a reply');
  assert.equal(full.json.context.detail, 'Kept pushing after I said no.');
  const audit = (await call('GET', '/admin/audit', { token: kane.token })).json;
  assert.ok(audit.some((a: any) => a.action === 'viewed' && a.subject_type === 'report' && a.subject_id === mine.id && a.reason === 'Handling the report'));

  // Suspending the reported person signs them out everywhere, at once.
  await call('POST', `/admin/reports/${mine.id}/answer`, { token: kane.token, body: { notes: 'Suspended pending review.', action: 'suspend' } });
  assert.equal((await call('GET', '/me', { token: pick.token })).status, 401);
  // The copy survives even if the reported person's account is later removed.
  await pool.query('delete from people where id = $1', [pick.id]);
  assert.equal((await call('GET', `/admin/reports/${mine.id}?reason=follow+up`, { token: kane.token })).json.context.chat.length, 1);
});

test('the staff tool does not exist for a member, and a profile look needs a reason', async () => {
  const member = await join('Eli');
  for (const path of ['/admin/summary', '/admin/people', '/admin/reports', '/admin/audit', `/admin/people/${member.id}?reason=curious`]) {
    assert.equal((await call('GET', path, { token: member.token })).status, 404, path);
  }
  assert.equal((await call('PATCH', '/me', { token: member.token, body: { role: 'staff' } })).status, 400);
  const kane = await staff();
  assert.equal((await call('GET', `/admin/people/${member.id}`, { token: kane.token })).status, 400);
  assert.equal((await call('GET', `/admin/people/${member.id}?reason=refund+request`, { token: kane.token })).json.firstName, 'Eli');
  const summary = (await call('GET', '/admin/summary', { token: kane.token })).json;
  assert.ok(summary.people >= 2 && 'mutualYes' in summary && 'reportsOlderThan24Hours' in summary);
});

test('withdrawing permission for matching hides a person at once, and both times are kept', async () => {
  config.autoApprove = true;
  const single = await join('Fia', { gender: 'woman', wantsToMeet: 'men' });
  const friend = await join('Gil', { single: false });
  const pick = await join('Hugo', { gender: 'man', wantsToMeet: 'women' });
  const { endorsementId } = await lineFor(single, friend);
  await suggest(friend, endorsementId, pick);
  assert.equal((await call('GET', '/intros', { token: pick.token })).json.length, 1);
  await call('DELETE', '/me/consents/matching', { token: single.token });
  assert.deepEqual((await call('GET', '/intros', { token: pick.token })).json, []);
  const record = (await pool.query(`select given_at, withdrawn_at, wording_version from consents where person_id = $1 and purpose = 'matching'`, [single.id])).rows[0];
  assert.ok(record.given_at && record.withdrawn_at && record.wording_version);
  // Giving it again makes a new record and brings them back.
  await call('POST', '/me/consents', { token: single.token, body: { purpose: 'matching' } });
  assert.equal((await call('GET', '/intros', { token: pick.token })).json.length, 1);
  assert.equal((await pool.query(`select count(*)::int as n from consents where person_id = $1`, [single.id])).rows[0].n, 2);
});

test('someone who never gave permission for matching is shown to nobody', async () => {
  config.autoApprove = true;
  const single = await join('Ida', { gender: 'woman', wantsToMeet: 'men', consent: false });
  const friend = await join('Jay', { single: false });
  const pick = await join('Kai', { gender: 'man', wantsToMeet: 'women' });
  const { endorsementId } = await lineFor(single, friend);
  await suggest(friend, endorsementId, pick);
  assert.deepEqual((await call('GET', '/intros', { token: pick.token })).json, []);
});

test('read receipts need both people to have them on; hearts work on received messages only', async () => {
  const { single, pick, matchId } = await matched('Lia', 'Moe');
  const sent = await call('POST', `/matches/${matchId}/messages`, { token: single.token, body: { text: 'Hello Moe' } });
  let mine = (await call('GET', `/matches/${matchId}/messages`, { token: single.token })).json;
  assert.equal(mine.readReceipts, true);
  assert.equal(mine.messages[0].read, false);
  await call('POST', `/matches/${matchId}/read`, { token: pick.token });
  mine = (await call('GET', `/matches/${matchId}/messages`, { token: single.token })).json;
  assert.equal(mine.messages[0].read, true);
  // Moe turns his off: now neither of them is told.
  await call('PATCH', '/me', { token: pick.token, body: { readReceipts: false } });
  mine = (await call('GET', `/matches/${matchId}/messages`, { token: single.token })).json;
  assert.equal(mine.readReceipts, false);
  assert.equal(mine.messages[0].read, undefined);

  assert.equal((await call('POST', `/messages/${sent.json.id}/heart`, { token: single.token })).status, 404); // her own
  assert.deepEqual((await call('POST', `/messages/${sent.json.id}/heart`, { token: pick.token })).json, { hearted: true });
  assert.equal((await call('GET', `/matches/${matchId}/messages`, { token: single.token })).json.messages[0].hearted, true);
});

test('a message the automatic check stops is not delivered and goes to a person', async () => {
  const { single, pick, matchId } = await matched('Nia', 'Oz');
  const held = await call('POST', `/matches/${matchId}/messages`, { token: pick.token, body: { text: 'Can you send money to my account? I will pay you back.' } });
  assert.equal(held.json.held, true);
  assert.deepEqual((await call('GET', `/matches/${matchId}/messages`, { token: single.token })).json.messages, []);
  assert.equal((await call('GET', '/matches', { token: single.token })).json[0].last, null);
  assert.equal((await pool.query(`select count(*)::int as n from reports where reported = $1 and reason = 'Held by the automatic check'`, [pick.id])).rows[0].n, 1);
  // An ordinary message goes straight through.
  assert.equal((await call('POST', `/matches/${matchId}/messages`, { token: pick.token, body: { text: 'Dinner on Thursday?' } })).json.held, false);
});

test('unmatching ends the chat for both without blocking', async () => {
  const { single, pick, matchId } = await matched('Pia', 'Quin');
  await call('POST', `/matches/${matchId}/unmatch`, { token: single.token });
  assert.deepEqual((await call('GET', '/matches', { token: pick.token })).json, []);
  assert.equal((await call('POST', `/matches/${matchId}/messages`, { token: pick.token, body: { text: 'hello?' } })).status, 404);
});

test('telling the friend needs a yes from both people', async () => {
  const { single, pick, matchId } = await matched('Rae', 'Sol');
  await call('POST', `/matches/${matchId}/tell-friend`, { token: single.token, body: { tell: true } });
  const row = (await pool.query('select tell_friend_a, tell_friend_b from matches where id = $1', [matchId])).rows[0];
  assert.deepEqual(row, { tell_friend_a: true, tell_friend_b: false });
  assert.equal((await call('GET', '/matches', { token: pick.token })).json[0].tellFriend, false);
});

const PNG = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.alloc(200, 7)]).toString('base64');

test('a photo is seen only by its owner and by someone entitled to the full profile', async () => {
  config.autoApprove = true;
  config.autoApprovePhotos = false;
  const single = await join('Tia', { gender: 'woman', wantsToMeet: 'men' });
  const friend = await join('Uma', { single: false });
  const pick = await join('Vic', { gender: 'man', wantsToMeet: 'women' });
  const outsider = await join('Wes', { gender: 'man', wantsToMeet: 'women' });
  const up = await call('POST', '/me/photos', { token: single.token, body: { contentType: 'image/png', dataBase64: PNG } });
  assert.equal(up.json.status, 'pending');
  const { endorsementId } = await lineFor(single, friend);
  await suggest(friend, endorsementId, pick);
  const { signPhoto } = await import('../src/util.js');
  const as = (who: Who) => signPhoto(config.photoSecret, up.json.id, who.id);
  assert.equal((await call('GET', up.json.url)).status, 200); // her own, from the address she was given
  // Not yet checked by a person: nobody else gets it, and it is not on her card.
  assert.equal((await call('GET', as(pick))).status, 404);
  assert.deepEqual((await call('GET', '/intros', { token: pick.token })).json[0].photos, []);
  const kane = await staff();
  await call('POST', `/admin/photos/${up.json.id}/review`, { token: kane.token, body: { status: 'approved' } });
  const onCard = (await call('GET', '/intros', { token: pick.token })).json[0].photos;
  assert.equal(onCard.length, 1);
  assert.equal((await call('GET', onCard[0])).status, 200);
  // A correctly signed address for someone with no introduction still gets nothing.
  assert.equal((await call('GET', as(outsider))).status, 404);
  assert.equal((await call('GET', as(friend))).status, 404);
  // No signature, a changed signature, another viewer's signature, an expired one: nothing.
  assert.equal((await call('GET', `/photos/${up.json.id}`)).status, 404);
  assert.equal((await call('GET', onCard[0].replace(/s=.{6}/, 's=AAAAAA'))).status, 404);
  assert.equal((await call('GET', onCard[0].replace(`v=${pick.id}`, `v=${outsider.id}`))).status, 404);
  assert.equal((await call('GET', signPhoto(config.photoSecret, up.json.id, pick.id, Date.now() - 2 * 3600_000))).status, 404);
  // Once blocked, the address she already holds stops working.
  const list = (await call('GET', '/intros', { token: pick.token })).json;
  await call('POST', `/intros/${list[0].id}/block`, { token: single.token });
  assert.equal((await call('GET', onCard[0])).status, 404);
  // Twelve at most.
  for (let i = 1; i < 12; i++) assert.equal((await call('POST', '/me/photos', { token: single.token, body: { contentType: 'image/png', dataBase64: PNG } })).status, 200);
  assert.equal((await call('POST', '/me/photos', { token: single.token, body: { contentType: 'image/png', dataBase64: PNG } })).status, 409);
});

test('deleting an account clears it from the live system at once', async () => {
  const { single, pick, introId, matchId } = await matched('Xan', 'Yul');
  await call('POST', '/me/photos', { token: single.token, body: { contentType: 'image/png', dataBase64: PNG } });
  await call('POST', `/matches/${matchId}/messages`, { token: single.token, body: { text: 'Before I go' } });
  await call('POST', '/me/feedback', { token: single.token, body: { body: 'More photos please' } });
  const exported = (await call('GET', '/me/export', { token: single.token })).json;
  assert.equal(exported.profile.firstName, 'Xan');
  assert.equal(exported.messagesYouSent[0].body, 'Before I go');
  assert.equal(exported.linesAboutYou.length, 1);
  assert.ok(!JSON.stringify(exported).includes('Yul'));

  assert.deepEqual((await call('DELETE', '/me', { token: single.token })).json, { deleted: true });
  assert.equal((await call('GET', '/me', { token: single.token })).status, 401);
  for (const [table, col] of [['people', 'id'], ['sessions', 'person_id'], ['photos', 'person_id'], ['consents', 'person_id'], ['endorsements', 'about_person'], ['introductions', 'a_person'], ['messages', 'from_person']] as const) {
    assert.equal((await pool.query(`select count(*)::int as n from ${table} where ${col} = $1`, [single.id])).rows[0].n, 0, table);
  }
  assert.equal((await pool.query('select count(*)::int as n from photo_blobs b where not exists (select 1 from photos p where p.storage_key = b.storage_key)')).rows[0].n, 0);
  assert.deepEqual((await call('GET', '/intros', { token: pick.token })).json, []);
  assert.deepEqual((await call('GET', '/matches', { token: pick.token })).json, []);
  assert.equal((await call('GET', `/intros/${introId}`, { token: pick.token })).status, 404);
  // The same phone number can start again as a new person.
  const again = await call('POST', '/auth/start', { body: { phone: single.phone } });
  assert.equal((await call('POST', '/auth/verify', { body: { phone: single.phone, code: again.json.devCode, dateOfBirth: '1992-05-14' } })).json.isNew, true);
});

test('a friend-started line stays hidden until the invited single joins and keeps it', async () => {
  config.autoApprove = true;
  const friend = await join('Zoe', { single: false });
  const made = await call('POST', '/endorsements', { token: friend.token, body: { howTheyKnow: 'Sisters', line: 'She will out-walk and out-laugh you.' } });
  const pick = await join('Abe', { gender: 'man', wantsToMeet: 'women' });
  // The friend can line someone up before the single has even joined.
  const meet = await call('POST', `/endorsements/${made.json.endorsementId}/meet-invitations`, { token: friend.token, body: {} });
  assert.equal((await call('POST', `/invitations/by-code/${meet.json.code}/accept`, { token: pick.token })).status, 404); // nobody to meet yet
  const preview = await call('GET', `/invitations/by-code/${made.json.code}`);
  assert.deepEqual(preview.json, { state: 'open', kind: 'join', from: 'Zoe', line: 'She will out-walk and out-laugh you.', howTheyKnow: 'Sisters' });
  const single = await join('Bel', { gender: 'woman', wantsToMeet: 'men' });
  assert.equal((await call('POST', `/invitations/by-code/${made.json.code}/accept`, { token: single.token })).json.kind, 'join');
  assert.equal((await call('GET', '/endorsements', { token: single.token })).json[0].status, 'pending');
  assert.equal((await call('GET', '/friends', { token: friend.token })).json[0].status, 'joined');
  // The earlier meet link was not used up by the failed try, and works now.
  const accepted = await call('POST', `/invitations/by-code/${meet.json.code}/accept`, { token: pick.token });
  assert.equal(accepted.json.kind, 'meet');
  const card = (await call('GET', '/intros', { token: pick.token })).json[0];
  assert.equal(card.firstName, 'Bel');
  assert.deepEqual(card.lines, []); // she has not kept the line yet
});

test('a refund ends the membership, and the money trail is kept', async () => {
  const member = await join('Cy');
  const kane = await staff();
  await call('POST', `/admin/people/${member.id}/payment`, { token: kane.token, body: { provider: 'manual', providerRef: 'bank transfer' } });
  assert.equal((await call('GET', '/me', { token: member.token })).json.membership, 'paid');
  const pay = (await call('GET', `/admin/people/${member.id}?reason=refund+request`, { token: kane.token })).json.payments[0];
  await call('POST', `/admin/payments/${pay.id}/refund`, { token: kane.token, body: { reason: 'Guarantee claim: no mutual yes.' } });
  assert.equal((await call('GET', '/me', { token: member.token })).json.membership, 'free');
  const summary = (await call('GET', '/admin/summary', { token: kane.token })).json;
  assert.ok(summary.refunds >= 1);
});

test('the staff tool needs the team passphrase as a second step', async () => {
  const kane = await staff();
  config.staffKey = 'correct horse battery staple';
  try {
    assert.equal((await call('GET', '/admin/summary', { token: kane.token })).status, 404);
    const res = await (await import('./helpers.js')).app.request('/admin/summary', { headers: { Authorization: `Bearer ${kane.token}`, 'X-Staff-Key': 'wrong guess' } });
    assert.equal(res.status, 404);
    const ok = await (await import('./helpers.js')).app.request('/admin/summary', { headers: { Authorization: `Bearer ${kane.token}`, 'X-Staff-Key': 'correct horse battery staple' } });
    assert.equal(ok.status, 200);
  } finally {
    config.staffKey = '';
  }
  // With no passphrase set, the tool is off on anything but a test server.
  config.devCodes = false;
  try {
    assert.equal((await call('GET', '/admin/summary', { token: kane.token })).status, 404);
  } finally {
    config.devCodes = true;
  }
  // The page itself gives nothing away.
  const page = await (await import('./helpers.js')).app.request('/staff');
  const html = await page.text();
  assert.equal(page.status, 200);
  assert.ok(html.includes('Team sign-in') && !html.includes(kane.phone) && !html.includes(kane.id));
  assert.match(page.headers.get('content-security-policy') ?? '', /default-src 'none'/);
});

test('closed testing: only someone with the tester code can get a sign-in code', async () => {
  config.devCodes = false;
  config.testAccessKey = 'olive blush circle';
  try {
    const phone = '+64215557001';
    const none = await call('POST', '/auth/start', { body: { phone } });
    assert.equal(none.status, 403);
    assert.equal(none.json.error, 'test_access_needed');
    assert.equal((await call('POST', '/auth/start', { body: { phone, accessKey: 'a guess' } })).status, 403);
    // However it is typed on a phone, the right words are accepted.
    for (const typed of ['Olive, blush, circle.', 'olive-blush-circle', 'OLIVE  BLUSH  CIRCLE']) {
      assert.equal((await call('POST', '/auth/start', { body: { phone: `+6421555${7100 + typed.length}`, accessKey: typed } })).status, 200, typed);
    }
    assert.equal((await call('POST', '/auth/start', { body: { phone: '+64215557999', accessKey: 'olive blush' } })).status, 403);
    const ok = await call('POST', '/auth/start', { body: { phone, accessKey: ' Olive Blush Circle ' } });
    assert.equal(ok.status, 200);
    assert.match(ok.json.devCode, /^\d{6}$/);
    assert.equal((await call('POST', '/auth/verify', { body: { phone, code: ok.json.devCode, dateOfBirth: '1990-04-04' } })).status, 200);
  } finally {
    config.testAccessKey = '';
  }
  // With no tester code and no way to send a text, sign-in is closed to everyone.
  try {
    assert.equal((await call('POST', '/auth/start', { body: { phone: '+64215557002' } })).json.error, 'sign_in_closed');
  } finally {
    config.devCodes = true;
  }
});

test('giving the team passphrase after signing in makes someone part of the team', async () => {
  const who = await join('Nell', { single: false });
  const { app } = await import('./helpers.js');
  config.staffKey = 'four words kept secret';
  try {
    const wrong = await app.request('/admin/join', { method: 'POST', headers: { Authorization: `Bearer ${who.token}`, 'X-Staff-Key': 'not it' } });
    assert.equal(wrong.status, 404);
    assert.equal((await app.request('/admin/summary', { headers: { Authorization: `Bearer ${who.token}`, 'X-Staff-Key': 'four words kept secret' } })).status, 404);
    const right = await app.request('/admin/join', { method: 'POST', headers: { Authorization: `Bearer ${who.token}`, 'X-Staff-Key': 'four words kept secret' } });
    assert.equal(right.status, 200);
    assert.equal((await app.request('/admin/summary', { headers: { Authorization: `Bearer ${who.token}`, 'X-Staff-Key': 'four words kept secret' } })).status, 200);
    assert.equal((await app.request('/admin/join', { method: 'POST', headers: { 'X-Staff-Key': 'four words kept secret' } })).status, 401);
  } finally {
    config.staffKey = '';
  }
});

test('the team can delete an account for someone, with a reason, and it is logged', async () => {
  const member = await join('Del', { gender: 'woman', wantsToMeet: 'men' });
  const kane = await staff();
  assert.equal((await call('POST', `/admin/people/${member.id}/delete`, { token: kane.token, body: {} })).status, 400);
  assert.equal((await call('POST', `/admin/people/${member.id}/delete`, { token: member.token, body: { reason: 'test' } })).status, 404);
  assert.equal((await call('POST', `/admin/people/${kane.id}/delete`, { token: kane.token, body: { reason: 'oops' } })).status, 409);
  assert.deepEqual((await call('POST', `/admin/people/${member.id}/delete`, { token: kane.token, body: { reason: 'Deletion request by email' } })).json, { deleted: true });
  assert.equal((await call('GET', '/me', { token: member.token })).status, 401);
  assert.equal((await pool.query('select count(*)::int as n from people where id = $1', [member.id])).rows[0].n, 0);
  const audit = (await call('GET', '/admin/audit', { token: kane.token })).json;
  assert.ok(audit.some((a: any) => a.action === 'deleted account' && a.subject_id === member.id && a.reason === 'Deletion request by email'));
});
