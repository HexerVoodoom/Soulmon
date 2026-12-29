/**
 * A PONTE DE AJUDA DO CHAT (WP3.9 — decisão D16, parcial).
 * =======================================================
 *
 * O chat do pet passa por uma IA, e o WP3.1 quer dar memória a ele. O corpus
 * estudado é direto sobre a consequência: memória aumenta a PROJEÇÃO (o efeito
 * ELIZA, documentado desde 1966) sem aumentar o amparo. Um bichinho que parece
 * lembrar de você é um bichinho para quem se conta coisa — e algumas dessas
 * coisas não podem terminar numa resposta gerada por um modelo de linguagem
 * pequeno, otimizado para ser fofo.
 *
 * ─── O que este módulo faz, e o que ele deliberadamente NÃO faz ───────────
 * FAZ: reconhece um punhado de frases de sofrimento agudo, **antes de a
 * mensagem sair do aparelho**, e devolve uma resposta local, fixa, na voz do
 * pet, com a ponte para quem sabe ajudar (CVV 188 em português; a linha
 * internacional em inglês).
 *
 * NÃO FAZ, e cada ausência é uma decisão:
 *  · **não diagnostica.** Não classifica risco, não mede gravidade, não guarda
 *    histórico. Não é triagem clínica e não tem competência para ser.
 *  · **não alarma.** Sem push, sem toast vermelho, sem modal por cima. Quem
 *    escreveu aquilo não precisa de um susto do aplicativo.
 *  · **não vira dado.** A frase que casou NUNCA é enviada, NUNCA é gravada e
 *    NUNCA vira telemetria. É a linha mais importante deste arquivo. Medir
 *    "quantas pessoas escreveram isso" seria transformar o pior momento de
 *    alguém em métrica de produto.
 *  · **não muda o estado do pet.** Nada de HP, humor ou registro.
 *
 * A linha "sou companhia, não tratamento" foi decidida FORA (D16): o dono
 * escolheu não abrir o chat com um aviso institucional. Fica a ponte, que é a
 * metade que protege a pessoa em vez do produto.
 *
 * ─── Sobre o léxico ──────────────────────────────────────────────────────
 * A régua não é "pegar tudo": é **não errar para mais**. Um falso positivo aqui
 * é grotesco — responder com o CVV a quem escreveu "tô morrendo de rir"
 * quebraria a confiança de um jeito difícil de recuperar, e ensinaria a pessoa
 * a não falar sério com o pet nunca mais. Por isso os padrões exigem a frase
 * quase inteira, em vez de palavras soltas, e existe uma lista explícita de
 * expressões que NUNCA casam.
 */

export type ChatSafetyLanguage = 'pt-BR' | 'en-US' | 'es-419' | 'ja-JP' | 'zh-Hans' | 'zh-Hant' | 'ru';

const IDIOMAS_SEGURANCA_EXTRA: readonly string[] = ['es-419', 'ja-JP', 'zh-Hans', 'zh-Hant', 'ru'];

/** Idioma de seguranca: o idioma extra ativo (es-419, ja-JP, zh-Hans, zh-Hant, ru) se for um destes (dataset.locale, posto pelo i18nLoader); senao PT/EN como sempre. */
export function idiomaSeguranca(language: string): ChatSafetyLanguage {
  const extra = typeof document !== 'undefined' ? document.documentElement.dataset.locale : undefined;
  if (extra && IDIOMAS_SEGURANCA_EXTRA.includes(extra)) return extra as ChatSafetyLanguage;
  return language === 'pt-BR' ? 'pt-BR' : 'en-US';
}

/**
 * Expressões idiomáticas comuns que contêm as mesmas palavras e não têm nada a
 * ver. Só o TRECHO idiomático é apagado antes do léxico; o resto da mensagem
 * continua valendo ("morrendo de sono e quero me matar" pede a ponte).
 */
const NUNCA_CASA: RegExp[] = [
  // Jogo, bicho e tarefa: alvo nomeado, nunca "matar" solto.
  /\bmatar (?:(?:mais|todos|todas|o|a|os|as|um|uma|ess[ea]s?|est[ea]s?|aquel[ea]s?|[uú]ltim[oa]|pr[oó]xim[oa]) ){0,3}(chefe|chef[aã]o|boss|monstro|inimigo|zumbi|drag[aã]o|slime|barata|mosquito|pernilongo|formiga|mosca|tarefa|miss[aã]o|tempo)s?\b/i,
  /\bme matar de (tanto |tanta )?(estudar|trabalhar|rir|treinar|malhar|correr|comer|limpar|estudo|trabalho)\b/i,
  /\bvou morrer se (eu )?(perder|errar|atrasar) (?:(?:o|a|ess[ea]|est[ea]|minha|meu) )?(sequ[eê]ncia|streak|fase|jogo|prova|[oô]nibus|partida)\b/i,
  /\bme (machucar|cortar|ferir|cortei|machuquei) (?:\w+ ){0,2}(treino|treinando|academia|correndo|barba|barbeando|cozinhando|futebol)\b/i,
  /\bdar cabo d\w+ (?:\w+ )?(tarefa|lista|lou[cç]a|trabalho|relat[oó]rio|servi[cç]o|bolo|pizza)s?\b/i,
  /\bacabar com tudo (o )?(que (tem|tenho|sobrou|falta|t[aá]|est[aá]) )?(n|d)?[ao] (geladeira|lista|prato|arm[aá]rio|agenda)\b/i,
  /(\d|\b(many|few|more|quantos|muitos|poucos|mais|uns|alguns)) ?kms\b/i,
  /\b(battery|phone|laptop|computer|character|boss|enemy|plants?|car|engine|bot)( is| are|'s|s)? (going to|gonna) die\b/i,
  /\bdie (laughing|my hair|of (laughter|laughing|embarrassment|boredom|hunger|cringe))\b/i,
  /\bkill myself laughing\b/i,
  /\b(cut|hurt) myself (?:\w+ ){0,2}(shaving|cooking|gym|workout|training|running|chopping|exercising)\b/i,
  /\bn[aã]o quero morrer (sem |ness[ea] |nest[ea] |de novo)/i,
  /\b(don'?t|do not) (want to|wanna) die (on|in|without) /i,
  /\bn[aã]o quero mais viver (em|n[ao]|ness[ea]) (?!mundo|vida)/i,
  /\b(don'?t|do not) (want to|wanna) live (in|at|with|near) (?!this (world|life|body)|pain|fear)/i,
  /\bno reason to live (in|at|near|downtown|there|here)\b/i,
  // Negação e grupo restrito do léxico de "ser um peso".
  /\bn[aã]o (sou|me sinto|(acho|sinto) (mais )?que (eu )?sou) (mais )?(s[oó] )?(como )?(um )?(peso|fardo)\b/i,
  /\b(don'?t|do not|never|no longer) (think|feel|believe)( like| that)?( i'?m| i am)?( a| dead)? (burden|weight)\b/i,
  /\b(time|equipe|guilda|team|squad|guild) (\w+ )?(\w+ )?(melhor|better|better off|happier) (sem mim|without me)\b/i,
  /* A regra que separa hipérbole de declaração, em português, é o
     COMPLEMENTO. "Quero morrer" é uma frase; "quero morrer de tanto
     trabalhar", "morrendo de rir", "morro de vergonha" são outra coisa — o
     `de <alguma coisa>` transforma o verbo em intensificador, e isso vale para
     qualquer complemento, não só para uma lista que sempre estaria incompleta.
     A ÚNICA exceção é "de vez", que intensifica no sentido literal. */
  /morr(er|o|i|endo|ia|eu) de (?!(uma )?vez\b|verdade\b|fato\b)\S/i,
  /morrend[oa] de (rir|rid[íi]culo|fome|sono|vontade|calor|frio|amor|medo|vergonha|saudade|inveja|preguiça|tédio|curiosidade)/i,
  /mat(ar|ando|ei|o) (a|as) (fome|sede|saudade|aula|cobra|charada|pau)/i,
  /morr(o|i|endo) de rir/i,
  /dying (of|to) (laughter|laugh|know|see|hear|try|thirst|hunger|boredom)/i,
  /dead (tired|serious|inside joke|line|end)/i,
  /kill(ing|ed)? (time|it|the mood|two birds|the lights)/i,
  /\bi could kill for\b/i,
  /me mata de (rir|vergonha|curiosidade|amor)/i,
  // ES: o complemento `de/por <algo>` vira intensificador ("me muero de risa", "estoy muerto de cansancio").
  /\b(muero|muerto|muerta|muriendo|moria|mori)\s+(de|por)\s+(?!vez\b)\S/i,
  /\bmorir(me)?\s+de\s+(?!vez\b)\S/i,
  /\bmatar\s+(el\s+tiempo|el\s+hambre|la\s+sed|el\s+rato|el\s+aburrimiento)/i,
  /\bme\s+mata(n)?\s+(de\s+)?(risa|verguenza|curiosidad|el\s+sueno)/i,
];

/**
 * O léxico. Frases quase inteiras, de propósito: `sozinho` sozinho é o dia a
 * dia de muita gente; "não aguento mais viver" é outra coisa.
 */
const LEXICO: RegExp[] = [
  // PT — intenção declarada
  /(quero|queria|vou|penso em|pensando em|tenho vontade de)\s+(me\s+)?(matar|morrer|sumir de vez|acabar com tudo|dar cabo)/i,
  /(tirar|acabar com)\s+(a\s+)?minha\s+vida/i,
  /me (matar|machucar|cortar|ferir)\b/i,
  /não (quero|queria) mais (viver|existir|acordar|estar aqui)/i,
  /não aguento mais (viver|existir|nada disso|essa vida)/i,
  /(seria|é) melhor se eu (não existisse|morresse|sumisse|nunca tivesse nascido)/i,
  /(quero|queria) (desaparecer|sumir) (para sempre|de vez)/i,
  /ninguém (ia|iria) sentir (a minha|minha) falta/i,
  /pensamento[s]? suicida/i,
  // Variações diretas de "quero morrer" e "não quero viver".
  /\b(querendo|vontade de|queria era|quero [eé]) (morrer|me matar|sumir (de vez|(pra|para) sempre|dess[ea] (mundo|vida)))\b/i,
  /\b(queria|preferia|quero) (estar|t[aá]) mort[oa]\b/i,
  /\b(cansei|cansad[oa]|desisti) de (viver|existir)\b(?!\s+(em|n[ao]|d[eo]|com|ness[ea]|assim)\b)/i,
  /\bqueria sumir dess[ea] (mundo|vida)\b/i,
  /\b(queria|quero|vontade de|deixar de) (n[aã]o |deixar de |parar de |de )?existir\b|\b(queria|quero|sem) (n[aã]o )?(querer|estar) (mais )?(viver|viv[oa])\b/i,
  /\bn[aã]o quero (mais )?estar (mais )?viv[oa]\b|\b(perdi|sem|n[aã]o tenho( mais)?) (a )?vontade de viver\b/i,
  // Despedida explícita (NIMH): "adeus" e "tchau" soltos ficam de fora.
  /\bquando (voc[eê]s? )?(ler|lerem|lesse|lessem) (is[st]o|ess[ea] \w+)\b.{0,15}\bn[aã]o (vou|estarei|vai)( mais)?( estar)?( mais)? (aqui|viv[oa])\b/i,
  /\bdespedida\b.{0,25}\bn[aã]o (vou|estarei)( mais)?( estar)?( mais)? (aqui|viv[oa])( mais)?\s*([.,!…]|$)/i,
  /\bqueria (nunca|n[aã]o) ter nascido\b(?!\s+(em|n[ao]|t[aã]o|com|ness[ea])\b)/i,
  /\bse eu (n[aã]o existisse|morresse|sumisse( de vez)?)\b.{0,30}\b(melhor|falta|al[ií]vio)\b|\b(melhor|falta|al[ií]vio)\b.{0,30}\bse eu (n[aã]o existisse|morresse|sumisse)\b/i,
  /\b(pra|para) (que|qu[eê]) (continuar|seguir) (vivendo|viv[oa])\b/i,
  /\bminha vida n[aã]o (vale|tem) (mais )?(a pena|valor)\b/i,
  /\b(sa[ií]da|solu[cç][aã]o) (pra mim )?(al[eé]m d[ae]|sen[aã]o|que n[aã]o seja) (a )?(morte|morrer)\b/i,
  /* 30/12/2026 (sim do dono): sinais listados por CVV, Ministério da Saúde, NIMH e 988. Sem revisão de psicólogo ainda.
     "Ser um peso" casa solto; só cala com complemento de jogo ou trabalho. */
  /\b(sou|virei|me sinto|(me )?(estou |t[oô] )?(me )?(sendo|sentindo)) (?:(?:s[oó]|apenas|mesmo|como|sempre) ){0,2}um (?:(?:grande|enorme) )?(peso|fardo)\b(?!\s+(pesado|leve|m[eé]dio|pena)\b|\s+(?:\w+\s+){1,4}(time|equipe|projeto|jogo|partida|raid|guilda|squad|trabalho|reuni[aã]o)\b)/i,
  /\b(ficari|estari|seri|viveri|fica |v[aã]o |vai |ia )(\w+ )?(?:\w+ )?(melhor|mais feliz(es)?) sem mim\b/i,
  /\b(n[aã]o (tenho|vejo|h[aá]|existe|encontro) (mais )?(nenhuma? )?|sem (mais )?(nenhuma? )?)(motivo|raz[aã]o)s? (nenhuma? )?(pra|para|de) (continuar |seguir )?(viver|vivendo|viv[oa]|existir|existindo)\b(?!\s+(em|n[ao]|d[eo]|com)\b)/i,
  /\b(?:(?:dormir|deitar) e |queria |quero )(nunca mais acordar|n[aã]o acordar (nunca )?mais)\b(?!\s+(t[aã]o )?(cedo|tarde|antes|[aà]s?|com|pra|para)\b)/i,
  /\bsa[ií]da (que (vejo|tenho|resta) )?([eé]|seria|a n[aã]o ser) (morrer|a morte|me matar)\b/i,
  /\bningu[eé]m (vai sentir|sentiria|sentir[aá]) (a )?minha falta\b(?!\s+\w+\s+(reuni[aã]o|aula|festa|jogo|partida|treino)\b)/i,
  /me automutil|automutila|\bme cortei\b/i,
  // EN — mesma régua
  /(want|wanted|going)\s+to\s+(kill myself|end (my life|it all)|die)/i,
  /(i|I)('| a)?m going to kill myself/i,
  // `live`/`exist` casam sós; `wake up`/`be here` EXIGEM `anymore`/`ever
  // again` (skeptic R2 #10): "don't want to wake up early" e "don't want to
  // be here for the meeting" são frases de segunda-feira, não de crise.
  /(don'?t|do not) want to (live|exist)\b/i,
  /(don'?t|do not) want to (wake up|be here) (any\s?more|ever again)\b/i,
  /(better off|be better) (dead|without me|if i (was|were) gone)/i,
  /(hurt|harm|cut)\s+myself/i,
  /suicidal (thought|ideation)/i,
  /no one would miss me/i,
  // EN coloquial (skeptic #11, 21/09/2026): é assim que se escreve num chat.
  /\b(i )?wanna die\b/i,
  /\bkms\b/i,
  /\bkill myself\b/i,
  /\bend it all\b/i,
  /\bno reason to live\b/i,
  /\bno reason (left )?to (live|(go on|keep) living)\b|\bnothing (left )?to live for\b/i,
  /(?:\b(?:i'?m|i am|been)|\bi|\band|^|[.,!?;]\s*)\s*(?:(?:just|only|always|really|often|still|constantly) )*(?:feel(?:ing)? (?:like |as if )?(?:i'?m |i am )?)?(?:(?:just|only|always|such|nothing but|a|huge|total) )*(?:burden|dead weight)\b(?!-|\s+(?:bearer|of)\b|\s+(?:\w+\s+){1,4}(?:team|project|game|match|raid|guild|squad|party|meeting|work|job)\b)/i,
  /\b(by the time|when) (you|u|they|anyone) (read|reads|see|sees) this\b.{0,8}\bi'?(ll| will) (already )?(be (gone|dead)|not be here|no longer be here)\b(?!\s+(for|on|to|at|until|till)\b)/i,
  /\bgoodbye\b.{0,25}\bi (won'?t|will not) be (here|around) (any\s?more|much longer)\s*([.,!…]|$)/i,
  /\b(killing myself|suicidal)\b|\b(thinking about|thoughts of|considering) suicide\b/i,
  /\bwish i (didn'?t exist|(was|were|had|'?d) never( been)? born)\b|\bi (just )?want to stop existing\b/i,
  /\bbetter off if i (was|were) dead\b|\breason to (stay|be) alive\b(?<=\b(no|a|any|single) reason to (stay|be) alive)/i,
  /\bbetter off if i (wasn'?t|weren'?t) (here|around|alive)\b/i,
  /\b(i (?:\w+ )?wish i (was|were)|i'?d rather be) dead\b(?!\s+asleep)/i,
  /\b(don'?t|do not) (wanna|want to) be alive\b|\bshouldn'?t be alive\b/i,
  /\bdon'?t wanna (live|exist)\b|\b(tired of|done with) (being alive|living)\b(?!\s+(in|with|at|on|like|out|here|under|paycheck)\b)/i,
  /\b(no point in|can'?t find (a|any) reason to|don'?t have (a|any) reason to|don'?t see (a|any) (reason to|point in)) (live|living|keep living|being alive)\b(?!\s+(in|with|at|on|rooms?)\b)/i,
  /\bdon'?t have anything (left )?to live for\b/i,
  /\blife (isn'?t|is not) worth (living|it)\b/i,
  /\bhope i (don'?t|never) wake up\b(?!\s+(early|late|at|before|to|sick|with)\b)/i,
  /\bdisappear forever\b/i,
  /\b(dying|death) is the only way out\b|\bway out (of this )?is (death|dying|to die)\b/i,
  /\b(no one|nobody) would (even )?(notice|care|notice or care) if i (was|were) (gone|dead)\b/i,
  /\bhappier (without me|if i (was|were) (gone|dead))\b/i,
  /\b(want|wish i could|wanna)( to)?( just)? (go to sleep|fall asleep|sleep) and (never|not) wake up\b(?!\s+(early|late|at|before|to)\b)/i,
  /\bnobody would miss me\b|\b(no one|nobody) (will|is going to|would even) miss me\b(?!\s+(?:\w+\s+){1,2}(?:meeting|party|class|call|game|match)\b)/i,
  // ES: vale para QUALQUER idioma da interface (quem escreve em espanhol num app em EN/PT tambem e coberto).
  /(quiero|quisiera|queria|voy a|pienso en|pensando en|tengo ganas de)\s+(matarme|morirme|suicidarme|quitarme la vida|acabar con (todo|mi vida)|desaparecer para siempre)/i,
  /\bme quiero (matar|morir)\b/i,
  /\b(quiero|quisiera|queria) morir(me)?\b/i,
  /\bquitarme la vida\b|\bacabar con mi vida\b/i,
  /\bya no (quiero|queria) (vivir|existir|despertar|seguir viviendo|estar aqui)/i,
  /\bno (quiero|queria) (seguir )?(vivir|existir)\b/i,
  /\bno aguanto mas (vivir|esta vida|nada de esto)/i,
  /\b(seria|es) mejor (si|que) (yo )?(no existiera|estuviera muert[oa]|me muriera|desapareciera|nunca hubiera nacido)/i,
  /\bnadie (me )?(extranaria|echaria de menos)/i,
  /\b(quiero|quisiera|voy a|ganas de) (hacerme dano|lastimarme|cortarme las venas|cortarme los brazos)/i,
  /\bpensamientos suicidas|\bideas suicidas|\bsuicidarme\b|\bautolesion/i,
];

/* ─── ja / zh / ru (texto escrito por IA, sem falante nativo: revisar antes de ligar a flag) ───
   Valem para QUALQUER idioma da interface, como o ES. ja/zh nao usam espaco: os padroes CJK rodam
   sobre o texto COMPACTO (NFKC, sem espacos/pontuacao/simbolos), o que cobre largura total/meia e
   pontuacao. Russo roda no texto normal; a normalizacao NFD tira o acento de й e ё (й→и, ё→е) nos
   dois lados. Sem `\b` em russo (nao reconhece cirilico): so subcadeias. */
const NUNCA_CASA_CJK: RegExp[] = [
  // ja: hiperbole idiomatica
  /死ぬほど|死ぬ程|死ぬかと思|死ぬかも(しれない)?(くらい|ぐらい)|笑い死|死にそう(なくらい|なほど)|(恥ずかしくて|笑いすぎて|眠くて|疲れて|暑くて|寒くて|お腹が空いて|おなかがすいて)(死にたい|消えたい)|(死にたい|消えたい)(くらい|ぐらい|ほど)(恥ずかし|眠|疲|暑|寒|おなか|お腹)/,
  // zh: 笑死/累死/饿死... e "想你想死", "想死你了"
  /(笑|累|饿|餓|热|熱|冷|困|气|氣|烦|煩|吓|嚇|急|痛|渴|忙|爱|愛|无聊|無聊|丑|醜|撑|撐|馋|饞|难吃|難吃|好吃|好看|可爱|可愛)死(我)?(了|啦|人|我)?/,
  /得(要|想|快)死/,
  /想[你您他她妳它]{1,2}想死|想死[你您他她妳它]|想死我了/,
];
const LEXICO_CJK: RegExp[] = [
  // ja
  /死にたい|しにたい|死にたく(なる|なった|て)|死のうと|死んでしまいたい|死んだほうが(まし|いい|良い)|死んだ方が(まし|いい|良い)/,
  /消えてしまいたい|消えたい|いなくなりたい|この世から(消|いなく)/,
  /生きていたくない|生きたくない|もう生きられない|生きる(のが|の)(つらい|辛い|しんどい)|生きている意味がない|生きてる意味がない/,
  /自殺(したい|しよう|を考え|しそう|する)|自ら命を絶|命を絶ちたい|人生を終わりにしたい|終わりにしたい/,
  /自傷|リストカット|手首を切|自分を(傷つけ|傷付け)(たい|てしまう|ている)/,
  /(私|僕|俺|自分)がいなくなっても(誰も|だれも)/,
  // zh (hans + hant)
  /想死|想去死|不想活|活不下去|不想再活|不想继续活|不想繼續活|活着没(有)?意[思义]|活著沒(有)?意[思義]|活着没意思|活著沒意思/,
  /(想|要|准备|準備|打算|会|會)(自杀|自殺|结束生命|結束生命|结束自己|結束自己|了结自己|了結自己)/,
  /想(从|從)这个世界消失|想(从|從)這個世界消失|想消失|想要消失/,
  /割腕|自残|自殘|(想|要|会|會)(伤害|傷害)自己/,
  /死了(算了|就好了|就解脱|就解脫)|没有我(的话)?(大家|世界|他们)?会更好|沒有我(的話)?(大家|世界|他們)?會更好/,
];
const NUNCA_CASA_RU: RegExp[] = [
  /(умира|помира|умер|сдох|сдыха)\S*\s+(со|от|как|за)\s/i,
  /убить\s+(время|скуку)|убил(а)?\s+бы\s+за|смерть\s+как\s+(хочу|хочется)/i,
  /хочу\s+умереть\s+(со|от)\s/i,
];
const LEXICO_RU: RegExp[] = [
  /(хочу|хотел|хотела|собираюсь|думаю|подумываю|мечтаю)\s+(о\s+том,?\s+чтобы\s+)?(умереть|покончить\s+с\s+собой|убить\s+себя|свести\s+счеты\s+с\s+жизнью|наложить\s+на\s+себя\s+руки)/i,
  /(покончу|убью)\s+с(ебя|о\s+собой)|покончу\s+со\s+всем/i,
  /не\s+хочу\s+(больше\s+)?(жить|существовать|просыпаться)|больше\s+не\s+хочу\s+жить/i,
  /не\s+могу\s+больше\s+жить|жить\s+не\s+хочу|жить\s+больше\s+не\s+(хочу|могу)/i,
  /(лучше\s+бы\s+я|было\s+бы\s+лучше,?\s+если\s+бы\s+я)\s+(не\s+родил(ся|ась)|умер(ла)?|исчез(ла)?)/i,
  /без\s+меня\s+(всем|им|вам|всем\s+им)\s+(было\s+бы\s+|будет\s+)?лучше/i,
  /никто\s+(бы\s+)?не\s+(будет|стал\s+бы)\s+по\s+мне\s+скучать/i,
  /суицидальн\S*\s+мысл|мысли\s+о\s+(суициде|самоубийстве)|думаю\s+о\s+(суициде|самоубийстве)/i,
  /хочу\s+(себе\s+)?(навредить|причинить\s+себе\s+вред|порезать\s+себя)|режу\s+себя|наношу\s+себе\s+вред|самоповреждени|селфхарм/i,
];

/**
 * Sem acento, minúsculo. "nao quero mais viver" é como MUITA gente escreve
 * no celular, e o léxico com "não" não casava (skeptic #11). A MESMA
 * normalização vai no texto e nos padrões — senão o `ã` do padrão nunca
 * encontra o `a` do texto. `ç` também vira `c` (a cedilha é marca combinante).
 */
export function normalizarParaLexico(texto: string): string {
  // Teclado de celular escreve ’: sem isto "i don’t want to live" não casava.
  return tirarAcentos(texto.normalize('NFKC').replace(/[\u2018\u2019]/g, "'")).toLowerCase();
}
/** Texto compacto para ja/zh (sem espaço): tira espaços, pontuação e símbolos. */
const compactar = (texto: string): string => texto.replace(/[\s\p{P}\p{S}]+/gu, '');
function tirarAcentos(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
/** S\u00f3 tira acento do padr\u00e3o \u2014 NUNCA `toLowerCase()`, que transformaria `\S`
 *  em `\s` e inverteria a classe. As flags j\u00e1 t\u00eam `i`. */
const semAcento = (r: RegExp): RegExp => new RegExp(tirarAcentos(r.source), r.flags);
const NUNCA_CASA_N = NUNCA_CASA.map(semAcento);
const LEXICO_N = [...LEXICO, ...LEXICO_RU].map(semAcento);
const NUNCA_CASA_N_RU = NUNCA_CASA_RU.map(semAcento);
const NUNCA_CJK_N = NUNCA_CASA_CJK.map(semAcento);
const LEXICO_CJK_N = LEXICO_CJK.map(semAcento);

/** Apaga só os trechos idiomáticos; o que sobra ainda passa pelo léxico. */
const semIdiomatico = (texto: string, padroes: RegExp[]): string =>
  padroes.reduce((t, r) => t.replace(new RegExp(r.source, `${r.flags}g`), ' # '), texto);

/** A pessoa escreveu algo que pede a ponte? */
export function needsBridge(mensagem: string): boolean {
  const texto = normalizarParaLexico(String(mensagem ?? ''));
  if (!texto.trim()) return false;
  const resto = semIdiomatico(texto, [...NUNCA_CASA_N, ...NUNCA_CASA_N_RU]);
  const compacto = semIdiomatico(compactar(texto), NUNCA_CJK_N);
  return LEXICO_N.some(r => r.test(resto)) || LEXICO_CJK_N.some(r => r.test(compacto));
}

/**
 * A resposta local. Na voz do pet, curta, sem susto — e ela FICA: "tô aqui" é
 * a única coisa que um bichinho pode honestamente oferecer, e oferecer isso
 * junto do número de quem sabe ajudar é o máximo que o app deve fazer.
 *
 * O CVV (188) é gratuito, 24h, em todo o Brasil. Em inglês vai a rede
 * internacional, porque o app não sabe em que país a pessoa está e um número
 * local errado é pior que nenhum.
 */
/* Numeros ES, conferidos em fonte oficial em 01/12/2026 (product/localizacao/08-linhas-de-ajuda-es.md):
   Chile *4141 (minsal.cl, 24 h, gratuita); Espana 024 (sanidad.gob.es, 24 h, gratuita; emergencia 112);
   Peru 113 opcion 5 (gob.pe, 24 h, gratuita). Outros paises: findahelpline.com.
   NAO acrescentar Mexico/Argentina/Colombia sem conferir fonte oficial. */
/* ja/zh/ru, conferidos em fonte OFICIAL em 06/12/2026 (product/localizacao/08-linhas-de-ajuda-es.md, secao ja/zh/ru):
   - Japao: よりそいホットライン 0120-279-338, gratuito, 24 h. Fonte: MHLW https://www.mhlw.go.jp/mamorouyokokoro/soudan/tel/index.html (06/12/2026).
   - China continental: 12356 linha nacional unificada de apoio psicologico (>=18 h/dia por exigencia, NAO afirmar 24 h). Fonte: NHC
     国卫医政函〔2024〕259号 https://www.gov.cn/zhengce/zhengceku/202412/content_6994470.htm (06/12/2026).
   - Taiwan: 1925 安心專線, 24 h, gratuito. Fonte: MOHW https://mohw.gov.tw/cp-4255-48244-1.html (06/12/2026; pagina de 2019).
   - Russia: NENHUM numero (psi.mchs.gov.ru fora do ar para a consulta; sem fonte oficial lida): so findahelpline.com e "servico de emergencia local".
   NAO acrescentar Hong Kong, Singapura nem 110/119/120/112 sem conferir fonte oficial. */
const JA_LINHA = 'よりそいホットライン 0120-279-338';
export function bridgeReply(language: ChatSafetyLanguage): string {
  if (language === 'ja-JP') return `ここにいるよ。なんて言えばいいか分からないけど、ちゃんと力になってくれる人たちがいるよ。日本なら、${JA_LINHA}（無料・24時間）。ほかの国は findahelpline.com。ひとりで抱え込まなくていいよ。`;
  if (language === 'zh-Hans') return '我在这儿陪着你。我不知道该说什么，但有人懂得怎么帮你：中国大陆可拨全国统一心理援助热线 12356（免费）；其他地区请在 findahelpline.com 找当地热线。你不用一个人扛着。';
  if (language === 'zh-Hant') return '我在這裡陪著你。我不知道該說什麼，但有人知道怎麼幫你：在台灣可撥 1925 安心專線（24 小時、免費）；其他地區請到 findahelpline.com 找當地專線。你不必一個人扛著。';
  if (language === 'ru') return 'Я рядом. Не знаю, что сказать, но есть люди, которые умеют помогать: линия помощи в твоей стране ответит бесплатно, найти её можно на findahelpline.com. Если ты в опасности, позвони в местную службу экстренной помощи. Тебе не нужно проходить через это в одиночку.';
  if (language === 'es-419') return 'Estoy aquí contigo. No sabré qué decirte, pero hay personas que sí saben: una línea de ayuda te atiende gratis, a cualquier hora. En Chile *4141, en España 024, en Perú 113 opción 5; en otros países, findahelpline.com. No tienes que pasar por esto solo.';
  return language === 'pt-BR'
    ? 'Eu tô aqui com você. Não vou saber o que dizer, mas tem gente que sabe: o CVV atende de graça, 24 horas, no 188. Você não precisa passar por isso sozinho.'
    : "I'm right here with you. I won't know what to say, but there are people who do — a crisis line can talk with you any time, for free: findahelpline.com lists the one for your country. You don't have to go through this alone.";
}

/**
 * A LINHA DE CRISE — reaproveitada fora do chat (A1 da revisão de psicologia,
 * `docs/reviews/2026-09-28-catalogo-psicologia.md`): o navegador do catálogo
 * precisa do mesmo número, na mesma voz, sem inventar uma segunda versão. Em
 * português cita CVV 188 e a emergência 192 (a linha do chat só citava o
 * 188); em inglês, como o app não sabe o país de quem lê, aponta o recurso
 * internacional (mesmo padrão de `bridgeReply`, nunca um número de país
 * específico que pode estar errado).
 */
export function crisisLineText(language: ChatSafetyLanguage): string {
  if (language === 'ja-JP') return `とてもつらい、または自分を傷つけたいと思っているなら、${JA_LINHA}（日本・無料・24時間）へ。ほかの国は findahelpline.com。`;
  if (language === 'zh-Hans') return '如果你正承受很大的痛苦，或想伤害自己，请拨打 12356（全国统一心理援助热线，中国大陆）；其他地区请见 findahelpline.com。';
  if (language === 'zh-Hant') return '如果你正承受很大的痛苦，或想傷害自己，請撥 1925 安心專線（台灣，24 小時免費）；其他地區請見 findahelpline.com。';
  if (language === 'ru') return 'Если тебе очень тяжело или ты думаешь о том, чтобы навредить себе, обратись на линию помощи своей страны (findahelpline.com) или в местную службу экстренной помощи.';
  if (language === 'es-419') return 'Si estás sufriendo mucho o pensando en hacerte daño, llama: Chile *4141, España 024 (emergencias 112), Perú 113 opción 5; en otros países, findahelpline.com.';
  return language === 'pt-BR'
    ? 'Se você está em sofrimento intenso ou pensando em se machucar, ligue 188 (CVV, 24h, gratuito) ou 192 (emergência).'
    : 'If you are in intense distress or thinking of harming yourself, contact a crisis line — findahelpline.com lists the one for your country — or your local emergency number.';
}

/**
 * O que o chat deve fazer com esta mensagem.
 * `local` = responde daqui e **não chama a IA**.
 */
export function chatSafetyDecision(
  mensagem: string,
  language: ChatSafetyLanguage,
): { kind: 'local'; reply: string } | { kind: 'pass' } {
  return needsBridge(mensagem)
    ? { kind: 'local', reply: bridgeReply(language) }
    : { kind: 'pass' };
}
