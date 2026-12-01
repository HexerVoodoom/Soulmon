// Frasco de Alma (30/11/2026): preço no servidor, idempotência por opId e presente único por conta.
import { describe, it, expect } from 'vitest';
import { FLASK_PRICE, FLASK_GIFT, claimFlaskGift } from './_flaskShop.js';
import { spendCredits } from './_entitlements.js';
import { FLASK_PRICE as CLI_PRICE, FLASK_GIFT as CLI_GIFT } from '../../src/utils/potionCosts';

const ID = 'a'.repeat(32);
function mem(credits = 100) {
  const m = new Map([['ent:' + ID, JSON.stringify({ tier: 'paid', credits })]]);
  const env = { SOULMON_SAVES: { get: async k => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, delete: async k => { m.delete(k); } } };
  return { env, ent: () => JSON.parse(m.get('ent:' + ID)) };
}

describe('Frasco de Alma no servidor', () => {
  it('paridade de preço (60) e presente (3)', () => {
    expect([FLASK_PRICE, FLASK_GIFT]).toEqual([CLI_PRICE, CLI_GIFT]);
    expect([FLASK_PRICE, FLASK_GIFT]).toEqual([60, 3]);
  });
  it('o mesmo opId cobra uma vez; sem saldo não debita', async () => {
    const t = mem(100);
    await spendCredits(t.env, ID, FLASK_PRICE, 'flask-op-000001');
    await spendCredits(t.env, ID, FLASK_PRICE, 'flask-op-000001');
    expect(t.ent().credits).toBe(40);
    expect(await spendCredits(t.env, ID, FLASK_PRICE, 'flask-op-000002')).toBeNull();
    expect(t.ent().credits).toBe(40);
  });
  it('presente 1x por conta; repetir o mesmo opId responde igual, outro é recusado', async () => {
    const t = mem();
    expect(await claimFlaskGift(t.env, ID, 'gift-op-01')).toEqual({ ok: true, qty: 3 });
    expect(await claimFlaskGift(t.env, ID, 'gift-op-01')).toEqual({ ok: true, qty: 3 });
    expect(await claimFlaskGift(t.env, ID, 'gift-op-02')).toEqual({ ok: false, reason: 'already' });
  });
});
