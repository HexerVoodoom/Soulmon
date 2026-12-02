/**
 * Contrato entre idiomas: todo `src/locales/*.json` do repo passa em `scripts/i18n-validar.mjs`
 * (placeholders, tags, emoji, espaços, "\n" iguais ao inglês; valor nunca vazio). Chave órfã só avisa.
 */
import { describe, expect, it } from 'vitest';
import { errosDaEntrada, validarDicionario, validarRepo } from '../scripts/i18n-validar.mjs';

describe('i18n:validar sobre os dicionários do repo', () => {
  const r = validarRepo();
  it('há dicionário e nenhum erro', () => {
    expect(r.idiomas.length).toBeGreaterThan(0);
    for (const i of r.idiomas) expect(i.erros, i.codigo).toEqual([]);
    expect(r.naoLiterais).toEqual([]);
  });
});

describe('o validador pega o que deve pegar', () => {
  const ok = (k: string, v: string) => expect(errosDaEntrada(k, v)).toEqual([]);
  const ruim = (k: string, v: string, parte: string) => expect(errosDaEntrada(k, v).join('|')).toContain(parte);

  it('aceita tradução fiel, com contexto na chave', () => {
    ok('Hello {name}!', '¡Hola {name}!');
    ok('A little##survey', 'Un poco');
    ok('<b>Go</b> 🔥\n', '<b>Ir</b> 🔥\n');
    ok(' (slower)', ' (más lento)');
  });
  it('recusa cada tipo de defeito', () => {
    ruim('Save', '', 'vazio');
    ruim('Save', '   ', 'vazio');
    ruim('Save', 'Guardar ## x', '##');
    ruim('Hi {name}', 'Hola {nombre}', 'placeholders');
    ruim('Hi {name}', 'Hola', 'placeholders');
    ruim('<b>Go</b>', 'Ir', 'tags');
    ruim('Win 🔥', 'Ganar', 'emoji');
    ruim(' for ', 'por', 'espaço');
    ruim('a\nb', 'a b', 'diferente');
    ruim('Save', 'Guardar\\', 'barra invertida');
    ruim('Save', 1 as unknown as string, 'texto');
  });
  it('arquivo: JSON inválido, código desconhecido e órfã (só aviso)', () => {
    expect(validarDicionario('{', 'es-419').erros[0]).toContain('JSON inválido');
    expect(validarDicionario('{"A":"B"}', 'xx', { codigos: ['es-419'] }).erros[0]).toContain('IDIOMAS');
    const v = validarDicionario('{"Gone":"Ido"}', 'es-419', { codigos: ['es-419'], chaves: { viaTx: new Set(['Save']), todas: new Set(['Save']) } });
    expect(v.erros).toEqual([]);
    expect(v.avisos).toHaveLength(1);
  });
});
