import { describe, it, expect } from 'vitest';
import { sanitizeCuidado as servidor } from './_cuidado.js';
import { sanitizeCuidado as cliente } from '../../src/utils/cuidado';

describe('cuidado: paridade cliente × servidor (D-101)', () => {
  it('mesma forma para entrada suja e vazia', () => {
    const casos = [
      { tasks: [{ k: 'amigo', at: 5.7 }, { k: 'x', at: 1 }, { k: 'amigo', at: 9 }, null], pend: -3, dia: 7, vezes: 2.9, mudoAte: 'a' },
      { tasks: [{ k: 'profissional', at: 10 }], pend: 4, dia: 'Mon Dec 08 2026', vezes: 3, mudoAte: 123 },
      null, undefined, [], 'x', {}, { pend: 0 },
    ];
    for (const c of casos) expect(servidor(c)).toEqual(cliente(c));
  });
});
