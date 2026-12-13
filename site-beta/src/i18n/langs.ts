// D-143: idiomas do site = idiomas ligados no app (src/utils/idiomas.ts do app: es-419, ja-JP, zh-Hans, zh-Hant, ru + pt-BR/en).
// fr-FR, ko-KR e de-DE estao desligados no app; quando o dono ligar, entram aqui (+ src/i18n/novas/<slug>.json) e o site acompanha.
const B = import.meta.env.BASE_URL.replace(/\/$/, '');
export const LANGS = ['en', 'pt', 'es', 'ja', 'zh-hans', 'zh-hant', 'ru'] as const;
export type Lang = (typeof LANGS)[number];
export const NOVAS = ['es', 'ja', 'zh-hans', 'zh-hant', 'ru'] as const;
export type Nova = (typeof NOVAS)[number];
export const eNova = (l: string): l is Nova => (NOVAS as readonly string[]).includes(l);
export type Pagina = 'home' | 'press' | 'priv';
interface Meta { html: string; hreflang: string; app: string; nome: string; rotulo: string; home: string; press: string; priv: string; midia: 'pt' | 'en' }
// midia: prints e videos gravados do app so existem em pt e en; as demais linguas usam os de en ate haver captura no idioma.
const nova = (slug: string, html: string, hreflang: string, app: string, nome: string, rotulo: string): Meta => ({
  html, hreflang, app, nome, rotulo, home: `${B}/${slug}/`, press: `${B}/${slug}/press/`, priv: `${B}/${slug}/privacy/`, midia: 'en',
});
export const META: Record<Lang, Meta> = {
  en: { html: 'en', hreflang: 'en', app: 'en-US', nome: 'English', rotulo: 'EN · English', home: `${B}/`, press: `${B}/en/press/`, priv: `${B}/en/privacy/`, midia: 'en' },
  pt: { html: 'pt-BR', hreflang: 'pt-BR', app: 'pt-BR', nome: 'Português', rotulo: 'PT · Português', home: `${B}/pt/`, press: `${B}/pt/press/`, priv: `${B}/pt/privacidade/`, midia: 'pt' },
  es: nova('es', 'es-419', 'es', 'es-419', 'Español', 'ES · Español'),
  ja: nova('ja', 'ja', 'ja', 'ja-JP', '日本語', 'JA · 日本語'),
  'zh-hans': nova('zh-hans', 'zh-Hans', 'zh-Hans', 'zh-Hans', '简体中文', '简 · 简体中文'),
  'zh-hant': nova('zh-hant', 'zh-Hant', 'zh-Hant', 'zh-Hant', '繁體中文', '繁 · 繁體中文'),
  ru: nova('ru', 'ru', 'ru', 'ru', 'Русский', 'RU · Русский'),
};
// Mesma pagina nas outras linguas (hreflang e links de idioma).
export const alternativas = (p: Pagina) => LANGS.map((l) => ({ lang: l, href: META[l][p], hreflang: META[l].hreflang }));
