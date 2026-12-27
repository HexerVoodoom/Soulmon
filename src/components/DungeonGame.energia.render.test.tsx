// @vitest-environment jsdom
/**
 * A masmorra gasta a ENERGIA da Home por camada (REGISTRO §31): o lobby mostra o custo, o ponto de retorno e o
 * teto do Lv; sem energia o botão não acende e a frase é um convite; ao acabar a energia a descida para com o
 * RESUMO das recompensas, grava o recorde no save e nunca toca nos corações.
 */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { setTxLanguage } from '../utils/i18n';
import { screen, fireEvent, act, cleanup } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { DungeonGame } from './DungeonGame';
import { GameStateProvider } from '../contexts/GameStateContext';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { dungeonDayOf } from '../utils/dungeonIdle';

vi.mock('../utils/combate/group', async importOriginal => {
  const real = await importOriginal<typeof import('../utils/combate/group')>();
  return {
    ...real,
    groupFightSteps: function* (player: never, foes: never, opts: never) {
      const fracos = (foes as unknown as Array<{ combatant: { hp: number } }>).map(f => ({ ...f, combatant: { ...f.combatant, hp: f.combatant.hp * 0.05 } }));
      const g = real.groupFightSteps(player, fracos as never, opts);
      let r = g.next();
      while (!r.done) { const ans: number | undefined = yield r.value; r = g.next(ans); }
      return r.value;
    },
  };
});
vi.mock('../utils/sounds', () => ({ isMuted: () => false, playAttack: vi.fn(), playAttackRanged: vi.fn(), playSpecial: vi.fn(), playImpactoEspecial: vi.fn(), playAvisoPesadelo: vi.fn(), playVictory: vi.fn(), playDefend: vi.fn(), playCharge: vi.fn(), playDefeat: vi.fn(), playFeed: vi.fn(), playTaskComplete: vi.fn() }));
beforeEach(() => { vi.spyOn(Math, 'random').mockReturnValue(0.3); localStorage.clear(); });
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); localStorage.clear(); });

const avancar = async (ms: number) => { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); };
const salvo = () => JSON.parse(localStorage.getItem(STORAGE_KEYS.GAME_STATE) ?? '{}');

function montar(save: Record<string, unknown>, language: 'en-US' | 'pt-BR' = 'en-US') {
  localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify(save));
  setTxLanguage(language === 'pt-BR' ? 'pt-BR' : 'en-US');
  return renderWithCss(
    <GameStateProvider>
      <DungeonGame
        evolutionStage="rookie" language={language} petElement="fogo"
        onEnter={() => ({ ok: true, best: 0 })} onLose={() => {}} onHeartDrop={() => false}
        onGlitchtama={() => {}} onEnemyDefeated={() => {}} onEarnPoints={() => {}} onExit={() => {}}
      />
    </GameStateProvider>,
  );
}

describe('Masmorra — energia por camada', () => {
  it('lobby: mostra energia, custo, ponto de retorno e o teto do Lv (EN)', () => {
    montar({ energyPoints: 3, dungeonDepthRecord: 7, totalXP: 5000, perfectDays: 5 }); // Vínculo ≥ 8 (portão aberto) e Lv 6
    const plano = document.querySelector('[data-dungeon-plan]')!.textContent!;
    expect(plano).toMatch(/Starts at layer 8/);
    expect(plano).toMatch(/enough for 3 now/);
    expect(document.body.textContent).not.toMatch(/HP\s*\d+%/);
    expect(screen.getByText('Deepest')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Go down' }) as HTMLButtonElement).disabled).toBe(false);
  });

  it('sem energia: o botão não acende e a frase é convite, nunca cobrança (PT)', () => {
    montar({ energyPoints: 0 }, 'pt-BR');
    expect((screen.getByRole('button', { name: 'Descer' }) as HTMLButtonElement).disabled).toBe(true);
    const aviso = document.querySelector('[data-dungeon-no-energy]')!.textContent!;
    expect(aviso).toMatch(/conclua algo do seu dia/i);
    expect(aviso).not.toMatch(/precisa|deve|falhou|culpa/i);
  });

  it('com 1 de energia: desce UMA camada, para com o resumo, grava o recorde e gasta a energia — corações intactos', async () => {
    vi.useFakeTimers();
    montar({ energyPoints: 1, healthPoints: 2 });
    fireEvent.click(screen.getByRole('button', { name: 'Go down' }));
    for (let t = 0; t < 600_000 && !document.querySelector('[data-dungeon-ended]'); t += 1000) await avancar(1000);
    const fim = document.querySelector('[data-dungeon-ended]')!;
    expect(fim.getAttribute('data-dungeon-ended')).toBe('energy');
    // Camadas limpas é o HERÓI (com uma escada por camada); "Mais fundo" aparece UMA vez, em destaque; as estatísticas sobem para o corpo da tela.
    expect(fim.querySelector('[data-result-hero]')!.textContent).toMatch(/Layers cleared1/);
    expect(fim.querySelectorAll('[data-result-unit]').length).toBe(1);
    expect(fim.querySelector('[data-result-deepest]')!.textContent).toMatch(/Deepest so farlayer 1/);
    expect((fim.textContent!.match(/Deepest so far/g) ?? []).length).toBe(1);
    expect(fim.querySelector('[data-result-stat="enemies"]')!.textContent).toMatch(/Creatures that stopped holding6/);
    expect(fim.querySelector('[data-result-stat="energy"]')!.textContent).toMatch(/Energy used1/);
    expect(fim.textContent).not.toMatch(/hearts are untouched|sealed for now/); // as duas frases saíram da tela (dono, 28/10/2026)
    expect(screen.queryByRole('button', { name: 'Go down again' })).toBeNull(); // sem energia, não oferece descer de novo
    const s = salvo();
    expect(s.energyPoints).toBe(0);
    expect(s.dungeonDepthRecord).toBe(1);
    expect(s.healthPoints).toBe(2);
  }, 60_000);
});

describe('Masmorra — SEM limite diário (REGISTRO §451): só a energia freia', () => {
  const hoje = () => dungeonDayOf({}, Date.now());

  it('com o antigo teto de 5 andares já batido hoje o botão ACENDE (há energia) e não há frase de "descansa até amanhã"', () => {
    montar({ energyPoints: 8, dungeonDaily: { day: hoje(), layers: 5 } }, 'en-US');
    expect((screen.getByRole('button', { name: 'Go down' }) as HTMLButtonElement).disabled).toBe(false);
    expect(document.querySelector('[data-dungeon-daily-limit]')).toBeNull();
    expect(document.querySelector('[data-dungeon-no-energy]')).toBeNull();
  });

  it('o lobby mostra a contagem do dia como estatística, sem "de N"', () => {
    montar({ energyPoints: 8, dungeonDaily: { day: hoje(), layers: 2 } }, 'en-US');
    expect(document.querySelector('[data-dungeon-plan]')!.textContent).toMatch(/enough for 8 now/);
    expect(document.querySelector('[data-dungeon-plan]')!.textContent).toMatch(/today: 2 floors/);
    expect(document.querySelector('[data-dungeon-plan]')!.textContent).not.toMatch(/ of 5/);
  });

  it('sem energia o botão apaga e a frase é calma (energia volta com o tempo)', () => {
    montar({ energyPoints: 0, dungeonDaily: { day: hoje(), layers: 2 } }, 'en-US');
    expect((screen.getByRole('button', { name: 'Go down' }) as HTMLButtonElement).disabled).toBe(true);
    expect(document.querySelector('[data-dungeon-no-energy]')!.textContent).toMatch(/returns with time/);
  });

  it('a contagem de ONTEM não importa: o dia virou, o botão acende', () => {
    montar({ energyPoints: 8, dungeonDaily: { day: '2020-01-01', layers: 99 } }, 'en-US');
    expect((screen.getByRole('button', { name: 'Go down' }) as HTMLButtonElement).disabled).toBe(false);
  });
});
