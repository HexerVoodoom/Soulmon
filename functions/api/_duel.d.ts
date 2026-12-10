/** Tipos do dono único do duelo fantasma (`_duel.js`) para o cliente TS e os testes. */
import type { Combatant, FightEvent, Special } from './_combate.js';

export interface DuelSide {
  combatant: Combatant;
  special: Special;
  /** PR7b: rendimento da torcida (talento `tal-pvp-05`), 1 sem o nó. */
  cheerScale?: number;
  startEnergy?: number;
  dotResist?: number;
  fx: { /** D-110: caminho da forma (power/harmony/benevolence); ausente = neutro. */ tipo?: 'power' | 'harmony' | 'benevolence' | null; basica: string | null; especial: string | null; familia?: string | null; elBasica?: string | null; elEspecial?: string | null; elVantagem?: string | null; /** §332: família/elementos SEM Coroa/Amuleto/Garra (só com algum equipado); só visual. */ orig?: { familia?: string | null; elBasica?: string | null; elEspecial?: string | null } | null; /** §332: o ataque das Luvas (`HEX_STRIKES`); só visual. */ golpe?: string | null; /** O ataque do HEX Especial; só visual. */ golpeEsp?: string | null };
}
export type DuelWinner = 'me' | 'opp' | 'draw';
export interface DuelResult {
  events: FightEvent[];
  winner: DuelWinner;
  hpMe: number;
  hpOpp: number;
  timeMe: number;
  timeOpp: number;
}
export declare const PVP_HP_SCALE: number;
export declare const DUEL_PENDING_MS: number;
export declare const DUEL_TAPS_FULL: number;
export declare const DUEL_TAPS_CAP: number;
export declare const DUEL_CHEER_BUCKETS: number;
export declare const DUEL_DAY_MS: number;
export declare const DUEL_SAVE_MAX_CHARS: number;
export declare const SPECIAL_FAMILY_IDS: string[];
export declare const ESCOLA_FAMILY: Record<string, string>;
export declare function sanitizeTaps(raw: unknown): number[];
export declare function bucketTapTimes(counts: readonly number[]): number[];
export declare function duelCheerEvents(rawTaps: unknown, side?: 0 | 1, scale?: number): { t: number; side: 0 | 1; scale?: number }[];
export declare function maxLevelFor(firstSeen: unknown, now: number): number;
export declare function fichaStageOf(evolutionStage: unknown): string;
export declare function duelSide(save: unknown, opts?: { maxLevel?: number }): DuelSide;
export declare function duelCombatant(save: unknown, opts?: { maxLevel?: number }): Combatant;
export declare function duelSeed(...parts: Array<string | number>): number;
export declare function petElementDeSave(state: unknown): { el: string | null; neutro: boolean; base?: string | null };
export declare function simulateDuel(args: { me: Pick<DuelSide, 'combatant' | 'special'> & Partial<Pick<DuelSide, 'fx'>>; opp: Pick<DuelSide, 'combatant' | 'special'> & Partial<Pick<DuelSide, 'fx'>>; seed: number; taps?: unknown; elementScale?: 0 | 0.25 }): DuelResult;
export declare const ELEMENTOS_FICHA: ReadonlySet<string>;
