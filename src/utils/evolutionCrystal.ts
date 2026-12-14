/**
 * O CRISTAL DA EVOLUÇÃO (pedido do dono, 31/10/2026 — REGISTRO §208).
 *
 * O fluxo: a barra de Fragmentos chega a 100% → aparece o botão Evoluir (Home e
 * Centro de Evolução) → o toque põe o Soulmon NO CRISTAL. É a primeira etapa
 * real da evolução: enquanto ele está no cristal a forma nova é desenhada (o
 * lote de sprite da forma-destino parte AGORA, não antes). No cristal ele fica
 * PARADO na Home. Quando a arte fica pronta, a cerimônia nova (o cristal treme,
 * racha em luz turquesa, estilhaça e revela) toca e a evolução é commitada.
 *
 * Bloqueios (decisão do dono): SÓ Masmorra (Calabouço), Fenda Sem Fim, Feira,
 * Grove e Arena (Torneio + Arena livre). Todo o resto — cuidar, tarefas,
 * minijogos, Passeio — segue funcionando.
 *
 * Falha: o cristal NUNCA prende para sempre. Se a geração falha, o teto bate,
 * ou nada chega em `CRYSTAL_STUCK_MS`, a fase vira `falhou`: o jogador pode
 * tentar de novo ou seguir com a arte de reserva.
 *
 * Este módulo é PURO: o `App.tsx` só delega.
 */
import type { Branch } from './evolutionTarget';
import { hasSprite, isAccountCapped, isFormCapped, type SpriteLibrary } from './spriteLibrary';
import { sanitizeStageId } from './bbStage';
import { altSpriteKey, elementoDaForma, type FormasAlt } from './formasAlternativas';
import type { ElementoJornada } from './elementoJornada';

export interface EvolutionCrystal {
  v: 1;
  /** O estágio de onde partiu. Se o estágio mudou (queda, renascer), o cristal deixa de valer. */
  from: string;
  /** A forma-destino decidida NO TOQUE (o empate de galho se resolve aqui, uma vez). */
  to: string;
  branch: Branch;
  /** ISO do toque. */
  since: string;
  /**
   * A chave de acervo da forma-destino, CONGELADA no toque (`forma` ou `forma@elemento`). Recalculada a cada render ela mudava quando a própria arte
   * recém-chegada entrava no acervo, e o lote da forma partia uma 2ª vez (REGISTRO §404). Ausente = cristal anterior a esta correção: recalcula.
   */
  key?: string;
  /** Falhas SEGUIDAS da geração da forma-destino (zera ao dar certo: o cristal some na evolução). Ausente = 0 (save antigo). */
  fails?: number;
  /** Epoch ms da próxima tentativa permitida; no passado/ausente = pode tentar já. Persistido: sobrevive a fechar o app. */
  next?: number;
}

const KEY_RE = /^(?:ultra|(?:champion|ultimate|mega)-(?:power|harmony|benevolence))(?:@[a-z_]{2,24})?$/;

export type CrystalPhase = 'gerando' | 'falhou' | 'pronto';

/**
 * GERAÇÃO DA FORMA NOVA SEM ARTE DE RESERVA (dono, 02/12/2026, Mega travada na Steam): cada tentativa vale `CRYSTAL_ATTEMPT_TIMEOUT_MS`;
 * estourou = falha e tenta de novo na hora; a 2ª falha SEGUIDA avisa o usuário (sem culpa) e abre o protocolo interno; dali em diante
 * repete a cada `CRYSTAL_RETRY_EVERY_MS` até dar certo. Persistido no cristal (`fails`/`next`): sobrevive a fechar o app, e um save já
 * preso retoma a geração real ao abrir (sem `fails`, vale 0 = tenta já). O usuário não paga nada nesse meio tempo.
 */
export const CRYSTAL_ATTEMPT_TIMEOUT_MS = 7 * 60 * 1000;
export const CRYSTAL_RETRY_EVERY_MS = 10 * 60 * 1000;
export const CRYSTAL_WARN_AFTER_FAILS = 2;

export interface CrystalFailure<T = EvolutionCrystal> { crystal: T; /** acabou de cruzar o limite: avisar o usuário e abrir o protocolo (uma vez) */ avisar: boolean }

/** Registra uma falha da geração (`kind` = `SpriteFailKind`). Falhas 1..N-1: tenta de novo na hora; da N em diante: a cada 10 min. */
export function registrarFalhaCristal<T extends Pick<EvolutionCrystal, 'fails' | 'next'>>(c: T, now: number): CrystalFailure<T> {
  const fails = (c.fails ?? 0) + 1;
  const next = fails >= CRYSTAL_WARN_AFTER_FAILS ? now + CRYSTAL_RETRY_EVERY_MS : now;
  return { crystal: { ...c, fails, next }, avisar: fails === CRYSTAL_WARN_AFTER_FAILS };
}

/** Já pode gerar agora? Sem `next` (cristal novo/save antigo) = sim. */
export const cristalPodeTentar = (c: Pick<EvolutionCrystal, 'next'>, now: number): boolean => !(c.next && now < c.next);

/** Falha de rede que nem chegou ao servidor (`offline`) não é "demora": não conta para o aviso nem para a espera de 10 min. */
export const contaComoFalhaDoCristal = (kind: string): boolean => kind !== 'offline';

/** Relata ao painel (`/api/gen-fail`)? Da 2ª falha em diante; `sem-prompt` (forma sem prompt = defeito de dado, repetir não cura) já na 1ª.
 *  `pending` (202 esgotado) é demora do provedor: segue a regra geral, como `error`. D-19, 08/12/2026. */
export const deveRelatarFalhaCristal = (kind: string, fails: number): boolean => fails >= CRYSTAL_WARN_AFTER_FAILS || (kind === 'sem-prompt' && fails >= 1);

/** Os prédios fechados enquanto ele está no cristal (`area.lote`). */
export const CRYSTAL_BLOCKED_LOTS: readonly string[] = [
  'exploracao.dungeon', // Masmorra (Calabouço)
  'exploracao.fenda',   // Fenda Sem Fim
  'hall.feira',
  'hall.grove',
  'arena.torneio',
  'arena.duelo',        // Arena livre
  'arena.guerra',       // Guerra de Clãs (dono, 31/10)
];

export function crystalBlocksLot(area: string, lotId: string | null | undefined): boolean {
  return !!lotId && CRYSTAL_BLOCKED_LOTS.includes(`${area}.${lotId}`);
}

export function crystalRefusalText(isPt: boolean): string {
  return isPt
    ? 'Seu Soulmon está no cristal, evoluindo. Volte aqui depois da transformação.'
    : 'Your Soulmon is in the crystal, evolving. Come back after the transformation.';
}

const BRANCHES: readonly string[] = ['power', 'harmony', 'benevolence'];

/** Lê o campo do save sem confiar nele. */
export function sanitizeCrystal(raw: unknown): EvolutionCrystal | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>;
  if (typeof r.from !== 'string' || typeof r.to !== 'string' || typeof r.since !== 'string') return undefined;
  if (!r.from || !r.to || r.from === r.to) return undefined;
  const branch = typeof r.branch === 'string' && BRANCHES.includes(r.branch) ? (r.branch as Branch) : 'harmony';
  const key = typeof r.key === 'string' && KEY_RE.test(r.key) && r.key.split('@')[0] === r.to ? r.key : undefined;
  const fails = typeof r.fails === 'number' && Number.isFinite(r.fails) && r.fails > 0 ? Math.min(Math.floor(r.fails), 1000) : 0;
  const next = typeof r.next === 'number' && Number.isFinite(r.next) && r.next > 0 ? Math.floor(r.next) : 0;
  return { v: 1, from: r.from, to: r.to, branch, since: r.since, ...(key ? { key } : {}), ...(fails ? { fails } : {}), ...(next ? { next } : {}) };
}

/** O cristal que VALE agora: só se ele partiu do estágio atual. */
export function activeCrystal(state: { evolutionCrystal?: EvolutionCrystal; evolutionStage: string }): EvolutionCrystal | null {
  const c = state.evolutionCrystal;
  return c && c.from === state.evolutionStage ? c : null;
}

export function startCrystal(from: string, to: string, branch: Branch, now: Date, key?: string): EvolutionCrystal {
  return { v: 1, from, to, branch, since: now.toISOString(), ...(key ? { key } : {}) };
}

export interface CrystalPhaseInput {
  crystal: EvolutionCrystal;
  library: SpriteLibrary;
  /** Este save gera arte própria para a forma-destino? (sem árvore / demo / corvo = não). */
  canGenerate: boolean;
  /** Formas sendo desenhadas agora (`useSpriteGeneration().generating`). */
  generating: readonly string[];
  now: number;
  /** "Seguir sem a arte nova", já escolhido pelo jogador. */
  skipped?: boolean;
}

export function crystalPhase(i: CrystalPhaseInput): CrystalPhase {
  const { crystal, library } = i;
  if (i.skipped || !i.canGenerate) return 'pronto';
  if (hasSprite(library, crystal.to)) return 'pronto';
  // Teto (da conta ou da forma): não vai chegar arte nova — a reserva é o piso, nunca erro.
  if (isAccountCapped(library) || isFormCapped(library, crystal.to)) return 'pronto';
  // Sem relógio de "preso" e sem seguir com reserva: quem decide é a contagem de falhas seguidas (`registrarFalhaCristal`); a geração real
  // continua sendo tentada a cada 10 min (`cristalPodeTentar`) até chegar. `falhou` = "está demorando" (aviso sem culpa).
  if (i.generating.includes(crystal.to)) return 'gerando';
  return (crystal.fails ?? 0) >= CRYSTAL_WARN_AFTER_FAILS ? 'falhou' : 'gerando';
}

/**
 * Quem tem o prompt do rookie exclusivo (vaga confirmada) e ainda não tem a arte: pede no cristal BB → rookie e, se
 * falhar, de novo enquanto estiver no rookie (cada abertura do app). Derivado do save: sobrevive a reinstalar; o
 * servidor gera uma vez só por e-mail.
 */
export function precisaRookieGratis(i: {
  crystal: EvolutionCrystal | null; stage: string; geraProprio: boolean; temPrompt: boolean; library: SpriteLibrary;
}): boolean {
  if (i.geraProprio || !i.temPrompt || hasSprite(i.library, 'rookie')) return false;
  const c = i.crystal;
  return i.stage === 'rookie' || (!!c && c.to === 'rookie' && sanitizeStageId(c.from) === 'bb');
}

/**
 * O acervo como a TELA pode vê-lo durante o cristal: a arte que chegou DEPOIS do toque (a forma nova) fica escondida até a
 * cerimônia commitar — ela nunca aparece antes da tela de evolução. Só exibição; o save não muda.
 */
export function semArteNovaDoCristal(library: SpriteLibrary, crystal: EvolutionCrystal | null, key: string | null): SpriteLibrary {
  const entry = crystal && key ? library.sprites[key] : undefined;
  if (!crystal || !key || !entry || !(entry.at >= Date.parse(crystal.since))) return library;
  const sprites = { ...library.sprites };
  delete sprites[key];
  return { ...library, sprites };
}

/** O que a chave do cristal lê do save. */
export interface CrystalKeyState {
  evolutionCrystal?: EvolutionCrystal;
  evolutionStage: string;
  elementoJornada?: ElementoJornada;
  formasAlt?: FormasAlt;
}

/** A chave de acervo da forma-destino do cristal (`forma` ou `forma@elemento`); `null` sem cristal ativo. Congelada no toque (`EvolutionCrystal.key`). */
export function crystalSpriteKey(state: CrystalKeyState, library: SpriteLibrary): string | null {
  const c = activeCrystal(state);
  if (!c) return null;
  if (c.key) return c.key;
  return altSpriteKey(c.to, elementoDaForma(state.elementoJornada, c.to), state.formasAlt, library);
}

/** O cristal do TOQUE, já com a chave de acervo congelada (REGISTRO §404). `elementoJornada` = o registro JÁ com o elemento da forma-destino. */
export function startCrystalFrozen(
  state: Omit<CrystalKeyState, 'evolutionCrystal'>, library: SpriteLibrary, to: string, branch: Branch, now: Date,
): EvolutionCrystal {
  const base = startCrystal(state.evolutionStage, to, branch, now);
  const key = crystalSpriteKey({ ...state, evolutionCrystal: base }, library);
  return key ? { ...base, key } : base;
}
