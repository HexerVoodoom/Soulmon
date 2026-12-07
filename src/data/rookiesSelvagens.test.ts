import { describe, it, expect } from 'vitest';
import { rookieDoReceptaculo } from './rookiesSelvagens';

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
