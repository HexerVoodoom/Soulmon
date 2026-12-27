// @vitest-environment jsdom
/**
 * INÍCIO BB (dono, 17/11/2026; REGISTRO §472) — o fim do onboarding:
 *
 *   perguntas → (sem acesso) "Want to generate your own Soulmon?" [assinar | agora não] → "Your Soulmon will be ready soon"
 *   → `onComplete` (o jogo abre com o Soulmon no cristal; o CHOCAR é na Home, `ChocarBB`).
 *   Com acesso (compra confirmada / BETA_EMAILS): sem pergunta, leitura do oráculo → "ready soon" → `onComplete` (oracle).
 *
 * Nunca há ovo, reveal, batismo nem "pronto para chocar" no onboarding novo; o "Me empreste um Soulmon guia" saiu.
 */
import { lerRookiePendente, rookieDaLeitura, ROOKIE_PENDENTE_PRAZO_MS } from '../utils/rookiePendente';
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { screen, fireEvent, act, cleanup } from '@testing-library/react';
import { renderWithCss, installFakeStorage } from '../test/renderEnv';
import { SoulmonOnboarding, SOUL_LINK_ARTE, type OnboardingCompleteData } from './SoulmonOnboarding';
import { atravessarPerguntasIniciais } from '../test/metasOnboarding';
import { STARTER_IDS } from '../utils/sprites';
import { readGateDraft } from '../utils/gateDraft';
import { FLASH_DESCE_MS, FLASH_SOBE_MS, MERGULHO_ARQUIVO, MERGULHO_ESPERA_MS } from './onboarding/mergulho/Mergulho';

const compra = vi.hoisted(() => ({ purchase: vi.fn() }));
vi.mock('../utils/playBilling', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../utils/playBilling')>();
  return { ...orig, isBillingAvailable: () => true, useStoreOpen: () => true, purchase: (...a: unknown[]) => compra.purchase(...a) };
});

/** `email` null = sem auth (padrão); `vaga` = o que o servidor responde ao pedido de vaga. */
const conta = vi.hoisted(() => ({ email: null as string | null, vaga: false as boolean | Promise<boolean>, leituraFalha: false }));
vi.mock('../utils/soulProfile', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../utils/soulProfile')>();
  return { ...orig, buildSoulProfile: (...a: Parameters<typeof orig.buildSoulProfile>) => { if (conta.leituraFalha) throw new Error('leitura'); return orig.buildSoulProfile(...a); } };
});
vi.mock('../utils/auth', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../utils/auth')>();
  return { ...orig, isAuthConfigured: () => !!conta.email, getCurrentEmail: async () => conta.email };
});
vi.mock('../utils/freeRookie', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../utils/freeRookie')>();
  return { ...orig, pedirVagaRookie: async () => conta.vaga };
});

const btn = (nome: string | RegExp) => screen.getByRole('button', { name: nome }) as HTMLButtonElement;

/** D-27: sem vaga, o "Not now" abre o Mysterious Summon (2 falas); o OK segue. */
function passarReceptaculo() {
  expect(screen.getByRole('dialog', { name: 'Mysterious Summon' })).toBeTruthy();
  expect(screen.getAllByText(/we'll give you a wild summon that will act as a vessel/).length).toBeGreaterThan(0);
  fireEvent.click(btn('Next'));
  expect(screen.getAllByText(/same element the Oracle foresaw for you/).length).toBeGreaterThan(0);
  fireEvent.click(btn('OK'));
}

/** Quem é dos 100: o pop-up de parabéns segura a entrada até o OK (dono, 14/12/2026). */
async function passarBrinde() {
  await vi.waitFor(() => expect(document.querySelector('[data-brinde]')?.textContent).toContain('free exclusive generation'), { timeout: 45_000 });
  await act(async () => { fireEvent.click(document.querySelector('[data-brinde-ok]')!); });
}

function passarTermos(pt = false) {
  fireEvent.click(screen.getByText(pt
    ? 'Li e concordo com os Termos de Uso e a Política de Privacidade'
    : 'I have read and agree to the Terms of Use and the Privacy Policy'));
  fireEvent.click(screen.getByText(pt ? 'Tenho 18 anos ou mais' : 'I am 18 or older'));
  fireEvent.click(btn(pt ? 'Continuar' : 'Continue'));
  { const nao = screen.queryByRole('button', { name: pt ? 'Não tenho' : "I don't" }); if (nao) fireEvent.click(nao); } // D-72: "Tem um código?" (só com e-mail)
}

beforeAll(async () => { await import('../utils/oracle/familias'); await import('../utils/oracle/motor'); await import('../utils/soulProfile'); }, 120_000);

describe('Início BB — o fim do onboarding', () => {
  beforeEach(() => {
    vi.useFakeTimers(); installFakeStorage(); compra.purchase.mockReset();
    window.matchMedia = ((q: string) => ({ matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
  });
  afterEach(() => { vi.useRealTimers(); });

  async function ateAOferta(onComplete: (d: OnboardingCompleteData) => void = () => {}, pt = false) {
    if (pt) localStorage.setItem('soulmon-language', 'pt-BR');
    renderWithCss(<SoulmonOnboarding onComplete={onComplete} />);
    passarTermos(pt);
    await atravessarPerguntasIniciais(pt);
  }

  it('EN: sem acesso, a oferta do Soul Link com preço, termos e o aviso do bebê; sem ovo nem guia', async () => {
    await ateAOferta();
    expect(screen.getByText('Do you want your Soul Link?')).toBeTruthy();
    const arte = document.querySelector('[data-soul-link-arte]') as HTMLImageElement;
    expect(arte.getAttribute('src')).toBe(SOUL_LINK_ARTE);
    fireEvent.error(arte); // sem o arquivo: troca pela reserva, mesmo tamanho
    expect(arte.getAttribute('src')).not.toBe(SOUL_LINK_ARTE);
    expect(arte.getAttribute('width')).toBe('128');
    expect(document.querySelector('[data-inicio-bb-aviso]')?.textContent).toBe(
      'This is the only chance to see an exclusive baby form: it is only drawn now, at birth.');
    expect(document.querySelector('[data-soul-link-depois]')?.textContent).toContain('Soulmon from the nursery');
    expect(document.querySelector('[data-soul-link-termos]')?.textContent).toMatch(/(BRL|US\$) .*one-time purchase/);
    expect(document.body.textContent).not.toMatch(/never makes your creature stronger/i); // D-43
    expect(btn(/^Buy the Soul Link — (BRL|US\$)/)).toBeTruthy();
    expect(btn('Not now')).toBeTruthy();
    expect(document.querySelector('[data-ovo]')).toBeNull();
    expect(screen.queryByText(/guide Soulmon/)).toBeNull();
    expect(screen.queryByText(/ready to hatch/)).toBeNull();
  });

  it('PT: os mesmos textos em português', async () => {
    await ateAOferta(() => {}, true);
    expect(screen.getByText('Quer o seu Soul Link?')).toBeTruthy();
    expect(document.querySelector('[data-inicio-bb-aviso]')?.textContent).toBe(
      'Esta é a única oportunidade de ver uma forma bebê exclusiva: ela só é desenhada agora, no nascimento.');
    expect(document.querySelector('[data-soul-link-termos]')?.textContent).toMatch(/R\$ .*compra única/);
    expect(document.body.textContent).not.toMatch(/nunca deixa sua criatura mais forte/); // D-43
    expect(btn(/^Comprar o Soul Link — R\$/)).toBeTruthy();
    expect(btn('Agora não')).toBeTruthy();
  });

  it('o mergulho cobre a cena do cristal: Pular leva ao flash, que esmaece e some', async () => {
    await ateAOferta();
    expect(document.querySelector('[data-mergulho]')).toBeNull();
    fireEvent.click(btn('Not now'));
    passarReceptaculo();
    expect(document.querySelector('[data-inicio-pronto]')).toBeTruthy(); // montada por baixo
    const v = document.querySelector('[data-mergulho] video') as HTMLVideoElement;
    expect(v.getAttribute('poster')).toBe(MERGULHO_ARQUIVO.poster);
    expect(v.muted).toBe(false); // app com som: tenta tocar com som
    fireEvent.click(btn('Skip'));
    expect(document.querySelector('[data-mergulho="sobe"] [data-mergulho-flash]')).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(FLASH_SOBE_MS); });
    expect(document.querySelector('[data-mergulho="desce"]')).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(FLASH_DESCE_MS); });
    expect(document.querySelector('[data-mergulho]')).toBeNull();
  });

  it('com o app mudo o vídeo toca mudo; com o som recusado pelo navegador, tenta de novo mudo', async () => {
    const play = vi.spyOn(window.HTMLMediaElement.prototype, 'play')
      .mockImplementationOnce(() => Promise.reject(new Error('autoplay'))).mockImplementation(() => Promise.resolve());
    await ateAOferta();
    await act(async () => { fireEvent.click(btn('Not now')); });
    passarReceptaculo();
    await act(async () => {});
    expect((document.querySelector('[data-mergulho] video') as HTMLVideoElement).muted).toBe(true);
    expect(play).toHaveBeenCalledTimes(2);
    expect(document.querySelector('[data-mergulho="video"]')).toBeTruthy();
    play.mockRestore();
  });

  it.each(['erro do arquivo', 'parado'])('vídeo com %s: segue sem travar', async caso => {
    await ateAOferta();
    fireEvent.click(btn('Not now'));
    passarReceptaculo();
    if (caso === 'parado') await act(async () => { await vi.advanceTimersByTimeAsync(MERGULHO_ESPERA_MS); });
    else fireEvent.error(document.querySelector('[data-mergulho] video')!);
    await act(async () => { await vi.advanceTimersByTimeAsync(FLASH_SOBE_MS); });
    await act(async () => { await vi.advanceTimersByTimeAsync(FLASH_DESCE_MS); });
    expect(document.querySelector('[data-mergulho]')).toBeNull();
  });

  it.each(['movimento reduzido', 'offline'])('%s: sem vídeo na tela, só o flash', async caso => {
    if (caso === 'offline') vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    else window.matchMedia = ((q: string) => ({ matches: q.includes('reduced-motion'), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
    await ateAOferta();
    fireEvent.click(btn('Not now'));
    passarReceptaculo();
    expect(document.querySelector('[data-mergulho="sobe"]')).toBeTruthy();
    if (caso === 'movimento reduzido') expect(document.querySelector('[data-mergulho] video')).toBeNull();
    vi.restoreAllMocks();
  });

  it('"Assinar" abre o modal de compra EXISTENTE; "Not now" do modal volta à pergunta', async () => {
    await ateAOferta();
    fireEvent.click(btn(/^Buy the Soul Link/));
    expect(btn(/^Unlock/)).toBeTruthy();
    fireEvent.click(btn('Not now'));
    expect(screen.getByText('Do you want your Soul Link?')).toBeTruthy();
  });

  it('recusou sem vaga: o Mysterious Summon explica o receptáculo, "ready soon" e entra no grátis marcado com o elemento do Oráculo', async () => {
    const onComplete = vi.fn();
    await ateAOferta(onComplete);
    fireEvent.click(btn('Not now'));
    passarReceptaculo();
    expect(screen.getByText('Your Soulmon will be ready soon')).toBeTruthy();
    expect(screen.getByText("It's taking shape inside the crystal. When it's ready, you help it hatch.")).toBeTruthy();
    expect(onComplete).not.toHaveBeenCalled(); // o jogo NÃO abre antes do "Enter"
    vi.useRealTimers(); // a leitura do oráculo (elemento do receptáculo) é real
    fireEvent.click(btn('Enter'));
    await vi.waitFor(() => expect(onComplete).toHaveBeenCalledTimes(1), { timeout: 45_000 });
    const d = onComplete.mock.calls[0][0] as Extract<OnboardingCompleteData, { mode: 'demo' }>;
    expect(d.mode).toBe('demo');
    expect(STARTER_IDS).toContain(d.demoCharacterId);
    expect(d.receptaculo?.elemento).toMatch(/^[a-z_]+$/);
  }, 60_000);

  it('comprou: sem pergunta, a leitura roda e vai ao "ready soon" (nunca reveal/batismo); entra como oracle com o prompt do BB', async () => {
    compra.purchase.mockResolvedValue({ ok: true, ent: { tier: 'paid' } });
    const onComplete = vi.fn();
    await ateAOferta(onComplete);
    fireEvent.click(btn(/^Buy the Soul Link/));
    await act(async () => { fireEvent.click(btn(/^Unlock/)); });
    fireEvent.click(document.querySelector('[data-compra-concluida]')!); // D-31: o toque no pop-up segue o fluxo
    vi.useRealTimers(); // a leitura do oráculo é real (import + cálculo): espera de verdade
    expect(await screen.findByText('Your Soulmon will be ready soon', {}, { timeout: 45_000 })).toBeTruthy();
    expect(screen.queryByText(/Name your Soulmon/)).toBeNull();
    expect(screen.queryByText(/^Hatch /)).toBeNull();
    await act(async () => { fireEvent.click(btn('Enter')); });
    const d = onComplete.mock.calls[0][0] as Extract<OnboardingCompleteData, { mode: 'oracle' }>;
    expect(d.mode).toBe('oracle');
    expect(d.revealSprite).toBeUndefined();
    expect(d.oracleResult.creature.bbPrompts?.imagePrompt).toBeTruthy();
  }, 60_000);
});

describe('Início BB — vaga do rookie exclusivo', () => {
  beforeEach(() => {
    installFakeStorage(); conta.email = 'a@b.com';
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ found: false }), { status: 200 })));
    window.matchMedia = ((q: string) => ({ matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
    vi.useFakeTimers();
  });
  afterEach(() => { conta.email = null; conta.vaga = false; conta.leituraFalha = false; vi.useRealTimers(); vi.unstubAllGlobals(); });

  async function ateAOfertaLogado(onComplete: (d: OnboardingCompleteData) => void) {
    renderWithCss(<SoulmonOnboarding onComplete={onComplete} />);
    // A restauração da sessão é assíncrona: no 1º caso (módulos frios, CI lento) os termos demoram.
    const TERMOS = 'I have read and agree to the Terms of Use and the Privacy Policy';
    for (let i = 0; i < 400 && !screen.queryByText(TERMOS); i++) {
      vi.useRealTimers(); await new Promise(r => setTimeout(r, 25)); vi.useFakeTimers();
      await act(async () => { await vi.advanceTimersByTimeAsync(50); });
    }
    passarTermos();
    await atravessarPerguntasIniciais(false);
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
  }

  it.each([true, false])('vaga=%s: só com a confirmação do servidor há promessa e o prompt vai no save', async vaga => {
    conta.vaga = vaga;
    const onComplete = vi.fn();
    await ateAOfertaLogado(onComplete);
    const texto = document.querySelector('[data-soul-link-depois]')!.textContent!;
    expect(texto.includes('exclusive rookie form is guaranteed')).toBe(vaga);
    fireEvent.click(btn('Not now'));
    if (!vaga) passarReceptaculo();
    vi.useRealTimers(); // a leitura do oráculo é real
    fireEvent.click(btn('Enter'));
    if (vaga) await passarBrinde(); else expect(document.querySelector('[data-brinde]')).toBeNull();
    await vi.waitFor(() => expect(onComplete).toHaveBeenCalled(), { timeout: 45_000 });
    const d = onComplete.mock.calls[0][0] as Extract<OnboardingCompleteData, { mode: 'demo' }>;
    expect(!!d.rookieExclusivo?.imagePrompt).toBe(vaga);
    expect(d.receptaculo?.elemento).toBeTruthy(); // todo grátis nasce do elemento das respostas, com ou sem brinde
  }, 60_000);

  it('reserva em voo: "Agora não" e "Entrar" não perdem a vaga confirmada depois', async () => {
    let responder: (ok: boolean) => void = () => {};
    conta.vaga = new Promise<boolean>(r => { responder = r; });
    const onComplete = vi.fn();
    await ateAOfertaLogado(onComplete);
    fireEvent.click(btn('Not now'));
    passarReceptaculo(); // a vaga ainda não chegou: a fala sai, mas o save fica com o brinde
    vi.useRealTimers();
    fireEvent.click(btn('Enter'));
    await act(async () => { responder(true); });
    await passarBrinde();
    await vi.waitFor(() => expect(onComplete).toHaveBeenCalled(), { timeout: 45_000 });
    expect(onComplete.mock.calls[0][0].rookieExclusivo?.imagePrompt).toBeTruthy();
  }, 60_000);

  it('leitura falha sempre: avisa na 1ª e na 2ª recarrega uma vez; falhando de novo, entra e apaga o rascunho', async () => {
    conta.vaga = true; conta.leituraFalha = true;
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const onComplete = vi.fn();
    const reload = vi.fn();
    sessionStorage.clear();
    vi.stubGlobal('location', Object.assign(new URL(window.location.href), { reload }));
    await ateAOfertaLogado(onComplete);
    fireEvent.click(btn('Not now'));
    vi.useRealTimers();
    fireEvent.click(btn('Enter'));
    await passarBrinde();
    await vi.waitFor(() => expect(screen.getByRole('alert')).toBeTruthy(), { timeout: 45_000 });
    expect(onComplete).not.toHaveBeenCalled();
    await act(async () => { fireEvent.click(btn('Enter')); });
    await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(1), { timeout: 45_000 });
    expect(onComplete).not.toHaveBeenCalled();
    expect(readGateDraft()?.testAnswers).toBeTruthy(); // só nesta janela, para o recarregamento
    // Recarregou: monta de novo, retoma pelo rascunho, e a próxima falha entra.
    cleanup();
    renderWithCss(<SoulmonOnboarding onComplete={onComplete} />);
    await vi.waitFor(() => expect(btn('Not now')).toBeTruthy(), { timeout: 10_000 });
    fireEvent.click(btn('Not now'));
    await act(async () => { fireEvent.click(btn('Enter')); });
    await passarBrinde();
    await vi.waitFor(() => expect(onComplete).toHaveBeenCalled(), { timeout: 45_000 });
    expect(reload).toHaveBeenCalledTimes(1);
    expect(onComplete.mock.calls[0][0].rookieExclusivo).toBeUndefined();
    expect(readGateDraft()).toBeFalsy();
    // A vaga não se perde: os dados ficam com prazo e a retomada, com a leitura de volta, devolve o prompt.
    const dados = lerRookiePendente();
    expect(dados?.testAnswers).toBeTruthy();
    conta.leituraFalha = false;
    expect((await rookieDaLeitura(dados!))?.imagePrompt).toBeTruthy();
    expect(lerRookiePendente(Date.now() + ROOKIE_PENDENTE_PRAZO_MS + 1)).toBeNull();
    expect(localStorage.getItem('soulmon-rookie-pendente-v1')).toBeNull();
    sessionStorage.clear();
    vi.restoreAllMocks();
  }, 60_000);
});

