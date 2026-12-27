// Variante RETRATO (9:16, 608×1080 WebP) de alguns cenários pintados — `bg-<id>-portrait.webp`.
// Só existe para os que aparecem fora do cenário equipado (Bosque/Casa/Guerra da guilda, postais da
// Travessia); os equipáveis ficam só em paisagem. Sem retrato, ou com caixa horizontal, vale a paisagem.
import { PET_BACKGROUNDS } from './backgrounds';
import { cenaDoHorario, varianteDoHorario, type Cena, type TurnoDaArte } from './fundoHorario';

const PORTRAITS = import.meta.glob('../assets/backgrounds/*-portrait.webp', { eager: true, import: 'default' }) as Record<string, string>;

/** URL do retrato do cenário `id`, ou `undefined` quando não há. */
export function portraitUrl(id: string): string | undefined {
  return PORTRAITS[`../assets/backgrounds/${id}-portrait.webp`];
}

/**
 * A arte e a cor de base do cenário para uma caixa `width × height`: retrato quando a caixa é
 * vertical (altura > largura) e o retrato existe; senão a paisagem. Os dois seguem a hora (`fundoHorario.ts`).
 */
export function cenaDaCaixa(id: string, turno: TurnoDaArte, width?: number, height?: number): Cena | undefined {
  if (width && height && height > width) {
    const variante = varianteDoHorario(id, turno, true);
    if (variante) return variante;
    const url = portraitUrl(id);
    if (url) return { css: `url(${url})`, baseColor: PET_BACKGROUNDS[id]?.baseColor };
  }
  return cenaDoHorario(id, turno);
}
