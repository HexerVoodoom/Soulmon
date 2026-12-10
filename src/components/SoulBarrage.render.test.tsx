// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { render } from '../test/renderTx';
import { SoulBarrage } from './SoulBarrage';

describe('SoulBarrage (render)', () => {
  it('abre muda, com o canvas e o botão de começar, em EN e PT', () => {
    const { container, unmount } = render(<SoulBarrage evolutionStage="rookie" language="en-US" onEarnPoints={() => {}} onExit={() => {}} />);
    expect(container.querySelector('[data-barrage-canvas]')).not.toBeNull();
    expect(screen.getByText('Start')).toBeTruthy();
    expect(container.querySelector('audio')).toBeNull();
    unmount();
    render(<SoulBarrage evolutionStage="rookie" language="pt-BR" onEarnPoints={() => {}} onExit={() => {}} />);
    expect(screen.getByText('Começar')).toBeTruthy();
  });
  it('Especial: nasce desabilitado, mostrando a carga (rótulo e %), em PT e EN', () => {
    for (const [language, label] of [['pt-BR', 'Especial carregando 0%'], ['en-US', 'Special charging 0%']] as const) {
      const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(new Proxy({}, { get: () => () => {}, set: () => true }) as unknown as CanvasRenderingContext2D);
      const { container, unmount } = render(<SoulBarrage evolutionStage="rookie" language={language} onEarnPoints={() => {}} onExit={() => {}} />);
      fireEvent.click(container.querySelector('[data-barrage-start]') as HTMLElement);
      const btn = container.querySelector('[data-barrage-special]') as HTMLButtonElement;
      expect(btn.disabled).toBe(true);
      expect(btn.getAttribute('aria-label')).toBe(label);
      expect(btn.textContent).toContain('0%');
      unmount();
      spy.mockRestore();
    }
  });
});
