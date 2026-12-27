// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { M3_EXTRA_TURN_MS, Match3ExtraTurn } from './Match3ExtraTurn';

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('Match3ExtraTurn', () => {
  it('não mostra nada antes da primeira rodada extra', () => {
    render(<Match3ExtraTurn n={0} isPt={false} reduced={false} />);
    expect(document.querySelector('[data-m3-extra]')).toBeNull();
  });

  it('inglês = a arte; some sozinho em 1,1 s; aria-label mantido', () => {
    vi.useFakeTimers();
    render(<Match3ExtraTurn n={1} isPt={false} reduced={false} />);
    const el = document.querySelector('[data-m3-extra]')!;
    expect(el.getAttribute('aria-label')).toBe('Extra turn');
    expect(el.querySelector('img')).not.toBeNull();
    expect(el.className).not.toContain('calmo');
    act(() => { vi.advanceTimersByTime(M3_EXTRA_TURN_MS + 5); });
    expect(document.querySelector('[data-m3-extra]')).toBeNull();
  });

  it('português = a arte em português; movimento reduzido = versão calma', () => {
    render(<Match3ExtraTurn n={2} isPt reduced />);
    const el = document.querySelector('[data-m3-extra]')!;
    expect(el.getAttribute('aria-label')).toBe('Rodada extra');
    expect(el.querySelector('img')!.getAttribute('src')).toContain('extra-turn-pt');
    expect(el.className).toContain('calmo');
  });

  it('inimigo em português: arte própria e "Inimigo" em cima', () => {
    render(<Match3ExtraTurn n={1} isPt reduced={false} enemy />);
    const el = document.querySelector('[data-m3-enemy-extra]')!;
    expect(el.getAttribute('aria-label')).toBe('Rodada extra do inimigo');
    expect(el.textContent).toBe('Inimigo');
    expect(el.querySelector('img')!.getAttribute('src')).toContain('extra-turn-enemy-pt');
  });

  it('inimigo: a mesma faixa com a arte de contorno vermelho e "Enemy" em cima; sem o marcador do jogador', () => {
    render(<Match3ExtraTurn n={1} isPt={false} reduced={false} enemy />);
    const el = document.querySelector('[data-m3-enemy-extra]')!;
    expect(el.getAttribute('aria-label')).toBe('Enemy extra turn');
    expect(el.textContent).toBe('Enemy');
    expect(el.querySelector('img')!.getAttribute('src')).toContain('extra-turn-enemy');
    expect(document.querySelector('[data-m3-extra]')).toBeNull();
  });
});
