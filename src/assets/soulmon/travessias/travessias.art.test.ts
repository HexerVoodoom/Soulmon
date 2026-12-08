import { describe, it, expect } from 'vitest';
import { REGIONS } from '../../../data/travessiasCatalog';
import { TRAVESSIA_ICON_ART, travessiaIcon } from './index';

describe('ícones das Travessias — ligação por id do desafio', () => {
  const ids = REGIONS.flatMap(r => r.challenges.map(c => c.id));
  // D-86 (08/12/2026): os 10 novos ainda sem arte caem no glifo da área; fila em docs/ASSETS-A-GERAR.md.
  const SEM_ARTE = ['trv-c-floresta-6', 'trv-c-oceano-6', 'trv-c-deserto-6', 'trv-c-deserto-7', 'trv-c-picos-6',
    'trv-c-pantano-6', 'trv-c-pantano-7', 'trv-c-cavernas-6', 'trv-c-gelo-6', 'trv-c-gelo-7'];
  it('todo desafio do catálogo tem ícone, fora os novos pendentes de arte (incl. trv-c-gelo-2)', () => {
    expect(ids).toHaveLength(45);
    expect(ids.filter(id => !travessiaIcon(id)).sort()).toEqual([...SEM_ARTE].sort());
    expect(travessiaIcon('trv-c-gelo-2')).toBeDefined();
  });
  it('nenhum ícone órfão: toda arte é de um desafio que existe', () => {
    expect(Object.keys(TRAVESSIA_ICON_ART).filter(k => !ids.includes(k))).toEqual([]);
  });
  it('sem arte → undefined (o chamador cai no glifo da área)', () => {
    expect(travessiaIcon('trv-c-nao-existe')).toBeUndefined();
    expect(travessiaIcon(undefined)).toBeUndefined();
  });
});
