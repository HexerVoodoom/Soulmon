#!/usr/bin/env node
/**
 * SERVIDORES (reskins completas, dono 13/12/2026) — inventário, registro e planilha num script só.
 *   node scripts/servidores.mjs          → varre src/, atualiza src/servidores/registro.json (preserva campos à mão) e regenera docs/servidores/*.csv
 *   node scripts/servidores.mjs --check  → só confere: sai 1 se o registro está defasado do código ou aponta arquivo que não existe
 * Fonte do inventário: `url()` dos CSS, imports estáticos de imagem e `import.meta.glob` de imagem em src/ (testes fora).
 * Regra de leitura: o registro aponta SEMPRE o arquivo canônico atual; nada aqui copia asset.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const SRC = path.join(ROOT, 'src');
const REG = path.join(SRC, 'servidores', 'registro.json');
const OUT = path.join(ROOT, 'docs', 'servidores');
const IMG = /\.(png|webp|svg|jpe?g|gif)$/i;
const rel = p => path.relative(ROOT, p).split(path.sep).join('/');

// Categorias de UI que um servidor troca. Ordem importa: a primeira que casa vence. O resto é "fora" (criatura, item, cena de jogo...).
export const CATEGORIAS = [
  ['fora', /assets\/home-skins\/|molduras\/frame-/], // miniaturas do seletor; molduras de perfil são item do jogador, não servidor
  ['home', /assets\/backgrounds\/home-/],
  ['moldura', /moldura|frame|hex-|borda/],
  ['modal', /modal|sheet|painel|panel/],
  ['botao', /btn|botao|button|\/ui\/sm2\//],
  ['balao', /balao|speech|fala/],
  ['mapa', /mapa|\/map|soulmon\/areas\/bg-/],
  ['predio', /predio|building|dominios\/|soulmon\/areas\/lote-/],
  ['npc', /npc|avatares\//],
  ['icone-ui', /\/icons\/|icones-ui|\/ui\//],
];
export const categoria = f => (CATEGORIAS.find(([, re]) => re.test(f)) ?? ['fora'])[0];

function* andar(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* andar(p);
    else yield p;
  }
}

/** Devolve os tokens --sv-* de src/index.css para url(...) (sem mexer nas linhas). */
const INDEX_CSS = fs.readFileSync(path.join(SRC, 'index.css'), 'utf8');
function expandirTokens(css) {
  const mapa = new Map([...INDEX_CSS.slice(INDEX_CSS.indexOf('/* sv:tokens:inicio')).matchAll(/(--sv-[\w-]+):\s*(url\([^)]*\));/g)].map((m) => [m[1], m[2]]));
  const ini = css.indexOf('/* sv:tokens:inicio'), fim = css.indexOf('/* sv:tokens:fim */');
  // o CSS de cada tela (`styles/lazy`) usa os mesmos tokens sem declarar o bloco; só o caminho relativo muda
  if (ini < 0 || fim < 0) return css.replace(/var\((--sv-[\w-]+)\)/g, (x, n) => mapa.get(n)?.replace('./', '../../') ?? x);
  return css.slice(0, ini).replace(/var\((--sv-[\w-]+)\)/g, (x, n) => mapa.get(n) ?? x);
}

/** { arquivo → Set<"src/x.css:12"> } */
export function inventario() {
  const refs = new Map();
  const add = (alvo, onde) => {
    const f = rel(alvo);
    if (!refs.has(f)) refs.set(f, new Set());
    refs.get(f).add(onde);
  };
  for (const file of andar(SRC)) {
    // skins da Home são variantes por skin; a Rosa entra pelo cottonCandy, as outras não são servidor
    if (/\.test\.|\.spec\.|[\\/]skins[\\/]home[\\/]|[\\/]servidores[\\/]cotton-candy\.css$/.test(file)) continue;
    const ext = path.extname(file);
    if (!['.css', '.ts', '.tsx'].includes(ext)) continue;
    const linhas = expandirTokens(fs.readFileSync(file, 'utf8')).split('\n');
    linhas.forEach((ln, i) => {
      const onde = `${rel(file)}:${i + 1}`;
      if (ext === '.css') {
        for (const m of ln.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
          if (IMG.test(m[1]) && m[1].startsWith('.')) add(path.resolve(path.dirname(file), m[1]), onde);
        }
        return;
      }
      for (const m of ln.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) {
        const s = m[1].replace(/\?.*$/, '');
        if (IMG.test(s)) add(path.resolve(path.dirname(file), s), onde);
      }
      for (const m of ln.matchAll(/import\.meta\.glob\(\s*['"](\.[^'"]+)['"]/g)) {
        const padrao = m[1];
        if (!/\.(\{[^}]*\}|png|webp|svg|jpe?g|gif)$/.test(padrao)) continue;
        for (const hit of fs.globSync(padrao, { cwd: path.dirname(file) })) add(path.resolve(path.dirname(file), hit), onde);
      }
    });
  }
  return refs;
}

/** Largura×altura lida do cabeçalho (PNG e WebP); outros formatos = ''. */
export function dimensoes(abs) {
  try {
    const b = fs.readFileSync(abs);
    if (b.toString('ascii', 1, 4) === 'PNG') return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`;
    if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
      const c = b.toString('ascii', 12, 16);
      if (c === 'VP8X') return `${1 + b.readUIntLE(24, 3)}x${1 + b.readUIntLE(27, 3)}`;
      if (c === 'VP8L') { const v = b.readUInt32LE(21); return `${(v & 0x3fff) + 1}x${((v >> 14) & 0x3fff) + 1}`; }
      if (c === 'VP8 ') return `${b.readUInt16LE(26) & 0x3fff}x${b.readUInt16LE(28) & 0x3fff}`;
    }
  } catch { /* arquivo ausente: o --check reprova à parte */ }
  return '';
}

/** Cotton Candy: os slots da Home que a skin Rosa já tem (`--hs-<nome>` no CSS gerado). `none` depois = a Rosa desenha em CSS. */
function cottonCandyDaRosa() {
  const css = fs.readFileSync(path.join(SRC, 'skins', 'home', 'rosa.css'), 'utf8');
  const mapa = {};
  for (const m of css.matchAll(/--hs-([a-z-]+):\s*url\('([^']+)'\)/g)) mapa[m[1]] = rel(path.resolve(SRC, 'skins', 'home', m[2]));
  for (const m of css.matchAll(/--hs-([a-z-]+):\s*none/g)) mapa[m[1]] = 'css';
  return mapa;
}

/** Slots da Home da Soul Flame: o padrão de `var(--hs-<nome>, url(...))` no index.css. */
function homeSoulFlame() {
  const css = fs.readFileSync(path.join(SRC, 'index.css'), 'utf8');
  const out = {};
  for (const m of css.matchAll(/var\(--hs-([a-z-]+),\s*url\('([^']+)'\)\)/g)) out[m[1]] = rel(path.resolve(SRC, m[2]));
  return out;
}

const slotId = f => f.replace(/^src\/assets\//, '').replace(IMG, '').replace(/[^a-z0-9]+/gi, '.').toLowerCase();

export function montarRegistro(antigo = { slots: [] }) {
  const refs = inventario();
  const manual = new Map(antigo.slots.map(s => [s.slot, s]));
  const rosa = cottonCandyDaRosa();
  const home = homeSoulFlame();
  const porArquivo = Object.fromEntries(Object.entries(home).map(([k, f]) => [f, k]));
  const slots = [];
  for (const [f, onde] of [...refs].sort(([a], [b]) => a.localeCompare(b))) {
    const cat = categoria(f);
    if (cat === 'fora') continue;
    const hs = porArquivo[f];
    const id = hs ? `home.${hs}` : slotId(f);
    const velho = manual.get(id) ?? {};
    slots.push({
      slot: id,
      categoria: cat,
      soulFlame: f,
      cottonCandy: velho.cottonCandy ?? (hs ? rosa[hs] ?? null : null),
      dimensoes: dimensoes(path.join(ROOT, f)),
      fatia: velho.fatia ?? '',
      estados: velho.estados ?? (/press|off|vazio|hover/.test(f) ? 'variante' : 'normal'),
      prompt: velho.prompt ?? '',
      referencias: [...onde].sort(),
    });
  }
  // A Rosa tem peças que a Soul Flame não pinta (laço, coração, nuvem): entram como slot só dela.
  for (const [nome, f] of Object.entries(rosa)) {
    if (home[nome] || f === 'css' || slots.some(s => s.slot === `home.${nome}`)) continue;
    slots.push({ slot: `home.${nome}`, categoria: 'home', soulFlame: null, cottonCandy: f, dimensoes: dimensoes(path.join(ROOT, f)), fatia: '', estados: 'normal', prompt: '', referencias: ['src/skins/home/rosa.css'] });
  }
  return { servidores: ['soul-flame', 'cotton-candy'], padrao: 'soul-flame', slots };
}

const status = v => (v == null ? 'falta' : v === 'css' ? 'css' : fs.existsSync(path.join(ROOT, v)) ? 'existe' : 'QUEBRADO');
const csvCell = v => (/[",\n;]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

export function planilha(reg) {
  const cab = ['slot', 'categoria', 'soul_flame', 'status_soul_flame', 'cotton_candy', 'status_cotton_candy', 'dimensoes', 'fatia_9_3', 'estados', 'prompt_se_falta', 'referenciado_em'];
  const linhas = reg.slots.map(s => [s.slot, s.categoria, s.soulFlame ?? '', status(s.soulFlame), s.cottonCandy ?? '', status(s.cottonCandy), s.dimensoes, s.fatia, s.estados,
    s.prompt || (s.cottonCandy == null ? `Cotton Candy version of ${s.slot} (${s.categoria}), soft pink pastel, same size ${s.dimensoes || '?'} and transparent padding as ${s.soulFlame}` : ''),
    s.referencias.join(' | ')]);
  return [cab, ...linhas].map(l => l.map(csvCell).join(',')).join('\n') + '\n';
}

export function problemas(reg) {
  const erros = [];
  for (const s of reg.slots) for (const k of ['soulFlame', 'cottonCandy']) if (status(s[k]) === 'QUEBRADO') erros.push(`${s.slot}: ${k} aponta ${s[k]}, que não existe`);
  return erros;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  const antigo = fs.existsSync(REG) ? JSON.parse(fs.readFileSync(REG, 'utf8')) : undefined;
  const novo = montarRegistro(antigo);
  const json = JSON.stringify(novo, null, 2) + '\n';
  const erros = problemas(novo);
  if (process.argv.includes('--check')) {
    if (!antigo || JSON.stringify(antigo, null, 2) + '\n' !== json) erros.push('registro.json defasado: rode `node scripts/servidores.mjs`');
    if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
    console.log(`servidores: ${novo.slots.length} slots ok`);
  } else {
    fs.mkdirSync(path.dirname(REG), { recursive: true });
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(REG, json);
    fs.writeFileSync(path.join(OUT, 'slots.csv'), planilha(novo));
    const cont = {};
    for (const s of novo.slots) cont[s.categoria] = (cont[s.categoria] ?? 0) + 1;
    console.log(novo.slots.length, 'slots', cont, 'faltam no Cotton Candy:', novo.slots.filter(s => s.cottonCandy == null).length);
    if (erros.length) console.error(erros.join('\n'));
  }
}
