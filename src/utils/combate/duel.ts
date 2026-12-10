/**
 * Combat v3 — the PvP duel on the CLIENT side (story PR5, contexto §2.19).
 *
 * The SERVER decides every duel (`functions/api/_duel.js` + `_combate.js`, locked to this core by
 * `functions/api/combate.parity.test.js`). This file is what the client needs to ANIMATE the same fight
 * with the seed and the combatants the server sent, and to play the local training:
 *  - the bucket cheer (`sanitizeTaps`, `bucketTapTimes`, `duelCheerEvents`): the same maths as the server's;
 *  - `simulatePvp`: `fightSteps` with `PVP_HP_SCALE` and the cheer, folded into events + winner + scores;
 *  - `npcCombatant`: the training NPC, the player's level mirror with a small attack handicap (flat ~65% curve).
 *
 * The client NEVER derives the opponent: `me` and `opp` come from `duelStart`.
 */
import { elementHits, type Combatant } from './curve';
import type { BranchType } from '../../types/attributes';
import { combineAdvantage, typeAdvantage } from '../typeAdvantage';
import { elementAdvantage } from '../arena';
import { baseDominanteDoElemento } from '../soulProfile/ficha/elementoNome';
import { fightSteps, PVP_HP_SCALE, type FightEvent, type FightFxPair, type FightSide } from './fight';
import { REFERENCE_BUILDS, combatantAt, firstLevelOfStage, stageOfLevel } from './level';
import { CHEER, cheerEvents, cleanStartEnergy, specialOf, type Special } from './specials';

/** Cheer buckets of a duel: 60 s / 3 s = 20. A tap after that does not count. */
export const DUEL_CHEER_BUCKETS = Math.ceil(60 / CHEER.bucketSeconds);

/** Dirty taps from the wire/UI → `DUEL_CHEER_BUCKETS` integers in [0, tapsCapPerBucket]. */
export function sanitizeTaps(raw: unknown): number[] {
  const arr = Array.isArray(raw) ? raw : [];
  return Array.from({ length: DUEL_CHEER_BUCKETS }, (_, i) => {
    const n = Math.floor(Number(arr[i]));
    return Number.isFinite(n) ? Math.min(CHEER.tapsCapPerBucket, Math.max(0, n)) : 0;
  });
}

/** Counts per bucket → tap times (s): the taps of bucket `b` count at its END, `(b + 1) · bucketSeconds`. */
export function bucketTapTimes(counts: readonly number[]): number[] {
  const out: number[] = [];
  counts.forEach((n, b) => { for (let k = 0; k < n; k++) out.push((b + 1) * CHEER.bucketSeconds); });
  return out;
}

/** The `cheer` option of `fight()` for a bucket cheer (sanitised). */
export function duelCheerEvents(rawTaps: unknown, side: 0 | 1 = 0, scale = 1): { t: number; side: 0 | 1; scale?: number }[] {
  return cheerEvents(bucketTapTimes(sanitizeTaps(rawTaps)), side, scale);
}

/** One side of a duel as the server sends it (`duelSide` in `_duel.js`). */
export interface DuelSide {
  readonly combatant: Combatant;
  readonly special: Special;
  /** PR7b (`tal-pvp-05`): rendimento da torcida deste lado (1 sem o talento; o servidor calcula e limita). */
  readonly cheerScale?: number;
  /** Tarefa B (`tal-pvp-04`): energy (of 100) this side opens the fight with. */
  readonly startEnergy?: number;
  /** Tarefa B (`tal-pvp-06`): fraction of the DoT damage this side receives that never lands. */
  readonly dotResist?: number;
  /** COMPANHEIRO INVOCADO (PR 2): o SERVIDOR decidiu (pelo save/tabela) que o especial deste lado invoca; ausente = não. O cliente só repassa ao núcleo. */
  readonly invoca?: boolean;
  /** A criatura (das 32) que aparece em cena; só cosmético. Ausente = a cena não desenha nada. */
  readonly companheiro?: string;
  /** The schools of the basic and of the special strike (cosmetic: the form of the blow on screen). */
  readonly fx?: { /** D-110: caminho da forma do lado; ausente = neutro. */ readonly tipo?: BranchType | null; readonly elVantagem?: string | null; readonly basica: string | null; readonly especial: string | null; /** PR9: família do especial (lista fechada das 7) — o cliente nomeia o especial do oponente por regra. */ readonly familia?: string | null; /** PR9b: o ID do nome exato do especial (índice do substantivo, formato, elementos) — recomposto no aparelho, nunca texto do save. */ /** H4: o EFEITO da Coroa equipada (`hot`/`slow`/`silence`); o cliente usa o léxico do efeito no nome do especial. Lista fechada; ausente = a família. */ readonly efeito?: 'hot' | 'slow' | 'silence' | null; readonly lex?: { readonly n: number; readonly f: number; readonly el: string; readonly elB: string } | null; /** Identidade de combate: o elemento do golpe BÁSICO (o principal do Soulmon) e o do ESPECIAL, derivados do save no servidor. */ readonly elBasica?: string | null; readonly elEspecial?: string | null; /** Hexsmith (01/11/2026): o elemento que DEFENDE (Couraça); ausente = o do básico. */ readonly elDefesa?: string | null; /** Só simulados (11/11/2026): o golpe à distância é Magic (true) ou corte (false). */ readonly magia?: boolean; /** REGISTRO §332: família/elementos SEM Coroa/Amuleto/Garra (só com algum equipado). Só visual: o tipo do básico sai daqui; nenhum cálculo lê. */ readonly orig?: { readonly familia?: string | null; readonly elBasica?: string | null; readonly elEspecial?: string | null } | null; /** REGISTRO §332: o ataque das Luvas (`HEX_STRIKES`). Só visual. */ readonly golpe?: string | null; /** O ataque do HEX Especial. Só visual. */ readonly golpeEsp?: string | null };
}

export type DuelWinner = 'me' | 'opp' | 'draw';

export interface DuelResult {
  readonly events: FightEvent[];
  /** PR16: os contadores REAIS de status dos dois lados em cada evento (mesma ordem de `events`); só a cena lê. O servidor não envia. */
  readonly fx: FightFxPair[];
  readonly winner: DuelWinner;
  /** HP fraction of each side at the FIRST knock-out (the score). */
  readonly hpMe: number;
  readonly hpOpp: number;
  readonly timeMe: number;
  readonly timeOpp: number;
}

/**
 * Element matchup of the DUEL (owner decision 27/10/2026): the BASIC strike's element of `atk` against the one of `def`, by dominant base
 * (the counter ring only knows the 20 bases). +1 / -1 / 0; a missing element on either side is neutral. Mirrored by `vantagemElemental`
 * in `functions/api/_elementoBase.js` (locked by `elementoBase.parity.test.js`). The badge reads THIS, so it never disagrees with the fight.
 */
export function duelElementAdvantage(atk: string | null | undefined, def: string | null | undefined): -1 | 0 | 1 {
  if (!atk || !def) return 0;
  return elementAdvantage(baseDominanteDoElemento(atk), [baseDominanteDoElemento(def)]);
}

/** PvP (dono, 09/12/2026): tipo e elemento valem 0,09 golpe cada (calibrado: ~59% com um matchup, ~66% com os dois); no PvE os dois seguem ±1. Espelho no servidor. */
export const PVP_TYPE_SCALE = 0.09;
export const PVP_ELEMENT_SCALE = 0.09;

/** Fold the matchup into the attacker's damage bonus (`elementHits`), HP/ATK/DEF/SPD and the 5% cap untouched. */
const withElement = (c: Combatant, advEl: number, scale: number, advTipo: number): Combatant => {
  // D-110: soma em golpes. Espelho: `aplicarElementosDuelo`.
  const adv = combineAdvantage(advEl * scale, advTipo * PVP_TYPE_SCALE);
  return adv === 0 ? c : { ...c, bonus: (1 + c.bonus) / elementHits(adv) - 1 };
};

/** The whole fight, pure and deterministic; the same function the server runs (`simulateDuel` of `_duel.js`). */
export function simulatePvp(args: { me: Pick<DuelSide, 'combatant' | 'special' | 'cheerScale' | 'startEnergy' | 'dotResist' | 'fx' | 'invoca'>; opp: Pick<DuelSide, 'combatant' | 'special' | 'startEnergy' | 'dotResist' | 'fx' | 'invoca'>; seed: number; taps?: unknown; /** Peso do elemento: `PVP_ELEMENT_SCALE` (padrão) = ±0,09 golpe; 0 desliga. */ elementScale?: 0 | 0.09 }): DuelResult {
  // Hexsmith (01/11/2026): a Couraça troca o elemento que DEFENDE (`elDefesa`); sem ela vale o do básico. Espelho de `aplicarElementosDuelo`.
  // §232: `elVantagem` = a base nº 1 do Soulmon combinado; o id cheio em `elBasica` é só visual.
  const advMe = duelElementAdvantage(args.me.fx?.elVantagem ?? args.me.fx?.elBasica, args.opp.fx?.elDefesa ?? args.opp.fx?.elVantagem ?? args.opp.fx?.elBasica);
  const advOpp = duelElementAdvantage(args.opp.fx?.elVantagem ?? args.opp.fx?.elBasica, args.me.fx?.elDefesa ?? args.me.fx?.elVantagem ?? args.me.fx?.elBasica);
  const tipoMe = typeAdvantage(args.me.fx?.tipo, args.opp.fx?.tipo);
  const a: FightSide = { combatant: withElement(args.me.combatant, advMe, args.elementScale ?? PVP_ELEMENT_SCALE, tipoMe), special: args.me.special, dotResist: args.me.dotResist, invoca: args.me.invoca };
  const b: FightSide = { combatant: withElement(args.opp.combatant, advOpp, args.elementScale ?? PVP_ELEMENT_SCALE, -tipoMe), special: args.opp.special, dotResist: args.opp.dotResist, invoca: args.opp.invoca };
  const fx: FightFxPair[] = [];
  const g = fightSteps(a, b, { seed: args.seed >>> 0, hpScale: PVP_HP_SCALE, startEnergy: [cleanStartEnergy(args.me.startEnergy), cleanStartEnergy(args.opp.startEnergy)], cheer: duelCheerEvents(args.taps, 0, args.me.cheerScale), fxTrace: fx });
  const events: FightEvent[] = [];
  let hpMe: number | null = null;
  let hpOpp: number | null = null;
  let r = g.next();
  while (!r.done) {
    const e = r.value;
    events.push(e);
    if (e.kind === 'ko' && hpMe === null) {
      hpMe = Math.max(0, Math.min(1, e.hp[0]));
      hpOpp = Math.max(0, Math.min(1, e.hp[1]));
    }
    r = g.next(1);
  }
  const res = r.value;
  const winner: DuelWinner = res.winner === 'draw' ? 'draw' : res.winner === 'A' ? 'me' : 'opp';
  return { events, fx, winner, hpMe: hpMe ?? res.hpA, hpOpp: hpOpp ?? res.hpB, timeMe: res.timeA, timeOpp: res.timeB };
}

/**
 * The training NPC (QA L04-01, decisão do dono 21/10/2026): the balanced MIRROR of the player's own level, with a small
 * ATTACK HANDICAP (`NPC_ATK_HANDICAP`, folded into `Combatant.bonus` as a negative bonus → the NPC needs more hits).
 *
 * Antes era "2 levels abaixo, dentro do estágio" (§2.19): no 1º level de cada estágio o piso do estágio zerava a folga
 * (espelho puro → o jogador vencia só 46–48%) e no meio do rookie a folga era plena (~100%) — a curva tinha um pico e um
 * vale por estágio, e o gate media só a MÉDIA do estágio. Mesmo nível + handicap constante dá uma curva PLANA:
 * medido 60–71% em TODO nível amostrado (primeiro, meio e último de cada estágio; `combate/duel.test.ts`).
 */
export const NPC_LEVEL_GAP = 0;
/** Handicap de ataque do NPC (bônus negativo no `Combatant.bonus`): calibrado para ~65% de vitória do jogador. */
export const NPC_ATK_HANDICAP = 0.055;

/** The training NPC for a player level: the balanced mirror of the same level, with the attack handicap. */
export function npcCombatant(playerLevel: number): Combatant {
  const floor = firstLevelOfStage(stageOfLevel(playerLevel));
  const base = combatantAt(Math.max(floor, Math.floor(playerLevel) - NPC_LEVEL_GAP), REFERENCE_BUILDS.balanced);
  return { ...base, bonus: base.bonus - NPC_ATK_HANDICAP };
}

/** The NPC's side: a plain `direct` special (the training teaches the cheer, not the families). */
export function npcSide(playerLevel: number): DuelSide {
  return { combatant: npcCombatant(playerLevel), special: specialOf('direct') };
}
