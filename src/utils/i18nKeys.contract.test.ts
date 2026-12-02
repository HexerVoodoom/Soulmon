/**
 * Guard dos dicionários (`src/locales/*.json`): valor nunca vazio; chave órfã só avisa (a conversão está parada)
 * e todo `tx()` usa texto literal. Imprime a cobertura por idioma.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { coletar } from '../../scripts/i18n-validar.mjs';

const SRC = resolve(__dirname, '..');
const arquivos = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(d =>
  d.isDirectory() ? arquivos(join(dir, d.name))
    : /\.tsx?$/.test(d.name) && !/\.(test|d)\.tsx?$/.test(d.name) ? [join(dir, d.name)] : []);

const orfas = (dict: Record<string, string>, chaves: Set<string>) => Object.keys(dict).filter(k => !chaves.has(k));

describe('i18n: chaves de dicionário', () => {
  const tudo = arquivos(SRC).map(f => coletar(readFileSync(f, 'utf8'), f));
  const viaTx = new Set(tudo.flatMap(r => r.viaTx));
  const chaves = new Set([...viaTx, ...tudo.flatMap(r => r.catalogo)]);

  it('o coletor lê tx() com ctx e catálogo, e acusa não-literal e chave órfã', () => {
    const r = coletar(`import { tx } from './i18n'; tx('Salvar','Save');tx('a','Save','x'); tx(p, e); const c = { nameEn: 'Apple', pt: 'u', en: 'Grape' };`, 'a.ts');
    expect(r.viaTx).toEqual(['Save', 'Save##x']);
    expect(r.catalogo).toEqual(['Apple', 'Grape']);
    expect(r.naoLiterais).toHaveLength(1);
    expect(orfas({ Save: 'g', Gone: 'g' }, new Set(r.viaTx))).toEqual(['Gone']);
  });

  it('todo tx() usa literais', () => {
    expect(tudo.flatMap(r => r.naoLiterais)).toEqual([]);
    expect(viaTx.has('Got it')).toBe(true);
  });

  it('dicionário sem valor vazio; chave sem uso no código só avisa (com relatório de cobertura)', () => {
    const dir = join(SRC, 'locales');
    const idiomas = existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.json')) : [];
    console.log(`i18n: ${viaTx.size} chaves via tx(), ${chaves.size} contando catálogos; ${idiomas.length} dicionário(s)`);
    for (const arq of idiomas) {
      const dict: Record<string, string> = JSON.parse(readFileSync(join(dir, arq), 'utf8'));
      const n = [...chaves].filter(k => dict[k]).length;
      console.log(`i18n ${arq}: ${n}/${chaves.size} (${(100 * n / chaves.size).toFixed(1)}%)`);
      // Conversão parada: chave sem uso no código só avisa; valor vazio ou não-texto falha.
      const orf = orfas(dict, chaves);
      if (orf.length) console.warn(`i18n ${arq}: ${orf.length} chave(s) sem uso no código (aviso)`);
      expect(Object.keys(dict).filter(k => typeof dict[k] !== 'string' || !dict[k].trim()), arq).toEqual([]);
    }
  });
});
