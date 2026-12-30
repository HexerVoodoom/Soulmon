/**
 * As palavras-chave do chat nos idiomas extras (es-419, ja-JP, ru, zh-Hans, zh-Hant).
 * Escritas por IA, sem falante nativo. Crise NÃO é daqui: `chatSafety` roda antes e vale em todo idioma.
 * ja/zh não têm espaço nem `\b`; em ru, `\b` não reconhece cirílico (daí os `(?<!\p{L})`).
 */
import type { MessageCategory } from './chatKeywords';

type Cat = Exclude<MessageCategory, null | 'question'>;
type Lexico = { negado: RegExp; cat: Partial<Record<Cat, RegExp>>; dificuldade: RegExp; progresso: RegExp };

const ru = (alternativas: string) => new RegExp(`(?<!\\p{L})(${alternativas})(?!\\p{L})`, 'u');

const ES: Lexico = {
  negado: /\b(no|ni|nunca|ya no) (estoy|esta|me siento|soy|ando|fue) (tan |muy |nada )?(triste|mal|solo|sola|ansios[oa]|deprimid[oa]|dificil|horrible)\b|\bmenos mal\b/g,
  cat: {
    sad: /\b(triste\w*|deprimid[oa]|deprimente|depresion|desanimad[oa]|angustiad[oa]|angustia|ansios[oa]|ansiedad|soledad|agotad[oa]|agobiad[oa]|estresad[oa]|frustrad[oa]|desesperad[oa]|decepcionad[oa]|preocupad[oa]|asustad[oa]|llorando|llore|llorar|de luto|mal|fatal|horrible|pesim[oa]|terrible|murio|fallecio|funeral|hospital|enferm[oa]|crisis|panico|fracas\w+)\b|\b(estoy|me siento|tan|muy) (sol[oa]|vaci[oa]|perdid[oa])\b|\bme (despidieron|echaron|dejo|engano|ignoraron|grito|gritaron|robaron)\b|\b(pelee|discuti|termine|terminamos|rompi|rompimos) con\b|\bperdi (a |mi |el |la )|\breprobe\b|\bno (puedo mas|aguanto mas|me siento bien|estoy bien|puedo dormir)\b|\btodo (salio|sale) mal\b|\b(dia|semana|noche) (muy |tan |bien )?(dur[oa]|dificil|pesad[oa]|fe[oa])\b|\bsin (ganas|animo|fuerzas)\b|\bnadie me\b|\btengo (mucho |mucha )?(miedo|verguenza|culpa)\b/,
    greeting: /\b(hola|buenas|buenos dias|buen dia|buenas tardes|buenas noches|que tal|holi|saludos)\b/,
    farewell: /\b(adios|chao|chau|hasta (luego|manana|pronto)|nos vemos|bye)\b/,
    feeling: /\b(como (estas|te sientes|andas|te va)|todo bien)\b/,
    encouragement: /\b(vamos|animo|dale|venga|voy a lograrlo|si puedo|fuerza)\b/,
    compliment: /\b(lind[oa]|bonit[oa]|hermos[oa]|genial|increible|tiern[oa]|geni[oa]|chevere|adorable|maravillos[oa])\b/,
    affection: /\b(te (quiero|amo|adoro)|amo|adoro|amig[oa]|querid[oa])\b/,
    food: /\b(hambre|comer|comida|cenar|almorzar|desayunar|merienda|sin energia|debil)\b/,
    evolution: /\b(evolucion\w*|transform\w+|subir de nivel|siguiente (forma|nivel))\b/,
    name: /\b(tu nombre|como te llamas|quien eres|nombre)\b/,
    task: /\b(tareas?|actividad(es)?|mision(es)?|metas?|objetivos?|pendientes?|trabajo|trabajar)\b/,
    time: /\b(dia|noche|manana|tarde|hoy)\b/,
    help: /\b(ayuda|ayudame|ayudar|socorro|necesito|dificil|problemas?|no puedo)\b/,
    happy: /\b(feliz|felices|content[oa]|alegre|emocionad[oa]|entusiasmad[oa])\b/,
    yes: /^(si|claro|ok|okay|vale|dale|sip|por supuesto|bueno)$/,
    no: /^(no|nop|nel|para nada)$/,
  },
  dificuldade: /\b(donde|en que|con que|que) (es lo que )?(mas )?(tengo|me cuesta|encuentro|estoy teniendo)( mas| mayor(es)?| la mayor)? ?(dificultad(es)?|problemas|trabajo)?\b(?=.*(dificultad|cuesta|problema|trabajo))|\bque (es lo que )?(mas )?me (cuesta|esta costando)\b|\b(cual|cuales) (es|son) mis? (mayor(es)? )?(dificultad(es)?|puntos? debil(es)?)|\bque habitos? (esta|estan) (mas )?(quietos?|parados?|dificil(es)?)|\bdonde me (atoro|trabo|estanco)/,
  progresso: /\bcomo (voy|me (ha ido|esta yendo|va a mi)|he (ido|estado)|lo estoy haciendo|estuvo mi semana|fue mi semana|va mi semana)\b|\b(estoy|voy) (haciendolo |yendo )?bien\s*\?|\bmi (progreso|desempeno|semana|constancia)\b|\bque has notado (de|en|sobre) mi\b/,
};

const JA: Lexico = {
  negado: /(悲し|寂し|さみし|つら|辛|しんど|苦し|怖)く(は|も)?(ない|なかった|なくなった)|落ち込んで(い)?ない|不安(じゃ|では)ない/g,
  cat: {
    sad: /悲し|かなし|(?<!味が)(つら|辛)(い|かった|くて)(?!もの|料理|の好き)|しんど|苦し|寂し|さみし|さびし|落ち込|へこ(む|んだ|んで)|凹(む|んだ|んで)|泣(い|き|く)|憂鬱|ゆううつ|不安|鬱|うつ病|孤独|ひとりぼっち|最悪|ひどい(日|一日|目)|最低|嫌な(日|こと|気)|もう(無理|むり|だめ|ダメ)|限界|疲れ(た|果て|切っ|きっ)|(けんか|喧嘩|ケンカ)(し|に)|怒られ|叱られ|怒鳴られ|振られ|ふられ|フラれ|別れ(た|ちゃ|てしま)|クビに|落ち(た|ちゃった|てしまった)$|不合格|失敗(し|ばかり)|亡くな|死んじゃった|死んでしまった|お葬式|入院|病気|怖い|こわい|パニック|裏切ら|無視され|誰も(わかって|分かって|いない|助けて)|眠れ(ない|なかった)|やる気(が|も)?(出|で|な)|元気(が|じゃ)?(ない|出ない|なくて)|うまくいかな|失恋|悔しい|後悔/,
    greeting: /こんにち[はわ]|こんばん[はわ]|おはよ|やあ|やっほ|ただいま|ハロー|^(おっす|どうも|よっ)/,
    farewell: /さよなら|さようなら|バイバイ|ばいばい|またね|また(明日|あした|後で|あとで)|じゃあね|じゃね|おやすみ|行ってきます|いってきます/,
    feeling: /元気(\?|？|ですか|かな|にして|してる|$)|調子(は|どう)|(気分|きぶん)は?どう/,
    encouragement: /頑張(ろ|る|れ|って)|がんば(ろ|る|れ|って)|ファイト|行くぞ|いくぞ|よし/,
    compliment: /かわいい|可愛い|かっこいい|すごい|凄い|素敵|すてき|えらい|偉い|最高|きれい|綺麗/,
    affection: /大好き|だいすき|好きだよ|愛して|友達/,
    food: /お腹(が)?(空|すい|減)|おなか(が)?(空|すい|減)|腹減|食べ|ごはん|ご飯|おやつ|晩飯|朝食|昼食|夕食/,
    evolution: /進化|変身|レベルアップ|次の(姿|形|レベル)/,
    name: /名前|(君|きみ|あなた)は(誰|だれ)|^(誰|だれ)/,
    task: /タスク|課題|目標|ミッション|やること|仕事|宿題/,
    time: /今日|明日|朝|昼|夜|午後|今晩/,
    help: /助けて|たすけて|手伝って|困っ|難しい|むずかしい|問題/,
    happy: /嬉し|うれし|楽し|たのし|幸せ|しあわせ|ハッピー|わくわく|ワクワク/,
    yes: /^(はい|うん|ええ|もちろん|オッケー|ok|いいよ|そうだ?ね?)$/,
    no: /^(いいえ|いや|ううん|だめ|ダメ|違う|ちがう)$/,
  },
  dificuldade: /(何|なに|どこ|どんな|どの)[^。]{0,8}(苦手|難し|むずかし|苦労|つまず|つまづ|うまくいって(い)?ない|止まって)|(苦手|弱点|課題)(は|って)?(何|なに|どこ)/,
  progresso: /(私|僕|俺|自分)(って|は|の)?(最近)?(調子|うまくやれて|ちゃんとできて|頑張れて|がんばれて|進み具合|進捗)|(今週|この1週間|この一週間)(は|って|の私|の調子)?(どうだった|どう(だ|で)?|どんな感じ)|進捗(は|どう|を)|進み具合|うまく(やれて|できて)る|私のこと(で)?(何か)?気づ/,
};

const RU: Lexico = {
  negado: /(?<!\p{L})(не|уже не|совсем не) (так )?(грустно|груст\p{L}*|плохо|одиноко|тяжело|страшно|тревожно|устал\p{L}*)(?!\p{L})/gu,
  cat: {
    sad: ru('груст\\p{L}*|печал\\p{L}*|тоск\\p{L}*|тоскливо|плохо|хренов\\p{L}*|паршив\\p{L}*|ужасн\\p{L}*|кошмар\\p{L}*|одинок\\p{L}*|тяжело|больно|страшно|боюсь|тревож\\p{L}*|тревог\\p{L}*|депресс\\p{L}*|подавлен\\p{L}*|разбит\\p{L}*|устал\\p{L}*|вымотан\\p{L}*|выгор\\p{L}*|плачу|плакал\\p{L}*|реву|рыда\\p{L}*|расстро\\p{L}*|обид\\p{L}*|отчаян\\p{L}*|паник\\p{L}*|стресс\\p{L}*|умер|умерла|умерли|похорон\\p{L}*|больниц\\p{L}*|болею|заболел\\p{L}*|уволили|уволен\\p{L}*|провалил\\p{L}*|завалил\\p{L}*|поссорил\\p{L}*|поругал\\p{L}*|расстал\\p{L}*|бросил меня|бросила меня|меня бросил\\p{L}*|накричал\\p{L}*|предал\\p{L}*|скучаю по|никто меня|никому не нуж\\p{L}*|нет сил|нет настроения|не могу (уснуть|спать|больше)|больше не могу|все (плохо|пошло не так|идет не так)|мне (хреново|не очень|нехорошо)|трудный день|тяжел\\p{L}* (день|неделя|ночь)'),
    greeting: ru('привет\\p{L}*|здравствуй\\p{L}*|хай|здорово|салют|доброе утро|добрый (день|вечер)|приветик'),
    farewell: ru('пока|до свидания|до (завтра|встречи|скорого)|увидимся|прощай|спокойной ночи'),
    feeling: ru('как (ты|дела|настроение|поживаешь|жизнь)|как себя чувствуешь'),
    encouragement: ru('давай|вперед|погнали|поехали|справлюсь|я смогу|держись'),
    compliment: ru('мил(ый|ая|о|ашка)|красив\\p{L}*|крут\\p{L}*|классн\\p{L}*|класс|супер|молодец|прелесть|прекрасн\\p{L}*|замечательн\\p{L}*|умница|потрясающ\\p{L}*'),
    affection: ru('люблю|обожаю|друг|подруга|дорог(ой|ая)|обнимаю'),
    food: ru('голод\\p{L}*|есть хочу|хочу есть|кушать|еда|еды|поесть|перекус\\p{L}*|обед\\p{L}*|ужин\\p{L}*|завтрак\\p{L}*'),
    evolution: ru('эволюц\\p{L}*|эволюционир\\p{L}*|превра\\p{L}*|следующ\\p{L}* (форма|форму|уровень)'),
    name: ru('имя|как тебя зовут|кто ты|зовут'),
    task: ru('задач\\p{L}*|задани\\p{L}*|дела|цель|цели|мисси\\p{L}*|работ\\p{L}*'),
    time: ru('день|ночь|утро|вечер|сегодня|завтра'),
    help: ru('помоги\\p{L}*|помощь|помочь|нужна помощь|сложно|трудно|проблем\\p{L}*|не получается'),
    happy: ru('рад|рада|счастлив\\p{L}*|весело|радост\\p{L}*|ура|в восторге'),
    yes: /^(да|ага|угу|конечно|ок|окей|хорошо|давай)$/,
    no: /^(нет|неа|не|нет уж)$/,
  },
  dificuldade: /(где|в чем|с чем|что)[^.!?]{0,20}(трудност|трудно|сложно|тяжелее|труднее|сложнее|застр|буксу|не получается)|(как(ие|ая) (у меня )?(мои )?(трудност|слаб))/u,
  progresso: /как (у меня (идут дела|дела|успехи|прогресс|получается|идет)|я (справляюсь|иду|продвигаюсь)|прошла (моя )?неделя|мои (дела|успехи))|(мой прогресс|моя неделя|мои успехи)|что ты (заметил\p{L}*|замечаешь) (обо|во|за) мн/u,
};

const ZH: Lexico = {
  negado: /(不|没有?|沒有?)(那么|那麼|再|太|怎么|怎麼)?(难过|難過|伤心|傷心|累|孤单|孤單|焦虑|焦慮|害怕|糟)/g,
  cat: {
    sad: /难过|難過|伤心|傷心|难受|難受|悲伤|悲傷|沮丧|沮喪|郁闷|鬱悶|抑郁|憂鬱|忧郁|焦虑|焦慮|孤单|孤單|孤独|孤獨|寂寞|绝望|絕望|崩溃|崩潰|好累|很累|太累|累坏|累壞|累死|心累|想哭|哭了|在哭|大哭|糟糕|糟透|很糟|太糟|倒霉|倒楣|委屈|害怕|恐慌|压力(很|好|太)?大|壓力(很|好|太)?大|心情(很|好|不|超|真)?(差|不好|糟|低落)|不开心|不開心|不高兴|不高興|不好受|不顺|不順|撑不住|撐不住|受不了|睡不着|睡不著|失眠|吵架|吵了|分手|失恋|失戀|被(骂|罵|开除|開除|炒|裁|甩|骗|騙|欺负|欺負|忽视|忽視|拒绝|拒絕)|丢了工作|丟了工作|失业|失業|没考(过|好)|沒考(過|好)|考砸|挂科|被當|失败|失敗|去世|过世|過世|走了的(人|亲)|葬礼|葬禮|住院|生病|没人(在乎|理|懂|关心)|沒人(在乎|理|懂|關心)|没(动力|力气|精神)|沒(動力|力氣|精神)|後悔|后悔/,
    greeting: /^(嗨|哈喽|哈囉|哈啰|嘿|喂)|[你您]好(?!(吗|嗎|可爱|可愛|棒|厉害|厲害|帅|帥|美|看|笑|聪明|聰明|温柔|溫柔))|早安|早上好|下午好|晚上好|午安|我回来了|我回來了/,
    farewell: /再见|再見|拜拜|掰掰|回头见|回頭見|明天见|明天見|晚安|待会见|待會見/,
    feeling: /[你您](今天)?(好吗|好嗎|怎么样|怎麼樣|还好|還好|心情|感觉如何|感覺如何|过得|過得)|最近(怎么样|怎麼樣|好吗|好嗎)/,
    encouragement: /加油|冲(啊|鸭|呀)|衝(啊|呀)|我(可以|能行|能做到)|走吧/,
    compliment: /可爱|可愛|真棒|好棒|太棒|厉害|厲害|漂亮|好看|帅|帥|聪明|聰明|真好/,
    affection: /爱你|愛你|喜欢你|喜歡你|最喜欢|最喜歡|好朋友/,
    food: /饿|餓|吃(饭|飯|东西|東西|什么|什麼|了)|早餐|午餐|晚餐|零食|宵夜/,
    evolution: /进化|進化|变身|變身|升级|升級|下一(个|個)?(形态|形態|等级|等級)/,
    name: /名字|你是(谁|誰)|你叫/,
    task: /任务|任務|目标|目標|待办|待辦|工作|作业|作業|功课|功課/,
    time: /今天|明天|早上|晚上|下午|中午/,
    help: /帮(我|帮|忙)|幫(我|幫|忙)|救命|求助|好难|好難|很难|很難|太难|太難|困难|困難|问题|問題|不会做|不會做/,
    happy: /开心|開心|高兴|高興|快乐|快樂|幸福|兴奋|興奮|激动|激動/,
    yes: /^(是|是的|好|好的|好啊|嗯|对|對|可以|行|ok|当然|當然)$/,
    no: /^(不|不是|不要|没有|沒有|不行|不用)$/,
  },
  dificuldade: /(哪里|哪裡|哪儿|什么|什麼|哪(个|個|些|方面))[^。]{0,8}(困难|困難|难|難|吃力|卡住|卡(在|关|關)|做不好|弱)|我(的)?(弱点|弱點|难点|難點|困难|困難)(是|在)/,
  progresso: /我(最近|这周|這週|本周|本週|这阵子|這陣子)?(做|过|過|表现|表現|进展|進展|进行|進行)(得)?(怎么样|怎麼樣|如何|好吗|好嗎|还好吗|還好嗎)|我的(进度|進度|进展|進展|表现|表現|一周|一週)|(这周|這週|本周|本週|这个星期|這個星期)(过得|過得)?(怎么样|怎麼樣|如何)|你(注意到|发现|發現|觉得|覺得)我/,
};

const LEXICOS: Record<string, Lexico> = { 'es-419': ES, 'ja-JP': JA, ru: RU, 'zh-Hans': ZH, 'zh-Hant': ZH };
/** Tristeza primeiro, depois a ordem de `chatKeywords`. */
const ORDEM: Cat[] = ['sad', 'yes', 'no', 'farewell', 'greeting', 'feeling', 'compliment', 'affection', 'encouragement', 'food', 'evolution', 'name', 'task', 'help', 'happy', 'time'];

const normalizar = (m: string, locale: string) => {
  const t = m.normalize('NFKC').toLowerCase().trim();
  if (locale === 'es-419') return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿¡]/g, '');
  return t.replace(/ё/g, 'е');
};
const semPonto = (t: string) => t.replace(/[\s.!…。、,]+$/u, '');

/** Idioma extra na tela (`<html data-locale>`), ou `undefined`. */
export const extraNaTela = (): string | undefined =>
  (typeof document !== 'undefined' ? document.documentElement.dataset.locale : undefined);

/** A mensagem sem as negações de tristeza ("no estoy triste"), para a consulta em PT/EN que vem depois. */
export const semNegacaoExtra = (message: string, locale: string | undefined): string => {
  const lex = locale ? LEXICOS[locale] : undefined;
  return lex ? normalizar(message, locale!).replace(lex.negado, ' ') : message;
};

/** A categoria no idioma extra; `null` = nada reconhecido (quem chama ainda tenta PT/EN). `curta` = a hora do dia é o assunto. */
export function categoriaExtra(message: string, locale: string | undefined, curta: boolean): Exclude<MessageCategory, 'question'> {
  const lex = locale ? LEXICOS[locale] : undefined;
  if (!lex) return null;
  const t = semPonto(normalizar(message, locale!));
  const semNegado = t.replace(lex.negado, ' ');
  return ORDEM.find(c => (c !== 'time' || curta) && lex.cat[c]?.test(c === 'sad' ? semNegado : t)) ?? null;
}

/** "Como estou indo?" / "onde tenho dificuldade?" no idioma extra. */
export function perguntaDeCenaExtra(message: string, locale: string | undefined): 'progress' | 'difficulty' | null {
  const lex = locale ? LEXICOS[locale] : undefined;
  if (!lex) return null;
  const t = normalizar(message, locale!);
  return lex.dificuldade.test(t) ? 'difficulty' : lex.progresso.test(t) ? 'progress' : null;
}

/** Nome de hábito que o chat não cita nestes idiomas: saúde/remédio, abster-se de algo e crise. Vale em qualquer idioma da tela. */
const NOME_CALADO = new RegExp([
  // es (sem acento)
  /medicin|medicament|pastilla|remedio|\bdosis\b|terapia|\btratamiento|consulta|examen(es)? medic|\b(dejar|evitar|parar|no|sin|reducir|nunca) |cigarrill|alcohol/,
  // ja
  /薬|くすり|クスリ|服用|通院|病院|治療|診察|検査|カウンセリング|サプリ|禁煙|禁酒|タバコ|たばこ|煙草|やめ|止める|控え|減らす|しない|食べない|飲まない|自殺|自傷/,
  // ru
  /таблет|лекарств|препарат|витамин|терапи|лечени|врач|психолог|психиатр|анализ|(^|\s)(не|без|бросить|перестать|меньше|избегать) |курить|курен|сигарет|алкогол|суицид/,
  // zh
  /药|藥|治疗|治療|看病|医院|醫院|复诊|複診|回診|诊|診|体检|體檢|咨询|諮詢|维生素|維生素|维他命|維他命|戒|烟|菸|煙|酒|不(要|吃|喝|玩|熬)|少(吃|喝|玩|抽)|别|別|自杀|自殺|自残|自殘/,
].map(r => r.source).join('|'), 'u');
export const nomeCaladoExtra = (nome: string): boolean =>
  NOME_CALADO.test(normalizar(nome, 'ja-JP')) || NOME_CALADO.test(normalizar(nome, 'es-419'));
