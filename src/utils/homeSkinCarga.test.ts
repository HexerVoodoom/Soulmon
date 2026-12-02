import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { carregarHomeSkin } from './homeSkinCarga';
import { HOME_SKINS } from './homeSkin';

const raiz = process.cwd();
const PASTA: Record<string, string> = { 'pixel-retro': 'pixel' };
const VARIAVEIS = ['fundo', 'moldura-topo', 'moldura-base', 'medalhao', 'placa', 'btn-mapa', 'btn-carta', 'btn-missao', 'btn-missao-vazio', 'btn-mochila', 'btn-banho', 'btn-luz', 'btn-cuidado-vazio', 'btn-mais', 'painel-stats', 'cena-moldura', 'lista-painel', 'aba', 'barra-comando'];

describe('skins da Home: CSS por skin, sob demanda', () => {
  it('toda skin do catálogo com peças instaladas tem o CSS gerado, com todas as variáveis e os arquivos existentes', () => {
    for (const k of HOME_SKINS) {
      const pasta = PASTA[k.id] ?? k.id;
      if (!existsSync(join(raiz, 'src/assets/skins-home', pasta, 'paleta.json'))) continue;
      const css = readFileSync(join(raiz, 'src/skins/home', `${k.id}.css`), 'utf8');
      expect(css, k.id).toContain(`:root[data-home-skin="${k.id}"]`);
      for (const v of VARIAVEIS) {
        expect(css, `${k.id} ${v}`).toContain(`--hs-${v}: url('../../assets/skins-home/${pasta}/${v}.webp')`);
        expect(existsSync(join(raiz, 'src/assets/skins-home', pasta, `${v}.webp`)), `${k.id}/${v}.webp`).toBe(true);
      }
      expect(css, k.id).toMatch(/--hs-aba-ink: #[0-9A-Fa-f]{6}/);
      // só a Cobre traz o ícone embutido no botão; nas demais o app desenha o ícone por cima
      expect(css).toContain(`--hs-icone-vis: ${k.id === 'cobre' ? 'hidden' : 'visible'}`);
    }
  });
  it('o texto de destaque de cada skin lê (>= 4,5:1) sobre o fundo e a superfície da skin', () => {
    const lum = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0); };
    const c = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    for (const k of HOME_SKINS) {
      const pasta = PASTA[k.id] ?? k.id;
      if (!existsSync(join(raiz, 'src/assets/skins-home', pasta, 'paleta.json'))) continue;
      const p = JSON.parse(readFileSync(join(raiz, 'src/assets/skins-home', pasta, 'paleta.json'), 'utf8'));
      const css = readFileSync(join(raiz, 'src/skins/home', `${k.id}.css`), 'utf8');
      const cor = /--hs-destaque: (#[0-9a-fA-F]{6})/.exec(css)![1];
      expect(c(cor, p.scrim), `${k.id} scrim`).toBeGreaterThanOrEqual(4.5);
      expect(c(cor, p.surface), `${k.id} surface`).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('não sobra CSS de skin que não está no catálogo', () => {
    const ids = new Set(HOME_SKINS.map(k => k.id));
    for (const f of readdirSync(join(raiz, 'src/skins/home'))) expect(ids.has(f.replace(/\.css$/, '')), f).toBe(true);
  });
  it('id desconhecido não carrega (a Home fica como estava)', async () => {
    expect(await carregarHomeSkin('nao-existe')).toBe(false);
  });
});
