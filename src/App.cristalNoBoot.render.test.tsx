/** @vitest-environment jsdom */
// BUG (dono, item 17, 25/11/2026), reproduzido com o app inteiro: abrir com o Soulmon no cristal, antes de o chunk lazy das
// pistas de elemento chegar, NÃO pode concluir a evolução (a forma nova ainda não tem arte: ele "virava o cristal").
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

// Boot: o chunk das pistas ainda não chegou (e não chega durante o teste).
vi.mock('./utils/elementoDescritoresStore', async importOriginal => ({
  ...(await importOriginal<typeof import('./utils/elementoDescritoresStore')>()),
  descritoresCarregados: () => false,
  carregarDescritoresElemento: () => new Promise<void>(() => {}),
}));

const forma = (stage: string, branch?: string) => ({ stage, branch, name: stage, imagePrompt: 'p', imagePromptFallback: 'p' });

function saveNoCristal(comArteNova: boolean) {
  const toque = new Date();
  let spriteLibrary = recordSprite(emptySpriteLibrary(), { url: 'https://x.test/rookie.png', formId: 'rookie', at: toque.getTime() - 60_000 }, { adopt: 'now' });
  if (comArteNova) spriteLibrary = recordSprite(spriteLibrary, { url: 'https://x.test/nova.png', formId: 'champion-harmony', at: toque.getTime() + 1 }, { adopt: 'now' });
  return {
    evolutionStage: 'rookie', accountTier: 'paid',
    soulmonStages: [forma('rookie'), forma('champion', 'harmonia')],
    soulmonMeta: { seed: 7 },
    coachSeen: ['abertura:geral'], // o opening "para todos" (01/12) já tocou nesta conta
    consent: buildConsentRecord(),
    spriteLibrary,
    evolutionCrystal: { v: 1, from: 'rookie', to: 'champion-harmony', branch: 'harmony', since: toque.toISOString(), key: 'champion-harmony' },
  };
}

async function abrir(save: object) {
  localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify(save));
  localStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, 'true');
  localStorage.setItem(STORAGE_KEYS.TUTORIAL_COMPLETE, 'true');
  render(
    <ThemeProvider><UiSkinProvider><GameStateProvider><App /></GameStateProvider></UiSkinProvider></ThemeProvider>,
  );
  await act(async () => { await new Promise(r => setTimeout(r, 500)); });
}

window.matchMedia ??= ((q: string) => ({
  matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia;
vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})));

afterEach(() => { cleanup(); localStorage.clear(); });
/** A abertura e as telas de loading prontas pedem o "continuar". */
const continuar = () => { document.querySelector<HTMLElement>('[data-continuar]')?.click(); };

describe('app aberto com o Soulmon no cristal, antes do chunk das pistas', () => {
  // Controle positivo, e PRIMEIRO de propósito: com a arte pronta a cerimônia abre, o que carrega o chunk lazy dela;
  // sem isso o teste de baixo passaria só porque a cerimônia ainda não tinha chegado.
  it('com a arte nova: a cerimônia abre', async () => {
    await abrir(saveNoCristal(true));
    await waitFor(() => { continuar(); expect(document.querySelector('[data-evolution-ceremony]')).toBeTruthy(); }, { timeout: 10_000 });
  }, 30_000);

  it('sem a arte nova: a cerimônia não abre e o save continua no cristal', async () => {
    await abrir(saveNoCristal(false));
    await act(async () => { await new Promise(r => setTimeout(r, 2000)); });
    expect(document.querySelector('[data-evolution-ceremony]')).toBeNull();
    const salvo = JSON.parse(localStorage.getItem(STORAGE_KEYS.GAME_STATE)!);
    expect(salvo.evolutionStage).toBe('rookie');
    expect(salvo.evolutionCrystal?.to).toBe('champion-harmony');
  });
});

const pularAbertura = async () => {
  await waitFor(() => { continuar(); expect(document.querySelector('[data-testid="intro-cinematica"]')).toBeTruthy(); }, { timeout: 10_000 });
  expect(document.querySelector('[data-evolution-ceremony]')).toBeNull();
  expect(document.querySelector('[data-chocar-bb]')).toBeNull();
  const pular = [...document.querySelectorAll('button')].find(b => /skip|pular/i.test(b.textContent ?? ''))!;
  await act(async () => { pular.click(); });
};

describe('opening para todos: fechado, o cristal segue na MESMA sessão', () => {
  it('a cerimônia de evolução abre depois do Pular', async () => {
    await abrir({ ...saveNoCristal(true), coachSeen: [] });
    await pularAbertura();
    await waitFor(() => { continuar(); expect(document.querySelector('[data-evolution-ceremony]')).toBeTruthy(); }, { timeout: 10_000 });
  }, 40_000);

  it('o ChocarBB do veterano (arte do pool) abre depois do Pular', async () => {
    localStorage.setItem(STORAGE_KEYS.BB_NASCIMENTO, JSON.stringify({ pago: false }));
    const spriteLibrary = recordSprite(emptySpriteLibrary(), { url: '/assets/bb-fogo-01-abc.webp', formId: 'bb', at: Date.now() }, { adopt: 'now' });
    await abrir({ ...saveNoCristal(false), coachSeen: [], evolutionStage: 'bb', evolutionCrystal: undefined, demoCharacterId: undefined, spriteLibrary });
    await pularAbertura();
    await waitFor(() => { continuar(); expect(document.querySelector('[data-chocar-bb]')).toBeTruthy(); }, { timeout: 10_000 });
  }, 40_000);
  // BUG 07/12: o corvo (pet do dono) voltou ao BB pelo reset geral e ficava preso no cristal; a arte do BB vem da linha do corvo.
  it('o ChocarBB do corvo abre com a arte da linha do corvo', async () => {
    localStorage.setItem(STORAGE_KEYS.BB_NASCIMENTO, JSON.stringify({ pago: false }));
    await abrir({ ...saveNoCristal(false), coachSeen: [], evolutionStage: 'bb', evolutionCrystal: undefined, demoCharacterId: undefined, soulmonMeta: { seed: 7, creature: 'corvo' } });
    await pularAbertura();
    await waitFor(() => { continuar(); expect(document.querySelector('[data-chocar-bb]')).toBeTruthy(); }, { timeout: 10_000 });
  }, 40_000);
});
