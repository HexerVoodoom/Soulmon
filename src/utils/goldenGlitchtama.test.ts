import { describe, it, expect } from 'vitest';
import {
  GOLDEN_GLITCHTAMA_JANELA_MS, aplicarBuffGolden, goldenBuffAtivo, goldenDiasRestantes, sanitizeGoldenUsadoEm,
} from './goldenGlitchtama';
import { SPECIAL_ITEMS, SHOP_ITEMS } from './shop';
import { GOLDEN_GLITCHTAMA_EMOJI } from './goldenGlitchtama';
import { aplicarBBGenerico } from './inicioBB';
import { aplicarBuffGlitchtama } from './glitchtamaBuff';
import { applySpecialItem, specialRefusal } from './specialItemUse';

const DAY = 86_400_000;

describe('janela de 30 dias', () => {
  it('ativa dentro, inativa no fim exato e sem registro', () => {
    const t = 1_000 * DAY;
    expect(goldenBuffAtivo(t, t + GOLDEN_GLITCHTAMA_JANELA_MS - 1)).toBe(true);
    expect(goldenBuffAtivo(t, t + GOLDEN_GLITCHTAMA_JANELA_MS)).toBe(false);
    expect(goldenBuffAtivo(undefined, t)).toBe(false);
    expect(goldenBuffAtivo(t, t - DAY)).toBe(true); // relógio voltou: segue dentro
  });
  it('dias restantes arredonda para cima e some no fim', () => {
    const t = 1_000 * DAY;
    expect(goldenDiasRestantes(t, t)).toBe(30);
    expect(goldenDiasRestantes(t, t + 29.5 * DAY)).toBe(1);
    expect(goldenDiasRestantes(t, t + 30 * DAY)).toBe(0);
  });
  it('futuro absurdo é saneado para agora', () => {
    expect(sanitizeGoldenUsadoEm(9e15, 5_000)).toBe(5_000);
    expect(sanitizeGoldenUsadoEm('x')).toBeUndefined();
  });
});

describe('+5% com carry', () => {
  it('sem buff nada muda', () => {
    expect(aplicarBuffGolden(10, 0.4, false)).toEqual({ bonus: 0, carry: 0.4 });
  });
  it('ganho pequeno acumula fração até virar ponto', () => {
    let carry = 0, soma = 0;
    for (let i = 0; i < 20; i++) { const r = aplicarBuffGolden(5, carry, true); soma += r.bonus; carry = r.carry; }
    expect(soma).toBe(5); // 20 dias × 0,25
    expect(carry).toBeLessThan(1e-6);
  });
  it('ganho zero não rende', () => {
    expect(aplicarBuffGolden(0, 0.9, true).bonus).toBe(0);
  });
});

describe('o item', () => {
  const base: any = { foodInventory: { [GOLDEN_GLITCHTAMA_EMOJI]: 2 }, perfectDays: 3, totalXP: 0 };
  it('nunca é vendido', () => {
    expect(SHOP_ITEMS.some((i: any) => i.emoji === GOLDEN_GLITCHTAMA_EMOJI)).toBe(false);
    expect(SPECIAL_ITEMS[GOLDEN_GLITCHTAMA_EMOJI]?.kind).toBe('golden-glitchtama');
  });
  it('usar liga a janela, consome 1 e não mexe em dias perfeitos', () => {
    const now = new Date('2026-11-13T12:00:00Z');
    const { state, refused } = applySpecialItem(base, GOLDEN_GLITCHTAMA_EMOJI, now);
    expect(refused).toBeUndefined();
    expect(state.goldenGlitchtamaUsadoEm).toBe(now.getTime());
    expect(state.foodInventory[GOLDEN_GLITCHTAMA_EMOJI]).toBe(1);
    expect(state.perfectDays).toBe(3);
  });
  it('com a janela ativa o próximo espera (recusa e não consome)', () => {
    const now = new Date('2026-11-13T12:00:00Z');
    const ativo = { ...base, goldenGlitchtamaUsadoEm: now.getTime() - 5 * DAY };
    expect(specialRefusal(ativo, GOLDEN_GLITCHTAMA_EMOJI, now)).toBe('golden-active');
    const r = applySpecialItem(ativo, GOLDEN_GLITCHTAMA_EMOJI, now);
    expect(r.refused).toBe('golden-active');
    expect(r.state.foodInventory[GOLDEN_GLITCHTAMA_EMOJI]).toBe(2);
  });
  it('depois dos 30 dias dá para usar o seguinte', () => {
    const now = new Date('2026-11-13T12:00:00Z');
    const velho = { ...base, goldenGlitchtamaUsadoEm: now.getTime() - 31 * DAY };
    expect(specialRefusal(velho, GOLDEN_GLITCHTAMA_EMOJI, now)).toBeUndefined();
  });
});

describe('compensação do bebê genérico', () => {
  it('entrega 1x (idempotente) e só quando o servidor concede', () => {
    const s = { foodInventory: {} as Record<string, number> };
    const um = aplicarBBGenerico(s, true);
    expect(um.foodInventory[GOLDEN_GLITCHTAMA_EMOJI]).toBe(1);
    expect(aplicarBBGenerico(um, true)).toBe(um);
    expect(aplicarBBGenerico(s, false)).toEqual({ foodInventory: {}, bbGenerico: true });
  });
  it('junto do comum soma 10% + 5% sobre o ganho-base, sem compor', () => {
    const comum = aplicarBuffGlitchtama(100, 0, true);
    expect(comum.ganho + aplicarBuffGolden(100, 0, true).bonus).toBe(115);
  });
});
