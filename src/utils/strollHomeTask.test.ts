import { describe, it, expect } from 'vitest';
import { CROSSINGS_EMPTY } from '../types/travessias';
import { strollHomeTask, isStrollTaskId } from './strollHomeTask';

const now = new Date('2026-12-06T12:00:00');
const hoje = '2026-12-06';
const ativo = { ...CROSSINGS_EMPTY, active: { region: 'floresta' as const, challenge: 'trv-c-floresta-1' }, pickDay: hoje, pickAt: now.getTime() - 1000 };

describe('strollHomeTask', () => {
  it('sem passeio escolhido não há tarefa', () => {
    expect(strollHomeTask({ crossings: CROSSINGS_EMPTY, todayKey: hoje, now, isPt: false })).toBeNull();
  });
  it('escolhido: tarefa aberta do Stroll, id sintético, com o título (PT e EN)', () => {
    const en = strollHomeTask({ crossings: ativo, todayKey: hoje, now, isPt: false, title: 'A New Way to Move' })!;
    expect(en.name).toBe('Stroll · A New Way to Move');
    expect(en.completed).toBe(false);
    expect(isStrollTaskId(en.id)).toBe(true);
    expect(strollHomeTask({ crossings: ativo, todayKey: hoje, now, isPt: true })!.name).toBe('Passeio');
  });
  it('feito hoje: aparece marcada; expirado e não feito: some', () => {
    expect(strollHomeTask({ crossings: { ...ativo, doneDay: hoje }, todayKey: hoje, now, isPt: false })!.completed).toBe(true);
    const velha = { ...ativo, pickAt: now.getTime() - 48 * 3600 * 1000, pickDay: '2026-12-04' };
    expect(strollHomeTask({ crossings: velha, todayKey: hoje, now, isPt: false })).toBeNull();
  });
  it('tarefa comum não é do Stroll', () => {
    expect(isStrollTaskId('123')).toBe(false);
  });
});
