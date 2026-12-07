import { describe, it, expect } from 'vitest';
import { freeRookie, freeGenKey } from './_freeGen.js';
import { onRequestPost } from './free-rookie.js';
import { reservarVaga, vagaDe, emailHmac, podeGanharVaga } from './_freeSlot.js';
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
    expect(env.DB.rows.has('freegen:abc')).toBe(false);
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

describe('vaga do rookie grátis', () => {
  /** SQLite não roda no teste: o dublê cumpre o contrato das consultas de `_freeSlot.js`. */
  const banco = () => {
    const db = d1(); const base = db.prepare; db.donos = []; db.claimed = new Map(); const dono = new Map();
    db.prepare = sql => ({ bind: (...a) => ({
      first: async () => (db.rows.has(a[0]) ? { save_id: 'x' } : null),
      run: async () => {
        if (sql.includes('pendentes')) {
          // reserva: gerados/em geração + reservas recentes ainda sem freegen < limite
          if (db.rows.has(a[0])) throw new Error('UNIQUE constraint failed');
          const vivas = [...db.rows].filter(([k, exp]) => k >= 'freegen:' && k < 'freegen;' && dono.get(k) === a[3] && (exp == null || exp > a[4])).length;
          const pend = [...db.rows.keys()].filter(k => k.startsWith('freeslot:') && db.claimed.get(k) > a[5] && !(db.rows.has(`freegen:${k.slice(9)}`) && (db.rows.get(`freegen:${k.slice(9)}`) == null || db.rows.get(`freegen:${k.slice(9)}`) > a[6]))).length;
          if (vivas + pend >= a[7]) return { meta: { changes: 0 } };
          db.rows.set(a[0], null); db.claimed.set(a[0], a[2]); dono.set(a[0], a[1]); db.donos.push(a[1]); return { meta: { changes: 1 } };
        }
        if (sql.includes('SELECT COUNT')) {
          // conta só `freegen:*` da vaga (save_id), permanente ou com lease vigente
          if (db.rows.has(a[0])) throw new Error('UNIQUE constraint failed');
          const vivas = [...db.rows].filter(([k, exp]) => k >= 'freegen:' && k < 'freegen;' && dono.get(k) === a[4] && (exp == null || exp > a[5]));
          if (vivas.length >= a[6]) return { meta: { changes: 0 } };
          db.rows.set(a[0], a[3]); dono.set(a[0], a[1]); db.donos.push(a[1]); return { meta: { changes: 1 } };
        }
        if (sql.startsWith('INSERT')) { dono.set(a[0], a[1]); db.donos.push(a[1]); }
        return base(sql).bind(...a).run();
      },
    }) });
    return db;
  };
  const env = () => ({ SOULMON_SAVES: kv(), DB: banco(), FREE_ROOKIE_SECRET: 's', FREE_ROOKIE_SLOTS: '2' });
  const req = new Request('https://x');
  /** Envelhece a reserva além das 24 h: deixa de segurar sobra. */
  const vencer = async (e, email) => e.DB.claimed.set(`freeslot:${await vagaDe(e, email)}`, Date.now() - 25 * 3600_000);

  it('promessa só com sobra: reserva pendente recente segura a vaga; vencida não', async () => {
    const e = env();
    expect(await reservarVaga(e, req, 'a@gmail.com', 'a')).toBe(true);
    expect(await reservarVaga(e, req, 'b@gmail.com', 'b')).toBe(true);
    expect(await reservarVaga(e, req, 'c@gmail.com', 'c')).toBe(false); // 2 promessas abertas = sem sobra
    expect((await freeRookie(e, 'a', ok, await vagaDe(e, 'a@gmail.com'))).image).toBeTruthy();
    expect(await reservarVaga(e, req, 'c@gmail.com', 'c')).toBe(false); // a gerou (não conta em dobro), b pendente
    await vencer(e, 'b@gmail.com');
    expect(await reservarVaga(e, req, 'c@gmail.com', 'c')).toBe(true);
    // lease de geração vencido (worker caiu) não esconde a reserva pendente
    e.DB.rows.set(`freegen:${await vagaDe(e, 'c@gmail.com')}`, Date.now() - 1);
    expect(await reservarVaga(e, req, 'd@gmail.com', 'd')).toBe(false);
  });
  it('o limite conta rookies GERADOS: o N+1º não gera, em paralelo', async () => {
    const e = env();
    const nomes = ['a', 'b', 'c', 'd'];
    for (const x of nomes) { expect(await reservarVaga(e, req, `${x}@gmail.com`, x)).toBe(true); await vencer(e, `${x}@gmail.com`); }
    let n = 0;
    const gen = async () => { n++; await new Promise(r => setTimeout(r, 5)); return ok(); };
    const rs = await Promise.all(nomes.map(async x => freeRookie(e, x, gen, await vagaDe(e, `${x}@gmail.com`))));
    expect(n).toBe(2);
    expect(rs.filter(r => r.image)).toHaveLength(2);
    // quem recebeu não perde; esgotado, ninguém novo reserva
    const venceu = nomes[rs.findIndex(r => r.image)];
    expect((await freeRookie(e, venceu, gen, await vagaDe(e, `${venceu}@gmail.com`))).cached).toBe(true);
    expect(await reservarVaga(e, req, 'z@gmail.com', 'z')).toBe(false);
  });
  it('geração que falha devolve a vaga ao brinde', async () => {
    const e = { ...env(), FREE_ROOKIE_SLOTS: '1' };
    for (const x of ['a', 'b']) { await reservarVaga(e, req, `${x}@gmail.com`, x); await vencer(e, `${x}@gmail.com`); }
    expect(await freeRookie(e, 'a', async () => null, await vagaDe(e, 'a@gmail.com'))).toEqual({ image: null, fallback: true });
    expect((await freeRookie(e, 'b', ok, await vagaDe(e, 'b@gmail.com'))).image).toBeTruthy();
    expect(await freeRookie(e, 'a', ok, await vagaDe(e, 'a@gmail.com'))).toEqual({ image: null, fallback: true });
  });
  it('vaga nova: só login Google ou provedor conhecido; domínio próprio não gasta', async () => {
    for (const m of ['a@gmail.com', 'a@googlemail.com', 'A@Hotmail.com', 'a@uol.com.br', 'a@icloud.com']) expect(podeGanharVaga(m, 'password')).toBe(true);
    for (const m of ['a@meudominio.com', 'a@gmail.com.evil.com', 'a@xgmail.com', 'a@b@gmail.com', '', undefined]) expect(podeGanharVaga(m, 'password')).toBe(false);
    expect(podeGanharVaga('a@meudominio.com', 'google.com')).toBe(true);
    const e = env();
    expect(await reservarVaga(e, req, 'a@meudominio.com', 'a', 'password')).toBe(false);
    expect(await reservarVaga(e, req, 'a@meudominio.com', 'a')).toBe(false);
    expect(e.DB.rows.size).toBe(0);
    expect(await reservarVaga(e, req, 'a@meudominio.com', 'a', 'google.com')).toBe(true);
    expect(await reservarVaga(e, req, 'a@meudominio.com', 'a', 'password')).toBe(true); // quem já tem não perde
  });
  it('sem secret, sem limite, sem D1 ou sem e-mail: sem vaga', async () => {
    for (const e of [{ ...env(), FREE_ROOKIE_SECRET: '' }, { ...env(), FREE_ROOKIE_SLOTS: undefined }, { ...env(), DB: undefined }]) {
      expect(await reservarVaga(e, req, 'a@gmail.com', 'a')).toBe(false);
    }
    expect(await reservarVaga(env(), req, undefined, 'a')).toBe(false);
  });
  it('1x por e-mail mesmo com a conta apagada, e nada guarda e-mail ou saveId', async () => {
    const e = env();
    expect(await reservarVaga(e, req, 'Ana.Lu+1@Gmail.com', 'save1')).toBe(true);
    const hash = await vagaDe(e, 'analu@googlemail.com');
    expect(hash).toBe(await emailHmac(e, 'analu@gmail.com'));
    expect((await freeRookie(e, 'save1', ok, hash)).image).toBeTruthy();
    e.SOULMON_SAVES.m.clear(); // pior caso: nada da conta sobra no KV
    expect(await reservarVaga(e, req, 'analu+2@gmail.com', 'save1')).toBe(false);
    let n = 0;
    expect(await freeRookie(e, 'save1', async () => { n++; return ok(); }, hash)).toEqual({ image: null, fallback: true });
    expect(n).toBe(0);
    expect(JSON.stringify([[...e.DB.rows.keys()], e.DB.donos])).not.toMatch(/analu|ana\.lu|save1|@/i);
  });
  it('falha da geração mantém a vaga', async () => {
    const e = env();
    await reservarVaga(e, req, 'a@gmail.com', 'a');
    const hash = await vagaDe(e, 'a@gmail.com');
    await freeRookie(e, 'a', async () => null, hash);
    expect(await reservarVaga(e, req, 'a@gmail.com', 'a')).toBe(true);
    expect((await freeRookie(e, 'a', ok, hash)).image).toBeTruthy();
  });
  it('falha do provedor: no máximo 3 tentativas por vaga, e a promessa acaba junto', async () => {
    const e = env();
    await reservarVaga(e, req, 'a@gmail.com', 'a');
    const hash = await vagaDe(e, 'a@gmail.com');
    let n = 0;
    // recusa antes do provedor não gasta tentativa
    for (let i = 0; i < 5; i++) await freeRookie(e, 'a', async () => ({ semTentativa: true }), hash);
    expect(await reservarVaga(e, req, 'a@gmail.com', 'a')).toBe(true);
    for (let i = 0; i < 6; i++) await freeRookie(e, 'a', async () => { n++; return null; }, hash);
    expect(n).toBe(3);
    expect(await reservarVaga(e, req, 'a@gmail.com', 'a')).toBe(false);
  });
  it('conta recriada com o mesmo e-mail recebe o MESMO rookie, sem gerar de novo', async () => {
    const e = env();
    await reservarVaga(e, req, 'a@gmail.com', 'a');
    const hash = await vagaDe(e, 'a@gmail.com');
    await freeRookie(e, 'a', ok, hash);
    expect(await reservarVaga(e, req, 'a@gmail.com', 'a')).toBe(true);
    expect(await freeRookie(e, 'a', async () => { throw new Error('não devia gerar'); }, hash)).toEqual({ image: 'https://x/1.png', cached: true });
  });
  it('registro antigo (sem vaga) não vira promessa', async () => {
    const e = env();
    await freeRookie(e, 'a', ok);
    expect(await reservarVaga(e, req, 'a@gmail.com', 'a')).toBe(false);
  });
  it('rota: sem e-mail verificado não há vaga nem geração, e a resposta não revela o limite', async () => {
    const e = env();
    const chamar = body => onRequestPost({ env: e, request: new Request('https://x/api/free-rookie', { method: 'POST', body: JSON.stringify({ id: 'a'.repeat(32), ...body }) }) });
    expect(await (await chamar({ action: 'reserve' })).json()).toEqual({ slot: false });
    expect(await (await chamar({ formId: 'rookie', prompt: 'p' })).json()).toEqual({ image: null, fallback: true });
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
