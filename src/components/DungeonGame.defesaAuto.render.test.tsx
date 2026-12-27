// @vitest-environment jsdom
/**
 * MASMORRA em tela cheia, no núcleo v3 (PR4, contexto §2.18) — e o Soulmon segue se defendendo SOZINHO
 * (TORC-3, 02/10/2026: `TIMING_DODGE_ENABLED = false`). A regra mora em `utils/dungeonFight.ts`, `utils/dungeon.ts` e
 * `utils/energia.ts`; aqui se trava o lado da TELA: a cena grande, as barras, a ausência da torcida (contexto §2.19) e,
 * principalmente, que **a barra de cheer, a energia e o HP PERSISTEM entre os combates da run** (a masmorra é contínua).
 *
 * ⚠️ O núcleo roda de VERDADE; o envoltório de `groupFightSteps` só anota a entrada (descargas de cheer
 * recolhidas e o HP e a energia com que cada luta começou).
 */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { screen, fireEvent, act, cleanup } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { DungeonGame } from './DungeonGame';
import { DUNGEON_AUTO_FIGHT_MS } from '../utils/dungeonIdle';

const H = vi.hoisted(() => ({ calls: 0, cheerSeen: 0, hpStart: [] as number[], enStart: [] as number[] }));

vi.mock('../utils/combate/group', async importOriginal => {
  const real = await importOriginal<typeof import('../utils/combate/group')>();
  return {
    ...real,
    groupFightSteps: function* (player: never, foes: never, opts: never) {
      H.calls++;
      const o = opts as { startHp?: number; startEnergy?: number; cheerDrain?: () => number };
      H.hpStart.push(o.startHp ?? -1);
      H.enStart.push(o.startEnergy ?? -1);
      const drain = o.cheerDrain;
      const g = real.groupFightSteps(player, foes, { ...o, cheerDrain: drain ? () => { const k = drain(); H.cheerSeen += k; return k; } : undefined } as never);
      let r = g.next();
      while (!r.done) {
        const ans: number | undefined = yield r.value;
        r = g.next(ans);
      }
      return r.value;
    },
  };
});
vi.mock('../utils/sounds', () => ({ isMuted: () => false, playAttack: vi.fn(), playAttackRanged: vi.fn(), playSpecial: vi.fn(), playImpactoEspecial: vi.fn(), playAvisoPesadelo: vi.fn(), playVictory: vi.fn(), playDefend: vi.fn(), playCharge: vi.fn(), playDefeat: vi.fn(), playFeed: vi.fn(), playTaskComplete: vi.fn() }));
beforeEach(() => {
  vi.spyOn(Math, 'random').mockReturnValue(0.3);
  Object.assign(H, { calls: 0, cheerSeen: 0, hpStart: [], enStart: [] });
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

function montar(extra: { onLose?: () => void; onEnemyDefeated?: () => void; language?: 'pt-BR' | 'en-US' } = {}) {
  return renderWithCss(
    <DungeonGame
      evolutionStage="rookie"
      language={extra.language ?? 'pt-BR'}
      petElement="fogo"
      onEnter={() => ({ ok: true, level: 1, best: 0 })}
      onLose={extra.onLose ?? (() => {})}
      onHeartDrop={() => false}
      onGlitchtama={() => {}}
      onEnemyDefeated={extra.onEnemyDefeated ?? (() => {})}
      onEarnPoints={() => {}}
      onExit={() => {}}
    />,
  );
}
const avancar = async (ms: number) => { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); };
const descer = () => fireEvent.click(screen.getByRole('button', { name: 'Descer' }));
const energia = (de: 'me' | 'foe') => Number(document.querySelector(`[data-stage-plate="${de}"] [data-stage-energy]`)?.getAttribute('aria-valuenow'));
/** Corre o relógio até aparecer o cartão do inimigo derrotado (ou estourar o limite). */
async function ateInimigoCair(limiteMs = 120_000) {
  for (let t = 0; t < limiteMs; t += 500) {
    await avancar(500);
    if (screen.queryByText(/parou de insistir|stopped holding/)) return true;
  }
  return false;
}

describe('Masmorra — a cena em tela cheia', () => {
  it('a luta é a CENA: lutadores grandes, HP e ENERGIA do pet, COM o mascote da torcida (de volta, REGISTRO §70) e SEM barra de torcida — sem texto explicativo', () => {
    vi.useFakeTimers();
    montar();
    descer();
    expect(document.querySelector('[data-battle-stage]')).not.toBeNull();
    expect(document.querySelector('[data-stage-plate="me"] [data-stage-energy]')).not.toBeNull();
    // o 1º inimigo da escada (baby-i) não tem especial: só o mega mostra a barra de energia
    expect(document.querySelector('[data-stage-plate="foe"] [data-stage-energy]')).toBeNull();
    expect(document.querySelector('[data-cheer-mascot]')).not.toBeNull();
    expect(document.querySelector('[data-torcida-gauge]')).toBeNull();
    expect(document.querySelector('[data-timing-bar]')).toBeNull();
    expect(document.querySelector('[data-visor-pet]')).toBeNull(); // o visor pequeno saiu da luta
    expect(screen.queryByText(/torça por ele/i)).toBeNull();
    expect(screen.queryByText(/se defende/i)).toBeNull();
    expect(document.querySelector('[data-info-tip]')).toBeNull(); // A7: nenhum "?" dentro da luta
    expect(document.body.textContent).toMatch(/Camada 1 · luta 1 de 6/);
    expect(document.body.textContent).not.toMatch(/\/5\b/); // descida sem teto de andares
  });

  it('a explicação do lobby mora atrás do "?" e conta as mecânicas (energia, especial AUTOMÁTICO, avanço rápido, sair sem cancelar) e NÃO fala de torcida nem de anel/esquiva', () => {
    vi.useFakeTimers();
    montar();
    fireEvent.click(screen.getByRole('button', { name: 'Como funciona a descida' }));
    const nota = document.querySelector('[data-dungeon-help-panel]')!.textContent ?? '';
    expect(nota).not.toMatch(/cheer|torc/i);
    expect(nota).not.toMatch(/anel|deslize/i); // REGISTRO §36: o especial é automático, ninguém toca no anel nem desliza
    expect(nota).toMatch(/solta o especial sozinho/i);
    expect(nota).toMatch(/de um inimigo para o outro/i); // a energia persiste
    expect(nota).toMatch(/1× ou 3×/);
    expect(nota).toMatch(/Retirar da Fenda/);
  });

  it('sem barra de esquiva: o golpe sai sozinho e a defesa automática responde sem nenhum toque; o número só chega no IMPACTO', async () => {
    vi.useFakeTimers();
    montar();
    descer();
    expect(document.querySelector('[data-stage-dmg]')).toBeNull();
    let visto = false;
    for (let t = 0; t < 8000 && !visto; t += 100) { await avancar(100); visto = document.querySelector('[data-stage-dmg]') !== null; }
    expect(visto, 'o primeiro golpe chega em até 8 s').toBe(true);
    expect(energia('me')).toBeGreaterThan(0);
    expect(screen.queryByText('Desviar!')).toBeNull();
    expect(document.querySelector('[data-dodge-button]')).toBeNull(); // golpe normal: sem janela de esquiva
  });

  it('a luta é mais LONGA: cada inimigo leva ~20–30 s', async () => {
    vi.useFakeTimers();
    montar();
    descer();
    const t0 = Date.now();
    expect(await ateInimigoCair()).toBe(true);
    const seg = (Date.now() - t0) / 1000;
    expect(seg).toBeGreaterThan(12); // o 1º inimigo (baby) é o mais curto da escada
    expect(seg).toBeLessThan(40);
  });
});

describe('Masmorra — com torcida (REGISTRO §70); a energia e o HP PERSISTEM entre os combates da run', () => {
  it('com torcida: o mascote está lá, sem barra, e 24 toques (teto de 16 por janela de 3 s) despejam UMA descarga no núcleo', async () => {
    vi.useFakeTimers();
    montar();
    descer();
    await avancar(10);
    expect(document.querySelector('[data-cheer-mascot]')).not.toBeNull();
    expect(document.querySelector('[data-torcida-gauge]')).toBeNull();
    for (let i = 0; i < 60; i++) fireEvent.pointerDown(document.querySelector('[data-torcida-layer]')!);
    await avancar(200);
    expect(H.cheerSeen).toBe(0); // 16 por janela: 24 ainda não chegaram
    await avancar(3100);
    for (let i = 0; i < 60; i++) fireEvent.pointerDown(document.querySelector('[data-torcida-layer]')!);
    await avancar(3000);
    expect(H.cheerSeen).toBeGreaterThanOrEqual(1);
  });

  it('o primeiro inimigo cai e a energia e o HP continuam do mesmo ponto no segundo', async () => {
    vi.useFakeTimers();
    const onEnemyDefeated = vi.fn();
    montar({ onEnemyDefeated });
    descer();
    await avancar(10);
    expect(await ateInimigoCair()).toBe(true);
    expect(onEnemyDefeated).toHaveBeenCalledTimes(1);
    // o cartão do inimigo derrotado NÃO apaga a cena: a mesma segue na tela
    expect(document.querySelector('[data-battle-stage]')).not.toBeNull();
    expect(energia('me')).toBeGreaterThan(0);
    // idle: NÃO há botão de próximo oponente — o relógio encadeia a luta seguinte sozinho
    expect(screen.queryByRole('button', { name: /^Desafiar |^Challenge / })).toBeNull();
    await avancar(DUNGEON_AUTO_FIGHT_MS + 50);
    // segundo combate: o núcleo recebeu o HP e a energia do primeiro (`startHp`/`startEnergy`)
    expect(H.calls).toBe(2);
    expect(H.hpStart[0]).toBe(1);
    expect(H.hpStart[1]).toBeLessThanOrEqual(1);
    expect(H.enStart[0]).toBe(0);
    expect(H.enStart[1]).toBeGreaterThan(0);
  });
});

describe('Masmorra — em inglês', () => {
  it('nada de português na luta', () => {
    vi.useFakeTimers();
    montar({ language: 'en-US' });
    fireEvent.click(screen.getByRole('button', { name: 'Go down' }));
    const texto = document.body.textContent ?? '';
    for (const palavra of ['Camada', 'Você', 'Torcer', 'Sair']) expect(texto.includes(palavra), palavra).toBe(false);
    expect(texto).toMatch(/Layer 1/);
  });
});
