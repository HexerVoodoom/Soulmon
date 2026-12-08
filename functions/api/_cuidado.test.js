import { describe, it, expect } from 'vitest';
import { decidirCuidado, CUIDADO_CICLO_MS } from './_cuidado.js';

const NOW = 1_800_000_000_000;
describe('_cuidado: diamantes só 1 ciclo a cada 30 dias', () => {
  it('primeiro ciclo paga cada tipo uma vez', () => {
    const a = decidirCuidado(undefined, 'amigo', NOW, NOW);
    expect(a.pay).toBe(true);
    const b = decidirCuidado(a.next, 'familia', NOW, NOW + 1000);
    expect(b).toEqual({ pay: true, next: { at: NOW, ks: ['amigo', 'familia'] } });
    expect(decidirCuidado(b.next, 'amigo', NOW, NOW + 2000)).toEqual({ pay: false, reason: 'duplicate' });
  });
  it('ciclo novo antes de 30 dias não paga; depois de 30 paga', () => {
    const reg = { at: NOW, ks: ['amigo'] };
    expect(decidirCuidado(reg, 'amigo', NOW + CUIDADO_CICLO_MS - 1, NOW + CUIDADO_CICLO_MS)).toEqual({ pay: false, reason: 'cycle' });
    expect(decidirCuidado(reg, 'amigo', NOW + CUIDADO_CICLO_MS, NOW + CUIDADO_CICLO_MS).pay).toBe(true);
  });
  it('recusa tipo desconhecido e ciclo no futuro', () => {
    expect(decidirCuidado(undefined, 'x', NOW, NOW).reason).toBe('invalid');
    expect(decidirCuidado(undefined, 'amigo', NOW + 3_600_000, NOW).reason).toBe('invalid');
    expect(decidirCuidado(undefined, 'amigo', 1.5, NOW).reason).toBe('invalid');
  });
});
