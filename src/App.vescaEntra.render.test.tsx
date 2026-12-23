/** @vitest-environment jsdom */
// Controle positivo de `App.vescaSobreFila`: sem ritual pendente a oferta ENTRA. Arquivo à parte: 2 boots do App no mesmo worker o derrubam.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { cleanup, act, waitFor } from '@testing-library/react';
import { render } from './test/renderTx';
import App from './App';
import { GameStateProvider } from './contexts/GameStateContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { UiSkinProvider } from './contexts/UiSkinContext';
import { STORAGE_KEYS } from './utils/storageKeys';
import { buildConsentRecord } from './utils/consent';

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
  it('sem ritual pendente ela entra, com os botões vivos', async () => {
    abrir({ catalogOnboardingSeenAt: new Date().toISOString() });
    await waitFor(() => {
      document.querySelector<HTMLElement>('[data-continuar]')?.click();
      // Itens da fila (recompensa de Fundador, balão de apontar) vêm ANTES: dispensá-los leva à oferta.
      if (!document.querySelector('[data-vesca-later]')) {
        document.querySelector<HTMLElement>('[aria-modal="true"] [aria-label="Close"]')?.click();
        [...document.querySelectorAll('button')].find(b => b.textContent === 'Skip')?.click();
      }
      expect(document.querySelector('[data-vesca-later]')).toBeTruthy();
    }, { timeout: 15_000 });
    await act(async () => { await new Promise(r => setTimeout(r, 2000)); });
    expect(document.querySelector('[data-vesca-later]')!.closest('[inert],[aria-hidden="true"]')).toBeNull();
  }, 40_000);
});
