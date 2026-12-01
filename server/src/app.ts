// The server, assembled. Used by the local entry point, by the tests and by the host.
import { Hono } from 'hono';
import { cors } from 'hono/cors';

import { config } from './config.js';
import type { Env } from './http.js';
import { admin } from './routes/admin.js';
import { auth } from './routes/auth.js';
import { friends } from './routes/friends.js';
import { intros } from './routes/intros.js';
import { me, photos } from './routes/me.js';
import { Fail } from './util.js';

export function createApp() {
  const app = new Hono<Env>();

  app.use('*', cors({ origin: config.allowedOrigins, allowHeaders: ['Authorization', 'Content-Type'], allowMethods: ['GET', 'POST', 'PATCH', 'DELETE'], maxAge: 600 }));
  // Nothing here should be stored by a browser or indexed by a search engine.
  app.use('*', async (c, next) => {
    await next();
    c.header('X-Robots-Tag', 'noindex, nofollow');
    if (!c.res.headers.get('Cache-Control')) c.header('Cache-Control', 'no-store');
  });

  app.get('/health', (c) => c.json({ ok: true }));
  app.route('/auth', auth);
  app.route('/me', me);
  app.route('/photos', photos);
  app.route('/admin', admin);
  app.route('/', friends);
  app.route('/', intros);

  app.notFound((c) => c.json({ error: 'not_found' }, 404));
  app.onError((err, c) => {
    if (err instanceof Fail) return c.json({ error: err.code }, err.status);
    // Log that something broke, never what the request contained.
    console.error('server error:', err instanceof Error ? err.message : 'unknown');
    return c.json({ error: 'server_error' }, 500);
  });
  return app;
}
