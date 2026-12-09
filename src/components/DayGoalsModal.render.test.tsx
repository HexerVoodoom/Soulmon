// @vitest-environment jsdom
/**
 * REGISTRO §66 — o modal de reafirmar o dia: caixas DESMARCADAS com o que já está cadastrado; só o marcado vai adiante.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent, cleanup } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { DayGoalsModal } from './DayGoalsModal';

afterEach(cleanup);
const CANDS = [
  { id: 'h1', name: 'Beber água', kind: 'habit' as const },
  { id: 'h2', name: 'Alongar', kind: 'habit' as const },
  { id: 't1', name: 'Pagar conta', kind: 'task' as const },
];

describe('DayGoalsModal', () => {
  it('as caixas nascem DESMARCADAS (substitui "todas marcadas"), com rótulo e alvo de toque de 44px', () => {
    const { container } = renderWithCss(<DayGoalsModal candidates={CANDS} language="pt-BR" onConfirm={vi.fn()} onClose={vi.fn()} />);
    const caixas = screen.getAllByRole('checkbox') as HTMLInputElement[];
    expect(caixas).toHaveLength(3);
    expect(caixas.every(c => !c.checked)).toBe(true);
    // checkbox real, com nome acessível pelo rótulo
    expect(screen.getByRole('checkbox', { name: 'Beber água' })).toBeTruthy();
    const rotulo = caixas[0].closest('label') as HTMLElement;
    expect(rotulo.style.minHeight).toBe('44px');
    // modal centralizado, sem fechar pelo véu
    expect((container.querySelector('[role="dialog"]') as HTMLElement).getAttribute('data-placement')).toBe('center');
    expect(container.querySelector('[data-dismiss-on-backdrop]')!.getAttribute('data-dismiss-on-backdrop')).toBe('false');
  });

  it('agrupa em Hábitos e Tarefas e conta as marcadas', () => {
    renderWithCss(<DayGoalsModal candidates={CANDS} language="pt-BR" onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByRole('region', { name: 'Hábitos' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Tarefas' })).toBeTruthy();
    expect(screen.getByText('0 marcadas')).toBeTruthy();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Alongar' }));
    expect(screen.getByText('1 marcadas')).toBeTruthy();
  });

  it('confirmar devolve só os marcados (na ordem da lista); confirmar sem marcar devolve vazio', () => {
    const onConfirm = vi.fn();
    renderWithCss(<DayGoalsModal candidates={CANDS} language="pt-BR" onConfirm={onConfirm} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(onConfirm).toHaveBeenLastCalledWith([], []);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Pagar conta' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Beber água' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    // sem `fuse` (modo antigo) não há foco: o segundo argumento é sempre vazio
    expect(onConfirm).toHaveBeenLastCalledWith(['h1', 't1'], []);
  });

  it('fechar sem confirmar chama só onClose (sem cobrança) e Esc fecha', () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    renderWithCss(<DayGoalsModal candidates={CANDS} language="pt-BR" onConfirm={onConfirm} onClose={onClose} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('EN: título, dica e botão', () => {
    renderWithCss(<DayGoalsModal candidates={CANDS} language="en-US" onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByRole('dialog', { name: "Today's goals" })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Habits' })).toBeTruthy();
    expect(screen.getByText('0 checked')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeTruthy();
  });

  it('marcados anteriores (reabrir antes de confirmar) voltam marcados', () => {
    renderWithCss(<DayGoalsModal candidates={CANDS} language="pt-BR" initiallyPicked={['h2']} onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect((screen.getByRole('checkbox', { name: 'Alongar' }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole('checkbox', { name: 'Beber água' }) as HTMLInputElement).checked).toBe(false);
  });
});

/**
 * "HOJE" (19/10/2026, dono — REGISTRO 111, D-64): metas + compromisso NUMA tela. Com `fuse`, as TAREFAS marcadas viram o foco do dia
 * (até 3, as pendências de ontem primeiro), a oferta reduzida de 5 minutos continua, e o `checkIn` deixa de ser modal à parte.
 */
describe('DayGoalsModal em modo "Hoje" (fuse)', () => {
  const TAREFAS = [
    ...CANDS,
    { id: 't2', name: 'Ligar pro banco', kind: 'task' as const },
    { id: 't3', name: 'Enviar relatório', kind: 'task' as const },
    { id: 't4', name: 'Comprar pão', kind: 'task' as const },
  ];
  const fuse = (over: Record<string, unknown> = {}) => ({
    plan: { carryOver: [{ id: 't3' }], suggestedFocus: [{ id: 't1' }], tinyOffer: ['h2'] },
    taskIds: new Set(['t1', 't2', 't3', 't4']),
    onTinyHabit: vi.fn(),
    ...over,
  });

  it('é UM modal "Hoje" (metas + foco), com "Hoje não, obrigado" sempre visível', () => {
    renderWithCss(<DayGoalsModal candidates={TAREFAS} language="pt-BR" fuse={fuse()} onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByRole('dialog', { name: 'Meu compromisso de hoje' })).toBeTruthy();
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Hoje não, obrigado' })).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/viram seu foco/);
  });

  it('confirmar devolve as metas marcadas E o foco: só TAREFAS, ontem primeiro, no máximo 3; hábito nunca entra no foco', () => {
    const onConfirm = vi.fn();
    renderWithCss(<DayGoalsModal candidates={TAREFAS} language="pt-BR" fuse={fuse()} onConfirm={onConfirm} onClose={vi.fn()} />);
    for (const nome of ['Beber água', 'Pagar conta', 'Ligar pro banco', 'Enviar relatório', 'Comprar pão']) fireEvent.click(screen.getByRole('checkbox', { name: nome }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    const [ids, foco] = onConfirm.mock.calls[0];
    expect(ids).toEqual(['h1', 't1', 't2', 't3', 't4']);
    expect(foco).toEqual(['t3', 't1', 't2']); // pendência de ontem, sugestão do motor, resto; corte em 3
  });

  it('só o que foi MARCADO entra no foco (tarefa de ontem desmarcada fica de fora, sem cobrança)', () => {
    const onConfirm = vi.fn();
    renderWithCss(<DayGoalsModal candidates={TAREFAS} language="pt-BR" fuse={fuse()} onConfirm={onConfirm} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Comprar pão' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(onConfirm).toHaveBeenLastCalledWith(['t4'], ['t4'], {});
  });

  it('a bufada é a MESMA linha das demais (cartão + caixa), sem duplicata da original; só o texto vira negrito dourado', () => {
    renderWithCss(<DayGoalsModal candidates={TAREFAS} language="pt-BR" fuse={fuse()} onConfirm={vi.fn()} onClose={vi.fn()} />);
    const linhas = document.querySelectorAll('[data-day-goal="h2"]');
    expect(linhas).toHaveLength(1);
    expect(linhas[0].className).toBe(document.querySelector('[data-day-goal="t2"]')!.className);
    expect((linhas[0] as HTMLElement).style.padding).toBe((document.querySelector('[data-day-goal="t2"]') as HTMLElement).style.padding);
    const txt = linhas[0].querySelector('[data-day-goals-bonus]') as HTMLElement;
    expect(txt.textContent).toBe('Alongar · bônus de 5 min');
    expect(txt.style.fontWeight).toBe('700');
    expect(txt.style.color).toBe('var(--sm2-gold-ink)');
    expect(document.querySelector('[data-day-goals-tiny-offer]')).toBeNull();
  });

  it('marcar DUAS bufadas e confirmar registra as duas como tarefa bônus e as inclui nas metas', () => {
    const f = fuse({ plan: { carryOver: [], suggestedFocus: [], tinyOffer: ['h1', 'h2'] } });
    const onConfirm = vi.fn();
    renderWithCss(<DayGoalsModal candidates={TAREFAS} language="pt-BR" fuse={f} onConfirm={onConfirm} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('checkbox', { name: /Beber água/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Alongar/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Comprar pão' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(f.onTinyHabit).toHaveBeenCalledTimes(2);
    expect(f.onTinyHabit).toHaveBeenCalledWith('h1');
    expect(f.onTinyHabit).toHaveBeenCalledWith('h2');
    expect(onConfirm.mock.calls[0][0]).toEqual(expect.arrayContaining(['h1', 'h2', 't4']));
  });

  it('bufada NÃO marcada não vira bônus nem cobra nada', () => {
    const f = fuse();
    renderWithCss(<DayGoalsModal candidates={TAREFAS} language="pt-BR" fuse={f} onConfirm={vi.fn()} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(f.onTinyHabit).not.toHaveBeenCalled();
  });

  it('"Hoje não" fecha sem confirmar (só onClose) e o EN tem o mesmo conjunto', () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    renderWithCss(<DayGoalsModal candidates={TAREFAS} language="en-US" fuse={fuse()} onConfirm={onConfirm} onClose={onClose} />);
    expect(screen.getByRole('dialog', { name: 'My commitment today' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Not today, thanks' }));
    expect(onClose).toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});

describe('DayGoalsModal mode="add" (Comprometer-me com uma tarefa)', () => {
  it('título próprio, só as candidatas recebidas, sem "Hoje não" e sem sugestões; confirmar devolve só o marcado', () => {
    const onConfirm = vi.fn();
    renderWithCss(<DayGoalsModal mode="add" candidates={[CANDS[2]]} language="pt-BR" onConfirm={onConfirm}
      onClose={vi.fn()} fuse={{ plan: {}, taskIds: new Set(['t1']) }} suggestions={[{ id: 'x', emoji: 'x', name: { pt: 'Sug', en: 'Sug' } } as never]} />);
    expect(screen.getByText('Comprometer-me com uma tarefa')).toBeTruthy();
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    expect(screen.queryByText('Hoje não, obrigado')).toBeNull();
    expect(screen.queryByText('Sug')).toBeNull();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Pagar conta' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(onConfirm).toHaveBeenLastCalledWith(['t1'], ['t1']);
  });
  it('EN', () => {
    renderWithCss(<DayGoalsModal mode="add" candidates={CANDS} language="en-US" onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByText('Commit to a task')).toBeTruthy();
  });
});

describe('DayGoalsModal — seção das tarefas bufadas (abaixo das normais)', () => {
  const T = [
    { id: 'h1', name: 'Beber água', kind: 'habit' as const },
    { id: 'h2', name: 'Alongar', kind: 'habit' as const },
    { id: 'h3', name: 'Ler', kind: 'habit' as const },
    { id: 't1', name: 'Pagar conta', kind: 'task' as const },
  ];
  const fz = (tiny: string[]) => ({ plan: { carryOver: [], suggestedFocus: [], tinyOffer: tiny }, taskIds: new Set(['t1']), onTinyHabit: vi.fn() });

  it('bufadas ficam depois das normais, com separador e o texto (PT), em role=group rotulado', () => {
    renderWithCss(<DayGoalsModal candidates={T} language="pt-BR" fuse={fz(['h2', 'h3'])} onConfirm={vi.fn()} onClose={vi.fn()} />);
    const grupo = screen.getByRole('group', { name: /Você está com dificuldade de cumprir estas tarefas\. Elas receberam um buff, espero que ajude\./ });
    expect(grupo.querySelector('hr')).toBeTruthy();
    expect([...grupo.querySelectorAll('[data-day-goal]')].map(e => e.getAttribute('data-day-goal'))).toEqual(['h2', 'h3']);
    const normal = document.querySelector('[data-day-goal="t1"]')!;
    expect(normal.compareDocumentPosition(grupo) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(document.querySelectorAll('[data-day-goal="h2"]')).toHaveLength(1);
  });
  it('EN tem o texto equivalente', () => {
    renderWithCss(<DayGoalsModal candidates={T} language="en-US" fuse={fz(['h2'])} onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByRole('group', { name: "You've been struggling to complete these tasks. They got a buff — hope it helps." })).toBeTruthy();
  });
  it('sem bufadas não há seção nem separador', () => {
    renderWithCss(<DayGoalsModal candidates={T} language="pt-BR" fuse={fz([])} onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(document.querySelector('[data-day-goals-group="buffed"]')).toBeNull();
    expect(document.querySelector('[data-day-goals-buff-sep]')).toBeNull();
  });
  it('marcar a bufada funciona: aceita o bônus e entra nas metas', () => {
    const f = fz(['h2', 'h3']); const onConfirm = vi.fn();
    renderWithCss(<DayGoalsModal candidates={T} language="pt-BR" fuse={f} onConfirm={onConfirm} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('checkbox', { name: /Alongar/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Ler/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(f.onTinyHabit).toHaveBeenCalledTimes(2);
    expect(onConfirm.mock.calls[0][0]).toEqual(expect.arrayContaining(['h2', 'h3']));
  });
});
