/**
 * Formas champion/ultimate/mega dos 16 elementos promovidos (26/12/2026). Mesmo processo do pacote A (`combinados-fila.mjs`): Oráculo real +
 * `stagesComElemento` com o elemento TRAVADO + rookie/forma anterior como referência; `petDescription` = a espécie do rookie no manifest
 * (o Oráculo não sorteia outro bicho). Nada é gerado aqui: a chamada sai da aba logada do playground.
 *   node scripts/evolucoes16-fila.mjs prompts            # grava prompts.json
 *   node scripts/evolucoes16-fila.mjs refazer            # grava refazer.json (depois: instalar urls.json refazer.json)
 *   node scripts/evolucoes16-fila.mjs instalar urls.json # { arquivo: url }: baixa, recorta, 256², meta + registro, copia para o repo
 */
import { build } from 'esbuild';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { limparChave } from './combinados-fila.mjs';
import { chromaKeyPngChecked, chromaKeyOfPrompt } from '../functions/api/_chroma.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SAIDA = 'E:/Soulmon-assets/evolucoes16';
const REGISTRO = 'E:/Soulmon-assets/_banco/registro.jsonl';
const RAW = 'https://raw.githubusercontent.com/HexerVoodoom/Soulmon/main/src/assets/soulmon/novos-arquivo/combinados';
const NUMS = [193, 194, 195, 196, 197, 198, 199, 200, 201, 202, 203, 204, 208, 209, 210, 211];
// Elemento-base do Oráculo (só 8): o 1º componente que ele conhece, senão o mais próximo (mesmo mapa do pacote A).
const ORACULO = ['agua', 'fogo', 'terra', 'ar', 'sombra', 'luz', 'planta', 'industrial'];
const PROXIMO = { vigor: 'terra', marcial: 'industrial', tempo: 'ar', som: 'ar', gravidade: 'terra', espaco: 'luz', arcano: 'luz', eletricidade: 'ar', vileza: 'sombra', morte: 'sombra', vida: 'planta', fada: 'luz' };
const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

async function oraculo() {
  const out = join(ROOT, 'node_modules/.cache/evolucoes16/b.mjs');
  await build({
    stdin: { contents: `export { generateOracleWithFamilies } from './src/utils/oracle/motor';
export * as familias from './src/utils/oracle/familias';
export { stagesComElemento, semChromaSeguro, aplicarChroma } from './src/utils/elementoCombinado';
export { carregarDescritoresElemento, descritoresCarregados, chromaHueCarregado } from './src/utils/elementoDescritoresStore';`, resolveDir: ROOT, loader: 'ts' },
    bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error',
    alias: { 'class-system': join(ROOT, 'vendor/class-system/index.js') },
    loader: { '.png': 'dataurl', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl', '.mp3': 'dataurl', '.css': 'empty' },
    define: { 'import.meta.env': '{}' },
  });
  const m = await import(pathToFileURL(out).href);
  await m.carregarDescritoresElemento();
  if (!m.descritoresCarregados() || !m.chromaHueCarregado()) throw new Error('descritores/chroma não carregaram');
  return m;
}

/**
 * Refazer (dono, 26/12/2026): mesmo prompt do Oráculo com a identidade e a paleta do rookie travadas no texto (o sorteio de cores e o
 * verde de "acento" saem) e rookie + forma anterior como referência. `tira` = trecho do Oráculo que contradizia o rookie.
 */
const RAW_FORMAS = 'https://raw.githubusercontent.com/HexerVoodoom/Soulmon/main/src/assets/soulmon/novos-arquivo/combinados-formas';
const REFAZER = {
  '193-chama_demoniaca-mega': { chroma: 'blue', ant: `${RAW_FORMAS}/193-chama_demoniaca-ultimate.png`, tira: [/ It carries plates of bare copper[^.]*\./, / with hints of a pale bone-white antler crown,/] },
  '194-paradoxo-mega': { chroma: 'green', ant: `${RAW_FORMAS}/194-paradoxo-ultimate.png`, tira: [', with horn-shaped amplifiers', / It carries a long tail of polished copper\./, / with hints of a pale bone-white antler crown,/] },
  '201-reencarnacao-champion': { chroma: 'magenta', ant: null, tira: [] },
  '201-reencarnacao-ultimate': { chroma: 'magenta', ant: '201-reencarnacao-champion', tira: [] },
  '201-reencarnacao-mega': { chroma: 'magenta', ant: '201-reencarnacao-ultimate', tira: [', with bark armor', / It carries a long tail of polished copper\./] },
  '204-nucleo-mega': { chroma: 'magenta', ant: `${RAW_FORMAS}/204-nucleo-ultimate.png`, tira: [] },
  '209-primordial-ultimate': { chroma: 'magenta', ant: `${RAW_FORMAS}/209-primordial-champion.png`, tira: [/ it has transformed into a spear-legged arachnid[^.]*\./], forma: ' It has grown into a larger, more powerful version of its own species.' },
  '211-nulo-mega': { chroma: 'green', ant: `${RAW_FORMAS}/211-nulo-ultimate.png`, tira: [/ It carries a plain cape of woven grass\./] },
};
const PALETA = {
  193: ['deep red, ember black, flame orange and bone white', 'the same horned skull flame imp: a bone-white skull face, two BLACK curved horns, a living orange-red flame for hair, dark red and black body with black claws. No gold, no discs, no white antlers replacing the black horns'],
  194: ['white, royal purple and silver', 'the same broken-hourglass cat: a CAT with a white cat face, short pointed cat ears and a curled cat tail, white fur with purple markings and collar, and a broken hourglass as its signature. No rabbit ears, no antlers, no gold or beige parts'],
  201: ['dark petrol-blue, soft teal, gold and cream', 'the same small phoenix-butterfly creature: cream face, dark petrol-blue body, two teal butterfly wings with gold markings, golden fur collar and curled cream tail, a golden ring emblem floating above. No leaves, no plants, no green foliage'],
  204: ['molten orange, charcoal black and bright cyan', 'the same magma-core armadillo: orange armor plates over a charcoal body with glowing cyan seams and cyan eyes, the whole lava orb with its cyan lightning ring floating clearly above the back, fully visible. No chains, no mane, no olive or green patches'],
  209: ['bright orange, sky blue, warm brown and yellow', 'the same golem pup: orange head and body, sky-blue crystal spikes, a yellow bolt crest, sturdy brown four-legged stance with paws, and the pentagon of colorful gems large on its side. Not a spider, no extra legs, no red-and-black body'],
  211: ['white, black and cold grey', 'the same broken hollow ring wisp: a mostly WHITE quilled creature with black checkered markings, under a large open ring of black and white tiles. White is the dominant body color. No green, no cloak'],
};

async function refazer() {
  const m = await oraculo();
  const base = JSON.parse(readFileSync(join(SAIDA, 'prompts.json'), 'utf8'));
  const itens = Object.entries(REFAZER).map(([arquivo, r]) => {
    const it = base.find((i) => i.arquivo === arquivo);
    const [cores, identidade] = PALETA[arquivo.slice(0, 3)];
    let p = it.prompt;
    for (const t of r.tira) { const q = p.replace(t, ''); if (q === p) throw new Error(`${arquivo}: sem ${t}`); p = q; }
    if (r.forma) p = p.replace(' Habitat trait:', `${r.forma} Habitat trait:`);
    p = p.replace(/ only a few tiny murky swamp-green details[^,]*, a minimal part of the design, never a body color or large aura,/, '')
      .replace(/Flat [^.]*? colors with [^.]*? accents,/, `Flat ${cores} colors,`)
      .replace('with planta as its main element', 'with sombra as its main element').replace(' budding leaves,', '').replace(' with spring green,', ' with');
    p = `${m.aplicarChroma(p, r.chroma)} Keep the identity and color palette of the first reference image: ${identidade}. It is its evolved form, bigger and more elaborate.`;
    const rookie = `${RAW}/${arquivo.replace(/-[a-z]+$/, '')}.png`;
    return { ...it, prompt: p, chroma: r.chroma, refs: [rookie, ...(r.ant ? [r.ant] : [])] };
  });
  writeFileSync(join(SAIDA, 'refazer.json'), JSON.stringify(itens, null, 1));
  console.log(`${itens.length} prompts em refazer.json`);
}

async function prompts() {
  const m = await oraculo();
  const { combined } = JSON.parse(readFileSync(join(ROOT, 'src/assets/soulmon/novos-arquivo/manifest.json'), 'utf8'));
  const itens = [];
  for (const n of NUMS) {
    const r = combined.find((e) => e.n === n);
    const artFile = r.file.replace(/^combinados\/|\.png$/g, '');
    const elementId = artFile.slice(4);
    const base = n === 211 ? 'sombra' : r.components.find((c) => ORACULO.includes(c)) ?? PROXIMO[r.components[0]] ?? 'luz'; // nulo (20 elementos): "fogo" brigaria com a paleta preto/branco
    const input = { fullName: r.name, birthDate: '2026-12-26', birthTime: '12:00', birthPlace: `soulmon:${elementId}`, petDescription: r.species };
    const o = m.generateOracleWithFamilies(input, m.familias, Number(r.seed), { dominantElement: base, dominantAlignment: r.alignment, secondaryElement: null });
    const trava = { id: elementId, base };
    const stages = m.stagesComElemento(o.creature.stages, { v: 1, u: 0.5, estagios: { champion: trava, ultimate: trava, mega: trava } });
    let ref = `${RAW}/${artFile}.png`;
    for (const stage of ['champion', 'ultimate', 'mega']) {
      const s = stages.find((q) => q.stage === (stage === 'ultimate' ? 'perfeito' : stage) && q.branch === r.alignment);
      const prompt = `${s.imagePrompt} Important: use the exact same style as the references.`;
      itens.push({ arquivo: `${artFile}-${stage}`, elementId, comps: r.components, stage, linha: r.alignment, ref, prompt, chroma: chromaKeyOfPrompt(prompt), semChromaSeguro: m.semChromaSeguro(prompt) });
      ref = `${artFile}-${stage}`; // a forma anterior da cadeia (URL resolvida na hora de gerar)
    }
  }
  writeFileSync(join(SAIDA, 'prompts.json'), JSON.stringify(itens, null, 1));
  console.log(`${itens.length} prompts; sem chroma seguro: ${itens.filter((i) => i.semChromaSeguro).map((i) => i.arquivo)}`);
}

async function instalar(urlsPath, lista = 'prompts.json') {
  const urls = JSON.parse(readFileSync(urlsPath, 'utf8'));
  const dest = join(ROOT, 'src/assets/soulmon/novos-arquivo/combinados-formas');
  mkdirSync(join(SAIDA, 'raw'), { recursive: true });
  for (const it of JSON.parse(readFileSync(join(SAIDA, lista), 'utf8'))) {
    const png = join(SAIDA, `${it.arquivo}.png`);
    if (!urls[it.arquivo] || existsSync(png)) continue;
    const res = await fetch(urls[it.arquivo]);
    if (!res.ok) throw new Error(`${it.arquivo}: download ${res.status}`);
    const bruto = new Uint8Array(await res.arrayBuffer());
    writeFileSync(join(SAIDA, 'raw', `${it.arquivo}--bruto.png`), bruto);
    const { png: recorte } = chromaKeyPngChecked(bruto, it.chroma);
    const { png: limpo } = await limparChave(recorte, it.chroma);
    const p256 = await sharp(limpo).resize(256, 256, { fit: 'contain', kernel: 'nearest', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    writeFileSync(png, p256);
    writeFileSync(join(dest, `${it.arquivo}.png`), await sharp(p256).png({ palette: true, colours: 256, quality: 100, dither: 0, effort: 10 }).toBuffer());
    const tags = ['tipo:criatura', 'origem:higgsfield-api', 'modelo:higgsfield-marketing-studio-alpha', 'processo:oraculo-real', 'lote:2026-12-26', 'pacote:elementos16',
      `estagio:${it.stage}`, `ramo:${it.linha}`, `elemento:${it.elementId}`, ...it.comps.map((c) => `componente:${c}`), 'uso:candidato'];
    const meta = { prompt: it.prompt, tags, modelo: 'Higgsfield marketing-studio/image (alpha), low 1k 1:1, enhance_prompt false', referencias: it.refs?.map((x) => urls[x] ?? x) ?? [urls[it.ref] ?? it.ref], data: '2026-12-26', chroma: it.chroma, uso: 'candidato' };
    writeFileSync(join(SAIDA, `${it.arquivo}.meta.json`), JSON.stringify(meta, null, 1));
    appendFileSync(REGISTRO, JSON.stringify({ n: `cmb-${it.arquivo}`, file: png, prompt: it.prompt, tags, modelo: 'Higgsfield alpha', data: '2026-12-26', uso: 'candidato' }) + '\n');
    console.log('ok', it.arquivo);
  }
}

if (process.argv[2] === 'prompts') await prompts();
else if (process.argv[2] === 'instalar') await instalar(process.argv[3], process.argv[4]);
else if (process.argv[2] === 'refazer') await refazer();
