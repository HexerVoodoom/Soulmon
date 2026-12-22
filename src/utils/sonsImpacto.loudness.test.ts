/**
 * Calibração do impacto do especial e do aviso do Pesadelo (21/12/2026): mesma medição de `sonsRecompensa.loudness.test.ts`
 * (parciais nominais renderizados em Node, medidor K-weighting do repo). Medição de sinal, não escuta (gate S8 pendente).
 */
import { describe, it, expect } from 'vitest';
import { lufsMMax, truePeakDbtp } from '../test/lufsM';
import { ALVO_LUFS_M, CATEGORIA_DO_SOM, OFFSET_POR_SOM_DB, TOLERANCIA_LU, TETO_DBTP, db2lin } from './loudness';
import { ATAQUE_S, PISO, duracaoDe, parciaisAvisoPesadelo, parciaisImpactoEspecial, type Parcial } from './sonsRecompensa';

const SR = 48000;
function renderizar(ps: readonly Parcial[]): Float32Array {
  const out = new Float32Array(Math.ceil((duracaoDe(ps) + 0.05) * SR));
  for (const p of ps) {
    const i0 = Math.floor(p.t * SR);
    let fase = 0;
    for (let k = 0; k < Math.floor(p.dur * SR) && i0 + k < out.length; k++) {
      const tau = k / SR;
      fase += (2 * Math.PI * (p.f0 === p.f1 ? p.f0 : p.f0 * Math.pow(p.f1 / p.f0, tau / p.dur))) / SR;
      const osc = p.type === 'sine' ? Math.sin(fase) : (2 / Math.PI) * Math.asin(Math.sin(fase));
      out[i0 + k] += osc * (tau < ATAQUE_S ? (tau / ATAQUE_S) * p.gain : p.gain * Math.pow(PISO, (tau - ATAQUE_S) / (p.dur - ATAQUE_S)));
    }
  }
  return out;
}

const casos: Array<[string, Parcial[]]> = [
  ['playImpactoEspecial', parciaisImpactoEspecial()],
  ['playAvisoPesadelo', parciaisAvisoPesadelo()],
];

describe('loudness do impacto do especial e do aviso do Pesadelo', () => {
  it.each(casos)('%s: `arcade`, offset de loudness.ts no alvo (± tolerância) e pico sob o teto', (nome, ps) => {
    expect(CATEGORIA_DO_SOM[nome]).toBe('arcade');
    const nominal = renderizar(ps);
    const medido = lufsMMax(nominal);
    const pedido = ALVO_LUFS_M.arcade - medido;
    expect(Math.abs(OFFSET_POR_SOM_DB[nome] - pedido), `${nome}: LUFS-M nominal ${medido.toFixed(2)}, pede ${pedido.toFixed(3)} dB`).toBeLessThanOrEqual(TOLERANCIA_LU);
    const g = db2lin(OFFSET_POR_SOM_DB[nome]);
    expect(truePeakDbtp(nominal.map(v => v * g))).toBeLessThanOrEqual(TETO_DBTP);
  });
});
