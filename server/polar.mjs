import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyWebhook } from './verify.mjs';
import { getEntitlement, processEvent } from './store.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const config = {
  token: process.env.POLAR_ACCESS_TOKEN || '',
  secret: process.env.POLAR_WEBHOOK_SECRET || '',
  organization: process.env.POLAR_ORGANIZATION_ID || '',
  environment: process.env.POLAR_ENV === 'production' ? 'production' : 'sandbox',
  publicUrl: (process.env.PUBLIC_URL || 'http://localhost:3000').replace(/\/$/, ''),
  port: Number(process.env.PORT || 3000),
  products: {
    personal: process.env.POLAR_PRODUCT_PERSONAL || '',
    team: process.env.POLAR_PRODUCT_TEAM || '',
    business: process.env.POLAR_PRODUCT_BUSINESS || ''
  }
};

const base = config.environment === 'production'
  ? 'https://api.polar.sh/v1'
  : 'https://sandbox-api.polar.sh/v1';

async function polar(path, options = {}) {
  const response = await fetch(base + path, {
    method: options.method || 'GET',
    headers: {
      Authorization: 'Bearer ' + config.token,
      'Polar-Version': '2026-10',
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const text = await response.text();
  if (!response.ok) throw new Error('Polar ' + response.status + ': ' + text);
  return text ? JSON.parse(text) : null;
}

function json(response, status, payload) {
  const body = JSON.stringify(payload);
  response.writeHead(status, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) });
  response.end(body);
}

const MAX_BODY = 1024 * 1024;

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

async function body(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY) throw httpError(413, 'request body too large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function readJson(request) {
  const raw = await body(request);
  if (!raw.trim()) return {};
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('not an object');
    return value;
  } catch (error) {
    throw httpError(400, 'request body must be a JSON object');
  }
}

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.css': 'text/css; charset=utf-8'
};

async function serveStatic(response, pathname) {
  if (pathname === '/') pathname = '/index.html';
  const allowed = /^\/(index|showcase|gallery|success|designer)\.html$|^\/(site)\.(css|js)$|^\/dist\/[\w.-]+$|^\/(catalog|archetypes|extra)\.json$|^\/icons\/[\w./-]+\.svg$|^\/vendor\/[\w./-]+$|^\/docs\/brand\/(icon\.svg|web\/(favicon\.ico|apple-touch-icon\.png))$/;
  if (!allowed.test(pathname)) {
    json(response, 404, { error: 'not found' });
    return;
  }
  const file = resolve(root, '.' + pathname);
  if (!file.startsWith(root + sep)) {
    json(response, 403, { error: 'forbidden' });
    return;
  }
  try {
    const content = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    response.end(content);
  } catch (error) {
    json(response, 404, { error: 'not found' });
  }
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url || '/', config.publicUrl);

  try {
    if (request.method === 'GET' && url.pathname === '/api/health') {
      json(response, 200, {
        ok: true,
        environment: config.environment,
        tokenConfigured: Boolean(config.token),
        webhookConfigured: Boolean(config.secret),
        products: Object.fromEntries(Object.entries(config.products).map(([key, value]) => [key, Boolean(value)]))
      });
      return;
    }

    if (request.method === 'POST' && url.pathname === '/api/checkout') {
      const input = await readJson(request);
      const plan = String(input.plan || 'personal');
      const product = config.products[plan];
      if (!product) {
        json(response, 400, { error: 'POLAR_PRODUCT_' + plan.toUpperCase() + ' is not configured' });
        return;
      }
      const externalId = String(input.externalId || input.email || '').trim();
      if (!externalId) {
        json(response, 400, { error: 'email is required' });
        return;
      }
      const checkout = await polar('/checkouts/', {
        method: 'POST',
        body: {
          products: [product],
          external_customer_id: externalId,
          customer_email: input.email ? String(input.email) : undefined,
          customer_ip_address: request.socket.remoteAddress || undefined,
          allow_discount_codes: true,
          success_url: config.publicUrl + '/success.html?checkout_id={CHECKOUT_ID}&customer=' + encodeURIComponent(externalId),
          return_url: config.publicUrl + '/showcase.html',
          metadata: { source: 'tone', plan }
        }
      });
      json(response, 200, { url: checkout.url, id: checkout.id });
      return;
    }

    if (request.method === 'POST' && url.pathname === '/api/webhooks/polar') {
      const raw = await body(request);
      let verified;
      try {
        verified = verifyWebhook(raw, request.headers, config.secret);
      } catch (error) {
        json(response, error.code === 'signature' ? 403 : 400, { error: error.message });
        return;
      }

      const handled = await processEvent(verified.id, (state) => {
        const event = verified.event;
        if (event.type === 'order.paid') {
          const data = event.data || {};
          const externalId = data.customer?.external_id || data.external_customer_id;
          if (externalId) {
            state.customers[externalId] = {
              externalId,
              plan: data.metadata?.plan || 'personal',
              orderId: data.id,
              purchasedAt: data.paid_at || new Date().toISOString(),
              status: 'active'
            };
          }
        } else if (event.type === 'customer.state_changed') {
          const data = event.data || {};
          if (data.external_id) {
            const current = state.customers[data.external_id] || { externalId: data.external_id };
            current.status = (data.active_subscriptions || []).length || (data.active_benefits || []).length ? 'active' : 'inactive';
            state.customers[data.external_id] = current;
          }
        }
      });
      response.writeHead(handled ? 202 : 200, { 'Content-Length': '0' });
      response.end();
      return;
    }

    if (request.method === 'GET' && url.pathname === '/api/access') {
      const externalId = url.searchParams.get('externalId');
      if (!externalId) {
        json(response, 400, { error: 'externalId is required' });
        return;
      }
      json(response, 200, { entitlement: await getEntitlement(externalId) });
      return;
    }

    if (request.method === 'POST' && url.pathname === '/api/license/validate') {
      if (!config.organization) {
        json(response, 400, { error: 'POLAR_ORGANIZATION_ID is not configured' });
        return;
      }
      const input = await readJson(request);
      if (!input.key) {
        json(response, 400, { error: 'key is required' });
        return;
      }
      try {
        const result = await polar('/license-keys/validate', {
          method: 'POST',
          body: { key: String(input.key), organization_id: config.organization }
        });
        json(response, 200, { valid: true, license: { displayKey: result.display_key, expiresAt: result.expires_at } });
      } catch (error) {
        json(response, 404, { valid: false, error: 'license key not valid' });
      }
      return;
    }

    if (request.method === 'GET') {
      await serveStatic(response, url.pathname);
      return;
    }
    json(response, 405, { error: 'method not allowed' });
  } catch (error) {
    if (error.status) json(response, error.status, { error: error.message });
    else {
      process.stderr.write('Request failed: ' + (error.stack || error.message) + '\n');
      json(response, 500, { error: 'internal error' });
    }
  }
});

server.listen(config.port, () => {
  process.stdout.write('Tone store listening on ' + config.publicUrl + ' (' + config.environment + ')\n');
});
