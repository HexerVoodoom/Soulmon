// @vitest-environment jsdom
/** MISS x BLOQUEIO (dono, 30/11/2026): golpe que erra = o alvo desliza e sobe "Miss", sem escudo; o escudo é só do especial de defesa. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, renderHook, act } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { BattleStage, type StageAction, type StageFighter } from './BattleStage';
import { useGroupBattle, type GroupRound } from './useGroupBattle';
import { COMBAT_V3_ART_IDS, loadCombatV3Art } from '../../utils/combatV3Art';
import { dungeonFight, dungeonFightSeed, type DungeonPlayerCfg } from '../../utils/dungeonFight';
import { dungeonWaveOf } from '../../utils/dungeonAway';
import { soulCombatant } from '../../utils/soulXP';

const som = vi.hoisted(() => ({ playAttack: vi.fn(), playAttackRanged: vi.fn(), playSpecial: vi.fn(), playImpactoEspecial: vi.fn(), playAvisoPesadelo: vi.fn(), playVictory: vi.fn(), playDefend: vi.fn(), playCharge: vi.fn(), playDefeat: vi.fn() }));
vi.mock('../../utils/sounds', () => som);
afterEach(() => { cleanup(); vi.useRealTimers(); vi.clearAllMocks(); vi.unstubAllGlobals(); });

const me: StageFighter = { key: 'me', sprite: 'me.png', name: 'Eu', hp: 40, maxHp: 80, element: 'fogo' };
const foe: StageFighter = { key: 0, sprite: 'foe.png', name: 'Inimigo', hp: 30, maxHp: 60, element: 'agua' };
const base = { me, foes: [foe], title: 'Duelo', closeLabel: 'Sair', onClose: () => {} };
const srcs = () => [...document.querySelectorAll('img')].map((i) => i.getAttribute('src') ?? '');

describe('BattleStage — Miss', () => {
  const action: StageAction = { id: 1, actor: 'foe', foe: 0, kind: 'ranged', element: 'agua', miss: true };
  const hit = { id: 2, side: 'me' as const, foe: 0, value: 0, tag: 'Miss', miss: true };

  it('sem escudo, sem impacto, sem tremor e sem som de defesa; o alvo esquiva e o "Miss" sobe', () => {
    vi.useFakeTimers();
    render(<BattleStage {...base} action={action} hit={hit} />);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(srcs().some((s) => /defended|escudo-|impact/.test(s))).toBe(false);
    expect(document.querySelector('.sm-bs-hit')).toBeNull();
    expect(som.playDefend).not.toHaveBeenCalled();
    const slid = document.querySelectorAll('.sm-bs-miss');
    expect(slid.length).toBe(1);
    expect(slid[0].querySelector('[data-stage-sprite="me"]')).not.toBeNull();
    const text = document.querySelector('.sm-bs-miss-text')!;
    expect(text.textContent).toBe('Miss');
  });

  it('avanço rápido: o elástico e o "Miss" continuam, só mais curtos', () => {
    render(<BattleStage {...base} action={action} hit={hit} fast />);
    const el = document.querySelector<HTMLElement>('.sm-bs-miss')!;
    expect(el.style.getPropertyValue('--bs-miss-dur')).toBe('300ms');
    expect(document.querySelector('.sm-bs-miss-text')).not.toBeNull();
    expect(readFileSync('src/index.css', 'utf8')).toMatch(/@keyframes sm-bs-miss \{[^\n]*30% \{ transform: translateX\(28px\)[^\n]*68% \{ transform: translateX\(-22px\)/);
  });

  it('avanço rápido: o efeito de status (burn) segue em loop', async () => {
    await Promise.all(COMBAT_V3_ART_IDS.map((id) => loadCombatV3Art(id)));
    render(<BattleStage {...base} me={{ ...me, status: [{ kind: 'dot', turns: 2 }] }} fast />);
    expect(document.querySelector('[data-stage-fx-loop="dot"]')).not.toBeNull();
  }, 90_000);

  it('movimento reduzido: sem deslize (o texto fica, só com fade)', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    render(<BattleStage {...base} action={action} hit={hit} />);
    expect(document.querySelector('.sm-bs-miss')).toBeNull();
    expect(document.querySelector('.sm-bs-miss-text')).not.toBeNull();
    const css = readFileSync('src/styles/lazy/BattleStage.css', 'utf8');
    const reduced = css.slice(css.lastIndexOf('@media (prefers-reduced-motion: reduce)'));
    expect(reduced).toMatch(/\.sm-bs-miss\b[^{]*\{[^}]*animation: none/);
    expect(reduced).toMatch(/\.sm-bs-miss-text[^{]*\{[^}]*sm-bs-miss-fade/);
  });
});

describe('useGroupBattle — erro x escudo', () => {
  const cfg = (family: DungeonPlayerCfg['family']): DungeonPlayerCfg => ({ combatant: soulCombatant({ evolutionStage: 'champion' }), family });
  const enemy = dungeonWaveOf(1, 1, cfg('direct').combatant.level, 'champion')[0];

  /** Roda até o 1º golpe do inimigo aparecer na cena. */
  async function primeiroGolpeSofrido(family: DungeonPlayerCfg['family'], startEnergy: number, foeScale: number) {
    vi.useFakeTimers();
    const round = (): GroupRound => {
      const f = dungeonFight(cfg(family), enemy.foe, dungeonFightSeed(1, enemy.floor, enemy.slot), false);
      return { player: f.player, foes: f.foes, seed: f.seed, startHp: 1, startEnergy, hitScale: (who) => (who === 0 ? 0.1 : foeScale), castScale: () => 1 };
    };
    const { result } = renderHook(() => useGroupBattle({
      running: true, paused: false, reduced: false, runKey: 1, seed: 7, round, torcida: false, onEnd: () => {},
      autoSpecial: { ring: () => 'bom', dodge: () => 'nada' },
      scene: () => ({ playerMaxHp: 100, foeMaxHp: [100], playerElement: () => 'fogo', foeElement: () => 'agua', playerKind: () => 'melee', foeKind: () => 'melee', labels: { blocked: 'Defendeu!', ring: { ruim: 'r', bom: 'b', otimo: 'o' }, dodge: {} } }),
    }));
    for (let t = 0; t < 60_000; t += 100) {
      await act(async () => { await vi.advanceTimersByTimeAsync(100); });
      const h = result.current.hits.find((x) => x.side === 'me' && x.foe === 0 && x.tag !== undefined);
      if (h && result.current.action?.actor === 'foe') return { hit: h, action: result.current.action };
    }
    throw new Error('nenhum golpe sofrido');
  }

  it('defesa automática perfeita = Miss, nunca escudo', async () => {
    const { hit, action } = await primeiroGolpeSofrido('direct', 0, 0);
    expect(hit).toMatchObject({ miss: true, tag: 'Miss', value: 0 });
    expect(action.shield ?? null).toBeNull();
    expect(action.miss).toBe(true);
  });

  it('o especial de escudo absorvendo o golpe = bloqueio, nunca Miss', async () => {
    const { hit, action } = await primeiroGolpeSofrido('shield', 100, 0.1);
    expect(hit.tag).toBe('Defendeu!');
    expect(hit.miss).toBeFalsy();
    expect(action.shield).toBe('fogo');
    expect(action.miss).toBeFalsy();
  });
});
