// BETA TESTER (carta de pré-lançamento, dono, 29/11/2026): ids dos cosméticos e a ELEGIBILIDADE, decididos só no servidor.
// Elegível = conta com login usada antes de 01/12/2026 00:00 BRT. Quem lê a própria caixa antes disso está usando o beta agora;
// depois, vale só o que o SERVIDOR gravou antes do corte: metadata do cloud save (`f` = 1ª gravação, `t` = última) ou as datas do
// perfil (`createdAt`/`lastLoginAt`). Nada que venha do corpo do save conta.
// Os ids são definitivos: a arte é trocada nos arquivos (REGISTRO, seção "Carta de pré-lançamento"), sem mudar código.
import { getProfile } from './_profile.js';
import { kvOrThrow } from './_kv.js';
import { isSimuladoId } from './_simulados.js';
import { campanhaBetaDe } from './_cartasGlobais.js';
import { GIFT_PROVIDER, applyVerifiedPurchase, readEntitlement } from './_entitlements.js';

/** 01/12/2026 00:00 BRT. */
export const CORTE_DA_CONTA = Date.UTC(2026, 11, 1, 3, 0);
/** Skin do widget V-Pet (id do manifesto `public/widget-frames/`; forma aceita pelo Android: `^[a-z][a-z0-9_]{1,31}$`). */
export const BETA_WIDGET_FRAME = 'beta_tester';
/** Moldura de avatar (`src/assets/soulmon/molduras/<id>.png`). */
export const BETA_AVATAR_FRAME = 'beta-tester-moldura';

const antesDoCorte = (v) => typeof v === 'number' && v > 0 && v < CORTE_DA_CONTA;

/** A carta da campanha: `ativa: false` nela também para a concessão do vitalício. */
const CARTA_MID = 'global:pre-lancamento-2026-11';

/** A conta existia/foi usada antes do corte? Quem chama já provou o dono (token). Falha de leitura propaga. */
export async function contaDoBeta(env, kv, saveId, now = Date.now()) {
  if (now < CORTE_DA_CONTA) return true;
  const save = await kv.getWithMetadata?.(saveId);
  if (save?.value && (antesDoCorte(save.metadata?.f) || antesDoCorte(save.metadata?.t))) return true;
  const p = await getProfile(env, saveId);
  return antesDoCorte(p?.createdAt) || antesDoCorte(p?.lastLoginAt);
}

/** Pedido do vitalício na via das compras (`gift:` sobrevive à exclusão da conta e fica fora da auditoria de reembolso). */
const pedidoVitalicio = (saveId) => `${GIFT_PROVIDER}:beta-lifetime:${saveId}`;

/**
 * ACESSO VITALÍCIO do beta tester (dono, 29/11/2026): `tier: 'paid'`, o que `soulmon.unlock.full` concede, sem Créditos.
 * Chamado no login (GET do save e do entitlement), DEPOIS da autorização; não depende da carta e não expira.
 * Só a exclusão da conta tira: o resíduo guarda `accountDeletedAt` e o pedido consumido, então recriar não devolve.
 * Falha não derruba o login: o próximo tenta de novo.
 */
export async function garantirVitalicio(env, saveId, now = Date.now()) {
  if (!env?.DB || !env?.FIREBASE_PROJECT_ID || isSimuladoId(saveId) || !campanhaBetaDe(CARTA_MID)) return;
  try {
    const ent = await readEntitlement(env, saveId);
    const orderId = pedidoVitalicio(saveId);
    if (ent.accountDeletedAt || ent.consumedOrders.includes(orderId)) return;
    if (!(await contaDoBeta(env, kvOrThrow(env), saveId, now))) return;
    await applyVerifiedPurchase(env, saveId, {
      orderId, grantTier: 'paid', grantCredits: 0, provider: GIFT_PROVIDER, productId: 'beta-lifetime', purchaseToken: null,
    });
  } catch (err) {
    console.warn(JSON.stringify({ event: 'beta.lifetime.failed', saveIdPrefix: String(saveId).slice(0, 8), error: err?.message ?? String(err) }));
  }
}
