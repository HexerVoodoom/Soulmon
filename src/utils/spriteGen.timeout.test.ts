import { describe, it, expect, vi } from 'vitest';

// Cristal travado (02/12/2026): um pedido que NUNCA responde tem de falhar por tempo, senão `generating`/`running` ficam presos para sempre.
vi.mock('./aiClient', () => ({
  aiFetch: (_p: string, _b: unknown, init: { signal?: AbortSignal }) => new Promise((_res, rej) => {
    init.signal?.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError')));
  }),
}));
import { requestSprite, SpriteGenError } from './spriteGen';

describe('requestSprite — pedido pendurado', () => {
  it('aborta no teto e vira falha de DEMORA (408, conta no cristal), sem ficar pendurado', async () => {
    const t0 = Date.now();
    const err = await requestSprite('p', { formId: 'mega-power', timeoutMs: 30 }).catch(e => e);
    expect(err).toBeInstanceOf(SpriteGenError);
    expect(err.status).toBe(408);
    expect(Date.now() - t0).toBeLessThan(2000);
  });
  it('o sinal do chamador também aborta', async () => {
    const c = new AbortController();
    const p = requestSprite('p', { signal: c.signal, timeoutMs: 60_000 }).catch(e => e);
    c.abort();
    expect(await p).toBeInstanceOf(SpriteGenError);
  });
  it('sem AbortSignal.timeout/any (WebView antigo) o teto continua valendo', async () => {
    const t = AbortSignal.timeout; const a = (AbortSignal as { any?: unknown }).any;
    (AbortSignal as { timeout?: unknown }).timeout = undefined; (AbortSignal as { any?: unknown }).any = undefined;
    try {
      const err = await requestSprite('p', { formId: 'mega-power', timeoutMs: 30 }).catch(e => e);
      expect(err).toBeInstanceOf(SpriteGenError);
      expect(err.status).toBe(408);
    } finally { (AbortSignal as { timeout?: unknown }).timeout = t; (AbortSignal as { any?: unknown }).any = a; }
  });
});
