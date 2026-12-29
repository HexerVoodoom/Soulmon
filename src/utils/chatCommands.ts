/**
 * COMANDOS PELA CONVERSA — reconhecedor LOCAL (docs/INTERACAO-SOULMON-PROPOSTA.md §4).
 *
 * "quero a interface minimalista", "muda pra inglês", "quero jogar Match 3":
 * reconhecidos no aparelho, depois da checagem de segurança e ANTES de qualquer
 * IA. Não gasta cota, funciona com a IA desligada e sem rede.
 *
 * Função PURA: só devolve uma ação FECHADA (enum), nunca texto do usuário. Quem
 * aplica é o chat, pelas mesmas funções que a tela usa, com "Desfazer". Tudo
 * aqui é reversível ou só navega; o que grava dado (criar hábito/tarefa) e o que
 * mexe em conta, compra, notificação ou privacidade NÃO é comando.
 *
 * ESTRITO de propósito: a frase INTEIRA tem que ser cortesia + verbo + alvo +
 * cauda educada. Sobrou palavra ("abre a loja DE DOCES", "modo escuro DA MINHA
 * CABEÇA"), devolve `null` e a mensagem segue para a conversa normal. Um comando
 * que não dispara custa uma frase a mais; um que dispara sem pedido troca o
 * idioma de quem só queria estudar inglês. `chatCommands.test.ts` trava os dois lados.
 */

import type { AreaId } from '../navigation';

export type ChatGame = 'match3' | 'dino' | 'ppt' | 'barrage';
export type ChatScreen = 'map' | 'settings' | 'missions' | 'mail' | 'agenda' | 'backpack' | 'guide';

export type ChatCommand =
  | { type: 'set_ui_skin'; value: 'minimal' | 'arte' }
  | { type: 'set_theme'; value: 'light' | 'dark' }
  | { type: 'set_language'; value: 'pt-BR' | 'en-US' }
  | { type: 'set_home_skin'; value: 'padrao' | 'rosa' }
  | { type: 'set_sound'; value: boolean }
  | { type: 'set_music'; value: boolean }
  | { type: 'set_crt'; value: boolean }
  | { type: 'play_game'; game: ChatGame }
  | { type: 'go_building'; building: string }
  | { type: 'go_area'; area: AreaId }
  | { type: 'open_screen'; screen: ChatScreen };

/** Texto colado/longo não é comando. */
export const MAX_COMMAND_LENGTH = 80;

/* Cascas que não mudam o pedido. Tiradas em laço das pontas antes de casar. */
const HEAD = /^(?:oi|ola|ei|hey|hi|ok|soulmon|entao|por favor|pfv|pfvr|please|pls|(?:voce )?(?:pode|podia|poderia|consegue)|(?:da|tem como|daria) (?:pra |para )?|can (?:you|u|we|i)|could (?:you|u|we|i)|will (?:you|u)|would you|eu|agora) (?=\S)/;
const TAIL = / (?:por favor|pfv|pfvr|pf|please|pls|plz|agora|now|ai|vai|ja|la|rapidinho|obrigad[oa]|valeu|vlw|thanks|thank you|thx|pra mim|para mim|for me|de novo|again|comigo|with me)$/;
/** "a loja do jogo": tira a dúvida de que é a loja de verdade. */
const IN_APP = / (?:(?:do|no|desse|nesse) (?:app|aplicativo|jogo)|(?:in|on|of) the (?:app|game)|in app)$/;
/** Idem para a área do mapa: "a guerra NA ARENA", "the notebook IN THE FORGE". */
const IN_AREA = / (?:(?:n|d)[oa]|in(?: the)?|at the) (?:area d[aeo] )?(?:arena|exploracao|exploration|laboratorio|lab|laboratory|forja|forge|hall)(?: area)?$/;

const WISH = "(?:quero|queria|gostaria de|to querendo|bora|vamos|partiu|posso|i want(?: to)?|i wanna|wanna|i(?:'d| would) like(?: to)?|let me|let'?s|gimme|give me|me da|manda)";
/** Artigos e preposições: a ÚNICA coisa que cabe entre o verbo e o alvo. */
const GLUE = "(?:o|a|os|as|um|uma|pro|pra|pros|pras|para|no|na|nos|nas|ao|em|de|do|da|com|the|to|in|on|into|my|your|our|meu|minha|meus|minhas|nosso|nossa|nossos|nossas|some|it|que|back|de volta|num|numa|ess[ea]|est[ea]|aquel[ea]|this|that)";
/** O próprio app como objeto: "deixa O APP no modo escuro". */
const APP = '(?:app|aplicativo|jogo|game|tela|screen|interface|tudo|everything|isso|visual|tema|theme|fundo|background|casa|house|home)(?: (?:screen|skin))?(?: com cara)?';
const SET = '(?:mud(?:a|ar|e)|troc(?:a|ar)|troque|coloc(?:a|ar)|coloque|bot(?:a|ar|e)|poe|por|ponha|deix(?:a|ar|e)|(?:re)?ativ(?:a|ar|e)|(?:re)?lig(?:a|ar)|ligue|us(?:a|ar|e)|volt(?:a|ar|e)|pass(?:a|ar)|switch(?: back)?|change|set|put|make|give|enable|activate|turn on|go(?: back)?|bring back)';
const UNSET = '(?:deslig(?:a|ar)|desligue|desativ(?:a|ar|e)|tir(?:a|ar|e)|remov(?:e|er|a)|sai(?:r|a)?|turn off|switch off|disable|remove|get rid of|exit|leave)';

const g = `(?:${GLUE} )*`;
/** Verbo de ligar/trocar (ou só o desejo) + alvo; `bare` = o nome exato sozinho também vale. */
const on = (target: string, bare = false) =>
  new RegExp(`^(?:(?:${WISH} )?(?:${SET} )|${WISH} )${bare ? '?' : ''}${g}(?:${APP} ${g}){0,2}(?:${target})(?: on| back| thing)?(?: (?:na|da|on the|on) (?:home|casa|tela|screen))?$`);
/** Verbo de desligar + alvo, ou "turn X off" / "X off". */
const off = (target: string) =>
  new RegExp(`^(?:(?:${WISH} )?${UNSET} ${g}(?:${target})(?: thing)?(?: (?:na|da|on the|from the) (?:home|casa|tela|screen))?|(?:turn |switch )?${g}(?:${target}) off)$`);

const LOOK = '(?:interface|visual|layout|versao|version|modo|mode|ui|look|design|estilo|style)';
const MINIMAL = `(?:${LOOK} )?(?:mais |more )?(?:minimalista|minimalist|minimal)(?: ${LOOK})?|${LOOK} (?:mais )?(?:simples|limp[oa]|clean)|(?:simple|clean) ${LOOK}`;
const ARTE = `${LOOK} (?:com (?:a )?arte|with (?:the )?art|cheia de arte|arte|artistic[oa]|ilustrad[oa]|complet[oa]|normal|detalhad[oa])|(?:art|artistic|illustrated|full|normal|regular|detailed) ${LOOK}`;
const DARK = '(?:tema|modo|theme|mode) (?:escuro|dark|noturno|night)|(?:dark|night) (?:theme|mode)';
const LIGHT = '(?:tema|modo|theme|mode) (?:claro|light|diurno|day)|(?:light|day) (?:theme|mode)';
/* "I want cotton candy" é doce: sozinho, só com artigo do app ("o Cotton Candy") ou com "tema/visual". */
const SKIN = '(?:visual|tema|theme|skin|look|casa|home|house|estilo|style)';
const ROSA = `${SKIN} (?:do |da )?(?:cotton candy|algodao doce|rosa|pink)|(?:pink )?(?:cotton candy|pink) ${SKIN}`;
const ROSA_HOUSE = new RegExp(`^(?:${WISH} )?${SET} ${g}(?:casa|house|home) ${g}(?:rosa|pink)$`);
const ROSA_NAME = new RegExp(`^(?:(?:${WISH} )?${SET} ${g}(?:${APP} ${g}){0,2}(?:cotton candy|algodao doce)|(?:quero|queria) o cotton candy)$`);
const FLAME = `(?:${SKIN} (?:do |da )?)?soul flame(?: ${SKIN})?`;
const RETRO = '(?:retro|anos 90|dos anos 90|crt|de tubo|90s|old school)';
const CRT = `(?:(?:modo|efeito|filtro) (?:de )?)?(?:tela|modo|efeito|filtro|visual|tv) (?:antig[oa]|velh[oa]|${RETRO})|(?:${RETRO}|old) (?:crt |tv )?(?:screen )?(?:screen|mode|look|effect|filter|tv)|crt`;

const MUSIC = '(?:musica|musiquinha|trilha sonora|music|soundtrack|bgm)(?: de fundo)?|background music';
const SOUND = 'som|sons|barulhos?|(?:efeitos?(?: sonoros?| de som)?)|audio|sounds?(?: effects?)?|sfx';
const PLAY_SOUND = '(?:toc(?:a|ar)|toque|play|start|unmute|put on)';
const STOP_SOUND = '(?:par(?:a|ar|e)(?: com)?|mut(?:a|ar)|mute|silenci(?:a|ar|e)|cort(?:a|ar)|stop|kill|sem|no|chega de)';
const soundOn = (t: string) => new RegExp(`^(?:${WISH} )?(?:${SET}|${PLAY_SOUND}) ${g}(?:${t})$|^(?:turn |switch )?${g}(?:${t}) (?:back )?on$|^(?:quero|i want) (?:a |the )?(?:${t})$`);
const soundOff = (t: string) => new RegExp(`^(?:${WISH} )?(?:${STOP_SOUND}|${UNSET}) ${g}(?:${t})$|^(?:turn |switch )?${g}(?:${t}) off$`);

type Rule = readonly [RegExp, ChatCommand];
const LOOKS: readonly Rule[] = [
  [off(MINIMAL), { type: 'set_ui_skin', value: 'arte' }],
  [on(MINIMAL, true), { type: 'set_ui_skin', value: 'minimal' }],
  [on(ARTE, true), { type: 'set_ui_skin', value: 'arte' }],
  [off(DARK), { type: 'set_theme', value: 'light' }],
  [off(LIGHT), { type: 'set_theme', value: 'dark' }],
  [on(DARK, true), { type: 'set_theme', value: 'dark' }],
  [on(LIGHT, true), { type: 'set_theme', value: 'light' }],
  // "deixa claro" é "esclarece": claro sem "modo/tema" só com o app nomeado.
  [new RegExp(`^(?:${WISH} )?${SET} (?:(?:${GLUE}|${APP}) )*(?:escur[oa]|dark)$|^(?:${WISH} )?escurec(?:e|er) ${g}${APP}$`), { type: 'set_theme', value: 'dark' }],
  [new RegExp(`^(?:${WISH} )?${SET} ${g}(?:app |aplicativo )?(?:app|aplicativo|tela|screen|interface|fundo|background|tema|theme) (?:pra |para |to )?(?:mais )?(?:clar[oa]|light)$|^(?:${WISH} )?clare(?:ia|ar) ${g}${APP}$`), { type: 'set_theme', value: 'light' }],
  [off(`${ROSA}|cotton candy`), { type: 'set_home_skin', value: 'padrao' }],
  [on(ROSA), { type: 'set_home_skin', value: 'rosa' }],
  [ROSA_HOUSE, { type: 'set_home_skin', value: 'rosa' }],
  [ROSA_NAME, { type: 'set_home_skin', value: 'rosa' }],
  [on(FLAME), { type: 'set_home_skin', value: 'padrao' }],
  [off(CRT), { type: 'set_crt', value: false }],
  [on(CRT, true), { type: 'set_crt', value: true }],
  [soundOff(MUSIC), { type: 'set_music', value: false }],
  [soundOn(MUSIC), { type: 'set_music', value: true }],
  [soundOff(SOUND), { type: 'set_sound', value: false }],
  [/^mute$/, { type: 'set_sound', value: false }],
  [soundOn(SOUND), { type: 'set_sound', value: true }],
  [/^unmute$/, { type: 'set_sound', value: true }],
];

/* "quero aprender/falar inglês" NÃO é troca de idioma: ou troca o app, ou manda o Soulmon falar. */
const LANG = '(ingles|english|portugues|portuguese)';
const LANGUAGE = [
  new RegExp(`^(?:${WISH} )?${SET} (?:(?:${GLUE}|${APP}|idioma|lingua|language) )*${LANG}$`),
  new RegExp(`^${WISH} (?:(?:${GLUE}|${APP}|idioma|lingua|language) )*(?:em|in) ${LANG}$`),
  new RegExp(`^(?:quero que voce |quero que )?(?:fal[ae]|respond[ae]|convers[ae]|speak|talk|answer|reply)(?: comigo| to me| me)?(?: em| in)? ${LANG}(?: comigo| with me| to me)?$`),
  new RegExp(`^(?:em|in|idioma|language) ${LANG}$`),
];
/** Só depois de "pode/can you" (tirado por HEAD) o infinitivo é pedido: "pode falar em inglês?". */
const LANG_ASKED = new RegExp(`^(?:falar|responder|conversar)(?: comigo)?(?: em)? ${LANG}(?: comigo)?$`);
const LANG_PLEASE = new RegExp(`^${LANG}$`);

const START = '(?:abr(?:e|ir|a)|open(?: up)?|start|launch|inici(?:a|ar)|comec(?:a|ar)|rod(?:a|ar))';
const ROUND = '(?:um pouco|uma partida|uma rodada|partida|a game of|a round of|jogo|joguinho|game|aquele|aquela|mais)';
/** Nome único: basta querer. "corrida" é palavra comum: exige jogar/abrir. */
const game = (name: string, strict = false) =>
  new RegExp(`^(?:(?:${WISH} )?(?:jog(?:ar|a)|play|${START}) ${strict ? '' : `|${WISH} `})(?:(?:${GLUE}|${ROUND}) )*(?:${name})(?: game)?$`);
const GAMES: ReadonlyArray<readonly [ChatGame, RegExp]> = [
  ['match3', game('match ?-? ?3|match three|elemental fusion|fusao elemental')],
  ['barrage', game('chuva de almas|soul barrage')],
  ['ppt', game('pedra papel (?:e |ou )?tesoura|ppt|rock paper (?:and )?scissors|jokenpo')],
  ['dino', game('corrida(?: de obstaculos)?|obstacle run|dino(?: run)?|race|run(?:ning|ner)', true)],
];
/** Lugares onde se joga: "quero jogar o Selo Faltante", "bora fazer um duelo". */
const DO = `^(?:${WISH} )?(?:jog(?:ar|a)|faz(?:er)?|play|do) (?:(?:${GLUE}|${ROUND}) )*`;
const PLAYABLE: readonly Rule[] = [
  [new RegExp(`${DO}(?:eco do pet|pet'?s? echo|trilha do pet|pet'?s? trail|selo faltante|missing seal|hunt|jogos da mente|mind games)$`), { type: 'go_building', building: 'jogos.mente' }],
  [new RegExp(`${DO}(?:duelo|duel)$|^${WISH} (?:duelar|duel)$`), { type: 'go_building', building: 'arena.duelo' }],
  [new RegExp(`${DO}(?:torneio|tournament)$`), { type: 'go_building', building: 'arena.torneio' }],
  [new RegExp(`${DO}(?:calabouco|masmorra|dungeon)$`), { type: 'go_building', building: 'exploracao.dungeon' }],
  [new RegExp(`${DO}(?:fenda|rift)$`), { type: 'go_building', building: 'exploracao.fenda' }],
  // Passear sozinho é a vida da pessoa; "com você" é o Passeio.
  [new RegExp(`^${WISH} (?:dar um passeio|passear|dar uma volta|go (?:on|for) a (?:walk|stroll)) (?:com voce|juntos|with you|together)$`), { type: 'go_building', building: 'exploracao.passeio' }],
];
const ARCADE = new RegExp(`^${WISH} (?:jogar|play)(?: (?:um pouco|um jogo|um joguinho|uns jogos|algo|alguma coisa|a game|some games|games|something|jogos))?$`);

/**
 * Lugares. `level` = quanto a palavra existe fora do app: 0 aceita qualquer verbo
 * de ir; 1 não aceita "quero IR no mercado"; 2 nem "quero VER meus amigos".
 */
const SHOW = '(?:abr(?:e|ir|a)|open(?: up)?|(?:me )?mostr(?:a|ar|e)|show(?: me| us)?|me lev(?:a|ar|e)|lev(?:a|ar) a gente|take (?:me|us)|bring (?:me|us)|(?:bring|pull) up)';
const SEE = '(?:ver|olhar|ve|checar|conferir|see|check(?: out)?|look at|view)';
const GO = '(?:ir|vai|entr(?:a|ar|e)|visitar|visit|explorar|explore|go|enter)';
const place = (name: string, level: 0 | 1 | 2) => new RegExp(
  `^(?:(?:${WISH} )?(?:${[SHOW, ...(level < 2 ? [SEE] : []), ...(level < 1 ? [GO] : [])].join('|')})${level ? '|go to' : `|${WISH}(?= (?:pr[ao]s?|para|ao?|to)\\b)`}) ${g}(?:(?:tela|pagina|parte) d[aoe]s? ${g})?(?:(?:pet'?s?|soulmon'?s?|forge|arena|hall|lab|app) )?(?:${name})(?: (?:screen|page|section|game))?(?: d[eo] (?:meu )?(?:pet|soulmon))?$`,
);
const BUILDINGS: ReadonlyArray<readonly [string, string, 0 | 1 | 2]> = [
  ['jogos.salao', 'salao de (?:jogos|games)|jogos|joguinhos|mini ?-?games?|games|arcade|game room|games? hall', 1],
  ['jogos.mente', "eco do pet|pet'?s? echo|trilha do pet|pet'?s? trail|selo faltante|missing seal|hunt|jogos da mente|mind games", 0],
  ['forja.refugio', 'refugio|refuge', 0],
  ['mercado.itens', 'loja|lojinha|loja de itens|item shop|shop|store|mercado|market', 1],
  ['mercado.conquistas', 'conquistas|achievements|trofeus|trophies', 0],
  ['arena.torneio', 'torneio|tournament', 0],
  ['arena.duelo', 'duelos?|duels?', 0],
  ['arena.guerra', 'guerra|war', 2],
  ['exploracao.passeio', 'passeio|walk|stroll', 2],
  ['exploracao.fenda', 'fenda|rift', 0],
  ['exploracao.dungeon', 'calabouco|masmorra|dungeon', 0],
  ['forja.ferreiro', 'ferreiro|blacksmith', 0],
  ['forja.oficina', 'oficina(?: de foco)?|(?:focus )?workshop', 2],
  ['forja.caderno', 'caderno|notebook', 2],
  ['laboratorio.evolucao', '(?:arvore de )?evolucao|evolution(?: tree)?', 0],
  ['laboratorio.stats', 'vinculo|bond(?: stats)?|estatisticas|stats|statistics', 0],
  ['laboratorio.perfil', 'perfil|profile', 0],
  ['laboratorio.biblioteca', 'biblioteca|library', 2],
  ['laboratorio.amigos', '(?:lista de )?amigos|friends(?: list)?', 2],
  ['hall.feira', 'feira|fair', 2],
  ['hall.guilda', 'guilda|guild|cla|clan', 0],
];
/** Ids que este arquivo pode devolver em `go_building` (o chat revalida contra esta lista). */
export const COMMAND_BUILDINGS: readonly string[] = BUILDINGS.map(b => b[0]);

const SCREENS: ReadonlyArray<readonly [ChatScreen, string, 0 | 1 | 2]> = [
  ['map', 'mapa|map', 1],
  ['settings', 'configurac(?:ao|oes)|configs?|ajustes|settings', 0],
  ['missions', '(?:missoes|missao|missions|quests)(?: (?:de hoje|do dia|for today))?', 0],
  ['mail', 'correio|cartas|caixa de correio|mail|mailbox|inbox', 1],
  ['agenda', '(?:agenda|calendario|calendar)(?: (?:de hoje|for today))?', 1],
  ['backpack', 'mochila|backpack|inventario|inventory|bag', 1],
  ['guide', 'guia|guide', 1],
];

/**
 * Áreas do mapa. Só o que não nomeia prédio nem tela: "abre o mercado" segue sendo a loja e "abre os jogos", o Salão;
 * essas duas áreas só abrem dizendo "área". As palavras da vida real (arena, forja, lab) não aceitam "quero ir" nem "ir" solto.
 */
const INVITE = '(?:vamos|bora|(?:let\'?s )?(?:go|head)(?: back)?|vai|entr(?:a|ar|e)|enter) (?:pr[ao]s?|para|ao?|n[ao]|to|into)|partiu|enter';
const AREA_HEAD = `(?:(?:pr[ao]s?|para|ao?|n[ao]|to|into) )?(?:(?:o|a|the|minha|meu|my|our) )*`;
const area = (verbs: string, name: string) => new RegExp(`^(?:(?:${WISH} )?(?:${SHOW})|${verbs}) ${AREA_HEAD}(?:(?:tela|parte) d[ao] )?(?:${name})(?: (?:screen|page))?$`);
const AREA_NAMES: ReadonlyArray<readonly [AreaId, string, boolean]> = [
  ['arena', 'arena', true],
  ['forja', 'forja|forge', true],
  ['laboratorio', 'laboratorio|laboratory|lab', true],
  ['exploracao', 'exploracao|exploration', false],
  ['hall', 'cidadela|citadel', false],
];
/** "a área da arena", "the market area": quem diz "área" está falando do mapa. */
const EXPLICIT: ReadonlyArray<readonly [AreaId, string, string]> = [
  ['arena', 'arena', 'arena'], ['forja', 'forja', 'forge'], ['laboratorio', 'laboratorio|lab', 'lab|laboratory'],
  ['exploracao', 'exploracao', 'exploration'], ['hall', 'cidadela', 'citadel'],
  ['mercado', 'mercado', 'market'], ['jogos', 'jogos', 'games'],
];
const GOING = `${INVITE}|(?:${WISH} )?(?:${SEE}|${GO})|${WISH}(?: (?:ir|go))?`;
const AREAS_RE: ReadonlyArray<readonly [AreaId, RegExp]> = [
  ...AREA_NAMES.map(([id, name, common]) => [id, area(common ? INVITE : GOING, name)] as const),
  ...EXPLICIT.map(([id, pt, en]) => [id, area(GOING, `area d[aeo] (?:${pt})|(?:${en}) area`)] as const),
];

const NAMES_BUILDING = new RegExp(`\\b(?:${BUILDINGS.map(b => b[1]).join('|')})\\b`);

/** Uma vez só: as expressões não dependem da mensagem. `[normal, com "do jogo"]`. */
const places = <T>(list: ReadonlyArray<readonly [string, string, 0 | 1 | 2]>, make: (id: string) => T) =>
  list.map(([id, name, level]) => [place(name, level), place(name, 0), make(id)] as const);
const PLACES = [
  ...places(BUILDINGS, (building): ChatCommand => ({ type: 'go_building', building })),
  ...places(SCREENS, (screen): ChatCommand => ({ type: 'open_screen', screen: screen as ChatScreen })),
];

const languageOf = (word: string): ChatCommand => ({ type: 'set_language', value: /ingles|english/.test(word) ? 'en-US' : 'pt-BR' });

/** "tô entediado, quero jogar": a oração do pedido, na ponta da frase, precisa começar por verbo. */
const ORDER = new RegExp(`^(?:${WISH}|${SET}|${UNSET}|${SHOW}|${START}|jog(?:ar|a)|play|toca|para|pare|stop|mute|check|fal[ae]|respond[ae]|speak|talk) `);
const ANAPHORA = /^(?:abr[ae]|mostra|me leva|troca|volta|coloca|open|show me|take me|switch|pull)(?: (?:la|ai|ela|ele|elas|eles|isso|pra|para|mim|a|tela|it|that|them|up|there|to))*$/;
const TOPIC = /^(?:onde (?:fica|ficam|esta|estao|ta|tao)|cade|quais (?:sao|jogos tem)|qual (?:e|eh)|quero ver(?: o que tem n[ao])?|prefiro|quero|where(?: is| are|'s)|what(?: is| are|'s)|i want(?: to see)?|i prefer) (?:o |a |os |as )?/;
/** Fala dos outros, plano para depois, condição ou negação: a oração solta não é pedido para agora. */
const NOT_NOW = /\b(?:nao|nunca|don'?t|not|never|se|quando|if|when|depois|after|amanha|tomorrow|ontem|yesterday|diss\w+|falou|fala|diz|pediu|grit\w+|said|says|told|asked|tipo|like|mae|pai|chefe|mom|dad|boss)\b/;

export function detectChatCommand(message: string): ChatCommand | null {
  const texto = String(message ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (texto.trim().length > MAX_COMMAND_LENGTH) return null;
  const direto = detectWhole(texto);
  if (direto) return direto;
  const partes = texto.split(/[,.;!?\n]+/).map(p => p.trim()).filter(Boolean);
  if (partes.length < 2 || NOT_NOW.test(texto)) return null;
  // Prédio vence área ("i want to duel, open the arena"); área só na última oração ("partiu pra arena, o show começa" é vida real).
  const [fim, comeco] = [partes[partes.length - 1], partes[0]].map(p => (ORDER.test(`${p.replace(HEAD, '')} `) ? detectWhole(p) : null));
  const oracao = [fim, comeco].find(c => c && c.type !== 'go_area') ?? (fim?.type === 'go_area' && !NAMES_BUILDING.test(texto) ? fim : null);
  if (oracao) return oracao;
  // "quais são minhas missões? abre a tela": o alvo está na outra oração.
  if (partes.length === 2 && ANAPHORA.test(partes[1])) {
    const alvo = partes[0].replace(TOPIC, '');
    return detectWhole(`abre ${alvo}`) ?? detectWhole(`coloca ${alvo}`);
  }
  return null;
}

function detectWhole(texto: string): ChatCommand | null {
  let m = texto
    .replace(/[’`]/g, "'").replace(/[^\w\s'-]/g, ' ').replace(/\b(?:vc|ce)\b/g, 'voce').replace(/\bhj\b/g, 'hoje').replace(/\bagr\b/g, 'agora').replace(/\bdnv\b/g, 'de novo').replace(/\bvamo\b/g, 'vamos').replace(/\bcasinha\b/g, 'casa').replace(/\bin[ -]game (?=\w)/g, '').replace(/\s+/g, ' ').trim();
  if (!m) return null;

  const inteira = m;
  while (HEAD.test(m)) m = m.replace(HEAD, '');
  const asked = /\b(?:pode|podia|poderia|consegue|da|tem como|daria)\b/.test(inteira.slice(0, inteira.length - m.length));
  while (TAIL.test(m)) m = m.replace(TAIL, '');
  const polite = inteira !== m;
  const inApp = IN_APP.test(m) || IN_AREA.test(m);
  m = m.replace(IN_APP, '');
  const comArea = m; // "a área da arena": o corte abaixo comeria o nome
  m = m.replace(IN_AREA, '');

  for (const [id, re] of GAMES) if (re.test(m)) return { type: 'play_game', game: id };
  for (const re of [...LANGUAGE, ...(asked ? [LANG_ASKED] : []), ...(polite ? [LANG_PLEASE] : [])]) {
    const hit = re.exec(m);
    if (hit) return languageOf(hit[1]);
  }
  for (const [re, command] of [...LOOKS, ...PLAYABLE]) if (re.test(m)) return command;
  if (ARCADE.test(m)) return { type: 'go_building', building: 'jogos.salao' };
  for (const [normal, clear, command] of PLACES) if ((inApp ? clear : normal).test(m)) return command;
  for (const [id, re] of AREAS_RE) if (re.test(comArea)) return { type: 'go_area', area: id };
  return null;
}
