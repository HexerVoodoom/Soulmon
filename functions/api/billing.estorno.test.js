/** `refunded` + `releaseToken`: só com a Google dizendo estornada/cancelada e a compra não concedida. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { verifyPlayPurchase, _resetPlayTokenCache } from './_billing.js';
import { generateKeyPairSync } from 'node:crypto';

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } });
const env = { ANDROID_PACKAGE_NAME: 'com.soulmon', GOOGLE_PLAY_SERVICE_ACCOUNT: JSON.stringify({ client_email: 'a@b.c', private_key: privateKey }) };

function stub(purchaseState, order) {
  vi.stubGlobal('fetch', vi.fn(async (u) => {
    const url = String(u);
    if (url.includes('oauth2')) return Response.json({ access_token: 't', expires_in: 3600 });
    if (url.includes('/orders/')) return order ? Response.json({ state: order }) : new Response('', { status: 403 });
    return Response.json({ purchaseState, orderId: 'GPA.1' });
  }));
}
const run = () => verifyPlayPurchase(env, { productId: 'soulmon.unlock.full', purchaseToken: 'tok', saveId: 'x' });
afterEach(() => { vi.unstubAllGlobals(); _resetPlayTokenCache(); });

describe('estorno do desbloqueio', () => {
  it.each([[0, 'REFUNDED'], [1, null]])('estado %s / order %s = refunded', async (s, o) => {
    stub(s, o);
    expect(await run()).toMatchObject({ ok: false, reason: 'refunded', orderId: 'play:GPA.1' });
  });
  it.each(['PROCESSED', 'PARTIALLY_REFUNDED', 'PENDING_REFUND', null])('comprada com order %s segue válida', async (o) => {
    stub(0, o);
    expect((await run()).ok).toBe(true);
  });
  it('pendente nunca vira refunded', async () => {
    stub(2, 'REFUNDED');
    expect((await run()).reason).toBe('not-purchased');
  });
});
