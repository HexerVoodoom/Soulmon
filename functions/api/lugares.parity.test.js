/** Além dos Portões (§ALEM-DOS-PORTOES): datas dos lugares (servidor × embutido), `/api/config` e janela das cartas. */
import { describe, it, expect } from 'vitest';
import { LUGARES_ABERTURA } from './_lugares.js';
import { CARTAS_GLOBAIS, cartasGlobaisAtivas } from './_cartasGlobais.js';
import { onRequestGet } from './config.js';
import { LUGARES } from '../../src/utils/lugares.ts';

const cartasEm = (iso) => cartasGlobaisAtivas(Date.parse(iso)).map((c) => c.mid).filter((m) => m.startsWith('global:lugar-'));

describe('lugares: cliente e servidor', () => {
  it('mesmos lugares e mesmas datas; `/api/config` publica a tabela', async () => {
    expect(Object.fromEntries(LUGARES.map((l) => [l.id, l.abre]))).toEqual(LUGARES_ABERTURA);
    expect((await (await onRequestGet({ env: {} })).json()).lugares).toEqual(LUGARES_ABERTURA);
  });
  it('cada carta segue a data do lugar; a do lugar sem data fica pronta e desligada', () => {
    const cartas = CARTAS_GLOBAIS.filter((g) => g.id.startsWith('lugar-'));
    expect(cartas).toHaveLength(LUGARES.length);
    expect(cartas.map((c) => c.ativa)).toEqual(Object.values(LUGARES_ABERTURA).map((d) => d !== null));
    expect(cartasEm('2027-01-01T02:59:59Z')).toEqual([]);
    expect(cartasEm('2027-01-01T03:00:00Z')).toEqual(['global:lugar-mar-suspenso-2027-01']);
    expect(cartasEm('2027-01-15T03:00:00Z')).toHaveLength(2);
    expect(cartasEm('2027-03-01T03:00:00Z')).toEqual([]);
  });
});
