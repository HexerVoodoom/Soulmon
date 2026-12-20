// Copy da Versão B (dono, 20/12/2026). Números e preços conferidos no código do jogo: 273 = ESSENCE_ELEMENT_IDS (src/utils/elementDex.ts),
// 6 hábitos = DEMO_ACTIVITY_TOTAL_CAP, 15/25/50/90 min = modos do foco (PR #1829). A assinatura entrega itens que ajudam a evolução
// (src/utils/memberPack.ts): por isso o texto NÃO diz "só cosmético". "Não é pay to win" entrou por decisão do dono em 20/12/2026.
import type { Lang } from './langs';
import { mesclar } from './mesclar';
import { porLingua } from './novas';

const pt = {
  "skins": {
    "h": "Três visuais, um Soulmon",
    "nomes": [
      "Padrão",
      "Algodão-doce",
      "Badass"
    ],
    "alts": [
      "Tela inicial do Soulmon com a skin Padrão, em turquesa escuro",
      "Tela inicial com a skin Algodão-doce, em rosa",
      "Tela inicial em preto e laranja, com lobo e chamas"
    ]
  },
  "aviso": {
    "tarefas": [
      "Ver as recompensas da pré-temporada",
      "Ver como funciona",
      "Ver o gameplay",
      "Ver por que a sua é única"
    ],
    "feita": "Seu Soulmon evoluiu",
    "comp": "Seu Soulmon companheiro, forma {n} de 5"
  },
  "pre": {
    "h2": "Recompensas da pré-temporada"
  },
  "como": {
    "h2": "Como funciona",
    "passos": [
      [
        "Faça uma tarefa real",
        "Beba água, estude, caminhe. Marque quando terminar."
      ],
      [
        "Ganhe experiência",
        "Cada tarefa concluída dá EXP e fragmentos que alimentam a evolução."
      ],
      [
        "Seu Soulmon evolui",
        "O que você faz decide qual forma vem a seguir."
      ]
    ],
    "dica": "Nesta página, as tarefas são as seções. Continue rolando e veja seu Soulmon crescer."
  },
  "gp": {
    "h2": "Gameplay",
    "p": "O seu dia move o jogo. O jogo dá um motivo para voltar ao seu dia.",
    "itens": [
      [
        "cuidar",
        "Cuide",
        "Dê comida, dê banho, coloque para dormir. Seus hábitos mantêm a saúde dele.",
        "Home do Soulmon: a criatura no cenário, vida, energia e comida, e a missão do dia"
      ],
      [
        "evoluir",
        "Evolua",
        "Complete os fragmentos com tarefas e veja a evolução acontecer.",
        "Tela de evolução: o Soulmon chega a uma nova forma"
      ],
      [
        "batalhar",
        "Batalhe",
        "As lutas acontecem em tempo real e o elemento pesa. Você torce, ele luta.",
        "Batalha contra um inimigo de fogo na masmorra"
      ],
      [
        "foco",
        "Masmorra de concentração",
        "Uma masmorra idle combinada com o método Pomodoro. Escolha 15, 25, 50 ou 90 minutos de foco: seu Soulmon explora e acha baús enquanto você trabalha.",
        "Sessão de foco: cronômetro no topo e o Soulmon andando por uma trilha até um baú"
      ],
      [
        "pvp",
        "PvP",
        "Duele com outros jogadores na Arena e suba no Torneio.",
        "Duelo na Arena, com a torcida na arquibancada"
      ],
      [
        "guilda",
        "Guilda",
        "Entre em um Clã: dividam uma Casa, façam missões e lutem juntos na Guerra de Clãs.",
        "O Salão do Clã, em uma ilha flutuante"
      ]
    ]
  },
  "unica": {
    "h2": "Sua criatura é única",
    "p": "Tudo começa com um teste de personalidade de 20 perguntas. As respostas viram uma criatura desenhada para você, não escolhida de uma lista.",
    "nums": [
      [
        "273",
        "elementos com poção própria"
      ],
      [
        "3",
        "caminhos de evolução"
      ],
      [
        "11",
        "formas na árvore"
      ]
    ],
    "itens": [
      [
        "Elementos",
        "20 elementos base se combinam em outros mais raros. O elemento define o visual e pesa na batalha."
      ],
      [
        "Evoluções que seguem você",
        "Poder, Harmonia ou Benevolência: as tarefas que você faz e o cuidado que você dá decidem o caminho."
      ],
      [
        "Poções elementais",
        "Junte essências, crie uma poção e libere uma forma alternativa. Dá para trocar entre as formas que você tem."
      ]
    ],
    "nota": "A criatura feita a partir do seu teste faz parte do desbloqueio único. O modo grátis usa um personagem de demonstração.",
    "linha": "As cinco formas do corvo que está acompanhando você"
  },
  "preco": {
    "h2": "Preço e acesso",
    "itens": [
      [
        "Grátis",
        "Comece sem pagar",
        "Do ovo ao primeiro estágio, com um personagem de demonstração e até 6 hábitos diários ativos."
      ],
      [
        "Desbloqueio único",
        "Pague uma vez",
        "Sua própria criatura e a árvore de evolução inteira, com todas as formas customizadas. O Google Play mostra o preço na sua moeda."
      ],
      [
        "Assinatura",
        "Ainda não está à venda",
        "Opcional. Cenários e decorações exclusivos, mais um pacote mensal com alguns itens de cuidado e um pequeno bônus de evolução."
      ]
    ],
    "nota": "O Soulmon não é pay to win. A loja também tem outras compras opcionais."
  },
  "steam": {
    "itens": [
      "Faça carinho, dê comida e dê banho pelo menu dele",
      "Marque as tarefas do dia no computador",
      "O mesmo progresso do celular"
    ],
    "legenda": "Imagem ilustrativa. A versão final pode ser diferente.",
    "alt": "Simulação de uma área de trabalho do Windows: o Soulmon aberto em uma janela em formato de celular e a criatura sobre a barra de tarefas"
  },
  "fim": {
    "p": "Começa com uma tarefa. Hoje."
  },
  "nav": [
    "Recompensas",
    "Como funciona",
    "Gameplay",
    "Sua criatura",
    "Preço",
    "Steam",
    "Perguntas"
  ]
};

const en: typeof pt = {
  "skins": {
    "h": "Three looks, one Soulmon",
    "nomes": [
      "Default",
      "Cotton Candy",
      "Badass"
    ],
    "alts": [
      "Soulmon home screen with the Default skin, in dark teal",
      "Home screen with the Cotton Candy skin, in pink",
      "Home screen in black and orange, with a wolf and flames"
    ]
  },
  "aviso": {
    "tarefas": [
      "See the pre-season rewards",
      "See how it works",
      "See the gameplay",
      "See why yours is unique"
    ],
    "feita": "Your Soulmon evolved",
    "comp": "Your companion Soulmon, form {n} of 5"
  },
  "pre": {
    "h2": "Pre-season rewards"
  },
  "como": {
    "h2": "How it works",
    "passos": [
      [
        "Do a real task",
        "Drink water, study, take a walk. Check it off when it is done."
      ],
      [
        "Earn experience",
        "Every finished task gives EXP and fragments that feed the evolution."
      ],
      [
        "Your Soulmon evolves",
        "What you do decides which form comes next."
      ]
    ],
    "dica": "On this page, the tasks are the sections. Keep scrolling and watch your Soulmon grow."
  },
  "gp": {
    "h2": "Gameplay",
    "p": "Your day moves the game. The game gives you a reason to come back to your day.",
    "itens": [
      [
        "cuidar",
        "Care",
        "Feed it, bathe it, put it to bed. Your habits keep it healthy.",
        "Soulmon home: the creature in its scenery, health, energy and food, and the mission of the day"
      ],
      [
        "evoluir",
        "Evolve",
        "Fill the fragments with tasks and watch the evolution happen.",
        "Evolution screen: the Soulmon reaches a new form"
      ],
      [
        "batalhar",
        "Battle",
        "Fights run in real time and the element matters. You cheer, it fights.",
        "Battle against a fire enemy in the dungeon"
      ],
      [
        "foco",
        "Focus Dungeon",
        "An idle dungeon built on the Pomodoro method. Pick 15, 25, 50 or 90 minutes of focus: your Soulmon explores and finds chests while you work.",
        "Focus session: a timer on top and the Soulmon walking a forest trail towards a chest"
      ],
      [
        "pvp",
        "PvP",
        "Duel other players in the Arena and climb the Tournament.",
        "Duel in the Arena, with the crowd in the stands"
      ],
      [
        "guilda",
        "Guild",
        "Join a Clan: share a House, take on missions and fight the Clan War together.",
        "The Clan Hall, on a floating island"
      ]
    ]
  },
  "unica": {
    "h2": "Your creature is one of a kind",
    "p": "It starts with a personality test of 20 questions. The answers become a creature drawn for you, not picked from a list.",
    "nums": [
      [
        "273",
        "elements with their own potion"
      ],
      [
        "3",
        "evolution paths"
      ],
      [
        "11",
        "forms in the tree"
      ]
    ],
    "itens": [
      [
        "Elements",
        "20 base elements combine into rarer ones. The element sets the look and weighs in battle."
      ],
      [
        "Evolutions that follow you",
        "Power, Harmony or Benevolence: the tasks you do and the care you give decide the path."
      ],
      [
        "Elemental potions",
        "Gather essences, brew a potion and unlock an alternate form. You can switch between the forms you own."
      ]
    ],
    "nota": "The creature made from your test is part of the one-time unlock. Free mode uses a demo character.",
    "linha": "The five forms of the raven that is following you"
  },
  "preco": {
    "h2": "Price and access",
    "itens": [
      [
        "Free",
        "Start at no cost",
        "From the egg to the first stage, with a demo character and up to 6 active daily habits."
      ],
      [
        "One-time unlock",
        "Pay once",
        "Your own creature and its whole evolution tree, with all the custom forms. Google Play shows the price in your currency."
      ],
      [
        "Membership",
        "Not on sale yet",
        "Optional. Exclusive scenery and decorations, plus a monthly pack with a few care items and a small evolution boost."
      ]
    ],
    "nota": "Soulmon is not pay to win. The shop also has other optional purchases."
  },
  "steam": {
    "itens": [
      "Pet it, feed it and bathe it from its own menu",
      "Check off the tasks of the day on your computer",
      "The same progress as on your phone"
    ],
    "legenda": "Illustrative image. The final version may look different.",
    "alt": "Simulation of a Windows desktop: Soulmon open in a phone-shaped window and the creature standing on the taskbar"
  },
  "fim": {
    "p": "It begins with one task. Today."
  },
  "nav": [
    "Rewards",
    "How it works",
    "Gameplay",
    "Your creature",
    "Price",
    "Steam",
    "FAQ"
  ]
};

export const TEXTOS_NB: Record<Lang, typeof en> = { pt, en, ...porLingua(en, 'nb', mesclar) };
