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
import { RESPEC_COST_PER_POINT } from '../utils/talents';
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
    for (const p of ['pvp', 'pve', 'comercio']) expect(document.querySelector(`[data-talent-path="${p}"]`), p).not.toBeNull();
  });

  it('gastar o ponto: o pick vale na hora, o botão trava e a tela diz "todos gastos"', () => {
    abrir({ totalXP: 0 });
    atribuir('tal-pvp-01', 1);
    expect(estado().picks).toEqual(['tal-pvp-01']);
    expect(estadoTxt()).toMatch(/Todos os pontos estão gastos/);
    expect(document.querySelector('[role="dialog"]')).toBeNull(); // confirmar fecha
    abrirNo('tal-pvp-01');
    expect(confirmBtn().disabled).toBe(true);
    expect(painel().textContent).toMatch(/Sem pontos livres/);
  });

  it('nenhum nó é "em breve": os 21 têm efeito ligado e botão de +1 (decisão do dono, Tarefa B)', () => {
    abrir({ totalXP: xpForLevel(10) });
    expect(document.querySelectorAll('button[data-state="soon"]').length).toBe(0);
    abrirNo('tal-pvp-04');
    expect(painel().textContent).not.toMatch(/em breve/);
    expect(document.querySelector('[data-talent-step="up"]')).not.toBeNull();
  });

  it('save hostil (picks acima dos pontos do Vínculo) é descartado na carga e a tela mostra a árvore vazia', () => {
    abrir({ totalXP: 0, talentPicks: ['tal-pvp-01', 'tal-pvp-01', 'tal-pvp-01'] });
    expect(estado().picks).toEqual([]);
    expect(estadoTxt()).toMatch(/0\/1 pontos/);
  });

  it('respec é SEMPRE pago: pede confirmação, cobra Bits (o saldo inteiro, §373) e devolve os pontos', () => {
    abrir({ totalXP: xpForLevel(3), gamePoints: 500, talentPicks: ['tal-pvp-01', 'tal-pve-01'] });
    const botao = screen.getByRole('button', { name: /Refazer a árvore\s*\d+\s*Bits/ });
    expect(botao.textContent).toContain(String(2 * RESPEC_COST_PER_POINT));
    act(() => { fireEvent.click(botao); });
    act(() => { fireEvent.click(screen.getByText('Refazer')); });
    expect(estado().picks).toEqual([]);
    expect(estado().bits).toBe(500 - 2 * RESPEC_COST_PER_POINT);
  });

  it('sem Bits suficientes nada muda e o aviso é neutro (sem cobrança)', () => {
    abrir({ totalXP: xpForLevel(3), gamePoints: 10, talentPicks: ['tal-pvp-01', 'tal-pve-01'] });
    act(() => { fireEvent.click(screen.getByRole('button', { name: /Refazer a árvore/ })); });
    act(() => { fireEvent.click(screen.getByText('Refazer')); });
    expect(estado().picks).toEqual(['tal-pvp-01', 'tal-pve-01']);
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
    abrirNo('tal-pvp-01');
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

describe('PR7b: os nós redesenhados na tela', () => {
  it('Mão aberta (torcida) e Balança aparecem como compráveis, sem "em breve", e sem a palavra câmbio', () => {
    abrir({ totalXP: xpForLevel(10) });
    for (const id of ['tal-pvp-05', 'tal-com-05']) {
      abrirNo(id);
      expect(painel().textContent).not.toMatch(/em breve/);
      expect(document.querySelector('[data-talent-step="up"]')).not.toBeNull();
    }
    abrirNo('tal-pvp-05');
    expect(painel().textContent).toMatch(/Só vale quando você torce/);
    expect(document.querySelector('[data-talent-tree]')!.textContent).not.toMatch(/câmbio|cambio|exchange/i);
  });

  it('Balança: sem o nó não há botão de tirar um ponto; com o nó, tira UM ponto cobrando o preço de um ponto', () => {
    abrir({ totalXP: xpForLevel(6), gamePoints: 100, talentPicks: ['tal-pvp-01', 'tal-pvp-01'] });
    expect(document.querySelector('[data-talent-respec-one]')).toBeNull();
    cleanup();
    abrir({ totalXP: xpForLevel(8), gamePoints: 100, talentPicks: ['tal-pvp-01', 'tal-pvp-01', 'tal-com-01', 'tal-com-01', 'tal-com-03', 'tal-com-03', 'tal-com-05'] });
    abrirNo('tal-pvp-01');
    const tirar = document.querySelector<HTMLButtonElement>('[data-talent-respec-one="tal-pvp-01"]')!;
    expect(tirar.getAttribute('aria-label')).toContain('20 Bits');
    act(() => { fireEvent.click(tirar); });
    expect(estado().picks).toEqual(['tal-pvp-01', 'tal-com-01', 'tal-com-01', 'tal-com-03', 'tal-com-03', 'tal-com-05']);
    expect(estado().bits).toBe(100 - 20); // ampulheta (com-03 x2) = -20%
    expect(document.querySelector('[data-talent-aviso]')!.textContent).toMatch(/voltou para você/);
  });

  it('Balança sem Bits: nada muda e o aviso é neutro', () => {
    abrir({ totalXP: xpForLevel(8), gamePoints: 3, talentPicks: ['tal-pvp-01', 'tal-com-01', 'tal-com-01', 'tal-com-03', 'tal-com-03', 'tal-com-05'] });
    abrirNo('tal-pvp-01');
    act(() => { fireEvent.click(document.querySelector<HTMLButtonElement>('[data-talent-respec-one="tal-pvp-01"]')!); });
    expect(estado().picks).toEqual(['tal-pvp-01', 'tal-com-01', 'tal-com-01', 'tal-com-03', 'tal-com-03', 'tal-com-05']);
    expect(estado().bits).toBe(3);
    expect(document.querySelector('[data-talent-aviso]')!.textContent).toMatch(/Você pode voltar quando tiver juntado/);
  });
});

describe('legibilidade (11/10/2026): "o que a sua árvore dá agora" e a linha Agora / No grau máximo', () => {
  it('o resumo mostra, por lugar, o que de fato vale (já com o equipamento e o teto) — vazio é tudo 0, com graus acompanha', () => {
    abrir({ totalXP: xpForLevel(20), talentPicks: ['tal-pvp-01', 'tal-pvp-01', 'tal-pve-01', 'tal-pve-01', 'tal-pve-02', 'tal-pve-02'] });
    const ul = document.querySelector('[data-talent-now]')!;
    const duelo = ul.querySelector('[data-talent-now-path="pvp"]')!.textContent!;
    const fenda = ul.querySelector('[data-talent-now-path="pve"]')!.textContent!;
    expect(duelo).toMatch(/Duelo e Torneio/);
    expect(duelo).toMatch(/dano \+0,8% · defesa \+0% · ritmo \+0%/);
    expect(fenda).toMatch(/Fenda: dano \+1,2% · defesa \+1,2% · ritmo \+0%/); // 02 é DEFESA de verdade na Fenda
    expect(fenda).toMatch(/Arena \+2,4% · Pesadelo \+2,4% \(um bônus só\)/);
    // F5 (beta-2): a regra dos 5% mora UMA vez, atrás do "i" — não repete na lista nem em parágrafo solto
    expect(ul.textContent).not.toMatch(/5%\./);
    fireEvent.click(screen.getByRole('button', { name: 'Como funcionam os talentos' }));
    expect(document.body.textContent).toMatch(/param em 5% de bônus de combate/);
  });

  it('EN: o mesmo resumo em inglês, sem "challenge"/PT', () => {
    abrir({ totalXP: xpForLevel(20), talentPicks: ['tal-pvp-01'] }, 'en-US');
    const t = document.querySelector('[data-talent-now]')!.textContent!;
    expect(t).toMatch(/Duel & Tournament/); expect(t).toMatch(/damage \+0\.4%/); expect(t).toMatch(/Endless Rift:/);
    expect(t).not.toMatch(/Duelo|Fenda|Masmorra/);
  });

  it('o modal do nó traz a linha Agora / No grau máximo no grau atual, e muda quando o grau sobe', () => {
    abrir({ totalXP: xpForLevel(20), talentPicks: ['tal-pve-01', 'tal-pve-01'] });
    abrirNo('tal-pve-02');
    expect(painel().querySelector('[data-talent-effect]')!.textContent).toBe('Agora: nada ainda · No grau máximo: +2,4% de defesa.');
    act(() => { fireEvent.click(document.querySelector('[data-talent-cancel]')!); });
    atribuir('tal-pve-02', 2);
    abrirNo('tal-pve-02');
    expect(painel().querySelector('[data-talent-effect]')!.textContent).toBe('Agora: +1,2% de defesa · No grau máximo: +2,4% de defesa.');
  });

  it('nó do Comércio não tem a linha (o número já está na descrição e não é combate)', () => {
    abrir({ totalXP: xpForLevel(20) });
    abrirNo('tal-com-01');
    expect(painel().querySelector('[data-talent-effect]')).toBeNull();
  });
});

describe('Tarefa B: a árvore como árvore', () => {
  it('nó trancado diz em TEXTO o que falta; comprar o pré-requisito destranca', () => {
    abrir({ totalXP: xpForLevel(10) });
    abrirNo('tal-pvp-02');
    expect(document.querySelector('[data-talent-step="up"]')).toHaveProperty('disabled', true);
    expect(confirmBtn().disabled).toBe(true);
    expect(document.querySelector('[data-talent-missing]')!.textContent).toMatch(/Ponta de lança com 2 graus/);
    atribuir('tal-pvp-01', 2);
    expect(document.querySelector('button[data-talent="tal-pvp-02"]')!.getAttribute('data-state')).toBe('available');
    abrirNo('tal-pvp-02');
    expect(document.querySelector<HTMLButtonElement>('[data-talent-step="up"]')!.disabled).toBe(false);
  });
  it('convergência (um OU outro) e dois pré-requisitos aparecem no texto, em EN também', () => {
    abrir({ totalXP: xpForLevel(10) }, 'en-US');
    abrirNo('tal-pvp-05');
    expect(document.querySelector('[data-talent-missing]')!.textContent).toMatch(/one of: .* or /);
    abrirNo('tal-pvp-07');
    expect(document.querySelector('[data-talent-missing]')!.textContent).toMatch(/at rank 3 and .* and /);
  });
  it('as ligações existem e o estado delas segue os nós; todo nó é um botão com rótulo', () => {
    abrir({ totalXP: xpForLevel(10), talentPicks: ['tal-pvp-01', 'tal-pvp-01'] });
    expect(document.querySelector('[data-edge="hub>tal-pvp-01"]')!.getAttribute('data-edge-state')).toBe('bought');
    expect(document.querySelector('[data-edge="tal-pvp-01>tal-pvp-02"]')!.getAttribute('data-edge-state')).toBe('open');
    expect(document.querySelector('[data-edge="tal-pvp-02>tal-pvp-05"]')!.getAttribute('data-edge-state')).toBe('locked');
    const nos = document.querySelectorAll('button[data-talent]');
    expect(nos.length).toBe(20); // 21 antes da W7-B tirar `tal-com-07` (Moeda coroada)
    nos.forEach((b) => expect(b.getAttribute('aria-label')).toMatch(/\S/));
  });
  it('roving tabindex: um só nó na ordem do Tab, e as setas andam', () => {
    abrir({ totalXP: 0 });
    expect(document.querySelectorAll('button[data-talent][tabindex="0"]').length).toBe(1);
    const a = document.querySelector<HTMLButtonElement>('button[data-talent="tal-pvp-01"]')!;
    act(() => { a.focus(); fireEvent.keyDown(a, { key: 'ArrowUp' }); });
    expect(document.querySelector('button[data-talent][tabindex="0"]')!.getAttribute('data-talent')).not.toBe('tal-pvp-01');
  });
  it('sem controles de zoom nem escala: a árvore fica a 100%', () => {
    abrir({ totalXP: 0 });
    expect(document.querySelector('[data-talent-zoom]')).toBeNull();
    expect(document.querySelector('[data-talent-tree] [style*="scale("]')).toBeNull();
  });
  it('tocar no nó abre o modal acessível; Cancelar e Esc não mudam nada e devolvem o foco ao nó', () => {
    abrir({ totalXP: xpForLevel(3) });
    abrirNo('tal-pvp-01');
    const d = document.querySelector('[role="dialog"]')!;
    expect(d.getAttribute('aria-modal')).toBe('true');
    expect(d.getAttribute('aria-labelledby')).toBeTruthy();
    act(() => { fireEvent.click(document.querySelector('[data-talent-step="up"]')!); });
    expect(document.querySelector('[data-talent-preview]')!.textContent).toMatch(/Grau 0\/\d → 1\/\d/);
    act(() => { fireEvent.click(document.querySelector('[data-talent-cancel]')!); });
    expect(estado().picks).toEqual([]);
    abrirNo('tal-pvp-01');
    act(() => { fireEvent.keyDown(document.querySelector('[data-talent-backdrop]')!, { key: 'Escape' }); });
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(estado().picks).toEqual([]);
  });
  it('toque fora cancela; o stepper vai de 0 ao espaço (grau máximo e pontos livres) e Confirmar aplica N pontos', () => {
    abrir({ totalXP: xpForLevel(10) });
    abrirNo('tal-pvp-01');
    expect(confirmBtn().disabled).toBe(true); // nada mudou
    for (let i = 0; i < 9; i++) act(() => { fireEvent.click(document.querySelector('[data-talent-step="up"]')!); });
    const max = Number(document.querySelector('[data-talent-qty]')!.textContent);
    expect(max).toBeGreaterThan(1);
    expect(max).toBeLessThanOrEqual(4);
    confirmar();
    expect(estado().picks).toEqual(Array(max).fill('tal-pvp-01'));
    abrirNo('tal-pvp-01');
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
