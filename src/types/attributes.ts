export interface AttributePoints {
  power: number;
  harmony: number;
  benevolence: number;
}

import type { ActivityCategory } from './categories';
export type { ActivityCategory } from './categories';

/** Alinhamento do oráculo → galho de evolução. Era um mapa LOCAL do
 *  `EvolutionPath`; virou compartilhado quando o `EvoTrail` da Home passou a
 *  precisar dele — duas cópias divergiriam em silêncio (footgun 9). Chaves em
 *  união literal (e não `AlignmentId` de utils/oracle) de propósito: evita
 *  import de módulo de lógica num módulo de dados, e o TS estrutural aceita. */
export const ALIGN_TO_ATTR: Record<'poder' | 'harmonia' | 'benevolencia', 'power' | 'harmony' | 'benevolence'> = {
  poder: 'power',
  harmonia: 'harmony',
  benevolencia: 'benevolence',
};

/**
 * Tipo ABSOLUTO (nome do dono, 12/11/2026): o estágio Ultra reúne os três tipos ao mesmo tempo, ou seja, é NEUTRO. Só rótulo/dado de
 * exibição: NÃO é um `AlignmentId`/atributo (o motor já trata o Ultra sem branch: `creatureFormId` devolve 'ultra') e não entra em
 * nenhuma conta de combate, vantagem ou balanceamento. REGISTRO §310.
 */
export const ABSOLUTE_TYPE = { id: 'absoluto', pt: 'Absoluto', en: 'Absolute' } as const;

/**
 * Pontos por atividade concluída em cada categoria (Poder/Harmonia/Benevolência).
 * REGRA (D-119, dono, 09/12/2026; REGISTRO §D119-CATEGORIAS, revoga o teto de 2 do §298): toda categoria soma 3 e o conjunto
 * é equilibrado (10/10/10): 3 perfis puros (corpo P, mente H, relações B), as 6 combinações 2+1 uma vez cada e 1 neutra (finanças).
 * Sem migração: pontos já acumulados no save não mudam. Travado por `types/categories.contract.test.ts`.
 */
export const CATEGORY_ATTRIBUTES: Record<ActivityCategory, AttributePoints> = {
  corpo:        { power: 3, harmony: 0, benevolence: 0 },
  mente:        { power: 0, harmony: 3, benevolence: 0 },
  relacoes:     { power: 0, harmony: 0, benevolence: 3 },
  foco:         { power: 2, harmony: 1, benevolence: 0 },
  criatividade: { power: 2, harmony: 0, benevolence: 1 },
  aprendizado:  { power: 1, harmony: 2, benevolence: 0 },
  sono:         { power: 0, harmony: 2, benevolence: 1 },
  proposito:    { power: 1, harmony: 0, benevolence: 2 },
  casa:         { power: 0, harmony: 1, benevolence: 2 },
  financas:     { power: 1, harmony: 1, benevolence: 1 },
};

export const XP_THRESHOLDS = {
  champion: 600,      // Rookie → Champion (7 days)
  ultimate: 1000,     // Champion → Ultimate (9 days)
  mega: 1500,         // Ultimate → Mega (11 days)
  itto: 2300,         // Mega → Itto Mode (14 days)
};

export type BranchType = 'power' | 'harmony' | 'benevolence';

/** Cor de cada atributo (Poder/Harmonia/Benevolência) — FONTE ÚNICA DA VERDADE.
 *  Toda tela que pinta um atributo importa daqui; não redeclare localmente. */
export const ATTR_COLOR: Record<BranchType, string> = {
  power: '#22A900',   // Poder
  harmony: '#009ED8',    // Harmonia
  benevolence: '#E69600', // Benevolência
};

/** Cor dos RAMOS da árvore de evolução (dono, 24/11/2026): glow, conectores e os brasões do PPT. Benevolência é ouro de verdade; `ATTR_COLOR` (âmbar) segue nos demais lugares. */
export const ARVORE_COR: Record<BranchType, string> = { power: ATTR_COLOR.power, harmony: ATTR_COLOR.harmony, benevolence: '#F2C230' };

/**
 * Cor do CAMINHO no ÍCONE DE ESTÁGIO (decisão do dono, 14/11/2026, REGISTRO §369): Poder verde, Harmonia azul,
 * Benevolência amarelo, nos valores que o dono deu para o ícone (mais claros que `ATTR_COLOR`: tingem um pixel art
 * de 16 px sobre a plaquinha translúcida). Só o `EstagioIcone` lê isto; rookie e ultra não têm caminho e ficam no
 * neutro. Não é cor de TEXTO (o amarelo sobre fundo claro não passa contraste; por isso o ícone tingido leva contorno escuro).
 */
export const CAMINHO_COR: Record<BranchType, string> = {
  power: '#4cd964',       // Poder, rgb(76, 217, 100)
  harmony: '#4aa3ff',     // Harmonia, rgb(74, 163, 255)
  benevolence: '#ffd23f', // Benevolência, rgb(255, 210, 63)
};

/**
 * Cor do ícone de estágio de uma forma SEM caminho (rookie, ultra, tier de inimigo sem ramo, formas legadas) — branco quente/creme
 * (REGISTRO §394, dono 15/11/2026). Dono único, ao lado de `CAMINHO_COR`: nenhum componente repete o hex.
 */
export const CAMINHO_SEM_COR = '#fff1d6'; // rgb(255, 241, 214)

/** A cor do ícone de estágio para um caminho; `undefined`/`null` = forma sem caminho = creme. */
export const corDoCaminho = (caminho: BranchType | null | undefined): string => (caminho ? CAMINHO_COR[caminho] : CAMINHO_SEM_COR);

/**
 * NOME que o jogador vê — FONTE ÚNICA DA VERDADE, pelo mesmo motivo da cor.
 *
 * `power`/`harmony`/`benevolence` são identificadores INTERNOS, herdados do fork.
 * ⚠️ Este comentário justificava mantê-los "porque aparecem em save de quem já
 * joga" — não havia quem (07/09/2026). O motivo real de ficarem é outro e é
 * bom: são palavras genéricas (não são marca de ninguém), estão em dezenas de
 * arquivos e nos três campos do save, e trocá-las não entrega nada ao jogador,
 * que **nunca as vê**. Ele conhece Poder, Harmonia e Benevolência — e é isso
 * que esta tabela garante.
 *
 * Este mapa estava DUPLICADO em `EvolutionPath.tsx` e `PlayerDetailModal.tsx`,
 * e a `StatsPage` não usava nenhum dos dois — mostrava "Power / Harmony / Benevolence"
 * cru, e só em inglês. É o mesmo padrão de "regra copiada diverge em silêncio"
 * do footgun 9 do CLAUDE.md, e é por isso que ele vive aqui agora.
 */
export const ATTR_LABEL: Record<BranchType, { pt: string; en: string }> = {
  power: { pt: 'Poder', en: 'Power' },
  harmony: { pt: 'Harmonia', en: 'Harmony' },
  benevolence: { pt: 'Benevolência', en: 'Benevolence' },
};

/**
 * NÃO EXISTE `ATTR_ICON` AQUI — de propósito, e a ausência é a decisão.
 *
 * O desenho de cada atributo é UM SÓ no app inteiro: os SVG inline de
 * `components/AlignmentIcons.tsx` (`PowerIcon`/`HarmonyIcon`/
 * `BenevolenceIcon`), que já são a arte usada por `EvolutionPath` e
 * `PlayerDetailModal`. Este módulo tinha um mapa PARALELO de três PNGs
 * (`icon-attr-*`) — um segundo desenho para a mesma ideia, que ninguém
 * renderizava mais e que, se alguém ligasse, colocaria PNG e SVG do mesmo
 * atributo na mesma tela (bug 4.3 do `docs/PLANO-DESIGN.md`, cuja decisão é
 * "o SVG vence"). Um módulo de DADOS também não deve devolver JSX.
 *
 * Precisa do ícone de um atributo? Importe de `components/AlignmentIcons`.
 */

/** Rodada 7 (I3): o amarelo do Ascendente (forma Ultra) — o círculo do nó dela. */
export const ULTRA_COLOR = '#F2C200';

/**
 * A mesma cor de `ATTR_COLOR`, mas na luminosidade que passa 4,5:1 como
 * TEXTO — por tema, via variável CSS (o tema é resolvido no CSS, e prender
 * isto a um hook faria cada tela repetir a decisão).
 *
 * Regra: preenchimento, ícone e linha usam `ATTR_COLOR`; TEXTO usa isto.
 * Os valores e as razões medidas estão em `src/index.css` (bloco
 * "Tinta de TEXTO dos três atributos").
 */
export const ATTR_INK: Record<BranchType, string> = {
  power: 'var(--sm-attr-power-ink)',
  harmony: 'var(--sm-attr-harmony-ink)',
  benevolence: 'var(--sm-attr-benevolence-ink)',
};

/** Tinta escura para texto POR CIMA de um preenchimento de atributo.
 *  Branco sobre eles mede 2,4–3,1:1; esta mede 5,4–7,0:1. */
export const ATTR_ON_FILL_INK = '#04211f';

export interface EvolutionBranch {
  type: BranchType;
  name: string;
  color: string;
  emoji: string;
  description: string;
}

export const EVOLUTION_BRANCHES: Record<BranchType, EvolutionBranch> = {
  power: {
    type: 'power',
    name: 'Power',
    color: '#E94F4F',
    emoji: '👊',
    description: 'Instinct, intensity, creative chaos',
  },
  harmony: {
    type: 'harmony',
    name: 'Harmony',
    color: '#4F80E9',
    emoji: '🎶',
    description: 'Intellect, balance, knowledge',
  },
  benevolence: {
    type: 'benevolence',
    name: 'Benevolence',
    color: '#66E94F',
    emoji: '🤲',
    description: 'Discipline, empathy, control',
  },
};
