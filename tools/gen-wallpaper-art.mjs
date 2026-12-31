/**
 * Arte do papel de parede vivo: cópias WebP menores do que JÁ existe em `src/assets` (nenhuma arte nova).
 * Uso: node tools/gen-wallpaper-art.mjs   (saída: android/app/src/main/assets/wallpaper/)
 *  - bg/<id>-dia.webp e -noite.webp: a pintura base + a variante `horario/hora-<id>-<turno>` (utils/fundoHorario.ts), miolo de 720x648;
 *  - decor/<id>.webp, foe/<slug>.webp, fx/<nome>.webp, find/<id>.webp e finds.json (catálogo de `utils/adventure.ts`).
 */
import { readdirSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import sharp from 'sharp';
import { build } from 'esbuild';

const A = 'src/assets';
const OUT = 'android/app/src/main/assets/wallpaper';
/** Adversárias da exploração. Nenhuma das famílias proibidas pelo dono (igni, kaelen, thalindra, astrase, ashimp, cinderkit). */
const FOES = ['inimigos-tema/blightmite-rookie', 'inimigos-tema/glitchloc-rookie', 'inimigos-tema/starmite-rookie', 'inimigos-tema/voidwisp-rookie',
  'inimigos-tema/rotwing-rookie', 'inimigos-tema/cometail-rookie', 'inimigos-tema/nebuleech-champion', 'inimigos-api/tailhorn-rookie'];
const FX = ['anim-sleep-z', 'anim-heart-burst', 'anim-sparkle-pop', 'anim-dust-step'];

const load = async (file) => {
  const r = await build({ entryPoints: [file], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'error',
    loader: { '.png': 'file', '.webp': 'file' }, outdir: 'x' });
  return import(`data:text/javascript;base64,${Buffer.from(r.outputFiles.find(f => f.path.endsWith('.js')).contents).toString('base64')}`);
};
const { BG_ART_ALIASES, DECOR_ART_ALIASES } = await load('src/utils/artAliases.ts');
const { ADVENTURE_CATALOG } = await load('src/utils/adventure.ts');

rmSync(OUT, { recursive: true, force: true });
for (const d of ['bg', 'decor', 'foe', 'fx', 'find']) mkdirSync(join(OUT, d), { recursive: true });

const emLotes = async (itens, fn) => { for (let i = 0; i < itens.length; i += 4) await Promise.all(itens.slice(i, i + 4).map(fn)); };
const semExt = f => f.replace(/\.(png|webp)$/, '');
const BG = `${A}/backgrounds`;
const bases = new Map(readdirSync(BG).filter(f => /\.(png|webp)$/.test(f)).map(f => [semExt(f), `${BG}/${f}`]));
for (const f of readdirSync(`${A}/soulmon/bg`)) if (/\.(png|webp)$/.test(f) && !bases.has(semExt(f))) bases.set(semExt(f), `${A}/soulmon/bg/${f}`);
const horas = readdirSync(`${BG}/horario`);
const ids = readdirSync('android/app/src/main/res/drawable-nodpi').filter(f => f.startsWith('vpet_bg_')).map(f => semExt(f).slice(8).replaceAll('_', '-'));
const semArte = [];
await emLotes(ids, async id => {
  if (BG_ART_ALIASES[id]) return; // o Kotlin resolve o apelido
  const base = bases.get(id);
  if (!base) { semArte.push(id); return; }
  const hora = horas.find(f => /^hora-(.+)-(dia|noite)\.\w+$/.exec(f)?.[1] === id);
  const turnoDaVariante = hora && (hora.includes('-dia.') ? 'dia' : 'noite');
  const grava = (src, turno) => sharp(src).resize({ height: 648 }).resize({ width: 720, height: 648, fit: 'cover' }).webp({ quality: 62 }).toFile(`${OUT}/bg/${id}-${turno}.webp`);
  await grava(base, turnoDaVariante === 'dia' ? 'noite' : 'dia');
  if (hora) await grava(`${BG}/horario/${hora}`, turnoDaVariante);
});
await emLotes(readdirSync(`${A}/decor`).filter(f => /\.(png|webp)$/.test(f)), async f => {
  await sharp(`${A}/decor/${f}`).resize({ width: 240, height: 240, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(`${OUT}/decor/${semExt(f)}.webp`);
});
for (const f of FOES) await sharp(`${A}/soulmon/${f}.png`).resize({ width: 256, height: 256, fit: 'inside' }).webp({ quality: 85 }).toFile(`${OUT}/foe/${basename(f)}.webp`);
for (const f of FX) await sharp(`${A}/soulmon/fx/${f}.png`).webp({ lossless: true }).toFile(`${OUT}/fx/${f}.webp`);
const finds = [];
for (const a of ADVENTURE_CATALOG) {
  const src = ['png', 'webp'].map(e => `${A}/soulmon/adventures/${a.id}.${e}`).find(existsSync); if (!src) throw new Error(a.id);
  await sharp(src).resize({ width: 256, height: 256, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(`${OUT}/find/${a.id}.webp`);
  finds.push({ id: a.id, rarity: a.rarity, titlePt: a.titlePt, titleEn: a.titleEn, textPt: a.textPt, textEn: a.textEn });
}
writeFileSync(`${OUT}/finds.json`, JSON.stringify({ aliases: { ...Object.fromEntries(Object.entries(BG_ART_ALIASES).map(([k, v]) => [k, v.from])), ...DECOR_ART_ALIASES }, finds }));
console.log({ cenarios: ids.length, semArte, finds: finds.length });
