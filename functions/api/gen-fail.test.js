import { describe, it, expect, beforeEach, vi } from 'vitest';

const alertAdmin = vi.fn(async () => 'log');
const auth = { ok: true }; const admin = { admin: true };
vi.mock('./_adminAlert.js', () => ({ alertAdmin: (...a) => alertAdmin(...a) }));
vi.mock('./_auth.js', () => ({ requireVerifiedOwner: async () => (auth.ok ? { ok: true, email: 'x' } : { ok: false, status: 503, reason: 'auth-unavailable' }) }));
vi.mock('./_admin.js', () => ({ verifiedAdmin: async () => admin }));

import { onRequest } from './gen-fail.js';
import { sanitizeGenFail, mergeGenFail, deveAlertarConta, genFailKey, TIPOS, ALERT_WAIT_MS } from './_genFail.js';
import { resetRateLimits } from './_rateLimit.js';

function fakeKV() {
  const store = new Map();
  return {
    store,
    get: async (k) => store.get(k) ?? null,
    put: async (k, v) => { store.set(k, v); },
    delete: async (k) => { store.delete(k); },
    list: async ({ prefix, limit }) => ({ keys: [...store.keys()].filter(k => k.startsWith(prefix)).slice(0, limit).map(name => ({ name })), list_complete: true }),
  };
}
const ID = 'abcdef0123456789';
const relato = (over = {}) => ({ id: ID, forma: 'mega-power@fire', estagio: 'mega', tipo: 'error', falhas: 2, versaoApp: '1.4.0', plataforma: 'exe', ...over });
const post = (body, ip = '1.1.1.1') => new Request('https://s/api/gen-fail', { method: 'POST', body: JSON.stringify(body), headers: { 'CF-Connecting-IP': ip } });
const rodar = (req, kvStore) => onRequest({ request: req, env: { SOULMON_SAVES: kvStore } });

beforeEach(() => { resetRateLimits(); alertAdmin.mockClear(); auth.ok = true; admin.admin = true; });

describe('sanitizeGenFail (paridade com o cliente: allowlist)', () => {
  it('aceita um relato válido e só devolve os campos conhecidos', () => {
    expect(sanitizeGenFail(relato())).toEqual({ forma: 'mega-power@fire', estagio: 'mega', tipo: 'error', falhas: 2, versaoApp: '1.4.0', plataforma: 'exe' });
  });
  it('campo desconhecido, forma/tipo/plataforma inválidos e falhas fora da faixa derrubam o relato', () => {
    for (const ruim of [{ email: 'a@b.c' }, { forma: 'x' }, { tipo: 'nope' }, { plataforma: 'ios' }, { falhas: 0 }, { falhas: 1.5 }, { versaoApp: 'a b' }, { estagio: 'x' }]) {
      expect(sanitizeGenFail(relato(ruim)), JSON.stringify(ruim)).toBeNull();
    }
  });
  it('ok:true só leva a forma', () => {
    expect(sanitizeGenFail({ id: ID, forma: 'ultra', ok: true })).toEqual({ forma: 'ultra', ok: true });
    expect(sanitizeGenFail({ id: ID, forma: 'ultra', ok: 'sim' })).toBeNull();
  });
  it('todo SpriteFailKind do cliente está nos tipos do servidor', async () => {
    const src = await import('node:fs').then(fs => fs.readFileSync(new URL('../../src/utils/spriteLibrary.ts', import.meta.url), 'utf8'));
    const bloco = src.slice(src.indexOf('export type SpriteFailKind'), src.indexOf('}', src.indexOf('export type SpriteFailKind')) + 1);
    const tipos = [...bloco.matchAll(/'([a-z-]+)'/g)].map(m => m[1]);
    expect(tipos.length).toBeGreaterThan(5);
    for (const t of tipos) expect(TIPOS, t).toContain(t);
  });
});

describe('mergeGenFail / alerta', () => {
  it('primeiraEm nunca muda e falhas nunca descem', () => {
    const a = mergeGenFail(null, sanitizeGenFail(relato({ falhas: 2 })), 1000);
    const b = mergeGenFail(a, sanitizeGenFail(relato({ falhas: 1 })), 5000);
    expect(b).toMatchObject({ primeiraEm: 1000, ultimaEm: 5000, falhas: 2 });
  });
  it('alerta com 3+ falhas ou 1 h esperando; não com 2 falhas recentes', () => {
    expect(deveAlertarConta({ falhas: 2, primeiraEm: 0, ultimaEm: 60_000 })).toBe(false);
    expect(deveAlertarConta({ falhas: 3, primeiraEm: 0, ultimaEm: 0 })).toBe(true);
    expect(deveAlertarConta({ falhas: 2, primeiraEm: 0, ultimaEm: ALERT_WAIT_MS })).toBe(true);
  });
});

describe('POST /api/gen-fail', () => {
  it('grava o registro sem dado pessoal e a 2ª escrita da mesma conta dentro de 9 min é ignorada', async () => {
    const kvs = fakeKV();
    expect((await rodar(post(relato()), kvs)).status).toBe(200);
    const salvo = JSON.parse(kvs.store.get(genFailKey(ID, 'mega-power@fire')));
    expect(salvo).toMatchObject({ forma: 'mega-power@fire', tipo: 'error', falhas: 2, plataforma: 'exe' });
    expect(Object.keys(salvo).sort()).toEqual(['estagio', 'falhas', 'forma', 'plataforma', 'primeiraEm', 'tipo', 'ultimaEm', 'versaoApp']);
    const r2 = await (await rodar(post(relato({ falhas: 3 })), kvs)).json();
    expect(r2.skipped).toBe('rate');
    expect(JSON.parse(kvs.store.get(genFailKey(ID, 'mega-power@fire'))).falhas).toBe(2);
  });
  it('ok:true apaga o registro', async () => {
    const kvs = fakeKV();
    await rodar(post(relato()), kvs);
    const r = await rodar(post({ id: ID, forma: 'mega-power@fire', ok: true }), kvs);
    expect((await r.json()).cleared).toBe(true);
    expect(kvs.store.has(genFailKey(ID, 'mega-power@fire'))).toBe(false);
  });
  it('rejeita corpo inválido, id inválido e corpo grande', async () => {
    const kvs = fakeKV();
    expect((await rodar(post(relato({ tipo: 'x' })), kvs)).status).toBe(400);
    expect((await rodar(post(relato({ id: 'curto' })), kvs)).status).toBe(400);
    expect((await rodar(post({ ...relato(), lixo: 'x'.repeat(2000) }), kvs)).status).toBe(413);
    expect(kvs.store.size).toBe(0);
  });
  it('sem KV responde 503 e método estranho 405; GET sem admin é 403', async () => {
    expect((await rodar(post(relato()), undefined)).status).toBe(503);
    expect((await onRequest({ request: new Request('https://s/api/gen-fail', { method: 'PUT' }), env: {} })).status).toBe(405);
    admin.admin = false;
    expect((await onRequest({ request: new Request('https://s/api/gen-fail'), env: { SOULMON_SAVES: fakeKV() } })).status).toBe(403);
  });
  it('relato de OUTRA conta não toca o registro da primeira', async () => {
    const kvs = fakeKV();
    await rodar(post(relato()), kvs);
    await rodar(post(relato({ id: 'zzzzzzzz9999' }), '2.2.2.2'), kvs);
    expect(kvs.store.size).toBe(4); // 2 registros + 2 chaves de rate
  });
});

describe('auth (fail-closed) e alerta', () => {
  it('sem prova de dono (ex.: sem FIREBASE_PROJECT_ID) nada é gravado', async () => {
    auth.ok = false;
    const kvs = fakeKV();
    const r = await rodar(post(relato()), kvs);
    expect(r.status).toBe(503);
    expect(kvs.store.size).toBe(0);
  });
  it('alerta de conta com 3+ falhas; com 2 falhas recentes não alerta', async () => {
    await rodar(post(relato({ falhas: 2 })), fakeKV());
    expect(alertAdmin).not.toHaveBeenCalled();
    await rodar(post(relato({ falhas: 3 }), '3.3.3.3'), fakeKV());
    expect(alertAdmin).toHaveBeenCalledWith(expect.anything(), 'genfail-abcdef01', expect.stringContaining('3 falhas'));
  });
  it('provedor fora: 3 contas ativas com o mesmo tipo alertam; registro velho (>24 h) não conta', async () => {
    const kvs = fakeKV();
    const agora = Date.now();
    const velho = JSON.stringify({ forma: 'ultra', tipo: 'error', falhas: 2, primeiraEm: agora - 5 * 86_400_000, ultimaEm: agora - 5 * 86_400_000 });
    kvs.store.set('genfail:velha0000001:ultra', velho);
    kvs.store.set('genfail:velha0000002:ultra', velho);
    await rodar(post(relato({ id: 'nova00000001' }), '4.4.4.4'), kvs);
    expect(alertAdmin.mock.calls.some(c => String(c[1]).startsWith('genfail-provedor'))).toBe(false);
    for (const [i, ip] of [['nova00000002', '5.5.5.5'], ['nova00000003', '6.6.6.6']]) await rodar(post(relato({ id: i }), ip), kvs);
    expect(alertAdmin.mock.calls.some(c => c[1] === 'genfail-provedor-error')).toBe(true);
  });
  it('GET admin lista mais antigo primeiro, só com prefixo da conta', async () => {
    const kvs = fakeKV();
    await rodar(post(relato()), kvs);
    const r = await onRequest({ request: new Request('https://s/api/gen-fail', { headers: { 'CF-Connecting-IP': '9.9.9.9' } }), env: { SOULMON_SAVES: kvs } });
    const j = await r.json();
    expect(j.itens).toHaveLength(1);
    expect(j.itens[0].conta).toBe(ID.slice(0, 8));
    expect(JSON.stringify(j)).not.toContain(ID);
  });
});
