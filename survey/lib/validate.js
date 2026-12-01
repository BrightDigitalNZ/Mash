// Checks a submission against the question definitions before anything is stored.

'use strict';

const QUESTIONS = require('../questions.js');

const TEXT_MAX = 1500;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// A cell that starts with = + - or @ would be read by the spreadsheet as a formula.
function safeText(value, max) {
  const s = String(value == null ? '' : value).replace(/\u0000/g, '').trim().slice(0, max);
  return /^[=+\-@\t\r]/.test(s) ? ' ' + s : s;
}

function validate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, field: 'body' };
  const out = {};

  for (const q of QUESTIONS) {
    const a = body[q.id];

    if (q.type === 'text') {
      if (a != null && typeof a !== 'string') return { ok: false, field: q.id };
      out[q.id] = safeText(a, TEXT_MAX);
      continue;
    }

    if (q.type === 'scale') {
      if (!Number.isInteger(a) || a < 1 || a > 5) return { ok: false, field: q.id };
      out[q.id] = a;
      continue;
    }

    const opt = q.options.find((o) => o.label === a);
    if (!opt) return { ok: false, field: q.id };
    out[q.id] = opt.label;
    for (const o of q.options) if (o.follow) out[o.follow.id] = '';
    if (opt.follow) {
      const v = String(body[opt.follow.id] == null ? '' : body[opt.follow.id]).trim();
      if (opt.follow.kind === 'email') {
        if (v.length > 200 || !EMAIL_RE.test(v)) return { ok: false, field: opt.follow.id };
        out[opt.follow.id] = safeText(v, 200);
      } else if (opt.follow.kind === 'amount') {
        if (!/^\d{1,4}$/.test(v) || Number(v) <= 0) return { ok: false, field: opt.follow.id };
        out[opt.follow.id] = Number(v);
      }
    }
  }
  // The sheet's script writes fixed columns, so the name answer travels at the front of the
  // comments column. The Summary tab counts it from there.
  // The suggested name rides along the same way, as "Instead: ...". A "|" inside it would
  // break the split in the sheet, so it becomes "/".
  // Keep the whole suggestion. An earlier version cut it at 80 characters and lost the end
  // of two real answers.
  const instead = (out.q13 || '').replace(/\|/g, '/').trim();
  if (out.q12) out.q11 = safeText(`Name (Nudge): ${out.q12}${instead ? ` | Instead: ${instead}` : ''}${out.q11 ? ` | ${out.q11.trim()}` : ''}`, TEXT_MAX * 2 + 60);
  return { ok: true, answers: out };
}

module.exports = { validate, safeText };
