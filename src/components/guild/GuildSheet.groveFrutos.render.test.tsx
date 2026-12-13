/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fireEvent, waitFor, cleanup } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { GuildSheet } from './GuildSheet';

// A vitória da defesa é decisão do cliente: aqui ela é determinística (o combate em si tem teste próprio).
// §204: a luta é a BattleStage (teste próprio); aqui ela termina vencida assim que monta.
vi.mock('./GroveRaidFight', async () => {
  const { useEffect } = await import('react');
  return { GroveRaidFight: ({ onResult }: { onResult: (w: boolean) => void }) => { useEffect(() => { onResult(true); }, [onResult]); return null; } };
});

const EU = 'a'.repeat(16);
const ELE = 'b'.repeat(16);
const vista = () => ({
  id: 'g1', name: 'Roda', weekKey: '2026-W42', code: 'ABCD2345', isHost: true, size: 2, full: false,
  members: [{ id: EU, name: 'Eu', euMesmo: true }, { id: ELE, name: 'Ele', euMesmo: false }],
  presence: [], threadedToday: null, mine: {}, bosque: { stage: 'clareira', stageIndex: 1, perto: false, tide: { key: null, size: 'petala' }, ornaments: [] },
  gestures: [], gestureReceived: null, raid: null,
  casa: { nivel: 'haste', nivelIndex: 1, perto: false, slots: [], mine: { slot: null, capReached: false } },
});
const plantio = (over: Record<string, unknown> = {}) => ({
  season: 'primavera', seasonKey: '2026-primavera', species: 'girassol', planted: false, canPlant: true,
  stage: 0, mature: false, level: null, tier: null, today: { waterOk: false, protectedToday: false }, mine: { wateredToday: false, canHarvest: false }, ...over,
});

let calls: Array<{ action: string; body?: any }>;
let respostas: Record<string, (body: any) => { status?: number; json: unknown }>;
function mockServer(r: typeof respostas) {
  respostas = r;
  calls = [];
  globalThis.fetch = vi.fn(async (url: string, init?: any) => {
    const action = new URL(url, 'https://x.dev').searchParams.get('action')!;
    const body = init?.body ? JSON.parse(init.body) : undefined;
    calls.push({ action, body });
    if (action === 'guildRewards') return new Response(JSON.stringify({ rewards: { pending: [], scenes: [], trophyOwned: false } }), { status: 200 });
    const h = respostas[action];
    if (h) { const o = h(body); return new Response(JSON.stringify(o.json), { status: o.status ?? 200 }); }
    return new Response(JSON.stringify({ guild: vista() }), { status: 200 });
  }) as never;
}
beforeEach(() => { try { localStorage.clear(); } catch { /* */ } });
afterEach(cleanup);

describe('D-137: frutos pendurados na árvore', () => {
  const madura = (tier: number, canHarvest: boolean) => plantio({ species: 'cerejeira', planted: true, canPlant: false, stage: 4, mature: true, progress: 100, level: tier, tier, mine: { wateredToday: false, canHarvest } });
  const montar = () => render(<GuildSheet saveId={'x'.repeat(32)} language="pt-BR" metaDoDiaCumprida room="grove" cla={{ onReward: vi.fn() }} />);

  it('com fruto: até 3 ícones pendurados; tocar na árvore coleta; depois somem', async () => {
    let atual: any = madura(5, true); // tier absurdo: o teto é 3
    mockServer({
      claPlantio: () => ({ json: { plantio: atual } }),
      claColher: () => { atual = madura(5, false); return { json: { plantio: atual, fruit: { id: 'fruto-cerejeira-t3', especie: 'cerejeira', tier: 3, bits: 15 }, receipt: 'g1|2026-W42|2026-primavera' } }; },
    });
    const { container } = montar();
    await waitFor(() => expect(container.querySelector('[data-plantio-frutos]')).not.toBeNull());
    expect(container.querySelectorAll('[data-plantio-fruto-pendurado]')).toHaveLength(3);
    fireEvent.click(container.querySelector('[data-plantio-frutos]')!);
    await waitFor(() => expect(calls.some(c => c.action === 'claColher')).toBe(true));
    await waitFor(() => expect(container.querySelector('[data-plantio-frutos]')).toBeNull());
  });

  it('já colhida na semana (ou ainda crescendo): nenhum fruto pendurado; tier 1 pendura 1', async () => {
    mockServer({ claPlantio: () => ({ json: { plantio: madura(1, false) } }) });
    const a = montar();
    await waitFor(() => expect(a.container.querySelector('[data-plantio-colhido]')).not.toBeNull());
    expect(a.container.querySelector('[data-plantio-frutos]')).toBeNull();
    cleanup();
    mockServer({ claPlantio: () => ({ json: { plantio: madura(1, true) } }) });
    const b = montar();
    await waitFor(() => expect(b.container.querySelectorAll('[data-plantio-fruto-pendurado]')).toHaveLength(1));
  });
});
