// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fireEvent, cleanup, waitFor } from '@testing-library/react';
import { renderWithCss, installDomGlobals } from '../test/renderEnv';
import { GameStateProvider, useGameState } from '../contexts/GameStateContext';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { SURVEY_GRANT } from '../utils/vescaSurvey';
import { setTxLanguage } from '../utils/i18n';
import { VescaSurveyDoor } from './VescaSurvey';

const calls = vi.hoisted(() => ({ fn: vi.fn() }));
const nuvem = vi.hoisted(() => ({ ok: true, envios: 0 }));
vi.mock('../utils/entitlements', async (orig) => ({ ...(await orig<object>()), surveyCall: calls.fn }));
vi.mock('../utils/cloudSave', () => ({
  cloudSave: () => Promise.resolve({ ok: true }), cloudSaveComRetry: () => { nuvem.envios++; return Promise.resolve(nuvem.ok ? { ok: true } : { ok: false, kind: 'server', avisaJogador: false }); },
  emailToSaveId: async () => 'x', adoptCloudSave: async () => false,
}));

let inv: Record<string, number> = {};
let grants: Record<string, true> | undefined;
function Spy() { const { gameState } = useGameState(); inv = gameState.foodInventory; grants = gameState.grants; return null; }
const montar = (lang: 'pt-BR' | 'en-US' = 'pt-BR', onAutoClose?: () => void) => renderWithCss(<GameStateProvider><VescaSurveyDoor language={lang} onAutoClose={onAutoClose} /><Spy /></GameStateProvider>);
const q = (s: string) => document.querySelector<HTMLInputElement>(s)!;
const marcar = (pergunta: string, v: string) => fireEvent.click(q(`[data-survey-q="${pergunta}"] input[value="${v}"]`));

beforeEach(() => { installDomGlobals(); localStorage.clear(); localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({ activities: [], tasks: [] })); localStorage.setItem(STORAGE_KEYS.SAVE_ID, 'a'.repeat(32)); calls.fn.mockReset(); nuvem.ok = true; nuvem.envios = 0; });
afterEach(cleanup);

describe('Pesquisa da Vesca', () => {
  it('erro de rede mantém as respostas; o reenvio entrega a poção uma vez e confirma', async () => {
    let envios = 0;
    calls.fn.mockImplementation(async (a: string) => {
      if (a === 'survey') return { ok: true, eligible: true, done: false, hasSave: true };
      if (a === 'survey-ack') return { ok: true, eligible: true, done: true, delivered: true };
      return ++envios === 1 ? { ok: false, reason: 'network' } : { ok: true, done: true, element: 'fogo', delivered: false }; // como o servidor: o submit não devolve `eligible`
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
    await waitFor(() => expect(inv['potion:fogo']).toBe(1));
    expect(calls.fn).not.toHaveBeenCalledWith('survey-ack', {}); // ainda não subiu à nuvem
    await waitFor(() => expect(calls.fn).toHaveBeenCalledWith('survey-ack', {}), { timeout: 12_000 });
    await waitFor(() => expect(localStorage.getItem(STORAGE_KEYS.SURVEY_ACK_PENDENTE)).toBeNull());
    expect(inv['potion:fogo']).toBe(1);
    expect(grants?.[SURVEY_GRANT]).toBe(true);
    expect(q('[data-pocao-criada] [data-pocao-texto]')).not.toBeNull();
    expect(q('[data-survey-send]')).toBeNull();
    expect(calls.fn.mock.calls.filter(c => c[0] === 'survey-ack')).toHaveLength(1);
    expect(calls.fn.mock.calls[1][1].answers).toMatchObject({ nps: '9', favorites: ['tasks', 'focus'], blockers: ['nothing'] });
  }, 30_000);

  it('save que não sobe à nuvem: sem ack, e a marca fica para o próximo', async () => {
    nuvem.ok = false;
    calls.fn.mockResolvedValue({ ok: true, eligible: true, done: true, element: 'fogo', delivered: false });
    montar();
    await waitFor(() => expect(inv['potion:fogo']).toBe(1));
    const antes = nuvem.envios;
    await waitFor(() => expect(nuvem.envios).toBeGreaterThan(antes), { timeout: 12_000 });
    expect(calls.fn.mock.calls.filter(c => c[0] === 'survey-ack')).toHaveLength(0);
    expect(localStorage.getItem(STORAGE_KEYS.SURVEY_ACK_PENDENTE)).toBe('1');
  }, 20_000);

  it('respondida: a porta some e não entrega de novo; não-beta, erro e sem save de não-beta: nada', async () => {
    for (const resposta of [
      { ok: true, eligible: true, done: true, element: 'fogo', delivered: true },
      { ok: true, eligible: false, done: false, hasSave: true },
      { ok: false, reason: 'network' },
    ]) {
      calls.fn.mockClear(); calls.fn.mockResolvedValue(resposta);
      montar();
      await waitFor(() => expect(calls.fn).toHaveBeenCalled());
      await new Promise(r => setTimeout(r, 0));
      expect(document.querySelector('[data-survey]')).toBeNull();
      expect(inv['potion:fogo']).toBeUndefined();
      cleanup();
    }
    calls.fn.mockResolvedValue({ ok: true, eligible: true, done: false, hasSave: false });
    montar();
    await waitFor(() => expect(q('[data-survey="no-save"]')).not.toBeNull());
  });

  it('beta: cancelar não perde, a porta reabre (PT e EN)', async () => {
    calls.fn.mockResolvedValue({ ok: true, eligible: true, done: false, hasSave: true });
    for (const [lang, rotulo] of [['pt-BR', 'Pesquisa da Vesca (ganhe uma poção)'], ['en-US', "Vesca's survey (get a potion)"]] as const) {
      setTxLanguage(lang);
      montar(lang);
      await waitFor(() => expect(q('[data-survey="open"]')?.textContent).toBe(rotulo));
      fireEvent.click(q('[data-survey="open"]'));
      fireEvent.click(q('[data-modal-close], [aria-label="Fechar"], [aria-label="Close"]'));
      expect(document.querySelector('[data-survey-send]')).toBeNull();
      fireEvent.click(q('[data-survey="open"]'));
      expect(q('[data-survey-send]')).not.toBeNull();
      cleanup();
    }
  });

  it('abertura automática: abre sem porta e fechar devolve a vez; sem o que mostrar, devolve sozinha', async () => {
    const fim = vi.fn();
    calls.fn.mockResolvedValue({ ok: true, eligible: true, done: false, hasSave: true });
    montar('pt-BR', fim);
    await waitFor(() => expect(q('[data-survey-send]')).not.toBeNull());
    expect(document.querySelector('[data-survey="open"]')).toBeNull();
    fireEvent.click(q('[data-modal-close], [aria-label="Fechar"], [aria-label="Close"]'));
    expect(fim).toHaveBeenCalled();
    cleanup(); fim.mockClear();
    calls.fn.mockResolvedValue({ ok: true, eligible: false, done: false, hasSave: true });
    montar('pt-BR', fim);
    await waitFor(() => expect(fim).toHaveBeenCalled());
    expect(document.querySelector('[data-survey-send]')).toBeNull();
  });
});
