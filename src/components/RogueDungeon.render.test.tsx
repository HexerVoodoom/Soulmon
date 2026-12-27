// @vitest-environment jsdom
import { describe, expect, it, vi, beforeAll } from 'vitest';
import { act, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { render } from '../test/renderTx';
import { afterEach } from 'vitest';
import { RogueDungeon } from './RogueDungeon';
import { closeTopBackLayer } from '../utils/backStack';
import { loadDinoGame, loadEcoGame, loadMatch3Game, loadPatchesGame, loadRPSGame } from './nav/playPrefetch';
import { combatantAt, REFERENCE_BUILDS } from '../utils/combate/level';
import { challengeFor, emptyRun, pathsFor, rogueBits, type RogueRun } from '../utils/rogueDungeon';

// Só o Zip é trocado por um stub (clicar = resolver o puzzle); os demais jogos são os reais.
vi.mock('./mente/ZipGame', () => ({
  ZipGame: ({ challenge }: { challenge?: { onResult: (w: boolean) => void } }) => (
    <button type="button" data-zip-stub onClick={() => challenge?.onResult(true)}>solve</button>
  ),
}));

afterEach(cleanup);

// Os jogos reais e a luta entram por `lazy()`; o 1º caso que abre um deles pagava o import frio do grafo inteiro DENTRO do
// teto do teste (24,5 s medido sob carga, contra um teto de 15 s). Paga aqui, num hook com teto próprio; os casos esperam
// só o ESTADO (o jogo/luta montado).
beforeAll(async () => {
  await Promise.all([loadDinoGame(), loadEcoGame(), loadMatch3Game(), loadPatchesGame(), loadRPSGame(), import('./RogueFight'), import('./SoulBarrage')]);
}, 180_000);
const D = '2026-10-25';
const combatant = combatantAt(20, REFERENCE_BUILDS.balanced);

describe('RogueDungeon', () => {
  it('mostra 3 caminhos no passo livre e resolve um puzzle', () => {
    const onChange = vi.fn();
    const { container } = render(<RogueDungeon language="en-US" todayKey={D} onChange={onChange} combatant={combatant} />);
    expect(container.querySelectorAll('[data-rogue-path]')).toHaveLength(3);
    const puzzle = container.querySelector('[data-rogue-path="puzzle"], [data-rogue-path="explore"]') as HTMLElement;
    fireEvent.click(puzzle);
    expect(container.querySelector('[data-rogue-challenge]')).not.toBeNull();
  });
  it('caminho de desafio monta um jogo REAL em modo desafio; sair = derrota que volta ao mapa', async () => {
    const onChange = vi.fn();
    const { container } = render(<RogueDungeon language="en-US" todayKey={D} onChange={onChange} combatant={combatant} />);
    fireEvent.click(container.querySelector('[data-rogue-path="explore"]') as HTMLElement);
    await waitFor(() => expect(container.querySelector('[data-rogue-game]')).not.toBeNull());
    const exit = await waitFor(() => {
      const b = container.querySelector('[data-game-close-start], [data-game-close-end]') as HTMLElement | null;
      if (!b) throw new Error('jogo ainda carregando');
      return b;
    }, { timeout: 40000 });
    fireEvent.click(exit);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ step: 1, won: 0, over: false })));
  }, 60000);
  it('vitória do jogo volta ao mapa com o passo vencido e bônus pendente', async () => {
    const onChange = vi.fn();
    let step = 0;
    while (step < 15 && !(pathsFor(D, step).includes('puzzle') && challengeFor(D, step, 'puzzle').game === 'zip')) step++;
    const saved: RogueRun = { ...emptyRun(D), step };
    const { container } = render(<RogueDungeon language="en-US" todayKey={D} saved={saved} onChange={onChange} combatant={combatant} />);
    fireEvent.click(container.querySelector('[data-rogue-path="puzzle"]') as HTMLElement);
    const win = await waitFor(() => {
      const b = container.querySelector('[data-zip-stub]') as HTMLElement | null;
      if (!b) throw new Error('stub ainda carregando');
      return b;
    });
    fireEvent.click(win);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ step: step + 1, won: 1, bonusPending: true }));
  });
  it('chefe (combate) no 5º passo do andar, em PT', () => {
    const saved: RogueRun = { ...emptyRun(D), step: 4 };
    const { container } = render(<RogueDungeon language="pt-BR" todayKey={D} saved={saved} onChange={() => {}} combatant={combatant} />);
    const paths = container.querySelectorAll('[data-rogue-path]');
    expect(paths).toHaveLength(1);
    expect(paths[0].getAttribute('data-rogue-path')).toBe('combat');
    expect(container.textContent).toContain('Chefe');
  });
  it('N7: o Calabouço é um MAPA com os 3 andares como nós e a trilha em SVG; o nó atual leva o Soulmon', () => {
    const saved: RogueRun = { ...emptyRun(D), step: 9 };
    const { container } = render(<RogueDungeon language="en-US" todayKey={D} saved={saved} onChange={() => {}} combatant={combatant} onClose={() => {}} />);
    expect(container.querySelector('[data-rogue-map] svg path[data-rogue-trail-walked]')).not.toBeNull();
    const nodes = [...container.querySelectorAll('[data-rogue-node]')].map(n => n.getAttribute('data-rogue-node-state'));
    expect(nodes).toEqual(['done', 'current', 'locked']);
    expect(container.querySelectorAll('[data-rogue-pet]')).toHaveLength(1);
    expect(container.querySelector('[data-rogue-node="2"] [data-rogue-pet]')).not.toBeNull();
    expect(container.querySelector('[data-rogue-close]')).not.toBeNull();
    expect(container.querySelector('[data-rogue-list]')).toBeNull();
  });
  it('N7: escolher o combate abre a LUTA VISÍVEL (BattleStage) e não resolve o passo na hora', async () => {
    const onChange = vi.fn();
    const saved: RogueRun = { ...emptyRun(D), step: 4 };
    const { container } = render(<RogueDungeon language="en-US" todayKey={D} saved={saved} onChange={onChange} combatant={combatant} />);
    fireEvent.click(container.querySelector('[data-rogue-path="combat"]') as HTMLElement);
    await waitFor(() => expect(container.querySelector('[data-rogue-fight]')).not.toBeNull(), { timeout: 40000 });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ pending: 'combat', step: 4 })); // marcador, passo não resolvido
    expect(container.querySelector('[data-rogue-sheet]')).toBeNull();
  }, 60000);
  it('R2-02: voltar do sistema no meio da luta abre a confirmação de saída, sem escapar da derrota', async () => {
    const onChange = vi.fn();
    const saved: RogueRun = { ...emptyRun(D), step: 4 };
    const { container } = render(<RogueDungeon language="en-US" todayKey={D} saved={saved} onChange={onChange} combatant={combatant} onClose={() => {}} />);
    fireEvent.click(container.querySelector('[data-rogue-path="combat"]') as HTMLElement);
    await waitFor(() => expect(container.querySelector('[data-rogue-fight]')).not.toBeNull(), { timeout: 40000 });
    act(() => { expect(closeTopBackLayer()).toBe(true); });
    expect(container.querySelector('[data-stage-confirm]')).not.toBeNull();
    expect(onChange).toHaveBeenCalledTimes(1); // só o marcador do começo da luta
    fireEvent.click(container.querySelector('[data-stage-confirm-leave]') as HTMLElement);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ won: 0, step: expect.any(Number) }));
  }, 60000);
  it('fechar o app no meio da luta: ao reabrir conta como derrota, igual ao X', () => {
    const onChange = vi.fn();
    const saved: RogueRun = { ...emptyRun(D), step: 4, pending: 'combat' };
    render(<RogueDungeon language="en-US" todayKey={D} saved={saved} onChange={onChange} combatant={combatant} />);
    const gravado = onChange.mock.calls[0][0] as RogueRun;
    expect(gravado).toMatchObject({ step: 4, won: 0, hp: 0.01, hpAt: expect.any(Number) });
    expect(gravado.pending).toBeUndefined();
  });
  it('bônus pendente mostra 3 escolhas; outro dia ignora a incursão antiga', () => {
    const saved: RogueRun = { ...emptyRun(D), step: 1, won: 1, bonusPending: true };
    const a = render(<RogueDungeon language="en-US" todayKey={D} saved={saved} onChange={() => {}} combatant={combatant} />);
    expect(a.container.querySelectorAll('[data-rogue-bonus]')).toHaveLength(3);
    cleanup();
    const b = render(<RogueDungeon language="en-US" todayKey="2026-10-26" saved={saved} onChange={() => {}} combatant={combatant} />);
    expect(b.container.querySelectorAll('[data-rogue-bonus]')).toHaveLength(0);
    expect(b.container.querySelectorAll('[data-rogue-path]')).toHaveLength(3);
    expect(b.container.querySelector('[data-rogue-path="combat"]')).toBeNull(); // passos 1-4: só puzzle/minigame/mente, nunca combate
  });
  it('fim da incursão paga Bits uma vez e marca pago', () => {
    const onEarn = vi.fn();
    const onChange = vi.fn();
    const saved: RogueRun = { ...emptyRun(D), step: 5, won: 4, over: true };
    render(<RogueDungeon language="en-US" todayKey={D} saved={saved} onChange={onChange} combatant={combatant} onEarnPoints={onEarn} />);
    expect(onEarn).toHaveBeenCalledWith(rogueBits({ won: 4 }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ paid: true }));
  });
  it('cards: uma ação por opção, centralizados sobre o mapa, e tocar chama o mesmo handler', () => {
    const onChange = vi.fn();
    const { container } = render(<RogueDungeon language="en-US" todayKey={D} saved={emptyRun(D)} onChange={onChange} combatant={combatant} />);
    const cards = container.querySelector('[data-rogue-cards]') as HTMLElement;
    expect(cards).not.toBeNull();
    expect(container.querySelector('[data-rogue-map]')).not.toBeNull();
    expect(cards.style.justifyContent).toBe('center');
    const btns = [...cards.querySelectorAll('button[data-rogue-path]')] as HTMLElement[];
    expect(btns).toHaveLength(3);
    for (const b of btns) { expect(b.querySelector('svg, img, [data-icon], span')).not.toBeNull(); expect(b.textContent!.length).toBeGreaterThan(8); }
    const kind = pathsFor(D, 0).find(k => k !== 'combat' && k !== 'minigame')!;
    fireEvent.click(cards.querySelector(`[data-rogue-path="${kind}"]`) as HTMLElement);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ pending: kind }));
  });
  it('cards: o bônus também vem em cards e aplica o mesmo handler', () => {
    const onChange = vi.fn();
    const saved: RogueRun = { ...emptyRun(D), step: 1, won: 1, bonusPending: true };
    const { container } = render(<RogueDungeon language="pt-BR" todayKey={D} saved={saved} onChange={onChange} combatant={combatant} />);
    expect(container.querySelectorAll('[data-rogue-cards] button[data-rogue-bonus]')).toHaveLength(3);
    fireEvent.click(container.querySelector('[data-rogue-bonus]') as HTMLElement);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ bonusPending: false }));
  });
  it('HUD mostra a vida atual; save sem hp = cheia; ícone por andar no nó', () => {
    const full = render(<RogueDungeon language="en-US" todayKey={D} saved={emptyRun(D)} onChange={() => {}} combatant={combatant} />);
    const txt = (full.container.querySelector('[data-rogue-hp] .sm2-num') as HTMLElement).textContent!;
    const [a, b] = txt.split('/').map(Number);
    expect(a).toBe(b);
    expect(full.container.querySelectorAll('[data-rogue-floor-art] img')).toHaveLength(3);
    cleanup();
    const hurt = render(<RogueDungeon language="en-US" todayKey={D} saved={{ ...emptyRun(D), hp: 0.5 }} onChange={() => {}} combatant={combatant} />);
    const [c, d] = (hurt.container.querySelector('[data-rogue-hp] .sm2-num') as HTMLElement).textContent!.split('/').map(Number);
    expect(c).toBe(Math.round(d / 2));
  });
});
