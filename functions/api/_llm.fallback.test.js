import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { callChatModel, _resetBreaker, RESERVA_MODEL, RESERVA_TETO_DIA } from './_llm.js';

const req = { messages: [{ role: 'system', content: 's' }, { role: 'user', content: 'SEGREDO-DO-USUARIO' }], tools: [{ type: 'function', function: { name: 'criar_tarefa', description: 'd', parameters: { type: 'object', properties: { titulo: { type: 'string' } } } } }], temperature: 0.5, maxTokens: 100 };
const chave = `chat-reserva:${new Date().toISOString().slice(0, 10)}`;
const novoEnv = (message = { content: 'oi reserva' }, guardado = {}) => {
  const m = new Map(Object.entries(guardado));
  return { m, GROQ_API_KEY: 'g', AI: { run: vi.fn(async () => ({ choices: [{ message }] })) }, SOULMON_SAVES: { get: async k => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); } } };
};
const groqFalha = st => { const f = vi.fn(async () => new Response(JSON.stringify({ error: { code: 'model_terms', type: 'invalid_request_error', message: 'SEGREDO-DO-USUARIO' } }), { status: st })); vi.stubGlobal('fetch', f); return f; };

beforeEach(() => { _resetBreaker(); vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('Groq falhou -> reserva no Workers AI', () => {
  it('Groq 400/400 -> Gemma responde com ferramentas, sem "pensar", e nada vai ao Google', async () => {
    const f = groqFalha(400);
    const call = { function: { name: 'criar_tarefa', arguments: '{"titulo":"x"}' } };
    const env = novoEnv({ content: null, tool_calls: [call] });
    expect(await callChatModel(env, req)).toEqual({ ok: true, provider: 'workers-ai', text: '', toolCalls: [call] });
    expect(f.mock.calls.map(c => new URL(c[0]).host)).toEqual(['api.groq.com', 'api.groq.com']);
    const [modelo, corpo] = env.AI.run.mock.calls[0];
    expect(modelo).toBe(RESERVA_MODEL);
    expect(corpo).toMatchObject({ messages: req.messages, tools: req.tools, chat_template_kwargs: { enable_thinking: false } });
  });
  it.each([401, 429, 500])('Groq %i -> reserva', async st => {
    groqFalha(st);
    expect(await callChatModel(novoEnv(), req)).toMatchObject({ ok: true, provider: 'workers-ai', text: 'oi reserva' });
  });
  it('GEMINI_API_KEY sozinha não liga reserva nenhuma', async () => {
    const f = groqFalha(429);
    expect(await callChatModel({ GROQ_API_KEY: 'g', GEMINI_API_KEY: 'k' }, req)).toEqual({ ok: false, status: 429 });
    expect(f).toHaveBeenCalledTimes(1);
  });
  it('log não contém conteúdo do usuário', async () => {
    groqFalha(400);
    const env = novoEnv(); env.AI.run.mockRejectedValue(new Error('SEGREDO-DO-USUARIO'));
    expect(await callChatModel(env, req)).toEqual({ ok: false, status: 0 });
    const log = JSON.stringify(console.error.mock.calls);
    expect(log).not.toMatch(/SEGREDO|Bearer/);
    expect(log).toContain('model_terms');
  });
  it('disjuntor: após 2 falhas de conta vai direto à reserva; fecha após 10 min', async () => {
    const f = groqFalha(401), env = novoEnv();
    await callChatModel(env, req); await callChatModel(env, req); await callChatModel(env, req);
    expect(f).toHaveBeenCalledTimes(2);
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 11 * 60 * 1000);
    await callChatModel(env, req);
    expect(f).toHaveBeenCalledTimes(3);
  });
});

describe('teto diário da reserva (a conta Cloudflare é paga)', () => {
  beforeEach(() => { groqFalha(429); });
  it('fica abaixo dos 10.000 neurônios que passam a ser cobrados', () => { expect(RESERVA_TETO_DIA).toBeLessThanOrEqual(7000); });
  it('cobra antes de chamar, soma, e a chamada que falha também conta', async () => {
    const env = novoEnv(); env.AI.run.mockRejectedValueOnce(new Error('x'));
    await callChatModel(env, req); const um = Number(env.m.get(chave));
    await callChatModel(env, req);
    expect(um).toBeGreaterThan(0);
    expect(Number(env.m.get(chave))).toBeGreaterThan(um);
  });
  it.each([['no teto', String(RESERVA_TETO_DIA)], ['contador estragado', 'abc']])('%s: 429 sem chamar a IA', async (_, v) => {
    const env = novoEnv(undefined, { [chave]: v });
    expect(await callChatModel(env, req)).toEqual({ ok: false, status: 429 });
    expect(env.AI.run).not.toHaveBeenCalled();
  });
  it('sem KV ou com a escrita falhando: não gasta', async () => {
    const env = novoEnv(); env.SOULMON_SAVES.put = async () => { throw new Error('kv'); };
    expect(await callChatModel(env, req)).toEqual({ ok: false, status: 429 });
    expect(await callChatModel({ ...env, SOULMON_SAVES: undefined }, req)).toEqual({ ok: false, status: 429 });
    expect(env.AI.run).not.toHaveBeenCalled();
  });
  it('dia novo (UTC) zera', async () => {
    const env = novoEnv(undefined, { 'chat-reserva:2020-01-01': String(RESERVA_TETO_DIA) });
    expect(await callChatModel(env, req)).toMatchObject({ ok: true });
  });
});
