// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { pick, setExtraLookup, setTxLanguage, tx } from './i18n';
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
