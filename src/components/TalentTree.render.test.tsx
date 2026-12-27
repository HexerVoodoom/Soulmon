// @vitest-environment jsdom
/**
 * Combate v3 / PR7 — a árvore de talentos na tela: estados (vazia, pontos, todos gastos), pick, respec pago,
 * sem Provider (nada), arte ausente (fallback de texto) e save hostil (o vetor inválido nunca aparece).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, act, fireEvent, cleanup } from '@testing-library/react';
import { render } from '../test/renderTx';
import { installDomGlobals } from '../test/renderEnv';
import { GameStateProvider, useGameState } from '../contexts/GameStateContext';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { xpForLevel } from '../utils/bond';
import { RESPEC_COST_PER_POINT, TALENT_TREE } from '../utils/talents';
import TalentTree from './TalentTree';
import TalentTreeCard from './TalentTreeCard';

vi.mock('../utils/cloudSave', () => ({
  cloudSave: () => Promise.resolve({ ok: true }),
  cloudSaveComRetry: () => Promise.resolve({ ok: true }),
  emailToSaveId: async () => 'x',
  adoptCloudSave: async () => false,
}));
vi.mock('../utils/community', () => ({ pushProfile: () => Promise.resolve({ ok: true }) }));
vi.mock('sonner', () => ({ toast: { warning: () => {}, error: () => {}, success: () => {}, info: () => {} } }));

function Espiao() {
  const { gameState } = useGameState();
  return <pre data-testid="estado">{JSON.stringify({ picks: gameState.talentPicks, bits: gameState.gamePoints })}</pre>;
}
const estado = () => JSON.parse(screen.getByTestId('estado').textContent!);

function abrir(save: Record<string, unknown>, language = 'pt-BR') {
  localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({ activities: [], tasks: [], soulmonMeta: { baseName: 'Fagulha' }, ...save }));
  render(<GameStateProvider><TalentTree language={language} /><Espiao /></GameStateProvider>);
}
const estadoTxt = () => document.querySelector('[data-talent-state]')!.textContent!;
/** Abre o modal do nó. */
const abrirNo = (id: string) => {
  if (document.querySelector('[role="dialog"]')) act(() => { fireEvent.click(document.querySelector('[data-talent-cancel]')!); });
  act(() => { fireEvent.click(document.querySelector<HTMLButtonElement>(`button[data-talent="${id}"]`)!); });
};
const confirmar = () => act(() => { fireEvent.click(document.querySelector('[data-talent-confirm]')!); });
const confirmBtn = () => document.querySelector<HTMLButtonElement>('[data-talent-confirm]')!;
/** Abre o nó, sobe o stepper `n` vezes e confirma. */
const atribuir = (id: string, n: number) => {
  abrirNo(id);
  for (let i = 0; i < n; i++) act(() => { fireEvent.click(document.querySelector('[data-talent-step="up"]')!); });
  confirmar();
};
const painel = () => document.querySelector('[data-talent-panel]')!;

beforeEach(() => { installDomGlobals(); localStorage.clear(); vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('sem rede')))); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('TalentTree', () => {
  it('sem Provider não renderiza nada (demo, testes)', () => {
    const { container } = render(<TalentTree language="pt-BR" />);
    expect(container.innerHTML).toBe('');
  });

  it('Vínculo 1, árvore vazia: 1 ponto, a tela diz isso e os 3 caminhos aparecem', () => {
    abrir({ totalXP: 0 });
    expect(estadoTxt()).toMatch(/^0\/1 pontos gastos/);
    expect(estadoTxt()).toMatch(/Árvore vazia/);
    for (const p of ['combate', 'tarefas', 'sorte']) expect(document.querySelector(`[data-talent-path="${p}"]`), p).not.toBeNull();
  });

  it('gastar o ponto: o pick vale na hora, o botão trava e a tela diz "todos gastos"', () => {
    abrir({ totalXP: 0 });
    atribuir('com-ataque', 1);
    expect(estado().picks).toEqual(['com-ataque']);
    expect(estadoTxt()).toMatch(/Todos os pontos estão gastos/);
    expect(document.querySelector('[role="dialog"]')).toBeNull(); // confirmar fecha
    abrirNo('com-ataque');
    expect(confirmBtn().disabled).toBe(true);
    expect(painel().textContent).toMatch(/Sem pontos livres/);
  });

  it('Vínculo 48 com tudo comprado: 48/48 e "Árvore completa"', () => {
    abrir({ totalXP: xpForLevel(48), talentPicks: TALENT_TREE.flatMap((n) => Array(n.maxRank).fill(n.id)) });
    expect(estadoTxt()).toMatch(/^48\/48 pontos gastos\. Árvore completa/);
  });

  it('save da árvore antiga: avisa que mudou, devolve todos os pontos sem cobrar, e o aviso some no primeiro ponto novo', () => {
    abrir({ totalXP: xpForLevel(5), gamePoints: 70, talentPicks: ['tal-pvp-01', 'tal-pvp-01', 'tal-com-01'] });
    expect(document.querySelector('[data-talent-changed]')!.textContent).toBe('A árvore mudou. Seus pontos voltaram, escolha de novo.');
    expect(estadoTxt()).toMatch(/^0\/5 pontos/);
    atribuir('tar-xp', 1);
    expect(estado()).toEqual({ picks: ['tar-xp'], bits: 70 });
    expect(document.querySelector('[data-talent-changed]')).toBeNull();
  });

  it('save hostil (picks acima dos pontos do Vínculo) é descartado na carga e a tela mostra a árvore vazia', () => {
    abrir({ totalXP: 0, talentPicks: ['com-ataque', 'com-ataque'] });
    expect(estado().picks).toEqual([]);
    expect(estadoTxt()).toMatch(/0\/1 pontos/);
  });

  it('respec é SEMPRE pago: pede confirmação, cobra Bits (o saldo inteiro, §373) e devolve os pontos', () => {
    abrir({ totalXP: xpForLevel(3), gamePoints: 500, talentPicks: ['com-ataque', 'tar-xp'] });
    const botao = screen.getByRole('button', { name: /Refazer a árvore\s*\d+\s*Bits/ });
    expect(botao.textContent).toContain(String(2 * RESPEC_COST_PER_POINT));
    act(() => { fireEvent.click(botao); });
    act(() => { fireEvent.click(screen.getByText('Refazer')); });
    expect(estado().picks).toEqual([]);
    expect(estado().bits).toBe(500 - 2 * RESPEC_COST_PER_POINT);
  });

  it('sem Bits suficientes nada muda e o aviso é neutro (sem cobrança)', () => {
    abrir({ totalXP: xpForLevel(3), gamePoints: 10, talentPicks: ['com-ataque', 'tar-xp'] });
    act(() => { fireEvent.click(screen.getByRole('button', { name: /Refazer a árvore/ })); });
    act(() => { fireEvent.click(screen.getByText('Refazer')); });
    expect(estado().picks).toEqual(['com-ataque', 'tar-xp']);
    expect(estado().bits).toBe(10);
    expect(document.querySelector('[data-talent-aviso]')!.textContent).toMatch(/Você pode voltar quando tiver juntado/);
  });

  it('sem picks o respec não existe (nada a refazer)', () => {
    abrir({ totalXP: 0 });
    expect((screen.getByRole('button', { name: /Refazer a árvore/ }) as HTMLButtonElement).closest('button')!.disabled).toBe(true);
  });

  it('inglês: texto em EN e "Bond N", nunca "Level"', () => {
    abrir({ totalXP: 0 }, 'en-US');
    expect(estadoTxt()).toMatch(/^0\/1 points spent/);
    expect(document.querySelector('[data-talent-tree]')!.textContent).not.toMatch(/Level|Nível/);
  });

  it('D-87: o modal do nó usa o par empilhado (Confirmar em cima, Cancelar embaixo), sem o CTA do site', () => {
    abrir({ totalXP: 0 });
    abrirNo('com-ataque');
    const conf = confirmBtn();
    const canc = document.querySelector('[data-talent-cancel]')!;
    expect(conf.hasAttribute('data-cta-button')).toBe(false);
    expect((conf as HTMLElement).style.getPropertyValue('--sm2-btn')).toBe('disabled');
    expect((canc as HTMLElement).style.getPropertyValue('--sm2-btn')).toBe('quiet');
    expect(conf.compareDocumentPosition(canc) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(conf.parentElement!.hasAttribute('data-cta-stack')).toBe(false);
    expect(conf.parentElement!.classList.contains('sm2-acoes')).toBe(true);
  });
});

describe('tirar um ponto', () => {
  it('qualquer nó com grau: tira UM ponto cobrando o preço de um ponto', () => {
    abrir({ totalXP: xpForLevel(6), gamePoints: 100, talentPicks: ['com-ataque', 'com-ataque', 'com-defesa'] });
    abrirNo('com-ataque');
    const tirar = document.querySelector<HTMLButtonElement>('[data-talent-respec-one="com-ataque"]')!;
    expect(tirar.getAttribute('aria-label')).toContain('25 Bits');
    act(() => { fireEvent.click(tirar); });
    expect(estado()).toEqual({ picks: ['com-ataque', 'com-defesa'], bits: 75 });
    expect(document.querySelector('[data-talent-aviso]')!.textContent).toMatch(/voltou para você/);
    // agora a Defesa depende do último grau: o botão trava e diz por quê
    expect(document.querySelector<HTMLButtonElement>('[data-talent-respec-one]')!.disabled).toBe(true);
    expect(painel().textContent).toMatch(/Outro nó depende deste grau/);
  });
  it('sem Bits: nada muda e o aviso é neutro', () => {
    abrir({ totalXP: xpForLevel(6), gamePoints: 3, talentPicks: ['com-ataque'] });
    abrirNo('com-ataque');
    act(() => { fireEvent.click(document.querySelector<HTMLButtonElement>('[data-talent-respec-one]')!); });
    expect(estado()).toEqual({ picks: ['com-ataque'], bits: 3 });
    expect(document.querySelector('[data-talent-aviso]')!.textContent).toMatch(/Você pode voltar quando tiver juntado/);
  });
});

describe('legibilidade: "o que a sua árvore dá agora" e a linha Agora / No grau máximo', () => {
  const ramo = (id: string) => document.querySelector(`[data-talent-now-path="${id}"]`)!.textContent!;
  it('o resumo mostra, por ramo, o que de fato vale', () => {
    abrir({ totalXP: xpForLevel(20), talentPicks: ['com-ataque', 'com-ataque', 'com-defesa', 'tar-xp', 'tar-bits', 'tar-bits', 'sor-desconto'] });
    expect(ramo('combate')).toMatch(/Duelo, Torneio e Fenda: \+1% de dano · \+0,5% de defesa · \+0% de ritmo/);
    expect(ramo('combate')).toMatch(/Arena e Pesadelo: \+1,5%/);
    expect(ramo('tarefas')).toMatch(/\+10% de XP de Vínculo por tarefa e hábito · \+10 Bits no dia completo/);
    expect(ramo('sorte')).toMatch(/4% de desconto em Bits/);
    fireEvent.click(screen.getByRole('button', { name: 'Como funcionam os talentos' }));
    expect(document.body.textContent).toMatch(/até 48.*param em 5% de bônus de combate/);
  });
  it('na TELA CHEIA (bare) o resumo e os pontos também aparecem', () => {
    localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({ activities: [], tasks: [], totalXP: xpForLevel(5), talentPicks: ['sor-desconto'] }));
    render(<GameStateProvider><TalentTree language="pt-BR" bare /></GameStateProvider>);
    expect(estadoTxt()).toMatch(/^1\/5 pontos/);
    expect(ramo('sorte')).toMatch(/4% de desconto/);
    expect(ramo('tarefas')).toMatch(/Nada ainda/);
  });
  it('EN: o mesmo resumo em inglês', () => {
    abrir({ totalXP: xpForLevel(20), talentPicks: ['com-ataque'] }, 'en-US');
    const t = document.querySelector('[data-talent-now]')!.textContent!;
    expect(t).toMatch(/What your tree gives now/); expect(t).toMatch(/Duel, Tournament and Endless Rift: \+0\.5% damage/);
    expect(t).not.toMatch(/Duelo|Fenda|Nada ainda/);
  });
  it('a linha do modal acompanha o grau', () => {
    abrir({ totalXP: xpForLevel(20), talentPicks: ['tar-xp'] });
    abrirNo('tar-bits');
    expect(painel().querySelector('[data-talent-effect]')!.textContent).toBe('Agora: nada ainda. No grau máximo: +15 Bits no dia completo.');
    act(() => { fireEvent.click(document.querySelector('[data-talent-cancel]')!); });
    atribuir('tar-bits', 2);
    abrirNo('tar-bits');
    expect(painel().querySelector('[data-talent-effect]')!.textContent).toBe('Agora: +10 Bits no dia completo. No grau máximo: +15 Bits no dia completo.');
  });
  it('avisa ANTES de confirmar quando o ponto de combate passa do teto de 5% (com equipamento)', () => {
    const equipment = { owned: ['eq-nucleo-t3', 'eq-carapaca-t3', 'eq-rastro-t3'], equipped: { nucleo: 'eq-nucleo-t3', carapaca: 'eq-carapaca-t3', rastro: 'eq-rastro-t3' }, fragments: 0 };
    abrir({ totalXP: xpForLevel(20), talentPicks: ['com-ataque'], equipment });
    abrirNo('com-ataque');
    expect(painel().querySelector('[data-talent-cap]')).toBeNull();
    act(() => { fireEvent.click(document.querySelector('[data-talent-step="up"]')!); });
    expect(painel().querySelector('[data-talent-cap]')!.textContent).toMatch(/para em 5%/);
    cleanup();
    abrir({ totalXP: xpForLevel(20), talentPicks: ['com-ataque'] });
    abrirNo('com-ataque');
    act(() => { fireEvent.click(document.querySelector('[data-talent-step="up"]')!); });
    expect(painel().querySelector('[data-talent-cap]')).toBeNull();
  });
});

describe('Tarefa B: a árvore como árvore', () => {
  it('nó trancado diz em TEXTO o que falta; comprar o pré-requisito destranca', () => {
    abrir({ totalXP: xpForLevel(10) });
    abrirNo('com-defesa');
    expect(document.querySelector('[data-talent-step="up"]')).toHaveProperty('disabled', true);
    expect(confirmBtn().disabled).toBe(true);
    expect(document.querySelector('[data-talent-missing]')!.textContent).toMatch(/Ataque com 1 grau/);
    atribuir('com-ataque', 1);
    expect(document.querySelector('button[data-talent="com-defesa"]')!.getAttribute('data-state')).toBe('available');
    abrirNo('com-defesa');
    expect(document.querySelector<HTMLButtonElement>('[data-talent-step="up"]')!.disabled).toBe(false);
  });
  it('convergência (um OU outro) e dois pré-requisitos aparecem no texto, em EN também', () => {
    abrir({ totalXP: xpForLevel(10) }, 'en-US');
    abrirNo('com-resist');
    expect(document.querySelector('[data-talent-missing]')!.textContent).toMatch(/one of: .* or /);
    abrirNo('com-escudo');
    expect(document.querySelector('[data-talent-missing]')!.textContent).toMatch(/at rank 1 and .* at rank 1/);
  });
  it('as ligações existem e o estado delas segue os nós; todo nó é um botão com rótulo', () => {
    abrir({ totalXP: xpForLevel(10), talentPicks: ['com-ataque', 'com-ataque'] });
    expect(document.querySelector('[data-edge="hub>com-ataque"]')!.getAttribute('data-edge-state')).toBe('bought');
    expect(document.querySelector('[data-edge="com-ataque>com-defesa"]')!.getAttribute('data-edge-state')).toBe('open');
    expect(document.querySelector('[data-edge="com-defesa>com-cura"]')!.getAttribute('data-edge-state')).toBe('locked');
    const nos = document.querySelectorAll('button[data-talent]');
    expect(nos.length).toBe(21);
    nos.forEach((b) => expect(b.getAttribute('aria-label')).toMatch(/\S/));
  });
  it('roving tabindex: um só nó na ordem do Tab, e as setas andam', () => {
    abrir({ totalXP: 0 });
    expect(document.querySelectorAll('button[data-talent][tabindex="0"]').length).toBe(1);
    const a = document.querySelector<HTMLButtonElement>('button[data-talent="com-ataque"]')!;
    act(() => { a.focus(); fireEvent.keyDown(a, { key: 'ArrowUp' }); });
    expect(document.querySelector('button[data-talent][tabindex="0"]')!.getAttribute('data-talent')).not.toBe('com-ataque');
  });
  it('sem controles de zoom nem escala: a árvore fica a 100%', () => {
    abrir({ totalXP: 0 });
    expect(document.querySelector('[data-talent-zoom]')).toBeNull();
    expect(document.querySelector('[data-talent-tree] [style*="scale("]')).toBeNull();
  });
  it('tocar no nó abre o modal acessível; Cancelar e Esc não mudam nada e devolvem o foco ao nó', () => {
    abrir({ totalXP: xpForLevel(3) });
    abrirNo('com-ataque');
    const d = document.querySelector('[role="dialog"]')!;
    expect(d.getAttribute('aria-modal')).toBe('true');
    expect(d.getAttribute('aria-labelledby')).toBeTruthy();
    act(() => { fireEvent.click(document.querySelector('[data-talent-step="up"]')!); });
    expect(document.querySelector('[data-talent-preview]')!.textContent).toMatch(/Grau 0\/\d → 1\/\d/);
    act(() => { fireEvent.click(document.querySelector('[data-talent-cancel]')!); });
    expect(estado().picks).toEqual([]);
    abrirNo('com-ataque');
    act(() => { fireEvent.keyDown(document.querySelector('[data-talent-backdrop]')!, { key: 'Escape' }); });
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(estado().picks).toEqual([]);
  });
  it('toque fora cancela; o stepper vai de 0 ao espaço (grau máximo e pontos livres) e Confirmar aplica N pontos', () => {
    abrir({ totalXP: xpForLevel(10) });
    abrirNo('com-ataque');
    expect(confirmBtn().disabled).toBe(true); // nada mudou
    for (let i = 0; i < 9; i++) act(() => { fireEvent.click(document.querySelector('[data-talent-step="up"]')!); });
    const max = Number(document.querySelector('[data-talent-qty]')!.textContent);
    expect(max).toBeGreaterThan(1);
    expect(max).toBeLessThanOrEqual(2);
    confirmar();
    expect(estado().picks).toEqual(Array(max).fill('com-ataque'));
    abrirNo('com-ataque');
    act(() => { fireEvent.click(document.querySelector('[data-talent-backdrop]')!); });
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });
  it('10.2: o resumo da StatsPage traz a árvore ABERTA por padrão, sem botão de abrir/recolher nem resumo repetido', async () => {
    localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({ activities: [], tasks: [], totalXP: 0 }));
    render(<GameStateProvider><TalentTreeCard language="pt-BR" /></GameStateProvider>);
    expect(document.querySelector('[data-talent-summary]')).toBeNull(); // o cartão de resumo saiu: a árvore já abre com a mesma linha
    await screen.findByRole('group', { name: 'Árvore de talentos' });
    expect(document.querySelector('[data-talent-tree]')).not.toBeNull();
    expect(document.querySelector('[data-talent-toggle]')).toBeNull();
    expect(screen.queryByRole('button', { name: /Recolher a árvore|Abrir a árvore/ })).toBeNull();
  });
});
