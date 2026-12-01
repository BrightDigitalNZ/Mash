// The three things this server asks the outside world to do: send a text message, check
// what someone wrote, and alert the team. Each has a safe default that needs no account,
// and a real version that switches on when its settings are present.
import { config } from './config.js';

// --- text messages ---------------------------------------------------------------
export async function sendSignInCode(phone: string, code: string): Promise<void> {
  const { accountSid, authToken, from } = config.sms;
  if (!accountSid || !authToken || !from) {
    // No text provider is connected. The code is only usable through DEV_CODES.
    if (!config.devCodes) console.warn('sign-in code not sent: no text message provider is configured');
    return;
  }
  const body = new URLSearchParams({ To: phone, From: from, Body: `Your Nudge code is ${code}. It lasts ${config.codeMinutes} minutes.` });
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!res.ok) throw new Error(`text message provider answered ${res.status}`);
}

// --- checking written messages ---------------------------------------------------
// A first, simple check that runs on this server and sends nothing anywhere. It holds a
// message that asks for money or is sexually explicit, and flags it for a person to read.
// A specialist service replaces this before launch; the shape of the answer stays the same.
const HOLD = [
  /\b(send|wire|transfer|lend)\b.{0,30}\b(money|cash|\$|dollars|bitcoin|crypto|gift ?cards?)\b/i,
  /\b(bank|card) (details|number)\b/i,
  /\b(nudes?|dick ?pic|naked (pic|photo)s?)\b/i,
];
export type Check = { hold: boolean; reason?: string };
export function checkText(text: string): Check {
  for (const re of HOLD) if (re.test(text)) return { hold: true, reason: 'automatic check' };
  return { hold: false };
}

// --- alerting the team -------------------------------------------------------------
// A new report must reach the person responsible within a minute. With a webhook set, it is
// posted there (a team chat, or an email relay). The message never includes what was said.
export async function alertStaff(summary: string): Promise<void> {
  console.log('[staff alert]', summary);
  if (!config.staffAlertWebhook) return;
  try {
    await fetch(config.staffAlertWebhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: summary }) });
  } catch (e) {
    console.error('staff alert failed', e);
  }
}
