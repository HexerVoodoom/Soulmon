// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import registro from './registro.json';
import { fundoDoServidor } from './arteMapa';
import bgMapa from '../assets/soulmon/mapa/bg-mapa.png';
import { AREA_BG, PLAY_AREA_BG, FORJA_BG, HALL_BG, LABORATORIO_BG } from '../assets/soulmon/areas';

afterEach(() => { delete document.documentElement.dataset.servidor; });
const fundos = { mapa: bgMapa, ...AREA_BG, ...PLAY_AREA_BG, forja: FORJA_BG, hall: HALL_BG, laboratorio: LABORATORIO_BG };

describe('fundo do mapa por servidor', () => {
  it.each(Object.entries(fundos))('%s: Soul Flame mantém o original; Cotton Candy troca', (_n, url) => {
    expect(fundoDoServidor(url)).toBe(url);
    document.documentElement.dataset.servidor = 'soul-flame';
    expect(fundoDoServidor(url)).toBe(url);
    document.documentElement.dataset.servidor = 'cotton-candy';
    expect(fundoDoServidor(url)).toMatch(/cc-bg-/);
  });
  it('sem arte própria cai no original', () => {
    document.documentElement.dataset.servidor = 'cotton-candy';
    expect(fundoDoServidor('/x/outro.png')).toBe('/x/outro.png');
  });
  it('o registro aponta para arquivos que existem', () => {
    const doMapa = registro.slots.filter(s => /soulmon\/(areas|mapa)\/bg-/.test(s.soulFlame ?? ''));
    expect(doMapa.length).toBe(9);
    for (const s of doMapa) expect(existsSync(s.cottonCandy ?? ''), s.slot).toBe(true);
  });
});
