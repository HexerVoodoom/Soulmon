/** Convite de amigo do Natal (§P3-NATAL-CONVITE): código, uso, validação por dias vistos pelo servidor e antifraude. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import * as conv from './_natalConvite.js';
import { enforceNatal } from './_natal.js';

const em = (iso) => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(iso)); };
afterEach(() => vi.useRealTimers());
const id = (c) => c.repeat(32);
const mundo = (ids) => {
  const store = new Map();
  ids.forEach((i) => store.set(`profile:${i}`, JSON.stringify({ id: i, pid: `p${i.slice(0, 8)}`, name: 'n', friends: [], createdAt: 1 })));
  return { DIGIAPP_SAVES: { store, get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); }, delete: async (k) => { store.delete(k); }, list: async ({ prefix }) => ({ keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }) } };
};
const dias = (n, de = 16) => Array.from({ length: n }, (_, i) => `2026-12-${String(de + i).padStart(2, '0')}`);
const A = id('a'); const B = id('b'); const C = id('c'); const D = id('d'); const E = id('e');
const AGORA = Date.parse('2026-12-16T12:00:00Z');

describe('código', () => {
  it('8 caracteres sem ambíguos, estável, sem o id', async () => {
    const c = await conv.codigoDe(A);
    expect(c).toMatch(/^[2-9A-HJKMNP-Z]{8}$/);
    expect(await conv.codigoDe(A)).toBe(c);
    expect(c).not.toBe(await conv.codigoDe(B));
    expect(conv.normalizarCodigo(' ab-cd 12 ')).toBe('ABCD12');
  });
});

describe('usar o código', () => {
  it('só na janela; nunca o próprio, repetido, em ciclo ou inválido', async () => {
    const env = mundo([A, B, C]); em('2026-12-16T12:00:00Z');
    const { codigo } = await conv.convitePainel(env, A);
    expect(await conv.usarConvite(env, B, codigo, 'ip-b', AGORA)).toMatchObject({ ok: true, desde: '2026-12-16' });
    expect(await conv.usarConvite(env, B, codigo, 'ip-b', AGORA)).toMatchObject({ ok: false, reason: 'already-used' });
    expect(await conv.usarConvite(env, A, codigo, 'ip-a', AGORA)).toMatchObject({ ok: false, reason: 'self' });
    const cb = (await conv.convitePainel(env, B)).codigo;
    expect(await conv.usarConvite(env, A, cb, 'ip-a', AGORA)).toMatchObject({ ok: false, reason: 'cycle' });
    expect(await conv.usarConvite(env, C, 'ZZZZZZZZ', 'ip-c', AGORA)).toMatchObject({ ok: false, status: 404 });
    expect(await conv.usarConvite(env, C, codigo, 'ip-c', Date.parse('2027-01-06T12:00:00Z'))).toMatchObject({ ok: false, reason: 'out-of-window' });
    expect(await conv.usarConvite(env, C, codigo, 'ip-c', Date.parse('2026-12-14T12:00:00Z'))).toMatchObject({ ok: false, reason: 'out-of-window' });
  });
  it('mesma rede do convidador não vale; conta com 6 abertos fecha', async () => {
    const env = mundo([A, B]); em('2026-12-16T12:00:00Z');
    const { codigo } = await conv.convitePainel(env, A, 'iphash-a');
    expect(await conv.usarConvite(env, B, codigo, 'iphash-a', AGORA)).toMatchObject({ ok: false, reason: 'same-network' });
    expect(await conv.usarConvite(env, B, codigo, null, AGORA)).toMatchObject({ ok: false, reason: 'no-network-id' });
    const ids = Array.from({ length: 7 }, (_, i) => String(i).repeat(32));
    const env2 = mundo([A, ...ids]);
    const cod2 = (await conv.convitePainel(env2, A)).codigo;
    const r = [];
    for (const [n, i] of ids.entries()) r.push((await conv.usarConvite(env2, i, cod2, `ip-${n}`, AGORA)).ok);
    expect(r).toEqual([true, true, true, true, true, true, false]);
  });
});

describe('validação pelos dias vistos pelo servidor', () => {
  it('3 dias desde o uso: carta de 100 Bits + 2 Faíscas ao convidado, 1 válido ao convidador, uma vez só', async () => {
    const env = mundo([A, B]); em('2026-12-17T12:00:00Z');
    const { codigo } = await conv.convitePainel(env, A);
    await conv.usarConvite(env, B, codigo, 'ip-b', AGORA);
    expect(await conv.avaliarConvidado(env, B, { eaDias: dias(2) }, Date.parse('2026-12-17T12:00:00Z'))).toBe(false);
    expect(await conv.avaliarConvidado(env, B, { eaDias: ['2026-12-01', '2026-12-02', ...dias(2)] }, AGORA + 86400_000)).toBe(false); // dias antes do uso não contam
    expect(await conv.avaliarConvidado(env, B, { eaDias: dias(3) }, AGORA + 3 * 86400_000)).toBe(true);
    expect(await conv.avaliarConvidado(env, B, { eaDias: dias(4) }, AGORA + 3 * 86400_000)).toBe(false);
    const carta = JSON.parse(env.DIGIAPP_SAVES.store.get(`mail:${B}`)).q.find((m) => m.mid.startsWith('natal-convite:'));
    expect(carta).toMatchObject({ bits: 100, sparks: 2, claimedAt: 0 });
    expect(await conv.convidadosDeNatal(env, A)).toBe(1);
    expect(await conv.convitePainel(env, A)).toMatchObject({ validos: 1, pendentes: 0 });
  });
  it('segundo convidado na mesma rede de um válido não conta nem recebe', async () => {
    const env = mundo([A, B, C]); em('2026-12-16T12:00:00Z');
    const { codigo } = await conv.convitePainel(env, A);
    await conv.usarConvite(env, B, codigo, 'ip-x', AGORA); await conv.usarConvite(env, C, codigo, 'ip-x', AGORA);
    expect(await conv.avaliarConvidado(env, B, { eaDias: dias(3) }, AGORA + 3 * 86400_000)).toBe(true);
    expect(await conv.avaliarConvidado(env, C, { eaDias: dias(3) }, AGORA + 3 * 86400_000)).toBe(false);
    expect(await conv.convidadosDeNatal(env, A)).toBe(1);
    expect(env.DIGIAPP_SAVES.store.get(`mail:${C}`)).toBeUndefined();
  });
  it('quem não usou código, ou fora da janela, não recebe nada; apagar a conta limpa os registros', async () => {
    const env = mundo([A, B]); em('2026-12-20T12:00:00Z');
    expect(await conv.avaliarConvidado(env, B, { eaDias: dias(5) }, Date.parse('2026-12-20T12:00:00Z'))).toBe(false);
    const { codigo } = await conv.convitePainel(env, A);
    await conv.usarConvite(env, B, codigo, 'ip-b', Date.parse('2026-12-20T12:00:00Z'));
    expect(await conv.avaliarConvidado(env, B, { eaDias: dias(5, 20) }, Date.parse('2027-01-13T12:00:00Z'))).toBe(false);
    await conv.apagarConviteDe(env, B);
    expect([...env.DIGIAPP_SAVES.store.keys()].filter((k) => k.startsWith('nconv:in:'))).toEqual([]);
  });
});

describe('prêmio de quem convida', () => {
  it('3 convidados válidos dão a guirlanda; 2 não; depois da carência não nasce', () => {
    const base = (n, iso) => enforceNatal({}, undefined, Date.parse(iso), 0, undefined, n);
    expect(base(2, '2026-12-20T12:00:00Z').state.ownedFurniture ?? []).toEqual([]);
    const r = base(3, '2026-12-20T12:00:00Z');
    expect(r.state.ownedFurniture).toEqual(['furn-natal-guirlanda']);
    expect(r.state.natalConvidados).toBe(3);
    expect(r.info).toMatchObject({ convidados: 3, premios: expect.arrayContaining(['furn-natal-guirlanda']) });
    expect(base(3, '2027-01-13T12:00:00Z').state.ownedFurniture ?? []).toEqual([]);
  });
});
