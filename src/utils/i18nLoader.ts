import { setExtraLookup } from './i18n';
import { IDIOMAS, idiomasHabilitados, lerIdiomaExtra, type IdiomaExtra } from './idiomas';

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
): Promise<void> {
  const forcado = liberado ? new URLSearchParams(search).get('locale') : null;
  const locale = forcado ?? (idiomasHabilitados(null, lista).some(i => i.codigo === escolhido) ? escolhido : null);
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
    document.documentElement.lang = lista.find(i => i.codigo === locale)?.htmlLang ?? locale;
  } catch (e) {
    console.warn('i18n: dicionário não carregou; segue em PT/EN', e);
  }
}
