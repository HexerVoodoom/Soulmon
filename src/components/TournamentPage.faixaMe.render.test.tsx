// @vitest-environment jsdom
/**
 * D-128 — a FAIXA não progredia: a linha do ranking leva o PID público, o cliente casava por saveId e nunca achava a
 * própria linha (jogador fora do top 50 ficava em Madeira com 500 pontos). Agora vale o `me` que o servidor envia.
 * D-127 — o reroll manda o trio da tela em `exclude` e o botão mostra quantos restam.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { render } from '../test/renderTx';
import { TournamentPage } from './TournamentPage';
import { xpForLevel, BOND_RANKED_MIN_LEVEL } from '../utils/bond';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const ficha = { hp: 150, atk: 12 };
const opp = (id: string) => ({ id, name: `Op${id}`, petName: `Bicho${id}`, stage: 'rookie', duel: ficha });
const montar = () => render(<TournamentPage
  saveId={'a'.repeat(32)} petStage="rookie" onMatchPlayed={() => {}} trophies={[]} language="pt-BR"
  emblems={0} onEarnEmblems={() => {}} totalXP={xpForLevel(BOND_RANKED_MIN_LEVEL)}
/>);

describe('Torneio: faixa e reroll', () => {
  it('D-128: lifetime 350 em `me` (pid ≠ saveId, fora da lista) mostra a insígnia de PRATA, não Madeira', async () => {
    vi.stubGlobal('fetch', vi.fn((url: string) => {
      const u = String(url);
      if (/action=opponents/.test(u)) return Promise.resolve(new Response(JSON.stringify({ opponents: [], me: { duel: ficha }, matchesLeft: 5 })));
      if (/action=rank/.test(u)) return Promise.resolve(new Response(JSON.stringify({ rank: [], me: { id: 'p'.repeat(24), points: 40, lifetime: 350 } })));
      return new Promise(() => {});
    }));
    const { container } = montar();
    await waitFor(() => expect(container.querySelector('[data-torneio-rank] [data-tier-insignia="prata"]')).not.toBeNull());
  });

  it('D-127: o reroll envia o trio atual em `exclude`, troca a lista e conta 3 → 2', async () => {
    const urls: string[] = [];
    vi.stubGlobal('fetch', vi.fn((url: string) => {
      const u = String(url);
      urls.push(u);
      if (/action=opponents/.test(u)) {
        const r = /reroll=1/.test(u);
        return Promise.resolve(new Response(JSON.stringify({ opponents: r ? [opp('p4'), opp('p5'), opp('p6')] : [opp('p1'), opp('p2'), opp('p3')], me: { duel: ficha }, matchesLeft: 5, rerolled: false, rerollsLeft: r ? 2 : 3 })));
      }
      if (/action=rank/.test(u)) return Promise.resolve(new Response(JSON.stringify({ rank: [] })));
      return new Promise(() => {});
    }));
    montar();
    const btn = await screen.findByRole('button', { name: /Sortear outros 3 oponentes \(3\)/ });
    fireEvent.click(btn);
    await screen.findByRole('button', { name: 'Desafiar Opp4' });
    expect(decodeURIComponent(urls.find(u => /reroll=1/.test(u))!)).toContain('exclude=p1,p2,p3');
    expect(screen.getByRole('button', { name: /Sortear outros 3 oponentes \(2\)/ })).toBeTruthy();
  });

  it('D-126: o nome do rank do jogador aparece ao lado de "Rank" e cada oponente leva a insígnia da faixa no avatar', async () => {
    vi.stubGlobal('fetch', vi.fn((url: string) => {
      const u = String(url);
      if (/action=opponents/.test(u)) return Promise.resolve(new Response(JSON.stringify({ opponents: [{ ...opp('p1'), tier: 'ouro' }, opp('p2')], me: { duel: ficha }, matchesLeft: 5 })));
      if (/action=rank/.test(u)) return Promise.resolve(new Response(JSON.stringify({ rank: [], me: { id: 'p'.repeat(24), points: 40, lifetime: 120 } })));
      return new Promise(() => {});
    }));
    const { container } = montar();
    await waitFor(() => expect(container.querySelector('[data-torneio-rank-nome]')?.textContent).toBe('Bronze'));
    await waitFor(() => expect(container.querySelector('[data-opp-tier="ouro"] img[data-tier-insignia="ouro"]')).not.toBeNull());
    expect(container.querySelectorAll('[data-opp-tier]').length).toBe(1); // servidor antigo/sem faixa: sem selo
  });
});
