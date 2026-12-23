/**
 * COMBATE — a arte e o ritmo das três ações visuais da cena de combate
 * (`components/games/BattleStage.tsx`, rodada 5 / I10, 02/10/2026).
 *
 * Cada lutador faz três coisas na cena, todas com a arte de SKILL do ELEMENTO
 * dele (`fx-<elemento>-<estado>.png`, `utils/attackFxArt.ts`):
 *  · **ataque físico (`melee`)** — investida corpo a corpo: o lutador corre até
 *    o alvo; no alvo aparecem o corte (`slash`) e o impacto (`impact`);
 *  · **ataque à distância (`ranged`)** — o projétil (`orb`) do elemento
 *    atravessa a cena; no alvo, o impacto; o conjurador solta o `cast`;
 *  · **escudo (`shield`)** — a defesa automática mostra a barreira do elemento
 *    do DEFENSOR (`defended`) no lugar do impacto.
 * O golpe ESPECIAL (`special`) tem a forma da SKILL dele (`strike`: física ou à
 * distância) em dobro e é o ÚNICO com o círculo de cast + aura no lutador (e o
 * selo `SPECIAL!`). A forma de cada skill vem das tabelas `SCHOOL_STRIKE_FORM` /
 * `ELEMENT_STRIKE_FORM` — nunca de índice nem de sorteio.
 *
 * Este arquivo só decide QUAL arte e QUANTO tempo; não desenha nada.
 * Nenhuma regra de jogo mora aqui (dano, gauge, golpe: `arena.ts`/`_duel.js`).
 */
import { especialDoJogador, skillDoJogador } from './especialDoJogador';
import { ATAQUE_TIPO_MOTOR, ataqueTipoOverride } from './soulmonOverrides';
import { lineElementOf } from './spriteElement';
import { rosterEntryOfKey } from './enemyRoster';
import { attackFx, type AttackFxState } from './attackFxArt';
import { NIGHTMARE_ELEMENT, hasNightmareFx, nightmareFx } from './nightmareElement';
import { escolaSkillSegura } from './soulProfile/ficha/types';
import { nomeEspecialInimigo, nomeDeLexico, nomeParaFamilia, familiaDoNomeInimigo, type LexNome } from './soulProfile/ficha/nomeEspecial';
export { familiaDoNomeInimigo };
import { baseElementLabel } from './soulProfile/essenceLabels';
import { AREA_FAMILIES, SPECIAL_BUDGET_HITS, type SpecialFamily } from './combate/specials';
import type { FighterFx } from './combate/fight';
import { curatedComponents } from './elementosCurados';
import { hashEstavel } from './combate/golpeImpacto';
import { efeitoVisivel, type EfeitoElemento } from './combate/elementEffects';

export type StageActionKind = 'melee' | 'ranged' | 'special';

/** Elemento sem arte própria cai neste (neutro tem os 6 estados). */
export const FX_FALLBACK_ELEMENT = 'neutro';

/**
 * Os elementos base que TÊM ARTE (cenário, escudo, ícone, Soulmon da masmorra), para dar um elemento visual ao
 * oponente. São os 20 do anel de `arena.ts`: industrial e planta têm arte própria (27/10/2026, alias apagado); fada entrou em 28/10/2026.
 */
export const VISUAL_ELEMENTS = [
  'fogo', 'vida', 'terra', 'gravidade', 'ar', 'som', 'eletricidade', 'agua',
  'marcial', 'arcano', 'tempo', 'espaco', 'luz', 'sombra', 'morte', 'vileza', 'vigor', 'planta', 'industrial', 'fada',
] as const;

/** Id de elemento (do oráculo, da ficha ou do bestiário) → id que tem arte; sem arte, `neutro`. */
export function fxElementId(id: string | undefined | null): string {
  if (!id) return FX_FALLBACK_ELEMENT;
  if (id === NIGHTMARE_ELEMENT) return hasNightmareFx() ? id : FX_FALLBACK_ELEMENT; // exclusivo do Pesadelo; sem arte, o procedural
  const mapped = id;
  if (attackFx(mapped, 'orb')) return mapped;
  // Curado sem FX próprio (os 6 do lote 4 até a arte chegar, 05/11/2026): usa o FX do 1º componente em vez do neutro.
  const dominante = curatedComponents(mapped)?.[0];
  return dominante && attackFx(dominante, 'orb') ? dominante : FX_FALLBACK_ELEMENT;
}

/** O id do elemento CUJA arte `fxFrame` de fato devolve para o estado (com o fallback para o `neutro`): é o id que vale para a direção da arte (`fxFacing.ts`). */
export function fxArtId(elementId: string | undefined | null, estado: AttackFxState): string {
  const id = fxElementId(elementId);
  if (id === NIGHTMARE_ELEMENT) return nightmareFx(estado) ? id : FX_FALLBACK_ELEMENT;
  return attackFx(id, estado) ? id : FX_FALLBACK_ELEMENT;
}

/** A URL do estado para o elemento, caindo no `neutro`. Nunca `undefined` se o neutro estiver instalado. */
export function fxFrame(elementId: string | undefined | null, estado: AttackFxState): string | undefined {
  const id = fxArtId(elementId, estado);
  return id === NIGHTMARE_ELEMENT ? nightmareFx(estado) : attackFx(id, estado);
}

/** O elemento do oponente do duelo (o servidor não publica elemento): determinístico pelo id dele. */
export function visualElementFor(seedText: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return VISUAL_ELEMENTS[h % VISUAL_ELEMENTS.length];
}

/** O elemento do OPONENTE de um duelo: o que o perfil público dele publica (o elemento do sprite dele, `petElementOf`). Sem ele, `neutro` — NUNCA hash/sorteio (dono, 30/10/2026). */
export function opponentElementFor(opp: { id: string; element?: string | null }): string {
  return typeof opp.element === "string" && /^[a-z][a-z0-9_-]{0,31}$/.test(opp.element) ? opp.element : FX_FALLBACK_ELEMENT;
}

/**
 * O elemento de um inimigo da masmorra/pesadelo: o da criatura nova (`novosSoulmon.ts`) quando ela tem; as linhas antigas
 * (ultimate/mega) seguem com o elemento sorteado pelo `stage`.
 */
export function dungeonEnemyElement(e: { stage?: string; element?: string } | undefined | null): string {
  if (e?.element) return e.element;
  // 31/10/2026 (bug do dono, "Embrit de fogo com elemento NEUTRO"): inimigo SEM `element` cuja chave é do roster (`embrit-rookie`, onda
  // restaurada de um save/instantâneo anterior ao campo) era lido como LINHA antiga (`embrit` não é linha) e caía no neutro. A chave manda.
  const doRoster = rosterEntryOfKey(e?.stage)?.element;
  if (doRoster) return doRoster;
  // linha antiga: a chave é `<linha>-<estágio>`; o elemento é o do sprite que ela mostra (`spriteElement.ts`). Sem arte conhecida: neutro, nunca hash.
  return lineElementOf(e?.stage?.split('-')[0]) ?? FX_FALLBACK_ELEMENT;
}
/** O selo do ESPECIAL do inimigo: o nome da tabela das criaturas novas; sem ele, o nome por regra (`foeSpecialLabel`). */
export function dungeonFoeSpecialLabel(
  isPt: boolean, e: { especial?: { pt: string; en: string }; foe?: { special?: { family: SpecialFamily; effect?: string } | null } } | undefined | null,
  element: string | undefined, name: string,
): string {
  const familia = familiaDoNomeInimigo(e?.foe?.special);
  const n = e?.especial;
  // o nome da tabela da criatura só vale para o dano direto; cura, escudo, buff, DoT e debuff levam o nome da FAMÍLIA (coerente com o efeito)
  return n && (!familia || familia === 'direct') ? (isPt ? n.pt : n.en) : foeSpecialLabel(isPt, element, name, familia);
}

import { SCHOOL_STRIKE_FORM, type StrikeForm, type SkillRole } from './soulProfile/ficha/strikeForm';
export { SCHOOL_STRIKE_FORM };
export type { StrikeForm, SkillRole };

/**
 * TABELA DO ELEMENTO (dono único do `kind` das skills de quem NÃO tem ficha: os inimigos do Pesadelo, da
 * Masmorra e da Arena, o oponente fantasma do duelo — e o pet de quem ainda não abriu a ficha). Cada elemento
 * tem o arquétipo de golpe dele: a básica e a especial dele, físicas ou à distância. Cobre os 17 base (+ `aco`
 * e o neutro); o resto cai em `ELEMENT_STRIKE_FALLBACK`.
 */
export const ELEMENT_STRIKE_FORM: Record<string, Record<SkillRole, StrikeForm>> = {
  fogo: { basica: 'ranged', especial: 'melee' },
  agua: { basica: 'ranged', especial: 'ranged' },
  terra: { basica: 'melee', especial: 'ranged' },
  ar: { basica: 'ranged', especial: 'ranged' },
  eletricidade: { basica: 'ranged', especial: 'melee' },
  arcano: { basica: 'ranged', especial: 'ranged' },
  sombra: { basica: 'melee', especial: 'ranged' },
  luz: { basica: 'ranged', especial: 'ranged' },
  vileza: { basica: 'melee', especial: 'melee' },
  morte: { basica: 'melee', especial: 'ranged' },
  vida: { basica: 'ranged', especial: 'ranged' },
  vigor: { basica: 'melee', especial: 'melee' },
  marcial: { basica: 'melee', especial: 'melee' },
  tempo: { basica: 'ranged', especial: 'ranged' },
  som: { basica: 'ranged', especial: 'ranged' },
  gravidade: { basica: 'melee', especial: 'ranged' },
  espaco: { basica: 'ranged', especial: 'ranged' },
  fada: { basica: 'ranged', especial: 'ranged' },
  industrial: { basica: 'melee', especial: 'ranged' },
  planta: { basica: 'melee', especial: 'ranged' },
  aco: { basica: 'melee', especial: 'melee' },
  // Derivados que o corpus do bestiário traz como elemento de inimigo (06/10/2026).
  lava: { basica: 'melee', especial: 'ranged' },
  gelo: { basica: 'ranged', especial: 'ranged' },
  veneno: { basica: 'melee', especial: 'ranged' },
  [FX_FALLBACK_ELEMENT]: { basica: 'melee', especial: 'ranged' },
};
/** % de golpes corpo a corpo entre os elementos fora da tabela (mix {ranged,melee} × {corte,splash}: meta ~25% cada; ver `mixAtaques.test.ts`). */
export const FORMA_MELEE_PCT = 50;
export const ELEMENT_STRIKE_FALLBACK: Record<SkillRole, StrikeForm> = { basica: 'ranged', especial: 'ranged' };

/**
 * Só para INIMIGO selvagem/de PvE (Arena, Masmorra, Fenda, Pesadelo, Raid): a tabela do elemento tinha ~65% à distância e 35% corpo a corpo,
 * então corpo a corpo era raro. Estas 6 básicas dos elementos base passam a corpo a corpo NO INIMIGO (3 de corte, 3 de splash pelo `PESO_CORTE`),
 * levando o mix {ranged,melee} × {corte,splash} a ~25% cada (REGISTRO §282; `mixAtaques.test.ts`). NÃO vale para o jogador, os 5 iniciais nem o PvP.
 */
export const FOE_MELEE_BASICA: ReadonlySet<string> = new Set(['agua', 'vida', 'som', 'ar', 'luz', 'tempo']);
/** `formKey` (chave do bestiário do inimigo): o tipo escolhido pelo dono na Tabela de Soulmons (`ATAQUE_TIPO_OVERRIDE`, REGISTRO §333) manda no BÁSICO. */
export function foeStrikeForm(element: string | undefined | null, role: SkillRole, formKey?: string | null): StrikeForm {
  const dono = role === 'basica' ? ataqueTipoOverride(formKey) : undefined;
  if (dono) return ATAQUE_TIPO_MOTOR[dono].forma;
  if (role === 'basica' && element && FOE_MELEE_BASICA.has(element)) return 'melee';
  return elementStrikeForm(element, role);
}

/**
 * Pesadelo: um elemento só (`pesadelo`), então a tabela dava SEMPRE o mesmo golpe (ranged + corte). Agora cada inimigo da onda sorteia, estável
 * por (onda, índice), uma das 4 combinações {ranged, melee} × {corte, concussão}: ~25% cada. Só visual.
 */
export function pesadeloGolpe(onda: number): { forma: StrikeForm; impacto: 'corte' | 'concussao' } {
  const h = hashEstavel(`pesadelo|${onda}`) % 4;
  return { forma: h & 1 ? 'melee' : 'ranged', impacto: h & 2 ? 'concussao' : 'corte' };
}

/** Elemento (inimigo, fantasma, pet sem ficha) → forma do golpe da skill básica/especial dele. */
export function elementStrikeForm(element: string | undefined | null, role: SkillRole): StrikeForm {
  const id = element ?? undefined;
  const direto = id ? ELEMENT_STRIKE_FORM[id]?.[role] : undefined;
  if (direto) return direto;
  // Elemento FORA da tabela (os ~640 combinados/curados do bestiário): antes TODOS caíam em `ranged`, então corpo a corpo era raro (12% dos
  // golpes do elenco). Agora é um sorteio ESTÁVEL por (elemento, papel), `FORMA_MELEE_PCT`% corpo a corpo (REGISTRO §282). Só para quem
  // NÃO tem ficha (a ficha do jogador usa a escola, e os 5 iniciais, a tabela). Sem elemento: o fallback antigo.
  if (!id) return ELEMENT_STRIKE_FALLBACK[role];
  return hashEstavel(`forma|${id}|${role}`) % 100 < FORMA_MELEE_PCT ? 'melee' : 'ranged';
}

/** Skill do jogador (a da ficha) → forma do golpe. Sem escola (ficha ausente), cai no elemento; sem nada, à distância. */
export function skillStrikeForm(skill: { escolaId?: string; elementoId?: string } | undefined | null, role: SkillRole): StrikeForm {
  if (skill?.escolaId) return SCHOOL_STRIKE_FORM[escolaSkillSegura(skill.escolaId)][role];
  return elementStrikeForm(skill?.elementoId, role);
}

/** Um lutador para `fighterStrikeForm`: a skill da ficha do papel (se houver) e o elemento dele. */
export interface StrikeFighter {
  skill?: { escolaId?: string } | null;
  element?: string | null;
}
/**
 * DONO ÚNICO da forma do golpe de um lutador (PR1b/B2). Precedência num lugar só: com ficha, a ESCOLA
 * da `StageSkill` decide (igual na Arena, Masmorra, Pesadelo e Duelo); sem ficha, o ELEMENTO.
 */
export function fighterStrikeForm(fighter: StrikeFighter, role: SkillRole): StrikeForm {
  if (fighter.skill?.escolaId) return SCHOOL_STRIKE_FORM[escolaSkillSegura(fighter.skill.escolaId)][role];
  return elementStrikeForm(fighter.element, role);
}

/** Compat: a skill BÁSICA da escola. */
export function strikeKindForSchool(escola: string | undefined): StrikeForm {
  return escola ? SCHOOL_STRIKE_FORM[escolaSkillSegura(escola)].basica : ELEMENT_STRIKE_FALLBACK.basica;
}

/**
 * Rótulo do efeito do ESPECIAL na cena (um lugar só, para trocar fácil). Alternativas propostas (arcano,
 * sem franquia): "Arcano!"/"Arcane!", "Despertar!"/"Awaken!", "Ápice!"/"Zenith!".
 */
export const SPECIAL_LABEL = { en: 'SPECIAL!', pt: 'ESPECIAL!' } as const;
/** N1 (PR1b): o selo do cast mostra o nome próprio da `StageSkill` especial; sem ficha, `SPECIAL_LABEL`. */
export function specialLabel(
  isPt: boolean, skill?: { nome: { pt: string; en: string }; familia?: SpecialFamily; lex?: LexNome } | null, familiaEfetiva?: SpecialFamily,
): string {
  // o nome segue a família que VALE na luta (a Coroa da Hexsmith troca a família sem trocar o texto)
  const meu = skill ? { skill, familia: familiaEfetiva } : skillDoJogador();
  const nome = (meu.skill ? nomeParaFamilia(meu.skill, meu.familia).nome : undefined)?.[isPt ? 'pt' : 'en']?.trim();
  return nome || especialDoJogador() || (isPt ? SPECIAL_LABEL.pt : SPECIAL_LABEL.en);
}

/**
 * PR9: o selo do especial de um INIMIGO (Arena, Masmorra, Pesadelo, Duelo) — nome por regra a partir do
 * elemento e da identidade dele. A família vem do servidor no PvP (`opp.fx.familia`, lista fechada); nos
 * inimigos do PvE o especial é sempre dano direto. Fica no lazy `nomeEspecial`: sem
 * rede, sem IA.
 */
export function foeSpecialLabel(isPt: boolean, element: string | undefined | null, seed: string, familia?: string | null, lex?: unknown, efeito?: string | null): string {
  // PvP: o servidor publica o ID do nome (família + índice + formato + elementos); recomposto aqui é o MESMO nome que o dono vê.
  const exato = lex ? nomeDeLexico({ familia, lex, efeito }) : null;
  if (exato) return isPt ? exato.pt : exato.en;
  const id = fxElementId(element) === FX_FALLBACK_ELEMENT ? 'vigor' : fxElementId(element);
  const nome = nomeEspecialInimigo({ pt: baseElementLabel(id, true), en: baseElementLabel(id, false) }, seed, familia, efeito);
  return isPt ? nome.pt : nome.en;
}

/**
 * Tempos da cena, em ms, no relógio do `BattleStage` (do início da ação até o
 * IMPACTO, e a duração total do efeito). O jogo aplica o dano (barra de HP,
 * número flutuante) no IMPACTO — a barra não cai antes de o golpe chegar.
 */
export const STAGE_TIMING = {
  melee: { impact: 460, total: 1000 },
  ranged: { impact: 760, total: 1250 },
  special: { impact: 980, total: 1500 },
  /** Movimento reduzido: sem trajeto, só a troca de pose/flash no alvo. */
  reduced: { impact: 120, total: 700 },
} as const;

/**
 * A CENA DO ESPECIAL (PR18, pedido do dono): antes do golpe do especial, o NOME do ataque aparece grande no centro,
 * com o fundo escurecido, e quem conjura + a aura ficam POR CIMA do escuro. Passada a introdução o nome some, o
 * fundo volta e SÓ ENTÃO o golpe sai. É só apresentação: estes ms são pausa na ENTRADA do especial (o motor não
 * enxerga; nenhum evento muda de ordem nem de resultado). Vale também com movimento reduzido — ele reduz o
 * MOVIMENTO (o nome só aparece e some), nunca a pausa.
 */
export const SPECIAL_INTRO_MS = 1000;

/**
 * A JANELA de um especial em cena (11/10/2026, pedido do dono: "enquanto rola um especial, PARE os ataques dos dois
 * e retome depois; especiais são usados UM DE CADA VEZ"). `lead` = da largada à batida (a cena do nome + o trajeto);
 * `tail` = o que sobra do efeito depois da batida (o impacto, a dissolução). Os dois são só ENCENAÇÃO: nenhum
 * evento do núcleo muda de ordem, de instante de simulação nem de resultado, e o servidor nem os enxerga.
 */
export function specialLeadMs(reduced: boolean): number {
  return SPECIAL_INTRO_MS + impactMs('special', reduced);
}
export function specialTailMs(reduced: boolean): number {
  return Math.max(0, totalMs('special', reduced) - impactMs('special', reduced));
}

/** A faixa épica do nome do especial do JOGADOR: entra durante a introdução e sai antes da batida (não atrasa nada). */
export const SPECIAL_BANNER_MS = 1500;

/** A pausa de introdução de uma ação: só o especial tem. */
export function introMs(kind: StageActionKind): number {
  return kind === 'special' ? SPECIAL_INTRO_MS : 0;
}

export function impactMs(kind: StageActionKind, reduced: boolean): number {
  return (reduced ? STAGE_TIMING.reduced : STAGE_TIMING[kind]).impact;
}
export function totalMs(kind: StageActionKind, reduced: boolean): number {
  return (reduced ? STAGE_TIMING.reduced : STAGE_TIMING[kind]).total;
}

/**
 * O ESPECIAL que ACERTA: tem alvo (não é só de benefício), não errou e não foi bloqueado. É o único golpe que ganha o
 * impacto (tremor + clarão + baque) — o básico, o errado e o bloqueado (que tem o som de defesa) não. Ponto único para
 * Arena, Masmorra, Fenda, Pesadelo e Duelo: todas desenham pela `BattleStage`.
 */
export function especialAcertou(a: { kind: StageActionKind; miss?: boolean; shield?: string | null; selfOnly?: boolean }): boolean {
  return a.kind === 'special' && !a.miss && !a.shield && !a.selfOnly;
}

/** `prefers-reduced-motion` (lido uma vez por cena): sem investida nem projétil, só o flash. */
export function prefersReducedMotion(): boolean {
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/* ───────────────────────────────────────────────────────────────────────────────────────────────
 * FX DE STATUS (PR11, run `combate-v3-01`, contexto §2.12 / §2.22).
 *
 * DONO ÚNICO da tabela `família do especial → efeito visível → arte`. Função pura: não desenha, não sorteia,
 * não toca em som (R-NOVA, `docs/SOM.md`). A arte é a que JÁ está na `main` (`assets/soulmon/combate-v3`,
 * decisão do dono: sem arte nova); quem carrega a imagem é `utils/combatV3Art.ts` (sob demanda). O que
 * falta de arte tem fallback em CSS (a forma do selo, `mark`) — a leitura nunca depende só da imagem nem só da cor.
 * ─────────────────────────────────────────────────────────────────────────────────────────────── */

/** Os efeitos visíveis num lutador. `maldicao` e `hot` ficam prontos, mas nenhuma família chega neles (Q-FX1, §2.13). */
export type StatusFxKind = 'buff' | 'debuff' | 'maldicao' | 'dot' | 'queimadura' | 'veneno' | 'sangramento' | 'silencio' | 'lento' | 'cura' | 'hot' | 'escudo';
export const STATUS_FX_KINDS: readonly StatusFxKind[] = ['buff', 'debuff', 'maldicao', 'dot', 'queimadura', 'veneno', 'sangramento', 'silencio', 'lento', 'cura', 'hot', 'escudo'];
/** Qual atributo o buff/debuff mexe (escolhe o glifo e o texto). */
export type StatusVariant = 'atk' | 'spd' | 'def' | 'fisico' | 'magico' | 'terra' | 'agua'
  | 'peso' | 'retardo' | 'ferrugem' | 'distorcao' | 'ofuscado' | 'curtoCircuito' | 'atordoado' | 'selado'
  | 'seiva' | 'poDeFada' | 'folego' | 'escudoPeso' | 'blindagem' | 'furia' | 'postura' | 'aceleracao' | 'carga'
  /** `maldicao` que dá dano contínuo: mesma arte e rótulo, contador do DoT. */
  | 'continua';

interface Bilingual { readonly en: string; readonly pt: string }

export interface StatusFxDef {
  /** Id do glifo do HUD (`combate-v3/status/<id>.png`), por variante; `_` é o padrão. */
  readonly glyph: Readonly<Record<string, string>>;
  /**
   * Folha 3×2 de 128 px do FX em loop (`combate-v3/fx/<id>.png`), por variante como o `glyph`; `_` é o padrão e
   * `null` = sem loop. Desde 13/11/2026 (arte nova sem identidade, REGISTRO §336) cada efeito tem a SUA folha: lento,
   * defesa em baixa, ataque/velocidade em alta e cura deixaram de pegar emprestada a do buff/debuff genérico.
   */
  readonly loop: Readonly<Record<string, string>> | null;
  /** Peça ESTÁTICA existente sobre o corpo (`fx/fx-heal`, `fx/fx-shield`); `null` = nenhuma. */
  readonly still: string | null;
  /** A FORMA do selo em texto (seta/sinal): distingue o efeito sem cor e é o fallback quando a arte não carregou. */
  readonly mark: string;
  /** Nome completo (aria-label, legenda) e curto (dentro do selo), EN + PT; `_` é o padrão. */
  readonly label: Readonly<Record<string, Bilingual>>;
  readonly short: Readonly<Record<string, Bilingual>>;
}

const L = (en: string, pt: string): Bilingual => ({ en, pt });

export const STATUS_FX: Readonly<Record<StatusFxKind, StatusFxDef>> = {
  buff: {
    // `fisico`/`magico`: mesma mecânica de `atk`, com glifo próprio (`st-atk-fisico`/`st-atk-magico`).
    glyph: { _: 'st-buff-atk', atk: 'st-buff-atk', def: 'st-buff-def', fisico: 'st-atk-fisico', magico: 'st-atk-magico', spd: 'st-buff-spd', furia: 'st-furia', postura: 'st-postura', aceleracao: 'st-aceleracao', carga: 'st-carga' },
    // ataque (e físico/mágico, mesma mecânica) e velocidade (e aceleração) têm folha própria; o resto usa o buff genérico
    loop: { _: 'fx-buff-loop-sheet', atk: 'fx-buff-atk-loop-sheet', fisico: 'fx-buff-atk-loop-sheet', magico: 'fx-buff-atk-loop-sheet', spd: 'fx-buff-spd-loop-sheet', aceleracao: 'fx-buff-spd-loop-sheet' },
    still: null, mark: '▲',
    label: { _: L('Boost', 'Reforço'), atk: L('Attack up', 'Ataque em alta'), def: L('Defense up', 'Defesa em alta'), spd: L('Speed up', 'Velocidade em alta'), fisico: L('Physical attack up', 'Ataque físico em alta'), magico: L('Magic attack up', 'Ataque mágico em alta'), furia: L('Fury', 'Fúria'), postura: L('Stance', 'Postura'), aceleracao: L('Acceleration', 'Aceleração'), carga: L('Charge', 'Carga') },
    short: { _: L('UP', 'UP'), atk: L('ATK', 'ATQ'), def: L('DEF', 'DEF'), spd: L('SPD', 'VEL'), fisico: L('PHYS', 'FÍS.'), magico: L('MAG', 'MÁG.'), furia: L('FURY', 'FÚRIA'), postura: L('STNC', 'POST.'), aceleracao: L('ACCEL', 'ACEL.'), carga: L('CHRG', 'CARGA') },
  },
  debuff: {
    glyph: { _: 'st-debuff-def', def: 'st-debuff-def', atk: 'st-debuff-atk' },
    loop: { _: 'fx-debuff-loop-sheet', def: 'fx-debuff-def-loop-sheet' }, still: null, mark: '▼',
    label: { _: L('Weakened', 'Enfraquecido'), def: L('Defense down', 'Defesa em baixa'), atk: L('Attack down', 'Ataque em baixa') },
    short: { _: L('DOWN', 'BAIXA'), def: L('DEF', 'DEF'), atk: L('ATK', 'ATQ') },
  },
  maldicao: {
    glyph: { _: 'st-maldicao' },
    loop: { _: 'fx-maldicao-loop-sheet' }, still: null, mark: '×',
    label: { _: L('Cursed', 'Maldição') },
    short: { _: L('CURSE', 'MALD.') },
  },
  dot: {
    glyph: { _: 'st-dot' },
    loop: { _: 'fx-dot-loop-sheet' }, still: null, mark: '◆',
    label: { _: L('Damage over time', 'Dano contínuo') },
    short: { _: L('DoT', 'DoT') },
  },
  // Glifo e loop próprios instalados em 09/11/2026 (REGISTRO §228); a forma + texto (`mark`) segue como fallback.
  queimadura: {
    glyph: { _: 'st-queimadura' },
    loop: { _: 'fx-queimadura-loop-sheet' }, still: null, mark: '♨',
    label: { _: L('Burn', 'Queimadura') },
    short: { _: L('BURN', 'QUEIM.') },
  },
  veneno: {
    glyph: { _: 'st-veneno' },
    loop: { _: 'fx-veneno-loop-sheet' }, still: null, mark: '☣',
    label: { _: L('Poison', 'Veneno') },
    short: { _: L('PSN', 'VEN.') },
  },
  // Glifo e folha do DoT genérico (corte com gota); a forma (`mark`) e o texto separam o sangramento.
  sangramento: {
    glyph: { _: 'st-dot' },
    loop: { _: 'fx-dot-loop-sheet' }, still: null, mark: '⸽',
    label: { _: L('Bleeding', 'Sangramento') },
    short: { _: L('BLEED', 'SANG.') },
  },
  silencio: {
    glyph: { _: 'st-silencio', ofuscado: 'st-ofuscado', curtoCircuito: 'st-curto-circuito', atordoado: 'st-atordoado', selado: 'st-selado' },
    loop: { _: 'fx-silencio-loop-sheet' }, still: null, mark: '∅',
    label: { _: L('Silenced', 'Silêncio'), ofuscado: L('Dazzled', 'Ofuscado'), curtoCircuito: L('Short circuit', 'Curto-circuito'), atordoado: L('Stunned', 'Atordoado'), selado: L('Sealed', 'Selado') },
    short: { _: L('MUTE', 'MUDO'), ofuscado: L('DAZE', 'OFUSC.'), curtoCircuito: L('SHORT', 'CURTO'), atordoado: L('STUN', 'ATORD.'), selado: L('SEAL', 'SELO') },
  },
  lento: {
    glyph: { _: 'st-velocidade', spd: 'st-debuff-spd', peso: 'st-peso', retardo: 'st-retardo', ferrugem: 'st-ferrugem', distorcao: 'st-distorcao' },
    loop: { _: 'fx-lento-loop-sheet' }, still: null, mark: '▽',
    label: { _: L('Speed down', 'Velocidade em baixa'), peso: L('Weighed down', 'Peso'), retardo: L('Time lag', 'Retardo'), ferrugem: L('Rust', 'Ferrugem'), distorcao: L('Warped', 'Distorção') },
    short: { _: L('SLOW', 'LENTO'), peso: L('HEAVY', 'PESO'), retardo: L('LAG', 'RETARD.'), ferrugem: L('RUST', 'FERR.'), distorcao: L('WARP', 'DIST.') },
  },
  cura: {
    glyph: { _: 'st-cura' },
    // folha própria desde 13/11/2026 (§336); `fx-heal` segue como a peça estática (fallback sem loop)
    loop: { _: 'fx-cura-loop-sheet' }, still: 'fx-heal', mark: '+',
    label: { _: L('Healing', 'Cura') },
    short: { _: L('HEAL', 'CURA') },
  },
  hot: {
    glyph: { _: 'st-hot', seiva: 'st-seiva', poDeFada: 'st-po-de-fada', folego: 'st-folego' },
    loop: { _: 'fx-regen-loop-sheet' }, still: 'fx-heal', mark: '+↑',
    label: { _: L('Healing over time', 'Cura contínua'), seiva: L('Sap', 'Seiva'), poDeFada: L('Fairy dust', 'Pó de fada'), folego: L('Second wind', 'Fôlego') },
    short: { _: L('HoT', 'HoT'), seiva: L('SAP', 'SEIVA'), poDeFada: L('DUST', 'PÓ'), folego: L('WIND', 'FÔL.') },
  },
  escudo: {
    glyph: { _: 'st-escudo', terra: 'st-def-terra', agua: 'st-def-agua', escudoPeso: 'st-escudo-peso', blindagem: 'st-blindagem' },
    loop: null, still: 'fx-shield', mark: '▣',
    label: { _: L('Shield', 'Escudo'), terra: L('Earth defense up', 'Defesa de terra em alta'), agua: L('Water defense up', 'Defesa de água em alta'), escudoPeso: L('Heavy shield', 'Escudo de peso'), blindagem: L('Plating', 'Blindagem') },
    short: { _: L('SHLD', 'ESCU'), terra: L('DEF', 'DEF'), agua: L('DEF', 'DEF'), escudoPeso: L('HEAVY', 'PESO'), blindagem: L('PLATE', 'BLIND.') },
  },
};

/** Id do glifo do efeito (com a variante, se houver; sem ela, o padrão). */
export function statusGlyphId(kind: StatusFxKind, variant?: StatusVariant): string {
  const g = STATUS_FX[kind].glyph;
  return (variant && g[variant]) || g._;
}
/** Id da folha em loop do efeito (com a variante, se houver; sem ela, o padrão); `null` = o efeito não tem loop. */
export function statusLoopId(kind: StatusFxKind, variant?: StatusVariant): string | null {
  const l = STATUS_FX[kind].loop;
  if (!l) return null;
  return (variant && l[variant]) || l._ || null;
}
/** Todas as folhas em loop citadas na tabela (todas as variantes), sem repetição. */
export const STATUS_LOOP_IDS: readonly string[] = [...new Set(Object.values(STATUS_FX).flatMap((d) => (d.loop ? Object.values(d.loop) : [])))];
/** Nome completo / curto do efeito na língua pedida. */
export function statusLabel(kind: StatusFxKind, isPt: boolean, variant?: StatusVariant): string {
  const l = STATUS_FX[kind].label;
  return (variant && l[variant] ? l[variant] : l._)[isPt ? 'pt' : 'en'];
}
export function statusShort(kind: StatusFxKind, isPt: boolean, variant?: StatusVariant): string {
  const l = STATUS_FX[kind].short;
  return (variant && l[variant] ? l[variant] : l._)[isPt ? 'pt' : 'en'];
}
/** O texto acessível do selo: efeito + turnos restantes ("Attack up, 2 turns left"). */
export function statusAriaLabel(kind: StatusFxKind, turns: number, isPt: boolean, variant?: StatusVariant): string {
  const n = Math.max(0, Math.round(turns));
  const t = isPt ? `${n} ${n === 1 ? 'turno' : 'turnos'}` : `${n} ${n === 1 ? 'turn' : 'turns'} left`;
  return `${statusLabel(kind, isPt, variant)}, ${t}`;
}

/** Que efeito uma família deixa e em quem: `self` fica no conjurador; `foe` cai no alvo (em todos, se a família responde à área). */
export interface FamilyStatus {
  readonly kind: StatusFxKind;
  readonly variant?: StatusVariant;
  readonly target: 'self' | 'foe';
}
/**
 * Família do núcleo (`combate/specials.ts`, PR1) → efeito persistente no lutador. `direct` é `null`: dano
 * direto não deixa estado (só o cast e o golpe, que já existem). Tipada em `Record<SpecialFamily, …>`: família
 * nova sem linha aqui NÃO compila, e `combatFx.test.ts` reprova por execução.
 */
export const FAMILY_STATUS: Readonly<Record<SpecialFamily, FamilyStatus | null>> = {
  direct: null,
  dot: { kind: 'dot', target: 'foe' },
  heal: { kind: 'cura', target: 'self' },
  shield: { kind: 'escudo', target: 'self' },
  atkBuff: { kind: 'buff', variant: 'atk', target: 'self' },
  defDebuff: { kind: 'debuff', variant: 'def', target: 'foe' },
  spdBuff: { kind: 'buff', variant: 'spd', target: 'self' },
  // Hexsmith H2: famílias só de Coroa, com os selos novos (`st-buff-def`, `st-debuff-atk`, `st-debuff-spd`, REGISTRO §451)
  defBuff: { kind: 'buff', variant: 'def', target: 'self' },
  atkDebuff: { kind: 'debuff', variant: 'atk', target: 'foe' },
  spdDebuff: { kind: 'lento', variant: 'spd', target: 'foe' },
};
/**
 * PR16 (decisão do dono): o debuff de DEFESA da escola `maldicao` mostra o selo/glifo/rótulo de MALDIÇÃO. É só APRESENTAÇÃO:
 * a mecânica segue sendo a família `defDebuff` do núcleo (maldição como mecânica própria continua inexistente) e o balanço
 * não muda. A escola vem da skill (PvE) ou do `fx` publicado (Duelo); sem escola, vale a família sozinha.
 */
/**
 * §198 (dono, 30/10/2026): especial SÓ DE BENEFÍCIO (cura, escudo, buff de ataque/velocidade — sem dano, sem DoT) não
 * anima golpe contra o inimigo (nada de projétil, corte ou investida): só o efeito no próprio conjurador. A régua é a
 * mesma tabela de status (`target: 'self'`), então família nova entra certa sozinha.
 */
export function isSelfOnlySpecial(family: SpecialFamily | null | undefined): boolean {
  return !!family && FAMILY_STATUS[family]?.target === 'self';
}

export const CURSE_SCHOOL = 'maldicao';
export function isCurseSpecial(family: SpecialFamily | null | undefined, escola: string | null | undefined): boolean {
  return family === 'defDebuff' && escola === CURSE_SCHOOL;
}
const CURSE_STATUS: FamilyStatus = { kind: 'maldicao', target: 'foe' };

/** Os efeitos que NENHUMA família/escola alcança hoje (Q-FX1: `hot` pronto, inalcançável até a mecânica existir). */
export const UNREACHABLE_STATUS_FX: readonly StatusFxKind[] = STATUS_FX_KINDS.filter(
  (k) => k !== CURSE_STATUS.kind && !(['queimadura', 'veneno', 'sangramento', 'silencio', 'lento', 'hot'] as StatusFxKind[]).includes(k) && !Object.values(FAMILY_STATUS).some((f) => f?.kind === k),
);

/** O efeito que uma família deixa (ou `null`); com a `escola` do especial, o debuff da maldição vira o selo de MALDIÇÃO. */
export function statusFxOfFamily(family: SpecialFamily | null | undefined, escola?: string | null): FamilyStatus | null {
  if (isCurseSpecial(family, escola)) return CURSE_STATUS;
  return family ? FAMILY_STATUS[family] ?? null : null;
}

/** O teto de marcadores de efeito por canto do sprite: até 3 debuffs e 3 buffs (dono, 13/11/2026, §328 — sem "+k"). */
export const MAX_STATUS_CHIPS = 3;

/**
 * O RECORTE de cada folha em loop quando ela vira marcador pequeno no canto do sprite (§328, dono 13/11/2026): a folha
 * foi desenhada para cobrir o corpo (128 px por quadro, com muita borda vazia); no marcador mostra-se só a caixa que tem
 * conteúdo em ALGUM dos 6 quadros (a união, alfa > 24), para o ícone ler grande e não "dançar" entre quadros.
 * Medido nos PNGs de `assets/soulmon/combate-v3/fx/*-loop-sheet.png` (x, y, largura, altura no quadro de 128 px).
 * Arte nova ou redesenhada: medir de novo (o teste só garante que toda folha usada tem recorte e que ele cabe no quadro).
 */
export const STATUS_LOOP_FRAME_PX = 128;
export interface LoopCrop { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
// Remedido em 13/11/2026 nas 13 folhas novas (sem identidade, §336): união dos 6 quadros, alfa > 24.
export const STATUS_LOOP_CROP: Readonly<Record<string, LoopCrop>> = {
  'fx-buff-loop-sheet': { x: 36, y: 8, w: 56, h: 112 },
  'fx-buff-atk-loop-sheet': { x: 24, y: 8, w: 79, h: 112 },
  'fx-buff-spd-loop-sheet': { x: 8, y: 18, w: 112, h: 102 },
  'fx-cura-loop-sheet': { x: 8, y: 13, w: 112, h: 107 },
  'fx-debuff-loop-sheet': { x: 34, y: 8, w: 59, h: 112 },
  'fx-debuff-def-loop-sheet': { x: 8, y: 14, w: 112, h: 106 },
  'fx-dot-loop-sheet': { x: 21, y: 8, w: 85, h: 112 },
  'fx-lento-loop-sheet': { x: 27, y: 8, w: 73, h: 112 },
  'fx-maldicao-loop-sheet': { x: 8, y: 16, w: 112, h: 104 },
  'fx-queimadura-loop-sheet': { x: 25, y: 8, w: 78, h: 112 },
  'fx-regen-loop-sheet': { x: 28, y: 8, w: 71, h: 112 },
  'fx-silencio-loop-sheet': { x: 8, y: 35, w: 112, h: 85 },
  'fx-veneno-loop-sheet': { x: 25, y: 8, w: 78, h: 112 },
};
/**
 * O lado do quadrado do recorte que vai ocupar o marcador inteiro. Arte ALTA e fina (buff, debuff, DoT: ~60 × 126 px) só
 * no maior lado ficaria um palito de ~17 px num marcador de 36; então a altura usada é no máximo 1,5× a largura — o
 * meio da arte enche o marcador e a ponta de cima/baixo (faísca, rastro) sai pela moldura.
 */
export const STATUS_LOOP_MAX_TALL = 1.5;
export const statusLoopCropSide = (c: LoopCrop): number => Math.max(c.w, Math.min(c.h, c.w * STATUS_LOOP_MAX_TALL));

/** Um efeito no lutador, como a cena o desenha. `turns` = o que falta (a contagem do selo). */
export interface StageStatus {
  kind: StatusFxKind;
  variant?: StatusVariant;
  turns: number;
}

/** Duração em "turnos" (golpes do dono do efeito) derivada do orçamento do especial: o que o núcleo cobra de verdade. */
export function statusTurnsFor(family: SpecialFamily, power: number): number {
  if (family === 'dot') return 3; // o núcleo agenda 3 ticks
  if (family === 'heal') return 1; // instantânea: dura até o golpe seguinte de quem curou
  return Math.max(1, Math.round(SPECIAL_BUDGET_HITS * power));
}

/**
 * Uma entrada do quadro: o efeito, de quem veio (`source`); quem o carrega é o índice do quadro.
 * `since` (dono, 13/11/2026): a ORDEM EM QUE O EFEITO COMEÇOU — carimbo crescente no quadro inteiro (o maior já usado + 1).
 * Renovar ou recontar o mesmo efeito mantém o carimbo; é ele que ordena os selos na cena (`stageStatusOf`).
 * É uma dobra pura (sem relógio): replay e ressimulação dão a mesma ordem.
 */
export interface BoardEntry extends StageStatus { source: number; since?: number }
/** O quadro de efeitos de uma luta: índice 0 = o pet, 1+i = inimigo i. */
export type StatusBoard = readonly (readonly BoardEntry[])[];

export function emptyStatusBoard(nFoes: number): StatusBoard {
  return Array.from({ length: nFoes + 1 }, () => []);
}

/** O próximo carimbo de início (`since`): o maior do quadro + 1. */
function nextSince(board: StatusBoard): number {
  let m = 0;
  for (const l of board) for (const e of l) if ((e.since ?? 0) > m) m = e.since ?? 0;
  return m + 1;
}

/** Polaridade do efeito (dono, 13/11/2026): `buff` = a favor de quem carrega (o marcador do efeito vai ao canto de baixo à direita do sprite); `debuff` = contra (canto de cima à esquerda). DoT e controle são `debuff`; cura, HoT e escudo são `buff`. */
export type StatusPolarity = 'buff' | 'debuff';
const BENEFICIOS: readonly StatusFxKind[] = ['buff', 'cura', 'hot', 'escudo'];
export function statusPolarity(kind: StatusFxKind): StatusPolarity {
  return BENEFICIOS.includes(kind) ? 'buff' : 'debuff';
}

/** Conjurou o especial: põe o efeito em quem carrega (o próprio conjurador, o alvo único ou todos os alvos da área). */
export function castStatus(
  board: StatusBoard,
  c: { caster: number; family: SpecialFamily; power: number; area: boolean; targets: readonly number[]; escola?: string | null },
): StatusBoard {
  const fam = statusFxOfFamily(c.family, c.escola);
  if (!fam) return board;
  const turns = statusTurnsFor(c.family, c.power);
  const holders = fam.target === 'self' ? [c.caster] : (c.area && AREA_FAMILIES.includes(c.family) ? c.targets : c.targets.slice(0, 1));
  const next = board.map((l) => l.slice());
  let since = nextSince(board);
  for (const h of holders) {
    if (!next[h]) continue;
    // o mesmo efeito do mesmo conjurador renova (não empilha igual) e mantém o carimbo de início
    const same = (e: BoardEntry) => e.kind === fam.kind && e.variant === fam.variant && e.source === c.caster;
    const old = next[h].find(same);
    const rest = next[h].filter((e) => !same(e));
    next[h] = [...rest, { kind: fam.kind, variant: fam.variant, turns, source: c.caster, since: old?.since ?? since++ }];
  }
  return next;
}

/**
 * Um golpe (`attack`) ou tick de DoT de `who`: gasta o efeito que `who` DEVE gastar. Buff, debuff e cura contam os
 * golpes de quem os conjurou; o DoT conta os ticks; o escudo conta os golpes do lado de fora (o que ele absorve).
 */
export function tickStatus(board: StatusBoard, ev: { kind: 'attack' | 'tick'; who: number }): StatusBoard {
  return board.map((list, holder) => list
    .map((e) => {
      const spends =
        e.kind === 'escudo' ? ev.kind === 'attack' && (ev.who === 0) !== (holder === 0)
        : e.kind === 'dot' ? ev.kind === 'tick' && ev.who === e.source
        : ev.kind === 'attack' && ev.who === e.source;
      return spends ? { ...e, turns: e.turns - 1 } : e;
    })
    .filter((e) => e.turns > 0));
}

/** Os efeitos cujos turnos o NÚCLEO conta de verdade (PR16). `cura` não tem contador (é instantânea): segue na aproximação. */
const REAL_KINDS: readonly StatusFxKind[] = ['buff', 'debuff', 'maldicao', 'dot', 'queimadura', 'veneno', 'sangramento', 'silencio', 'lento', 'hot', 'escudo'];
const FX_EPS = 1e-9;
/** §228/§236: qual contador do núcleo cada efeito do elemento veste, e com que variante. A mecânica não muda. */
const PELE: Partial<Record<EfeitoElemento, readonly [StatusFxKind | 'spd', StatusVariant]>> = {
  ataqueFisico: ['buff', 'fisico'], ataqueMagico: ['buff', 'magico'], furia: ['buff', 'furia'], postura: ['buff', 'postura'],
  aceleracao: ['spd', 'aceleracao'], carga: ['spd', 'carga'],
  defesaTerra: ['escudo', 'terra'], defesaAgua: ['escudo', 'agua'], escudoPeso: ['escudo', 'escudoPeso'], blindagem: ['escudo', 'blindagem'],
  seiva: ['hot', 'seiva'], poDeFada: ['hot', 'poDeFada'], folego: ['hot', 'folego'],
  peso: ['lento', 'peso'], retardo: ['lento', 'retardo'], ferrugem: ['lento', 'ferrugem'], distorcao: ['lento', 'distorcao'],
  ofuscado: ['silencio', 'ofuscado'], curtoCircuito: ['silencio', 'curtoCircuito'], atordoado: ['silencio', 'atordoado'], selado: ['silencio', 'selado'],
};
const peleDe = (e: EfeitoElemento | null, k: StatusFxKind | 'spd'): StatusVariant | undefined => {
  const p = e ? PELE[e] : undefined;
  return p && p[0] === k ? p[1] : undefined;
};
/** Turnos que faltam de um contador do núcleo: o que sobra (mesmo fracionado) ainda vale um golpe. */
const left = (x: number): number => (x > FX_EPS ? Math.max(1, Math.ceil(x - FX_EPS)) : 0);

/**
 * PR16: troca, em cada lutador, os efeitos que o núcleo conta (reforço, debuff/maldição, DoT, escudo) pelos CONTADORES
 * REAIS que ele expôs no evento (`fx`, índice = casa do quadro). Só `cura` continua na aproximação. Sem `fx` (save/teste
 * que não pediu) devolve o quadro intacto: a aproximação antiga vale. `down` = quem caiu (limpo); `curseOn(h)` diz se o
 * debuff que `h` carrega veio de um especial de MALDIÇÃO (selo próprio, mesma mecânica).
 */
export function withRealFx(
  board: StatusBoard,
  fx: readonly FighterFx[] | null | undefined,
  down: readonly number[] = [],
  curseOn: (holder: number) => boolean = () => false,
  /** §228: o efeito do elemento do especial que deixou o estado. `self` = o do próprio lutador (buff, escudo); `foe` = o de quem o atingiu (DoT, debuff). */
  efeitoOn: (holder: number, origem: 'self' | 'foe') => EfeitoElemento | null = () => null,
): StatusBoard {
  if (!fx) return board;
  let since = nextSince(board);
  return board.map((list, h) => {
    if (down.includes(h)) return [];
    const keep = list.filter((e) => !REAL_KINDS.includes(e.kind));
    const f = fx[h];
    if (!f) return keep;
    const real: BoardEntry[] = [];
    const proprio = efeitoOn(h, 'self');
    const recebido = efeitoOn(h, 'foe');
    const atkVar: StatusVariant = peleDe(proprio, 'buff') ?? 'atk';
    const spdVar: StatusVariant = peleDe(proprio, 'spd') ?? 'spd';
    const silVar = peleDe(recebido, 'silencio');
    const lentoVar = peleDe(recebido, 'lento');
    const hotVar = peleDe(proprio, 'hot');
    const dotKind: StatusFxKind = recebido === 'queimadura' || recebido === 'veneno' || recebido === 'sangramento' ? recebido : recebido === 'maldicaoContinua' ? 'maldicao' : 'dot';
    const escudoVar = peleDe(proprio, 'escudo');
    if (f.nAtk > FX_EPS) real.push({ kind: 'buff', variant: atkVar, turns: left(f.nAtk), source: h });
    if (f.nSpd > FX_EPS) real.push({ kind: 'buff', variant: spdVar, turns: left(f.nSpd), source: h });
    if (f.nVuln > FX_EPS) real.push(curseOn(h) || recebido === 'maldicao' ? { kind: 'maldicao', turns: left(f.nVuln), source: -1 } : { kind: 'debuff', variant: 'def', turns: left(f.nVuln), source: -1 });
    if ((f.nSil ?? 0) > FX_EPS) real.push({ kind: 'silencio', ...(silVar ? { variant: silVar } : {}), turns: left(f.nSil ?? 0), source: -1 });
    // `nSlow` do núcleo soma a lentidão de efeito (`slow`) e o arrasto da família `spdDebuff` (Coroa): quando o selo do arrasto já está no quadro
    // (o `cast` o deixou), o contador real herda a variante dele; sem ele, vale a do elemento (ou nenhuma).
    const lentoHerdado = list.find((e) => e.kind === 'lento' && e.variant === 'spd')?.variant;
    const lentoVariante = lentoVar ?? lentoHerdado;
    if ((f.nSlow ?? 0) > FX_EPS) real.push({ kind: 'lento', ...(lentoVariante ? { variant: lentoVariante } : {}), turns: left(f.nSlow ?? 0), source: -1 });
    // Coroas novas (Hexsmith H2): o reforço de defesa (`nGuard`, em quem o conjurou) e o enfraquecimento (`nWeak`, em quem o recebe) duram enquanto o contador durar
    if ((f.nGuard ?? 0) > FX_EPS) real.push({ kind: 'buff', variant: 'def', turns: left(f.nGuard ?? 0), source: h });
    if ((f.nWeak ?? 0) > FX_EPS) real.push({ kind: 'debuff', variant: 'atk', turns: left(f.nWeak ?? 0), source: -1 });
    if ((f.hot ?? 0) > 0) real.push({ kind: 'hot', ...(hotVar ? { variant: hotVar } : {}), turns: f.hot ?? 0, source: h });
    if (f.dot > 0) real.push({ kind: dotKind, ...(dotKind === 'maldicao' ? { variant: 'continua' as const } : {}), turns: f.dot, source: -1 });
    if (f.shieldHits > FX_EPS && f.shield > FX_EPS) real.push({ kind: 'escudo', ...(escudoVar ? { variant: escudoVar } : {}), turns: left(f.shieldHits), source: h });
    // o carimbo de início: o mesmo contador que já estava aceso herda o `since` (mesma variante primeiro, depois o mesmo tipo); o que acendeu agora ganha um novo
    const prev = list.filter((e) => REAL_KINDS.includes(e.kind));
    const claim = (e: BoardEntry): number | undefined => {
      const i = prev.findIndex((p) => p.kind === e.kind && p.variant === e.variant);
      const j = i >= 0 ? i : prev.findIndex((p) => p.kind === e.kind);
      return j >= 0 ? prev.splice(j, 1)[0].since : undefined;
    };
    for (const e of real) e.since = claim(e) ?? since++;
    return [...keep, ...real];
  });
}

/** Quem caiu leva os efeitos embora (e o que veio dele e dependia dos golpes dele acaba junto, menos o escudo). */
export function clearHolders(board: StatusBoard, down: readonly number[]): StatusBoard {
  return board.map((l, h) => (down.includes(h) ? [] : l.filter((e) => !down.includes(e.source) || e.kind === 'escudo')));
}

/**
 * §334 (dono, 13/11/2026): o tick de DoT sai no COMEÇO do turno de quem o carrega, no MESMO instante do golpe dele (o núcleo
 * emite o tick e logo depois o golpe). Na cena o tick se aplica quando a ação desse golpe COMEÇA (`leadS(golpe)` antes do
 * instante), não quando o golpe chega; sem golpe logo depois (o tick derrubou quem o carregava), no próprio instante. Os outros
 * eventos seguem no instante deles. Só encenação: a ordem e o resultado do motor não mudam. Lançar o especial também é turno
 * (dono, 13/11/2026: "Sim, o especial também"): o tick logo antes de um `cast` entra quando a ação do especial começa.
 */
export function sceneTimeOf<E extends { readonly kind: string; readonly t: number }>(
  events: readonly E[], i: number, leadS: (golpe: E) => number,
): number {
  const e = events[i];
  if (!e || e.kind !== 'tick') return e?.t ?? Infinity;
  for (let j = i + 1; j < events.length && Math.abs(events[j].t - e.t) < 1e-9; j++) {
    if (events[j].kind === 'tick') continue;
    return events[j].kind === 'attack' || events[j].kind === 'cast' ? e.t - Math.max(0, leadS(events[j])) : e.t;
  }
  return e.t;
}

/** O que a cena recebe por lutador: sem `source`, na ORDEM EM QUE CADA EFEITO COMEÇOU (o mais antigo primeiro; dono, 13/11/2026). Sem carimbo, vale a ordem do quadro. */
export function stageStatusOf(entries: readonly BoardEntry[] | undefined): StageStatus[] {
  return (entries ?? [])
    .map((e, i) => ({ e, k: e.since ?? 0, i }))
    .sort((a, b) => a.k - b.k || a.i - b.i)
    .map(({ e: { kind, variant, turns } }) => ({ kind, variant, turns }));
}

/**
 * O quadro de efeitos do DUELO (1v1) reconstruído dos EVENTOS do núcleo até o `upTo`-ésimo (PR11): é uma DOBRA pura
 * da lista, então o replay, a luta ressimulada pela torcida e o modo offline dão sempre o mesmo selo. `side` 0 = o seu
 * pet (casa 0 do quadro), 1 = o oponente (casa 1). Cada `cast` deixa o efeito da família de quem conjurou.
 */
export function duelStatusBoard(
  events: readonly { readonly kind: 'attack' | 'cast' | 'tick' | 'ko'; readonly side: 0 | 1 }[],
  upTo: number,
  specials: readonly [DuelSpecial | null, DuelSpecial | null],
  /** PR16: o rastro de contadores reais (um par por evento, de `simulatePvp`). Sem ele, a aproximação antiga. */
  fxTrace?: readonly (readonly FighterFx[])[] | null,
): StatusBoard {
  let board = emptyStatusBoard(1);
  const down: number[] = [];
  for (let i = 0; i < Math.min(upTo, events.length); i++) {
    const e = events[i];
    if (e.kind === 'cast') {
      const sp = specials[e.side];
      if (sp) board = castStatus(board, { caster: e.side, family: sp.family, power: sp.power, area: false, targets: [1 - e.side], escola: sp.escola });
    } else if (e.kind === 'ko') {
      down.push(e.side);
      board = clearHolders(board, [e.side]);
    } else {
      board = tickStatus(board, { kind: e.kind, who: e.side });
    }
  }
  const n = Math.min(upTo, events.length);
  // o quadro real vale no último evento aplicado; o efeito que veio de uma maldição mostra o selo de maldição
  if (fxTrace && n > 0 && fxTrace[n - 1]) {
    return withRealFx(
      board, fxTrace[n - 1], down,
      (h) => isCurseSpecial(specials[1 - h]?.family, specials[1 - h]?.escola),
      // PvP é só visual (§228): a regra nova nunca liga aqui
      (h, origem) => { const sp = specials[origem === 'self' ? h : 1 - h]; return efeitoVisivel(sp?.family, sp?.elemento); },
    );
  }
  return board;
}
/** O especial de um lado do Duelo: família + poder do núcleo e a escola (lista fechada) que decide o selo. */
export interface DuelSpecial { family: SpecialFamily; power: number; escola?: string | null; elemento?: string | null }
