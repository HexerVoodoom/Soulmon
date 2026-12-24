import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { takeTokenShared } from './_rateLimit.js';
import { AI_LIMITS } from './_aiGuard.js';

const RATE = { limit: 10, windowMs: 60_000 };

describe('takeTokenShared (binding nativo)', () => {
  it('recusa quando o binding recusa; chave é bucket:chave', async () => {
    const limit = vi.fn(async () => ({ success: false }));
    expect(await takeTokenShared({ RL_10: { limit } }, 'b', 'ip', RATE)).toMatchObject({ ok: false, retryAfter: 60 });
    expect(limit).toHaveBeenCalledWith({ key: 'b:ip' });
  });
  it('sem binding, com falha ou em janela diferente de 60 s vale só o isolate', async () => {
    const env = { RL_10: { limit: async () => { throw new Error('x'); } } };
    expect((await takeTokenShared(env, 'c', 'ip', RATE)).ok).toBe(true);
    expect((await takeTokenShared({}, 'd', 'ip', RATE)).ok).toBe(true);
    const limit = vi.fn();
    await takeTokenShared({ RL_10: { limit } }, 'e', 'ip', { limit: 10, windowMs: 600_000 });
    expect(limit).not.toHaveBeenCalled();
  });
  it('wrangler.jsonc: cada RL_<n> tem limite n e todo teto por minuto de IA está coberto', () => {
    const cfg = readFileSync('wrangler.jsonc', 'utf8');
    const rls = [...cfg.matchAll(/"name": "RL_(\d+)".*?"limit": (\d+)/g)];
    for (const [, n, limit] of rls) expect(limit).toBe(n);
    const nomes = rls.map(m => Number(m[1]));
    for (const { perMinute } of Object.values(AI_LIMITS)) if (perMinute) expect(nomes).toContain(perMinute);
    const literais = readdirSync('functions/api').filter(f => f.endsWith('.js') && !f.includes('.test.'))
      .flatMap(f => [...readFileSync(`functions/api/${f}`, 'utf8').matchAll(/limit: (\d+), windowMs: 60_000/g)].map(m => Number(m[1])));
    for (const n of literais) expect(nomes).toContain(n);
  });
});
