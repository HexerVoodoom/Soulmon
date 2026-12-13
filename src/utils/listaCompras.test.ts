import { describe, it, expect } from 'vitest';
import { addLista, clearLista, LISTA_MAX_ITEMS, LISTA_MAX_NAME, normalizeLista, removeLista, renameLista, setListaDone, toggleLista } from './listaCompras';

describe('lista de compras (D-134)', () => {
  it('normaliza: lixo cai, nome limpo e cortado, id repetido sai, teto vale', () => {
    expect(normalizeLista(undefined)).toEqual([]);
    expect(normalizeLista([{ id: 'a', name: '  leite   integral ', done: true }, { id: 'a', name: 'x' }, { id: 'B!', name: 'x' }, { id: 'c', name: '  ' }, null, { id: 'd', name: 'z'.repeat(99) }]))
      .toEqual([{ id: 'a', name: 'leite integral', done: true }, { id: 'd', name: 'z'.repeat(LISTA_MAX_NAME), done: false }]);
    expect(normalizeLista(Array.from({ length: 150 }, (_, i) => ({ id: `i${i}`, name: 'x' })))).toHaveLength(LISTA_MAX_ITEMS);
  });
  it('adiciona, edita, marca, desmarca, remove e limpa', () => {
    let l = addLista([], 'pão', 'a');
    l = addLista(l, 'ovos', 'b');
    l = renameLista(l, 'b', 'ovos caipira');
    l = toggleLista(l, 'a');
    expect(l).toEqual([{ id: 'a', name: 'pão', done: true }, { id: 'b', name: 'ovos caipira', done: false }]);
    expect(toggleLista(l, 'a')[0].done).toBe(false);
    expect(removeLista(l, 'a').map(i => i.id)).toEqual(['b']);
    expect(clearLista()).toEqual([]);
  });
  it('setListaDone é idempotente (mesma referência quando já está assim)', () => {
    const l = addLista([], 'pão', 'a');
    expect(setListaDone(l, 'a', false)).toBe(l);
    expect(setListaDone(l, 'zz', true)).toBe(l);
    expect(setListaDone(l, 'a', true)[0].done).toBe(true);
  });
});
