// D-143: textos de pagina inteira (Sobre, Imprensa, Privacidade, partes da landing) tirados dos componentes para valerem em todas as linguas.
// pt e en sao a fonte; as linguas novas fundem src/i18n/novas/<slug>.json por cima do ingles (chaves: d, sobre, imprensa, priv).
import { CONTATO } from './textos';
import { LANGS, type Lang } from './langs';
import { mesclar } from './mesclar';
import { porLingua } from './novas';

const porLinguas = <T,>(pt: T, en: T, chave: string): Record<Lang, T> => ({ pt, en, ...porLingua(en, chave, mesclar) }) as Record<Lang, T>;

const SOBRE_BASE = {
  pt: {
    h2: 'Sobre mim',
    eu: [
      'Sou dev solo, brasileiro, psicólogo, com interesse em desempenho e TDAH, e designer há mais de 12 anos.',
      'O Soulmon começou como um projeto pessoal. Ele me ajudou muito, então fui expandindo e aperfeiçoando a ideia ao longo dos anos para ajudar mais gente e dar vida a este universo. As inspirações vêm de Digimon, de Pokémon e de práticas meditativas orientais e indígenas.',
    ],
    marcas: 'Digimon e Pokémon são marcas dos seus donos. O Soulmon é independente e não tem ligação com elas.',
    h3: 'Sobre o uso de IA',
    ia: [
      'Também sou pesquisador em arte, tecnologia e inovação, e o Soulmon é um espaço para explorar formas de usar IA a favor da saúde mental e do lazer. Ela está no núcleo do jogo: é o que permite que cada jogador tenha um personagem criado só para ele.',
      'Esse personagem sai das suas respostas e dos seus dados de nascimento. Nome completo, data, hora e local de nascimento ficam no seu aparelho e não são enviados aos nossos servidores nem à IA. Na sua conta ficam salvos as respostas do questionário e o personagem criado.',
      'A ideia me acompanha há mais de 6 anos. Como trabalho sozinho, a IA me permitiu acelerar e refinar o produto, e tive o cuidado de analisar o projeto inteiro para evitar AI slop.',
      'Não sou a favor de a IA substituir o trabalho de artistas e de devs. Mesmo assim, usei IA massivamente para revisar o projeto e criar assets. Quando o Soulmon der retorno financeiro, quero montar uma equipe humana para levar o que já foi criado mais longe, de forma autêntica e com a qualidade que sonho.',
    ],
    priv: 'Política de privacidade do app',
  },
  en: {
    h2: 'About me',
    eu: [
      "I'm a solo developer from Brazil, a psychologist with an interest in performance and ADHD, and I've been a designer for more than 12 years.",
      'Soulmon started as a personal project. It helped me a lot, so over the years I kept expanding and refining the idea to help more people and bring this universe to life. It is inspired by Digimon, Pokémon, and Eastern and Indigenous meditative practices.',
    ],
    marcas: 'Digimon and Pokémon are trademarks of their owners. Soulmon is independent and not affiliated with them.',
    h3: 'About the use of AI',
    ia: [
      "I'm also a researcher in art, technology and innovation, and Soulmon is a place to explore ways of using AI in favor of mental health and leisure. It sits at the core of the game: it is what lets every player have a character made just for them.",
      'That character comes from your answers and your birth details. Your full name and your date, time and place of birth stay on your device and are not sent to our servers or to the AI. Your account keeps your questionnaire answers and the character that was created.',
      'The idea has been with me for more than 6 years. Since I work alone, AI let me speed up and refine the product, and I took care to go through the whole project to avoid AI slop.',
      "I'm not in favor of AI replacing the work of artists and developers. Still, I did use AI massively to review my project and create assets. Once Soulmon pays off financially, I want to build a human team to take what already exists further, authentically and with the quality I dream of.",
    ],
    priv: 'App privacy policy',
  },
};
export const SOBRE = porLinguas<typeof SOBRE_BASE.en>(SOBRE_BASE.pt, SOBRE_BASE.en, 'sobre');

const IMPRENSA_PT = {
  titulo: 'Imprensa e criadores', desc: 'Logo, criaturas, textos e ficha do Soulmon para cobertura.',
  intro: 'Material do Soulmon para matérias, vídeos e transmissões. Pode usar para falar do jogo.',
  fichaH: 'Ficha', ficha: [
    ['Nome', 'Soulmon'], ['Responsável', 'Mateus Sperandio'],
    ['Android', 'Acesso antecipado a partir de 01/12/2026; lançamento oficial em 01/01/2027 (Play Store)'],
    ['Windows', 'Versão Steam prevista para o início de 2027'], ['Idiomas', 'Português, inglês, espanhol (América Latina), japonês, chinês simplificado, chinês tradicional e russo'],
    ['Preço', 'Entrar não custa nada. O modo grátis vai do ovo ao primeiro estágio, com um personagem de demonstração. A criatura gerada pelo Oráculo e as evoluções fazem parte de uma compra única; há outras compras opcionais com dinheiro real'],
    ['IA', 'A imagem e as falas da criatura são geradas por inteligência artificial'], ['Idade', '18+'],
  ],
  curtaH: 'Descrição curta', curta: 'Uma criatura que nasce das suas respostas e muda de forma com o seu dia.',
  longaH: 'Descrição longa', longa: [
    'Soulmon é um jogo em que a sua criatura nasce das suas respostas e muda de forma com o que você faz.',
    'Você responde ao Oráculo, e a linha de formas da criatura é gerada a partir das respostas. Do outro lado da tela, o seu dia é o que dá corpo a ela: tarefas e hábitos reais viram energia e uma inclinação entre três caminhos, Poder, Harmonia e Benevolência. Quando o caminho está pronto, é você quem toca para ela mudar de forma.',
    'Dá para cuidar da criatura, conversar com ela e pedir pela conversa que ela crie uma tarefa ou um hábito. Fora da rotina, há exploração, duelos, jogos, guilda, mercado e decoração.',
    'O modo grátis vai do ovo ao primeiro estágio, com um personagem de demonstração. A criatura só sua, gerada pelo Oráculo, e as evoluções seguintes são parte de uma compra única.',
  ],
  logosH: 'Logos', logoNomes: ['Logo completo', 'Logo compacto'], baixar: 'Baixar PNG', zipLogos: 'Baixar os logos (ZIP)',
  arvH: 'Criaturas e evoluções', arv: 'Quatro linhas completas: a forma inicial, os três caminhos e a forma final, que exige os três caminhos no topo. São criaturas de exemplo. Toque em uma para baixar.', zipArv: 'Baixar todas (ZIP, PNG transparente)',
  linhas: { fogo: 'Fogo', fada: 'Fada', planta: 'Planta', noturno: 'Noturno' } as Record<string, string>,
  npcH: 'Personagens (NPCs)', npc: 'Quem atende em cada lugar do jogo. Toque em um para baixar.', zipNpc: 'Baixar todos os NPCs (ZIP, PNG transparente)',
  feitoH: 'O que dá para fazer', feitos: [
    ['Tarefas e hábitos', 'Os seus, do mundo real, pesados pelo esforço, com catálogo de atividades.'],
    ['Pedir pelo chat', 'Peça uma tarefa ou um hábito ao seu Soulmon; ele propõe e você confirma.'],
    ['Evolução', 'Três caminhos e uma forma final; a mudança acontece quando você toca.'],
    ['Oráculo', 'Suas respostas geram a criatura e a linha de formas.'],
    ['Check-in e diário', 'Check-in da manhã e diário de aventuras.'],
    ['Forja', 'Foco, Caderno, Refúgio, Soulsmith e Hexsmith.'],
    ['Respiração e sono', 'Respirar com o Soulmon, sonhos e Pesadelo.'],
    ['Exploração', 'Passeio, Fenda Sem Fim e Calabouço.'],
    ['Arena', 'Torneio, Arena livre e Guerra de clãs.'],
    ['Jogos', 'Corrida com obstáculos, Fusão Elemental, Pedra · Papel · Tesoura, Chuva de Almas, Eco do Pet e Trilha do Pet.'],
    ['Missões', 'Objetivos para cumprir no jogo.'],
    ['Guilda', 'Entre por código ou procure um grupo que aceite pedidos; sem mensagens livres.'],
    ['Mercado', 'Itens, decoração e fundos.'],
    ['Widget Android', 'A criatura na tela inicial do celular.'],
  ],
  recH: 'Recursos para criadores', rec: 'Tudo separado por categoria: vídeos, imagens, criaturas e logo.',
  vidH: 'Vídeos', imgH: 'Imagens (capturas do jogo)',
  widH: 'Widgets', wid: 'O Soulmon na tela inicial do Android. Cada widget aparece sozinho e dentro de um celular.',
  widNomes: ['V-Pet (tela retrô)', 'Limpo (sobre o papel de parede)'], widCel: 'Os widgets num celular',
  steamH: 'Soulmon na Steam', steam: 'O jogo aberto no computador, com o Soulmon andando pela tela, falando e reagindo às tarefas.',
  contatoH: 'Contato', contato: 'Imprensa e criadores:', play: 'Ficha na Play Store', breve: 'Disponível em breve na Google Play.', voltar: 'Voltar ao site',
};
const IMPRENSA_EN: typeof IMPRENSA_PT = {
  titulo: 'Press and creators', desc: 'Soulmon logo, creatures, texts and fact sheet for coverage.',
  intro: 'Soulmon material for articles, videos and streams. Feel free to use it when covering the game.',
  fichaH: 'Fact sheet', ficha: [
    ['Name', 'Soulmon'], ['Developer', 'Mateus Sperandio'],
    ['Android', 'Early access from December 1st, 2026; official launch on January 1st, 2027 (Play Store)'],
    ['Windows', 'Steam version planned for early 2027'], ['Languages', 'Portuguese, English, Spanish (Latin America), Japanese, Simplified Chinese, Traditional Chinese and Russian'],
    ['Price', 'Free to join. Free mode goes from the egg to the first stage, with a demo character. The Oracle-generated creature and further evolutions are part of a one-time purchase; there are other optional real-money purchases'],
    ['AI', 'The creature image and lines are generated by artificial intelligence'], ['Age', '18+'],
  ],
  curtaH: 'Short description', curta: 'A creature born from your answers. It takes new forms as your days do.',
  longaH: 'Long description', longa: [
    'Soulmon is a game in which your creature is born from your answers and takes new forms from what you do.',
    'You answer the Oracle, and the creature’s line of forms is generated from those answers. On the other side of the screen, your day is what gives it a body: real tasks and habits become energy and a leaning between three paths, Power, Harmony and Benevolence. When the path is ready, you are the one who taps for it to change.',
    'You can care for your creature, talk to it and ask it in the chat to create a task or a habit. Beyond your routine there is exploration, duels, games, guilds, a market and decoration.',
    'Free mode goes from the egg to the first stage, with a demo character. A creature of your own, generated by the Oracle, and the further evolutions are part of a one-time purchase.',
  ],
  logosH: 'Logos', logoNomes: ['Full logo', 'Compact logo'], baixar: 'Download PNG', zipLogos: 'Download the logos (ZIP)',
  arvH: 'Creatures and evolutions', arv: 'Four complete lines: the starting form, the three paths and the final form, which requires all three paths at the top. These are example creatures. Tap one to download it.', zipArv: 'Download all (ZIP, transparent PNG)',
  linhas: { fogo: 'Fire', fada: 'Fairy', planta: 'Plant', noturno: 'Noturno' } as Record<string, string>,
  npcH: 'Characters (NPCs)', npc: 'The characters you meet around the game. Tap one to download it.', zipNpc: 'Download all NPCs (ZIP, transparent PNG)',
  feitoH: 'What you can do', feitos: [
    ['Tasks and habits', 'Your own, from real life, weighted by effort, with an activity catalog.'],
    ['Ask in the chat', 'Ask your Soulmon for a task or a habit; it proposes and you confirm.'],
    ['Evolution', 'Three paths and a final form; the change happens when you tap.'],
    ['Oracle', 'Your answers generate the creature and its line of forms.'],
    ['Check-in and diary', 'A morning check-in and an adventure diary.'],
    ['Forge', 'Focus, Journal, Refuge, Soulsmith and Hexsmith.'],
    ['Breathing and sleep', 'Breathe with your Soulmon, dreams and Nightmare.'],
    ['Exploration', 'Stroll, Endless Rift and Dungeon.'],
    ['Arena', 'Tournament, Open Arena and Clan War.'],
    ['Games', 'Obstacle Run, Elemental Fusion, Rock · Paper · Scissors, Soul Barrage, Pet’s Echo and Pet Trail.'],
    ['Missions', 'In-game goals to complete.'],
    ['Guild', 'Join by code or find a group that accepts requests; no free-text messages.'],
    ['Market', 'Items, decor and backgrounds.'],
    ['Android widget', 'Your creature on the phone home screen.'],
  ],
  recH: 'Resources for creators', rec: 'Everything sorted by category: videos, images, creatures and logo.',
  vidH: 'Videos', imgH: 'Images (in-game screenshots)',
  widH: 'Widgets', wid: 'Soulmon on the Android home screen. Each widget on its own and inside a phone.',
  widNomes: ['V-Pet (retro screen)', 'Clear (on the wallpaper)'], widCel: 'The widgets on a phone',
  steamH: 'Soulmon on Steam', steam: 'The game open on the computer, with Soulmon walking across the screen, talking and reacting to tasks.',
  contatoH: 'Contact', contato: 'Press and creators:', play: 'Play Store page', breve: 'Coming soon to Google Play.', voltar: 'Back to the site',
};
export const IMPRENSA = porLinguas<typeof IMPRENSA_PT>(IMPRENSA_PT, IMPRENSA_EN, 'imprensa');

type Blocos = [string, string[]][];
const BLOCOS_PT: Blocos = [
  ['Quem cuida dos dados', [`Mateus Sperandio, responsável pelo projeto Soulmon. Contato: ${CONTATO}.`]],
  ['O que o site mede', ['Este site não pede cadastro nem e-mail.', 'Contamos, somados por dia: visitas, rolagem, tempo na página, seções vistas e cliques nos botões principais, com idioma, tipo de aparelho, país, categoria do site de origem e origem da campanha (UTM). Esses contadores não têm identificador de pessoa.', 'Uma ferramenta própria de estatística registra cada evento (página, cliques com o destino ou o texto do botão, seções, tempo, rolagem e interação com conteúdo incorporado) com data e hora, idioma, domínio de origem, UTM, país, tipo de aparelho, navegador, faixa de largura da tela, o número da sessão, um número da página vista e o código diário descrito abaixo.', 'Para contar visitas, ela usa um número de sessão guardado no seu navegador, que some quando a aba é fechada, e um código diário calculado a partir do IP, do navegador e de uma chave que muda a cada dia. IP e identificação do navegador não são gravados; o código diário e as chaves usadas ficam guardados no banco.']],
  ['Para quê', ['Saber quais partes do site funcionam e de onde vêm as visitas. Não vendemos esses dados nem os usamos para anúncios.']],
  ['Quem processa', ['Cloudflare: hospedagem, banco de dados e estatística de visitas sem cookies.']],
  ['Por quanto tempo', ['Os registros de estatística, os contadores diários e as chaves diárias são apagados depois de 13 meses.']],
  ['Quem se cadastrou antes', ['Se você se cadastrou pelo formulário antigo, guardamos o e-mail da conta Google e um código derivado dele (para evitar duplicatas), idioma, origem da visita, versão da política, datas do cadastro e do aceite, o número da leva e as datas do convite, da instalação, da entrada no teste e do último uso.', 'Esses cadastros são apagados 12 meses depois do cadastro, ou antes se você pedir. Podem existir por até 7 dias no backup automático do banco.']],
  ['Seus direitos', [`Para pedir acesso, correção ou remoção, escreva para ${CONTATO}; no caso de cadastro, use o próprio endereço cadastrado.`]],
  ['Cookies', ['Este site não grava cookies próprios.']],
  ['O jogo', ['Esta política cobre só o site. O uso do app segue os termos e a política do app.']],
];
const BLOCOS_EN: Blocos = [
  ['Who looks after the data', [`Mateus Sperandio, who runs the Soulmon project. Contact: ${CONTATO}.`]],
  ['What the site measures', ['This site asks for no sign-up and no email.', 'We count, added up per day: visits, scrolling, time on page, sections seen and clicks on the main buttons, with language, device type, country, referrer category and campaign source (UTM). These counters carry no personal identifier.', 'Our own statistics tool records each event (page, clicks with the destination or button text, sections, time, scrolling and interaction with embedded content) with date and time, language, referring domain, UTM, country, device type, browser, screen width range, the session number, a page view number and the daily code described below.', 'To count visits it uses a session number kept in your browser, which disappears when the tab is closed, and a daily code computed from your IP address, your browser and a key that changes every day. The IP address and browser identification are not stored; the daily code and the keys used are kept in the database.']],
  ['What for', ['To learn which parts of the site work and where visits come from. We do not sell this data or use it for advertising.']],
  ['Who processes it', ['Cloudflare: hosting, database and cookieless visit statistics.']],
  ['How long', ['Statistics records, daily counters and daily keys are deleted after 13 months.']],
  ['If you signed up before', ['If you signed up through the old form, we keep your Google account email and a code derived from it (to avoid duplicates), language, visit source, policy version, sign-up and acceptance dates, the wave number and the invite, install, test opt-in and last use dates.', 'These sign-ups are deleted 12 months after the sign-up, or sooner if you ask. They may exist for up to 7 days in the automatic database backup.']],
  ['Your rights', [`To request access, correction or removal, write to ${CONTATO}; for a sign-up, use the signed-up address.`]],
  ['Cookies', ['This site sets no cookies of its own.']],
  ['The game', ['This policy covers only the site. Using the app follows the app terms and policy.']],
];
const PRIV_PT = { blocos: BLOCOS_PT, titulo: 'Privacidade do site', resumo: 'Que dados o site do Soulmon mede.', versao: 'Versão 2, 2026.' };
const PRIV_EN = { blocos: BLOCOS_EN, titulo: 'Site privacy', resumo: 'What data the Soulmon site measures.', versao: 'Version 2, 2026.' };
export const PRIV = porLinguas<typeof PRIV_EN>(PRIV_PT, PRIV_EN, 'priv');

// Landing D (LandingD.astro): textos soltos que ficavam dentro do componente.
const D_PT = {
  h1: 'Evolua sua vida. Evolua seu jogo.',
  quiz: 'Faça o quiz de personalidade e descubra qual Soulmon desperta em você.',
  // Dono, 30/11: dizer na própria página o que é grátis e o que é compra única.
  gratis: 'Grátis: do ovo ao primeiro estágio, com um personagem de demonstração. Compra única: a sua criatura do Oráculo e as evoluções.',
  nav: { rotulo: 'Navegação', menu: 'Seções', idioma: 'Idioma', secoes: [['como-funciona', 'Como funciona'], ['seu-soulmon', 'Seu Soulmon'], ['universo', 'Mundo'], ['recursos', 'Em ação'], ['steam', 'Steam'], ['premios', 'Prêmios'], ['perguntas', 'Perguntas'], ['sobre', 'Sobre mim']] as [string, string][] },
  press: 'Press release', imprensa: 'Imprensa', escolha: 'Escolha o idioma',
};
const D_EN: typeof D_PT = {
  h1: 'Evolve your life. Evolve your game.',
  quiz: 'Take the personality quiz and discover which Soulmon awakens in you.',
  gratis: 'Free: from the egg to the first stage, with a demo character. One-time purchase: your Oracle creature and the evolutions.',
  nav: { rotulo: 'Navigation', menu: 'Sections', idioma: 'Language', secoes: [['como-funciona', 'How it works'], ['seu-soulmon', 'Your Soulmon'], ['universo', 'World'], ['recursos', 'In action'], ['steam', 'Steam'], ['premios', 'Rewards'], ['perguntas', 'FAQ'], ['sobre', 'About me']] },
  press: 'Press release', imprensa: 'Press', escolha: 'Choose your language',
};
export const D = porLinguas<typeof D_PT>(D_PT, D_EN, 'd');
export { LANGS };
