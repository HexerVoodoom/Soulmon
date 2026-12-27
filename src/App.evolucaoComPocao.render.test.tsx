/** @vitest-environment jsdom */
// D-18: Ultimate → Mega depois de uma poção (forma alternativa equipada), com o app inteiro: o cristal pede a arte da Mega,
// a cerimônia abre e o save sai do cristal na Mega. A poção da forma de saída não passa adiante.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { cleanup, act, waitFor } from '@testing-library/react';
import { render } from './test/renderTx';
import App from './App';
import { GameStateProvider } from './contexts/GameStateContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { UiSkinProvider } from './contexts/UiSkinContext';
import { STORAGE_KEYS } from './utils/storageKeys';
import { buildConsentRecord } from './utils/consent';
import { emptySpriteLibrary, recordSprite } from './utils/spriteLibrary';
import { applyPotionForm } from './utils/potionForm';
import { SpriteGenError } from './utils/spriteGen';
import { playerDayKey } from './utils/playerDay';

const requestSprite = vi.fn(async () => ({ image: 'https://x.test/mega.png', provider: 'p' }));
vi.mock('./utils/spriteGen', async orig => ({ ...(await orig<typeof import('./utils/spriteGen')>()), requestSprite: (...a: unknown[]) => requestSprite(...(a as [])) }));

const forma = (stage: string, branch?: string) => ({ stage, branch, name: stage, imagePrompt: 'p', imagePromptFallback: 'p' });
const arte = (formId: string) => ({ url: `https://x.test/${formId}.png`, formId, at: 1 });

window.matchMedia ??= ((q: string) => ({
  matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia;
vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})));
// Meio-dia: o pet dormindo esconde o botão Evoluir.
vi.useFakeTimers({ toFake: ['Date'] });
vi.setSystemTime(new Date(2026, 11, 9, 12, 0, 0));
afterEach(() => { cleanup(); localStorage.clear(); });
const continuar = () => { document.querySelector<HTMLElement>('[data-continuar]')?.click(); };
const salvo = () => JSON.parse(localStorage.getItem(STORAGE_KEYS.GAME_STATE)!);

describe('Ultimate → Mega com poção', () => {
  it('o cristal gera a Mega, a cerimônia abre e o save evolui', async () => {
    let spriteLibrary = emptySpriteLibrary();
    for (const id of ['rookie', 'champion-harmony', 'ultimate-harmony']) spriteLibrary = recordSprite(spriteLibrary, arte(id), { adopt: 'now' });
    const antes = {
      evolutionStage: 'ultimate-harmony', accountTier: 'paid' as const, currentBranch: 'harmony',
      unlockedEvolutions: ['rookie', 'champion-harmony', 'ultimate-harmony'],
      soulmonStages: [forma('rookie'), forma('champion', 'harmonia'), forma('ultimate', 'harmonia'), forma('mega', 'harmonia')],
      soulmonMeta: { seed: 7, dominantElement: 'agua' },
      foodInventory: { 'potion:fogo': 1 }, spriteLibrary,
      coachSeen: ['abertura:geral'], consent: buildConsentRecord(),
    };
    const comPocao = applyPotionForm(antes, 'ultimate-harmony@fogo', 'fogo', arte('ultimate-harmony@fogo'))!;
    expect(comPocao).toMatchObject({ formaAltEquipada: { 'ultimate-harmony': 'fogo' } });

    localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({
      ...comPocao,
      evolutionPoints: 1_000_000, totalXP: 1_000_000, // gauge cheio
    }));
    localStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, 'true');
    localStorage.setItem(STORAGE_KEYS.TUTORIAL_COMPLETE, 'true');
    localStorage.setItem(STORAGE_KEYS.DAY_WOKE, playerDayKey(new Date(), undefined)); // já acordado: o pet dormindo esconde o botão
    render(<ThemeProvider><UiSkinProvider><GameStateProvider><App /></GameStateProvider></UiSkinProvider></ThemeProvider>);
    await act(async () => { await new Promise(r => setTimeout(r, 500)); });

    await waitFor(() => {
      continuar();
      expect(document.querySelector('[data-evolve-btn]')).toBeTruthy();
    }, { timeout: 25_000, interval: 250 });
    await act(async () => { document.querySelector<HTMLElement>('[data-evolve-btn]')!.click(); });

    await waitFor(() => { continuar(); expect(salvo().evolutionStage).toBe('mega-harmony'); }, { timeout: 40_000, interval: 250 });
    expect(requestSprite).toHaveBeenCalled();
    expect(salvo().evolutionCrystal).toBeUndefined();
    expect(salvo().potionElement).toBeUndefined();
    expect(Object.values(salvo().spriteLibrary.sprites as Record<string, { url: string }>).some(e => e.url.includes('mega'))).toBe(true);
    expect(salvo().formasAlt['ultimate-harmony']).toContain('fogo');
  }, 60_000);
});

// Sem `waitFor`: ele repete o callback a cada mutação do DOM, e o `continuar()` dentro dele pode virar laço sem fim.
const ate = async (ok: () => boolean) => {
  for (let i = 0; i < 100 && !ok(); i++) await act(async () => { continuar(); await new Promise(r => setTimeout(r, 250)); });
  expect(ok()).toBe(true);
};

const bootComPocao = () => {
  let spriteLibrary = emptySpriteLibrary();
  for (const id of ['rookie', 'champion-harmony', 'ultimate-harmony']) spriteLibrary = recordSprite(spriteLibrary, arte(id), { adopt: 'now' });
  localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({
    evolutionStage: 'ultimate-harmony', accountTier: 'paid', currentBranch: 'harmony',
    unlockedEvolutions: ['rookie', 'champion-harmony', 'ultimate-harmony'],
    soulmonStages: [forma('rookie'), forma('champion', 'harmonia'), forma('ultimate', 'harmonia'), forma('mega', 'harmonia')],
    soulmonMeta: { seed: 7, dominantElement: 'agua' },
    foodInventory: { 'potion:fogo': 1 }, spriteLibrary,
    pocaoEmCurso: { formKey: 'ultimate-harmony@fogo', element: 'fogo', formId: 'ultimate-harmony', since: '2026-12-09T10:00:00.000Z' },
    coachSeen: ['abertura:geral'], consent: buildConsentRecord(),
  }));
  localStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, 'true');
  localStorage.setItem(STORAGE_KEYS.TUTORIAL_COMPLETE, 'true');
  localStorage.setItem(STORAGE_KEYS.DAY_WOKE, playerDayKey(new Date(), undefined));
  render(<ThemeProvider><UiSkinProvider><GameStateProvider><App /></GameStateProvider></UiSkinProvider></ThemeProvider>);
};

describe('Poção no cristal (retomada no boot)', () => {
  it('desenho em andamento: cristal na Home sem cerimônia; Cancelar sai e a poção fica', async () => {
    requestSprite.mockImplementationOnce(() => new Promise(() => {}));
    bootComPocao();
    await ate(() => !!document.querySelector('[data-cristal-cancelar]'));
    expect(!!document.querySelector('[data-pet-cristal]')).toBe(true);
    expect(!!document.querySelector('[data-evolution-ceremony]')).toBe(false);
    await act(async () => { document.querySelector<HTMLElement>('[data-cristal-cancelar]')!.click(); });
    await ate(() => salvo().pocaoEmCurso === undefined);
    expect(salvo().foodInventory['potion:fogo']).toBe(1);
  }, 60_000);

  it('arte chega: a cerimônia toca e só então a poção é consumida', async () => {
    bootComPocao();
    await ate(() => salvo().formaAltEquipada?.['ultimate-harmony'] === 'fogo');
    expect(salvo().pocaoEmCurso).toBeUndefined();
    expect(salvo().foodInventory['potion:fogo']).toBeUndefined();
  }, 60_000);

  it('falha passageira: o cristal fica, insiste e só consome no commit', async () => {
    requestSprite.mockClear();
    for (let i = 0; i < 3; i++) requestSprite.mockImplementationOnce(async () => { throw new Error('offline'); });
    bootComPocao();
    await ate(() => salvo().pocaoEmCurso?.fails === 1);
    expect(salvo().foodInventory['potion:fogo']).toBe(1);
    await ate(() => salvo().formaAltEquipada?.['ultimate-harmony'] === 'fogo');
    expect(requestSprite.mock.calls.length).toBeGreaterThanOrEqual(4);
  }, 60_000);

  it('falha definitiva (conta não paga): desfaz o cristal e a poção fica', async () => {
    requestSprite.mockImplementationOnce(async () => { throw new SpriteGenError('paid-required', 402, 'x'); });
    bootComPocao();
    await ate(() => salvo().pocaoEmCurso === undefined);
    expect(salvo().foodInventory['potion:fogo']).toBe(1);
  }, 60_000);
});
