// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { fundoHdrLigado, ligarFundoHdr } from './fundoHdr';

describe('filtro HDR do fundo', () => {
  beforeEach(() => localStorage.clear());
  it('nasce desligado e guarda a escolha', () => {
    expect(fundoHdrLigado()).toBe(false);
    ligarFundoHdr(true);
    expect(fundoHdrLigado()).toBe(true);
    ligarFundoHdr(false);
    expect(fundoHdrLigado()).toBe(false);
  });
});
