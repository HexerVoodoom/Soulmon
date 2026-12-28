/**
 * QUESTIONÁRIO DA VESCA, 2ª rodada (27/12/2026, dono: todos com conta) — dono único no servidor: listas fechadas, 1x por conta (`ent.survey2`,
 * sob a trava do entitlement), respostas em `survey2:<sha256(saveId)>` e a leitura do dono. A 1ª (01/12, só beta) ficou em `survey:`/`ent.survey`. Espelho do cliente: `src/utils/vescaSurvey.ts`.
 * Limite honesto: a poção mora no save (`foodInventory`), que o cliente escreve; o servidor decide o elemento e quando (re)entregar.
 */
import { readEntitlement, writeEntitlement, comTravaDoEnt } from './_entitlements.js';
import { COUNTER_RING } from './_elementoBase.js';
import { kvOrThrow } from './_kv.js';

export const SURVEY_VERSION = 2;
export const SURVEY_PREFIX = 'survey2:';
/** Rodada anterior: ninguém mais grava, mas a exportação e a exclusão da conta ainda a alcançam. */
export const SURVEY_PREFIX_V1 = 'survey:';
/** Retenção das respostas: 1 ano. */
export const SURVEY_TTL_SECONDS = 365 * 24 * 60 * 60;
export const SURVEY_TEXT_MAX = 500;
/** Uma opção por pergunta. */
export const SURVEY_QUESTIONS = {
  help: { options: ['a-lot', 'a-bit', 'barely', 'hurting'] },
  extras: { options: ['loving', 'liking', 'so-so', 'disliking', 'not-tried'] },
  nps: { options: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] },
  visuals: { options: ['loving', 'liking', 'so-so', 'disliking'] },
};

export async function surveyKey(saveId, prefix = SURVEY_PREFIX) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(saveId));
  return prefix + [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

/** `null` = recusa. Só o que está na lista sai daqui. */
export function sanitizeAnswers(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const out = {};
  for (const [id, q] of Object.entries(SURVEY_QUESTIONS)) {
    if (!q.options.includes(raw[id])) return null;
    out[id] = raw[id];
  }
  // eslint-disable-next-line no-control-regex
  const text = typeof raw.text === 'string' ? raw.text.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, SURVEY_TEXT_MAX) : '';
  return { ...out, text };
}

const view = (s) => (s ? { done: true, element: s.element, delivered: s.delivered === true } : { done: false });

/** `eligible` = o app conhece ESTA rodada (`v=2`): o app antigo mostraria as perguntas velhas e o envio seria recusado. */
export async function surveyStatus(env, saveId, eligible = false) {
  const ent = await readEntitlement(env, saveId);
  const hasSave = !!ent.survey2 || !!(await kvOrThrow(env).get(saveId));
  return { ok: true, eligible, hasSave, ...view(ent.survey2) };
}

/** Já respondida = devolve o que está gravado (replay), ignorando o corpo novo. */
export async function submitSurvey(env, saveId, body, beta = false) {
  return comTravaDoEnt(env, saveId, async () => {
    const ent = await readEntitlement(env, saveId);
    if (ent.survey2) return { ok: true, ...view(ent.survey2) };
    const answers = sanitizeAnswers(body?.answers);
    if (!answers) return { ok: false, reason: 'bad-answers', status: 400 };
    if (!COUNTER_RING.includes(body?.element)) return { ok: false, reason: 'bad-element', status: 400 };
    const store = kvOrThrow(env);
    if (!(await store.get(saveId))) return { ok: false, reason: 'no-save', status: 409 };
    const record = { version: SURVEY_VERSION, at: new Date().toISOString(), lang: body?.lang === 'pt-BR' ? 'pt-BR' : 'en-US', beta: beta === true, answers };
    // Respostas ANTES da marca: se a marca falhar, o reenvio regrava a mesma chave.
    await store.put(await surveyKey(saveId), JSON.stringify(record), { expirationTtl: SURVEY_TTL_SECONDS });
    ent.survey2 = { element: body.element, at: record.at };
    await writeEntitlement(env, saveId, ent);
    return { ok: true, ...view(ent.survey2) };
  });
}

/** O app confirma que a poção entrou no save: daqui em diante um save zerado não a recebe de novo. */
export async function ackSurvey(env, saveId) {
  return comTravaDoEnt(env, saveId, async () => {
    const ent = await readEntitlement(env, saveId);
    if (!ent.survey2) return { ok: false, reason: 'not-done', status: 409 };
    if (!ent.survey2.delivered) {
      ent.survey2 = { ...ent.survey2, delivered: true };
      await writeEntitlement(env, saveId, ent);
    }
    return { ok: true, ...view(ent.survey2) };
  });
}

/** Leitura do dono, uma página: respostas (sem identificador) e contagem por opção DA PÁGINA. */
export async function exportSurveys(env, cursor) {
  const store = kvOrThrow(env);
  const page = await store.list({ prefix: SURVEY_PREFIX, limit: 500, ...(cursor ? { cursor } : {}) });
  const responses = [];
  const totals = {};
  for (const { name } of page.keys || []) {
    let r = null;
    try { r = JSON.parse((await store.get(name)) || 'null'); } catch { r = null; }
    if (!r?.answers) continue;
    responses.push(r);
    for (const id of Object.keys(SURVEY_QUESTIONS)) {
      const v = r.answers[id];
      totals[id] ??= {};
      totals[id][v] = (totals[id][v] ?? 0) + 1;
    }
  }
  return { count: responses.length, totals, responses, cursor: page.list_complete ? null : page.cursor ?? null };
}
