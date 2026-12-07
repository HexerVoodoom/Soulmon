// @vitest-environment jsdom
/**
 * D-11 (07/12/2026): a confirmação de uso da poção é POP-UP CENTRAL (dono 06/12; `docs/design/POCAO-ELEMENTAL-CENA.md`),
 * não o sheet que sobe de baixo. Título nomeia o elemento; Cancelar não confirma.
 */
import { describe, it, expect, vi } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { ConfirmDialog } from './ConfirmDialog';
import { potionConfirmTitle, potionConfirmText } from '../utils/potionForm';

const abrir = (centered: boolean) => {
  const onClose = vi.fn(); const onConfirm = vi.fn();
  renderWithCss(<ConfirmDialog isOpen centered={centered} language="pt-BR" title={potionConfirmTitle(true, 'Fogo')}
    message={potionConfirmText(true)} confirmLabel="Dar a poção" onClose={onClose} onConfirm={onConfirm} />);
  return { onClose, onConfirm, dlg: document.querySelector('[role="dialog"]') as HTMLElement };
};

describe('confirmação da poção: pop-up central', () => {
  it('centered abre no centro, com o elemento no título', () => {
    const { dlg } = abrir(true);
    expect(dlg.getAttribute('data-placement')).toBe('center');
    expect(dlg.textContent).toContain('Dar a poção de Fogo?');
  });

  it('sem centered continua sheet de baixo (outros call-sites intactos)', () => {
    expect(abrir(false).dlg.getAttribute('data-placement')).not.toBe('center');
  });

  it('Cancelar fecha sem confirmar; "Dar a poção" confirma', () => {
    const { onClose, onConfirm } = abrir(true);
    fireEvent.click([...document.querySelectorAll('button')].find(b => b.textContent === 'Cancelar')!);
    expect(onClose).toHaveBeenCalledOnce(); expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.click([...document.querySelectorAll('button')].find(b => b.textContent === 'Dar a poção')!);
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
