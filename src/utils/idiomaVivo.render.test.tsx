// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, act, cleanup, fireEvent } from '@testing-library/react';
import { useEffect } from 'react';
import { installDomGlobals } from '../test/renderEnv';
import { GameStateProvider, useGameState } from '../contexts/GameStateContext';
import { TelasPorIdioma } from './idiomaVivo';
import { setExtraLookup, setTxLanguage, tx } from './i18n';
import { trocarIdiomaExtra } from './i18nLoader';
import { IDIOMAS, mapearAparelho, idiomaDoAparelho, type IdiomaExtra } from './idiomas';
import { carregarIdiomaExtra } from './i18nLoader';
import { STORAGE_KEYS } from './storageKeys';

const lista: IdiomaExtra[] = IDIOMAS.map(i => ({ ...i, habilitado: true }));
let montagens = 0;
function Tela() {
  const { gameState, setGameState } = useGameState();
  useEffect(() => { montagens++; }, []);
  return (
    <>
      <span data-testid="txt">{tx('Salvar', 'Save')}</span>
      <span data-testid="pose">{gameState.spritePose?.altitude}</span>
      <button onClick={() => setGameState(p => ({ ...p, spritePose: { flipX: true, altitude: 'air' } }))}>voa</button>
    </>
  );
}
const txt = () => screen.getByTestId('txt').textContent;

beforeEach(() => {
  installDomGlobals(); localStorage.clear(); montagens = 0; setExtraLookup(null); setTxLanguage('en-US');
  localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({ activities: [], tasks: [], lastResetDate: 'Mon Jan 01 2024' }));
  render(<GameStateProvider><TelasPorIdioma><Tela /></TelasPorIdioma></GameStateProvider>);
});
afterEach(() => { cleanup(); setExtraLookup(null); setTxLanguage('en-US'); vi.restoreAllMocks(); });

describe('mapeamento do aparelho', () => {
  it.each([['es-MX', 'es-419'], ['es', 'es-419'], ['zh-TW', 'zh-Hant'], ['zh-HK', 'zh-Hant'], ['zh-MO', 'zh-Hant'], ['zh-Hant-TW', 'zh-Hant'],
    ['zh-CN', 'zh-Hans'], ['zh-SG', 'zh-Hans'], ['zh-Hans-CN', 'zh-Hans'], ['ja', 'ja-JP'], ['ko-KR', 'ko-KR'], ['de-AT', 'de-DE'], ['fr-CA', 'fr-FR'], ['zh', null], ['pt-BR', null], ['en-US', null]])(
    '%s -> %s', (l, c) => expect(mapearAparelho(l)).toBe(c));
  it('só entra idioma habilitado', () => {
    expect(idiomaDoAparelho(['ja', 'es'], lista.filter(i => i.codigo === 'es-419'))).toBe('es-419');
    expect(idiomaDoAparelho(['ja'], [])).toBeNull();
  });
  it('preferência salva vence o aparelho; quem já escolheu PT/EN não é trocado; produção não muda', async () => {
    await carregarIdiomaExtra('', false, 'es-419', lista, ['ja'], false);
    expect(document.documentElement.dataset.locale).toBe('es-419');
    setExtraLookup(null); delete document.documentElement.dataset.locale;
    await carregarIdiomaExtra('', false, null, lista, ['es-MX'], true);
    expect(document.documentElement.dataset.locale).toBeUndefined();
    await carregarIdiomaExtra('', false, null, IDIOMAS.map(i => ({ ...i, habilitado: false })), ['es-MX'], false);
    expect(document.documentElement.dataset.locale).toBeUndefined();
    await carregarIdiomaExtra('', false, null, lista, ['es-MX'], false);
    expect(document.documentElement.dataset.locale).toBe('es-419');
  });
});

describe('troca ao vivo', () => {
  it('atômica: durante a carga o texto antigo fica; ao terminar troca de uma vez e o estado do jogo sobrevive', async () => {
    fireEvent.click(screen.getByText('voa'));
    await vi.waitFor(() => expect(screen.getByTestId('pose').textContent).toBe('air'));
    expect(montagens).toBe(1);
    let soltar!: () => void;
    const lento = new Promise<void>(r => { soltar = r; });
    const alvo: IdiomaExtra[] = lista;
    const p = (async () => { await lento; return trocarIdiomaExtra('es-419', alvo); })();
    expect(txt()).toBe('Save'); // ainda carregando
    soltar();
    expect((await p).ok).toBe(true);
    await act(async () => {});
    expect(txt()).not.toBe('Save'); // chave Save existe em es-419
    expect(document.documentElement.dataset.locale).toBe('es-419');
    expect(localStorage.getItem(STORAGE_KEYS.LANGUAGE_EXTRA)).toBe('es-419');
    expect(montagens).toBe(2); // telas remontaram
    expect(screen.getByTestId('pose').textContent).toBe('air'); // estado do provider de jogo intacto
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.GAME_STATE)!).spritePose.altitude).toBe('air');
  });
  it('voltar a PT/EN limpa lookup, dataset e restaura <html lang>', async () => {
    await trocarIdiomaExtra('es-419', lista); await act(async () => {});
    await trocarIdiomaExtra(null, lista, 'pt-BR'); await act(async () => {});
    expect(txt()).toBe('Save');
    expect(document.documentElement.dataset.locale).toBeUndefined();
    expect(document.documentElement.lang).toBe('pt-BR');
    expect(localStorage.getItem(STORAGE_KEYS.LANGUAGE_EXTRA)).toBeNull();
  });
  it('falha de import mantém o idioma anterior e devolve erro', async () => {
    await trocarIdiomaExtra('es-419', lista); await act(async () => {});
    const antes = txt();
    const r = await trocarIdiomaExtra('xx-YY', lista);
    expect(r.ok).toBe(false);
    expect(txt()).toBe(antes);
    expect(document.documentElement.dataset.locale).toBe('es-419');
    expect(localStorage.getItem(STORAGE_KEYS.LANGUAGE_EXTRA)).toBe('es-419');
  });
  it('paridade PT/EN com nenhum extra ativo', () => {
    setTxLanguage('pt-BR'); expect(tx('Salvar', 'Save')).toBe('Salvar');
    setTxLanguage('en-US'); expect(tx('Salvar', 'Save')).toBe('Save');
  });
});
