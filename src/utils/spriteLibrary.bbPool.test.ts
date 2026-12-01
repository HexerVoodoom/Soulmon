import { describe, it, expect } from 'vitest';
import { recordSprite, normalizeSpriteLibrary, emptySpriteLibrary } from './spriteLibrary';
import { BB_POOL_ART } from '../data/bbPoolArt';

const gravar = (formId: string, url: string) => recordSprite(emptySpriteLibrary(), { url, formId, at: 1 }, { adopt: 'now' });

describe('arte do BB do pool (cristal que não chocava)', () => {
  it('TODA arte do pool entra no acervo e sobrevive à recarga', () => {
    const urls = Object.values(BB_POOL_ART);
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) {
      const lib = gravar('bb', url);
      expect(lib.sprites.bb?.url, url).toBe(url);
      expect(normalizeSpriteLibrary(JSON.parse(JSON.stringify(lib))).sprites.bb?.url, url).toBe(url);
    }
  });

  it('a porta é estreita: só na forma bb e só asset do app', () => {
    expect(gravar('rookie', '/assets/x.png').sprites.rookie).toBeUndefined();
    for (const url of ['//mau.example/assets/x.png', '/assets/../x.png', '/api/x.png', 'http://mau.example/x.png']) {
      expect(gravar('bb', url).sprites.bb, url).toBeUndefined();
    }
  });
});
