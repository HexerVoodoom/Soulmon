/** D-24/D-25: recorte do Corvinho, do banner "fled" e do ícone de sangue. Limites ficam entre o PNG corrigido (#1611) e o defeituoso. */
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';

const raw = (f: string) => sharp(readFileSync(f)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const cantos = (d: Buffer, w: number, h: number) => [0, w - 1, (h - 1) * w, h * w - 1].map(p => d[p * 4 + 3]);

describe('Corvinho: transparência real, sem halo claro na borda', () => {
  const dir = 'src/assets/soulmon/corvo';
  const arquivos = readdirSync(dir).filter(f => f.endsWith('.png'));
  it('há sprites', () => expect(arquivos.length).toBeGreaterThanOrEqual(22));
  it.each(arquivos)('%s', async (f) => {
    const { data: d, info: { width: w, height: h } } = await raw(`${dir}/${f}`);
    expect(cantos(d, w, h)).toEqual([0, 0, 0, 0]);
    const a = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]);
    let borda = 0, claros = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!a(x, y) || (a(x - 1, y) && a(x + 1, y) && a(x, y - 1) && a(x, y + 1))) continue;
      borda++;
      if (Math.min(...d.subarray((y * w + x) * 4, (y * w + x) * 4 + 3)) > 200) claros++;
    }
    expect(claros / borda).toBeLessThan(0.1); // corrigido ≤ 0,062; antes ≥ 0,17
  });
});

describe('fled e sangue: sem sobra branca', () => {
  // Branco neutro opaco. fled: corrigido 5144, antes 6515 (o texto tem brilhos brancos). sangue: 20, antes 68.
  it.each([['banners/fled.png', 5400], ['elementos/el-sangue.png', 30]])('%s', async (f, teto) => {
    const { data: d, info: { width: w, height: h } } = await raw(`src/assets/soulmon/${f}`);
    expect(cantos(d, w, h)).toEqual([0, 0, 0, 0]);
    let brancos = 0;
    for (let i = 0; i < d.length; i += 4) {
      const min = Math.min(d[i], d[i + 1], d[i + 2]);
      if (d[i + 3] > 40 && min > 200 && Math.max(d[i], d[i + 1], d[i + 2]) - min < 40) brancos++;
    }
    expect(brancos).toBeLessThanOrEqual(teto);
  });
});
