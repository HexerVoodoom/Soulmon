import { describe, expect, it } from 'vitest';
import { spriteBatch } from './spriteTrigger';
import { emptySpriteLibrary, recordSprite } from './spriteLibrary';

describe('cristal do BB', () => {
  it('pede o rookie mesmo com a barra de Fragmentos em 0', () => {
    const library = recordSprite(emptySpriteLibrary(), { url: 'x', formId: 'bb', at: 1 }, { adopt: 'now', dayKey: '2026-12-17' });
    const batch = spriteBatch({
      evolutionStage: 'bb', currentBranch: 'harmony', unlockedEvolutions: [], evolutionPoints: 0,
      points: { power: 0, harmony: 0, benevolence: 0 }, reading: {} as never, library, crystalFormId: 'rookie', currentKey: 'bb',
    });
    expect(batch?.formIds).toEqual(['rookie']);
  });
});
