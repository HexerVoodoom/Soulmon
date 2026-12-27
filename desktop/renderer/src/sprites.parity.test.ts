// Regressão nomeada da auditoria `soulmon-02`: a fronteira de sprite entre o
// desktop e `src/utils/sprites.ts` quebrou o build por 16 dias sem ninguém ver,
// porque nenhum teste EXECUTAVA essa fronteira. `tsc` verde não basta.
import { describe, it, expect } from 'vitest';
import { petSprite, facesLeft } from './sprites';
import { BOSS_LINE_STAND_IN, STARTER_IDS, STARTER_SPRITES } from '../../../src/utils/sprites';

const STAGES = ['rookie', 'champion-power', 'ultimate-harmony', 'mega-benevolence', 'ultra'];

describe('fronteira de sprite do desktop', () => {
  it('petSprite devolve uma string não vazia para todos os níveis', () => {
    for (const stage of STAGES) {
      const src = petSprite(stage);
      expect(typeof src, stage).toBe('string');
      expect(src.length, stage).toBeGreaterThan(0);
    }
  });

  it('petSprite HONRA demoCharacterId (era descartado pelo 3º argumento morto)', () => {
    for (const id of STARTER_IDS) expect(petSprite('champion-power', id)).toBe(STARTER_SPRITES[id]);
    // 26/12/2026: linha de boss num save antigo desenha o inicial de reserva, também no desktop.
    for (const [linha, inicial] of Object.entries(BOSS_LINE_STAND_IN)) for (const stage of STAGES) {
      expect(petSprite(stage, linha), `${linha}/${stage}`).toBe(STARTER_SPRITES[inicial]);
    }
  });

  it('demo e não-demo divergem (prova que o argumento chega mesmo)', () => {
    expect(STARTER_IDS.filter(id => petSprite('rookie', id) !== petSprite('rookie'))).toHaveLength(STARTER_IDS.length - 1);
  });

  it('facesLeft devolve boolean para todos os níveis (era TypeError no 1º frame)', () => {
    for (const stage of STAGES) expect(typeof facesLeft(stage), stage).toBe('boolean');
  });
});
