import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
// @ts-expect-error script .mjs sem tipos
import { gerarIndice } from '../../scripts/gerar-prefetch-index.mjs';

const raiz = resolve(__dirname, '..', '..');
const ler = (p: string) => readFileSync(resolve(raiz, p), 'utf8');

describe('pré-download: contrato de build e SW', () => {
  it('o build gera o índice e ele é servido no-store', () => {
    expect(ler('package.json')).toMatch(/node scripts\/gerar-prefetch-index\.mjs/);
    expect(ler('public/_headers')).toMatch(/\/prefetch-index\.json\s+Cache-Control: no-cache, no-store/);
  });
  it('o SW segue guardando /assets/ com hash no acervo e recusando HTML no lugar de asset', () => {
    const sw = ler('public/sw.js');
    expect(sw).toMatch(/cacheDoAsset\(url\.pathname\)/);
    expect(sw).toMatch(/semHtmlFalso/);
    expect(sw).toMatch(/ASSET_CACHE_MAX/);
  });
  it('o índice do build cabe no teto do ASSET_CACHE com ao menos 25% de folga', () => {
    const teto = Number(ler('public/sw.js').match(/const ASSET_CACHE_MAX = (\d+)/)?.[1]);
    const idx = gerarIndice(resolve(raiz, 'dist'));
    const n = [...idx.essencial, ...idx.resto].filter(([u]: [string]) => u.startsWith('/assets/')).length;
    expect(n, 'rode `npm run build` antes').toBeGreaterThan(0);
    expect(n * 1.25).toBeLessThanOrEqual(teto);
  });
  it('sons entram só no resto, com o hash do conteúdo', () => {
    const idx = gerarIndice(resolve(raiz, 'dist'));
    const sons = idx.resto.filter(([u]: [string]) => u.startsWith('/sounds/'));
    expect(sons.length).toBeGreaterThan(0);
    for (const [u] of sons) expect(u).toMatch(/\?h=[0-9a-f]{12}$/);
    expect(idx.essencial.some(([u]: [string]) => u.startsWith('/sounds/'))).toBe(false);
  });
  it('o boot inicia o módulo (fora do /embed) e o módulo não escreve cache por conta própria', () => {
    expect(ler('src/main.tsx')).toMatch(/isEmbedMode\(\)\) return;[\s\S]{0,200}iniciarPrefetchOnboarding/);
    expect(ler('src/utils/prefetchOnboarding.ts')).not.toMatch(/caches\.open|cache\.put|addAll/);
  });
});
