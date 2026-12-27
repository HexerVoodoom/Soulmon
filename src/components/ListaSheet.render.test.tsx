// @vitest-environment jsdom
/** D-134: a Lista no jogo: só nome; adiciona, edita, marca (risca), remove e limpa mesmo com itens salvos. */
import { describe, it, expect, afterEach } from 'vitest';
import { useState } from 'react';
import { fireEvent, cleanup } from '@testing-library/react';
import { render } from '../test/renderTx';
import { ListaSheet } from './ListaSheet';
import type { ListaItem } from '../utils/listaCompras';

afterEach(cleanup);

function Host({ inicial = [] as ListaItem[] }) {
  const [lista, setLista] = useState(inicial);
  return <ListaSheet language="pt-BR" lista={lista} onChange={f => setLista(f)} onClose={() => {}} />;
}
const q = (sel: string) => document.querySelector(sel) as HTMLElement;

describe('ListaSheet', () => {
  it('sem categoria nem horário: só o campo de nome e Adicionar; adiciona e limpa o campo', () => {
    render(<Host />);
    expect(document.querySelectorAll('input[type="text"], input:not([type])')).toHaveLength(1);
    expect(q('[data-lista-add]').hasAttribute('disabled')).toBe(true);
    fireEvent.change(q('[data-lista-novo]'), { target: { value: 'leite' } });
    fireEvent.click(q('[data-lista-add]'));
    expect(document.querySelectorAll('[data-lista-item]')).toHaveLength(1);
    expect((q('[data-lista-novo]') as HTMLInputElement).value).toBe('');
  });
  it('mesma moldura e papel da agenda (capa do caderno)', () => {
    render(<Host />);
    expect(q('[role="dialog"]').className).toContain('sm2-capa');
    expect(q('.sm2-caderno [data-lista]')).toBeTruthy();
    expect(q('[data-caderno-espiral]')).toBeTruthy();
  });
  it('marcar risca, desmarcar tira o risco', () => {
    render(<Host inicial={[{ id: 'a', name: 'Leite', done: false }]} />);
    const cb = () => q('[data-lista-item="a"] input[type="checkbox"]') as HTMLInputElement;
    fireEvent.click(cb());
    expect((q('[data-lista-item="a"] > div') as HTMLElement).style.textDecoration).toBe('line-through');
    fireEvent.click(cb());
    expect((q('[data-lista-item="a"] > div') as HTMLElement).style.textDecoration).toBe('');
  });
  it('edita o nome de item já salvo, remove e limpa tudo (com confirmação)', () => {
    render(<Host inicial={[{ id: 'a', name: 'Leite', done: false }, { id: 'b', name: 'Pão', done: true }]} />);
    fireEvent.click(q('[data-lista-editar="a"]'));
    fireEvent.change(document.querySelector('[data-lista-item="a"] input') as HTMLElement, { target: { value: 'Leite integral' } });
    fireEvent.click(q('[data-lista-salvar]'));
    expect(q('[data-lista-item="a"]').textContent).toContain('Leite integral');
    fireEvent.click(q('[data-lista-remover="b"]'));
    expect(document.querySelectorAll('[data-lista-item]')).toHaveLength(1);
    fireEvent.click(q('[data-lista-limpar]'));
    expect(document.querySelectorAll('[data-lista-item]')).toHaveLength(1); // ainda pede confirmação
    fireEvent.click(q('[data-lista-limpar-sim]'));
    expect(document.querySelectorAll('[data-lista-item]')).toHaveLength(0);
    expect(q('[data-lista-vazia]')).toBeTruthy();
  });
});
