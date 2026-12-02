import { setExtraLookup } from './i18n';
import { IDIOMAS, idiomaDoAparelho, idiomasHabilitados, gravarIdiomaExtra, lerIdiomaExtra, type IdiomaExtra } from './idiomas';
import { avisarTrocaDeIdioma } from './idiomaVivo';
import { readLocal } from './safeStorage';
import { STORAGE_KEYS } from './storageKeys';

/** Um chunk lazy por arquivo `src/locales/<idioma>.json` (`{ "inglês[##ctx]": "tradução" }`). */
const DICIONARIOS = import.meta.glob<Record<string, string>>('../locales/*.json', { import: 'default' });

const PREVIEW = () => import.meta.env.DEV || import.meta.env.VITE_I18N_PREVIEW === '1';

/**
 * Idioma extra. Quem manda é o que o jogador ESCOLHEU e está habilitado em `idiomas.ts`; em dev ou build com
 * `VITE_I18N_PREVIEW=1`, `?locale=en-XA` (pseudo, ~30% maior) ou `?locale=<código>` força um idioma, mesmo desabilitado.
 * Nenhum extra ativo = PT/EN como sempre. Falha de import/valor vazio cai no inglês (`tx` faz `|| en`).
 * Não toca chat, chatSafety nem IA: esses não leem `tx()`.
 */
export async function carregarIdiomaExtra(
  search: string = window.location.search,
  liberado: boolean = PREVIEW(),
  escolhido: string | null = lerIdiomaExtra(),
  lista: IdiomaExtra[] = IDIOMAS,
  aparelho: readonly string[] = navigator.languages ?? [],
  jaEscolheuBase: boolean = !!readLocal(STORAGE_KEYS.LANGUAGE),
): Promise<void> {
  const forcado = liberado ? new URLSearchParams(search).get('locale') : null;
  const habilitados = idiomasHabilitados(null, lista);
  // Preferência salva > idioma do aparelho (só habilitado; nunca a quem já escolheu PT/EN ou um extra).
  const locale = forcado ?? (habilitados.some(i => i.codigo === escolhido) ? escolhido : escolhido || jaEscolheuBase ? null : idiomaDoAparelho(aparelho, habilitados));
  if (!locale) return;
  try {
    const lookup = await montarLookup(locale);
    if (lookup) instalar(locale, lookup, lista);
  } catch (e) {
    console.warn('i18n: dicionário não carregou; segue em PT/EN', e);
  }
}

async function montarLookup(locale: string): Promise<Parameters<typeof setExtraLookup>[0]> {
  if (locale === 'en-XA') {
    const { pseudo } = await import('./i18nPseudo');
    return (_key, en) => pseudo(en);
  }
  const dict = await carregarDicionario(locale);
  return dict ? key => dict[key] : null;
}

/** Só para teste: idiomas com chunk pedido/em cache. */
export const idiomasPrecarregados = (): string[] => [...promessas.keys()];
const promessas = new Map<string, Promise<Record<string, string> | undefined>>();
/** import() do chunk uma vez só (a promise fica em cache); falha sai do cache para a próxima tentativa. */
function carregarDicionario(locale: string): Promise<Record<string, string> | undefined> {
  let p = promessas.get(locale);
  if (!p) {
    const f = DICIONARIOS[`../locales/${locale}.json`];
    p = f ? f() : Promise.resolve(undefined);
    promessas.set(locale, p);
    p.catch(() => promessas.delete(locale));
  }
  return p;
}

/**
 * Pré-carga: baixa o chunk do idioma (sem instalar nada) quando o seletor abre/foca/passa o mouse numa opção.
 * Só idioma habilitado (ou liberado em preview); erro engolido: a troca de verdade repete e avisa.
 */
export function precarregarIdioma(codigo: string, lista: IdiomaExtra[] = IDIOMAS, liberado: boolean = PREVIEW()): void {
  if (codigo === 'en-XA' || !(liberado || lista.some(i => i.codigo === codigo && i.habilitado))) return;
  carregarDicionario(codigo).catch(() => {});
}

function instalar(locale: string | null, lookup: Parameters<typeof setExtraLookup>[0], lista: IdiomaExtra[], base?: string): void {
  setExtraLookup(lookup);
  if (locale) {
    document.documentElement.dataset.locale = locale;
    document.documentElement.lang = lista.find(i => i.codigo === locale)?.htmlLang ?? locale;
  } else {
    delete document.documentElement.dataset.locale;
    document.documentElement.lang = (base ?? readLocal(STORAGE_KEYS.LANGUAGE)) === 'pt-BR' ? 'pt-BR' : 'en';
  }
  avisarTrocaDeIdioma();
}

let troca = 0;
/**
 * Troca ao vivo, sem recarregar. O dicionário novo carrega ANTES; só ao terminar o lookup é trocado de uma vez
 * (nenhum frame misturado). Falha/chunk ausente: segue no idioma anterior e devolve `{ ok: false }` p/ o seletor avisar.
 * `null` volta ao PT/EN. Vence a última chamada se duas se cruzarem.
 */
export async function trocarIdiomaExtra(codigo: string | null, lista: IdiomaExtra[] = IDIOMAS, base?: string): Promise<{ ok: true } | { ok: false; erro: unknown }> {
  const minha = ++troca;
  try {
    const lookup = codigo ? await montarLookup(codigo) : null;
    if (codigo && !lookup) throw new Error(`sem dicionário para ${codigo}`);
    if (minha !== troca) return { ok: true }; // outra troca mais nova já assumiu
    gravarIdiomaExtra(codigo);
    instalar(codigo, lookup, lista, base);
    return { ok: true };
  } catch (erro) {
    return { ok: false, erro };
  }
}
