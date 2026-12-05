import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { signWebhook } from '../server/verify.mjs';

const secret = 'whsec_' + Buffer.from('server-test-secret').toString('base64');
const dataDir = mkdtempSync(join(tmpdir(), 'tone-store-'));
const port = 3900 + Math.floor(Math.random() * 90);
const base = 'http://127.0.0.1:' + port;
let child;

test.before(async () => {
  child = spawn(process.execPath, ['server/polar.mjs'], {
    env: { ...process.env, PORT: String(port), PUBLIC_URL: base, POLAR_WEBHOOK_SECRET: secret, TONE_DATA_DIR: dataDir },
    stdio: ['ignore', 'pipe', 'inherit']
  });
  await new Promise((resolve) => child.stdout.once('data', resolve));
});

test.after(() => {
  child.kill();
  rmSync(dataDir, { recursive: true, force: true });
});

test('root serves the landing page', async () => {
  const response = await fetch(base + '/');
  assert.equal(response.status, 200);
  assert.match(await response.text(), /<title>Tone/);
});

test('malformed JSON is a 400, not a 500', async () => {
  const response = await fetch(base + '/api/checkout', { method: 'POST', body: '{bad' });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'request body must be a JSON object' });
});

test('oversized bodies are refused', async () => {
  const response = await fetch(base + '/api/checkout', { method: 'POST', body: 'x'.repeat(1024 * 1024 + 10) });
  assert.equal(response.status, 413);
});

test('concurrent webhooks are all stored', async () => {
  const now = Math.floor(Date.now() / 1000);
  const sends = Array.from({ length: 12 }, (_, index) => {
    const payload = JSON.stringify({ type: 'order.paid', data: { id: 'ord_' + index, customer: { external_id: 'c' + index + '@example.com' }, metadata: { plan: 'personal' } } });
    return fetch(base + '/api/webhooks/polar', { method: 'POST', headers: signWebhook(payload, 'evt_' + index, now, secret), body: payload });
  });
  const statuses = (await Promise.all(sends)).map((response) => response.status);
  assert.ok(statuses.every((status) => status === 202), statuses.join(','));
  const stored = JSON.parse(readFileSync(join(dataDir, 'entitlements.json'), 'utf8'));
  assert.equal(Object.keys(stored.customers).length, 12);
  assert.equal(stored.processed.length, 12);
});

test('every page links a favicon the server actually serves', async () => {
  for (const page of ['index', 'showcase', 'gallery', 'designer', 'success']) {
    const html = readFileSync(page + '.html', 'utf8');
    const links = [...html.matchAll(/<link rel="(?:icon|apple-touch-icon)" href="([^"]+)"/g)];
    assert.equal(links.length, 3, page);
    for (const [, href] of links) assert.equal((await fetch(base + '/' + href)).status, 200, href);
  }
});
