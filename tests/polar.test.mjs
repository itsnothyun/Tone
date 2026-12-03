import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { verifyWebhook, signWebhook } from '../server/verify.mjs';

const secret = 'whsec_' + Buffer.from('a-test-webhook-secret').toString('base64');
const now = 1800000000;

test('signed Polar webhook verifies and returns the event', () => {
  const payload = JSON.stringify({ type: 'order.paid', data: { id: 'ord_1' } });
  const headers = signWebhook(payload, 'evt_1', now, secret);
  const result = verifyWebhook(payload, headers, secret, now);
  assert.equal(result.id, 'evt_1');
  assert.equal(result.event.type, 'order.paid');
});

test('tampered body is rejected', () => {
  const payload = JSON.stringify({ type: 'order.paid', data: { id: 'ord_1' } });
  const headers = signWebhook(payload, 'evt_2', now, secret);
  assert.throws(() => verifyWebhook(payload.replace('ord_1', 'ord_2'), headers, secret, now), /signature/);
});

test('stale timestamp is rejected', () => {
  const payload = JSON.stringify({ type: 'order.paid' });
  const headers = signWebhook(payload, 'evt_3', now, secret);
  assert.throws(() => verifyWebhook(payload, headers, secret, now + 400), /timestamp/);
});

test('legacy whsec string key also verifies', () => {
  const payload = JSON.stringify({ type: 'customer.state_changed' });
  const key = Buffer.from(secret, 'utf8');
  const signature = 'v1,' + createHmac('sha256', key).update('evt_4.' + now + '.' + payload).digest('base64');
  const result = verifyWebhook(payload, { 'webhook-id': 'evt_4', 'webhook-timestamp': String(now), 'webhook-signature': signature }, secret, now);
  assert.equal(result.event.type, 'customer.state_changed');
});
