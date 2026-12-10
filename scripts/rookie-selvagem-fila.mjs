/**
 * D-28 (07/12/2026) — Rookie selvagem de cada BB do pool (`src/data/bbPool.ts`, 280): receptáculo de quem não comprou o Soul Link.
 * Mesmo processo de `combinados-fila.mjs`: prompt REAL do Oráculo (`generateOracleWithFamilies` + `stagesComElemento` com o elemento do BB
 * no estágio rookie) + "use the exact same style as the references", BB do pool como referência. API alpha (marketing-studio, low 1k)
 * com fundo chroma do próprio Oráculo + recorte `_chroma.js`. Nunca grava no KV, nunca gera sozinho:
 * a chamada sai da aba logada do Higgsfield.
 *
 *   node scripts/rookie-selvagem-fila.mjs --prompts [--pilot]   # prompts.json (pilot = fogo, vulcao, peste_negra)
 *   node scripts/rookie-selvagem-fila.mjs --instalar <dir> [--pilot]  # <dir>/rookie-<el>.png baixados: confere alfa, 256², meta+registro
 */
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { carregar } from './combinados-alvos.mjs';
import { limparChave } from './combinados-fila.mjs';
import { chromaKeyPngChecked, chromaKeyOfPrompt } from '../functions/api/_chroma.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SAIDA = 'E:/Soulmon-assets/_lote-12-07/rookie-selvagem';
const PILOTOS = 'E:/Soulmon-assets/_lote-12-07/rookie-selvagem-pilotos';
const REPO_ART = join(ROOT, 'src/assets/soulmon/rookie-selvagem');
const KEY_FILE = 'E:/Soulmon-assets/_lote-12-07/.hf-key';
const HF = 'https://api.higgsfield.ai';
const REGISTRO = 'E:/Soulmon-assets/_banco/registro.jsonl';
const ESTILO = ' Important: use the exact same style as the references.';
const LINHAS = ['poder', 'harmonia', 'benevolencia'];
const ORACULO = ['agua', 'fogo', 'terra', 'ar', 'sombra', 'luz', 'planta', 'industrial'];
const PROXIMO = { vigor: 'terra', marcial: 'industrial', tempo: 'ar', som: 'ar', gravidade: 'terra', espaco: 'luz', arcano: 'luz', eletricidade: 'ar', vileza: 'sombra', morte: 'sombra', vida: 'planta', fada: 'luz' };
export const PILOTO_IDS = ['fogo', 'vulcao', 'peste_negra'];
const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const shaDe = (t) => createHash('sha256').update(t).digest('hex');
// Maioria dos componentes mapeados ao Oráculo (empate: o 1º). Peste Negra = agua+vileza+morte -> sombra, não agua.
const oraculoDe = (comps) => {
  const m = comps.map((c) => (ORACULO.includes(c) ? c : PROXIMO[c] ?? 'luz'));
  return m.reduce((a, c) => (m.filter((x) => x === c).length > m.filter((x) => x === a).length ? c : a), m[0]);
};

// BB de referência puxado para o verde (média dos pixels opacos): o modelo herda a cor e o recorte verde furaria o corpo.
async function refVerde(arq) {
  const { data } = await sharp(join(ROOT, arq)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 128) { r += data[i]; g += data[i + 1]; b += data[i + 2]; n++; }
  if (!n) return false;
  [r, g, b] = [r / n, g / n, b / n];
  return g > b * 1.15 && g >= r * 0.9; // verde, oliva ou cáqui
}
const VERDE_NO_CORPO = /\b(jade|green|olive|emerald|lime|moss|khaki)\b/i;

export async function montar(m, bbs) {
  return Promise.all(bbs.map(async ({ elemento }) => {
    const comps = m.essenceComposition(elemento) ?? [elemento];
    const base = oraculoDe(comps.length ? comps : [elemento]);
    const linha = LINHAS[hash(elemento) % 3];
    const input = { fullName: `Rookie ${elemento}`, birthDate: '2026-12-07', birthTime: '12:00', birthPlace: `soulmon:${elemento}` };
    const r = m.generateOracleWithFamilies(input, m.familias, hash(`${elemento}|rookie-selvagem`), { dominantElement: base, dominantAlignment: linha, secondaryElement: null });
    const stages = m.stagesComElemento(r.creature.stages, { v: 1, u: 0.5, estagios: { rookie: { id: elemento, base } } });
    const s = stages.find((q) => q.stage === 'rookie');
    if (!s?.imagePrompt) throw new Error(`${elemento}: Oráculo sem prompt de rookie`);
    const ref = `src/assets/soulmon/bb/bb-${elemento}-01.png`;
    let prompt = s.imagePrompt + ESTILO;
    // Squad de design 07/12: cor verde pedida no corpo (ex.: "jade accent" da harmonia) ou BB verde -> chroma magenta.
    if (chromaKeyOfPrompt(prompt) === 'green' && (VERDE_NO_CORPO.test(prompt.replace(/chroma-green|contains no green and no green fringe/g, '')) || await refVerde(ref))) prompt = m.aplicarChroma(prompt, 'magenta');
    return { arquivo: `rookie-${elemento}`, elemento, comps, base, linha, ref, prompt, sha: shaDe(prompt), chroma: chromaKeyOfPrompt(prompt) };
  }));
}

const arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? null : (process.argv[i + 1] ?? true); };

async function main() {
  const pilot = process.argv.includes('--pilot');
  const out = pilot ? PILOTOS : SAIDA;
  mkdirSync(join(out, 'raw'), { recursive: true });
  const pp = join(out, 'prompts.json');
  if (process.argv.includes('--prompts')) {
    const m = await carregar(join(ROOT, 'node_modules/.cache/combinados/b.mjs'));
    const { BB_POOL } = await import('../src/data/bbPool.ts').catch(async () => {
      const { build } = await import('esbuild');
      const f = join(ROOT, 'node_modules/.cache/combinados/bbpool.mjs');
      await build({ entryPoints: [join(ROOT, 'src/data/bbPool.ts')], bundle: true, format: 'esm', platform: 'node', outfile: f, logLevel: 'error' });
      return import(`file:///${f.replace(/\\/g, '/')}`);
    });
    let bbs = [...BB_POOL];
    if (pilot) bbs = bbs.filter((b) => PILOTO_IDS.includes(b.elemento));
    const itens = await montar(m, bbs);
    writeFileSync(pp, JSON.stringify(itens, null, 1));
    console.log(`${itens.length} prompts em ${pp}`);
    return;
  }
  if (process.argv.includes('--gerar')) {
    // Chave só do arquivo local do DONO (fora do repo); nunca impressa. Até 10 jobs em paralelo; baixa o bruto em <out>/baixados.
    const chave = readFileSync(KEY_FILE, 'utf8').trim();
    const dest = join(out, 'baixados'); mkdirSync(dest, { recursive: true });
    const itens = JSON.parse(readFileSync(pp, 'utf8'));
    const fila = itens.filter((it) => !existsSync(join(dest, `${it.arquivo}.png`)));
    const auth = { Authorization: `Key ${chave}`, 'Content-Type': 'application/json' };
    const um = async (it) => {
      const ref = `https://raw.githubusercontent.com/HexerVoodoom/Soulmon/main/${it.ref}`;
      const c = await fetch(`${HF}/marketing-studio/image`, { method: 'POST', headers: { ...auth, 'Idempotency-Key': it.sha }, body: JSON.stringify({ prompt: it.prompt, quality: 'low', resolution: '1k', aspect_ratio: '1:1', moderation: 'low', enhance_prompt: false, image_urls: [ref] }) });
      if (!c.ok) throw new Error(`create ${c.status}`);
      const j = await c.json(); const id = j.request_id || j.id;
      for (let i = 0; i < 60; i++) {
        await new Promise((r) => setTimeout(r, 4000));
        const st = await fetch(`${HF}/requests/${id}/status`, { headers: auth }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
        if (!st) continue;
        if (['failed', 'canceled', 'nsfw'].includes(st.status)) throw new Error(st.status);
        const url = st.images?.[0]?.url;
        if (st.status === 'completed' && url) { writeFileSync(join(dest, `${it.arquivo}.png`), Buffer.from(await (await fetch(url)).arrayBuffer())); return; }
      }
      throw new Error('timeout');
    };
    let k = 0, falhas = [];
    await Promise.all(Array.from({ length: 10 }, async () => { while (k < fila.length) { const it = fila[k++]; try { await um(it); } catch (e) { falhas.push(`${it.arquivo}: ${e.message}`); } } }));
    console.log(`${fila.length - falhas.length}/${fila.length} baixados em ${dest}`); falhas.forEach((x) => console.error(x));
    return;
  }
  const dir = arg('--instalar');
  if (!dir) return console.error('use --prompts ou --instalar <dir>');
  const itens = JSON.parse(readFileSync(pp, 'utf8'));
  let falhas = 0;
  for (const it of itens) {
    const f = join(dir, `${it.arquivo}.png`);
    if (!existsSync(f)) continue;
    try {
      const bruto = new Uint8Array(readFileSync(f));
      const { png: rec, quality } = chromaKeyPngChecked(bruto, it.chroma);
      const { png, tirados } = await limparChave(rec, it.chroma);
      const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      let a0 = 0;
      for (let i = 3; i < data.length; i += 4) if (!data[i]) a0++;
      const pct = a0 / (info.width * info.height);
      if (pct < 0.2) throw new Error(`recorte sem alfa (${(pct * 100).toFixed(1)}% transparente)`);
      const p256 = await sharp(png).trim({ threshold: 0 }).resize(256, 256, { fit: 'contain', kernel: 'nearest', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
      writeFileSync(join(out, 'raw', `${it.arquivo}--bruto.png`), bruto);
      writeFileSync(join(out, 'raw', `${it.arquivo}.png`), p256);
      const tags = ['tipo:criatura', 'origem:higgsfield', 'modelo:higgsfield-marketing-studio-alpha', 'processo:oraculo-real', 'lote:2026-12-07', 'pacote:d28-rookie-selvagem',
        'estagio:rookie', 'tag:receptaculo', `ramo:${it.linha}`, `elemento:${it.elemento}`, ...it.comps.map((c) => `componente:${c}`), `uso:${pilot ? 'piloto' : 'candidato'}`];
      const meta = { prompt: it.prompt, tags, modelo: 'Higgsfield marketing-studio/image (alpha), low 1k 1:1, chroma + recorte _chroma.js', referencias: [it.ref], data: '2026-12-07', chroma: it.chroma, alfa0: +(pct * 100).toFixed(1), quality: { ...(quality ?? {}), limpeza: tirados }, uso: pilot ? 'piloto' : 'candidato' };
      writeFileSync(join(out, 'raw', `${it.arquivo}.meta.json`), JSON.stringify(meta, null, 1));
      appendFileSync(REGISTRO, JSON.stringify({ n: `d28-${it.arquivo}`, file: join(out, 'raw', `${it.arquivo}.png`).replace(/\\/g, '/'), prompt: it.prompt, tags, modelo: meta.modelo, data: meta.data, uso: meta.uso }) + '\n');
      if (process.argv.includes('--promover')) { mkdirSync(REPO_ART, { recursive: true }); writeFileSync(join(REPO_ART, `${it.arquivo}.png`), p256); }
      console.log(`${it.arquivo}: ok, ${(pct * 100).toFixed(1)}% transparente`);
    } catch (e) { console.error(`${it.arquivo}: ${e.message}`); falhas++; }
  }
  if (falhas) process.exit(1);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
