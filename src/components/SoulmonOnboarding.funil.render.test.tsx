// @vitest-environment jsdom
/**
 * Canvas Onboarding-funil — identidade (DECISÕES §23, 20/09/2026), o caminho
 * grátis, REESCRITO pelo checklist do dono de 01/10/2026:
 *  · B1 o nome do jogador é a 1ª pergunta depois da conta, sem copy embaixo;
 *  · B2/B3/B4/B5 o "porquê" virou objetivo (opções do catálogo), obrigatório,
 *    sem "prefiro não responder", e ganhou forças + ponto de partida;
 *  · B6 o voltar é a seta no canto superior esquerdo (`BackArrow`);
 *  · B7 "Get your own Soulmon"; B10 sem tonalidade; B11 "Name your Soulmon".
 * §81 (15/10/2026): a escolha grátis/completo, o reveal demo e o cadastro do nome da demo SAÍRAM — o fim do ritual é o
 *   ovo-cristal e a demo é o "Soulmon guia" (com confirmação e a Ambra); os testes abaixo foram levados para esse caminho.
 * E pelo pedido seguinte do dono, no mesmo dia: as 6 do ritual e os 20 itens
 * do teste viraram parte OBRIGATÓRIA do onboarding, entre o nome e as metas.
 */
import { describe, afterAll, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { setInicioBB } from '../utils/bbStage';
// FLUXO LEGADO (ovo/guia/reveal no onboarding): só com o Início BB DESLIGADO. O fluxo novo: SoulmonOnboarding.inicioBB.render.test.tsx.
beforeAll(() => setInicioBB(false));
afterAll(() => setInicioBB(true));
import { screen, fireEvent, act } from '@testing-library/react';
import { renderWithCss, installFakeStorage } from '../test/renderEnv';
import { SoulmonOnboarding } from './SoulmonOnboarding';
import { PREMADE_CHARACTERS } from '../utils/monetization';
import { abrirGuias, entrarNaDemoPeloOvo, tocarOvo, escolherGuiaEConfirmar } from '../test/ovoOnboarding';
import { responderNome, ateAsMetas, atravessarPerguntasIniciais, responderNascimento, responderPerguntas, passarApresentacaoDaAmbra, escolherCategoria } from '../test/metasOnboarding';
import { ORACLE_QUESTIONS } from '../utils/oracle';
import { items as SOUL_TEST_ITEMS } from '../utils/soulProfile/personality/questions';

const btn = (nome: string | RegExp) => screen.getByRole('button', { name: nome }) as HTMLButtonElement;
const variante = (b: HTMLElement) => b.style.getPropertyValue('--sm2-btn');

function passarPortao() {
  fireEvent.click(screen.getByText('I have read and agree to the Terms of Use and the Privacy Policy'));
  fireEvent.click(screen.getByText('I am 18 or older'));
  fireEvent.click(btn('Continue'));
  passarApresentacaoDaAmbra(); // §81: depois dos Termos a Ambra se apresenta; um toque e vem o nome
}

// Aquecimento: a leitura demo carrega as famílias do Oráculo por `import()`
// dinâmico. Frio e sob a suíte inteira em paralelo, esse primeiro import passou
// de 15 s e derrubava o 1º teste do arquivo (e, em cascata, os seguintes).
// Carregar uma vez aqui, com folga, tira o custo frio de dentro dos casos.
beforeAll(async () => { await import('../utils/oracle/familias'); }, 120_000);

describe('funil grátis — identidade do canvas', () => {
  const onComplete = vi.fn();
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-09-20T12:00:00Z'));
    installFakeStorage();
    onComplete.mockReset();
    renderWithCss(<SoulmonOnboarding onComplete={onComplete} />);
    passarPortao();
  });
  afterEach(() => { vi.useRealTimers(); });

  it('B1: o NOME é a primeira pergunta, sem copy embaixo, sem voltar, obrigatório', () => {
    expect(screen.getByText('What should we call you?')).toBeTruthy();
    expect(document.querySelector('[data-back-arrow]')).toBeNull();
    const cont = btn('Continue');
    expect(cont.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(cont);
    expect(screen.getByText('What should we call you?')).toBeTruthy();
    // nenhuma legenda sob o título
    expect(screen.getByText('What should we call you?').nextElementSibling?.tagName).not.toBe('P');
  });

  it('01/10/2026: depois do nome vêm as 6 do ritual e os 20 itens, TODOS obrigatórios, sem bifurcação, com seta de voltar', async () => {
    responderNome();
    expect(document.body.textContent).not.toMatch(/Question \d+ of/);
    expect(document.querySelector('[data-back-arrow]')).toBeTruthy();
    // voltar da 1ª pergunta devolve o nome, preenchido
    fireEvent.click(btn('Back'));
    expect((screen.getByLabelText('Your name') as HTMLInputElement).value).toBe('Corvo Azul');
    fireEvent.click(btn('Continue'));
    await responderPerguntas(ORACLE_QUESTIONS.length);
    // sem "Quer afinar a leitura?": da 6ª do ritual vai-se direto ao 1º item
    expect(screen.queryByText('Want to sharpen the reading?')).toBeNull();
    expect(screen.queryByText(/Reveal my Soulmon now/)).toBeNull();
    expect(document.body.textContent).not.toMatch(/Question \d+ of/);
    expect(document.querySelector('[data-back-arrow]')).toBeTruthy();
    fireEvent.click(btn('Back'));
    expect(document.body.textContent).not.toMatch(/Question \d+ of/);
    await responderPerguntas(1 + SOUL_TEST_ITEMS.length);
    expect(screen.getByText('What do you want to improve?')).toBeTruthy();
    // e das metas volta-se ao último item do teste
    fireEvent.click(btn('Back'));
    expect(document.body.textContent).not.toMatch(/Question \d+ of/);
  });

  it('B2/B3/B5: metas objetivas, ≥1 obrigatório, sem "prefiro não responder"; seta de voltar no topo', async () => {
    await ateAsMetas();
    expect(screen.getByText('What do you want to improve?')).toBeTruthy();
    expect(screen.queryByText(/rather not say/)).toBeNull();
    expect(document.querySelector('textarea')).toBeNull();
    const cont = btn('Continue');
    fireEvent.click(cont);
    expect(screen.getByText('What do you want to improve?')).toBeTruthy();
    // a seta é o PRIMEIRO elemento da coluna, acima do título
    const seta = document.querySelector('[data-back-arrow]') as HTMLElement;
    expect(seta).toBeTruthy();
    expect(seta.compareDocumentPosition(screen.getByText('What do you want to improve?')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(screen.getByRole('group').querySelector('button')!);
    fireEvent.click(btn('Continue'));
    expect(screen.getByText('What gets in your way the most?')).toBeTruthy();
    fireEvent.click(screen.getByRole('group').querySelector('button')!);
    fireEvent.click(btn('Continue'));
    expect(screen.getByText("What's already a strength?")).toBeTruthy();
    fireEvent.click(btn('Continue'));
    expect(screen.getByText("What's already a strength?")).toBeTruthy();
    fireEvent.click(screen.getByRole('group').querySelector('button')!);
    fireEvent.click(btn('Continue'));
    expect(screen.getByText('When does your Soulmon sleep?')).toBeTruthy();
    fireEvent.click(btn('Continue'));
    expect(screen.getByText('Add tasks to list')).toBeTruthy();
    // voltar pela seta
    fireEvent.click(btn('Back'));
    expect(screen.getByText('When does your Soulmon sleep?')).toBeTruthy();
    fireEvent.click(btn('Back'));
    expect(screen.getByText("What's already a strength?")).toBeTruthy();
  });

  it('ponto de partida: tudo vem marcado; desmarcar tudo trava o avanço', async () => {
    await ateAsMetas();
    for (let i = 0; i < 3; i++) {
      fireEvent.click(screen.getByRole('group').querySelector('button')!);
      fireEvent.click(btn('Continue'));
    }
    fireEvent.click(btn('Continue')); // horário de dormir
    const caixas = Array.from(document.querySelectorAll('[data-starter-item] input[type=checkbox]')) as HTMLInputElement[];
    expect(caixas.length).toBeGreaterThan(0);
    expect(caixas.every(c => c.checked)).toBe(true);
    for (const c of caixas) fireEvent.click(c);
    expect(screen.getByText('Keep at least one.')).toBeTruthy();
    fireEvent.click(btn('Continue'));
    expect(screen.getByText('Add tasks to list')).toBeTruthy();
  });

  it('11/10/2026: o ponto de partida traz UMA tarefa sugerida, editável e esvaziável; hábitos seguem como sugestões', async () => {
    await ateAsMetas();
    for (let i = 0; i < 3; i++) {
      fireEvent.click(screen.getByRole('group').querySelector('button')!);
      fireEvent.click(btn('Continue'));
    }
    fireEvent.click(btn('Continue')); // horário de dormir
    const campo = document.querySelector('[data-first-task] input') as HTMLInputElement;
    expect(campo.value.length).toBeGreaterThan(5);
    expect(screen.getByText('One task to finish (optional)')).toBeTruthy();
    // bloco 3 de 3 nos pontos
    const bar = screen.getByRole('progressbar', { name: 'Ritual progress' });
    expect(bar.getAttribute('aria-valuetext')).toBe('Part 3 of 3');
    fireEvent.change(campo, { target: { value: 'Call the dentist' } });
    expect(campo.value).toBe('Call the dentist');
    fireEvent.change(campo, { target: { value: '' } });
    expect(campo.value).toBe('');
    // esvaziar não trava o avanço: a tarefa é opcional
    fireEvent.click(btn('Continue'));
    expect(screen.queryByText('Add tasks to list')).toBeNull();
  });

  it('§81 Ovo: sem botões antes dos 5 toques; depois, "Meet your Soulmon" primário e "Lend me a guide Soulmon" link; voltar pela seta', async () => {
    await atravessarPerguntasIniciais();
    expect(document.querySelector('[data-ovo-cristal]')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Meet your Soulmon' })).toBeNull();
    tocarOvo(4);
    expect(screen.queryByRole('button', { name: 'Meet your Soulmon' })).toBeNull();
    tocarOvo(1);
    expect(variante(btn('Meet your Soulmon'))).toBe('primary');
    const guia = btn('Lend me a guide Soulmon');
    // 03/11/2026 (dono): a compra segue primária ANTES do "Chocar"; o guia virou link discreto (sublinhado, alvo 44).
    expect(guia.hasAttribute('data-ovo-link')).toBe(true);
    expect(guia.style.textDecoration).toContain('underline');
    expect(parseInt(guia.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
    expect(screen.queryByText(/Start now/)).toBeNull();
    fireEvent.click(btn('Back'));
    // Faixa E: do ovo volta-se à última pergunta de nascimento (a cidade), não ao ponto de partida.
    expect(screen.getByText('Where were you born?')).toBeTruthy();
  });

  it('EscolherPersonagem: os 5 de PREMADE_CHARACTERS, cada um num vidro 128² com anel, em grade 2 colunas', async () => {
    await atravessarPerguntasIniciais();
    abrirGuias();
    expect(screen.getByText('Choose your guide Soulmon')).toBeTruthy();
    const cards = document.querySelectorAll('button[data-demo-char]');
    expect(cards.length).toBe(PREMADE_CHARACTERS.length);
    expect(cards.length).toBe(5);
    expect((cards[0].parentElement as HTMLElement).style.gridTemplateColumns).toContain('repeat(2');
    for (const c of cards) {
      const anel = c.querySelector('.sm2-viewport')!;
      const vidro = c.querySelector('.sm2-viewport-screen') as HTMLElement;
      expect(anel).toBeTruthy();
      expect(vidro.style.width).toBe('128px');
      expect(vidro.style.height).toBe('128px');
      const img = vidro.querySelector('img') as HTMLImageElement;
      expect(img.width).toBe(128);
      expect(c.getAttribute('aria-label')).toContain(' — ');
    }
  });

  it('§81 Guia: escolher abre a confirmação; "Back" fecha e deixa a grade; só "Yes" leva à Ambra (e ao jogo)', async () => {
    await atravessarPerguntasIniciais();
    abrirGuias();
    fireEvent.click(screen.getByText(PREMADE_CHARACTERS[0].name).closest('button')!);
    expect(screen.getByText('Are you sure you want to try the game in the demo version?')).toBeTruthy();
    fireEvent.click(btn('Back'));
    expect(screen.queryByText('Are you sure you want to try the game in the demo version?')).toBeNull();
    expect(screen.getByText('Choose your guide Soulmon')).toBeTruthy();
    expect(onComplete).not.toHaveBeenCalled();
    escolherGuiaEConfirmar();
    expect(document.querySelector('[data-npc-sequence]')).toBeTruthy();
    expect(onComplete).not.toHaveBeenCalled(); // a Ambra fala ANTES de entrar no jogo
  });

  it('o nome do começo vira o userName e as metas viajam em catalogChoice', async () => {
    await atravessarPerguntasIniciais(false, 'Ana Lua');
    entrarNaDemoPeloOvo();
    expect(onComplete).toHaveBeenCalledTimes(1);
    const data = onComplete.mock.calls[0][0];
    expect(data.mode).toBe('demo');
    expect(data.demoCharacterId).toBe(PREMADE_CHARACTERS[0].id);
    expect(data.petName).toBe(PREMADE_CHARACTERS[0].name); // o guia entra com o nome dele (sem tela de batismo)
    expect(data.userName).toBe('Ana Lua');
    expect(data.demoTint).toBeUndefined();
    expect(data.catalogChoice.areas.length).toBe(1);
    expect(data.catalogChoice.struggles.length).toBe(1);
    expect(data.catalogChoice.strengths.length).toBe(1);
    expect(data.catalogChoice.itemIds.length).toBeGreaterThan(0);
    expect(data.soulGoal.length).toBeGreaterThan(0);
    expect(data.soulStruggle.length).toBeGreaterThan(0);
  });
});

describe('01/10/2026 — fechar no meio e voltar de onde parou', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-09-20T12:00:00Z'));
    installFakeStorage();
  });
  afterEach(() => { vi.useRealTimers(); });

  it('reabrir o app no meio do teste retoma na MESMA pergunta, com o nome e as respostas de volta', async () => {
    const primeira = renderWithCss(<SoulmonOnboarding onComplete={() => {}} />);
    passarPortao();
    responderNome('Ana Lua');
    await responderPerguntas(ORACLE_QUESTIONS.length + 5);
    expect(document.body.textContent).not.toMatch(/Question \d+ of/);
    primeira.unmount();

    // remonta do zero (o app foi fechado); sem auth configurada, o aceite
    // guardado + o passo gravado bastam para retomar
    renderWithCss(<SoulmonOnboarding onComplete={() => {}} />);
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(document.body.textContent).not.toMatch(/Question \d+ of/);
    expect(screen.queryByText('Before we start')).toBeNull();
    // voltar mostra a resposta anterior marcada
    fireEvent.click(btn('Back'));
    expect(document.querySelector('button[aria-pressed="true"]')).toBeTruthy();
  });

  it('as METAS também ficam no rascunho: reabrir nas metas traz as escolhas e o nome chega ao fim', async () => {
    const onComplete = vi.fn();
    const primeira = renderWithCss(<SoulmonOnboarding onComplete={onComplete} />);
    passarPortao();
    await ateAsMetas(false, 'Ana Lua');
    fireEvent.click(screen.getByRole('group').querySelector('button')!);
    fireEvent.click(btn('Continue'));
    fireEvent.click(screen.getByRole('group').querySelector('button')!);
    expect(screen.getByText('What gets in your way the most?')).toBeTruthy();
    primeira.unmount();

    renderWithCss(<SoulmonOnboarding onComplete={onComplete} />);
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(screen.getByText('What gets in your way the most?')).toBeTruthy();
    expect(document.querySelector('[role="group"] button[aria-pressed="true"]')).toBeTruthy();
    fireEvent.click(btn('Continue'));
    fireEvent.click(screen.getByRole('group').querySelector('button')!);
    fireEvent.click(btn('Continue'));
    fireEvent.change(screen.getByLabelText('Sleeps'), { target: { value: '22:15' } }); // horário de dormir
    fireEvent.click(btn('Continue'));
    escolherCategoria(); // D-119: a tarefa sugerida pede categoria
    fireEvent.click(btn('Continue'));
    responderNascimento();
    entrarNaDemoPeloOvo();
    const data = onComplete.mock.calls[0][0];
    expect(data.userName).toBe('Ana Lua');
    expect(data.catalogChoice.areas.length).toBe(1);
    expect(data.catalogChoice.struggles.length).toBe(1);
    expect(data.restWindow).toEqual({ start: '22:15', end: '07:00' });
  });
});
