import { describe, it, expect, afterEach, vi } from 'vitest';
import { onRequest } from './guild.js';
import { onRequest as account } from './account.js';
import {
  feiraEvtKey, feiraHitKey, feiraDeadKey, feiraDoneKey, feiraClaimKey, feiraPartKey, coopKey, coopMemKey,
} from './_coop.js';
import { bossHpFor, ATAQUE_TETO } from './_feira.js';

vi.mock('./_auth.js', async (orig) => ({
  ...(await orig()),
  requireVerifiedOwner: async () => ({ ok: true, email: 'quem@exemplo.com' }),
  authorizeSaveAccess: async () => ({ ok: true, enforced: false, tombstone: { deleted: false, reopened: false } }),
}));

/**
 * A FEIRA DO CHEFE no servidor (F-03, F-04, F-05, F-07): ataque re-simulado, 1/dia, abate idempotente, resgate por
 * participação, descanso, saída sem regressão, vista sem nada por pessoa, e DESLIGADA por padrão.
 */
function fakeKV() {
  const store = new Map();
  const meta = new Map();
  const puts = [];
  return {
    store, meta, puts,
    get: async k => store.get(k) ?? null,
    getWithMetadata: async k => ({ value: store.get(k) ?? null, metadata: meta.get(k) ?? null }),
    put: async (k, v, o) => { puts.push(k); store.set(k, v); if (o?.metadata !== undefined) meta.set(k, o.metadata); },
    delete: async k => { store.delete(k); meta.delete(k); },
    list: async ({ prefix = '' }) => ({ keys: [...store.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }),
  };
}
const sid = r => r.padEnd(32, '0');
const M = 'abcdefghijkl'.split('').map(c => sid(c + c));
const LIGADA = '2000-01-01';
const chamar = (e, action, body, method = 'POST') => onRequest({
  request: new Request(`https://x.dev/api/guild?action=${action}${method === 'GET' ? `&id=${body.id}${body.dayKey ? `&dayKey=${body.dayKey}` : ''}` : ''}`, {
    method, headers: { 'Content-Type': 'application/json' }, body: method === 'POST' ? JSON.stringify(body) : undefined,
  }),
  env: e,
});
const J = r => r.json();
const dia = (d) => vi.setSystemTime(new Date(`${d}T12:00:00Z`));
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

async function roda(n, { ligada = true, inicio = '2026-11-10' } = {}) {
  vi.useFakeTimers({ toFake: ['Date'] });
  dia(inicio);
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'log').mockImplementation(() => {});
  const e = { DIGIAPP_SAVES: fakeKV(), ...(ligada ? { FEIRA_CHEFE_DESDE: LIGADA } : { FEIRA_CHEFE_DESDE: '2099-12-31' }) };
  for (const m of M) e.DIGIAPP_SAVES.store.set(`profile:${m}`, JSON.stringify({ name: `N${m[0]}`, pid: `P${m[0]}${'q'.repeat(22)}`, stage: 'champion' }));
  const g = (await J(await chamar(e, 'guildCreate', { id: M[0], name: 'Roda' }))).guild;
  for (const m of M.slice(1, n)) await chamar(e, 'guildJoin', { id: m, code: g.code });
  return { e, gid: g.id, kv: e.DIGIAPP_SAVES };
}
const feira = async (e, id, extra = {}) => (await J(await chamar(e, 'guildFeira', { id, ...extra }, 'GET'))).evento;
const atacar = (e, id, extra = {}) => chamar(e, 'guildFeiraAttack', { id, ...extra });
const torcer = (e, id) => chamar(e, 'guildFeiraCheer', { id });

describe('D-49 a torcida pelos summons do clã', () => {
  it('quem torce vê `cheered`; os OUTROS veem `cheeredBy` (anônimo, sem quem nem quantos); eu não me vejo como torcido', async () => {
    const { e } = await roda(3);
    expect(await feira(e, M[1])).not.toHaveProperty('cheeredBy');
    const r = await torcer(e, M[0]);
    expect(r.status).toBe(200);
    const meu = (await J(r)).evento;
    expect(meu.cheered).toBe(true);
    expect(meu).not.toHaveProperty('cheeredBy');
    const outro = await feira(e, M[1]);
    expect(outro.cheeredBy).toBe(true);
    expect(outro).not.toHaveProperty('cheered');
    expect(JSON.stringify(outro)).not.toContain(M[0]);
  });
  it('idempotente no dia, some no dia seguinte, e não muda o dano do chefe', async () => {
    const { e } = await roda(3);
    await torcer(e, M[0]);
    const antes = (await feira(e, M[1])).bossHpPct;
    expect((await torcer(e, M[0])).status).toBe(200);
    expect((await feira(e, M[1])).bossHpPct).toBe(antes);
    dia('2026-11-11');
    expect(await feira(e, M[1])).not.toHaveProperty('cheeredBy');
  });
  it('a vista do clã segue sem nada por pessoa', async () => {
    const { e } = await roda(3);
    await torcer(e, M[0]);
    const v = (await J(await chamar(e, 'guild', { id: M[1] }, 'GET'))).guild;
    expect(v.feira.state).toBe('boss');
    expect(JSON.stringify(v?.feira ?? {})).not.toMatch(/cheer/i);
  });
});
