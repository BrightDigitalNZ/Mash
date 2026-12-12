// The entry point on the host. Every address is sent here. The database is brought up to
// date the first time a copy of the server wakes up, then the request is answered.
import { handle } from '@hono/node-server/vercel';
import { Hono } from 'hono';

import { createApp } from '../src/app.js';
import { migrated } from '../src/migrate.js';

const app = new Hono();
app.use('*', async (c, next) => {
  if (c.req.path !== '/health') await migrated();
  await next();
});
app.route('/', createApp());

export const config = { api: { bodyParser: false } };
export default handle(app);
