// Talks to the Google Apps Script web app that is attached to the response sheet.
// SHEET_WEBHOOK_URL and SHEET_SECRET are Vercel environment variables. Nothing here
// logs an answer, an email address or an IP address.

'use strict';

async function callSheet(payload) {
  const url = process.env.SHEET_WEBHOOK_URL;
  const secret = process.env.SHEET_SECRET;
  if (!url || !secret) return { ok: false, code: 'not_configured' };

  let res;
  try {
    // Apps Script answers a POST with a redirect to the result; fetch follows it.
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ secret }, payload)),
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
    });
  } catch (err) {
    return { ok: false, code: 'unreachable' };
  }

  const text = await res.text().catch(() => '');
  let data = null;
  try {
    data = JSON.parse(text);
  } catch (err) {}
  if (!res.ok || !data) return { ok: false, code: 'bad_response', status: res.status };
  if (data.ok !== true) return { ok: false, code: data.error === 'unauthorised' ? 'unauthorised' : 'rejected' };
  return { ok: true, data };
}

module.exports = { callSheet };
