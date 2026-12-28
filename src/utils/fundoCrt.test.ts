// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { fundoCrtLigado, ligarFundoCrt } from './fundoCrt';

describe('filtro de tela anos 90 do fundo', () => {
  beforeEach(() => localStorage.clear());
  it('nasce desligado e guarda a escolha', () => {
    expect(fundoCrtLigado()).toBe(false);
    ligarFundoCrt(true);
    expect(fundoCrtLigado()).toBe(true);
    ligarFundoCrt(false);
    expect(fundoCrtLigado()).toBe(false);
  });
});
