import { describe, it, expect } from 'vitest';
import { nascimentoNaoGravado } from './backupRing';
import { BB_GENERICO, getSpriteForStage, setOwnSprites, STARTER_IDS, STARTER_SPRITES } from './sprites';

describe('nunca cair num rookie pronto sem nascer (dono, 14/12/2026)', () => {
  it('BB sem arte é o bebê genérico, nunca o inicial', () => {
    setOwnSprites({});
    for (const id of STARTER_IDS) {
      expect(getSpriteForStage('bb', id)).toBe(BB_GENERICO);
      expect(getSpriteForStage('bb', id)).not.toBe(STARTER_SPRITES[id]);
    }
  });
  it('save de fábrica volta ao onboarding; save nascido não', () => {
    const fabrica = { evolutionStage: 'rookie', activities: [], totalXP: 0 };
    expect(nascimentoNaoGravado(fabrica)).toBe(true);
    expect(nascimentoNaoGravado(null)).toBe(false);
    for (const nascido of [{ demoCharacterId: 'meteoro' }, { soulmonMeta: { seed: 1 } }, { activities: [{}] }, { totalXP: 5 }, { evolutionStage: 'bb' }, { tasks: [{}] }]) {
      expect(nascimentoNaoGravado({ ...fabrica, ...nascido })).toBe(false);
    }
  });
});
