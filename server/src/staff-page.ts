// The team's page, as one self-contained document. No outside scripts, fonts or trackers.
// It keeps the sign-in only for as long as the browser tab is open.
export const staffPage = (appUrl: string) => /* html */ `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>Nudge team</title>
<style>
  :root { --bg:#0F100E; --card:#1C2117; --line:#33392c; --text:#F3EEE4; --muted:#B7B3A6; --pink:#FFB8C9; --ok:#9FD6A4; --bad:#FF9B8A; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--text); font:16px/1.5 system-ui, -apple-system, Segoe UI, sans-serif; }
  header { display:flex; align-items:center; gap:16px; padding:14px 20px; border-bottom:1px solid var(--line); flex-wrap:wrap; }
  h1 { font-size:22px; margin:0; letter-spacing:-.5px; } h1 span { color:var(--pink); }
  h2 { font-size:18px; margin:24px 0 10px; }
  nav { display:flex; gap:6px; flex-wrap:wrap; }
  button { font:inherit; color:var(--text); background:transparent; border:1.5px solid var(--line); border-radius:999px; padding:7px 14px; cursor:pointer; }
  button.on, button.primary { background:var(--text); color:#232a1c; border-color:var(--text); }
  button.danger { border-color:var(--bad); color:var(--bad); }
  button:disabled { opacity:.45; cursor:default; }
  main { padding:8px 20px 60px; max-width:1100px; }
  input, textarea, select { font:inherit; color:var(--text); background:#161a12; border:1.5px solid var(--line); border-radius:12px; padding:9px 12px; width:100%; }
  label { display:block; color:var(--muted); font-size:14px; margin:12px 0 4px; }
  table { border-collapse:collapse; width:100%; } th, td { text-align:left; padding:9px 10px; border-bottom:1px solid var(--line); vertical-align:top; font-size:15px; }
  th { color:var(--muted); font-weight:600; font-size:13px; text-transform:uppercase; letter-spacing:.4px; }
  .card { background:var(--card); border-radius:18px; padding:16px; margin:10px 0; }
  .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(190px,1fr)); gap:10px; }
  .num { font-size:30px; font-weight:800; } .muted { color:var(--muted); } .ok { color:var(--ok); } .bad { color:var(--bad); }
  .row { display:flex; gap:8px; flex-wrap:wrap; align-items:center; } .narrow { max-width:420px; }
  pre { white-space:pre-wrap; word-break:break-word; background:#161a12; border-radius:12px; padding:12px; font-size:14px; }
  img.photo { max-width:260px; max-height:340px; border-radius:12px; display:block; }
</style>
</head>
<body>
<header><h1>nudge<span>.</span> team</h1><nav id="nav"></nav><span style="flex:1"></span><button id="out" hidden>Sign out</button></header>
<main id="main"></main>
<script>
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const when = (t) => t ? new Date(t).toLocaleString() : '';
let token = sessionStorage.getItem('t') || '', key = sessionStorage.getItem('k') || '', tab = 'Numbers';

async function api(method, path, body) {
  const res = await fetch(path, { method, headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(key ? { 'X-Staff-Key': key } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || 'error');
  return json;
}
function signOut() { sessionStorage.clear(); token = ''; key = ''; render(); }
$('out').onclick = signOut;

const APP = ${JSON.stringify(appUrl)};
const TABS = ['Numbers', 'Pairs to check', 'Reports', 'People', 'Photos', 'Feedback', 'Who looked at what'];
function nav() {
  $('nav').innerHTML = token ? TABS.map((t) => '<button class="' + (t === tab ? 'on' : '') + '" data-tab="' + t + '">' + t + '</button>').join('') : '';
  $('out').hidden = !token;
  document.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { tab = b.dataset.tab; render(); });
}
const ask = (q) => { const r = prompt(q); return r && r.trim().length >= 3 ? r.trim() : null; };
const REASON = 'Why are you opening this? It is written to the log.';

const views = {
  async signIn(m) {
    m.innerHTML = '<div class="narrow"><h2>Team sign-in</h2>' +
      '<p class="muted">This page is for the Nudge team. To use the app itself, go to <a href="' + APP + '" style="color:var(--pink)">' + APP.replace('https://', '') + '</a>.</p>' +
      '<label for="cc">Country</label><select id="cc"><option value="+64">New Zealand +64</option><option value="+61">Australia +61</option><option value="+44">United Kingdom +44</option><option value="+1">United States +1</option></select>' +
      '<label for="ph">Mobile number</label><input id="ph" placeholder="21 123 4567" inputmode="tel" autocomplete="tel" />' +
      '<label for="tester">Tester code</label><input id="tester" autocomplete="off" autocapitalize="none" />' +
      '<p class="muted" style="font-size:14px;margin:6px 0 0">Texts are switched off during testing. The tester code is the short phrase the team was given. With it, your sign-in code is filled in for you.</p>' +
      '<div class="row" style="margin-top:12px"><button id="send" class="primary">Get my code</button></div>' +
      '<div id="step2" hidden><label for="code">Six-digit code</label><input id="code" inputmode="numeric" maxlength="6" />' +
      '<div id="dobrow" hidden><label>Date of birth, to create your account</label><div class="row"><input id="dd" placeholder="Day" inputmode="numeric" maxlength="2" style="width:90px" /><input id="mm" placeholder="Month" inputmode="numeric" maxlength="2" style="width:90px" /><input id="yy" placeholder="Year" inputmode="numeric" maxlength="4" style="width:120px" /></div></div>' +
      '<label for="pass">Team passphrase</label><input id="pass" type="password" autocomplete="off" />' +
      '<div class="row" style="margin-top:12px"><button id="go" class="primary">Sign in</button></div></div><p id="msg" class="bad"></p></div>';
    // The number as the server wants it: country code, then the digits with any leading 0 dropped.
    const phone = () => { const raw = $('ph').value.trim(); if (raw.startsWith('+')) return raw.replace(/[^+\d]/g, ''); return $('cc').value + raw.replace(/\D/g, '').replace(/^0+/, ''); };
    const WHY = {
      test_access_needed: 'Type the tester code first. If you typed one, it is not right.',
      phone_not_valid: 'That number does not look right. Type it without the country code, like 21 123 4567.',
      wait_a_moment: 'A code was just made for this number. Wait 30 seconds and try again.',
      slow_down: 'Too many tries. Give it a minute.',
      sign_in_closed: 'Sign-in is not open yet.',
      code_not_valid: 'That code is not right, or it has run out. Tap "Get my code" again.',
      date_of_birth_not_valid: 'That date does not look right.',
      adults_only: 'Nudge is for people aged 18 and over.',
      account_suspended: 'This account is suspended.',
    };
    const say = (e, fallback) => { $('msg').textContent = WHY[e.message] || fallback; };
    $('send').onclick = async () => {
      $('msg').textContent = '';
      try {
        const out = await api('POST', '/auth/start', { phone: phone(), accessKey: $('tester').value.trim() || undefined });
        $('step2').hidden = false;
        if (out.devCode) $('code').value = out.devCode;
      } catch (e) { say(e, 'Could not get a code. Check your connection and try again.'); }
    };
    $('go').onclick = async () => {
      $('msg').textContent = '';
      const dob = $('dobrow').hidden ? undefined : $('yy').value.padStart(4, '0') + '-' + $('mm').value.padStart(2, '0') + '-' + $('dd').value.padStart(2, '0');
      let out;
      try { out = await api('POST', '/auth/verify', { phone: phone(), code: $('code').value.trim(), dateOfBirth: dob }); }
      catch (e) {
        // A number with no account yet: the code was right, so ask for the one thing missing.
        if (e.message === 'date_of_birth_needed') { $('dobrow').hidden = false; $('msg').textContent = 'This number is new. Add your date of birth and tap "Sign in" again.'; }
        else say(e, 'That did not work. Tap "Get my code" and try again.');
        return;
      }
      token = out.token; key = $('pass').value;
      try {
        await api('POST', '/admin/join').catch(() => {});
        await api('GET', '/admin/summary');
        sessionStorage.setItem('t', token); sessionStorage.setItem('k', key); render();
      } catch (e) { token = ''; key = ''; $('msg').textContent = 'The team passphrase is not right. Your code was fine: tap "Get my code" again, then retype the passphrase.'; }
    };
  },
  async 'Numbers'(m) {
    const s = await api('GET', '/admin/summary');
    const names = { people:'Accounts', singles:'Singles', enrolledSingles:'Enrolled singles', friendRequests:'Friend requests sent', friendRequestsOpened:'Requests opened', friendReplies:'Friends who replied', linesWritten:'Lines written', suggestionsSent:'People put forward', introductions:'Pairs created', introductionsWaitingForReview:'Pairs waiting for you', introductionsShownToBoth:'Shown to both', mutualYes:'Both said yes', payments:'Payments', refunds:'Refunds', openReports:'Open reports', reportsOlderThan24Hours:'Reports open over 24 hours', photosWaiting:'Photos waiting for you' };
    const alert = ['introductionsWaitingForReview', 'openReports', 'reportsOlderThan24Hours', 'photosWaiting'];
    m.innerHTML = '<h2>The numbers</h2><div class="grid">' + Object.keys(names).map((k) => '<div class="card"><div class="num ' + (alert.includes(k) && s[k] > 0 ? 'bad' : '') + '">' + s[k] + '</div><div class="muted">' + names[k] + '</div></div>').join('') + '</div><p class="muted">People, pairs, invitations, payments and refunds are counted separately. One person can be in several pairs.</p>';
  },
  async 'Pairs to check'(m) {
    const rows = await api('GET', '/admin/introductions?review=pending');
    const who = (p) => p ? esc(p.firstName || 'No name yet') + ', ' + (p.age ?? '?') + ', ' + esc(p.city) + '<br><span class="muted">' + esc(p.gender || '?') + ', wants ' + esc(p.wantsToMeet || '?') + (p.isSingle ? '' : ', not marked single') + '</span>' : 'Gone';
    m.innerHTML = '<h2>Pairs to check</h2><p class="muted">A friend put these two forward. Nobody sees anything until you approve.</p>' + (rows.length ? '<table><tr><th>The single</th><th>The person put forward</th><th>Through</th><th>Fit</th><th></th></tr>' + rows.map((r) => '<tr><td>' + who(r.a) + '</td><td>' + who(r.b) + '</td><td>' + esc(r.via || '') + '<br><span class="muted">' + esc(r.why || '') + '</span></td><td>' + (r.fitsBothPreferences ? '<span class="ok">Fits both</span>' : '<span class="bad">Does not fit both</span>') + '<br>' + (r.sameCity ? 'Same city' : '<span class="bad">Different cities</span>') + '</td><td class="row"><button class="primary" data-ok="' + r.id + '">Approve</button><button data-no="' + r.id + '">Reject</button></td></tr>').join('') + '</table>' : '<p>Nothing waiting.</p>');
    m.querySelectorAll('[data-ok]').forEach((b) => b.onclick = async () => { await api('POST', '/admin/introductions/' + b.dataset.ok + '/review', { review: 'approved' }); render(); });
    m.querySelectorAll('[data-no]').forEach((b) => b.onclick = async () => { await api('POST', '/admin/introductions/' + b.dataset.no + '/review', { review: 'rejected' }); render(); });
  },
  async 'Reports'(m) {
    const rows = await api('GET', '/admin/reports?status=open');
    m.innerHTML = '<h2>Open reports</h2><p class="muted">Each one needs an answer within 24 hours. Urgent ones are listed first.</p>' + (rows.length ? '<table><tr><th>Reason</th><th>Opened</th><th>Hours open</th><th></th></tr>' + rows.map((r) => '<tr><td>' + (r.urgent ? '<b class="bad">URGENT</b> ' : '') + esc(r.reason) + '</td><td>' + when(r.createdAt) + '</td><td class="' + (r.hoursOpen >= 24 ? 'bad' : '') + '">' + r.hoursOpen + '</td><td><button data-open="' + r.id + '">Open</button></td></tr>').join('') + '</table>' : '<p>No open reports.</p>') + '<div id="detail"></div>';
    m.querySelectorAll('[data-open]').forEach((b) => b.onclick = async () => {
      const reason = ask(REASON); if (!reason) return;
      const r = await api('GET', '/admin/reports/' + b.dataset.open + '?reason=' + encodeURIComponent(reason));
      $('detail').innerHTML = '<div class="card"><h2 style="margin-top:0">' + esc(r.reason) + '</h2><p class="muted">What the reporter added</p><pre>' + esc(r.context.detail || 'Nothing added.') + '</pre><p class="muted">The reported profile, as it stood</p><pre>' + esc(JSON.stringify(r.context.profile ?? r.context, null, 2)) + '</pre>' + (r.context.chat ? '<p class="muted">The chat at the time, oldest first</p><pre>' + esc(r.context.chat.map((x) => when(x.created_at) + '  ' + (x.from_person === r.reportedPersonId ? 'REPORTED PERSON' : 'reporter') + ': ' + x.body).join('\\n')) + '</pre>' : '') + (r.context.message ? '<p class="muted">The message that was stopped</p><pre>' + esc(r.context.message) + '</pre>' : '') + '<label for="notes">What you did and why</label><textarea id="notes" rows="3"></textarea><div class="row" style="margin-top:12px"><button id="ans" class="primary">Answered, no action</button><button id="sus" class="danger">Suspend the reported person</button></div></div>';
      const answer = async (action) => { const notes = $('notes').value.trim(); if (notes.length < 3) { alert('Write what you did first.'); return; } await api('POST', '/admin/reports/' + r.id + '/answer', { notes, action, close: true }); render(); };
      $('ans').onclick = () => answer('none'); $('sus').onclick = () => answer('suspend');
    });
  },
  async 'People'(m) {
    const rows = await api('GET', '/admin/people');
    m.innerHTML = '<h2>People</h2><p class="muted">First names only here. Opening a profile asks for your reason and is logged.</p><table><tr><th>Name</th><th>City</th><th>Single</th><th>Membership</th><th>Status</th><th>Joined</th><th></th></tr>' + rows.map((p) => '<tr><td>' + esc(p.firstName || 'No name yet') + (p.role === 'staff' ? ' <span class="muted">team</span>' : '') + '</td><td>' + esc(p.city) + '</td><td>' + (p.isSingle ? 'Yes' : 'No') + '</td><td>' + esc(p.membership) + '</td><td class="' + (p.status === 'active' ? '' : 'bad') + '">' + esc(p.status) + '</td><td>' + when(p.createdAt) + '</td><td><button data-person="' + p.id + '">Open</button></td></tr>').join('') + '</table><div id="detail"></div>';
    m.querySelectorAll('[data-person]').forEach((b) => b.onclick = async () => {
      const reason = ask(REASON); if (!reason) return;
      const p = await api('GET', '/admin/people/' + b.dataset.person + '?reason=' + encodeURIComponent(reason));
      $('detail').innerHTML = '<div class="card"><h2 style="margin-top:0">' + esc(p.firstName) + ', ' + (p.age ?? '?') + '</h2><p>' + esc(p.city) + ' · ' + esc(p.gender || '') + ' · wants ' + esc(p.wantsToMeet || '') + ' · ' + esc(p.membership) + ' · ' + esc(p.status) + ' · reports against: ' + p.reportsAgainst + '</p><pre>' + esc(p.blurb || 'No blurb.') + '</pre><p class="muted">Payments</p>' + (p.payments.length ? '<table>' + p.payments.map((x) => '<tr><td>' + (x.amount_cents / 100).toFixed(2) + ' ' + esc(x.currency) + '</td><td>' + esc(x.provider) + '</td><td>' + esc(x.status) + '</td><td>' + when(x.paid_at) + '</td><td>' + (x.status === 'paid' ? '<button data-refund="' + x.id + '">Refund</button>' : esc(x.refund_reason || '')) + '</td></tr>').join('') + '</table>' : '<p>None.</p>') + '<div class="row" style="margin-top:12px">' + (p.membership === 'paid' ? '' : '<button id="pay" class="primary">Record a payment</button>') + (p.status === 'suspended' ? '<button id="unsus">Lift the suspension</button>' : '<button id="sus" class="danger">Suspend</button>') + '<button id="del" class="danger">Delete account</button></div></div>';
      if ($('pay')) $('pay').onclick = async () => { if (!confirm('Record that ' + (p.firstName || 'this person') + ' has paid? Their membership switches on.')) return; await api('POST', '/admin/people/' + p.id + '/payment', { provider: 'manual' }); render(); };
      if ($('sus')) $('sus').onclick = async () => { const why = ask('Why are you suspending this account?'); if (!why) return; await api('POST', '/admin/people/' + p.id + '/status', { status: 'suspended', reason: why }); render(); };
      $('del').onclick = async () => { const why = ask('Why are you deleting this account? For example: deletion request by email, or test account.'); if (!why) return; if (!confirm('Delete ' + (p.firstName || 'this account') + ' for good? Their profile, photos, chats and lines go now. This cannot be undone.')) return; await api('POST', '/admin/people/' + p.id + '/delete', { reason: why }); render(); };
      if ($('unsus')) $('unsus').onclick = async () => { const why = ask('Why are you lifting the suspension?'); if (!why) return; await api('POST', '/admin/people/' + p.id + '/status', { status: 'active', reason: why }); render(); };
      document.querySelectorAll('[data-refund]').forEach((x) => x.onclick = async () => { const why = ask('Why is this being refunded? A refund ends the membership.'); if (!why) return; await api('POST', '/admin/payments/' + x.dataset.refund + '/refund', { reason: why }); render(); });
    });
  },
  async 'Photos'(m) {
    const rows = await api('GET', '/admin/photos');
    m.innerHTML = '<h2>Photos to check</h2><p class="muted">Nobody else sees a photo until you approve it.</p>' + (rows.length ? rows.map((p) => '<div class="card"><img class="photo" data-photo="' + p.id + '" alt="Photo waiting to be checked" /><div class="row" style="margin-top:10px"><button class="primary" data-pok="' + p.id + '">Approve</button><button data-pno="' + p.id + '">Reject</button><span class="muted">' + when(p.created_at) + '</span></div></div>').join('') : '<p>Nothing waiting.</p>');
    m.querySelectorAll('[data-photo]').forEach(async (img) => { const res = await fetch('/admin/photos/' + img.dataset.photo + '/file', { headers: { Authorization: 'Bearer ' + token, 'X-Staff-Key': key } }); if (res.ok) img.src = URL.createObjectURL(await res.blob()); });
    m.querySelectorAll('[data-pok]').forEach((b) => b.onclick = async () => { await api('POST', '/admin/photos/' + b.dataset.pok + '/review', { status: 'approved' }); render(); });
    m.querySelectorAll('[data-pno]').forEach((b) => b.onclick = async () => { await api('POST', '/admin/photos/' + b.dataset.pno + '/review', { status: 'rejected' }); render(); });
  },
  async 'Feedback'(m) {
    const rows = await api('GET', '/admin/feedback');
    m.innerHTML = '<h2>Feedback from the app</h2>' + (rows.length ? rows.map((f) => '<div class="card"><div>' + esc(f.body) + '</div><div class="muted">' + when(f.created_at) + '</div></div>').join('') : '<p>None yet.</p>');
  },
  async 'Who looked at what'(m) {
    const rows = await api('GET', '/admin/audit');
    m.innerHTML = '<h2>Who looked at what</h2><p class="muted">Every time someone on the team opened a profile, a report or a photo, and why.</p><table><tr><th>When</th><th>Who</th><th>Did</th><th>What</th><th>Reason</th></tr>' + rows.map((a) => '<tr><td>' + when(a.created_at) + '</td><td>' + esc(a.staff || '') + '</td><td>' + esc(a.action) + '</td><td>' + esc(a.subject_type) + '</td><td>' + esc(a.reason) + '</td></tr>').join('') + '</table>';
  },
};
async function render() {
  nav();
  const m = $('main');
  try { await (token ? views[tab] : views.signIn)(m); }
  catch (e) { if (token) { m.innerHTML = '<p class="bad">That did not load. You may have been signed out.</p>'; } }
}
render();
</script>
</body>
</html>`;
