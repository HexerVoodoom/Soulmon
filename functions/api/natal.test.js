/** Natal (§P3-NATAL): paridade com o cliente, regra do servidor, POST real do save e contagem de presentes. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import * as srv from './_natal.js';
import * as cli from '../../src/utils/natalMissoes.ts';
import { NATAL_PREMIOS } from '../../src/utils/natal.ts';
import { presentesDeNatal } from './_amigos.js';
import { FRAME_IDS } from './_frames.js';

vi.mock('./_auth.js', async (importOriginal) => ({
  ...(/** @type {any} */ (await importOriginal())),
  requireVerifiedOwner: async () => ({ ok: true, email: 'jogador@example.com' }),
  authorizeSaveAccess: async () => ({ ok: true, enforced: false }),
}));
const { onRequest: save } = await import('./save.js');
const { onRequest: community } = await import('./community.js');

const em = (iso) => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(iso)); };
afterEach(() => vi.useRealTimers());
const dez = (n) => Array.from({ length: n }, (_, i) => `2026-12-${String(i + 1).padStart(2, '0')}`);
const roda = (state, gravado, iso, contados) => srv.enforceNatal(state, gravado, Date.parse(iso), contados);

describe('paridade cliente/servidor', () => {
  it('janela, dias e ids', () => {
    for (const d of ['2026-12-14', '2026-12-15', '2026-12-31', '2027-01-05', '2027-01-06', '2027-12-20', '', '2026-12-15T00:00']) {
      expect(cli.natalAtivo(d), d).toBe(srv.natalAtivo(d));
    }
    expect(['2026-12-14', '2026-12-15', '2027-01-05', '2027-01-06'].map(cli.natalAtivo)).toEqual([false, true, true, false]);
    const lista = [...dez(9), '2026-12-01', '2026-11-30', '2027-01-01', 'x'];
    expect(cli.diasJogadosEmDezembro(lista)).toBe(9);
    expect(srv.diasJogadosEmDezembro(lista)).toBe(9);
    expect([cli.fundoNatalLiberado(lista), cli.fundoNatalLiberado(dez(10)), srv.fundoNatalLiberado(dez(10))]).toEqual([false, true, true]);
    expect(srv.NATAL_PREMIOS).toEqual(NATAL_PREMIOS);
    expect(FRAME_IDS.has('natal-moldura')).toBe(true);
  });
});

describe('enforceNatal', () => {
  it('antes da janela: conta dias, não concede nem responde (nem o que já estiver no KV)', () => {
    const r = roda({ eaDias: dez(12), ownedBackgrounds: ['natal-fundo'] }, { natalPremios: ['natal-fundo'], natalPresentes: 99 }, '2026-12-15T02:59:59Z', 30);
    expect(r.info).toBeNull();
    expect(r.state.natalDias).toHaveLength(12);
    expect(r.state.ownedBackgrounds).toEqual([]);
    expect(r.state.natalPremios).toBeUndefined();
    expect(r.state.natalPresentes).toBeUndefined();
  });
  it('fundo: 10 dias, a partir de 15/12 00:00 BRT', () => {
    expect(roda({ eaDias: dez(9) }, undefined, '2026-12-15T03:00:00Z').info.premios).toEqual([]);
    expect(roda({ eaDias: dez(10) }, undefined, '2026-12-15T03:00:00Z').state.ownedBackgrounds).toEqual(['natal-fundo']);
  });
  it('dias do cliente são ignorados; os gravados não somem', () => {
    expect(roda({ natalDias: dez(20) }, undefined, '2026-12-16T12:00:00Z').info.dias).toEqual([]);
    expect(roda({}, { natalDias: dez(3) }, '2026-12-16T12:00:00Z').state.natalDias).toEqual(dez(3));
  });
  it.each([['2026-12-19T02:59:59Z', false], ['2026-12-19T03:00:00Z', true], ['2026-12-26T02:59:59Z', true], ['2026-12-26T03:00:00Z', false]])('moldura em %s = %s', (iso, tem) => {
    expect(!!roda({}, undefined, iso).state.ownedFrames?.includes('natal-moldura')).toBe(tem);
  });
  it('presentes: 10 e 25 concedidos até 12/01 (carência de 7 dias); depois não', () => {
    expect(roda({}, undefined, '2026-12-16T12:00:00Z', 9).info.premios).toEqual([]);
    expect(roda({}, undefined, '2026-12-16T12:00:00Z', 10).info.premios).toEqual(['furn-natal-caixa']);
    expect(roda({}, undefined, '2027-01-13T02:59:59Z', 25).state.ownedFurniture).toEqual(['furn-natal-caixa', 'furn-natal-caixas']);
    expect(roda({}, undefined, '2027-01-13T03:00:00Z', 25).info).toBeNull();
  });
  it('posse forjada sai; prêmio gravado fica para sempre, mesmo em save zerado', () => {
    const forjado = roda({ natalPremios: ['natal-moldura'], natalPresentes: 99, ownedFrames: ['natal-moldura', 'founder-moldura'], ownedFurniture: ['furn-natal-caixa'] }, undefined, '2026-12-16T12:00:00Z');
    expect(forjado.state.ownedFrames).toEqual(['founder-moldura']);
    expect(forjado.state.ownedFurniture).toEqual([]);
    const depois = roda({}, { natalPremios: ['natal-moldura'] }, '2027-03-01T00:00:00Z');
    expect(depois.state.ownedFrames).toEqual(['natal-moldura']);
    expect(depois.info.premios).toEqual(['natal-moldura']);
  });
});

const A = 'a'.repeat(32);
const amigos = Array.from({ length: 12 }, (_, i) => `b${String(i).padStart(2, '0')}`.padEnd(32, 'b'));
const pid = (i) => `pid${String(i).padStart(2, '0')}`.padEnd(32, 'p');
function mundo(simulados = []) {
  const store = new Map(); const meta = new Map();
  const perfil = (id, p, extra) => JSON.stringify({ id, pid: p, name: 'n', friends: [], pvpEnabled: true, createdAt: 1, ...extra });
  store.set(`profile:${A}`, perfil(A, 'pa'.padEnd(32, 'a'), { friends: amigos }));
  amigos.forEach((id, i) => { store.set(`profile:${id}`, perfil(id, pid(i), { friends: [A], simulated: simulados.includes(i) })); store.set(`pid:${pid(i)}`, id); });
  return { DIGIAPP_SAVES: {
    store,
    get: async (k) => store.get(k) ?? null,
    getWithMetadata: async (k) => ({ value: store.get(k) ?? null, metadata: meta.get(k) ?? null }),
    put: async (k, v, o) => { store.set(k, v); meta.set(k, o?.metadata ?? null); },
    delete: async (k) => { store.delete(k); },
    list: async ({ prefix }) => ({ keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }),
  } };
}
const presente = async (env, i, extra = {}) => (await community({
  request: new Request('https://x.dev/api/community?action=gift', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: A, friendId: pid(i), ...extra }) }), env,
})).status;
const grava = async (env, state) => (await save({
  request: new Request(`https://x.dev/api/save?id=${A}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ state }) }), env,
})).json();

describe('presentes e save de ponta a ponta', () => {
  it('fora da janela não conta e a resposta do save não muda', async () => {
    const env = mundo(); em('2026-12-14T12:00:00Z');
    expect(await presente(env, 0)).toBe(200);
    expect(await presentesDeNatal(env, A)).toBe(0);
    expect((await grava(env, {})).natal).toBeUndefined();
  });
  it('conta aceitos; repetido e simulado não; 10 concedem a caixa no save', async () => {
    const env = mundo([11]); em('2026-12-16T12:00:00Z');
    for (let i = 0; i < 9; i++) expect(await presente(env, i)).toBe(200);
    expect(await presente(env, 0)).toBe(429);
    expect(await presente(env, 11)).toBe(200);
    expect(await presentesDeNatal(env, A)).toBe(9);
    expect((await grava(env, {})).natal).toMatchObject({ presentes: 9, premios: [] });
    await presente(env, 9);
    expect((await grava(env, {})).natal).toMatchObject({ presentes: 10, premios: ['furn-natal-caixa'] });
    expect(JSON.parse(env.DIGIAPP_SAVES.store.get(A)).ownedFurniture).toEqual(['furn-natal-caixa']);
    em('2026-12-17T12:00:00Z');
    await presente(env, 0);
    expect(await presentesDeNatal(env, A)).toBe(11);
  });
  it('trocar o fuso do remetente não conta o mesmo amigo duas vezes no dia do servidor', async () => {
    const env = mundo(); em('2026-12-16T12:00:00Z');
    for (const off of [0, 14 * 3600_000, -12 * 3600_000]) await presente(env, 0, { off });
    expect(await presentesDeNatal(env, A)).toBe(1);
  });
});

describe('§P5-NATAL-PREMIUM', () => {
  const nat = async (state, gravado, quando, membro) => (await import('./_natal.js')).enforceNatal(state, gravado, Date.parse(quando), 0, { membro }).state;
  const dez10 = Array.from({ length: 10 }, (_, i) => `2026-12-${String(i + 1).padStart(2, '0')}`);
  it('assinante no evento: árvore e pisca na hora; fundo só com a meta', async () => {
    const s = await nat({}, undefined, '2026-12-15T12:00:00Z', true);
    expect(s.natalPremios).toEqual(['furn-natal-arvore', 'furn-natal-pisca']);
    expect((await nat({ eaDias: dez10 }, undefined, '2026-12-16T12:00:00Z', true)).ownedBackgrounds).toContain('natal-fundo-neve');
  });
  it('sem assinatura nada premium, e forjar não adianta', async () => {
    const s = await nat({ eaDias: dez10, natalPremios: ['furn-natal-arvore'], ownedFurniture: ['furn-natal-pisca'] }, undefined, '2026-12-16T12:00:00Z', false);
    expect(s.natalPremios).toEqual(['natal-fundo']);
    expect(s.ownedFurniture).toEqual([]);
  });
  it('fora da janela não concede; quem já tem a árvore é dono para sempre e ganha o fundo na carência', async () => {
    expect((await nat({}, undefined, '2026-12-14T12:00:00Z', true)).natalPremios).toBeUndefined();
    expect((await nat({}, undefined, '2027-01-08T12:00:00Z', true)).natalPremios).toBeUndefined();
    const g = { natalPremios: ['furn-natal-arvore', 'furn-natal-pisca'], natalDias: dez10 };
    expect((await nat({}, g, '2027-01-08T12:00:00Z', false)).natalPremios).toContain('natal-fundo-neve');
    expect((await nat({}, g, '2027-06-01T12:00:00Z', false)).natalPremios).toEqual(g.natalPremios);
  });
  it('reembolso: tira os três, inclusive equipados, e o cliente também', async () => {
    const { enforceNatal, natalEstornado } = await import('./_natal.js');
    const { aplicarNatal } = await import('../../src/utils/natal.ts');
    const g = { natalPremios: ['natal-fundo', 'furn-natal-arvore', 'furn-natal-pisca', 'natal-fundo-neve'], natalDias: dez10 };
    const r = enforceNatal({ ownedFurniture: ['furn-natal-arvore', 'furn-lamp'], ownedBackgrounds: ['natal-fundo-neve'], equippedBackground: 'natal-fundo-neve', equippedDecor: { 'floor-left': 'furn-natal-arvore', wall: 'x' } },
      g, Date.parse('2027-03-01T00:00:00Z'), 0, { estornado: true });
    expect(r.state.natalPremios).toEqual(['natal-fundo']);
    expect(r.state.ownedFurniture).toEqual(['furn-lamp']);
    expect(r.state.equippedBackground).toBeNull();
    expect(r.state.equippedDecor).toEqual({ wall: 'x' });
    const cliente = aplicarNatal({ natalPremios: g.natalPremios, ownedFurniture: ['furn-natal-arvore'], equippedDecor: { 'floor-left': 'furn-natal-arvore' } }, r.info);
    expect(cliente.ownedFurniture).toEqual([]);
    expect(cliente.equippedDecor).toEqual({});
    expect(cliente.natalPremios).toEqual(['natal-fundo']);
    const ms = (d) => Date.parse(`${d}T00:00:00Z`);
    const evento = [ms('2026-12-10'), ms('2027-01-10')], marco = [ms('2027-03-01'), ms('2027-04-01')];
    const base = { startedAt: ms('2026-11-10'), until: ms('2027-04-01') };
    expect(natalEstornado({ subs: [{ ...base, estornos: [evento] }] })).toBe(true);
    expect(natalEstornado({ subs: [{ ...base, estornos: [marco] }] })).toBe(false); // renovação posterior: o mês do evento foi pago
    expect(natalEstornado({ subs: [{ ...base, estornos: [evento] }, base] })).toBe(false); // outra assinatura paga cobre
    expect(natalEstornado({ subs: [base] })).toBe(false); // cancelar ou vencer não tira
  });
  it('estorno de token antigo anota o período e não derruba a vigência paga', async () => {
    const { applySubscriptionState, isMemberActive } = await import('./_entitlements.js');
    const kv = new Map();
    const env = { SOULMON_SAVES: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); }, delete: async (k) => { kv.delete(k); } } };
    const agora = Date.parse('2026-12-20T00:00:00Z'), dia = 86400000, id = 'a'.repeat(32);
    const novo = { rootHash: 'r', tokenHash: 'novo', product: 'soulmon_member_6m', startedAt: agora - dia, until: agora + 180 * dia, state: 'SUBSCRIPTION_STATE_ACTIVE', entitled: true };
    await applySubscriptionState(env, id, novo, agora);
    const { ent } = await applySubscriptionState(env, id, { ...novo, tokenHash: 'velho', product: 'soulmon_member_1m', startedAt: agora - 40 * dia, until: agora, state: 'SUBSCRIPTION_STATE_EXPIRED', entitled: false, voided: true }, agora);
    expect(isMemberActive(ent, agora)).toBe(true);
    expect(ent.sub.tokenHash).toBe('novo');
    expect(ent.sub.estornos).toHaveLength(1);
  });
});

describe('§ALEM-DOS-PORTOES: moldura do assinante de janeiro', () => {
  const ms = (d) => Date.parse(d);
  const cadeia = (since, until, extra = {}) => ({ sub: { product: 'soulmon_member_1m', tokenHash: 't', since: ms(since), startedAt: ms(since), until: ms(until), ...extra } });
  const kv = (ent) => ({ DIGIAPP_SAVES: { get: async (k) => (k === `ent:${A}` ? JSON.stringify(ent) : null) } });
  const direito = (ent, quando, gravado, betaFull) => srv.arcoDeJaneiro(kv(ent), A, gravado, ms(quando), betaFull);
  const DONO = { natalPremios: [srv.ARCO] };

  it.each([
    ['assinou em 31/01 23:59 de Brasília', cadeia('2027-02-01T02:59:00Z', '2027-03-01T03:00:00Z'), true],
    ['assinou em 01/02', cadeia('2027-02-01T03:00:00Z', '2027-03-01T03:00:00Z'), false],
    ['vinha de dezembro e venceu em 02/01', cadeia('2026-12-02T03:00:00Z', '2027-01-02T03:00:00Z'), true],
    ['venceu antes de janeiro', cadeia('2026-12-01T03:00:00Z', '2027-01-01T03:00:00Z'), false],
    ['nunca chegou a valer (since 0)', { sub: { product: 'soulmon_member_1m', tokenHash: 't', since: 0, startedAt: ms('2027-01-05T00:00:00Z'), until: ms('2027-02-05T00:00:00Z') } }, false],
    ['outro produto', cadeia('2027-01-05T03:00:00Z', '2027-02-05T03:00:00Z', { product: 'outra_coisa' }), false],
    ['sem assinatura', {}, false],
  ])('%s', async (_n, ent, tem) => {
    expect((await direito(ent, '2027-02-02T12:00:00Z')).arco).toBe(tem);
  });

  it('só a partir de 01/01, com carência até 07/02 para quem ainda não tem', async () => {
    const ent = cadeia('2026-12-20T03:00:00Z', '2027-06-20T03:00:00Z');
    expect((await direito(ent, '2027-01-01T02:59:59Z')).arco).toBe(false);
    expect((await direito(ent, '2027-01-01T03:00:00Z')).arco).toBe(true);
    expect((await direito(ent, '2027-02-08T03:00:00Z')).arco).toBe(false);
  });

  it('beta tester: o do navegador em janeiro e o vitalício gravado', async () => {
    expect((await direito({}, '2027-01-10T00:00:00Z', undefined, true)).arco).toBe(true);
    expect((await direito({}, '2027-02-03T00:00:00Z', undefined, true)).arco).toBe(false);
    expect((await direito({ orderDetails: [{ productId: 'beta-lifetime' }] }, '2027-01-10T00:00:00Z')).arco).toBe(true);
  });

  it('a posse é do servidor: concede, sobrevive ao cancelamento, e o cliente não forja', async () => {
    const ganhou = srv.enforceNatal({}, undefined, ms('2027-01-20T12:00:00Z'), 0, { arco: true });
    expect(ganhou.state.ownedFrames).toEqual([srv.ARCO]);
    expect(ganhou.info.premios).toEqual([srv.ARCO]);
    const depois = srv.enforceNatal({}, DONO, ms('2027-08-01T12:00:00Z'), 0, await direito({}, '2027-08-01T12:00:00Z', DONO));
    expect(depois.state.ownedFrames).toEqual([srv.ARCO]);
    const forjado = srv.enforceNatal({ natalPremios: [srv.ARCO], ownedFrames: [srv.ARCO] }, undefined, ms('2027-01-20T12:00:00Z'), 0, { arco: false });
    expect(forjado.state.ownedFrames).toEqual([]);
    expect(FRAME_IDS.has(srv.ARCO)).toBe(true);
  });

  it('reembolso que cruza janeiro retira e desequipa (servidor e cliente), sem mexer no premium de dezembro', async () => {
    const { aplicarNatal } = await import('../../src/utils/natal.ts');
    const jan = [ms('2027-01-05T00:00:00Z'), ms('2027-02-05T00:00:00Z')], marco = [ms('2027-03-05T00:00:00Z'), ms('2027-04-05T00:00:00Z')];
    const d = await direito(cadeia('2027-01-05T00:00:00Z', '2027-02-05T00:00:00Z', { estornos: [jan] }), '2027-03-01T00:00:00Z', DONO);
    expect(d).toEqual({ arco: false, arcoEstornado: true });
    const gravado = { natalPremios: ['furn-natal-arvore', srv.ARCO] };
    const r = srv.enforceNatal({ equippedFrame: srv.ARCO, ownedFrames: [srv.ARCO] }, gravado, ms('2027-03-01T00:00:00Z'), 0, d);
    expect(r.state).toMatchObject({ equippedFrame: null, ownedFrames: [], natalPremios: ['furn-natal-arvore'] });
    expect(aplicarNatal({ natalPremios: gravado.natalPremios, ownedFrames: [srv.ARCO], equippedFrame: srv.ARCO }, r.info))
      .toMatchObject({ equippedFrame: null, ownedFrames: [], natalPremios: ['furn-natal-arvore'] });
    expect((await direito(cadeia('2027-01-05T00:00:00Z', '2027-04-05T00:00:00Z', { estornos: [marco] }), '2027-04-01T00:00:00Z', DONO)).arcoEstornado).toBe(false);
  });

  it('entitlement indisponível: nem concede nem tira', async () => {
    const env = { DIGIAPP_SAVES: { get: async () => { throw new Error('kv'); } } };
    expect(await srv.arcoDeJaneiro(env, A, DONO, ms('2027-01-10T00:00:00Z'))).toEqual({ arco: false, arcoEstornado: false });
  });
});
