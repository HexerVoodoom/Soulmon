// OS MAPAS em 3D do desktop: a ilha principal e o mapa interno de cada distrito.
//
// Tudo são BLOCOS GRANDES provisórios (`blocks.ts`): marcam posição, tamanho e cor de cada lugar até os modelos 3D definitivos
// entrarem. O ponto de troca é `DISTRITO` (a construção de cada área na ilha) e `predio` (a de cada prédio no mapa interno).
// A DISPOSIÇÃO não é inventada aqui: sai das caixas pintadas dos mapas do app (`MAPA_MUNDO_PINTADO` e `LOT_PINTADO`, dono
// `areaLotGeometry.ts`). Função pura; o teste é `world.test.ts`.
import { AREAS, type AreaId } from '../../../../src/navigation';
import { MAPA_MUNDO_PINTADO, LOT_PINTADO } from '../../../../src/utils/areaLotGeometry';
import { MAPA_LOTES } from '../../../../src/utils/desktopNav';
import { hex, meshOf, type Block, type Rgb } from './blocks';

/** Dono dos blocos que acendem com o ponteiro no Soulmon (a praça). Os lugares são 1..n, na ordem de `spots`. */
export const PLAZA_OWNER = 99;

export interface Spot<Id extends string = string> {
  id: Id;
  x: number; y: number; z: number;
  radius: number;
  /** Altura da construção (rótulo e toque). */
  top: number;
}

export interface World<Id extends string = string> {
  mesh: Float32Array;
  spots: Spot<Id>[];
  /** Raio que contém o mapa inteiro (enquadramento da câmera). */
  extent: number;
  /** O círculo por onde o Soulmon anda. */
  walk: { x: number; z: number; r: number };
}

/** O cristal central pintado no mapa do app, em % da imagem (centro da caixa `CRISTAL` do `MapPage`). */
const CRISTAL_PINTADO = [54, 36.5] as const;
/** Altura/largura da arte do mapa: 1% vertical vale isto em % horizontal. */
const ASPECTO = 1826 / 821;

const PLAZA_R = 1.55;
const RING = 3.75;

/** Onde cada distrito fica no mundo: o ÂNGULO vem da pintura; o raio é regular, para as pontes não se cruzarem. */
export function layoutSpots(): Spot<AreaId>[] {
  const alturas: Record<AreaId, number> = { mercado: 0.35, jogos: 0.5, exploracao: 0.15, arena: 0.1, forja: -0.25, hall: -0.1, laboratorio: -0.45 };
  const raios: Record<AreaId, number> = { mercado: 1.25, jogos: 1.15, exploracao: 1.15, arena: 1.2, forja: 1.25, hall: 1.25, laboratorio: 1.3 };
  const angs = AREAS.map(id => {
    const b = MAPA_MUNDO_PINTADO[id];
    const dx = (b[0] + b[2]) / 2 - CRISTAL_PINTADO[0];
    const dz = ((b[1] + b[3]) / 2 - CRISTAL_PINTADO[1]) * ASPECTO;
    return Math.atan2(dz, dx);
  });
  // Vizinhos apertados na pintura (Forja e Laboratório) se afastam até as plataformas não se tocarem.
  const ordem = AREAS.map((_, i) => i).sort((i, j) => angs[i] - angs[j]);
  for (let passo = 0; passo < 80; passo++) {
    for (let k = 0; k < ordem.length; k++) {
      const i = ordem[k], j = ordem[(k + 1) % ordem.length];
      const gap = (angs[j] - angs[i] + Math.PI * 4) % (Math.PI * 2);
      const need = 2 * Math.asin((raios[AREAS[i]] + raios[AREAS[j]] + 0.3) / (2 * RING));
      if (gap < need) { angs[i] -= (need - gap) / 2; angs[j] += (need - gap) / 2; }
    }
  }
  return AREAS.map((id, i) => ({ id, x: Math.cos(angs[i]) * RING, y: alturas[id], z: Math.sin(angs[i]) * RING, radius: raios[id], top: 0 }));
}

// ------------------------------------------------------------------ paleta
const P = {
  stone: hex('#3f8a83'), stoneDark: hex('#24565a'), rock: hex('#1d4447'), copper: hex('#c9843f'), crystal: hex('#5ff3e0'),
  grass: hex('#4fae4a'), grassDark: hex('#2c7a3a'), wood: hex('#8a5a30'), red: hex('#d8423c'), white: hex('#f3ead8'),
  pink: hex('#e8589a'), lava: hex('#ff8a2a'), soot: hex('#3a3a44'), blue: hex('#3f7fd6'), cream: hex('#efe2c4'), sand: hex('#d9b878'),
  moss: hex('#3f9a54'), portal: hex('#58f5b0'),
};

/** Cor do tampo, da parede e do telhado de cada distrito — as mesmas na ilha e no mapa interno. */
const COR: Record<AreaId, { chao: Rgb; parede: Rgb; telhado: Rgb }> = {
  mercado: { chao: P.stone, parede: P.wood, telhado: P.red },
  jogos: { chao: P.grass, parede: P.white, telhado: P.pink },
  arena: { chao: P.sand, parede: P.stone, telhado: P.red },
  exploracao: { chao: P.moss, parede: P.stoneDark, telhado: P.portal },
  forja: { chao: P.soot, parede: P.stoneDark, telhado: P.lava },
  laboratorio: { chao: P.grass, parede: P.wood, telhado: P.grassDark },
  hall: { chao: P.cream, parede: P.white, telhado: P.blue },
};

/** Uma ilha: tampo, friso de cobre e a rocha que afina para baixo. */
function ilha(x: number, y: number, z: number, w: number, d: number, yaw: number, chao: Rgb, owner: number, fundo: number): Block[] {
  return [
    { x, y: y - 0.16, z, w, h: 0.16, d, yaw, color: chao, owner },
    { x, y: y - 0.4, z, w: w * 1.04, h: 0.24, d: d * 1.04, yaw, color: P.copper, owner },
    { x, y: y - 0.4 - fundo, z, w, h: fundo, d, yaw, bottom: 0.25, color: P.rock, owner },
  ];
}

/** Cristal: duas pontas unidas pela cintura. */
function cristal(x: number, y: number, z: number, w: number, h: number, owner = 0): Block[] {
  return [
    { x, y, z, w, h: h * 0.35, d: w, yaw: 0.78, bottom: 0, color: P.crystal, glow: true, owner },
    { x, y: y + h * 0.35, z, w, h: h * 0.65, d: w, yaw: 0.78, top: 0, color: P.crystal, glow: true, owner },
  ];
}

type Local = Omit<Block, 'yaw' | 'owner'>;
/** A construção de cada distrito na ilha principal, em blocos locais (+x aponta para fora da ilha). */
const DISTRITO: Record<AreaId, Local[]> = {
  mercado: [
    { x: 0, y: 0, z: 0, w: 1.0, h: 0.7, d: 1.2, color: P.wood },
    { x: 0, y: 0.7, z: 0, w: 1.35, h: 0.5, d: 1.5, top: 0.35, color: P.red },
  ],
  jogos: [
    { x: 0, y: 0, z: 0, w: 0.6, h: 0.65, d: 0.6, color: P.white },
    { x: 0, y: 0.65, z: 0, w: 1.45, h: 0.6, d: 1.45, top: 0.5, color: P.pink },
  ],
  arena: [
    { x: 0, y: 0, z: 0, w: 1.6, h: 0.6, d: 1.6, color: P.stone },
    { x: 0, y: 0.6, z: 0, w: 1.1, h: 0.04, d: 1.1, color: P.sand },
    { x: 0, y: 0.64, z: 0, w: 0.4, h: 0.04, d: 0.4, color: P.red },
  ],
  exploracao: [
    { x: 0, y: 0, z: -0.55, w: 0.4, h: 1.0, d: 0.4, color: P.stoneDark },
    { x: 0, y: 0, z: 0.55, w: 0.4, h: 1.0, d: 0.4, color: P.stoneDark },
    { x: 0, y: 1.0, z: 0, w: 0.45, h: 0.32, d: 1.55, color: P.moss },
    { x: 0, y: 0, z: 0, w: 0.12, h: 1.0, d: 0.7, color: P.portal, glow: true },
  ],
  forja: [
    { x: 0, y: 0, z: 0, w: 1.2, h: 0.8, d: 1.2, color: P.stoneDark },
    { x: -0.3, y: 0.8, z: -0.3, w: 0.35, h: 0.7, d: 0.35, color: P.soot },
    { x: 0.6, y: 0, z: 0, w: 0.12, h: 0.5, d: 0.5, color: P.lava, glow: true },
  ],
  laboratorio: [
    { x: 0, y: 0, z: 0, w: 0.5, h: 0.8, d: 0.5, color: P.wood },
    { x: 0, y: 0.8, z: 0, w: 1.4, h: 0.9, d: 1.4, top: 0.6, color: P.grassDark },
  ],
  hall: [
    { x: 0, y: 0, z: 0, w: 1.3, h: 0.7, d: 1.3, color: P.cream },
    { x: 0, y: 0.7, z: 0, w: 0.75, h: 0.4, d: 0.75, color: P.white },
    { x: 0, y: 1.1, z: 0, w: 0.85, h: 0.6, d: 0.85, top: 0, color: P.blue },
  ],
};

const topo = (bs: readonly { y: number; h: number }[]) => Math.max(...bs.map(b => b.y + b.h));

/** A ilha principal: a praça do cristal e os sete distritos. */
export function buildWorld(): World<AreaId> {
  const spots = layoutSpots();
  const blocks: Block[] = [
    ...ilha(0, 0, 0, PLAZA_R * 1.7, PLAZA_R * 1.7, 0, P.stone, PLAZA_OWNER, 2.4),
    { x: 0, y: 0, z: 0, w: 0.7, h: 0.3, d: 0.7, color: P.copper, owner: PLAZA_OWNER },
    ...cristal(0, 0.3, 0, 0.75, 1.7, PLAZA_OWNER),
  ];
  spots.forEach((s, i) => {
    const owner = i + 1;
    const ang = Math.atan2(s.z, s.x), yaw = -ang;
    const dist = Math.hypot(s.x, s.z);
    blocks.push(...ilha(s.x, s.y, s.z, s.radius * 1.65, s.radius * 1.65, yaw, COR[s.id].chao, owner, 1.3));
    // Ponte: uma laje da praça até a borda do distrito.
    const a = PLAZA_R * 0.7, b = dist - s.radius * 0.8, m = (a + b) / 2;
    blocks.push({ x: Math.cos(ang) * m, y: Math.min(0, s.y) - 0.2, z: Math.sin(ang) * m, w: b - a, h: 0.16 + Math.abs(s.y) * 0.5, d: 0.55, yaw, color: P.stoneDark });
    for (const l of DISTRITO[s.id]) {
      blocks.push({ ...l, x: s.x + l.x * Math.cos(yaw) + l.z * Math.sin(yaw), y: s.y + l.y, z: s.z - l.x * Math.sin(yaw) + l.z * Math.cos(yaw), yaw, owner });
    }
    s.top = topo(DISTRITO[s.id]);
  });
  return { mesh: meshOf(blocks), spots, extent: RING + 1.4, walk: { x: 0, z: 0, r: 0.95 } };
}

// ------------------------------------------------------- os mapas internos

/** Um prédio provisório: corpo e telhado, na cor do distrito. A altura alterna para vizinhos não virarem um muro. */
function predio(area: AreaId, i: number, s: Spot, owner: number): Block[] {
  const { parede, telhado } = COR[area];
  const w = s.radius * 1.35, h = 0.8 + (i % 3) * 0.28;
  return [
    { x: s.x, y: 0, z: s.z, w: w * 1.2, h: 0.1, d: w * 1.2, color: P.copper, owner },
    { x: s.x, y: 0.1, z: s.z, w, h, d: w, color: parede, owner },
    { x: s.x, y: 0.1 + h, z: s.z, w: w * 1.15, h: 0.55, d: w * 1.15, top: 0.3, color: telhado, owner },
  ];
}

/** Unidades do mundo por 1% da largura da arte do mapa. */
const ESCALA = 0.05;

/** Onde cada prédio fica no mapa interno: o centro da caixa pintada, com vizinhos apertados afastados até não se tocarem. */
export function layoutLots(area: AreaId): Spot[] {
  const spots = MAPA_LOTES[area].map((id): Spot => {
    const b = LOT_PINTADO[`${area}:${id}`];
    return {
      id, y: 0, top: 0,
      x: ((b[0] + b[2]) / 2 - 50) * ESCALA,
      // A arte é um retrato comprido (9:20); a ilha é mais quadrada.
      z: ((b[1] + b[3]) / 2) * ESCALA * ASPECTO * 0.6,
      radius: Math.min(1.15, Math.max(0.8, ((b[2] - b[0]) * ESCALA) / 2)),
    };
  });
  for (let passo = 0; passo < 200; passo++) {
    for (let i = 0; i < spots.length; i++) for (let j = i + 1; j < spots.length; j++) {
      const a = spots[i], b = spots[j];
      const dx = b.x - a.x, dz = b.z - a.z, dist = Math.hypot(dx, dz) || 1e-6;
      const falta = a.radius + b.radius + 0.35 - dist;
      if (falta <= 0) continue;
      a.x -= (dx / dist) * falta / 2; a.z -= (dz / dist) * falta / 2;
      b.x += (dx / dist) * falta / 2; b.z += (dz / dist) * falta / 2;
    }
  }
  return spots;
}

/** O mapa interno de um distrito: uma ilha só, com um bloco por prédio e uma faixa livre na frente para o Soulmon. */
export function buildDistrict(area: AreaId): World {
  const spots = layoutLots(area);
  const lado = (f: (s: Spot) => number) => [Math.min(...spots.map(s => f(s) - s.radius)), Math.max(...spots.map(s => f(s) + s.radius))];
  const [x0, x1] = lado(s => s.x), [z0, z1] = lado(s => s.z);
  const FRENTE = 1.1, MARGEM = 0.3;
  const w = x1 - x0 + MARGEM * 2, d = z1 - z0 + FRENTE + MARGEM * 2;
  const cx = (x0 + x1) / 2, cz = (z0 + z1 + FRENTE) / 2;
  for (const s of spots) { s.x -= cx; s.z -= cz; }
  const blocks = ilha(0, 0, 0, w, d, 0, COR[area].chao, 0, 1.8);
  for (const sx of [-1, 1]) blocks.push(...cristal(sx * (w / 2 - 0.3), 0, d / 2 - 0.3, 0.3, 0.8));
  spots.forEach((s, i) => {
    const bs = predio(area, i, s, i + 1);
    s.top = topo(bs);
    blocks.push(...bs);
  });
  return { mesh: meshOf(blocks), spots, extent: Math.hypot(w, d) / 2, walk: { x: 0, z: d / 2 - FRENTE / 2 - 0.1, r: 0.35 } };
}
