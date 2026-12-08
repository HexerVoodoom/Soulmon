/** Membership (PR 1): os 4 SKUs, troca de plano, dois SKUs ativos, aviso fora de ordem, reembolso e `since`. */
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';
import { onRequestPost } from './billing.js';
import { PRODUCTS, MEMBER_SKUS, _resetPlayTokenCache, subscriptionOrderId } from './_billing.js';
import { applySubscriptionState, readEntitlement, publicView, isMemberActive, SUB_STREAK_GAP_MS } from './_entitlements.js';

const ID = 'a'.repeat(32);
const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.now();
let SA;

beforeAll(async () => {
  const pair = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify'],
  );
  const b64 = Buffer.from(await crypto.subtle.exportKey('pkcs8', pair.privateKey)).toString('base64').replace(/.{64}/g, '$&\n');
  SA = JSON.stringify({ client_email: 'x@y.iam.gserviceaccount.com', private_key: `-----BEGIN PRIVATE KEY-----\n${b64}\n-----END PRIVATE KEY-----\n` });
});
afterEach(() => { vi.unstubAllGlobals(); _resetPlayTokenCache(); });

function env() {
  const store = new Map();
  return {
    DIGIAPP_SAVES: { store, get: async k => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); }, delete: async k => { store.delete(k); } },
    GOOGLE_PLAY_SERVICE_ACCOUNT: SA, ANDROID_PACKAGE_NAME: 'com.soulmon',
  };
}

const chain = (over) => ({
  rootHash: 'r1', tokenHash: 't1', product: 'soulmon_member_1m', startedAt: NOW - DAY, until: NOW + 30 * DAY,
  state: 'SUBSCRIPTION_STATE_ACTIVE', entitled: true, ...over,
});
const apply = (e, over, now = NOW) => applySubscriptionState(e, ID, chain(over), now);
const expired = { state: 'SUBSCRIPTION_STATE_EXPIRED', entitled: false, until: NOW - 1 };

describe('catálogo e rota', () => {
  it.each(MEMBER_SKUS)('%s: verifica, reconhece no próprio SKU e não concede tier nem Créditos', async (sku) => {
    expect(PRODUCTS[sku]).toEqual({ kind: 'subscription', grantTier: null, grantCredits: 0, consumable: false });
    const acks = [];
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      const u = String(url);
      if (u.includes('oauth2')) return Response.json({ access_token: 'x', expires_in: 3600 });
      if (u.includes(':acknowledge')) { acks.push(u); return new Response('{}'); }
      return Response.json({
        subscriptionState: 'SUBSCRIPTION_STATE_ACTIVE', acknowledgementState: 'ACKNOWLEDGEMENT_STATE_PENDING',
        startTime: new Date(NOW - DAY).toISOString(),
        lineItems: [{ productId: sku, expiryTime: new Date(NOW + 30 * DAY).toISOString() }],
        externalAccountIdentifiers: { obfuscatedExternalAccountId: ID },
      });
    }));
    const e = env();
    const res = await onRequestPost({
      env: e,
      request: new Request('https://x/api/billing?action=verify', { method: 'POST', body: JSON.stringify({ id: ID, productId: sku, purchaseToken: 'tok-123456789' }) }),
    });
    const body = await res.json();
    expect(body).toMatchObject({ ok: true, tier: 'demo', credits: 0, subActive: true, memberActive: true, subSince: NOW - DAY });
    expect(body.subPlan).toBe(sku.split('_')[2]);
    expect(acks[0]).toContain(`/subscriptions/${sku}/tokens/`);
    expect(e.DIGIAPP_SAVES.store.has(`ord:${await subscriptionOrderId('tok-123456789')}`)).toBe(true);
  });
});

describe('estado', () => {
  it('só os 4 SKUs tornam membro: o trimestral removido e registro sem product não abrem nada', () => {
    expect(PRODUCTS.soulmon_cosmetic_quarterly).toBeUndefined();
    const ent = { tier: 'demo', credits: 0, adDate: '', adCount: 0, sub: { rootHash: 'v', until: NOW + DAY } };
    expect(publicView(ent)).toMatchObject({ subActive: false, memberActive: false });
    expect(isMemberActive({}, NOW)).toBe(false);
  });

  it('plano de 3 meses (D-61): vira membro com rótulo 3m', async () => {
    const e = env();
    await apply(e, { product: 'soulmon_member_3m', until: NOW + 90 * DAY });
    expect(publicView(await readEntitlement(e, ID))).toMatchObject({ subPlan: '3m', memberActive: true });
  });

  it('troca de plano: token novo mantém `since`; aviso atrasado do token antigo não mexe', async () => {
    const e = env();
    await apply(e, {});
    await apply(e, { tokenHash: 't2', product: 'soulmon_member_12m', startedAt: NOW, until: NOW + 365 * DAY });
    expect((await apply(e, expired)).changed).toBe(false);
    expect((await apply(e, {})).changed).toBe(false);
    expect(publicView(await readEntitlement(e, ID))).toMatchObject({ subPlan: '12m', memberActive: true, subSince: NOW - DAY });
  });

  it('upgrade com pagamento pendente não fecha o período vigente; reembolso do token atual fecha', async () => {
    const e = env();
    await apply(e, {});
    expect((await apply(e, { tokenHash: 't2', startedAt: 0, until: 0, state: 'SUBSCRIPTION_STATE_PENDING', entitled: false })).changed).toBe(false);
    expect(isMemberActive(await readEntitlement(e, ID), NOW)).toBe(true);
    await apply(e, expired);
    expect(isMemberActive(await readEntitlement(e, ID), NOW)).toBe(false);
  });

  it('dois SKUs ativos: vale o que vai mais longe; ao revogar um, sobra o outro', async () => {
    const e = env();
    await apply(e, {});
    await apply(e, { rootHash: 'q', tokenHash: 'tq', product: 'soulmon_member_6m', until: NOW + 180 * DAY });
    expect(publicView(await readEntitlement(e, ID))).toMatchObject({ subPlan: '6m', memberActive: true });
    await apply(e, { ...expired, rootHash: 'q', tokenHash: 'tq' });
    const ent = await readEntitlement(e, ID);
    expect(publicView(ent)).toMatchObject({ subPlan: '1m', subActive: true, memberActive: true });
    expect(ent.sub.rootHash).toBe('r1');
    expect(ent.subs).toHaveLength(2);
    expect(ent.tier).toBe('demo');
    expect(ent.credits).toBe(0);
  });

  it('idempotente; expira sozinho pelo relógio', async () => {
    const e = env();
    await apply(e, {});
    expect((await apply(e, {})).changed).toBe(false);
    expect(isMemberActive(await readEntitlement(e, ID), NOW + 31 * DAY)).toBe(false);
  });

  it('`since`: renovação mantém; queda observada ou buraco recomeça', async () => {
    const e = env();
    await apply(e, {});
    await apply(e, { until: NOW + 60 * DAY }, NOW + 30 * DAY);
    expect((await readEntitlement(e, ID)).sub.since).toBe(NOW - DAY);
    await apply(e, { ...expired, until: NOW + 61 * DAY }, NOW + 61 * DAY);
    await apply(e, { until: NOW + 90 * DAY }, NOW + 62 * DAY);
    expect((await readEntitlement(e, ID)).sub.since).toBe(NOW + 62 * DAY);
    const depois = NOW + 90 * DAY + SUB_STREAK_GAP_MS + DAY;
    await apply(e, { tokenHash: 't9', startedAt: depois, until: depois + 30 * DAY }, depois);
    expect((await readEntitlement(e, ID)).sub.since).toBe(depois);
  });
});
