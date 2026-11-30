// ---------------------------------------------------------------------------
// PRÊMIOS DO EARLY ACCESS (decisão do dono, 29/11/2026) — 4 prêmios por DIAS ATIVOS (≥ 1 tarefa/atividade concluída),
// acumulados de 01/12/2026 a 31/12/2026 no fuso de Brasília: 3 = Fundo, 7 = Moldura, 14 = Skin de widget, 21 = Decoração animada.
//
// O SERVIDOR é a autoridade (`functions/api/_earlyAccess.js`): ele conta os dias a partir do save recebido, com o relógio DELE,
// e devolve `{ dias, premios }` na resposta do POST. O cliente nunca concede nada sozinho: só aplica o que o servidor confirmou
// (`aplicarEarlyAccess`), cura a posse na carga e controla o popup. Convive com o Conjunto Fundador (`fundador.ts`): campos,
// ids e contadores separados; um mesmo dia conta nos dois; nada do Fundador muda. Cosmético puro, sem economia.
// ---------------------------------------------------------------------------

export const EA_FUNDO_ID = 'ea-fundo';
export const EA_MOLDURA_ID = 'ea-moldura';
/** Skin do widget V-Pet: id no formato do manifesto remoto (`^[a-z][a-z0-9_]{1,31}$`, sem hífen). */
export const EA_WIDGET_ID = 'ea_dezembro';
export const EA_DECOR_ID = 'furn-ea-farol';

/** 01/12/2026 00:00 e 01/01/2027 00:00 (exclusivo) em Brasília (UTC-3, sem horário de verão). */
export const EA_INICIO_MS = Date.UTC(2026, 11, 1, 3);
export const EA_FIM_MS = Date.UTC(2027, 0, 1, 3);

export const EA_MARCOS: ReadonlyArray<{ dias: number; premio: string }> = [
  { dias: 3, premio: EA_FUNDO_ID },
  { dias: 7, premio: EA_MOLDURA_ID },
  { dias: 14, premio: EA_WIDGET_ID },
  { dias: 21, premio: EA_DECOR_ID },
];
export const EA_PREMIOS: readonly string[] = EA_MARCOS.map(m => m.premio);

export interface EarlyAccessEstado {
  /** Dias ativos confirmados pelo servidor (ISO `AAAA-MM-DD`, Brasília). */
  eaDias?: string[];
  eaPremios?: string[];
  /** Prêmios cujo popup já foi mostrado (união no servidor). */
  eaAvisados?: string[];
  ownedBackgrounds?: string[];
  ownedFrames?: string[];
  ownedFurniture?: string[];
  widgetFramesOwned?: string[];
}

/** O que o servidor devolve no POST do save. */
export interface EarlyAccessInfo { dias: string[]; premios: string[] }

const DIA = /^2026-12-(0[1-9]|[12]\d|3[01])$/;
export const sanitizeEaDias = (raw: unknown): string[] =>
  Array.isArray(raw) ? [...new Set(raw.filter((d): d is string => typeof d === 'string' && DIA.test(d)))].sort() : [];
export const sanitizeEaIds = (raw: unknown): string[] => (Array.isArray(raw) ? EA_PREMIOS.filter(id => raw.includes(id)) : []);

const POSSE: Record<string, 'ownedBackgrounds' | 'ownedFrames' | 'ownedFurniture' | 'widgetFramesOwned'> = {
  [EA_FUNDO_ID]: 'ownedBackgrounds',
  [EA_MOLDURA_ID]: 'ownedFrames',
  [EA_WIDGET_ID]: 'widgetFramesOwned',
  [EA_DECOR_ID]: 'ownedFurniture',
};

/** Garante a posse de todo id em `eaPremios` (cura posse perdida, ex.: renascimento). Mesmo objeto se nada muda. */
export function curarPosseEarlyAccess<S extends EarlyAccessEstado>(estado: S): S {
  let s = estado;
  for (const id of s.eaPremios ?? []) {
    const campo = POSSE[id];
    if (campo && !s[campo]?.includes(id)) s = { ...s, [campo]: [...(s[campo] ?? []), id] };
  }
  return s;
}

/** Aplica a resposta do servidor (união; nunca tira nada). Mesmo objeto se nada muda. */
export function aplicarEarlyAccess<S extends EarlyAccessEstado>(estado: S, info: EarlyAccessInfo): S {
  const dias = sanitizeEaDias([...(estado.eaDias ?? []), ...sanitizeEaDias(info.dias)]);
  const premios = sanitizeEaIds([...(estado.eaPremios ?? []), ...sanitizeEaIds(info.premios)]);
  const mudou = dias.length !== (estado.eaDias?.length ?? 0) || premios.length !== (estado.eaPremios?.length ?? 0);
  return curarPosseEarlyAccess(mudou ? { ...estado, eaDias: dias, eaPremios: premios } : estado);
}

export function earlyAccessPendentes(s: Pick<EarlyAccessEstado, 'eaPremios' | 'eaAvisados'>): string[] {
  return EA_PREMIOS.filter(id => !!s.eaPremios?.includes(id) && !s.eaAvisados?.includes(id));
}

export function marcarEarlyAccessAvisados<S extends EarlyAccessEstado>(s: S, ids: readonly string[]): S {
  const atual = s.eaAvisados ?? [];
  const novo = EA_PREMIOS.filter(id => atual.includes(id) || ids.includes(id));
  return novo.length === atual.length ? s : { ...s, eaAvisados: novo };
}

// ── Entrega da resposta do servidor ao App (o `cloudSave` publica; o App assina) ──
type Ouvinte = (saveId: string, info: EarlyAccessInfo) => void;
const ouvintes = new Set<Ouvinte>();

export function assinarEarlyAccess(o: Ouvinte): () => void {
  ouvintes.add(o);
  return () => { ouvintes.delete(o); };
}

export function publicarEarlyAccess(saveId: string, corpo: unknown): void {
  const ea = (corpo as { earlyAccess?: { dias?: unknown; premios?: unknown } } | null)?.earlyAccess;
  if (!ea || typeof ea !== 'object') return;
  const info = { dias: sanitizeEaDias(ea.dias), premios: sanitizeEaIds(ea.premios) };
  ouvintes.forEach(o => o(saveId, info));
}
