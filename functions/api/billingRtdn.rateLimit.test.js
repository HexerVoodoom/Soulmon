/** D-112: teto por IP em /api/billing e /api/rtdn, e kill-switches fora do wrangler.jsonc. */
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { onRequestPost as billing, BILLING_RATE } from './billing.js';
import { onRequestPost as rtdn, RTDN_RATE } from './rtdn.js';
import { resetRateLimits } from './_rateLimit.js';

const req = (path, ip) => new Request(`https://x${path}`, { method: 'POST', headers: { 'CF-Connecting-IP': ip }, body: '{}' });
const call = (handler, path, ip = '1.1.1.1') => handler({ request: req(path, ip), env: {} });

beforeEach(resetRateLimits);

describe.each([
  ['billing', billing, '/api/billing?action=verify', BILLING_RATE],
  ['rtdn', rtdn, '/api/rtdn', RTDN_RATE],
])('rate limit de %s', (_nome, handler, path, rate) => {
  it('passa até o teto, depois 429 com Retry-After; outro IP segue', async () => {
    for (let i = 0; i < rate.limit; i++) expect((await call(handler, path)).status).not.toBe(429);
    const res = await call(handler, path);
    expect(res.status).toBe(429); // não é ack para o Pub/Sub: ele reenvia
    expect(Number(res.headers.get('Retry-After'))).toBeGreaterThan(0);
    expect((await call(handler, path, '2.2.2.2')).status).not.toBe(429);
  });
});

describe('wrangler.jsonc', () => {
  it('não declara os kill-switches (são `wrangler secret put`; declarar bloqueia o secret)', () => {
    const src = readFileSync(resolve(__dirname, '../../wrangler.jsonc'), 'utf8');
    expect(src).not.toMatch(/^\s*"(BILLING|CHAT)_DISABLED"\s*:/m);
  });
});
