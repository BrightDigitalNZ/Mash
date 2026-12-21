// A short check of the published app: one person signs up with the tester code, sees the
// ask screen, makes a link, and then deletes their account so nothing is left behind.
// Run with TESTER_CODE set. APP defaults to the published address.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node-tools/node_modules/playwright/index.js')); }
const APP = process.env.APP ?? 'https://nudge-intros.vercel.app';
const CODE = process.env.TESTER_CODE ?? '';
if (!CODE) { console.error('Set TESTER_CODE'); process.exit(2); }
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
const ctx = await browser.newContext({ locale: 'en-NZ', timezoneId: 'Pacific/Auckland', viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, permissions: ['clipboard-read', 'clipboard-write'] }); await viaNode(ctx);
const page = await ctx.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
const text = () => page.evaluate(() => document.body.innerText);
const tap = async (label, o = {}) => { const el = page.getByRole(o.role ?? 'button', { name: label, exact: o.exact ?? false }).first(); await el.waitFor({ timeout: 15000 }); await el.click(); await page.waitForTimeout(o.wait ?? 700); };
const path = () => new URL(page.url()).pathname;

await page.goto(APP + '/', { waitUntil: 'networkidle', timeout: 60000 }); await page.waitForTimeout(2500);
check('the first screen loads and says what this is for', (await text()).includes('FIND LOVE THROUGH YOUR FRIENDS.'));
await tap("I'm single"); await tap('Get started');
check('the first thing asked is a first name', path() === '/signup/about', path());
await page.getByLabel('First name').fill('Smoke'); await tap('Woman', { exact: true }); await tap('Men', { exact: true }); await tap('Next', { exact: true, wait: 1000 });
await tap('Age 26–30', { exact: true }); await tap('Next', { exact: true, wait: 1500 });
check('the mobile number comes after setting up', path() === '/signup/phone', path());
await page.getByLabel('Mobile number').fill('021 ' + String(1000000 + Math.floor(Math.random() * 8000000)));
await page.getByRole('checkbox').first().click();
await tap('Text me a code', { wait: 2500 });
check('without the tester code, sign-in asks for it', (await text()).includes('Tester code'));
await page.getByLabel('Tester code').fill('wrong guess'); await tap('Text me a code', { wait: 2500 });
check('a wrong tester code is refused', (await text()).includes('That tester code is not right.'));
await page.getByLabel('Tester code').fill(CODE.split(' ').map((w) => w[0].toUpperCase() + w.slice(1)).join(', ') + '.'); await tap('Text me a code', { wait: 3000 });
check('the right tester code moves on to the sign-in code', (await text()).includes('Enter the code'));
await tap('Continue', { exact: true, wait: 4500 });
check('the account is made and the ask screen opens', path() === '/signup/friends' && (await text()).includes('Ask them out loud first.'), path());
await page.getByLabel("Your friend's first name").fill('Test'); await tap('Send Test their link', { wait: 3500 });
const shared = await page.evaluate(() => navigator.clipboard.readText());
const link = /https:\/\/\S+#c=[A-Za-z0-9_-]+/.exec(shared)?.[0] ?? '';
check('the link a tester sends carries the tester code, so their friend is not asked', /#c=[A-Za-z0-9_-]+&t=[a-z0-9-]+/.test(shared));
check('a private link is made on the published address', link.startsWith(APP + '/introduce#c='), link.replace(/c=.{6}.*/, 'c=…'));
await page.goto(APP + '/me', { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
await tap('Help and legal'); await tap('Delete my account', { role: 'link' }); await tap('Delete everything', { wait: 4000 });
check('the test account is deleted', path() === '/' && (await text()).includes("I'm single"), path());
// A tester's link carries the code, so the app never asks for it.
{ const ctx2 = await browser.newContext({ locale: 'en-NZ', timezoneId: 'Pacific/Auckland', viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true }); await viaNode(ctx2); const p2 = await ctx2.newPage();
  const t2 = () => p2.evaluate(() => document.body.innerText);
  const tap2 = async (label, o = {}) => { const el = p2.getByRole('button', { name: label, exact: o.exact ?? false }).first(); await el.waitFor({ timeout: 15000 }); await el.click(); await p2.waitForTimeout(o.wait ?? 700); };
  await p2.goto(APP + '/#t=' + CODE.trim().replace(/ +/g, '-'), { waitUntil: 'networkidle', timeout: 60000 }); await p2.waitForTimeout(2500);
  await tap2("I'm single"); await tap2('Get started');
  await p2.getByLabel('First name').fill('Smoke'); await tap2('Woman', { exact: true }); await tap2('Men', { exact: true }); await tap2('Next', { exact: true, wait: 1000 });
  await tap2('Age 26–30', { exact: true }); await tap2('Next', { exact: true, wait: 1500 });
  await p2.getByLabel('Mobile number').fill('021 ' + String(1000000 + Math.floor(Math.random() * 8000000)));
  await p2.getByRole('checkbox').first().click();
  await tap2('Text me a code', { wait: 3500 });
  check('with a tester link, sign-in goes straight to the code without asking', (await t2()).includes('Enter the code') && !(await t2()).includes('Tester code'));
  await ctx2.close(); }
check('no script errors', errors.length === 0, errors.slice(0, 2).join(' | '));
console.log(`\n${results.filter(Boolean).length} of ${results.length} checks passed`);
await browser.close(); process.exit(results.every(Boolean) ? 0 : 1);
