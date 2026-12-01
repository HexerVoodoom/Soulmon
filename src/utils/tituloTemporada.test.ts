// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { tituloDaTemporada } from './tituloTemporada';

beforeEach(() => localStorage.clear());

describe('título da temporada na abertura', () => {
  it('vale até o último instante de 31/12/2026 (UTC) e some depois', () => {
    expect(tituloDaTemporada(new Date('2026-12-31T23:59:59Z'))?.alt).toBe('Epilogue');
    expect(tituloDaTemporada(new Date('2027-01-01T00:00:00Z'))).toBeNull();
  });
  it('em português troca a arte', () => {
    localStorage.setItem('soulmon-language', 'pt-BR');
    const t = tituloDaTemporada(new Date('2026-12-10T12:00:00Z'))!;
    expect(t.alt).toBe('Epílogo');
    expect(t.src).toContain('monumento-pt');
  });
});
