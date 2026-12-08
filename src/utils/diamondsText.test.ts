import { afterEach, describe, expect, it } from 'vitest';
import { diamondsText } from './currencies';
import { setExtraLookup, setTxLanguage } from './i18n';

describe('diamondsText: singular e plural da moeda paga', () => {
  afterEach(() => { setExtraLookup(null); setTxLanguage('pt-BR'); });
  it('pt-BR e en-US', () => {
    setTxLanguage('pt-BR');
    expect(diamondsText(1)).toBe('1 Diamante');
    expect(diamondsText(150)).toBe('150 Diamantes');
    setTxLanguage('en-US');
    expect(diamondsText(1)).toBe('1 Diamond');
    expect(diamondsText(2)).toBe('2 Diamonds');
  });
});
