// @vitest-environment jsdom
/**
 * 11/10/2026, pedido do dono:
 *  (4) "diferença de som entre ataque FÍSICO e ataque RANGED" — o golpe básico soa pelo TIPO do ataque do combatente;
 *  (5) "quando usar o ESPECIAL, o efeito visual aumenta: ranged lança a esfera MAIOR (mesmo ícone), corte faz um corte
 *      MAIOR" — escala do FX no especial, e o movimento reduzido tem o seu lugar no bloco canônico do CSS.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, act } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const som = vi.hoisted(() => ({ playAttack: vi.fn(), playAttackRanged: vi.fn(), playSpecial: vi.fn(), playImpactoEspecial: vi.fn(), playAvisoPesadelo: vi.fn(), playVictory: vi.fn(), playDefend: vi.fn(), playCharge: vi.fn(), playDefeat: vi.fn() }));
vi.mock('../../utils/sounds', () => som);

import { BattleStage, ORB_PX, ORB_PX_SPECIAL, SLASH_SCALE, SLASH_SCALE_SPECIAL, type StageAction, type StageFighter } from './BattleStage';
import { impactMs, SPECIAL_INTRO_MS } from '../../utils/combatFx';
import { CATEGORIA_DO_SOM } from '../../utils/loudness';

afterEach(() => { cleanup(); vi.useRealTimers(); vi.clearAllMocks(); });

const me: StageFighter = { key: 'me', sprite: 'me.png', name: 'Eu', hp: 40, maxHp: 80, element: 'fogo', energy: 0.3 };
const foe: StageFighter = { key: 0, sprite: 'foe.png', name: 'Rival', hp: 30, maxHp: 60, element: 'agua' };
const base = { scene: '#123', me, foes: [foe], title: 'Arena', closeLabel: 'Sair', onClose: () => {} };
const acao = (kind: StageAction['kind'], strike?: 'melee' | 'ranged'): StageAction => ({ id: 1, actor: 'me', foe: 0, kind, strike, element: 'fogo' });

describe('(4) o som do golpe acompanha o TIPO do ataque', () => {
  it('físico (melee) soa o SOCO; à distância (ranged) soa o DISPARO — nunca os dois, e nunca o do outro tipo', () => {
    vi.useFakeTimers();
    render(<BattleStage {...base} action={acao('melee')} />);
    act(() => { vi.advanceTimersByTime(impactMs('melee', false) + 20); });
    expect(som.playAttack).toHaveBeenCalledTimes(1);
    expect(som.playAttackRanged).not.toHaveBeenCalled();
    cleanup(); vi.clearAllMocks();
    render(<BattleStage {...base} action={acao('ranged')} />);
    act(() => { vi.advanceTimersByTime(impactMs('ranged', false) + 20); });
    expect(som.playAttackRanged).toHaveBeenCalledTimes(1);
    expect(som.playAttack).not.toHaveBeenCalled();
  });

  it('o inimigo também: o tipo é do atacante, de qualquer lado', () => {
    vi.useFakeTimers();
    render(<BattleStage {...base} action={{ ...acao('ranged'), actor: 'foe' }} />);
    act(() => { vi.advanceTimersByTime(impactMs('ranged', false) + 20); });
    expect(som.playAttackRanged).toHaveBeenCalledTimes(1);
  });

  it('o especial segue com o som do especial, seja a forma que for (não soma o do básico)', () => {
    vi.useFakeTimers();
    render(<BattleStage {...base} action={acao('special', 'ranged')} />);
    act(() => { vi.advanceTimersByTime(SPECIAL_INTRO_MS + 3000); });
    expect(som.playSpecial).toHaveBeenCalledTimes(1);
    expect(som.playAttack).not.toHaveBeenCalled();
    expect(som.playAttackRanged).not.toHaveBeenCalled();
  });

  it('R-CAT: os dois são o MESMO evento (golpe de combate) → a mesma categoria `arcade`', () => {
    expect(CATEGORIA_DO_SOM.playAttackRanged).toBe(CATEGORIA_DO_SOM.playAttack);
    expect(CATEGORIA_DO_SOM.playAttack).toBe('arcade');
  });
});

describe('(5) o especial faz o efeito MAIOR (mesma arte, em escala)', () => {
  const tamanho = (el: Element | null) => parseInt((el as HTMLElement).style.width, 10);

  it('à distância: a esfera do especial é MAIOR que a do básico, e leva a marca `.sm-bs-big` (a animação cresce)', () => {
    const basico = render(<BattleStage {...base} action={acao('ranged')} />);
    const orbBasico = basico.container.querySelector('[data-stage-fx="sm-bs-fly"]');
    const tBasico = tamanho(orbBasico);
    expect(orbBasico?.classList.contains('sm-bs-big')).toBe(false);
    cleanup();
    const esp = render(<BattleStage {...base} action={acao('special', 'ranged')} />);
    const orbEsp = esp.container.querySelector('[data-stage-fx="sm-bs-fly"]');
    expect(tamanho(orbEsp)).toBeGreaterThan(tBasico);
    expect(tamanho(orbEsp) / tBasico).toBeCloseTo(ORB_PX_SPECIAL / ORB_PX, 1);
    expect(orbEsp?.classList.contains('sm-bs-big')).toBe(true);
    // MESMO ícone: a arte é a do elemento, só em escala
    expect(orbEsp?.querySelector('img')?.getAttribute('src')).toBe(orbBasico?.querySelector('img')?.getAttribute('src'));
  });

  it('física: o corte do especial é MAIOR que o do básico, com a mesma arte', () => {
    const basico = render(<BattleStage {...base} action={acao('melee')} />);
    const cBasico = basico.container.querySelector('[data-stage-fx="sm-bs-pop"][data-stage-fx-big]');
    expect(cBasico).toBeNull(); // o corte do básico não é marcado
    const sBasico = [...basico.container.querySelectorAll('[data-stage-fx="sm-bs-pop"]')].map(tamanho);
    cleanup();
    const esp = render(<BattleStage {...base} action={acao('special', 'melee')} />);
    const corte = esp.container.querySelector('[data-stage-fx="sm-bs-pop"][data-stage-fx-big="1"]');
    expect(corte).not.toBeNull();
    expect(tamanho(corte)).toBeGreaterThan(Math.max(...sBasico));
    expect(SLASH_SCALE_SPECIAL).toBeGreaterThan(SLASH_SCALE);
  });

  it('o CSS: `.sm-bs-big` tem animação própria que cresce, e movimento reduzido está no bloco CANÔNICO', () => {
    const css = readFileSync(join(__dirname, '..', '..', 'index.css'), 'utf-8');
    expect(css).toMatch(/\.sm-bs-fly\.sm-bs-big\s*\{\s*animation-name:\s*sm-bs-fly-big;/);
    expect(css).toMatch(/\.sm-bs-pop\.sm-bs-big\s*\{\s*animation-name:\s*sm-bs-pop-big;/);
    // o bloco canônico de movimento reduzido (o primeiro `@media (prefers-reduced-motion: reduce)` com as regras da cena)
    const canonico = css.slice(css.indexOf('.sm-bs-lunge, .sm-bs-fly, .sm-bs-cast, .sm-bs-hit'), css.indexOf('.sm2-viewport { animation: none !important; }'));
    expect(canonico).toContain('.sm-bs-fly.sm-bs-big { display: none !important; }');
    expect(canonico).toContain('.sm-bs-pop.sm-bs-big { animation-name: sm-bs-flash !important; }');
    // e não há um SEGUNDO bloco de movimento reduzido para o especial maior fora do canônico
    expect(css.split('.sm-bs-fly.sm-bs-big { display: none').length - 1).toBe(1);
  });
});

describe('(D-86..D-90, 19/10/2026) o mapa evento → efeito da cena de combate', () => {
  const sons = ['playAttack', 'playAttackRanged', 'playDefend', 'playCharge', 'playSpecial'] as const;
  const chamados = () => sons.filter(n => som[n].mock.calls.length > 0);

  it('D-87: golpe BLOQUEADO soa a DEFESA no impacto — e só ela (nem o corte nem o mágico)', () => {
    vi.useFakeTimers();
    render(<BattleStage {...base} action={{ ...acao('melee'), actor: 'foe', shield: 'fogo' }} />);
    act(() => { vi.advanceTimersByTime(impactMs('melee', false) - 30); });
    expect(chamados()).toEqual([]);
    act(() => { vi.advanceTimersByTime(60); });
    expect(chamados()).toEqual(['playDefend']);
    cleanup(); vi.clearAllMocks();
    render(<BattleStage {...base} action={{ ...acao('ranged'), actor: 'foe', shield: 'fogo' }} />);
    act(() => { vi.advanceTimersByTime(impactMs('ranged', false) + 20); });
    expect(chamados()).toEqual(['playDefend']);
  });

  it('D-86/D-88: sem bloqueio, físico = corte e à distância = mágico', () => {
    vi.useFakeTimers();
    render(<BattleStage {...base} action={acao('melee')} />);
    act(() => { vi.advanceTimersByTime(impactMs('melee', false) + 20); });
    expect(chamados()).toEqual(['playAttack']);
  });

  it('D-89/D-90: o especial do INIMIGO carrega no começo da cena e SOLTA ~300 ms antes do fim da introdução', () => {
    vi.useFakeTimers();
    render(<BattleStage {...base} action={{ ...acao('special', 'ranged'), actor: 'foe' }} />);
    act(() => { vi.advanceTimersByTime(5); });
    expect(chamados()).toEqual(['playCharge']);
    act(() => { vi.advanceTimersByTime(SPECIAL_INTRO_MS - 300); });
    expect(chamados()).toEqual(['playCharge', 'playSpecial']);
    expect(som.playCharge).toHaveBeenCalledTimes(1);
  });

  it('D-89: o jogador que MIROU o anel (`charging`) já ouviu a carga — o especial dele não a repete', () => {
    vi.useFakeTimers();
    const r = render(<BattleStage {...base} charging />);
    expect(som.playCharge).toHaveBeenCalledTimes(1);
    r.rerender(<BattleStage {...base} charging={false} action={acao('special', 'ranged')} />);
    act(() => { vi.advanceTimersByTime(SPECIAL_INTRO_MS + 50); });
    expect(som.playCharge).toHaveBeenCalledTimes(1);
    expect(som.playSpecial).toHaveBeenCalledTimes(1);
  });

  it('D-89: especial automático (sem anel) carrega na hora; o seguinte, de novo', () => {
    vi.useFakeTimers();
    const r = render(<BattleStage {...base} action={acao('special', 'melee')} />);
    act(() => { vi.advanceTimersByTime(5); });
    expect(som.playCharge).toHaveBeenCalledTimes(1);
    r.rerender(<BattleStage {...base} action={{ ...acao('special', 'melee'), id: 2 }} />);
    act(() => { vi.advanceTimersByTime(5); });
    expect(som.playCharge).toHaveBeenCalledTimes(2);
  });

  it('os 7 efeitos são `arcade` (R-CAT: o evento é combate)', () => {
    for (const n of ['playAttack', 'playDefend', 'playAttackRanged', 'playCharge', 'playSpecial', 'playVictory', 'playDefeat']) {
      expect(CATEGORIA_DO_SOM[n], n).toBe('arcade');
    }
  });
});

describe('(6) corte × concussão (05/11/2026): só o acabamento do golpe corpo a corpo troca', () => {
  const fx = (c: HTMLElement) => Array.from(c.querySelectorAll('[data-stage-fx]'));
  const imgs = (c: HTMLElement) => fx(c).map(d => d.querySelector('img')?.getAttribute('src') ?? d.getAttribute('style') ?? '');
  it('concussão: a mesma investida, SEM o corte e COM o splash do impacto; sem projétil; o som é o do corpo a corpo', () => {
    vi.useFakeTimers();
    const corte = render(<BattleStage {...base} action={{ ...acao('melee'), impacto: 'corte' }} />);
    const comCorte = fx(corte.container).length;
    cleanup(); vi.clearAllMocks();
    const conc = render(<BattleStage {...base} action={{ ...acao('melee'), impacto: 'concussao' }} />);
    const comConc = fx(conc.container).length;
    expect(comConc).toBe(comCorte); // um efeito no alvo nos dois casos: o corte sai, o splash entra
    expect(conc.container.querySelectorAll('[data-stage-fx="sm-bs-fly"]').length).toBe(0); // sem projétil
    expect(imgs(conc.container)).not.toEqual(imgs(corte.container));
    act(() => { vi.advanceTimersByTime(impactMs('melee', false) + 20); });
    expect(som.playAttack).toHaveBeenCalledTimes(1);
    expect(som.playAttackRanged).not.toHaveBeenCalled();
  });
  it('ausente = corte (nada muda para quem não passa o campo)', () => {
    vi.useFakeTimers();
    const a = render(<BattleStage {...base} action={acao('melee')} />);
    const html = a.container.innerHTML;
    cleanup();
    const b = render(<BattleStage {...base} action={{ ...acao('melee'), impacto: 'corte' }} />);
    expect(b.container.innerHTML).toBe(html);
  });
  it('movimento reduzido: sem corte nos dois (só o flash do impacto), igual', () => {
    const mm = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
    try {
      const a = render(<BattleStage {...base} action={{ ...acao('melee'), impacto: 'corte' }} />);
      const ha = a.container.innerHTML; cleanup();
      const b = render(<BattleStage {...base} action={{ ...acao('melee'), impacto: 'concussao' }} />);
      expect(b.container.innerHTML).toBe(ha);
    } finally { window.matchMedia = mm; }
  });
});

describe('ranged de CORTE (visual) e perspectiva do projétil', () => {
  it('cut: a lâmina (slash) voa do conjurador com --s0 pequeno; sem splash; orb comum sobe ~10%', () => {
    const { container, rerender } = render(<BattleStage {...base} action={{ ...acao('ranged'), cut: true }} />);
    const fly = container.querySelector('[data-stage-fx="sm-bs-fly"]') as HTMLElement;
    expect(fly.className).toContain('sm-bs-persp');
    expect(Number(fly.style.getPropertyValue('--s0'))).toBeLessThan(0.5);
    expect(fly.style.getPropertyValue('--s1')).toBe('1');
    expect(container.querySelector('[data-stage-fx="sm-bs-pop"]')).toBeNull();
    rerender(<BattleStage {...base} action={{ ...acao('ranged'), id: 2 }} />);
    const orb = container.querySelector('[data-stage-fx="sm-bs-fly"]') as HTMLElement;
    expect(orb.style.getPropertyValue('--s0')).toBe('1');
    expect(orb.style.getPropertyValue('--s1')).toBe('1.1');
  });
  it('por elemento: ranged com impacto corte vira lâmina; concussão (ou cut:false) segue esfera', () => {
    const { container } = render(<BattleStage {...base} action={{ ...acao('ranged'), impacto: 'corte' }} />);
    expect(Number((container.querySelector('[data-stage-fx="sm-bs-fly"]') as HTMLElement).style.getPropertyValue('--s0'))).toBeLessThan(0.5);
    cleanup();
    const c2 = render(<BattleStage {...base} action={{ ...acao('ranged'), impacto: 'corte', cut: false }} />);
    expect((c2.container.querySelector('[data-stage-fx="sm-bs-fly"]') as HTMLElement).style.getPropertyValue('--s0')).toBe('1');
  });
  it('inimigo → jogador: sai 1,1 e assenta em 1', () => {
    const { container } = render(<BattleStage {...base} action={{ ...acao('ranged'), actor: 'foe' }} />);
    const orb = container.querySelector('[data-stage-fx="sm-bs-fly"]') as HTMLElement;
    expect(orb.style.getPropertyValue('--s0')).toBe('1.1');
    expect(orb.style.getPropertyValue('--s1')).toBe('1');
  });
});
