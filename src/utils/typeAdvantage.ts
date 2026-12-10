import type { BranchType } from '../types/attributes';
import { getStageBranch } from '../types/progression';
import { elementHits } from './combate/curve';
import { mulberry32 } from './combate/rng';
import { rpsBeats, type RpsHand } from './rpsLevel2';

/**
 * D-110: vantagem por TIPO (caminho da forma). Ciclo do PPT (D-109): Harmonia > Benevolência > Poder > Harmonia.
 * +-1 golpe exibido (mesma régua do elemento, `elementHits` h0 = 10), soma com o elemento e o total fica em +-2.
 * Fora do `COMBAT_BONUS_CAP` (que é de atributo). Espelho do servidor: `functions/api/_elementoBase.js` (`vantagemTipo`).
 */
export const TYPE_ADVANTAGE_CAP = 2;
const HAND: Record<BranchType, RpsHand> = { power: 0, benevolence: 1, harmony: 2 };
const TYPES: readonly BranchType[] = ['power', 'harmony', 'benevolence'];

/** Tipo do jogador a partir do id da forma ('champion-power' -> 'power'); rookie/sem caminho = null (neutro). */
export const typeOfStage = (stage: string | null | undefined): BranchType | null => (typeof stage === 'string' ? getStageBranch(stage) : null);

/** +1 se `atk` vence `def`, -1 se perde, 0 se igual ou se algum lado não tem tipo. */
export function typeAdvantage(atk: BranchType | null | undefined, def: BranchType | null | undefined): -1 | 0 | 1 {
  if (!atk || !def || atk === def) return 0;
  return rpsBeats(HAND[atk], HAND[def]) ? 1 : -1;
}

/** Elemento + tipo em golpes, com teto de +-2. */
export const combineAdvantage = (element: number, type: number): number => Math.max(-TYPE_ADVANTAGE_CAP, Math.min(TYPE_ADVANTAGE_CAP, element + type));

/** Tipo do inimigo de PvE: uniforme entre os 3, determinístico pela semente da run + índice do inimigo. */
export function pickFoeType(seed: number, i: number): BranchType {
  return TYPES[Math.floor(mulberry32(((seed | 0) * 31 + (i | 0) + 0x9e3779b1) >>> 0)() * 3) % 3];
}

/** Aplica a vantagem `adv` (em golpes) ao inimigo de PvE: vida × `elementHits(adv)`, dano × 1/`elementHits(-adv)`. */
export function foeWithAdvantage<T extends { combatant: { hp: number; bonus: number } }>(f: T, adv: number): T {
  if (adv === 0) return f;
  return { ...f, combatant: { ...f.combatant, hp: f.combatant.hp * elementHits(adv), bonus: (1 + f.combatant.bonus) / elementHits(-adv) - 1 } };
}
