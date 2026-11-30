import { describe, it, expect } from 'vitest';
import { collectGrants, normalizeFocusSession, type FocusSessionState } from './focusSession';

const musgo = [{ kind: 'material' as const, id: 'moss' as const, qty: 1 }];
const nova: FocusSessionState = { taskId: 't1', taskName: 'x', collected: [], cycles: 0 };

describe('achados da sessão de foco (spec 15.4)', () => {
  it('o mesmo recibo não soma de novo, nem depois de recarregar', () => {
    const s = collectGrants(nova, { 's1:0': musgo }, 's1');
    expect(s.collected).toEqual(musgo);
    const volta = normalizeFocusSession(JSON.parse(JSON.stringify(s)))!;
    expect(collectGrants(volta, { 's1:0': musgo })).toBe(volta);
  });
  it('recibo de outra sessão do dia não entra', () => {
    const s = collectGrants(nova, { 'velha:0': musgo, 's2:0': musgo }, 's2');
    expect(s.collected).toEqual(musgo);
    expect(s.receipts).toEqual(['s2:0']);
  });
});
