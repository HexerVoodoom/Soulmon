import { setExtraLookup } from './i18n';

/** Um chunk lazy por arquivo `src/locales/<idioma>.json` (`{ "inglês[##ctx]": "tradução" }`). */
const DICIONARIOS = import.meta.glob<Record<string, string>>('../locales/*.json', { import: 'default' });

/**
 * Idioma extra: SÓ em dev ou em build com `VITE_I18N_PREVIEW=1`, via `?locale=en-XA` (pseudo, texto ~30% maior)
 * ou `?locale=<arquivo>`. Sem seletor na tela e nada gravado; no build normal a função não faz nada.
 */
export async function carregarIdiomaExtra(
  search: string = window.location.search,
  liberado: boolean = import.meta.env.DEV || import.meta.env.VITE_I18N_PREVIEW === '1',
): Promise<void> {
  if (!liberado) return;
  const locale = new URLSearchParams(search).get('locale');
  if (!locale) return;
  try {
    if (locale === 'en-XA') {
      const { pseudo } = await import('./i18nPseudo');
      setExtraLookup((_key, en) => pseudo(en));
    } else {
      const dict = await DICIONARIOS[`../locales/${locale}.json`]?.();
      if (!dict) return;
      setExtraLookup(key => dict[key]);
    }
    document.documentElement.dataset.locale = locale;
  } catch (e) {
    console.warn('i18n: dicionário não carregou; segue em PT/EN', e);
  }
}
