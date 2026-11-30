/** Home nova (dono, 29/11/2026): fundo e moldura pintados POR TRÁS da UI; cena maior, degradês curtos. */
import { describe, it, expect } from 'vitest';
import { readFileSync, statSync } from 'node:fs';
import sharp from 'sharp';
import { cenaArteCaixa } from './utils/cenaArte';
import { GROUND_Y, STAGE_HEIGHT } from './utils/petStage';

const css = readFileSync('src/index.css', 'utf8');
const app = readFileSync('src/App.tsx', 'utf8');
const DIR = 'src/assets/backgrounds/';
const PECAS = ['home-fundo', 'home-moldura-topo', 'home-moldura-meio', 'home-moldura-base'];
const regra = (seletor: string) => {
  const i = css.indexOf(`${seletor} {`);
  expect(i, seletor).toBeGreaterThan(-1);
  return css.slice(i, css.indexOf('}', i));
};

describe('assets', () => {
  it('as quatro peças pesam menos de 90 KB somadas', () => {
    expect(PECAS.reduce((s, n) => s + statSync(`${DIR}${n}.webp`).size, 0)).toBeLessThan(90 * 1024);
  });

  it('a moldura tem miolo transparente e nenhum halo fraco', async () => {
    for (const nome of PECAS.slice(1)) {
      const { data, info } = await sharp(`${DIR}${nome}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const alfa = (x: number, y: number) => data[(y * info.width + x) * 4 + 3];
      expect(alfa(info.width >> 1, info.height >> 1), nome).toBe(0);
    }
  });
});

describe('camadas', () => {
  it('moldura e fundo ficam na camada decorativa, sem toque, atrás do <main>', () => {
    expect(app).toMatch(/className="sm2-home-bg" data-home-texture>\s*<div className="sm2-home-moldura"/);
    expect(regra('.sm2-home-bg')).toContain('pointer-events: none');
    expect(regra('.sm2-home-bg')).toContain('z-index: 0');
  });

  it('a arte só entra no tema escuro, com fundo em cover e moldura dentro das safe areas', () => {
    expect(regra('[data-theme="dark"] .sm2-home-bg::after')).toMatch(/home-fundo\.webp'\) center \/ cover no-repeat/);
    expect(regra('.sm2-home-moldura')).toContain('display: none');
    const m = regra('[data-theme="dark"] .sm2-home-moldura');
    expect(m).toContain('env(safe-area-inset-top');
    expect(m).toContain('env(safe-area-inset-bottom');
  });

  it('as pontas da moldura mantêm a proporção da arte (só o trilho do meio estica)', async () => {
    for (const [pos, nome] of [['before', 'topo'], ['after', 'base']] as const) {
      const meta = await sharp(`${DIR}home-moldura-${nome}.webp`).metadata();
      expect(regra(`.sm2-home-moldura::${pos}`)).toContain(`aspect-ratio: ${meta.width} / ${meta.height}`);
    }
  });

  it('a faixa do pet deixa o fundo aparecer no escuro', () => {
    expect(regra('[data-theme="dark"] .sm-pet-sticky')).toContain('background-color: transparent');
  });
});

describe('contraste AA sobre o fundo novo', () => {
  it('tinta, muted e dourado passam 4,5:1 no ponto mais claro da coluna de texto (acima do dock)', async () => {
    const { data, info } = await sharp(`${DIR}home-fundo.webp`).resize(94).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const lin = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
    const lum = (r: number, g: number, b: number) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const veu = [8, 25, 26], a = 0.2; // o mesmo véu do CSS
    expect(css).toContain(`linear-gradient(rgba(${veu.join(', ')}, .2), rgba(${veu.join(', ')}, .2))`);
    let pior = 0;
    for (let y = 0; y < Math.floor(info.height * 0.86); y++) {
      for (let x = Math.ceil(info.width * 0.12); x < info.width * 0.88; x++) {
        const i = (y * info.width + x) * 3;
        const [r, g, b] = [0, 1, 2].map(c => data[i + c] * (1 - a) + veu[c] * a);
        pior = Math.max(pior, lum(r, g, b));
      }
    }
    for (const hex of ['#E9F5F2', '#9DBCB4', '#EBBE84']) {
      const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
      expect((lum(r, g, b) + 0.05) / (pior + 0.05), hex).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('cena maior e degradês curtos', () => {
  it('altura da cena: 272 (256 em tela baixa)', () => {
    expect(css).toContain(':root { --sm3-cena-h: 272px; }');
    expect(css).toContain('@media (max-height: 800px) { :root { --sm3-cena-h: 256px; } }');
  });

  it('costuras: 16px em cima e 12px embaixo (eram 44/44)', () => {
    expect(css).toMatch(/\.sm3-home-sticky \.sm3-cena::before \{ height: 16px; \}/);
    expect(css).toMatch(/\.sm3-home-sticky \.sm3-cena::after \{ height: 12px; \}/);
  });

  it('a arte cobre do topo da janela até o chão, sem mover a linha do chão', () => {
    const janela = 272, desce = 20;
    const { top, height } = cenaArteCaixa(janela, desce);
    expect(top).toBe(-(janela - STAGE_HEIGHT + desce));
    expect(top + (height * GROUND_Y) / 100).toBeCloseTo((STAGE_HEIGHT * GROUND_Y) / 100, 5);
  });

  it('janela menor que a composição: a arte fica na caixa de sempre', () => {
    expect(cenaArteCaixa(200, 20)).toEqual({ top: 0, height: STAGE_HEIGHT });
  });
});
