// D-60: gate e seletor de idioma do site mostram a bandeira de cada idioma (não só o mapa de códigos).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { bandeira } from '../../src/lib/bandeiras';

const fonte = readFileSync('src/components/LandingD.astro', 'utf8');
const gate = fonte.slice(fonte.indexOf('data-lingua-gate'), fonte.indexOf('</select>'));

describe('D-60 bandeira no site', () => {
  it('cada idioma rende um svg com forma própria; ids de clipPath não colidem', () => {
    expect(bandeira('pt')).toMatch(/^<svg[^>]*class="bandeira"[\s\S]*#009c3b/);
    expect(bandeira('en', 'a')).toContain('id="a"');
    expect(bandeira('en', 'a')).not.toBe(bandeira('en', 'b'));
    const todas = ['pt', 'en', 'es', 'ja', 'zh-hans', 'zh-hant', 'ru'].map((l) => bandeira(l));
    expect(new Set(todas).size).toBe(7);
    expect(todas.every((s) => s.startsWith('<svg'))).toBe(true);
  });
  it('gate: um botão por idioma (LANGS), cada um com a bandeira dele', () => {
    expect(gate).toMatch(/LANGS\.map\(\(l\) => <a class="botao primario" href=\{META\[l\]\.home\} data-lingua=\{l\}/);
    expect(gate).toContain('bandeira(l,');
  });
  it('dropdown: bandeira do idioma atual antes do select', () => {
    expect(gate.indexOf('idioma-bandeira')).toBeGreaterThan(-1);
    expect(gate.indexOf('idioma-bandeira')).toBeLessThan(gate.indexOf('class="idioma-sel"'));
  });
});

describe('idioma padrão = inglês (dono, 12/12)', () => {
  it('gate e seletor: EN em / e PT em /pt/ (META), demais idiomas em /<idioma>/', async () => {
    const { META } = await import('../../src/i18n/langs');
    expect(META.en.home).toBe('/');
    expect(META.pt.home).toBe('/pt/');
    expect(gate).toContain('<option value={META[l].home} data-lingua={l} selected={l === lang}>');
  });
  it('redirects: URLs PT antigas vão para /pt/ e a raiz nunca é redirecionada', () => {
    const r = readFileSync('edge/_redirects', 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));
    for (const l of ['/privacidade/ /pt/privacidade/ 301', '/press/ /pt/press/ 301', '/b /en/b/ 302', '/beta/ /pt/ 301']) expect(r).toContain(l);
    expect(r.filter((l) => /^\/ /.test(l))).toEqual([]);
  });
});
