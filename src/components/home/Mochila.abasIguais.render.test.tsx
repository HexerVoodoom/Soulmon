// @vitest-environment jsdom
/** Files: as três abas têm o MESMO layout (altura fixa, sem ramo por aba) e arrastar não muda o sheet por aba. */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen, act, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { renderWithCss } from '../../test/renderEnv';
import { Mochila } from './Mochila';
import { SPECIAL_ITEMS } from '../../utils/shop';

afterEach(cleanup);
const heart = Object.entries(SPECIAL_ITEMS).find(([, v]) => v.kind === 'heart')?.[0] as string;

function abrir() {
  return renderWithCss(
    <Mochila open onClose={() => {}} foodInventory={{ '🍎': 2, [heart]: 1 }} language="en-US" onUse={() => {}} petTargetRef={{ current: null }} petName="Bito" />,
  );
}

describe('Files: arrasto igual nas 3 abas', () => {
  it('arrastar um MATERIAL recolhe o sheet (.sm3-arrastando), não acende o pet e não usa nada', async () => {
    const onUse = vi.fn(); const onTarget = vi.fn();
    const pet = document.createElement('div');
    pet.getBoundingClientRect = () => ({ left: 100, top: 100, right: 200, bottom: 200, width: 100, height: 100, x: 100, y: 100, toJSON() {} }) as DOMRect;
    renderWithCss(<Mochila open onClose={() => {}} foodInventory={{}} language="en-US" onUse={onUse} onTargetChange={onTarget} petTargetRef={{ current: pet }} petName="Bito" />);
    fireEvent.click(screen.getByRole('tab', { name: /Materials/i }));
    await waitFor(() => expect(document.querySelector('.sm3-material-btn')).not.toBeNull(), { timeout: 5000 });
    const m = document.querySelector<HTMLElement>('.sm3-material-btn')!;
    fireEvent.pointerDown(m, { clientX: 10, clientY: 400, button: 0, pointerType: 'mouse' });
    act(() => { fireEvent.pointerMove(document, { clientX: 150, clientY: 150 }); });
    expect(document.querySelector('.sm3-arrastando')).not.toBeNull();
    expect(document.querySelector('.sm3-fantasma')).not.toBeNull();
    expect(onTarget).not.toHaveBeenCalledWith(true);
    act(() => { fireEvent.pointerUp(document, { clientX: 150, clientY: 150 }); });
    expect(onUse).not.toHaveBeenCalled();
    expect(document.querySelector('.sm3-arrastando')).toBeNull();
  });
});

describe('Files: o arrasto da comida leva o DISQUETE inteiro (regressão S40, 06/12/2026)', () => {
  it('arrastar comida mostra o fantasma com slot de disquete + arte; material e especial NÃO', async () => {
    const pet = document.createElement('div');
    pet.getBoundingClientRect = () => ({ left: 100, top: 100, right: 200, bottom: 200, width: 100, height: 100, x: 100, y: 100, toJSON() {} }) as DOMRect;
    renderWithCss(<Mochila open onClose={() => {}} foodInventory={{ '🍎': 2 }} language="en-US" onUse={() => {}} petTargetRef={{ current: pet }} petName="Bito" />);
    const item = document.querySelector<HTMLElement>('.sm3-item')!;
    fireEvent.pointerDown(item, { clientX: 10, clientY: 400, button: 0, pointerType: 'mouse' });
    act(() => { fireEvent.pointerMove(document, { clientX: 150, clientY: 150 }); });
    const f = document.querySelector('.sm3-fantasma')!;
    expect(f.querySelector('.sm3-item-slot[data-disquete]')).not.toBeNull();
    expect(f.querySelector('.sm3-item-arte img')).not.toBeNull();
    act(() => { fireEvent.pointerUp(document, { clientX: 150, clientY: 150 }); });
    fireEvent.click(screen.getByRole('tab', { name: /Materials/i }));
    await waitFor(() => expect(document.querySelector('.sm3-material-btn')).not.toBeNull(), { timeout: 5000 });
    fireEvent.pointerDown(document.querySelector('.sm3-material-btn')!, { clientX: 10, clientY: 400, button: 0, pointerType: 'mouse' });
    act(() => { fireEvent.pointerMove(document, { clientX: 150, clientY: 150 }); });
    expect(document.querySelector('.sm3-fantasma .sm3-item-slot')).toBeNull();
  });
  it('CSS: o fantasma do disquete tem largura própria (não cabe nos 52px da arte solta)', () => {
    expect((readFileSync('src/index.css', 'utf8') + readFileSync('src/styles/lazy/Mochila.css', 'utf8'))).toMatch(/\.sm3-fantasma\[data-disquete\]\s*\{[^}]*width:\s*72px/);
  });
});

describe('Files: abas iguais', () => {
  it('a classe do modal e do painel é idêntica nas 3 abas', () => {
    abrir();
    const sig = () => {
      const d = screen.getByRole('dialog', { name: 'Files' });
      return `${d.className}|${(d.querySelector('[role=tabpanel]') as HTMLElement).className}`;
    };
    const comida = sig();
    for (const nome of ['Specials', 'Materials']) {
      fireEvent.click(screen.getByRole('tab', { name: new RegExp(nome, 'i') }));
      expect(sig()).toBe(comida);
    }
  });

  it('arrastar em Specials aplica o mesmo estado que em Food (sem ramo por aba)', () => {
    abrir();
    const estado = () => {
      const item = document.querySelector<HTMLElement>('.sm3-item')!;
      fireEvent.pointerDown(item, { clientX: 10, clientY: 400, button: 0, pointerType: 'mouse' });
      act(() => { fireEvent.pointerMove(document, { clientX: 150, clientY: 150 }); });
      const c = document.querySelector('[data-mochila]')!.className;
      act(() => { fireEvent.pointerCancel(document); });
      return c;
    };
    const comida = estado();
    fireEvent.click(screen.getByRole('tab', { name: /Specials/i }));
    expect(estado()).toBe(comida);
  });

  it('CSS: altura fixa no modal Files e nenhuma regra de layout condicionada à aba', () => {
    const css = (readFileSync('src/index.css', 'utf8') + readFileSync('src/styles/lazy/Mochila.css', 'utf8'));
    expect(css).toMatch(/\.sm3-mochila\.sm3-files \{[^}]*\bheight: 72vh/);
    expect(css).not.toMatch(/sm3-(files|mochila)[^{]*(data-aba|aria-controls="sm3-painel|#sm3-painel)/);
  });
});
