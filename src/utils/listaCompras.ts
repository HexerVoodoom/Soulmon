/**
 * LISTA (D-134, dono 12/12/2026): a lista de compras do widget (3ª aba "List"). Só NOME e um check: sem categoria, horário nem
 * configuração. Persistente (não é por dia). Marcar RISCA no jogo e no widget, e dá para desmarcar. PURA.
 * Dado do titular: mora em `GameState.lista`, como a agenda; nunca vai a IA/telemetria.
 */
export const LISTA_MAX_ITEMS = 100;
export const LISTA_MAX_NAME = 60;

export interface ListaItem { id: string; name: string; done: boolean }

const ID_RE = /^[a-z0-9-]{1,40}$/;

/** Tolera lixo: descarta o que não tem a forma, tira ids repetidos, respeita os tetos; nunca lança. */
export function normalizeLista(raw: unknown): ListaItem[] {
  const out: ListaItem[] = [];
  const vistos = new Set<string>();
  for (const e of Array.isArray(raw) ? raw : []) {
    if (out.length >= LISTA_MAX_ITEMS) break;
    const o = (e ?? {}) as Record<string, unknown>;
    const name = typeof o.name === 'string' ? o.name.replace(/\s+/g, ' ').trim().slice(0, LISTA_MAX_NAME) : '';
    if (typeof o.id !== 'string' || !ID_RE.test(o.id) || vistos.has(o.id) || !name) continue;
    vistos.add(o.id);
    out.push({ id: o.id, name, done: o.done === true });
  }
  return out;
}

export const newListaId = (now: number, n: number): string => `${now.toString(36)}-${(n % 1000).toString(36)}`;

export const addLista = (l: ListaItem[], name: string, id: string): ListaItem[] => normalizeLista([...l, { id, name, done: false }]);
export const renameLista = (l: ListaItem[], id: string, name: string): ListaItem[] => normalizeLista(l.map(i => (i.id === id ? { ...i, name } : i)));
export const toggleLista = (l: ListaItem[], id: string): ListaItem[] => l.map(i => (i.id === id ? { ...i, done: !i.done } : i));
export const setListaDone = (l: ListaItem[], id: string, done: boolean): ListaItem[] => (l.some(i => i.id === id && i.done !== done) ? l.map(i => (i.id === id ? { ...i, done } : i)) : l);
export const removeLista = (l: ListaItem[], id: string): ListaItem[] => l.filter(i => i.id !== id);
export const clearLista = (): ListaItem[] => [];
