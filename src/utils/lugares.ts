import { tx } from './i18n';
import type { SlotId } from './petStage';

/**
 * ALÉM DOS PORTÕES (janeiro de 2027, REGISTRO §ALEM-DOS-PORTOES): a TABELA ÚNICA dos lugares e do achado de cada um.
 * Abre por DATA, igual para todos; as datas vêm de `/api/config` (`functions/api/_lugares.js`) e `abre` é o padrão embutido.
 * Lugar aberto não fecha e a visita não expira. Visitado = o achado já é da pessoa (`ownedFurniture`): sem campo novo no save.
 * shortcut: a abertura usa o relógio do aparelho; é enfeite grátis, adiantar o relógio só antecipa a visita.
 */
export const LUGARES = [
  { id: 'mar-suspenso', abre: '2027-01-01T03:00:00Z', achado: { id: 'furn-jan27-gota', slot: 'trophy', icon: '💧', namePt: 'Gota ao Contrário', nameEn: 'Upward Drop' } },
  { id: 'campina-de-vidro', abre: '2027-01-15T03:00:00Z', achado: { id: 'furn-jan27-folha', slot: 'floor-left', icon: '🌿', namePt: 'Folha que Canta', nameEn: 'Singing Blade' } },
  { id: 'floresta-que-anda', abre: null, achado: { id: 'furn-jan27-muda', slot: 'floor-right', icon: '🌱', namePt: 'Muda Andarilha', nameEn: 'Wandering Seedling' } },
  { id: 'ceu-lento', abre: null, achado: { id: 'furn-jan27-luz', slot: 'wall', icon: '✨', namePt: 'Luz que Sobe', nameEn: 'Rising Light' } },
] as const satisfies readonly { id: string; abre: string | null; achado: { id: string; slot: SlotId; icon: string; namePt: string; nameEn: string } }[];

export type Lugar = (typeof LUGARES)[number];
export type LugarId = Lugar['id'];

export function nomeDoLugar(id: LugarId): string {
  switch (id) {
    case 'mar-suspenso': return tx('Mar Suspenso', 'Hanging Sea');
    case 'campina-de-vidro': return tx('Campina de Vidro', 'Glass Meadow');
    case 'floresta-que-anda': return tx('Floresta que Anda', 'Walking Forest');
    case 'ceu-lento': return tx('Céu Lento', 'Slow Sky');
  }
}

/** O instante de abertura: o do servidor quando é data válida ou `null` explícito; senão o embutido (offline, resposta torta). */
function abertura(l: Lugar, doServidor: unknown): number | null {
  const v = (doServidor as Record<string, unknown> | null | undefined)?.[l.id];
  if (v === null) return null;
  const t = typeof v === 'string' ? Date.parse(v) : NaN;
  if (!Number.isNaN(t)) return t;
  return l.abre === null ? null : Date.parse(l.abre);
}

interface Posse { ownedFurniture?: string[]; guildDonatedItem?: string | null }

/** O achado conta como da pessoa mesmo emprestado à casa da guilda (sai de `ownedFurniture` enquanto está lá). */
export const lugarVisitado = (s: Posse, l: Lugar): boolean =>
  !!s.ownedFurniture?.includes(l.achado.id) || s.guildDonatedItem === l.achado.id;

/** Os lugares que dá para visitar agora. Quem já visitou nunca perde o lugar, mesmo se a data mudar depois. */
export function lugaresAbertos(s: Posse, doServidor: unknown, agora = Date.now()): Lugar[] {
  return LUGARES.filter(l => {
    const t = abertura(l, doServidor);
    return lugarVisitado(s, l) || (t !== null && agora >= t);
  });
}

/** Chave em `grants`: o convite daquele lugar já foi mostrado. */
export const conviteDoLugar = (id: LugarId): string => `lugar-${id}`;

/** O lugar a convidar: aberto, ainda não visitado e sem convite mostrado. */
export function lugarAConvidar(s: Posse & { grants?: Record<string, true> }, doServidor: unknown, agora = Date.now()): LugarId | null {
  return lugaresAbertos(s, doServidor, agora).find(l => !lugarVisitado(s, l) && !s.grants?.[conviteDoLugar(l.id)])?.id ?? null;
}

/** Entrega o achado do lugar. Idempotente: toque duplo, recarga e fusão da nuvem não duplicam (mesma referência se nada muda). */
export function entregarAchado<S extends Posse>(s: S, id: LugarId): S {
  const l = LUGARES.find(x => x.id === id);
  if (!l || lugarVisitado(s, l)) return s;
  return { ...s, ownedFurniture: [...(s.ownedFurniture ?? []), l.achado.id] };
}
