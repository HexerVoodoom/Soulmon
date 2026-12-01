/**
 * QUESTIONÁRIO DA VESCA (01/12/2026, dono) — dono único no servidor: listas fechadas, 1x por conta (`ent.survey`, sob a trava do
 * entitlement), respostas em `survey:<sha256(saveId)>` e a leitura do dono. Espelho do cliente: `src/utils/vescaSurvey.ts`.
 * Limite honesto: a poção mora no save (`foodInventory`), que o cliente escreve; o servidor decide o elemento e quando (re)entregar.
 */
import { readEntitlement, writeEntitlement, comTravaDoEnt } from './_entitlements.js';
import { COUNTER_RING } from './_elementoBase.js';
import { kvOrThrow } from './_kv.js';

export const SURVEY_VERSION = 1;
export const SURVEY_PREFIX = 'survey:';
/** Retenção das respostas: 1 ano. */
export const SURVEY_TTL_SECONDS = 365 * 24 * 60 * 60;
export const SURVEY_TEXT_MAX = 500;
/** Uma opção (string) ou até `max` opções (lista); `solo` não combina com outra. */
export const SURVEY_QUESTIONS = {
  help: { options: ['a-lot', 'a-bit', 'barely', 'hurting'] },
  liking: { options: ['loving', 'liking', 'so-so', 'disliking'] },
  favorites: { max: 2, options: ['tasks', 'focus', 'arena', 'dungeon', 'minigames', 'care', 'collect'] },
  loss: { options: ['very', 'a-bit', 'indifferent'] },
  nps: { options: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] },
  blockers: { max: 2, solo: 'nothing', options: ['nothing', 'confusing', 'bugs', 'slow', 'little-to-do', 'demanding', 'price'] },
};

export async function surveyKey(saveId) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(saveId));
  return SURVEY_PREFIX + [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

/** `null` = recusa. Só o que está na lista sai daqui. */
export function sanitizeAnswers(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const out = {};
  for (const [id, q] of Object.entries(SURVEY_QUESTIONS)) {
    const v = raw[id];
    if (!q.max) {
      if (!q.options.includes(v)) return null;
    } else if (!Array.isArray(v) || v.length < 1 || v.length > q.max || new Set(v).size !== v.length
      || !v.every(x => q.options.includes(x)) || (q.solo && v.length > 1 && v.includes(q.solo))) return null;
    out[id] = q.max ? [...v] : v;
  }
  // eslint-disable-next-line no-control-regex
  const text = typeof raw.text === 'string' ? raw.text.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, SURVEY_TEXT_MAX) : '';
  return { ...out, text };
}

const view = (s) => (s ? { done: true, element: s.element, delivered: s.delivered === true } : { done: false });

/** `eligible` = beta (`verifiedBetaFull`, quem chama decide): só ele vê a porta e responde. */
export async function surveyStatus(env, saveId, eligible = false) {
  const ent = await readEntitlement(env, saveId);
  const hasSave = !!ent.survey || !!(await kvOrThrow(env).get(saveId));
  return { ok: true, eligible, hasSave, ...view(ent.survey) };
}

/** Já respondida = devolve o que está gravado (replay), ignorando o corpo novo. */
export async function submitSurvey(env, saveId, body, eligible = false) {
  return comTravaDoEnt(env, saveId, async () => {
    const ent = await readEntitlement(env, saveId);
    if (ent.survey) return { ok: true, ...view(ent.survey) };
    if (!eligible) return { ok: false, reason: 'not-beta', status: 403 };
    const answers = sanitizeAnswers(body?.answers);
    if (!answers) return { ok: false, reason: 'bad-answers', status: 400 };
    if (!COUNTER_RING.includes(body?.element)) return { ok: false, reason: 'bad-element', status: 400 };
    const store = kvOrThrow(env);
    if (!(await store.get(saveId))) return { ok: false, reason: 'no-save', status: 409 };
    const record = { version: SURVEY_VERSION, at: new Date().toISOString(), lang: body?.lang === 'pt-BR' ? 'pt-BR' : 'en-US', answers };
    // Respostas ANTES da marca: se a marca falhar, o reenvio regrava a mesma chave.
    await store.put(await surveyKey(saveId), JSON.stringify(record), { expirationTtl: SURVEY_TTL_SECONDS });
    ent.survey = { element: body.element, at: record.at };
    await writeEntitlement(env, saveId, ent);
    return { ok: true, ...view(ent.survey) };
  });
}

/** O app confirma que a poção entrou no save: daqui em diante um save zerado não a recebe de novo. */
export async function ackSurvey(env, saveId) {
  return comTravaDoEnt(env, saveId, async () => {
    const ent = await readEntitlement(env, saveId);
    if (!ent.survey) return { ok: false, reason: 'not-done', status: 409 };
    if (!ent.survey.delivered) {
      ent.survey = { ...ent.survey, delivered: true };
      await writeEntitlement(env, saveId, ent);
    }
    return { ok: true, ...view(ent.survey) };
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
      for (const v of [].concat(r.answers[id] ?? [])) {
        totals[id] ??= {};
        totals[id][v] = (totals[id][v] ?? 0) + 1;
      }
    }
  }
  return { count: responses.length, totals, responses, cursor: page.list_complete ? null : page.cursor ?? null };
}
