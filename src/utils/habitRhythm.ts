import {
  normalizeSchedule,
  HABIT_MILESTONES,
  HABIT_TIER_BONUS,
  HABIT_TIER_ICONS,
  CONSTANCY_WINDOW_DAYS,
  REST_SHIELD_MAX,
  REST_SHIELD_EARN_EVERY_DAYS,
  MISS_INTERVENTION_AT,
} from '../types/taskModel';
import type { Schedule, HabitTier } from '../types/taskModel';
import { parseDayKeyLocal } from './dayKeyParse';
import { playerDayIso, type PlayerDayAnchor } from './playerDay';

// O MOTOR DE CONSTÂNCIA DOS HÁBITOS
// =================================
//
// Contraparte de `utils/careRules.ts` (cuidado) e `utils/dailyReset.ts` (virada
// do dia): funções PURAS, sem React, sem localStorage e sem `Date.now()`
// implícito — todo tempo entra por parâmetro (`now: Date` ou `dayKey: string`).
// É o que permite o teste rodar uma semana inteira em milissegundos e o que
// impede a regra de divergir entre app web, desktop e widget (footgun 9 do
// CLAUDE.md).
//
// Os tipos e as constantes são de `types/taskModel.ts` — este arquivo NÃO
// inventa número nenhum, só aplica.
//
// AS TRÊS REGRAS DE PRODUTO QUE NÃO SE NEGOCIAM
// ---------------------------------------------
//
// 1. NADA ZERA. Não existe streak binário neste arquivo, e a ausência dele é
//    deliberada. Lally et al. (2010) mediram que **pular um único dia não
//    prejudicou mensuravelmente a curva de automaticidade** — a ciência
//    autoriza o perdão; o contador que volta a zero é invenção de produto. E
//    ele tem custo conhecido: o *what-the-hell effect* (Polivy & Herman) e a
//    violação de abstinência (Marlatt) descrevem exatamente o que acontece
//    quando a pessoa quebra a sequência: ela não perde um dia, ela abandona o
//    app. Por isso a métrica exibida é média móvel ("5 das últimas 7"): uma
//    falha custa ~14%, não 100%. Se algum dia alguém acrescentar aqui um campo
//    `streak: number` que zera em `applyMissedDay`, terá desfeito a tese
//    inteira do produto — há teste travando isso.
//
// 2. A PRIMEIRA FALHA NÃO GERA NADA VISÍVEL. `needsIntervention` só responde
//    `true` na SEGUNDA falha seguida (`MISS_INTERVENTION_AT`). Um dia perdido
//    não é sinal de nada e alertar sobre ele só ensina o usuário a temer o
//    app; dois seguidos são o começo de um padrão, e é aí — e só aí — que o
//    pet aparece oferecendo uma versão reduzida do hábito. É o modelo do Finch
//    e o oposto exato do dano de HP do Habitica.
//
// 3. ESCUDOS SÃO CONSUMIDOS AUTOMATICAMENTE. `applyMissedDay` gasta o escudo
//    sozinho, sem nenhuma ação do usuário. O Streak Freeze do Duolingo só
//    virou mecânica de retenção de verdade quando passou a vir equipado por
//    padrão: proteção que exige lembrar de ativar ANTES de falhar não protege
//    ninguém — é o defeito da Pousada do Habitica, que só ajuda quem já estava
//    organizado o bastante para não precisar dela. Quem falha não está em
//    condição de administrar o próprio salva-vidas.
//
// Sobre a unidade de tempo: um dia é a string `new Date().toDateString()`
// ("Mon Aug 17 2026"), a mesma chave que `activityLog`/`lastCompletedDate` já
// usam no save. É chave LOCAL, sem fuso e sem hora — comparar dias por
// timestamp já produziu, neste projeto, "ontem" virando "hoje" na virada do
// horário de verão.

/**
 * O histórico de um hábito. No GameState vive como
 * `habitRhythms?: Record<string /* activityId *\/, HabitRhythm>`.
 *
 * `done`/`missed`/`shielded` são conjuntos de dayKeys (não ordenados por
 * contrato — as funções aqui não dependem da ordem de inserção). São podados
 * em `HISTORY_CAP` dias porque o save inteiro trafega no cloud save a cada 3s
 * de debounce; `totalDone` existe exatamente para a poda não roubar marco de
 * ninguém (o marco de 66 dias é atingido MUITO depois do teto de 120).
 */
export interface HabitRhythm {
  /** dayKeys (new Date().toDateString()) em que o hábito foi concluído, teto de 120 */
  done: string[];
  /** dayKeys em que era devido e não foi feito (para never-miss-twice) */
  missed: string[];
  shields: number;
  /** dayKeys em que um escudo foi gasto */
  shielded: string[];
  /** total de conclusões (não some com a poda dos 120) */
  totalDone: number;
  lastCompletedDate?: string;
  /**
   * dayKey da ÚLTIMA concessão de escudo. É o que dá a cadência de
   * `REST_SHIELD_EARN_EVERY_DAYS` e o que torna `earnShield` idempotente.
   *
   * Nasceu de um bug medido: a virada do dia chamava `earnShield` uma vez por
   * hábito, TODO dia, e a função só respeitava o teto. Resultado: escudo cheio
   * (3) em três dias, toda falta absorvida, `missed[]` parando de crescer e
   * `needsIntervention` virando INALCANÇÁVEL — o pet nunca chegava a oferecer a
   * versão reduzida do hábito. Opcional porque nenhum save existente tem o
   * campo: ausente = "nunca concedeu", e a primeira concessão pode acontecer já
   * (o que não cobra nada de ninguém; só a SEGUNDA passa a esperar 7 dias).
   */
  lastShieldAt?: string;
  /** SPEC-v5 §3b: valor feito por dia (dayKey -> inteiro 0..VALOR_MAX), até VALORES_MAX dias. Ausente = {}; `done` sem valor = meta
   *  atingida. Só alimenta a OFERTA de voltar de nível, nunca pontos (autodeclarado). Espelho: `functions/api/_habitValores.js`. */
  valores?: Record<string, number>;
}

export const VALORES_MAX = 60;
export const VALOR_MAX = 99999;

/** Só a forma: dayKey real e não futuro (1 dia de folga), inteiro 0..VALOR_MAX, os VALORES_MAX dias mais recentes. Nunca lança. */
export function sanitizeValores(raw: unknown, nowMs: number): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const ok: Array<[string, number, number]> = [];
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const t = Date.parse(k);
    if (!/^[A-Z][a-z]{2} [A-Z][a-z]{2} \d{2} \d{4}$/.test(k) || Number.isNaN(t) || new Date(t).toDateString() !== k || t > nowMs + 86400000) continue;
    if (typeof v !== 'number' || !Number.isFinite(v)) continue;
    ok.push([k, Math.min(VALOR_MAX, Math.max(0, Math.floor(v))), t]);
  }
  ok.sort((a, b) => a[2] - b[2]);
  return Object.fromEntries(ok.slice(-VALORES_MAX).map(([k, v]) => [k, v]));
}

/** Grava o valor feito no dia (pura). */
export function registrarValor(rhythm: HabitRhythm, dayKey: string, valor: number, nowMs: number): HabitRhythm {
  return { ...rhythm, valores: sanitizeValores({ ...rhythm.valores, [dayKey]: valor }, nowMs) };
}

/** Teto de dayKeys guardados por lista. Ver comentário de `HabitRhythm`. */
export const HISTORY_CAP = 120;

/**
 * Constância mínima para merecer um escudo.
 *
 * É literalmente o "5 das últimas 7" que o app exibe: o escudo é a recompensa
 * de quem está indo bem, não um consolo de quem parou. Prêmio por já estar
 * regular é o que faz a proteção chegar ANTES da semana ruim — depois dela não
 * adianta mais.
 */
export const GOOD_CONSTANCY_RATIO = 5 / CONSTANCY_WINDOW_DAYS;

const DAY_MS = 24 * 60 * 60 * 1000;

export function emptyRhythm(): HabitRhythm {
  return { done: [], missed: [], shields: 0, shielded: [], totalDone: 0 };
}

/** A chave de dia canônica. Um lugar só, para ninguém inventar outro formato. */
export function dayKeyOf(date: Date): string {
  return date.toDateString();
}

/** dayKey → meia-noite local daquele dia. */
export function dayKeyToDate(key: string): Date {
  // Não usa `new Date(key)`: 'YYYY-MM-DD' seria meia-noite UTC (dia anterior no Brasil).
  const d = parseDayKeyLocal(key) ?? new Date(NaN);
  d.setHours(0, 0, 0, 0);
  return d;
}

function midnight(date: Date): Date {
  const d = new Date(date.getTime());
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Dias inteiros de `from` até `to` (positivo se `to` é depois). */
function daysBetween(from: Date, to: Date): number {
  return Math.round((midnight(to).getTime() - midnight(from).getTime()) / DAY_MS);
}

function addDays(date: Date, n: number): Date {
  const d = midnight(date);
  d.setDate(d.getDate() + n);
  return d;
}

function capped(keys: string[]): string[] {
  return keys.length > HISTORY_CAP ? keys.slice(keys.length - HISTORY_CAP) : keys;
}

/**
 * A âncora do `everyNDays` com `from: 'schedule'`.
 *
 * Precisa ser ESTÁVEL: se ela mudasse a cada render (ex.: "hoje"), o hábito
 * seria devido todo dia e o `n` não significaria nada. Usa a primeira
 * conclusão registrada quando existe (o dia em que a pessoa realmente começou,
 * que é o que ela espera ver no calendário) e, antes disso, o dia-calendário 1/jan/1970 — arbitrário mas
 * fixo, e portanto igual em qualquer aparelho e fuso.
 */
function scheduleAnchor(rhythm: HabitRhythm): Date {
  const first = rhythm.done.length > 0 ? rhythm.done[0] : null;
  // Dia-calendário FIXO (1/jan/1970 LOCAL), e não `midnight(new Date(0))`: esse instante cai em
  // 31/12/1969 em UTC− e em 01/01/1970 em UTC+, então o mesmo save mostrava dias devidos
  // diferentes em aparelhos de fusos diferentes (QA L02-03).
  return first ? dayKeyToDate(first) : new Date(1970, 0, 1);
}

/**
 * O hábito conta para este dia?
 *
 * `now` existe na assinatura para o chamador poder passar o relógio da sessão
 * (o resto do motor recebe tempo por parâmetro, e uma exceção aqui viraria o
 * `Date.now()` implícito que este arquivo existe para não ter). Nenhuma regra
 * atual precisa dele — o veredito depende só de `date` e do histórico.
 */
export function isDueOn(
  schedule: Schedule,
  rhythm: HabitRhythm,
  date: Date,
  _now?: Date,
): boolean {
  const s = normalizeSchedule({ schedule });
  if (s.kind === 'weekdays') {
    return s.days.includes(date.getDay());
  }
  if (s.kind === 'timesPerWeek') {
    // Sempre elegível de propósito: é a meta SEMANAL que manda, e o perdão
    // embutido do formato "3x por semana" vem justamente de a pessoa escolher
    // QUAIS dias. Quem julga o cumprimento é `weeklyProgress`, nunca o
    // calendário — marcar um dia como "devido" aqui reintroduziria a falha
    // diária que este formato existe para eliminar.
    return true;
  }
  if (s.from === 'completion') {
    // O `every!` do Todoist, e o item mais importante deste arquivo.
    // Contando da CONCLUSÃO (e não da data prevista), é estruturalmente
    // impossível acumular instâncias atrasadas: sumir por um mês devolve UMA
    // ocorrência devida hoje, nunca trinta. A pilha de atrasadas é a causa nº1
    // documentada de abandono da categoria, e ela não nasce de má vontade do
    // usuário — nasce de o app gerar dívida enquanto ele não está olhando.
    if (!rhythm.lastCompletedDate) return true;
    return daysBetween(dayKeyToDate(rhythm.lastCompletedDate), date) >= s.n;
  }
  const offset = daysBetween(scheduleAnchor(rhythm), date);
  if (offset < 0) return false;
  return offset % s.n === 0;
}

/** Domingo da semana de `date` (0 = domingo, coerente com `weekDays`). */
export function weekStart(date: Date): Date {
  return addDays(date, -date.getDay());
}

/**
 * Progresso da semana corrente para `timesPerWeek`.
 *
 * Semana começa no DOMINGO, igual ao `weekDays` que o widget Android e o
 * desktop já leem — duas convenções de início de semana no mesmo save é
 * garantia de um "2 de 3" que discorda de si mesmo entre telas.
 *
 * Para os outros formatos o alvo é 0: eles não têm meta semanal, e devolver um
 * número inventado faria a UI mostrar uma barra que não mede nada.
 */
export function weeklyProgress(
  rhythm: HabitRhythm,
  schedule: Schedule,
  now: Date,
): { done: number; target: number } {
  const s = normalizeSchedule({ schedule });
  const start = weekStart(now);
  const end = addDays(start, 7);
  const done = rhythm.done.filter(key => {
    const d = dayKeyToDate(key);
    return d >= start && d < end;
  }).length;
  return { done, target: s.kind === 'timesPerWeek' ? s.target : 0 };
}

/**
 * O chip de progresso da SEMANA de um hábito — SÓ EXIBIÇÃO.
 *
 * O check da linha vale para HOJE; este número é o contexto semanal, e a UI os
 * mostra separados para ninguém ler "1 de 3" como "o check de hoje conta 1/3".
 * Não decide nada (constância, escudo, pontuação seguem em `constancy`/
 * `applyMissedDay`): só conta os dias FEITOS na semana corrente (a mesma
 * semana de domingo de `weeklyProgress`) contra o alvo.
 *
 *  · `timesPerWeek` → alvo = `target` ("1 de 3");
 *  · `weekdays`     → alvo = nº de dias da recorrência ("2 de 7" para diário);
 *  · `everyNDays`   → `null` (não há semana nesse formato).
 */
export function weekChip(
  rhythm: HabitRhythm | undefined,
  schedule: Schedule,
  now: Date,
): { done: number; target: number } | null {
  const s = normalizeSchedule({ schedule });
  if (s.kind === 'everyNDays') return null;
  const target = s.kind === 'timesPerWeek' ? s.target : new Set(s.days).size;
  if (target <= 0) return null;
  const done = rhythm ? weeklyProgress(rhythm, schedule, now).done : 0;
  return { done: Math.min(done, target), target };
}

// ---------------------------------------------------------------------------
// O DONO ÚNICO DA PERGUNTA "ESTE HÁBITO CONTA NESTE DIA?"
//
// A pergunta estava implementada TRÊS vezes, a partir de DUAS fontes de dados
// diferentes: `dailyReset.activitiesForWeekDay` lia o `Schedule`,
// `rituals.checkInPlan` e `taskTriage.plannedEffort` liam `a.weekDays` cru. As
// três só concordavam porque o CreateModal escreve `weekDays: [0..6]` para os
// schedules flexíveis — um detalhe de compatibilidade com o widget Android do
// qual `taskModel.ts` avisa explicitamente para não depender. Footgun 9 com
// três cópias.
//
// Pior: mesmo dentro de `dailyReset` os DOIS LADOS DA RAZÃO usavam regras
// diferentes. `registeredForDay` (a META) contava todo hábito flexível TODO
// dia, porque `weekDaysForSchedule` devolve `[0..6]` para `timesPerWeek` e
// `everyNDays`; o laço de ritmo (o que julga a FALTA) filtrava por `isDueOn`.
// Medido: hábito `everyNDays n=3 from:'completion'` concluído em 17/ago, virada
// avaliando 19/ago → `isDueOn` false (nada escrito no ritmo, correto) mas
// `registeredForDay` 1, `dailyGoalFor` 1, `dailyDone` 0 → **1 coração perdido**
// num dia em que o próprio motor diz que o hábito não era devido. Acontecia em
// ~2 de cada 3 dias e tornava o dia perfeito estruturalmente impossível neles.
//
// Daqui em diante existe UMA regra, e é esta função. Quem precisar da resposta
// chama; ninguém mais lê `weekDays` para decidir elegibilidade.
// ---------------------------------------------------------------------------

/**
 * O hábito conta neste dia?
 *
 * - `weekdays`: o calendário manda (é o formato antigo e o padrão de todo save).
 * - `everyNDays`: manda `isDueOn` — que já considera schedule + histórico, e é
 *   exatamente o que o laço de ritmo sempre usou.
 * - `timesPerWeek`: conta **enquanto a meta semanal não foi cumprida**. Um "3x
 *   por semana" não pode pedir 7 na meta da semana (era isso que acontecia), e
 *   também não pode continuar cobrando depois que a pessoa já cumpriu os 3 —
 *   cobrar o 4º dia transformaria o formato com perdão embutido no formato mais
 *   duro de todos. Depois de cumprida a meta, os dias restantes ficam de graça:
 *   fazer a mais nunca vira dívida. O dia em que a meta FOI cumprida continua
 *   contando (senão o crédito da conclusão sumiria junto com a cobrança).
 *
 * `rhythm` ausente vira `emptyRhythm()` — a MESMA leitura que o laço de ritmo
 * de `computeDailyReset` faz, para não reabrir a divergência por outro caminho.
 */
/**
 * `date` é o ÚLTIMO dia da semana (sábado, porque `weekStart` é domingo)?
 *
 * Derivado de `weekStart`, e não de `getDay() === 6` escrito à mão, para as
 * duas pontas da semana terem uma dona só: mudar o início da semana move o fim
 * junto, em vez de deixar um literal apontando para o dia errado em silêncio.
 */
export function isWeekClosingDay(date: Date): boolean {
  return dayKeyOf(addDays(weekStart(date), 6)) === dayKeyOf(date);
}

/**
 * O hábito entra na META DE CORAÇÃO deste dia? (≠ `habitCountsOn`, que é a
 * meta do DIA COMPLETO.)
 *
 * ⚠️ DECISÃO DO DONO #57b (22/09/2026, `docs/PERGUNTAS-DO-DONO.md`):
 * *"'3× por semana': coração **só cobra se a semana fechar sem a meta**"*.
 *
 * O que isto conserta (QA rodada 2, §2.3 — medido): um hábito `timesPerWeek 3`
 * feito seg/qua/sex custava **três** corações por semana. `habitCountsOn` diz
 * "elegível enquanto `done < target`", e a meta de coração usava a MESMA lista:
 * terça (1/3) e quinta (2/3) eram cobradas como falta, e domingo abria semana
 * nova (0/3) cobrando a segunda. Resultado do perfil `Bt`: 25 corações e 6
 * quedas em 90 dias — enquanto o MESMO jogador com `weekdays [1,3,5]` perdia
 * ZERO. O preset que o `CreateModal` oferece a quem não quer compromisso
 * diário era o que mais punia, e tanto `isDueOn` quanto `02-REGRAS` §24
 * prometem por escrito que ele "tem perdão embutido".
 *
 * A regra agora é literal: um `timesPerWeek` só pode custar coração no dia em
 * que a semana FECHA, e só se a meta não tiver sido cumprida. Nos outros dias
 * ele simplesmente não está na meta de coração — não há o que faltar, porque
 * quem escolhe os dias é a pessoa.
 *
 * O CRÉDITO não muda: `habitCountsOn` continua deixando o hábito contar para o
 * dia completo em qualquer dia em que ele for feito. As duas réguas já eram
 * duas (`HEART_GOAL_RATIO`, P1); esta decisão separa mais uma dobra.
 */
export function habitCountsForHeartsOn(
  source: { schedule?: Schedule; weekDays?: number[] },
  rhythm: HabitRhythm | undefined,
  date: Date,
  anchor?: PlayerDayAnchor,
): boolean {
  const s = normalizeSchedule(source);
  if (s.kind !== 'timesPerWeek') return habitCountsOn(source, rhythm, date, anchor);
  const r = rhythm ?? emptyRhythm();
  // Feito HOJE: entra na meta para que o feito e a meta usem o mesmo
  // denominador (era esta simetria que o bug da elegibilidade quebrava).
  if (r.done.includes(dayKeyOf(date))) return true;
  if (weeklyProgress(r, s, date).done >= s.target) return false;
  return isWeekClosingDay(date);
}

export function habitCountsOn(
  source: { schedule?: Schedule; weekDays?: number[] },
  rhythm: HabitRhythm | undefined,
  date: Date,
  /** QA r4: a âncora do DIA DO JOGADOR (`playerDayTz`), a mesma de `bornTodayIds`. Só a série "a cada N dias" do nascimento a
   *  usa; ausente = o dia do aparelho, como antes (chamadores do desktop e do widget seguem iguais). */
  anchor?: PlayerDayAnchor,
): boolean {
  const s = normalizeSchedule(source);
  const r = rhythm ?? emptyRhythm();
  if (s.kind === 'weekdays') return s.days.includes(date.getDay());
  if (s.kind === 'timesPerWeek') {
    if (r.done.includes(dayKeyOf(date))) return true;
    return weeklyProgress(r, s, date).done < s.target;
  }
  // "A cada N dias" contado da CONCLUSÃO (o padrão): feito HOJE ele deixa de ser
  // "devido" (a próxima é daqui a N dias), então sem este ramo o hábito SAÍA do
  // feito/total no próprio dia da conclusão e um hábito único nunca fechava o dia
  // (QA L02-01/L02-05). É o mesmo ramo do `timesPerWeek`: feito hoje, conta hoje.
  if (r.done.includes(dayKeyOf(date))) return true;
  // §371: "a cada N dias" do CALENDÁRIO sem histórico ancorava em 01/01/1970 — o hábito recém-criado podia não cair hoje (nem nos
  // próximos N−1 dias). Com o carimbo de nascimento, a série começa no dia em que ele nasceu. Sem carimbo: a regra de antes.
  if (s.kind === 'everyNDays' && s.from === 'schedule' && r.done.length === 0) {
    const nasceu = bornDay((source as { createdAt?: unknown }).createdAt, anchor);
    if (nasceu) {
      const offset = daysBetween(nasceu, isoLocalMidnight(playerDayIso(date, anchor)));
      return offset >= 0 && offset % s.n === 0;
    }
  }
  return isDueOn(s, r, date);
}

/**
 * O DIA DO JOGADOR em que o hábito nasceu, como meia-noite local (só para contar dias). QA r4: era a meia-noite do APARELHO,
 * enquanto `bornTodayIds` (`dayPlan.ts`) usa o dia do jogador — em fuso divergente os dois discordavam de QUAL dia ele nasceu.
 * Agora é a MESMA âncora (`playerDayIso`); sem âncora, `playerDayIso` cai no dia do aparelho (o comportamento de antes). Ilegível = `null`.
 */
function bornDay(createdAt: unknown, anchor?: PlayerDayAnchor): Date | null {
  if (typeof createdAt !== 'string') return null;
  const t = Date.parse(createdAt);
  return Number.isFinite(t) ? isoLocalMidnight(playerDayIso(new Date(t), anchor)) : null;
}

/** `AAAA-MM-DD` → a meia-noite local desse dia civil (contagem de dias sem fuso no meio). */
function isoLocalMidnight(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * A métrica que substitui o streak: "N das últimas 7".
 *
 * Conta apenas dias em que o hábito ERA DEVIDO — um hábito de 3x por semana
 * não pode aparecer como 43% só porque a semana tem sete dias. Dias protegidos
 * por escudo contam como FEITOS: é para isso que o escudo existe, e um escudo
 * que salva o "streak" mas derruba o percentual não salva nada.
 *
 * O denominador sai do próprio histórico (dias registrados como feito, perdido
 * ou protegido) porque o `Schedule` não basta: `everyNDays from:'completion'`
 * só sabe quais dias eram devidos olhando o que aconteceu. Hábito novo, sem
 * histórico, devolve ratio 1 — *progresso dotado* (Nunes & Drèze): ninguém
 * começa em 0%.
 */
export function constancy(
  rhythm: HabitRhythm,
  now: Date,
  windowDays: number = CONSTANCY_WINDOW_DAYS,
): { done: number; window: number; ratio: number } {
  const oldest = addDays(now, -(windowDays - 1));
  const inWindow = (key: string) => {
    const d = dayKeyToDate(key);
    return d >= oldest && d <= midnight(now);
  };
  const done = rhythm.done.filter(inWindow).length + rhythm.shielded.filter(inWindow).length;
  const window = done + rhythm.missed.filter(inWindow).length;
  return { done, window, ratio: window === 0 ? 1 : done / window };
}

/**
 * WP2.2 — A JANELA PURA (prestígio no modelo do Perfect Streak).
 *
 * O dilema que este pacote resolve: o produto recusa streak que zera, mas
 * quem cumpre 28 dias sem falhar merece que isso apareça — e a única forma
 * de mostrar sem punir é a que o Perfect Streak usa: **puramente estético**.
 * Aparece como aura, some quando deixa de valer, e não vale ponto nenhum.
 *
 * "Pura" = nenhum dia PERDIDO e nenhum dia PROTEGIDO por escudo na janela.
 * O escudo entra porque a aura é sobre não ter falhado, e o dia protegido é
 * um dia em que se falhou (o escudo repara a CONSTÂNCIA, que é outra coisa,
 * e continua reparando).
 *
 * Três travas, e as três são o pacote:
 *  · **não bloqueia o escudo.** Ele continua sendo gasto automaticamente; o
 *    que muda é só a aura sumir.
 *  · **sumir é SILENCIOSO.** Nenhuma fala, nenhum toast, nenhum texto de
 *    perda — anunciar a perda é exatamente a punição que a streak faz.
 *  · **não dá nada.** Nem Bits, nem atributo, nem ponto de evolução.
 *
 * Mesma janela e mesmo denominador de `constancy`: só dias DEVIDOS contam, e
 * hábito novo (janela vazia) não tem aura — ela é conquistada, não dotada.
 */
/**
 * ⚠️ Chamava-se `PURE_WINDOW_DAYS` / `pureWindow`, e o nome foi trocado em
 * 06/09/2026 pelo motivo que o dossiê escreveu: **um selo que nomeia a PUREZA
 * fabrica a impureza**. Era interno, mas nome interno é o que vaza para a
 * próxima copy — e "impuro" é a palavra que este produto não pode dizer sobre
 * alguém que usou um escudo de descanso, que é uma proteção automática e
 * deliberada. "Firme" descreve o ritmo sem julgar quem não está nele.
 */
export const STEADY_WINDOW_DAYS = 28;

export function steadyWindow(
  rhythm: HabitRhythm,
  now: Date,
  windowDays: number = STEADY_WINDOW_DAYS,
): boolean {
  const oldest = addDays(now, -(windowDays - 1));
  const inWindow = (key: string) => {
    const d = dayKeyToDate(key);
    return d >= oldest && d <= midnight(now);
  };
  // Janela vazia não é pureza: é ausência de história. A aura é conquistada.
  if (!rhythm.done.some(inWindow)) return false;
  return !rhythm.missed.some(inWindow) && !rhythm.shielded.some(inWindow);
}

/**
 * O marco de maturidade, em dias efetivos.
 *
 * Os cortes são os de `HABIT_MILESTONES` (7/21/66, de Lally et al.), não os
 * "21 dias" populares — esse número vem de um cirurgião plástico de 1960
 * observando pacientes se acostumarem ao rosto novo.
 */
export function habitTier(totalDone: number): HabitTier {
  const [sprout, sapling, tree] = HABIT_MILESTONES;
  if (totalDone >= tree) return 'tree';
  if (totalDone >= sapling) return 'sapling';
  if (totalDone >= sprout) return 'sprout';
  return 'seed';
}

export function habitTierIcon(totalDone: number): string {
  return HABIT_TIER_ICONS[habitTier(totalDone)];
}

/**
 * O marco que ACABOU de ser cruzado, ou null.
 *
 * Existe para a celebração tocar UMA vez: `habitTier` sozinho responde "que
 * marco é este" para sempre, então quem quisesse comemorar teria que guardar o
 * marco anterior em algum lugar — e guardar estado de UI dentro do save é como
 * se fabrica a recompensa que dispara em todo reload.
 */
export function milestoneReached(before: number, after: number): HabitTier | null {
  if (after <= before) return null;
  const from = habitTier(before);
  const to = habitTier(after);
  return from === to ? null : to;
}

/**
 * Multiplicador de rendimento de atributo do hábito.
 *
 * Sempre ≥ 1: o esforço antigo passa a valer MAIS, nunca menos. Um hábito
 * maduro que rendesse menos com o tempo (a "eficiência decrescente" comum em
 * jogos de idle) ensinaria a abandonar exatamente o que o app quer preservar.
 */
export function attributeMultiplier(totalDone: number): number {
  return 1 + HABIT_TIER_BONUS[habitTier(totalDone)];
}

/**
 * Concede NO MÁXIMO um escudo a cada `REST_SHIELD_EARN_EVERY_DAYS` dias de boa
 * constância. A cadência é DESTA função — não do chamador.
 *
 * Ela já foi do chamador, e o resultado foi medido: `computeDailyReset` chamava
 * `earnShield` a cada virada, por hábito, incondicionalmente. Com a constância
 * boa (que é justamente o caso de quem está usando o app), o escudo batia o
 * teto 3 em TRÊS dias e ficava lá para sempre — toda falta era absorvida por
 * `applyMissedDay`, `missed[]` parava de crescer, `consecutiveMisses` nunca
 * chegava a `MISS_INTERVENTION_AT` e `needsIntervention` virava inalcançável.
 * O pet nunca oferecia a versão reduzida do hábito, que é a intervenção de
 * custo zero com maior efeito medido na literatura — e o GuideModal/HelpModal
 * seguiam dizendo ao jogador "a cada 7 dias", ou seja, o app mentia.
 *
 * A cadência mora aqui porque só aqui existe o dado que a define
 * (`lastShieldAt`), e porque um chamador que "sabe a cadência" é a segunda
 * cópia da regra (footgun 9). Idempotente por construção: rodar a virada duas
 * vezes no mesmo dia não concede dois escudos.
 */
export function earnShield(rhythm: HabitRhythm, now: Date): HabitRhythm {
  if (rhythm.shields >= REST_SHIELD_MAX) return rhythm;
  if (
    rhythm.lastShieldAt
    && daysBetween(dayKeyToDate(rhythm.lastShieldAt), now) < REST_SHIELD_EARN_EVERY_DAYS
  ) {
    return rhythm;
  }
  const { ratio, window } = constancy(rhythm, now, REST_SHIELD_EARN_EVERY_DAYS);
  // `window === 0` é hábito sem nenhum dia devido na janela: não houve
  // constância a premiar (nem falha a punir). Não ganha escudo — senão quem
  // nunca abre o app acumularia proteção justamente por não jogar.
  if (window === 0 || ratio < GOOD_CONSTANCY_RATIO) return rhythm;
  return { ...rhythm, shields: rhythm.shields + 1, lastShieldAt: dayKeyOf(now) };
}

/**
 * Registra uma falta — consumindo escudo AUTOMATICAMENTE, se houver.
 *
 * É aqui que a regra 3 do cabeçalho vive. O dia protegido entra em `shielded`
 * (não em `missed`), então ele conta como feito na constância e NÃO conta para
 * o "never miss twice": o escudo compra de volta o dia inteiro, não só o
 * número na tela.
 *
 * Idempotente: um dia já registrado (feito, perdido ou protegido) não é
 * reprocessado — a virada do dia pode rodar duas vezes (StrictMode, aba
 * reaberta, relógio ajustado) e gastar dois escudos pela mesma falta seria o
 * pior bug possível nesta mecânica.
 */
export function applyMissedDay(rhythm: HabitRhythm, dayKey: string): HabitRhythm {
  if (
    rhythm.done.includes(dayKey) ||
    rhythm.missed.includes(dayKey) ||
    rhythm.shielded.includes(dayKey)
  ) {
    return rhythm;
  }
  if (rhythm.shields > 0) {
    return {
      ...rhythm,
      shields: rhythm.shields - 1,
      shielded: capped([...rhythm.shielded, dayKey]),
    };
  }
  return { ...rhythm, missed: capped([...rhythm.missed, dayKey]) };
}

/** Dia atípico (SPEC-v5 §4.3, `utils/diaAtipico.ts`): o dia entra em `shielded` SEM gastar escudo. Mesma idempotência de `applyMissedDay`. */
export function protectDaySemGastar(rhythm: HabitRhythm, dayKey: string): HabitRhythm {
  if (rhythm.done.includes(dayKey) || rhythm.missed.includes(dayKey) || rhythm.shielded.includes(dayKey)) return rhythm;
  return { ...rhythm, shielded: capped([...rhythm.shielded, dayKey]) };
}

/**
 * Faltas seguidas até agora.
 *
 * Anda para trás pelos dias REGISTRADOS (feito/perdido/protegido), do mais
 * recente para o mais antigo, e para na primeira coisa que não é falta. Dias
 * sem registro não quebram nem alimentam a contagem: para um hábito de 3x por
 * semana ou `everyNDays`, a maior parte do calendário simplesmente não era
 * devida, e tratar "não devido" como falha reintroduziria a cobrança diária
 * que o formato existe para evitar.
 *
 * Dia protegido por escudo interrompe a sequência — foi comprado de volta.
 */
export function consecutiveMisses(rhythm: HabitRhythm, now: Date): number {
  const limit = midnight(now).getTime();
  const marks: { time: number; miss: boolean }[] = [];
  for (const key of rhythm.missed) marks.push({ time: dayKeyToDate(key).getTime(), miss: true });
  for (const key of rhythm.done) marks.push({ time: dayKeyToDate(key).getTime(), miss: false });
  for (const key of rhythm.shielded) marks.push({ time: dayKeyToDate(key).getTime(), miss: false });
  const recent = marks.filter(m => m.time <= limit).sort((a, b) => b.time - a.time);
  let count = 0;
  for (const mark of recent) {
    if (!mark.miss) break;
    count += 1;
  }
  return count;
}

/**
 * "Never miss twice": só na SEGUNDA falha seguida o pet aparece.
 *
 * Regra 2 do cabeçalho. `>=` e não `===` porque o pet precisa continuar
 * oferecendo a versão reduzida no terceiro e no quarto dia — parar de oferecer
 * justo quando a pessoa mais precisa seria abandoná-la por tecnicalidade.
 */
export function needsIntervention(rhythm: HabitRhythm, now: Date): boolean {
  return consecutiveMisses(rhythm, now) >= MISS_INTERVENTION_AT;
}

/**
 * Marca o hábito como feito no dia.
 *
 * Idempotente: marcar duas vezes no mesmo dia não duplica nada nem infla
 * `totalDone` (que alimenta os marcos e o multiplicador de atributo — inflá-lo
 * seria farm de progresso com dois toques).
 *
 * Concluir também APAGA uma falta do mesmo dia: é o caminho de quem aceita a
 * versão reduzida oferecida pelo pet, e nesse caso o dia conta como feito. Um
 * escudo já gasto naquele dia, porém, fica gasto — devolver o escudo por uma
 * conclusão tardia transformaria a proteção em recurso infinito.
 */
export function completeHabit(rhythm: HabitRhythm, dayKey: string): HabitRhythm {
  if (rhythm.done.includes(dayKey)) return rhythm;
  return {
    ...rhythm,
    done: capped([...rhythm.done, dayKey]),
    missed: rhythm.missed.filter(k => k !== dayKey),
    totalDone: rhythm.totalDone + 1,
    lastCompletedDate: dayKey,
  };
}
