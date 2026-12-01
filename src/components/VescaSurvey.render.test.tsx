// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fireEvent, cleanup, waitFor } from '@testing-library/react';
import { renderWithCss, installDomGlobals } from '../test/renderEnv';
import { GameStateProvider, useGameState } from '../contexts/GameStateContext';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { SURVEY_GRANT } from '../utils/vescaSurvey';
import { VescaSurveyDoor } from './VescaSurvey';

const calls = vi.hoisted(() => ({ fn: vi.fn() }));
vi.mock('../utils/entitlements', async (orig) => ({ ...(await orig<object>()), surveyCall: calls.fn }));
vi.mock('../utils/cloudSave', () => ({
  cloudSave: () => Promise.resolve({ ok: true }), cloudSaveComRetry: () => Promise.resolve({ ok: true }),
  emailToSaveId: async () => 'x', adoptCloudSave: async () => false,
}));

let inv: Record<string, number> = {};
let grants: Record<string, true> | undefined;
function Spy() { const { gameState } = useGameState(); inv = gameState.foodInventory; grants = gameState.grants; return null; }
const montar = () => renderWithCss(<GameStateProvider><VescaSurveyDoor language="pt-BR" /><Spy /></GameStateProvider>);
const q = (s: string) => document.querySelector<HTMLInputElement>(s)!;
const marcar = (pergunta: string, v: string) => fireEvent.click(q(`[data-survey-q="${pergunta}"] input[value="${v}"]`));

beforeEach(() => { installDomGlobals(); localStorage.clear(); localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({ activities: [], tasks: [] })); calls.fn.mockReset(); });
afterEach(cleanup);

describe('Pesquisa da Vesca', () => {
  it('erro de rede mantém as respostas; o reenvio entrega a poção uma vez e confirma', async () => {
    let envios = 0;
    calls.fn.mockImplementation(async (a: string) => {
      if (a === 'survey') return { ok: true, done: false, hasSave: true };
      if (a === 'survey-ack') return { ok: true, done: true, delivered: true };
      return ++envios === 1 ? { ok: false, reason: 'network' } : { ok: true, done: true, element: 'fogo', delivered: false };
    });
    montar();
    await waitFor(() => expect(q('[data-survey="open"]')).not.toBeNull());
    fireEvent.click(q('[data-survey="open"]'));
    expect(document.querySelectorAll('fieldset legend').length).toBe(7);
    expect(q('[data-survey-send]').disabled).toBe(true);
    marcar('help', 'a-lot'); marcar('liking', 'loving'); marcar('favorites', 'tasks'); marcar('favorites', 'focus');
    expect(q('[data-survey-q="favorites"] input[value="care"]').disabled).toBe(true);
    marcar('loss', 'very'); marcar('nps', '9'); marcar('blockers', 'bugs'); marcar('blockers', 'nothing');
    expect(q('[data-survey-q="blockers"] input[value="bugs"]').checked).toBe(false);
    marcar('element', 'fogo');
    fireEvent.click(q('[data-survey-send]'));
    await waitFor(() => expect(q('[role="alert"]')).not.toBeNull());
    expect(q('[data-survey-q="nps"] input[value="9"]').checked).toBe(true);
    expect(inv['potion:fogo']).toBeUndefined();
    fireEvent.click(q('[data-survey-send]'));
    await waitFor(() => expect(calls.fn).toHaveBeenCalledWith('survey-ack', {}));
    expect(inv['potion:fogo']).toBe(1);
    expect(grants?.[SURVEY_GRANT]).toBe(true);
    expect(q('[data-survey="thanks"]')).not.toBeNull();
    expect(calls.fn.mock.calls.filter(c => c[0] === 'survey-ack')).toHaveLength(1);
    expect(calls.fn.mock.calls[1][1].answers).toMatchObject({ nps: '9', favorites: ['tasks', 'focus'], blockers: ['nothing'] });
  });

  it('já respondida e entregue: só o agradecimento, sem poção; sem nuvem: aviso', async () => {
    calls.fn.mockResolvedValue({ ok: true, done: true, element: 'fogo', delivered: true });
    montar();
    await waitFor(() => expect(q('[data-survey="done"]')).not.toBeNull());
    expect(inv['potion:fogo']).toBeUndefined();
    cleanup();
    calls.fn.mockResolvedValue({ ok: false, reason: 'no-save' });
    montar();
    await waitFor(() => expect(q('[data-survey="no-save"]')).not.toBeNull());
  });
});
