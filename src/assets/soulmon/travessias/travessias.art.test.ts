import { describe, it, expect } from 'vitest';
import { REGIONS } from '../../../data/travessiasCatalog';
import { TRAVESSIA_ICON_ART, travessiaIcon } from './index';

describe('ícones das Travessias — ligação por id do desafio', () => {
  const ids = REGIONS.flatMap(r => r.challenges.map(c => c.id));
  // D-86: as 14 propostas -4/-5 nasceram sem arte (cai no glifo da área); sai daqui quando o PNG entrar.
  const ARTE_PENDENTE = ['floresta', 'oceano', 'deserto', 'picos', 'pantano', 'cavernas', 'gelo'].flatMap(r => [`trv-c-${r}-4`, `trv-c-${r}-5`]);
  it('todo desafio do catálogo tem ícone, fora a arte pendente do D-86 (incl. trv-c-gelo-2)', () => {
    expect(ids).toHaveLength(35);
    expect(ids.filter(id => !travessiaIcon(id) && !ARTE_PENDENTE.includes(id))).toEqual([]);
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
