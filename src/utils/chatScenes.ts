/**
 * O MOTOR DE CENAS DO CHAT (docs/INTERACAO-SOULMON-PROPOSTA.md §6, pacote 5).
 *
 * Lê fatos do save, escolhe a CENA (id de lista fechada) e devolve a fala no
 * arquétipo do Soulmon. Função PURA: relógio, sorteio e memória de falas entram
 * por parâmetro. Ainda sem ligação com o chat.
 *
 * PRIVACIDADE: o nome do hábito nunca sai do aparelho. `scenes` e `line` (com o
 * marcador `HABIT_MARK`) são o que pode ir a um servidor ou ao histórico enviado
 * à IA; `text`, com o nome preenchido, é SÓ para a tela deste aparelho.
 *
 * Quem chama roda `chatSafety` ANTES: fala de crise nunca chega aqui.
 */
import type { Activity, GameState } from '../contexts/GameStateContext';
import { LIFE_AREA_LABEL, normalizeCategory } from '../types/categories';
import { MISS_INTERVENTION_AT } from '../types/taskModel';
import { taskIsForToday } from './atividadesLista';
import { FEEDBACK_ASK, partOf } from './chatBehavior';
import { extraNaTela, nomeCaladoExtra, perguntaDeCenaExtra } from './chatKeywordsExtra';
import { needsBridge, normalizarParaLexico } from './chatSafety';
import { hiddenOnDay } from './dayPlan';
import { txEn } from './i18n';
import { protecaoDoDia } from './diaAtipico';
import { dayKeyOf, dayKeyToDate, habitCountsForHeartsOn, habitCountsOn } from './habitRhythm';
import { moodFor } from './mood';
import { dayMoodBand } from './petVoice';
import { playerDayIso, playerDayKey } from './playerDay';
import type { VoiceArchetype } from './soulmonCharacter';
import { isActive } from './taskTriage';

/** Lista FECHADA, da mais específica para a mais genérica: é a prioridade no modo espontâneo. `sem_dados` só responde pergunta. */
export const SCENE_IDS = [
  'dia_dificil', 'voltou', 'fechou_tudo', 'habito_quieto', 'descansou',
  'melhor_horario', 'area_forte', 'muita_coisa', 'sem_dados',
] as const;
export type SceneId = (typeof SCENE_IDS)[number];

/** `progress` = "como estou indo"; `difficulty` = "onde tenho dificuldade". */
export type SceneAsk = 'progress' | 'difficulty';

/** O que já foi dito: chave da fala → dia do jogador (`AAAA-MM-DD`). Quem chama guarda no aparelho. */
export type SceneMemory = Record<string, string>;

type SceneState = Pick<GameState, 'activities' | 'tasks' | 'completedTasks' | 'habitRhythms' | 'activityLog'
  | 'moodLog' | 'diaAtipico' | 'dayPlan' | 'lastDayReport' | 'playerDayTz'>;

export interface SceneInput {
  state: SceneState;
  now: Date;
  /** 0..1, `Math.random` em runtime. */
  rand: () => number;
  memory: SceneMemory;
  voice: VoiceArchetype;
  isPt: boolean;
  mode: 'spontaneous' | SceneAsk;
}

export interface SceneResult {
  scenes: SceneId[];
  /** A fala com `HABIT_MARK` no lugar do nome. */
  line: string;
  /** A fala pronta, com o nome do hábito. Só para a tela. */
  text: string;
  memory: SceneMemory;
  /** O nome do hábito citado. SÓ para a tela, como `text`. */
  habit: string | null;
  /** Fatos fechados que podem ir à IA. */
  part: string | null;
  area: string | null;
}

/** Mesmo marcador do `pending` de `petVoiceLines.ts`. */
export const HABIT_MARK = '%s';
const PART_MARK = '%p';
const AREA_MARK = '%a';

/** O marcador do nome na fala da IA (`sceneBlock` de `functions/api/chat.js`), com as variações que o modelo escreve. */
const HABIT_AI = /[{[]\s*(?:habit|h[aá]bito)\s*[}\]]/gi;
/** Ficam no aparelho: dia difícil é delicado (fala fixa, revisada) e em "sem dados" a IA inventaria. */
const SCENES_LOCAL: readonly SceneId[] = ['dia_dificil', 'sem_dados'];

/** O que vai à IA: ids e fatos fechados, nunca o nome do hábito. `null` = a cena fica no aparelho. */
export function sceneForAi(c: SceneResult): { ids: SceneId[]; part?: string; area?: string } | null {
  if (c.scenes.some(s => SCENES_LOCAL.includes(s))) return null;
  return {
    ids: c.scenes,
    ...(c.part && c.scenes.includes('melhor_horario') ? { part: c.part } : {}),
    ...(c.area && c.scenes.includes('area_forte') ? { area: c.area } : {}),
  };
}

/** A fala da IA com o nome no lugar (`text`) e no formato do histórico (`line`). `null` se o marcador falta, sobra ou repete: vale a fala pronta. */
export function sceneFromAi(c: SceneResult, fala: string): Pick<SceneResult, 'text' | 'line'> | null {
  const marcas = fala.match(HABIT_AI)?.length ?? 0;
  if (!fala.trim() || marcas !== (c.habit === null ? 0 : 1)) return null;
  return { line: fala.replace(HABIT_AI, HABIT_MARK), text: fala.replace(HABIT_AI, () => c.habit ?? '') };
}

/** Dias que uma fala descansa antes de poder voltar. */
export const LINE_REST_DAYS = 3;
const WINDOW_DAYS = 7;
/** Até onde olhar por um hábito quieto: cabe duas semanas fechadas do "N vezes por semana". */
const QUIET_LOOKBACK_DAYS = 14;
/** Conclusões na semana para falar de padrão; abaixo disso é acaso. */
export const MIN_COMPLETIONS = 5;
const MIN_ACTIVE_DAYS = 3;
export const MANY_OPEN_TASKS = 6;
const NAME_MAX = 40;

// ---------------------------------------------------------------------------
// A pergunta
// ---------------------------------------------------------------------------

// Sem acento: o texto passa por `normalizarParaLexico`.
const DIFFICULTY_ASK = new RegExp([
  /\b(onde|em (que|qual|quais)|no que|com (o )?que) (e que )?(eu )?(mais )?(tenho|to|estou|ando|sinto|encontro) (tido |tendo |com )?(mais |a maior )?dificuldades?/,
  /\b(qual|quais) (e |sao |e que )?(a |as )?(minhas?|meus?) (maior(es)? |principa(l|is) )?(dificuldades?|pontos? fracos?)/,
  /\b(onde|no que|em que) (e que )?(eu )?(mais )?(to |estou |ando )?(trav(o|ando)|empac(o|ando))\b/,
  /\bo que (ta|esta|anda) (sendo )?(mais )?(dificil|parado|quieto|emperrado) (pra|para) mim/,
  /\b(qual|quais|que) habitos? (ta|tao|esta|estao|anda|andam) (mais )?(parados?|quietos?|dificil|dificeis)/,
  /\bwhere (do i|am i|have i been) (struggl(e|ing)|having (a hard time|trouble|difficulty)|stuck|get stuck|have (trouble|difficulty))/,
  /\bwhat (am i|do i|have i been) (struggl(e|ing)|having trouble) with/,
  /\bwhat('s| is) (the )?(hardest|most difficult) (thing )?for me/,
  /\bwhich habits? (is|are|has been|have been) (the )?(quiet|stuck|hard|hardest)/,
].map(r => r.source).join('|'));

const PROGRESS_ASK = new RegExp([
  /\b(to|estou|tenho|ando) (indo|ido|me saindo|me saido) bem\s*\?/,
  /\bcomo (e que )?(eu )?(tenho|venho) (ido|indo|me saido|me saindo|andado)/,
  /\bcomo (foi|ta sendo|esta sendo|vai) (a )?minha semana/,
  /\bo que (voce|vc|tu) (tem )?(notou|notado|reparou|reparado) (em|de|sobre) mim/,
  /\bam i doing (ok|okay|well|good|alright|fine)\b/,
  /\bhow (have i been|did i) (doing|do)\b/,
  /\bhow (was|has) my week\b/,
  /\bwhat have you noticed about me/,
].map(r => r.source).join('|'));

/** O `FEEDBACK_ASK` ampliado: que pergunta é esta, ou `null`. Fala de crise nunca é pergunta de progresso. */
export function detectSceneAsk(message: string, extra: string | undefined = extraNaTela()): SceneAsk | null {
  if (needsBridge(message)) return null;
  const noExtra = perguntaDeCenaExtra(message, extra);
  if (noExtra) return noExtra;
  const t = normalizarParaLexico(message);
  if (DIFFICULTY_ASK.test(t)) return 'difficulty';
  return FEEDBACK_ASK.test(message) || PROGRESS_ASK.test(t) ? 'progress' : null;
}

// ---------------------------------------------------------------------------
// O nome do hábito
// ---------------------------------------------------------------------------

/** Fragmentos que o léxico de `chatSafety` (feito para frase) não pega num nome solto. */
const NAME_CRISIS = /suicid|self.?harm|auto.?(mutil|lesao|lesoes)|\bmorrer\b|\bcvv\b|\b188\b/;
/** Convidar a "versão mais leve" disto seria conselho de saúde. */
const NAME_HEALTH = /remedi|medic|comprimid|\bpilulas?\b|\bdoses?\b|insulin|depressi|vacin|terapia|\btratament|psico|psiqui|consulta|\bexames?\b|\bcurativo|glicemia|\bpressao\b|\bpills?\b|\bmeds\b|therap|\bdoctor|treatment/;
/** Hábito de NÃO fazer: "mais leve" viraria convite a fazer. */
const NAME_ABSTAIN = /^(nao|nunca|sem|parar|evitar|largar|cortar|reduzir|menos|zero|no|not|never|quit|stop|avoid|without|less|don'?t)\b|fumar|cigarr|alcool|smok|alcohol|\bvap(e|ing)\b|\bsober/;
const NAME_PLACEHOLDER = /^((novo|meu|new|my) )?(habito|habit|teste?|untitled|sem nome|no name)( \d+)?$|^(?<c>.)\k<c>*$/;

/** O nome limpo para a fala, ou `null` se não dá para dizer em voz alta. */
export function speakableHabitName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const name = raw.replace(/[\p{Extended_Pictographic}\p{Cc}\p{Cf}\u{1F3FB}-\u{1F3FF}\uFE0F]/gu, ' ').replace(/\s+/g, ' ').trim();
  if ((name.match(/\p{L}/gu)?.length ?? 0) < 2 || [...name].length > NAME_MAX) return null;
  const t = normalizarParaLexico(name);
  if (/%[spa]|https?:|www\.|\d{5,}/.test(t)) return null;
  if (needsBridge(name) || nomeCaladoExtra(name) || [NAME_CRISIS, NAME_HEALTH, NAME_ABSTAIN, NAME_PLACEHOLDER].some(r => r.test(t))) return null;
  return name;
}

// ---------------------------------------------------------------------------
// Os fatos
// ---------------------------------------------------------------------------

function daysBefore(now: Date, n: number): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
}

/** Humor registrado baixo, dia atípico, ou fechado como "nada satisfeito". */
export function isBadDay(state: SceneState, now: Date): boolean {
  const mood = moodFor(state.moodLog, playerDayKey(now, state.playerDayTz));
  if (mood !== null && dayMoodBand(mood) === 'Low') return true;
  // O App grava `diaAtipico` no dia do APARELHO (sem âncora).
  const day = playerDayIso(now, undefined);
  return (state.diaAtipico ?? []).some(e => e.day === day && (e.sim || e.esc === 0));
}

function doneToday(a: Activity, state: SceneState, now: Date): boolean {
  const today = dayKeyOf(now);
  return !!state.habitRhythms?.[a.id]?.done.includes(today)
    || (a.completedToday === true && (!a.lastCompletedDate || a.lastCompletedDate === today));
}

/**
 * Sem registro nas últimas vezes em que ERA DEVIDO (2 ou mais). Só vale o dia que a
 * virada JULGOU (`missed`): ausência, item fora do plano do dia e protocolo `optInOnly`
 * não entram lá. Feito ou escudo interrompe. "N vezes por semana" só conta quando a
 * semana fecha (`habitCountsForHeartsOn`): quem escolhe os dias é a pessoa.
 */
export function isQuietHabit(a: Activity, state: SceneState, now: Date): boolean {
  const r = state.habitRhythms?.[a.id];
  if (!r || doneToday(a, state, now)) return false;
  const born = a.createdAt ? Date.parse(a.createdAt) : NaN;
  let quiet = 0;
  for (let i = 1; i <= QUIET_LOOKBACK_DAYS; i++) {
    const d = daysBefore(now, i);
    const key = dayKeyOf(d);
    // O dia em que o hábito nasceu não conta contra ele.
    if (d.getTime() <= born || r.done.includes(key) || r.shielded.includes(key)) break;
    if (r.missed.includes(key) && habitCountsForHeartsOn(a, r, d, state.playerDayTz)) quiet++;
  }
  return quiet >= MISS_INTERVENTION_AT;
}

/** O item com mais da metade do total, ou `null`. */
function majority(counts: Map<string, number>): string | null {
  const total = [...counts.values()].reduce((s, n) => s + n, 0);
  const top = [...counts].sort((a, b) => b[1] - a[1])[0];
  return top && total >= MIN_COMPLETIONS && top[1] * 2 > total ? top[0] : null;
}

const add = (m: Map<string, number>, k: string | undefined) => { if (k) m.set(k, (m.get(k) ?? 0) + 1); };

interface Facts { scenes: Set<SceneId>; habits: string[]; part: string | null; area: string | null }

function readFacts(state: SceneState, now: Date): Facts {
  const activities = state.activities ?? [];
  const rhythms = state.habitRhythms ?? {};
  const completed = state.completedTasks ?? [];
  const since = daysBefore(now, WINDOW_DAYS - 1);
  const inWindow = (d: Date) => d >= since && d <= now;
  const plan = state.dayPlan;
  // O que a pessoa deixou fora do dia de hoje é escolha dela: não conta nem é citado.
  const hidden = plan?.confirmed ? hiddenOnDay(plan, playerDayIso(now, state.playerDayTz)) : new Set<string>();
  const scenes = new Set<SceneId>();

  const report = state.lastDayReport;
  if (report?.welcomeBack && (report.daysAway ?? 0) >= 1 && report.date === dayKeyOf(daysBefore(now, 1))) scenes.add('voltou');

  const due = activities.filter(a => !hidden.has(a.id) && habitCountsOn(a, rhythms[a.id], now, state.playerDayTz));
  const open = (state.tasks ?? []).filter(t => !t.completed && isActive(t));
  const taskDoneToday = completed.some(t => dayKeyOf(new Date(t.completedAt)) === dayKeyOf(now));
  if ((due.length > 0 || taskDoneToday) && due.every(a => doneToday(a, state, now))
    && !open.some(t => !hidden.has(t.id) && taskIsForToday(t, now))) scenes.add('fechou_tudo');
  else if (open.length >= MANY_OPEN_TASKS) scenes.add('muita_coisa');

  const habits = activities.filter(a => !hidden.has(a.id) && isQuietHabit(a, state, now))
    .map(a => speakableHabitName(a.name)).filter((n): n is string => n !== null);
  if (habits.length) scenes.add('habito_quieto');

  // Dia protegido pelo "dia atípico" também entra em `shielded`, mas não foi escudo.
  const rested = activities.some(a => rhythms[a.id]?.shielded.some(k => {
    const d = dayKeyToDate(k);
    return inWindow(d) && !protecaoDoDia(state.diaAtipico, playerDayIso(d, undefined));
  }));
  if (rested) scenes.add('descansou');

  const times = [...(state.activityLog ?? []), ...completed.map(t => t.completedAt)].map(s => new Date(s)).filter(inWindow);
  const parts = new Map<string, number>();
  for (const d of times) add(parts, partOf(d.getHours()));
  const top = majority(parts);
  // Madrugada fica sem comentário: elogiar seria opinar sobre o sono.
  const part = top && top !== 'night' && new Set(times.map(dayKeyOf)).size >= MIN_ACTIVE_DAYS ? top : null;
  if (part) scenes.add('melhor_horario');

  const areas = new Map<string, number>();
  for (const t of completed) if (inWindow(new Date(t.completedAt))) add(areas, normalizeCategory(t.category));
  for (const a of activities) {
    for (const k of rhythms[a.id]?.done ?? []) if (inWindow(dayKeyToDate(k))) add(areas, normalizeCategory(a.category));
  }
  // Com uma área só cadastrada, "concentra" não diz nada.
  const known = new Set([...areas.keys(), ...activities.map(a => normalizeCategory(a.category))]);
  const area = known.size >= 2 ? majority(areas) : null;
  if (area) scenes.add('area_forte');

  return { scenes, habits, part, area };
}

// ---------------------------------------------------------------------------
// A escolha
// ---------------------------------------------------------------------------

/** As cenas que carregam a única sugestão permitida por resposta. */
const SUGGESTS: readonly SceneId[] = ['habito_quieto', 'muita_coisa'];
const ASK_ORDER: Record<SceneAsk, readonly SceneId[]> = {
  progress: ['fechou_tudo', 'melhor_horario', 'area_forte', 'descansou', 'habito_quieto', 'muita_coisa'],
  difficulty: ['habito_quieto', 'muita_coisa', 'area_forte', 'melhor_horario', 'descansou', 'fechou_tudo'],
};

function scenesToAnswer(facts: Facts, ask: SceneAsk): SceneId[] {
  const out: SceneId[] = [];
  for (const s of ASK_ORDER[ask]) {
    if (facts.scenes.has(s) && !(SUGGESTS.includes(s) && out.some(o => SUGGESTS.includes(o)))) out.push(s);
  }
  // Perguntou da dificuldade e não há o que dizer dela: honestidade, não um elogio no lugar.
  const answers = ask === 'progress' ? out.length > 0 : out.some(s => SUGGESTS.includes(s));
  return answers ? out.slice(0, 2) : ['sem_dados'];
}

const at = <T>(list: readonly T[], r: number): T => list[Math.min(list.length - 1, Math.max(0, Math.floor(r * list.length)))];
const lineAge = (day: string, today: string) => Math.round((Date.parse(today) - Date.parse(day)) / 86400000);
const isResting = (day: string | undefined, today: string) => {
  const age = day ? lineAge(day, today) : NaN;
  return age >= 0 && age < LINE_REST_DAYS;
};

/** Uma cena por vez, ou até dois fatos quando a pessoa pergunta. `null` = calar. */
export function chatScene(i: SceneInput): SceneResult | null {
  const today = playerDayIso(i.now, i.state.playerDayTz);
  const asked = i.mode !== 'spontaneous';
  const bad = isBadDay(i.state, i.now);
  const facts: Facts = bad ? { scenes: new Set(['dia_dificil']), habits: [], part: null, area: null } : readFacts(i.state, i.now);
  // Só o que ainda descansa: a memória não cresce, e data ilegível ou no futuro sai.
  const memory: SceneMemory = Object.fromEntries(Object.entries(i.memory ?? {}).filter(([, d]) => isResting(d, today)));

  const candidates: SceneId[] = bad ? ['dia_dificil']
    : i.mode === 'spontaneous' ? SCENE_IDS.filter(s => facts.scenes.has(s))
      : scenesToAnswer(facts, i.mode);

  const said: SceneId[] = [];
  const lines: string[] = [];
  for (const scene of candidates) {
    // Por conta própria, cada cena fala no máximo 1 vez por dia (o hábito quieto é decisão do dono).
    if (!asked && Object.entries(memory).some(([k, d]) => d === today && k.startsWith(`${scene}.`))) continue;
    const pool = SCENE_LINES[scene][i.voice].map((l, n) => ({ key: `${scene}.${i.voice}.${n}`, line: i.isPt ? l[0] : txEn(l[1], 'chat') }));
    let free = pool.filter(p => !(p.key in memory));
    if (!free.length) {
      if (!asked) continue;
      // Pergunta sempre tem resposta: volta a fala dita há mais tempo.
      const oldest = pool.map(p => memory[p.key]).sort()[0];
      free = pool.filter(p => memory[p.key] === oldest);
    }
    const { key, line } = at(free, i.rand());
    memory[key] = today;
    said.push(scene);
    lines.push(line);
    if (!asked) break;
  }
  if (!said.length) return null;

  const fato = (t: { pt: string; en: string }) => (i.isPt ? t.pt : txEn(t.en, 'chat'));
  const noInicio = (t: string, pos: number, tudo: string) => (/(^|[.!?] )$/.test(tudo.slice(0, pos)) ? t.charAt(0).toUpperCase() + t.slice(1) : t);
  const line = lines.join(' ')
    .replace(PART_MARK, (_m, pos: number, tudo: string) => (facts.part ? noInicio(fato(PART_TEXT[facts.part]), pos, tudo) : ''))
    .replace(AREA_MARK, () => (facts.area ? fato(LIFE_AREA_LABEL[facts.area as keyof typeof LIFE_AREA_LABEL]) : ''))
    // ja/zh: sem espaço depois do ponto de largura cheia.
    .replace(/([。！？])\s+/g, '$1');
  // Função no `replace`: um nome com "$&" não vira padrão.
  const habit = said.includes('habito_quieto') ? at(facts.habits, i.rand()) : null;
  const text = habit === null ? line : line.replace(HABIT_MARK, () => habit);
  return { scenes: said, line, text, memory, habit, part: facts.part, area: facts.area };
}

// ---------------------------------------------------------------------------
// As falas: [PT, EN]. Tom: `chatScenes.test.ts`.
// ---------------------------------------------------------------------------

const PART_TEXT: Record<string, { pt: string; en: string }> = {
  morning: { pt: 'de manhã', en: 'in the morning' },
  afternoon: { pt: 'de tarde', en: 'in the afternoon' },
  evening: { pt: 'de noite', en: 'in the evening' },
};

type SceneLine = readonly [pt: string, en: string];

export const SCENE_LINES: Record<SceneId, Record<VoiceArchetype, readonly SceneLine[]>> = {
  // Fica junto e não propõe nada: nem pergunta, nem convite, nem "vai passar".
  dia_dificil: {
    neutro: [
      ['Tô aqui com você.', "I'm here with you."],
      ['Hoje eu fico por perto.', "I'm staying close today."],
      ['Fico do seu lado, em silêncio mesmo.', "I'm by your side, quiet and all."],
    ],
    acolhedor: [
      ['Hoje eu fico bem perto de você.', "I'm staying right next to you today."],
      ['Tô aqui, com todo carinho.', "I'm here, with lots of love."],
      ['Meu abraço tá aqui, do tamanho que você quiser.', "My hug's right here, any size you like."],
    ],
    brincalhao: [
      ['Hoje eu largo a bagunça e fico com você.', "I'm putting the mischief down and staying with you."],
      ['Sem palhaçada agora. Tô aqui.', "No goofing around now. I'm here."],
      ['Sentei do seu lado. Daqui eu não saio.', "I sat down next to you. I'm staying put."],
    ],
    calmo: [
      ['Tô aqui. Sem pressa.', "I'm here. No rush."],
      ['Fico junto, em paz.', "I'm with you, nice and quiet."],
      ['O silêncio daqui é bom. Fico nele com você.', "The quiet here is nice. I'll share it with you."],
    ],
    animado: [
      ['Baixei o volume. Tô do seu lado.', "I turned my volume down. I'm beside you."],
      ['Hoje eu fico aqui, com você.', "I'm staying right here with you today."],
      ['Tô contigo, firme.', "I'm with you, all the way."],
    ],
    direto: [
      ['Tô aqui. É isso.', "I'm here. That's it."],
      ['Fico com você hoje.', "I'm staying with you today."],
      ['Nada pra resolver agora. Tô do seu lado.', "Nothing to solve right now. I'm beside you."],
    ],
    curioso: [
      ['Guardei as perguntas. Fico aqui com você.', "I put my questions away. I'm staying here with you."],
      ['Hoje eu só fico perto.', "Today I'm just staying close."],
      ['Tô aqui do lado, escutando.', "I'm right here, listening."],
    ],
    mentor: [
      ['Tem dia que é só pra estar junto. Tô aqui.', "Some days are just for being together. I'm here."],
      ['Hoje não tem lição. Só companhia.', 'No lesson today. Just company.'],
      ['Fico ao seu lado, no seu tempo.', "I'm by your side, at your pace."],
    ],
  },
  // Contente, sem citar o tempo nem o que ficou para trás.
  voltou: {
    neutro: [
      ['Oi! Que bom te ver.', 'Hi! Good to see you.'],
      ['Ah, você por aqui. Gostei.', "Oh, it's you. Nice."],
    ],
    acolhedor: [
      ['Oi! Meu peito esquentou aqui.', 'Hi! My chest just got warm.'],
      ['Que gostoso te ver. Senta comigo?', 'So lovely to see you. Sit with me?'],
    ],
    brincalhao: [
      ['Opa! Escondi a bagunça bem na hora.', 'Whoa! I hid the mess just in time.'],
      ['Ei! Minha plateia favorita.', 'Hey! My favorite audience.'],
    ],
    calmo: [
      ['Oi. Bom te ver.', 'Hey. Good to see you.'],
      ['Que bom. Fica à vontade.', 'Nice. Make yourself at home.'],
    ],
    animado: [
      ['Oba, você! Que alegria!', "Yay, it's you! What a joy!"],
      ['Oi, oi, oi! Dei até um pulo aqui!', 'Hi, hi, hi! I actually jumped!'],
    ],
    direto: [
      ['Oi. Gostei de te ver.', 'Hi. Glad to see you.'],
      ['Você aqui. Bom.', "You're here. Good."],
    ],
    curioso: [
      ['Oi! O que você viu de bom por aí?', 'Hi! Seen anything good out there?'],
      ['Que bom te ver! Achei uma pedra estranha, quer ver?', 'Good to see you! I found a weird rock, wanna see?'],
    ],
    mentor: [
      ['Que bom te ver. A porta fica sempre aberta.', "Good to see you. The door's always open."],
      ['Bom te ver. Daqui a gente segue.', 'Good to see you. We go on from here.'],
    ],
  },
  // O ato e o efeito; nunca o mérito da pessoa.
  fechou_tudo: {
    neutro: [
      ['Tudo de hoje tá feito. A fagulha firmou aqui dentro.', "Everything for today is done. The spark's steady in here."],
      ['O dia fechou inteiro. Ficou leve por aqui.', "The whole day's wrapped up. It feels light in here."],
    ],
    acolhedor: [
      ['Tudo de hoje feito. Ficou quente e calmo aqui.', "All of today's done. It's warm and calm in here."],
      ['O dia fechou por inteiro. Dá pra sentir o calor.', "The day's fully wrapped up. You can feel the warmth."],
    ],
    brincalhao: [
      ['Lista de hoje limpa! Dá pra ouvir um grilo.', "Today's list is clear! I can hear a cricket."],
      ['Tudo feito hoje. A lista virou avião de papel.', "All done today. The list's a paper plane now."],
    ],
    calmo: [
      ['Tudo de hoje tá feito. Ficou silêncio.', "Today's all done. It's quiet now."],
      ['O dia fechou. A luz assentou.', 'The day closed. The light settled.'],
    ],
    animado: [
      ['Fechou tudo hoje! A chama subiu!', "Everything's done today! The flame shot up!"],
      ['Tudo feito! Isso aqui tá brilhando!', "All done! It's glowing in here!"],
    ],
    direto: [
      ['Tudo de hoje, feito. Trecho fechado.', 'Today: all done. Stretch closed.'],
      ['Lista de hoje limpa. Caminho livre.', "Today's list is clear. Path's open."],
    ],
    curioso: [
      ['Tudo de hoje feito! Viu como a luz mudou?', "Today's all done! See how the light changed?"],
      ['O dia fechou, e apareceu um brilho novo aqui.', "The day's wrapped up, and there's a new glow in here."],
    ],
    mentor: [
      ['O dia fechou inteiro. Mais um trecho do caminho.', 'The day closed whole. One more stretch of the path.'],
      ['Tudo de hoje feito. Pedra sobre pedra, a ponte sobe.', "Today's all done. Stone by stone, the bridge goes up."],
    ],
  },
  // Um convite só: versão mais leve, ou "depois de X, eu faço Y".
  habito_quieto: {
    neutro: [
      ['Pensei em %s. Que tal uma versão bem leve?', 'I was thinking about %s. How about a really light version?'],
      ['%s pode ser só um pedaço. Quer tentar assim?', '%s can be just a small piece. Want to try it that way?'],
      ['E se %s viesse depois de algo que já faz parte do seu dia?', 'What if %s came right after something already in your day?'],
    ],
    acolhedor: [
      ['Que tal deixar %s mais leve? Eu vou junto.', "How about making %s lighter? I'll come along."],
      ['Um pedaço de %s também vale. Vamos juntos?', 'A small piece of %s works too. Together?'],
      ['E se %s viesse depois de algo gostoso do dia?', 'What if %s came after something nice in your day?'],
    ],
    brincalhao: [
      ['Bora inventar uma versão mini de %s?', 'Shall we invent a mini version of %s?'],
      ['E se %s viesse em tamanho de bolso?', 'What if %s came in pocket size?'],
      ['Que tal engatar %s em outra coisa do dia, feito vagão de trem?', 'How about hooking %s onto something else in your day, like a train car?'],
    ],
    calmo: [
      ['%s pode ser menor. Quer assim?', '%s can be smaller. Want that?'],
      ['Talvez uma versão leve de %s.', 'Maybe a light version of %s.'],
      ['E se %s viesse depois de algo que você já faz?', 'What if %s came after something you already do?'],
    ],
    animado: [
      ['E se a gente fizer %s na versão leve? Eu topo!', "What if we do the light version of %s? I'm in!"],
      ['Um pedaço de %s já conta! Bora?', 'A piece of %s counts! Ready?'],
      ['Que tal encaixar %s depois de algo que você já faz? Vai que combina!', 'How about fitting %s after something you already do? Could be a match!'],
    ],
    direto: [
      ['%s: quer uma versão mais leve?', '%s: want a lighter version?'],
      ['Dá pra encolher %s. Topa?', 'We can shrink %s. You in?'],
      ['Que tal %s logo depois de algo que você já faz?', 'How about %s right after something you already do?'],
    ],
    curioso: [
      ['Como seria a menor versão de %s?', 'What would the tiniest version of %s look like?'],
      ['Fiquei pensando: e se %s fosse mais leve?', 'I keep wondering: what if %s were lighter?'],
      ['Será que %s combina com depois de alguma coisa do seu dia?', 'I wonder, could %s go right after something in your day?'],
    ],
    mentor: [
      ["Até rio começa em fio d'água. Que tal %s em versão leve?", 'Even rivers start as a trickle. How about a light version of %s?'],
      ['%s também vale em tamanho menor. Quer experimentar?', '%s counts in a smaller size too. Want to try?'],
      ['Hábito gosta de companhia. E se %s viesse depois de algo que você já faz?', 'Habits like company. What if %s came after something you already do?'],
    ],
  },
  descansou: {
    neutro: [
      ['Teve descanso nesses dias. Isso também é cuidado.', "There was some rest these days. That's care too."],
      ['O escudo de descanso segurou bem. Descansar faz parte.', 'The rest shield held up nicely. Resting is part of it.'],
    ],
    acolhedor: [
      ['Vi um descanso por aqui. Gosto de cuidado assim.', 'I saw some rest here. I like this kind of care.'],
      ['Descanso também é carinho.', 'Rest is a kind of love too.'],
    ],
    brincalhao: [
      ['Teve escudo de descanso! Fica ótimo de travesseiro.', 'There was a rest shield! It makes a great pillow.'],
      ['Descanso também vai na mochila. Bagagem boa.', 'Rest goes in the backpack too. Good luggage.'],
    ],
    calmo: [
      ['Teve uma pausa. Ela também é cuidado.', "There was a pause. That's care as well."],
      ['O descanso assentou aqui. Bom assim.', 'The rest settled in here. Nice like this.'],
    ],
    animado: [
      ['Escudo de descanso em ação! Cuidado também é isso!', "Rest shield in action! That's care too!"],
      ['Teve descanso, e a chama seguiu acesa!', 'There was rest, and the flame stayed lit!'],
    ],
    direto: [
      ['Teve descanso. Conta como cuidado.', 'There was rest. It counts as care.'],
      ['Escudo usado. É pra isso que ele existe.', "Shield used. That's what it's for."],
    ],
    curioso: [
      ['Vi o escudo de descanso brilhar. Será que cuidado tem luz própria?', 'I saw the rest shield glow. Does care have its own light?'],
      ['Teve uma pausa por aqui. Achei bonito.', 'There was a pause here. I thought it was lovely.'],
    ],
    mentor: [
      ['Até a lua tira noite de folga. Descanso é cuidado.', 'Even the moon takes nights off. Rest is care.'],
      ['Campo bom também fica em repouso. Isso é cuidar.', "Good fields lie fallow too. That's caring."],
    ],
  },
  melhor_horario: {
    neutro: [
      ['Reparei que %p as coisas andam.', 'I noticed things move %p.'],
      ['Muita coisa acontece %p por aqui.', 'A lot happens %p around here.'],
    ],
    acolhedor: [
      ['É gostoso ver as coisas andando %p.', "It's nice to see things moving %p."],
      ['Aqui dentro fica mais quente %p. É quando tudo anda.', "It gets warmer in here %p. That's when things move."],
    ],
    brincalhao: [
      ['As tarefas acordam dançando %p, eu vi.', 'Tasks wake up dancing %p, I saw it.'],
      ['Tem um trem que passa %p, e ele vem cheio.', "There's a train that runs %p, and it comes in full."],
    ],
    calmo: [
      ['As coisas fluem %p.', 'Things flow %p.'],
      ['O ritmo daqui se acerta %p.', 'The rhythm here settles %p.'],
    ],
    animado: [
      ['Isso aqui acende %p! Tudo anda!', 'This place lights up %p! Everything moves!'],
      ['Eu vi: %p é quando a coisa voa!', 'I saw it: things really fly %p!'],
    ],
    direto: [
      ['As coisas andam mais %p. Fato.', 'Things move more %p. Fact.'],
      ['Padrão claro: rende mais %p.', 'Clear pattern: more gets done %p.'],
    ],
    curioso: [
      ['Que curioso, as coisas andam mais %p.', 'How curious, things move more %p.'],
      ['Achei um padrão: a maior parte acontece %p.', 'Found a pattern: most of it happens %p.'],
    ],
    mentor: [
      ['Cada rio tem sua hora. O daqui corre %p.', 'Every river has its hour. This one runs %p.'],
      ['O vento sopra a favor %p. Bom saber.', "The wind's at your back %p. Good to know."],
    ],
  },
  area_forte: {
    neutro: [
      ['A área %a tem andado bastante.', '%a has been moving a lot.'],
      ['Tem muita coisa acontecendo em %a.', "There's a lot happening in %a."],
    ],
    acolhedor: [
      ['Dá pra ver o cuidado que anda indo pra %a.', 'I can see the care going into %a.'],
      ['%a tá ganhando um canto quente aqui.', '%a is getting a warm spot in here.'],
    ],
    brincalhao: [
      ['%a tá com a festa mais cheia daqui.', '%a has the busiest party around.'],
      ['%a já tá dando volta olímpica.', '%a is already on a victory lap.'],
    ],
    calmo: [
      ['%a anda fluindo.', '%a has been flowing.'],
      ['Tem um movimento bom em %a.', "There's a nice movement in %a."],
    ],
    animado: [
      ['%a tá voando!', '%a is flying!'],
      ['Olha o movimento em %a! Que energia!', 'Look at %a go! What energy!'],
    ],
    direto: [
      ['%a é o que mais anda aqui.', '%a is what moves most here.'],
      ['Nesses dias, o grosso foi %a.', 'These days, the bulk of it was %a.'],
    ],
    curioso: [
      ['Por que será que %a anda brilhando mais?', "I wonder why %a's been glowing brighter."],
      ['Achei uma trilha: ela passa muito por %a.', 'Found a trail: it goes through %a a lot.'],
    ],
    mentor: [
      ['A raiz que mais cresceu por aqui foi %a.', 'The root that grew most here was %a.'],
      ['Água mole, pedra dura. %a que o diga.', 'Drop by drop, the stone gives way. Ask %a.'],
    ],
  },
  // Qual é a única de hoje; as outras não são citadas nem contadas.
  muita_coisa: {
    neutro: [
      ['Se hoje fosse uma coisa só, qual seria?', 'If today were just one thing, what would it be?'],
      ['Qual é a única que importa hoje?', 'Which one matters today?'],
    ],
    acolhedor: [
      ['Quer escolher uma só pra hoje? Eu fico junto.', "Want to pick just one for today? I'll stay close."],
      ['Qual delas ganha o carinho de hoje?', "Which one gets today's love?"],
    ],
    brincalhao: [
      ['Se só uma coubesse no meu bolso hoje, qual ia?', 'If only one fit in my pocket today, which would it be?'],
      ['O palco de hoje tem lugar pra uma. Quem sobe?', "Today's stage has room for one. Who's on?"],
    ],
    calmo: [
      ['Qual é a única de hoje?', "Which one is today's?"],
      ['Se for uma só, qual fica?', "If it's just one, which stays?"],
    ],
    animado: [
      ['Valendo! Qual é a estrela de hoje?', "Here we go! Which one's today's star?"],
      ['Uma só pra hoje! Qual você escolhe?', 'Just one for today! Which do you pick?'],
    ],
    direto: [
      ['Hoje, uma só. Qual?', 'Just one today. Which?'],
      ['Qual é a de hoje?', "Which one's for today?"],
    ],
    curioso: [
      ['Se só uma pudesse acontecer hoje, qual seria?', 'If only one could happen today, which would it be?'],
      ['Qual delas te dá mais vontade hoje?', 'Which one are you most curious about today?'],
    ],
    mentor: [
      ['Uma trilha por vez. Qual é a de hoje?', "One trail at a time. Which is today's?"],
      ['Uma semente já faz um jardim. Qual é a de hoje?', "One seed can start a garden. Which is today's?"],
    ],
  },
  sem_dados: {
    neutro: [
      ['Ainda vi pouco pra te responder isso.', "I haven't seen enough to answer that."],
      ['Não tenho o bastante pra te dizer isso agora.', "I don't have enough to tell you that right now."],
    ],
    acolhedor: [
      ['Queria te contar, mas ainda não sei. A gente descobre junto.', "I'd love to tell you, but I don't know yet. We'll find out together."],
      ['Ainda não sei te dizer. Tô olhando com carinho.', "I can't tell yet. I'm watching with care."],
    ],
    brincalhao: [
      ['Olhei na bola de cristal e ela tá sem pilha. Ainda não sei.', "I checked my crystal ball and it's out of batteries. Don't know yet."],
      ['Procurei até embaixo do tapete e não achei resposta.', 'I even looked under the rug and found no answer.'],
    ],
    calmo: [
      ['Ainda não sei.', "I don't know yet."],
      ['Vi pouco. Prefiro não inventar.', "I've seen little. I'd rather not guess."],
    ],
    animado: [
      ['Boa pergunta! Ainda não vi o bastante pra responder!', "Good question! I haven't seen enough to answer!"],
      ['Ih, essa eu ainda não sei!', "Ooh, I don't know that one yet!"],
    ],
    direto: [
      ['Não sei ainda. Vi pouco.', "Don't know yet. I've seen little."],
      ['Não dá pra responder agora. E eu não invento.', "Can't answer that now. And I won't make it up."],
    ],
    curioso: [
      ['Ainda não descobri. Tô juntando pistas.', "Haven't figured it out yet. I'm gathering clues."],
      ['Boa pergunta. Vi pouco pra ter um palpite.', "Good question. I've seen too little to guess."],
    ],
    mentor: [
      ['Quem viu pouco fala pouco. Ainda não sei.', "See little, say little. I don't know yet."],
      ['O mapa ainda tá em branco nessa parte.', 'That part of the map is still blank.'],
    ],
  },
};
