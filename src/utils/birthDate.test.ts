import { describe, expect, it } from 'vitest';
import { formatBirthDate, maskBirthDate, parseBirthDate } from './birthDate';

const hoje = new Date(2026, 10, 29);

describe('data de nascimento por idioma', () => {
  it('a data ambígua 03/04 é 3 de abril em PT e 4 de março em EN', () => {
    expect(parseBirthDate('03/04/1990', 'pt-BR', hoje)).toBe('1990-04-03');
    expect(parseBirthDate('03/04/1990', 'en-US', hoje)).toBe('1990-03-04');
  });
  it('cada idioma recusa a ordem do outro quando ela não existe', () => {
    expect(parseBirthDate('25/12/1990', 'pt-BR', hoje)).toBe('1990-12-25');
    expect(parseBirthDate('25/12/1990', 'en-US', hoje)).toBe('');
    expect(parseBirthDate('12/25/1990', 'en-US', hoje)).toBe('1990-12-25');
    expect(parseBirthDate('12/25/1990', 'pt-BR', hoje)).toBe('');
  });
  it('recusa data inexistente, incompleta e ano fora da faixa', () => {
    expect(parseBirthDate('02/31/1990', 'en-US', hoje)).toBe('');
    expect(parseBirthDate('31/02/1990', 'pt-BR', hoje)).toBe('');
    expect(parseBirthDate('03/04/199', 'en-US', hoje)).toBe('');
    expect(parseBirthDate('03/04/1899', 'en-US', hoje)).toBe('');
    expect(parseBirthDate('03/04/2027', 'en-US', hoje)).toBe('');
  });
  it('o ISO salvo volta no formato do idioma (ida e volta)', () => {
    expect(formatBirthDate('1990-03-04', 'en-US')).toBe('03/04/1990');
    expect(formatBirthDate('1990-03-04', 'pt-BR')).toBe('04/03/1990');
    for (const l of ['pt-BR', 'en-US'] as const) {
      expect(parseBirthDate(formatBirthDate('1990-03-04', l), l, hoje)).toBe('1990-03-04');
    }
    expect(formatBirthDate('', 'en-US')).toBe('');
  });
  it('a máscara é a mesma nos dois idiomas', () => {
    expect(maskBirthDate('03041990')).toBe('03/04/1990');
    expect(maskBirthDate('030')).toBe('03/0');
  });
});
