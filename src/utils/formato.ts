import { getTxLanguage } from './i18n';
import { IDIOMAS } from './idiomas';

/**
 * Formatação por idioma (Intl). Ponto único: quem formata número, data, hora, lista ou plural passa por aqui,
 * com o código do idioma ativo. PT e EN dão o mesmo texto de `toLocale*` com 'pt-BR' / 'en-US'.
 */

/** Idioma extra ativo (`<html data-locale>`, posto por `i18nLoader`) > PT-BR se o app está em PT > en-US. `pt` força o PT/EN base (para quem já tem `isPt`). */
export function localeAtivo(pt?: boolean): string {
  const extra = typeof document !== 'undefined' ? document.documentElement.dataset.locale : undefined;
  if (extra && IDIOMAS.some(i => i.codigo === extra)) return extra; // en-XA (pseudo) não está na lista: segue o base
  return (pt ?? getTxLanguage() === 'pt-BR') ? 'pt-BR' : 'en-US';
}

const cache = new Map<string, unknown>();
function instancia<T>(tipo: string, locale: string, opts: object | undefined, criar: () => T): T {
  const k = `${tipo}|${locale}|${JSON.stringify(opts ?? null)}`;
  let v = cache.get(k) as T | undefined;
  if (!v) { v = criar(); cache.set(k, v); }
  return v;
}

export const formatarNumero = (n: number, opts?: Intl.NumberFormatOptions, locale: string = localeAtivo()): string =>
  instancia('n', locale, opts, () => new Intl.NumberFormat(locale, opts)).format(n);

/** Igual a `toLocaleDateString`/`toLocaleString(locale, opts)`: sem `opts`, dia/mês/ano numéricos. */
export const formatarData = (d: Date | number, opts?: Intl.DateTimeFormatOptions, locale: string = localeAtivo()): string =>
  instancia('d', locale, opts, () => new Intl.DateTimeFormat(locale, opts)).format(d);

/** Igual a `toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })` por padrão. */
export const formatarHora = (d: Date | number, opts: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' }, locale: string = localeAtivo()): string =>
  formatarData(d, opts, locale);

export const formatarLista = (itens: string[], tipo: Intl.ListFormatOptions['type'] = 'conjunction', locale: string = localeAtivo()): string => {
  const opts = { type: tipo };
  return instancia('l', locale, opts, () => new Intl.ListFormat(locale, opts)).format(itens);
};

/** Escolhe a forma pela regra do idioma (`one`, `other`, `few`...); categoria ausente cai em `other`. */
export const escolherPlural = <T>(n: number, formas: Partial<Record<Intl.LDMLPluralRule, T>> & { other: T }, locale: string = localeAtivo()): T =>
  formas[instancia('p', locale, undefined, () => new Intl.PluralRules(locale)).select(n)] ?? formas.other;
