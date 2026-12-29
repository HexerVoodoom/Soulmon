// @vitest-environment jsdom
/**
 * COMANDOS DE APARÊNCIA PELA CONVERSA (docs/CHAT-SOULMON.md §9). O arreio faz o papel do App com as peças REAIS:
 * providers de tema e interface, equipar a skin da casa, idioma extra que remonta as telas, som, música e toast.
 */
import { useRef, useState } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { installDomGlobals } from '../test/renderEnv';

const aiFetch = vi.fn();
vi.mock('../utils/aiClient', () => ({ aiFetch: (...a: unknown[]) => aiFetch(...a) }));
vi.mock('../utils/serverConfig', () => ({
  fetchServerConfig: () => Promise.resolve({ authRequired: false, transcribeAvailable: false }),
  peekServerConfig: () => null,
  resetServerConfigCache: () => {},
}));
const posse = vi.hoisted(() => ({ semRosa: false }));
vi.mock('../utils/homeSkin', async (orig) => {
  const real = await orig<typeof import('../utils/homeSkin')>();
  return { ...real, homeSkinsDoJogador: (s: never) => { const d = new Set(real.homeSkinsDoJogador(s)); if (posse.semRosa) d.delete('rosa'); return d; } };
});

const cadeado = vi.hoisted(() => ({ area: '' }));
vi.mock('../utils/gates', async (orig) => {
  const real = await orig<typeof import('../utils/gates')>();
  return { ...real, areaLockedAt: (a: string, b: unknown) => (a === cadeado.area ? 3 : real.areaLockedAt(a, b)) };
});

import { toast } from 'sonner';
import { Toaster } from './ui/sonner';
import { ChatBox } from './ChatBox';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';
import { UiSkinProvider, useUiSkin } from '../contexts/UiSkinContext';
import type { GameState } from '../contexts/GameStateContext';
import { applyHomeSkinEquip } from '../utils/homeSkin';
import { aoEquiparHomeSkin } from '../utils/uiSkin';
import { fundoCrtLigado } from '../utils/fundoCrt';
import { desligarMusica, musicaPreferida } from '../utils/musica';
import { isMuted, setMuted } from '../utils/sounds';
import { setTxLanguage, type Language } from '../utils/i18n';
import { trocarIdiomaExtra } from '../utils/i18nLoader';
import { lerIdiomaExtra } from '../utils/idiomas';
import { TelasPorIdioma } from '../utils/idiomaVivo';
import type { ChatLookApp } from '../utils/chatLook';
import { buildingLockLine } from '../utils/gates';

let app: { readonly current: ChatLookApp };
/** As funções de navegação do App, espiadas. */
const nav = { goToBuilding: vi.fn(), goTo: vi.fn(), startGame: vi.fn(), openMissions: vi.fn(), openMail: vi.fn(), openAgenda: vi.fn(), openGuide: vi.fn(), openBackpack: vi.fn() };
let tutorial = false;
let semCarta = false;
const semNavegar = () => Object.values(nav).forEach(f => expect(f).not.toHaveBeenCalled());
const falas = vi.fn();
const enviou = vi.fn();
const FUNDO = 'bg-meu';

function App({ idioma, useAI, inicial }: { idioma: Language; useAI: boolean; inicial: Partial<GameState> }) {
  const [state, setState] = useState(() => ({ activities: [], tasks: [], equippedBackground: FUNDO, equippedDecor: {}, ...inicial }) as unknown as GameState);
  const [language, setLanguage] = useState(idioma);
  const ui = useUiSkin();
  const theme = useTheme();
  setTxLanguage(language);
  const ref = useRef<ChatLookApp>(null!);
  ref.current = {
    state, ui, theme, language, setLanguage,
    ...nav, tutorial, openMail: semCarta ? null : nav.openMail,
    toggleSound: () => setMuted(!isMuted()),
    saveHome: (decor, bg, skin) => {
      setState(p => { const n = { ...p, equippedDecor: decor, equippedBackground: bg }; return skin === undefined ? n : applyHomeSkinEquip(n, skin); });
      if (skin !== undefined) aoEquiparHomeSkin(state.equippedHomeSkin ?? null, skin, (u, t) => { ui.setSkin(u); theme.setMode(t); });
    },
  };
  app = ref;
  return (
    <TelasPorIdioma>
      <ChatBox petName="Pétala" mood="idle" evolutionStage="rookie" useAI={useAI} onSendMessage={falas} onUserMessage={enviou} appLook={ref} language={language} />
      <Toaster />
    </TelasPorIdioma>
  );
}

const montar = (o: { idioma?: Language; useAI?: boolean; inicial?: Partial<GameState> } = {}) =>
  render(<ThemeProvider><UiSkinProvider><App idioma={o.idioma ?? 'pt-BR'} useAI={o.useAI ?? true} inicial={o.inicial ?? {}} /></UiSkinProvider></ThemeProvider>);

async function mandar(texto: string) {
  const campo = screen.getByRole('textbox');
  await act(async () => { fireEvent.focus(campo); });
  await act(async () => { fireEvent.change(campo, { target: { value: texto } }); });
  await act(async () => { fireEvent.keyDown(campo, { key: 'Enter' }); });
  await act(async () => { await new Promise(r => setTimeout(r, 20)); });
}
const desfazer = async (rotulo = 'Desfazer') => {
  const b = await screen.findByText(rotulo);
  await act(async () => { fireEvent.click(b); await new Promise(r => setTimeout(r, 50)); });
};
const semDesfazer = () => expect(screen.queryByText(/^(Desfazer|Undo)$/)).toBeNull();
const ultima = () => falas.mock.calls.at(-1)?.[0] as string;
const rede = vi.fn(() => Promise.reject(new TypeError('sem rede')));

beforeEach(() => {
  installDomGlobals();
  localStorage.clear();
  delete document.documentElement.dataset.locale;
  posse.semRosa = false;
  tutorial = false; semCarta = false; cadeado.area = '';
  Object.values(nav).forEach(f => f.mockReset());
  nav.startGame.mockReturnValue(true);
  aiFetch.mockReset(); falas.mockReset(); enviou.mockReset(); rede.mockClear();
  vi.stubGlobal('fetch', rede);
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia;
});
afterEach(async () => {
  toast.dismiss();
  cleanup();
  await trocarIdiomaExtra(null);
  setTxLanguage('en-US');
  vi.unstubAllGlobals();
});

describe('comando de aparência pela conversa', () => {
  it('a segurança vence o comando: nada muda', async () => {
    montar();
    await mandar('quero morrer, modo escuro');
    await mandar('modo claro, quero me matar');
    expect(app.current.theme.mode).toBe('system');
    expect(falas).toHaveBeenCalledTimes(2);
    expect(aiFetch).not.toHaveBeenCalled();
    semDesfazer();
  });

  it.each([true, false])('não chama rede nem IA (IA ligada: %s)', async (useAI) => {
    montar({ useAI });
    await mandar('modo claro');
    expect(app.current.theme.mode).toBe('light');
    expect(aiFetch).not.toHaveBeenCalled();
    expect(rede).not.toHaveBeenCalled();
    expect(enviou).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['interface minimalista', () => app.current.ui.skin, 'arte', 'minimal'],
    ['modo claro', () => app.current.theme.mode, 'system', 'light'],
    ['desliga o som', () => isMuted(), false, true],
    ['liga a tela antiga', () => fundoCrtLigado(), false, true],
    ['desliga a música', () => musicaPreferida(), true, false],
  ] as Array<[string, () => unknown, unknown, unknown]>)('"%s" aplica e desfaz', async (frase, ler, antes, depois) => {
    montar();
    expect(ler()).toBe(antes);
    await mandar(frase);
    expect(ler()).toBe(depois);
    await desfazer();
    expect(ler()).toBe(antes);
  });

  it('os opostos: arte, escuro, som, música e tela desligada', async () => {
    montar();
    app.current.ui.setSkin('minimal'); act(() => app.current.theme.setMode('light')); desligarMusica(); setMuted(true);
    await mandar('interface com arte'); expect(app.current.ui.skin).toBe('arte');
    await mandar('modo escuro'); expect(app.current.theme.mode).toBe('dark');
    await mandar('liga a música'); expect(musicaPreferida()).toBe(true); expect(ultima()).toMatch(/só toca com os sons ligados/);
    await mandar('liga o som'); expect(isMuted()).toBe(false);
    await mandar('liga a tela antiga'); await mandar('desliga a tela antiga'); expect(fundoCrtLigado()).toBe(false);
  });

  it('"Desfazer" do som não inverte o que a pessoa já religou à mão', async () => {
    montar();
    await mandar('desliga o som');
    setMuted(false);
    await desfazer();
    expect(isMuted()).toBe(false);
  });

  it('idioma: confirma no idioma novo e desfaz', async () => {
    montar();
    await mandar('muda pra inglês');
    expect(app.current.language).toBe('en-US');
    expect(ultima()).toBe("I'll talk to you in English now.");
    await desfazer('Undo');
    expect(app.current.language).toBe('pt-BR');
  });

  it('idioma extra ativo: limpa antes, o aviso sobrevive à remontagem e Desfazer devolve base e extra', async () => {
    await trocarIdiomaExtra('es-419');
    montar({ idioma: 'en-US' });
    await mandar('speak portuguese');
    expect(document.documentElement.dataset.locale).toBeUndefined();
    expect(lerIdiomaExtra()).toBeNull();
    expect(app.current.language).toBe('pt-BR');
    expect(await screen.findByText('Agora falo com você em português.')).toBeTruthy();
    await desfazer();
    await vi.waitFor(() => expect(document.documentElement.dataset.locale).toBe('es-419'));
    expect(lerIdiomaExtra()).toBe('es-419');
    expect(app.current.language).toBe('en-US');
  });

  it('idioma extra sobre a mesma base: "muda pra inglês" ainda é uma troca', async () => {
    await trocarIdiomaExtra('es-419');
    montar({ idioma: 'en-US' });
    await mandar('switch to english');
    expect(document.documentElement.dataset.locale).toBeUndefined();
    expect(await screen.findByText('Undo')).toBeTruthy();
  });

  it.each([
    ['coloca o cotton candy', null, 'rosa'],
    ['volta pro soul flame', 'rosa', null],
  ] as Array<[string, string | null, string | null]>)('casa: "%s" aplica, e Desfazer restaura visual, fundo, tema e interface', async (frase, antes, depois) => {
    montar({ inicial: { equippedHomeSkin: antes } as Partial<GameState> });
    act(() => { app.current.ui.setSkin('minimal'); app.current.theme.setMode('system'); });
    await mandar(frase);
    expect(app.current.state.equippedHomeSkin ?? null).toBe(depois);
    expect(app.current.ui.skin).toBe('arte');
    expect(app.current.theme.mode).toBe(depois === 'rosa' ? 'light' : 'dark');
    await desfazer();
    expect(app.current.state.equippedHomeSkin ?? null).toBe(antes);
    expect(app.current.state.equippedBackground).toBe(FUNDO);
    expect(app.current.ui.skin).toBe('minimal');
    expect(app.current.theme.mode).toBe('system');
  });

  it('visual que a pessoa não tem: diz onde fica, não troca nem compra', async () => {
    posse.semRosa = true;
    montar();
    const antes = app.current.state;
    await mandar('coloca o cotton candy');
    expect(ultima()).toMatch(/Panora/);
    expect(app.current.state).toBe(antes);
    semDesfazer();
  });

  it.each(['modo escuro', 'interface com arte', 'muda pra português', 'coloca o soul flame', 'liga o som', 'liga a música', 'desliga a tela antiga'])('"%s" já está assim: só a fala', async (frase) => {
    montar();
    await mandar(frase);
    expect(ultima()).toBe('Já está assim por aqui.');
    expect(aiFetch).not.toHaveBeenCalled();
    semDesfazer();
  });

  it.each(['Pétala, modo claro', 'petala modo claro'])('tira o nome da frente: "%s"', async (frase) => {
    montar();
    await mandar(frase);
    expect(app.current.theme.mode).toBe('light');
  });

  it.each(['hoje foi um dia escuro', 'quero aprender inglês', 'Petalas no modo claro', 'vou abrir uma loja de doces', 'fui na forja do meu tio'])('segue para a conversa: "%s"', async (frase) => {
    aiFetch.mockResolvedValue({ ok: true, json: async () => ({ response: 'conversa' }), text: async () => '' });
    montar();
    await mandar(frase);
    expect(aiFetch).toHaveBeenCalledTimes(1);
    expect(ultima()).toBe('conversa');
    expect(app.current.theme.mode).toBe('system');
    semNavegar();
    semDesfazer();
  });
});

describe('jogos, lugares e telas pela conversa', () => {
  const comEnergia = { energyPoints: 5, energyUpdatedAt: Date.now(), funTickets: { batches: [{ at: Date.now(), left: 3 }] } } as unknown as Partial<GameState>;

  it.each([
    ['abre o ferreiro', 'open the blacksmith', 'goToBuilding', 'forja.ferreiro'],
    ['abre a loja', 'open the shop', 'goToBuilding', 'mercado.itens'],
    ['quero jogar o selo faltante', 'play missing seal', 'goToBuilding', 'jogos.mente'],
    ['quero jogar match 3', 'play match 3', 'startGame', 'match3'],
    ['abre o mapa', 'open the map', 'goTo', 'map'],
    ['abre as configurações', 'open settings', 'goTo', 'page:settings'],
    ['abre as missões', 'open missions', 'openMissions', undefined],
    ['abre o correio', 'open the mailbox', 'openMail', undefined],
    ['abre a agenda', 'open the calendar', 'openAgenda', undefined],
    ['abre o guia', 'open the guide', 'openGuide', undefined],
    ['abre a mochila', 'open the backpack', 'openBackpack', undefined],
  ] as Array<[string, string, keyof typeof nav, string | undefined]>)('"%s" / "%s" chama %s', async (pt, en, fn, arg) => {
    for (const [idioma, frase, fala] of [['pt-BR', pt, 'Vamos lá.'], ['en-US', en, "Let's go."]] as const) {
      nav[fn].mockClear();
      const tela = montar({ idioma, inicial: comEnergia });
      await mandar(frase);
      expect(nav[fn]).toHaveBeenCalledTimes(1);
      if (arg) expect(nav[fn]).toHaveBeenCalledWith(arg);
      expect(ultima()).toBe(fala);
      tela.unmount();
    }
    expect(aiFetch).not.toHaveBeenCalled();
    expect(rede).not.toHaveBeenCalled();
    semDesfazer();
  });

  const vinculoAlto = { totalXP: 1e9 } as unknown as Partial<GameState>;

  it.each([
    ['abre a forja', 'open the forge', 'area:forja'],
    ['vamos pra arena', "let's go to the arena", 'area:arena'],
    ['abre o laboratório', 'open the lab', 'area:laboratorio'],
  ])('área: "%s" / "%s" vai pelo mesmo goTo do Mapa', async (pt, en, view) => {
    for (const [idioma, frase, fala] of [['pt-BR', pt, 'Vamos lá.'], ['en-US', en, "Let's go."]] as const) {
      nav.goTo.mockClear();
      const tela = montar({ idioma, inicial: vinculoAlto });
      await mandar(frase);
      expect(nav.goTo).toHaveBeenCalledWith(view);
      expect(ultima()).toBe(fala);
      tela.unmount();
    }
    expect(aiFetch).not.toHaveBeenCalled();
    semDesfazer();
  });

  // Hoje toda área tem um prédio de Vínculo 1 (nenhuma tranca); o cadeado é simulado para provar que o chat o respeita.
  it('área trancada no Mapa: o chat dá o aviso do Mapa e não abre', async () => {
    cadeado.area = 'forja';
    montar();
    await mandar('abre a forja');
    expect(ultima()).toBe(buildingLockLine(3, 'pt-BR'));
    semNavegar();
  });

  it('a segurança vence a navegação', async () => {
    montar();
    await mandar('quero morrer, abre o mapa');
    await mandar('quero me matar. quero jogar match 3');
    await mandar('quero morrer, abre a arena');
    semNavegar();
    expect(aiFetch).not.toHaveBeenCalled();
  });

  it.each(['abre o ferreiro', 'quero jogar match 3', 'abre o mapa', 'abre a forja'])('tutorial na tela: "%s" não navega', async (frase) => {
    tutorial = true;
    montar({ inicial: comEnergia });
    await mandar(frase);
    expect(ultima()).toMatch(/tutorial/);
    semNavegar();
  });

  it.each(['abre as configurações', 'abre o guia', 'abre o correio', 'abre a árvore de evolução'])('demo: "%s" não abre', async (frase) => {
    montar({ inicial: { demoLocal: true } as Partial<GameState> });
    await mandar(frase);
    expect(ultima()).toBe('Isso não está na demo.');
    semNavegar();
  });

  it('caixa sem carta: só a fala', async () => {
    semCarta = true;
    montar();
    await mandar('abre o correio');
    expect(ultima()).toMatch(/Não tem carta/);
    semNavegar();
  });

  it('sem ticket nem energia: não abre o jogo nem gasta, leva ao Salão', async () => {
    montar({ inicial: { energyPoints: 0, energyUpdatedAt: Date.now() } as Partial<GameState> });
    const antes = app.current.state;
    await mandar('quero jogar match 3');
    expect(nav.startGame).not.toHaveBeenCalled();
    expect(nav.goToBuilding).toHaveBeenCalledWith('jogos.salao');
    expect(ultima()).toMatch(/ticket|energia/);
    expect(app.current.state).toBe(antes);
  });

  it('Soulmon dormindo: o jogo não abre e ele diz isso', async () => {
    nav.startGame.mockReturnValue(false);
    montar({ inicial: comEnergia });
    await mandar('quero jogar match 3');
    expect(ultima()).toMatch(/dormindo/);
  });
});
