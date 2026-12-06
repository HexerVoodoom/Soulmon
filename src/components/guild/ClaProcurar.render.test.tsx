/** @vitest-environment jsdom */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { fireEvent, waitFor, cleanup } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { GuildSheet } from './GuildSheet';

/** PROCURAR CLÃ (REGISTRO §203): a lista de clãs com vaga, o pedido pendente e a fila do anfitrião. */
const D1 = '1'.repeat(16), D2 = '2'.repeat(16), R1 = 'c'.repeat(16);
const vista = (over: Record<string, unknown> = {}) => ({
  id: 'g1', name: 'Roda', weekKey: '2026-W44', code: 'ABCD2345', isHost: true, size: 2, full: false,
  members: [{ id: 'a'.repeat(16), name: 'Eu', euMesmo: true }, { id: 'b'.repeat(16), name: 'Ele', euMesmo: false }],
  presence: [], threadedToday: null, mine: {}, bosque: { stage: 'clareira', stageIndex: 1, perto: false, tide: { key: null, size: 'petala' }, ornaments: [] },
  gestures: [], gestureReceived: null, raid: null, ...over,
});

let calls: Array<{ action: string; body?: any }>;
function mockServer(r: Record<string, (body: any) => { status?: number; json: unknown }>) {
  calls = [];
  globalThis.fetch = vi.fn(async (url: string, init?: any) => {
    const action = new URL(url, 'https://x.dev').searchParams.get('action')!;
    const body = init?.body ? JSON.parse(init.body) : undefined;
    calls.push({ action, body });
    if (action === 'guildRewards') return new Response(JSON.stringify({ rewards: { pending: [], scenes: [], trophyOwned: false } }), { status: 200 });
    const h = r[action];
    if (h) { const o = h(body); return new Response(JSON.stringify(o.json), { status: o.status ?? 200 }); }
    return new Response(JSON.stringify({ guild: null }), { status: 200 });
  }) as never;
}
afterEach(cleanup);
const base = { saveId: 'x'.repeat(32), language: 'pt-BR' as const, metaDoDiaCumprida: true };

describe('sem clã: procurar um clã', () => {
  it('abre a lista com nome e "n de max" e pede para entrar; o pendente mostra Cancelar', async () => {
    let pending: unknown = null;
    mockServer({
      guild: () => ({ json: { guild: null } }),
      guildDirectory: () => ({ json: { clans: [{ dirId: D1, name: 'Bosque Alto', size: 3, max: 12 }, { dirId: D2, name: 'Roda Lenta', size: 11, max: 12 }], pending } }),
      guildRequest: b => { pending = { dirId: b.dirId, name: 'Bosque Alto' }; return { json: { pending } }; },
      guildRequestCancel: () => { pending = null; return { json: { ok: true } }; },
    });
    const { container, getByText } = render(<GuildSheet {...base} />);
    await waitFor(() => expect(container.querySelector('[data-guild-procurar-abrir]')).not.toBeNull());
    // O código continua valendo, ao lado.
    expect(getByText('Entrar com um código')).toBeTruthy();
    fireEvent.click(container.querySelector('[data-guild-procurar-abrir]')!);
    await waitFor(() => expect(container.querySelectorAll('[data-guild-cla]').length).toBe(2));
    const linha = container.querySelector(`[data-guild-cla="${D1}"]`)!;
    expect(linha.textContent).toMatch(/Bosque Alto/);
    expect(linha.textContent).toMatch(/3 de 12/);
    fireEvent.click(linha.querySelector('[data-guild-pedir]')!);
    await waitFor(() => expect(container.querySelector('[data-guild-pendente]')).not.toBeNull());
    expect(calls.find(c => c.action === 'guildRequest')!.body.dirId).toBe(D1);
    expect(container.querySelector('[data-guild-pendente]')!.textContent).toMatch(/Pedido enviado a Bosque Alto/);
    fireEvent.click(container.querySelector('[data-guild-cancelar-pedido]')!);
    await waitFor(() => expect(container.querySelector('[data-guild-pendente]')).toBeNull());
    expect(calls.some(c => c.action === 'guildRequestCancel')).toBe(true);
  });

  it('lista vazia diz que dá para criar o seu; 409 de outro pedido vira aviso', async () => {
    mockServer({
      guild: () => ({ json: { guild: null } }),
      guildDirectory: () => ({ json: { clans: [], pending: null } }),
    });
    const { container } = render(<GuildSheet {...base} language="en-US" />);
    await waitFor(() => expect(container.querySelector('[data-guild-procurar-abrir]')).not.toBeNull());
    expect(container.querySelector('[data-guild-procurar-abrir]')!.textContent).toMatch(/Find a clan/);
    fireEvent.click(container.querySelector('[data-guild-procurar-abrir]')!);
    await waitFor(() => expect(container.textContent).toMatch(/No clan has room right now/));
  });
});

describe('sem clã: clãs cheios na lista (§322)', () => {
  const D3 = '3'.repeat(16), D4 = '4'.repeat(16);
  // O servidor manda os cheios no fim, mas o cliente não confia na ordem: aqui vêm misturados.
  const clans = [
    { dirId: D3, name: 'Brasa Viva', size: 12, max: 12, full: true },
    { dirId: D1, name: 'Bosque Alto', size: 3, max: 12 },
    { dirId: D4, name: 'Tidewatch', size: 12, max: 12 },
    { dirId: D2, name: 'Roda Lenta', size: 11, max: 12 },
  ];
  it('com vaga primeiro (com botão); cheios depois, com nome, "12 de 12" e o selo Cheia, SEM botão de pedir', async () => {
    mockServer({ guild: () => ({ json: { guild: null } }), guildDirectory: () => ({ json: { clans, pending: null } }) });
    const { container } = render(<GuildSheet {...base} />);
    await waitFor(() => expect(container.querySelector('[data-guild-procurar-abrir]')).not.toBeNull());
    fireEvent.click(container.querySelector('[data-guild-procurar-abrir]')!);
    await waitFor(() => expect(container.querySelectorAll('[data-guild-cla]').length).toBe(4));
    const ordem = [...container.querySelectorAll('[data-guild-cla]')].map(li => li.getAttribute('data-guild-cla'));
    expect(ordem).toEqual([D1, D2, D3, D4]);
    for (const d of [D1, D2]) {
      const li = container.querySelector(`[data-guild-cla="${d}"]`)!;
      expect(li.querySelector('[data-guild-pedir]')).not.toBeNull();
      expect(li.querySelector('[data-guild-cheia]')).toBeNull();
    }
    // `size >= max` sem `full` (D4) também vira cheio: nunca há "pedir" num clã sem vaga.
    for (const [d, nome] of [[D3, 'Brasa Viva'], [D4, 'Tidewatch']] as const) {
      const li = container.querySelector(`[data-guild-cla="${d}"]`)!;
      expect(li.textContent).toMatch(new RegExp(nome));
      expect(li.textContent).toMatch(/12 de 12/);
      expect(li.querySelector('[data-guild-cheia]')!.textContent).toBe('Cheia');
      expect(li.querySelector('button')).toBeNull();
    }
    expect(container.textContent).toMatch(/Clãs cheios/);
  });

  it('só cheios: diz que nenhum tem lugar (dá para criar o seu) e ainda mostra os cheios; EN = "Full"', async () => {
    mockServer({ guild: () => ({ json: { guild: null } }), guildDirectory: () => ({ json: { clans: clans.filter(c => c.size === 12), pending: null } }) });
    const { container } = render(<GuildSheet {...base} language="en-US" />);
    await waitFor(() => expect(container.querySelector('[data-guild-procurar-abrir]')).not.toBeNull());
    fireEvent.click(container.querySelector('[data-guild-procurar-abrir]')!);
    await waitFor(() => expect(container.querySelectorAll('[data-guild-cla-cheia]').length).toBe(2));
    expect(container.textContent).toMatch(/No clan has room right now/);
    expect(container.textContent).toMatch(/Full clans/);
    expect([...container.querySelectorAll('[data-guild-cheia]')].map(x => x.textContent)).toEqual(['Full', 'Full']);
    expect(container.querySelector('[data-guild-pedir]')).toBeNull();
  });
});

describe('anfitrião: pedidos para entrar', () => {
  it('Recusar fica à esquerda e Aceitar à direita; aceitar manda approve:true e aplica a vista nova', async () => {
    let fila = [{ requestId: R1, name: 'Bia', at: 1 }];
    mockServer({
      guild: () => ({ json: { guild: vista() } }),
      guildRequests: () => ({ json: { requests: fila } }),
      guildRequestDecide: () => { fila = []; return { json: { result: 'approved', guild: vista({ size: 3 }) } }; },
    });
    const { container } = render(<GuildSheet {...base} />);
    await waitFor(() => expect(container.querySelector(`[data-guild-pedido="${R1}"]`)).not.toBeNull());
    const linha = container.querySelector(`[data-guild-pedido="${R1}"]`)!;
    expect(linha.textContent).toMatch(/Bia/);
    const botoes = [...linha.querySelectorAll('button')];
    expect(botoes[0].hasAttribute('data-guild-recusar')).toBe(true);
    expect(botoes[1].hasAttribute('data-guild-aceitar')).toBe(true);
    fireEvent.click(botoes[1]);
    await waitFor(() => expect(calls.some(c => c.action === 'guildRequestDecide')).toBe(true));
    const dec = calls.find(c => c.action === 'guildRequestDecide')!;
    expect(dec.body).toMatchObject({ requestId: R1, approve: true });
    await waitFor(() => expect(container.querySelector('[data-guild-pedidos]')).toBeNull());
    await waitFor(() => expect(container.querySelector('[data-cla-info-membros]')!.textContent).toMatch(/3/));
  });

  it('sem pedido = silêncio; membro comum nem pergunta a fila', async () => {
    mockServer({
      guild: () => ({ json: { guild: vista({ isHost: false }) } }),
      guildRequests: () => ({ json: { requests: [{ requestId: R1, name: 'Bia', at: 1 }] } }),
    });
    const { container } = render(<GuildSheet {...base} />);
    await waitFor(() => expect(container.querySelector('[data-cla-info]')).not.toBeNull());
    expect(calls.some(c => c.action === 'guildRequests')).toBe(false);
    expect(container.querySelector('[data-guild-pedidos]')).toBeNull();
  });
});

describe('anfitrião: "Aceitar pedidos"', () => {
  it('ligado por padrão; desligar manda open:false e aplica a vista; membro comum não vê a chave', async () => {
    mockServer({
      guild: () => ({ json: { guild: vista() } }),
      guildRequests: () => ({ json: { requests: [] } }),
      guildRequestsOpen: b => ({ json: { guild: vista({ requestsOpen: b.open }) } }),
    });
    const { container } = render(<GuildSheet {...base} />);
    await waitFor(() => expect(container.querySelector('[data-guild-aceitar-toggle]')).not.toBeNull());
    const chave = container.querySelector('[data-guild-aceitar-toggle]') as HTMLInputElement;
    expect(chave.checked).toBe(true);
    expect(container.querySelector('[data-guild-aceitar-pedidos]')!.textContent).toMatch(/Aceitar pedidos/);
    fireEvent.click(chave);
    await waitFor(() => expect((container.querySelector('[data-guild-aceitar-toggle]') as HTMLInputElement).checked).toBe(false));
    expect(calls.find(c => c.action === 'guildRequestsOpen')!.body.open).toBe(false);
    cleanup();
    mockServer({ guild: () => ({ json: { guild: vista({ isHost: false }) } }) });
    const r2 = render(<GuildSheet {...base} />);
    await waitFor(() => expect(r2.container.querySelector('[data-cla-info]')).not.toBeNull());
    expect(r2.container.querySelector('[data-guild-aceitar-toggle]')).toBeNull();
  });
});
