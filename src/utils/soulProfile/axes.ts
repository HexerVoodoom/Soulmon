// ---------------------------------------------------------------------------
// Eixos do oráculo a partir do perfil de alma.
//
// Portado de `teste-personalidade/src/lib/oracle/generate.ts`. É a peça que
// SUBSTITUI a metade "leitura" do `oracle.ts`: onde antes 8 elementos, 5
// papéis, 3 alinhamentos e 9 reinos saíam de um punhado de baldes discretos
// (signo solar, ascendente aproximado pela hora, animal chinês, rashi, 4
// números e 6 perguntas de quiz), agora saem de traços contínuos 0-100 do Big
// Five + HEXACO, dos eixos junguianos, da distribuição REAL do mapa astral e
// de 6 números da numerologia completa.
//
// Toda fórmula abaixo é uma soma ponderada documentada e determinística — sem
// RNG, ao contrário do desempate por hash do `oracle.ts` original, porque aqui
// os insumos já são contínuos.
//
// As tabelas de afinidade (`NUMBER_ELEMENTS`, `NUMBER_ROLES`,
// `NUMBER_ALIGNMENT`, `ROLE_ALIGNMENT`, `REALM_WEIGHTS`) são IMPORTADAS do
// `oracle.ts` de propósito: são vocabulário do jogo, não deste motor, e uma
// segunda cópia divergiria em silêncio (footgun 9 do CLAUDE.md).
// ---------------------------------------------------------------------------

import {
  ALIGNMENT_ORDER, ELEMENT_ORDER, REALM_ORDER, ROLE_ORDER,
  NUMBER_ALIGNMENT, NUMBER_ELEMENTS, NUMBER_ROLES, REALM_WEIGHTS, ROLE_ALIGNMENT,
  hashString,
  type AlignmentId, type ElementId, type RealmId, type RoleId,
} from '../oracle';
import { computeDominantClassElements } from './derivedElements';
import { CLASS_ELEMENT_ORDER, type ClassElementId, type OracleAxes } from './types';

export interface OracleAxesInput {
  /** Escores 0-100 dos fatores do Big Five + HEXACO. */
  traits: {
    openness: number;
    conscientiousness: number;
    extraversion: number;
    agreeableness: number;
    neuroticism: number;
    honestyHumility: number;
  };
  /** Escores 0-100 por faceta, chaveados "dimensão:faceta" — as mesmas chaves
   *  de `TraitScore.facets`. Opcional; cai no escore do traço-pai. */
  facets?: Record<string, number>;
  /** 0-100 na direção do PRIMEIRO polo de cada eixo (E, S, T, J). */
  jung: { EI: number; SN: number; TF: number; JP: number };
  /** Somas ponderadas cruas de elemento do mapa astral (`distribution.elements`). */
  astrologyElements: { fogo: number; terra: number; ar: number; 'água': number };
  /** Somas ponderadas cruas de polaridade (`distribution.polarities`). */
  astrologyPolarities: { diurno: number; noturno: number };
  /** Números centrais da numerologia lidos para afinidade de elemento/papel/
   *  alinhamento (caminho de vida, expressão, motivação, impressão, dia
   *  natalício, maturidade). */
  numerologyNumbers: number[];
  /** Proeminência planetária do mapa (shares somando 100 nos 10 corpos —
   *  `astrology/prominence.ts`). É a CONSTELAÇÃO ancorando os 11 elementos do
   *  class-system que não têm sinal psicométrico. Opcional: sem mapa, todo
   *  planeta vale 10 (neutro) e nenhum dos 11 ganha ou perde. */
  planetProminence?: Record<string, number>;
  /** Nascimento sem hora: sem casas, a proeminência fica mais chapada (`CLASSE_OFFSET_SEM_HORA`). */
  timeUnknown?: boolean;
}

function facet(inputs: OracleAxesInput, dimension: string, name: string, fallback: number): number {
  return inputs.facets?.[`${dimension}:${name}`] ?? fallback;
}

/**
 * Encolhe um eixo junguiano na direção do meio.
 *
 * Cada eixo (EI/SN/TF/JP) é medido por UM único item de escolha forçada, então
 * o escore nunca é um meio-termo: é exatamente 0 ou 100. Os coeficientes das
 * fórmulas abaixo foram calibrados assumindo variação contínua, como a dos
 * traços — com um insumo binário, o mesmo coeficiente vira um interruptor que
 * move o eixo em dezenas de pontos por causa de uma pergunta só.
 *
 * Medido: `alcance` (que carrega `jung.TF * 0.3`) e `magico` (que carrega dois
 * termos junguianos) venciam juntos 66% dos perfis numa simulação de 400,
 * contra 40% de linha de base para dois papéis entre cinco — pior que o
 * oráculo LEGADO, que ficava em 34%.
 *
 * Encolher pela metade preserva a MÉDIA do termo (o valor esperado de um
 * binário 0/100 continua 50) e corta o salto pela metade. O sinal continua
 * valendo; ele só para de decidir sozinho. Quando um formulário mais longo
 * tiver vários itens por eixo, o escore volta a ser contínuo e este
 * amortecedor pode subir para 1.
 */
const JUNG_DAMPING = 0.5;
function soft(axisScore: number): number {
  return 50 + (axisScore - 50) * JUNG_DAMPING;
}

/** Reescala um registro para que os valores somem 100, preservando zeros. */
function toShare<K extends string>(record: Record<K, number>, order: K[]): Record<K, number> {
  const total = order.reduce((sum, k) => sum + Math.max(0, record[k]), 0);
  if (total <= 0) {
    return Object.fromEntries(order.map((k) => [k, 100 / order.length])) as Record<K, number>;
  }
  return Object.fromEntries(
    order.map((k) => [k, Number(((Math.max(0, record[k]) / total) * 100).toFixed(2))])
  ) as Record<K, number>;
}

function argmax<K extends string>(record: Record<K, number>, order: K[]): K {
  return order.reduce((best, k) => (record[k] > record[best] ? k : best), order[0]);
}

/**
 * Constrói os eixos do oráculo a partir das leituras psicométrica, junguiana,
 * astrológica e numerológica.
 *
 * Os coeficientes abaixo foram calibrados empiricamente (simulação de 2000
 * perfis), não no olho: o critério é que nenhum elemento/papel/alinhamento/
 * reino tenha vantagem ESTRUTURAL sobre os outros — quem vence tem que vencer
 * pela pessoa, não pela forma da fórmula. Os comentários registram cada
 * assimetria encontrada e o que a corrigiu; mexer num coeficiente sem refazer
 * a simulação reabre exatamente o buraco que ele fechou.
 */
// ---- Calibração dos 20 elementos do class-system (dono, 26/12/2026: razão
// máx/mín do DOMINANTE ≤1,25× entre os 20). Antes, os 8 de nome compartilhado
// (escala crua do eixo) e os 12 ancorados em planeta tinham médias parecidas e
// variâncias diferentes: o argmax ia de ar 15,4% a vigor 0,57% (27×).
// Cada elemento é padronizado para a mesma média/desvio e recebe um offset que
// compensa o que vem DEPOIS (o ritual soma pontos só nos 8, assimetrias de
// planeta). Tabela: [média crua, desvio cru, offset], medida em população
// sintética (seeds 26122026 e 777, 30.000 perfis cada; nomes de
// `perfisSinteticos.ts`; 30% só as 6 perguntas). Há duas porque sem os 20
// itens os traços são neutros e a variância dos 8 cai pela metade. Mudou
// qualquer fórmula de `classElements` abaixo? Recalibre.
type Calibracao = Record<ClassElementId, readonly [number, number, number]>;
const CLASSE_ALVO_MEDIA = 46;
const CLASSE_ALVO_DESVIO = 14;
const CLASSE_CALIBRACAO: Record<'curto' | 'longo', Calibracao> = {
  curto: {
    fogo: [41.3, 12.68, -10.91],
    agua: [41.16, 11.27, -5.04],
    terra: [42.93, 11.51, -7.51],
    ar: [43.07, 12.47, -15.9],
    eletricidade: [47.08, 16.23, 18.61],
    arcano: [55.17, 16.12, 19.46],
    sombra: [40.10, 9.95, -30.92],
    luz: [44.65, 8.66, -10.96],
    vileza: [51.73, 12.09, 20.56],
    morte: [52.18, 16.22, 19.22],
    vida: [47.85, 16.69, 19.35],
    vigor: [46.68, 14.28, 18.98],
    marcial: [49.14, 16.52, 21.21],
    tempo: [48.25, 16.77, 19.61],
    som: [47.43, 16.5, 17.86],
    gravidade: [45.33, 14.43, 17.85],
    espaco: [44.66, 14.72, 17.64],
    fada: [51.32, 17.63, 19.62],
    industrial: [44.66, 6.61, -2.35],
    planta: [45.84, 6.97, -8.45],
  },
  longo: {
    fogo: [39.72, 14.15, -11.61],
    agua: [46, 14.1, -5.12],
    terra: [43.97, 15.34, -7.02],
    ar: [45.79, 15.82, -16.22],
    eletricidade: [46.87, 16.08, 18.57],
    arcano: [55.82, 15.72, 19.02],
    sombra: [38.61, 12.51, -30.54],
    luz: [50.36, 13.55, -11.01],
    vileza: [50.97, 11.87, 19.95],
    morte: [52.46, 15.81, 18.75],
    vida: [48.25, 16.41, 19.14],
    vigor: [46.86, 14.1, 18.64],
    marcial: [48.95, 16.21, 20.91],
    tempo: [48.28, 16.54, 19.52],
    som: [47.27, 16.28, 17.58],
    gravidade: [45.44, 14.21, 17.67],
    espaco: [44.71, 14.67, 17.25],
    fada: [51.94, 17.32, 19.09],
    industrial: [44.09, 20.4, -2.8],
    planta: [51.34, 14.28, -8.1],
  },
};

// Sem hora de nascimento não há bônus de casa angular e os cósmicos variam menos: offset EXTRA desse recorte, somado
// ao de cima. Medido com seed 777 (15.000 perfis por caminho); conferido com 27122026.
export const CLASSE_OFFSET_SEM_HORA: Record<'curto' | 'longo', Partial<Record<ClassElementId, number>>> = {
  curto: { fogo: -2.39, agua: -1.46, terra: -1.2, ar: -2, eletricidade: 0.87, arcano: 1.41, sombra: 0.05, luz: -0.93, vileza: 0.93, morte: 1.47, vida: 1.2, vigor: 0.43, marcial: 0.84, tempo: 0.85, som: 0.98, gravidade: 1.16, espaco: -0.24, fada: 0.88, industrial: -0.62, planta: -1 },
  longo: { fogo: -0.69, agua: -1.55, terra: -1.61, ar: -0.84, eletricidade: 0.51, arcano: 1.23, sombra: -1.57, luz: -0.34, vileza: 0.65, morte: 0.99, vida: 0.94, vigor: 0.41, marcial: 0.31, tempo: 0.54, som: 1.19, gravidade: 0.47, espaco: 0.26, fada: 0.86, industrial: -1.02, planta: -0.02 },
};

export function generateOracleAxes(inputs: OracleAxesInput): OracleAxes {
  const { traits, jung, astrologyElements, astrologyPolarities, numerologyNumbers } = inputs;

  // ---- Elementos: a divisão de elementos do próprio mapa astral é o sinal
  // primário dos quatro elementos com que ele divide o nome; os traços entram
  // como empurrão secundário, que é o que deixa duas pessoas igualmente
  // "terra" no mapa registrarem curiosidade/organização diferentes.
  //
  // Atenção: agua/fogo/terra/ar dividem UM pool astrológico de 60 pontos entre
  // os 4 (média ~15 cada, não 60), enquanto sombra/luz/planta/industrial
  // puxam cada um de termos de traço independentes e não compartilhados.
  // sombra/luz empilhavam ainda um bônus de polaridade (até 20) EM CIMA de um
  // termo de traço de peso cheio (até 60), o que lhes dava teto e média
  // estruturalmente maiores que os de todo mundo — e isso, combinado com o
  // peso de `akasha` ser exatamente `{ luz: 3, sombra: 3 }` (o único reino que
  // dobra dois elementos a peso cheio), fazia akasha vencer uma fatia
  // desproporcional dos perfis independentemente da pessoa.
  const astroTotal =
    astrologyElements.fogo + astrologyElements.terra + astrologyElements.ar + astrologyElements['água'] || 1;
  // ar e terra têm a mesma forma de fórmula que agua/fogo, mas NUMBER_ELEMENTS
  // dá ao ar um bônus primário (+6) em 2 dos 12 números (3 e 5) contra 1 do
  // terra (4) — assimetria real da tabela (copiada, e de resto intocada) que
  // puxava ar acima de terra na simulação. Compensado nos coeficientes de
  // traço, não mexendo na tabela de numerologia.
  const elements: Record<ElementId, number> = {
    // agua e fogo tinham o mesmo 0.4, mas o quiz do ritual (reaplicado por
    // cima destes eixos) empurra fogo mais que agua (~1,25 vs ~0,97 esperado
    // por perfil) e a amabilidade se dilui entre agua/planta/luz — no agregado
    // de 200 perfis agua raspava o piso de 4% de dominância. 0.4→0.44 devolve
    // a paridade efetiva sem tocar a direção (amabilidade→agua segue).
    agua: (astrologyElements['água'] / astroTotal) * 60 + traits.agreeableness * 0.44,
    fogo: (astrologyElements.fogo / astroTotal) * 60 + traits.extraversion * 0.4,
    terra: (astrologyElements.terra / astroTotal) * 60 + traits.conscientiousness * 0.47,
    ar: (astrologyElements.ar / astroTotal) * 60 + traits.openness * 0.35,
    // ⚠️ `sombra` dominava **3,8%** dos perfis (medido em 600 pelo pipeline
    // real, 22/09/2026), a metade do penúltimo — e a causa NÃO era a média,
    // que já estava em linha com as outras sete. Era a VARIÂNCIA: quem ganha
    // o argmax precisa de PICO, e `sombra` era a única sem nenhuma das duas
    // fontes de pico deste arquivo. Não divide o pool astrológico de 60 (isso
    // é dos quatro clássicos, que por isso sobem a 40+ num mapa concentrado)
    // e é primária em UM dos doze números de `NUMBER_ELEMENTS` (o 7) e
    // secundária em nenhum, contra seis primários de `luz`. Sobrava-lhe o
    // neuroticismo, que é NEUTRO no caminho das 6 perguntas — metade dos
    // jogadores.
    //
    // O conserto tem duas partes, e a segunda é a que importa:
    //
    //   1. `sombra` passa a beber do pool astrológico, pela fatia
    //      água+terra — que é o que "noturno" SIGNIFICA no mapa, então o
    //      sinal é temático e não remendo. É daí que vem o pico.
    //   2. **o −20 é um deslocamento, não um corte de peso.** Subtrair
    //      constante derruba a MÉDIA sem tocar a variância, e era disso que
    //      se precisava: `sombra` é vocabulário COMPARTILHADO — o
    //      `classElements` lá embaixo a repassa crua —, e do outro lado ela
    //      já era a MAIS comum dos 17 (15,7%). Levantar o nível dela
    //      consertava o jogo e estourava o class-system: medido, 0,45→0,38 no
    //      neuroticismo com a polaridade a 26 dava 8,8% de dominância aqui e
    //      **22,1%** lá, reprovando `classeElementoOcorrencia.test.ts`.
    //
    // Por isso o coeficiente do neuroticismo fica em 0,45: baixá-lo era o
    // caminho que apagava o sentido psicológico de `sombra` (foram medidos
    // 0,05 e 0,10 — funcionavam pelo motivo errado).
    // Medido depois: dominância 10,3% aqui (par de `industrial`, 10,7%) e
    // 15,7% no class-system — **exatamente a mesma de antes**, que é o ponto.
    // Réguas: `elementoOcorrencia.test.ts` e `classeElementoOcorrencia.test.ts`.
    sombra: Math.max(0, traits.neuroticism * 0.45 + (100 - traits.honestyHumility) * 0.15 +
      (astrologyPolarities.noturno / (astrologyPolarities.diurno + astrologyPolarities.noturno || 1)) * 12 +
      ((astrologyElements['água'] + astrologyElements.terra) / astroTotal) * 40 - 20),
    luz: traits.honestyHumility * 0.45 +
      (astrologyPolarities.diurno / (astrologyPolarities.diurno + astrologyPolarities.noturno || 1)) * 12 +
      traits.agreeableness * 0.15,
    planta: traits.agreeableness * 0.4 +
      facet(inputs, 'conscientiousness', 'persistência', traits.conscientiousness) * 0.4,
    // Este teste define UMA faceta por traço ("organização" para
    // conscienciosidade — ver questions.ts), então "prudência" sempre cai no
    // mesmo traits.conscientiousness de que "organização" já é derivada.
    // Empilhar os dois termos nesse único traço (0.5+0.3) dava ao industrial
    // quase o dobro do peso efetivo de traço único de todos os outros
    // elementos, e ele vencia o argmax ~31% das vezes numa simulação de 2000
    // perfis (esperado ~12,5%). Misturar jung.JP ("estrutura" — tematicamente
    // o mesmo sinal organizado/metódico, mas insumo genuinamente
    // independente) espalha esse peso por duas fontes não correlacionadas em
    // vez de contar a mesma duas vezes.
    // O 0.25 do JP deixava o industrial com a menor média neutra depois do ar
    // e, sem astro nem numerologia fortes por ele, ele caía a 3,5% do agregado
    // em parte das simulações de 200 perfis (meta: todo elemento ≥4%).
    // 0.25→0.29 devolve ~2 pontos de média neutra pela fonte INDEPENDENTE
    // (jung), sem reabrir a dupla contagem de conscienciosidade descrita acima.
    industrial: facet(inputs, 'conscientiousness', 'organização', traits.conscientiousness) * 0.5 +
      soft(jung.JP) * 0.29,
  };
  // Bônus primário/secundário da numerologia, espelhando o próprio
  // `addScore(primary, pts); addScore(secondary, 1)` do oracle.ts — dar +6 aos
  // dois deixava "luz" (primário OU secundário em 6 dos 12 números, o dobro de
  // qualquer outro) ainda mais desproporcionalmente provável de dominar.
  for (const n of numerologyNumbers) {
    const [primary, secondary] = NUMBER_ELEMENTS[n] ?? [];
    if (primary) elements[primary] += 6;
    if (secondary) elements[secondary] += 1;
  }

  // ---- Papéis: físico/tanque/alcance reaproveitam a mesma divisão
  // astrológica que move fogo/terra/ar/água — o oracle.ts faz o mesmo via
  // elemento do signo → papel. Mágico, em vez disso, segue Abertura e o eixo
  // Sensação↔iNtuição (100 − SN, já que SN pontua na direção de Sensação).
  //
  // "prudência" e "assertividade" não são facetas que este teste coleta (só
  // existe uma por traço), então todo uso delas cai no escore do traço. Tudo
  // bem onde o papel mistura sinais não relacionados, mas suporte/tanque/
  // fisico apoiavam-se cada um num único traço com coeficiente (0.7/0.5/0.6)
  // bem acima do maior do magico (0.4), o que lhes dava variância maior e os
  // fazia vencer o argmax muito acima da linha de base de 1 em 5 (suporte
  // ~29%, tanque ~25%, magico ~9,5%). Nenhum termo primário passa de ~0.45.
  const roles: Record<RoleId, number> = {
    // No caminho só-6-perguntas todo traço fica em 50, então quem decide é a
    // MÉDIA NEUTRA de cada fórmula — e a do suporte era a menor das cinco
    // (22,5 + água·30 + 5), enquanto o quiz do ritual é quem menos o empurra
    // (1 opção primária, contra ~5 perguntas que tocam alcance). Medido em 200
    // perfis: suporte dominava 8% do caminho curto. Amabilidade 0.45→0.52
    // sobe a média neutra sem mudar a direção do sinal.
    suporte: traits.agreeableness * 0.52 + (astrologyElements['água'] / astroTotal) * 30 +
      (100 - traits.honestyHumility) * 0.1,
    tanque: facet(inputs, 'conscientiousness', 'prudência', traits.conscientiousness) * 0.35 +
      (100 - traits.neuroticism) * 0.3 + (astrologyElements.terra / astroTotal) * 20,
    fisico: facet(inputs, 'extraversion', 'assertividade', traits.extraversion) * 0.55 +
      (astrologyElements.fogo / astroTotal) * 40,
    // Ao contrário dos outros 4, magico não tem termo astrológico diluindo-o
    // (fisico/tanque/alcance/suporte misturam uma fatia COMPARTILHADA, que na
    // média fica bem abaixo do próprio máximo por ser dividida em 4) — então
    // seus 3 termos independentes somavam peso cheio (1.0) e superavam
    // estruturalmente todos os outros papéis na média.
    magico: traits.openness * 0.4 + soft(100 - jung.SN) * 0.22 + soft(100 - jung.JP) * 0.13,
    // O termo astro_ar do alcance compõe com o próprio bônus de ar na tabela
    // de elementos, e ar é o alvo primário/secundário mais frequente da
    // numerologia — então alcance pegava carona nesse mesmo sinal correlato.
    // Além disso a média neutra dele era a MAIOR das cinco (20 + 15 + ar·25),
    // e é nela que o caminho só-6 inteiro se apoia — com o empurrão extra do
    // quiz, alcance dominava 31-46% do caminho curto. Prudência 0.4→0.33 e
    // TF 0.3→0.25 nivelam a média neutra; os sinais seguem os mesmos.
    alcance: facet(inputs, 'conscientiousness', 'prudência', traits.conscientiousness) * 0.33 +
      soft(jung.TF) * 0.25 + (astrologyElements.ar / astroTotal) * 25,
  };
  for (const n of numerologyNumbers) {
    roles[NUMBER_ROLES[n]] += 4;
  }

  // ---- Alinhamento: o papel puxa para o alinhamento que o oracle.ts já mapeia
  // para ele; Extroversão/assertividade reforça Poder, Honestidade-Humildade
  // baixa (busca de status) reforça mais, e Abertura reforça Harmonia.
  //
  // ROLE_ALIGNMENT manda 2 papéis para harmonia, 2 para benevolencia e só 1
  // (fisico) para poder — somar os escores crus dos papéis dava a poder
  // aproximadamente metade do sinal derivado de papel dos outros dois,
  // independentemente da pessoa (poder vencia ~20% contra 43% da benevolencia,
  // para 3 opções com linha de base ~33%). Dividir pela quantidade de papéis
  // que alimentam cada alinhamento remove essa assimetria de contagem.
  const rolesPerAlignment: Record<AlignmentId, number> = { poder: 0, harmonia: 0, benevolencia: 0 };
  for (const role of ROLE_ORDER) rolesPerAlignment[ROLE_ALIGNMENT[role]]++;
  const alignments: Record<AlignmentId, number> = { poder: 0, harmonia: 0, benevolencia: 0 };
  for (const role of ROLE_ORDER) {
    const target = ROLE_ALIGNMENT[role];
    alignments[target] += (roles[role] * 0.5) / rolesPerAlignment[target];
  }
  // Com o termo de papel já sem divisão, os bônus de poder passavam dos outros
  // dois — aparados, e o de benevolencia subido para compensar a amabilidade
  // ser um dos sinais de papel "macios" (diluídos pelo astro).
  alignments.poder += facet(inputs, 'extraversion', 'assertividade', traits.extraversion) * 0.2 +
    (100 - traits.honestyHumility) * 0.15;
  alignments.harmonia += traits.openness * 0.3;
  alignments.benevolencia += traits.agreeableness * 0.4;
  for (const n of numerologyNumbers) {
    alignments[NUMBER_ALIGNMENT[n]] += 4;
  }
  // Compensação estrutural dos CAMINHOS, no mesmo espírito do
  // `REALM_SPLIT_COMPENSATION` dos reinos (abaixo). ⚠️ Achado do Loop B
  // (28/09/2026, N=400, pipeline real): harmonia vencia 44% das leituras
  // ANTES do ritual (benevolência 25%, poder 31%) — o caminho é o que decide
  // qual das 3 linhas de evolução o jogador vê primeiro, então ele precisa
  // vencer pela pessoa, não pela forma da fórmula. Calibrado por medição até
  // os três ficarem perto de 1/3; régua `alinhamentoElemento.test.ts`.
  const ALIGNMENT_COMPENSATION: Record<AlignmentId, number> = { poder: 0.5, harmonia: -1, benevolencia: 0.5 };
  for (const a of ALIGNMENT_ORDER) alignments[a] += ALIGNMENT_COMPENSATION[a];

  // ---- Peso do CAMINHO sobre o elemento (pedido do dono, 28/09/2026):
  // "cada um dos 3 caminhos [tenha] 1/3 dos elementos neutro, 1/3 favorecido
  // e 1/3 dificultado [...] talvez 20% de influência". Tabela declarada, não
  // fórmula — mais fácil de auditar e de o dono corrigir do que coeficientes
  // escondidos em soma ponderada. Cada caminho classifica os 8 elementos (3
  // favorecidos / 3 neutros / 2 dificultados — a partição mais perto de
  // terços que FECHA sem duplicar dificultado no mesmo elemento em dois
  // caminhos, ver nota de robustez abaixo) e o efeito é um multiplicador
  // flat de ±20% sobre o escore CRU do elemento — modesto de propósito:
  // nenhum par vira impossível (`elementoOcorrencia.test.ts` segue travando
  // o piso de 5% por elemento), só mais ou menos provável dentro do que a
  // pessoa já é.
  //
  // A lógica temática (não é psicologia real, é vocabulário de jogo):
  // - `poder` (domínio, força, assertividade) favorece o intenso/
  //   confrontador (fogo/sombra/terra), dificulta o gentil (agua/luz) — é
  //   aqui que poder+sombra fica fácil.
  // - `benevolencia` (cuidado, bondade) favorece o gentil/nutritivo
  //   (luz/agua/planta), dificulta o frio/intenso (sombra/industrial) — é
  //   aqui que benevolencia+luz fica fácil e benevolencia+sombra fica
  //   difícil (nunca impossível — dificultado é ×0.8, não zero).
  // - `harmonia` (equilíbrio, abertura) favorece o que flui/estrutura
  //   (ar/agua/industrial), dificulta os dois elementos "quentes"
  //   (fogo/terra) — fica de fora dos extremos sombra/luz de propósito
  //   (neutro nos dois), porque `harmonia` é o caminho mais comum
  //   (`ROLE_ALIGNMENT` manda 2 papéis pra ele) e dificultar um elemento já
  //   fragilizado (sombra) em DOIS dos três caminhos foi medido derrubando a
  //   dominância dele abaixo do piso de 5% — cada elemento historicamente
  //   fraco (sombra/luz/planta/industrial/agua — ver os comentários deles
  //   acima) recebe DIFICULTADO em NO MÁXIMO um caminho.
  //
  // Réguas: `elementoOcorrencia.test.ts` (piso/teto de dominância intactos)
  // e `alinhamentoElemento.test.ts` (a assimetria pedida, nova).
  const FAVORECIDO = 1.15;
  const DIFICULTADO = 0.85;
  const ALIGNMENT_ELEMENT_AFFINITY: Record<AlignmentId, Partial<Record<ElementId, number>>> = {
    poder: {
      fogo: FAVORECIDO, sombra: FAVORECIDO, terra: FAVORECIDO,
      agua: DIFICULTADO, luz: DIFICULTADO,
    },
    harmonia: {
      ar: FAVORECIDO, agua: FAVORECIDO, industrial: FAVORECIDO,
      fogo: DIFICULTADO, terra: DIFICULTADO,
    },
    benevolencia: {
      luz: FAVORECIDO, agua: FAVORECIDO, planta: FAVORECIDO,
      sombra: DIFICULTADO, industrial: DIFICULTADO,
    },
  };
  const dominantAlignment = argmax(alignments, ALIGNMENT_ORDER);
  const affinity = ALIGNMENT_ELEMENT_AFFINITY[dominantAlignment];
  for (const e of ELEMENT_ORDER) {
    elements[e] *= affinity[e] ?? 1;
  }

  // ---- Reinos: escore dos elementos pela tabela de geografia do mundo do
  // próprio Soulmon, mais o mesmo tipo de "assinatura" determinística por
  // pessoa que o oracle.ts adiciona (`hashString(...) % 4`) — sem ela, todo
  // mundo cujos escores de elemento caem num formato parecido (comum, já que
  // vários reinos compartilham elementos) converge para o MESMO reino sempre;
  // a assinatura quebra isso sem tornar o resultado menos determinístico.
  // Piso estrutural por reino: a pergunta "lugar" do ritual (ORACLE_QUESTIONS,
  // reaplicada por cima destes eixos no generateOracle) dá +4 CONCENTRADO a
  // oceano/picos/floresta/campina, mas as opções guarda-chuva dividem o mesmo
  // orçamento — "extremos" racha 2/2 (deserto/gelo) e "oculto" racha 2/1/1
  // (cavernas/pantano/akasha). Numa escala em que o share médio de reino é ~11,
  // +1 contra +4 é estrutural, não gosto: medido em 200 perfis, pantano ficava
  // em 2% e akasha em 1,5% do agregado (fantasmas). A pergunta é vocabulário do
  // ritual (oracle.ts), então a compensação vive AQUI, como piso na escala crua
  // (~220/reino) pré-normalização — calibrado por simulação até todo reino
  // passar de 3% sem derrubar os concentrados.
  // gelo divide o +2 de "extremos" com o deserto, mas o deserto ainda soma o
  // bônus de alinhamento poder e elementos fortes (fogo/terra) — o gelo não
  // tem nada disso e oscilava em 2,5-4% no agregado; o piso menor reflete o
  // racha 2/2 (metade do buraco dos 2/1/1).
  // ⚠️ Recalibrada em 28/09/2026 (pedido do dono: chance proporcional), junto
  // com `RITUAL_REALM_SCALE` (`oracle.ts`), que igualou o peso do ritual por
  // reino (floresta esperava 1,17 ponto por pessoa, akasha 0,17). Medido em
  // 600 perfis / 2 seeds pelo resultado final: antes akasha 1,5% e floresta
  // 21%; depois todos os nove entre 10,3% e 12%. Régua:
  // `criacaoDistribuicao.test.ts`.
  const REALM_SPLIT_COMPENSATION: Partial<Record<RealmId, number>> = {
    pantano: 36, akasha: 54, gelo: 16, deserto: -22, floresta: 8, cavernas: 10, oceano: 6, picos: -12, campina: -10,
  };
  const inputKey = JSON.stringify(inputs);
  const realms: Record<RealmId, number> = Object.fromEntries(
    REALM_ORDER.map((realm) => {
      const score = Object.entries(REALM_WEIGHTS[realm]).reduce(
        (sum, [el, weight]) => sum + (weight ?? 0) * elements[el as ElementId],
        0
      );
      return [realm, score + (REALM_SPLIT_COMPENSATION[realm] ?? 0) + (hashString(`${inputKey}|${realm}`) % 4)];
    })
  ) as Record<RealmId, number>;

  // ---- Ponte com o class-system: os 6 elementos de nome compartilhado são
  // copiados direto; os outros 11 não têm sinal ancorado nos dados e ficam num
  // piso pequeno, para que quem consome consiga distinguir "não modelado"
  // (isto) de "modelado e pontuou zero" sem divisão por zero.
  // Os 11 elementos sem nome compartilhado deixam de ser piso fixo: a
  // CONSTELAÇÃO os ancora, pela proeminência planetária do mapa
  // (astrology/prominence.ts) e pela associação clássica planeta→elemento —
  // Marte→marcial, Saturno→tempo, Urano→eletricidade, Plutão→morte,
  // Mercúrio→som, Vênus→vida, Júpiter→espaço, Lua+Saturno→gravidade (maré e
  // peso), Netuno→arcano. Sem mapa (perfil legado), proeminência neutra (10)
  // e os 11 ficam no BASE — presentes, nunca dominantes.
  //
  // O que carrega sinal é o DESVIO do neutro, não o share cru: em 800 mapas
  // reais os shares grudam na média (p50 9,9 · p90 15,4 · p99 18,6 · máx
  // ~23), então escalar o valor mal separa um mapa marcante de um comum.
  // GAIN amplifica o desvio: planeta mediano → elemento ≈ BASE; planeta no
  // p99 → BASE+36.
  //
  // ⚠️ **BASE era 15, e virou 45 em 22/09/2026** (decisão do dono: "o
  // class-system deve ser explorado ao máximo, com mesma chance pra todas as
  // combinações e classes").
  //
  // O 15 vinha com a justificativa de que o cósmico competiria "SÓ nos mapas
  // em que o planeta realmente domina". O efeito medido disso era uma escala
  // INCOMENSURÁVEL: os 6 compartilhados entram na escala crua do eixo de
  // elementos (25-55) e os 11 cósmicos numa âncora de base 15, então o
  // cósmico só alcançava o clássico no p99 de proeminência. Medido em 400
  // perfis pelo pipeline real: clássicos com média 9,4 contra 4,0 dos
  // cósmicos (**2,4× de vantagem estrutural**), e **7 dos 17 nunca
  // dominavam**. A razão era idêntica nos dois caminhos do ritual (2,36× só
  // com as 6 perguntas, 2,41× com os 20 itens), o que descarta a camada
  // psicométrica como causa.
  //
  // 45 emparelha as duas escalas. A/B com protocolo idêntico (800 perfis ×
  // mega+ultra = 1600 fichas):
  //
  //   | | BASE 15 | BASE 45 |
  //   | classes que VENCEM      | 70/79  | 75/79  |
  //   | classes que QUALIFICAM  | 77/79  | 79/79  |
  //   | pares destravados       | 102/136| 132/136|
  //
  // `arauto_do_fim` e `demiurgo_absoluto`, que NUNCA se qualificavam, passam
  // a existir. Continua calibrado por simulação com mapas REAIS, como os
  // demais coeficientes — a régua viva é `classeElementoOcorrencia.test.ts`.
  const P = (body: string) => inputs.planetProminence?.[body] ?? 10;
  const dev = (body: string) => P(body) - 10;
  const ANCHOR_BASE = 45;
  const ANCHOR_GAIN = 4.2;
  const anchored = (d: number, extra: number) => Math.max(0, ANCHOR_BASE + d * ANCHOR_GAIN + extra);
  const assertividade = facet(inputs, 'extraversion', 'assertividade', traits.extraversion);
  const classElements: Record<ClassElementId, number> = {
    fogo: elements.fogo, agua: elements.agua, terra: elements.terra, ar: elements.ar,
    sombra: elements.sombra, luz: elements.luz,
    eletricidade: anchored(dev('Urano'), traits.extraversion * 0.06),
    arcano: anchored(dev('Netuno'), traits.openness * 0.1 + soft(100 - jung.SN) * 0.06),
    // ⚠️ **`vileza` DEIXOU de ser só Plutão em 22/09/2026** (decisão do dono:
    // desacoplar). Antes ela era `dev('Plutão') * 0.9` contra o `1.0` de
    // `morte` — mesmo planeta, fator menor —, e o termo que deveria separá-las
    // (Honestidade-Humildade baixa × neuroticismo) é NEUTRO no caminho das 6
    // perguntas, que é metade dos jogadores. Resultado medido: as médias das
    // duas ficavam empatadas (5,78 × 5,79) e `vileza` era a ÚNICA dos 17 que
    // nunca chegava a dominar uma ficha — `morte` levava o topo nos picos.
    //
    // Agora ela é a soma dos DOIS maléficos clássicos: Plutão (decomposição,
    // o submundo) e Marte (violência). É a mesma forma que `vigor`,
    // `gravidade` e `espaco` já usam — mistura de dois corpos —, e dá à
    // `vileza` um mapa próprio em que dominar: quem tem Marte forte e Plutão
    // médio agora a alcança, e antes não alcançava nada.
    vileza: anchored(dev('Plutão') * 0.55 + dev('Marte') * 0.55, (100 - traits.honestyHumility) * 0.12),
    morte: anchored(dev('Plutão'), traits.neuroticism * 0.12),
    vida: anchored(dev('Vênus'), traits.agreeableness * 0.08),
    vigor: anchored(dev('Marte') * 0.65 + dev('Sol') * 0.65, traits.conscientiousness * 0.05),
    marcial: anchored(dev('Marte'), assertividade * 0.08),
    tempo: anchored(dev('Saturno'), soft(jung.JP) * 0.06),
    som: anchored(dev('Mercúrio'), traits.extraversion * 0.06),
    gravidade: anchored(dev('Lua') * 0.65 + dev('Saturno') * 0.65, 0),
    espaco: anchored(dev('Júpiter') * 0.85 + dev('Urano') * 0.4, 0),
    // 25/10/2026 — três bases novas no class-system. `planta` e `industrial`
    // já existiam no oráculo com o MESMO nome, então entram como os outros 6
    // compartilhados: cópia direta. `fada` não tem par no oráculo e entra pela
    // constelação, como os 11 cósmicos: Vênus (encanto, amor) + Netuno
    // (ilusão, sonho), com amabilidade e abertura como empurrão de traço.
    // Ganho 0,8 (e não 0,6): com 0,6 `fada` dominava 0,7% das fichas ultra e 0% das rookie em 600 perfis;
    // com 0,8, 3,3% / 1,2% — dentro da faixa dos cósmicos (vileza 0,2 · espaço 0,8 · morte 3,5).
    planta: elements.planta,
    industrial: elements.industrial,
    fada: anchored(dev('Vênus') * 0.8 + dev('Netuno') * 0.8, traits.agreeableness * 0.06 + traits.openness * 0.05),
  };

  // Traços todos neutros = nenhum item respondido (caminho das 6 perguntas).
  const caminho = Object.values(traits).every((v) => v === 50) ? 'curto' : 'longo';
  for (const el of CLASS_ELEMENT_ORDER) {
    const [media, desvio, base] = CLASSE_CALIBRACAO[caminho][el];
    const offset = base + (inputs.timeUnknown ? CLASSE_OFFSET_SEM_HORA[caminho][el] ?? 0 : 0);
    classElements[el] = Math.max(0, CLASSE_ALVO_MEDIA + ((classElements[el] - media) / desvio) * CLASSE_ALVO_DESVIO + offset);
  }

  const sharedClassElements = toShare(classElements, CLASS_ELEMENT_ORDER);

  return {
    elements: toShare(elements, ELEMENT_ORDER),
    roles: toShare(roles, ROLE_ORDER),
    alignments: toShare(alignments, ALIGNMENT_ORDER),
    realms: toShare(realms, REALM_ORDER),
    classElements: sharedClassElements,
    dominantElement: argmax(elements, ELEMENT_ORDER),
    dominantRole: argmax(roles, ROLE_ORDER),
    dominantAlignment,
    dominantRealm: argmax(realms, REALM_ORDER),
    dominantClassElements: computeDominantClassElements(sharedClassElements),
  };
}
