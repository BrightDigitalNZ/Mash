// The brake on how fast one caller can hit the server.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import { call, config, fresh, join, pool } from './helpers.js';

before(fresh);
after(() => pool.end());

test('one person cannot make more than the allowed number of requests in a minute', async () => {
  const { forget } = await import('../src/limit.js');
  const who = await join('Lim');
  const other = await join('Mo');
  config.requestsPerMinute = 5;
  forget();
  try {
    for (let i = 0; i < 5; i++) assert.equal((await call('GET', '/me', { token: who.token })).status, 200);
    const stopped = await call('GET', '/me', { token: who.token });
    assert.equal(stopped.status, 429);
    assert.equal(stopped.json.error, 'slow_down');
    // Someone else is not affected.
    assert.equal((await call('GET', '/me', { token: other.token })).status, 200);
  } finally {
    config.requestsPerMinute = 0;
    forget();
  }
});

test('one address cannot ask for sign-in codes without end', async () => {
  const { forget } = await import('../src/limit.js');
  config.codesPerHour = 3;
  forget();
  try {
    for (let i = 0; i < 3; i++) assert.equal((await call('POST', '/auth/start', { body: { phone: `+6421555000${i}` } })).status, 200);
    assert.equal((await call('POST', '/auth/start', { body: { phone: '+64215550009' } })).status, 429);
  } finally {
    config.codesPerHour = 0;
    forget();
  }
});
