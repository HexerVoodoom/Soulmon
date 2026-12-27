// Os mapas 3D são blocos gerados por código: estes testes travam que cada distrito e cada prédio do app tem seu lugar, clicável e
// sem encostar no vizinho.
import { describe, expect, it } from 'vitest';
import { AREAS } from '../../../../src/navigation';
import { MAPA_LOTES } from '../../../../src/utils/desktopNav';
import { STRIDE, meshOf } from './blocks';
import { buildWorld, buildDistrict, type World } from './world';

const mapas: Array<[string, World, readonly string[]]> = [
  ['ilha principal', buildWorld(), AREAS],
  ...AREAS.map((a): [string, World, readonly string[]] => [a, buildDistrict(a), MAPA_LOTES[a]]),
];

describe.each(mapas)('mapa 3D: %s', (_nome, w, ids) => {
  it('tem um lugar por item da lista do app, na mesma ordem, com altura para o rótulo', () => {
    expect(w.spots.map(s => s.id)).toEqual([...ids]);
    for (const s of w.spots) expect(s.top, s.id).toBeGreaterThan(0.5);
  });

  it('nenhum lugar encosta no outro', () => {
    for (const a of w.spots) for (const b of w.spots) {
      if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z), `${a.id} × ${b.id}`).toBeGreaterThan(a.radius + b.radius);
    }
  });

  it('a malha é finita, em triângulos, com cor em 0..1 e blocos próprios para cada lugar (o destaque do ponteiro)', () => {
    expect(w.mesh.length % (STRIDE * 3)).toBe(0);
    expect(w.mesh.every(Number.isFinite)).toBe(true);
    const donos = new Set<number>();
    for (let i = 0; i < w.mesh.length; i += STRIDE) {
      donos.add(w.mesh[i + 7]);
      for (let k = 3; k < 6; k++) { expect(w.mesh[i + k]).toBeGreaterThanOrEqual(0); expect(w.mesh[i + k]).toBeLessThanOrEqual(1); }
    }
    w.spots.forEach((s, i) => expect(donos.has(i + 1), s.id).toBe(true));
  });

  it('cabe no raio que a câmera enquadra', () => {
    for (const s of w.spots) expect(Math.hypot(s.x, s.z), s.id).toBeLessThan(w.extent + 0.01);
  });
});

it('a ilha segue a pintura do Mapa do app: Mercado e Jogos em cima, Laboratório embaixo', () => {
  const by = Object.fromEntries(buildWorld().spots.map(s => [s.id, s]));
  expect(by.mercado.x).toBeLessThan(0); expect(by.mercado.z).toBeLessThan(0);
  expect(by.jogos.x).toBeGreaterThan(0); expect(by.jogos.z).toBeLessThan(0);
  expect(by.laboratorio.z).toBeGreaterThan(0);
  expect(by.exploracao.x).toBeLessThan(0); expect(by.arena.x).toBeGreaterThan(0);
});

it('um bloco vira 6 faces de 2 triângulos', () => {
  expect(meshOf([{ x: 0, y: 0, z: 0, w: 1, h: 1, d: 1, color: [1, 1, 1] }]).length).toBe(6 * 2 * 3 * STRIDE);
});
