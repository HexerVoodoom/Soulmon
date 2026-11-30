/** Custos de poção, dono único (folha sem imports: `elementPotion.ts`, `neutroPotion.ts`, a oferta da Vesca e o App leem daqui). */
export const POTION_COSTS = {
  /** Elemento base: quantidade da PRÓPRIA essência. Ao atingir isto a Vesca oferece a poção. */
  baseOwn: 100,
  /** Composto (2–4 bases) e o NEUTRO: essências do próprio elemento. Ao atingir isto a Vesca oferece a poção (16/11/2026). */
  compositeFinal: 50,
} as const;
export const POTION_PREFIX = 'potion:';

/** FRASCO DE ALMA (30/11/2026): criar qualquer poção gasta 1. Preço e presente também no servidor (`functions/api/_flaskShop.js`). */
export const FLASK_KEY = 'soulflask';
export const FLASK_PRICE = 60;
export const FLASK_GIFT = 3;
export const FLASK_GIFT_GRANT = 'frascoAlma3_2026_11';

/** Os frascos de presente, 1x por save (flag em `grants`; o servidor trava 1x por conta). `give: false` = a conta já recebeu. */
export function applyFlaskGift<T extends { foodInventory: Record<string, number>; grants?: Record<string, true> }>(s: T, give: boolean): T {
  if (s.grants?.[FLASK_GIFT_GRANT]) return s;
  const grants = { ...(s.grants ?? {}), [FLASK_GIFT_GRANT]: true as const };
  if (!give) return { ...s, grants };
  return { ...s, grants, foodInventory: { ...s.foodInventory, [FLASK_KEY]: (s.foodInventory[FLASK_KEY] ?? 0) + FLASK_GIFT } };
}
