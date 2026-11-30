// @vitest-environment jsdom
/**
 * TELA CHEIA SEM FAIXAS (dono, 29/11/2026): vídeo de abertura, tela do mês e dicas preenchem qualquer proporção. A arte
 * 9:16 cobre a tela, o corte nunca passa da área segura (logo e texto) e o que sobra é o fundo estendido. A geometria em
 * aparelho é provada por captura; aqui ficam as peças que a sustentam.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, fireEvent, act } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TelaDoMes } from './TelaDoMes';
import { LoadingComDicas, LIMIAR_DICAS_MS, resetarLoadingComDicas } from './LoadingComDicas';
import { IntroScreen } from '../IntroScreen';

// Sem arte no repo hoje: o mês 12 é simulado para provar a troca.
vi.mock('../../utils/loadingSazonal', async original => {
  const m = await original<typeof import('../../utils/loadingSazonal')>();
  const mapa = m.indexarArtes({ 'loading-12.webp': '/loading-12.webp', 'loading-dicas-12.webp': '/loading-dicas-12.webp' });
  return { ...m, arteDoMes: (agora?: Date | number) => m.arteDoMes(agora, mapa) };
});

const css = readFileSync(join(__dirname, '../../index.css'), 'utf8').replace(/\r/g, '');
const regra = (seletor: string) => css.slice(css.indexOf(`\n${seletor} {`) + 1).split('}')[0];
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('loading e abertura em tela cheia', () => {
  it('o quadro cobre a tela, limitado pela área segura, sem `contain`', () => {
    const q = regra('.sm2-quadro-seguro');
    expect(q).toContain('--qw: min(max(100cqw, 56.25cqh), 125cqw, 82.7cqh)');
    expect(q).toContain('top: calc(max(min(100cqh - var(--qh), 0px), var(--qh) * -0.02) + max(0px, (100cqh - var(--qh)) / 2))');
    expect(css.slice(css.indexOf('TELAS DE LOADING SAZONAIS'))).not.toContain('object-fit: contain');
    expect(regra('.sm2-fundo-estendido')).toContain('object-fit: cover');
    expect(regra('.sm2-intro-art')).toContain('max(100cqw, calc(100cqh * 9 / 16))');
    expect(regra('.sm2-intro-art')).toContain('125cqw, 82.7cqh');
  });

  it('tela do mês: fundo estendido atrás da arte', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-10T12:00:00Z'));
    render(<TelaDoMes language="pt-BR" onDone={() => {}} />);
    const fundo = document.querySelector('[data-tela-do-mes] > img.sm2-fundo-estendido')!;
    expect(fundo.getAttribute('src')).toContain('loading-12');
    expect(fundo.getAttribute('alt')).toBe('');
    expect(document.querySelector('.sm2-quadro-seguro > img')!.getAttribute('src')).toContain('loading-12');
  });

  it('dicas: fundo estendido, que some junto com a arte que falha', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-10T12:00:00Z')); resetarLoadingComDicas();
    render(<LoadingComDicas language="pt-BR" />);
    act(() => { vi.advanceTimersByTime(LIMIAR_DICAS_MS); });
    const tela = document.querySelector('[data-loading-dicas]')!;
    expect(tela.querySelector(':scope > img.sm2-fundo-estendido')).not.toBeNull();
    fireEvent.error(tela.querySelector('.sm2-quadro-seguro > img')!);
    expect(tela.querySelector('img')).toBeNull();
  });

  it('vídeo de abertura: `cover`, no mesmo quadro seguro, com o pôster estendido atrás', () => {
    render(<IntroScreen onFinish={() => {}} />);
    const tela = document.querySelector('[data-testid="intro-screen"]')!;
    expect(tela.classList.contains('sm2-intro-tela')).toBe(true);
    expect(tela.querySelector(':scope > img.sm2-fundo-estendido')!.getAttribute('src')).toContain('intro-poster');
    expect(tela.querySelector('video')!.classList.contains('sm2-quadro-seguro')).toBe(true);
  });
});
