import { describe, expect, it } from 'vitest';
import { COMMAND_BUILDINGS, detectChatCommand, type ChatCommand } from './chatCommands';
import { buildingLot } from '../navigation';
import frases from './chatCommands.frases.json';

const casa = (frase: string, esperado: ChatCommand) => expect(detectChatCommand(frase), frase).toEqual(esperado);
const naoCasa = (frase: string) => expect(detectChatCommand(frase), frase).toBeNull();

describe('comandos pela conversa: o que o dono pediu', () => {
  it('interface minimalista (PT e EN) e a volta', () => {
    casa('quero a interface minimalista', { type: 'set_ui_skin', value: 'minimal' });
    casa('Muda pra versão minimalista', { type: 'set_ui_skin', value: 'minimal' });
    casa('switch to the minimal interface', { type: 'set_ui_skin', value: 'minimal' });
    casa('I want the minimalist version please', { type: 'set_ui_skin', value: 'minimal' });
    casa('tira a interface minimalista', { type: 'set_ui_skin', value: 'arte' });
    casa('quero a interface com arte', { type: 'set_ui_skin', value: 'arte' });
    casa('volta pra versão normal', { type: 'set_ui_skin', value: 'arte' });
  });

  it('idioma', () => {
    casa('muda pra inglês', { type: 'set_language', value: 'en-US' });
    casa('troca o idioma para português', { type: 'set_language', value: 'pt-BR' });
    casa('fala em inglês comigo', { type: 'set_language', value: 'en-US' });
    casa('switch to Portuguese', { type: 'set_language', value: 'pt-BR' });
    casa('change the language to English', { type: 'set_language', value: 'en-US' });
    casa('speak Portuguese', { type: 'set_language', value: 'pt-BR' });
    casa('in english please', { type: 'set_language', value: 'en-US' });
  });

  it('jogos', () => {
    casa('quero jogar Match 3', { type: 'play_game', game: 'match3' });
    casa('quero jogar Elemental Fusion', { type: 'play_game', game: 'match3' });
    casa('abre o match3', { type: 'play_game', game: 'match3' });
    casa("let's play Soul Barrage", { type: 'play_game', game: 'barrage' });
    casa('bora jogar pedra, papel e tesoura', { type: 'play_game', game: 'ppt' });
    casa('quero jogar a corrida', { type: 'play_game', game: 'dino' });
    casa('quero jogar', { type: 'go_building', building: 'jogos.salao' });
    casa('abre os joguinhos', { type: 'go_building', building: 'jogos.salao' });
    casa('abre a trilha do pet', { type: 'go_building', building: 'jogos.mente' });
  });
});

describe('aparência e som', () => {
  it('tema, visual da casa, tela antiga', () => {
    casa('coloca o modo escuro', { type: 'set_theme', value: 'dark' });
    casa('quero o tema claro', { type: 'set_theme', value: 'light' });
    casa('turn on dark mode', { type: 'set_theme', value: 'dark' });
    casa('quero o Cotton Candy', { type: 'set_home_skin', value: 'rosa' });
    casa('switch to Soul Flame', { type: 'set_home_skin', value: 'padrao' });
    casa('liga a tela antiga', { type: 'set_crt', value: true });
    casa('tira a tela retrô', { type: 'set_crt', value: false });
  });

  it('som precisa dizer ligar ou desligar', () => {
    casa('desliga a música', { type: 'set_music', value: false });
    casa('liga a música', { type: 'set_music', value: true });
    casa('turn off the sound', { type: 'set_sound', value: false });
    casa('unmute the sound effects please', { type: 'set_sound', value: true });
    casa('tira o som', { type: 'set_sound', value: false });
  });
});

describe('lugares e telas', () => {
  it('prédios e telas com verbo de ir/abrir', () => {
    casa('abre a loja', { type: 'go_building', building: 'mercado.itens' });
    casa('me leva pro torneio', { type: 'go_building', building: 'arena.torneio' });
    casa('take me to the library', { type: 'go_building', building: 'laboratorio.biblioteca' });
    casa('quero ir pro refúgio', { type: 'go_building', building: 'forja.refugio' });
    casa('abre o mapa', { type: 'open_screen', screen: 'map' });
    casa('open settings', { type: 'open_screen', screen: 'settings' });
    casa('mostra a mochila', { type: 'open_screen', screen: 'backpack' });
    casa('abre o correio', { type: 'open_screen', screen: 'mail' });
  });

  it('todo prédio devolvido existe no mapa', () => {
    for (const id of COMMAND_BUILDINGS) expect(buildingLot(id), id).not.toBeNull();
  });
});

describe('o que NÃO pode virar comando', () => {
  it('conversa, hábito e figura de linguagem passam direto', () => {
    for (const f of [
      'quero aprender inglês',
      'quero ler um livro em inglês',
      'cria um hábito de estudar inglês todo dia',
      'quero fazer uma corrida amanhã',
      'quero ver meus amigos hoje',
      'quero deixar claro que tô cansado',
      'hoje foi um dia escuro',
      'preciso de foco',
      'quero ouvir alguma coisa',
      'adoro cotton candy',
      'tô morrendo de sono',
      'oi, tudo bem?',
      'I love dark chocolate',
      'the war in the news is sad',
      'minha loja fechou',
      'quero',
      '',
    ]) naoCasa(f);
  });

  it('negação e pergunta sobre a coisa não executam', () => {
    for (const f of [
      'não quero a interface minimalista',
      'não desliga a música',
      "don't open the shop",
      'o que é a interface minimalista?',
      'como eu mudo o idioma?',
      'how does the tournament work?',
      'what is Elemental Fusion?',
    ]) naoCasa(f);
  });

  it('texto longo/colado não é comando', () => {
    naoCasa('quero a interface minimalista ' + 'e mais uma coisa '.repeat(6));
  });

  it('nunca devolve texto do usuário: só enums', () => {
    const c = detectChatCommand('abre a loja <script>alert(1)</script>');
    expect(JSON.stringify(c)).not.toMatch(/script|alert/);
  });
});

describe('ataque de 28/12/2026: frases que disparavam por engano', () => {
  for (const f of [
    'vou abrir uma loja de doces', 'quero ir pra biblioteca estudar hoje', 'quero ouvir musica pra relaxar',
    'quero dormir sem barulho hoje', 'quero uma vida mais minimalista', 'minha vida ta uma guerra, abre o coração',
    'bora, hoje vou fazer a corrida de 5k', 'quero sair do modo escuro da minha cabeça',
    'i want to go to the library more often', "i'd like to be on time, without music",
    'vamos pra feira no sábado eu e minha irmã', 'quero mostrar o mapa mental pra minha professora',
    'quero falar inglês fluente um dia', 'meu chefe fala inglês comigo o dia todo', 'i want to speak english better',
    'preciso responder um email em inglês', 'o torneio abre quando?', 'abri a loja ontem',
    'quero respirar um pouco', 'quero um duelo', 'quero ir no mercado', 'i want cotton candy', 'inglês', 'quero falar inglês',
    'deixa claro', 'quero voltar ao normal', 'meus amigos abrem a loja tarde',
  ]) it(f, () => naoCasa(f));

  it('formas curtas e gírias que não eram reconhecidas', () => {
    casa('dark mode', { type: 'set_theme', value: 'dark' });
    casa('modo escuro pls', { type: 'set_theme', value: 'dark' });
    casa('mute', { type: 'set_sound', value: false });
    casa('dark mode off', { type: 'set_theme', value: 'light' });
    casa('gimme dark mode', { type: 'set_theme', value: 'dark' });
    casa('partiu chuva de almas', { type: 'play_game', game: 'barrage' });
    casa('para a musica', { type: 'set_music', value: false });
    casa('modo anos 90', { type: 'set_crt', value: true });
    casa('check my mail', { type: 'open_screen', screen: 'mail' });
    casa('quero ir na loja do jogo', { type: 'go_building', building: 'mercado.itens' });
  });
});

describe('1.150 frases escritas às cegas (400 pedidos, 750 de conversa comum)', () => {
  const casos = frases as Array<{ text: string; expect: ChatCommand | null }>;
  const lidos = casos.map(c => ({ ...c, got: detectChatCommand(c.text) }));

  it('nenhuma frase comum dispara', () => {
    expect(lidos.filter(c => !c.expect && c.got).map(c => c.text)).toEqual([]);
  });

  it('nenhum pedido vira OUTRO comando, e 93% ou mais são reconhecidos', () => {
    const pedidos = lidos.filter(c => c.expect);
    const certos = pedidos.filter(c => c.got && JSON.stringify(c.got) === JSON.stringify(c.expect));
    expect(pedidos.filter(c => c.got && !certos.includes(c)).map(c => c.text)).toEqual([]);
    expect(certos.length / pedidos.length).toBeGreaterThanOrEqual(0.93);
  });
});
