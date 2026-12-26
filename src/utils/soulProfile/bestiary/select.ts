// ---------------------------------------------------------------------------
// Seleção no bestiário — o pool alinhado com as respostas.
//
// O pool (`pool.json`, gerado por `scripts/sync-oracle-data.mjs` do corpus
// canônico do Besti-rio-, com SHA de procedência) é pontuado contra a leitura
// COMPLETA do oráculo: o vetor dos 17 elementos do class-system (não só o
// dominante), o reino, o alinhamento e o papel. A criatura escolhida vira
// INSPIRAÇÃO da geração — nunca cópia, e o nome dela NUNCA entra em prompt
// de imagem (há teste travando).
//
// Padrão "coerente com fator aleatório real", o mesmo do companheiro e da
// profissão: reduz à FAIXA de candidatas com pontuação próxima do topo e
// sorteia dentro dela com seed determinística. A faixa tem tamanho mínimo —
// é o que garante variedade E que toda criatura do pool seja alcançável
// (verificado por simulação de cobertura).
// ---------------------------------------------------------------------------

import { hashString, mulberry32, pick } from '../../oracle';
import type { AlignmentId, RealmId, RoleId } from '../../oracle';
import type { OracleAxes } from '../types';
import { DERIVED_ELEMENT_PAIRS } from '../derivedElements';
import poolJson from './pool.json';

export interface BestiaryCreature {
  nome: string;
  origem: string;
  descricao: string;
  elementos: string[];
  familia: string | null;
  biologia: string[];
  bioma: string[];
  tamanho: string;
  hostilidade: number;
  atributos: { forca: number; inteligencia: number; velocidade: number; magia: number } | null;
}

interface Pool {
  _provenance: { repo: string; ref: string; sha: string; syncedAt: string };
  criaturas: BestiaryCreature[];
}

export const BESTIARY_POOL = (poolJson as unknown as Pool).criaturas;
export const BESTIARY_PROVENANCE = (poolJson as unknown as Pool)._provenance;

/** id derivado → componentes base, direto da tabela de receitas (não uma
 *  segunda tabela à mão — o bestiário usa ids derivados como "lava"/"gelo"
 *  no vocabulário canônico, e a receita diz de que bases eles são feitos). */
const DERIVED_TO_BASE: Record<string, string[]> = Object.fromEntries(
  DERIVED_ELEMENT_PAIRS.map(d => [d.id, d.componentes as unknown as string[]])
);

function baseElements(elementos: string[]): string[] {
  return elementos.flatMap(id => DERIVED_TO_BASE[id] ?? [id]);
}

/** Reino → famílias com afinidade de bioma (geografia, não personalidade).
 *  ⚠️ Vocabulário trocado em 28/09/2026: `familia` passou a ser o GRUPO da
 *  criatura (`scripts/bestiario-originais.mjs` — fungo, planta, peixe,
 *  inseto, aracnídeo, anfíbio, réptil, ave, mamífero, cnidário, verme,
 *  molusco, crustáceo, monstro, humanoide, construto, etéreo, morto-vivo,
 *  extraplanetário, geológico, elemental, demônio, angelical, dracônico).
 *  `invertebrado` saiu na Fase 1 (B1): tinha 1 criatura. As antigas (`besta`, `aquatica`, `gigante`, `geleia`,
 *  `espirito`, `aberracao`, `ignea`) saíram com as entradas geradas. Todo
 *  grupo aparece em pelo menos um reino. */
const REALM_TO_FAMILIAS: Record<RealmId, string[]> = {
  deserto: ['reptil', 'aracnideo', 'inseto', 'geologico', 'elemental'],
  picos: ['ave', 'humanoide', 'geologico', 'angelical', 'monstro'],
  oceano: ['peixe', 'cnidario', 'molusco', 'crustaceo', 'monstro'],
  pantano: ['anfibio', 'reptil', 'verme', 'fungo', 'morto_vivo', 'crustaceo'],
  floresta: ['mamifero', 'planta', 'inseto', 'anfibio', 'etereo', 'molusco'],
  cavernas: ['aracnideo', 'verme', 'fungo', 'demonio', 'construto', 'morto_vivo'],
  gelo: ['mamifero', 'ave', 'peixe', 'humanoide', 'elemental', 'cnidario'],
  campina: ['planta', 'mamifero', 'ave', 'construto', 'extraplanetario'],
  akasha: ['etereo', 'angelical', 'demonio', 'extraplanetario'],
};

/** Reino → palavras de bioma do bestiário (o corpus tem bioma textual). */
const REALM_TO_BIOMA: Record<RealmId, string[]> = {
  deserto: ['deserto', 'árido'],
  picos: ['montanha', 'picos', 'colina'],
  oceano: ['oceano', 'mar', 'costa', 'aquático'],
  pantano: ['pântano', 'mangue', 'brejo'],
  floresta: ['floresta', 'selva', 'bosque'],
  cavernas: ['caverna', 'subterrâneo', 'subsolo'],
  gelo: ['gelo', 'ártico', 'tundra', 'neve'],
  campina: ['campo', 'campina', 'planície', 'pradaria'],
  akasha: ['etéreo', 'astral', 'cósmico', 'espiritual'],
};

const ALIGNMENT_TO_HOSTILIDADE: Record<AlignmentId, [number, number]> = {
  poder: [6, 10],
  harmonia: [3, 8],
  benevolencia: [1, 6],
};

const ROLE_TO_TAMANHOS: Record<RoleId, string[]> = {
  tanque: ['Grande', 'Enorme', 'Colossal'],
  fisico: ['Medio', 'Médio', 'Grande', 'Enorme'],
  magico: ['Miudo', 'Miúdo', 'Pequeno', 'Medio', 'Médio', 'Grande', 'Enorme', 'Colossal'],
  suporte: ['Miudo', 'Miúdo', 'Pequeno', 'Medio', 'Médio'],
  alcance: ['Pequeno', 'Medio', 'Médio', 'Grande'],
};

/** Quão perto do topo um GRUPO precisa pontuar (pela sua melhor criatura)
 *  para entrar no sorteio. */
const BAND_WIDTH = 4;

export function scoreCreature(c: BestiaryCreature, axes: OracleAxes): number {
  let score = 0;

  // Vetor COMPLETO dos 17 elementos: cada elemento da criatura soma o share
  // que a leitura deu àquele elemento (derivados contam pelos componentes).
  // É o termo dominante — contínuo, então alinha fino, não só por vencedor.
  const bases = baseElements(c.elementos);
  for (const el of bases) {
    score += (axes.classElements[el as keyof typeof axes.classElements] ?? 0) * 0.35;
  }
  // Criatura de muitos elementos não pode vencer por acumulação pura:
  // normaliza pelo número de elementos além do primeiro.
  score = score / Math.sqrt(bases.length || 1);

  // ⚠️ Rebalanceio de 28/09/2026 (pedido do dono): os quatro bônus fixos
  // abaixo dobraram (2→4 / 2→4 / 1,5→3 / 1,5→3, teto combinado 7→14) porque
  // o termo de elemento, sendo contínuo sobre 17 valores medidos, tipicamente
  // supera o teto antigo para qualquer criatura bem alinhada — deixando
  // papel/alinhamento/reino do jogador (que só entram por aqui) incapazes de
  // vencer um elemento razoavelmente concentrado, mesmo quando são o sinal
  // mais forte da própria leitura. Dobrar aproxima a ordem de grandeza sem
  // apagar o peso do elemento (ele continua sendo o único termo CONTÍNUO,
  // sensível a nuance; os quatro abaixo continuam binários — bate ou não).
  const FAMILIA_BONUS = 4;
  const BIOMA_BONUS = 4;
  const HOSTILIDADE_BONUS = 3;
  const TAMANHO_BONUS = 3;

  const familiaEsperada = REALM_TO_FAMILIAS[axes.dominantRealm];
  if (c.familia && familiaEsperada.includes(c.familia)) score += FAMILIA_BONUS;
  const biomas = REALM_TO_BIOMA[axes.dominantRealm];
  if (c.bioma.some(b => biomas.some(k => b.toLowerCase().includes(k)))) score += BIOMA_BONUS;

  const [hMin, hMax] = ALIGNMENT_TO_HOSTILIDADE[axes.dominantAlignment];
  if (c.hostilidade >= hMin && c.hostilidade <= hMax) score += HOSTILIDADE_BONUS;

  if (ROLE_TO_TAMANHOS[axes.dominantRole].includes(c.tamanho)) score += TAMANHO_BONUS;

  return score;
}

export interface BestiaryPick {
  creature: BestiaryCreature;
  score: number;
  /** Tamanho da faixa de onde a escolha saiu — transparência da aleatoriedade. */
  bandSize: number;
}

/**
 * Escolhe a criatura-inspiração: pontua o pool inteiro, reduz à faixa
 * (topo − BAND_WIDTH, com mínimo MIN_BAND por ordem de pontuação) e sorteia
 * com seed determinística. Mesmo (leitura, seedKey) = mesma criatura; seed
 * nova (reroll) = outra criatura coerente com a mesma leitura.
 */
export function selectBestiaryCreature(axes: OracleAxes, seedKey: string): BestiaryPick {
  return selectFromPool(axes, `${seedKey}|bestiario`, null, new Set());
}

// ---------------------------------------------------------------------------
// Continuidade de espécie: a linhagem de inspirações através dos estágios.
//
// A evolução não deve saltar para uma espécie sem parentesco: um dragão tende
// a evoluir para outro dragão — a MENOS que outra criatura compartilhe muitos
// outros aspectos (biologia, tamanho, elementos), caso em que a travessia de
// família é legítima (dragão → mamífero com forte sobreposição). O termo de
// proximidade abaixo codifica exatamente isso: família pesa mais que qualquer
// aspecto isolado, mas a SOMA dos outros aspectos pode superá-la.
// ---------------------------------------------------------------------------

const TAMANHO_ORDER = ['miudo', 'pequeno', 'medio', 'grande', 'enorme', 'colossal'];

function tamanhoIndex(t: string): number {
  const norm = t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  return TAMANHO_ORDER.indexOf(norm);
}

/** Quanto `c` é "da mesma linhagem" que `prev`. Família domina (+4), mas
 *  biologia (até +4,5), elementos base em comum (até +2) e tamanho vizinho
 *  (+1) somados podem passá-la — é o que permite a travessia rara. */
export function speciesProximity(prev: BestiaryCreature, c: BestiaryCreature): number {
  let bonus = 0;
  if (prev.familia && c.familia && prev.familia === c.familia) bonus += 4;
  const bioOverlap = c.biologia.filter(b => prev.biologia.includes(b)).length;
  bonus += Math.min(bioOverlap, 3) * 1.5;
  const prevBases = new Set(baseElements(prev.elementos));
  const sharedBases = baseElements(c.elementos).filter(e => prevBases.has(e)).length;
  bonus += Math.min(sharedBases, 2);
  const ti = tamanhoIndex(prev.tamanho); const tj = tamanhoIndex(c.tamanho);
  if (ti >= 0 && tj >= 0 && Math.abs(ti - tj) <= 1) bonus += 1;
  return bonus;
}

const PREFIXO_PROCEDURAL = /^(?:Titânico|Espiritual|Cristalino|Corrompido|Ancião)\s+/;
const semElemento = (nome: string) => nome
  .replace(PREFIXO_PROCEDURAL, '')
  .replace(/\s+de\s+\S+$/, '')
  .replace(/\s+Venenos[oa]$/, '')
  .replace(/\s+Veneno$/, '')
  .trim();
/** Adjetivos de variante que o corpus gera em série ("Lamball Gigante"). */
const VARIANTE = /(?:[ -](?:Gigante|Selvagem|Imperial|Anão|Primal|Letal|Agressivo|Venenoso|Veloz|Solitário|Majestoso|Feroz|Territorial|Noturno|Fantasma|Ancestral|Menor|Colossal|Sombrio|Elite|Mutante|Brilhante|Alpha|Elemental|Ancião|Corrompido|Guerreiro|Xamã|Caçador|Mago|Assassino|male|female)| \(X-Antibody\))$/;

/** A ESPÉCIE de uma entrada do pool: sem prefixo procedural, sem o sufixo
 *  de elemento ("de Fogo"), sem o modificador "Veneno/Venenoso" e sem os
 *  adjetivos de variante — todas as variantes contam como uma só. */
export function especieDe(nome: string): string {
  let e = semElemento(nome);
  while (VARIANTE.test(e)) e = e.replace(VARIANTE, '');
  return e;
}

const ESPECIE = new Map(BESTIARY_POOL.map(c => [c, especieDe(c.nome)]));
const grupoDe = (c: BestiaryCreature) => c.familia ?? ESPECIE.get(c)!;

/** Chance de o estágio seguinte ficar no GRUPO do anterior (continuidade de
 *  espécie: um dragão tende a evoluir para outro dragão). Fora disso o grupo
 *  é sorteado de novo como no estágio inicial — é o que mantém o balanço
 *  entre grupos ao longo da linhagem inteira. Régua: `criacaoDistribuicao`. */
const LINEAGE_STAY = 0.86;

/** Dentro do grupo, o parentesco (`speciesProximity`) soma à leitura. */
const LINEAGE_PROXIMITY_WEIGHT = 1.1;

function selectFromPool(
  axes: OracleAxes,
  seedString: string,
  prev: BestiaryCreature | null,
  exclude: Set<string>,
): BestiaryPick {
  const porGrupo = new Map<string, Pontuada[]>();
  for (const creature of BESTIARY_POOL) {
    if (exclude.has(creature.nome)) continue;
    const g = grupoDe(creature);
    let lista = porGrupo.get(g);
    if (!lista) porGrupo.set(g, lista = []);
    lista.push({ creature, score: scoreCreature(creature, axes) });
  }
  const rng = mulberry32(hashString(seedString));
  const anterior = prev && porGrupo.get(grupoDe(prev));
  if (anterior && rng() < LINEAGE_STAY) {
    const comParentesco = anterior.map(s => ({
      creature: s.creature,
      score: s.score + speciesProximity(prev!, s.creature) * LINEAGE_PROXIMITY_WEIGHT,
    }));
    return sortearNoGrupo(comParentesco, rng, comParentesco.length);
  }
  if (prev && anterior) porGrupo.delete(grupoDe(prev));
  return sortearPorGrupo(porGrupo, rng);
}

/**
 * Peso de cada GRUPO no sorteio (padrão 1). Mesmo com chance igual DENTRO da
 * faixa, a frequência com que cada grupo ENTRA nela varia com o catálogo
 * (quantos reinos o listam em `REALM_TO_FAMILIAS`, quantos elementos comuns ele
 * tem). O peso compensa só essa frequência; quem entra continua sendo decidido
 * pela leitura. Recalibrado em 26/12/2026 com a nova escala dos 20 elementos
 * (3.000 perfis sintéticos, seed 26122026). Régua: `bestiaryGrupo.test.ts`.
 * Exportado mutável só para o script de calibração.
 */
export const GRUPO_PESO: Record<string, number> = {
  anfibio: 1.21, angelical: 0.92, aracnideo: 1.25, ave: 0.56, cnidario: 1.28,
  construto: 0.70, crustaceo: 1.81, demonio: 0.78, elemental: 0.92, etereo: 0.66,
  extraplanetario: 0.76, fungo: 1.73, geologico: 1.22, humanoide: 0.50, inseto: 0.96,
  mamifero: 0.35, molusco: 1.46, monstro: 0.58, morto_vivo: 1.05, peixe: 1.13,
  planta: 0.62, reptil: 0.54, verme: 2.03,
};

/** Grupos mínimos na faixa do sorteio. */
const MIN_GRUPOS = 6;
/** Faixa DENTRO do grupo escolhido — mais larga que `BAND_WIDTH` porque o
 *  grupo já foi decidido pela leitura. */
const BAND_WIDTH_NO_GRUPO = 6;

type Pontuada = { creature: BestiaryCreature; score: number };

/** ESPÉCIE e depois variante, entre quem está na faixa do topo do grupo:
 *  espécie com 20 variantes no catálogo não sai 20× mais. */
function sortearNoGrupo(lista: Pontuada[], rng: () => number, bandSize: number): BestiaryPick {
  const top = lista.reduce((m, s) => Math.max(m, s.score), -Infinity);
  const especies = new Map<string, Pontuada[]>();
  for (const s of lista) {
    if (s.score < top - BAND_WIDTH_NO_GRUPO) continue;
    const e = ESPECIE.get(s.creature)!;
    let variantes = especies.get(e);
    if (!variantes) especies.set(e, variantes = []);
    variantes.push(s);
  }
  const variantes = pick(rng, [...especies.values()]);
  const chosen = pick(rng, variantes);
  return { creature: chosen.creature, score: chosen.score, bandSize };
}

/**
 * Sorteio em níveis: GRUPO, depois espécie, depois variante.
 * ⚠️ 28/09/2026: sortear por entrada deixava o grupo refém de quantas
 * criaturas dele caíam perto do topo (7×). Cada grupo entra na faixa pela SUA
 * melhor criatura (a leitura continua decidindo quem entra), a faixa tem pelo
 * menos `MIN_GRUPOS`, e o peso por grupo é `GRUPO_PESO`.
 */
function sortearPorGrupo(porGrupo: Map<string, Pontuada[]>, rng: () => number): BestiaryPick {
  const grupos = [...porGrupo.entries()]
    .map(([g, lista]) => ({ g, lista, top: lista.reduce((m, s) => Math.max(m, s.score), -Infinity) }))
    .sort((a, b) => b.top - a.top);
  let faixa = grupos.filter(x => x.top >= grupos[0].top - BAND_WIDTH);
  if (faixa.length < MIN_GRUPOS) faixa = grupos.slice(0, MIN_GRUPOS);
  const pesos = faixa.map(x => GRUPO_PESO[x.g] ?? 1);
  let alvo = rng() * pesos.reduce((a, b) => a + b, 0);
  let idx = faixa.length - 1;
  for (let i = 0; i < faixa.length; i++) { alvo -= pesos[i]; if (alvo < 0) { idx = i; break; } }
  const bandSize = faixa.reduce((n, x) => n + x.lista.filter(s => s.score >= x.top - BAND_WIDTH).length, 0);
  return sortearNoGrupo(faixa[idx].lista, rng, bandSize);
}

/**
 * Linhagem completa de inspirações, um pick por estágio, em ordem de
 * evolução. O primeiro estágio usa EXATAMENTE a seleção clássica (mesma seed
 * `|bestiario` — a linhagem não muda a inspiração que já alimenta a geração);
 * cada estágio seguinte pontua o pool com o termo de proximidade ao pick
 * anterior e exclui os nomes já usados (evoluir é virar outra criatura).
 */
export function selectBestiaryLineage(
  axes: OracleAxes,
  seedKey: string,
  stages: readonly string[],
): Record<string, BestiaryPick> {
  const lineage: Record<string, BestiaryPick> = {};
  const used = new Set<string>();
  let prev: BestiaryCreature | null = null;
  for (const [i, stage] of stages.entries()) {
    const seedString = i === 0 ? `${seedKey}|bestiario` : `${seedKey}|bestiario|${stage}`;
    const pickForStage = selectFromPool(axes, seedString, prev, used);
    lineage[stage] = pickForStage;
    used.add(pickForStage.creature.nome);
    prev = pickForStage.creature;
  }
  return lineage;
}
