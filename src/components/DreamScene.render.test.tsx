// @vitest-environment jsdom
/** S47: o sonho em tela cheia — anda, acha o item (sonho da coleção); ao pegar, flash branco só na saída e paga a Honra UMA vez. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DreamScene } from './DreamScene';
import { setTxLanguage } from '../utils/i18n';
import { DREAM_CATALOG, createRestState, collectDream } from '../utils/restWindow';
import { dreamOfNight, dreamSceneArt } from '../utils/dreamScene';
import { dreamItemName } from '../utils/dreamItems';

afterEach(() => { cleanup(); vi.useRealTimers(); setTxLanguage('en-US'); Reflect.deleteProperty(window, 'matchMedia'); });
const dream = DREAM_CATALOG[0];
const montar = (language: 'pt-BR' | 'en-US', onClaim = vi.fn()) => {
  setTxLanguage(language);
  render(<DreamScene petSprite="x.png" dream={dream} honor={3} seed={1} language={language} onClaim={onClaim} />);
  return onClaim;
};

describe('DreamScene', () => {
  it('o cartão do achado fica em linha com o Pegar: dock baixo, o item no chão (80%) não é coberto', () => {
    vi.useFakeTimers();
    montar('en-US');
    act(() => { vi.advanceTimersByTime(2700); });
    const dock = document.querySelector('[data-scene-dock]') as HTMLElement;
    expect(dock.style.flexDirection).toBe('row');
    expect(dock.querySelector('[data-scene-card="found"]')).not.toBeNull();
    expect(dock.querySelector('[data-scene-next="found"]')).not.toBeNull();
  });
  it('PT: título fixo, acha o sonho; o flash só aparece depois de Pegar e a saída colhe uma vez', () => {
    vi.useFakeTimers();
    const onClaim = montar('pt-BR');
    expect(document.querySelector('[data-scene-title]')?.textContent).toBe('Um bom sonho');
    act(() => { vi.advanceTimersByTime(2700); });
    expect(document.querySelector('[data-dream-label]')?.textContent).toBe(dreamItemName(dream, true));
    expect(document.querySelector('[data-dream-honor]')?.textContent).toBe('+3 de Honra');
    expect(document.querySelector('[data-dream-flash]')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Pegar' }));
    expect(document.querySelector('[data-scene-reward]')).not.toBeNull();
    expect(document.querySelector('[data-reward-label]')?.textContent).toBe(dreamItemName(dream, true));
    expect(document.querySelector('[data-reward-honor] [data-reward-preview="honor"] img')).not.toBeNull(); // HonorIcon oficial
    expect(document.querySelector('[data-reward-honor]')?.textContent).toContain('+3');
    expect(document.querySelector('[data-scene-reward] [data-mini-glass]')).not.toBeNull(); // slot MiniGlass (arte do objeto ou o emoji de reserva), não PNG solto
    expect(document.querySelector('[data-dream-flash]')).toBeNull();
    act(() => { vi.advanceTimersByTime(5000); });
    expect(onClaim).not.toHaveBeenCalled(); // a recompensa espera o OK
    fireEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(document.querySelector('[data-dream-flash]')).not.toBeNull();
    expect(onClaim).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1500); });
    expect(onClaim).toHaveBeenCalledTimes(1);
  });
  it('× durante a saída não paga duas vezes', () => {
    vi.useFakeTimers();
    const onClaim = montar('en-US');
    act(() => { vi.advanceTimersByTime(2700); });
    fireEvent.click(screen.getByRole('button', { name: 'Take it' }));
    fireEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    fireEvent.keyDown(window, { key: 'Escape' });
    act(() => { vi.advanceTimersByTime(1500); });
    expect(onClaim).toHaveBeenCalledTimes(1);
  });
  it('movimento reduzido: saída é um fade simples, sem flash', () => {
    vi.useFakeTimers();
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: (q: string) => ({ matches: q.includes('reduce') }) });
    const onClaim = montar('en-US');
    act(() => { vi.advanceTimersByTime(10); });
    fireEvent.click(screen.getByRole('button', { name: 'Take it' }));
    fireEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(document.querySelector('[data-dream-flash]')).toBeNull();
    expect(document.querySelector<HTMLElement>('[data-dream-scene]')!.style.animation).toMatch(/dream-fade-out/);
    act(() => { vi.advanceTimersByTime(500); });
    expect(onClaim).toHaveBeenCalledTimes(1);
  });
  it('EN: nada de português', () => {
    vi.useFakeTimers();
    montar('en-US');
    act(() => { vi.advanceTimersByTime(2700); });
    expect(document.querySelector('[data-dream-label]')?.textContent).toBe(dreamItemName(dream, false));
    expect(document.body.textContent).toMatch(/A good dream/);
    expect(document.body.textContent).not.toMatch(/Honra|Um bom sonho/);
  });
  it('sem sonho coletado ainda: brilho genérico, sem quebrar', () => {
    vi.useFakeTimers();
    render(<DreamScene dream={null} honor={3} seed={2} language="en-US" onClaim={() => {}} />);
    act(() => { vi.advanceTimersByTime(2700); });
    expect(document.querySelector('[data-dream-label]')?.textContent).toBe('Something shiny');
  });
  it('sem sonho coletado, PT: "Algo brilhante" (não repete o título)', () => {
    vi.useFakeTimers();
    setTxLanguage('pt-BR');
    render(<DreamScene dream={null} honor={3} seed={2} language="pt-BR" onClaim={() => {}} />);
    act(() => { vi.advanceTimersByTime(2700); });
    expect(document.querySelector('[data-dream-label]')?.textContent).toBe('Algo brilhante');
  });
});

describe('utils/dreamScene', () => {
  it('dreamOfNight acha o sonho coletado naquela noite e só nela', () => {
    const rest = collectDream(createRestState(), dream.id, '2026-12-06');
    expect(dreamOfNight(rest, '2026-12-06')?.id).toBe(dream.id);
    expect(dreamOfNight(rest, '2026-12-05')).toBeNull();
    expect(dreamOfNight(undefined, '2026-12-06')).toBeNull();
  });
  it('sonho REPETIDO na noite de hoje: lastDream casa mesmo com dreamDates antigo', () => {
    let rest = collectDream(createRestState(), dream.id, '2026-12-01');
    rest = collectDream(rest, dream.id, '2026-12-06');
    expect(rest.dreamDates?.[dream.id]).toBe('2026-12-01');
    expect(dreamOfNight(rest, '2026-12-06')?.id).toBe(dream.id);
  });
  it('as duas cenas da P6 estão instaladas e a escolha é estável por semente', () => {
    expect(dreamSceneArt(0)).toBeTruthy();
    expect(dreamSceneArt(0)).not.toBe(dreamSceneArt(1));
    expect(dreamSceneArt(7)).toBe(dreamSceneArt(7));
  });
});

describe('App — fiação do sonho único (20/12/2026)', () => {
  const app = readFileSync(resolve(__dirname, '../App.tsx'), 'utf8').replace(/\r\n/g, '\n');
  it("o sorteio 'dream' abre o aviso → DreamScene; o GoodDream fica só para o sonho bom legado", () => {
    expect(app).toMatch(/decidido === 'dream'\) \{ if \(!dreamDeferredRef\.current\) \{ setDreamSceneNow\(true\); setDreamEntered\(false\)/);
    // um só slot 'nightmare': aviso, depois a cena com o item, senão o Pesadelo
    expect(app).toMatch(/!goodDreamNow && \(\s*<PresentationSlot id="nightmare"[\s\S]*?\{dreamSceneNow && !dreamEntered \? \(\s*<DreamInvite[\s\S]*?\) : dreamSceneNow \? \([\s\S]*?<DreamScene[\s\S]*?\) : \([\s\S]*?<NightmareBattleHost/);
  });
  it('o modal de item separado acabou: nada de MorningDream, de intersticial `dream` nem de marca gravada ao coletar', () => {
    expect(app).not.toMatch(/MorningDream|setMorningDream|interstitial === 'dream'/);
    expect(app).not.toMatch(/dreamShownRef\.current = key;\s*writeLocal\(STORAGE_KEYS\.MORNING_DREAM_SHOWN/);
  });
  it('a coleta é uma vez só (pelo `lastDream` do save) e "Agora não"/voltar adia sem gastar nada', () => {
    expect(app).toMatch(/if \(dreamOfNight\(rest, key\)\) return;/);
    expect(app).toMatch(/if \(dreamSceneNow && !dreamEntered\) \{ deferDream\(\); return; \}/);
    expect(app).toMatch(/const deferDream = useCallback\(\(\) => \{\s*dreamDeferredRef\.current = true;\s*setDreamSceneNow\(false\);\s*setNightmareOpen\(false\);/);
  });
  it('a coleta repetida da mesma noite é reconhecida e não paga de novo', () => {
    const k = '2026-12-20';
    const rest = collectDream(createRestState(), dream.id, k);
    expect(dreamOfNight(rest, k)?.id).toBe(dream.id); // é o que barra a 2ª coleta (outro aparelho, recarga, StrictMode)
    expect(collectDream(rest, dream.id, k)).toBe(rest);
  });
});

describe('DreamScene — o item vem da cena', () => {
  it('sonho avulso (honor 0): sem linha de Honra; com decoração gêmea mostra o texto e o Equipar equipa e sai', () => {
    vi.useFakeTimers();
    setTxLanguage('en-US');
    const onEquip = vi.fn();
    const onClaim = vi.fn();
    render(<DreamScene dream={dream} honor={0} isNew decor={{ namePt: 'Sofá', nameEn: 'Sofa' }} onEquip={onEquip} seed={1} language="en-US" onClaim={onClaim} />);
    act(() => { vi.advanceTimersByTime(2700); });
    expect(document.querySelector('[data-dream-honor]')).toBeNull();
    expect(document.body.textContent).toContain('New in your dream collection');
    fireEvent.click(screen.getByRole('button', { name: 'Take it' }));
    expect(document.querySelector('[data-reward-honor]')).toBeNull();
    expect(document.querySelector('[data-dream-decor]')?.textContent).toBe('The Sofa decoration came with it — it is already yours.');
    fireEvent.click(screen.getByRole('button', { name: 'Equip' }));
    expect(onEquip).toHaveBeenCalledTimes(1);
    act(() => { vi.advanceTimersByTime(1500); });
    expect(onClaim).toHaveBeenCalledTimes(1);
  });
});

describe('DreamScene — orientação', () => {
  const set = (w: number, h: number) => { Object.defineProperty(window, 'innerWidth', { value: w, configurable: true }); Object.defineProperty(window, 'innerHeight', { value: h, configurable: true }); };
  it('o cenário ocupa a altura inteira nas duas orientações (em retrato fica mais largo que a tela e a câmera rola)', () => {
    set(800, 360);
    render(<DreamScene dream={null} honor={3} seed={0} language="en-US" onClaim={() => {}} />);
    expect(document.querySelector<HTMLElement>('[data-scene-track]')!.style.height).toBe('360px');
    cleanup();
    set(360, 800);
    render(<DreamScene dream={null} honor={3} seed={0} language="en-US" onClaim={() => {}} />);
    const t = document.querySelector<HTMLElement>('[data-scene-track]')!;
    expect(t.style.height).toBe('800px');
    expect(t.style.top).toBe('0px');
    expect(parseInt(t.style.width, 10)).toBeGreaterThan(360);
  });
});

describe('DreamScene — recompensa', () => {
  it('Escape na tela de recompensa colhe uma vez', () => {
    vi.useFakeTimers();
    const onClaim = montar('en-US');
    act(() => { vi.advanceTimersByTime(2700); });
    fireEvent.click(screen.getByRole('button', { name: 'Take it' }));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClaim).toHaveBeenCalledTimes(1);
  });
});

describe('DreamScene — item e cenário por sonho', () => {
  it('o item é o OBJETO do sonho (nunca a paisagem): sem PNG em dream-items/, o emoji do sonho é a reserva', () => {
    vi.useFakeTimers();
    montar('en-US');
    const item = document.querySelector('[data-dream-item]') as HTMLElement;
    expect(item.querySelector('[data-dream-item-art]') !== null || item.textContent === dream.emoji).toBe(true);
    expect(item.getAttribute('aria-label')).toBe(dreamItemName(dream, false));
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
