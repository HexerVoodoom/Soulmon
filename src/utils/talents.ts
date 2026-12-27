/**
 * A árvore de talentos do USUÁRIO (o Vínculo é o level dele). v2, 27/12/2026 (REGISTRO: árvore de 48 pontos).
 *
 * Dono único. 1 ponto por Vínculo (`talentPointsFor`) até `TALENT_POINTS_MAX`, gasto em três ramos: combate, tarefas+social e sorte.
 * O custo da árvore inteira é EXATAMENTE o teto: quem chega ao Vínculo 48 tem tudo. Persistido SÓ `talentPicks: string[]` (um id por
 * grau comprado); o resto é derivado. Servidor espelha em `functions/api/_talents.js` (`talents.parity.test.js`).
 *
 * Regras que não se negociam:
 *  · O que o talento dá em COMBATE entra pelo canal único `combate/bonus.ts`, com TETO ÚNICO de 5% somando talento, equipamento e
 *    prato. Aqui só se calcula a parcela do talento.
 *  · Dinheiro real nunca compra ponto nem grau. O desconto em Bits não vale na forja nem na troca de talentos.
 *  · Vetor malformado é DESCARTADO (volta a `[]`), nunca "corrigido": quem forja não escolhe o que sobra.
 *  · Os talentos sobrevivem à degeneração do Soulmon (o Vínculo nunca desce).
 *
 * Módulo PURO: sem React, sem relógio, sem localStorage. Os TEXTOS moram em `talentCopy.ts` (só a tela os lê, atrás do `lazy`):
 * este arquivo entra no chunk de entrada e o orçamento de bytes pesa.
 */

import { bondLevelFor } from './bond';
import type { AttrBonus } from './combate/bonus';

export type TalentPath = 'combate' | 'tarefas' | 'sorte';

/** O que o nó muda. O valor em jogo é sempre `perRank × grau` (`talentValue`); a unidade de cada um está ao lado. */
export type TalentKind =
  | 'atk' | 'def' | 'spd'   // fração, nos três canais do Duelo e da Fenda (na Arena e no Pesadelo valem somados)
  | 'startEnergy'           // energia do especial (de 100) na largada do Duelo
  | 'healBoost'             // fração do HP máximo a mais na cura entre camadas
  | 'dotResist'             // fração do dano contínuo recebido no Duelo que não chega
  | 'startShield'           // fração do HP máximo em escudo na 1ª luta de cada camada
  | 'taskXp'                // fração a mais no XP de Vínculo de tarefa e hábito concluídos
  | 'dayBits'               // Bits a mais no dia completo
  | 'giftBits'              // Bits a mais no presente que o AMIGO recebe (servidor)
  | 'energyRegen'           // fração a mais na recuperação de energia do Soulmon
  | 'clanSap'               // Seiva a mais por missão do clã (servidor)
  | 'honorLoss'             // Honra a mais na derrota do Torneio
  | 'dayXp'                 // XP de Vínculo a mais no dia completo
  | 'bitsDiscount'          // fração de desconto em Bits: loja, restaurante, visuais da Home e molduras
  | 'heartChance'           // chance a mais de coração por inimigo da Fenda
  | 'essence'               // essência extra (ver `essenceEvery`) e teto da descida automática
  | 'bossChance'            // chance a mais de chefe raro no Elemental Fusion
  | 'dailyMaterial'         // quantas missões diárias do dia rendem +1 material
  | 'riftBitsCap'           // Bits a mais no teto diário da Fenda e da Arena
  | 'heartCap';             // corações a mais por dia na Fenda

/** Um pré-requisito: o nó `id` precisa estar com pelo menos `rank` graus. */
export interface TalentReq {
  readonly id: string;
  readonly rank: number;
}

export interface TalentNode {
  readonly id: string;
  readonly path: TalentPath;
  readonly maxRank: number;
  readonly kind: TalentKind;
  readonly perRank: number;
  /**
   * PRÉ-REQUISITOS (§2.37). `requires` é ALL-OF: TODOS precisam estar no grau mínimo. `requiresAny` é ANY-OF: pelo menos UM. Sem
   * nenhum dos dois o nó é PONTO DE PARTIDA, ligado ao centro. A posição dos nós mora em `talentLayout.ts`.
   */
  readonly requires?: readonly TalentReq[];
  readonly requiresAny?: readonly TalentReq[];
}

/** Teto de pontos de talento = o custo da árvore inteira (decisão do dono, 27/12/2026; antes 20 e a árvore não fechava). */
export const TALENT_POINTS_MAX = 48;

const req = (id: string, rank = 1): TalentReq => ({ id, rank });

/** O GRAFO: cada ramo soma 16 graus, sai de um ponto de partida, se bifurca e volta a se encontrar no fim. */
export const TALENT_TREE: readonly TalentNode[] = [
  // ── Combate ──
  { id: 'com-ataque', path: 'combate', maxRank: 2, kind: 'atk', perRank: 0.005 },
  { id: 'com-defesa', path: 'combate', maxRank: 2, kind: 'def', perRank: 0.005, requires: [req('com-ataque')] },
  { id: 'com-veloc', path: 'combate', maxRank: 2, kind: 'spd', perRank: 0.005, requires: [req('com-ataque')] },
  { id: 'com-energia', path: 'combate', maxRank: 3, kind: 'startEnergy', perRank: 3, requires: [req('com-veloc')] },
  { id: 'com-cura', path: 'combate', maxRank: 3, kind: 'healBoost', perRank: 0.005, requires: [req('com-defesa')] },
  { id: 'com-resist', path: 'combate', maxRank: 3, kind: 'dotResist', perRank: 0.06, requiresAny: [req('com-defesa', 2), req('com-veloc', 2)] },
  { id: 'com-escudo', path: 'combate', maxRank: 1, kind: 'startShield', perRank: 0.01, requires: [req('com-cura'), req('com-resist')] },
  // ── Tarefas e amigos ──
  { id: 'tar-xp', path: 'tarefas', maxRank: 2, kind: 'taskXp', perRank: 0.1 },
  { id: 'tar-bits', path: 'tarefas', maxRank: 3, kind: 'dayBits', perRank: 5, requires: [req('tar-xp')] },
  { id: 'tar-presente', path: 'tarefas', maxRank: 3, kind: 'giftBits', perRank: 2, requires: [req('tar-xp')] },
  { id: 'tar-energia', path: 'tarefas', maxRank: 3, kind: 'energyRegen', perRank: 0.04, requires: [req('tar-bits')] },
  { id: 'tar-seiva', path: 'tarefas', maxRank: 2, kind: 'clanSap', perRank: 1, requires: [req('tar-presente')] },
  { id: 'tar-honra', path: 'tarefas', maxRank: 1, kind: 'honorLoss', perRank: 1, requiresAny: [req('tar-energia'), req('tar-seiva')] },
  { id: 'tar-dia', path: 'tarefas', maxRank: 2, kind: 'dayXp', perRank: 5, requires: [req('tar-honra')] },
  // ── Sorte ──
  { id: 'sor-desconto', path: 'sorte', maxRank: 3, kind: 'bitsDiscount', perRank: 0.04 },
  { id: 'sor-coracao', path: 'sorte', maxRank: 1, kind: 'heartChance', perRank: 0.03, requires: [req('sor-desconto')] },
  { id: 'sor-essencia', path: 'sorte', maxRank: 3, kind: 'essence', perRank: 1, requires: [req('sor-desconto')] },
  { id: 'sor-chefe', path: 'sorte', maxRank: 3, kind: 'bossChance', perRank: 0.01, requires: [req('sor-coracao')] },
  { id: 'sor-material', path: 'sorte', maxRank: 2, kind: 'dailyMaterial', perRank: 1, requires: [req('sor-essencia')] },
  { id: 'sor-teto', path: 'sorte', maxRank: 3, kind: 'riftBitsCap', perRank: 10, requiresAny: [req('sor-chefe'), req('sor-material')] },
  { id: 'sor-tesouro', path: 'sorte', maxRank: 1, kind: 'heartCap', perRank: 1, requires: [req('sor-teto'), req('sor-coracao')] },
];

/** Os nós da árvore antiga (20 pontos, três caminhos). Não existem mais: os pontos deles voltam livres, sem cobrar nada. */
export const isRetiredTalent = (id: unknown): boolean => typeof id === 'string' && /^tal-(pvp|pve|com)-0\d$/.test(id);

export const TALENT_BY_ID: ReadonlyMap<string, TalentNode> = new Map(TALENT_TREE.map((n) => [n.id, n]));

function levelOf(n: unknown): number {
  return typeof n === 'number' && Number.isFinite(n) ? Math.max(1, Math.floor(n)) : 1;
}

/** 1 ponto por Vínculo, até `TALENT_POINTS_MAX`. */
export function talentPointsFor(bondLevel: unknown): number {
  return Math.min(TALENT_POINTS_MAX, levelOf(bondLevel));
}

/** Graus comprados por nó. */
export function ranksOf(picks: readonly string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const id of picks) m.set(id, (m.get(id) ?? 0) + 1);
  return m;
}

/** O pré-requisito está atendido com estes graus? */
function reqOk(r: TalentReq, ranks: ReadonlyMap<string, number>): boolean {
  return (ranks.get(r.id) ?? 0) >= r.rank;
}

/** Os pré-requisitos do nó estão atendidos com estes graus? (ALL-OF em `requires` e ANY-OF em `requiresAny`.) */
export function prereqsMet(node: TalentNode, ranks: ReadonlyMap<string, number>): boolean {
  if (node.requires && !node.requires.every((r) => reqOk(r, ranks))) return false;
  if (node.requiresAny && !node.requiresAny.some((r) => reqOk(r, ranks))) return false;
  return true;
}

/** O que FALTA para abrir o nó (para a tela dizer em texto): os de `requires` que não bateram e, se nenhum de `requiresAny` bateu, todos eles. */
export function missingPrereqs(node: TalentNode, ranks: ReadonlyMap<string, number>): { readonly all: readonly TalentReq[]; readonly any: readonly TalentReq[] } {
  const all = (node.requires ?? []).filter((r) => !reqOk(r, ranks));
  const any = node.requiresAny && !node.requiresAny.some((r) => reqOk(r, ranks)) ? node.requiresAny : [];
  return { all, any };
}

/** Os dados do vetor são BEM FORMADOS? (só ids que existem, nenhum acima do grau máximo, no máximo os pontos do Vínculo.) Não olha pré-requisito. */
function isWellFormed(raw: unknown, bondLevel: unknown): raw is string[] {
  if (!Array.isArray(raw)) return false;
  if (raw.length > talentPointsFor(bondLevel)) return false;
  const counts = new Map<string, number>();
  for (const id of raw) {
    if (typeof id !== 'string') return false;
    const node = TALENT_BY_ID.get(id);
    if (!node) return false;
    const c = (counts.get(id) ?? 0) + 1;
    if (c > node.maxRank) return false;
    counts.set(id, c);
  }
  return true;
}

/** Ordem em que o vetor se COMPRA: devolve os graus que cabem na ordem em que cada pré-requisito vai sendo atendido (ponto fixo) e os que sobram. */
function replay(picks: readonly string[]): { kept: string[]; dropped: string[] } {
  const kept: string[] = [];
  const ranks = new Map<string, number>();
  let rest = [...picks];
  for (let moved = true; moved && rest.length > 0;) {
    moved = false;
    const next: string[] = [];
    for (const id of rest) {
      if (prereqsMet(TALENT_BY_ID.get(id)!, ranks)) { kept.push(id); ranks.set(id, (ranks.get(id) ?? 0) + 1); moved = true; } else next.push(id);
    }
    rest = next;
  }
  return { kept, dropped: rest };
}

/**
 * O vetor é VÁLIDO para este Vínculo? Bem formado (ids que existem, grau máximo, pontos do level) E todos os graus
 * respeitam os pré-requisitos (§2.37): dá para comprá-los em alguma ordem.
 */
export function isValidPicks(raw: unknown, bondLevel: unknown): raw is string[] {
  return isWellFormed(raw, bondLevel) && replay(raw).dropped.length === 0;
}

/**
 * (Decisão do dono, 07/10/2026, REGISTRO §24.4: podar, não descartar, o que só viola pré-requisito.) Dado malformado (id inventado, grau a mais, pontos a mais, tipo errado) é DESCARTADO (`[]`), nunca corrigido: quem forja não
 * escolhe o que sobra. Já o que só viola PRÉ-REQUISITO (§2.37: o caso de um save de antes da árvore com ramos) fica com os graus que
 * se conseguem comprar na ordem do vetor e perde os outros: os pontos deles VOLTAM (`pointsLeft`), sem cobrar respec. Nada se ganha
 * forjando, porque o que sobra é sempre um vetor válido de no máximo os pontos do Vínculo.
 */
export function sanitizeTalentPicks(rawIn: unknown, bondLevel: unknown): string[] {
  // Nó APOSENTADO (a árvore de antes de 27/12/2026): o ponto volta, sem descartar o resto do vetor.
  const raw = Array.isArray(rawIn) ? rawIn.filter((id) => !isRetiredTalent(id)) : rawIn;
  if (!isWellFormed(raw, bondLevel)) return [];
  const { kept, dropped } = replay(raw);
  return dropped.length === 0 ? [...raw] : kept;
}

/**
 * O vetor na CARGA do save. Um save da árvore antiga fica como está (vale 0 em tudo) até o primeiro ponto novo: é assim que a tela sabe
 * que precisa avisar "a árvore mudou" (`isRetiredTalent`). O resto passa pelo saneamento normal.
 */
export function hydrateTalentPicks(raw: unknown, bondLevel: unknown): string[] {
  return Array.isArray(raw) && raw.length > 0 && raw.length <= TALENT_POINTS_MAX && raw.every(isRetiredTalent) ? raw : sanitizeTalentPicks(raw, bondLevel);
}

export function pointsLeft(picks: readonly string[], bondLevel: unknown): number {
  return Math.max(0, talentPointsFor(bondLevel) - picks.length);
}

/** Dá para comprar +1 grau de `id`? */
export function canPick(picks: readonly string[], id: string, bondLevel: unknown): boolean {
  return isValidPicks([...picks, id], bondLevel);
}

/** +1 grau de `id`, ou o MESMO vetor se não der (nunca lança). */
export function pickTalent(picks: readonly string[], id: string, bondLevel: unknown): readonly string[] {
  return canPick(picks, id, bondLevel) ? [...picks, id] : picks;
}

/** O valor do talento `kind` neste vetor: `perRank × grau`. Vetor inválido para o Vínculo vale 0. */
export function talentValue(picks: unknown, bondLevel: unknown, kind: TalentKind): number {
  if (!isValidPicks(picks, bondLevel)) return 0;
  const n = TALENT_TREE.find((t) => t.kind === kind)!;
  return n.perRank * picks.filter((id) => id === n.id).length;
}

/** O que `talentOf` precisa do save. */
export interface TalentState { talentPicks?: string[]; totalXP?: number }

/** O mesmo, lido direto do save (o Vínculo sai do `totalXP`). */
export const talentOf = (state: TalentState, kind: TalentKind): number =>
  state.talentPicks?.length ? talentValue(state.talentPicks, bondLevelFor(state.totalXP ?? 0), kind) : 0;

/** A parcela do talento em cada canal de combate (frações): a mesma no Duelo e na Fenda. Quem soma e corta nos 5% é `combinedAttrBonus`. */
export const talentAttrBonus = (picks: unknown, bondLevel: unknown): AttrBonus => ({
  atk: talentValue(picks, bondLevel, 'atk'), def: talentValue(picks, bondLevel, 'def'), spd: talentValue(picks, bondLevel, 'spd'),
});

/** Os três canais como UM número (Arena e Pesadelo). Quem corta nos 5% é `combinedBonus`. */
export function talentBonus(picks: unknown, bondLevel: unknown): number {
  const b = talentAttrBonus(picks, bondLevel);
  return b.atk + b.def + b.spd;
}

/** `sor-essencia`: uma essência extra a cada quantos inimigos (12, 8 ou 4); 0 = sem o nó. */
export const essenceEvery = (rank: number): number => (rank > 0 ? 16 - 4 * rank : 0);

/** Preço em Bits com o desconto do talento (inteiro, arredonda para cima, nunca de graça). NÃO usar na forja nem na troca de talentos. */
export const talentPrice = (state: TalentState, base: number): number => {
  const d = talentOf(state, 'bitsDiscount');
  return d > 0 && base > 0 ? Math.max(1, Math.ceil(base * (1 - d) - 1e-9)) : base;
};

// ── Respec: SEMPRE pago, em moeda GANHA (Bits) ──────────────────────────────

/** Bits por ponto devolvido, e o teto de refazer a árvore inteira (o que 20 pontos custavam). */
export const RESPEC_COST_PER_POINT = 25;
export const RESPEC_COST_MAX = 500;

/** Custo em Bits de refazer a árvore. 0 só quando não há nada a refazer. */
export function respecCost(picks: readonly string[]): number {
  return Math.min(RESPEC_COST_MAX, picks.length * RESPEC_COST_PER_POINT);
}

export interface RespecState {
  talentPicks?: string[];
  gamePoints: number;
}

export type RespecResult<T> = { ok: true; state: T; cost: number } | { ok: false; reason: 'nothing' | 'no-bits'; cost: number };

/** Refaz a árvore pagando em Bits. Sem Bits suficientes, nada muda. Os Bits nunca ficam negativos. */
export function applyRespec<T extends RespecState>(state: T): RespecResult<T> {
  const picks = Array.isArray(state.talentPicks) ? state.talentPicks : [];
  const cost = respecCost(picks);
  if (picks.length === 0) return { ok: false, reason: 'nothing', cost: 0 };
  const bits = typeof state.gamePoints === 'number' && Number.isFinite(state.gamePoints) ? state.gamePoints : 0;
  if (bits < cost) return { ok: false, reason: 'no-bits', cost };
  return { ok: true, cost, state: { ...state, talentPicks: [], gamePoints: bits - cost } };
}

// ── Tirar UM ponto ──

export type RespecOneResult<T> =
  | { ok: true; state: T; cost: number }
  | { ok: false; reason: 'not-picked' | 'needed' | 'no-bits'; cost: number };

/** Tirar o último grau de `id` deixa o resto válido? (Um nó que abre outro não perde grau enquanto o outro depende dele.) */
export function canTakeBack(picks: readonly string[], id: string): boolean {
  const at = picks.lastIndexOf(id);
  if (at < 0) return false;
  return isValidPicks(picks.filter((_, k) => k !== at), TALENT_POINTS_MAX);
}

/**
 * Tira o ÚLTIMO grau de `id` (se nenhum nó aberto por ele ficar sem pré-requisito) pagando `RESPEC_COST_PER_POINT` em Bits. Vale para todos
 * (na árvore antiga pedia um nó). Bits nunca ficam negativos.
 */
export function applyRespecOne<T extends RespecState>(state: T, id: string): RespecOneResult<T> {
  const picks = Array.isArray(state.talentPicks) ? state.talentPicks : [];
  const cost = RESPEC_COST_PER_POINT;
  const at = picks.lastIndexOf(id);
  if (at < 0) return { ok: false, reason: 'not-picked', cost };
  if (!canTakeBack(picks, id)) return { ok: false, reason: 'needed', cost };
  const bits = typeof state.gamePoints === 'number' && Number.isFinite(state.gamePoints) ? state.gamePoints : 0;
  if (bits < cost) return { ok: false, reason: 'no-bits', cost };
  return { ok: true, cost, state: { ...state, talentPicks: picks.filter((_, k) => k !== at), gamePoints: bits - cost } };
}
