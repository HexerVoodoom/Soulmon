/** @vitest-environment jsdom */
// D-32: receptáculo com o Soul Link pago. Evoluir só libera DEPOIS da Rookie própria (o toque abre o ritual); o ritual troca a
// criatura sem perder progresso, e a arte selvagem nunca passa por Rookie própria (sem imagem no reveal, a API gera no jogo).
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
import { playerDayKey } from './utils/playerDay';

const chegou = async (..._a: unknown[]) => ({ image: 'https://x.test/propria.png', provider: 'p' });
const requestSprite = vi.fn(chegou);
vi.mock('./utils/spriteGen', async orig => ({ ...(await orig<typeof import('./utils/spriteGen')>()), requestSprite: (...a: unknown[]) => requestSprite(...a) }));

const forma = (stage: string, branch?: string) => ({ stage, branch, name: stage, imagePrompt: `propria ${stage}`, imagePromptFallback: 'p' });
let arteDoReveal: { url: string; formId: string; at: number } | undefined;
vi.mock('./components/SoulmonOnboarding', () => ({
  SoulmonOnboarding: (p: { onRevealed: (r: unknown, s?: unknown) => void }) => (
    <button type="button" data-ritual-stub onClick={() => p.onRevealed({
      seed: 99, dominantElement: 'agua', creature: { baseName: 'Nova', stages: [forma('rookie'), forma('champion', 'harmonia')] },
    }, arteDoReveal)}>revelar</button>
  ),
}));

window.matchMedia ??= ((q: string) => ({
  matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia;
vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})));
// Meio-dia: à noite o pet dorme e o botão Evoluir some.
vi.useFakeTimers({ toFake: ['Date'] });
vi.setSystemTime(new Date(2026, 11, 9, 12, 0, 0));
afterEach(() => { cleanup(); localStorage.clear(); requestSprite.mockReset(); requestSprite.mockImplementation(chegou); });

const SELVAGEM = 'https://x.test/selvagem.png';
const salvo = () => JSON.parse(localStorage.getItem(STORAGE_KEYS.GAME_STATE)!);
const $ = (s: string) => document.querySelector<HTMLElement>(s);
const esperar = (f: () => void) => waitFor(() => { $('[data-continuar]')?.click(); f(); }, { timeout: 40_000, interval: 250 });
const tocar = async (s: string) => { await esperar(() => expect($(s)).toBeTruthy()); await act(async () => { $(s)!.click(); }); };

async function abrir() {
  localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({
    evolutionStage: 'rookie', accountTier: 'paid', receptaculo: { elemento: 'fogo' }, currentBranch: 'harmony', unlockedEvolutions: ['rookie'],
    soulmonStages: [forma('rookie'), forma('champion', 'harmonia')], soulmonMeta: { seed: 7 },
    spriteLibrary: recordSprite(emptySpriteLibrary(), { url: SELVAGEM, formId: 'rookie', at: 1 }, { adopt: 'now' }),
    evolutionPoints: 1_000_000, totalXP: 1_000_000, coachSeen: ['abertura:geral'], consent: buildConsentRecord(),
  }));
  localStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, 'true');
  localStorage.setItem(STORAGE_KEYS.TUTORIAL_COMPLETE, 'true');
  localStorage.setItem(STORAGE_KEYS.DAY_WOKE, playerDayKey(new Date(), undefined)); // dormindo, o botão some
  render(<ThemeProvider><UiSkinProvider><GameStateProvider><App /></GameStateProvider></UiSkinProvider></ThemeProvider>);
  await act(async () => { await new Promise(r => setTimeout(r, 500)); });
}

describe('Soul Link comprado: Rookie própria antes de evoluir', () => {
  it('Evoluir abre o ritual (sem cristal); revelada a Rookie, o progresso fica e Evoluir libera', async () => {
    arteDoReveal = { url: 'https://x.test/reveal.png', formId: 'rookie', at: Date.now() };
    await abrir();
    await tocar('[data-evolve-btn]');
    await esperar(() => expect($('[data-ritual-stub]')).toBeTruthy());
    expect(salvo().evolutionCrystal).toBeUndefined();

    await tocar('[data-ritual-stub]');
    await esperar(() => expect(salvo().receptaculo).toBeUndefined());
    expect(salvo()).toMatchObject({ evolutionStage: 'rookie', evolutionPoints: 1_000_000, totalXP: 1_000_000 });
    expect(salvo().spriteLibrary.sprites.rookie.url).toBe('https://x.test/reveal.png');

    await tocar('[data-evolve-btn]');
    expect($('[data-ritual-stub]')).toBeNull();
    await esperar(() => expect(salvo().evolutionCrystal?.to ?? salvo().evolutionStage).toBe('champion-harmony'));
  }, 150_000);

  it('enquanto a Rookie própria não chega, Evoluir fica travado', async () => {
    arteDoReveal = undefined;
    requestSprite.mockImplementation(() => new Promise<never>(() => {}));
    await abrir();
    await tocar('[data-evolve-btn]');
    await tocar('[data-ritual-stub]');
    await esperar(() => expect(requestSprite).toHaveBeenCalled());
    expect(salvo().aguardaRookiePropria).toBe(true);
    expect($('[data-evolve-btn]')).toBeNull();
  }, 150_000);

  it('reveal sem imagem: a arte selvagem sai e a API gera a Rookie própria', async () => {
    arteDoReveal = undefined;
    await abrir();
    await tocar('[data-evolve-btn]');
    await tocar('[data-ritual-stub]');
    await esperar(() => expect(salvo().spriteLibrary.sprites.rookie?.url).toBe('https://x.test/propria.png'));
    expect(requestSprite.mock.calls[0][0]).toContain('propria rookie');
    expect(JSON.stringify(salvo().spriteLibrary)).not.toContain(SELVAGEM);
    await esperar(() => expect($('[data-evolve-btn]')).toBeTruthy());
  }, 150_000);
});
