// @vitest-environment jsdom
/** Dono, 29/11/2026: o editar é o formulário do criar; hábito e tarefa separados; "Uma vez" converte. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { cleanup, screen, fireEvent } from '@testing-library/react';
import { EditModal } from './EditModal';
import { TaskEditModal } from './TaskEditModal';
import { renderWithCss } from '../test/renderEnv';

afterEach(cleanup);

const habito = { id: 'h', name: 'Correr', category: 'corpo', emoji: 'x', steps: [], schedule: { kind: 'weekdays' as const, days: [0, 1, 2, 3, 4, 5, 6] } };
const repetida = { ...habito, id: 'r', schedule: { kind: 'weekdays' as const, days: [1, 3] }, weekDays: [1, 3] };
const pontual = { id: 't', name: 'Pagar conta', category: 'financas', emoji: 'x', alarm: { type: '1h' as const }, deadline: { date: '2026-12-01', time: '10:00' } };
const salvar = () => fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
const umaVez = () => screen.getByRole('checkbox', { name: 'Uma vez' }) as HTMLInputElement;

describe('editar = formulário do criar', () => {
  it('hábito: sem "Quando"; categoria em drop-down; salva a agenda de todo dia', () => {
    const onSave = vi.fn();
    renderWithCss(<EditModal isOpen onClose={() => {}} onSave={onSave} initialData={habito} language="pt-BR" />);
    expect(screen.getByRole('dialog', { name: 'Editar hábito' })).toBeTruthy();
    expect(document.querySelector('[data-quando]')).toBeNull();
    expect(screen.getByRole('combobox', { name: 'Categoria' })).toBeTruthy();
    salvar();
    expect(onSave.mock.calls[0][0].schedule).toEqual(habito.schedule);
  });

  it('tarefa repetida: dias marcados; "Uma vez" converte em pontual', () => {
    const onSave = vi.fn();
    const converter = vi.fn();
    renderWithCss(<EditModal isOpen onClose={() => {}} onSave={onSave} onConvertToTask={converter} initialData={repetida} language="pt-BR" />);
    expect(screen.getByRole('dialog', { name: 'Editar tarefa' })).toBeTruthy();
    expect(document.querySelectorAll('[data-day][aria-pressed="true"]')).toHaveLength(2);
    fireEvent.click(umaVez());
    salvar();
    expect(onSave).not.toHaveBeenCalled();
    expect(converter.mock.calls[0][0].name).toBe('Correr');
  });

  it('tarefa pontual: "Uma vez" marcado; salvar mantém o alarme por antecedência', () => {
    const onSave = vi.fn();
    renderWithCss(<TaskEditModal isOpen onClose={() => {}} onSave={onSave} onConvertToActivity={vi.fn()} initialData={pontual} language="pt-BR" />);
    expect(umaVez().checked).toBe(true);
    salvar();
    expect(onSave.mock.calls[0][0].alarm).toEqual({ type: '1h' });
    expect(onSave.mock.calls[0][0].status).toBeUndefined();
  });

  it('desmarcar "Uma vez" pede um dia e converte em atividade', () => {
    const onSave = vi.fn();
    const converter = vi.fn();
    renderWithCss(<TaskEditModal isOpen onClose={() => {}} onSave={onSave} onConvertToActivity={converter} initialData={pontual} language="pt-BR" />);
    fireEvent.click(umaVez());
    expect((screen.getByRole('button', { name: 'Salvar' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Segunda-feira' }));
    salvar();
    expect(onSave).not.toHaveBeenCalled();
    expect(converter.mock.calls[0][0].weekDays).toEqual([1]);
  });
});
