import { describe, expect, it } from 'vitest';
import { filterAndSortLines, groupLines, type AllLine } from './DailyRituals';

const mk = (name: string, kind: 'task' | 'habit', days?: number[]): AllLine => ({ key: name, kind, name, preview: '', days, onEdit: () => {} });
const L = [mk('Zebra', 'task', [2]), mk('água', 'habit'), mk('Alongar', 'habit', [1])];

describe('View all: busca, dia e ordem', () => {
  it('busca ignora acento e caixa', () => {
    expect(filterAndSortLines(L, 'AGUA', 'pt-BR').map(l => l.name)).toEqual(['água']);
  });
  it('ordena A-Z', () => {
    expect(filterAndSortLines(L, '', 'pt-BR').map(l => l.name)).toEqual(['água', 'Alongar', 'Zebra']);
  });
  it('filtra por dia; sem dias definidos vale em qualquer um', () => {
    expect(filterAndSortLines(L, '', 'pt-BR', 2).map(l => l.name)).toEqual(['água', 'Zebra']);
  });
});

describe('View all: Tasks em cima, Habits embaixo (D-07)', () => {
  it('groupLines separa por tipo e mantém a ordem recebida', () => {
    const g = groupLines(filterAndSortLines(L, '', 'pt-BR'));
    expect(g.tasks.map(l => l.name)).toEqual(['Zebra']);
    expect(g.habits.map(l => l.name)).toEqual(['água', 'Alongar']);
  });
});
