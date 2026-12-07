// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setExtraLookup, setTxLanguage, tx, pick } from './i18n';
import { carregarIdiomaExtra } from './i18nLoader';
import { IDIOMAS, idiomasHabilitados, sugerirIdioma, type IdiomaExtra } from './idiomas';
import es from '../locales/es-419.json';

const lista: IdiomaExtra[] = IDIOMAS.map(i => ({ ...i, habilitado: i.codigo === 'es-419' }));
const LIGADOS = ['es-419', 'ja-JP', 'zh-Hans', 'zh-Hant', 'ru'];
const desligados: IdiomaExtra[] = IDIOMAS.map(i => ({ ...i, habilitado: false }));

beforeEach(() => { localStorage.clear(); setExtraLookup(null); delete document.documentElement.dataset.locale; });
afterEach(() => { setExtraLookup(null); setTxLanguage('en-US'); vi.restoreAllMocks(); });

describe('registro de idiomas', () => {
  it('em produção es-419, ja, zh-Hans, zh-Hant e ru ligados; es-419 chama Español', () => {
    expect(IDIOMAS.filter(i => i.habilitado).map(i => i.codigo)).toEqual(LIGADOS);
    expect(idiomasHabilitados().map(i => i.codigo)).toEqual(LIGADOS);
    expect(IDIOMAS.find(i => i.codigo === 'es-419')).toMatchObject({ nome: 'Español', htmlLang: 'es-419' });
    expect(IDIOMAS.map(i => i.codigo)).toEqual(['es-419', 'ja-JP', 'zh-Hans', 'zh-Hant', 'ru', 'fr-FR', 'ko-KR', 'de-DE']);
  });
  it('dicionário es-419: pelo menos 2195 chaves, nenhum valor vazio', () => {
    const v = Object.values(es as Record<string, unknown>);
    expect(v.length).toBeGreaterThanOrEqual(2195);
    expect(v.filter(x => typeof x !== 'string' || !x.trim())).toEqual([]);
  });
  it('detecção só sugere habilitado e nunca a quem já escolheu', () => {
    expect(sugerirIdioma(['es-MX', 'en'], idiomasHabilitados(), null)?.codigo).toBe('es-419');
    expect(sugerirIdioma(['es-MX', 'en'], idiomasHabilitados('es-419'), null)?.codigo).toBe('es-419');
    expect(sugerirIdioma(['es-MX'], idiomasHabilitados('es-419'), 'es-419')).toBeNull();
    expect(sugerirIdioma(['pt-BR'], idiomasHabilitados('es-419'), null)).toBeNull();
  });
});

describe('carregarIdiomaExtra', () => {
  it('sem extra escolhido/forçado: PT e EN idênticos aos de hoje', async () => {
    await carregarIdiomaExtra('', false, null, lista);
    setTxLanguage('pt-BR'); expect(tx('Salvar', 'Save')).toBe('Salvar');
    setTxLanguage('en-US'); expect(tx('Salvar', 'Save')).toBe('Save');
    expect(pick({ namePt: 'Maçã', nameEn: 'Apple' }, 'name')).toBe('Apple');
    expect(document.documentElement.dataset.locale).toBeUndefined();
  });
  it('escolha de idioma desabilitado é ignorada (produção)', async () => {
    await carregarIdiomaExtra('', false, 'es-419', desligados);
    expect(tx('Salvar', 'Save')).toBe('Save');
  });
  it('habilitado e escolhido: instala dicionário, lang e dataset; chave ausente cai no EN', async () => {
    await carregarIdiomaExtra('', false, 'es-419', lista);
    const [en, trad] = Object.entries(es as Record<string, string>).find(([k]) => !k.includes('##'))!;
    expect(tx('pt', en)).toBe(trad);
    expect(tx('Salvar', 'Texto que nao existe no dicionario')).toBe('Texto que nao existe no dicionario');
    expect(document.documentElement.dataset.locale).toBe('es-419');
    expect(document.documentElement.lang).toBe('es-419');
  });
  it('valor vazio/ausente nunca vira undefined ou chave crua', async () => {
    setExtraLookup(k => ({ Save: '', 'Open##x': undefined as unknown as string })[k]);
    expect(tx('Salvar', 'Save')).toBe('Save');
    expect(tx('Abrir', 'Open', 'x')).toBe('Open');
  });
  it('idioma sem dicionário (import indefinido) ou pseudo segue sem aviso e em EN', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await carregarIdiomaExtra('?locale=en-XA', true, null, lista); // pseudo ok
    setExtraLookup(null);
    await carregarIdiomaExtra('?locale=inexistente', true, null, lista);
    expect(tx('Salvar', 'Save')).toBe('Save');
    expect(warn).not.toHaveBeenCalled();
  });
  it('?locale força idioma desabilitado só quando liberado', async () => {
    await carregarIdiomaExtra('?locale=es-419', false, null, desligados);
    expect(document.documentElement.dataset.locale).toBeUndefined();
    await carregarIdiomaExtra('?locale=es-419', true, null, desligados);
    expect(document.documentElement.dataset.locale).toBe('es-419');
  });
});

describe('idiomaEfetivo', () => {
  it('sem extra: PT e EN como hoje; com extra: EN; voltar ao base restaura', async () => {
    const { idiomaEfetivo } = await import('./idiomas');
    expect(idiomaEfetivo('pt-BR', null)).toBe('pt-BR');
    expect(idiomaEfetivo('en-US', undefined)).toBe('en-US');
    expect(idiomaEfetivo('pt-BR', 'es-419')).toBe('en-US');
    expect(idiomaEfetivo('pt-BR', undefined)).toBe('pt-BR');
  });
  it('com extra ativo: tx() = dicionário || EN, nunca PT', async () => {
    const { tx, setTxLanguage, setExtraLookup } = await import('./i18n');
    setTxLanguage('en-US'); setExtraLookup(k => (k === 'Hi' ? 'Hola' : undefined));
    expect(tx('Oi', 'Hi')).toBe('Hola'); expect(tx('Tchau', 'Bye')).toBe('Bye');
    setExtraLookup(null); setTxLanguage('pt-BR'); expect(tx('Oi', 'Hi')).toBe('Oi'); setTxLanguage('en-US');
  });
});
