/**
 * Entrega no save do PACOTE MENSAL da assinatura. Quem decide o direito e o número do pacote é o servidor
 * (`functions/api/_memberPack.js`); aqui só se soma uma vez, marcado em `grants`.
 */
import { HEART_ITEM_EMOJI, SPARK_ITEM_EMOJI } from './shop';
import { GOLDEN_GLITCHTAMA_EMOJI } from './goldenGlitchtama';

export const MEMBER_PACK_ITEMS: Readonly<Record<string, number>> = {
  [GOLDEN_GLITCHTAMA_EMOJI]: 1,
  [HEART_ITEM_EMOJI]: 2,
  [SPARK_ITEM_EMOJI]: 2,
};

export const memberPackGrant = (n: number): string => `member_pack_${n}`;

/** Mesmo objeto quando o pacote `n` já foi entregue a este save. */
export function applyMemberPack<T extends { foodInventory: Record<string, number>; grants?: Record<string, true> }>(s: T, n: number): T {
  const chave = memberPackGrant(n);
  if (!(n >= 1) || s.grants?.[chave]) return s;
  const foodInventory = { ...s.foodInventory };
  for (const [k, q] of Object.entries(MEMBER_PACK_ITEMS)) foodInventory[k] = (foodInventory[k] ?? 0) + q;
  return { ...s, foodInventory, grants: { ...(s.grants ?? {}), [chave]: true as const } };
}
