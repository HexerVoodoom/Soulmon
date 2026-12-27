// @vitest-environment jsdom
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { VescaPocaoCoach } from './VescaCoach';
import { Mochila } from '../home/Mochila';
import { ConfirmDialog } from '../ConfirmDialog';

afterEach(() => { cleanup(); document.body.innerHTML = ''; });
const q = (s: string) => document.querySelector<HTMLElement>(s);
const texto = () => q('[data-coach-texto]')!.textContent;

describe('VescaPocaoCoach', () => {
  it('percorre Files → Especiais → a poção → Usar → Dar a poção na Mochila e na confirmação REAIS, e acaba', () => {
    const onUse = vi.fn(), onFim = vi.fn(), onConfirm = vi.fn();
    const tela = (aberta: boolean, confirma: boolean) => (
      <>
        <button data-cuidado="mochila" />
        <Mochila open={aberta} onClose={() => {}} foodInventory={{ '🍎': 2, 'potion:fogo': 1 }} language="en-US" onUse={onUse} petTargetRef={createRef()} />
        <ConfirmDialog isOpen={confirma} centered language="en-US" title="t" message="m" confirmLabel="Give potion" onClose={() => {}} onConfirm={onConfirm} />
        <VescaPocaoCoach pocao="potion:fogo" language="en-US" onFim={onFim} />
      </>
    );
    const r = render(tela(false, false));
    expect(q('[data-coach-balao]')!.getAttribute('aria-label')).toBe('Vesca');
    expect(texto()).toMatch(/You got an element potion/);
    fireEvent.click(q('[data-coach-continuar]')!);
    expect(texto()).toBe('Open Files.');
    fireEvent.click(q('[data-cuidado="mochila"]')!);
    r.rerender(tela(true, false));
    // a poção mora em Especiais; a Mochila abre em Comida e chips
    expect(q('[data-item="potion:fogo"]')).toBeNull();
    expect(texto()).toMatch(/select the potion and tap Use/);
    fireEvent.click(q('#sm3-aba-especiais')!);
    expect(texto()).toMatch(/select the potion and tap Use/);
    fireEvent.click(q('[data-item="potion:fogo"]')!);
    expect(texto()).toMatch(/select the potion and tap Use/);
    fireEvent.click(q('[data-mochila-usar] > button')!);
    expect(onUse).toHaveBeenCalledWith('potion:fogo');
    r.rerender(tela(false, true));
    expect(texto()).toMatch(/Tap Give potion/);
    expect(onFim).not.toHaveBeenCalled();
    fireEvent.click(q('[data-confirmar]')!);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onFim).toHaveBeenCalledTimes(1);
  });

  it('Pular encerra', () => {
    const onFim = vi.fn();
    render(<VescaPocaoCoach pocao="potion:fogo" language="en-US" onFim={onFim} />);
    fireEvent.click(q('[data-coach-pular]')!);
    expect(onFim).toHaveBeenCalledTimes(1);
  });
});
