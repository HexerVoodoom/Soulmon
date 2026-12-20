// Versão B (20/12/2026): evolução pela rolagem, ordem das seções e verdade dos preços.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { alcancadas } from '../../src/lib/evolucao';
import { TEXTOS_NB } from '../../src/i18n/textosNovaB';
import { LANGS } from '../../src/i18n/langs';

const pagina = readFileSync('src/components/Landing.astro', 'utf8');

describe('evolução pela rolagem', () => {
  it('conta na descida, em ordem, e nunca volta ao subir', () => {
    const tela = (y) => [1000, 2000, 3000, 4000].map((t) => t - y);
    let feitas = 0; const passos = [];
    for (const y of [0, 600, 1600, 900, 0, 1600, 9000, 0]) { feitas = alcancadas(tela(y), 500, feitas); passos.push(feitas); }
    expect(passos).toEqual([0, 1, 2, 2, 2, 2, 4, 4]);
  });
  it('5 formas do corvo roxo para 4 tarefas', () => {
    for (let i = 1; i <= 5; i++) expect(existsSync(`public/sprites/corvo-roxo-${i}.webp`)).toBe(true);
    for (const l of LANGS) expect(TEXTOS_NB[l].aviso.tarefas).toHaveLength(4);
  });
});

describe('página', () => {
  it('seções na ordem pedida pelo dono', () => {
    const ids = ['topo', 'premios', 'como-funciona', 'gameplay', 'criatura', 'preco', 'steam', 'perguntas', 'inscrever'].map((id) => pagina.indexOf(`id="${id}"`));
    expect(ids.every((p) => p > 0)).toBe(true);
    expect([...ids].sort((a, b) => a - b)).toEqual(ids);
  });
  it('nada de corvo de cartola: a Home antiga fica fora', () => {
    expect(pagina).not.toMatch(/print\/home|loop-|steam-mockup/);
  });
});

describe('verdade do produto', () => {
  it('a assinatura ajuda a evolução: a página diz isso, sem "só cosmético"; "não é pay to win" é decisão do dono (20/12/2026)', () => {
    expect(readFileSync('../src/utils/memberPack.ts', 'utf8')).toMatch(/GOLDEN_GLITCHTAMA_EMOJI\]: 1/);
    for (const l of LANGS) {
      expect(JSON.stringify(TEXTOS_NB[l].preco)).not.toMatch(/cosmetic.only|só cosmétic/i);
      expect(TEXTOS_NB[l].preco.nota).toMatch(/pay to win/i);
    }
  });
  it('masmorra de concentração cita os 4 ritmos do jogo (PR #1829)', () => {
    for (const l of LANGS) {
      const foco = TEXTOS_NB[l].gp.itens.find(([id]) => id === 'foco')[2];
      expect(foco.match(/\d+/g)).toEqual(['15', '25', '50', '90']);
    }
  });
});
