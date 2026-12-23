/** @vitest-environment jsdom */
// Bug do dono (23/12/2026): a Vesca abria antes da fila de apresentação; o diálogo `lazy` que chegava depois a deixava `inert`.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { cleanup, act, waitFor } from '@testing-library/react';
import { render } from './test/renderTx';
import App from './App';
import { GameStateProvider } from './contexts/GameStateContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { UiSkinProvider } from './contexts/UiSkinContext';
import { STORAGE_KEYS } from './utils/storageKeys';
import { buildConsentRecord } from './utils/consent';

// O chunk do ritual chega DEPOIS do da Vesca (a ordem que travava o aparelho).
vi.mock('./components/catalog/CatalogOnboardingFlow', async importOriginal => {
  await new Promise(r => setTimeout(r, 1500));
  return importOriginal();
});

window.matchMedia ??= ((q: string) => ({
  matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia;
vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})));

afterEach(() => { cleanup(); localStorage.clear(); });

function abrir(extra: object = {}) {
  localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({
    essences: { fogo: 300 }, defeatedElements: ['fogo'], coachSeen: ['abertura:geral'], consent: buildConsentRecord(), ...extra,
  }));
  localStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, 'true');
  localStorage.setItem(STORAGE_KEYS.TUTORIAL_COMPLETE, 'true');
  render(<ThemeProvider><UiSkinProvider><GameStateProvider><App /></GameStateProvider></UiSkinProvider></ThemeProvider>);
}

describe('oferta da Vesca na abertura do app', () => {
  it('não entra por cima de um ritual da fila (e por isso nunca fica inerte)', async () => {
    abrir();

    await waitFor(() => {
      document.querySelector<HTMLElement>('[data-continuar]')?.click();
      expect(document.querySelector('[aria-modal="true"]')).toBeTruthy();
    }, { timeout: 15_000 });
    await act(async () => { await new Promise(r => setTimeout(r, 3000)); });

    const depois = document.querySelector('[data-vesca-later]');
    expect(depois?.closest('[inert],[aria-hidden="true"]') ?? null).toBeNull();
    expect(depois).toBeNull();
    expect(document.querySelectorAll('[aria-modal="true"]')).toHaveLength(1);
  }, 40_000);
});
