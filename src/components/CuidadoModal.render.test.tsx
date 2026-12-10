// @vitest-environment jsdom
/** D-101: o modal de cuidado (Sim → Special; Não → apoio) e a seção Special dourada acima das tarefas. */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { CuidadoModal } from './CuidadoModal';
import { DailyRituals } from './DailyRituals';
import { CUIDADO_KINDS, cuidadoNome } from '../utils/cuidado';
import { setTxLanguage } from '../utils/i18n';

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: (q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }) });
  setTxLanguage('pt-BR');
});
afterEach(cleanup);

const q = (s: string) => document.querySelector<HTMLButtonElement>(s);

function modal(over: Partial<Parameters<typeof CuidadoModal>[0]> = {}) {
  const fns = { onCriar: vi.fn(), onNao: vi.fn(), onClose: vi.fn() };
  renderWithCss(<CuidadoModal modo="pergunta" nick="Ana" petName="Pip" petArt="p.png" language="pt-BR" checkboxMudo={false} {...fns} {...over} />);
  return fns;
}

describe('modal de cuidado', () => {
  it('pergunta com a linha de crise; Sim → escolhe e confirma as Special', () => {
    const f = modal();
    expect(q('[data-cuidado-crise]')?.textContent).toBeTruthy();
    fireEvent.click(q('[data-cuidado-sim]')!);
    expect(q('[data-cuidado-confirmar]')!.disabled).toBe(true);
    fireEvent.click(screen.getByText(cuidadoNome(CUIDADO_KINDS[1])));
    fireEvent.click(q('[data-cuidado-confirmar]')!);
    expect(f.onCriar).toHaveBeenCalledWith([CUIDADO_KINDS[1]]);
    expect(f.onNao).not.toHaveBeenCalled();
  });

  it('Não (1ª vez): sem checkbox de silenciar', () => {
    const f = modal();
    fireEvent.click(q('[data-cuidado-nao]')!);
    expect(screen.queryByText('Não perguntar por 7 dias')).toBeNull();
    expect(q('[data-cuidado-crise]')).not.toBeNull();
    fireEvent.click(q('[data-cuidado-ok]')!);
    expect(f.onNao).toHaveBeenCalledWith(false);
  });

  it('Não (2ª em diante): marcar o checkbox silencia', () => {
    const f = modal({ checkboxMudo: true });
    fireEvent.click(q('[data-cuidado-nao]')!);
    fireEvent.click(screen.getByText('Não perguntar por 7 dias'));
    fireEvent.click(q('[data-cuidado-ok]')!);
    expect(f.onNao).toHaveBeenCalledWith(true);
  });

  it('orgulho: só a fala e o OK', () => {
    const f = modal({ modo: 'orgulho' });
    expect(q('[data-cuidado-sim]')).toBeNull();
    fireEvent.click(q('[data-cuidado-ok]')!);
    expect(f.onClose).toHaveBeenCalled();
  });
});

describe('Special na lista', () => {
  it('seção própria acima das tarefas, dourada; marcar chama onToggleSpecial', () => {
    const noop = () => {};
    const onToggleSpecial = vi.fn();
    renderWithCss(
      <DailyRituals tasks={[{ id: 't1', name: 'Pagar conta', category: 'work', completed: false, effort: 1 } as never]} activities={[]} completedTasks={[]}
        habitRhythms={{}} language="pt-BR" now={new Date(2026, 9, 13, 10)} expanded={{}} onExpand={noop} onToggleTask={noop} onToggleTaskStep={noop}
        onEditTask={noop} onPostponeNudge={noop} onEditActivity={noop} onToggleActivity={noop} onUpdateStep={noop} onRestoreTask={noop} onCreate={noop}
        ctaLabel="Add" emptyMessage="vazio" variant="home" goal={4} specials={[{ id: 'amigo', name: 'Falar com um amigo' }]} onToggleSpecial={onToggleSpecial} />,
    );
    const texto = document.body.textContent!;
    expect(texto.indexOf('Special')).toBeGreaterThanOrEqual(0);
    expect(texto.indexOf('Falar com um amigo')).toBeLessThan(texto.indexOf('Pagar conta'));
    const linhas = document.querySelectorAll('[data-bonus="true"]');
    expect(linhas).toHaveLength(1);
    expect(linhas[0].textContent).toContain('Falar com um amigo');
    expect(linhas[0].querySelector<HTMLElement>('.sm2-ritual-name')!.style.color).toBe('var(--sm2-check-fill)');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Marcar tarefa como concluída: Falar com um amigo' }));
    expect(onToggleSpecial).toHaveBeenCalledWith('amigo');
  });
});
