// POST /api/submit. Validates one set of answers and writes it to the founders' Google
// Sheet as a single row. Returns ok only when the sheet confirmed the write, so the page
// never tells someone their answers were saved when they were not.

'use strict';

const { validate } = require('../lib/validate.js');
const { callSheet } = require('../lib/sheet.js');

// A loose ceiling per server instance, to blunt a flood. No IP address is read or kept.
const WINDOW_MS = 60000;
const MAX_PER_WINDOW = 40;
let windowStart = 0;
let windowCount = 0;

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // same-origin requests may omit it
  try {
    return new URL(origin).host === req.headers.host;
  } catch (err) {
    return false;
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }
  if (!sameOrigin(req)) return res.status(403).json({ ok: false, error: 'forbidden' });

  let body = req.body;
  if (typeof body === 'string') {
    if (body.length > 20000) return res.status(413).json({ ok: false, error: 'too_large' });
    try {
      body = JSON.parse(body);
    } catch (err) {
      return res.status(400).json({ ok: false, error: 'invalid' });
    }
  }

  // The hidden "website" field is empty for people. Pretend success for bots, store nothing.
  if (body && typeof body.website === 'string' && body.website.trim() !== '') {
    return res.status(200).json({ ok: true });
  }

  const checked = validate(body);
  if (!checked.ok) return res.status(400).json({ ok: false, error: 'invalid', field: checked.field });

  const now = Date.now();
  if (now - windowStart > WINDOW_MS) {
    windowStart = now;
    windowCount = 0;
  }
  windowCount += 1;
  if (windowCount > MAX_PER_WINDOW) return res.status(429).json({ ok: false, error: 'busy' });

  const result = await callSheet({ answers: checked.answers });
  if (!result.ok) {
    console.error('survey: could not store a response:', result.code, result.status || '');
    return res.status(result.code === 'not_configured' ? 503 : 502).json({ ok: false, error: result.code === 'not_configured' ? 'not_configured' : 'store_failed' });
  }
  return res.status(200).json({ ok: true });
};
