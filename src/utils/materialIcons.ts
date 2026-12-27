/**
 * Ícones de MATERIAL em imagem: `src/assets/soulmon/materiais/<art>.(webp|png)`, com o nome `art` de `materialCopy.ts` (arte aprovada pelo dono em
 * 20/12/2026). Sem arquivo, vale o emoji de `MATERIALS` (nada quebra).
 */
import { MATERIAL_COPY } from './materialCopy';
import type { MaterialId } from './buildingQuests';

const FILES = import.meta.glob('../assets/soulmon/materiais/*.{webp,png}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const BY_ART = Object.fromEntries(Object.entries(FILES).map(([path, url]) => [path.split('/').pop()!.replace(/\.(webp|png)$/, ''), url]));

/** URL da imagem do material, ou `undefined` (então usa-se o emoji). */
export const materialIconSrc = (id: string): string | undefined => BY_ART[MATERIAL_COPY[id as MaterialId]?.art ?? ''];
