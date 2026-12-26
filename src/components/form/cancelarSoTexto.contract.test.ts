/** Dono (26/12/2026): "botão cancelar deve SEMPRE ser só texto com underline". Todo Cancelar do app sai de `sm2Cancelar`. */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { sm2Cancelar } from './FormKit';

const RAIZ = join(__dirname, '..', '..');
const ROTULO = /(?:tx\('Cancelar', 'Cancel'\)|\btxt?\.cancel|\bt\.sureNo|t\('guild\.procurar\.cancelar'\))\}\s*<\//g;
/** Os três da Evolução são do PR #1902 (`cancelarTexto`, mesmo visual), com teste próprio lá. */
const FORA = 'EvolutionPath.tsx';

describe('Cancelar é sempre só texto sublinhado', () => {
  it('o estilo: sublinhado, sem borda, sem fundo, sem arte, alvo de pelo menos 44px', () => {
    for (const s of [sm2Cancelar(), sm2Cancelar(false, 'sm'), sm2Cancelar(true)]) {
      expect(s).toMatchObject({ textDecoration: 'underline', border: 'none', background: 'none', '--sm2-btn-kind': 'quiet' });
      expect(Number(s.minHeight)).toBeGreaterThanOrEqual(44);
    }
  });
  it('todo botão rotulado Cancelar usa o estilo', () => {
    const ruins: string[] = [];
    let achados = 0;
    for (const rel of readdirSync(RAIZ, { recursive: true }) as string[]) {
      if (!rel.endsWith('.tsx') || rel.includes('.test.') || rel.endsWith(FORA)) continue;
      const src = readFileSync(join(RAIZ, rel), 'utf8');
      for (const m of src.matchAll(ROTULO)) {
        achados++;
        const abertura = src.slice(src.lastIndexOf('<button', m.index), m.index);
        if (!abertura.includes('sm2Cancelar(')) ruins.push(`${rel}: ${m[0]}`);
      }
    }
    expect(achados).toBeGreaterThanOrEqual(17);
    expect(ruins).toEqual([]);
  });
});
