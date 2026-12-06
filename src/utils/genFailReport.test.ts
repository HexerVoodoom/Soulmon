import { describe, it, expect } from 'vitest';
import { corpoDoRelato } from './genFailReport';
import { sanitizeGenFail } from '../../functions/api/_genFail.js';

describe('relato de falha de geração (paridade cliente/servidor)', () => {
  it('o corpo que o cliente monta passa na allowlist do servidor', () => {
    for (const forma of ['mega-power@fire', 'ultimate-harmony', 'champion-benevolence@water', 'ultra', 'rookie']) {
      const corpo = corpoDoRelato(forma, 'error', 2);
      expect(corpo, forma).not.toBeNull();
      expect(sanitizeGenFail({ id: 'abcdef0123456789', ...corpo }), forma).not.toBeNull();
    }
  });
  it('forma sem estágio reconhecível não vira relato', () => {
    expect(corpoDoRelato('???', 'error', 2)).toBeNull();
  });
  it('não leva nada além de metadado', () => {
    expect(Object.keys(corpoDoRelato('mega-power', 'offline', 3)!).sort()).toEqual(['estagio', 'falhas', 'forma', 'plataforma', 'tipo', 'versaoApp']);
  });
});
