// GET /api/health. Says whether the survey can reach the response sheet. Writes nothing.

'use strict';

const { callSheet } = require('../lib/sheet.js');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const result = await callSheet({ ping: true });
  if (result.ok) return res.status(200).json({ ok: true, sheet: result.data.sheet === true });
  return res.status(result.code === 'not_configured' ? 503 : 502).json({ ok: false, error: result.code });
};
