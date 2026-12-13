/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fireEvent, waitFor, cleanup } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { GuildSheet } from './GuildSheet';

vi.mock('./GroveRaidFight', () => ({ GroveRaidFight: () => null }));

const EU = 'a'.repeat(16);
const vista = () => ({
  id: 'g1', name: 'Roda', weekKey: '2026-W42', code: 'ABCD2345', isHost: true, size: 1, full: false,
  members: [{ id: EU, name: 'Eu', euMesmo: true }],
  presence: [], threadedToday: null, mine: {}, bosque: { stage: 'clareira', stageIndex: 1, perto: false, tide: { key: null, size: 'petala' }, ornaments: [] },
  gestures: [], gestureReceived: null, raid: null,
  casa: { nivel: 'haste', nivelIndex: 1, perto: true, progresso: { atual: 2, meta: 5 }, slots: [], mine: { slot: null, capReached: false } },
});
const plantio = (task: 'water' | 'protect' | null, mine: Record<string, unknown> = {}) => ({
  season: 'primavera', seasonKey: '2026-primavera', species: 'cerejeira', planted: true, canPlant: false,
  stage: 1, progress: 21, progressDays: 3, totalDays: 14, mature: false, level: 1, tier: 1, underAttack: task === 'protect',
  today: { waterOk: false, protectedToday: false }, mine: { wateredToday: false, canHarvest: false, task, canDraw: false, ...mine },
});

function mockServer(atual: () => unknown, extra: Record<string, () => unknown> = {}) {
  globalThis.fetch = vi.fn(async (url: string) => {
    const action = new URL(url, 'https://x.dev').searchParams.get('action')!;
    if (action === 'guildRewards') return new Response(JSON.stringify({ rewards: { pending: [], scenes: [], trophyOwned: false } }), { status: 200 });
    if (action === 'claPlantio') return new Response(JSON.stringify({ plantio: atual() }), { status: 200 });
    if (extra[action]) return new Response(JSON.stringify(extra[action]()), { status: 200 });
    return new Response(JSON.stringify({ guild: vista() }), { status: 200 });
  }) as never;
}
beforeEach(() => { try { localStorage.clear(); } catch { /* */ } });
afterEach(cleanup);

describe('D-136: as duas barras do Bosque têm nome', () => {
  it('a barra da planta mostra o progresso com rótulo; a da seiva diz que não é o crescimento', async () => {
    mockServer(() => plantio('water'));
    const { container } = render(<GuildSheet saveId={'x'.repeat(32)} metaDoDiaCumprida room="grove" cla={{ onReward: vi.fn() }} language="pt-BR" />);
    await waitFor(() => expect(container.querySelector('[data-plantio-barra]')).not.toBeNull());
    const barra = container.querySelector('[data-plantio-barra]')!;
    expect(barra.getAttribute('role')).toBe('progressbar');
    expect(barra.getAttribute('aria-valuenow')).toBe('3');
    expect(container.querySelector('[data-plantio-barra-rotulo]')!.textContent).toMatch(/Crescimento da árvore/);
    expect(container.querySelector('[data-plantio-dias]')).toBeNull(); // sem número na sala (contrato do Bosque)
    expect(container.querySelector('[data-grove-casa-barra-rotulo]')!.textContent).toMatch(/seiva do clã/);
  });
});
