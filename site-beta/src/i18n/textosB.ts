// Copy da Versão C (landing de aquisição, /c/ e /en/c/). Fatos continuam vindos de textos.ts / FEATURE_TRUTH.md;
// o que não está no repo está marcado com "CONFERIR" para o dono confirmar (ver relatório da entrega).
// Recompensa: decisão do dono (23/11): quem testar o beta recebe 4 itens (moldura, retrato, cristal, fundo). Seção "Prêmios do beta" (premios),
// com arte em public/premios/ e flag PREMIOS_BETA em LandingB.astro.
import { CONTATO } from './textos';
import type { Lang } from './langs';
import { mesclar } from './mesclar';
import { porLingua } from './novas';

const pt = {
  titulo: 'Soulmon: acesso antecipado para Android',
  desc: 'Crie uma criatura nascida da sua personalidade, cumpra atividades da vida real e evolua seu Soulmon. Acesso antecipado para Android.',
  cta: 'Jogue Agora', ctaConvite: 'Jogue Agora',
  hero: {
    eyebrow: 'ACESSO ANTECIPADO · ANDROID',
    // Uma entrada por linha;   = espaço que não quebra. "ações reais" nunca se separa.
    h1: ['Suas ações reais.', 'A evolução dele.'],
    sub: 'Crie uma criatura nascida da sua personalidade. Cada atividade real que você cumpre ajuda o seu Soulmon a evoluir. Explore um mundo misterioso cheio de criaturas, desafios e descobertas.',
    ver: 'Veja como funciona',
    micro: 'Grátis para entrar · Só Android · 18+ · Acesso antecipado',
    evoRotulo: 'As cinco formas de um Soulmon',
  },
  como: {
    h2: 'Como o Soulmon funciona',
    passos: [
      ['Aja na vida real', 'Cumpra suas atividades do dia e construa hábitos melhores.'],
      ['Ajude seu Soulmon a evoluir', 'Seu progresso alimenta o crescimento e a evolução do seu companheiro.'],
      ['Explore um mundo juntos', 'Descubra novos lugares, colecione formas e desafie outros jogadores.'],
    ] as [string, string][],
    demoH: 'Experimente: complete o dia',
    demoDica: 'Toque nas tarefas e veja o que acontece com ele.',
    demoRotulo: 'Tarefas de exemplo',
    hoje: 'Hoje', missao: 'Missão', secTarefas: 'Tarefas', secHabitos: 'Hábitos',
    estagio: 'Forma {n} de 5', progresso: '{n} de {total} tarefas',
    demoFim: 'Dia completo. Foi assim que ele chegou à última forma.', recomecar: 'Recomeçar',
    demoNota: 'Demonstração. No jogo, a evolução segue as atividades que você mesmo registra.',
  },
  skins: {
    h2: 'Customize a aparência do seu app',
    alts: ['Tela inicial do Soulmon com a skin padrão turquesa', 'Tela inicial com a skin rosa', 'Tela inicial com a skin e-girl, em preto e magenta', 'Tela inicial com a skin de PC bege retrô', 'Tela inicial com a skin badass, com lobo e chamas'],
  },
  meet: {
    h2: 'Nenhum Soulmon é igual a outro.',
    p: 'Sua personalidade molda a criatura que você desperta. O elemento dela influencia o visual, as habilidades e os caminhos de evolução.',
    stats: [['20', 'elementos base'], ['200+', 'combinações']] as [string, string][],
    sorteioH: 'Gere o seu Soulmon',
    gerar: 'Gerar meu Soulmon', outro: 'Gerar outro',
    dica: 'Ele fica no canto da tela e evolui enquanto você desce a página.',
    maisResumo: 'Ver os 20 elementos', maisRotulo: 'Os 20 elementos base',
  },
  mundo: {
    h2: 'Um mundo para explorar',
    p: 'Passeie, colecione, batalhe e cresça junto com outros jogadores.',
    pilares: [
      // [id, título, texto]. CONFERIR com o dono item a item.
      ['explorar', 'Explore', 'Passeios, o Endless Rift e a Masmorra: uma descida sem teto de camadas.'],
      ['colecionar', 'Colecione', 'Cada forma tem uma versão para cada elemento. Colecione todas.'],
      ['batalhar', 'Batalhe', 'Duelos no Torneio e na Arena, contra jogadores (PvP) e contra a máquina (PvE).'],
      ['social', 'Cresça com amigos', 'Compartilhe seu progresso, ajude amigos e tenha uma Casa e missões de clã.'],
    ] as [string, string, string][],
    alts: { explorar: 'Capa do Endless Rift, a descida sem fim do Soulmon.', batalhar: 'Capa da Arena do Soulmon.', social: 'Salão do Clã, no Hall do Soulmon.' } as Record<string, string>,
    colecao: {
      rotulo: 'Uma criatura de fogo, os três caminhos de evolução que saem dela e a forma final, que exige as três Megas',
      raiz: 'Ponto de partida',
      caminhosH: 'Três caminhos',
      caminhos: ['Poder', 'Harmonia', 'Benevolência'],
      dica: 'Do mesmo ponto de partida, cada caminho leva a um corpo diferente. O Ultra só vem com as três Megas.',
      ultraNota: 'Exige as 3 Megas',
    },
  },
  acao: {
    h2: 'Veja em ação',
    p: 'Telas reais do app e o trailer do jogo.',
    trailerLegenda: 'Telas do app e a música do jogo. Toque para assistir.',
    telasH: 'Telas do jogo',
    printAlt: { combate: 'Combate na Arena do Soulmon: seu Soulmon contra um adversário, com as barras de vida.', mapa: 'Mapa central do Soulmon, com Mercado, Jogos, Exploração, Arena, Hall e Laboratório ao redor do cristal.', home: 'Home do Soulmon: sua criatura no quarto e a lista de tarefas e hábitos do dia.' } as Record<string, string>,
  },
  fundador: {
    selo: 'Treinador Fundador',
    eyebrow: 'ACESSO ANTECIPADO · ANDROID',
    h2: 'Faça parte do começo do Soulmon.',
    p: 'Entre na primeira geração de Treinadores Soulmon. Conheça o jogo antes do lançamento público, conte como foi e ajude a moldar o mundo enquanto ele cresce.',
    itens: ['Acesso antecipado ao jogo', 'Recursos novos antes do lançamento público', 'Ajude a influenciar as próximas melhorias'],
    nota: 'Só Android · 18+ · Grátis para entrar.',
  },
  premios: {
    h2: 'Prêmios do acesso antecipado',
    p: 'O conjunto Fundador: quatro itens exclusivos para todo mundo que joga no acesso antecipado, liberados conforme você joga. Os dias se somam: conta cada dia em que você conclui pelo menos 1 tarefa, mesmo que não sejam seguidos. Quem já tem conta recebe os quatro de uma vez.',
    // [id, nome, marco que libera, texto]. Ordem de desbloqueio.
    itens: [
      ['background', 'Fundo Fundador', '1 dia com tarefa', 'Um fundo exclusivo para o seu perfil.'],
      ['moldura', 'Moldura Fundador', '2 dias com tarefa', 'Uma moldura exclusiva para o seu retrato.'],
      ['retrato', 'Retrato Fundador', '3 dias com tarefa', 'Um retrato único para representar você.'],
      ['cristal', 'Cristal Fundador', '5 dias com tarefa', 'Um cristal para a sua Casa. O fogo turquesa fica sempre aceso.'],
    ] as [string, string, string, string][],
  },
  entrar: {
    h2: 'Como entrar', frase: 'Três passos, sem pressa.',
  },
  faq: {
    h2: 'Perguntas frequentes',
    itens: [
      ['Quanto custa?', 'Entrar não custa nada. O jogo tem loja, e compras no acesso antecipado são de teste.'],
      ['Preciso jogar todo dia?', 'Não há rotina diária obrigatória. O Google Play exige que os testadores permaneçam inscritos por 14 dias seguidos. Você pode explorar o Soulmon no seu ritmo, e qualquer feedback que compartilhar ajuda a melhorar o jogo.'],
      ['Funciona no iPhone?', 'Não. O acesso antecipado é só para Android.'],
      ['Quem pode entrar?', 'Quem tem 18 anos ou mais e um celular Android com a Play Store.'],
      ['Quando vou ter acesso?', 'Depois dos três passos de "Como entrar", você entra no acesso antecipado pela Play Store.'],
      ['O que preciso fazer depois de entrar?', 'Instale pelo link da loja e use no seu ritmo. Seu feedback ajuda a moldar o lançamento.'],
      ['Meu progresso fica salvo?', 'Sim, o progresso fica salvo na sua conta do Soulmon e continua quando você atualiza o app. Por ser acesso antecipado, podem aparecer falhas; se algo se perder, conte para a gente.'],
      ['Posso sair quando eu quiser?', 'Pode. Você decide quando sair do teste, e a exclusão da conta fica em Configurações, Seus dados. Só lembre que o Google conta 14 dias seguidos de participação.'],
      ['Preciso reportar bugs?', 'Não, é opcional. Depois da sua primeira sessão, vamos fazer uma pergunta rápida; qualquer feedback ajuda a melhorar o jogo.'],
      ['Tem compras dentro do app?', 'O jogo tem loja, mas no acesso antecipado as compras são de teste: ninguém é cobrado.'],
      ['O que acontece depois do acesso antecipado?', 'O acesso antecipado vem antes do lançamento oficial, em 1º de janeiro. Avisamos quem participa.'],
      ['O que fazem com meus dados?', 'O e-mail serve só para o convite do acesso antecipado. Para pedir a remoção, escreva do próprio endereço para ' + CONTATO + '.'],
    ] as [string, string][],
  },
};

const en: typeof pt = {
  titulo: 'Soulmon: early access for Android',
  desc: 'Raise a creature born from your personality, complete real-life activities and evolve your Soulmon. Early access for Android.',
  cta: 'PLAY NOW!', ctaConvite: 'PLAY NOW!',
  hero: {
    eyebrow: 'EARLY ACCESS · ANDROID',
    // Dono (23/11): "real life" não quebra entre linhas. Cada entrada é uma linha;   = espaço que não quebra.
    h1: ['Your real-life', 'actions.', 'Their evolution.'],
    sub: 'Raise a creature born from your personality. Every real-life action you complete helps your Soulmon evolve. Explore a mysterious world filled with creatures, challenges and discoveries.',
    ver: 'See how it works',
    micro: 'Free to join · Android only · 18+ · Early access',
    evoRotulo: 'The five forms of a Soulmon',
  },
  como: {
    h2: 'How Soulmon works',
    passos: [
      ['Take action in real life', 'Complete your daily activities and build better habits.'],
      ['Help your Soulmon evolve', "Your progress fuels your companion's growth and evolution."],
      ['Explore a world together', 'Discover new places, collect forms and challenge other players.'],
    ],
    demoH: 'Try it: finish your day',
    demoDica: 'Tap the tasks and watch what happens to it.',
    demoRotulo: 'Sample tasks',
    hoje: 'Today', missao: 'Mission', secTarefas: 'Tasks', secHabitos: 'Habits',
    estagio: 'Form {n} of 5', progresso: '{n} of {total} tasks',
    demoFim: 'Day complete. That is how it reached its last form.', recomecar: 'Start over',
    demoNota: 'Demo. In the game, evolution follows the activities you log yourself.',
  },
  skins: {
    h2: "Customise your app's look",
    alts: ['Soulmon home screen with the default teal skin', 'Home screen with the pink skin', 'Home screen with the e-girl skin, in black and magenta', 'Home screen with the retro beige PC skin', 'Home screen with the badass skin, with a wolf and flames'],
  },
  meet: {
    h2: 'No two Soulmon are alike.',
    p: 'Your personality shapes the creature you awaken. Its element influences its appearance, abilities and evolution paths.',
    stats: [['20', 'base elements'], ['200+', 'combinations']],
    sorteioH: 'Generate your Soulmon',
    gerar: 'Generate my Soulmon', outro: 'Generate another',
    dica: 'It stays in the corner of the screen and evolves as you scroll down the page.',
    maisResumo: 'See all 20 elements', maisRotulo: 'The 20 base elements',
  },
  mundo: {
    h2: 'A world to explore',
    p: 'Explore, collect, battle and grow alongside other players.',
    pilares: [
      ['explorar', 'Explore', 'Strolls, the Endless Rift and the Dungeon: a descent with no floor limit.'],
      ['colecionar', 'Collect', 'Every form has a version for each element. Collect them all.'],
      ['batalhar', 'Battle', 'Duels in the Tournament and the Arena, against players (PvP) and against the game (PvE).'],
      ['social', 'Grow with friends', 'Share your progress, help your friends and have a House and clan missions.'],
    ],
    alts: { explorar: "Cover art of the Endless Rift, Soulmon's endless descent.", batalhar: 'Cover art of the Soulmon Arena.', social: "The Clan Hall, in Soulmon's Hall." },
    colecao: {
      rotulo: 'A fire creature, the three evolution paths that branch from it and the final form, which requires all three Megas',
      raiz: 'Starting point',
      caminhosH: 'Three paths',
      caminhos: ['Power', 'Harmony', 'Benevolence'],
      dica: 'From the same starting point, each path leads to a different body. The Ultra only comes with all three Megas.',
      ultraNota: 'Requires all 3 Megas',
    },
  },
  acao: {
    h2: 'See it in action',
    p: 'Real app screens and the game trailer.',
    trailerLegenda: "App screens and the game's music. Tap to watch.",
    telasH: 'Game screens',
    printAlt: { combate: 'Soulmon Arena combat: your Soulmon against an opponent, with health bars.', mapa: 'Soulmon central map, with Market, Games, Exploration, Arena, Hall and Laboratory around the crystal.', home: "Soulmon Home: your creature in its room and the day's task and habit list." },
  },
  fundador: {
    selo: 'Founding Trainer',
    eyebrow: 'EARLY ACCESS · ANDROID',
    h2: "Be part of Soulmon's beginning.",
    p: 'Join the first generation of Soulmon Trainers. Discover the game before its public launch, share your experience and help shape the world as it grows.',
    itens: ['Early access to the game', 'New features before the public release', 'Help influence future improvements'],
    nota: 'Android only · 18+ · Free to join.',
  },
  premios: {
    h2: 'Early access rewards',
    p: 'The Founder set: four exclusive items for everyone who plays during early access, unlocked as you play. Days add up: every day you complete at least one task counts, even if they are not in a row. Already have an account? You get all four at once.',
    itens: [
      ['background', 'Founder Background', '1 day with a task', 'An exclusive background for your profile.'],
      ['moldura', 'Founder Frame', '2 days with a task', 'An exclusive frame for your portrait.'],
      ['retrato', 'Founder Portrait', '3 days with a task', 'A one-of-a-kind portrait to represent you.'],
      ['cristal', 'Founder Crystal', '5 days with a task', 'A crystal for your House. The turquoise fire is always lit.'],
    ],
  },
  entrar: {
    h2: 'How to join', frase: 'Three steps, no rush.',
  },
  faq: {
    h2: 'FAQ',
    itens: [
      ['What does it cost?', 'Joining costs nothing. The game has a shop, and purchases during early access are test purchases.'],
      ['Do I need to play every day?', 'No daily play schedule is required. Google Play requires testers to remain opted in for 14 consecutive days. You can explore Soulmon at your own pace, and any feedback you share helps improve the game.'],
      ['Does it work on iPhone?', 'No. Early access is Android only.'],
      ['Who can join?', 'Anyone 18 or older with an Android phone that has the Play Store.'],
      ['When will I get access?', 'After the three steps in "How to join", you get early access through the Play Store.'],
      ['What do I need to do after joining?', 'Install through the store link and play at your own pace. Your feedback helps shape the launch.'],
      ['Will my progress be saved?', 'Yes, your progress is saved to your Soulmon account and carries on when you update the app. Because this is early access, glitches can happen; if something gets lost, let us know.'],
      ['Can I leave whenever I want?', 'Yes. You decide when to leave the test, and account deletion is under Settings, Your data. Just remember that Google counts 14 consecutive days of participation.'],
      ['Do I need to report bugs?', 'No, it is optional. After your first session we will ask one quick question; any feedback helps improve the game.'],
      ['Are there in-app purchases?', 'The game has a shop, but during early access purchases are test-only: nobody is charged.'],
      ['What happens after early access?', 'Early access comes before the official launch on January 1st. We will let participants know.'],
      ['What happens to my data?', 'Your email is used only for the early access invitation. To have it removed, write from that address to ' + CONTATO + '.'],
    ],
  },
};

// Cenário B (app público na Play, ver src/lib/fase.ts): só o que muda. FAQ casado pela pergunta de cima.
const PROD = {
  pt: {
    entrar: { h2: 'Como entrar', frase: 'Instale pela Play Store e comece.', play: 'Baixar na Play Store' },
    breve: { frase: 'O acesso antecipado abre pela Play Store.', play: 'Disponível em breve na Google Play', quando: 'Em breve: o acesso antecipado abre pela Play Store.', steam: 'No Android, o acesso antecipado chega em breve.' },
    // Prêmios REAIS do early access (jogo: src/utils/earlyAccess.ts + earlyAccessCatalogo.ts; dono, 29/11). Dias ativos = >= 1 tarefa/atividade concluída, 01 a 31/12/2026 (Brasília).
    ea: {
      h2: 'Prêmios do acesso antecipado',
      p: 'Quatro prêmios exclusivos, só visuais, para quem joga em dezembro. Conta cada dia em que você conclui pelo menos 1 tarefa ou atividade, de 1º a 31/12/2026 (horário de Brasília), mesmo que os dias não sejam seguidos. Toque num prêmio para ver a arte grande.',
      ver: 'Ver em tamanho grande',
      itens: [
        ['fundo', 'Fundo Primeira Luz', '3 dias ativos', 'Um fundo exclusivo, ganho por constância no acesso antecipado de dezembro.', '/premios/ea-fundo.webp', 1200, 648],
        ['moldura', 'Moldura Primeira Luz', '7 dias ativos', 'Uma moldura exclusiva para o seu retrato.', '/premios/ea-moldura.webp', 192, 192],
        ['widget', 'Skin de widget Primeira Luz', '14 dias ativos', 'Uma skin exclusiva para o widget do seu Soulmon.', '/premios/ea-widget.webp', 576, 384],
        ['farol', 'Farol Primeira Luz', '21 dias ativos', 'Decoração animada, sempre acesa. Vai em qualquer espaço do chão.', '/premios/ea-farol.webp', 168, 168],
      ] as [string, string, string, string, string, number, number][],
    },
    steam: {
      eyebrow: 'PLAY STORE 01/01/2027 · STEAM NO INÍCIO DE 2027', h2: 'Seu Soulmon também no computador.',
      p: 'A versão Steam, para Windows, vai levar o seu Soulmon para a área de trabalho.',
      itens: ['Seu Soulmon caminha sobre a barra de tarefas do Windows', 'O app abre em uma janela com formato de celular', 'Leve para passear ou envie para casa'],
      nota: 'No Android, o acesso antecipado já está aberto.',
      faq: ['Tem versão para computador?', 'A versão Steam, para Windows, está prevista para o início de 2027.'] as [string, string],
    },
    faq: {
      'Quanto custa?': ['Quanto custa?', 'Entrar não custa nada. O modo grátis vai do ovo ao primeiro estágio, com um personagem de demonstração. A criatura gerada pelo Oráculo e as evoluções fazem parte de uma compra única. Há outras compras opcionais com dinheiro real, entre elas cosméticos.'],
      'Preciso jogar todo dia?': ['Preciso jogar todo dia?', 'Não há rotina diária obrigatória. Explore o Soulmon no seu ritmo; qualquer feedback ajuda a melhorar o jogo.'],
      'Funciona no iPhone?': ['Funciona no iPhone?', 'Não. Por enquanto é só para Android.'],
      'Quando vou ter acesso?': ['Quando vou ter acesso?', 'Agora: é só instalar pela Play Store.'],
      'O que fazem com meus dados?': ['O que fazem com meus dados?', 'O site mede visitas e cliques sem cookies e não pede seu e-mail. Quem se cadastrou antes pode pedir a remoção escrevendo do próprio endereço para ' + CONTATO + '.'],
      'O que preciso fazer depois de entrar?': ['O que preciso fazer depois de instalar?', 'Crie seu Soulmon e use no seu ritmo. Seu feedback ajuda a moldar o lançamento.'],
      'Posso sair quando eu quiser?': ['Posso sair quando eu quiser?', 'Pode. A exclusão da conta fica em Configurações, Seus dados.'],
      'Tem compras dentro do app?': ['Tem compras dentro do app?', 'Sim. A compra única libera a criatura gerada pelo Oráculo e as evoluções. A loja também tem compras opcionais com dinheiro real, entre elas cosméticos.'],
      'O que acontece depois do acesso antecipado?': ['O que vem depois do acesso antecipado?', 'O lançamento oficial, em 1º de janeiro. Avisamos quem participa.'],
    } as Record<string, [string, string]>,
  },
  en: {
    entrar: { h2: 'How to join', frase: 'Install from the Play Store and start.', play: 'Get it on Google Play' },
    breve: { frase: 'Early access opens through the Play Store.', play: 'Coming soon to Google Play', quando: 'Soon: early access opens through the Play Store.', steam: 'Early access is coming soon on Android.' },
    ea: {
      h2: 'Early access rewards',
      p: 'Four exclusive, cosmetic-only rewards for everyone who plays in December. Every day you complete at least one task or activity counts, from December 1st to 31st, 2026 (Brasília time), even if the days are not in a row. Tap a reward to see the art in large size.',
      ver: 'View large',
      itens: [
        ['fundo', 'First Light Background', '3 active days', 'An exclusive background, earned by consistency in December’s early access.', '/premios/ea-fundo.webp', 1200, 648],
        ['moldura', 'First Light Frame', '7 active days', 'An exclusive frame for your portrait.', '/premios/ea-moldura.webp', 192, 192],
        ['widget', 'First Light widget skin', '14 active days', 'An exclusive skin for your Soulmon widget.', '/premios/ea-widget.webp', 576, 384],
        ['farol', 'First Light Beacon', '21 active days', 'Animated and always lit. Fits any floor spot.', '/premios/ea-farol.webp', 168, 168],
      ] as [string, string, string, string, string, number, number][],
    },
    steam: {
      eyebrow: 'PLAY STORE JAN 1ST, 2027 · STEAM IN EARLY 2027', h2: 'Your Soulmon on your computer too.',
      p: 'The Steam version for Windows will bring your Soulmon to your desktop.',
      itens: ['Your Soulmon walks along the Windows taskbar', 'The app opens in a phone-shaped window', 'Take it for a stroll or send it home'],
      nota: 'Early access is open now on Android.',
      faq: ['Is there a computer version?', 'The Steam version, for Windows, is planned for early 2027.'] as [string, string],
    },
    faq: {
      'What does it cost?': ['What does it cost?', 'Joining costs nothing. Free mode goes from the egg to the first stage, with a demo character. The Oracle-generated creature and the evolutions are part of a one-time purchase. There are other optional real-money purchases, including cosmetics.'],
      'Do I need to play every day?': ['Do I need to play every day?', 'No daily play schedule is required. Explore Soulmon at your own pace; any feedback helps improve the game.'],
      'Does it work on iPhone?': ['Does it work on iPhone?', 'No. It is Android only for now.'],
      'When will I get access?': ['When will I get access?', 'Now: just install it from the Play Store.'],
      'What happens to my data?': ['What happens to my data?', 'The site measures visits and clicks without cookies and does not ask for your email. If you signed up before, you can ask for removal by writing from that address to ' + CONTATO + '.'],
      'What do I need to do after joining?': ['What do I do after installing?', 'Create your Soulmon and play at your own pace. Your feedback helps shape the launch.'],
      'Can I leave whenever I want?': ['Can I leave whenever I want?', 'Yes. Account deletion is under Settings, Your data.'],
      'Are there in-app purchases?': ['Are there in-app purchases?', 'Yes. A one-time purchase unlocks the Oracle-generated creature and the evolutions. The shop also has optional real-money purchases, including cosmetics.'],
      'What happens after early access?': ['What comes after early access?', 'The official launch, on January 1st. We will let participants know.'],
    } as Record<string, [string, string]>,
  },
};

export const TEXTOS_B: Record<Lang, typeof en> = { pt, en, ...porLingua(en, 'x', mesclar) };
export const PRODUCAO: Record<Lang, typeof PROD.en> = { ...PROD, ...porLingua(PROD.en, 'prod', mesclar) };
