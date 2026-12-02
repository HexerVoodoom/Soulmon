/** PR D (i18n): pilhas CJK só dentro de :lang(...), no fim da pilha, sem fonte baixada. */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(process.cwd(), 'src/index.css'), 'utf8');
const pos = css.indexOf('i18n PR D');
const bloco = css.slice(css.indexOf('*/', pos) + 2);

const CJK: Record<string, string[]> = {
  ja: ['Hiragino Sans', 'Yu Gothic UI', 'Yu Gothic', 'Meiryo', 'Noto Sans CJK JP'],
  'zh-Hans': ['PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC'],
  'zh-Hant': ['PingFang TC', 'Microsoft JhengHei', 'Noto Sans CJK TC'],
  ko: ['Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans CJK KR'],
};

describe('i18n fontes CJK', () => {
  it('AUTOVERIFICAÇÃO: o bloco existe', () => expect(pos).toBeGreaterThan(0));

  for (const [lang, fontes] of Object.entries(CJK)) {
    it(`:lang(${lang}) acrescenta as fontes do sistema ao fim e termina em sans-serif`, () => {
      const ini = bloco.indexOf(`
:lang(${lang}) {`);
      const m = ini < 0 ? null : [, bloco.slice(ini, bloco.indexOf('}', ini))];
      expect(m, 'regra :lang ausente').toBeTruthy();
      const corpo = m![1];
      for (const f of fontes) expect(corpo).toContain(`"${f}"`);
      for (const tok of ['--sm-font-pixel', '--sm2-font-pixel', '--sm2-font-text', '--sm2-font-display']) {
        expect(corpo).toContain(tok);
      }
      expect(corpo).toMatch(/--sm-font-pixel:[^;]*sans-serif;/);
    });
  }

  it('ko: keep-all + overflow-wrap; ja/zh: line-break strict; só ko leva keep-all', () => {
    expect(bloco).toMatch(/:lang\(ko\) \{[^}]*word-break: keep-all;[^}]*overflow-wrap: anywhere/);
    expect(bloco).toMatch(/:lang\(ja\), :lang\(zh-Hans\), :lang\(zh-Hant\) \{ line-break: strict; \}/);
    expect(bloco.match(/keep-all/g)).toHaveLength(1);
  });

  it('nenhuma regra do bloco muda pilha/quebra fora de :lang(...)', () => {
    const regras = [...bloco.matchAll(/([^{}]+)\{([^}]*)\}/g)];
    for (const [, sel, corpo] of regras) {
      if (!/font-family|--sm2?-font-|--font-sans|line-break|word-break|overflow-wrap/.test(corpo)) continue;
      expect(sel.replace(/\/\*[\s\S]*?\*\//g, '').trim(), 'seletor sem :lang').toMatch(/^(:lang\([\w-]+\)(,\s*)?)+$/);
    }
  });

  it('nenhuma fonte CJK vaza para fora do bloco', () => {
    const fora = css.slice(0, pos);
    expect(fora).not.toMatch(/Noto Sans CJK|Hiragino Sans|Microsoft YaHei/);
  });
});
