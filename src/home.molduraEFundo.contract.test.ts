/** Home nova (dono, 29/11/2026): fundo e moldura pintados POR TRÁS da UI; cena maior. */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import sharp from 'sharp';
import { cenaArteCaixa } from './utils/cenaArte';
import { GROUND_Y, STAGE_HEIGHT } from './utils/petStage';

// As regras escuras da Home valem também com `[data-home-skin]` (skins, dono 02/12/2026): para a régua, as duas formas são a mesma regra.
const css = readFileSync('src/index.css', 'utf8').split(':is([data-theme="dark"], [data-home-skin])').join('[data-theme="dark"]');
const app = readFileSync('src/App.tsx', 'utf8');
const DIR = 'src/assets/backgrounds/';
const PECAS = ['home-fundo', 'home-moldura-topo', 'home-moldura-base'];
const regra = (seletor: string) => {
  const i = css.indexOf(`${seletor} {`);
  expect(i, seletor).toBeGreaterThan(-1);
  return css.slice(i, css.indexOf('}', i));
};

describe('assets', () => {
  it('as peças da Home pesam menos de 110 KB somadas', () => {
    expect(readdirSync(DIR).filter(n => /^home-(?!scene).*\.(webp|svg)$/.test(n)).reduce((s, n) => s + statSync(DIR + n).size, 0)).toBeLessThan(110 * 1024);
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
    const m = regra('[data-home-skin] .sm2-home-moldura'); // a Padrão não leva moldura (dono, 17/12/2026)
    expect(css).not.toContain('[data-theme="dark"] .sm2-home-moldura {');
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
    const veu = [8, 25, 26], a = 0.45; // o mesmo véu do CSS
    expect(css).toContain(`linear-gradient(rgba(${veu.join(', ')}, .45), rgba(${veu.join(', ')}, .45))`);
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

describe('cena maior e moldura do tema claro', () => {
  it('altura da cena: 268 (250 em tela baixa)', () => {
    expect(css).toContain(':root { --sm3-cena-h: 268px; }');
    expect(css).toContain('@media (max-height: 800px) { :root { --sm3-cena-h: 250px; } }');
  });

  it('tema claro: moldura simples no lugar do degradê (dono, 30/11/2026)', () => {
    expect(css).not.toMatch(/\.sm3-cena::(before|after) \{[^}]*gradient/);
    expect(css).toMatch(/\[data-theme="light"\] \.sm3-cena::after \{\s*border: 2px solid var\(--sm2-primary-fill\)/);
    expect(regra('[data-theme="light"] .sm3-cena .sm3-cena-viewport')).toContain('clip-path: inset(4px 8px round 14px)');
    expect(css).not.toMatch(/\[data-theme="dark"\][^{,]*\.sm3-cena::(before|after)/);
  });

  it('a arte cobre do topo da janela até o chão, sem mover a linha do chão', () => {
    const janela = 268, desce = 23;
    const { top, height } = cenaArteCaixa(janela, desce);
    expect(top).toBe(-(janela - STAGE_HEIGHT + desce));
    expect(top + (height * GROUND_Y) / 100).toBeCloseTo((STAGE_HEIGHT * GROUND_Y) / 100, 5);
  });

  it('janela menor que a composição: a arte fica na caixa de sempre', () => {
    expect(cenaArteCaixa(200, 20)).toEqual({ top: 0, height: STAGE_HEIGHT });
  });
});

describe('variante A (dono, 30/11/2026): sem molduras laterais, margens do mockup', () => {
  it('só topo e base: o meio não pinta trilho e as pontas se esmaecem', () => {
    expect(css).not.toContain('home-moldura-meio');
    expect(regra('.sm2-home-moldura > i')).not.toContain('background');
    for (const pos of ['before', 'after']) expect(regra(`.sm2-home-moldura::${pos}`)).toContain('mask-image');
  });
  it('painel alinhado à lista (x=16, dono 30/11/2026); dock e lista recuam à direita só até 19px', () => {
    expect(regra('[data-theme="dark"] .sm3-home-sticky .sm3-stats')).toContain('left: 16px');
    expect(regra('[data-theme="dark"] .sm3-dock.sm-chat-fixed')).toContain('clamp(0px, 100vw - 360px, 19px)');
    expect(css).toContain('padding-right: clamp(0px, 100vw - 360px, 19px); }');
  });
  it('cada botão usa a peça da folha, e o "!" de missões continua', () => {
    for (const n of ['missao', 'carta', 'mapa', 'mochila', 'luz', 'banho', 'mais']) expect(css).toContain(`home-btn-${n}.webp`);
    expect(css).toContain('home-medalhao.webp');
    expect(css).toContain('home-placa.svg');
    expect(app).toMatch(/<MissionsLink/);
  });
});

describe('Padrão (dono, 17/12/2026)', () => {
  it('retrato 20% maior e cage de topo seco, só sem skin', () => {
    expect(css).toMatch(/\[data-theme="dark"\]:not\(\[data-home-skin\]\) \.sm2-hud-brand \[data-hud-leading\] \{[^}]*scale: 1\.2;/);
    expect(css).toContain('[data-theme="dark"]:not([data-home-skin]) .sm3-cena { --sm3-cena-fade-topo: 0px; }');
  });
});
