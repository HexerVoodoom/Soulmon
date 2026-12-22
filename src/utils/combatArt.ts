/**
 * ARTE DA CENA DE COMBATE POR ELEMENTO (rodada 2 do Higgsfield, instalada em
 * 04/10/2026) — `assets/soulmon/combate/`:
 *  · `bg-<base>.png` — 17 cenários 9:16 opacos (terço inferior livre para os
 *    lutadores), guardados a **360×640** (≈ a resolução nativa da pixel art) e
 *    ampliados pelo navegador com `image-rendering: pixelated` — a 1080×1920 o
 *    WebP passava do teto de 400 KB do `orcamentoDeBytes`;
 *  · `escudo-<base>.png` — 17 escudos levantados (128², alfa binário), a defesa
 *    automática do DEFENSOR no lugar do flash `defended` do FX;
 *
 * Só os 17 elementos BASE têm arte; um derivado usa o seu 1º componente
 * (`DERIVED_ELEMENT_PAIRS`), `planta`/`industrial` NÃO têm
 * `bg-`/`escudo-` base: `combatSceneBg` devolve o cenário do domínio deles e o escudo cai no `defended` do FX (ambos próprios); `neutro` tem arte própria (05/10/2026: `bg-neutro` + `escudo-neutro`); o resto
 * (desconhecido) devolve `undefined` e o chamador mantém o que tinha.
 *
 * ⚠️ Importado SÓ pela `BattleStage` (chunk preguiçoso da luta) — não importe
 * isto de nada que esteja no chunk de entrada (`entradaEnxuta.contract.test.ts`).
 */
import { DERIVED_ELEMENT_PAIRS } from './soulProfile/derivedElements';
import { curatedComponents } from './elementosCurados';
import { ELEMENT_VISUAL } from './elementVisual.data';
import { ELEMENTO_BG_MEAN as ELEMENTO_BG_MEAN_V1 } from './combatArtElementoMedias.data';
import { ELEMENTO_BG_MEAN_V2 } from './combatArtElementoMedias2.data';

/** Cor média dos cenários próprios dos fundidos: os 93 antigos (png, 360×640) + os 151 compostos de 11/11/2026 (webp, 450×800). */
const ELEMENTO_BG_MEAN: Record<string, string> = { ...ELEMENTO_BG_MEAN_V1, ...ELEMENTO_BG_MEAN_V2 };

const bgs = import.meta.glob('../assets/soulmon/combate/bg-*.png', { eager: true, import: 'default' }) as Record<string, string>;
const escudos = import.meta.glob('../assets/soulmon/combate/escudo-*.png', { eager: true, import: 'default' }) as Record<string, string>;

const porId = (mods: Record<string, string>, prefixo: string): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const [p, url] of Object.entries(mods)) {
    const m = new RegExp(`/${prefixo}-([a-z_]+)\\.png$`).exec(p);
    if (m) out[m[1]] = url;
  }
  return out;
};
const BG = porId(bgs, 'bg');

// Cenário PRÓPRIO de cada elemento fundido: `combate/elemento/<id>.png` (360×640, instalado por `tools/instalar-cenarios-elemento.py`).
// Vem ANTES do cenário do elemento base; sem arquivo, cai no base (comportamento anterior).
const elementoBgs = import.meta.glob('../assets/soulmon/combate/elemento/*.{png,webp}', { eager: true, import: 'default' }) as Record<string, string>;
const ELEMENTO_BG: Record<string, string> = {};
for (const [p, url] of Object.entries(elementoBgs)) {
  const m = /\/([a-z_]+)\.(?:png|webp)$/.exec(p);
  if (m) ELEMENTO_BG[m[1]] = url;
}

/** Núcleo puro (testável sem arquivos): o `background` do cenário próprio do elemento, ou `undefined`. */
export function sceneBgDoElemento(id: string | null | undefined, urls: Record<string, string>, medias: Record<string, string>): string | undefined {
  if (!id || !urls[id]) return undefined;
  return `url(${urls[id]}) center/cover ${medias[id] ?? '#1c3a40'}`;
}
const ESCUDO = porId(escudos, 'escudo');

/** Cor média medida de cada cenário: pinta o fundo enquanto a imagem carrega (mesma regra de `dungeonScenes.ts`). */
const BG_MEAN: Record<string, string> = {
  agua: '#0b6874', ar: '#5da0cc', arcano: '#3b2a61', eletricidade: '#484e43', espaco: '#2c3466',
  fogo: '#6a2b20', gravidade: '#3b2a69', luz: '#a78c69', marcial: '#362f3b', morte: '#5c8984',
  vida: '#5b855c', som: '#205761', sombra: '#1a3240', tempo: '#836147', terra: '#7f4430',
  vigor: '#761f1b', vileza: '#343728', neutro: '#285558',
  fada: '#79738f', industrial: '#40362e', planta: '#2f6735', // 10/11/2026: 20 cenários base novos (masmorra-cenarios-v2); `neutro` segue o antigo
};

const DERIVED_TO_BASE: Record<string, string> = Object.fromEntries(DERIVED_ELEMENT_PAIRS.map(d => [d.id, d.componentes[0]]));

/** Qualquer id de elemento → o elemento BASE que tem arte de cena, ou `undefined`. */
export function combatBaseElement(id: string | null | undefined): string | undefined {
  if (!id) return undefined;
  const mapped = id;
  const base = DERIVED_TO_BASE[mapped] ?? curatedComponents(mapped)?.[0] ?? mapped;
  return BG[base] ? base : undefined;
}

/** `background` shorthand do cenário do elemento (`url(…) center/cover <cor média>`), ou `undefined`. */
export function combatSceneBg(id: string | null | undefined): string | undefined {
  const proprio = sceneBgDoElemento(id, ELEMENTO_BG, ELEMENTO_BG_MEAN);
  if (proprio) return proprio;
  const base = combatBaseElement(id);
  if (base) return `url(${BG[base]}) center/cover ${BG_MEAN[base] ?? ''}`.trim();
  // Fallback (save antigo sem a arte): planta/industrial usam o cenário do domínio. Desde 30/10/2026 têm `bg-` próprio, que vem antes.
  return id === 'planta' || id === 'industrial' ? combatDomainSceneBg(id, 0) : undefined;
}

/**
 * O cenário de uma CAMADA da masmorra: o próprio do elemento; sem arte própria, o do elemento BASE que o compõe, girando pela camada
 * (antes era sempre o 1º componente: até 20 elementos seguidos, 40 camadas, no mesmo cenário). Camada ímpar = 1º componente, par = 2º…
 */
export function combatSceneBgDaCamada(id: string | null | undefined, layer: number): string | undefined {
  const proprio = sceneBgDoElemento(id, ELEMENTO_BG, ELEMENTO_BG_MEAN);
  if (proprio) return proprio;
  const comps = id ? (DERIVED_ELEMENT_PAIRS.find(d => d.id === id)?.componentes ?? curatedComponents(id)) : undefined;
  if (comps && comps.length > 1) {
    const l = Number.isFinite(layer) ? Math.max(1, Math.floor(layer)) : 1;
    const base = comps[(l - 1) % comps.length];
    if (BG[base]) return `url(${BG[base]}) center/cover ${BG_MEAN[base] ?? ''}`.trim();
  }
  return combatSceneBg(id);
}

// ── Cenários por DOMÍNIO (Arena por tema, 27/10/2026) ──────────────────────
// `combate/dominio/<dominio>-<1..3>.png`: o `masmorra-1..3` de cada um dos 17 domínios (`assets/dominios/`), reduzido para 360×640 e
// paleta de 64 cores (≈ 70 KB cada, como os `bg-*` base). Quem escolhe o domínio é `utils/arenaTema.ts`.
const dominioBgs = import.meta.glob('../assets/soulmon/combate/dominio/*.png', { eager: true, import: 'default' }) as Record<string, string>;
const DOMINIO_BG: Record<string, string> = {};
for (const [p, url] of Object.entries(dominioBgs)) {
  const m = /\/([a-z_]+-[0-9])\.png$/.exec(p);
  if (m) DOMINIO_BG[m[1]] = url;
}

/** `background` shorthand do cenário `variante` (0..2) de um domínio, ou `undefined` se o domínio não tem arte instalada. */
export function combatDomainSceneBg(dominio: string | null | undefined, variante = 0): string | undefined {
  if (!dominio) return undefined;
  const url = DOMINIO_BG[`${dominio}-${(Math.abs(variante) % 3) + 1}`];
  return url ? `url(${url}) center/cover #1c3a40` : undefined;
}

/** O escudo levantado do elemento do DEFENSOR, ou `undefined` (cai no `defended` do FX). */
export function combatShield(id: string | null | undefined): string | undefined {
  const base = combatBaseElement(id);
  return base ? ESCUDO[base] : undefined;
}

/** Assinatura CIELAB do ícone do elemento → hex sRGB, com luminosidade mínima (brilho legível sobre cenário escuro). */
function labToHex(L: number, a: number, b: number): string {
  const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
  const inv = (t: number) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787);
  const X = 0.95047 * inv(fx), Y = inv(fy), Z = 1.08883 * inv(fz);
  const lin = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z];
  return '#' + lin.map(c => {
    const g = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.max(c, 0) ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, g)) * 255).toString(16).padStart(2, '0');
  }).join('');
}

/**
 * Cor do brilho externo do especial: a do ELEMENTO de quem conjura (assinatura do ícone, `elementVisual.data.ts`).
 * Misto sem assinatura própria usa a do primeiro componente; sem nenhuma, `undefined` (o CSS cai no dourado).
 */
export function combatGlowColor(id: string | null | undefined): string | undefined {
  if (!id) return undefined;
  const v = ELEMENT_VISUAL[id] ?? ELEMENT_VISUAL[DERIVED_TO_BASE[id] ?? ''];
  if (!v) return undefined;
  return labToHex(Math.max(v[0], 58), v[1] * 1.15, v[2] * 1.15);
}

/**
 * Par de cores do especial: [brilho externo, brilho de trás] = 1º e 2º componente do elemento (misto) ou a mesma cor (base).
 * Cada uma passa por `combatGlowColor`.
 */
export function combatGlowPair(id: string | null | undefined): [string | undefined, string | undefined] {
  const comps = id ? (DERIVED_ELEMENT_PAIRS.find(d => d.id === id)?.componentes ?? curatedComponents(id)) : undefined;
  if (!comps) { const c = combatGlowColor(id); return [c, c]; }
  return [combatGlowColor(comps[0]), combatGlowColor(comps[1])];
}

/** Cor VIVA de cada elemento base, só para o rastro das FUSÕES (dono, 22/12/2026): a média do ícone sai acinzentada. */
export const COR_VIVA: Record<string, string> = {
  fogo: '#ff5a14', agua: '#1e8cff', terra: '#d08a2a', ar: '#6fdcff', eletricidade: '#ffd21f', arcano: '#a24dff', sombra: '#6a3ad6',
  luz: '#ffdf6b', vileza: '#8fd61f', morte: '#1fc9a0', vida: '#38d957', vigor: '#ff3d5a', marcial: '#7f9be0', tempo: '#ffa51f',
  gravidade: '#7a5cff', espaco: '#2f5bff', som: '#ff4fc3', planta: '#5fc21f', industrial: '#ff8a2a', fada: '#ff7ad9',
};
/** Quanto (%) da cor viva entra na tinta escura atrás das letras; o resto é #021011. Testado para AA com branco. */
export const BS_INK_MIX = 46;

/** As cores de CADA componente do elemento (fusão: as vivas; base: a própria): os fios e o degradê do rastro do especial. */
export function combatGlowParts(id: string | null | undefined): Array<string | undefined> {
  const comps = id ? (DERIVED_ELEMENT_PAIRS.find(d => d.id === id)?.componentes ?? curatedComponents(id)) : undefined;
  return comps ? comps.map(c => COR_VIVA[c] ?? combatGlowColor(c)) : [combatGlowColor(id)];
}

/** Guard de instalação: 17 cenários e 17 escudos dos elementos base + os do `neutro` (18). */
export const COMBAT_BG_COUNT = Object.keys(BG).length;
export const COMBAT_SHIELD_COUNT = Object.keys(ESCUDO).length;
