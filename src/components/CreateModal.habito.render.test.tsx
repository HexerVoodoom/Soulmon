// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, cleanup, fireEvent } from '@testing-library/react';
import { render } from '../test/renderTx';
import { CreateModal } from './CreateModal';
import { escolherCategoria } from '../test/metasOnboarding';
import { activitiesFromCatalogChoice } from '../utils/catalogChoice';
import { migrateCatalogHabitDaily } from '../utils/catalogHabitMigrate';
import { activityBucket } from '../utils/atividadesLista';
import { ACTIVITY_CATALOG, ACTIVITY_CATALOG_BY_ID } from '../data/activityCatalog';

const mk = (language: 'pt-BR' | 'en-US') => render(
  <CreateModal isOpen initialKind="habit" onClose={() => {}} onSaveTask={vi.fn()} onSaveActivity={vi.fn()} language={language} />,
);

afterEach(cleanup);

describe('Novo hábito: tudo visível', () => {
  it('pt: categoria aberta, rótulo Quando, Exemplo, sem Mais opções nem Nome', () => {
    mk('pt-BR');
    expect(screen.queryByRole('button', { name: /Mais opções|Menos opções/ })).toBeNull();
    expect(screen.getByRole('combobox', { name: 'Categoria' })).toBeTruthy();
    expect(screen.getByText('Quando')).toBeTruthy();
    expect(screen.queryByText(/Horário/)).toBeNull();
    expect((document.getElementById('sm-quick-add') as HTMLInputElement).placeholder).toBe('Exemplo: Deitar às 22h30');
    expect(document.getElementById('sm-create-name')).toBeNull();
    expect(screen.queryByText('Nome')).toBeNull();
  });
  it('en: When, Example, no More options, no Name', () => {
    mk('en-US');
    expect(screen.queryByRole('button', { name: /More options|Fewer options/ })).toBeNull();
    expect(screen.getByRole('combobox', { name: 'Category' })).toBeTruthy();
    expect(screen.getByText('When')).toBeTruthy();
    expect((document.getElementById('sm-quick-add') as HTMLInputElement).placeholder).toBe('Example: Lights out at 10:30 p.m.');
    expect(document.getElementById('sm-create-name')).toBeNull();
  });
});

describe('Catálogo -> linha de Hábitos', () => {
  it('todo item adicionado do catálogo vira hábito diário (bucket habit)', () => {
    for (const a of activitiesFromCatalogChoice(ACTIVITY_CATALOG, true)) expect(activityBucket(a)).toBe('habit');
  });
  it('migração: save com item do catálogo na agenda padrão vira diário, preserva o resto', () => {
    const item = ACTIVITY_CATALOG.find(i => i.levels[0].defaultSchedule.kind !== 'weekdays')!;
    const velho = { id: 'x', catalogId: item.id, level: 2, schedule: item.levels[0].defaultSchedule, weekDays: [1, 2, 3], completionCount: 9 };
    expect(activityBucket(velho)).toBe('scheduled');
    const novo = migrateCatalogHabitDaily(velho, ACTIVITY_CATALOG_BY_ID);
    expect(activityBucket(novo)).toBe('habit');
    expect(novo).toMatchObject({ id: 'x', level: 2, completionCount: 9 });
    expect(migrateCatalogHabitDaily(novo, ACTIVITY_CATALOG_BY_ID)).toBe(novo); // idempotente
  });
  it('migração não toca agenda editada nem atividade custom', () => {
    const item = ACTIVITY_CATALOG[0];
    const editada = { id: 'y', catalogId: item.id, schedule: { kind: 'everyNDays', n: 5, from: 'schedule' } };
    expect(migrateCatalogHabitDaily(editada, ACTIVITY_CATALOG_BY_ID)).toBe(editada);
    const custom = { id: 'z', schedule: { kind: 'timesPerWeek', target: 3 } };
    expect(migrateCatalogHabitDaily(custom, ACTIVITY_CATALOG_BY_ID)).toBe(custom);
  });
});

describe('Nova tarefa: o campo único é o nome', () => {
  const quick = () => document.getElementById('sm-quick-add') as HTMLInputElement;
  const saveBtn = () => screen.getByRole('button', { name: /^(Salvar|Save)/ }) as HTMLButtonElement;

  it('digitar habilita Salvar sem precisar de blur; apagar volta a bloquear', () => {
    render(<CreateModal isOpen initialKind="task" onClose={() => {}} onSaveTask={vi.fn()} onSaveActivity={vi.fn()} language="en-US" />);
    expect(saveBtn().disabled).toBe(true);
    // O Quando começa vazio: sem dia e sem "One-time" o Salvar segue bloqueado.
    fireEvent.change(quick(), { target: { value: 'Meditate' } });
    expect(saveBtn().disabled).toBe(true);
    fireEvent.click(screen.getByLabelText('One-time'));
    // D-119: sem categoria escolhida não se cria.
    expect(saveBtn().disabled).toBe(true);
    expect(document.querySelector('[data-create-cat-hint]')).not.toBeNull();
    escolherCategoria();
    expect(saveBtn().disabled).toBe(false);
    fireEvent.change(quick(), { target: { value: '' } });
    expect(saveBtn().disabled).toBe(true);
  });
  it('o exemplo só aparece com o campo vazio e acompanha a categoria', () => {
    render(<CreateModal isOpen initialKind="task" onClose={() => {}} onSaveTask={vi.fn()} onSaveActivity={vi.fn()} language="en-US" />);
    expect(quick().placeholder).toBe('Example: Lights out at 10:30 p.m.');
    fireEvent.click(screen.getByRole('combobox', { name: 'Category' }));
    fireEvent.click(screen.getByRole('option', { name: /Body/ }));
    expect(quick().placeholder).toBe('Example: Walk 20 minutes');
    fireEvent.change(quick(), { target: { value: 'abc' } });
    expect(quick().value).toBe('abc');
  });
  it('o nome tem teto de 60 caracteres', () => {
    render(<CreateModal isOpen initialKind="task" onClose={() => {}} onSaveTask={vi.fn()} onSaveActivity={vi.fn()} language="en-US" />);
    expect(quick().maxLength).toBe(60);
  });
});
