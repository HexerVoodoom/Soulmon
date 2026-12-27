// O mapa 3D é gerado por código: estes testes travam que a geração é determinística, que cada
// distrito do app existe na ilha e que o volume de pontos cabe num PC modesto.
import { describe, expect, it } from 'vitest';
import { AREAS } from '../../../../src/navigation';
import { STRIDE, KIND } from './cloud';
import { buildWorld, layoutSpots, areaIndex, CENTER_AREA } from './world';

describe('mapa 3D: mundo em nuvem de pontos', () => {
  const world = buildWorld();
  const n = world.points.length / STRIDE;

  it('a mesma semente desenha a mesma ilha, e outra semente, outra', () => {
    expect(buildWorld().points).toEqual(world.points);
    expect(buildWorld(7).points).not.toEqual(world.points);
  });

  it('todo número do buffer é finito (NaN no buffer some com a ilha inteira)', () => {
    expect(world.points.length % STRIDE).toBe(0);
    expect(world.points.every(Number.isFinite)).toBe(true);
  });

  it('cabe no orçamento de pontos', () => {
    expect(n).toBeGreaterThan(60_000);
    expect(n).toBeLessThan(400_000);
  });

  it('as sete áreas do app e a praça do cristal têm pontos próprios', () => {
    const porArea = new Map<number, number>();
    for (let i = 0; i < n; i++) porArea.set(world.points[i * STRIDE + 8], (porArea.get(world.points[i * STRIDE + 8]) ?? 0) + 1);
    for (const id of AREAS) expect(porArea.get(areaIndex(id)) ?? 0, id).toBeGreaterThan(3000);
    expect(porArea.get(CENTER_AREA) ?? 0).toBeGreaterThan(3000);
  });

  it('só usa tipos de ponto que o shader conhece, e cores em 0..1', () => {
    const tipos = new Set<number>(Object.values(KIND));
    for (let i = 0; i < n; i++) {
      const o = i * STRIDE;
      expect(tipos.has(world.points[o + 7])).toBe(true);
      for (let k = 3; k < 6; k++) { expect(world.points[o + k]).toBeGreaterThanOrEqual(0); expect(world.points[o + k]).toBeLessThanOrEqual(1); }
    }
  });

  it('a disposição segue a pintura do Mapa do app e nenhum distrito encosta no vizinho', () => {
    const spots = layoutSpots();
    expect(spots.map(s => s.id)).toEqual([...AREAS]);
    const by = Object.fromEntries(spots.map(s => [s.id, s]));
    // No mapa pintado: Mercado à esquerda e em cima, Jogos à direita e em cima, Laboratório embaixo.
    expect(by.mercado.x).toBeLessThan(0); expect(by.mercado.z).toBeLessThan(0);
    expect(by.jogos.x).toBeGreaterThan(0); expect(by.jogos.z).toBeLessThan(0);
    expect(by.laboratorio.z).toBeGreaterThan(0);
    expect(by.exploracao.x).toBeLessThan(0); expect(by.arena.x).toBeGreaterThan(0);
    for (const a of spots) for (const b of spots) {
      if (a === b) continue;
      expect(Math.hypot(a.x - b.x, a.z - b.z), `${a.id} × ${b.id}`).toBeGreaterThan(a.radius + b.radius);
    }
  });

  it('toda construção tem altura (o rótulo e o toque usam o topo)', () => {
    for (const s of world.spots) expect(s.top, s.id).toBeGreaterThan(0.5);
  });
});
