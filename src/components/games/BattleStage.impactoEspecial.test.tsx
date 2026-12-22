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
import { especialAcertou, introMs, impactMs, SPECIAL_BANNER_MS } from '../../utils/combatFx';
import { combatGlowColor, combatGlowParts, COR_VIVA, BS_INK_MIX } from '../../utils/combatArt';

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

describe('a faixa épica do nome (só o especial do jogador)', () => {
  const faixa = (actor: 'me' | 'foe') => {
    const { container } = render(<BattleStage {...base} specialLabel="Chama da Aurora Alta" action={golpe({ actor })} />);
    return container.querySelector('[data-stage-special]') as HTMLElement;
  };
  const css = () => require('node:fs').readFileSync('src/index.css', 'utf8') as string;

  it('jogador: rastro de borrão (sem placa), dura SPECIAL_BANNER_MS, só o nome é texto e não pega toque', () => {
    const f = faixa('me');
    expect(f.querySelector('.sm-bs-streak')).not.toBeNull();
    expect(f.querySelector('.sm-bs-plate')).toBeNull();
    expect(f.textContent).toBe('Chama da Aurora Alta');
    expect(f.style.pointerEvents).toBe('none');
    expect(f.style.getPropertyValue('--bs-dur')).toBe(`${SPECIAL_BANNER_MS}ms`);
    expect(SPECIAL_BANNER_MS).toBeGreaterThanOrEqual(1400);
    expect(SPECIAL_BANNER_MS).toBeLessThanOrEqual(1800);
    // some antes de o golpe acertar
    expect(SPECIAL_BANNER_MS).toBeLessThan(introMs('special') + impactMs('special', false));
  });
  it('inimigo: segue o nome simples', () => {
    expect(faixa('foe').querySelector('.sm-bs-streak')).toBeNull();
  });
  it('a fonte é local (OFL registrada) e cai para a Rubik/sistema no que ela não cobre', () => {
    const fs = require('node:fs');
    expect(css()).toContain("url('/fonts/kanit-900i-latin.woff2')");
    expect(css()).toMatch(/\.sm-bs-slam-text \{[^}]*font-family: 'Kanit', 'Rubik', system-ui/);
    expect(fs.existsSync('public/fonts/kanit-OFL.txt')).toBe(true);
    expect(fs.readFileSync('docs/Attributions.md', 'utf8')).toContain('kanit-900i-latin.woff2');
  });
  it('só transform/opacity, sem loop', () => {
    const c = css();
    const bloco = c.slice(c.indexOf('FAIXA ÉPICA'), c.indexOf('FIM DA FAIXA ÉPICA'));
    const frames = [...bloco.matchAll(/@keyframes [\w-]+ \{((?:[^{}]|\{[^{}]*\})*)\}/g)].map(m => m[1]).join(' ');
    expect(frames).toContain('translate');
    expect(frames).not.toMatch(/(^|[;{\s])(left|top|margin|width|height|padding|filter|background[\w-]*)\s*:/);
    expect(bloco).not.toContain('infinite');
  });
  it('movimento reduzido: faixa parada com fade; rastros, varredura, faíscas e clarão somem', () => {
    const c = css();
    expect(c).toMatch(/\.sm-bs-cutname, \.sm-bs-slam \{ animation-name: sm-bs-cutdim !important/);
    expect(c).toMatch(/\.sm-bs-slam-text \{ animation: none !important/);
    expect(c).toMatch(/\.sm-bs-slam-fx \{ display: none !important/);
  });
});

describe('as cores do rastro (cor do próprio elemento; os fios mostram os componentes da fusão)', () => {
  it.each(['fogo', 'plasma', 'supernova', 'genesis'])('%s', (element) => {
    const { container } = render(<BattleStage {...base} action={golpe({ element })} />);
    const f = container.querySelector('[data-stage-special]') as HTMLElement;
    expect(f.style.getPropertyValue('--bs-glow')).toBe(combatGlowColor(element));
    const fios = [...f.querySelectorAll<HTMLElement>('.sm-bs-streak i')].map(i => i.style.getPropertyValue('--bs-line'));
    const partes = combatGlowParts(element);
    expect(new Set(fios)).toEqual(new Set(partes));
  });
  it('base tem 1 cor; dupla, tripla e quádrupla têm 2, 3 e 4 componentes', () => {
    expect(['fogo', 'plasma', 'supernova', 'genesis'].map(e => combatGlowParts(e).length)).toEqual([1, 2, 3, 4]);
  });
});

describe('fusões: degradê vivo dos componentes, com contraste AA para o branco', () => {
  it('base não ganha degradê; fusão ganha uma parada por componente', () => {
    for (const [element, n] of [['fogo', 0], ['plasma', 2], ['supernova', 3], ['genesis', 4]] as const) {
      const { container } = render(<BattleStage {...base} action={golpe({ element })} />);
      const tinta = container.querySelector<HTMLElement>('.sm-bs-ink');
      if (!n) expect(tinta).toBeNull();
      else expect(tinta!.getAttribute('data-bs-cores')!.split(' ')).toHaveLength(n);
      cleanup();
    }
  });
  it('cada cor escurecida (BS_INK_MIX) dá 4,5:1 ou mais com o texto branco', () => {
    const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const lum = (c: number[]) => c.map(v => v / 255).map(v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
    for (const cor of Object.values(COR_VIVA)) {
      const c = rgb(cor).map((v, i) => v * BS_INK_MIX / 100 + rgb('#021011')[i] * (1 - BS_INK_MIX / 100));
      expect(1.05 / (lum(c) + .05), cor).toBeGreaterThanOrEqual(4.5);
    }
  });
});
