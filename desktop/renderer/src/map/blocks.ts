// BLOCOS — o material PROVISÓRIO do mapa 3D do desktop.
//
// Decisão do dono (27/12/2026): por enquanto o mapa é feito só de blocos grandes que marcam onde cada coisa fica; os modelos 3D
// definitivos vêm depois e entram no lugar deles (`world.ts`). Função PURA: sem DOM e sem WebGL.

export type Rgb = readonly [number, number, number];

/** Floats por vértice: x y z · r g b · brilho · dono. */
export const STRIDE = 8;

/** `#rrggbb` → rgb 0..1. */
export function hex(h: string): Rgb {
  const n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export interface Block {
  /** Centro da BASE. */
  x: number; y: number; z: number;
  w: number; h: number; d: number;
  color: Rgb;
  /** Giro em torno do eixo vertical (rad). */
  yaw?: number;
  /** Escala da face de cima e da de baixo: 1 = caixa, 0 = ponta (telhado, cristal, rocha pendurada). */
  top?: number; bottom?: number;
  /** Aceso: ignora a luz e pulsa. */
  glow?: boolean;
  /** Quem acende junto quando o ponteiro passa (0 = ninguém). */
  owner?: number;
}

const LIGHT: Rgb = [-0.45, 0.8, 0.4]; // norma ≈ 1

/** Blocos → triângulos soltos, com a luz de cada face já na cor. */
export function meshOf(blocks: readonly Block[]): Float32Array {
  const out: number[] = [];
  for (const b of blocks) {
    const cos = Math.cos(b.yaw ?? 0), sin = Math.sin(b.yaw ?? 0);
    const canto = (sx: number, sz: number, cima: boolean): Rgb => {
      const k = (cima ? b.top : b.bottom) ?? 1;
      const lx = (sx * b.w * k) / 2, lz = (sz * b.d * k) / 2;
      return [b.x + lx * cos + lz * sin, b.y + (cima ? b.h : 0), b.z - lx * sin + lz * cos];
    };
    const face = (a: Rgb, c: Rgb, d: Rgb, e: Rgb, n: Rgb) => {
      const nx = n[0] * cos + n[2] * sin, nz = -n[0] * sin + n[2] * cos;
      const luz = b.glow ? 1 : 0.42 + 0.62 * Math.max(0, nx * LIGHT[0] + n[1] * LIGHT[1] + nz * LIGHT[2]);
      for (const v of [a, c, d, a, d, e]) {
        out.push(v[0], v[1], v[2], Math.min(1, b.color[0] * luz), Math.min(1, b.color[1] * luz), Math.min(1, b.color[2] * luz), b.glow ? 1 : 0, b.owner ?? 0);
      }
    };
    const [A, B, C, D] = [canto(-1, -1, false), canto(1, -1, false), canto(1, 1, false), canto(-1, 1, false)];
    const [E, F, G, H] = [canto(-1, -1, true), canto(1, -1, true), canto(1, 1, true), canto(-1, 1, true)];
    // Face inclinada para cima (telhado) pega mais luz; para baixo (rocha), menos.
    const ny = ((b.bottom ?? 1) - (b.top ?? 1)) * 0.6;
    face(E, H, G, F, [0, 1, 0]);
    face(A, B, C, D, [0, -1, 0]);
    face(A, E, F, B, [0, ny, -1]);
    face(C, G, H, D, [0, ny, 1]);
    face(D, H, E, A, [-1, ny, 0]);
    face(B, F, G, C, [1, ny, 0]);
  }
  return new Float32Array(out);
}
