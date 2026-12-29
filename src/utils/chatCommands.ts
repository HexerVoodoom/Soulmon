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
 * ESTRITO de propósito: exige pedido (verbo) + alvo. Na dúvida devolve `null` e
 * a mensagem segue para a conversa normal. Um comando que não dispara custa uma
 * frase a mais; um que dispara sem pedido troca o idioma de quem só queria
 * estudar inglês. `chatCommands.test.ts` trava os dois lados.
 *
 * shortcut: "meus amigos abrem a loja tarde" ainda navega (verbo + alvo em 3ª
 * pessoa); é só navegação, reversível. Se incomodar, exigir o verbo no início.
 */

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
  | { type: 'open_screen'; screen: ChatScreen };

/** Texto colado/longo não é comando. */
export const MAX_COMMAND_LENGTH = 80;

const NEGATION = /\b(nao|nunca|nem|don'?t|do not|not|never|won'?t)\b/;
/** Pergunta SOBRE a coisa vai para a base de dúvidas, não executa. */
const ASKING = /^(o que|oque|como|por ?que|qual|quando|onde|what|how|why|which|when|where|is|does|do you)\b/;

const WANT = /\b(quero|queria|gostaria|muda\w*|mude|troca\w*|troque|coloca\w*|coloque|bota\w*|bote|poe|ponha|deixa\w*|deixe|ativ\w*|usa\w*|use|volta\w*|volte|pode|tira\w*|tire|lig[aou]\w*|deslig\w*|desativ\w*|mut[ae]\w*|silenci\w*|toca\w*|mute|unmute|i want|i'?d like|switch|change|set|make|enable|disable|turn|go back|can you|could you|please|por favor)\b/;
const NAV = /\b(abr[aei]\w*|open|me leva\w*|leva\w*|take me|go to|ir (?:para|pra|pro|a|ao)|vai (?:para|pra|pro)|vamos (?:para|pra|pro|a|ao)|quero ir|mostra\w*|mostre|show)\b/;
const PLAY = /\b(jog\w+|play\w*|game|partida|bora|vamos|let'?s)\b/;
const OFF = /\b(deslig\w*|desativ\w*|tira\w*|tire|sem|mut[ae]\w*|silenci\w*|par[ae] (?:a|o|com)|turn off|off|mute|disable|stop|sai\w* d[ao])\b/;
const ON = /\b(lig[aou]\w*|ativ\w*|coloca\w*|coloque|bota\w*|toca\w*|toque|quero|volta\w*|turn on|on|unmute|enable|play)\b/;

const LANG = '(ingles|english|portugues|portuguese)';
const LANGUAGE = [
  new RegExp(`\\b(idioma|lingua|language)\\b.*\\b${LANG}\\b`),
  new RegExp(`\\b(muda\\w*|mude|troca\\w*|troque|coloca\\w*|bota\\w*|poe|switch|change|set)(?: \\w+){0,3} (?:pra|para|pro|to|em|in) (?:o )?${LANG}\\b`),
  new RegExp(`\\b(fal[ae]\\w*|speak|respond[ae]\\w*|talk|answer|reply)(?: \\w+){0,2}(?: (?:em|in))? ${LANG}\\b`),
  new RegExp(`^(?:em |in )?${LANG}(?: please| por favor)?$`),
];

/** Nome único = basta querer; `strict` = palavra comum ("corrida"), exige verbo de jogar. */
const GAMES: ReadonlyArray<{ game: ChatGame; re: RegExp; strict?: boolean }> = [
  { game: 'match3', re: /\b(match ?-? ?3|match three|elemental fusion|fusao elemental)\b/ },
  { game: 'barrage', re: /\b(chuva de almas|soul barrage)\b/ },
  { game: 'ppt', re: /\b(pedra,? papel|rock,? paper|jokenpo)\b/ },
  { game: 'dino', re: /\b(corrida|obstacle run|dino)\b/, strict: true },
];

const BUILDINGS: ReadonlyArray<[string, RegExp]> = [
  ['jogos.mente', /\b(eco do pet|pet'?s echo|trilha do pet|pet trail|selo faltante|missing seal|hunt|jogos da mente|mind games)\b/],
  ['forja.refugio', /\b(refugio|refuge|respira\w*|breath\w*)\b/],
  ['mercado.itens', /\b(loja|lojinha|shop|store|mercado|market)\b/],
  ['mercado.conquistas', /\b(conquistas|achievements|trofeus|trophies)\b/],
  ['arena.torneio', /\b(torneio|tournament)\b/],
  ['arena.duelo', /\b(duelo|duel)\b/],
  ['arena.guerra', /\b(guerra|war)\b/],
  ['exploracao.passeio', /\b(passeio|passear|walk|stroll)\b/],
  ['exploracao.fenda', /\b(fenda|rift)\b/],
  ['exploracao.dungeon', /\b(calabouco|dungeon)\b/],
  ['forja.ferreiro', /\b(ferreiro|blacksmith)\b/],
  ['forja.oficina', /\b(oficina|workshop)\b/],
  ['forja.caderno', /\b(caderno|notebook)\b/],
  ['laboratorio.evolucao', /\b(evolucao|evolution|arvore de evolucao)\b/],
  ['laboratorio.stats', /\b(vinculo|bond|estatisticas|stats)\b/],
  ['laboratorio.perfil', /\b(perfil|profile)\b/],
  ['laboratorio.biblioteca', /\b(biblioteca|library)\b/],
  ['hall.feira', /\b(feira|fair)\b/],
  ['hall.guilda', /\b(guilda|guild|cla|clan)\b/],
  ['laboratorio.amigos', /\b(amigos|friends)\b/],
];
/** Ids que este arquivo pode devolver em `go_building` (o chat revalida contra esta lista). */
export const COMMAND_BUILDINGS: readonly string[] = ['jogos.salao', ...BUILDINGS.map(b => b[0])];

const SCREENS: ReadonlyArray<[ChatScreen, RegExp]> = [
  ['map', /\b(mapa|map)\b/],
  ['settings', /\b(configurac\w+|config|ajustes|settings)\b/],
  ['missions', /\b(missoes|missao|missions)\b/],
  ['mail', /\b(correio|cartas|mail|mailbox)\b/],
  ['agenda', /\b(agenda|calendario|calendar)\b/],
  ['backpack', /\b(mochila|backpack|inventario|inventory|bag)\b/],
  ['guide', /\b(guia|guide)\b/],
];

export function detectChatCommand(message: string): ChatCommand | null {
  const m = String(message ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s',-]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!m || m.length > MAX_COMMAND_LENGTH) return null;
  if (NEGATION.test(m) || ASKING.test(m)) return null;

  const want = WANT.test(m);
  const nav = NAV.test(m);
  const play = PLAY.test(m);

  // 1. Jogos: o nome do jogo vence qualquer outra leitura ("trilha", "fusion").
  for (const g of GAMES) {
    if (g.re.test(m) && (play || (!g.strict && (want || nav)))) return { type: 'play_game', game: g.game };
  }

  // 2. Idioma (padrões próprios: "quero aprender inglês" NÃO é troca de idioma).
  if (!/\b(aprend\w*|estud\w*|learn\w*|study\w*|aula|curso|class|course|ler|read|livro|book)\b/.test(m)) {
    for (const re of LANGUAGE) {
      const hit = re.exec(m);
      if (hit) return { type: 'set_language', value: /ingles|english/.test(hit[hit.length - 1]) ? 'en-US' : 'pt-BR' };
    }
  }

  if (want || nav) {
    // 3. Aparência.
    if (/\bminimal\w*\b/.test(m) || /\b(interface|visual|layout|versao|version) (simples|limpa|clean|simple)\b/.test(m)) {
      return { type: 'set_ui_skin', value: OFF.test(m) ? 'arte' : 'minimal' };
    }
    if (/\b(interface|visual|layout|versao|version|modo|mode)\b.*\b(arte|art|artistic\w*|ilustrad\w*|completa|normal|full|detalhad\w*)\b/.test(m) || /\b(com arte|with art)\b/.test(m)) {
      return { type: 'set_ui_skin', value: 'arte' };
    }
    if (/\b(cotton candy|algodao doce)\b/.test(m)) return { type: 'set_home_skin', value: 'rosa' };
    if (/\bsoul flame\b/.test(m)) return { type: 'set_home_skin', value: 'padrao' };
    // Tema exige a palavra "tema/modo": "quero deixar claro que…" não troca nada.
    const tema = /\b(?:tema|modo|theme|mode) (escuro|dark|noturno|night|claro|light|diurno|day)\b/.exec(m)
      ?? /\b(dark|night|light|day) (?:theme|mode)\b/.exec(m);
    if (tema) return { type: 'set_theme', value: /escuro|dark|noturno|night/.test(tema[1]) ? 'dark' : 'light' };
    if (/\b(tela (antiga|retro|anos 90|de tubo)|90s screen|retro screen|crt)\b/.test(m)) {
      return { type: 'set_crt', value: !OFF.test(m) };
    }

    // 4. Som: precisa dizer ligar ou desligar.
    const som = /\b(musica|music|trilha sonora|soundtrack)\b/.test(m) ? 'set_music'
      : /\b(som|sons|efeitos?|sound|sounds|sfx|barulho)\b/.test(m) ? 'set_sound' : null;
    if (som) {
      if (OFF.test(m)) return { type: som, value: false };
      if (ON.test(m)) return { type: som, value: true };
    }
  }

  // 5. Lugares e telas: só com verbo de ir/abrir ("quero ver meus amigos" não navega).
  if (nav) {
    for (const [building, re] of BUILDINGS) if (re.test(m)) return { type: 'go_building', building };
    for (const [screen, re] of SCREENS) if (re.test(m)) return { type: 'open_screen', screen };
  }
  // "quero jogar", "abre os joguinhos": sem nome, abre o salão.
  if (/^(quero|bora|vamos|let'?s|i want to)? ?(jogar|play)( um jogo| a game| alguma coisa| something)?$/.test(m)
    || ((nav || want) && /\b(minigames?|joguinhos?|jogos|arcade|games)\b/.test(m))) {
    return { type: 'go_building', building: 'jogos.salao' };
  }
  return null;
}
