// Local stand-in for Vercel: serves the static files and runs the two functions.
//   node dev-server.js            http://localhost:4174
// Set SHEET_WEBHOOK_URL and SHEET_SECRET to test storing; without them /api/submit
// answers 503, the same as an unconfigured deployment.

'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT || 4174);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.ttf': 'font/ttf', '.png': 'image/png', '.txt': 'text/plain' };
const HIDDEN = new Set(['dev-server.js', 'google-apps-script.gs', 'README.md', 'package.json', 'vercel.json']);

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    res.status = (code) => ((res.statusCode = code), res);
    res.json = (obj) => (res.setHeader('Content-Type', 'application/json'), res.end(JSON.stringify(obj)));

    if (url.pathname.startsWith('/api/')) {
      const file = path.join(__dirname, 'api', path.basename(url.pathname) + '.js');
      if (!fs.existsSync(file)) return res.status(404).json({ ok: false });
      let raw = '';
      for await (const chunk of req) raw += chunk;
      try {
        req.body = raw ? JSON.parse(raw) : undefined;
      } catch (err) {
        req.body = raw;
      }
      return require(file)(req, res);
    }

    const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    const file = path.join(__dirname, rel);
    if (!file.startsWith(__dirname) || rel.startsWith('api') || rel.startsWith('lib') || rel.startsWith('.') || HIDDEN.has(rel) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      return res.status(404).end('Not found');
    }
    res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  })
  .listen(PORT, () => console.log(`Crux survey on http://localhost:${PORT}`));
