// @vitest-environment jsdom
/** S47: o sonho em tela cheia — anda, acha o item (sonho da coleção), flash, acorda e paga a Honra UMA vez pelo botão. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DreamScene } from './DreamScene';
import { setTxLanguage } from '../utils/i18n';
import { DREAM_CATALOG, createRestState, collectDream } from '../utils/restWindow';
import { dreamOfNight, dreamSceneArt } from '../utils/dreamScene';

afterEach(() => { cleanup(); vi.useRealTimers(); setTxLanguage('en-US'); });
const dream = DREAM_CATALOG[0];
const montar = (language: 'pt-BR' | 'en-US', onClaim = vi.fn()) => {
  setTxLanguage(language);
  render(<DreamScene petSprite="x.png" dream={dream} honor={3} seed={1} language={language} onClaim={onClaim} />);
  return onClaim;
};

describe('DreamScene', () => {
  it('PT: caminha, mostra o sonho achado, flash e acorda; o botão final colhe uma vez', () => {
    vi.useFakeTimers();
    const onClaim = montar('pt-BR');
    expect(document.querySelector('[data-scene-card="walk"]')).not.toBeNull();
    act(() => { vi.advanceTimersByTime(2700); });
    expect(document.querySelector('[data-dream-label]')?.textContent).toBe(dream.labelPt);
    fireEvent.click(screen.getByRole('button', { name: 'Pegar' }));
    expect(document.querySelector('[data-dream-flash]')).not.toBeNull();
    act(() => { vi.advanceTimersByTime(1000); });
    expect(document.querySelector('[data-dream-honor]')?.textContent).toBe('+3 de Honra');
    fireEvent.click(screen.getByRole('button', { name: 'Começar o dia' }));
    expect(onClaim).toHaveBeenCalledTimes(1);
  });
  it('EN: nada de português', () => {
    vi.useFakeTimers();
    montar('en-US');
    act(() => { vi.advanceTimersByTime(2700); });
    expect(document.querySelector('[data-dream-label]')?.textContent).toBe(dream.labelEn);
    fireEvent.click(screen.getByRole('button', { name: 'Take it' }));
    act(() => { vi.advanceTimersByTime(1000); });
    expect(document.body.textContent).toMatch(/Good morning/);
    expect(document.body.textContent).not.toMatch(/Honra|sonhando|Bom dia/);
  });
  it('sem sonho coletado ainda: brilho genérico, sem quebrar', () => {
    vi.useFakeTimers();
    render(<DreamScene dream={null} honor={3} seed={2} language="en-US" onClaim={() => {}} />);
    act(() => { vi.advanceTimersByTime(2700); });
    expect(document.querySelector('[data-dream-label]')?.textContent).toBe('a good dream');
  });
});

describe('utils/dreamScene', () => {
  it('dreamOfNight acha o sonho coletado naquela noite e só nela', () => {
    const rest = collectDream(createRestState(), dream.id, '2026-12-06');
    expect(dreamOfNight(rest, '2026-12-06')?.id).toBe(dream.id);
    expect(dreamOfNight(rest, '2026-12-05')).toBeNull();
    expect(dreamOfNight(undefined, '2026-12-06')).toBeNull();
  });
  it('as duas cenas da P6 estão instaladas e a escolha é estável por semente', () => {
    expect(dreamSceneArt(0)).toBeTruthy();
    expect(dreamSceneArt(0)).not.toBe(dreamSceneArt(1));
    expect(dreamSceneArt(7)).toBe(dreamSceneArt(7));
  });
});

describe('App — fiação do sonho em tela cheia', () => {
  const app = readFileSync(resolve(__dirname, '../App.tsx'), 'utf8').replace(/\r\n/g, '\n');
  it("o sorteio 'dream' abre o DreamScene; o GoodDream fica só para o sonho bom legado", () => {
    expect(app).toMatch(/decidido === 'dream'\) \{ setDreamSceneNow\(true\)/);
    // um só slot 'nightmare': com o sorteio 'dream' vira DreamScene, senão o Pesadelo
    expect(app).toMatch(/!goodDreamNow && \(\s*<PresentationSlot id="nightmare"[\s\S]*?\{dreamSceneNow \? \([\s\S]*?<DreamScene[\s\S]*?\) : \([\s\S]*?<NightmareBattleHost/);
  });
});

describe('DreamScene — orientação', () => {
  const set = (w: number, h: number) => { Object.defineProperty(window, 'innerWidth', { value: w, configurable: true }); Object.defineProperty(window, 'innerHeight', { value: h, configurable: true }); };
  it('tela deitada ocupa a altura; retrato vira faixa deitada na largura, centrada', () => {
    set(800, 360);
    render(<DreamScene dream={null} honor={3} seed={0} language="en-US" onClaim={() => {}} />);
    let root = document.querySelector<HTMLElement>('[data-dream-scene]')!;
    expect(root.dataset.orientation).toBe('landscape');
    expect(root.querySelector<HTMLElement>('[data-scene-track]')!.style.height).toBe('360px');
    cleanup();
    set(360, 800);
    render(<DreamScene dream={null} honor={3} seed={0} language="en-US" onClaim={() => {}} />);
    root = document.querySelector<HTMLElement>('[data-dream-scene]')!;
    expect(root.dataset.orientation).toBe('portrait');
    const t = root.querySelector<HTMLElement>('[data-scene-track]')!;
    expect(t.style.height).toBe('180px');
    expect(t.style.top).toBe('310px');
  });
});

describe('DreamScene — item e cenário por sonho', () => {
  it('o item é a ARTE DO CARD do sonho (não o emoji)', () => {
    vi.useFakeTimers();
    montar('en-US');
    expect(document.querySelector('[data-dream-item-art]')).not.toBeNull();
  });
  it('cenário próprio do sonho se existir; sem ele, cai nas genéricas pela semente', () => {
    expect(dreamSceneArt(3, 'dream-sem-arte-ainda')).toBe(dreamSceneArt(3));
    expect(dreamSceneArt(3, null)).toBe(dreamSceneArt(3));
  });
  it('× e Escape saem a qualquer momento pelo mesmo onClaim', () => {
    const onClaim = montar('en-US');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClaim).toHaveBeenCalledTimes(2);
  });
});
