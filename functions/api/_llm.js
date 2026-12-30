// ---------------------------------------------------------------------------
// ADAPTADOR ÚNICO DE LLM DO CHAT — Groq (principal) com reserva no Workers AI.
//
// Quem chama (`chat.js`) fala UM formato (OpenAI: messages + tools) e recebe UM
// formato de volta: `{ ok, text, toolCalls, provider }`. Trocar de provedor ou
// de modelo não toca em regra de produto.
//
// CUSTO ZERO (decisão do dono, 11/10/2026, REGISTRO §32): só o plano GRATUITO
// do Groq. A reserva é o Gemma no Workers AI (29/12/2026, §CHAT-RESERVA-GEMMA:
// o Gemini gratuito podia treinar com as conversas), com teto diário nosso.
//
// MODELO PADRÃO = `openai/gpt-oss-120b`. Fonte: console.groq.com/docs/rate-limits
// (lido em 11/10/2026): gpt-oss-120b 30 RPM · 1.000 RPD · 8K TPM · 200K TPD. O
// `llama-3.3-70b-versatile` NÃO aparece nessa tabela; fontes de terceiros
// (2026) dão 30 RPM · 1.000 RPD · 12K TPM · 100K TPD no gratuito — METADE dos
// tokens/dia. Com ~1.900 tokens por chamada (prompt + ferramentas + fatos +
// resposta) isso é ~105 chamadas/dia no 120b contra ~52 no 70b. Os dois são de
// produção com tool use (console.groq.com/docs/models). O 8b errava o formato de
// ferramenta. `reasoning_effort: 'low'` porque o gpt-oss é de raciocínio e o
// raciocínio conta no TPD. Troca sem deploy: var `CHAT_MODEL`.
//
// LIMITE: 429 do Groq cai na reserva. Reserva no teto do dia ou limitada devolve
// 429 e `chat.js` responde a frase cansada do Soulmon (`AI_BUSY_MESSAGE`), nunca erro.
//
// LOG: só status e nome do provedor. Corpo de erro do provedor pode ecoar o
// prompt (texto da pessoa) e NUNCA vai para o log.
// ---------------------------------------------------------------------------

import { kvOrThrow } from './_kv.js';

/**
 * @typedef {{ messages: Array<{role:string,content:string}>, tools?: any[], temperature: number, maxTokens: number, effort?: 'low'|'medium' }} LlmReq
 * @typedef {{ ok: true, provider: string, text: string, toolCalls: any[] } | { ok: false, status: number }} LlmResult
 */

export const GROQ_MODEL_DEFAULT = 'openai/gpt-oss-120b';
export const RESERVA_MODEL = '@cf/google/gemma-4-26b-a4b-it';
/** A conta Cloudflare é PAGA e cobra acima de 10.000 neurônios por dia UTC; paramos antes, com folga para testes e corridas. */
export const RESERVA_TETO_DIA = 7000;
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
// Timeouts separados: a soma fica abaixo dos 25 s do cliente do chat.
export const GROQ_TIMEOUT_MS = 10000;
// O Gemma responde em 1 a 6 s, mas já passou de 40 s.
export const RESERVA_TIMEOUT_MS = 14000;

/** Chave de API sem caracteres invisíveis. Achado de 20/10/2026: a `GROQ_API_KEY`
 *  do painel foi colada com um `` (Ctrl+V) na frente, e o Groq devolvia 400
 *  vazio em toda chamada. Chave válida só tem ASCII imprimível. */
export const cleanKey = k => (typeof k === 'string' ? k.replace(/[^!-~]/g, '') : '');

/** @returns {Promise<Response>} */
async function timedFetch(url, init, timeoutMs) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: ctl.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function chatModel(env) {
  const m = typeof env?.CHAT_MODEL === 'string' ? env.CHAT_MODEL.trim() : '';
  return /^[\w./:-]{3,80}$/.test(m) ? m : GROQ_MODEL_DEFAULT;
}

/** @param {Record<string, any>} env @param {LlmReq} req @param {boolean} withTools */
async function callGroq(env, req, withTools) {
  const { messages, tools, temperature, maxTokens } = req;
  const body = {
    model: chatModel(env),
    messages,
    max_completion_tokens: maxTokens,
    temperature,
  };
  // gpt-oss raciocina antes de responder; `low` gasta menos do TPD gratuito.
  // O raciocínio conta dentro de `max_completion_tokens`: sem folga, uma resposta de 120
  // tokens podia sair VAZIA (tudo gasto pensando). +300 de folga.
  if (/^openai\/gpt-oss/.test(body.model)) { body.reasoning_effort = req.effort ?? 'low'; body.max_completion_tokens = maxTokens + (req.effort === 'medium' ? 600 : 300); }
  if (withTools && tools?.length) { body.tools = tools; body.tool_choice = 'auto'; }
  const res = await timedFetch(GROQ_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cleanKey(env.GROQ_API_KEY)}` },
    body: JSON.stringify(body),
  }, GROQ_TIMEOUT_MS);
  return res;
}

/** Classifica a mensagem de erro do provedor por palavra-chave FIXA: nunca
 *  devolve trecho da mensagem (ela pode ecoar o prompt). */
export function errorHint(message) {
  if (typeof message !== 'string') return '';
  const m = message.toLowerCase();
  const KEYS = ['decommission', 'deprecated', 'terms', 'does not exist', 'not found',
    'reasoning_effort', 'max_completion_tokens', 'temperature', 'tool', 'context', 'too large',
    'thinking', 'api key', 'permission', 'quota', 'billing', 'organization', 'restricted', 'invalid'];
  return KEYS.filter(k => m.includes(k)).join('|').slice(0, 80);
}

/** Só metadados do erro do Groq: `error.code`, `error.type` e o modelo.
 *  NUNCA `message`/`failed_generation` (ecoam o prompt). Valores passam por
 *  lista de caracteres seguros para não carregar texto livre. */
async function logGroqError(env, res) {
  let code = '', type = '', hint = '';
  try {
    const e = JSON.parse(await res.text())?.error ?? {};
    const safe = v => (typeof v === 'string' && /^[\w.-]{1,40}$/.test(v) ? v : '');
    code = safe(e.code); type = safe(e.type);
    hint = errorHint(e.message) || `keys:${Object.keys(e).filter(k => /^\w{1,20}$/.test(k)).join(',')};len:${typeof e.message === 'string' ? e.message.length : -1}`;
  } catch { /* corpo não-JSON: sem metadados */ }
  console.error('[chat] groq 400', { code, type, hint, model: chatModel(env) });
}

// Falha de CONTA/CONFIG do Groq (modelo, chave, termos): 400 final (já sem
// ferramentas), 401, 403, 404. Não é culpa do pedido: troca de provedor.
const isAccountFail = st => st === 400 || st === 401 || st === 403 || st === 404;

// Disjuntor em memória do isolate: 2 falhas de conta em 10 min => 10 min direto
// na reserva, sem gastar 2 chamadas por mensagem. Sucesso do Groq zera.
const BREAKER_WINDOW_MS = 10 * 60 * 1000;
/** @type {{ fails: number[], openUntil: number }} */
const breaker = { fails: [], openUntil: 0 };
export function _resetBreaker() { breaker.fails = []; breaker.openUntil = 0; }
function noteAccountFail(now) {
  breaker.fails = breaker.fails.filter(t => now - t < BREAKER_WINDOW_MS);
  breaker.fails.push(now);
  if (breaker.fails.length >= 2) breaker.openUntil = now + BREAKER_WINDOW_MS;
}

/** @param {Record<string, any>} env @param {LlmReq} req @returns {Promise<LlmResult>} */
async function groq(env, req) {
  let res = await callGroq(env, req, true);
  if (res.status === 400 && req.tools?.length) {
    // 400 COM ferramentas, por qualquer motivo (modelo montou a chamada errada,
    // esquema/parâmetro rejeitado): uma 2ª tentativa SEM ferramentas ainda
    // entrega a conversa (e nenhuma ação, que é o seguro). Só a 2ª falha vale.
    await logGroqError(env, res);
    res = await callGroq(env, req, false);
  }
  if (!res.ok) {
    if (res.status === 400) await logGroqError(env, res);
    return { ok: false, status: res.status };
  }
  const data = await res.json();
  const msg = data.choices?.[0]?.message ?? {};
  return {
    ok: true,
    provider: 'groq',
    text: typeof msg.content === 'string' ? msg.content : '',
    toolCalls: Array.isArray(msg.tool_calls) ? msg.tool_calls : [],
  };
}

/** Neurônios de uma chamada, por CIMA (medido: 22): 4 caracteres por token e a resposta inteira (US$ 0,10 / 0,30 por milhão; 1.000 neurônios = US$ 0,011). */
const neuronios = (messages, tools, maxTokens) => (JSON.stringify([messages, tools ?? []]).length / 4 * 0.1 + maxTokens * 0.3) / 11;

/**
 * Cobra o teto do dia ANTES de chamar. Sem KV, com erro ou no teto: `false` (nunca gasta sem conta).
 * shortcut: KV não é atômico, chamadas simultâneas podem passar um pouco; a folga até 10.000 e o teto global do chat (`_aiGuard`) cobrem. Trocar por D1 se esse teto subir.
 */
async function cabeNoDia(env, custo) {
  try {
    const store = kvOrThrow(env);
    const chave = `chat-reserva:${new Date().toISOString().slice(0, 10)}`;
    const novo = Number(await store.get(chave) ?? 0) + custo;
    if (!(novo <= RESERVA_TETO_DIA)) return false;
    await store.put(chave, String(Math.ceil(novo)), { expirationTtl: 172800 });
    return true;
  } catch { return false; }
}

/** @param {Record<string, any>} env @param {LlmReq} req @returns {Promise<LlmResult>} */
async function reserva(env, req) {
  const { messages, tools, temperature } = req;
  const maxTokens = req.maxTokens + 100; // folga: a resposta de crise não pode sair cortada em russo ou japonês
  if (!await cabeNoDia(env, neuronios(messages, tools, maxTokens))) {
    console.error('[chat] reserva no teto do dia');
    return { ok: false, status: 429 };
  }
  let timer;
  try {
    const data = await Promise.race([
      env.AI.run(RESERVA_MODEL, {
        messages, temperature, max_completion_tokens: maxTokens,
        // Pensando, o modelo gastava a resposta inteira e devolvia texto vazio (8 de 30 no P8).
        chat_template_kwargs: { enable_thinking: false },
        ...(tools?.length ? { tools, tool_choice: 'auto' } : {}),
      }),
      new Promise((_, nao) => { timer = setTimeout(() => nao(Object.assign(new Error('tempo'), { name: 'TimeoutError' })), RESERVA_TIMEOUT_MS); }),
    ]);
    const msg = data?.choices?.[0]?.message ?? {};
    return {
      ok: true,
      provider: 'workers-ai',
      text: typeof msg.content === 'string' ? msg.content.trim() : '',
      toolCalls: Array.isArray(msg.tool_calls) ? msg.tool_calls : [],
    };
  } finally { clearTimeout(timer); }
}

/**
 * @param {Record<string, any>} env
 * @param {LlmReq} req
 * @returns {Promise<LlmResult>}
 */
export async function callChatModel(env, req) {
  /** @type {LlmResult} */
  let last = { ok: false, status: 0 };
  const now = Date.now();
  const skipGroq = !!env.AI && now < breaker.openUntil;
  if (env.GROQ_API_KEY && !skipGroq) {
    try {
      const r = await groq(env, req);
      if (r.ok) { breaker.fails = []; return r; }
      last = r;
      console.error('[chat] groq falhou', { status: r.status });
      if (isAccountFail(r.status)) noteAccountFail(now);
    } catch (err) {
      console.error('[chat] groq rede/timeout', { name: err?.name });
      last = { ok: false, status: 0 };
    }
    // Outro 4xx (ex.: 413/422) é do pedido: trocar de provedor não ajuda.
    // 400/401/403/404 são de conta/config e caem na reserva (se houver).
    if (last.status >= 400 && last.status < 500 && last.status !== 429 && !isAccountFail(last.status)) return last;
  }
  if (env.AI) {
    try {
      return await reserva(env, req);
    } catch (err) {
      console.error('[chat] reserva falhou', { name: err?.name });
      return { ok: false, status: 0 };
    }
  }
  return last;
}

export const hasChatProvider = env => !!(env?.GROQ_API_KEY || env?.AI);
