// The parts of the live app the first journey does not touch: a friend who starts it
// themselves, a single who joins from that friend's link, profile details and a photo,
// a second introduction that stays locked until payment, passing on someone, and signing
// out and back in. Needs the server with DEV_CODES=1, AUTO_APPROVE=1, AUTO_APPROVE_PHOTOS=1.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node-tools/node_modules/playwright/index.js')); }

const APP = process.env.APP ?? 'http://localhost:4174';
const shots = process.env.SHOTS ?? '';
const PHOTO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'photos', 'you-1.jpg');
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
  const ctx = await browser.newContext({ locale: 'en-NZ', timezoneId: 'Pacific/Auckland', viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, permissions: ['clipboard-read', 'clipboard-write'] }); await viaNode(ctx);
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  const text = () => page.evaluate(() => document.body.innerText);
  const tap = async (label, o = {}) => { const el = page.getByRole(o.role ?? 'button', { name: label, exact: o.exact ?? false }).first(); await el.waitFor({ timeout: 10000 }); await el.click(); await page.waitForTimeout((o.wait ?? 500) * SLOW); };
  const go = async (p) => { await page.goto(p.startsWith('http') ? p : APP + p, { waitUntil: 'networkidle' }); await page.waitForTimeout(700 * SLOW); };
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

const zoe = await person('Zoe'); const bel = await person('Bel'); const abe = await person('Abe'); const cal = await person('Cal');

// --- Zoe starts it herself ---------------------------------------------------------------
await zoe.go('/'); await zoe.tap('I have a single friend');
check('Zoe is told what each person will see before she starts', (await zoe.text()).includes('Your friend sees it first.') && (await zoe.text()).includes('Free for you. Always.'));
await zoe.tap('Get started');
check('Zoe goes straight to writing her line', (await zoe.text()).includes('Your line about them'));
await zoe.page.getByLabel('Your first name').fill('Zoe');
await zoe.page.getByLabel('How you know your friend').fill('Sisters');
await zoe.page.getByLabel('Your line about them').fill('She will out-walk and out-laugh you.');
await zoe.tap('Next', { exact: true, wait: 1200 });
check('only then is Zoe asked for her number', zoe.path() === '/signup/phone', zoe.path());
await zoe.signIn(rnd()); await zoe.page.waitForTimeout(2000);
check('Zoe is asked to send it to her friend', (await zoe.text()).includes('Send it to your friend'));
await zoe.tap('Share invitation', { wait: 1500 });
const joinLink = linkIn(await zoe.clip());
check('Zoe gets a link for her friend', !!joinLink && joinLink.includes('/invite#c='));
await zoe.tap('Next', { exact: true });
await zoe.tap('Share an invitation', { wait: 1800 }); const meetAbe = linkIn(await zoe.clip());
await zoe.tap('Share another invitation', { wait: 1800 }); const meetCal = linkIn(await zoe.clip());
check('Zoe invites two people, each with their own link', !!meetAbe && !!meetCal && meetAbe !== meetCal && (await zoe.text()).includes('2 people invited'));
await zoe.tap('Pass it on', { wait: 1800 }); const passLink = linkIn(await zoe.clip());
check('Zoe can pass the request on, with a third kind of link', !!passLink && passLink !== meetCal && (await zoe.text()).includes('Passed on'));
await zoe.tap('Done', { exact: true });

// --- Bel follows Zoe's link -----------------------------------------------------------------
await bel.go(joinLink);
check('Bel sees what Zoe wrote about her, before signing in', (await bel.text()).includes('Zoe introduced you on Nudge') && (await bel.text()).includes('She will out-walk and out-laugh you.'));
await bel.shot('10-bel-invite');
await bel.tap('Accept and join');
const belNumber = rnd();
await bel.basics('Bel', 'Woman', 'Men', '31–35'); await bel.signIn(belNumber);
check('Bel lands on what her friend wrote', bel.path() === '/signup/replies' && (await bel.waitFor('She will out-walk')), bel.path());
await bel.tap('Keep what Zoe wrote', { wait: 900 }); await bel.tap('Continue', { exact: true, wait: 1200 });
check('Bel has no introductions yet and is told what to do', bel.path() === '/intros' && (await bel.text()).includes('Time to nudge more friends'));

// --- Bel fills in her profile ---------------------------------------------------------------
await bel.go('/signup/profile');
const chooser = bel.page.waitForEvent('filechooser');
await bel.tap('Add a photo');
await (await chooser).setFiles(PHOTO);
check('Bel\'s photo uploads and shows', await bel.page.locator('img[alt="Your photo 1"], [aria-label="Your photo 1"]').first().waitFor({ timeout: 15000 }).then(() => true).catch(() => false));
await bel.shot('11-bel-photo');
await bel.tap('More about you'); await bel.page.getByLabel('Job').fill('Vet nurse'); await bel.tap('Save', { exact: true, wait: 1200 });
await bel.tap('Deal-breakers'); await bel.tap('They smoke: No'); await bel.tap('Save', { exact: true, wait: 1200 });
await bel.tap('Save', { exact: true, wait: 1500 });
await bel.go('/intro/you');
check('Bel\'s own profile shows her job and her friend\'s line', (await bel.waitFor('Vet nurse')) && (await bel.text()).includes('She will out-walk'));

// --- Dee was passed the request by Zoe: she invites Eli without ever seeing Bel -----------------
const dee = await person('Dee'); const eli = await person('Eli');
await dee.go(passLink);
check('Dee is told Zoe passed it on, and nothing about Bel yet', (await dee.text()).includes('Zoe thinks you might know someone') && !(await dee.text()).includes('Bel'));
await dee.page.getByLabel('Your first name').fill('Dee'); await dee.tap('Continue', { exact: true, wait: 1200 });
await dee.signIn(rnd()); await dee.page.waitForTimeout(2500);
check('after signing in, Dee learns who it is for and reads what Zoe wrote', (await dee.text()).includes('Who should Bel meet?') && (await dee.text()).includes('She will out-walk and out-laugh you.'));
await dee.shot('14-dee-picks');
await dee.tap('Share an invitation', { wait: 1800 }); const meetEli = linkIn(await dee.clip());
await dee.tap('Done', { exact: true }); await dee.go('/intros'); await dee.page.waitForTimeout(1200);
check('Dee sees nothing of Bel herself', !(await dee.text()).includes('Bel'));
await eli.go(meetEli); await eli.tap('Create my profile'); await eli.basics('Eli', 'Man', 'Women'); await eli.signIn(rnd());
check('Eli sees Bel, introduced by Dee, a friend of Zoe', (await eli.waitFor('Bel, 31–35')) && (await eli.text()).includes('Introduced by Dee, a friend of Zoe'));
await eli.shot('15-eli-chain');

// --- Abe and Cal each follow their link and say hi ---------------------------------------------
for (const [who, link, first] of [[abe, meetAbe, 'Abe'], [cal, meetCal, 'Cal']]) {
  await who.go(link); await who.tap('Create my profile'); await who.basics(first, 'Man', 'Women', first === 'Abe' ? '36–40' : '26–30'); await who.signIn(rnd());
  check(`${first} sees Bel with her photo`, (await who.waitFor('Bel, 31–35')) && (await who.page.evaluate(() => [...document.querySelectorAll('img')].some((i) => i.src.includes('/photos/') && i.naturalWidth > 0))));
  if (first === 'Abe') {
    await who.page.getByRole('button', { name: /^Bel, 3/ }).first().click(); await who.page.waitForTimeout(1200);
    check('Abe opens Bel\'s full profile', (await who.text()).includes('Vet nurse') && (await who.text()).includes('Introduced by Zoe'));
    await who.shot('12-abe-profile'); await who.go('/intros');
  }
  await who.tap('Say hi', { exact: true, wait: 1800 });
}

// --- Bel: one free, one locked ---------------------------------------------------------------------
await bel.go('/intros');
check('Bel sees two introductions', await bel.waitFor('2 introductions from your friends'));
check('the first is free and named', (await bel.text()).includes('Abe, 36–40'));
await bel.tap('Next intro', { wait: 1000 });
const lockedText = await bel.text();
check('the second has no name and no face', !lockedText.includes('Cal') && lockedText.includes('Name and face unlock when you join'));
await bel.shot('13-bel-locked');
await bel.tap('See who they are', { wait: 1000 });
check('Bel is shown the launch price with the refund condition beside it', bel.path() === '/membership' && (await bel.text()).includes('LAUNCH PRICE') && (await bel.text()).includes('$49') && (await bel.text()).includes('If nobody says yes back, you get your $49 back.'));
await bel.tap('Pay $49 once', { wait: 1500 });
check('with no payment set up yet, she is told nothing was charged', (await bel.text()).includes('Nothing was charged'));
await bel.tap('Continue', { exact: true, wait: 1200 });

// --- Bel passes on Abe; Abe is not told -----------------------------------------------------------
await bel.go('/intros'); await bel.tap('Not for me', { exact: true, wait: 1500 });
check('Bel is told it is noted and private', (await bel.text()).includes('Noted.') && (await bel.text()).includes("won't know"));
await bel.tap('Not for me', { exact: true, wait: 1500 });
await bel.go('/intros'); await bel.page.waitForTimeout(1500);
check('Abe is gone from Bel\'s list', !(await bel.text()).includes('Abe'));
await abe.go('/intros'); await abe.page.waitForTimeout(1200);
check('Abe still just sees that he said hi', (await abe.text()).includes('You said hi') && !(await abe.text()).toLowerCase().includes('passed'));

// --- sign out and back in ---------------------------------------------------------------------------
await bel.go('/me'); await bel.tap('Sign out', { wait: 2000 });
check('Bel is signed out', bel.path() === '/' && (await bel.text()).includes("I'm single"));
await bel.tap("I'm single");
check('there is a way back in for members, after the first screen', (await bel.text()).includes('Already on Nudge? Sign in'));
await bel.tap('Already on Nudge? Sign in', { role: 'link' }); await bel.signIn(belNumber, { consent: false });
await bel.page.waitForTimeout(1500);
check('Bel signs back in without being asked her date of birth again, and goes straight to her introductions', bel.path() === '/intros' && !(await bel.text()).includes('date of birth'), bel.path());
await bel.go('/me'); check('her membership status is shown', (await bel.waitFor('Not a member yet')));

if (process.env.CLEANUP) { const gone = []; for (const p of [zoe, bel, abe, cal, dee, eli]) gone.push(await p.remove()); check('the test accounts are removed afterwards', gone.every(Boolean)); }
for (const p of [zoe, bel, abe, cal, dee, eli]) check(`no script errors for ${p.name}`, p.errors.length === 0, p.errors.slice(0, 2).join(' | '));
console.log(`\n${results.filter(Boolean).length} of ${results.length} checks passed`);
await browser.close();
process.exit(results.every(Boolean) ? 0 : 1);
