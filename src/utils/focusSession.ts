/**
 * A SESSÃO DE FOCO (§300, 12/11/2026): uma tarefa escolhida ao começar (sempre; sem sessão livre), o que o Soulmon já achou
 * e quantos focos já fecharam (os ciclos 25/5). Vive no aparelho: sobrevive a sair da Oficina e a recarregar.
 * Puro nas regras (`normalizeSession`); só `load/save` tocam o storage.
 */
import type { JourneyGrants, JourneyItem } from './focusJourney';
import { mergeItems } from './journeyItemInfo';
import { readJson, removeLocal, writeJson } from './safeStorage';
import { STORAGE_KEYS } from './storageKeys';

export interface FocusSessionState {
  taskId: string; taskName: string; collected: JourneyItem[]; cycles: number;
  /** Algum foco da sessão deu a chave do Calabouço (§301). */
  key?: boolean;
  /** Jornadas (`sid`) desta sessão: só os recibos delas entram em `collected`. */
  sids?: string[];
  /** Recibos já somados em `collected`: o mesmo recibo nunca soma duas vezes (sobrevive a recarregar). */
  receipts?: string[];
}

const textos = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 60).slice(-80) : []);

/** O que os recibos de uma jornada pagaram, fora os de `menos`. */
export const journeyItemsOf = (grants: JourneyGrants, sid: string, menos: ReadonlySet<string>): JourneyItem[] =>
  Object.keys(grants).filter(id => id.startsWith(`${sid}:`) && !menos.has(id)).flatMap(id => grants[id]);

/** Liga a jornada `sid` à sessão e soma em `collected` os recibos dela ainda não somados. Nada novo → a MESMA referência. */
export function collectGrants(s: FocusSessionState, grants: JourneyGrants, sid?: string): FocusSessionState {
  const sids = sid && !s.sids?.includes(sid) ? [...(s.sids ?? []), sid].slice(-80) : s.sids ?? [];
  const novos = Object.keys(grants).filter(id => sids.some(x => id.startsWith(`${x}:`)) && !s.receipts?.includes(id));
  if (!novos.length && sids.length === (s.sids?.length ?? 0)) return s;
  return { ...s, sids, receipts: [...(s.receipts ?? []), ...novos].slice(-80), collected: mergeItems(s.collected, novos.flatMap(id => grants[id])) };
}

const isItem = (x: unknown): x is JourneyItem => {
  const o = x as Partial<JourneyItem> | null;
  return !!o && (o.kind === 'material' || o.kind === 'food' || o.kind === 'essence') && typeof o.id === 'string' && typeof o.qty === 'number' && o.qty > 0 && o.qty < 1000;
};

export function normalizeFocusSession(raw: unknown): FocusSessionState | null {
  const o = raw as Partial<FocusSessionState> | null;
  if (!o || typeof o.taskId !== 'string' || !o.taskId || typeof o.taskName !== 'string') return null;
  return {
    taskId: o.taskId.slice(0, 120), taskName: o.taskName.slice(0, 200),
    collected: Array.isArray(o.collected) ? o.collected.filter(isItem).slice(0, 200) : [],
    cycles: typeof o.cycles === 'number' && o.cycles >= 0 && o.cycles < 1000 ? Math.floor(o.cycles) : 0,
    ...(o.key === true ? { key: true } : {}),
    ...(textos(o.sids).length ? { sids: textos(o.sids) } : {}),
    ...(textos(o.receipts).length ? { receipts: textos(o.receipts) } : {}),
  };
}
export const loadFocusSession = (): FocusSessionState | null => normalizeFocusSession(readJson<unknown>(STORAGE_KEYS.FOCO_SESSION, null));
export const saveFocusSession = (s: FocusSessionState | null): void => {
  if (!s) { removeLocal(STORAGE_KEYS.FOCO_SESSION); return; }
  writeJson(STORAGE_KEYS.FOCO_SESSION, s, { silent: true });
};
