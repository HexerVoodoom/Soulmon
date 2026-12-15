/** Compra estornada: o app só consome com `releaseToken` do servidor; pendente/recusa comum nunca. */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { verify } = vi.hoisted(() => ({ verify: { fn: vi.fn() } }));
vi.mock('./entitlements', () => ({ verifyPurchase: (p: string, t: string) => verify.fn(p, t) }));
vi.mock('./serverConfig', () => ({ fetchServerConfig: async () => ({ billingDisabled: false }) }));

import { purchase, restorePurchases, reconcilePurchases } from './playBilling';

const SKU = 'soulmon.unlock.full';
function plugin() {
  const p = {
    purchase: vi.fn(async () => { throw new Error('billing-error-7'); }),
    consume: vi.fn(async () => {}),
    acknowledge: vi.fn(async () => {}),
    getPurchases: vi.fn(async () => ({ purchases: [{ productId: SKU, purchaseToken: 'tok' }] })),
  };
  vi.stubGlobal('Capacitor', { isNativePlatform: () => true, Plugins: { Billing: p } });
  return p;
}
beforeEach(() => {
  verify.fn.mockReset();
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
});
afterEach(() => vi.unstubAllGlobals());

describe('estorno', () => {
  it.each([
    ['purchase', async () => (await purchase(SKU) as { reason: string }).reason],
    ['restore', async () => (await restorePurchases() as { reason: string }).reason],
  ])('%s: com releaseToken consome e avisa', async (_n, run) => {
    const p = plugin();
    verify.fn.mockResolvedValue({ ok: false, reason: 'refunded', releaseToken: 'tok' });
    expect(await run()).toBe('refunded-released');
    expect(p.consume).toHaveBeenCalledWith({ purchaseToken: 'tok' });
  });

  it('reconcile também libera', async () => {
    const p = plugin();
    verify.fn.mockResolvedValue({ ok: false, reason: 'refunded', releaseToken: 'tok' });
    await reconcilePurchases();
    expect(p.consume).toHaveBeenCalledWith({ purchaseToken: 'tok' });
  });

  it.each(['not-purchased', 'refunded', 'network', 'order-in-use'])('sem releaseToken (%s) nunca consome', async (reason) => {
    const p = plugin();
    verify.fn.mockResolvedValue({ ok: false, reason });
    await restorePurchases();
    await reconcilePurchases();
    expect(p.consume).not.toHaveBeenCalled();
  });
});
