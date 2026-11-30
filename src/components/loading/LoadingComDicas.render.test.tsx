// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, cleanup, fireEvent } from '@testing-library/react';
import { LoadingComDicas, LIMIAR_DICAS_MS, resetarLoadingComDicas } from './LoadingComDicas';
import { DICAS } from '../../utils/dicasDeLoading';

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
