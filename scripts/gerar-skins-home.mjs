// Gera `src/skins/home/<id>.css` a partir das peças em `src/assets/skins-home/<pasta>/` (+ `paleta.json`).
// Um CSS por skin: só variáveis `--hs-*` sob `:root[data-home-skin="<id>"]`. O app o carrega sob demanda (`utils/homeSkinCarga.ts`).
// Uso: node scripts/gerar-skins-home.mjs   (idempotente: rodar duas vezes não muda nada)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const arte = join(raiz, 'src/assets/skins-home');
const saida = join(raiz, 'src/skins/home');
/** id da skin -> pasta das peças (quando o nome difere). Cobre traz o ÍCONE embutido nos botões; as demais, só a moldura. */
export const PASTA = { 'pixel-retro': 'pixel' };
const COM_ICONE_EMBUTIDO = new Set(['cobre']);
export const PECAS = {
  fundo: 'fundo', 'moldura-topo': 'moldura-topo', 'moldura-base': 'moldura-base', medalhao: 'medalhao', placa: 'placa',
  'btn-mapa': 'btn-mapa', 'btn-carta': 'btn-carta', 'btn-missao': 'btn-missao', 'btn-missao-vazio': 'btn-missao-vazio',
  'btn-mochila': 'btn-mochila', 'btn-banho': 'btn-banho', 'btn-luz': 'btn-luz', 'btn-cuidado-vazio': 'btn-cuidado-vazio', 'btn-mais': 'btn-mais',
  'painel-stats': 'painel-stats', 'cena-moldura': 'cena-moldura', 'lista-painel': 'lista-painel', aba: 'aba', 'barra-comando': 'barra-comando',
};
/** Contraste WCAG entre duas cores hex. */
export function contraste(a, b) {
  const lum = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0); };
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
const ids = readFileSync(join(raiz, 'src/utils/homeSkin.ts'), 'utf8').match(/\{ id: '([a-z0-9-]+)'/g).map(m => m.slice(7, -1));
mkdirSync(saida, { recursive: true });
/** Tinta do texto SOBRE a aba: a arte da aba pode ser clara ou escura, e a tinta da página não serve nela. Luminância média dos pixels opacos. */
async function tintaDaAba(dir, p) {
  const { data, info } = await sharp(join(dir, 'aba.webp')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let soma = 0, n = 0;
  for (let i = 0; i < data.length; i += info.channels) { if (data[i + 3] < 200) continue; soma += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; n++; }
  const media = n ? soma / n / 255 : 0;
  return media > 0.5 ? '#14201E' : '#F7F7F2';
}
for (const id of ids) {
  const pasta = PASTA[id] ?? id;
  const dir = join(arte, pasta);
  if (!existsSync(join(dir, 'paleta.json'))) { console.log('sem peças:', id); continue; }
  const p = JSON.parse(readFileSync(join(dir, 'paleta.json'), 'utf8'));
  // Destaque do texto pequeno (ex.: "MISSÃO 0/4"): o acento, se lê (>= 4,5:1) sobre o fundo da skin; senão a tinta.
  const destaque = contraste(p.accent, p.scrim) >= 4.5 && contraste(p.accent, p.surface) >= 4.5 ? p.accent : p.ink;
  const abaInk = await tintaDaAba(dir, p);
  // Layout próprio da skin (D-73b), escrito à mão em scripts/skins-home-layout/<id>.css e anexado ao CSS gerado.
  const arqLayout = join(raiz, 'scripts/skins-home-layout', `${id}.css`);
  const layout = existsSync(arqLayout) ? readFileSync(arqLayout, 'utf8') : '';
  const linhas = Object.entries(PECAS).map(([v, arq]) => `  --hs-${v}: url('../../assets/skins-home/${pasta}/${arq}.webp');`);
  const css = `/* GERADO por scripts/gerar-skins-home.mjs: não editar à mão. */
:root[data-home-skin="${id}"] {
${linhas.join('\n')}
  --hs-ink: ${p.ink}; --hs-muted: ${p.muted}; --hs-accent: ${p.accent}; --hs-line: ${p.line}; --hs-surface: ${p.surface}; --hs-scrim: ${p.scrim};
  --hs-destaque: ${destaque};
  --hs-aba-ink: ${abaInk};
  --hs-icone-vis: ${COM_ICONE_EMBUTIDO.has(id) ? 'hidden' : 'visible'};
  --hs-mais-cor: ${COM_ICONE_EMBUTIDO.has(id) ? 'transparent' : 'var(--hs-accent)'}; /* o "+" é texto: a arte da Cobre já o traz */
}
` + layout;
  const alvo = join(saida, `${id}.css`);
  if (!existsSync(alvo) || readFileSync(alvo, 'utf8') !== css) writeFileSync(alvo, css);
}
