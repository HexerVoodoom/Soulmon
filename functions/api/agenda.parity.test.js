import { describe, it, expect } from 'vitest';
import * as server from './_agenda.js';
import { normalizeAgenda, AGENDA_MAX_ITEMS, AGENDA_MAX_SKIPS, AGENDA_MAX_NAME, AGENDA_MAX_DONE } from '../../src/utils/agendaSave';
import { LIFE_AREAS } from '../../src/types/categories';

const it1 = (o = {}) => ({ id: 'a1', name: 'Escola', category: 'aprendizado', start: 420, end: 720, repeat: [1, 2, 3], ...o });

describe('agenda: servidor e app higienizam igual', () => {
  it('mesmos tetos e mesmas categorias', () => {
    expect(server.AGENDA_MAX_ITEMS).toBe(AGENDA_MAX_ITEMS);
    expect(server.AGENDA_MAX_SKIPS).toBe(AGENDA_MAX_SKIPS);
    expect(server.AGENDA_MAX_DONE).toBe(AGENDA_MAX_DONE);
    expect(server.AGENDA_MAX_NAME).toBe(AGENDA_MAX_NAME);
    expect(server.AGENDA_CATEGORIES).toEqual(LIFE_AREAS);
  });
  it('entradas boas e hostis dão o mesmo resultado', () => {
    const cases = [undefined, null, 3, 'x', [], {}, { items: 'x', skips: 4 },
      { items: [it1()], skips: [{ id: 'a1', day: '2026-12-07' }] },
      { items: [it1()], done: [{ id: 'a1', day: '2026-12-07' }, { id: 'a1', day: '2026-12-07' }, { id: 'zzz', day: '2026-12-07' }, { id: 'a1', day: 'x' }, null] },
      { items: [it1({ repeat: 'once', day: '2026-12-07' }), it1({ id: 'a2', repeat: 'once' })], skips: [] },
      { items: [it1({ start: 600, end: 600 }), it1({ id: 'b', start: -1 }), it1({ id: 'c', end: 1441 }), it1({ id: 'd', start: 1.5 })] },
      { items: [it1({ name: '   ' }), it1({ id: 'B C' }), it1({ id: 'e', category: 'hack' }), it1({ id: 'f', repeat: [9, -1, 2, 2] }), it1({ id: 'g', repeat: [] })] },
      { items: [it1(), it1()], skips: [{ id: 'zzz', day: '2026-12-07' }, { id: 'a1', day: 'x' }, { id: 'a1', day: '2026-12-07' }, { id: 'a1', day: '2026-12-07' }, null] },
      { items: Array.from({ length: 150 }, (_, i) => it1({ id: `i${i}`, name: 'n'.repeat(120) })), skips: [] },
      { items: [it1()], skips: Array.from({ length: 300 }, (_, i) => ({ id: 'a1', day: `2026-${String(1 + (i % 12)).padStart(2, '0')}-${String(1 + (i % 28)).padStart(2, '0')}` })) }];
    for (const v of cases) expect(server.normalizeAgenda(v), JSON.stringify(v)?.slice(0, 80)).toEqual(normalizeAgenda(v));
  });
});
