// Runs the server on this machine: `npm run dev`.
import { serve } from '@hono/node-server';

import { createApp } from './app.js';
import { config } from './config.js';
import { pool } from './db.js';
import { migrate } from './migrate.js';

await migrate();

// Housekeeping: sign-in codes and sign-ins that have run out are removed every hour.
const tidy = () => pool.query('delete from login_codes where expires_at < now(); delete from sessions where expires_at < now();').catch(() => {});
tidy();
setInterval(tidy, 3_600_000).unref();
serve({ fetch: createApp().fetch, port: config.port }, (info) => console.log(`Nudge server on http://localhost:${info.port}`));
