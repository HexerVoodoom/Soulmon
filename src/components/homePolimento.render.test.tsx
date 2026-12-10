// @vitest-environment jsdom
/**
 * Polimento da Home (14/10/2026): sem círculos nos botões do canto, linha mínima no Today,
 * sugestão "Pagar contas" removida, Hábito = todo dia / Tarefa = pontual ou dias específicos.
 */
import { escolherCategoria } from '../test/metasOnboarding';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { screen, cleanup, fireEvent } from '@testing-library/react';
import { render } from '../test/renderTx';
import { readFileSync, existsSync } from 'node:fs';
import { CornerLink } from './nav/CornerLink';
import { MissionsLink } from './nav/MissionsLink';
import { AvisosLink } from './nav/AvisosLink';
import { DailyRituals } from './DailyRituals';
import { CreateModal } from './CreateModal';
import type { Activity, Task } from '../contexts/GameStateContext';

afterEach(cleanup);

describe('círculos: só o ícone', () => {
  it('Mapa, casinha, "!"/"?" e Avisos não têm anel nem fundo; o alvo de toque é >= 44', () => {
    const { container } = render(<>
      <CornerLink icon="mapa" side="right" label="Map" onClick={() => {}} />
      <CornerLink icon="home" side="left" label="Home" onClick={() => {}} />
      <MissionsLink mark="available" label="Daily" markLabel="Quest" onClick={() => {}} />
      <AvisosLink count={2} row={2} label="Notices" countLabel="2" onClick={() => {}} />
    </>);
    // 28/10/2026: só a casinha do Mapa tem anel; o Mapa, as missões e os Avisos seguem pelados.
    expect(container.querySelectorAll('[data-corner-ring]').length).toBe(1);
    for (const b of Array.from(container.querySelectorAll('button'))) {
      expect(b.style.background).toBe('transparent');
      expect(parseInt(b.style.width, 10)).toBeGreaterThanOrEqual(44);
      expect(parseInt(b.style.height, 10)).toBeGreaterThanOrEqual(44);
      for (const el of Array.from(b.querySelectorAll<HTMLElement>('span'))) {
        if (el.hasAttribute('data-avisos-seal') || el.hasAttribute('data-corner-ring')) continue; // o ponto do selo não é círculo de fundo
        expect(el.style.border).toBe('');
        expect(el.style.backgroundColor).toBe('');
      }
    }
  });
});

describe('linha mínima no Today', () => {
  const noop = () => {};
  const tarefa = {
    id: 't', name: 'Mudança', category: 'home', emoji: 'x', completed: false, effort: 3,
    deadline: { date: '2099-01-01', time: '10:00' }, postponedCount: 5,
    createdAt: '2026-01-01T00:00:00.000Z',
    steps: [{ id: 'a', label: 'Caixas', completed: false }, { id: 'b', label: 'Frete', completed: true }],
  } as unknown as Task;
  const habito = {
    id: 'h', name: 'Beber água', category: 'health', emoji: 'x', steps: [], weekDays: [0, 1, 2, 3, 4, 5, 6],
    schedule: { kind: 'weekdays', days: [0, 1, 2, 3, 4, 5, 6] },
  } as unknown as Activity;

  it('nome e checkbox (e os filhos) + no máximo prazo e assombrada discretos (§45): sem subtítulo, XP, adiamentos, badge ou barra', () => {
    const { container } = render(
      <DailyRituals
        tasks={[tarefa]} activities={[habito]} completedTasks={[]} language="en-US" now={new Date(2026, 9, 14, 10)}
        expanded={{}} onExpand={noop} onToggleTask={noop} onToggleTaskStep={noop} onEditTask={noop} onPostponeNudge={noop}
        onEditActivity={noop} onToggleActivity={noop} onUpdateStep={noop} onRestoreTask={noop} onCreate={noop}
        ctaLabel="Add" emptyMessage="" variant="home"
      />,
    );
    const linhas = Array.from(container.querySelectorAll('li.sm2-ritual'));
    expect(linhas.length).toBe(2);
    for (const li of linhas) {
      expect(li.querySelector('.sm2-ritual-sub')).toBeNull();
      expect(li.querySelector('[role="progressbar"]')).toBeNull();
    }
    const txt = container.textContent ?? '';
    // §45 (PR #334): prazo e convite da assombrada VOLTARAM à linha do Hoje (TaskMeta lean).
    expect(txt).toMatch(/Thu, Jan 1/);
    expect(txt).toContain('haunted');
    expect(txt).not.toMatch(/XP|postponed|steps|Every day|Due/);
    expect(txt).toContain('Caixas'); // filhos continuam
    expect(txt).toContain('Frete');
  });
});

describe('sugestão "Pagar contas" removida', () => {
  it('o arquivo dos presets não existe e o CreateModal não oferece atalho nenhum', () => {
    expect(existsSync('src/data/taskPresets.ts')).toBe(false);
    const fonte = readFileSync('src/components/CreateModal.tsx', 'utf8');
    expect(fonte).not.toMatch(/TASK_PRESETS|presetSteps|data-task-presets|Pagar contas|Pay bills/);
    render(<CreateModal isOpen initialKind="task" onClose={() => {}} onSaveTask={vi.fn()} onSaveActivity={vi.fn()} language="pt-BR" />);
    expect(document.querySelector('[data-task-presets]')).toBeNull();
    expect(document.body.textContent).not.toMatch(/Atalho|Pagar|contas/);
  });
});

describe('Hábito = todo dia · Tarefa = pontual ou em dias específicos', () => {
  it('hábito não pergunta dias: salva como atividade de todo dia', () => {
    const onSaveActivity = vi.fn();
    render(<CreateModal isOpen initialKind="habit" onClose={() => {}} onSaveTask={vi.fn()} onSaveActivity={onSaveActivity} language="pt-BR" />);
    // Novo hábito: tudo já visível, sem 'Mais opções'; o nome vem do campo de cima.
    expect(screen.queryByRole('button', { name: /Mais opções/ })).toBeNull();
    expect(screen.queryByRole('radio', { name: /Hábito|Tarefa/ })).toBeNull(); // o tipo vem do "+"
    expect(screen.queryByRole('radio', { name: 'Dias específicos' })).toBeNull();
    fireEvent.change(document.getElementById('sm-quick-add')!, { target: { value: 'Meditar' } });
    fireEvent.blur(document.getElementById('sm-quick-add')!);
    escolherCategoria();
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    const data = onSaveActivity.mock.calls[0][0];
    expect(data.schedule).toEqual({ kind: 'weekdays', days: [0, 1, 2, 3, 4, 5, 6] });
    expect(data.weekDays).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('tarefa pode ser "Uma vez" (checkbox) ou em dias específicos (quadrados)', () => {
    render(<CreateModal isOpen initialKind="task" onClose={() => {}} onSaveTask={vi.fn()} onSaveActivity={vi.fn()} language="pt-BR" />);
    expect(screen.queryByRole('button', { name: /Mais opções|Menos opções/ })).toBeNull();
    const uma = screen.getByRole('checkbox', { name: 'Uma vez' }) as HTMLInputElement;
    expect(uma.checked).toBe(false);
    for (const d of ['Domingo', 'Segunda-feira', 'Sábado']) expect(screen.getByRole('button', { name: d })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Segunda-feira' }));
    expect(screen.getByRole('button', { name: 'Segunda-feira' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(uma);
    expect(uma.checked).toBe(true);
  });

  it('EN: sem seletor de tipo; One-time, Mark all, Sun–Sat', () => {
    render(<CreateModal isOpen initialKind="task" onClose={() => {}} onSaveTask={vi.fn()} onSaveActivity={vi.fn()} language="en-US" />);
    expect(screen.queryByRole('button', { name: /More options|Fewer options/ })).toBeNull();
    expect(screen.queryByRole('radio', { name: /^(Habit|Task)$/ })).toBeNull();
    expect(screen.getByRole('checkbox', { name: 'One-time' })).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Mark all' })).toBeTruthy();
    for (const d of ['Sunday', 'Saturday']) expect(screen.getByRole('button', { name: d })).toBeTruthy();
  });
});
