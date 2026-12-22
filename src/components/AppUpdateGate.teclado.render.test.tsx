// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { fireEvent, cleanup, render } from '@testing-library/react';
import { UpdateBlockScreen } from './AppUpdateGate';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('UpdateBlockScreen: teclado (U-03)', () => {
  it('foco inicial no botão, Tab preso e Esc não dispara a atualização', () => {
    const onUpdate = vi.fn();
    vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList);
    render(<UpdateBlockScreen onUpdate={onUpdate} />);
    const btn = document.querySelector('[data-app-update-ok]') as HTMLButtonElement;
    expect(document.activeElement).toBe(btn);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onUpdate).not.toHaveBeenCalled();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(btn);
  });
});
