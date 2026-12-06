// @vitest-environment jsdom
/** S47: o sonho em tela cheia — anda, acha o item (sonho da coleção), flash, acorda e paga a Honra UMA vez pelo botão. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DreamScene } from './DreamScene';
import { DREAM_CATALOG, createRestState, collectDream } from '../utils/restWindow';
import { dreamOfNight, dreamSceneArt } from '../utils/dreamScene';

afterEach(() => { cleanup(); vi.useRealTimers(); });
const dream = DREAM_CATALOG[0];
const montar = (language: 'pt-BR' | 'en-US', onClaim = vi.fn()) => {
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
    expect(app).toMatch(/dreamSceneNow && !goodDreamNow && \(\s*<PresentationSlot[\s\S]*?<DreamScene/);
    expect(app).toMatch(/!goodDreamNow && !dreamSceneNow && \(/);
  });
});
