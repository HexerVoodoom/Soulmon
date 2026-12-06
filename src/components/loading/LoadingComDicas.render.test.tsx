// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, act, cleanup, fireEvent } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { setTxLanguage } from '../../utils/i18n';
import { lazy, Suspense, type ReactElement } from 'react';
import { LoadingComDicas, SeguraMinimo, LIMIAR_DICAS_MS, resetarLoadingComDicas } from './LoadingComDicas';
import { MINIMO_LOADING_MS } from '../../utils/loadingMinimo';
import { DICAS } from '../../utils/dicasDeLoading';
import { PresentationSlot, PRESENTATION_COM_LOADING_TIMEOUT_MS } from '../PresentationSlot';

// Sem arte no repo hoje: o mês 12 é simulado para provar a troca.
vi.mock('../../utils/loadingSazonal', async original => {
  const m = await original<typeof import('../../utils/loadingSazonal')>();
  const mapa = m.indexarArtes({ 'loading-12.webp': '/loading-12.webp', 'loading-dicas-12.webp': '/loading-dicas-12.webp' });
  return { ...m, arteDoMes: (agora?: Date | number) => m.arteDoMes(agora, mapa) };
});

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-10T12:00:00Z')); resetarLoadingComDicas(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
const tela = () => document.querySelector('[data-loading-dicas]');
const passa = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

describe('LoadingComDicas — só em carregamento longo', () => {
  it('antes do limiar só o fallback de sempre; carregamento rápido nunca vê dica', () => {
    const r = render(<LoadingComDicas language="pt-BR"><p>rapido</p></LoadingComDicas>);
    passa(LIMIAR_DICAS_MS - 1);
    expect(screen.getByText('rapido')).toBeTruthy();
    expect(tela()).toBeNull();
    r.unmount();
    passa(5000);
    expect(tela()).toBeNull();
  });

  it('passado o limiar: arte do mês, uma dica real, role=status', () => {
    render(<LoadingComDicas language="pt-BR" />);
    passa(LIMIAR_DICAS_MS);
    const t = tela()!;
    expect(t.getAttribute('role')).toBe('status');
    expect(DICAS.some(d => t.textContent!.includes(d.pt))).toBe(true);
    expect(t.querySelector('img')!.getAttribute('src')).toContain('loading-dicas-12');
    expect(t.querySelector('img')!.getAttribute('alt')).toBe('');
  });

  it('em inglês usa o texto EN; arte que falha (offline) some e a dica fica', () => {
    render(<LoadingComDicas language="en-US" />);
    passa(LIMIAR_DICAS_MS);
    fireEvent.error(tela()!.querySelector('.sm2-quadro-seguro > img')!);
    expect(tela()!.querySelector('img')).toBeNull();
    expect(DICAS.some(d => tela()!.textContent!.includes(d.en))).toBe(true);
  });

  it('mês sem arte: sem imagem, com dica', () => {
    vi.setSystemTime(new Date('2027-02-10T12:00:00Z'));
    render(<LoadingComDicas language="pt-BR" />);
    passa(LIMIAR_DICAS_MS);
    expect(tela()).not.toBeNull();
    expect(tela()!.querySelector('img')).toBeNull();
  });

  it('carregamentos emendados (chunk e depois dados) não piscam nem trocam a dica', () => {
    const r = render(<LoadingComDicas key="a" language="pt-BR" />);
    passa(LIMIAR_DICAS_MS);
    const antes = tela()!.textContent;
    r.rerender(<LoadingComDicas key="b" language="pt-BR" />);
    expect(tela()?.textContent).toBe(antes);
  });

  it('uma espera nova, depois de a anterior acabar, conta o limiar do zero', () => {
    const r = render(<LoadingComDicas key="a" language="pt-BR" />);
    passa(LIMIAR_DICAS_MS);
    r.unmount();
    passa(2000);
    render(<LoadingComDicas language="pt-BR" />);
    expect(tela()).toBeNull();
  });
});

describe('mínimo de 2 s na tela (dono, 30/11/2026)', () => {
  const passaAsync = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
  const montar = (chegaEm: number) => {
    setTxLanguage('pt-BR'); // o idioma está no fallback, fora do alcance do render
    const Conteudo = lazy(() => new Promise<{ default: () => ReactElement }>(r => setTimeout(() => r({ default: () => <p>pronto</p> }), chegaEm)));
    render(<Suspense fallback={<LoadingComDicas language="pt-BR" />}><Conteudo /><SeguraMinimo /></Suspense>);
  };

  const botao = () => document.querySelector<HTMLButtonElement>('[data-continuar]');

  it('chegou logo depois de a tela aparecer: mínimo, depois o botão; tocar mostra o conteúdo', async () => {
    montar(LIMIAR_DICAS_MS + 100);
    await passaAsync(LIMIAR_DICAS_MS);
    await passaAsync(MINIMO_LOADING_MS - 50);
    expect(botao()).toBeNull();
    expect(screen.queryByText('pronto')).toBeNull();
    await passaAsync(100);
    expect(botao()!.textContent).toBe('Toque para continuar');
    expect(screen.queryByText('pronto')).toBeNull();
    await act(async () => { botao()!.click(); });
    await passaAsync(600);
    expect(screen.getByText('pronto')).toBeTruthy();
    expect(tela()).toBeNull();
  });

  it('carga mais longa que o mínimo: o botão vem quando termina e a contagem segue sozinha', async () => {
    montar(6000);
    await passaAsync(LIMIAR_DICAS_MS);
    await passaAsync(4000);
    expect(botao()).toBeNull();
    await passaAsync(3000);
    await passaAsync(100); // o React do teste só desenha no fim de cada act
    await passaAsync(100);
    expect(botao()).not.toBeNull();
    for (let i = 0; i < 6; i++) await passaAsync(1000);
    expect(screen.getByText('pronto')).toBeTruthy();
    expect(tela()).toBeNull();
  });

  it('tela fechada antes do continuar: a espera seguinte não herda o botão velho', async () => {
    montar(LIMIAR_DICAS_MS + 100);
    await passaAsync(LIMIAR_DICAS_MS);
    await passaAsync(MINIMO_LOADING_MS + 100);
    await passaAsync(100);
    await passaAsync(100);
    expect(botao()).not.toBeNull();
    cleanup();
    await passaAsync(1000);
    montar(8000);
    await passaAsync(LIMIAR_DICAS_MS);
    expect(tela()).not.toBeNull();
    expect(botao()).toBeNull();
  });

  it('carga de 12 s: o vigia da fila não descarta o item (nem durante a contagem)', async () => {
    const falhou = vi.fn();
    const Conteudo = lazy(() => new Promise<{ default: () => ReactElement }>(r => setTimeout(() => r({ default: () => <p>pronto</p> }), 12000)));
    render(<PresentationSlot id="nightmare" timeoutMs={PRESENTATION_COM_LOADING_TIMEOUT_MS} onFail={falhou} fallback={<LoadingComDicas language="pt-BR" />}><Conteudo /><SeguraMinimo /></PresentationSlot>);
    for (let i = 0; i < 44; i++) await passaAsync(500);
    expect(falhou).not.toHaveBeenCalled();
    expect(screen.getByText('pronto')).toBeTruthy();
  });

  it('carga rápida não vê tela nem espera', async () => {
    montar(100);
    await passaAsync(LIMIAR_DICAS_MS - 50);
    expect(screen.getByText('pronto')).toBeTruthy();
  });
});
