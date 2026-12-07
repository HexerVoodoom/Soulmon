// @vitest-environment jsdom
/**
 * Modo ENERGIA (S46, `FUN_TICKETS_ATIVAS=false`) montado de verdade no AreaView + SalaoSheet: abrir cobra 1 energia, cada "jogar de novo" cobra mais 1,
 * sem energia não abre e a frase calma aparece. Jogos e pergunta do NPC são stubs (ver `AreaView.funSession.render.test.tsx`).
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { useState, type ComponentProps } from 'react';
import { fireEvent, act, screen, cleanup } from '@testing-library/react';
import { renderWithCss } from '../../test/renderEnv';
import { AreaView } from './AreaView';
import { funTicketStatus, startFunRound, type FunTicketState } from '../../utils/funTickets';

vi.mock('../SoulBarrage', () => ({
  SoulBarrage: ({ onReplayRound }: { onReplayRound?: () => boolean }) => (
    <div data-stub-game="barrage"><button type="button" data-replay onClick={() => onReplayRound?.()}>again</button></div>
  ),
}));
vi.mock('../play/MinigameModeGate', () => ({
  MinigameModeGate: ({ onPick, onBack }: { onPick: (l?: 1 | 2) => void; onBack: () => void }) => (
    <div>
      <button type="button" data-gate-pick="1" onClick={() => onPick(1)}>pick</button>
      <button type="button" data-gate-back onClick={onBack}>back</button>
    </div>
  ),
}));

let estado: FunTicketState;
function Harness({ energy }: { energy: number }) {
  const [s, setS] = useState<FunTicketState>({ energyPoints: energy, energyClock: { at: Date.now(), carry: 0 } });
  estado = s;
  const props = {
    area: 'jogos', language: 'pt-BR', initialSheet: 'salao',
    ownership: { ownedBackgrounds: [], equippedBackground: null, ownedFurniture: [], equippedDecor: {}, missionProgress: {} },
    actions: { onBuy: () => false, onEquip: () => {}, onEquipFurniture: () => {} },
    points: 0, emblems: 0, credits: 0, onExchangeCredits: async () => false,
    tournament: {}, evolutionStage: 'rookie', onEarnPoints: () => {},
    play: {
      funSession: {
        status: (now: number) => funTicketStatus(s, now, false),
        onStartRound: () => {
          const now = Date.now();
          if (!funTicketStatus(s, now, false).canPlay) return false;
          setS(prev => startFunRound(prev, now, false));
          return true;
        },
      },
    },
    labTab: 'evolution', onLabTab: () => {}, labContent: null, hallContent: () => null,
    guild: { saveId: 'x', metaDoDiaCumprida: false },
  } as unknown as ComponentProps<typeof AreaView>;
  return <AreaView {...props} />;
}

const q = (sel: string) => document.querySelector(sel) as HTMLElement | null;
const achar = (sel: string) => vi.waitFor(() => { const e = q(sel); if (!e) throw new Error(`sem ${sel}`); return e; }, { timeout: 45000 });
const toque = async (sel: string) => { const e = await achar(sel); await act(async () => { fireEvent.click(e); }); };
const abrirBarrage = async () => { await toque('[data-barrage-open]'); await toque('[data-gate-pick="1"]'); await screen.findByText('again', {}, { timeout: 20000 }); };

afterEach(cleanup);

describe('Salão no modo energia: fluxo real no AreaView', () => {
  it('abrir o jogo cobra 1 energia (3 → 2); não há painel nem modal de compra', async () => {
    renderWithCss(<Harness energy={3} />);
    await achar('[data-barrage-open]');
    expect(q('[data-fun-tickets]')).toBeNull();
    await abrirBarrage();
    expect(Math.floor(Number(estado.energyPoints))).toBe(2);
    expect(q('[data-ticket-buy-modal]')).toBeNull();
  }, 90000);

  it('cada "jogar de novo" cobra mais 1; sem energia a rodada não abre e a frase calma aparece', async () => {
    renderWithCss(<Harness energy={2} />);
    await abrirBarrage();
    expect(Math.floor(Number(estado.energyPoints))).toBe(1);
    await toque('[data-replay]');
    expect(Math.floor(Number(estado.energyPoints))).toBe(0);
    await toque('[data-replay]'); // sem energia: recusa, fecha o jogo e mostra a frase
    expect(q('[data-stub-game]')).toBeNull();
    await achar('[data-salao-no-energy]');
    expect(q('[data-ticket-buy-modal]')).toBeNull();
    expect(Math.floor(Number(estado.energyPoints))).toBe(0);
  }, 90000);

  it('sem energia, tocar em Jogar não abre o jogo, não cobra e mostra a frase', async () => {
    renderWithCss(<Harness energy={0} />);
    await toque('[data-barrage-open]');
    await achar('[data-salao-no-energy]');
    expect(q('[data-gate-pick]')).toBeNull();
    expect(estado.energyPoints).toBe(0);
  }, 90000);

  it('voltar da pergunta do NPC não gasta energia', async () => {
    renderWithCss(<Harness energy={3} />);
    await toque('[data-barrage-open]');
    await toque('[data-gate-back]');
    expect(Math.floor(Number(estado.energyPoints))).toBe(3);
  }, 90000);
});
