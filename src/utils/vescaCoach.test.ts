import { describe, expect, it, vi } from 'vitest';
import * as v from './vescaCoach';
import { emptySpriteLibrary, recordSprite } from './spriteLibrary';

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

describe('pocaoParaEnsinar', () => {
  const s = { ...base, healthPoints: 1, maxHealthPoints: 1, foodInventory: { '🍎': 3, 'potion:fogo': 1 } as Record<string, number> } as never as Parameters<typeof v.pocaoParaEnsinar>[0];
  it('dispara com a poção que dá para usar agora; sem poção, não', () => {
    expect(v.pocaoParaEnsinar(s, true)).toBe('potion:fogo');
    expect(v.pocaoParaEnsinar({ ...s, foodInventory: { '🍎': 3 } }, true)).toBeNull();
    expect(v.pocaoParaEnsinar({ ...s, foodInventory: { 'potion:fogo': 0 } }, true)).toBeNull();
  });
  it('espera enquanto a poção seria recusada: BB, Rookie, conta que não desenha, cristal', () => {
    for (const evolutionStage of ['bb', 'rookie']) expect(v.pocaoParaEnsinar({ ...s, evolutionStage }, true)).toBeNull();
    expect(v.pocaoParaEnsinar(s, false)).toBeNull();
    expect(v.pocaoParaEnsinar({ ...s, pocaoEmCurso: { formKey: 'champion-harmony@fogo', element: 'fogo', formId: 'champion-harmony', since: 'x' } }, true)).toBeNull();
  });
  it('pula a poção do elemento já equipado e a de forma já desenhada (não seria forma nova)', () => {
    const eq = { ...s, formasAlt: { 'champion-harmony': ['fogo'] }, formaAltEquipada: { 'champion-harmony': 'fogo' } };
    expect(v.pocaoParaEnsinar(eq, true)).toBeNull();
    expect(v.pocaoParaEnsinar({ ...eq, foodInventory: { 'potion:fogo': 1, 'potion:agua': 1 } }, true)).toBe('potion:agua');
    const spriteLibrary = recordSprite(emptySpriteLibrary(), { url: 'https://x.test/a.png', formId: 'champion-harmony@fogo', at: 1 }, { adopt: 'now' });
    expect(v.pocaoParaEnsinar({ ...s, spriteLibrary }, true)).toBeNull();
  });
  it('uma vez na vida e um tutorial por abertura', async () => {
    const { v, c } = await reabrir();
    expect(v.pocaoParaEnsinar(c.markCoachSeen(s, v.POCAO_COACH_KEY), true)).toBeNull();
    c.marcarSeTutorial('pocaoCoach');
    expect(v.pocaoParaEnsinar(s, true)).toBeNull();
  });
});
