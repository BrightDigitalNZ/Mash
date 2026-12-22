// The whole journey with three real accounts, each in its own browser, against a running
// server and a live build of the app. Mia is single. Tom is her friend. Leo is someone Tom
// knows. Nothing is faked on the way: every step is a tap or a typed field, and every link
// is the one the app produced.
//
// Needs: the server running with DEV_CODES=1 and AUTO_APPROVE=1, and the live web build
// served at APP. See server/README.md.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node-tools/node_modules/playwright/index.js')); }

const APP = process.env.APP ?? 'http://localhost:4174';
const shots = process.env.SHOTS ?? '';
const SLOW = Number(process.env.SLOW ?? 1);
const TESTER_CODE = process.env.TESTER_CODE ?? '';
const results = [];
const check = (name, ok, detail = '') => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); };

// Test machine only: this container's network proxy mishandles a browser that shares one
// connection between the app's address and the server's. With NODE_NET=1, the browser's
// calls to the server are made by the test machine instead, which goes through the proxy
// cleanly. The app and the server are exactly the same; only the transport changes.
async function viaNode(ctx) {
  if (!process.env.NODE_NET) return;
  await ctx.route(/nudge-api-one\.vercel\.app/, async (route) => {
    for (let i = 0; i < 3; i++) {
      try { const response = await route.fetch({ timeout: 30000 }); return route.fulfill({ response }); } catch { await new Promise((r) => setTimeout(r, 800)); }
    }
    return route.abort();
  });
}

const browser = await chromium.launch();
async function person(name) {
  const ctx = await browser.newContext({ locale: 'en-NZ', timezoneId: 'Pacific/Auckland', viewport: { width: 390, height: 664 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, permissions: ['clipboard-read', 'clipboard-write'] }); await viaNode(ctx);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const text = () => page.evaluate(() => document.body.innerText);
  const tap = async (label, o = {}) => { const el = page.getByRole(o.role ?? 'button', { name: label, exact: o.exact ?? false }).first(); await el.waitFor({ timeout: 10000 }); await el.click(); await page.waitForTimeout((o.wait ?? 500) * SLOW); };
  const go = async (path) => { await page.goto(path.startsWith('http') ? path : APP + path, { waitUntil: 'networkidle' }); await page.waitForTimeout(700 * SLOW); };
  const clip = () => page.evaluate(() => navigator.clipboard.readText());
  const shot = (n) => (shots ? page.screenshot({ path: `${shots}/${n}.png` }) : null);
  const waitFor = async (words, ms = 12000) => { const end = Date.now() + ms; while (Date.now() < end) { if ((await text()).includes(words)) return true; await page.waitForTimeout(400); } return false; };
  // The mobile number screen. The account is made here, last, after the person has set
  // up. The test server hands the code back, so it is already filled in.
  const signIn = async (number, o = {}) => {
    await page.getByLabel('Mobile number').fill(number);
    if (o.consent !== false && (await page.getByRole('checkbox').count())) await page.getByRole('checkbox').first().click();
    await tap('Text me a code', { wait: 900 });
    // Closed testing on the published app: the server asks for the tester code first.
    if (TESTER_CODE && (await text()).includes('Tester code')) { await page.getByLabel('Tester code').fill(TESTER_CODE); await tap('Text me a code', { wait: 1200 }); }
    await tap('Continue', { exact: true, wait: 2000 });
  };
  // "Let's get you set up", then the age range.
  const basics = async (first, gender, wants, range = '26–30') => {
    await page.getByLabel('First name').fill(first);
    await tap(gender, { exact: true }); await tap(wants, { exact: true });
    await tap('Next', { exact: true, wait: 800 });
    await tap(`Age ${range}`, { exact: true }); await tap('Next', { exact: true, wait: 1200 });
  };
  const remove = async () => { try { await go('/me'); await tap('Help and legal'); await tap('Delete my account', { role: 'link' }); await tap('Delete everything', { wait: 3000 }); return true; } catch { return false; } };
  return { name, page, text, tap, go, clip, shot, waitFor, signIn, basics, errors, remove, path: () => new URL(page.url()).pathname };
}
// A New Zealand mobile number, typed the way people type them.
const rnd = () => '021 ' + String(1000000 + Math.floor(Math.random() * 8999999));
// The whole link as shared, including a tester code if it carries one.
const linkIn = (s) => /https?:\/\/\S+#c=[A-Za-z0-9_-]+(&t=[a-z0-9-]+)?/.exec(s)?.[0];

const mia = await person('Mia'); const tom = await person('Tom'); const leo = await person('Leo');

// --- Mia signs up and asks a friend -----------------------------------------------------
await mia.go('/'); await mia.page.waitForTimeout(1500); await mia.shot('00-welcome');
{ const t = await mia.text(); const fits = await mia.page.evaluate(() => [...document.querySelectorAll('[role=button]')].filter((b) => /single/.test(b.getAttribute('aria-label') || '')).every((b) => { const r = b.getBoundingClientRect(); return r.bottom <= window.innerHeight && r.top >= 0; }));
check('the first screen says in one line what this is for', t.includes('FIND LOVE THROUGH YOUR FRIENDS.'));
check('each button says who you are and what you get', t.includes("I'm single") && t.includes('Ask my friends to set me up*') && t.includes('I have a single friend') && t.includes('Set them up with someone I know'));
check('the price is on the first screen, on two lines', t.includes('*Your first introduction is free.\nThen $49 once, the launch price. No subscription.'));
check('both buttons are on screen without scrolling', fits);
check('no sign-in on the first screen, and sound is a speaker button', !t.includes('Sign in') && (await mia.page.getByRole('button', { name: 'Turn sound on' }).count()) === 1); }
check('no prototype banner in the live app', !(await mia.text()).includes('Prototype') && !(await mia.text()).includes('Give feedback any time'));
await mia.tap("I'm single");
{ const t = await mia.text();
check('the next screen leads with what Nudge does for her', t.includes('Tired of swiping? Let your friends set you up.') && t.indexOf('Tired of swiping') < t.indexOf('Good to know'));
check('then, smaller, who can see her, what a no means and what it costs', t.includes('Nobody can look you up.') && t.includes('A no stays private.') && t.includes('Then $49 once')); }
await mia.shot('00b-before-you-start'); await mia.tap('Get started');
check('the first thing asked is her name, not her number', mia.path() === '/signup/about' && (await mia.text()).includes("Let's get you set up"));
await mia.basics('Mia', 'Woman', 'Men', '26–30');
check('her number comes last, with the reason, and the country already filled in', mia.path() === '/signup/phone' && (await mia.text()).includes('So your friends know it is really you') && (await mia.page.getByRole('button', { name: /New Zealand, \+64/ }).count()) === 1, mia.path());
await mia.shot('00c-phone');
await mia.signIn(rnd());
check('Mia reaches Ask your friends', mia.path() === '/signup/friends', mia.path());
check('Mia is told to ask in person first, and given the words', (await mia.text()).includes('Ask them out loud first.') && (await mia.text()).includes('Can I send you a link?'));
await mia.page.getByLabel("Your friend's first name").fill('Tom');
await mia.tap('Send Tom their link', { wait: 1500 });
check('Mia\'s list names the friend each link went to', (await mia.text()).includes('Tom') && (await mia.text()).includes('Link ready'));
const askLink = linkIn(await mia.clip());
check('Mia gets a private link carrying only a code', !!askLink && !/Mia|woman|men/i.test(askLink.split('#')[1]), askLink ? askLink.replace(/c=.{6}.*/, 'c=…') : 'no link');
await mia.shot('01-mia-asked');

// --- Tom opens the link, writes a line, invites Leo ----------------------------------------
await tom.go(askLink);
check('Tom can write his line straight away, before any sign-in', (await tom.text()).includes('Mia asked you for an intro') && (await tom.text()).includes('Your line about Mia'));
check('Tom is shown what each person will see, and what a no means', (await tom.text()).includes('What each person sees') && (await tom.text()).includes('If anyone says no, Nudge tells nobody.'));
await tom.page.getByLabel('Your first name').fill('Tom');
await tom.page.getByLabel('How you know Mia').fill('Flatmates, 3 years');
await tom.page.getByLabel('Your line about Mia').fill('Best cook I know. Terrible at karaoke.');
await tom.shot('02-tom-line');
await tom.tap('Next', { exact: true, wait: 1200 });
check('only then is Tom asked for his number, to send it', tom.path() === '/signup/phone' && (await tom.text()).includes('I agree to the terms and privacy policy.'), tom.path());
await tom.page.getByLabel('Mobile number').fill(rnd()); await tom.page.getByRole('checkbox').first().click(); await tom.tap('Text me a code', { wait: 1500 });
if (TESTER_CODE) check('Tom, who arrived by Mia\'s link, is not asked for a tester code', !(await tom.text()).includes('Tester code') && (await tom.text()).includes('Enter the code'));
await tom.tap('Continue', { exact: true, wait: 3000 });
check('after signing in, his line is sent without retyping and he is asked who Mia should meet', tom.path() === '/introduce' && (await tom.waitFor('Who should Mia meet?')), tom.path());
await tom.tap('Same sense of humour'); await tom.tap('Share an invitation', { wait: 1800 });
const meetLink = linkIn(await tom.clip());
check('Tom gets a link for Leo', !!meetLink && meetLink !== askLink);
check('the message to Leo says nothing private about Mia beyond her first name', !/cook|karaoke/i.test(await tom.clip()));
await tom.tap('Done', { exact: true }); await tom.shot('03-tom-done');
await tom.tap("See friends I've introduced", { wait: 1500 });
check('Tom sees Mia on his Friends tab', (await tom.text()).includes('Mia'));

// --- the used link is dead ------------------------------------------------------------------
const stranger = await person('Stranger');
await stranger.go(askLink);
check('the used link shows "ended" to anyone else', (await stranger.text()).includes('This link has ended.') && !(await stranger.text()).includes('Mia'));

// --- Mia reads what Tom wrote and keeps it ----------------------------------------------------
await mia.go('/signup/replies');
check('Mia sees Tom\'s line waiting for her', await mia.waitFor('Best cook I know. Terrible at karaoke.'));
await mia.tap('Keep what Tom wrote', { wait: 900 });
await mia.go('/intros');
check('Mia has no introductions yet: Leo has not answered', !(await mia.text()).includes('Leo'));

// --- Leo follows Tom's link ------------------------------------------------------------------
await leo.go(meetLink);
const teaser = await leo.text();
check('Leo is told Tom has someone in mind, and not who', teaser.includes("Tom thinks you'd be great with someone") && !teaser.includes('Mia'));
await leo.shot('04-leo-teaser');
await leo.tap('Create my profile');
await leo.basics('Leo', 'Man', 'Women', '31–35');
await leo.signIn(rnd());
check('Leo lands on his introductions', leo.path() === '/intros', leo.path());
check('Leo sees Mia, with the line she kept and who it came through', await leo.waitFor('Mia, 26–30') && (await leo.text()).includes('Best cook I know') && (await leo.text()).includes('Introduced by Tom'));
await leo.shot('05-leo-sees-mia');
await leo.tap('Say hi', { exact: true, wait: 1800 });
check('Leo has said hi and waits', (await leo.text()).includes('You said hi'));

// --- now Mia sees Leo --------------------------------------------------------------------------
await mia.go('/intros');
check('Mia now sees Leo, with his age range', await mia.waitFor('Leo, 31–35'));
await mia.shot('06-mia-sees-leo');
await mia.tap('Say hi', { exact: true, wait: 2200 });
check('both said hi: Mia gets the match screen', mia.path().startsWith('/match/') && (await mia.text()).includes('You both said hi'), mia.path());
await mia.tap('Start chatting', { wait: 1500 });
await mia.page.getByLabel('Say something').fill('Hi Leo. Tom says you can take a joke.');
await mia.tap('Send', { exact: true, wait: 1500 });
check('Mia\'s message shows as delivered', (await mia.text()).includes('Delivered'));

// --- Leo replies; Mia sees it without doing anything -------------------------------------------
await leo.go('/chats');
check('Leo has a chat with Mia', await leo.waitFor('Mia'));
await leo.tap('Chat with Mia', { wait: 1800 });
check('Leo reads Mia\'s message', await leo.waitFor('Tom says you can take a joke'));
await leo.page.getByRole('button', { name: /^Mia: Hi Leo/ }).first().click(); await leo.page.waitForTimeout(600);
await leo.page.getByLabel('Say something').fill('He would say that. Dinner Thursday?');
await leo.tap('Send', { exact: true, wait: 1500 });
check('Mia sees the reply arrive on its own', await mia.waitFor('Dinner Thursday?', 15000));
check('Mia sees that Leo read her message', await mia.waitFor('Read', 8000));
await mia.page.waitForTimeout(4500);
check('Mia sees the heart Leo put on her message', (await mia.page.locator('[aria-label^="You: Hi Leo"][aria-label$=", hearted"]').count()) === 1);
await mia.shot('07-mia-chat'); await leo.shot('08-leo-chat');

// --- Tom cannot see any of it -------------------------------------------------------------------
await tom.go('/chats');
check('Tom has no chats', (await tom.text()).includes('Quiet in here'));
await tom.go('/intros');
check('Tom sees no introductions of theirs', !(await tom.text()).includes('Leo'));

// --- report and block -----------------------------------------------------------------------------
await mia.tap('Report or block'); await mia.tap('Made me feel unsafe'); await mia.tap('Report and block'); await mia.tap('Done', { exact: true, wait: 2000 });
check('after Mia reports, the chat is gone for her', mia.path() === '/chats' && !(await mia.text()).includes('Leo'));
await leo.go('/chats'); await leo.page.waitForTimeout(1500);
check('and gone for Leo', !(await leo.text()).includes('Mia'));

// --- Mia deletes her account -----------------------------------------------------------------------
await mia.go('/me'); await mia.tap('Help and legal'); await mia.tap('Delete my account', { role: 'link' }); await mia.tap('Delete everything', { wait: 2500 });
check('Mia is signed out and back at the start', mia.path() === '/' && (await mia.text()).includes("I'm single"), mia.path());
await tom.go('/matchmaker'); await tom.page.waitForTimeout(1500);
check('Mia is gone from Tom\'s Friends tab', !(await tom.text()).includes('Mia'));

if (process.env.CLEANUP) { const gone = [await tom.remove(), await leo.remove()]; check('the test accounts are removed afterwards', gone.every(Boolean)); }
for (const p of [mia, tom, leo, stranger]) check(`no script errors for ${p.name}`, p.errors.length === 0, p.errors.slice(0, 2).join(' | '));
console.log(`\n${results.filter(Boolean).length} of ${results.length} checks passed`);
await browser.close();
process.exit(results.every(Boolean) ? 0 : 1);
