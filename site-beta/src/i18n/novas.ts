import { NOVAS, type Nova } from './langs';
import es from './novas/es.json';
import ja from './novas/ja.json';
import zhHans from './novas/zh-hans.json';
import zhHant from './novas/zh-hant.json';
import ru from './novas/ru.json';
// Traducoes das linguas novas (D-143). Cada arquivo tem a forma de src/i18n/fonte.ts e se funde sobre o ingles (mesclar.ts).
export const NOVAS_JSON: Record<Nova, Record<string, any>> = { es, ja, 'zh-hans': zhHans, 'zh-hant': zhHant, ru };
export const porLingua = <T>(base: T, chave: string, mescla: (b: T, s: unknown) => T): Record<Nova, T> =>
  Object.fromEntries(NOVAS.map((l) => [l, mescla(base, NOVAS_JSON[l][chave])])) as Record<Nova, T>;
