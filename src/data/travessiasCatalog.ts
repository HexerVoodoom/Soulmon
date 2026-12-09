/**
 * TRAVESSIAS (Crossings) — o CATÁLOGO: as oito regiões do Passeio, os desafios
 * de cada uma e o que o pet traz de lá. Só dados; tipos em `types/travessias.ts`.
 *
 * Fontes: `docs/PROPOSTA-MISSOES-EXPLORACAO.md`, pareceres em
 * `docs/reviews/2026-09-30-missoes/`, bíblia `docs/NARRATIVA-E-UNIVERSO.md`
 * (§7.2 para os glimpses, L1..L12 e §12 para a voz).
 *
 * REGRAS DE CONTEÚDO QUE ESTE ARQUIVO SEGUE (e que quem editar tem de seguir):
 *
 * 1. Desafio = UM ato qualitativo fora do cotidiano (primeira vez, lugar novo,
 *    contato, experimentar uma vez o próximo nível de um hábito). Nunca
 *    quantidade, sequência de dias, prazo.
 * 2. A barra sobe por AMPLITUDE: as 7 áreas se espalham pelas 7 regiões, cada
 *    uma ao menos 5 vezes (D-86: 45 no total; áreas podem repetir entre regiões); nenhuma região é maior, mais difícil ou prêmio (bíblia §7.2).
 * 3. Os 6 ou 7 desafios de uma região (D-86, 08/12/2026) são de áreas diferentes, e cada região tem ao
 *    menos uma opção solitária (no máximo UM desafio `social` por região).
 * 4. Versão pequena: ato na vida real, ≤ 10 min, em casa, sem gasto. A do
 *    desafio social NUNCA envolve contato (psicologia R-5).
 * 5. Social é só com quem a pessoa já conhece fora da internet ("alguém de
 *    quem você sente falta", "alguém próximo"); nunca "alguém com quem não
 *    fala há meses", nunca desconhecido, nunca encontro marcado (04 R-2).
 * 5b. Piso 13+ (04 R-1, `minAge: 13`): lugar novo só público, perto, de dia,
 *    "sozinho ou com alguém"; nada de trilha, água, altura, noite; nada de
 *    postar/filmar/compartilhar; nenhuma marca ou lugar nomeado; a palavra
 *    "desafio"/"challenge" não aparece no texto do jogador (04 R-3, R-5, R-6).
 * 6. Filtro do catálogo: nada de dieta, jejum, peso, sono por duração, gasto,
 *    risco físico, álcool, noite, lugar isolado, exposição, tratamento.
 * 7. O texto fala do ATO (forma de convite: gerúndio em EN, infinitivo em PT),
 *    nunca do prêmio; sem imperativo de cobrança.
 * 8. Achados: 1ª pessoa do pet, passado, contando o que viu. Nunca avalia a
 *    pessoa, nunca "você fez". Emoji só de Emoji 11 ou anterior (ver
 *    `styles/emojiSuportado.contract.test.ts`) e nenhum repete o
 *    `ADVENTURE_CATALOG`.
 * 9. O desafio de hábito vem por último na região: nunca é a opção destacada
 *    (psicologia §2, risco de overjustification).
 */
import type { Region } from '../types/travessias';

export const REGIONS: readonly Region[] = [
  // ── campina — casa, sempre aberta ────────────────────────────────────────
  {
    id: 'campina',
    nameEn: 'Meadow', namePt: 'Campina',
    glimpseEn: 'Low grass, a lot of open space, and company everywhere.',
    glimpsePt: 'Grama baixa, muito espaço aberto e companhia por toda parte.',
    bgId: 'bg-campina',   // postal próprio (fundos-v2, 30/09/2026) — não vendido
    challenges: [],
    arrival: {
      id: 'trv-campina-chegada', emoji: '🌻',
      titleEn: 'The meadow, same as always', titlePt: 'A campina, como sempre',
      textEn: 'I walked the meadow from one side to the other. Everything was where I left it, and the grass was warm.',
      textPt: 'Andei a campina de um lado ao outro. Estava tudo onde eu deixei, e a grama estava morna.',
    },
    finds: [
      {
        id: 'trv-campina-espiga', emoji: '🌾',
        titleEn: 'The tallest stalk', titlePt: 'A haste mais alta',
        textEn: 'One stalk was taller than all the others. I stood next to it to compare. It won.',
        textPt: 'Uma haste estava mais alta que todas as outras. Fiquei do lado dela para comparar. Ela ganhou.',
      },
      {
        id: 'trv-campina-abelha', emoji: '🐝',
        titleEn: 'A bee with somewhere to be', titlePt: 'Uma abelha com compromisso',
        textEn: 'A bee flew past me three times. Each time it looked busier. I let it through.',
        textPt: 'Uma abelha passou por mim três vezes. Cada vez parecia mais ocupada. Deixei ela passar.',
      },
      {
        id: 'trv-campina-borboleta', emoji: '🦋',
        titleEn: 'Company for a stretch', titlePt: 'Companhia por um trecho',
        textEn: 'A butterfly walked with me for a while, or flew, really. Then it turned left and I kept going.',
        textPt: 'Uma borboleta veio comigo um pedaço, voando, na verdade. Depois ela virou à esquerda e eu segui.',
      },
      {
        id: 'trv-campina-trevo', emoji: '🍀',
        titleEn: 'A clover with one leaf too many', titlePt: 'Um trevo com uma folha a mais',
        textEn: 'I counted the leaves twice to be sure. I left it growing there so it can stay that way.',
        textPt: 'Contei as folhas duas vezes para ter certeza. Deixei ele ali crescendo, para continuar assim.',
      },
      {
        id: 'trv-campina-arco', emoji: '🌈',
        titleEn: 'Where the colours touched down', titlePt: 'Onde as cores encostavam',
        textEn: 'I tried to reach the spot where the colours met the grass. It kept moving over a little. It was a good walk anyway.',
        textPt: 'Tentei chegar no ponto onde as cores encostavam na grama. Ele sempre andava um pouco para o lado. Foi uma boa caminhada mesmo assim.',
      },
    ],
  },

  // ── floresta ─────────────────────────────────────────────────────────────
  {
    id: 'floresta',
    nameEn: 'Forest', namePt: 'Floresta',
    glimpseEn: 'Green over everything, layer on layer; what lies underneath you can only guess.',
    glimpsePt: 'Verde cobrindo tudo, camada sobre camada; o que há por baixo só se adivinha.',
    bgId: 'bg-forest',
    challenges: [
      {
        id: 'trv-c-floresta-1', area: 'corpo', minAge: 13,
        textEn: 'Trying, once, a way of moving your body you have never tried, like a dance, a new stretch or a ball game.',
        textPt: 'Experimentar, uma vez, um jeito de mexer o corpo que você nunca tentou, como uma dança, um alongamento novo ou um jogo de bola.',
        smallEn: '5 minutes of moving your body in a way that is new to you, sitting or standing.',
        smallPt: '5 minutos mexendo o corpo de um jeito novo para você, sentado ou de pé.',
      },
      {
        id: 'trv-c-floresta-2', area: 'criar', minAge: 13,
        textEn: 'Making something with your hands that you have never made before.',
        textPt: 'Fazer com as mãos alguma coisa que você nunca fez.',
        smallEn: '5 minutes of doodling on whatever paper is nearby.',
        smallPt: '5 minutos rabiscando no papel que estiver por perto.',
      },
      {
        id: 'trv-c-floresta-3', area: 'aprender', minAge: 13,
        textEn: 'Learning the name of a tree, plant or bird you see often, and one thing about how it lives.',
        textPt: 'Descobrir o nome de uma árvore, planta ou pássaro que você vê sempre, e uma coisa sobre como ele vive.',
        smallEn: '5 minutes reading about something that grows near where you live.',
        smallPt: '5 minutos lendo sobre algo que cresce perto de onde você mora.',
      },
      {
        id: 'trv-c-floresta-4', area: 'social', minAge: 13,
        textEn: 'Asking someone close to you, at home or by message, where a name came from: theirs, a pet’s, a street’s.',
        textPt: 'Perguntar a alguém próximo, em casa ou por mensagem, de onde veio um nome: o dele, o de um bicho, o de uma rua.',
        smallEn: '5 minutes writing down where you think your own name came from.',
        smallPt: '5 minutos escrevendo de onde você acha que veio o seu próprio nome.',
      },
      {
        id: 'trv-c-floresta-6', area: 'casa', minAge: 13,
        textEn: 'Having breakfast food for dinner, or dinner food in the morning, just once.',
        textPt: 'Comer comida de café da manhã no jantar, ou de jantar de manhã, uma vez só.',
        smallEn: 'Swapping one thing on today’s plate.',
        smallPt: 'Trocar uma coisa do prato de hoje.',
      },
      {
        id: 'trv-c-floresta-5', area: 'habito', minAge: 13,
        textEn: 'Doing one of your habits once with your other hand, or in the opposite order from usual.',
        textPt: 'Fazer um dos seus hábitos uma vez com a outra mão, ou na ordem contrária à de sempre.',
        smallEn: '5 minutes doing one small everyday thing with your other hand.',
        smallPt: '5 minutos fazendo uma coisinha do dia a dia com a outra mão.',
      },
    ],
    arrival: {
      id: 'trv-floresta-chegada', emoji: '🌲',
      titleEn: 'Under the first branches', titlePt: 'Debaixo dos primeiros galhos',
      textEn: 'The forest let me in slowly. The light came down green, and the ground was soft from so many years of leaves.',
      textPt: 'A floresta me deixou entrar devagar. A luz chegava verde, e o chão era macio de tantos anos de folha.',
    },
    finds: [
      {
        id: 'trv-floresta-cogumelo', emoji: '🍄',
        titleEn: 'A ring of mushrooms', titlePt: 'Uma roda de cogumelos',
        textEn: 'They grew in a perfect circle. I sat in the middle for a while and nothing happened, which was nice.',
        textPt: 'Eles cresciam num círculo perfeito. Sentei no meio um tempo e nada aconteceu, o que foi bom.',
      },
      {
        id: 'trv-floresta-coruja', emoji: '🦉',
        titleEn: 'Someone awake in the daytime', titlePt: 'Alguém acordado de dia',
        textEn: 'An owl opened one eye when I passed. Just one. I think that means we are fine.',
        textPt: 'Uma coruja abriu um olho quando eu passei. Só um. Acho que isso quer dizer que estamos bem.',
      },
      {
        id: 'trv-floresta-semente', emoji: '🌰',
        titleEn: 'A seed with a hat', titlePt: 'Uma semente de chapéu',
        textEn: 'I found a seed wearing a little hat. I tried the hat on. It did not fit, so I gave it back.',
        textPt: 'Achei uma semente usando um chapeuzinho. Experimentei o chapéu. Não serviu, então devolvi.',
      },
      {
        id: 'trv-floresta-esquilo', emoji: '🐿️',
        titleEn: 'The one who hides things', titlePt: 'Quem esconde as coisas',
        textEn: 'A squirrel buried something and then looked straight at me. I promised I did not see where.',
        textPt: 'Um esquilo enterrou alguma coisa e depois olhou bem para mim. Prometi que não vi onde.',
      },
      {
        id: 'trv-floresta-folhas', emoji: '🍂',
        titleEn: 'A deep pile of leaves', titlePt: 'Um monte fundo de folhas',
        textEn: 'The leaves were piled up past my ears. I jumped in once. Then again, to be sure it was as good as the first time.',
        textPt: 'As folhas passavam das minhas orelhas. Pulei uma vez. Depois de novo, para ver se era tão bom quanto a primeira.',
      },
    ],
  },

  // ── oceano ───────────────────────────────────────────────────────────────
  {
    id: 'oceano',
    nameEn: 'Ocean', namePt: 'Oceano',
    glimpseEn: 'Layers stacked down into the dark, and nothing with a straight edge.',
    glimpsePt: 'Camadas descendo rumo ao escuro, e nada com borda reta.',
    bgId: 'bg-ocean',
    challenges: [
      {
        id: 'trv-c-oceano-1', area: 'social', minAge: 13,
        textEn: 'Writing to someone you miss.',
        textPt: 'Escrever para alguém de quem você sente falta.',
        smallEn: 'Writing, just for yourself, the first line you would send them.',
        smallPt: 'Escrever, só para você, a primeira frase que mandaria para essa pessoa.',
      },
      {
        id: 'trv-c-oceano-2', area: 'mente', minAge: 13,
        textEn: 'Listening to a whole album you have never heard, doing nothing else while it plays.',
        textPt: 'Ouvir um disco inteiro que você nunca ouviu, sem fazer mais nada enquanto ele toca.',
        smallEn: 'Listening to one new song with your eyes closed.',
        smallPt: 'Ouvir uma música nova de olhos fechados.',
      },
      {
        id: 'trv-c-oceano-3', area: 'casa', minAge: 13,
        textEn: 'Cooking something new with what you already have at home.',
        textPt: 'Cozinhar algo novo com o que você já tem em casa.',
        smallEn: 'Tasting a combination you have never tried, with something from your kitchen.',
        smallPt: 'Provar uma combinação que você nunca experimentou, com algo da sua cozinha.',
      },
      {
        id: 'trv-c-oceano-4', area: 'corpo', minAge: 13,
        textEn: 'Walking barefoot for a while, somewhere safe, on a ground your feet never feel: grass, sand, a cold floor.',
        textPt: 'Andar descalço um tempo, num lugar seguro, num chão que seus pés nunca sentem: grama, areia, piso frio.',
        smallEn: '5 minutes barefoot at home, paying attention to what the floor feels like.',
        smallPt: '5 minutos descalço em casa, prestando atenção em como é o chão.',
      },
      {
        id: 'trv-c-oceano-5', area: 'aprender', minAge: 13,
        textEn: 'Learning a few words of a language you have never studied, enough to say good morning and thank you.',
        textPt: 'Aprender umas palavras de uma língua que você nunca estudou, o bastante para dizer bom dia e obrigado.',
        smallEn: '5 minutes listening to a language you do not speak and guessing what it says.',
        smallPt: '5 minutos ouvindo uma língua que você não fala e adivinhando o que ela diz.',
      },
      {
        id: 'trv-c-oceano-6', area: 'criar', minAge: 13,
        textEn: 'Taking a photo that makes something boring at home look beautiful.',
        textPt: 'Tirar uma foto que deixe bonita uma coisa sem graça da sua casa.',
        smallEn: 'Finding the angle, no photo needed.',
        smallPt: 'Achar o ângulo, sem precisar fotografar.',
      },
    ],
    arrival: {
      id: 'trv-oceano-chegada', emoji: '🌊',
      titleEn: 'Where the water starts', titlePt: 'Onde a água começa',
      textEn: 'I stood where the water starts and let it come to me. It came, went back, and came again. I stayed a long time.',
      textPt: 'Fiquei onde a água começa e deixei ela vir até mim. Ela veio, voltou e veio de novo. Fiquei um tempão.',
    },
    finds: [
      {
        id: 'trv-oceano-peixe', emoji: '🐠',
        titleEn: 'A fish in three colours', titlePt: 'Um peixe de três cores',
        textEn: 'It swam around me once to look. I swam around it once too. That seemed fair.',
        textPt: 'Ele nadou uma volta em mim para olhar. Eu dei uma volta nele também. Pareceu justo.',
      },
      {
        id: 'trv-oceano-polvo', emoji: '🐙',
        titleEn: 'The one who changed colour', titlePt: 'Quem mudou de cor',
        textEn: 'An octopus turned the colour of the rock, then the colour of the sand. It was still the same octopus the whole time.',
        textPt: 'Um polvo ficou da cor da pedra, depois da cor da areia. Era o mesmo polvo o tempo todo.',
      },
      {
        id: 'trv-oceano-caranguejo', emoji: '🦀',
        titleEn: 'Walking sideways', titlePt: 'Andando de lado',
        textEn: 'A crab showed me how to walk sideways. I got it on the third try. It is harder than it looks.',
        textPt: 'Um caranguejo me mostrou como andar de lado. Consegui na terceira. É mais difícil do que parece.',
      },
      {
        id: 'trv-oceano-baleia', emoji: '🐋',
        titleEn: 'A song from far below', titlePt: 'Um canto lá de baixo',
        textEn: 'Something very big sang from deep down. I could feel it in my belly more than hear it.',
        textPt: 'Alguma coisa muito grande cantou lá do fundo. Senti mais na barriga do que ouvi.',
      },
      {
        id: 'trv-oceano-ancora', emoji: '⚓',
        titleEn: 'Something heavy that stays put', titlePt: 'Uma coisa pesada que fica',
        textEn: 'There was an old anchor in the sand, all covered in tiny shells. Everything around it moved. It did not.',
        textPt: 'Tinha uma âncora velha na areia, toda coberta de conchinhas. Tudo em volta se mexia. Ela não.',
      },
    ],
  },

  // ── deserto ──────────────────────────────────────────────────────────────
  {
    id: 'deserto',
    nameEn: 'Desert', namePt: 'Deserto',
    glimpseEn: 'Bare ground as far as you can see, and a long way between one light and the next.',
    glimpsePt: 'Chão nu a perder de vista, e um longo caminho entre uma luz e a próxima.',
    bgId: 'bg-desert',
    challenges: [
      {
        id: 'trv-c-deserto-1', area: 'casa', minAge: 13,
        textEn: 'Rearranging one corner of your home so that only what you use is left in it.',
        textPt: 'Organizar um canto da sua casa de um jeito novo, para que fique nele só o que você usa.',
        smallEn: '5 minutes clearing one drawer or one shelf.',
        smallPt: '5 minutos liberando uma gaveta ou uma prateleira.',
      },
      {
        id: 'trv-c-deserto-2', area: 'mente', minAge: 13,
        textEn: 'Spending a good while without screens, somewhere you like.',
        textPt: 'Passar um bom tempo sem tela, num lugar de que você gosta.',
        smallEn: '5 minutes without a screen, looking at the sky or out of a window.',
        smallPt: '5 minutos sem tela, olhando o céu ou uma janela.',
      },
      {
        id: 'trv-c-deserto-4', area: 'social', minAge: 13,
        textEn: 'Telling someone close to you, in person or by message, one specific thing they did that stayed with you.',
        textPt: 'Contar a alguém próximo, pessoalmente ou por mensagem, uma coisa que ele fez e que ficou com você.',
        smallEn: '5 minutes writing down, just for you, something someone did that stayed with you.',
        smallPt: '5 minutos escrevendo, só para você, algo que alguém fez e que ficou com você.',
      },
      {
        id: 'trv-c-deserto-5', area: 'criar', minAge: 13,
        textEn: 'Writing a short poem about the most boring object in the room.',
        textPt: 'Escrever um poema curto sobre o objeto mais sem graça do cômodo.',
        smallEn: '5 minutes describing one ordinary object as if it were treasure.',
        smallPt: '5 minutos descrevendo um objeto comum como se fosse um tesouro.',
      },
      {
        id: 'trv-c-deserto-6', area: 'corpo', minAge: 13,
        textEn: 'Taking the longest route back home on purpose.',
        textPt: 'Voltar para casa pelo caminho mais longo, de propósito.',
        smallEn: 'Going around the block once.',
        smallPt: 'Dar uma volta no quarteirão.',
      },
      {
        id: 'trv-c-deserto-7', area: 'aprender', minAge: 13,
        textEn: 'Picking up a book from a section you’d never look at and reading the first pages.',
        textPt: 'Pegar um livro de uma seção que você nunca olharia e ler as primeiras páginas.',
        smallEn: 'Reading the first page of any book you have at home.',
        smallPt: 'Ler a primeira página de qualquer livro que você tem em casa.',
      },
      {
        id: 'trv-c-deserto-3', area: 'habito', minAge: 13,
        textEn: 'Trying, just once, the next level of one of your habits.',
        textPt: 'Experimentar, uma vez só, o próximo nível de um hábito seu.',
        smallEn: '2 minutes of that next level.',
        smallPt: '2 minutos desse próximo nível.',
      },
    ],
    arrival: {
      id: 'trv-deserto-chegada', emoji: '🏜️',
      titleEn: 'A lot of quiet', titlePt: 'Muito silêncio',
      textEn: 'The desert was so quiet I could hear my own steps. I walked a long way just to keep hearing them.',
      textPt: 'O deserto era tão quieto que eu ouvia meus próprios passos. Andei um bom pedaço só para continuar ouvindo.',
    },
    finds: [
      {
        id: 'trv-deserto-cacto', emoji: '🌵',
        titleEn: 'A flower on a cactus', titlePt: 'Uma flor no cacto',
        textEn: 'Out of all that dry, one cactus had a pink flower on top. I did not touch it. I just looked for a long time.',
        textPt: 'No meio de tanto seco, um cacto tinha uma flor rosa em cima. Não encostei. Só olhei um tempão.',
      },
      {
        id: 'trv-deserto-lagarto', emoji: '🦎',
        titleEn: 'Sunbathing lessons', titlePt: 'Aula de tomar sol',
        textEn: 'A lizard lay on a warm stone without moving at all. I lay on the stone next to it. We were very good at it.',
        textPt: 'Um lagarto deitou numa pedra quente sem se mexer nada. Deitei na pedra do lado. Fomos ótimos nisso.',
      },
      {
        id: 'trv-deserto-estrela', emoji: '⭐',
        titleEn: 'One star, then all of them', titlePt: 'Uma estrela, depois todas',
        textEn: 'First there was one star. I blinked and there were more than I could count. I stopped counting and just looked.',
        textPt: 'Primeiro tinha uma estrela. Pisquei e já eram mais do que dava para contar. Parei de contar e fiquei olhando.',
      },
      {
        id: 'trv-deserto-camelo', emoji: '🐫',
        titleEn: 'Someone who knew the way', titlePt: 'Alguém que sabia o caminho',
        textEn: 'A camel walked slowly past, like it knew exactly where it was going. I followed for a bit. It did know.',
        textPt: 'Um camelo passou devagar, como quem sabe bem para onde vai. Segui um pouco. Ele sabia mesmo.',
      },
      {
        id: 'trv-deserto-nascer', emoji: '🌅',
        titleEn: 'The sand turning orange', titlePt: 'A areia ficando laranja',
        textEn: 'When the sun came up, all the sand changed colour at once. It took a long time to go back to normal.',
        textPt: 'Quando o sol subiu, a areia toda mudou de cor de uma vez. Demorou para voltar ao normal.',
      },
    ],
  },

  // ── picos ────────────────────────────────────────────────────────────────
  {
    id: 'picos',
    nameEn: 'Peaks', namePt: 'Picos',
    glimpseEn: 'Tall, thin shapes against the sky, with a light burning at the very top.',
    glimpsePt: 'Formas altas e finas contra o céu, com uma luz acesa lá no topo.',
    bgId: 'bg-cloudsea',
    challenges: [
      {
        id: 'trv-c-picos-1', area: 'corpo', minAge: 13,
        textEn: 'Walking, by daylight, down a street near you that you have never taken, on your own or with someone.',
        textPt: 'Andar, de dia, por uma rua perto de você por onde nunca passou, sozinho ou com alguém.',
        smallEn: '5 minutes by an open window, stretching as tall as your body likes.',
        smallPt: '5 minutos numa janela aberta, se esticando o quanto o corpo quiser.',
      },
      {
        id: 'trv-c-picos-2', area: 'aprender', minAge: 13,
        textEn: 'Finding out how something you use every day works on the inside.',
        textPt: 'Descobrir como funciona por dentro alguma coisa que você usa todo dia.',
        smallEn: '5 minutes reading about how one object in your room is made.',
        smallPt: '5 minutos lendo sobre como é feito um objeto do seu quarto.',
      },
      {
        id: 'trv-c-picos-3', area: 'social', minAge: 13,
        textEn: 'Asking someone close to you, at home or by message, to teach you something they know how to do.',
        textPt: 'Pedir para alguém próximo, em casa ou por mensagem, ensinar algo que essa pessoa sabe fazer.',
        smallEn: 'Writing down, just for yourself, something you would like to learn from someone.',
        smallPt: 'Anotar, só para você, algo que gostaria de aprender com alguém.',
      },
      {
        id: 'trv-c-picos-4', area: 'mente', minAge: 13,
        textEn: 'Eating one meal slowly and in silence, as if you were tasting each thing for the first time.',
        textPt: 'Comer uma refeição devagar e em silêncio, como se provasse cada coisa pela primeira vez.',
        smallEn: '5 minutes eating one single thing very slowly.',
        smallPt: '5 minutos comendo uma coisa só, bem devagar.',
      },
      {
        id: 'trv-c-picos-6', area: 'casa', minAge: 13,
        textEn: 'Eating a meal in a spot where you’ve never eaten before, even at home.',
        textPt: 'Fazer uma refeição num lugar onde você nunca comeu, nem que seja dentro de casa.',
        smallEn: 'Drinking water in a different spot.',
        smallPt: 'Tomar uma água num canto diferente.',
      },
      {
        id: 'trv-c-picos-5', area: 'habito', minAge: 13,
        textEn: 'Explaining one of your habits to someone close to you, at home or by message, the way you would teach it.',
        textPt: 'Explicar um dos seus hábitos a alguém próximo, em casa ou por mensagem, do jeito que você ensinaria.',
        smallEn: '5 minutes writing how you would explain one of your habits.',
        smallPt: '5 minutos escrevendo como você explicaria um dos seus hábitos.',
      },
    ],
    arrival: {
      id: 'trv-picos-chegada', emoji: '🏔️',
      titleEn: 'Above the clouds', titlePt: 'Acima das nuvens',
      textEn: 'I climbed until the clouds were below me. From up there everything looked small and very tidy.',
      textPt: 'Subi até as nuvens ficarem embaixo de mim. Lá de cima tudo parecia pequeno e muito arrumado.',
    },
    finds: [
      {
        id: 'trv-picos-aguia', emoji: '🦅',
        titleEn: 'Someone flying without flapping', titlePt: 'Alguém voando sem bater asa',
        textEn: 'A big bird floated on the wind and never once moved its wings. I held my arms out to try. The wind did not take me.',
        textPt: 'Um pássaro grande boiava no vento sem mexer as asas nenhuma vez. Abri os braços para tentar. O vento não me levou.',
      },
      {
        id: 'trv-picos-nuvem', emoji: '⛅',
        titleEn: 'A cloud at eye level', titlePt: 'Uma nuvem na altura do olho',
        textEn: 'A cloud came by at exactly my height. I walked into it. It was cold and wet and it smelled like nothing.',
        textPt: 'Uma nuvem passou bem na minha altura. Entrei nela. Era fria, molhada e não tinha cheiro de nada.',
      },
      {
        id: 'trv-picos-estrela', emoji: '🌠',
        titleEn: 'Closer to the stars', titlePt: 'Mais perto das estrelas',
        textEn: 'Up there the stars seemed near enough to reach. One slid across the sky. I saved it to show you.',
        textPt: 'Lá em cima as estrelas pareciam perto de alcançar. Uma escorregou pelo céu. Guardei para te mostrar.',
      },
      {
        id: 'trv-picos-cabra', emoji: '🐐',
        titleEn: 'A goat on a ledge', titlePt: 'Uma cabra na beirinha',
        textEn: 'A goat stood on a ledge thinner than my foot, chewing calmly. I stayed on the wide part and watched.',
        textPt: 'Uma cabra estava numa beirada mais fina que o meu pé, mastigando tranquila. Fiquei na parte larga olhando.',
      },
      {
        id: 'trv-picos-vento', emoji: '🌬️',
        titleEn: 'The wind at the top', titlePt: 'O vento lá do alto',
        textEn: 'The wind at the top blew my ears straight back. I faced it for as long as I could, then turned around and let it push me.',
        textPt: 'O vento lá no alto jogou minhas orelhas para trás. Encarei ele o quanto deu, depois virei e deixei ele me empurrar.',
      },
    ],
  },

  // ── pântano ──────────────────────────────────────────────────────────────
  {
    id: 'pantano',
    nameEn: 'Marsh', namePt: 'Pântano',
    glimpseEn: 'Half-settled ground, slow water, and nothing that needs to be finished.',
    glimpsePt: 'Chão meio assentado, água lenta, e nada que precise ficar pronto.',
    bgId: 'bg-swamp',
    challenges: [
      {
        id: 'trv-c-pantano-1', area: 'criar', minAge: 13,
        textEn: 'Starting something creative with no plan to finish it: a sketch, a tune, a page.',
        textPt: 'Começar algo criativo sem plano de terminar: um desenho, uma melodia, uma página.',
        smallEn: '5 minutes of drawing or writing that does not need to be finished.',
        smallPt: '5 minutos de desenho ou escrita que não precisa ficar pronto.',
      },
      {
        id: 'trv-c-pantano-2', area: 'casa', minAge: 13,
        textEn: 'Growing something from a seed or a scrap from your own kitchen.',
        textPt: 'Fazer brotar alguma coisa de uma semente ou de uma sobra da sua cozinha.',
        smallEn: 'Putting a bean or a kitchen scrap in a little water to see what happens.',
        smallPt: 'Pôr um feijão ou uma sobra da cozinha num pouco de água para ver o que acontece.',
      },
      {
        id: 'trv-c-pantano-4', area: 'corpo', minAge: 13,
        textEn: 'Standing on one foot, near a wall, while doing something ordinary like brushing your teeth, and switching sides halfway.',
        textPt: 'Ficar num pé só, perto de uma parede, enquanto faz uma coisa comum como escovar os dentes, e trocar de lado no meio.',
        smallEn: '5 minutes standing on one foot near a wall, then the other.',
        smallPt: '5 minutos num pé só perto de uma parede, depois no outro.',
      },
      {
        id: 'trv-c-pantano-5', area: 'mente', minAge: 13,
        textEn: 'Writing down, without stopping, every sound you can hear for a while, then reading the list back.',
        textPt: 'Anotar, sem parar, cada som que você consegue ouvir por um tempo, e depois reler a lista.',
        smallEn: '5 minutes with your eyes closed, picking out the sounds around you.',
        smallPt: '5 minutos de olhos fechados, separando os sons à sua volta.',
      },
      {
        id: 'trv-c-pantano-6', area: 'social', minAge: 13,
        textEn: 'Asking someone you know, like a relative or a friend, what they’d recommend you try, and going with it.',
        textPt: 'Perguntar para alguém que você conhece, tipo um parente ou um amigo, o que ele indica você experimentar, e seguir a dica.',
        smallEn: 'Picking something from a menu at random.',
        smallPt: 'Escolher algo do cardápio no chute.',
      },
      {
        id: 'trv-c-pantano-7', area: 'aprender', minAge: 13,
        textEn: 'Learning the chorus of a song in a language you don’t speak.',
        textPt: 'Aprender o refrão de uma música numa língua que você não fala.',
        smallEn: 'Learning one line of it.',
        smallPt: 'Aprender uma linha dela.',
      },
      {
        id: 'trv-c-pantano-3', area: 'habito', minAge: 13,
        textEn: 'Trying one of your habits once in a way you have wondered about.',
        textPt: 'Experimentar uma vez um hábito seu de um jeito que você tinha vontade de testar.',
        smallEn: '2 minutes of it done that new way.',
        smallPt: '2 minutos dele feito desse jeito novo.',
      },
    ],
    arrival: {
      id: 'trv-pantano-chegada', emoji: '🐸',
      titleEn: 'Where the ground is soft', titlePt: 'Onde o chão é mole',
      textEn: 'The marsh ground gave a little under every step. A frog said something at me, and I said something back.',
      textPt: 'O chão do pântano cedia um pouco a cada passo. Um sapo me disse alguma coisa, e eu respondi.',
    },
    finds: [
      {
        id: 'trv-pantano-pato', emoji: '🦆',
        titleEn: 'A row of ducks', titlePt: 'Uma fila de patos',
        textEn: 'Ducks crossed the water in a line. The last one was a little behind and nobody minded.',
        textPt: 'Uns patos cruzaram a água em fila. O último vinha um pouco atrás e ninguém se importou.',
      },
      {
        id: 'trv-pantano-nevoa', emoji: '🌫️',
        titleEn: 'Mist you could walk through', titlePt: 'Névoa de atravessar',
        textEn: 'The mist was so thick I could only see my own paws. I walked slowly and came out on the other side.',
        textPt: 'A névoa era tão grossa que eu só via minhas patas. Andei devagar e saí do outro lado.',
      },
      {
        id: 'trv-pantano-planta', emoji: '🌿',
        titleEn: 'A plant growing in water', titlePt: 'Uma planta que cresce na água',
        textEn: 'Some plants there grow with their feet in the water and do just fine. I put my feet in too, to see.',
        textPt: 'Umas plantas ali crescem com o pé na água e vão muito bem. Pus meus pés também, para ver.',
      },
      {
        id: 'trv-pantano-caracol', emoji: '🐌',
        titleEn: 'The slowest trip', titlePt: 'A viagem mais lenta',
        textEn: 'A snail was crossing a leaf. I watched the whole way. It took ages, and it got there.',
        textPt: 'Um caracol estava atravessando uma folha. Assisti o caminho todo. Demorou muito, e ele chegou.',
      },
      {
        id: 'trv-pantano-tartaruga', emoji: '🐢',
        titleEn: 'A rock that was not a rock', titlePt: 'Uma pedra que não era pedra',
        textEn: 'I sat on a rock in the water and the rock started to swim. I held on. It dropped me back at the edge.',
        textPt: 'Sentei numa pedra na água e a pedra começou a nadar. Segurei firme. Ela me deixou de volta na beira.',
      },
    ],
  },

  // ── cavernas ─────────────────────────────────────────────────────────────
  {
    id: 'cavernas',
    nameEn: 'Caves', namePt: 'Cavernas',
    glimpseEn: 'No light from outside; whatever glows in there glows on its own.',
    glimpsePt: 'Nenhuma luz de fora; o que brilha ali brilha por conta própria.',
    bgId: 'bg-cavernas',   // postal próprio (fundos-v2, 30/09/2026) — não vendido
    challenges: [
      {
        id: 'trv-c-cavernas-1', area: 'mente', minAge: 13,
        textEn: 'Spending an afternoon on something you enjoy just for yourself, with no need to show it to anyone.',
        textPt: 'Passar uma tarde em algo de que você gosta só para você, sem precisar mostrar para ninguém.',
        smallEn: '5 minutes of something you like, just for you.',
        smallPt: '5 minutos de algo de que você gosta, só para você.',
      },
      {
        id: 'trv-c-cavernas-2', area: 'criar', minAge: 13,
        textEn: 'Building something new out of things you already have at home.',
        textPt: 'Montar algo novo com coisas que você já tem em casa.',
        smallEn: '5 minutes folding a sheet of paper into any shape.',
        smallPt: '5 minutos dobrando uma folha de papel em qualquer forma.',
      },
      {
        id: 'trv-c-cavernas-3', area: 'social', minAge: 13,
        textEn: 'Sending someone you miss a memory of the two of you: a photo, a song, a joke only the two of you get.',
        textPt: 'Mandar para alguém de quem você sente falta uma lembrança de vocês dois: uma foto, uma música, uma piada que só vocês entendem.',
        smallEn: 'Choosing, just for yourself, the memory you would send them.',
        smallPt: 'Escolher, só para você, a lembrança que mandaria para essa pessoa.',
      },
      {
        id: 'trv-c-cavernas-4', area: 'casa', minAge: 13,
        textEn: 'Fixing something at home you keep stepping around: a loose button, a wobbly chair, a stuck drawer.',
        textPt: 'Consertar em casa aquela coisa que você vive contornando: um botão solto, uma cadeira bamba, uma gaveta emperrada.',
        smallEn: '5 minutes fixing the smallest broken thing in sight.',
        smallPt: '5 minutos consertando a menor coisa quebrada que estiver à vista.',
      },
      {
        id: 'trv-c-cavernas-5', area: 'aprender', minAge: 13,
        textEn: 'Learning the names of the clouds and finding out which ones are in the sky today.',
        textPt: 'Aprender os nomes das nuvens e descobrir quais estão no céu hoje.',
        smallEn: '5 minutes reading about one kind of cloud, from a window.',
        smallPt: '5 minutos lendo sobre um tipo de nuvem, da janela.',
      },
      {
        id: 'trv-c-cavernas-6', area: 'corpo', minAge: 13,
        textEn: 'Spending a stretch of the day doing simple things with your other hand.',
        textPt: 'Passar um tempo do dia fazendo coisas simples com a outra mão.',
        smallEn: 'Writing your name with the other hand.',
        smallPt: 'Escrever seu nome com a outra mão.',
      },
    ],
    arrival: {
      id: 'trv-cavernas-chegada', emoji: '🕯️',
      titleEn: 'The first glow inside', titlePt: 'O primeiro brilho lá dentro',
      textEn: 'It was dark at the entrance, and then the walls started glowing on their own. I walked in by their light.',
      textPt: 'Estava escuro na entrada, e aí as paredes começaram a brilhar sozinhas. Entrei com a luz delas.',
    },
    finds: [
      {
        id: 'trv-cavernas-cristal', emoji: '💎',
        titleEn: 'A stone that shines by itself', titlePt: 'Uma pedra que brilha sozinha',
        textEn: 'In a corner there was a stone that shone with no light on it at all. I kept it company for a while.',
        textPt: 'Num canto tinha uma pedra que brilhava sem luz nenhuma batendo nela. Fiz companhia para ela um pouco.',
      },
      {
        id: 'trv-cavernas-morcego', emoji: '🦇',
        titleEn: 'Neighbours upside down', titlePt: 'Vizinhos de cabeça para baixo',
        textEn: 'Some bats were sleeping upside down on the ceiling. I tried looking at the cave their way. It made me dizzy.',
        textPt: 'Uns morcegos dormiam de cabeça para baixo no teto. Tentei olhar a caverna do jeito deles. Fiquei tonto.',
      },
      {
        id: 'trv-cavernas-brilho', emoji: '✨',
        titleEn: 'Tiny lights on the walls', titlePt: 'Luzinhas nas paredes',
        textEn: 'The walls were full of tiny dots of light, like a sky that lives indoors. I lay down to look up at it.',
        textPt: 'As paredes estavam cheias de pontinhos de luz, como um céu que mora dentro de casa. Deitei para olhar para cima.',
      },
      {
        id: 'trv-cavernas-eco', emoji: '🎵',
        titleEn: 'A tune that came back', titlePt: 'Uma cantiga que voltou',
        textEn: 'I hummed a little tune and the cave hummed it back, a bit lower. We did a few rounds.',
        textPt: 'Cantarolei uma musiquinha e a caverna cantarolou de volta, um pouco mais grave. Fizemos umas rodadas.',
      },
      {
        id: 'trv-cavernas-espiral', emoji: '🌀',
        titleEn: 'A path that curled around', titlePt: 'Um caminho enrolado',
        textEn: 'One tunnel curled around and around and let me out right beside where I went in. I went through it twice.',
        textPt: 'Um túnel dava voltas e voltas e me soltava bem do lado de onde eu entrei. Passei por ele duas vezes.',
      },
    ],
  },

  // ── gelo ─────────────────────────────────────────────────────────────────
  {
    id: 'gelo',
    nameEn: 'Ice Fields', namePt: 'Campos de Gelo',
    glimpseEn: 'Everything exactly as it settled, ages ago, kept still like an archive.',
    glimpsePt: 'Tudo exatamente como assentou há eras, parado como um arquivo.',
    bgId: 'bg-snow',
    challenges: [
      {
        id: 'trv-c-gelo-1', area: 'aprender', minAge: 13,
        textEn: 'Learning where something very old near you came from: a place, an object, a word.',
        textPt: 'Descobrir de onde veio algo muito antigo perto de você: um lugar, um objeto, uma palavra.',
        smallEn: '5 minutes looking up where one word you use every day came from.',
        smallPt: '5 minutos procurando de onde veio uma palavra que você usa todo dia.',
      },
      {
        id: 'trv-c-gelo-2', area: 'corpo', minAge: 13,
        textEn: 'Visiting, by daylight, an old public place near you that you have never stepped into, like a library, a free museum or an old square, on your own or with someone.',
        textPt: 'Visitar, de dia, um lugar público antigo perto de você onde nunca entrou, como uma biblioteca, um museu gratuito ou uma praça antiga, sozinho ou com alguém.',
        smallEn: '5 minutes of slow stretching, holding each position still for a moment.',
        smallPt: '5 minutos de alongamento lento, parando um instante em cada posição.',
      },
      {
        id: 'trv-c-gelo-4', area: 'casa', minAge: 13,
        textEn: 'Cleaning something at home that everyone forgets exists: behind a door, under a sofa, the back of a shelf.',
        textPt: 'Limpar em casa algo que todo mundo esquece que existe: atrás de uma porta, embaixo do sofá, o fundo de uma prateleira.',
        smallEn: '5 minutes cleaning the one spot nobody ever looks at.',
        smallPt: '5 minutos limpando o cantinho para onde ninguém olha.',
      },
      {
        id: 'trv-c-gelo-5', area: 'criar', minAge: 13,
        textEn: 'Writing a letter to yourself, to open a long time from now.',
        textPt: 'Escrever uma carta para você mesmo, para abrir daqui a muito tempo.',
        smallEn: '5 minutes writing a few questions for the person you will be.',
        smallPt: '5 minutos escrevendo umas perguntas para quem você vai ser.',
      },
      {
        id: 'trv-c-gelo-6', area: 'social', minAge: 13,
        textEn: 'Telling someone, out loud, something good you’ve noticed about them and never said.',
        textPt: 'Falar para alguém, em voz alta, uma coisa boa que você reparou nele e nunca disse.',
        smallEn: 'Writing that compliment down, just for you.',
        smallPt: 'Escrever esse elogio num papel, só para você.',
      },
      {
        id: 'trv-c-gelo-7', area: 'mente', minAge: 13,
        textEn: 'Setting the table properly for a meal by yourself, like it’s an occasion.',
        textPt: 'Arrumar a mesa direito para uma refeição só sua, como se fosse ocasião especial.',
        smallEn: 'Using the nice plate today.',
        smallPt: 'Usar o prato bonito hoje.',
      },
      {
        id: 'trv-c-gelo-3', area: 'habito', minAge: 13,
        textEn: 'Doing one of your habits once in a spot where you have never done it: somewhere new at home or, by daylight, a public place near you, on your own or with someone.',
        textPt: 'Fazer um hábito seu uma vez num lugar onde você nunca fez: um canto novo da casa ou, de dia, um lugar público perto de você, sozinho ou com alguém.',
        smallEn: '2 minutes of it in another corner of your home.',
        smallPt: '2 minutos dele em outro canto da sua casa.',
      },
    ],
    arrival: {
      id: 'trv-gelo-chegada', emoji: '❄️',
      titleEn: 'Where nothing moves', titlePt: 'Onde nada se mexe',
      textEn: 'Out on the ice everything was perfectly still. Even my breath hung in the air for a moment before it went.',
      textPt: 'No gelo estava tudo parado, perfeitamente. Até meu bafo ficava um instante no ar antes de ir embora.',
    },
    finds: [
      {
        id: 'trv-gelo-boneco', emoji: '⛄',
        titleEn: 'A snow figure nobody made', titlePt: 'Um boneco de neve que ninguém fez',
        textEn: 'The wind had piled the snow into something that looked like a figure. I added a nose. Now it is finished.',
        textPt: 'O vento amontoou a neve numa coisa com cara de boneco. Coloquei um nariz. Agora está pronto.',
      },
      {
        id: 'trv-gelo-pinguim', emoji: '🐧',
        titleEn: 'Sliding on my belly', titlePt: 'Escorregando de barriga',
        textEn: 'A penguin went down a slope on its belly. I went down right after it. I understand penguins now.',
        textPt: 'Um pinguim desceu uma rampa de barriga. Desci logo atrás. Agora eu entendo os pinguins.',
      },
      {
        id: 'trv-gelo-neve', emoji: '🌨️',
        titleEn: 'Snow falling without a sound', titlePt: 'Neve caindo sem barulho',
        textEn: 'It started to snow, and it made no sound at all. I caught a few flakes. Each one was a different shape.',
        textPt: 'Começou a nevar, e não fazia barulho nenhum. Peguei uns flocos. Cada um tinha uma forma diferente.',
      },
      {
        id: 'trv-gelo-cervo', emoji: '🦌',
        titleEn: 'Tracks in the snow', titlePt: 'Rastros na neve',
        textEn: 'A deer crossed the white field far away. Its tracks stayed there after it went. I walked beside them for a while.',
        textPt: 'Um cervo cruzou o campo branco lá longe. Os rastros dele ficaram depois que ele passou. Andei do lado deles um pouco.',
      },
      {
        id: 'trv-gelo-relogio', emoji: '🕰️',
        titleEn: 'A clock under the ice', titlePt: 'Um relógio debaixo do gelo',
        textEn: 'Under the clear ice there was an old clock, kept exactly as it was. I looked at it a long time and the hands never moved.',
        textPt: 'Debaixo do gelo transparente tinha um relógio antigo, guardado do jeito que era. Olhei um tempão e os ponteiros não andaram.',
      },
    ],
  },
];
