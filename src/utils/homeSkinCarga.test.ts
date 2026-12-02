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
      // só a Cobre traz o ícone embutido no botão; nas demais o app desenha o ícone por cima
      expect(css).toContain(`--hs-icone-vis: ${k.id === 'cobre' ? 'hidden' : 'visible'}`);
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
