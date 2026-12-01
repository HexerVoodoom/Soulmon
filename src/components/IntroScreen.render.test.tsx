// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, fireEvent, act } from '@testing-library/react';
import { renderWithCss as render, computed } from '../test/renderEnv';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { IntroScreen } from './IntroScreen';

/** Os testes do vídeo partem de FORA da temporada; os do Prelúdio ligam a arte. */
const temporada = vi.hoisted(() => ({ arte: null as { src: string; alt: string } | null }));
vi.mock('../utils/aberturaTemporada', () => ({ aberturaDaTemporada: () => temporada.arte }));

const nav = navigator as unknown as { userActivation?: unknown };
/** Já houve gesto na sessão: a tela de abertura é pulada (os testes do vídeo partem daqui). */
const comAtivacao = (ativo: boolean) => Object.defineProperty(navigator, 'userActivation', { configurable: true, value: ativo ? { hasBeenActive: true } : undefined });
beforeEach(() => { comAtivacao(true); localStorage.clear(); temporada.arte = null; });
afterEach(() => { delete nav.userActivation; });

/**
 * A intro pelo canvas Onboarding-funil (ONB-03/04, DECISÕES §23, X4):
 * o mesmo `.sm2-splash` da splash, paleta do visor, o quadro inteiro é o
 * botão "Tap to continue" com contagem, e nenhum literal de cor.
 */
describe('IntroScreen — a continuação do boot no visor', () => {
  it('aos 2 s aparece o "Tap to continue" focável; tocar nele continua', () => {
    vi.useFakeTimers();
    const onFinish = vi.fn();
    render(<IntroScreen onFinish={() => onFinish()} />);
    act(() => { vi.advanceTimersByTime(1999); });
    expect(screen.queryByRole('button')).toBeNull();
    act(() => { vi.advanceTimersByTime(1); });
    const botao = screen.getByRole('button', { name: 'Tap to continue' });
    botao.focus();
    expect(document.activeElement).toBe(botao);
    const conta = document.querySelector('[data-conta]')!;
    expect(conta.textContent).toBe('5');
    expect(conta.getAttribute('aria-hidden')).toBe('true');
    fireEvent.click(botao);
    act(() => { vi.advanceTimersByTime(400); });
    expect(onFinish).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('sem toque, a contagem 5→1 segue sozinha (uma vez só), mesmo com o pai re-renderizando', () => {
    vi.useFakeTimers();
    const onFinish = vi.fn();
    const r = render(<IntroScreen onFinish={() => onFinish()} />);
    act(() => { vi.advanceTimersByTime(2000); });
    for (const n of ['4', '3', '2', '1']) {
      act(() => { vi.advanceTimersByTime(1000); });
      r.rerender(<IntroScreen onFinish={() => onFinish()} />);
      expect(document.querySelector('[data-conta]')!.textContent).toBe(n);
    }
    expect(onFinish).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1000); });
    act(() => { vi.advanceTimersByTime(400); });
    expect(onFinish).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('depois que o botão aparece, o toque vale na tela inteira: o botão cobre o quadro', () => {
    vi.useFakeTimers();
    render(<IntroScreen onFinish={() => {}} />);
    act(() => { vi.advanceTimersByTime(2000); });
    const botao = screen.getByRole('button', { name: 'Tap to continue' });
    const css = readFileSync(join(__dirname, '..', 'index.css'), 'utf8');
    expect(css).toMatch(/.sm2-continuar { position: absolute; inset: 0;/);
    expect(computed(botao, 'position')).toBe('absolute');
    expect(computed(document.querySelector('[data-conta]')!, 'pointer-events')).toBe('none');
    vi.useRealTimers();
  });

  it('o vídeo é `cover` dentro do vidro e o fundo é o token do visor, não um literal', () => {
    render(<IntroScreen onFinish={() => {}} />);
    const alvo = screen.getByTestId('intro-screen');
    const video = alvo.querySelector('video')!;
    expect(video.classList.contains('sm2-splash-video')).toBe(true);
    expect(computed(video, 'object-fit')).toBe('cover');
    expect(alvo.style.background).toBe('');
    expect(alvo.style.backgroundColor).toBe('');
    expect(alvo.querySelector('.sm2-viewport-glass')).toBeTruthy();
  });

  it('erro do vídeo: corvo a 128 direto sobre o vidro (sem placa), wordmark Silkscreen, sem alvo', () => {
    render(<IntroScreen onFinish={() => {}} />);
    const video = document.querySelector('video')!;
    fireEvent.error(video);
    const img = document.querySelector('img.sm2-splash-raven') as HTMLImageElement;
    expect(img.width).toBe(128);
    expect(img.parentElement!.classList.contains('sm2-splash')).toBe(true);
    expect(document.querySelector('.sm2-splash-wordmark')!.textContent).toBe('Soulmon');
  });
});

/**
 * 07/10/2026 — "o ícone, depois uma tela com um play cinza, e só depois o vídeo".
 * CAUSA: o <video> não tinha `poster`. O WebView do Android desenha um pôster
 * PADRÃO (o triângulo de play cinza) enquanto o vídeo remoto baixa, e o Chrome/
 * Safari desenham o botão nativo quando o autoplay é recusado. Conserto: pôster =
 * 1º quadro da marca, sem controles nativos, e o convite de reserva é nosso.
 */
describe('IntroScreen — sem a tela de play cinza', () => {
  it('o <video> tem pôster da marca, sem controles nativos, mudo e inline', () => {
    render(<IntroScreen onFinish={() => {}} />);
    const v = document.querySelector('video') as HTMLVideoElement;
    expect(v.getAttribute('poster'), 'sem poster o WebView do Android desenha o play cinza').toMatch(/intro-poster.*\.webp$/);
    expect(v.hasAttribute('controls')).toBe(false);
    expect(v.muted, 'a intro é muda: não briga com a música-tema (S17)').toBe(true);
    expect(v.hasAttribute('playsinline')).toBe(true);
    expect(v.getAttribute('preload')).toBe('auto');
  });

  it('o arquivo do pôster existe e o CSS esconde o overlay nativo e pinta o fundo na cor do quadro', () => {
    const raiz = join(__dirname, '..', '..');
    expect(readFileSync(join(raiz, 'src', 'assets', 'brand', 'intro-poster.webp')).length).toBeGreaterThan(1000);
    const css = readFileSync(join(raiz, 'src', 'index.css'), 'utf8');
    expect(css).toMatch(/\.sm2-splash-video::-webkit-media-controls-overlay-play-button/);
    expect(css).toMatch(/\.sm2-splash-video::-webkit-media-controls-start-playback-button/);
    expect(css).toMatch(/\.sm2-splash-video \{ background-color: #0f2a34; \}/);
  });

  it('autoplay recusado: o convite é NOSSO ("Tap to start"/"Toque para começar"), e o toque toca o vídeo em vez de pular', async () => {
    const play = vi.fn().mockRejectedValueOnce(new Error('NotAllowedError')).mockResolvedValue(undefined);
    const orig = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = play as never;
    try {
      const onFinish = vi.fn();
      render(<IntroScreen onFinish={onFinish} />);
      await screen.findByText('Tap to start');
      fireEvent.click(screen.getByTestId('intro-screen'));
      expect(play).toHaveBeenCalledTimes(2);
      expect(screen.queryByText('Tap to start')).toBeNull();
      expect(onFinish).not.toHaveBeenCalled();
    } finally {
      HTMLMediaElement.prototype.play = orig;
    }
  });
});

/**
 * 11/11/2026 (§292) — SEM a tela "Tap to start": a intro abre direto no vídeo +
 * "Carregando dados...", mesmo sem nenhum gesto prévio; o áudio libera no 1º toque.
 */
describe('IntroScreen — abre direto, sem "Tap to start"', () => {
  it('sem gesto prévio, tema ligado: já é a intro (vídeo), nenhum botão "Tap to start"', () => {
    comAtivacao(false);
    render(<IntroScreen onFinish={() => {}} />);
    expect(screen.queryByTestId('intro-open')).toBeNull();
    expect(screen.queryByRole('button', { name: /Tap to start|Toque para começar/ })).toBeNull();
    expect(document.querySelector('video')).not.toBeNull();
    expect(document.querySelector('[data-loader]')).not.toBeNull();
  });

  it('a contagem não é gesto: seguir sozinha não pede o tema', async () => {
    comAtivacao(false);
    const tema = await import('../utils/tema');
    const espia = vi.spyOn(tema, 'iniciarTemaNoGesto').mockImplementation(() => {});
    vi.useFakeTimers();
    render(<IntroScreen onFinish={() => {}} />);
    act(() => { vi.advanceTimersByTime(2000); });
    for (let i = 0; i < 6; i++) act(() => { vi.advanceTimersByTime(1000); });
    expect(espia).not.toHaveBeenCalled();
    espia.mockRestore();
    vi.useRealTimers();
  });

  it('o fonte não tem mais a tela de abertura', () => {
    const src = readFileSync(join(__dirname, 'IntroScreen.tsx'), 'utf8');
    expect(src).not.toMatch(/TelaDeAbertura|precisaDeAbertura|intro-open/);
  });
});

/** O loader padrão (`ui/Loader`, dono 01/12/2026): texto pixel PT/EN + barra segmentada; sem texto assado no vídeo. */
describe('IntroScreen — loader padrão', () => {
  it('EN "Establishing link…" e PT "Estabelecendo conexão…", decorativo', () => {
    const { unmount } = render(<IntroScreen onFinish={() => {}} />);
    expect(document.querySelector('.sm2-loader-texto')!.textContent).toBe('Establishing link…');
    expect(document.querySelector('[data-loader] [data-loadbar]')).not.toBeNull();
    unmount();
    localStorage.setItem('soulmon-language', 'pt-BR');
    render(<IntroScreen onFinish={() => {}} />);
    expect(document.querySelector('.sm2-loader-texto')!.textContent).toBe('Estabelecendo conexão…');
    expect(document.querySelector('.sm2-loader-texto')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('erro do vídeo: o loader continua (o quadro vira corvo + wordmark)', () => {
    render(<IntroScreen onFinish={() => {}} />);
    fireEvent.error(document.querySelector('video')!);
    expect(document.querySelector('[data-loader]')).not.toBeNull();
  });

  it('CSS: só tokens (sem hex) e a barra é segmentada por máscara', () => {
    const css = readFileSync(join(__dirname, '../index.css'), 'utf8');
    const ini = css.indexOf('.sm2-loader {');
    expect(css.slice(ini, css.indexOf('.sm2-loadbar.is-done', ini))).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    expect(css.slice(css.indexOf('.sm2-loadbar {'))).toContain('mask: repeating-linear-gradient(90deg');
  });
});

describe('IntroScreen — abertura da temporada (Prelúdio, até 31/12/2026)', () => {
  beforeEach(() => { temporada.arte = { src: '/preludio.webp', alt: 'Soulmon: Prelude' }; });

  it('a arte substitui o vídeo, o texto de carga e o vidro', () => {
    render(<IntroScreen onFinish={() => {}} />);
    expect(document.querySelector('img[data-abertura]')?.getAttribute('src')).toBe('/preludio.webp');
    expect(document.querySelector('video')).toBeNull();
    expect(document.querySelector('[data-loader]')).not.toBeNull();
    expect(document.querySelector('.sm2-viewport-glass')).toBeNull();
  });

  it('mínimo 2 s, depois "Tap to continue" com contagem 5 e toque que continua', () => {
    vi.useFakeTimers();
    const onFinish = vi.fn();
    render(<IntroScreen onFinish={() => onFinish()} />);
    act(() => { vi.advanceTimersByTime(1999); });
    expect(screen.queryByRole('button')).toBeNull();
    act(() => { vi.advanceTimersByTime(1); });
    expect(document.querySelector('[data-conta]')!.textContent).toBe('5');
    fireEvent.click(screen.getByRole('button', { name: 'Tap to continue' }));
    act(() => { vi.advanceTimersByTime(400); });
    expect(onFinish).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('o CSS cobre a tela com a arte (cover) e ela não rouba o toque', () => {
    render(<IntroScreen onFinish={() => {}} />);
    const arte = document.querySelector('img[data-abertura]') as HTMLElement;
    expect(computed(arte, 'object-fit')).toBe('cover');
    expect(computed(arte, 'pointer-events')).toBe('none');
  });
});
