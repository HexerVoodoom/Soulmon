// @vitest-environment jsdom
/** D-144: tocar na thumbnail de qualquer forma desbloqueada abre a imagem grande; forma oculta (???) não abre. */
import { describe, it, expect, afterEach } from 'vitest';
import { fireEvent, cleanup } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { FormasAlternativasSheet } from './FormasAlternativasSheet';

afterEach(cleanup);
const base = {
  isPt: false, formId: 'ultimate-power', nomeDaForma: 'DoomNyktatel',
  itens: [{ elemento: '__atual', sprite: 'data:image/png;base64,AAA' }, { elemento: 'sabbat', sprite: 'data:image/png;base64,BBB' }],
  formasAlt: { 'ultimate-power': ['sabbat'] }, equipada: undefined, onEquip: () => {}, onClose: () => {},
};

describe('FormasAlternativasSheet: imagem grande', () => {
  it('toca na original e na alternativa e abre o pop-up com a arte; fechar volta à lista', () => {
    const { container, getByTestId, queryByTestId } = render(<FormasAlternativasSheet {...base} />);
    const thumbs = (id: string) => container.querySelector(`[data-testid="sm-forma-alt-${id}"] button`) as HTMLElement;
    fireEvent.click(thumbs('sabbat'));
    expect((getByTestId('sm-forma-zoom') as HTMLImageElement).src).toBe('data:image/png;base64,BBB');
    fireEvent.click(container.ownerDocument.querySelector('[aria-label="Close"]')!);
    expect(queryByTestId('sm-forma-zoom')).toBeNull();
    fireEvent.click(thumbs('__atual'));
    expect((getByTestId('sm-forma-zoom') as HTMLImageElement).src).toBe('data:image/png;base64,AAA');
  });
  it('forma oculta (???) não abre nada', () => {
    const { getAllByTestId, queryByTestId } = render(<FormasAlternativasSheet {...base} />);
    const oculta = getAllByTestId('sm-forma-alt-oculta')[0];
    expect(oculta.querySelector('button')).toBeNull();
    expect(queryByTestId('sm-forma-zoom')).toBeNull();
  });
});
