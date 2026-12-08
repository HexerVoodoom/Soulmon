import { describe, it, expect } from 'vitest';
import { codigosDaPlanilha } from '../scripts/codigos-criador.mjs';

describe('codigosDaPlanilha (D-102)', () => {
  it('pega código e nome da tabela, pula o exemplo e repetidos', () => {
    const md = '| Contato | Código |\n|---|---|\n| ex.: Nookrium | SOULMON-NOOKRIUM |\n| Canal Um | soulmon-canalum |\n| Canal Um de novo | SOULMON-CANALUM |\nCanal Dois,SOULMON-DOIS';
    expect(codigosDaPlanilha(md)).toEqual([{ codigo: 'SOULMON-CANALUM', nome: 'Canal Um' }, { codigo: 'SOULMON-DOIS', nome: 'Canal Dois' }]);
  });
});
