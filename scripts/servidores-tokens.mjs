// Gera os tokens --sv-* no fim de src/index.css e troca url() cru por var(--sv-*).
// Soul Flame = valor padrão (idêntico ao url() antigo); outro servidor só sobrescreve
// quando o registro tem arquivo próprio. Uso: node scripts/servidores-tokens.mjs [--check]
import fs from 'node:fs';
const CATS = new Set(['moldura', 'botao', 'modal']);
// Peças de moldura que o inventário classifica como ícone: Files, Ranking e a barrinha de moedas.
const PECAS = /\/ui\/(files|ranking)\/|\/icones-ui\/barrinha-/;
const CSS = 'src/index.css';
const INI = '/* sv:tokens:inicio (gerado por scripts/servidores-tokens.mjs, não editar) */';
const FIM = '/* sv:tokens:fim */';
const reg = JSON.parse(fs.readFileSync('src/servidores/registro.json', 'utf8'));
const nome = (s) => '--sv-' + s.slot.replace(/\./g, '-');
const rel = (p) => './' + p.replace(/^src\//, '');

let css = fs.readFileSync(CSS, 'utf8');
const i = css.indexOf(INI);
if (i >= 0) css = css.slice(0, i).trimEnd() + '\n';

const usados = [];
for (const s of reg.slots) {
  if (!s.soulFlame || !(CATS.has(s.categoria) || PECAS.test(s.soulFlame))) continue;
  const r = rel(s.soulFlame);
  const antes = css;
  for (const q of ["'", '"', '']) css = css.split(`url(${q}${r}${q})`).join(`var(${nome(s)})`);
  if (css !== antes || css.includes(`var(${nome(s)})`)) usados.push(s);
}
const padrao = usados.map((s) => `  ${nome(s)}: url('${rel(s.soulFlame)}');`).join('\n');
const outros = usados
  .filter((s) => typeof s.cottonCandy === 'string' && s.cottonCandy.startsWith('src/'))
  .map((s) => `  ${nome(s)}: url('${rel(s.cottonCandy)}');`).join('\n');
const bloco = `${INI}\n:root {\n${padrao}\n}\n` +
  (outros ? `html[data-servidor="cotton-candy"] {\n${outros}\n}\n` : '') + `${FIM}\n`;
const novo = css + '\n' + bloco;
if (process.argv.includes('--check')) {
  if (fs.readFileSync(CSS, 'utf8') !== novo) { console.error('index.css fora de sincronia com o registro: rode node scripts/servidores-tokens.mjs'); process.exit(1); }
} else { fs.writeFileSync(CSS, novo); console.log(`${usados.length} tokens --sv-* gerados`); }
