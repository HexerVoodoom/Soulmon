/** SPEC-v5 §2: meta por nível no catálogo estático. */
import { describe, it, expect } from 'vitest';
import { ACTIVITY_CATALOG } from './activityCatalog';
import { textoMetaNivel } from '../utils/habitoNivel';

describe('meta por nível', () => {
  const comMeta = ACTIVITY_CATALOG.filter(i => i.levels.some(l => l.meta));

  it('14 itens têm meta, nos 3 níveis, mesmo tipo e sem descer', () => {
    expect(comMeta.length).toBe(14);
    for (const i of comMeta) {
      const m = i.levels.map(l => l.meta!);
      expect(m.length, i.id).toBe(3);
      expect(new Set(m.map(x => x.tipo)).size, i.id).toBe(1);
      expect(m[0].valor <= m[1].valor && m[1].valor <= m[2].valor, i.id).toBe(true);
      if (m[0].tipo === 'qtd') expect(m.every(x => x.unidade), i.id).toBe(true);
    }
  });

  it('caminhar = 3.000 / 5.000 / 7.000 passos', () => {
    const c = ACTIVITY_CATALOG.find(i => i.id === 'corpo-caminhar')!;
    expect(c.levels.map(l => l.meta?.valor)).toEqual([3000, 5000, 7000]);
  });

  it('texto da linha', () => {
    expect(textoMetaNivel(2, { tipo: 'passos', valor: 5000 }, true)).toBe('LV2 · 5.000 passos');
    expect(textoMetaNivel(2, { tipo: 'passos', valor: 5000 }, false)).toBe('LV2 · 5,000 steps');
    expect(textoMetaNivel(3, { tipo: 'qtd', valor: 6, unidade: { pt: 'copos', en: 'glasses' } }, true)).toBe('LV3 · 6 copos');
    expect(textoMetaNivel(2, undefined, true)).toBe('LV2');
  });
});
