// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { plateTextWidth, stageBarsRect, stageLayout } from './BattleStage';

describe('nome do lutador na caixa de HP', () => {
  it('nome longo alarga a caixa (sem sair do campo); nome curto não muda nada', () => {
    const l = stageLayout(360, 660, 1);
    const base = stageBarsRect(l.foes[0], 'gold', true, l.barsH, 360);
    expect(stageBarsRect(l.foes[0], 'gold', true, l.barsH, 360, plateTextWidth('You', '330/330'))).toEqual(base);
    const longo = stageBarsRect(l.foes[0], 'gold', true, l.barsH, 360, plateTextWidth('Soulmon desgarrado', '1288/1318'));
    expect(longo.blockWidth).toBeGreaterThanOrEqual(plateTextWidth('Soulmon desgarrado', '1288/1318'));
    expect(longo.left).toBeGreaterThanOrEqual(2);
    expect(longo.left + longo.width).toBeLessThanOrEqual(358);
  });
});
