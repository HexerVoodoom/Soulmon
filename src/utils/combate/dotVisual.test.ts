import { describe, it, expect } from 'vitest';
import { efeitoDoEspecial } from './elementEffects';
import { ESSENCE_ELEMENT_IDS, essenceComposition } from '../elementDex';
import { STATUS_FX, emptyStatusBoard, withRealFx } from '../combatFx';

const VISUAIS = {
  queimadura: ['fogo', 'luz', 'eletricidade', 'industrial'],
  veneno: ['planta', 'vileza', 'agua', 'terra'],
  sangramento: ['marcial', 'vigor', 'ar', 'som', 'gravidade', 'vida'],
  maldicaoContinua: ['sombra', 'morte', 'arcano', 'tempo', 'espaco', 'fada'],
} as const;

describe('dano contínuo: um dos 4 visuais por elemento', () => {
  const base = Object.entries(VISUAIS).flatMap(([efeito, els]) => els.map((el) => [el, efeito] as const));

  it('os 20 elementos base', () => {
    expect(base).toHaveLength(20);
    for (const [el, efeito] of base) expect(efeitoDoEspecial('dot', el), el).toBe(efeito);
  });

  it('os 273: todo elemento tem visual, e o composto herda do 1º componente', () => {
    expect(ESSENCE_ELEMENT_IDS).toHaveLength(273);
    const excecoes = ['veneno', 'acido'];
    for (const el of ESSENCE_ELEMENT_IDS) {
      const efeito = efeitoDoEspecial('dot', el);
      expect(Object.keys(VISUAIS), el).toContain(efeito);
      if (!excecoes.includes(el)) expect(efeito, el).toBe(efeitoDoEspecial('dot', essenceComposition(el)![0]));
    }
  });

  it.each([
    ['queimadura', 'queimadura', 'Burn', 'Queimadura'],
    ['veneno', 'veneno', 'Poison', 'Veneno'],
    ['sangramento', 'sangramento', 'Bleeding', 'Sangramento'],
    ['maldicaoContinua', 'maldicao', 'Cursed', 'Maldição'],
  ] as const)('%s veste o contador de DoT com selo %s', (efeito, kind, en, pt) => {
    const fx = [{ nAtk: 0, nVuln: 0, nSpd: 0, shield: 0, shieldHits: 0, dot: 0 }, { nAtk: 0, nVuln: 0, nSpd: 0, shield: 0, shieldHits: 0, dot: 3 }];
    const b = withRealFx(emptyStatusBoard(1), fx, [], () => false, (h, o) => (h === 1 && o === 'foe' ? efeito : null));
    expect(b[1]).toEqual([{ kind, ...(kind === 'maldicao' ? { variant: 'continua' } : {}), turns: 3, source: -1, since: expect.any(Number) }]);
    expect(STATUS_FX[kind].label._).toEqual({ en, pt });
  });
});
