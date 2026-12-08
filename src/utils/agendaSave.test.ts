import { describe, it, expect, vi } from 'vitest';
import { formatHHMM, parseHHMM } from '../../functions/api/_mealRhythm.js';
import {
  normalizeAgenda, agendaDoDia, agendaLanes, upsertItem, skipOn, removeItem, agendaSeedAction, adotarHabitoAgenda, weekdayOfDay,
  splitCrossMidnight, toggleDone, isDone, type AgendaItem, type AgendaState,
} from './agendaSave';

const mk = (o: Partial<AgendaItem> = {}): AgendaItem => ({ id: 'a1', name: 'Escola', category: 'aprendizado', start: 420, end: 720, repeat: [1, 2, 3, 4, 5], ...o });
// 2026-12-07 é segunda-feira; 2026-12-06, domingo.
const SEG = '2026-12-07';
const DOM = '2026-12-06';

describe('normalizeAgenda', () => {
  it('save antigo sem o campo e lixo viram agenda vazia, sem lançar', () => {
    for (const v of [undefined, null, 4, 'x', [], { items: 'x' }]) expect(normalizeAgenda(v)).toEqual({ items: [], skips: [], done: [] });
  });
  it('descarta o inválido e mantém o válido', () => {
    const r = normalizeAgenda({ items: [mk(), mk({ id: 'b', end: 100 }), mk({ id: 'c', name: ' ' }), mk({ id: 'd', repeat: 'once' }), mk({ id: 'e', repeat: 'once', day: SEG })], skips: [{ id: 'zzz', day: SEG }] });
    expect(r.items.map(i => i.id)).toEqual(['a1', 'e']);
    expect(r.skips).toEqual([]);
  });
  it('categoria desconhecida cai em propósito; dias da semana saem ordenados e sem repetir', () => {
    const [i] = normalizeAgenda({ items: [mk({ category: 'x' as never, repeat: [3, 1, 3, 9] })] }).items;
    expect(i.category).toBe('proposito');
    expect(i.repeat).toEqual([1, 3]);
  });
});

describe('plano do dia calculado (recorrência e pulo)', () => {
  const ag: AgendaState = normalizeAgenda({ items: [mk(), mk({ id: 'h', name: 'Dentista', repeat: 'once', day: SEG, start: 480, end: 540 }), mk({ id: 'd', name: 'Missa', repeat: [0] })], skips: [] });
  it('segunda: recorrente de dia útil + só-hoje, por horário; domingo: só a de domingo', () => {
    expect(agendaDoDia(ag, SEG).map(i => i.id)).toEqual(['a1', 'h']);
    expect(agendaDoDia(ag, DOM).map(i => i.id)).toEqual(['d']);
    expect(agendaDoDia(ag, '2026-12-14').map(i => i.id)).toEqual(['a1']);
  });
  it('"só hoje" pula UMA ocorrência; a recorrência segue nos outros dias; "sempre" apaga', () => {
    const p = skipOn(ag, 'a1', SEG);
    expect(agendaDoDia(p, SEG).map(i => i.id)).toEqual(['h']);
    expect(agendaDoDia(p, '2026-12-08').map(i => i.id)).toEqual(['a1']);
    const s = removeItem(p, 'a1');
    expect(agendaDoDia(s, '2026-12-08')).toEqual([]);
    expect(s.skips).toEqual([]);
  });
  it('editar troca pelo mesmo id; não há feito/não feito no dado', () => {
    const e = upsertItem(ag, mk({ name: 'Faculdade' }));
    expect(e.items.filter(i => i.id === 'a1')).toHaveLength(1);
    expect(Object.keys(e.items.find(i => i.id === 'a1')!).sort()).toEqual(['category', 'end', 'id', 'name', 'repeat', 'start']);
  });
  it('weekdayOfDay', () => { expect(weekdayOfDay(SEG)).toBe(1); expect(weekdayOfDay(DOM)).toBe(0); });
});

describe('sobreposição: lado a lado, sem bloqueio', () => {
  it('blocos que se cruzam ganham colunas; o que vem depois volta a ocupar a largura toda', () => {
    const l = agendaLanes([mk({ id: 'x', start: 420, end: 540 }), mk({ id: 'y', start: 480, end: 600 }), mk({ id: 'z', start: 700, end: 760 })]);
    expect(l.get('x')).toEqual({ lane: 0, lanes: 2 });
    expect(l.get('y')).toEqual({ lane: 1, lanes: 2 });
    expect(l.get('z')).toEqual({ lane: 0, lanes: 1 });
  });
  it('três ao mesmo tempo = três colunas', () => {
    const l = agendaLanes([mk({ id: 'a' }), mk({ id: 'b' }), mk({ id: 'c' })]);
    expect([...l.values()].map(v => v.lane).sort()).toEqual([0, 1, 2]);
    expect([...l.values()].every(v => v.lanes === 3)).toBe(true);
  });
});

describe('hábito adotado uma vez só', () => {
  it('semeia quando não há; marca sem duplicar quando já tem; removido depois de semeado nunca volta', () => {
    expect(agendaSeedAction({ activities: [] })).toBe('add');
    expect(agendaSeedAction({ activities: [{ catalogId: 'proposito-planejar-dia' }] })).toBe('mark');
    expect(agendaSeedAction({ agendaSeeded: true, activities: [] })).toBe('none');
  });
});

describe('horas (mealRhythm)', () => {
  it('ida e volta; 99:99 e lixo não passam', () => {
    expect(formatHHMM(425)).toBe('07:05'); expect(parseHHMM('07:05')).toBe(425);
    expect(parseHHMM('99:99')).toBeNaN(); expect(parseHHMM('x')).toBeNaN();
  });
});

describe('altura visual: bloco curto não esconde o vizinho', () => {
  it('07:00–07:15 e 07:30–08:00 (44 px ≈ 55 min) ficam em colunas', () => {
    const l = agendaLanes([mk({ id: 'p', start: 420, end: 435 }), mk({ id: 'q', start: 450, end: 480 })]);
    expect(l.get('p')).toEqual({ lane: 0, lanes: 2 });
    expect(l.get('q')).toEqual({ lane: 1, lanes: 2 });
  });
  it('longe o bastante, segue 1 coluna', () => {
    const l = agendaLanes([mk({ id: 'p', start: 420, end: 435 }), mk({ id: 'q', start: 480, end: 520 })]);
    expect(l.get('q')).toEqual({ lane: 0, lanes: 1 });
  });
});

describe('cruza a meia-noite', () => {
  it('semanal: 23:00–07:00 vira 23:00–23:59 + 00:00–07:00 no dia seguinte', () => {
    const r = splitCrossMidnight(mk({ id: 'sono', start: 1380, end: 420, repeat: [0, 6] }));
    expect(r.map(i => [i.id, i.start, i.end, i.repeat])).toEqual([['sono', 1380, 1439, [0, 6]], ['sono-b', 0, 420, [0, 1]]]);
  });
  it('uma vez: a 2ª parte cai no dia seguinte (vira o mês)', () => {
    const r = splitCrossMidnight(mk({ id: 's', start: 1380, end: 420, repeat: 'once', day: '2026-12-31' }));
    expect(r[1]).toMatchObject({ start: 0, end: 420, day: '2027-01-01' });
  });
  it('fim 00:00 = até o fim do dia; fim >= início não divide', () => {
    expect(splitCrossMidnight(mk({ start: 1380, end: 0 }))).toEqual([mk({ start: 1380, end: 1440 })]);
    expect(splitCrossMidnight(mk())).toHaveLength(1);
  });
});

describe('adoção do hábito (efeito do App)', () => {
  const item = { id: 'proposito-planejar-dia' };
  const mkDeps = (o: object = {}) => ({ carregar: vi.fn().mockResolvedValue({ 'proposito-planejar-dia': item }), commit: vi.fn().mockReturnValue(1), marcar: vi.fn(), vivo: () => true, ...o });
  it('adiciona e marca', async () => {
    const d = mkDeps(); await adotarHabitoAgenda(d);
    expect(d.commit).toHaveBeenCalledWith(item); expect(d.marcar).toHaveBeenCalledTimes(1);
  });
  it('cota cheia (0 entrou) marca mesmo assim, para não insistir', async () => {
    const d = mkDeps({ commit: vi.fn().mockReturnValue(0) }); await adotarHabitoAgenda(d);
    expect(d.marcar).toHaveBeenCalledTimes(1);
  });
  it('falha do import não derruba nem marca', async () => {
    const d = mkDeps({ carregar: vi.fn().mockRejectedValue(new Error('chunk')) });
    await expect(adotarHabitoAgenda(d)).resolves.toBe(0);
    expect(d.commit).not.toHaveBeenCalled(); expect(d.marcar).not.toHaveBeenCalled();
  });
  it('desmontado antes de carregar: nada acontece', async () => {
    const d = mkDeps({ vivo: () => false }); await adotarHabitoAgenda(d);
    expect(d.commit).not.toHaveBeenCalled(); expect(d.marcar).not.toHaveBeenCalled();
  });
  it('depois de marcado, ou removido pelo usuário, a decisão é "none": não volta', () => {
    expect(agendaSeedAction({ agendaSeeded: true, activities: [] })).toBe('none');
  });
});

describe('agenda.done: check do compromisso por dia (PD-9, dono 08/12)', () => {
  it('marca e desmarca no dia; recorrente volta desmarcado no dia seguinte; excluir limpa', () => {
    const ag = normalizeAgenda({ items: [mk()] });
    const id = ag.items[0].id;
    const marcado = toggleDone(ag, id, SEG);
    expect(marcado.done).toEqual([{ id, day: SEG }]);
    expect(isDone(marcado, id, SEG)).toBe(true);
    expect(isDone(marcado, id, '2026-12-08')).toBe(false);
    expect(toggleDone(marcado, id, SEG).done).toEqual([]);
    expect(removeItem(marcado, id).done).toEqual([]);
    expect(normalizeAgenda({ items: [mk()] }).done).toEqual([]);
  });
});
