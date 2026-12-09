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
  });
  it('gate: botão PT e EN levam a bandeira renderizada', () => {
    const pt = gate.match(/<a[^>]*data-lingua="pt"[^>]*>[\s\S]*?<\/a>/)[0];
    const en = gate.match(/<a[^>]*data-lingua="en"[^>]*>[\s\S]*?<\/a>/)[0];
    expect(pt).toContain("bandeira('pt')");
    expect(en).toContain("bandeira('en'");
  });
  it('dropdown: bandeira do idioma atual antes do select', () => {
    expect(gate.indexOf('idioma-bandeira')).toBeGreaterThan(-1);
    expect(gate.indexOf('idioma-bandeira')).toBeLessThan(gate.indexOf('class="idioma-sel"'));
  });
});
