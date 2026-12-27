/** Os 7 sons de interface na escada: o offset de `loudness.ts` leva cada um ao alvo da categoria (medição, não escuta: S8). */
import { describe, it, expect } from 'vitest';
import { lufsMMax, truePeakDbtp } from '../test/lufsM';
import { ALVO_LUFS_M, CATEGORIA_DO_SOM, OFFSET_POR_SOM_DB, TOLERANCIA_LU, TETO_DBTP, db2lin } from './loudness';
import { canaisDoSom, NOMES_SONS_INTERFACE, SR } from './sonsInterface';

describe('loudness dos sons de interface', () => {
  it.each(NOMES_SONS_INTERFACE)('%s: no alvo da categoria e sob o teto', nome => {
    // o motor de áudio toca a 48 kHz; o medidor do repo é dessa taxa
    const canais = canaisDoSom(nome).map(c => Float32Array.from({ length: Math.floor(c.length * 48000 / SR) }, (_, i) => {
      const x = i * SR / 48000, a = Math.floor(x);
      return c[a] + ((c[a + 1] ?? 0) - c[a]) * (x - a);
    }));
    // mono-equivalente: média das potências dos canais (mesma régua dos sons mono)
    const medido = 10 * Math.log10(canais.reduce((s, c) => s + 10 ** (lufsMMax(c) / 10), 0) / canais.length);
    const pedido = ALVO_LUFS_M[CATEGORIA_DO_SOM[nome]] - medido;
    expect(Math.abs(OFFSET_POR_SOM_DB[nome] - pedido), `${nome}: LUFS-M ${medido.toFixed(2)}, pede ${pedido.toFixed(3)} dB`).toBeLessThanOrEqual(TOLERANCIA_LU);
    const g = db2lin(OFFSET_POR_SOM_DB[nome]);
    for (const c of canais) expect(truePeakDbtp(c.map(v => v * g))).toBeLessThanOrEqual(TETO_DBTP);
  }, 60_000);
});
