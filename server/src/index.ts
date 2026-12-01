// Runs the server on this machine: `npm run dev`.
import { serve } from '@hono/node-server';

import { createApp } from './app.js';
import { config } from './config.js';
import { migrate } from './migrate.js';

await migrate();
serve({ fetch: createApp().fetch, port: config.port }, (info) => console.log(`Nudge server on http://localhost:${info.port}`));
