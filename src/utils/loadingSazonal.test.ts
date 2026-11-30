import { describe, it, expect } from 'vitest';
import { readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { arteDoMes, mesDaTemporada, indexarArtes, ARTES_SAZONAIS } from './loadingSazonal';

const mapa = indexarArtes({ '../assets/brand/sazonal/loading-12.webp': '/a/l12.webp', '../assets/brand/sazonal/loading-dicas-12.webp': '/a/d12.webp' });

describe('loadingSazonal — arte do mês pela virada UTC', () => {
  it('o mês é o da temporada da Arena (UTC), não o do relógio local', () => {
    expect(mesDaTemporada(new Date('2026-11-30T23:59:59Z'))).toBe('11');
    expect(mesDaTemporada(new Date('2026-12-01T00:00:00Z'))).toBe('12');
    // 30/11 22h em UTC-3 já é dezembro em UTC
    expect(mesDaTemporada(new Date('2026-11-30T22:00:00-03:00'))).toBe('12');
    expect(mesDaTemporada(new Date('2027-01-01T00:00:00Z'))).toBe('01');
  });

  it('entrega abertura e fundo das dicas do mês', () => {
    expect(arteDoMes(new Date('2026-12-15T12:00:00Z'), mapa)).toEqual({ abertura: '/a/l12.webp', dicas: '/a/d12.webp' });
  });

  it('estreia (dono, 29/11/2026): novembro de 2026 já usa o Natal; novembro dos outros anos não', () => {
    const natal = { abertura: '/a/l12.webp', dicas: '/a/d12.webp' };
    expect(arteDoMes(new Date('2026-11-29T12:00:00Z'), mapa)).toEqual(natal);
    expect(arteDoMes(new Date('2026-11-01T00:00:00Z'), mapa)).toEqual(natal);
    expect(arteDoMes(new Date('2027-11-15T12:00:00Z'), mapa).abertura).toBeUndefined();
    expect(arteDoMes(new Date('2027-01-15T12:00:00Z'), mapa).abertura).toBeUndefined();
  });

  it('mês sem arte: tudo indefinido (a tela usa o quadro da marca)', () => {
    expect(arteDoMes(new Date('2027-02-15T12:00:00Z'), mapa)).toEqual({ abertura: undefined, dicas: undefined });
  });

  it('os arquivos seguem loading-MM / loading-dicas-MM, dezembro existe e cabe em 250 KB', () => {
    const dir = resolve(__dirname, '../assets/brand/sazonal');
    for (const f of readdirSync(dir)) {
      expect(f).toMatch(/^loading(-dicas)?-(0[1-9]|1[0-2])\.webp$/);
      expect(statSync(join(dir, f)).size, f).toBeLessThan(250 * 1024);
    }
    expect(ARTES_SAZONAIS['12']?.abertura).toBeTruthy();
    expect(ARTES_SAZONAIS['12']?.dicas).toBeTruthy();
  });
});
