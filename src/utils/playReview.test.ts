import { describe, it, expect } from 'vitest';
import { canAskReview, isFirstDayComplete, isSecondDayFirstTask, isStageUp, markAccepted, markAsked, markDay2, parsePlayReview, storeUrl } from './playReview';

describe('pedido de avaliação na Play', () => {
  const d1 = 'Tue Dec 08 2026', d2 = 'Wed Dec 09 2026';
  const agora = new Date(2026, 11, 9, 20).getTime();
  it('evolução só para cima e com estágio anterior', () => {
    expect(isStageUp(0, 1)).toBe(true);
    expect(isStageUp(2, 1)).toBe(false);
    expect(isStageUp(1, 1)).toBe(false);
    expect(isStageUp(-1, 1)).toBe(false);
  });
  it('1º dia: só quando o dia fica completo no próprio 1º dia', () => {
    expect(isFirstDayComplete(d1, d1, true)).toBe(true);
    expect(isFirstDayComplete(d1, d1, false)).toBe(false);
    expect(isFirstDayComplete(d1, d2, true)).toBe(false);
    expect(isFirstDayComplete(undefined, d2, true)).toBe(false);
  });
  it('2º dia de uso: 1ª tarefa; veterano e o 1º dia ficam de fora', () => {
    const s = markDay2({}, d1, d2);
    expect(isSecondDayFirstTask(s, d2, true)).toBe(true);
    expect(isSecondDayFirstTask(s, d2, false)).toBe(false);
    expect(isSecondDayFirstTask(s, 'Thu Dec 10 2026', true)).toBe(false);
    expect(markDay2(s, d1, 'Thu Dec 10 2026')).toBe(s);
    expect(markDay2({}, d1, d1)).toEqual({});
    expect(markDay2({}, 'Sun Nov 01 2026', d2)).toEqual({});
    expect(markDay2({}, undefined, d2)).toEqual({});
  });
  it('no máximo 1 pedido por dia', () => {
    expect(canAskReview({}, agora)).toBe(true);
    expect(canAskReview(markAsked({}, agora - 3_600_000), agora)).toBe(false);
    expect(canAskReview(markAsked({}, agora - 86_400_000), agora)).toBe(true);
  });
  it('depois de aceitar, nunca mais', () => {
    expect(canAskReview(markAccepted({}, 1), agora)).toBe(false);
  });
  it('lê JSON ruim como vazio e guarda só campos válidos', () => {
    expect(parsePlayReview('lixo')).toEqual({});
    expect(parsePlayReview(null)).toEqual({});
    expect(parsePlayReview('{"accepted":true,"lastAskedAt":"x","extra":1}')).toEqual({ accepted: true });
    expect(parsePlayReview(JSON.stringify(markAccepted({}, 7)))).toEqual({ accepted: true, lastAskedAt: 7 });
  });
  it('link da loja é o pacote do app', () => { expect(storeUrl()).toBe('market://details?id=com.soulmon'); });
});
