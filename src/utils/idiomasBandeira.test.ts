import { describe, expect, it } from 'vitest';
import { IDIOMAS, bandeiraDoIdioma } from './idiomas';

describe('bandeiraDoIdioma (D-60)', () => {
  it('todo idioma do seletor tem bandeira; PT = Brasil, es-419 = Espanha', () => {
    for (const c of ['en-US', 'pt-BR', ...IDIOMAS.filter(i => i.habilitado).map(i => i.codigo)]) expect(bandeiraDoIdioma(c), c).not.toBe('');
    expect(bandeiraDoIdioma('pt-BR')).toBe('br');
    expect(bandeiraDoIdioma('es-419')).toBe('es');
  });
});
