// Monta as imagens de notificação a partir de arte QUE JÁ EXISTE (nada novo): o desenho centrado no mini-visor
// redondo `#071413` (o Android 12+ recorta o ícone grande em círculo). Tipos: `functions/api/_pushArt.js`.
// Uso: node scripts/gen-push-art.mjs
import { copyFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';

const FUNDO = '#071413';
const CAIXA = 120; // meia diagonal 85 < raio 96: o círculo não corta nada
const A = 'src/assets/soulmon';
const FONTES = {
  banho: `${A}/icones-ui/banho.png`,
  comida: 'src/assets/decor/furn-food-bowl.png',
  energia: `${A}/icones-ui/energia.png`,
  progresso: `${A}/fx/gain-focus-seal.png`,
  sono: `${A}/icones-ui/dormir.png`,
  foco: 'src/assets/decor/furn-hourglass.png',
  lembrete: 'src/assets/decor/furn-clock.png',
  feira: `${A}/icones-predios/hall-feira.png`,
  chama: 'public/push-large-192.png',
};
const WEB = 'public/push';
const ANDROID = 'android/app/src/main/res/drawable-nodpi';
mkdirSync(WEB, { recursive: true });

const tela = (width, background) => sharp({ create: { width, height: 192, channels: 4, background } });

for (const [tipo, fonte] of Object.entries(FONTES)) {
  const lado = tipo === 'chama' ? 192 : CAIXA;
  // Só reduz (nunca amplia: a arte menor que a caixa fica no pixel original).
  const icone = await sharp(fonte).resize(lado, lado, { fit: 'inside', withoutEnlargement: true }).png().toBuffer();
  const desenho = { input: icone, gravity: 'centre' };

  await tela(384, FUNDO).composite([desenho]).png({ compressionLevel: 9 }).toFile(`${WEB}/${tipo}-wide.png`);
  if (tipo === 'chama') continue; // o redondo da chama já é o `push-large-192.png`
  const circulo = Buffer.from(`<svg width="192" height="192"><circle cx="96" cy="96" r="96" fill="${FUNDO}"/></svg>`);
  await tela(192, { r: 0, g: 0, b: 0, alpha: 0 })
    .composite([{ input: circulo }, desenho]).png({ compressionLevel: 9 }).toFile(`${WEB}/${tipo}.png`);
  copyFileSync(`${WEB}/${tipo}.png`, `${ANDROID}/push_${tipo}.png`);
}
console.log('imagens de notificação geradas');
