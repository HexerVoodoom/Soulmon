import { STORAGE_KEYS } from './storageKeys';
import { readLocal, removeLocal, writeLocal } from './safeStorage';

export interface IdiomaExtra { codigo: string; nome: string; habilitado: boolean; htmlLang: string }

/** Lista única dos idiomas além de PT/EN. Só `habilitado: true` aparece no seletor e na detecção (es-419, ja-JP, zh-Hans, zh-Hant e ru ligados em 07/12/2026). */
export const IDIOMAS: IdiomaExtra[] = [
  { codigo: 'es-419', nome: 'Español', habilitado: true, htmlLang: 'es-419' },
  { codigo: 'ja-JP', nome: '日本語', habilitado: true, htmlLang: 'ja-JP' },
  { codigo: 'zh-Hans', nome: '简体中文', habilitado: true, htmlLang: 'zh-Hans' },
  { codigo: 'zh-Hant', nome: '繁體中文', habilitado: true, htmlLang: 'zh-Hant' },
  { codigo: 'ru', nome: 'Русский', habilitado: true, htmlLang: 'ru' },
  { codigo: 'fr-FR', nome: 'Français', habilitado: false, htmlLang: 'fr-FR' },
  { codigo: 'ko-KR', nome: '한국어', habilitado: false, htmlLang: 'ko-KR' },
  { codigo: 'de-DE', nome: 'Deutsch', habilitado: false, htmlLang: 'de-DE' },
];

/** `preview` (dev ou VITE_I18N_PREVIEW=1) deixa `?locale=` forçar um idioma da lista; sem ele vale só `habilitado`. */
export const idiomasHabilitados = (forcado: string | null = null, lista: IdiomaExtra[] = IDIOMAS): IdiomaExtra[] =>
  lista.filter(i => i.habilitado || i.codigo === forcado);

/** Com idioma extra ativo, o idioma efetivo é EN (o fallback do extra): ternários isPt fora de tx() não mostram PT. A preferência salva (base) não é tocada. */
export const idiomaEfetivo = <L extends string>(base: L, extraAtivo: string | null | undefined): L | 'en-US' => (extraAtivo ? 'en-US' : base);

export const lerIdiomaExtra = (): string | null => readLocal(STORAGE_KEYS.LANGUAGE_EXTRA) || null;
export const gravarIdiomaExtra = (codigo: string | null): void => {
  if (codigo) writeLocal(STORAGE_KEYS.LANGUAGE_EXTRA, codigo, { silent: true });
  else removeLocal(STORAGE_KEYS.LANGUAGE_EXTRA, { silent: true });
};

/** Só SUGERE (primeiro idioma do aparelho que bate com um habilitado); quem já escolheu um extra nunca é sugerido de novo. */
export function sugerirIdioma(aparelho: readonly string[], habilitados: IdiomaExtra[], escolhido: string | null = lerIdiomaExtra()): IdiomaExtra | null {
  if (escolhido) return null;
  for (const l of aparelho) {
    const base = l.toLowerCase().split('-')[0];
    const exato = habilitados.find(i => i.htmlLang.toLowerCase() === l.toLowerCase());
    const mesmaBase = habilitados.filter(i => i.htmlLang.toLowerCase().split('-')[0] === base); // zh-Hans x zh-Hant: ambíguo, não sugere
    const achado = exato ?? (mesmaBase.length === 1 ? mesmaBase[0] : null);
    if (achado) return achado;
  }
  return null;
}

/** Código de `IDIOMAS` para uma língua do aparelho (`navigator.languages`); `null` se não há extra para ela. `zh` solto é ambíguo: null. */
export function mapearAparelho(lang: string): string | null {
  const l = lang.toLowerCase();
  const base = l.split('-')[0];
  if (base === 'es') return 'es-419';
  if (base === 'ja') return 'ja-JP';
  if (base === 'ko') return 'ko-KR';
  if (base === 'de') return 'de-DE';
  if (base === 'fr') return 'fr-FR';
  if (base === 'ru') return 'ru';
  if (base === 'zh') {
    if (/-(tw|hk|mo|hant)(-|$)/.test(l)) return 'zh-Hant';
    if (/-(cn|sg|hans)(-|$)/.test(l)) return 'zh-Hans';
  }
  return null;
}

/** Primeiro idioma do aparelho que mapeia para um extra habilitado. */
export const idiomaDoAparelho = (aparelho: readonly string[], habilitados: IdiomaExtra[]): string | null => {
  for (const l of aparelho) { const c = mapearAparelho(l); if (c && habilitados.some(i => i.codigo === c)) return c; }
  return null;
};

/** Opções do seletor das Configurações: só os habilitados (em preview, também o `?locale=` forçado). */
export const idiomasDoSeletor = (): IdiomaExtra[] =>
  idiomasHabilitados(import.meta.env.DEV || import.meta.env.VITE_I18N_PREVIEW === '1' ? new URLSearchParams(window.location.search).get('locale') : null);

/** País da bandeira do seletor "Choose your language" (D-60). PT = Brasil; es-419 = Espanha e EN = Reino Unido (dono, 07/12; igual ao site). */
const PAIS: Record<string, string> = { 'en-US': 'gb', 'pt-BR': 'br', 'es-419': 'es', 'ja-JP': 'jp', 'zh-Hans': 'cn', 'zh-Hant': 'tw', ru: 'ru' };
export const bandeiraDoIdioma = (codigo: string): string => PAIS[codigo] ?? '';
