/** D-41: luva branca do tutorial de dar comida — 192x192 com alfa real, sem pixel opaco na borda, dedo para CIMA (o CoachMark gira 180° quando o alvo está embaixo). */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const FILE = path.resolve(__dirname, 'soulmon/coach/luva-arrastar.png');

describe('luva-arrastar.png (D-41)', () => {
  it('192x192, fundo transparente, nada encostando na borda, dedo para cima e luva branca', async () => {
    const { data, info } = await sharp(fs.readFileSync(FILE)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    expect([info.width, info.height]).toEqual([192, 192]);
    const px = (x: number, y: number) => data.subarray((y * 192 + x) * 4, (y * 192 + x) * 4 + 4);
    for (let i = 0; i < 192; i++) for (const [x, y] of [[i, 0], [i, 191], [0, i], [191, i]]) expect(px(x, y)[3]).toBe(0);
    // dedo para cima: a metade de cima tem menos conteúdo que a de baixo (o dedo é estreito, a mão é larga)
    let cima = 0, baixo = 0, branco = 0, opaco = 0;
    for (let y = 0; y < 192; y++) for (let x = 0; x < 192; x++) {
      const [r, g, b, a] = px(x, y); if (a < 200) continue;
      opaco++; if (y < 96) cima++; else baixo++; if (r > 220 && g > 220 && b > 220) branco++;
    }
    expect(cima).toBeLessThan(baixo);
    expect(branco / opaco).toBeGreaterThan(0.4);
  });
});
