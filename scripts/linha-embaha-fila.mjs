/**
 * Linha completa do Embaha (chama_azul, rookie 009): BB + 3 ramos (champion/ultimate/mega) + Ultra (dono, 31/12/2026).
 * Mesmo processo de `evolucoes16-fila.mjs`: Oráculo real + `stagesComElemento`, identidade e paleta do rookie travadas no texto.
 * Nada é gerado aqui: a chamada sai da aba logada do playground.
 *   node scripts/linha-embaha-fila.mjs prompts            # grava prompts.json
 *   node scripts/linha-embaha-fila.mjs instalar  # recorta raw/<arquivo>--bruto.png e grava 256²
 */
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { limparChave } from './combinados-fila.mjs';
import { chromaKeyPngChecked, chromaKeyOfPrompt } from '../functions/api/_chroma.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SAIDA = 'E:/Soulmon-assets/linha-embaha-2026-12-31';
const ROOKIE = 'https://raw.githubusercontent.com/HexerVoodoom/Soulmon/main/src/assets/soulmon/novos-arquivo/combinados/009-chama_azul.png';
// A espécie do registro do rookie (`E:/Soulmon-assets/sprites-api-rookies-2026-11-09/chama_azul-rookie.meta.json`); a do manifest é de antes da troca da arte.
const ESPECIE = 'a dragon with ghostly blue flames, a white skull-mask on its head, blue flames on its horns and tail tip';
// Só estes três combinados do jogo têm fogo E morte: 2, 3 e 4 componentes. O Poder ganha componentes antes; a Benevolência depois.
const ELEMENTOS = {
  poder: { champion: 'chama_demoniaca', ultimate: 'ragnarok', mega: 'ragnarok' },
  harmonia: { champion: 'chama_azul', ultimate: 'chama_demoniaca', mega: 'ragnarok' },
  benevolencia: { champion: 'chama_azul', ultimate: 'chama_azul', mega: 'ragnarok' },
};
const ULTRA = 'ragnarok';
const SEMENTE = 12243; // a leitura do Oráculo em que os três ramos seguem corpo de dragão
// Trava de identidade e paleta, como no `refazer` de `evolucoes16-fila.mjs`: o sorteio de cores do Oráculo (vermelho) sai, as cores do rookie ficam.
const CORES = 'deep navy, electric blue, ice cyan and bone white';
const ACENTO = { poder: 'small crimson', harmonia: 'small silver', benevolencia: 'small warm gold' };
const TIRA = [/ Habitat trait: bare exposed copper without any vine\./, /, blood red and ember black [^.]*? palette(?=\.)/, /, orange flame, red and bone white [^.]*? palette(?=\.)/, /, electric blue and navy with flame orange-red, bone white accents palette(?=\.)/, / only a few tiny murky swamp-green details[^,]*, a minimal part of the design, never a body color or large aura,/, /, one (?:soft turquoise|pale cyan|cool cyan|turquoise) accent/, / and a small cactus bloom/];
const TRAVA = 'Keep the identity and color palette of the first reference image: the same skull-masked dragon, navy body with bone-white rib and spine markings, a bone-white skull mask over a blue face, dark horns tipped with blue flame and a blue flame on the tail tip. Every flame is blue.';
const ATRIBUTO = { poder: 'power', harmonia: 'harmony', benevolencia: 'benevolence' };

async function oraculo() {
  const out = join(ROOT, 'node_modules/.cache/linha-embaha/b.mjs');
  await build({
    stdin: { contents: `export { generateOracleWithFamilies } from './src/utils/oracle/motor';
export * as familias from './src/utils/oracle/familias';
export { stagesComElemento, aplicarChroma } from './src/utils/elementoCombinado';
export { essenceComposition } from './src/utils/elementDex';
export { identidadeDoBB } from './src/utils/inicioBB';
export { carregarDescritoresElemento } from './src/utils/elementoDescritoresStore';`, resolveDir: ROOT, loader: 'ts' },
    bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error',
    alias: { 'class-system': join(ROOT, 'vendor/class-system/index.js') },
    loader: { '.png': 'dataurl', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl', '.mp3': 'dataurl', '.css': 'empty' },
    define: { 'import.meta.env': '{}' },
  });
  const m = await import(pathToFileURL(out).href);
  await m.carregarDescritoresElemento();
  return m;
}

async function prompts() {
  const m = await oraculo();
  const input = { fullName: 'Embaha', birthDate: '2026-12-31', birthTime: '12:00', birthPlace: 'soulmon:chama_azul', petDescription: ESPECIE };
  const { creature } = m.generateOracleWithFamilies(input, m.familias, SEMENTE, { dominantElement: 'fogo', dominantAlignment: 'poder', secondaryElement: null });
  const comElemento = (ramo) => {
    const t = (id) => ({ id, base: 'fogo' });
    const estagios = { rookie: t('chama_azul'), ultra: t(ULTRA) };
    for (const [e, id] of Object.entries(ELEMENTOS[ramo])) estagios[e] = t(id);
    return m.stagesComElemento(creature.stages, { v: 1, u: 0.96, estagios });
  };
  const itens = [];
  const add = (arquivo, stage, ramo, elementId, ref, cru) => {
    // Decisão do dono (31/12/2026): nas formas que mudam de elemento, "exatamente como o Oráculo gera", com as cores dele. A trava fica só na Chama Azul.
    let p = cru;
    if (elementId === 'chama_azul' && !process.env.CRU) {
      const cor = `Flat ${CORES} colors${stage === 'bb' ? '' : ` with ${ACENTO[ramo]} accents`},`;
      p = TIRA.reduce((t, r) => t.replace(r, ''), cru).replace(/Flat [^.]*? colors with [^.]*? accents,/, cor);
      if (!p.includes(cor)) throw new Error(`${arquivo}: paleta não travada`);
      p = `${m.aplicarChroma(p, 'green')} ${TRAVA}${stage === 'bb' ? '' : ' It is its evolved form, bigger and more elaborate.'}`; // o rookie não tem verde nenhum
    }
    const prompt = `${p} Important: use the exact same style as the references.`;
    itens.push({ arquivo, stage, ramo, elementId, comps: m.essenceComposition(elementId), ref, prompt, chroma: chromaKeyOfPrompt(prompt) });
  };
  const base = comElemento('poder');
  add('bb', 'bb', null, 'chama_azul', ROOKIE, m.identidadeDoBB({ soulmonStages: base }, null).imagePrompt);
  for (const ramo of Object.keys(ELEMENTOS)) {
    let ref = ROOKIE;
    for (const stage of ['champion', 'ultimate', 'mega']) {
      const s = comElemento(ramo).find((q) => q.stage === (stage === 'ultimate' ? 'perfeito' : stage) && q.branch === ramo);
      const arquivo = `${stage}-${ATRIBUTO[ramo]}`;
      add(arquivo, stage, ramo, ELEMENTOS[ramo][stage], ref, s.imagePrompt);
      ref = arquivo;
    }
  }
  add('ultra', 'ultra', null, ULTRA, 'mega-power', base.find((q) => q.stage === 'ultra').imagePrompt); // como no jogo: UMA referência, o Mega equipado
  mkdirSync(join(SAIDA, 'raw'), { recursive: true });
  writeFileSync(join(SAIDA, process.env.CRU ? 'v2/prompts-cru.json' : 'prompts.json'), JSON.stringify(itens, null, 1));
  return itens;
}

/** Respingo da chave no meio do desenho (a mão do mega-benevolence): vira a média dos vizinhos opacos sem verde. Só com chave verde: nas de chave magenta o Oráculo pode pedir verde. */
async function semRespingo(png) {
  const { data, info: { width: w, height: h } } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const verde = (i) => data[i + 1] > data[i] + 12 && data[i + 1] > data[i + 2] + 12;
  for (let volta = 0; volta < 8; volta++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (!data[i + 3] || !verde(i)) continue;
    const viz = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const j = ((y + dy) * w + x + dx) * 4;
      if (x + dx >= 0 && x + dx < w && y + dy >= 0 && y + dy < h && data[j + 3] && !verde(j)) viz.push(j);
    }
    if (viz.length < 2) { data[i + 3] = 0; continue; }
    for (let c = 0; c < 3; c++) data[i + c] = Math.round(viz.reduce((t, j) => t + data[j + c], 0) / viz.length);
  }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}

/** Chave magenta: o recorte do jogo lê o ameixa escuro do corpo como borda e fura a criatura. Aqui só sai o que é parecido com o fundo E ligado à borda (ou vão grande da mesma cor). */
async function recorteMagenta(png) {
  const { data, info: { width: w, height: h } } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const n = w * h, fundo = new Uint8Array(n), visto = new Uint8Array(n);
  const dist = (i) => Math.hypot(data[i * 4] - data[12], data[i * 4 + 1] - data[13], data[i * 4 + 2] - data[14]); // cor do fundo = pixel (3,0)
  const vizinhos = (i) => [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w].filter((j) => j >= 0 && j < n);
  for (let s = 0; s < n; s++) {
    if (visto[s] || dist(s) > 100) continue;
    const grupo = [s]; visto[s] = 1;
    let borda = false;
    for (let k = 0; k < grupo.length; k++) {
      const i = grupo[k];
      if (i % w === 0 || i % w === w - 1 || i < w || i >= n - w) borda = true;
      for (const j of vizinhos(i)) if (!visto[j] && dist(j) <= 100) { visto[j] = 1; grupo.push(j); }
    }
    if (borda || (grupo.length > 40 && grupo.filter((i) => dist(i) < 60).length * 2 > grupo.length)) for (const i of grupo) fundo[i] = 1;
  }
  for (let volta = 0; volta < 3; volta++) { // halo: até 3 px do fundo ainda misturados com ele
    const sai = [];
    for (let i = 0; i < n; i++) if (!fundo[i] && dist(i) < 165 && vizinhos(i).some((j) => fundo[j])) sai.push(i);
    for (const i of sai) fundo[i] = 1;
  }
  for (let i = 0; i < n; i++) if (fundo[i]) data[i * 4 + 3] = 0;
  const { data: corte, info } = await sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer().then((b) => sharp(b).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 0 }).png().toBuffer({ resolveWithObject: true }));
  const lado = Math.max(info.width, info.height), m = Math.round(lado * 0.04);
  const x = lado - info.width, y = lado - info.height;
  return sharp(corte).extend({ left: m + (x >> 1), right: m + x - (x >> 1), top: m + (y >> 1), bottom: m + y - (y >> 1), background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
}

const AZUIS = ['bb', 'champion-harmony', 'champion-benevolence', 'ultimate-benevolence']; // formas que já nasceram em Chama Azul: a v1 delas está em raw/, a v2 (crua) em v2/raw/
const FORMAS = ['bb', 'champion-power', 'ultimate-power', 'mega-power', 'champion-harmony', 'ultimate-harmony', 'mega-harmony', 'champion-benevolence', 'ultimate-benevolence', 'mega-benevolence', 'ultra'];

/** Recorta os brutos das três versões: v1 (cor travada no rookie), v2 (cores do Oráculo), v3 (fusão das duas) + a Ultra extra. */
async function instalar() {
  const brutoDe = {
    v1: (a) => join(SAIDA, AZUIS.includes(a) ? 'raw' : 'azul-v1/raw', `${a}--bruto.png`),
    v2: (a) => join(SAIDA, AZUIS.includes(a) ? 'v2/raw' : 'raw', `${a}--bruto.png`),
    v3: (a) => join(SAIDA, 'fusao/raw', `${a}--bruto.png`),
    extras: (a) => join(SAIDA, 'extras', `${a}--bruto.png`),
    serpente: (a) => join(SAIDA, 'serpente', `${a}--bruto.png`), // Mega de Harmonia pedida pelo dono como dragão serpente
  };
  for (const [v, caminho] of Object.entries(brutoDe)) {
    mkdirSync(join(SAIDA, 'final', v), { recursive: true });
    for (const a of v === 'v3' ? [...FORMAS, 'ultra-extra'] : v === 'serpente' ? ['mega-harmony', 'ultra'] : v === 'extras' ? ['mega-power-samurai', 'mega-harmony-imperial', 'mega-benevolence-colosso', 'ultra-humanoide', 'ultra-final'] : FORMAS) {
      if (!existsSync(caminho(a))) { console.log('falta', v, a); continue; }
      const bruto = readFileSync(caminho(a));
      // A chave sai do pixel do fundo do próprio bruto: a v1 e a v2 da mesma forma podem ter chaves diferentes.
      const [r, g] = await sharp(bruto).extract({ left: 3, top: 3, width: 1, height: 1 }).removeAlpha().raw().toBuffer();
      const chroma = r > g ? 'magenta' : 'green';
      const png = chroma === 'magenta' ? await recorteMagenta(bruto) : (await limparChave(chromaKeyPngChecked(new Uint8Array(bruto), chroma).png, chroma)).png;
      const pequeno = await sharp(png).resize(256, 256, { fit: 'contain', kernel: 'nearest', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
      writeFileSync(join(SAIDA, 'final', v, `${a}.png`), chroma === 'green' ? await semRespingo(pequeno) : pequeno);
    }
    console.log('ok', v);
  }
}

if (process.argv[2] === 'instalar') await instalar();
else if (process.argv[2] === 'prompts') for (const i of await prompts()) console.log(`${i.arquivo} [${i.elementId}] ${i.chroma}`);
