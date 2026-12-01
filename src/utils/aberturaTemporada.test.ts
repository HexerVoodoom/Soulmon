// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { aberturaDaTemporada } from './aberturaTemporada';

beforeEach(() => localStorage.clear());

describe('abertura da temporada (Prelúdio)', () => {
  it('vale até o último instante de 31/12/2026 (UTC) e some depois', () => {
    expect(aberturaDaTemporada(new Date('2026-12-31T23:59:59Z'))?.src).toContain('preludio-en');
    expect(aberturaDaTemporada(new Date('2027-01-01T00:00:00Z'))).toBeNull();
  });
  it('em português troca a arte', () => {
    localStorage.setItem('soulmon-language', 'pt-BR');
    const t = aberturaDaTemporada(new Date('2026-12-10T12:00:00Z'))!;
    expect(t.alt).toContain('Prelúdio');
    expect(t.src).toContain('preludio-pt');
  });
});
