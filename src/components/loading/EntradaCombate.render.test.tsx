// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import { lazy, useEffect, type ReactElement } from 'react';
import { EntradaCombate } from './EntradaCombate';
import { MINIMO_LOADING_MS, TETO_LOADING_MS } from '../../utils/loadingMinimo';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });
const tela = () => document.querySelector('[data-loading-combate]');
const passa = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const botao = () => document.querySelector<HTMLButtonElement>('[data-continuar]');
const continua = async () => { await act(async () => { botao()!.click(); }); await passa(0); };

describe('EntradaCombate', () => {
  it('aparece na hora, segura o mínimo com carga rápida e só então monta; remontar dentro não a traz de volta', async () => {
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
    await continua();
    expect(screen.getByText('jogo')).toBeTruthy();
    expect(tela()).toBeNull();
    r.rerender(ui('b'));
    expect(tela()).toBeNull();
  });

  it('carga mais longa que o mínimo: sai quando termina, sem somar', async () => {
    let chegou: Promise<{ default: () => ReactElement }> | undefined;
    const carregar = () => (chegou ??= new Promise(res => setTimeout(() => res({ default: () => <p>jogo</p> }), 5000)));
    const Jogo = lazy(carregar);
    render(<EntradaCombate tela="masmorra" language="en-US" carregar={carregar}><Jogo /></EntradaCombate>);
    await passa(4999);
    expect(tela()).not.toBeNull();
    await passa(1);
    await continua();
    await passa(400); // folga do React ao revelar uma fronteira suspensa
    expect(screen.getByText('jogo')).toBeTruthy();
    expect(tela()).toBeNull();
  });

  const ui = (carregar: () => Promise<unknown>) =>
    <EntradaCombate tela="arena" language="pt-BR" carregar={carregar}><img src="/cena.webp" alt="jogo" /></EntradaCombate>;

  it('espera a carga e o decode das imagens do conteúdo antes de sair', async () => {
    let libera!: () => void;
    vi.stubGlobal('Image', class { src = ''; decode() { return this.src === '/cena.webp' ? new Promise<void>(r => { libera = r; }) : Promise.resolve(); } });
    render(ui(() => Promise.resolve()));
    await passa(MINIMO_LOADING_MS);
    await continua();
    await passa(500);
    expect(screen.getByAltText('jogo')).toBeTruthy();
    expect(tela()).not.toBeNull();
    await act(async () => { libera(); });
    await passa(0);
    expect(tela()).toBeNull();
  });

  it('erro (offline) não prende: passa depois do mínimo', async () => {
    vi.stubGlobal('Image', class { src = ''; decode() { return Promise.reject(new Error('offline')); } });
    render(ui(() => Promise.reject(new Error('offline'))));
    await passa(MINIMO_LOADING_MS - 1);
    expect(screen.queryByAltText('jogo')).toBeNull();
    await passa(1);
    await continua();
    expect(tela()).toBeNull();
  });

  it('carga e decode pendurados: segue no teto, sem somar um teto ao outro', async () => {
    vi.stubGlobal('Image', class { src = ''; decode() { return new Promise<void>(() => {}); } });
    render(ui(() => new Promise(() => {})));
    await passa(TETO_LOADING_MS - 1);
    expect(screen.queryByAltText('jogo')).toBeNull();
    await passa(1);
    await passa(0);
    await continua();
    expect(screen.getByAltText('jogo')).toBeTruthy();
    expect(tela()).toBeNull();
  });
});

describe('EntradaCombate: continuar', () => {
  it('nada de botão antes do mínimo ou com carga em curso; pronta: botão e contagem, tocar monta', async () => {
    let chegou!: () => void;
    const carga = new Promise<void>(r => { chegou = r; });
    render(<EntradaCombate tela="arena" language="pt-BR" carregar={() => carga}><p>jogo</p></EntradaCombate>);
    await passa(MINIMO_LOADING_MS + 1000);
    expect(botao()).toBeNull();
    await act(async () => { chegou(); });
    await passa(0);
    expect(botao()!.textContent).toBe('Toque para continuar');
    expect(document.querySelector('[data-conta]')!.textContent).toBe('5');
    expect(screen.queryByText('jogo')).toBeNull();
    await continua();
    expect(screen.getByText('jogo')).toBeTruthy();
    expect(tela()).toBeNull();
  });

  it('sem toque, segue sozinha ao fim da contagem', async () => {
    render(<EntradaCombate tela="arena" language="en-US" carregar={() => Promise.resolve()}><p>jogo</p></EntradaCombate>);
    await passa(MINIMO_LOADING_MS);
    expect(botao()!.textContent).toBe('Tap to continue');
    for (let i = 0; i < 4; i++) await passa(1000);
    expect(document.querySelector('[data-conta]')!.textContent).toBe('1');
    expect(screen.queryByText('jogo')).toBeNull();
    await passa(1000);
    await passa(0);
    expect(screen.getByText('jogo')).toBeTruthy();
    expect(tela()).toBeNull();
  });
});

describe('EntradaCombate: uma arte por situação', () => {
  it.each(['fenda', 'barrage', 'fusion', 'guerra', 'bosque', 'pesadelo'] as const)('%s', (qual) => {
    render(<EntradaCombate tela={qual} language="pt-BR" carregar={() => Promise.resolve()}><p>jogo</p></EntradaCombate>);
    expect(tela()!.querySelector('img')!.getAttribute('src')).toContain(qual === 'pesadelo' ? 'popup-pesadelo' : `loading-${qual}`);
    expect(tela()!.classList.contains('sm2-loading-popup')).toBe(qual === 'pesadelo');
  });
});
