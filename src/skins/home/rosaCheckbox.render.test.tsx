// @vitest-environment jsdom
/** D-82: na skin Rosa o checkbox MARCADO é preenchido de rosa; o desmarcado não. */
import { describe, it, expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { renderWithCss } from '../../test/renderEnv';
import { RitualRow } from '../../components/pixel/RitualPanel';

afterEach(() => { cleanup(); document.documentElement.removeAttribute('data-home-skin'); });

// jsdom não resolve gradiente com !important: pergunta-se quais regras do rosa.css CASAM com o elemento real.
const css = readFileSync('src/skins/home/rosa.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const regras = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({ sel: m[1].trim(), corpo: m[2] }));
const fundos = (el: Element) => regras
  .filter(r => /(^|;)\s*background(-color)?\s*:/.test(r.corpo) && !r.sel.startsWith('@') && !r.sel.includes('::') && el.matches(r.sel))
  .map(r => r.corpo);

describe('checkbox da skin Rosa', () => {
  it.each([[true, true], [false, false]])('done=%s → rosa=%s', (done, rosa) => {
    document.documentElement.setAttribute('data-home-skin', 'rosa');
    renderWithCss(<div data-home-scroll><ul><RitualRow kind="task" name="x" value={done ? 1 : 0} max={1} done={done} onToggle={() => {}} language="pt-BR" /></ul></div>);
    const caixa = document.querySelector('[data-ritual-check] > span')!;
    expect(caixa).not.toBeNull();
    expect(fundos(caixa).some(c => /#FD8EA2[\s\S]*#F07A94/i.test(c))).toBe(rosa);
  });
});
