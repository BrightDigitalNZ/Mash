// Signs up one person in the live app and reads every main screen, looking for any word
// that belongs to the demo: prototype, demo, pretend, made-up, simulated, scripted, or the
// testers' survey buttons.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node-tools/node_modules/playwright/index.js')); }
const APP = process.env.APP ?? 'http://localhost:4174';
const WORDS = /prototype|\bdemo\b|pretend(?! to be)|made[- ]up|simulated|scripted|Give feedback any time|Tell us what you think/i;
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
const npwCtx = await browser.newContext({ locale: 'en-NZ', timezoneId: 'Pacific/Auckland', viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true }); await viaNode(npwCtx);
const page = await npwCtx.newPage();
const tap = async (label, o = {}) => { const el = page.getByRole(o.role ?? 'button', { name: label, exact: o.exact ?? false }).first(); await el.waitFor({ timeout: 10000 }); await el.click(); await page.waitForTimeout(o.wait ?? 500); };
const text = () => page.evaluate(() => document.body.innerText);
let bad = 0, seen = 0;
const read = async (where) => { seen++; const t = await text(); const m = WORDS.exec(t); if (m) { bad++; console.log(`FOUND "${m[0]}" on ${where}: …${t.slice(Math.max(0, m.index - 50), m.index + 60).replace(/\n/g, ' ')}…`); } };
const go = async (p) => { await page.goto(APP + p, { waitUntil: 'networkidle' }); await page.waitForTimeout(900); await read(p); };
await go('/'); await go('/friend'); await go('/signup/hook');
await tap('Get started'); await read('basics');
await page.getByLabel('First name').fill('Ren'); await tap('Woman', { exact: true }); await tap('Everyone', { exact: true }); await tap('Next', { exact: true, wait: 900 }); await read('age');
await tap('Age 31–35', { exact: true }); await tap('Next', { exact: true, wait: 1200 }); await read('sign-in: number');
await page.getByLabel('Mobile number').fill('021 ' + String(1000000 + Math.floor(Math.random() * 8000000))); await page.getByRole('checkbox').first().click(); await tap('Text me a code', { wait: 900 }); await read('sign-in: code');
await tap('Continue', { exact: true, wait: 2500 }); await read('ask friends');
for (const p of ['/signup/replies', '/intros', '/chats', '/matchmaker', '/me', '/signup/profile', '/signup/more', '/signup/dealbreakers', '/membership', '/guarantee', '/terms', '/privacy', '/introduce', '/intro/you']) await go(p);
await go('/me'); await tap('Settings', { exact: true }); await read('profile: settings'); await tap('Help and legal'); await read('profile: help and legal');
await tap('Send us feedback', { role: 'link' }); await read('feedback box');
console.log(`${seen} screens read, ${bad} with a demo word`);
await browser.close(); process.exit(bad ? 1 : 0);
