import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { callChatModel, _resetBreaker, GROQ_TIMEOUT_MS, RESERVA_TIMEOUT_MS } from './_llm.js';

const req = { messages: [{ role: 'system', content: 's' }, { role: 'user', content: 'oi' }], temperature: 0.5, maxTokens: 100 };
const env = { GROQ_API_KEY: 'g', AI: { run: vi.fn() }, SOULMON_SAVES: { get: async () => null, put: async () => {} } };
const qOk = () => new Response(JSON.stringify({ choices: [{ message: { content: 'oi groq' } }] }), { status: 200 });

/** Resposta que só chega depois de `ms`, e que respeita o AbortSignal. */
const lento = (ms, resp) => (url, init) => new Promise((resolve, reject) => {
  const t = setTimeout(() => resolve(resp()), ms);
  init.signal.addEventListener('abort', () => { clearTimeout(t); reject(Object.assign(new Error('abort'), { name: 'AbortError' })); });
});

beforeEach(() => { _resetBreaker(); env.AI.run.mockReset().mockResolvedValue({ choices: [{ message: { content: 'oi reserva' } }] }); vi.useFakeTimers(); vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('timeouts separados Groq 10 s / reserva 14 s', () => {
  it('a soma no pior caso fica abaixo dos 25 s do cliente do chat', () => {
    expect(GROQ_TIMEOUT_MS).toBe(10000);
    expect(RESERVA_TIMEOUT_MS).toBe(14000);
    expect(GROQ_TIMEOUT_MS + RESERVA_TIMEOUT_MS).toBeLessThan(25000);
  });

  it('Groq mudo por 10 s aborta e cai na reserva', async () => {
    vi.stubGlobal('fetch', vi.fn(lento(60000, qOk)));
    const p = callChatModel(env, req);
    await vi.advanceTimersByTimeAsync(10000);
    expect(await p).toMatchObject({ ok: true, provider: 'workers-ai' });
  });

  it('Groq lento de 9 s ainda vence', async () => {
    vi.stubGlobal('fetch', vi.fn(lento(9000, qOk)));
    const p = callChatModel(env, req);
    await vi.advanceTimersByTimeAsync(9000);
    expect(await p).toMatchObject({ ok: true, provider: 'groq', text: 'oi groq' });
  });

  it('sem reserva, o timeout do Groq devolve status 0', async () => {
    vi.stubGlobal('fetch', vi.fn(lento(60000, qOk)));
    const p = callChatModel({ GROQ_API_KEY: 'g' }, req);
    await vi.advanceTimersByTimeAsync(10000);
    expect(await p).toEqual({ ok: false, status: 0 });
  });

  it('reserva muda desiste aos 14 s (após o Groq cair)', async () => {
    vi.stubGlobal('fetch', vi.fn(lento(60000, qOk)));
    env.AI.run.mockReturnValue(new Promise(() => {}));
    const p = callChatModel(env, req);
    await vi.advanceTimersByTimeAsync(10000 + 14000);
    expect(await p).toEqual({ ok: false, status: 0 });
  });
});
