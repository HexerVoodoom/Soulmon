/**
 * O motor de cenas do chat: fatos, prioridade, dia ruim, 1 vez por dia, descanso de
 * falas, privacidade do nome do hábito e a régua de tom sobre TODAS as falas.
 */
import { describe, it, expect } from 'vitest';
import {
  chatScene, detectSceneAsk, isQuietHabit, speakableHabitName, SCENE_IDS, SCENE_LINES, HABIT_MARK, sceneForAi, LINE_REST_DAYS,
  MANY_OPEN_TASKS, type SceneId, type SceneInput, type SceneMemory,
} from './chatScenes';
import { dayKeyOf, emptyRhythm, type HabitRhythm } from './habitRhythm';
import { needsBridge } from './chatSafety';
import { SOULMON_ARCHETYPES, type VoiceArchetype } from './soulmonCharacter';

const VOICES: VoiceArchetype[] = ['neutro', ...SOULMON_ARCHETYPES];
/** Quarta-feira, 14/10/2026, 15h. */
const NOW = new Date(2026, 9, 14, 15);
const day = (n: number, h = 9) => new Date(2026, 9, 14 - n, h);
const key = (n: number) => dayKeyOf(day(n));
const iso = (n: number) => { const d = day(n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

const TODOS = [0, 1, 2, 3, 4, 5, 6];
const habit = (id: string, extra: object = {}) => ({ id, name: 'Ler um livro', category: 'aprendizado', emoji: '', steps: [], weekDays: TODOS, ...extra });
const rhythm = (r: Partial<HabitRhythm>): HabitRhythm => ({ ...emptyRhythm(), ...r });
const task = (id: string, extra: object = {}) => ({ id, name: 't', category: 'foco', emoji: '', completed: false, ...extra });
const done = (n: number, h: number, category = 'foco') => ({ id: `c${n}-${h}`, name: 'x', category, emoji: '', completedAt: day(n, h).toISOString() });

/** Um hábito de hoje em aberto: impede "fechou tudo" e não afirma nada. */
const VAZIO = { activities: [habit('a')], tasks: [], completedTasks: [] };
const QUIETO = { ...VAZIO, habitRhythms: { a: rhythm({ done: [key(3)], missed: [key(2), key(1)] }) } };
const HUMOR_BAIXO = { moodLog: [{ date: key(0), mood: 2 }] };
const VOLTOU = { lastDayReport: { date: key(1), welcomeBack: true, daysAway: 3 } };
const FECHOU = { ...VAZIO, activities: [habit('a', { completedToday: true, lastCompletedDate: key(0) })] };
const DESCANSOU = { ...VAZIO, habitRhythms: { a: rhythm({ shielded: [key(1)] }) } };
const HORARIO = { ...VAZIO, activityLog: [day(1, 8), day(2, 8), day(3, 9), day(4, 10), day(4, 20)].map(d => d.toISOString()) };
/** Mesma área, partes do dia divididas: só "área forte" casa. */
const AREA = { ...VAZIO, completedTasks: [done(1, 8), done(1, 14), done(2, 20), done(2, 8), done(3, 14)] };
const MUITAS = { ...VAZIO, tasks: Array.from({ length: MANY_OPEN_TASKS }, (_, n) => task(`t${n}`)) };

const run = (state: object, extra: Partial<SceneInput> = {}) => chatScene({
  state: state as never, now: NOW, rand: () => 0, memory: {}, voice: 'neutro', isPt: true, mode: 'spontaneous', ...extra,
});

describe('cada cena, por conta própria', () => {
  const CASOS: Array<[SceneId, object]> = [
    ['dia_dificil', { ...VAZIO, ...HUMOR_BAIXO }],
    ['voltou', { ...VAZIO, ...VOLTOU }],
    ['fechou_tudo', FECHOU],
    ['habito_quieto', QUIETO],
    ['descansou', DESCANSOU],
    ['melhor_horario', HORARIO],
    ['area_forte', AREA],
    ['muita_coisa', MUITAS],
  ];
  for (const [id, state] of CASOS) {
    it(id, () => {
      for (const voice of VOICES) for (const isPt of [true, false]) {
        const r = run(state, { voice, isPt })!;
        expect(r.scenes).toEqual([id]);
        expect(r.text).not.toMatch(/%/);
        expect(r.text.length).toBeGreaterThan(3);
      }
    });
  }

  it('preenche a parte do dia e a área', () => {
    expect(run(HORARIO)!.text).toBe('Reparei que de manhã as coisas andam.');
    expect(run(HORARIO, { isPt: false })!.text).toBe('I noticed things move in the morning.');
    expect(run(AREA)!.text).toBe('A área Foco e Trabalho tem andado bastante.');
  });

  it('a mais específica vence, na ordem da lista', () => {
    const tudo = {
      ...QUIETO, ...VOLTOU, tasks: MUITAS.tasks, completedTasks: AREA.completedTasks, activityLog: HORARIO.activityLog,
      activities: [habit('a'), habit('b')],
      habitRhythms: { ...QUIETO.habitRhythms, b: rhythm({ shielded: [key(1)] }) },
    };
    let memory: SceneMemory = {};
    const ordem: SceneId[] = [];
    for (let r = run(tudo, { memory }); r; r = run(tudo, { memory })) { ordem.push(...r.scenes); memory = r.memory; }
    expect(ordem).toEqual(['voltou', 'habito_quieto', 'descansou', 'area_forte', 'muita_coisa'].flatMap(s =>
      s === 'area_forte' ? ['melhor_horario', 'area_forte'] : [s]));
    expect(run({ ...tudo, ...HUMOR_BAIXO })!.scenes).toEqual(['dia_dificil']);
  });
});

describe('dia ruim', () => {
  const RUINS: Array<[string, object]> = [
    ['humor baixo', HUMOR_BAIXO],
    ['dia atípico', { diaAtipico: [{ day: iso(0), sim: true, esc: 2, pts: 2 }] }],
    ['nada satisfeito', { diaAtipico: [{ day: iso(0), sim: false, esc: 0, pts: 1 }] }],
  ];
  for (const [nome, ruim] of RUINS) {
    it(`${nome}: só a cena de dia difícil, mesmo perguntando`, () => {
      const state = { ...QUIETO, ...VOLTOU, ...MUITAS, habitRhythms: QUIETO.habitRhythms, ...ruim };
      for (const mode of ['spontaneous', 'progress', 'difficulty'] as const) expect(run(state, { mode })!.scenes).toEqual(['dia_dificil']);
      // Já falou hoje: cala, em vez de passar para outra cena.
      expect(run(state, { memory: run(state)!.memory })).toBeNull();
    });
  }
  it('o de ontem não vale hoje', () => {
    expect(run({ ...QUIETO, moodLog: [{ date: key(1), mood: 1 }], diaAtipico: [{ day: iso(1), sim: true, esc: 0, pts: 2 }] })!.scenes).toEqual(['habito_quieto']);
  });
  it('as falas não perguntam nem convidam', () => {
    for (const v of VOICES) for (const l of SCENE_LINES.dia_dificil[v].flat()) expect(l).not.toMatch(/\?|que tal|bora|vamos|how about|let's|quer |want/i);
  });
});

describe('hábito quieto', () => {
  const quiet = (a: object, r: Partial<HabitRhythm>, state: object = {}, now = NOW) =>
    isQuietHabit(habit('a', a) as never, { habitRhythms: { a: rhythm(r) }, ...state } as never, now);

  it('2 devidos sem registro sim; 1 não; feito hoje não', () => {
    expect(quiet({}, { missed: [key(2), key(1)] })).toBe(true);
    expect(quiet({}, { missed: [key(1)] })).toBe(false);
    expect(quiet({ completedToday: true }, { missed: [key(2), key(1)] })).toBe(false);
    expect(quiet({}, { missed: [key(2), key(1)], done: [key(0)] })).toBe(false);
  });
  it('feito ou descanso no meio interrompe', () => {
    expect(quiet({}, { missed: [key(3), key(1)], done: [key(2)] })).toBe(false);
    expect(quiet({}, { missed: [key(3), key(2)], shielded: [key(1)] })).toBe(false);
  });
  it('agenda: só conta o dia em que era devido', () => {
    // NOW é quarta. Hábito de segunda (1): 12/10 e 05/10.
    expect(quiet({ weekDays: [1] }, { missed: [key(2)] })).toBe(false);
    expect(quiet({ weekDays: [1] }, { missed: [key(9), key(2)] })).toBe(true);
    // Agenda mudou: a marca antiga de outro dia não vale.
    expect(quiet({ weekDays: [1] }, { missed: [key(2), key(1)] })).toBe(false);
  });
  it('N vezes por semana: só a semana fechada sem a meta', () => {
    const schedule = { kind: 'timesPerWeek', target: 3 };
    expect(quiet({ schedule }, { missed: [key(3), key(2), key(1)] })).toBe(false);
    // Sábados 10/10 e 03/10 fecharam sem registro.
    expect(quiet({ schedule }, { missed: Array.from({ length: 14 }, (_, n) => key(n + 1)) })).toBe(true);
  });
  it('hábito novo: o dia em que nasceu não conta', () => {
    const missed = [key(2), key(1)];
    expect(quiet({ createdAt: day(2, 20).toISOString() }, { missed })).toBe(false);
    expect(quiet({ createdAt: day(3, 20).toISOString() }, { missed })).toBe(true);
  });
  it('ausência não é silêncio: sem dia julgado, nada a dizer', () => {
    expect(quiet({}, { done: [key(9)] })).toBe(false);
    expect(run(VAZIO)).toBeNull();
  });
  it('fora do plano de hoje, não é citado', () => {
    const dayPlan = { day: iso(0), offered: ['a', 'b'], picked: ['b'], confirmed: true };
    expect(run({ ...QUIETO, activities: [habit('a'), habit('b')], dayPlan })).toBeNull();
  });

  it('por conta própria no máximo 1 vez por dia, qualquer que seja a voz; perguntando, sempre', () => {
    const { memory } = run(QUIETO)!;
    for (const voice of VOICES) expect(run(QUIETO, { voice, memory })).toBeNull();
    expect(run(QUIETO, { memory, mode: 'difficulty' })!.scenes).toEqual(['habito_quieto']);
    expect(run(QUIETO, { memory, now: day(0, 23) })).toBeNull();
    // Ter respondido também conta: não volta ao assunto sozinho no mesmo dia.
    expect(run(QUIETO, { memory: run(QUIETO, { mode: 'difficulty' })!.memory })).toBeNull();
    const amanha = run(QUIETO, { memory, now: new Date(2026, 9, 15, 9) })!;
    expect(amanha.scenes).toEqual(['habito_quieto']);
  });
});

describe('fatos: o que não pode ser afirmado', () => {
  it('fechou tudo exige algo feito e nada de hoje aberto', () => {
    expect(run({ activities: [], tasks: [], completedTasks: [] })).toBeNull();
    expect(run({ ...FECHOU, tasks: [task('t')] })).toBeNull();
    expect(run({ ...FECHOU, tasks: [task('t', { status: 'someday' })] })!.scenes).toEqual(['fechou_tudo']);
    expect(run({ ...FECHOU, tasks: [task('t', { startDate: '2026-12-01' })] })!.scenes).toEqual(['fechou_tudo']);
    expect(run({ ...FECHOU, activities: [...FECHOU.activities, habit('b', { weekDays: [1] })] })!.scenes).toEqual(['fechou_tudo']);
  });
  it('voltou exige o relatório da última virada', () => {
    expect(run({ ...VAZIO, lastDayReport: { date: key(4), welcomeBack: true, daysAway: 3 } })).toBeNull();
  });
  it('dia protegido por dia atípico não é escudo de descanso', () => {
    expect(run({ ...DESCANSOU, diaAtipico: [{ day: iso(1), sim: false, esc: 2, pts: 1 }] })).toBeNull();
  });
  it('padrão exige volume, maioria e dias diferentes; madrugada fica sem comentário', () => {
    const log = (ds: Date[]) => ({ ...VAZIO, activityLog: ds.map(d => d.toISOString()) });
    expect(run(log([day(1, 8), day(2, 8), day(3, 8)]))).toBeNull();
    expect(run(log([8, 9, 10, 11, 8].map(h => day(1, h))))).toBeNull();
    expect(run(log([1, 2, 3, 4, 5].map(n => day(n, 2))))).toBeNull();
    expect(run(log([1, 2, 3, 4, 5].map(n => day(n + 20, 8))))).toBeNull();
  });
  it('uma área só cadastrada não "concentra"', () => {
    expect(run({ ...AREA, activities: [habit('a', { category: 'foco' })] })).toBeNull();
  });
});

describe('modo pergunta', () => {
  it('até dois fatos, no máximo uma sugestão', () => {
    const cheio = { ...HORARIO, ...QUIETO, tasks: MUITAS.tasks, completedTasks: AREA.completedTasks, activityLog: HORARIO.activityLog };
    const p = run(cheio, { mode: 'progress' })!;
    expect(p.scenes).toEqual(['melhor_horario', 'area_forte']);
    const d = run(cheio, { mode: 'difficulty' })!;
    expect(d.scenes[0]).toBe('habito_quieto');
    expect(d.scenes).toHaveLength(2);
    expect(d.scenes).not.toContain('muita_coisa');
    expect(d.text.match(/\?/g)).toHaveLength(1);
  });
  it('sem dados, honestidade; dificuldade que não aparece não vira elogio', () => {
    expect(run(VAZIO, { mode: 'progress' })!.scenes).toEqual(['sem_dados']);
    expect(run(HORARIO, { mode: 'difficulty' })!.scenes).toEqual(['sem_dados']);
  });

  it('reconhece a pergunta em PT e EN, com e sem acento', () => {
    for (const q of ['como estou indo?', 'Como eu tô indo', 'tô indo bem?', 'how am I doing?', 'am I doing ok?', 'how have I been doing', 'o que você notou em mim?']) {
      expect(detectSceneAsk(q), q).toBe('progress');
    }
    for (const q of ['onde tenho dificuldade?', 'Onde eu tenho mais dificuldade', 'em que eu tô com dificuldade?', 'no que eu travo?', 'qual é a minha maior dificuldade?',
      'quais hábitos estão parados?', 'where am I struggling?', 'where do I struggle', "what's hardest for me?", 'which habits are stuck?']) {
      expect(detectSceneAsk(q), q).toBe('difficulty');
    }
    for (const q of ['oi', 'tô indo bem', 'tenho dificuldade pra dormir', 'cria um hábito', 'esse jogo é difícil', "it's hard", 'como estou indo? quero morrer']) {
      expect(detectSceneAsk(q), q).toBeNull();
    }
  });
});

describe('descanso de falas', () => {
  it('não repete a fala enquanto ela descansa, e a memória não cresce', () => {
    let memory: SceneMemory = {};
    const ditas: string[] = [];
    for (let n = 0; n < 9; n++) {
      const now = new Date(2026, 9, 14 + n, 15);
      const r = run({ ...VAZIO, moodLog: [{ date: dayKeyOf(now), mood: 1 }] }, { now, memory, rand: () => 0.5 })!;
      expect(ditas.slice(-(LINE_REST_DAYS - 1))).not.toContain(r.line);
      ditas.push(r.line);
      memory = r.memory;
      expect(Object.keys(memory).length).toBeLessThanOrEqual(LINE_REST_DAYS);
    }
  });
  it('todas descansando: por conta própria a vez passa; perguntando, volta a mais antiga', () => {
    const memory = { 'muita_coisa.neutro.0': iso(1), 'muita_coisa.neutro.1': iso(2) };
    expect(run(MUITAS, { memory })).toBeNull();
    expect(run(MUITAS, { memory, mode: 'difficulty' })!.line).toBe(SCENE_LINES.muita_coisa.neutro[1][0]);
  });
  it('memória estragada ou no futuro não cala o Soulmon', () => {
    const memory = { 'muita_coisa.neutro.0': '2099-01-01', 'muita_coisa.neutro.1': 'lixo' };
    expect(run(MUITAS, { memory })!.scenes).toEqual(['muita_coisa']);
  });
});

describe('o nome do hábito', () => {
  it('só aparece em `text` e `habit` (tela): nunca no que vai à IA, no id, na fala com marcador ou na memória', () => {
    const state = { ...QUIETO, activities: [habit('SEGREDO-ID', { name: 'SEGREDO $& nome' })], habitRhythms: { 'SEGREDO-ID': QUIETO.habitRhythms.a } };
    for (const voice of VOICES) for (const isPt of [true, false]) for (const x of [0, 0.5, 0.99]) for (const mode of ['spontaneous', 'difficulty'] as const) {
      const cena = run(state, { voice, isPt, rand: () => x, mode })!;
      const { text, habit, ...resto } = cena;
      expect(habit).toBe('SEGREDO $& nome');
      expect(JSON.stringify(sceneForAi(cena))).toBe('{"ids":["habito_quieto"]}');
      expect(JSON.stringify(resto)).not.toContain('SEGREDO');
      expect(resto.line.split(HABIT_MARK)).toHaveLength(2);
      expect(text).toBe(resto.line.split(HABIT_MARK).join('SEGREDO $& nome'));
      expect(resto.scenes.every(s => (SCENE_IDS as readonly string[]).includes(s))).toBe(true);
    }
  });
  it('limpa e aceita nome comum', () => {
    expect(speakableHabitName('  📚 Ler   um livro ')).toBe('Ler um livro');
    for (const n of ['Beber água', 'Meditação', 'Correr 5 km', 'Read 10 pages', 'Estudar inglês', 'Matar a sede']) expect(speakableHabitName(n)).toBe(n);
  });
  it('recusa vazio, longo, crise, saúde e "deixar de fazer"', () => {
    for (const n of ['', '   ', '...', '🙂', 'a', 'aaaa', 'Novo hábito', 'New habit', 'x'.repeat(20) + ' ' + 'y'.repeat(20), undefined, 42,
      'Não me cortar', 'parar de me machucar', 'No self-harm', 'pensamento suicida', 'Ligar pro CVV',
      'Tomar remédio', 'Take my meds', 'Terapia', 'Insulina', 'Não fumar', 'Parar de beber', 'Sem álcool', 'Quit smoking', '%s']) {
      expect(speakableHabitName(n), String(n)).toBeNull();
    }
  });
  it('sem nome que dê para dizer, a cena não acontece', () => {
    const state = { ...QUIETO, activities: [habit('a', { name: 'Tomar remédio' })] };
    expect(run(state)).toBeNull();
    expect(run(state, { mode: 'difficulty' })!.scenes).toEqual(['sem_dados']);
  });
});

describe('a régua de tom, em TODAS as falas', () => {
  const PROIBIDO: Array<[string, RegExp]> = [
    ['cobrança PT', /você (deveria|devia)|tem que|precisa(va)?\b|atras|falh|esquec|finalmente|até que enfim|preguiç|culpa|perd(eu|er|ido)|falt(a|ou|am)\b|deixou de|abandon|cobra/i],
    ['cobrança EN', /should|have to|must|\blate\b|behind|fail|forg[eo]t|finally|at last|lazy|guilt|\blost\b|\bmiss(ed|ing)?\b|overdue|abandon/i],
    ['sequência ou prazo', /sequência|streak|prazo|deadline|recorde|record\b|zer(ou|ar)/i],
    ['ausência', /saudade|sum(iu|ido)|faz tempo|de volta|voltou|quanto tempo|welcome back|long time|been away|gone|lonely|sozinh/i],
    ['número', /\d/],
    ['telefone, serviço ou saúde', /telefone|ligue|\bcvv\b|phone|hotline|médic|terap|psic|doctor|therap|remédio|saúde|health|ansie|depress|anxi|respir|breath|\bdurma\b|dorm|sleep|vai passar|it'll pass/i],
    ['ele como motivo', /por mim|for me\b|preciso de você|need you|me deixa feliz|makes me happy|vou embora|leave you/i],
    ['a pessoa julgada', /você é|you('re| are) (a|so|very|great|strong)|parabéns|congrat|well done|merece|deserve|muito bem|orgulh|proud|good job/i],
    ['gênero do jogador', /bem-vind[oa]|obrigad[oa]|\bcansad[oa]|querid[oa]|amig[oa]\b|campe(ão|ã)/i],
    ['emoji', /\p{Extended_Pictographic}/u],
    ['diminutivo', /\p{L}+(inh|zinh)[oa]s?(?!\p{L})/iu],
  ];
  /** Exceções de palavra comum: diminutivo só na forma, e a L2 já aceita. */
  const COMUM = /\b(caminho|carinho|vizinho|linha|minha)s?\b/gi;

  it('nenhuma palavra proibida', () => {
    for (const id of SCENE_IDS) for (const v of VOICES) for (const l of SCENE_LINES[id][v].flat()) {
      for (const [nome, re] of PROIBIDO) expect(re.test(l.replace(COMUM, '')), `${id}/${v} "${l}" → ${nome}`).toBe(false);
      expect(needsBridge(l), l).toBe(false);
      expect(l.length, l).toBeLessThanOrEqual(90);
      expect(l.split('?').length - 1, `uma pergunta no máximo: ${l}`).toBeLessThanOrEqual(1);
    }
  });
  it('toda voz tem fala própria em toda cena, nas duas línguas, com o marcador certo', () => {
    const MARCA: Partial<Record<SceneId, string>> = { habito_quieto: '%s', melhor_horario: '%p', area_forte: '%a' };
    for (const id of SCENE_IDS) {
      for (const lang of [0, 1] as const) {
        const todas = VOICES.flatMap(v => SCENE_LINES[id][v].map(l => l[lang]));
        expect(new Set(todas).size, id).toBe(todas.length);
        for (const l of todas) expect(l.match(/%./g) ?? [], l).toEqual(MARCA[id] ? [MARCA[id]] : []);
      }
      for (const v of VOICES) expect(SCENE_LINES[id][v].length).toBeGreaterThanOrEqual(2);
    }
  });
});
