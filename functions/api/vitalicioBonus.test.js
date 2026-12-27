// VITALÍCIO GRAVADO do beta (`beta-lifetime`) recebe os bônus de quem assina (dono, 22/12/2026), do período corrente em diante.
import { describe, it, expect } from 'vitest';
import { ENT_PREFIX, publicView, isMemberActive, readEntitlement } from './_entitlements.js';
import { claimMemberPack, MEMBER_PACK_PERIOD_MS } from './_memberPack.js';
import { claimFrascos, chaveFrascoMes } from './_flaskShop.js';
import { assinaturaNoNatal } from './_natal.js';

const SAVE = 'abcdefgh12345678';
const AGORA = Date.parse('2026-12-22T12:00:00Z');
const pedido = { orderId: `gift:beta-lifetime:${SAVE}`, provider: 'gift', productId: 'beta-lifetime', grantTier: 'paid', grantCredits: 0 };
const vitalicio = (extra = {}) => ({ tier: 'paid', credits: 0, consumedOrders: [pedido.orderId], orderDetails: [pedido], ...extra });
const assinante = { product: 'soulmon_member_1m', until: AGORA + 86400000, since: AGORA, startedAt: AGORA };

function envDe(ent) {
  const store = new Map([[ENT_PREFIX + SAVE, JSON.stringify(ent)], [SAVE, '{}']]);
  return { DIGIAPP_SAVES: { get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); }, delete: async (k) => { store.delete(k); } } };
}
const ler = (ent) => readEntitlement(envDe(ent), SAVE);

describe('bônus de assinante para o vitalício gravado', () => {
  it('é membro, e a visão do cliente diz isso', async () => {
    const ent = await ler(vitalicio());
    expect(isMemberActive(ent, AGORA)).toBe(true);
    expect(publicView(ent)).toMatchObject({ tier: 'paid', memberActive: true, subActive: true });
  });
  it('pacote mensal: um por período, mesmo assinando junto (sem dobro)', async () => {
    const env = envDe(vitalicio({ sub: assinante }));
    expect(await claimMemberPack(env, SAVE, AGORA)).toMatchObject({ ok: true, n: 1, replay: false });
    expect(await claimMemberPack(env, SAVE, AGORA + 1)).toMatchObject({ ok: true, n: 1, replay: true });
    expect(await claimMemberPack(env, SAVE, AGORA + MEMBER_PACK_PERIOD_MS)).toMatchObject({ ok: true, n: 2 });
  });
  it('frasco: só o mês corrente, nada retroativo', async () => {
    const env = envDe(vitalicio());
    const r = await claimFrascos(env, SAVE, AGORA);
    expect(r.novos).toEqual([chaveFrascoMes('2026-12')]);
    expect((await claimFrascos(env, SAVE, AGORA)).novos).toEqual(r.novos);
  });
  it('Natal: membro, e estorno de uma assinatura paga por cima não tira', async () => {
    const env = envDe(vitalicio({ sub: { ...assinante, estornos: [[AGORA, AGORA + 1]] } }));
    expect(await assinaturaNoNatal(env, SAVE, {}, {}, AGORA)).toEqual({ membro: true, estornado: false });
  });
  it('não vale para: compra avulsa, conta excluída ou grátis', async () => {
    const compra = { ...pedido, orderId: 'o1', provider: 'play', productId: 'soulmon.unlock.full' };
    for (const e of [vitalicio({ orderDetails: [compra] }), vitalicio({ accountDeletedAt: AGORA }), { tier: 'demo', credits: 0 }]) {
      expect(isMemberActive(await ler(e), AGORA)).toBe(false);
      expect(await claimMemberPack(envDe(e), SAVE, AGORA)).toEqual({ ok: false, reason: 'not-member' });
    }
  });
});
