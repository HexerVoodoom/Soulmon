// @vitest-environment jsdom
/** Pedido do dono (06/12/2026): "Começar o dia" na 1ª abertura do dia e o convite do 1º sábado. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { WeekendInviteModal } from './WeekendInviteModal';
import { CreateModal } from './CreateModal';
import { isSaturdayIso, shouldShowWeekendInvite, WEEKEND_INVITE_GRANT, WEEKEND_DAYS } from '../utils/weekendInvite';

afterEach(cleanup);

describe('utils/weekendInvite', () => {
  it('só o sábado (2026-12-05 é sábado)', () => {
    expect(isSaturdayIso('2026-12-05')).toBe(true);
    for (const d of ['2026-12-04', '2026-12-06', 'lixo']) expect(isSaturdayIso(d)).toBe(false);
  });
  it('mostra uma vez: sábado + onboarding feito + sem demo + sem o visto', () => {
    const ok = { active: true, demo: false, todayIso: '2026-12-05' };
    expect(shouldShowWeekendInvite(ok)).toBe(true);
    expect(shouldShowWeekendInvite({ ...ok, grants: { [WEEKEND_INVITE_GRANT]: true } })).toBe(false);
    expect(shouldShowWeekendInvite({ ...ok, demo: true })).toBe(false);
    expect(shouldShowWeekendInvite({ ...ok, active: false })).toBe(false);
    expect(shouldShowWeekendInvite({ ...ok, todayIso: '2026-12-02' })).toBe(false);
  });
});

describe('WeekendInviteModal', () => {
  it.each([['pt-BR', 'Hoje é fim de semana. Quer criar tarefas para os fins de semana?', 'Agora não', 'Criar tarefas'],
    ['en-US', 'Today is the weekend. Want to create tasks for the weekends?', 'Not now', 'Create tasks']] as const)('%s: pergunta, botões de mesmo tamanho, sem culpa', (lang, q, no, yes) => {
    const onAccept = vi.fn(); const onDecline = vi.fn();
    render(<WeekendInviteModal language={lang} onAccept={onAccept} onDecline={onDecline} />);
    expect(screen.getByText(q)).toBeTruthy();
    const a = screen.getByRole('button', { name: yes }); const d = screen.getByRole('button', { name: no });
    expect(a.style.minHeight).toBe(d.style.minHeight);
    fireEvent.click(d); expect(onDecline).toHaveBeenCalledTimes(1); expect(onAccept).not.toHaveBeenCalled();
    fireEvent.click(a); expect(onAccept).toHaveBeenCalledTimes(1);
  });
});

describe('CreateModal com presetWeekDays', () => {
  it('tarefa nova abre com sábado e domingo marcados em Quando', () => {
    render(<CreateModal isOpen initialKind="task" presetWeekDays={WEEKEND_DAYS} onClose={() => {}} onSaveTask={vi.fn()} onSaveActivity={vi.fn()} language="pt-BR" />);
    const on = [...document.querySelectorAll('[data-quando] [aria-pressed="true"]')];
    expect(on).toHaveLength(2);
  });
  it('sem preset, nenhum dia marcado (como antes)', () => {
    render(<CreateModal isOpen initialKind="task" onClose={() => {}} onSaveTask={vi.fn()} onSaveActivity={vi.fn()} language="pt-BR" />);
    expect(document.querySelectorAll('[data-quando] [aria-pressed="true"]')).toHaveLength(0);
  });
});

describe('sugestões e "Criar outra?"', () => {
  it('chips (8) preenchem o título entregue ao aceitar; sem chip, entrega undefined', () => {
    const onAccept = vi.fn();
    render(<WeekendInviteModal language="pt-BR" onAccept={onAccept} onDecline={vi.fn()} />);
    expect(document.querySelectorAll('[data-weekend-chips] button')).toHaveLength(8);
    fireEvent.click(screen.getByRole('button', { name: 'Ligar para a família' }));
    fireEvent.click(screen.getByRole('button', { name: 'Criar tarefas' }));
    expect(onAccept).toHaveBeenCalledWith('Ligar para a família');
  });
  it('modo "more": "Criar outra?" e "Terminar"; EN idem', () => {
    const { unmount } = render(<WeekendInviteModal mode="more" language="pt-BR" onAccept={vi.fn()} onDecline={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Criar outra' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Terminar' })).toBeTruthy();
    unmount();
    render(<WeekendInviteModal mode="more" language="en-US" onAccept={vi.fn()} onDecline={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Create another' })).toBeTruthy();
  });
  it('CreateModal com presetName abre com o título preenchido', () => {
    render(<CreateModal isOpen initialKind="task" presetWeekDays={WEEKEND_DAYS} presetName="Ver o pôr do sol" onClose={vi.fn()} onSaveTask={vi.fn()} onSaveActivity={vi.fn()} language="pt-BR" />);
    expect((document.getElementById('sm-quick-add') as HTMLInputElement).value).toBe('Ver o pôr do sol');
  });
});
