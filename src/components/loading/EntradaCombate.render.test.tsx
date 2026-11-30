// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import { lazy, useEffect, type ReactElement } from 'react';
import { EntradaCombate } from './EntradaCombate';
import { MINIMO_LOADING_MS } from '../../utils/loadingMinimo';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
const tela = () => document.querySelector('[data-loading-combate]');
const passa = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

describe('EntradaCombate', () => {
  it('aparece na hora, segura 2 s com carga rápida e só então monta; remontar dentro não a traz de volta', async () => {
    const montou = vi.fn();
    const carregar = vi.fn(() => Promise.resolve());
    function Jogo() { useEffect(() => { montou(); }, []); return <p>jogo</p>; }
    const ui = (k: string) => <EntradaCombate tela="arena" language="pt-BR" carregar={carregar}><Jogo key={k} /></EntradaCombate>;
    const r = render(ui('a'));
    expect(tela()?.getAttribute('data-loading-combate')).toBe('arena');
    expect(tela()!.querySelector('img')!.getAttribute('src')).toContain('loading-arena');
    expect(carregar).toHaveBeenCalledTimes(1);
    await passa(MINIMO_LOADING_MS - 1);
    expect(montou).not.toHaveBeenCalled();
    expect(tela()).not.toBeNull();
    await passa(1);
    expect(screen.getByText('jogo')).toBeTruthy();
    expect(tela()).toBeNull();
    r.rerender(ui('b'));
    expect(tela()).toBeNull();
  });

  it('carga mais longa que 2 s: sai quando termina, sem somar', async () => {
    let chegou: Promise<{ default: () => ReactElement }> | undefined;
    const carregar = () => (chegou ??= new Promise(res => setTimeout(() => res({ default: () => <p>jogo</p> }), 5000)));
    const Jogo = lazy(carregar);
    render(<EntradaCombate tela="masmorra" language="en-US" carregar={carregar}><Jogo /></EntradaCombate>);
    await passa(4999);
    expect(tela()).not.toBeNull();
    await passa(400); // folga do React ao revelar uma fronteira suspensa
    expect(screen.getByText('jogo')).toBeTruthy();
    expect(tela()).toBeNull();
  });
});
