// O MAPA-MUNDO em 3D — a ilha flutuante do Mapa do app, gerada por código.
//
// Não há modelo nem textura: cada distrito é montado de primitivas amostradas
// em PONTOS (`cloud.ts`). A DISPOSIÇÃO não é inventada aqui: sai das caixas
// pintadas do Mapa do app (`MAPA_MUNDO_PINTADO`, dono `areaLotGeometry.ts`),
// então quem conhece o mapa do celular reconhece onde cada coisa fica.
//
// Função PURA e determinística (mesma semente = mesma ilha); o teste é
// `world.test.ts`.
import { AREAS, type AreaId } from '../../../../src/navigation';
import { MAPA_MUNDO_PINTADO } from '../../../../src/utils/areaLotGeometry';
import { Cloud, KIND, hex, mulberry32, type Rgb } from './cloud';

/** Índice de área no buffer: 0 = nada, 1..7 = `AREAS` na ordem, 8 = a praça do cristal. */
export const CENTER_AREA = AREAS.length + 1;
export function areaIndex(id: AreaId): number { return AREAS.indexOf(id) + 1; }

export interface Spot {
  id: AreaId;
  x: number; y: number; z: number;
  /** Raio do tampo da plataforma. */
  radius: number;
  /** Altura do ponto mais alto da construção (para o rótulo e o toque). */
  top: number;
}

export interface World {
  points: Float32Array;
  spots: Spot[];
  /** Raio que contém a ilha inteira (enquadramento da câmera). */
  extent: number;
}

/** O cristal central pintado no mapa do app, em % da imagem (centro da caixa `CRISTAL` do `MapPage`). */
const CRISTAL_PINTADO = [54, 36.5] as const;
/** Altura/largura da arte do mapa: 1% vertical vale isto em % horizontal. */
const ASPECTO = 1826 / 821;

const PLAZA_R = 1.55;
const RING = 3.75;

/** Onde cada distrito fica no mundo: o ÂNGULO vem da pintura; o raio é regular, para as pontes não se cruzarem. */
export function layoutSpots(): Spot[] {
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
// Motivos Soulmon (turquesa escuro, cristal da alma, cobre) — permitidos em
// prédios e mapas (`docs/REGRA-IDENTIDADE-SOULMON.md`).
const P = {
  stone: hex('#2f6a66'), stoneLight: hex('#3f8a83'), stoneDark: hex('#16383a'), rock: hex('#1d4447'), abyss: hex('#0a1c20'),
  copper: hex('#c9843f'), copperDark: hex('#8a5426'), gold: hex('#f2c14e'),
  crystal: hex('#5ff3e0'), crystalDeep: hex('#1fb8c9'), water: hex('#7ff5ff'),
  grass: hex('#4fae4a'), grassDark: hex('#2c7a3a'), wood: hex('#7a4a26'), woodLight: hex('#a8703c'),
  red: hex('#d8423c'), white: hex('#f3ead8'), purple: hex('#8a4fd0'), pink: hex('#e8589a'),
  lava: hex('#ff8a2a'), lavaHot: hex('#ffd24a'), soot: hex('#2a2a30'), smoke: hex('#9aa7a8'),
  ice: hex('#bfe9f5'), blue: hex('#3f7fd6'), cream: hex('#efe2c4'), sand: hex('#c9a66b'),
  portal: hex('#58f5b0'), moss: hex('#3f9a54'), flask: hex('#b46bff'), flaskGreen: hex('#8dff5a'),
};

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

// -------------------------------------------------------------- plataforma

function platform(c: Cloud, x: number, y: number, z: number, r: number, top: (t: number, ang: number) => Rgb, depth: number): void {
  c.at(x, y, z);
  c.disc(0, 0, 0, r, (t, a) => (t > 0.9 ? P.copperDark : top(t, a)));
  // Beirada de pedra em blocos + um friso de cobre.
  c.shell(0, 0, -0.32, 0, r, r, (t, a) => (t > 0.82 ? P.copper : (Math.floor(a * 7) + Math.floor(t * 3)) % 2 ? P.stone : P.stoneDark));
  c.at(x, y - 0.32, z);
  c.underside(0, 0, 0, r, depth, P.rock, P.abyss);
  // Cristais pendurados na rocha.
  const n = 2 + Math.floor(c.rng() * 3);
  for (let i = 0; i < n; i++) {
    const a = c.rng() * 6.28, rr = r * (0.2 + c.rng() * 0.45);
    c.crystal(Math.cos(a) * rr, -depth * (0.45 + c.rng() * 0.3), Math.sin(a) * rr, 0.07 + c.rng() * 0.05, 0.1, 0.32 + c.rng() * 0.25, P.crystalDeep);
  }
}

/** Ponte de pedra em arco leve, do raio `r0` da praça até a borda do distrito. */
function bridge(c: Cloud, s: Spot): void {
  const ang = Math.atan2(s.z, s.x);
  const dist = Math.hypot(s.x, s.z);
  const a = PLAZA_R - 0.05, b = dist - s.radius + 0.05;
  const w = 0.34, step = c.spacing;
  c.at(0, 0, 0, -ang);
  for (let d = a; d <= b; d += step) {
    const t = (d - a) / (b - a);
    const y = s.y * t + Math.sin(t * Math.PI) * 0.16;
    for (let u = -w; u <= w; u += step) {
      const edge = Math.abs(u) > w - step * 1.5;
      c.point(d, y + (edge ? 0.07 : 0), u, edge ? P.copperDark : (Math.floor(d * 5) % 2 ? P.stoneLight : P.stone), { normal: [0, 1, 0] });
      if (edge) c.point(d, y - 0.08, u, P.stoneDark, { normal: [0, 0, Math.sign(u)] });
    }
    // Laje de baixo, para a ponte não ser uma folha de papel vista de lado.
    for (let u = -w; u <= w; u += step * 2) c.point(d, y - 0.14, u, P.rock, { normal: [0, -1, 0] });
  }
  // Um par de cristais-lanterna no meio.
  for (const u of [-w, w]) {
    const d = (a + b) / 2;
    c.at(0, 0, 0, -ang);
    c.crystal(d, s.y * 0.5 + 0.42, u, 0.05, 0.14, 0.1, P.crystal);
    c.shell(d, u, s.y * 0.5 + 0.1, s.y * 0.5 + 0.32, 0.035, 0.035, P.copper);
  }
}

/** Cachoeira: pontos de água caindo da borda (o shader anima a queda). */
function waterfall(c: Cloud, x: number, y: number, z: number, width: number, height: number, ang: number): void {
  c.at(x, y, z, -ang);
  const n = Math.round((width * height) / (c.spacing * c.spacing) * 0.5);
  for (let i = 0; i < n; i++) {
    const t = c.rng();
    c.point(0.02 + c.rng() * 0.05, -t * height, (c.rng() - 0.5) * width, mix(P.water, P.crystalDeep, t * 0.6), { kind: KIND.water, phase: t, size: c.spacing * 1.2 });
  }
}

// ------------------------------------------------------------- os distritos
// Cada um devolve a altura do topo. Coordenadas locais: +x aponta para FORA da ilha.

function mercado(c: Cloud): number {
  // Barraca: balcão de madeira, toldo listrado, roda de cobre e caixotes.
  c.box(0, 0.22, 0, 1.0, 0.44, 0.7, (f, u, v) => (v > 0.85 ? P.woodLight : P.wood));
  for (const [px, pz] of [[-0.48, -0.33], [0.48, -0.33], [-0.48, 0.33], [0.48, 0.33]] as const) c.shell(px, pz, 0.44, 0.95, 0.035, 0.035, P.copper);
  // Toldo em duas águas, listras vermelho/creme.
  const s = c.spacing;
  for (let u = -0.6; u <= 0.6; u += s) for (let v = 0; v <= 0.5; v += s) {
    const col = Math.floor((u + 0.6) / 0.15) % 2 ? P.red : P.white;
    c.point(u, 1.18 - v * 0.45, -v, col, { normal: [0, 0.8, -0.6] });
    c.point(u, 1.18 - v * 0.45, v, col, { normal: [0, 0.8, 0.6] });
  }
  // Roda de cobre na lateral.
  for (let a = 0; a < 6.28; a += s / 0.26) {
    c.point(Math.cos(a) * 0.26, 0.6 + Math.sin(a) * 0.26, 0.39, P.copper, { normal: [0, 0, 1] });
    c.point(Math.cos(a) * 0.2, 0.6 + Math.sin(a) * 0.2, 0.39, P.copperDark, { normal: [0, 0, 1] });
  }
  for (let k = 0; k < 4; k++) for (let r = 0; r < 0.2; r += s) c.point(Math.cos(k * 0.785) * r, 0.6 + Math.sin(k * 0.785) * r, 0.39, P.copper), c.point(-Math.cos(k * 0.785) * r, 0.6 - Math.sin(k * 0.785) * r, 0.39, P.copper);
  c.box(-0.75, 0.11, 0.35, 0.22, 0.22, 0.22, P.woodLight);
  c.box(-0.78, 0.09, 0.05, 0.18, 0.18, 0.18, P.wood);
  c.sphere(-0.75, 0.3, 0.35, 0.08, P.flask, { kind: KIND.glow });
  c.sphere(0.2, 0.52, -0.2, 0.07, P.flaskGreen, { kind: KIND.glow });
  c.sphere(-0.15, 0.52, -0.2, 0.07, P.lavaHot, { kind: KIND.glow });
  c.crystal(0, 1.32, 0, 0.07, 0.2, 0.08, P.crystal);
  return 1.5;
}

function jogos(c: Cloud): number {
  // O cogumelo gigante com escorregador.
  c.shell(0, 0, 0, 0.85, 0.3, 0.22, (t, a) => (Math.floor(a * 3) % 2 ? P.cream : P.white));
  c.sphere(0, 0.8, 0, 0.78, (nx, ny, nz) => {
    const spot = Math.sin(nx * 9) * Math.sin(nz * 9 + 1) * Math.sin(ny * 7 + 2);
    return spot > 0.45 ? P.white : mix(P.pink, P.red, 0.5 - ny * 0.5);
  }, { from: -0.05, squash: 0.62 });
  c.disc(0, 0.78, 0, 0.74, P.cream, { normal: [0, -1, 0] });
  // Porta acesa.
  c.box(0.3, 0.2, 0, 0.04, 0.34, 0.2, P.lavaHot, { kind: KIND.glow });
  // Escorregador verde.
  const s = c.spacing;
  for (let t = 0; t <= 1; t += s / 0.9) for (let u = -0.11; u <= 0.11; u += s) {
    c.point(-0.3 - t * 0.55, 0.62 * (1 - t) * (1 - t) + 0.04, 0.45 + u + t * 0.2, Math.abs(u) > 0.08 ? P.grassDark : P.grass, { normal: [-0.5, 0.8, 0] });
  }
  // Cogumelinhos.
  for (const [mx, mz, r] of [[0.75, 0.45, 0.16], [0.6, -0.6, 0.13], [-0.7, -0.4, 0.18]] as const) {
    c.shell(mx, mz, 0, 0.2, 0.045, 0.035, P.cream);
    c.sphere(mx, 0.2, mz, r, P.pink, { from: 0, squash: 0.7 });
  }
  // Bandeirinhas.
  for (let t = 0; t <= 1; t += 0.1) c.point(-0.8 + t * 0.9, 0.95 - Math.sin(t * Math.PI) * 0.12, -0.75, [P.gold, P.pink, P.crystal][Math.round(t * 10) % 3], { size: c.spacing * 2 });
  return 1.45;
}

function arena(c: Cloud): number {
  // Coliseu: anel de arquibancada com ameias, areia com alvo, estandartes.
  c.shell(0, 0, 0, 0.5, 0.95, 0.88, (t, a) => {
    if (t > 0.86) return Math.floor(a * 9) % 2 ? P.stoneLight : P.stoneDark;
    return Math.abs(Math.sin(a * 4.5)) < 0.22 && t < 0.6 ? P.abyss : mix(P.stoneDark, P.stone, t);
  });
  c.shell(0, 0, 0.5, 0.12, 0.88, 0.55, (t) => (Math.floor(t * 4) % 2 ? P.stone : P.stoneLight));
  c.disc(0, 0.1, 0, 0.56, (t) => (t < 0.18 ? P.red : t < 0.36 ? P.sand : t < 0.5 ? P.red : P.sand));
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const bx = Math.cos(a) * 0.96, bz = Math.sin(a) * 0.96;
    c.box(bx, 0.28, bz, 0.05, 0.36, 0.14, P.red);
    c.crystal(Math.cos(a + 0.52) * 0.93, 0.62, Math.sin(a + 0.52) * 0.93, 0.07, 0.3, 0.08, P.crystal);
  }
  // Chifres do portão.
  c.arch(0.95, 0, 0, 0.26, 0.05, P.copper);
  return 1.0;
}

function forja(c: Cloud): number {
  // Oficina de lava: casa de pedra escura, boca de fornalha, chaminés fumando, canal de lava.
  c.box(0, 0.32, 0, 0.95, 0.64, 0.8, (f, u, v) => (v > 0.88 ? P.copperDark : (Math.floor(u * 6) + Math.floor(v * 5)) % 2 ? P.soot : P.stoneDark));
  // Telhado em degraus.
  c.box(0, 0.7, 0, 0.75, 0.12, 0.6, P.stoneDark);
  c.box(0, 0.82, 0, 0.5, 0.12, 0.4, P.soot);
  // Boca da fornalha (virada para fora).
  c.sphere(0.48, 0.26, 0, 0.2, (nx, ny) => mix(P.lava, P.lavaHot, Math.max(0, ny)), { kind: KIND.glow, from: -1, squash: 1 });
  c.arch(0.49, 0.06, 0, 0.24, 0.045, P.copper);
  // Chaminés.
  for (const [cx, cz, h] of [[-0.25, -0.2, 1.35], [0.18, 0.22, 1.15]] as const) {
    c.shell(cx, cz, 0.8, h, 0.11, 0.085, (t) => (t > 0.85 ? P.copper : P.soot));
    c.disc(cx, h, cz, 0.07, P.lava, { kind: KIND.glow });
    for (let i = 0; i < 46; i++) c.point(cx + (c.rng() - 0.5) * 0.1, h + 0.05, cz + (c.rng() - 0.5) * 0.1, P.smoke, { kind: KIND.smoke, size: c.spacing * (1.4 + c.rng()) });
  }
  // Canal de lava no chão.
  const s = c.spacing;
  for (let d = 0.5; d <= 1.2; d += s) for (let u = -0.07; u <= 0.07; u += s) c.point(d, 0.02, u + Math.sin(d * 6) * 0.06, mix(P.lava, P.lavaHot, c.rng()), { kind: KIND.glow });
  // Bigorna.
  c.box(0.1, 0.1, 0.7, 0.24, 0.1, 0.12, P.soot);
  c.box(0.1, 0.2, 0.7, 0.34, 0.08, 0.14, P.smoke);
  return 1.6;
}

function laboratorio(c: Cloud): number {
  // A árvore-laboratório: tronco torcido, copa em três massas, frascos pendurados.
  c.shell(0, 0, 0, 1.0, 0.34, 0.16, (t, a) => (Math.sin(a * 5 + t * 6) > 0.3 ? P.woodLight : P.wood));
  // Raízes.
  for (let k = 0; k < 5; k++) {
    const a = k * 1.256 + 0.3;
    for (let t = 0; t <= 1; t += 0.06) c.point(Math.cos(a) * (0.3 + t * 0.4), 0.22 * (1 - t) * (1 - t) + 0.03, Math.sin(a) * (0.3 + t * 0.4), P.wood, { size: c.spacing * (2.4 - t), normal: [0, 1, 0] });
  }
  for (const [x, y, z, r] of [[0, 1.3, 0, 0.62], [-0.45, 1.08, 0.2, 0.42], [0.42, 1.12, -0.18, 0.44], [0.1, 1.05, 0.48, 0.36]] as const) {
    c.sphere(x, y, z, r, (nx, ny) => mix(P.grassDark, P.grass, 0.5 + ny * 0.5), { squash: 0.8 });
  }
  // Porta e janelinha acesas.
  c.box(0.33, 0.2, 0, 0.04, 0.3, 0.18, P.crystal, { kind: KIND.glow });
  c.sphere(0.2, 0.62, 0.16, 0.06, P.lavaHot, { kind: KIND.glow });
  // Frascos pendurados na copa.
  for (const [x, z, col] of [[-0.55, 0.3, P.flask], [0.6, -0.1, P.flaskGreen], [0.15, 0.62, P.flask], [-0.2, -0.5, P.flaskGreen]] as const) {
    for (let y = 0.62; y < 0.9; y += c.spacing) c.point(x, y, z, P.copperDark);
    c.sphere(x, 0.55, z, 0.09, col, { kind: KIND.glow });
  }
  // Cano de cobre em volta do tronco.
  for (let t = 0; t <= 1; t += 0.012) c.point(Math.cos(t * 9) * (0.36 - t * 0.14), 0.05 + t * 0.85, Math.sin(t * 9) * (0.36 - t * 0.14), P.copper, { size: c.spacing * 1.6 });
  return 1.95;
}

function hall(c: Cloud): number {
  // A Cidadela: palácio creme de cúpulas azuis e pontas douradas, portão aceso.
  c.box(0, 0.3, 0, 0.9, 0.6, 0.7, (f, u, v) => (v > 0.88 ? P.gold : Math.abs(u - 0.5) < 0.04 || Math.abs(u - 0.2) < 0.03 || Math.abs(u - 0.8) < 0.03 ? P.ice : P.cream));
  c.box(0.46, 0.2, 0, 0.04, 0.36, 0.22, P.lavaHot, { kind: KIND.glow });
  const torre = (x: number, z: number, r: number, h: number) => {
    c.shell(x, z, 0, h, r, r * 0.92, (t) => (t > 0.9 ? P.gold : Math.abs(t - 0.6) < 0.06 ? P.ice : P.cream));
    c.sphere(x, h, z, r * 1.12, (nx, ny) => mix(P.blue, P.ice, Math.max(0, ny) * 0.6), { from: 0, squash: 1.1 });
    c.crystal(x, h + r * 1.3, z, r * 0.22, r * 0.9, 0.04, P.gold, { sides: 4 });
  };
  torre(0, 0, 0.3, 0.95);
  torre(-0.5, -0.38, 0.17, 0.7);
  torre(0.5, -0.38, 0.17, 0.7);
  torre(-0.5, 0.38, 0.17, 0.7);
  torre(0.5, 0.38, 0.17, 0.7);
  // Espelho-d'água na frente.
  c.disc(0.95, 0.02, 0, 0.22, P.water, { kind: KIND.glow });
  c.shell(0.95, 0, 0, 0.06, 0.24, 0.24, P.cream);
  return 1.6;
}

function portal(c: Cloud): number {
  // Exploração: arco de pedra com musgo e o véu do portal girando dentro.
  const s = c.spacing;
  c.arch(0, 0, 0, 0.62, 0.13, P.stone);
  // Musgo por cima do arco.
  for (let i = 0; i < 260; i++) {
    const a = 0.25 + c.rng() * 2.6;
    c.point(Math.cos(a) * 0.76, Math.sin(a) * 0.76 + 0.02, (c.rng() - 0.5) * 0.3, c.rng() > 0.5 ? P.moss : P.grassDark, { normal: [0, 1, 0] });
  }
  // O véu: espiral de pontos que o shader gira em torno do eixo Z local.
  for (let i = 0; i < 620; i++) {
    const r = Math.sqrt(c.rng()) * 0.5;
    const a = r * 9 + c.rng() * 6.28;
    c.point(Math.cos(a) * r, 0.32 + Math.sin(a) * r * 0.95, (c.rng() - 0.5) * 0.04, mix(P.portal, P.crystalDeep, r * 1.6), { kind: KIND.swirl, phase: r, size: s * 1.5 });
  }
  // Degraus e rochas com cristal.
  for (let k = 0; k < 4; k++) c.box(0, 0.03 + k * 0.0, 0.2 + k * 0.14, 0.7 - k * 0.1, 0.06, 0.12, k % 2 ? P.stoneLight : P.stone);
  for (const [x, z] of [[-0.8, 0.3], [0.78, -0.3], [-0.6, -0.6]] as const) {
    c.sphere(x, 0.08, z, 0.17, (nx, ny) => (ny > 0.5 ? P.moss : P.rock), { from: -0.3, squash: 0.8 });
    c.crystal(x, 0.3, z, 0.05, 0.22, 0.06, P.crystal);
  }
  return 1.0;
}

const BUILD: Record<AreaId, (c: Cloud) => number> = { mercado, jogos, arena, exploracao: portal, forja, laboratorio, hall };

const TAMPO: Record<AreaId, (t: number, ang: number) => Rgb> = {
  mercado: (t, a) => ((Math.floor(Math.cos(a) * t * 7) + Math.floor(Math.sin(a) * t * 7)) % 2 ? P.stone : P.stoneLight),
  jogos: (t, a) => (Math.sin(a * 5) * Math.sin(t * 9) > 0.4 ? P.pink : t > 0.7 ? P.grassDark : P.grass),
  arena: (t) => (t > 0.8 ? P.stoneDark : P.stone),
  exploracao: (t, a) => (Math.sin(a * 3 + t * 5) > 0.2 ? P.moss : P.grassDark),
  forja: (t, a) => ((Math.floor(a * 5) + Math.floor(t * 4)) % 2 ? P.soot : P.stoneDark),
  laboratorio: (t, a) => (Math.sin(a * 4 + t * 7) > 0.5 ? P.grass : P.grassDark),
  hall: (t, a) => ((Math.floor(a * 6) + Math.floor(t * 5)) % 2 ? P.cream : P.ice),
};

/** Monta a ilha inteira. `spacing` menor = mais pontos (mais fino); maior = mais granulado. */
export function buildWorld(seed = 20261227, spacing = 0.05): World {
  const c = new Cloud(mulberry32(seed), spacing);
  const spots = layoutSpots();

  // ---- a praça do cristal ------------------------------------------------
  c.area = CENTER_AREA;
  platform(c, 0, 0, 0, PLAZA_R, (t, a) => {
    if (Math.abs(t - 0.62) < 0.035 || Math.abs(t - 0.3) < 0.025) return P.crystalDeep;
    return (Math.floor(a * 6) + Math.floor(t * 6)) % 2 ? P.stone : P.stoneLight;
  }, 3.4);
  c.at(0, 0, 0);
  // Anéis de runa acesos no piso.
  for (const rr of [0.47, 0.96]) for (let a = 0; a < 6.283; a += c.spacing / rr) c.point(Math.cos(a) * rr, 0.015, Math.sin(a) * rr, P.crystal, { kind: KIND.glow, size: c.spacing * 1.1 });
  // O cristal da alma, no pedestal.
  c.cylinder(0, 0, 0, 0.16, 0.34, P.stoneDark, P.copperDark);
  c.cylinder(0, 0, 0.16, 0.28, 0.22, P.copper, P.copperDark);
  c.crystal(0, 1.05, 0, 0.3, 0.85, 0.7, P.crystal);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.26;
    c.shell(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0, 0.3, 0.07, 0.06, P.stoneDark);
    c.crystal(Math.cos(a) * 1.25, 0.46, Math.sin(a) * 1.25, 0.06, 0.2, 0.1, P.crystal);
  }
  // O cristal grande pendurado embaixo da ilha.
  c.crystal(0, -3.3, 0, 0.36, 0.5, 1.1, P.crystalDeep);

  // ---- os sete distritos ---------------------------------------------------
  for (const s of spots) {
    c.area = areaIndex(s.id);
    platform(c, s.x, s.y, s.z, s.radius, TAMPO[s.id], 1.5 + c.rng() * 0.9);
    bridge(c, s);
    // A construção olha para FORA da ilha (+x local = radial).
    c.at(s.x, s.y, s.z, -Math.atan2(s.z, s.x));
    s.top = BUILD[s.id](c);
  }

  // ---- água, rochas soltas -------------------------------------------------
  c.area = 0;
  for (const s of spots) {
    if (s.id !== 'exploracao' && s.id !== 'laboratorio' && s.id !== 'hall') continue;
    const ang = Math.atan2(s.z, s.x) + 0.9;
    waterfall(c, s.x + Math.cos(ang) * s.radius, s.y - 0.05, s.z + Math.sin(ang) * s.radius, 0.3, 2.2, ang);
  }
  waterfall(c, PLAZA_R * Math.cos(2.2), -0.05, PLAZA_R * Math.sin(2.2), 0.36, 3.0, 2.2);
  waterfall(c, PLAZA_R * Math.cos(5.3), -0.05, PLAZA_R * Math.sin(5.3), 0.3, 2.6, 5.3);
  for (let i = 0; i < 14; i++) {
    const a = c.rng() * 6.283, d = 2.2 + c.rng() * 4.2, y = -2.6 + c.rng() * 4.4;
    c.at(Math.cos(a) * d, y, Math.sin(a) * d);
    const r = 0.08 + c.rng() * 0.14;
    const ph = c.rng();
    c.sphere(0, 0, 0, r, (nx, ny) => (ny > 0.55 ? P.moss : P.rock), { kind: KIND.drift, phase: ph, squash: 0.75 });
    if (c.rng() > 0.5) c.crystal(0, r * 0.9, 0, r * 0.3, r * 1.2, 0.02, P.crystal, { kind: KIND.drift, phase: ph });
  }

  return { points: c.toFloat32(), spots, extent: RING + 1.4 };
}
