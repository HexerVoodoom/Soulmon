import { describe, it, expect } from 'vitest';
import { rookieDoReceptaculo } from './rookiesSelvagens';
import { BB_POOL } from './bbPool';
import { BB_POOL_ART } from './bbPoolArt';

const arte = { fogo: '/rookie-fogo.png' };
const base = { receptaculo: { elemento: 'fogo' }, evolutionStage: 'rookie', spriteLibrary: { sprites: {} } };

describe('Receptáculo (D-27): o BB vira o Rookie selvagem do elemento do Oráculo', () => {
  it('rookie com arte do elemento: a arte do pool', () => {
    expect(rookieDoReceptaculo(base, arte)).toBe('/rookie-fogo.png');
  });
  it('elemento sem arte (antes do D-28): undefined, fica o inicial demo', () => {
    expect(rookieDoReceptaculo({ ...base, receptaculo: { elemento: 'agua' } }, arte)).toBeUndefined();
  });
  it('ainda BB, sem receptáculo ou já com rookie no acervo: nada a trocar', () => {
    expect(rookieDoReceptaculo({ ...base, evolutionStage: 'bb' }, arte)).toBeUndefined();
    expect(rookieDoReceptaculo({ ...base, receptaculo: undefined }, arte)).toBeUndefined();
    expect(rookieDoReceptaculo({ ...base, spriteLibrary: { sprites: { rookie: { url: '/x.png' } } } }, arte)).toBeUndefined();
  });
});

describe('D-28: cada bebê vira o Rookie do SEU elemento', () => {
  const todas = Object.fromEntries(BB_POOL.map(b => [b.elemento, `/rookie-${b.elemento}.png`]));
  const comBB = (url: string, arteDe = todas) => rookieDoReceptaculo({ ...base, spriteLibrary: { sprites: { bb: { url } } } }, arteDe);

  it('os 280 do pool, pela URL real do sprite e pela do build (com hash)', () => {
    expect(BB_POOL.length).toBe(280);
    for (const { elemento, sprite } of BB_POOL) {
      expect(comBB(BB_POOL_ART[sprite]), elemento).toBe(todas[elemento]);
      expect(comBB(`/assets/${sprite}-Ab_1-9xZ.webp`), elemento).toBe(todas[elemento]);
    }
  });
  it('sem arte do elemento do bebê, ou bebê que não é do pool: o elemento do receptáculo', () => {
    expect(comBB('/assets/bb-vulcao-01.png', arte)).toBe('/rookie-fogo.png');
    expect(comBB('https://x/api/sprite/abc.png')).toBe(todas.fogo);
  });
});
