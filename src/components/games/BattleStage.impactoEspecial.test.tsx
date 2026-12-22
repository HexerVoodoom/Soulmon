// @vitest-environment jsdom
/**
 * Impacto do especial (dono, 21/12/2026): quando o golpe ESPECIAL acerta, a cena treme (~360 ms), faz um clarão único e toca o
 * baque. O básico, o errado e o bloqueado não; com movimento reduzido não há tremor nem clarão (o baque, que é som, segue o mudo).
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { cleanup, act } from '@testing-library/react';
import { render } from '../../test/renderTx';

const som = vi.hoisted(() => ({
  isMuted: () => false, playAttack: vi.fn(), playAttackRanged: vi.fn(), playSpecial: vi.fn(), playVictory: vi.fn(), playDefend: vi.fn(),
  playCharge: vi.fn(), playDefeat: vi.fn(), playImpactoEspecial: vi.fn(),
}));
vi.mock('../../utils/sounds', () => som);

import { BattleStage, type StageAction, type StageFighter } from './BattleStage';
import { especialAcertou, introMs, impactMs } from '../../utils/combatFx';

afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

const me: StageFighter = { key: 'me', sprite: 'me.png', name: 'Eu', hp: 40, maxHp: 80, element: 'fogo', energy: 0.3 };
const foe: StageFighter = { key: 0, sprite: 'foe.png', name: 'Rival', hp: 30, maxHp: 60, element: 'agua' };
const base = { scene: '#123', me, foes: [foe], title: 'Arena', closeLabel: 'Sair', onClose: () => {} };
const golpe = (extra: Partial<StageAction> = {}): StageAction => ({ id: 7, actor: 'me', foe: 0, kind: 'special', strike: 'ranged', element: 'fogo', ...extra });
const basico: StageAction = { id: 8, actor: 'me', foe: 0, kind: 'ranged', element: 'fogo' };

/** Monta a cena, anda até o instante do impacto e devolve o container. */
function ate(action: StageAction, reduzido = false) {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduzido && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  const r = render(<BattleStage {...base} action={action} />);
  act(() => { vi.advanceTimersByTime(introMs(action.kind) + impactMs(action.kind, reduzido) + 50); });
  return r.container;
}
const treme = (c: HTMLElement) => /sm-bs-shake-[ab]/.test(c.querySelector('[data-stage-field]')?.className ?? '');
const clarao = (c: HTMLElement) => c.querySelector('[data-stage-impact-flash]');

describe('o gatilho (ponto único: especialAcertou)', () => {
  it('só o especial que acerta', () => {
    expect(especialAcertou({ kind: 'special' })).toBe(true);
    expect(especialAcertou({ kind: 'ranged' })).toBe(false);
    expect(especialAcertou({ kind: 'melee' })).toBe(false);
    expect(especialAcertou({ kind: 'special', miss: true })).toBe(false);
    expect(especialAcertou({ kind: 'special', shield: 'agua' })).toBe(false);
    expect(especialAcertou({ kind: 'special', selfOnly: true })).toBe(false);
  });
});

describe('o impacto na cena', () => {
  it('especial que acerta: baque + tremor no campo + um clarão', () => {
    const c = ate(golpe());
    expect(som.playImpactoEspecial).toHaveBeenCalledTimes(1);
    expect(treme(c)).toBe(true);
    expect(c.querySelectorAll('[data-stage-impact-flash]')).toHaveLength(1);
  });
  it('golpe básico: nada disso', () => {
    const c = ate(basico);
    expect(som.playImpactoEspecial).not.toHaveBeenCalled();
    expect(treme(c)).toBe(false);
    expect(clarao(c)).toBeNull();
  });
  it('especial bloqueado ou que errou: nada disso', () => {
    for (const extra of [{ shield: 'agua' }, { miss: true }]) {
      const c = ate(golpe(extra));
      expect(som.playImpactoEspecial).not.toHaveBeenCalled();
      expect(treme(c)).toBe(false);
      cleanup();
    }
  });
  it('movimento reduzido: sem tremor e sem clarão', () => {
    const c = ate(golpe(), true);
    expect(treme(c)).toBe(false);
    expect(clarao(c)).toBeNull();
  });
  it('o tremor só mexe em transform (nunca em layout) e não cria rolagem', () => {
    const css = require('node:fs').readFileSync('src/index.css', 'utf8') as string;
    const bloco = css.slice(css.indexOf('@keyframes sm-bs-shake-x'), css.indexOf('.sm-bs-shake-a'));
    expect(bloco).not.toMatch(/\b(left|top|margin|width|height|padding)\s*:/);
    const picos = [...bloco.matchAll(/translate\((-?[\d.]+)px, (-?[\d.]+)px\)/g)].map(m => Math.max(Math.abs(+m[1]), Math.abs(+m[2])));
    expect(Math.max(...picos)).toBeLessThanOrEqual(8);
    expect(css).toMatch(/\.sm-bs-shake-a, \.sm-bs-shake-b[^}]*animation: none !important/); // reduzido no bloco canônico
    expect(css).toMatch(/\.sm-bs-impact-flash \{ display: none !important/);
  });
});
