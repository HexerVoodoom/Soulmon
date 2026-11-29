import { describe, it, expect } from 'vitest';
import { onRequest } from './guild.js';
import { COOP_MAX_MEMBERS, coopKey, lerGrupo } from './_coop.js';
import { BUFF_PRECO } from './_buffsCla.js';

/**
 * O CLÃ ACEITA ATÉ 6 (dono, 29/11/2026). Números LITERAIS de propósito: este arquivo guarda a decisão, não a constante.
 * Clã antigo com mais de 6 (o teto era 12) NÃO perde ninguém: só não entra gente nova.
 */
function fakeKV() {
  const store = new Map();
  return {
    store,
    get: async k => store.get(k) ?? null,
    put: async (k, v) => { store.set(k, v); },
    delete: async k => { store.delete(k); },
    list: async ({ prefix = '', limit = 1000 }) => ({ keys: [...store.keys()].filter(k => k.startsWith(prefix)).slice(0, limit).map(name => ({ name })), list_complete: true }),
  };
}
const sid = r => r.padEnd(32, '0');
const gente = Array.from({ length: 12 }, (_, i) => sid(`p${i}x`));
const novoEnv = () => {
  const e = { DIGIAPP_SAVES: fakeKV() };
  gente.forEach((m, i) => e.DIGIAPP_SAVES.store.set(`profile:${m}`, JSON.stringify({ name: `P${i}`, pid: `P${String(i).padStart(3, '0')}${'q'.repeat(20)}`, stage: 'rookie' })));
  return e;
};
const chamar = async (e, action, body) => {
  const r = await onRequest({
    request: new Request(`https://x.dev/api/guild?action=${action}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    env: e,
  });
  return { status: r.status, body: await r.json() };
};
const criar = async e => (await chamar(e, 'guildCreate', { id: gente[0], name: 'Roda' })).body.guild;
const entrar = (e, i, code) => chamar(e, 'guildJoin', { id: gente[i], code });

describe('teto do clã = 6', () => {
  it('o 6º entra e o 7º é recusado no servidor (409 guild full), sem escrever nada dele', async () => {
    const e = novoEnv();
    const g = await criar(e);
    for (let i = 1; i < 5; i++) expect((await entrar(e, i, g.code)).status).toBe(200);
    const sexto = await entrar(e, 5, g.code);
    expect(sexto.status).toBe(200);
    expect(sexto.body.guild).toMatchObject({ size: 6, full: true });
    const setimo = await entrar(e, 6, g.code);
    expect(setimo.status).toBe(409);
    expect(setimo.body.error).toBe('guild full');
    expect((await lerGrupo(e, g.id)).members).toHaveLength(6);
    expect(e.DIGIAPP_SAVES.store.has(`coopOf:${gente[6]}`)).toBe(false);
    expect(COOP_MAX_MEMBERS).toBe(6);
  });

  it('duas entradas ao mesmo tempo na 6ª vaga nunca passam de 6', async () => {
    const e = novoEnv();
    const g = await criar(e);
    for (let i = 1; i < 5; i++) await entrar(e, i, g.code);
    const rs = await Promise.all([entrar(e, 5, g.code), entrar(e, 6, g.code)]);
    expect((await lerGrupo(e, g.id)).members).toHaveLength(6);
    expect(rs.filter(r => r.status === 200).length).toBeGreaterThanOrEqual(1);
  });

  it('clã antigo com 9: ninguém é removido, membro segue dentro, novo é recusado; só abre vaga abaixo de 6', async () => {
    const e = novoEnv();
    const g = await criar(e);
    const blob = await lerGrupo(e, g.id);
    blob.members = gente.slice(0, 9);
    e.DIGIAPP_SAVES.store.set(coopKey(g.id), JSON.stringify(blob));
    for (const m of blob.members) e.DIGIAPP_SAVES.store.set(`coopOf:${m}`, g.id);
    const antigo = await entrar(e, 8, g.code);
    expect(antigo.body.error).toBe('already in a guild'); // já é membro: a mesma resposta de sempre
    expect((await lerGrupo(e, g.id)).members).toHaveLength(9);
    expect((await entrar(e, 9, g.code)).status).toBe(409);
    for (const i of [8, 7, 6]) await chamar(e, 'guildLeave', { id: gente[i] });
    expect((await entrar(e, 9, g.code)).status).toBe(409); // 6 = cheio
    await chamar(e, 'guildLeave', { id: gente[5] });
    expect((await entrar(e, 9, g.code)).status).toBe(200);
    expect((await lerGrupo(e, g.id)).members).toHaveLength(6);
  });

  it('o preço do Buff NÃO muda sozinho com o teto (balanceamento é decisão do dono)', () => {
    expect(BUFF_PRECO).toBe(7560);
  });
});
