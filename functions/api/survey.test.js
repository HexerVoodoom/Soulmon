// Questionário da Vesca: validação fechada, 1x por conta, poção base, replay, exclusão e leitura do dono.
import { describe, it, expect } from 'vitest';
import { SURVEY_QUESTIONS, SURVEY_TEXT_MAX, sanitizeAnswers, submitSurvey, surveyStatus, ackSurvey, surveyKey } from './_survey.js';
import { COUNTER_RING } from './_elementoBase.js';
import { onRequestGet, onRequestPost } from './entitlements.js';
import { surveyQuestions, applySurveyPotion, SURVEY_TEXT_MAX as CLI_MAX } from '../../src/utils/vescaSurvey';
import { BASE_ELEMENT_IDS } from '../../src/utils/elementDex';

const ID = 'a'.repeat(32);
const OK = { help: 'a-lot', liking: 'liking', favorites: ['tasks', 'focus'], loss: 'very', nps: '10', blockers: ['nothing'], text: '  oi  ' };
function mem({ save = true } = {}) {
  const m = new Map(save ? [[ID, '{}']] : []);
  const SOULMON_SAVES = {
    get: async k => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, delete: async k => { m.delete(k); },
    list: async ({ prefix }) => ({ keys: [...m.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }),
  };
  return { env: { SOULMON_SAVES, ENTITLEMENTS_ADMIN_KEY: 'k' }, m };
}
const send = (t, extra = {}) => submitSurvey(t.env, ID, { answers: OK, element: 'fogo', lang: 'pt-BR', ...extra }, true);

describe('questionário no servidor', () => {
  it('paridade com o cliente: perguntas, opções, limites e elementos base', () => {
    expect(surveyQuestions().map(q => [q.id, q.options.map(o => o.id), q.max, q.solo]))
      .toEqual(Object.entries(SURVEY_QUESTIONS).map(([id, q]) => [id, q.options, q.max, q.solo]));
    expect(CLI_MAX).toBe(SURVEY_TEXT_MAX);
    expect([...COUNTER_RING].sort()).toEqual([...BASE_ELEMENT_IDS].sort());
  });
  it('só aceita ids da lista; texto aparado e limitado; campo extra não passa', () => {
    expect(sanitizeAnswers(OK).text).toBe('oi');
    expect(sanitizeAnswers({ ...OK, text: 'x'.repeat(900), extra: 1 })).toEqual({ ...OK, text: 'x'.repeat(SURVEY_TEXT_MAX) });
    for (const bad of [{ help: 'x' }, { help: undefined }, { nps: 10 }, { favorites: [] }, { favorites: ['tasks', 'tasks'] },
      { favorites: ['tasks', 'focus', 'care'] }, { favorites: 'tasks' }, { blockers: ['nothing', 'bugs'] }]) {
      expect(sanitizeAnswers({ ...OK, ...bad })).toBeNull();
    }
  });
  it('recusa elemento não-base e conta sem save, sem gravar nada', async () => {
    const t = mem();
    expect((await send(t, { element: 'vapor' })).reason).toBe('bad-element');
    expect([...t.m.keys()]).toEqual([ID]);
    const semSave = mem({ save: false });
    expect((await send(semSave)).reason).toBe('no-save');
    expect(await surveyStatus(semSave.env, ID)).toEqual({ ok: true, eligible: false, hasSave: false, done: false });
  });
  it('não-beta: não responde nem grava', async () => {
    const t = mem();
    expect(await submitSurvey(t.env, ID, { answers: OK, element: 'fogo' })).toMatchObject({ ok: false, reason: 'not-beta', status: 403 });
    expect([...t.m.keys()]).toEqual([ID]);
    expect(await surveyStatus(t.env, ID)).toMatchObject({ eligible: false });
  });
  it('1x por conta: reenvio e consulta devolvem a MESMA poção; depois do ack fica entregue', async () => {
    const t = mem();
    expect(await send(t)).toEqual({ ok: true, done: true, element: 'fogo', delivered: false });
    const gravado = t.m.get(await surveyKey(ID));
    expect(await send(t, { element: 'agua', answers: { ...OK, nps: '0' } })).toMatchObject({ element: 'fogo' });
    expect(t.m.get(await surveyKey(ID))).toBe(gravado);
    expect(gravado).not.toContain(ID);
    expect(await surveyStatus(t.env, ID)).toMatchObject({ done: true, element: 'fogo', delivered: false });
    await ackSurvey(t.env, ID);
    t.m.delete(ID); // save zerado
    expect(await surveyStatus(t.env, ID)).toMatchObject({ done: true, delivered: true });
  });
  it('a poção entra no save uma vez só, sem gastar nada; elemento composto não entra', () => {
    const s = { foodInventory: { 'potion:fogo': 1 }, essences: { fogo: 5 } };
    const um = applySurveyPotion(s, 'fogo');
    expect(um.foodInventory['potion:fogo']).toBe(2);
    expect(um.essences).toBe(s.essences);
    expect(applySurveyPotion(um, 'fogo')).toBe(um);
    expect(applySurveyPotion(s, 'vapor')).toBe(s);
  });
  it('rotas: envio e exportação do dono (401 sem a chave, sem identificador na saída)', async () => {
    const t = mem();
    const post = await onRequestPost({ env: t.env, request: new Request('https://x/api/entitlements?action=survey-submit', { method: 'POST', body: JSON.stringify({ id: ID, answers: OK, element: 'luz' }) }) });
    expect(post.status).toBe(403); // sem token de beta, a rota recusa
    await send(t, { element: 'luz', lang: undefined });
    const get = (key) => onRequestGet({ env: t.env, request: new Request('https://x/api/entitlements?action=survey-export', { headers: { Authorization: `Bearer ${key}` } }) });
    expect((await get('errada')).status).toBe(401);
    const out = await (await get('k')).json();
    expect(out).toMatchObject({ count: 1, cursor: null, totals: { nps: { 10: 1 }, favorites: { tasks: 1, focus: 1 } } });
    expect(out.responses[0]).toMatchObject({ version: 1, lang: 'en-US' });
    expect(JSON.stringify(out)).not.toContain(ID);
  });
});
