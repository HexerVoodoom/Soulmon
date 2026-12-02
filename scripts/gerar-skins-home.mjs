// Gera `src/skins/home/<id>.css` a partir das peças em `src/assets/skins-home/<pasta>/` (+ `paleta.json`).
// Um CSS por skin: só variáveis `--hs-*` sob `:root[data-home-skin="<id>"]`. O app o carrega sob demanda (`utils/homeSkinCarga.ts`).
// Uso: node scripts/gerar-skins-home.mjs   (idempotente: rodar duas vezes não muda nada)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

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
const ids = readFileSync(join(raiz, 'src/utils/homeSkin.ts'), 'utf8').match(/\{ id: '([a-z0-9-]+)'/g).map(m => m.slice(7, -1));
mkdirSync(saida, { recursive: true });
for (const id of ids) {
  const pasta = PASTA[id] ?? id;
  const dir = join(arte, pasta);
  if (!existsSync(join(dir, 'paleta.json'))) { console.log('sem peças:', id); continue; }
  const p = JSON.parse(readFileSync(join(dir, 'paleta.json'), 'utf8'));
  const linhas = Object.entries(PECAS).map(([v, arq]) => `  --hs-${v}: url('../../assets/skins-home/${pasta}/${arq}.webp');`);
  const css = `/* GERADO por scripts/gerar-skins-home.mjs: não editar à mão. */
:root[data-home-skin="${id}"] {
${linhas.join('\n')}
  --hs-ink: ${p.ink}; --hs-muted: ${p.muted}; --hs-accent: ${p.accent}; --hs-line: ${p.line}; --hs-surface: ${p.surface}; --hs-scrim: ${p.scrim};
  --hs-icone-vis: ${COM_ICONE_EMBUTIDO.has(id) ? 'hidden' : 'visible'};
  --hs-mais-cor: ${COM_ICONE_EMBUTIDO.has(id) ? 'transparent' : 'var(--hs-accent)'}; /* o "+" é texto: a arte da Cobre já o traz */
}
`;
  const alvo = join(saida, `${id}.css`);
  if (!existsSync(alvo) || readFileSync(alvo, 'utf8') !== css) writeFileSync(alvo, css);
}
