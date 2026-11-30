/**
 * FRASCO DE ALMA (30/11/2026, dono) — dono único do PREÇO e do PRESENTE no servidor. Espelho: `src/utils/potionCosts.ts`.
 * Créditos são dinheiro real: preço e quantidade nunca vêm do cliente. Limite honesto: o frasco em si mora no save (`foodInventory`).
 */
import { readEntitlement, writeEntitlement, comTravaDoEnt } from './_entitlements.js';

export const FLASK_PRICE = 60;
export const FLASK_GIFT = 3;

/**
 * Presente único por conta, gravado no `ent:` (apagar o save não repete). Repetir o MESMO `opId` (resposta perdida) responde igual;
 * outro `opId` depois disso é `already`.
 * @returns {Promise<{ ok: boolean, reason?: string, qty?: number }>}
 */
export async function claimFlaskGift(env, saveId, opId) {
  return comTravaDoEnt(env, saveId, async () => {
    const ent = await readEntitlement(env, saveId);
    if (ent.flaskGiftOp) return ent.flaskGiftOp === opId ? { ok: true, qty: FLASK_GIFT } : { ok: false, reason: 'already' };
    ent.flaskGiftOp = opId;
    await writeEntitlement(env, saveId, ent);
    return { ok: true, qty: FLASK_GIFT };
  });
}
