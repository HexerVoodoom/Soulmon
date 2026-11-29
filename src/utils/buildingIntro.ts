/**
 * DESBLOQUEIO DE PRÉDIO e a lista legada `buildingIntrosSeen`. Regra pura: sem React, sem localStorage, sem `Date`.
 *
 * As apresentações por LOTE saíram em 29/11/2026 (o dono trocou por 7 intros de área, `utils/areaIntro.ts`). Aqui ficou:
 *  · a ordem de desbloqueio por Vínculo, derivada de `BUILDING_GATES`, para o balão `UnlockToast`;
 *  · o sanitizador de `buildingIntrosSeen`, campo que segue no save e hoje guarda o "visto" do mensageiro (`npc.mensageiro`);
 *    os ids de lote antigos continuam aceitos (leitura tolerante, nada é apagado).
 */
import { BUILDING_GATES, currentBuildingId, type BuildingId } from './gates';
import { AREAS } from '../navigation';

const IDS = Object.keys(BUILDING_GATES) as BuildingId[];
const ID_SET: ReadonlySet<string> = new Set(IDS);

/** O índice da área do prédio no Mapa (a ordem de leitura de `AREAS`). */
function areaIndex(id: BuildingId): number {
  const i = (AREAS as readonly string[]).indexOf(id.split('.')[0]);
  return i < 0 ? AREAS.length : i;
}

/**
 * TODOS os prédios, na ORDEM DA FILA: do Vínculo que abre mais cedo ao mais tarde; no mesmo Vínculo, na ordem do
 * Mapa (área e, dentro dela, a ordem de declaração em `BUILDING_GATES`). Determinística — a fila não troca de
 * lugar entre aberturas do app.
 */
export const BUILDING_INTRO_ORDER: readonly BuildingId[] = [...IDS].sort((a, b) =>
  BUILDING_GATES[a].minBond - BUILDING_GATES[b].minBond
  || areaIndex(a) - areaIndex(b)
  || IDS.indexOf(a) - IDS.indexOf(b));

export function isBuildingId(x: unknown): x is BuildingId {
  return typeof x === 'string' && ID_SET.has(x);
}

/**
 * Apresentações de NPC que não são de prédio e moram na MESMA lista do save (§390): o NPC se apresenta UMA vez na vida da conta e
 * o "visto" viaja entre aparelhos. `npc.mensageiro` = o pop-up do Papus na 1ª carta (depois, só a bolinha do ícone).
 */
export const NPC_INTRO_IDS = ['npc.mensageiro'] as const;
export type NpcIntroId = typeof NPC_INTRO_IDS[number];
const NPC_INTRO_SET: ReadonlySet<string> = new Set(NPC_INTRO_IDS);
const isNpcIntroId = (x: unknown): x is NpcIntroId => typeof x === 'string' && NPC_INTRO_SET.has(x);

function levelOf(n: unknown): number {
  return typeof n === 'number' && Number.isFinite(n) ? Math.max(1, Math.floor(n)) : 1;
}

/**
 * Os prédios que passam a abrir ao ir do Vínculo `prevLevel` ao `level` (exclusivo/inclusivo), na ordem da fila.
 * `prevLevel` 0 = "desde o começo". Vínculo que não sobe (ou desce, lixo) devolve `[]`: nunca "des-abre" nada.
 */
export function buildingsUnlockedBetween(prevLevel: unknown, level: unknown): BuildingId[] {
  const from = typeof prevLevel === 'number' && Number.isFinite(prevLevel) ? Math.max(0, Math.floor(prevLevel)) : 0;
  const to = levelOf(level);
  return BUILDING_INTRO_ORDER.filter(id => BUILDING_GATES[id].minBond > from && BUILDING_GATES[id].minBond <= to);
}

/** A lista de "vistos" de um save que acabou de nascer/ser lido sem o campo: tudo que já está aberto neste Vínculo. */
export function seedBuildingIntrosSeen(bondLevel: unknown): BuildingId[] {
  return buildingsUnlockedBetween(0, bondLevel);
}

/**
 * Higieniza o campo vindo do disco/nuvem. Não-array (ausente, objeto, número, `null`) → semeia pelo Vínculo da
 * carga. Array → só ids de prédio conhecidos, sem repetir, na ordem em que vieram (id velho de prédio que
 * deixou de existir some, sem erro).
 */
export function sanitizeBuildingIntrosSeen(raw: unknown, bondLevel: unknown): (BuildingId | NpcIntroId)[] {
  if (!Array.isArray(raw)) return seedBuildingIntrosSeen(bondLevel);
  const out: (BuildingId | NpcIntroId)[] = [];
  // `arena.feira` → `hall.feira` (11/10/2026) e `hall.biblioteca`/`hall.amigos` → `laboratorio.*` (D-50): quem já viu a apresentação não a vê de novo.
  for (const raw0 of raw) {
    // §390: a apresentação de NPC sem prédio (lista fechada `NPC_INTRO_IDS`) também fica.
    if (isNpcIntroId(raw0)) { if (!out.includes(raw0)) out.push(raw0); continue; }
    const x = currentBuildingId(raw0); if (isBuildingId(x) && !out.includes(x)) out.push(x);
  }
  return out;
}
