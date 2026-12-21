// ---------------------------------------------------------------------------
// MISSÃO POR PRÉDIO + MATERIAIS (decisão do dono, 07/10/2026): "todo prédio,
// exceto os de Mercado, dá 1 missão por dia", e a missão paga 1 MATERIAL do
// SUB-MAPA daquele prédio (20/12/2026; antes era 1 material por prédio). Os materiais serão gastos depois no
// aprimoramento de equipamentos (outro módulo); aqui só nascem a missão, o
// material e o inventário.
//
// Dono único desta regra. Funções PURAS (sem React, sem localStorage; `day` e
// `bondLevel` SEMPRE por parâmetro). Constantes num lugar só, aqui.
//
// O que NÃO é (e há teste varrendo):
//   - NÃO é sorteio: a variante do texto do dia é determinística por
//     `playerDayKey` + id do prédio, como `weeklyMissions` é por `weekKey`;
//   - NÃO premia contagem de tarefas: o gatilho é PRESENÇA — entrar no prédio;
//   - NÃO é dinheiro real, NÃO é moeda: material não se compra, não se troca por
//     Bits/Emblemas/Créditos e não aparece com o estilo de nenhuma das três;
//   - NÃO cobra: quem não entra não perde nada; a missão do dia seguinte é nova,
//     e o estoque de material nunca diminui por falta de uso.
//
// Estado (UM objeto no save, `GameState.buildingQuests`):
//   day       dia do JOGADOR (`playerDayKey`) a que `visited`/`claimed` pertencem
//   visited   prédios em que a pessoa entrou hoje (a missão fica "pronta")
//   claimed   prédios cuja missão já foi paga hoje (idempotência do resgate)
//   materials estoque por gaveta (`MATERIAL_SLOTS`), 0..MATERIAL_CAP cada
// Dia novo zera `visited`/`claimed` NA LEITURA (`forDay`), o estoque passa intacto.
//
// Estoque no teto (`materialCapOf`): o resgate continua valendo (a missão
// conta como paga), o material excedente simplesmente não entra. Nunca uma
// recusa que faça a pessoa sentir que perdeu o dia.
//
// ONDE A MISSÃO VIVE (decisão do dono, 07/10/2026; ajustada em 19/10/2026, D-33/D-34, REGISTRO §115):
// a UI de missão (painel, lista, RECOLHER) NUNCA fica dentro do prédio; só no menu de Missões da
// Home. Desde 19/10 o lote do prédio mostra apenas o MARCADOR: "!" com a missão disponível (some
// ao fazer) e "?" com a missão completa (o recolher continua só na Home). Entrar no prédio continua CONTANDO (`visitBuilding`),
// e o menu lista apenas `LISTED_QUEST_BUILDINGS` (hoje nenhum: o Caderno saiu em 12/11/2026). O material continua no modelo (a missão paga 1), mas nenhuma tela de
// missão o exibe — o Ferreiro o mostra sem lista.
//
// COR DAS MARCAS: "!" disponível e "?" pronta, em tom `gold` (o mesmo do Passeio
// — `utils/questMarks.ts`; azul é só da missão SEMANAL), no ícone do canto da Home e no lote do prédio.
// ---------------------------------------------------------------------------

import { BUILDING_GATES, buildingGateFor, currentBuildingId, type BuildingId } from './gates';
import type { QuestMark } from './questMarks';

/**
 * OS 6 MATERIAIS (dono, 20/12/2026): um por sub-mapa; antes eram 16, um por prédio. O Mercado não dá. O id é só chave de save: nome,
 * frase e ícone moram em `materialCopy.ts`.
 */
export type MaterialId = 'spark' | 'ink' | 'ore' | 'fang' | 'cipher' | 'crest';

/**
 * As 16 GAVETAS do save (`buildingQuests.materials`), as mesmas de sempre. O save NÃO muda de forma: o estoque de um material é a SOMA das
 * gavetas do sub-mapa (`stockOf`). Por isso a fusão não tem passo de migração para repetir ou perder, e o app antigo, que ainda lê e grava
 * as 16, convive com o novo no mesmo save. A 1ª gaveta de cada lista é a do material que ficou.
 */
export const MATERIAL_SLOTS = {
  spark: ['spark', 'prism'],
  ink: ['ink', 'moss', 'gear'],
  ore: ['ore', 'pebble'],
  fang: ['fang', 'laurel'],
  cipher: ['cipher', 'essence', 'down', 'page', 'keepsake'],
  crest: ['crest', 'ribbon'],
} as const satisfies Record<MaterialId, readonly string[]>;
export type MaterialSlot = typeof MATERIAL_SLOTS[MaterialId][number];
export type MaterialStock = Partial<Record<MaterialSlot, number>>;

export const MATERIAL_IDS = Object.keys(MATERIAL_SLOTS) as MaterialId[];
export const SLOT_IDS: readonly MaterialSlot[] = MATERIAL_IDS.flatMap(id => [...MATERIAL_SLOTS[id]]);
const BY_SLOT = new Map<string, MaterialId>(MATERIAL_IDS.flatMap(id => MATERIAL_SLOTS[id].map(s => [s, id] as const)));
/** Id atual de um id gravado ou vindo do servidor (`moss` vira `ink`). Desconhecido: `undefined`. */
export const currentMaterialId = (id: unknown): MaterialId | undefined => (typeof id === 'string' ? BY_SLOT.get(id) : undefined);

/** Teto de cada GAVETA do save (o servidor e o app antigo cortam aqui). O teto do material é `materialCapOf`. */
export const MATERIAL_CAP = 99;
/** Teto do material: todas as gavetas cheias, para caber a soma de qualquer save válido. */
export const materialCapOf = (id: MaterialId): number => MATERIAL_CAP * MATERIAL_SLOTS[id].length;
/** Material pago por missão resgatada. */
export const MATERIAL_PER_QUEST = 1;

/** O sub-mapa de cada material: todo prédio dele que dá missão paga este material. */
const AREA_MATERIAL: Readonly<Record<string, MaterialId>> = { jogos: 'spark', forja: 'ink', exploracao: 'ore', arena: 'fang', laboratorio: 'cipher', hall: 'crest' };
/** O prédio para onde o "Ir lá" do material leva. */
export const MATERIAL_BUILDING: Readonly<Record<MaterialId, BuildingId>> = {
  spark: 'jogos.salao', ink: 'forja.caderno', ore: 'exploracao.fenda', fang: 'arena.duelo', cipher: 'laboratorio.stats', crest: 'hall.guilda',
};

/** Os prédios que dão missão: todos menos `mercado.*` e o Perfil do Soulmon (beta-2: é uma LEITURA da ficha — sem missão, sem material, sem peça do Soulsmith) e a Guerra de Clãs (a guerra rende na casa do clã, não em material) e o Grove (D-50: o bosque rende no clã, não em material). */
export const QUEST_BUILDINGS: readonly BuildingId[] = (Object.keys(BUILDING_GATES) as BuildingId[]).filter(id => !id.startsWith('mercado.') && id !== 'forja.ferreiro' && id !== 'forja.hexsmith' && id !== 'laboratorio.perfil' && id !== 'arena.guerra' && id !== 'hall.grove' && id !== 'exploracao.dungeon');

/**
 * Os prédios cuja missão o menu da Home lista (e que acendem a marca do canto). O resto só conta a visita.
 * VAZIA desde 12/11/2026 (dono, REGISTRO §309): o "Caderno diário" ("Faça um registro no journaling") saiu das diárias porque a semanal
 * "Fazer o journal 3× na semana" o substitui. O prédio do Caderno continua existindo e, como os demais, paga o material (tinta) na entrada.
 */
export const LISTED_QUEST_BUILDINGS: readonly BuildingId[] = [];

/** O prédio que já foi listado (a missão diária do Caderno, aposentada em 12/11/2026). */
export const RETIRED_LISTED_BUILDING: BuildingId = 'forja.caderno';

/**
 * Migração da aposentadoria: quem tinha o Caderno PRONTO e não resgatou (o único jeito de resgatar era o botão da lista, que saiu)
 * recebe a tinta aqui, uma vez, no dia corrente. Nada de pendente se perde; sem pendência (ou de outro dia) devolve o MESMO `s`.
 */
export function settleRetiredListed(s: BuildingQuestState | undefined, day: string, bondLevel: unknown): BuildingQuestState | undefined {
  if (!s || s.day !== day) return s;
  if (!s.visited.includes(RETIRED_LISTED_BUILDING) || s.claimed.includes(RETIRED_LISTED_BUILDING)) return s;
  return claimBuildingQuest(s, day, RETIRED_LISTED_BUILDING, bondLevel).state;
}

export function materialOf(building: BuildingId): MaterialId | undefined { return isQuestBuilding(building) ? AREA_MATERIAL[building.split('.')[0]] : undefined; }
/** Os prédios que pagam o material, na ordem do Mapa. */
export const buildingsOfMaterial = (id: MaterialId): BuildingId[] => QUEST_BUILDINGS.filter(b => materialOf(b) === id);
export function isQuestBuilding(id: unknown): id is BuildingId {
  return typeof id === 'string' && (QUEST_BUILDINGS as readonly string[]).includes(id);
}

export interface BuildingQuestState {
  day: string;
  visited: BuildingId[];
  claimed: BuildingId[];
  materials: MaterialStock;
}

export type BuildingQuestStatus = 'locked' | 'available' | 'ready' | 'claimed';

/** Zera `visited`/`claimed` no dia novo; o estoque passa. Mesmo dia devolve a MESMA referência. */
export function forDay(s: BuildingQuestState | undefined, day: string): BuildingQuestState {
  if (s && s.day === day) return s;
  return { day, visited: [], claimed: [], materials: s?.materials ?? {} };
}

/** Estado da missão do prédio hoje. Prédio de Mercado ou trancado: `locked`. */
export function questStatus(s: BuildingQuestState | undefined, day: string, id: BuildingId, bondLevel: unknown): BuildingQuestStatus {
  if (!isQuestBuilding(id) || !buildingGateFor(id, bondLevel).open) return 'locked';
  const cur = forDay(s, day);
  if (cur.claimed.includes(id)) return 'claimed';
  return cur.visited.includes(id) ? 'ready' : 'available';
}

/**
 * Entrar no prédio. Idempotente e sem efeito colateral: sem mudança devolve o
 * MESMO `s` (inclusive `undefined`), para o chamador não gravar à toa.
 *
 * ⚠️ Desde 07/10/2026 (pedido do dono: "a missão só APONTA; conclui quando a ação
 * acontece") entrar NÃO conclui a missão LISTADA (`LISTED_QUEST_BUILDINGS`): ela
 * só fica pronta por `completeBuildingQuest`, quando a ação real acontece.
 * Prédio não listado segue contando a presença.
 */
export function visitBuilding(s: BuildingQuestState | undefined, day: string, id: BuildingId, bondLevel: unknown): BuildingQuestState | undefined {
  if (LISTED_QUEST_BUILDINGS.includes(id)) return s;
  return completeBuildingQuest(s, day, id, bondLevel);
}

/**
 * A AÇÃO real da missão aconteceu (Caderno: um registro foi guardado): a missão fica
 * "pronta", à espera do "Resgatar". Idempotente por dia do jogador (1×/dia): fora de
 * `available` devolve o MESMO `s`.
 */
export function completeBuildingQuest(s: BuildingQuestState | undefined, day: string, id: BuildingId, bondLevel: unknown): BuildingQuestState | undefined {
  if (questStatus(s, day, id, bondLevel) !== 'available') return s;
  const cur = forDay(s, day);
  return { ...cur, visited: [...cur.visited, id] };
}

/**
 * Resgata a missão: marca como paga e soma 1 do material do prédio (até o teto).
 * A recusa é reconferida aqui, sobre o `s` que chega (o `prev` do updater): só
 * resgata `ready`. Resgate duplo devolve o MESMO `s` e `paid: null`.
 */
export function claimBuildingQuest(s: BuildingQuestState | undefined, day: string, id: BuildingId, bondLevel: unknown): { state: BuildingQuestState | undefined; paid: MaterialId | null } {
  if (questStatus(s, day, id, bondLevel) !== 'ready') return { state: s, paid: null };
  const mat = materialOf(id);
  if (!mat) return { state: s, paid: null };
  const cur = forDay(s, day);
  return {
    state: { ...cur, claimed: [...cur.claimed, id], materials: addMaterial(cur.materials, mat, MATERIAL_PER_QUEST) },
    paid: mat,
  };
}

/** A marca da missão listada (`!` disponível, `?` pronta). Vai ao ícone do canto da Home, nunca ao lote. Pago/trancado/Mercado/não listado: ausente. */
export function buildingMarks(s: BuildingQuestState | undefined, day: string, bondLevel: unknown): Partial<Record<BuildingId, QuestMark>> {
  const out: Partial<Record<BuildingId, QuestMark>> = {};
  for (const id of LISTED_QUEST_BUILDINGS) {
    const st = questStatus(s, day, id, bondLevel);
    if (st === 'available') out[id] = 'available';
    else if (st === 'ready') out[id] = 'ready';
  }
  return out;
}

/** Quantidade em estoque: a soma das gavetas do sub-mapa (0 se nunca houve). */
export function stockOf(s: { materials?: MaterialStock } | undefined, id: MaterialId): number {
  return MATERIAL_SLOTS[id].reduce((n, slot) => n + (s?.materials?.[slot] ?? 0), 0);
}

/** Soma `n` do material: enche a gaveta dele e transborda para as irmãs; passou do teto do material, o excedente não entra. */
export function addMaterial(m: MaterialStock | undefined, id: MaterialId, n: number): MaterialStock {
  const out = { ...m };
  let falta = Math.max(0, Math.floor(n));
  for (const slot of MATERIAL_SLOTS[id]) {
    const entra = Math.min(falta, MATERIAL_CAP - (out[slot] ?? 0));
    if (entra > 0) { out[slot] = (out[slot] ?? 0) + entra; falta -= entra; }
  }
  return out;
}

/** Gasta `n` do material, esvaziando primeiro as gavetas antigas. Nunca negativo: quem chama já conferiu `stockOf`. */
export function spendMaterial(m: MaterialStock | undefined, id: MaterialId, n: number): MaterialStock {
  const out = { ...m };
  let falta = Math.max(0, Math.floor(n));
  for (const slot of [...MATERIAL_SLOTS[id]].reverse()) {
    const sai = Math.min(falta, out[slot] ?? 0);
    falta -= sai;
    const fica = (out[slot] ?? 0) - sai;
    if (fica > 0) out[slot] = fica; else delete out[slot];
  }
  return out;
}

/**
 * Higienização do load (também do que vem da nuvem): as 16 gavetas,
 * estoque inteiro em 0..MATERIAL_CAP por gaveta, ids de prédio só da lista de prédios com
 * missão, sem repetição. Sem `day` string => `undefined`.
 */
export function sanitizeBuildingQuests(raw: unknown): BuildingQuestState | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>;
  if (typeof r.day !== 'string' || r.day.length === 0 || r.day.length > 40) return undefined;
  const ids = (v: unknown): BuildingId[] => {
    const out: BuildingId[] = [];
    // `arena.feira` → `hall.feira` (11/10/2026) e `hall.biblioteca`/`hall.amigos` → `laboratorio.*` (D-50, 19/10/2026): o save antigo ainda os cita (`currentBuildingId`, idempotente).
    if (Array.isArray(v)) for (const raw of v) { const x = currentBuildingId(raw); if (isQuestBuilding(x) && !out.includes(x)) out.push(x); }
    return out;
  };
  const m = r.materials && typeof r.materials === 'object' && !Array.isArray(r.materials) ? r.materials as Record<string, unknown> : {};
  const materials: MaterialStock = {};
  for (const id of SLOT_IDS) {
    const v = Object.prototype.hasOwnProperty.call(m, id) ? m[id] : undefined;
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) materials[id] = Math.min(MATERIAL_CAP, Math.floor(v));
  }
  const visited = ids(r.visited);
  const claimed = ids(r.claimed);
  // pago implica ter entrado (uma missão não se resgata sem a presença)
  for (const c of claimed) if (!visited.includes(c)) visited.push(c);
  return { day: r.day, visited, claimed, materials };
}
