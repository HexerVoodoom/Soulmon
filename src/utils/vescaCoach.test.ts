import { describe, expect, it, vi } from 'vitest';
import * as v from './vescaCoach';

const base = { evolutionStage: 'champion-harmony', unlockedEvolutions: ['rookie', 'champion-harmony'], coachSeen: [] as string[] };
/** Módulos novos = abertura nova do app (a marca "já houve tutorial" é da sessão). */
const reabrir = async () => { vi.resetModules(); return { v: await import('./vescaCoach'), c: await import('./coachSeen') }; };

describe('formaParaEnsinar', () => {
  it('uma forma só, rookie e BB: não dispara', () => {
    expect(v.formaParaEnsinar(base)).toBeNull();
    expect(v.formaParaEnsinar({ ...base, formasAlt: { 'champion-harmony': ['agua'] } })).toBeNull();
    expect(v.formaParaEnsinar({ ...base, evolutionStage: 'rookie', unlockedEvolutions: ['rookie', 'champion-harmony', 'champion-power'] })).toBeNull();
    expect(v.formaParaEnsinar({ ...base, evolutionStage: 'bb' })).toBeNull();
  });
  it('2ª forma por galho aponta a outra; por elemento aponta a atual', () => {
    expect(v.formaParaEnsinar({ ...base, unlockedEvolutions: [...base.unlockedEvolutions, 'champion-power'] })).toEqual({ formId: 'champion-power', lateral: true });
    expect(v.formaParaEnsinar({ ...base, formasAlt: { 'champion-harmony': ['agua', 'fogo'] } })).toEqual({ formId: 'champion-harmony', lateral: false });
  });
  it('duas formas de um nível que NÃO é o atual não contam (ali o toque é degenerar, não é grátis)', () => {
    expect(v.formaParaEnsinar({ ...base, evolutionStage: 'ultimate-harmony', unlockedEvolutions: ['rookie', 'champion-harmony', 'champion-power', 'ultimate-harmony'] })).toBeNull();
  });
  it('no cristal (evolução ou poção) espera', () => {
    const s = { ...base, formasAlt: { 'champion-harmony': ['agua', 'fogo'] } };
    expect(v.formaParaEnsinar({ ...s, evolutionCrystal: { from: 'champion-harmony', to: 'ultimate-harmony', since: '2026-12-26T00:00:00Z' } as never })).toBeNull();
    expect(v.formaParaEnsinar({ ...s, pocaoEmCurso: { formKey: 'champion-harmony@gelo', element: 'gelo', formId: 'champion-harmony', since: 'x' } })).toBeNull();
  });
  it('uma vez na vida e um tutorial por abertura', async () => {
    const s = { ...base, formasAlt: { 'champion-harmony': ['agua', 'fogo'] } };
    const { v, c } = await reabrir();
    expect(v.formaParaEnsinar(c.markCoachSeen(s, v.FORMA_COACH_KEY))).toBeNull();
    c.marcarSeTutorial('formaCoach');
    expect(v.formaParaEnsinar(s)).toBeNull();
    expect((await reabrir()).v.formaParaEnsinar(s)).not.toBeNull();
  });
});
