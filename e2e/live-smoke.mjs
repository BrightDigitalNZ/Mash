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
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, permissions: ['clipboard-read', 'clipboard-write'] });
const page = await ctx.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
const text = () => page.evaluate(() => document.body.innerText);
const tap = async (label, o = {}) => { const el = page.getByRole(o.role ?? 'button', { name: label, exact: o.exact ?? false }).first(); await el.waitFor({ timeout: 15000 }); await el.click(); await page.waitForTimeout(o.wait ?? 700); };
const path = () => new URL(page.url()).pathname;

await page.goto(APP + '/', { waitUntil: 'networkidle', timeout: 60000 }); await page.waitForTimeout(2500);
check('the first screen loads and says how it works', (await text()).includes('You ask a friend to set you up.'));
await tap("I'm single"); await tap('Get started');
await page.getByLabel('Mobile number').fill('21' + String(1000000 + Math.floor(Math.random() * 8000000)));
await tap('Text me a code', { wait: 2500 });
check('without the tester code, sign-in asks for it', (await text()).includes('Tester code'));
await page.getByLabel('Tester code').fill('wrong guess'); await tap('Text me a code', { wait: 2500 });
check('a wrong tester code is refused', (await text()).includes('That tester code is not right.'));
await page.getByLabel('Tester code').fill(CODE); await tap('Text me a code', { wait: 3000 });
check('the right tester code moves on to the sign-in code', (await text()).includes('Enter the code'));
await tap('Continue', { exact: true, wait: 2500 });
await page.getByLabel('Day').fill('03'); await page.getByLabel('Month').fill('03'); await page.getByLabel('Year').fill('1991'); await tap('Create my account', { wait: 3500 });
check('an account is created', path() === '/signup/about', path());
await page.getByLabel('Your first name').fill('Smoke'); await tap('Woman', { exact: true }); await tap('Men', { exact: true }); await page.getByRole('checkbox').first().click(); await tap('Next', { exact: true, wait: 4000 });
check('the ask screen opens', path() === '/signup/friends' && (await text()).includes('Ask them out loud first'), path());
await page.getByLabel("Your friend's first name").fill('Test'); await tap('Send Test their link', { wait: 3500 });
const link = /https:\/\/\S+#c=[A-Za-z0-9_-]+/.exec(await page.evaluate(() => navigator.clipboard.readText()))?.[0] ?? '';
check('a private link is made on the published address', link.startsWith(APP + '/introduce#c='), link.replace(/c=.{6}.*/, 'c=…'));
await page.goto(APP + '/me', { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
await tap('Help and legal'); await tap('Delete my account', { role: 'link' }); await tap('Delete everything', { wait: 4000 });
check('the test account is deleted', path() === '/' && (await text()).includes("I'm single"), path());
check('no script errors', errors.length === 0, errors.slice(0, 2).join(' | '));
console.log(`\n${results.filter(Boolean).length} of ${results.length} checks passed`);
await browser.close(); process.exit(results.every(Boolean) ? 0 : 1);
