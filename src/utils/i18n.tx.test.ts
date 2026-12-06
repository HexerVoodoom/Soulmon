// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { pick, setExtraLookup, setTxLanguage, tx, txPlural } from './i18n';
import { carregarIdiomaExtra } from './i18nLoader';
import { pseudo } from './i18nPseudo';

afterEach(() => { setExtraLookup(null); setTxLanguage('en-US'); delete document.documentElement.dataset.locale; });

describe('tx / pick', () => {
  it('PT e EN saem do código', () => {
    expect(tx('Salvar', 'Save')).toBe('Save');
    setTxLanguage('pt-BR');
    expect(tx('Salvar', 'Save')).toBe('Salvar');
    expect(pick({ namePt: 'Maçã', nameEn: 'Apple' }, 'name')).toBe('Maçã');
    expect(pick({ name: { pt: 'Maçã', en: 'Apple' } }, 'name')).toBe('Maçã');
  });

  it('idioma extra consulta o dicionário (com ctx) e cai no inglês', () => {
    setTxLanguage('pt-BR');
    const dict: Record<string, string> = { Save: 'Guardar', 'Save##rescue': 'Salvar vidas', Apple: 'Manzana' };
    setExtraLookup(key => dict[key]);
    expect(tx('Salvar', 'Save')).toBe('Guardar');
    expect(tx('Salvar', 'Save', 'rescue')).toBe('Salvar vidas');
    expect(tx('Fechar', 'Close')).toBe('Close');
    expect(pick({ namePt: 'Maçã', nameEn: 'Apple' }, 'name')).toBe('Manzana');
  });

  it('pseudo alonga ~30% e preserva {n}', () => {
    const en = 'You have {n} tasks left to complete today';
    expect(pseudo(en)).toContain('{n}');
    expect(pseudo(en).length / en.length).toBeGreaterThanOrEqual(1.2);
    expect(pseudo(en).length / en.length).toBeLessThanOrEqual(1.4);
  });

  it('sem a liberação nada muda; liberada, liga o pseudo; idioma sem arquivo é ignorado', async () => {
    await carregarIdiomaExtra('?locale=en-XA', false);
    expect(tx('Salvar', 'Save')).toBe('Save');
    await carregarIdiomaExtra('?locale=xx', true);
    expect(tx('Salvar', 'Save')).toBe('Save');
    await carregarIdiomaExtra('?locale=en-XA', true);
    expect(tx('Salvar', 'Save')).toBe(pseudo('Save'));
    expect(document.documentElement.dataset.locale).toBe('en-XA');
  });
});

describe('txPlural', () => {
  const pt = { one: '{n} dia', other: '{n} dias' }, en = { one: '{n} day', other: '{n} days' };
  it('PT e EN base iguais ao ternário n === 1 (pt-BR: 0 é "one")', () => {
    for (const n of [1, 2, 5, 11, 21, 100]) {
      expect(txPlural(n, pt, en)).toBe(n === 1 ? en.one : en.other);
      setTxLanguage('pt-BR');
      expect(txPlural(n, pt, en)).toBe(n === 1 ? pt.one : pt.other);
      setTxLanguage('en-US');
    }
    expect(txPlural(0, pt, en)).toBe(en.other);
    setTxLanguage('pt-BR');
    expect(txPlural(0, pt, en)).toBe(pt.one);
  });

  it('ru: one/few/many e {n} formatado', () => {
    document.documentElement.dataset.locale = 'ru';
    const dict: Record<string, string> = {
      '{n} days##plural:one': '{n} день', '{n} days##plural:few': '{n} дня', '{n} days##plural:many': '{n} дней',
    };
    setExtraLookup(k => dict[k]);
    const ru = (n: number) => txPlural(n, pt, en);
    expect([1, 2, 5, 11, 21, 22, 25].map(ru)).toEqual(['1 день', '2 дня', '5 дней', '11 дней', '21 день', '22 дня', '25 дней']);
    expect(ru(1234)).toBe('1\u00a0234 дня');
  });

  it('ctx, plural:other, chave normal e inglês como fallback', () => {
    document.documentElement.dataset.locale = 'ru';
    const dict: Record<string, string> = { '{n} days##x##plural:other': '{n} d (x)', '{n} day': '{n} tag', '{n} days##plural:other': '{n} d' };
    setExtraLookup(k => dict[k]);
    expect(txPlural(5, pt, en, 'x')).toBe('5 d (x)');
    expect(txPlural(1, pt, en)).toBe('1 d'); // plural:other vem antes da chave normal
    delete dict['{n} days##plural:other'];
    expect(txPlural(1, pt, en)).toBe('1 tag');
    setExtraLookup(() => undefined);
    expect(txPlural(1, pt, en)).toBe('1 day');
    expect(txPlural(3, pt, en)).toBe('3 days');
  });
});
