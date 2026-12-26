// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { FormasAlternativasSheet } from './FormasAlternativasSheet';

afterEach(cleanup);
const base = {
  isPt: true, formId: 'ultimate-power', nomeDaForma: 'Poder',
  itens: [{ elemento: 'fogo' }, { elemento: 'sabbat' }],
  formasAlt: { 'ultimate-power': ['fogo', 'sabbat'] }, equipada: 'fogo', onEquip: () => {}, onClose: () => {},
};

describe('FormasAlternativasSheet: forma de OUTRA linha (mesmo nível)', () => {
  it('fora da forma atual o botão é "Trocar forma" e nenhuma variante aparece como EQUIPADA', () => {
    const { getAllByRole, queryByRole } = render(<FormasAlternativasSheet {...base} ehAtual={false} />);
    expect(getAllByRole('button', { name: 'Trocar forma' })).toHaveLength(2);
    expect(queryByRole('img', { name: 'EQUIPADA' })).toBeNull();
  });
  it('na forma atual segue "Equipar" / EQUIPADA', () => {
    const { getAllByRole, getByRole } = render(<FormasAlternativasSheet {...base} />);
    expect(getAllByRole('button', { name: 'Equipar' })).toHaveLength(1);
    expect(getByRole('img', { name: 'EQUIPADA' }).closest('button')).toBeNull();
  });
  it('trocar/equipar é um ícone de 44 na mesma linha, descrito pelo nome da variante; degenerar segue com texto', () => {
    const { getAllByRole, getByTestId, rerender, getAllByText } = render(<FormasAlternativasSheet {...base} ehAtual={false} />);
    const b = getAllByRole('button', { name: 'Trocar forma' })[0];
    expect(b.textContent).toBe('');
    expect([b.style.width, b.style.height]).toEqual(['44px', '44px']);
    const linha = getByTestId('sm-forma-alt-fogo');
    expect(b.parentElement).toBe(linha);
    expect(linha.style.flexWrap).not.toBe('wrap');
    expect(document.getElementById(b.getAttribute('aria-describedby')!)?.textContent).toMatch(/^Poder ./);
    rerender(<FormasAlternativasSheet {...base} modo="degenerar" />);
    expect(getAllByText('Degenerar')).toHaveLength(2);
  });
});
