import { describe, it, expect } from 'vitest';
import { DUNGEON_LINE_SPRITES, OWN_LINE_SPRITES, STARTER_IDS, getSpriteForStage, isBossSprite } from './sprites';
import { opponentSprite } from './opponentArt';

const ESTAGIOS = ['bb', 'rookie', ...['champion', 'ultimate', 'mega'].flatMap(e => ['power', 'harmony', 'benevolence'].map(r => `${e}-${r}`)), 'ultra'];

describe('tag de boss (`isBossSprite`)', () => {
  it('marca toda a arte das linhas da masmorra e nenhuma das linhas próprias', () => {
    for (const l of Object.values(DUNGEON_LINE_SPRITES)) for (const u of Object.values(l)) expect(isBossSprite(u)).toBe(true);
    for (const l of Object.values(OWN_LINE_SPRITES)) for (const u of Object.values(l)) expect(isBossSprite(u)).toBe(false);
  });
  it('o Soulmon de quem escolhe hoje (sem linha ou inicial) nunca cai em arte de boss, nem o oponente sem linha', () => {
    for (const e of ESTAGIOS) {
      for (const linha of [undefined, ...STARTER_IDS]) expect(isBossSprite(getSpriteForStage(e, linha)), `${e}/${linha}`).toBe(false);
      expect(isBossSprite(opponentSprite({ stage: e, id: e }))).toBe(false);
    }
  });
});
