import { useMemo } from 'react';
import { useGameStateOptional } from './GameStateContext';
import { bondLevelFor } from '../utils/bond';
import { talentBonus, talentAttrBonus, talentValue, talentOf, talentPrice, type TalentKind } from '../utils/talents';
import { dungeonAttrBonus, equipAttrBonus, equipScalar } from '../utils/equipment';
import { combinedBonus, combinedAttrBonus, NO_ATTR_BONUS, type AttrBonus } from '../utils/combate/bonus';
import { mealAttrBonus } from '../utils/restaurantState';

/**
 * Combate v3 / PR7 — o bônus de talento do jogador na FENDA (PvE: Arena, Masmorra, Pesadelo), JÁ PELO CANAL ÚNICO
 * (`combinedBonus`, teto de 5% somando todas as fontes). Sem provider (demo, testes) vale 0. Equipamento/Comércio/Renascimento
 * entram aqui quando existirem (PR8): ninguém soma fonte por conta própria. O PvP tem o seu canal por atributo: `usePvpTalents`.
 */
export function useTalentBonus(): number {
  const ctx = useGameStateOptional();
  const xp = ctx?.gameState.totalXP;
  const picks = ctx?.gameState.talentPicks;
  const equipment = ctx?.gameState.equipment;
  const forge = ctx?.gameState.forge;
  const restaurant = ctx?.gameState.restaurant;
  // PR8: o equipamento entra aqui (a soma dos três slots), pelo MESMO canal e no MESMO teto de 5% do talento.
  // 🍲 O prato do Restaurante (canal escalar = só o ATK) também, no mesmo teto. Lido na montagem da luta.
  return useMemo(() => combinedBonus({ talent: talentBonus(picks, bondLevelFor(xp ?? 0)), equipment: equipScalar(equipment, forge), meal: mealAttrBonus({ restaurant }, Date.now())?.atk }), [picks, xp, equipment, forge, restaurant]);
}

/** PR12a (§2.28 B) — o bônus do jogador na MASMORRA: talento de PvE por atributo (ATK/DEF/SPD, 11/10/2026) + equipamento em ATK/DEF/SPD, um teto de 5% na soma. */
export function useDungeonBonus(): AttrBonus {
  const ctx = useGameStateOptional();
  const xp = ctx?.gameState.totalXP;
  const picks = ctx?.gameState.talentPicks;
  const equipment = ctx?.gameState.equipment;
  const forge = ctx?.gameState.forge;
  const restaurant = ctx?.gameState.restaurant;
  // 🍲 o prato entra DEPOIS do talento+equipamento e o teto de 5% vale de novo sobre a soma (re-cortar o que já está cortado não muda nada).
  return useMemo(() => combinedAttrBonus({ talent: dungeonAttrBonus(talentAttrBonus(picks, bondLevelFor(xp ?? 0)), equipment, forge), meal: mealAttrBonus({ restaurant }, Date.now()) }), [picks, xp, equipment, forge, restaurant]);
}

export interface PvpTalents {
  /** ATK/DEF/SPD distintos; a SOMA dos três nunca passa de 5% (`combinedAttrBonus`). */
  readonly bonus: AttrBonus;
  /** Tarefa B: energia de largada (`com-energia`) e resistência ao dano contínuo (`com-resist`), as do servidor (`_duel.js › duelSide`). */
  readonly startEnergy: number;
  readonly dotResist: number;
}

/** PR7b — o que o talento dá no Duelo (e no treino), o MESMO que o servidor aplica (`_duel.js › duelSide`). Sem provider vale 0. */
export function usePvpTalents(): PvpTalents {
  const ctx = useGameStateOptional();
  const xp = ctx?.gameState.totalXP;
  const picks = ctx?.gameState.talentPicks;
  const equipment = ctx?.gameState.equipment;
  const forge = ctx?.gameState.forge;
  return useMemo(() => {
    const bond = bondLevelFor(xp ?? 0);
    // PR8: talento + equipamento por atributo, UM teto de 5% na soma dos três canais (o servidor recalcula o mesmo, `_duel.js`).
    return { bonus: combinedAttrBonus({ talent: talentAttrBonus(picks, bond), equipment: equipAttrBonus(equipment, forge) }), startEnergy: talentValue(picks, bond, 'startEnergy'), dotResist: talentValue(picks, bond, 'dotResist') };
  }, [picks, xp, equipment, forge]);
}

export { NO_ATTR_BONUS };

export interface RiftTalents {
  /** `com-cura`: fração do HP máximo a mais na cura entre andares da Masmorra. */
  readonly healBoost: number;
  /** `sor-teto` (§393): Bits a mais no teto diário de Bits da fenda (0/10/20/30). O ganho por luta não muda. */
  readonly riftBitsCap: number;
  /** `com-escudo`: fração do HP máximo em escudo no começo da luta. */
  readonly startShield: number;
  /** `sor-coracao`: chance a mais de coração por inimigo da Fenda (só para a tela mostrar). */
  readonly heartChance: number;
}

/** Tarefa B (§2.38) — o que o talento dá na FENDA além do % de combate: cura, Bits e escudo de largada. Sem provider vale 0. */
export function useRiftTalents(): RiftTalents {
  const ctx = useGameStateOptional();
  const xp = ctx?.gameState.totalXP;
  const picks = ctx?.gameState.talentPicks;
  return useMemo(() => {
    const bond = bondLevelFor(xp ?? 0);
    return { healBoost: talentValue(picks, bond, 'healBoost'), riftBitsCap: talentValue(picks, bond, 'riftBitsCap'), startShield: talentValue(picks, bond, 'startShield'), heartChance: talentValue(picks, bond, 'heartChance') };
  }, [picks, xp]);
}



/** O valor de UM talento na tela (chance de chefe, de coração, Honra na derrota…). Sem provider vale 0. */
export const useTalent = (kind: TalentKind): number => talentOf(useGameStateOptional()?.gameState ?? {}, kind);

/** O preço em Bits que a tela mostra, já com o desconto do talento: o mesmo que a compra cobra. */
export function useBitsPrice(): (base: number) => number {
  const gs = useGameStateOptional()?.gameState ?? {};
  return (base) => talentPrice(gs, base);
}
