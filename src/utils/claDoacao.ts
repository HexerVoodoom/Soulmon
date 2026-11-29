/**
 * DOAÇÃO AO CLÃ no save (dono, 29/11/2026). Chamar SÓ com o que o servidor ACEITOU (`guildDonate` → `accepted`; ele limita a
 * uma por dia). Desconta a carteira, cumpre a diária "Missão do Clã" (`cla`) e soma 1 na conquista do doador. PURA (roda no updater).
 * A chave `clanShopBuys` é herdada da extinta Loja do clã de propósito: o progresso gravado continua valendo.
 */
import { spendBitsIfCovered, type BitsOriginState } from './bitsOrigin';
import { bumpDailyIn } from './dailyMissions';
import { applyFeat, type Feats } from './feats';

export function applyGuildDonation<T extends BitsOriginState & { feats?: Feats }>(prev: T, accepted: number, now: Date = new Date()): T {
  if (!(accepted > 0)) return prev;
  const pago = spendBitsIfCovered(prev, accepted);
  return bumpDailyIn({ ...pago, feats: applyFeat(pago.feats, 'clanShopBuys') }, 'cla', 1, now);
}
