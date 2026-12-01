import { describe, it, expect } from 'vitest';
import { freeRookie, freeGenKey } from './_freeGen.js';
import { onRequestPost } from './free-rookie.js';
import { isVeladoTester, veladoTesterHash } from './_velado.js';

const kv = () => { const m = new Map(); return { m, get: async k => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); } }; };
/** D1 mínimo de `order_claims`: PRIMARY KEY, validade e as 4 consultas usadas. */
const d1 = () => {
  const rows = new Map();
  return { rows, prepare: sql => ({ bind: (...a) => ({ async run() {
    if (sql.startsWith('INSERT')) { if (rows.has(a[0])) throw new Error('UNIQUE constraint failed'); rows.set(a[0], a[3]); }
    else if (sql.startsWith('UPDATE')) rows.set(a[1], a[0]);
    else if (!sql.includes('expires_at <=') || (rows.get(a[0]) != null && rows.get(a[0]) <= a[1])) rows.delete(a[0]);
  } }) }) };
};
const ambiente = () => ({ SOULMON_SAVES: kv(), DB: d1() });
const ok = async () => ({ image: 'https://x/1.png' });

describe('freeRookie', () => {
  it('2ª chamada devolve a MESMA URL e não gera de novo', async () => {
    const env = ambiente(); let n = 0;
    const gen = async () => ({ image: `https://x/${++n}.png` });
    expect(await freeRookie(env, 'abc', gen)).toEqual({ image: 'https://x/1.png', cached: false });
    expect(await freeRookie(env, 'abc', gen)).toEqual({ image: 'https://x/1.png', cached: true });
    expect(n).toBe(1);
    expect(env.SOULMON_SAVES.m.has(freeGenKey('abc'))).toBe(true);
    expect(env.DB.rows.get('freegen:abc')).toBeNull(); // permanente
  });
  it('chamadas paralelas: só UMA chega ao provedor', async () => {
    const env = ambiente(); let n = 0;
    const gen = async () => { n++; await new Promise(r => setTimeout(r, 10)); return ok(); };
    const rs = await Promise.all([1, 2, 3, 4, 5].map(() => freeRookie(env, 'abc', gen)));
    expect(n).toBe(1);
    expect(rs.filter(r => r.image)).toHaveLength(1);
  });
  it('falha do provedor = fallback, nada gravado e a reserva volta', async () => {
    const env = ambiente();
    expect(await freeRookie(env, 'abc', async () => { throw new Error('x'); })).toEqual({ image: null, fallback: true });
    expect(await freeRookie(env, 'abc', async () => null)).toEqual({ image: null, fallback: true });
    expect(env.SOULMON_SAVES.m.size).toBe(0);
    expect(env.DB.rows.size).toBe(0);
    expect((await freeRookie(env, 'abc', ok)).image).toBeTruthy();
  });
  it('reserva órfã vence sozinha', async () => {
    const env = ambiente();
    env.DB.rows.set('freegen:abc', Date.now() - 1);
    expect((await freeRookie(env, 'abc', ok)).image).toBeTruthy();
  });
  it('sem D1 não gera (fail-closed)', async () => {
    let n = 0;
    expect(await freeRookie({ SOULMON_SAVES: kv() }, 'abc', async () => { n++; return ok(); })).toEqual({ image: null, fallback: true });
    expect(n).toBe(0);
  });
});

describe('POST /api/free-rookie', () => {
  it('só aceita formId rookie', async () => {
    for (const formId of ['bb', 'ultra', 'champion-power', 'rookie@fogo', '']) {
      const env = ambiente();
      const r = await onRequestPost({ env, request: new Request('https://x/api/free-rookie', { method: 'POST', body: JSON.stringify({ id: 'a'.repeat(32), formId, prompt: 'p' }) }) });
      expect(r.status).toBe(400);
      expect(env.DB.rows.size).toBe(0);
    }
  });
});

describe('interruptor por pessoa (servidor)', () => {
  it('só quem está na lista de hashes; vazia = ninguém', async () => {
    const h = await veladoTesterHash(' Teste@X.com ');
    expect(await isVeladoTester({ ONBOARDING_VELADO_TESTERS: `zzz, ${h}` }, 'teste@x.com')).toBe(true);
    expect(await isVeladoTester({ ONBOARDING_VELADO_TESTERS: h }, 'outro@x.com')).toBe(false);
    expect(await isVeladoTester({}, 'teste@x.com')).toBe(false);
    expect(await isVeladoTester({ ONBOARDING_VELADO_TESTERS: h }, null)).toBe(false);
  });
});
