/**
 * REGRA DE METAMORFOSE (dono, modais de 26/12/2026; REGISTRO §METAMORFOSE):
 * larva no rookie → 90% de virar pupa no champion → 90% de virar besouro/
 * borboleta/mariposa no perfeito, um sorteio POR RAMO. Pupa só vem de larva e
 * besouro/borboleta/mariposa só vêm de pupa; mega e ultra seguem o sorteio normal.
 *
 * Só dado e função pura. Mesma regra de `./motor`: nunca importar
 * estaticamente do chunk de entrada.
 */
import type { AlignmentId, ElementId, LText } from '../oracle';
import type { EvoShape } from './formas';

export type Fase = 'larva' | 'pupa' | 'imago';

export const CHANCE_METAMORFOSE = 0.9;

// Reconhecimento por termo, em qualquer composto ("dragon-beetle" conta). `moth`
// pede fronteira à esquerda (mammoth, behemoth) e recusa "mother". Verme,
// abelha, libélula, louva-a-deus e "insect" genérico ficam fora (dono).
// Em português os termos vão por radical: diminutivo e aumentativo contam
// (o jogador escreve "borboletinha" no Renascimento).
const TERMOS: Record<Fase, { en: string; pt: string }> = {
  larva: {
    en: String.raw`caterpillars?|larva(?:e|l|s)?|(?<!\p{L})grubs?(?!\p{L})|(?:silk|horn|inch)worms?|centipedes?|millipedes?`,
    pt: String.raw`(?<!\p{L})lagart(?:as?|inhas?|onas?)|mandruv[aá]s?|mandarov[aá]s?|taturan(?:as?|inhas?)|bichos?[- ]da[- ]seda|centop[eé](?:ias?|inhas?)|lacrai(?:as?|inhas?)|piolhos?[- ]de[- ]cobra`,
  },
  pupa: {
    en: String.raw`(?<!\p{L})pupa(?:e|l|s)?(?!\p{L})|cocoon(?:ed|s)?|chrysali(?:s|ses|ds?|des)`,
    pt: String.raw`casul(?:os?|inhos?|[aã]o|ões)|cris[aá]lid(?:as?|inhas?)`,
  },
  imago: {
    en: String.raw`beetles?(?!juice)|scarabs?|weevils?|lady[- ]?(?:bug|bird)s?|lightning[- ]bugs?|fire[- ]?fl(?:y|ies)|butter[- ]?fl(?:y|ies)|lepidoptera(?:ns?)?|elytra|(?<!\p{L})(?:silk|hawk)?moths?(?!er|[- ]eaten)`,
    pt: String.raw`besour(?:os?|inhos?|[aã]o|ões)|escaravelh(?:os?|inhos?)|joaninhas?|vaga[- ]?lum(?:es?|inhos?)|pirilampos?|gorgulhos?|borbolet(?:as?|inhas?|onas?|[aã]o|ões)|maripos(?:as?|inhas?|onas?|[aã]o|ões)|[eé]litros?`,
  },
};
const re = (fonte: string) => new RegExp(fonte, 'giu');
const FASES: Fase[] = ['imago', 'pupa', 'larva'];

/** Fase citada no texto; com várias, vale a mais avançada. */
export function faseDoTexto(texto: string): Fase | null {
  const t = texto.normalize('NFC');
  return FASES.find(f => re(`${TERMOS[f].en}|${TERMOS[f].pt}`).test(t)) ?? null;
}

const semAcento = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Só o bicho PRINCIPAL conta (dono): vale o texto, menos quando ele junta a
 *  larva a outro bicho citado antes ("lobo com centopeia").
 *  Casulo ou adulto pedidos valem em qualquer posição, porque só nascem de larva. */
export function ehLarval(texto: string, outrosBichos: string[]): boolean {
  const fase = faseDoTexto(texto);
  if (fase !== 'larva') return fase !== null;
  const t = semAcento(texto);
  const en = t.search(re(TERMOS.larva.en));
  const pt = t.search(re(TERMOS.larva.pt));
  const emIngles = en >= 0 && (pt < 0 || en < pt);
  const antes = t.slice(0, emIngles ? en : pt);
  // Outro bicho só toma o lugar quando o texto JUNTA os dois. Em inglês o bicho
  // colado antes é qualificador ("dragon caterpillar" é lagarta); em português o
  // primeiro é o principal ("lobo lagarta" é lobo).
  const junta = `(?:-|[ ,]*(?:\\+|(?:with|and|com|e)(?!\\p{L}))${emIngles ? '' : '| +(?!(?:uma?|a|o) )'})`;
  return !outrosBichos.some(n => re(`(?<!\\p{L})${semAcento(n)}(?:s|es)?${junta}`).test(antes));
}

export type LinhaImago = 'beetle' | 'butterfly' | 'moth';
const NOME_IMAGO: Record<LinhaImago, LText> = {
  beetle: { pt: 'besouro', en: 'beetle' },
  butterfly: { pt: 'borboleta', en: 'butterfly' },
  moth: { pt: 'mariposa', en: 'moth' },
};

/** Linha do primeiro adulto citado (joaninha, vaga-lume e escaravelho são besouros). */
export function linhaImago(texto: string): LinhaImago | null {
  const termo = re(`${TERMOS.imago.en}|${TERMOS.imago.pt}`).exec(texto.normalize('NFC'))?.[0];
  if (!termo) return null;
  return /butterfl|borboleta/i.test(termo) ? 'butterfly' : /moth|mariposa/i.test(termo) ? 'moth' : 'beetle';
}

/** Reescreve os termos de OUTRA fase para a fase pedida, no idioma do termo;
 *  quem já está na fase fica como veio. */
export function textoNaFase(texto: string, fase: Fase, linha: LinhaImago = 'beetle'): string {
  const alvo: LText = fase === 'larva' ? { pt: 'lagarta', en: 'caterpillar' }
    : fase === 'pupa' ? { pt: 'casulo', en: 'cocoon' }
      : NOME_IMAGO[linha];
  const antes = texto.normalize('NFC');
  let out = antes;
  for (const f of FASES) {
    if (f === fase) continue;
    out = out.replace(re(TERMOS[f].en), alvo.en).replace(re(TERMOS[f].pt), alvo.pt);
  }
  if (out === antes) return texto;
  // Dois termos viraram o mesmo: "cocoon-cocoon" → "cocoon".
  return out.replace(/(?<!\p{L})(\p{L}+)[- ]\1(?!\p{L})/gu, '$1');
}

const f = (pt: string, en: string, elements: ElementId[] = [], alignments: AlignmentId[] = []): EvoShape =>
  ({ pt, en, elements, alignments });

/** Corpos do champion-pupa: casulo, planta ou objeto que sirva de casulo. */
export const PUPA_SHAPES: EvoShape[] = [
  f('casulo de seda enrolado', 'an upright cocoon of wound silk'),
  f('crisálida lisa pendurada num galho', 'a smooth chrysalis hanging from a short branch'),
  f('casulo de folhas costuradas', 'a cocoon of leaves stitched together'),
  f('casulo de pedra polida', 'a cocoon of polished stone'),
  f('botão de flor fechado', 'a tightly closed flower bud'),
  f('vagem de sementes selada', 'a sealed seed pod with thick ridges'),
  f('bulbo enraizado de camadas grossas', 'a rooted bulb wrapped in thick layers'),
  f('pinha fechada de escamas duras', 'a closed pine cone with hard overlapping scales'),
  f('lanterna de papel selada', 'a sealed paper lantern with a dim light inside'),
  f('urna de barro com tampa', 'a lidded clay urn'),
  f('sino de cerâmica fechado embaixo', 'a ceramic bell closed at the bottom'),
  f('geodo fechado de casca áspera', 'a closed geode with a rough shell'),
];

/** Corpos do perfeito-adulto: besouro, borboleta, mariposa e mistos. */
export const IMAGO_SHAPES: EvoShape[] = [
  f('besouro-samurai senhor da lâmina', 'a samurai beetle lord with katana-shaped horn blades', ['industrial', 'planta'], ['harmonia']),
  f('inseto bípede de asas de élitros', 'a bipedal insectoid with wing-case elytra'),
  f('dragão-besouro de chifre bifurcado', 'a dragon-beetle with a forked horn and armored wing cases'),
  f('besouro-cavaleiro de carapaça em placas', 'a beetle knight with a plated carapace and one long horn'),
  f('besouro-touro de pinças largas', 'a bull-beetle with broad pincers and a heavy domed shell'),
  f('borboleta de asas de vitral', 'a butterfly with tall stained-glass wings'),
  f('dragão-borboleta de cauda longa', 'a butterfly dragon with a long tail and patterned wings'),
  f('borboleta-dançarina de asas em véu', 'a butterfly dancer with veil-like layered wings'),
  f('raposa-borboleta de asas largas', 'a butterfly-fox with broad patterned wings'),
  f('mariposa-coruja de asas felpudas', 'a moth-owl with thick furred wings'),
  f('mariposa-imperatriz de manto de asas', 'a moth empress with wings folded like a mantle'),
  f('mariposa-lobo de antenas em pluma', 'a moth-wolf with feathery antennae and dusted wings'),
  f('mariposa gigante de asas em lua crescente', 'a giant moth with crescent-shaped wings'),
];
