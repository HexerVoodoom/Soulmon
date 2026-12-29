import { describe, expect, it } from 'vitest';
import { detectMessageCategory, palavras, type MessageCategory } from './chatKeywords';
import { detectSceneAsk, SCENE_LINES, speakableHabitName } from './chatScenes';
import { CHAT_VOICE_LINES } from './chatVoiceLines';
import { LIFE_AREA_LABEL } from '../types/categories';
import es from '../locales/es-419.json';
import ja from '../locales/ja-JP.json';
import ru from '../locales/ru.json';
import hans from '../locales/zh-Hans.json';
import hant from '../locales/zh-Hant.json';

const CASOS: Record<string, [string, MessageCategory][]> = {
  'es-419': [
    ['¡Hola!', 'greeting'], ['buenos días', 'greeting'], ['hasta mañana', 'farewell'], ['¿cómo estás?', 'feeling'], ['qué lindo eres', 'compliment'],
    ['te quiero mucho', 'affection'], ['tengo hambre', 'food'], ['¿cómo te llamas?', 'name'], ['necesito ayuda', 'help'], ['estoy feliz', 'happy'], ['sí', 'yes'], ['no', 'no'],
    ['hola, estoy muy triste', 'sad'], ['hoy fue un día horrible', 'sad'], ['me despidieron del trabajo', 'sad'], ['peleé con mi hermana', 'sad'], ['ya no aguanto más', 'sad'], ['me siento sola', 'sad'],
  ],
  'ja-JP': [
    ['こんにちは！', 'greeting'], ['おはようございます', 'greeting'], ['またね', 'farewell'], ['元気？', 'feeling'], ['かわいいね', 'compliment'], ['大好き', 'affection'],
    ['お腹すいた', 'food'], ['名前は？', 'name'], ['助けて', 'help'], ['今日は嬉しい', 'happy'], ['うん', 'yes'], ['いいえ', 'no'],
    ['こんにちは、今日はつらい', 'sad'], ['妹とけんかした', 'sad'], ['もう疲れた', 'sad'], ['仕事をクビになった', 'sad'], ['最近眠れない', 'sad'], ['すごく落ち込んでる', 'sad'],
  ],
  ru: [
    ['Привет!', 'greeting'], ['доброе утро', 'greeting'], ['до завтра', 'farewell'], ['как дела?', 'feeling'], ['ты такой милый', 'compliment'], ['я тебя люблю', 'affection'],
    ['хочу есть', 'food'], ['как тебя зовут?', 'name'], ['помоги мне', 'help'], ['я так рада', 'happy'], ['да', 'yes'], ['нет', 'no'],
    ['привет, мне грустно', 'sad'], ['сегодня был ужасный день', 'sad'], ['меня уволили', 'sad'], ['я поссорился с сестрой', 'sad'], ['больше не могу', 'sad'], ['мне так одиноко', 'sad'],
  ],
  'zh-Hans': [
    ['你好', 'greeting'], ['早上好', 'greeting'], ['明天见', 'farewell'], ['你好吗？', 'feeling'], ['你好可爱', 'compliment'], ['我爱你', 'affection'],
    ['我饿了', 'food'], ['你叫什么名字？', 'name'], ['帮帮我', 'help'], ['我今天很开心', 'happy'], ['好的', 'yes'], ['不要', 'no'],
    ['你好，我很难过', 'sad'], ['我和妹妹吵架了', 'sad'], ['今天太糟糕了', 'sad'], ['我丢了工作', 'sad'], ['我不开心', 'sad'], ['压力好大', 'sad'],
  ],
  'zh-Hant': [
    ['哈囉', 'greeting'], ['掰掰', 'farewell'], ['你今天好嗎？', 'feeling'], ['好可愛', 'compliment'], ['我餓了', 'food'], ['幫幫我', 'help'], ['我很開心', 'happy'], ['沒有', 'no'],
    ['我好難過', 'sad'], ['我跟妹妹吵架了', 'sad'], ['我失業了', 'sad'], ['壓力好大', 'sad'],
  ],
};

describe('chat: palavras-chave nos idiomas extras', () => {
  for (const [locale, casos] of Object.entries(CASOS)) {
    it.each(casos)(`${locale}: "%s" → %s`, (frase, cat) => { expect(detectMessageCategory(frase, locale)).toBe(cat); });
  }

  it('negar tristeza não é tristeza', () => {
    for (const [f, l] of [['no estoy triste', 'es-419'], ['もう悲しくない', 'ja-JP'], ['мне не грустно', 'ru'], ['我不难过', 'zh-Hans'], ['我不難過', 'zh-Hant']]) {
      expect(detectMessageCategory(f, l), f).not.toBe('sad');
    }
  });

  it('sem idioma extra, PT e EN não mudam; com ele, inglês continua entendido', () => {
    expect(detectMessageCategory('tenho hambre', undefined)).toBeNull();
    expect(detectMessageCategory('I feel sad', 'ja-JP')).toBe('sad');
  });

  it('ja e zh contam palavras sem espaço', () => {
    expect(palavras('おはようございます')).toBeLessThanOrEqual(3);
    expect(palavras('大家早上好')).toBeGreaterThan(3);
    expect(palavras('oi, tudo bem')).toBe(3);
  });

  it('"como estou indo?" e "onde tenho dificuldade?"', () => {
    const P: [string, string][] = [['¿cómo voy?', 'es-419'], ['¿cómo estuvo mi semana?', 'es-419'], ['今週の調子はどう？私の進捗は？', 'ja-JP'], ['今週どうだった？', 'ja-JP'], ['как я справляюсь?', 'ru'], ['как прошла моя неделя?', 'ru'], ['我最近做得怎么样？', 'zh-Hans'], ['我這週表現如何？', 'zh-Hant']];
    const D: [string, string][] = [['¿dónde tengo más dificultad?', 'es-419'], ['¿qué me cuesta más?', 'es-419'], ['私は何が苦手？', 'ja-JP'], ['どこでつまずいてる？', 'ja-JP'], ['где у меня трудности?', 'ru'], ['что мне сложнее всего?', 'ru'], ['我哪里有困难？', 'zh-Hans'], ['我在哪裡卡住了？', 'zh-Hant']];
    for (const [f, l] of P) expect(detectSceneAsk(f, l), f).toBe('progress');
    for (const [f, l] of D) expect(detectSceneAsk(f, l), f).toBe('difficulty');
    for (const [f, l] of [['¿cómo estás?', 'es-419'], ['元気？', 'ja-JP'], ['как дела?', 'ru'], ['你好吗？', 'zh-Hans']]) expect(detectSceneAsk(f, l), f).toBeNull();
    expect(detectSceneAsk('死にたい。私の進捗は？', 'ja-JP')).toBeNull();
  });

  it('remédio, abstinência e saúde não são citados; hábito comum é', () => {
    for (const n of ['Tomar la pastilla', 'Dejar de fumar', '薬を飲む', '禁煙する', 'Принять таблетки', 'Бросить курить', '吃药', '戒烟', '吃藥', '看醫生回診']) expect(speakableHabitName(n), n).toBeNull();
    for (const n of ['Leer un libro', '本を読む', '散歩する', 'Читать книгу', 'Пить воду', '读书', '喝水', '讀書', 'Beber água', 'Read a book']) expect(speakableHabitName(n), n).toBe(n);
  });
});

describe('chat: toda fala, cena, área e parte do dia tem tradução com os mesmos marcadores', () => {
  const falas = [
    ...Object.values(CHAT_VOICE_LINES).flatMap(v => Object.values(v).flatMap(c => c.en)),
    ...Object.values(SCENE_LINES).flatMap(v => Object.values(v).flatMap(c => c.map(l => l[1]))),
    ...Object.values(LIFE_AREA_LABEL).map(l => l.en), 'in the morning', 'in the afternoon', 'in the evening',
  ];
  const marcas = (s: string) => (s.match(/%[a-z]/g) ?? []).sort().join();
  it.each([['es-419', es], ['ja-JP', ja], ['ru', ru], ['zh-Hans', hans], ['zh-Hant', hant]] as [string, Record<string, string>][])('%s', (_l, dict) => {
    expect(falas.filter(f => !dict[`${f}##chat`] || marcas(dict[`${f}##chat`]) !== marcas(f))).toEqual([]);
  });
});
