import { describe, it, expect } from 'vitest';
import { aplicarFrascos, chaveFrascoMes, chaveFrascoPontos, frascosAReceber } from './flaskRewards';

const servidor = '../../functions/api/_flaskShop.js'; // variável: JS do servidor, sem .d.ts
const T = Date.UTC(2026, 11, 20);
describe('frascos de graça no app', () => {
  it('as marcas são as do servidor', async () => {
    const srv = await import(/* @vite-ignore */ servidor) as { chaveFrascoPontos(n: number): string; chaveFrascoMes(m: string): string; mesUtc(t: number): string };
    expect(chaveFrascoPontos(7)).toBe(srv.chaveFrascoPontos(7));
    expect(chaveFrascoMes(T)).toBe(srv.chaveFrascoMes(srv.mesUtc(T)));
  });
  it('a previsão desconta o que já foi recebido', () => {
    expect(frascosAReceber(99, false, undefined, T)).toBe(0);
    expect(frascosAReceber(350, true, undefined, T)).toBe(3);
    expect(frascosAReceber(350, true, { frasco_pts_1: true, 'frasco_mes_2026-12': true }, T)).toBe(1);
  });
  it('cada marca vira 1 frasco uma vez; entregue só marca', () => {
    const s = aplicarFrascos({ foodInventory: { soulflask: 1 } } as { foodInventory: Record<string, number>; grants?: Record<string, true> }, ['a', 'b'], ['c']);
    expect(s.foodInventory.soulflask).toBe(3);
    expect(aplicarFrascos(s, ['a', 'b'], ['c'])).toBe(s);
  });
});
