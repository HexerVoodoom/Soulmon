// NUVEM DE PONTOS — o material do mapa 3D do desktop.
//
// Tudo aqui é função PURA (sem DOM, sem WebGL, `rng` sempre por parâmetro): o
// teste em `node` importa este arquivo e o de `world.ts`. Quem desenha é
// `renderer.ts`.
//
// Um ponto = 10 floats: x y z · r g b · tamanho · tipo · área · fase.

/** Floats por ponto no buffer intercalado. */
export const STRIDE = 10;

/** O que o shader anima em cada ponto. */
export const KIND = {
  solid: 0,
  /** Cai em laço (cachoeira). */
  water: 1,
  /** Pulsa e entra na passada de brilho. */
  glow: 2,
  /** Sobe e some (fumaça). */
  smoke: 3,
  /** Gira em torno do eixo do portal. */
  swirl: 4,
  /** Flutua devagar (rochas soltas). */
  drift: 5,
} as const;
export type Kind = typeof KIND[keyof typeof KIND];

export type Rgb = readonly [number, number, number];

/** `#rrggbb` → rgb 0..1. */
export function hex(h: string): Rgb {
  const n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** PRNG determinístico (mulberry32): a mesma semente desenha a mesma ilha. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Luz fixa do mundo (de cima, da frente-esquerda), já normalizada. */
const LIGHT: Rgb = (() => {
  const v = [-0.45, 0.8, 0.4];
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l] as const;
})();

export interface PointOpts {
  size?: number;
  kind?: Kind;
  /** Normal da superfície, para a luz assada na cor. Sem ela, a cor entra crua. */
  normal?: Rgb;
  phase?: number;
}

export class Cloud {
  private data: number[] = [];
  /** Área dona dos pontos seguintes (0 = nenhuma; ver `world.ts`). */
  area = 0;
  /** Deslocamento e giro (em torno de Y) aplicados aos pontos seguintes. */
  private ox = 0; private oy = 0; private oz = 0; private cos = 1; private sin = 0;

  constructor(readonly rng: () => number, readonly spacing = 0.05) {}

  get count(): number { return this.data.length / STRIDE; }

  at(x: number, y: number, z: number, yaw = 0): this {
    this.ox = x; this.oy = y; this.oz = z;
    this.cos = Math.cos(yaw); this.sin = Math.sin(yaw);
    return this;
  }

  /** Um ponto em coordenadas LOCAIS (o `at` corrente leva ao mundo). */
  point(x: number, y: number, z: number, color: Rgb, o: PointOpts = {}): void {
    const wx = this.ox + x * this.cos + z * this.sin;
    const wz = this.oz - x * this.sin + z * this.cos;
    let shade = 1;
    if (o.normal) {
      const nx = o.normal[0] * this.cos + o.normal[2] * this.sin;
      const nz = -o.normal[0] * this.sin + o.normal[2] * this.cos;
      const d = nx * LIGHT[0] + o.normal[1] * LIGHT[1] + nz * LIGHT[2];
      shade = 0.5 + 0.5 * Math.max(0, d);
    }
    // Grão: cada ponto varia um pouco — é o que dá o aspecto granulado.
    shade *= 0.9 + this.rng() * 0.2;
    this.data.push(
      wx, this.oy + y, wz,
      Math.min(1, color[0] * shade), Math.min(1, color[1] * shade), Math.min(1, color[2] * shade),
      o.size ?? this.spacing * 1.35,
      o.kind ?? KIND.solid,
      this.area,
      o.phase ?? this.rng(),
    );
  }

  toFloat32(): Float32Array { return new Float32Array(this.data); }

  // ------------------------------------------------------------ primitivas

  /** Disco horizontal (tampo de plataforma). `color` pode variar com o raio (0..1). */
  disc(cx: number, y: number, cz: number, radius: number, color: Rgb | ((t: number, ang: number) => Rgb), o: PointOpts = {}): void {
    const s = this.spacing;
    for (let x = -radius; x <= radius; x += s) {
      for (let z = -radius; z <= radius; z += s) {
        const r = Math.hypot(x, z);
        if (r > radius) continue;
        const c = typeof color === 'function' ? color(r / radius, Math.atan2(z, x)) : color;
        this.point(cx + x + (this.rng() - 0.5) * s * 0.4, y, cz + z + (this.rng() - 0.5) * s * 0.4, c, { normal: [0, 1, 0], ...o });
      }
    }
  }

  /** Casca de cilindro (ou tronco de cone, com `r1` ≠ `r0`), de `y0` a `y1`. */
  shell(cx: number, cz: number, y0: number, y1: number, r0: number, r1: number, color: Rgb | ((t: number, ang: number) => Rgb), o: PointOpts & { arc?: [number, number] } = {}): void {
    const s = this.spacing;
    const h = y1 - y0;
    const rows = Math.max(1, Math.round(Math.abs(h) / s));
    const [a0, a1] = o.arc ?? [0, Math.PI * 2];
    for (let i = 0; i <= rows; i++) {
      const t = i / rows;
      const r = r0 + (r1 - r0) * t;
      const n = Math.max(3, Math.round(((a1 - a0) * r) / s));
      for (let j = 0; j < n; j++) {
        const ang = a0 + ((j + this.rng() * 0.5) / n) * (a1 - a0);
        const c = typeof color === 'function' ? color(t, ang) : color;
        const slope = (r0 - r1) / (Math.abs(h) || 1);
        this.point(cx + Math.cos(ang) * r, y0 + h * t, cz + Math.sin(ang) * r, c, { normal: [Math.cos(ang), slope * 0.6, Math.sin(ang)], ...o });
      }
    }
  }

  /** Cilindro fechado em cima. */
  cylinder(cx: number, cz: number, y0: number, y1: number, r: number, color: Rgb, top: Rgb = color, o: PointOpts = {}): void {
    this.shell(cx, cz, y0, y1, r, r, color, o);
    this.disc(cx, y1, cz, r, top, o);
  }

  /** Caixa (5 faces: sem o fundo). */
  box(cx: number, cy: number, cz: number, w: number, h: number, d: number, color: Rgb | ((face: number, u: number, v: number) => Rgb), o: PointOpts = {}): void {
    const s = this.spacing;
    const col = (f: number, u: number, v: number) => (typeof color === 'function' ? color(f, u, v) : color);
    const x0 = cx - w / 2, y0 = cy - h / 2, z0 = cz - d / 2;
    for (let u = 0; u <= w; u += s) for (let v = 0; v <= h; v += s) {
      this.point(x0 + u, y0 + v, z0, col(0, u / w, v / h), { normal: [0, 0, -1], ...o });
      this.point(x0 + u, y0 + v, z0 + d, col(1, u / w, v / h), { normal: [0, 0, 1], ...o });
    }
    for (let u = 0; u <= d; u += s) for (let v = 0; v <= h; v += s) {
      this.point(x0, y0 + v, z0 + u, col(2, u / d, v / h), { normal: [-1, 0, 0], ...o });
      this.point(x0 + w, y0 + v, z0 + u, col(3, u / d, v / h), { normal: [1, 0, 0], ...o });
    }
    for (let u = 0; u <= w; u += s) for (let v = 0; v <= d; v += s) {
      this.point(x0 + u, y0 + h, z0 + v, col(4, u / w, v / d), { normal: [0, 1, 0], ...o });
    }
  }

  /** Esfera (ou calota: `from`/`to` em latitude, −1 = polo sul, 1 = polo norte). */
  sphere(cx: number, cy: number, cz: number, r: number, color: Rgb | ((nx: number, ny: number, nz: number) => Rgb), o: PointOpts & { from?: number; to?: number; squash?: number } = {}): void {
    const area = 4 * Math.PI * r * r;
    const n = Math.max(12, Math.round(area / (this.spacing * this.spacing)));
    const from = o.from ?? -1, to = o.to ?? 1, squash = o.squash ?? 1;
    for (let i = 0; i < n; i++) {
      // Espiral de Fibonacci: cobertura uniforme sem costura.
      const ny = 1 - (2 * (i + 0.5)) / n;
      if (ny < from || ny > to) continue;
      const rad = Math.sqrt(1 - ny * ny);
      const ang = i * 2.399963229728653;
      const nx = Math.cos(ang) * rad, nz = Math.sin(ang) * rad;
      const c = typeof color === 'function' ? color(nx, ny, nz) : color;
      this.point(cx + nx * r, cy + ny * r * squash, cz + nz * r, c, { normal: [nx, ny, nz], ...o });
    }
  }

  /** Cristal: duas pirâmides de `sides` lados unidas pela cintura. */
  crystal(cx: number, cy: number, cz: number, r: number, up: number, down: number, color: Rgb, o: PointOpts & { sides?: number } = {}): void {
    const sides = o.sides ?? 6;
    const s = this.spacing * 0.8;
    for (const [h, dir] of [[up, 1], [down, -1]] as const) {
      const rows = Math.max(2, Math.round(h / s));
      for (let i = 0; i <= rows; i++) {
        const t = i / rows;
        const rr = r * (1 - t);
        const per = Math.max(sides, Math.round((2 * Math.PI * rr) / s));
        for (let j = 0; j < per; j++) {
          const a = (j / per) * Math.PI * 2;
          // Facetado: o raio acompanha o polígono, não o círculo.
          const seg = (Math.PI * 2) / sides;
          const local = ((a % seg) + seg) % seg - seg / 2;
          const rf = (rr * Math.cos(seg / 2)) / Math.cos(local);
          const face = Math.floor(a / seg);
          const fa = (face + 0.5) * seg;
          this.point(cx + Math.cos(a) * rf, cy + dir * h * t, cz + Math.sin(a) * rf, color, { normal: [Math.cos(fa), dir * 0.35, Math.sin(fa)], kind: KIND.glow, ...o });
        }
      }
    }
  }

  /** Arco vertical (meio toro) no plano XY local, espessura `tube`. */
  arch(cx: number, y: number, cz: number, radius: number, tube: number, color: Rgb, o: PointOpts = {}): void {
    const s = this.spacing;
    const n = Math.round((Math.PI * radius) / s);
    const m = Math.max(5, Math.round((2 * Math.PI * tube) / s));
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI;
      for (let j = 0; j < m; j++) {
        const b = (j / m) * Math.PI * 2;
        const rr = radius + Math.cos(b) * tube;
        this.point(cx + Math.cos(a) * rr, y + Math.sin(a) * rr, cz + Math.sin(b) * tube, color, { normal: [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)], ...o });
      }
    }
  }

  /**
   * Rocha pendurada sob uma plataforma: um cone irregular que afina para
   * baixo, com estalactites — o "fundo" de toda ilha flutuante.
   */
  underside(cx: number, y: number, cz: number, radius: number, depth: number, color: Rgb, dark: Rgb): void {
    const s = this.spacing * 1.15;
    const lobes = 5 + Math.floor(this.rng() * 4);
    const ph = this.rng() * 6.28;
    const rows = Math.round(depth / s);
    for (let i = 0; i <= rows; i++) {
      const t = i / rows;
      const base = radius * Math.pow(1 - t, 0.75);
      const n = Math.max(4, Math.round((2 * Math.PI * base) / s));
      for (let j = 0; j < n; j++) {
        const a = (j / n) * Math.PI * 2 + this.rng() * 0.05;
        const wob = 1 + 0.16 * Math.sin(a * lobes + ph + t * 3) + 0.08 * Math.sin(a * 11 + t * 9);
        const r = base * wob;
        const c: Rgb = [color[0] + (dark[0] - color[0]) * t, color[1] + (dark[1] - color[1]) * t, color[2] + (dark[2] - color[2]) * t];
        this.point(cx + Math.cos(a) * r, y - depth * t - this.rng() * s, cz + Math.sin(a) * r, c, { normal: [Math.cos(a), -0.5, Math.sin(a)], size: s * 1.4 });
      }
    }
  }
}
