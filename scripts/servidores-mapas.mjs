// Fundos do mapa e das áreas da Cotton Candy: parte SEMPRE dos mestres (fora do repo), dá contraste e iguala luz e saturação dos 9 entre si.
// Só ajuste de tom (sem gerar arte), mesma medida e geometria do original. Rodar de novo dá os mesmos bytes. Uso: node scripts/servidores-mapas.mjs [pasta dos mestres] [saída]
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const MESTRES = process.argv[2] ?? 'E:/Soulmon-assets/cotton-candy-mapa';
const SAIDA = process.argv[3] ?? 'src/assets/servidores/cotton-candy/mapa';
const FUNDOS = ['mapa', 'mercado', 'arena', 'exploracao', 'forja', 'hall', 'jogos', 'laboratorio', 'guilda'];
const PONTOS = [0.02, 0.1, 0.25, 0.5, 0.75, 0.9];
/** Luz alvo da ESTRUTURA (prédio, pedra, caminho) em cada percentil, e a saturação média. O céu fica fora da medida. */
const ALVO = [0.15, 0.24, 0.35, 0.49, 0.65, 0.77], SATURACAO = 0.32;
const LOCAL = 0.25; // contraste local: quanto o detalhe se afasta da média da vizinhança
const TETO_BYTES = 395 * 1024;

const luz = (d, i) => (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255;
const sat = (d, i) => (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255;
const AMEIXA = [0.42, 0.17, 0.29], TINTA = 0.3; // a sombra puxa para o ameixa da skin em vez do preto
/** 1 = estrutura, 0 = céu e nuvem (claros e pouco saturados). A Forja é uma caverna: não tem céu, então só o clarão escapa. */
let ceu = 0.68;
const estrutura = (d, i) => 1 - Math.max(0, Math.min(1, (luz(d, i) - ceu) / 0.12)) * (1 - Math.min(1, sat(d, i) / 0.35));
function medir(d) {
  const L = []; let s = 0;
  for (let i = 0; i < d.length; i += 3) if (estrutura(d, i) > 0.5) { L.push(luz(d, i)); s += sat(d, i); }
  L.sort((a, b) => a - b);
  return { q: PONTOS.map((p) => L[Math.floor(p * (L.length - 1))]), s: s / L.length };
}
const texto = (m) => `${m.q.map((x) => x.toFixed(2)).join(' ')} | sat ${m.s.toFixed(2)}`;

for (const n of FUNDOS) {
  ceu = n === 'forja' ? 0.84 : 0.68;
  const original = `src/assets/soulmon/${['mapa', 'guilda'].includes(n) ? 'mapa' : 'areas'}/bg-${n}.png`;
  const { width, height } = await sharp(original).metadata();
  const mestre = path.join(MESTRES, n === 'forja' ? 'final-bg-forja.png' : `claro-bg-${n}.jpeg`);
  const { data: o, info } = await sharp(mestre).resize(width, height, { fit: 'fill', kernel: 'lanczos3' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const media = await sharp(o, { raw: info }).blur(width / 40).raw().toBuffer();
  const m = medir(o);
  const X = [0, ...m.q, 1], Y = [0.02, ...ALVO.map((y) => (n === 'forja' ? y + 0.08 : y)), 1]; // sem céu claro em volta, a mesma luz na Forja lê mais escura
  const curva = (y) => { let i = 1; while (i < X.length - 1 && y > X[i]) i++; return Y[i - 1] + ((y - X[i - 1]) / Math.max(1e-4, X[i] - X[i - 1])) * (Y[i] - Y[i - 1]); };
  const ks = Math.min(1.35, Math.max(0.9, SATURACAO / m.s));
  const d = Buffer.from(o);
  for (let i = 0; i < d.length; i += 3) {
    const w = estrutura(o, i), y = luz(o, i), detalhe = (y - luz(media, i)) * LOCAL;
    const ny = Math.max(0, Math.min(1, y + (curva(Math.max(0, Math.min(1, y + detalhe))) - y) * w)), s = 1 + (ks - 1) * w;
    const t = TINTA * w * Math.max(0, 1 - ny / 0.5), k = ny / luz(AMEIXA.map((c) => c * 255), 0);
    for (let j = 0; j < 3; j++) { const c = ny + (o[i + j] / 255 - y) * s; d[i + j] = Math.max(0, Math.min(255, Math.round(255 * (c + (AMEIXA[j] * k - c) * t)))); }
  }
  console.log(n.padEnd(12), texto(m), ' -> ', texto(medir(d)));
  let q = 84, b;
  do { b = await sharp(d, { raw: info }).webp({ quality: q, effort: 6 }).toBuffer(); q -= 4; } while (b.length > TETO_BYTES);
  fs.writeFileSync(path.join(SAIDA, `cc-bg-${n}.webp`), b);
}
