/**
 * LEVEL UP — a regra do display (pedido do dono, 11/10/2026). Funções PURAS.
 *
 * O nível NUNCA é persistido (footgun 9 do CLAUDE.md): é sempre `bondLevelFor(totalXP)`. O que o save
 * guarda é só o ÚLTIMO nível CELEBRADO (`lastCelebratedLevel`) — o evento "subiu" é a diferença entre os
 * dois, derivada na leitura. Por isso o evento não se perde se o app fechar: o próximo load ainda enxerga
 * `bondLevelFor(totalXP) > lastCelebratedLevel`.
 *
 *  · Vários níveis de uma vez (check-in + dia completo + masmorra no mesmo lote) viram UM display,
 *    "Lv A → Lv B" — nunca N cerimônias empilhadas (a fila de intersticiais mostra UM por vez).
 *  · Save sem o campo (todo save anterior a esta versão) NÃO celebra os níveis que já tinha: a linha de
 *    base é o nível de agora (`levelUpBaseline`), gravada uma vez. Celebrar o passado seria um display de
 *    "Lv 1 → Lv 14" para quem já joga — e este é um app que não cobra nem faz fanfarra do que já passou.
 *  · O que o nível dá vem dos donos: 1 ponto de talento por Vínculo (`talentPointsFor`), as recompensas de
 *    `bondRewardFor` e os portões de `gatesOpenedBetween`. Nada é calculado aqui.
 */
import { BOND_MAX_LEVEL, bondLevelFor, bondRewardFor, type BondReward } from './bond';
import { gatesOpenedBetween, type GateFeature } from './gates';
import { talentPointsFor } from './talents';
import { setEnergy, type EnergyClock, type HungerRecord } from './hunger';
import { temResetGeral } from '../../functions/api/_resetGeral.js';

/** Marca (em `grants`) de que a cura abaixo já rodou neste save. */
export const CURA_CELEBRADO_GRANT = 'bondup_reset_2026_12';

/**
 * O reset geral zerou o `totalXP` e deixou o `lastCelebratedLevel` antigo: nenhuma subida abaixo dele celebrava
 * (bug do dono, 22/12/2026). Uma vez por save: marca acima do nível de agora volta a 1, e o display "1 → agora" sai
 * com a restauração que faltou. UMA vez porque XP também cai ao desmarcar tarefa, e aí a marca tem de ficar.
 */
export function curarCelebradoAposReset<T extends { totalXP?: number; lastCelebratedLevel?: number; grants?: Record<string, true> }>(s: T): T {
  if (!temResetGeral(s) || s.grants?.[CURA_CELEBRADO_GRANT]) return s;
  const preso = (s.lastCelebratedLevel ?? 0) > levelUpBaseline(s.totalXP);
  return { ...s, grants: { ...s.grants, [CURA_CELEBRADO_GRANT]: true as const }, ...(preso ? { lastCelebratedLevel: 1 } : {}) };
}

export interface LevelUpEvent {
  /** O último nível celebrado (o que a pessoa já viu). */
  from: number;
  /** O nível de agora (`bondLevelFor(totalXP)`). */
  to: number;
}

/** O valor inicial de `lastCelebratedLevel` num save que ainda não o tem: o nível de agora, sem celebrar. */
export function levelUpBaseline(totalXP: unknown): number {
  return bondLevelFor(typeof totalXP === 'number' ? totalXP : 0);
}

/** Higieniza o campo vindo do save/nuvem: inteiro em [1, teto]; qualquer outra coisa = ausente. */
export function sanitizeCelebratedLevel(raw: unknown): number | undefined {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 1) return undefined;
  return Math.min(BOND_MAX_LEVEL, Math.floor(raw));
}

/**
 * Há um level up por celebrar? `null` quando não (inclusive campo ausente — ver a linha de base — e demo,
 * onde ninguém ganha XP).
 */
export function levelUpPending(
  totalXP: unknown,
  lastCelebratedLevel: unknown,
  demo = false,
): LevelUpEvent | null {
  if (demo) return null;
  const from = sanitizeCelebratedLevel(lastCelebratedLevel);
  if (from === undefined) return null;
  const to = levelUpBaseline(totalXP);
  return to > from ? { from, to } : null;
}

/**
 * D-125: um level-up que nasce com o display ABERTO (ou que já estava na tela quando o seguinte chegou) não
 * dispara `onShow` de novo (o item da fila continua o mesmo). Quando o display fecha com um evento novo
 * pendente, é este o evento a mostrar em seguida; `null` = nada a encadear.
 */
export function levelUpToChain(shown: LevelUpEvent | null, pending: LevelUpEvent | null, isCurrent: boolean): LevelUpEvent | null {
  return isCurrent && shown === null ? pending : null;
}

export interface LevelUpGains {
  /** Pontos de talento novos (1 por Vínculo, até o teto de `talentPointsFor`). */
  talentPoints: number;
  /** Recompensas dos níveis cruzados, do mais alto ao mais baixo (no máximo `MAX_REWARDS_SHOWN`). */
  rewards: BondReward[];
  /** Portões de recurso que abriram nesta subida. */
  gates: GateFeature[];
}

/** Quantas recompensas o display lista: o display é uma pausa, não um extrato. */
export const MAX_REWARDS_SHOWN = 3;

export function levelUpGains(from: number, to: number): LevelUpGains {
  const rewards: BondReward[] = [];
  for (let lvl = Math.min(to, BOND_MAX_LEVEL); lvl > from && rewards.length < MAX_REWARDS_SHOWN; lvl--) {
    const r = bondRewardFor(lvl);
    if (r) rewards.push(r);
  }
  return {
    talentPoints: Math.max(0, talentPointsFor(to) - talentPointsFor(from)),
    rewards,
    gates: gatesOpenedBetween(from, to),
  };
}

/**
 * 🔋 SUBIR DE NÍVEL RESTAURA (decisão do dono, 11/10/2026 — REGISTRO §31): ao REGISTRAR o nível celebrado,
 * a energia volta ao máximo do estágio (`getMaxEnergyForStage`, nunca acima — é o teto de cuidado ⚡) e o
 * HP da masmorra volta a cheio (`dungeonHp` ausente = cheio, `utils/dungeonIdle.ts`). Os corações (HP de
 * cuidado) NÃO entram: a cura deles tem teto próprio (carinho/coraçãozinho).
 *
 * UMA restauração por celebração: vários níveis de uma vez são UM display e UM enchimento. Idempotente — a
 * 2ª chamada com o mesmo nível devolve a MESMA referência. Save sem linha de base (`lastCelebratedLevel`
 * ausente) não restaura: a linha de base não é um level up. Não há laço de exploit: o XP da masmorra tem o
 * teto diário de `bond.ts` (`BOND_DAILY_CAP.dungeon`) e cada nível custa mais XP que o anterior.
 */
export function applyLevelUpCelebrated<T extends {
  lastCelebratedLevel?: number; energyPoints: number; evolutionStage: string; dungeonHp?: { frac: number; at: number };
  hunger?: HungerRecord; energyClock?: EnergyClock;
}>(prev: T, celebrated: number, nowMs: number = Date.now()): T {
  const before = prev.lastCelebratedLevel;
  const next = Math.max(before ?? 0, Math.floor(Number.isFinite(celebrated) ? celebrated : 0));
  if (next === before) return prev;
  if (before === undefined || next <= before) return { ...prev, lastCelebratedLevel: next };
  return {
    // Enche pela porta única da energia (`setEnergy`): acerta a regeneração até agora e deixa o relógio parado na energia cheia.
    ...setEnergy({ ...prev, lastCelebratedLevel: next, dungeonHp: undefined }, nowMs, (cur, max) => Math.max(cur, max)),
  };
}
