/**
 * A INTRO DE CADA PRÉDIO DO MAPA (29/11/2026, dono): 7 intros, uma por prédio/área, na 1ª visita (o Mapa central não tem).
 * Substitui as 26 intros por lote. Regra pura; o texto mora em `areaIntroCopy.ts`, a tela em `components/AreaIntro.tsx`.
 *
 * `areaIntrosSeen` (campo ADITIVO do save): áreas já apresentadas, gravado AO MOSTRAR (visto, pulado ou interrompido não volta).
 * Save sem o campo = `[]`: todo mundo vê cada intro UMA vez (decisão do dono, sem migrar do `buildingIntrosSeen`).
 * Espelho no servidor: `functions/api/_areaIntros.js`.
 */
import { AREAS, type AreaId } from '../navigation';

const SET: ReadonlySet<string> = new Set(AREAS);

export function sanitizeAreaIntrosSeen(raw: unknown): AreaId[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((x): x is AreaId => typeof x === 'string' && SET.has(x)))];
}

/** A área a apresentar para a tela atual (`area:<id>` ainda não vista), ou `null`. */
export function pendingAreaIntro(view: string, seen: readonly string[] | undefined): AreaId | null {
  if (!view.startsWith('area:')) return null;
  const id = view.slice(5);
  if (!SET.has(id) || (seen ?? []).includes(id)) return null;
  return id as AreaId;
}

/** Idempotente: área já vista devolve o MESMO estado. */
export function markAreaIntroSeen<T extends { areaIntrosSeen?: string[] }>(state: T, id: AreaId): T {
  const atual = sanitizeAreaIntrosSeen(state.areaIntrosSeen);
  return atual.includes(id) ? state : { ...state, areaIntrosSeen: [...atual, id] };
}
