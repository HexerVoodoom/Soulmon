// Prêmios do Natal no cliente (§P3-NATAL). Autoridade: o servidor (`functions/api/_natal.js`); aqui só se aplica a resposta dele,
// cura a posse e controla o aviso. Está no chunk de entrada: manter mínimo (textos e catálogo ficam em `natalCatalogo.ts`, lazy).
export const NATAL_FUNDO_ID = 'natal-fundo';
export const NATAL_MOLDURA_ID = 'natal-moldura';
export const NATAL_CAIXA_ID = 'furn-natal-caixa';
export const NATAL_CAIXAS_ID = 'furn-natal-caixas';
/** Convite de amigo: 3 convidados válidos (`natalConvite.ts`). */
export const NATAL_GUIRLANDA_ID = 'furn-natal-guirlanda';
/** Premium (assinar durante o evento). */
export const NATAL_ARVORE_ID = 'furn-natal-arvore';
export const NATAL_PISCA_ID = 'furn-natal-pisca';
export const NATAL_NEVE_ID = 'natal-fundo-neve';
/** Moldura do assinante de janeiro de 2027 (§ALEM-DOS-PORTOES): anda pela mesma máquina de prêmio do servidor. */
export const ARCO_ID = 'moldura-arco-do-portao';

const POSSE = {
  [NATAL_FUNDO_ID]: 'ownedBackgrounds',
  [NATAL_MOLDURA_ID]: 'ownedFrames',
  [NATAL_CAIXA_ID]: 'ownedFurniture',
  [NATAL_CAIXAS_ID]: 'ownedFurniture',
  [NATAL_GUIRLANDA_ID]: 'ownedFurniture',
  [NATAL_ARVORE_ID]: 'ownedFurniture',
  [NATAL_PISCA_ID]: 'ownedFurniture',
  [NATAL_NEVE_ID]: 'ownedBackgrounds',
  [ARCO_ID]: 'ownedFrames',
} as const;
export const NATAL_PREMIOS: readonly string[] = Object.keys(POSSE);

export interface NatalEstado {
  /** Dias de dezembro confirmados pelo servidor. */
  natalDias?: string[];
  natalPremios?: string[];
  /** Presentes a amigos contados pelo servidor. */
  natalPresentes?: number;
  /** Convidados válidos contados pelo servidor. */
  natalConvidados?: number;
  natalAvisados?: string[];
  ownedBackgrounds?: string[];
  ownedFrames?: string[];
  ownedFurniture?: string[];
  equippedBackground?: string | null;
  equippedFrame?: string | null;
  equippedDecor?: Partial<Record<string, string>>;
}
export interface NatalInfo { dias: string[]; premios: string[]; presentes: number; convidados?: number; /** Premium retirado por reembolso. */ estornados?: string[] }

export const sanitizeNatalDias = (raw: unknown): string[] =>
  Array.isArray(raw) ? [...new Set(raw.filter((d): d is string => typeof d === 'string' && /^2026-12-\d\d$/.test(d)))].sort() : [];
export const sanitizeNatalIds = (raw: unknown): string[] => (Array.isArray(raw) ? NATAL_PREMIOS.filter(id => raw.includes(id)) : []);
export const sanitizeNatalConvidados = (raw: unknown): number => (Number.isSafeInteger(raw) && (raw as number) > 0 ? Math.min(raw as number, 99) : 0);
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

/** Reembolso: tira posse e o que estiver equipado. Mesmo objeto se não há o que tirar. */
function retirarNatal<S extends NatalEstado>(s: S, ids: readonly string[]): S {
  if (!ids.some(id => s.natalPremios?.includes(id) || s.ownedBackgrounds?.includes(id) || s.ownedFurniture?.includes(id) || s.ownedFrames?.includes(id))) return s;
  const fica = (v?: string[]) => v?.filter(x => !ids.includes(x));
  return {
    ...s,
    natalPremios: fica(s.natalPremios), natalAvisados: fica(s.natalAvisados),
    ownedBackgrounds: fica(s.ownedBackgrounds), ownedFurniture: fica(s.ownedFurniture), ownedFrames: fica(s.ownedFrames),
    equippedBackground: s.equippedBackground && ids.includes(s.equippedBackground) ? null : s.equippedBackground,
    equippedFrame: s.equippedFrame && ids.includes(s.equippedFrame) ? null : s.equippedFrame,
    equippedDecor: s.equippedDecor && Object.fromEntries(Object.entries(s.equippedDecor).filter(([, id]) => !ids.includes(id as string))),
  };
}

/** União com a resposta do servidor (nunca tira nada). Mesmo objeto se nada muda. */
export function aplicarNatal<S extends NatalEstado>(atual: S, info: NatalInfo): S {
  const estado = retirarNatal(atual, info.estornados ?? []);
  const dias = sanitizeNatalDias([...(estado.natalDias ?? []), ...info.dias]);
  const premios = sanitizeNatalIds([...(estado.natalPremios ?? []), ...info.premios]);
  const presentes = Math.max(estado.natalPresentes ?? 0, info.presentes);
  const convidados = Math.max(estado.natalConvidados ?? 0, info.convidados ?? 0);
  const mudou = dias.length !== (estado.natalDias?.length ?? 0) || premios.length !== (estado.natalPremios?.length ?? 0)
    || presentes !== (estado.natalPresentes ?? 0) || convidados !== (estado.natalConvidados ?? 0);
  return curarPosseNatal(mudou ? { ...estado, natalDias: dias, natalPremios: premios, natalPresentes: presentes, ...(convidados ? { natalConvidados: convidados } : {}) } : estado);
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
  const n = (corpo as { natal?: { dias?: unknown; premios?: unknown; presentes?: unknown; convidados?: unknown; estornados?: unknown } } | null)?.natal;
  if (!n || typeof n !== 'object') return;
  const info = { dias: sanitizeNatalDias(n.dias), premios: sanitizeNatalIds(n.premios), presentes: sanitizeNatalPresentes(n.presentes), convidados: sanitizeNatalConvidados(n.convidados), estornados: sanitizeNatalIds(n.estornados) };
  ouvintes.forEach(o => o(saveId, info));
}
