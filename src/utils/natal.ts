// Prêmios do Natal no cliente (§P3-NATAL). Autoridade: o servidor (`functions/api/_natal.js`); aqui só se aplica a resposta dele,
// cura a posse e controla o aviso. Está no chunk de entrada: manter mínimo (textos e catálogo ficam em `natalCatalogo.ts`, lazy).
export const NATAL_FUNDO_ID = 'natal-fundo';
export const NATAL_MOLDURA_ID = 'natal-moldura';
export const NATAL_CAIXA_ID = 'furn-natal-caixa';
export const NATAL_CAIXAS_ID = 'furn-natal-caixas';
/** Premium (assinar durante o evento). */
export const NATAL_ARVORE_ID = 'furn-natal-arvore';
export const NATAL_PISCA_ID = 'furn-natal-pisca';
export const NATAL_NEVE_ID = 'natal-fundo-neve';

const POSSE = {
  [NATAL_FUNDO_ID]: 'ownedBackgrounds',
  [NATAL_MOLDURA_ID]: 'ownedFrames',
  [NATAL_CAIXA_ID]: 'ownedFurniture',
  [NATAL_CAIXAS_ID]: 'ownedFurniture',
  [NATAL_ARVORE_ID]: 'ownedFurniture',
  [NATAL_PISCA_ID]: 'ownedFurniture',
  [NATAL_NEVE_ID]: 'ownedBackgrounds',
} as const;
export const NATAL_PREMIOS: readonly string[] = Object.keys(POSSE);

export interface NatalEstado {
  /** Dias de dezembro confirmados pelo servidor. */
  natalDias?: string[];
  natalPremios?: string[];
  /** Presentes a amigos contados pelo servidor. */
  natalPresentes?: number;
  natalAvisados?: string[];
  ownedBackgrounds?: string[];
  ownedFrames?: string[];
  ownedFurniture?: string[];
}
export interface NatalInfo { dias: string[]; premios: string[]; presentes: number }

export const sanitizeNatalDias = (raw: unknown): string[] =>
  Array.isArray(raw) ? [...new Set(raw.filter((d): d is string => typeof d === 'string' && /^2026-12-\d\d$/.test(d)))].sort() : [];
export const sanitizeNatalIds = (raw: unknown): string[] => (Array.isArray(raw) ? NATAL_PREMIOS.filter(id => raw.includes(id)) : []);
export const sanitizeNatalPresentes = (raw: unknown): number => (Number.isSafeInteger(raw) && (raw as number) > 0 ? (raw as number) : 0);

/** Garante a posse de todo id em `natalPremios` (ex.: renascimento). Mesmo objeto se nada muda. */
export function curarPosseNatal<S extends NatalEstado>(estado: S): S {
  let s = estado;
  for (const id of s.natalPremios ?? []) {
    const campo = POSSE[id as keyof typeof POSSE];
    if (campo && !s[campo]?.includes(id)) s = { ...s, [campo]: [...(s[campo] ?? []), id] };
  }
  return s;
}

/** União com a resposta do servidor (nunca tira nada). Mesmo objeto se nada muda. */
export function aplicarNatal<S extends NatalEstado>(estado: S, info: NatalInfo): S {
  const dias = sanitizeNatalDias([...(estado.natalDias ?? []), ...info.dias]);
  const premios = sanitizeNatalIds([...(estado.natalPremios ?? []), ...info.premios]);
  const presentes = Math.max(estado.natalPresentes ?? 0, info.presentes);
  const mudou = dias.length !== (estado.natalDias?.length ?? 0) || premios.length !== (estado.natalPremios?.length ?? 0)
    || presentes !== (estado.natalPresentes ?? 0);
  return curarPosseNatal(mudou ? { ...estado, natalDias: dias, natalPremios: premios, natalPresentes: presentes } : estado);
}

export function natalPendentes(s: Pick<NatalEstado, 'natalPremios' | 'natalAvisados'>): string[] {
  return NATAL_PREMIOS.filter(id => !!s.natalPremios?.includes(id) && !s.natalAvisados?.includes(id));
}

export function marcarNatalAvisados<S extends NatalEstado>(s: S, ids: readonly string[]): S {
  const atual = s.natalAvisados ?? [];
  const novo = NATAL_PREMIOS.filter(id => atual.includes(id) || ids.includes(id));
  return novo.length === atual.length ? s : { ...s, natalAvisados: novo };
}

// ── Entrega da resposta do servidor ao App (o `cloudSave` publica; o App assina) ──
type Ouvinte = (saveId: string, info: NatalInfo) => void;
const ouvintes = new Set<Ouvinte>();

export function assinarNatal(o: Ouvinte): () => void {
  ouvintes.add(o);
  return () => { ouvintes.delete(o); };
}

export function publicarNatal(saveId: string, corpo: unknown): void {
  const n = (corpo as { natal?: { dias?: unknown; premios?: unknown; presentes?: unknown } } | null)?.natal;
  if (!n || typeof n !== 'object') return;
  const info = { dias: sanitizeNatalDias(n.dias), premios: sanitizeNatalIds(n.premios), presentes: sanitizeNatalPresentes(n.presentes) };
  ouvintes.forEach(o => o(saveId, info));
}
