// Recolore a arte Soul Flame das peças de CSS (moldura, botão, modal) para a Cotton Candy: pastel claro e delicado (dono, 27/12/2026).
// Cada matiz da arte vira um degradê pastel pela luminância do pixel. O miolo fica CLARO: o texto por cima é ameixa (bloco cotton-candy do index.css).
// A fonte é sempre o arquivo Soul Flame atual; rodar duas vezes dá o mesmo resultado. Uso: node scripts/servidores-recolorir.mjs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const REG = 'src/servidores/registro.json';
const SAIDA = 'src/assets/servidores/cotton-candy';

const reg = JSON.parse(fs.readFileSync(REG, 'utf8'));
const tokens = new Set([...fs.readFileSync('src/index.css', 'utf8').matchAll(/(--sv-[\w-]+): url/g)].map((m) => m[1]));

const grad = (...cores) => cores.map(([y, hex]) => [y, [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))]);
const ROSA = grad([0, '#CF8CA6'], [0.05, '#F0B4C8'], [0.14, '#F9CDDB'], [0.35, '#FDDFE9'], [0.7, '#FFF0F5'], [1, '#FFFFFF']);
const ROSA_FORTE = grad([0, '#D47598'], [0.06, '#EE9DBB'], [0.2, '#F6B4CB'], [0.5, '#FBD0DE'], [1, '#FFFFFF']); // botão primário: hierarquia
const ROSA_LEVE = grad([0, '#E9B3C6'], [0.03, '#FBE3EB'], [0.2, '#FFEDF3'], [1, '#FFFFFF']); // botão contorno
const NEON = grad([0, '#E98BAC'], [0.6, '#F59BBB'], [1, '#FFE3EC']); // linha e cristal turquesa vivos
const CINZA = grad([0, '#CDBCC3'], [0.1, '#E6DADF'], [0.4, '#F1E9EC'], [1, '#FFFFFF']); // desabilitado
const PESSEGO = grad([0, '#C98C8C'], [0.08, '#E5A9A0'], [0.25, '#F6C6B6'], [0.5, '#FFDFD0'], [1, '#FFF8F2']);
const LAVANDA = grad([0, '#A68CC0'], [0.08, '#C4ACDC'], [0.25, '#DAC8EC'], [0.5, '#EBDFF6'], [1, '#FFFFFF']);
const CORAL = grad([0, '#B9566B'], [0.05, '#E58A99'], [0.15, '#F2A5B0'], [0.4, '#F9C4CB'], [1, '#FFFFFF']);

const rosaDe = (arq) => (/primary/.test(arq) ? ROSA_FORTE : /outline/.test(arq) ? ROSA_LEVE : ROSA);
const GLIFO = [177, 72, 112]; // o X e a seta claros sumiriam no miolo claro

/** Degradê pela matiz (0–360); sem saturação (pedra, prata) = rosa. */
function material(h, d, y, arq) {
  if (/disabled|-off\b/.test(arq)) return CINZA;
  if (h >= 160 && h < 200 && d > 140 && y > 0.45 && !/btn-|sm2-/.test(arq)) return NEON;
  if (d < 14 || (h >= 145 && h < 330)) return rosaDe(arq);
  if (h >= 62 && h < 145) return LAVANDA;
  if (h >= 12 && h < 62) return PESSEGO;
  return CORAL;
}
function pixel(r, g, b, arq, centro) {
  const M = Math.max(r, g, b), d = M - Math.min(r, g, b);
  const h = d && 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4);
  const y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (centro && /fechar|voltar/.test(arq) && y > 0.55 && (h >= 140 || d < 14)) return GLIFO;
  const G = material(h, d, y, arq);
  const i = Math.max(1, G.findIndex(([p]) => p >= y)), [p0, a] = G[i - 1], [p1, z] = G[i], t = (y - p0) / (p1 - p0);
  return a.map((c, k) => Math.round(c + (z[k] - c) * t));
}

const alvos = reg.slots.filter((s) => s.soulFlame && tokens.has('--sv-' + s.slot.replace(/\./g, '-')));
await Promise.all(alvos.map(async (s) => {
  const destino = path.posix.join(SAIDA, s.soulFlame.replace(/^src\/assets\/soulmon\/(ui\/)?/, '').replace(/\.png$/, '.webp'));
  const { data, info } = await sharp(s.soulFlame).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const miolo = (v, total) => v > total * 0.25 && v < total * 0.75;
  for (let i = 0; i < data.length; i += 4) if (data[i + 3]) [data[i], data[i + 1], data[i + 2]] = pixel(data[i], data[i + 1], data[i + 2], path.basename(s.soulFlame), miolo((i / 4) % info.width, info.width) && miolo(i / 4 / info.width, info.height));
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  await sharp(data, { raw: info }).webp({ quality: 86, alphaQuality: 100, effort: 4 }).toFile(destino);
  s.cottonCandy = destino;
}));
fs.writeFileSync(REG, JSON.stringify(reg, null, 2) + '\n');
console.log(`${alvos.length} peças recoloridas em ${SAIDA}`);
