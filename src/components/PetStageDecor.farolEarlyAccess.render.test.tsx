// @vitest-environment jsdom
/** Farol Primeira Luz (arte P6): tira de 4 quadros INTEIROS que substitui a arte parada no palco (sem anel duplicado por baixo). */
import { describe, it, expect, beforeAll } from 'vitest';
import sharp from 'sharp';
import { renderWithCss } from '../test/renderEnv';
import { PetStageDecor } from './PetStageDecor';
import { aplicarCatalogosNovos } from '../utils/catalogosNovos';
import { DECOR_CHAMA } from '../utils/decorArt';
import { PET_BACKGROUNDS } from '../utils/backgrounds';

const ID = 'furn-ea-farol';
beforeAll(() => { aplicarCatalogosNovos(); });

describe('Farol Primeira Luz', () => {
  it('arte: base 168² e tira de 4 quadros', async () => {
    const base = await sharp('src/assets/decor/furn-ea-farol.png').metadata();
    const tira = await sharp('src/assets/decor-fx/furn-ea-farol-chama.png').metadata();
    expect([base.width, base.height, tira.width, tira.height]).toEqual([168, 168, 672, 168]);
    expect(DECOR_CHAMA[ID]).toMatchObject({ quadros: 4, substitui: true });
  });
  it('no palco: anima em steps(4) e esconde a arte parada', () => {
    const bg = Object.keys(PET_BACKGROUNDS).find(k => PET_BACKGROUNDS[k].slots.includes('floor-right'))!;
    const { container } = renderWithCss(<PetStageDecor equippedBackground={bg} equippedDecor={{ 'floor-right': ID }} isSleeping={false} trophies={[]} language="pt-BR" />);
    const f = container.querySelector<HTMLElement>('[data-decor-chama]')!;
    expect(f.style.backgroundSize).toBe('400% 100%');
    expect(f.style.animationTimingFunction).toBe('steps(4, jump-none)');
    const img = [...container.querySelectorAll<HTMLImageElement>('img')].find(i => /furn-ea-farol(?!-chama)/.test(i.src))!;
    expect(img.style.visibility).toBe('hidden');
  });
});
