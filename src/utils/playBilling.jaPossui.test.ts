/**
 * D-32b: a Play responde ITEM_ALREADY_OWNED (`billing-error-7`) a quem JÁ comprou `soulmon.unlock.full`
 * (reinstalou, ack falhou…). `purchase()` trata como sucesso pelo comprovante que a Play guarda, sempre
 * passando pelo servidor — nunca libera sem verify ok.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

type Verificado = { ok: true; ent: { tier: string; credits: number; adsLeft: number } } | { ok: false; reason: string };
const { verify } = vi.hoisted(() => ({ verify: { fn: vi.fn<(p: string, t: string) => Promise<Verificado>>() } }));
vi.mock('./entitlements', () => ({ verifyPurchase: (p: string, t: string) => verify.fn(p, t) }));

import { purchase } from './playBilling';

const SKU = 'soulmon.unlock.full';
function plugin(purchases: { productId: string; purchaseToken: string }[]) {
  const p = {
    purchase: vi.fn(async () => { throw new Error('billing-error-7'); }),
    consume: vi.fn(async () => {}),
    acknowledge: vi.fn(async () => {}),
    getPurchases: vi.fn(async () => ({ purchases })),
  };
  vi.stubGlobal('Capacitor', { isNativePlatform: () => true, Plugins: { Billing: p } });
  return p;
}

beforeEach(() => {
  verify.fn.mockReset();
  verify.fn.mockImplementation(async () => ({ ok: true, ent: { tier: 'paid', credits: 0, adsLeft: 0 } }));
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
});
afterEach(() => { vi.unstubAllGlobals(); });

describe('purchase(): ITEM_ALREADY_OWNED', () => {
  it('já possui → verifica o comprovante guardado e devolve ok (pago)', async () => {
    const p = plugin([{ productId: 'outro', purchaseToken: 'tok-x' }, { productId: SKU, purchaseToken: 'tok-owned' }]);
    const r = await purchase(SKU);
    expect(r).toMatchObject({ ok: true, ent: { tier: 'paid' } });
    expect(verify.fn).toHaveBeenCalledWith(SKU, 'tok-owned');
    expect(p.acknowledge).toHaveBeenCalledWith({ purchaseToken: 'tok-owned' });
  });

  it('servidor recusa o comprovante → não finge sucesso', async () => {
    plugin([{ productId: SKU, purchaseToken: 'tok-owned' }]);
    verify.fn.mockImplementation(async () => ({ ok: false, reason: 'order-in-use' }));
    expect(await purchase(SKU)).toEqual({ ok: false, reason: 'order-in-use' });
  });

  it('Play não lista o SKU → mantém o motivo original', async () => {
    plugin([]);
    expect(await purchase(SKU)).toEqual({ ok: false, reason: 'billing-error-7' });
    expect(verify.fn).not.toHaveBeenCalled();
  });
});
