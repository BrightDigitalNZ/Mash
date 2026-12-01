// Signs up one person in the live app and reads every main screen, looking for any word
// that belongs to the demo: prototype, demo, pretend, made-up, simulated, scripted, or the
// testers' survey buttons.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node-tools/node_modules/playwright/index.js')); }
const APP = process.env.APP ?? 'http://localhost:4174';
const WORDS = /prototype|\bdemo\b|pretend(?! to be)|made[- ]up|simulated|scripted|Give feedback any time|Tell us what you think/i;
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true })).newPage();
const tap = async (label, o = {}) => { const el = page.getByRole(o.role ?? 'button', { name: label, exact: o.exact ?? false }).first(); await el.waitFor({ timeout: 10000 }); await el.click(); await page.waitForTimeout(o.wait ?? 500); };
const text = () => page.evaluate(() => document.body.innerText);
let bad = 0, seen = 0;
const read = async (where) => { seen++; const t = await text(); const m = WORDS.exec(t); if (m) { bad++; console.log(`FOUND "${m[0]}" on ${where}: …${t.slice(Math.max(0, m.index - 50), m.index + 60).replace(/\n/g, ' ')}…`); } };
const go = async (p) => { await page.goto(APP + p, { waitUntil: 'networkidle' }); await page.waitForTimeout(900); await read(p); };
await go('/'); await go('/friend'); await go('/signup/hook');
await tap('Get started'); await read('sign-in: number');
await page.getByLabel('Mobile number').fill(String(2000000 + Math.floor(Math.random() * 7000000))); await tap('Text me a code', { wait: 900 }); await read('sign-in: code');
await tap('Continue', { exact: true, wait: 1200 }); await read('sign-in: date of birth');
await page.getByLabel('Day').fill('09'); await page.getByLabel('Month').fill('09'); await page.getByLabel('Year').fill('1989'); await tap('Create my account', { wait: 1500 }); await read('basics');
await page.getByLabel('Your first name').fill('Ren'); await tap('Woman', { exact: true }); await tap('Everyone', { exact: true }); await page.getByRole('checkbox').first().click(); await tap('Next', { exact: true, wait: 2200 }); await read('ask friends');
for (const p of ['/signup/replies', '/intros', '/chats', '/matchmaker', '/me', '/signup/profile', '/signup/more', '/signup/dealbreakers', '/membership', '/guarantee', '/terms', '/privacy', '/introduce', '/intro/you']) await go(p);
await go('/me'); await tap('Settings', { exact: true }); await read('profile: settings'); await tap('Help and legal'); await read('profile: help and legal');
await tap('Send us feedback', { role: 'link' }); await read('feedback box');
console.log(`${seen} screens read, ${bad} with a demo word`);
await browser.close(); process.exit(bad ? 1 : 0);
