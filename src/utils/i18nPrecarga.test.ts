// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { idiomasPrecarregados, precarregarIdioma, trocarIdiomaExtra } from './i18nLoader';
import { setExtraLookup, tx } from './i18n';
import { IDIOMAS, type IdiomaExtra } from './idiomas';

const lista: IdiomaExtra[] = IDIOMAS.map(i => ({ ...i, habilitado: i.codigo === 'es-419' }));
afterEach(() => { setExtraLookup(null); });

describe('precarregarIdioma', () => {
  it('idioma desabilitado (fora do preview) não é pré-carregado', () => {
    precarregarIdioma('ja-JP', lista, false);
    expect(idiomasPrecarregados()).not.toContain('ja-JP');
  });
  it('habilitado carrega uma vez só e a troca reaproveita; não instala nada sozinho', async () => {
    precarregarIdioma('es-419', lista, false);
    precarregarIdioma('es-419', lista, false);
    expect(idiomasPrecarregados().filter(c => c === 'es-419')).toHaveLength(1);
    const antes = tx('Salvar', 'Save');
    expect(antes).toBe('Save');
    expect(await trocarIdiomaExtra('es-419', lista)).toEqual({ ok: true });
    expect(idiomasPrecarregados().filter(c => c === 'es-419')).toHaveLength(1);
  });
  it('falha (sem chunk) não lança e a troca avisa em vez de quebrar', async () => {
    expect(() => precarregarIdioma('xx-YY', [{ codigo: 'xx-YY', nome: 'x', habilitado: true, htmlLang: 'xx' }], false)).not.toThrow();
    expect((await trocarIdiomaExtra('xx-YY')).ok).toBe(false);
  });
});
