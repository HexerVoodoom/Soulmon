// Corvinho: recorta o chroma das artes oficiais do dono e grava 512/256 nos 3 galhos + drawables do widget.
// Uso: node scripts/recortar-corvo.mjs <pasta com 2-champion.webp 3-ultimate.webp 4-mega.webp>
// Rookie e ultra NÃO passam por aqui (rookie = mascote; ultra mantido por decisão do dono).
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert';
import sharp from 'sharp';
import { chromaKeyPngChecked } from '../functions/api/_chroma.js';

const src = process.argv[2];
assert(src, 'passe a pasta das artes');
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };
const bbox = async (png) => {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let y1 = -1;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 16) y1 = Math.floor(i / 4 / info.width);
  return { bottom: y1 + 1, size: info.width };
};
// mesma linha de chão do rookie, para o corvo não "pular" ao evoluir
const chao = (await bbox('src/assets/soulmon/corvo/corvo-rookie.png')).bottom;

for (const [arquivo, nivel] of [['2-champion', 'champion'], ['3-ultimate', 'ultimate'], ['4-mega', 'mega']]) {
  const bruto = await sharp(`${src}/${arquivo}.webp`).ensureAlpha().png().toBuffer();
  const { png, quality } = chromaKeyPngChecked(bruto, 'green');
  console.log(nivel, JSON.stringify(quality));
  // apara e encaixa em 472x(chão-20), ancorado no chão
  const corpo = await sharp(await sharp(Buffer.from(png)).trim({ background: CLEAR, threshold: 0 }).png().toBuffer())
    .resize(472, chao - 20, { fit: 'inside' }).png().toBuffer();
  const { width, height } = await sharp(corpo).metadata();
  const full = await sharp({ create: { width: 512, height: 512, channels: 4, background: CLEAR } })
    .composite([{ input: corpo, left: Math.round((512 - width) / 2), top: chao - height }]).png().toBuffer();
  const small = await sharp(full).resize(256, 256).png().toBuffer();
  for (const galho of ['power', 'harmony', 'benevolence']) {
    writeFileSync(`src/assets/soulmon/corvo/corvo-${nivel}-${galho}.png`, full);
    writeFileSync(`src/assets/soulmon/corvo/corvo-${nivel}-${galho}-256.png`, small);
    writeFileSync(`android/app/src/main/res/drawable-nodpi/sprite_corvo_${nivel}_${galho}.png`, small);
  }
}
