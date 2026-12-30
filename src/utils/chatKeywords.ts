import { categoriaExtra, extraNaTela, semNegacaoExtra } from './chatKeywordsExtra';

export type MessageCategory =
  | 'greeting'
  | 'farewell'
  | 'feeling'
  | 'encouragement'
  | 'compliment'
  | 'affection'
  | 'food'
  | 'evolution'
  | 'name'
  | 'task'
  | 'time'
  | 'help'
  | 'sad'
  | 'happy'
  | 'yes'
  | 'no'
  | 'question'
  | null;

// Notícia ruim ou sentimento difícil. Texto já em minúsculas e sem acento.
const NAO_TRISTE = /\b(nao|nem|nunca) (to|tou|estou|ta|esta|fiquei|me sinto|sou|ando|foi) ((mais|nada|tao|muito) )?(triste|mal|ansios[oa]|sozinh[oa]|deprimid[oa]|chatead[oa]|ruim|pessimo|horrivel|dificil)\b|\bnao (faz|fez) mal\b|\bmenos mal\b|\bmal (posso|vejo|podia|via)\b|\b(not|isn'?t|wasn'?t|ain'?t|never) (\w+ )?(sad|bad|upset|down|anxious|lonely|terrible|awful|hard)\b|\b(calm|sit|lie|write|slow|settle) (\w+ )?down\b|\bdown (to|for)\b|\b(dificil|horrivel|ruim|puxad[oa]|pesad[oa]|hard|tough|rough|bad),? (mas|but|and yet) (eu |i |a gente |we )?(passei|consegui|cheguei|deu certo|acabou|valeu|passed|made|did|got|loved|won)\b/g;
const RUIM = '(horrive(l|is)|pessim[oa]s?|terrive(l|is)|ruim|ruins|dificil|dificeis|pesad[oa]|complicad[oa]|uma (merda|droga|bosta|porcaria)|um (lixo|saco|horror|inferno)|foda|puxad[oa]|tens[oa])';
const BAD = '(bad|awful|terrible|horrible|rough|hard|tough|shitty|crappy|the worst|worst|miserable|sucks?|sucked|exhausting|brutal|draining)';
const TRISTE = new RegExp([
  /\b(triste\w*|deprimid[oa]|depressao|desanimad[oa]|desanimo|chatead[oa]|magoad[oa]|arrasad[oa]|angustiad[oa]|angustia|ansios[oa]|ansiedade|sozinh[oa]|solidao|exaust[oa]|sobrecarregad[oa]|estressad[oa]|frustrad[oa]|desesperad[oa]|decepcionad[oa]|chorando|chorei|chorar|de luto|mal|bad vibe)\b/,
  /\b(pra|para) baixo\b|\bcansad[oa] de tudo\b|\bacabad[oa]\b|\bsem (vontade|animo|forcas?) (de|pra|para) nada\b|\bsem animo\b/,
  /\bnao (to|tou|estou|ando|me sinto) (nada |muito |me sentindo )?(bem|legal)\b|\bnao aguento mais\b|\bdeu tudo errado\b|\btudo (deu|da|dando|ta dando) errado\b/,
  /\b(to|tou|estou|fiquei|ando) (com|morrendo de) (muito |muita )?(medo|saudades?|raiva|vergonha|culpa)\b/,
  /\bfui (demitid|reprovad|assaltad|traid|despedid|humilhad|mandad)[oa]\b|\bme (demitiram|mandaram embora|largou|deixou|traiu|trairam|humilharam)\b/,
  /\b(morreu|faleceu|partiu dessa)\b|\bperdi (o|a|meu|minha|um|uma) \w+|\bterminou comigo\b|\btermin(ei|amos)( o)? (namoro|noivado|com (ele|ela|meu|minha))\b/,
  /\b(briguei|discuti) (com|feio)\b|\bbrigamos\b|\breprovei\b|\bfui (mal|pessimo)\b|\bnao passei\b|\bbombei\b/,
  /\b(sad(ness|der)?|upset|depress\w*|lonely|anxious|anxiety|heartbroken|overwhelmed|exhausted|burn(ed|t) out|miserable|hopeless|crying|cried|devastated|frustrated|stressed|homesick)\b/,
  /\b(feel|feeling|felt|am|i'?m|im|so|been|kinda|bit|really|pretty) ((so|a bit|kinda|really|pretty|very) )?(down|low|alone|empty|lost|numb|awful|terrible|horrible|bad|scared)\b/,
  /\b(not|isn'?t|ain'?t) (\w+ )?(ok|okay|fine|well|good|great)\b|\bnot (doing|feeling) (\w+ )?(well|good|great|okay|ok)\b|\bcan'?t (take|do) (this|it) anymore\b/,
  /\b(passed away|died|got (fired|laid off|dumped|rejected|robbed)|laid off|broke up|dumped me|cheated on me|left me|i lost (my|a|the)|failed (my|the|an?)|went wrong|had a (fight|breakdown)|argued with|fought with)\b/,
  /\b(preocupad[oa]|apavorad[oa]|assustad[oa]|perdid[oa]|invisivel|fracass\w*|insegur[oa]|irritad[oa]|coracao (apertado|partido|na mao)|um caco|sem chao|sem (grana|dinheiro)|divida|dividas|endividad[oa]|crise|panico|doente|internad[oa]|hospital|uti|velorio|enterro)\b/,
  /\b(sinto|sentindo) (muita |muito |tanta )?(falta|saudades?)\b|\bninguem (me|quer|liga|entende|gosta|fala|lembrou|respondeu)\b|\bnao tenho (amigos|ninguem|forcas?)\b|\bnada (melhora|da certo|que eu faco|funciona)\b|\bnao (consigo|consegui) (dormir|parar de|levantar|respirar|me concentrar)\b/,
  /\bsem vontade\b|\bme pegou em cheio\b|\berrei feio\b|\breprovad[oa]\b|\bbrig(ou|aram) comigo\b|\bdesespero\b|\bme (reprov|cancel|ignor|bloque|xing|grit|critic)(ou|aram)\b|\bgrit(ou|aram) comigo\b|\bdor de cabeca\b|\btudo doi\b|\bto com dor\b/,
  /\b(bummed|gutted|breakup|worried|scared|afraid|failure|invisible|ghosted|stood up|broke|debt|insecure|ashamed|embarrassed|humiliated|panic\w*|overthinking|grieving|funeral|hospital|sick|hurts?|hurting|ignored|yelled at|unmotivated)\b/,
  /\b(i |really |so )?miss (him|her|them|home|my)\b|\bnobody (\w+ )?(gets|likes|cares|texted|talks|understands|remembered)\b|\bnothing('?s| is)? (\w+ )?(going right|working|works|helps)\b|\bcan'?t (sleep|stop|focus|relax|breathe)\b|\bbombed\b|\blost (my|everything)\b|\bi (think i )?failed\b|\b(zero|no) (motivation|energy|friends)\b|\bso done\b/,
].map(r => r.source).concat([
  `\\b(dia|semana|noite|manha|tarde|hoje|mes|tudo|trabalho|vida|me sinto|me sentindo|to|tou|estou|foi|ta|esta|tava) (\\w+ ){0,3}${RUIM}\\b`,
  `\\b${RUIM} (dia|semana|noite|mes)\\b`,
  `\\b(day|week|night|morning|today|everything|life|work|it|things) (\\S+ ){0,3}${BAD}\\b`,
  `\\b${BAD} (\\w+ )?(day|week|night|morning|month|time|news)\\b`,
]).join('|'));

/** Só com até 4 palavras a hora do dia é o assunto; numa frase maior ("hoje comi bolo") é detalhe. */
const curta = (m: string) => palavras(m) <= 4;

/**
 * Detecta a intenção da mensagem. Reconhece PT e EN no mesmo passo.
 *
 * Antes só havia padrões em inglês: um usuário brasileiro escrevendo "oi",
 * "tô triste" ou "me ajuda" caía sempre no default e recebia resposta genérica
 * em inglês. Como o app é PT-BR primeiro, isso significava que o chat de
 * fallback — usado sempre que a IA está desligada OU falha — praticamente não
 * funcionava para o público principal.
 *
 * Acentos são normalizados, porque ninguém digita "está" no celular com pressa.
 */
export function detectMessageCategory(message: string, extra: string | undefined = extraNaTela()): MessageCategory {
  // Idioma extra na tela: as palavras dele primeiro; PT e EN continuam valendo.
  const c = categoriaExtra(message, extra, curta(message)) ?? categoriaPorPalavra(semNegacaoExtra(message, extra));
  // Frase longa que só ESBARROU numa palavra ("meu melhor amigo se mudou"): resposta de efeito erraria o assunto. Escuta.
  return c && SO_EM_FRASE_CURTA.has(c) && palavras(message) > 6 ? null : c;
}

/** ja/zh não usam espaço: ~3 kana ou ~1,5 ideograma valem uma palavra. */
export const palavras = (message: string) => {
  const kana = message.match(/[\u3040-\u30ff]/g)?.length ?? 0;
  const han = message.match(/[\u3400-\u9fff]/g)?.length ?? 0;
  if (!kana && !han) return message.trim().split(/\s+/).length;
  return Math.ceil(kana / 3 + han / 1.5) + (message.match(/[\p{Script=Latin}\d]+/gu)?.length ?? 0);
};

const SO_EM_FRASE_CURTA = new Set<MessageCategory>(['greeting', 'farewell', 'feeling', 'encouragement', 'compliment', 'affection', 'food', 'task']);

function categoriaPorPalavra(message: string): MessageCategory {
  const m = message
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  // Tristeza vem ANTES de tudo: quem diz "oi, tô mal" precisa de acolhimento,
  // não de um cumprimento nem do papo de status.
  if (TRISTE.test(m.replace(NAO_TRISTE, ' '))) return 'sad';
  if (m.match(/\b(hi|hey|hello|hola|sup|yo|greetings|oi|ola|opa|eai|e ai|bom dia|boa tarde|boa noite)\b/)) return 'greeting';
  if (m.match(/\b(bye|goodbye|see you|later|cya|tchau|ate mais|ate logo|falou|xau)\b/)) return 'farewell';
  if (m.match(/\b(how are|doing|feeling|feel|como voce esta|como vc ta|como ta|tudo bem|como voce ta)\b/)) return 'feeling';
  if (m.match(/\b(let's|come on|strength|vamos|bora|forca|consigo|vou conseguir)\b/)) return 'encouragement';
  if (m.match(/\b(cool|nice|awesome|great|amazing|wonderful|beautiful|cute|legal|lindo|linda|fofo|fofa|massa|maneiro|incrivel)\b/)) return 'compliment';
  if (m.match(/\b(love|adore|dear|friend|amo|adoro|te amo|amigo|amiga|querid)\b/)) return 'affection';
  if (m.match(/\b(eat|food|hungry|weak|no energy|comer|comida|fome|faminto|lanche|fraco|sem energia)\b/)) return 'food';
  if (m.match(/\b(evolve|evolution|transform|grow up|level up|next level|evolui|evoluir|evolucao|proxima forma|subir de nivel)\b/)) return 'evolution';
  if (m.match(/\b(name|called|who are you|nome|quem e voce|quem eh voce)\b/)) return 'name';
  if (m.match(/\b(task|activity|mission|goal|work|tarefa|atividade|missao|meta|afazer|trabalho|trabalhar)\b/)) return 'task';
  if (curta(m) && m.match(/\b(day|night|morning|afternoon|today|tomorrow|dia|noite|manha|tarde|hoje|amanha)\b/)) return 'time';
  if (m.match(/\b(help|support|need|hard|difficult|problem|ajuda|ajudar|socorro|dificil|problema|nao consigo)\b/)) return 'help';
  if (m.match(/\b(happy|cheerful|glad|excited|pumped|feliz|content|animad|alegre)\b/)) return 'happy';
  if (m.match(/^(yes|yeah|yep|sure|okay|ok|sim|claro|isso|aham|beleza)$/)) return 'yes';
  if (m.match(/^(no|nope|nah|nao|nem|negativo)$/)) return 'no';
  if (/[?？]$/.test(m)) return 'question';

  return null;
}
