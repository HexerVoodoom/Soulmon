// FONTE ÚNICA de "esta conta é FULL?": compra/vitalício GRAVADO (`ent.tier`), admin ou vitalício do beta (allowlist). Os dois últimos
// vêm do token verificado e nunca são gravados, então quem olha só o `ent` recusa quem tem direito. Portão novo usa isto.
import { requirePaidTier } from './_entitlements.js';
import { verifiedAdmin } from './_admin.js';
import { verifiedBetaFull } from './_betaFull.js';

/**
 * Fail-closed como `requirePaidTier`: só o 402 (leu o `ent` e não é pago) consulta o token.
 * @returns {Promise<{ ok: true } | { ok: false, status: number, reason: string }>}
 */
export async function requireFullAccount(env, request, saveId) {
  const tier = await requirePaidTier(env, saveId);
  if (tier.ok) return { ok: true };
  if (tier.status !== 402) return tier;
  const full = (await verifiedAdmin(env, request, saveId)).admin || (await verifiedBetaFull(env, request, saveId)).betaFull;
  return full ? { ok: true } : tier;
}
