// Desenho do mapa 3D: WebGL2 cru, sem biblioteca. Duas passadas sobre o MESMO
// buffer de pontos (opaca com profundidade + brilho aditivo) e um quadro
// texturizado para o Soulmon. O fundo é transparente: a ilha flutua sobre a
// área de trabalho.
import { STRIDE } from './cloud';

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aCol;
layout(location=2) in float aSize;
layout(location=3) in float aKind;
layout(location=4) in float aArea;
layout(location=5) in float aPhase;
uniform mat4 uVP;
uniform float uTime, uPx, uHover, uBob, uNear, uFar, uMotion;
uniform highp int uPass;
out vec3 vCol;
void main() {
  vec3 p = aPos;
  vec3 col = aCol;
  float size = aSize;
  float glow = 0.0;
  float t = uTime * uMotion;
  p.y += uBob;
  if (aKind == 1.0) {            // água: faixas de luz descendo
    float w = fract(aPhase * 4.0 - t * 0.9);
    col *= 0.5 + 0.9 * smoothstep(0.0, 0.3, w) * (1.0 - smoothstep(0.6, 1.0, w));
    glow = 0.5;
  } else if (aKind == 2.0) {     // cristal, lava, janela
    col *= 0.9 + 0.22 * sin(t * 2.0 + aPhase * 6.2831);
    glow = 1.0;
  } else if (aKind == 3.0) {     // fumaça
    float f = fract(aPhase + t * 0.22);
    p.y += f * 0.9;
    p.x += sin(f * 5.0 + aPhase * 40.0) * 0.12 * f;
    size *= 0.4 + (1.0 - f) * 1.4;
    col *= 1.0 - f * 0.5;
  } else if (aKind == 4.0) {     // véu do portal: espiral que gira
    col *= 0.55 + 0.75 * (0.5 + 0.5 * sin(6.2831 * (aPhase * 2.0 - t * 0.45)));
    glow = 1.0;
  } else if (aKind == 5.0) {     // rocha solta
    p.y += sin(t * 0.6 + aPhase * 6.2831) * 0.12;
  }
  if (uHover > 0.0 && aArea == uHover) col = col * (1.28 + 0.1 * sin(uTime * 5.0)) + vec3(0.03, 0.07, 0.07);
  vec4 clip = uVP * vec4(p, 1.0);
  col *= mix(1.1, 0.68, smoothstep(uNear, uFar, clip.w));
  if (uPass == 1) {
    if (glow < 0.4) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 1.0; return; }
    size *= 3.4;
    col *= glow;
  }
  vCol = col;
  gl_Position = clip;
  gl_PointSize = max(1.0, size * uPx / clip.w);
}`;

const FRAG = `#version 300 es
precision mediump float;
in vec3 vCol;
uniform highp int uPass;
out vec4 o;
void main() {
  if (uPass == 0) { o = vec4(vCol, 1.0); return; }
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = pow(max(0.0, 1.0 - d), 2.0) * 0.3;
  o = vec4(vCol * a, a * 0.55);
}`;

const SPRITE_VERT = `#version 300 es
precision highp float;
layout(location=0) in vec2 aCorner;
uniform mat4 uVP;
uniform vec3 uCenter, uRight;
uniform vec2 uSize;
uniform float uFlip;
out vec2 vUv;
void main() {
  vUv = vec2(uFlip > 0.5 ? 1.0 - aCorner.x : aCorner.x, 1.0 - aCorner.y);
  vec3 p = uCenter + uRight * (aCorner.x - 0.5) * uSize.x + vec3(0.0, aCorner.y * uSize.y, 0.0);
  gl_Position = uVP * vec4(p, 1.0);
}`;

const SPRITE_FRAG = `#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uDim;
out vec4 o;
void main() {
  vec4 c = texture(uTex, vUv);
  if (c.a < 0.5) discard;
  o = vec4(c.rgb / max(c.a, 0.001) * uDim, 1.0);
}`;

type Mat4 = Float32Array;

function perspective(fovY: number, aspect: number, near: number, far: number): Mat4 {
  const f = 1 / Math.tan(fovY / 2);
  const m = new Float32Array(16);
  m[0] = f / aspect; m[5] = f; m[10] = (far + near) / (near - far); m[11] = -1; m[14] = (2 * far * near) / (near - far);
  return m;
}

function lookAt(ex: number, ey: number, ez: number, tx: number, ty: number, tz: number): { m: Mat4; right: [number, number, number] } {
  let fx = tx - ex, fy = ty - ey, fz = tz - ez;
  const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
  // right = f × up(0,1,0)
  let rx = -fz, rz = fx; const rl = Math.hypot(rx, rz); rx /= rl; rz /= rl;
  const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
  const m = new Float32Array(16);
  m[0] = rx; m[4] = 0; m[8] = rz; m[12] = -(rx * ex + rz * ez);
  m[1] = ux; m[5] = uy; m[9] = uz; m[13] = -(ux * ex + uy * ey + uz * ez);
  m[2] = -fx; m[6] = -fy; m[10] = -fz; m[14] = fx * ex + fy * ey + fz * ez;
  m[15] = 1;
  return { m, right: [rx, 0, rz] };
}

function mul(a: Mat4, b: Mat4): Mat4 {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  }
  return o;
}

function program(gl: WebGL2RenderingContext, vs: string, fs: string): WebGLProgram {
  const p = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link');
  return p;
}

export interface Camera {
  /** Giro em torno da ilha (rad). */
  yaw: number;
  /** Inclinação acima do horizonte (rad). */
  pitch: number;
  distance: number;
  /** Altura para onde a câmera olha. */
  targetY: number;
}

export interface Projected { x: number; y: number; depth: number; scale: number }

export interface SpriteDraw { x: number; y: number; z: number; height: number; flip: boolean; dim: number }

export const FOV = (30 * Math.PI) / 180;

export class MapRenderer {
  private gl: WebGL2RenderingContext;
  private points: WebGLProgram;
  private sprite: WebGLProgram;
  private vao: WebGLVertexArrayObject;
  private quad: WebGLVertexArrayObject;
  private count: number;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private su: Record<string, WebGLUniformLocation | null> = {};
  private tex: WebGLTexture | null = null;
  private texAspect = 1;
  private vp: Mat4 = new Float32Array(16);
  private right: [number, number, number] = [1, 0, 0];
  private bob = 0;
  /** Pixels do canvas por px de CSS (já contando o "grão"). */
  private ratio = 1;

  constructor(private canvas: HTMLCanvasElement, data: Float32Array) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) throw new Error('webgl2');
    this.gl = gl;
    this.points = program(gl, VERT, FRAG);
    this.sprite = program(gl, SPRITE_VERT, SPRITE_FRAG);
    for (const n of ['uVP', 'uTime', 'uPx', 'uHover', 'uBob', 'uNear', 'uFar', 'uPass', 'uMotion']) this.u[n] = gl.getUniformLocation(this.points, n);
    for (const n of ['uVP', 'uCenter', 'uRight', 'uSize', 'uFlip', 'uTex', 'uDim']) this.su[n] = gl.getUniformLocation(this.sprite, n);

    this.count = data.length / STRIDE;
    this.vao = gl.createVertexArray()!;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const B = STRIDE * 4;
    const attr = (loc: number, size: number, off: number) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, B, off * 4); };
    attr(0, 3, 0); attr(1, 3, 3); attr(2, 1, 6); attr(3, 1, 7); attr(4, 1, 8); attr(5, 1, 9);

    this.quad = gl.createVertexArray()!;
    gl.bindVertexArray(this.quad);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
  }

  /** Ajusta o canvas ao tamanho CSS; `grain` = quantos px de tela cada pixel do desenho ocupa. */
  resize(grain: number): void {
    const dpr = window.devicePixelRatio || 1;
    this.ratio = dpr / grain;
    const w = Math.max(1, Math.round(this.canvas.clientWidth * this.ratio));
    const h = Math.max(1, Math.round(this.canvas.clientHeight * this.ratio));
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
  }

  /** Arte do Soulmon (qualquer URL de imagem já validada por quem chama). */
  setSprite(url: string): void {
    const img = new Image();
    img.onload = () => {
      const gl = this.gl;
      this.tex ??= gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      // A arte tem 384 px e aparece com ~40: reduzir com mipmap evita o chuvisco do NEAREST. Ampliar segue em pixel.
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.texAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    };
    img.src = url;
  }

  /**
   * Desenha um quadro. `probe` (px de CSS) devolve o alfa do pixel sob o
   * ponteiro — é o que decide se o clique é da ilha ou do que está atrás dela.
   */
  render(cam: Camera, time: number, hover: number, motion: boolean, sprite: SpriteDraw | null, probe: { x: number; y: number } | null): number {
    const gl = this.gl;
    const { width: W, height: H } = this.canvas;
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const ex = Math.sin(cam.yaw) * cp * cam.distance, ez = Math.cos(cam.yaw) * cp * cam.distance, ey = cam.targetY + sp * cam.distance;
    const proj = perspective(FOV, W / H, 0.5, 80);
    const view = lookAt(ex, ey, ez, 0, cam.targetY, 0);
    this.vp = mul(proj, view.m);
    this.right = view.right;
    this.bob = motion ? Math.sin(time * 0.7) * 0.07 : 0;

    gl.useProgram(this.points);
    gl.uniformMatrix4fv(this.u.uVP, false, this.vp);
    gl.uniform1f(this.u.uTime, time);
    gl.uniform1f(this.u.uMotion, motion ? 1 : 0);
    gl.uniform1f(this.u.uPx, (H * proj[5]) / 2);
    gl.uniform1f(this.u.uHover, hover);
    gl.uniform1f(this.u.uBob, this.bob);
    gl.uniform1f(this.u.uNear, cam.distance - 5);
    gl.uniform1f(this.u.uFar, cam.distance + 6);
    gl.bindVertexArray(this.vao);

    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.uniform1i(this.u.uPass, 0);
    gl.drawArrays(gl.POINTS, 0, this.count);

    if (sprite && this.tex) {
      gl.useProgram(this.sprite);
      gl.uniformMatrix4fv(this.su.uVP, false, this.vp);
      gl.uniform3f(this.su.uCenter, sprite.x, sprite.y + this.bob, sprite.z);
      gl.uniform3f(this.su.uRight, this.right[0], this.right[1], this.right[2]);
      gl.uniform2f(this.su.uSize, sprite.height * this.texAspect, sprite.height);
      gl.uniform1f(this.su.uFlip, sprite.flip ? 1 : 0);
      gl.uniform1f(this.su.uDim, sprite.dim);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.uniform1i(this.su.uTex, 0);
      gl.bindVertexArray(this.quad);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.useProgram(this.points);
      gl.bindVertexArray(this.vao);
    }

    // Brilho: aditivo, testa a profundidade mas não escreve nela.
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform1i(this.u.uPass, 1);
    gl.drawArrays(gl.POINTS, 0, this.count);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);

    if (!probe) return 0;
    const px = new Uint8Array(4);
    gl.readPixels(Math.round(probe.x * this.ratio), H - 1 - Math.round(probe.y * this.ratio), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return px[3];
  }

  /** Mundo → px de CSS do canvas (com a câmera do último `render`). */
  project(x: number, y: number, z: number): Projected {
    const m = this.vp;
    const yy = y + this.bob;
    const cx = m[0] * x + m[4] * yy + m[8] * z + m[12];
    const cy = m[1] * x + m[5] * yy + m[9] * z + m[13];
    const cw = m[3] * x + m[7] * yy + m[11] * z + m[15];
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    return { x: (cx / cw * 0.5 + 0.5) * w, y: (1 - (cy / cw * 0.5 + 0.5)) * h, depth: cw, scale: (h * (1 / Math.tan(FOV / 2))) / 2 / cw };
  }

  /** Para onde (em tela) aponta o +X do mundo: decide o lado para onde o Soulmon olha. */
  get screenRight(): [number, number, number] { return this.right; }
}
