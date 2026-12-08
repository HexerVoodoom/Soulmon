/** Indicar amigos (D-72): código, uso, prêmios (carta 🌀 ao convidado, 100 Bits e o 🌟 no 5º ao indicador), amizade, promo e antifraude. */
import { describe, it, expect } from 'vitest';
import * as ind from './_indicacao.js';
import { readEntitlement } from './_entitlements.js';
import { goldenConcedidos } from './_memberPack.js';
import { readMail } from './_mensageiro.js';
import { EA_FIM_MS } from './_earlyAccess.js';

const id = (c) => c.repeat(32);
const mundo = (ids, comPerfil = ids) => {
  const store = new Map();
  comPerfil.forEach((i) => store.set(`profile:${i}`, JSON.stringify({ id: i, pid: `p${i.slice(0, 8)}`, name: `nome-${i[0]}`, friends: [], createdAt: 1 })));
  return { DIGIAPP_SAVES: { store, get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); }, delete: async (k) => { store.delete(k); }, list: async ({ prefix }) => ({ keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }) } };
};
const A = id('a'); const B = id('b'); const C = id('c');
const AGORA = Date.parse('2026-12-10T12:00:00Z');
const cartas = async (env, quem) => (await readMail(env, env.DIGIAPP_SAVES, quem, AGORA)).filter((m) => m.mid.startsWith('ind-')).map((m) => m.mid.split(':')[0] + (m.item ? `/${m.item}` : '') + (m.bits ? `/${m.bits}` : ''));
const amigos = (env, quem) => JSON.parse(env.DIGIAPP_SAVES.store.get(`profile:${quem}`)).friends;

describe('código de indicação', () => {
  it('8 caracteres sem ambíguos, estável, diferente por conta', async () => {
    const env = mundo([A, B]);
    const { codigo, indicados, meta } = await ind.painelIndicacao(env, A);
    expect(codigo).toMatch(/^[2-9A-HJKMNP-Z]{8}$/);
    expect((await ind.painelIndicacao(env, A)).codigo).toBe(codigo);
    expect(codigo).not.toBe((await ind.painelIndicacao(env, B)).codigo);
    expect({ indicados, meta }).toEqual({ indicados: 0, meta: 5 });
  });
});

describe('usar o código de um amigo', () => {
  it('convidado ganha 🌀, indicador 100 Bits, os dois viram amigos', async () => {
    const env = mundo([A, B]);
    const { codigo } = await ind.painelIndicacao(env, A, 'ip-a');
    expect(await ind.usarCodigo(env, B, codigo.toLowerCase(), 'ip-b', AGORA)).toEqual({ ok: true, promo: false, nome: 'nome-a', amigo: true });
    expect(await cartas(env, B)).toEqual(['ind-convidado/🌀']);
    expect(await cartas(env, A)).toEqual(['ind-bits/100']);
    expect(amigos(env, A)).toEqual([B]);
    expect(amigos(env, B)).toEqual([A]);
    expect((await ind.painelIndicacao(env, A)).indicados).toBe(1);
  });
  it('recusa: repetido, o próprio, ciclo, inválido, mesma rede, sem rede', async () => {
    const env = mundo([A, B, C]);
    const { codigo } = await ind.painelIndicacao(env, A, 'ip-a');
    expect(await ind.usarCodigo(env, A, codigo, 'ip-x', AGORA)).toMatchObject({ ok: false, reason: 'self' });
    expect(await ind.usarCodigo(env, C, codigo, 'ip-a', AGORA)).toMatchObject({ ok: false, reason: 'same-network' });
    expect(await ind.usarCodigo(env, C, codigo, null, AGORA)).toMatchObject({ ok: false, reason: 'no-network-id' });
    expect(await ind.usarCodigo(env, C, 'ZZZZZZZZ', 'ip-c', AGORA)).toMatchObject({ ok: false, reason: 'invalid-code', status: 404 });
    expect(await ind.usarCodigo(env, C, '', 'ip-c', AGORA)).toMatchObject({ ok: false, reason: 'invalid-code' });
    expect((await ind.usarCodigo(env, B, codigo, 'ip-b', AGORA)).ok).toBe(true);
    expect(await ind.usarCodigo(env, B, codigo, 'ip-b2', AGORA)).toMatchObject({ ok: false, reason: 'already-used' });
    expect(await ind.usarCodigo(env, C, codigo, 'ip-b', AGORA)).toMatchObject({ ok: false, reason: 'same-network' }); // rede de outro indicado
    const cb = (await ind.painelIndicacao(env, B)).codigo;
    expect(await ind.usarCodigo(env, A, cb, 'ip-a', AGORA)).toMatchObject({ ok: false, reason: 'cycle' });
    expect(await cartas(env, A)).toEqual(['ind-bits/100']); // nada pago a mais
  });
  it('perfil do convidado ainda não existe: amizade fica pendente e liga no save', async () => {
    const env = mundo([A, B], [A]);
    const { codigo } = await ind.painelIndicacao(env, A);
    expect(await ind.usarCodigo(env, B, codigo, 'ip-b', AGORA)).toMatchObject({ ok: true, amigo: false });
    await ind.ligarAmizadePendente(env, B); // ainda sem perfil: continua pendente
    env.DIGIAPP_SAVES.store.set(`profile:${B}`, JSON.stringify({ id: B, pid: 'pb', name: 'b', friends: [], createdAt: 1 }));
    await ind.ligarAmizadePendente(env, B);
    expect(amigos(env, A)).toEqual([B]);
    expect(amigos(env, B)).toEqual([A]);
  });
  it('5º indicado: Golden uma vez (conta no teto do save)', async () => {
    const convidados = Array.from({ length: 6 }, (_, i) => String(i + 1).repeat(32));
    const env = mundo([A, ...convidados]);
    const { codigo } = await ind.painelIndicacao(env, A);
    for (const [n, c] of convidados.entries()) {
      expect((await ind.usarCodigo(env, c, codigo, `ip-${n}`, AGORA + n)).ok).toBe(true);
      if (n === 3) expect(goldenConcedidos(await readEntitlement(env, A))).toBe(0);
    }
    expect(goldenConcedidos(await readEntitlement(env, A))).toBe(1);
    const minhas = await cartas(env, A);
    expect(minhas.filter((m) => m === 'ind-dourado/🌟')).toHaveLength(1);
    expect(minhas.filter((m) => m === 'ind-bits/100')).toHaveLength(6);
  });
  it('no máximo 3 códigos por rede por dia', async () => {
    const indicadores = [B, C, id('d'), id('e')];
    const env = mundo(indicadores);
    const r = [];
    for (const [n, quem] of indicadores.entries()) {
      const { codigo } = await ind.painelIndicacao(env, quem);
      r.push((await ind.usarCodigo(env, String(n + 1).repeat(32), codigo, 'ip-mesmo', AGORA)).reason ?? 'ok');
    }
    expect(r.filter((x) => x === 'ok')).toHaveLength(3);
    expect(r[3]).toBe('ip-limit');
  });
});

describe('código promocional SOULMON', () => {
  it('dá o 🌀, sem amigo; uma vez por conta, e trava a indicação depois', async () => {
    const env = mundo([A, B]);
    expect(await ind.usarCodigo(env, B, ' soulmon ', 'ip-b', AGORA)).toEqual({ ok: true, promo: true });
    expect(await cartas(env, B)).toEqual(['ind-promo/🌀']);
    expect(amigos(env, B)).toEqual([]);
    expect(await ind.usarCodigo(env, B, 'SOULMON', 'ip-b', AGORA)).toMatchObject({ ok: false, reason: 'already-used' });
    const { codigo } = await ind.painelIndicacao(env, A);
    expect(await ind.usarCodigo(env, B, codigo, 'ip-b', AGORA)).toMatchObject({ ok: false, reason: 'already-used' });
  });
  it('expira com o Early Access', async () => {
    const env = mundo([B]);
    expect(await ind.usarCodigo(env, B, 'SOULMON', 'ip-b', EA_FIM_MS)).toMatchObject({ ok: false, reason: 'expired' });
    expect(await ind.usarCodigo(env, B, 'SOULMON', 'ip-b', EA_FIM_MS - 1)).toMatchObject({ ok: true });
  });
});
