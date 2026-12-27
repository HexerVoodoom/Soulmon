// ---------------------------------------------------------------------------
// A VOZ do pet nos momentos que eram mudos (WP3.2).
//
// Concluir tarefa, esfregar, dar banho e terminar uma tarefa assombrada são os
// quatro gestos mais frequentes do app — e nenhum deles gerava fala. O pet
// falava sozinho a cada 3 min (idle) e quando RECUSAVA comida: ou seja, ele
// tinha voz para dizer "não" e não tinha para dizer "que bom".
//
// As frases moram em `petVoiceLines.ts` (gerado), e não dentro do componente, por dois motivos:
//  1. o teste precisa varrer todas elas atrás de culpa — e um teste que lê JSX
//     lê o que consegue, não o que existe;
//  2. o desktop herda a mesma voz sem uma segunda implementação (footgun 9).
//
// REGRA DE TOM, e ela é o produto: nenhuma frase cobra. Nada de "deveria",
// "atrasou", "falhou", "esqueceu", "de novo". A tarefa assombrada concluída é
// ALÍVIO, não acerto de contas — a pilha de culpa vira loop de jogo com
// recompensa, que é a peça mais Soulmon do plano. Há teste travando as
// palavras proibidas em PT e EN.
//
// Sem emoji nas frases: quem fala é `speak()`, que os remove de qualquer jeito
// (`speakRaw()` preserva, e é para "+1⚡", não para frase).
// ---------------------------------------------------------------------------

/**
 * 08/12/2026 — VOZ NOVA (dono): coloquial, de gente, sem diminutivo em PT. Pode
 * pedir ajuda e convidar com leveza ("Tô com fome", "Me ajuda a limpar aqui?");
 * continua proibido cobrar com culpa, sentir saudade pela ausência, ameaçar
 * perda e dizer quanto falta. As falas moram em `petVoiceLines.ts`, GERADO de
 * `D:/Orquestracao/FALAS-SOULMON-REESCRITA.md`; a régua está em `petVoice.test.ts`.
 * Kinds novos: `default` (padrão), `pending` (tarefa pendente, `%s` = nome; só o
 * widget usa), `mood1..5` (na hora do registro de humor), `lagging` (15h+, nada
 * feito), `hardDays` (ao abrir num dia difícil) e a matriz `day<Humor><Progresso>`.
 * `cheer` = lista fechada (dia completo); `steady` = constância (dias do meio do
 * hábito); a recusa de item com vida cheia fala `full`, como a de comida.
 */
import type { VoiceArchetype } from './soulmonCharacter';
import { DEFAULT_VOICE_LINES, ARCHETYPE_VOICE_DATA } from './petVoiceLines';
import { maniaById } from '../../functions/api/_manias.js';

export type DayMoodBand = 'Low' | 'Mid' | 'High';
export type DayProgressBand = 'None' | 'Some' | 'Most';

export type PetVoiceKind =
  | 'task' | 'haunted' | 'rub' | 'shower' | 'milestone' | 'cheer' | 'rare' | 'lowHp' | 'idle'
  | 'full' | 'healCap' | 'steady' | 'sleep' | 'wake' | 'residue'
  | 'dirty' | 'hungry' | 'energized' | 'fine' | 'peckish' | 'starving'
  | 'default' | 'pending' | 'mood1' | 'mood2' | 'mood3' | 'mood4' | 'mood5' | 'lagging' | 'hardDays'
  | `day${DayMoodBand}${DayProgressBand}`;

/**
 * WP2.14 — a taxa da fala rara. ~5% das conclusões.
 *
 * ⚠️ **A taxa NUNCA vira alavanca.** Ela não é ajustável por evento, não sobe
 * com nada e não desce com nada — se um dia virar botão de engajamento, é uma
 * recompensa variável de valor zero sendo usada como isca, que é o desenho
 * que este produto recusa. Vale zero de propósito: o prêmio é a frase.
 */
export const RARE_CHEER_RATE = 0.05;

/** `pick` é 0..1 (o chamador passa `Math.random()`). PURA para o teste poder
 *  provar que a recompensa é idêntica com e sem o sorteio. */
export function rolledRareCheer(pick: number): boolean {
  return pick < RARE_CHEER_RATE;
}

export interface PetVoiceSignal {
  /** Contador que só cresce — o padrão de `feedAnim`/`fullSignal`. */
  n: number;
  kind: PetVoiceKind;
}

export interface VoiceLines { pt: string[]; en: string[] }

export const PET_VOICE_LINES: Record<PetVoiceKind, VoiceLines> = DEFAULT_VOICE_LINES;

/**
 * WP3.10 — O TRAÇO DE NASCIMENTO NA VOZ.
 *
 * Todo pet nasce com um traço sorteado (`utils/passives.ts`) e ele só existia
 * como EFEITO de regra e uma linha em Estatísticas. Dois pets do mesmo estágio
 * se comportam diferente e falavam exatamente igual — o traço era invisível
 * justamente no canal em que personalidade aparece.
 *
 * Uma fala por traço, por gesto. Substitui a genérica quando existe; onde não
 * existe, a genérica continua valendo (nada de preencher a matriz inteira só
 * para ela existir — frase forçada lê como enchimento).
 *
 * ⚠️ O traço é lido do ESTADO, nunca por parâmetro novo: é isso que faz o
 * desktop herdar sem uma segunda implementação (a mesma regra dos passivos).
 */
const TRAIT_LINES: Partial<Record<string, Partial<Record<PetVoiceKind, VoiceLines>>>> = {
  guloso: {
    task: {
      pt: ['Fez! Isso vira comida, né?', 'Boa! Já deu fome.'],
      en: ['Done! That turns into food, right?', 'Nice! I am hungry already.'],
    },
  },
  carinhoso: {
    /* ⚠️ 21/09/2026 — aqui estavam COLADOS por acidente o docblock inteiro do
       `lowHp`, mais os blocos `lowHp` e `idle` do padrão, idênticos aos de
       cima. Compilava pelo `Partial<Record<…>>` e não mudava comportamento
       (as falas eram as mesmas), mas tornava a matriz de traços MENTIROSA:
       quem lesse concluiria que o traço carinhoso altera o HP baixo e o ócio,
       e não altera. O traço tem UMA fala própria — a do carinho. */
    rub: {
      pt: ['Não para, não para…', 'Isso aqui é a melhor parte do dia.'],
      en: ['Do not stop, do not stop…', 'This is the best part of the day.'],
    },
  },
  teimoso: {
    haunted: {
      pt: ['Eu sabia que você ia encarar essa.', 'Essa aí resistiu. Você resistiu mais.'],
      en: ['I knew you would face that one.', 'That one held on. You held on longer.'],
    },
  },
  sortudo: {
    rare: {
      pt: ['Hoje o dia está do nosso lado. Sinto isso.', 'Tem alguma coisa boa no ar.'],
      en: ['Today is on our side. I can feel it.', 'There is something good in the air.'],
    },
  },
  madrugador: {
    shower: {
      pt: ['Limpo e acordado. Assim que se faz.', 'Pronto pro dia inteiro.'],
      en: ['Clean and awake. That is how it is done.', 'Ready for the whole day.'],
    },
  },
};

/**
 * BETA12 (B1/B2) — O CARÁTER NA VOZ.
 *
 * O Soulmon fala de um jeito conforme o arquétipo de personalidade que o teste
 * do jogador lhe deu (`utils/soulmonCharacter.ts`; mapa em
 * `docs/design/PERSONALIDADE-BIG-FIVE.md`). O jogador nunca vê o arquétipo: só
 * ouve o jeito. Sem teste = `neutro` = as falas genéricas acima.
 *
 * 08/12/2026: cada arquétipo cobre os gestos frequentes, o humor, o dia difícil
 * e a matriz humor × progresso (`petVoiceLines.ts`); o resto cai no padrão.
 */
type VoiceKey = Exclude<VoiceArchetype, 'neutro'>;
const ARCHETYPE_LINES: Record<VoiceKey, Partial<Record<PetVoiceKind, VoiceLines>>> = ARCHETYPE_VOICE_DATA;

/** O arquétipo vigente do Soulmon (o App define a partir do teste e do modo
 *  das Configurações). Módulo-nível para o `CompanionHUD`, o desktop e o
 *  widget herdarem a mesma voz sem uma segunda implementação (footgun 9).
 *  Default `neutro`: sem teste, fala padrão — e os testes antigos não mudam. */
let currentVoice: VoiceArchetype = 'neutro';
export function setPetVoiceArchetype(
  a: VoiceArchetype | null | undefined, nuance?: VoiceArchetype, manias?: readonly string[],
): void {
  currentVoice = a && a in ARCHETYPE_LINES ? a : 'neutro';
  currentNuance = currentVoice !== 'neutro' && nuance && nuance in ARCHETYPE_LINES ? nuance : 'neutro';
  currentManias = currentVoice !== 'neutro' ? (manias ?? []).map(maniaById).filter(m => m !== null) : [];
}
let currentNuance: VoiceArchetype = 'neutro';
let currentManias: Array<{ pt: string; en: string }> = [];
/** Gestos de papo solto, onde a nuance e as manias se misturam à voz. */
const FLAVOR_KINDS: readonly PetVoiceKind[] = ['idle', 'default', 'fine'];
export function getPetVoiceArchetype(): VoiceArchetype { return currentVoice; }
/** Só para o teste varrer o tom de TODAS as variantes. */
export const ARCHETYPE_VOICE_LINES = ARCHETYPE_LINES;

/** As falas do arquétipo para o gesto, ou as do padrão (sem traço de nascimento). O widget usa direto. */
export function voiceLinesFor(kind: PetVoiceKind, voice: VoiceArchetype): VoiceLines {
  return (voice !== 'neutro' ? ARCHETYPE_LINES[voice]?.[kind] : undefined) ?? PET_VOICE_LINES[kind];
}

/**
 * Escolhe a frase. `pick` entra por parâmetro (0..1) para o teste ser
 * determinístico sem precisar mexer no `Math.random` global — o chamador em
 * runtime passa `Math.random()`.
 */
export function petVoiceLine(
  kind: PetVoiceKind,
  isPt: boolean,
  pick: number,
  /** WP3.10 — `petPassive` do estado. Sem traço, ou sem fala para este gesto,
   *  cai na genérica: matriz cheia por obrigação vira enchimento. */
  trait?: string,
  /** Beta12: o arquétipo. Omitido = o vigente do módulo (`setPetVoiceArchetype`). */
  voice?: VoiceArchetype,
): string {
  const doTraco = trait ? TRAIT_LINES[trait]?.[kind] : undefined;
  const lang = isPt ? 'pt' : 'en';
  let linhas = (doTraco ?? voiceLinesFor(kind, voice ?? currentVoice))[lang];
  // Voz explícita (parâmetro) não leva o tempero do pet do módulo.
  if (!doTraco && !voice && FLAVOR_KINDS.includes(kind)) {
    const toque = currentNuance === 'neutro' ? [] : ARCHETYPE_LINES[currentNuance][kind]?.[lang].slice(0, 2) ?? [];
    linhas = [...linhas, ...toque, ...currentManias.map(m => m[lang])];
  }
  const i = Math.min(linhas.length - 1, Math.max(0, Math.floor(pick * linhas.length)));
  return linhas[i];
}

// ---------------------------------------------------------------------------
// O DIA NA VOZ (dono, 08/12/2026): humor do dia × progresso, "demorando" e dia
// difícil. Os cortes moram SÓ aqui; nenhuma fala diz o número.
// ---------------------------------------------------------------------------

/** Humor do dia (`MOOD_OPTIONS`, 1..5): 1–2 pra baixo, 3 neutro, 4–5 bem. */
export function dayMoodBand(mood: number): DayMoodBand {
  return mood <= 2 ? 'Low' : mood === 3 ? 'Mid' : 'High';
}

/** Progresso do dia: nada feito; aos poucos (≥1 e < metade); fazendo tudo (≥ metade). */
export function dayProgressBand(done: number, total: number): DayProgressBand {
  if (done <= 0) return 'None';
  return total > 0 && done * 2 >= total ? 'Most' : 'Some';
}

/** "Demorando": a partir desta hora do dia, nada feito. */
export const LAGGING_HOUR = 15;
/** Teto das reações sorteadas do meio do dia (fora a do registro de humor). */
export const DAY_REACTIONS_MAX = 2;

/** Estado por dia do jogador (`playerDayKey`); vive no localStorage do aparelho. */
export interface PetVoiceDayState { day: string; reactions: number; lagging: boolean; hard: boolean }

function stateFor(state: PetVoiceDayState | null | undefined, day: string): PetVoiceDayState {
  return state?.day === day ? state : { day, reactions: 0, lagging: false, hard: false };
}

export interface DayVoiceInput {
  state: PetVoiceDayState | null | undefined;
  day: string;
  hour: number;
  /** Humor registrado hoje, ou `null` (sem humor não há sorteio: a matriz é humor × progresso). */
  mood: number | null;
  done: number;
  total: number;
  /** `faltou 2× seguidas` (needsIntervention) ou HP baixo. */
  hardDay: boolean;
  /** 0..1, `Math.random()` em runtime. Fala quando `pick < chance`. */
  pick: number;
  chance: number;
}

/**
 * O que o pet diz neste tick, e o estado seguinte. Ordem: dia difícil (1×/dia,
 * ao abrir), demorando (15h+, nada feito, 1×/dia; nunca com humor pra baixo,
 * que acolhe e não cobra), sorteio humor × progresso (até 2×/dia).
 */
export function dayVoice(i: DayVoiceInput): { kind: PetVoiceKind | null; state: PetVoiceDayState } {
  const s = stateFor(i.state, i.day);
  if (i.hardDay && !s.hard) return { kind: 'hardDays', state: { ...s, hard: true } };
  const humor = i.mood == null ? null : dayMoodBand(i.mood);
  if (i.hour >= LAGGING_HOUR && i.done <= 0 && humor !== 'Low') {
    // Depois do "demorando", o dia vazio não ganha outra fala: repetir é insistir.
    return s.lagging ? { kind: null, state: s } : { kind: 'lagging', state: { ...s, lagging: true } };
  }
  if (humor == null || s.reactions >= DAY_REACTIONS_MAX || i.pick >= i.chance) return { kind: null, state: s };
  return { kind: `day${humor}${dayProgressBand(i.done, i.total)}`, state: { ...s, reactions: s.reactions + 1 } };
}
