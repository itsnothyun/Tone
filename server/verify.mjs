import { createHmac, timingSafeEqual } from 'node:crypto';

function keys(secret) {
  const result = [];
  if (!secret) return result;
  const raw = String(secret);
  if (raw.startsWith('whsec_')) {
    try { result.push(Buffer.from(raw.slice(6), 'base64')); } catch (error) { void error; }
    result.push(Buffer.from(raw, 'utf8'));
  } else {
    result.push(Buffer.from(raw, 'utf8'));
    try { result.push(Buffer.from(raw, 'base64')); } catch (error) { void error; }
  }
  return result.filter((key) => key.length);
}

export function verifyWebhook(rawBody, headers, secret, now = Math.floor(Date.now() / 1000)) {
  const id = headers['webhook-id'];
  const timestamp = Number(headers['webhook-timestamp']);
  const signature = headers['webhook-signature'];
  if (!id || !timestamp || !signature) {
    throw Object.assign(new Error('missing webhook headers'), { code: 'signature' });
  }
  if (!Number.isFinite(timestamp) || Math.abs(now - timestamp) > 300) {
    throw Object.assign(new Error('webhook timestamp outside tolerance'), { code: 'signature' });
  }

  const signed = id + '.' + timestamp + '.' + rawBody;
  const candidates = String(signature)
    .split(' ')
    .map((part) => part.split(','))
    .filter(([version]) => version === 'v1')
    .map(([, value]) => Buffer.from(value || ''));

  let valid = false;
  for (const key of keys(secret)) {
    const expected = Buffer.from(createHmac('sha256', key).update(signed).digest('base64'));
    for (const candidate of candidates) {
      if (expected.length === candidate.length && timingSafeEqual(expected, candidate)) valid = true;
    }
  }
  if (!valid) throw Object.assign(new Error('invalid webhook signature'), { code: 'signature' });

  const event = JSON.parse(rawBody);
  return { id, event };
}

export function signWebhook(rawBody, id, timestamp, secret) {
  const key = String(secret).startsWith('whsec_')
    ? Buffer.from(String(secret).slice(6), 'base64')
    : Buffer.from(String(secret), 'utf8');
  const signature = createHmac('sha256', key).update(id + '.' + timestamp + '.' + rawBody).digest('base64');
  return { 'webhook-id': id, 'webhook-timestamp': String(timestamp), 'webhook-signature': 'v1,' + signature };
}
