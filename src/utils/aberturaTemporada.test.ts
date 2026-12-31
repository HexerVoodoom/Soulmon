// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { aberturaDaTemporada } from './aberturaTemporada';

beforeEach(() => localStorage.clear());

describe('abertura da temporada (Prelúdio e Além dos Portões)', () => {
  it('vale até o último instante de 31/12/2026 (UTC)', () => {
    expect(aberturaDaTemporada(new Date('2026-12-31T23:59:59Z'))?.src).toContain('preludio-en');
  });
  it('janeiro de 2027 inteiro serve Além dos Portões, por idioma; fevereiro volta à abertura de sempre', () => {
    expect(aberturaDaTemporada(new Date('2027-01-01T00:00:00Z'))?.src).toContain('alem-dos-portoes-en');
    expect(aberturaDaTemporada(new Date('2027-01-31T23:59:59Z'))?.alt).toBe('Soulmon: Beyond the Gates');
    expect(aberturaDaTemporada(new Date('2027-02-01T00:00:00Z'))).toBeNull();
    localStorage.setItem('soulmon-language', 'pt-BR');
    expect(aberturaDaTemporada(new Date('2027-01-10T12:00:00Z'))).toMatchObject({ alt: 'Soulmon: Além dos Portões', src: expect.stringContaining('alem-dos-portoes-pt') });
  });
  it('em português troca a arte', () => {
    localStorage.setItem('soulmon-language', 'pt-BR');
    const t = aberturaDaTemporada(new Date('2026-12-10T12:00:00Z'))!;
    expect(t.alt).toContain('Prelúdio');
    expect(t.src).toContain('preludio-pt');
  });
});
