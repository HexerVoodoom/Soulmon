// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, act, cleanup, fireEvent } from '@testing-library/react';
import { TelaDoMes, MINIMO_TELA_DO_MES_MS, TETO_TELA_DO_MES_MS } from './TelaDoMes';

// Sem arte no repo hoje: o mês 12 é simulado para provar a troca.
vi.mock('../../utils/loadingSazonal', async original => {
  const m = await original<typeof import('../../utils/loadingSazonal')>();
  const mapa = m.indexarArtes({ 'loading-12.webp': '/loading-12.webp', 'loading-dicas-12.webp': '/loading-dicas-12.webp' });
  return { ...m, arteDoMes: (agora?: Date | number) => m.arteDoMes(agora, mapa) };
});

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-10T12:00:00Z')); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
const passa = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const img = () => document.querySelector('[data-tela-do-mes] .sm2-quadro-seguro > img') as HTMLImageElement;

describe('TelaDoMes — depois do vídeo', () => {
  it('mostra a arte do mês e sai no mínimo de leitura quando já carregou', async () => {
    const onDone = vi.fn();
    render(<TelaDoMes language="pt-BR" onDone={onDone} />);
    expect(img().getAttribute('src')).toContain('loading-12');
    fireEvent.load(img());
    await passa(MINIMO_TELA_DO_MES_MS - 10);
    expect(onDone).not.toHaveBeenCalled();
    await passa(20);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('arte ainda carregando: espera, e o teto não deixa prender', async () => {
    const onDone = vi.fn();
    render(<TelaDoMes language="pt-BR" onDone={onDone} />);
    await passa(MINIMO_TELA_DO_MES_MS + 200);
    expect(onDone).not.toHaveBeenCalled();
    await passa(TETO_TELA_DO_MES_MS);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('offline: cai no quadro da marca e segue no mínimo', async () => {
    const onDone = vi.fn();
    render(<TelaDoMes language="en-US" onDone={onDone} />);
    fireEvent.error(img());
    expect(img().getAttribute('src')).toContain('intro-poster');
    fireEvent.load(img());
    await passa(MINIMO_TELA_DO_MES_MS);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('mês sem arte: quadro da marca; barra de carregamento rotulada', () => {
    vi.setSystemTime(new Date('2027-02-10T12:00:00Z'));
    render(<TelaDoMes language="pt-BR" onDone={() => {}} />);
    expect(img().getAttribute('src')).toContain('intro-poster');
    expect(document.querySelector('[role="progressbar"]')!.getAttribute('aria-label')).toBe('Carregando');
  });
});
