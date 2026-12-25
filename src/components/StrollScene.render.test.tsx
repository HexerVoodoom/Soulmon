// @vitest-environment jsdom
/** A cena do Passeio em tela cheia (05/11/2026): cenário → "espera, tem algo ali" → desliza → descoberta → OK → volta → fecha. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, cleanup, fireEvent, act } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { DailyReportModal } from './DailyReportModal';
import { StrollNowScene } from './StrollNowScene';
import { closeTopBackLayer } from '../utils/backStack';
import { ADVENTURE_CATALOG } from '../utils/adventure';
import { ENEMY_ROSTER } from '../utils/enemyRoster';

afterEach(() => { cleanup(); vi.useRealTimers(); });

const rel = { date: 'Tue Nov 04 2026', done: 4, total: 6, required: 6, heartsLost: 0, wasPerfect: false, perfectDays: 3, degenerated: false } as never;
const stroll = { missionTitle: 'Observar o céu', destination: 'Campina' };

function abrir(onDiscover = vi.fn(), over: Record<string, unknown> = {}) {
  const onClose = vi.fn();
  renderWithCss(
    <DailyReportModal report={rel} adventure={ADVENTURE_CATALOG[0]} stroll={stroll} spriteUrl="/x.png" onClose={onClose} language="pt-BR"
      strollScene={{ regionId: 'campina', bgId: 'bg-campina', bestiary: [], onDiscover }} {...over} />,
  );
  fireEvent.click(screen.getByRole('button', { name: /continuar|continue/i })); // ontem → aventura
  return { onDiscover, onClose };
}
const q = (s: string) => document.querySelector<HTMLElement>(s)!;

describe('cena do Passeio', () => {
  it('com Passeio, o passo da aventura vira a cena em tela cheia, com o texto em cima e o Soulmon do jogador', () => {
    abrir();
    const cena = q('[data-stroll-scene]');
    expect(cena.style.position).toBe('fixed');
    expect(q('[data-scene-card="intro"]').textContent).not.toMatch(/Da aventura de ontem/);
    expect(q('[data-scene-card="intro"]').textContent).toMatch(/Observar o céu/);
    expect(q('[data-scene-pet="player"]')).toBeTruthy();
    expect(q('[data-scene-pet="found"]')).toBeTruthy();
  });
  it('TODOS os botões moram no mesmo rodapé (REGISTRO §413): só o botão principal, em toda fase', () => {
    vi.useFakeTimers();
    abrir();
    const noRodape = () => {
      const dock = q('[data-scene-dock]');
      const todos = Array.from(document.querySelectorAll('[data-stroll-scene] button'));
      expect(todos.length).toBeGreaterThan(0);
      for (const b of todos) expect(dock.contains(b)).toBe(true);
      expect(dock.style.bottom).toContain('safe-area-inset-bottom');
    };
    noRodape();
    fireEvent.click(q('[data-scene-next="intro"]')); noRodape();
    fireEvent.click(q('[data-scene-next="notice"]'));
    act(() => { vi.advanceTimersByTime(1600); }); noRodape();
    expect(document.querySelector('[data-scene-skip]')).toBeNull();
    fireEvent.click(q('[data-scene-next="found"]'));
    act(() => { vi.advanceTimersByTime(1600); }); noRodape();
  });
  it('o fluxo todo: espera → desliza → descoberta → OK grava UMA vez → volta → fecha', () => {
    vi.useFakeTimers();
    const { onDiscover, onClose } = abrir();
    fireEvent.click(q('[data-scene-next="intro"]'));
    expect(q('[data-scene-card="notice"]').textContent).toMatch(/Espera… tem alguma coisa ali/);
    fireEvent.click(q('[data-scene-next="notice"]'));
    expect(q('[data-stroll-scene]').getAttribute('data-phase')).toBe('pan-out');
    expect(onDiscover).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1600); });
    expect(q('[data-stroll-scene]').getAttribute('data-phase')).toBe('found');
    expect(q('[data-scene-card="found"]').textContent).toMatch(/Um novo Soulmon foi descoberto/);
    const nome = q('[data-scene-found-name]').textContent!;
    expect(ENEMY_ROSTER.some(e => e.name === nome)).toBe(true);
    fireEvent.click(q('[data-scene-next="found"]'));
    expect(onDiscover).toHaveBeenCalledTimes(1);
    expect(ENEMY_ROSTER.some(e => e.key === onDiscover.mock.calls[0][0] && e.name === nome)).toBe(true);
    act(() => { vi.advanceTimersByTime(1600); });
    expect(q('[data-stroll-scene]').getAttribute('data-phase')).toBe('back');
    expect(q('[data-scene-next="back"]').textContent).toBe('Voltar para casa');
    fireEvent.click(q('[data-scene-next="back"]'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it('reabrir o resumo depois da descoberta não sorteia outro Soulmon no mesmo dia', () => {
    const onDiscover = vi.fn();
    const { onClose } = abrir(onDiscover, { report: { ...(rel as object), strollDiscovered: ENEMY_ROSTER[0].key } });
    expect(document.querySelector('[data-scene-pet="found"]')).toBeNull();
    fireEvent.click(q('[data-scene-next="intro"]'));
    expect(onDiscover).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it('sem botão Pular em nenhuma fase (dono, 16/11/2026): só o botão principal da fase, e a descoberta só grava no OK', () => {
    vi.useFakeTimers();
    const { onDiscover } = abrir();
    const semPular = () => {
      expect(document.querySelector('[data-scene-skip]')).toBeNull();
      expect(/Pular|Skip/.test(document.querySelector('[data-stroll-scene]')!.textContent ?? '')).toBe(false);
    };
    semPular();
    fireEvent.click(q('[data-scene-next="intro"]')); semPular();
    fireEvent.click(q('[data-scene-next="notice"]'));
    act(() => { vi.advanceTimersByTime(1600); }); semPular();
    expect(onDiscover).not.toHaveBeenCalled();
    fireEvent.click(q('[data-scene-next="found"]'));
    expect(onDiscover).toHaveBeenCalledTimes(1);
  });
  it('movimento reduzido: corte sem transição, e o aviso segue esperando o gesto', () => {
    vi.useFakeTimers();
    const mm = window.matchMedia;
    window.matchMedia = ((m: string) => ({ matches: /reduce/.test(m), media: m, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as never;
    try {
      abrir();
      expect(q('[data-scene-track]').style.transition).toBe('none');
      fireEvent.click(q('[data-scene-next="intro"]'));
      fireEvent.click(q('[data-scene-next="notice"]'));
      act(() => { vi.advanceTimersByTime(0); });
      expect(q('[data-stroll-scene]').getAttribute('data-phase')).toBe('found');
    } finally { window.matchMedia = mm; }
  });
  it('sem Passeio no dia, é a folha de sempre (nada de cena)', () => {
    abrir(vi.fn(), { stroll: null });
    expect(document.querySelector('[data-stroll-scene]')).toBeNull();
  });
  it('Drive completo: sem descoberta, a cena só mostra o passeio e fecha', () => {
    const { onClose } = abrir(vi.fn(), { strollScene: { regionId: 'campina', bgId: 'bg-campina', bestiary: ENEMY_ROSTER.map(e => e.key), onDiscover: vi.fn() } });
    expect(document.querySelector('[data-scene-pet="found"]')).toBeNull();
    fireEvent.click(q('[data-scene-next="intro"]'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it('R2-06: o Tab não sai da cena, inclusive quando o botão some no deslize', () => {
    vi.useFakeTimers();
    abrir();
    const fora = document.body.appendChild(document.createElement('button'));
    const preso = () => {
      for (let i = 0; i < 10; i++) {
        const passou = fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Tab' });
        // um só botão: o hook cancela o Tab; sem botão nenhum, idem
        expect(passou).toBe(false);
        expect(q('[data-stroll-scene]').contains(document.activeElement)).toBe(true);
      }
    };
    preso();
    fireEvent.click(q('[data-scene-next="intro"]'));
    fireEvent.click(q('[data-scene-next="notice"]')); // deslize: nenhum botão
    preso();
    fora.remove();
  });
  it('R2-06: na cena avulsa o voltar é consumido e nada fecha', () => {
    const onClose = vi.fn();
    renderWithCss(<StrollNowScene scene={{ regionId: 'campina', bgId: 'bg-campina', adventure: ADVENTURE_CATALOG[0], adventureIsNew: false, stroll, discovery: null }} language="pt-BR" onClose={onClose} />);
    expect(closeTopBackLayer()).toBe(true);
    expect(onClose).not.toHaveBeenCalled();
    expect(q('[data-stroll-scene]')).toBeTruthy();
  });
  it('a cena nasce muda: nenhuma chamada de som no componente', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync(`${__dirname}/StrollScene.tsx`, 'utf8');
    expect(src).not.toMatch(/\bplay[A-Z]\w+\(|sounds'|audioBus/);
  });
});
