// CARTAS GLOBAIS (§288): anúncio do app entregue pela caixa do Papus a TODA conta, sem push e sem dado pessoal.
// O conteúdo é versionado AQUI (código, revisado em PR). Cada carta tem `id` estável e janela `desde`/`ate`.
// A entrega acontece na leitura da caixa (`readMail`): vira uma carta comum `global:<id>` na fila da conta, UMA vez
// (o `mid` entra em `done` quando a carta é apagada ou expira), então "ver uma vez e marcar como lida" é o próprio fluxo da caixa.
// Publicar nova = acrescentar um item; retirar = deixar `ate` no passado (quem já recebeu continua com a carta até expirar).

// `betaTester: true` (pré-lançamento): só vai para conta usada antes do corte (`_betaTester.js`) e leva os cosméticos de beta. O vitalício citado no texto é concedido no login (`garantirVitalicio`), sem resgate.

// `ativa: false` = pronta, mas NÃO publicada. A carta da Hexsmith foi ligada depois que o PR dos botões de lápis e chama (#808) entrou na main.
import { janelaDaCarta } from './_lugares.js';

export const CARTAS_GLOBAIS = [
  {
    id: 'widget-area-de-trabalho-2026-11',
    ativa: true,
    desde: Date.UTC(2026, 10, 11),
    ate: Date.UTC(2027, 0, 11),
    carta: {
      titlePt: 'Novidade: widget na área de trabalho',
      titleEn: 'New: desktop widget',
      bodyPt: 'O que é o widget? É o seu Soulmon na área de trabalho do celular. Agora você pode colocar o Soulmon na tela inicial. Escolha a moldura (o frame) que você mais gosta; veja um exemplo na imagem. Toque na sua foto de avatar e configure o seu widget por lá.',
      bodyEn: 'What is the widget? It is your Soulmon on your phone’s home screen. Now you can put your Soulmon right there. Pick the frame you like most; see an example in the image. Tap your avatar photo and set up your widget from there.',
      npc: 'mensageiro',
      tutorial: 'widget',
    },
  },
  {
    id: 'hexsmith-nomes-2026-11',
    ativa: true,
    desde: Date.UTC(2026, 10, 11),
    ate: Date.UTC(2027, 0, 11),
    carta: {
      titlePt: 'Novidade na Hexsmith',
      titleEn: 'New at the Hexsmith',
      bodyPt: 'Agora, aqui na Hexsmith, você pode trocar o nome do seu Soulmon (botão do lápis) e o nome do especial dele (botão da chama), por 200 Bits cada.',
      bodyEn: 'Now, here at the Hexsmith, you can rename your Soulmon (pencil button) and its special (flame button), for 200 Bits each.',
      npc: 'hexsmith',
    },
  },
  // PRÉ-LANÇAMENTO (dono, 29/11/2026). Entregue de 30/11 12:00 BRT até o fim de 31/01/2027 às contas elegíveis; resgate no mesmo prazo.
  {
    id: 'pre-lancamento-2026-11',
    ativa: true,
    desde: Date.UTC(2026, 10, 30, 15, 0),
    ate: Date.UTC(2027, 1, 1, 3, 0),
    betaTester: true,
    carta: {
      titlePt: 'Obrigado, beta tester!',
      titleEn: 'Thank you, beta tester!',
      bodyPt: 'O pré-lançamento chegou! O beta se encerra em 01/12 e começa o acesso antecipado (early access), com bônus exclusivos. O lançamento oficial é em 01/01/2027. Por ter jogado o beta, você ganha a skin de widget e a moldura de avatar de beta tester. Resgate até 31/01/2027. Além disso, beta testers terão acesso vitalício ao Soulmon, desde que não deletem a conta.',
      bodyEn: 'Pre-launch is here! The beta ends on December 1 and early access begins, with exclusive bonuses. The official launch is on January 1, 2027. For playing the beta, you get the beta tester widget skin and avatar frame. Claim them by January 31, 2027. Also, beta testers get lifetime access to Soulmon, as long as they do not delete their account.',
      npc: 'mensageiro',
    },
  },
  // PRESENTE DE 50 CRÉDITOS (dono, 29/11/2026). `creditos` é a ÚNICA fonte do valor: nunca vem da carta gravada nem do cliente.
  // Entregue a quem abrir a caixa entre `desde` e `ate` (até 30/11 23:59 BRT); resgatável por `PRAZO_PRESENTE_MS` a partir da entrega.
  {
    id: 'presente-50-creditos-2026-11',
    ativa: true,
    desde: Date.UTC(2026, 10, 29, 3, 0),
    ate: Date.UTC(2026, 11, 1, 3, 0),
    creditos: 50,
    carta: {
      titlePt: 'Um presente para você',
      titleEn: 'A gift for you',
      bodyPt: 'Um presente para você: obrigado por jogar! Aqui vão 50 diamantes para o seu Soulmon.',
      bodyEn: 'A gift for you: thank you for playing! Here are 50 diamonds for your Soulmon.',
      npc: 'mensageiro',
    },
  },
  // AVISO DO RESET (dono, 30/11/2026): sem anexo. Entregue só até o reset (01/12 00:00 BRT); quem recebeu fica com a carta até expirar.
  {
    id: 'aviso-reset-2026-12',
    ativa: true,
    desde: Date.UTC(2026, 10, 30, 3, 0),
    ate: Date.UTC(2026, 11, 1, 3, 0),
    carta: {
      titlePt: 'Reset amanhã',
      titleEn: 'Reset tomorrow',
      bodyPt: 'Amanhã o jogo passa por um reset: seu Soulmon volta ao ovo; Vínculo, talentos e conquistas recomeçam. Formas desbloqueadas, itens, Bits e poções continuam seus. Ajustamos o balanceamento para uma experiência mais completa. Obrigado por ajudar a construir o universo de Soulmon; contamos com você. Começa o pré-lançamento, com itens exclusivos, e não haverá outro soft reset. Em breve chega uma atualização pela Play Store e o jogo ficará aberto a todos.',
      bodyEn: 'Tomorrow the game goes through a reset: your Soulmon returns to the egg; Bond, talents and achievements start over. Unlocked forms, items, Bits and potions remain yours. We adjusted the balance for a fuller experience. Thank you for helping build the Soulmon universe; we are counting on you. Pre-launch begins, with exclusive items, and there will be no other soft reset. An update through the Play Store is coming soon and the game will be open to everyone.',
      npc: 'mensageiro',
    },
  },
  // ALÉM DOS PORTÕES (§ALEM-DOS-PORTOES): uma carta por lugar, presa à data de abertura (`_lugares.js`). As duas últimas estão
  // prontas e desligadas até o lugar ganhar data. A visita não depende da carta.
  {
    id: 'lugar-mar-suspenso-2027-01',
    ...janelaDaCarta('mar-suspenso'),
    carta: {
      titlePt: 'Os portões cederam',
      titleEn: 'The gates gave way',
      bodyPt: 'A maré subiu e os portões cederam. Lá, o mar fica no lugar do céu. O que nada ali ainda não tem nome. Vem ver.',
      bodyEn: 'The tide rose and the gates gave way. Past them, the sea is where the sky should be. Nobody has a name for the things that swim there. Come and see.',
      npc: 'mensageiro',
    },
  },
  {
    id: 'lugar-campina-de-vidro-2027-01',
    ...janelaDaCarta('campina-de-vidro'),
    carta: {
      titlePt: 'A grama está tocando',
      titleEn: 'The grass is playing',
      bodyPt: 'Tem uma campina feita de vidro. Quando o vento passa, cada folha segura uma nota. Deixei a bolsa aberta e ela voltou cantarolando.',
      bodyEn: 'There is a meadow made of glass. When the wind crosses it, every blade holds a note. I left my bag open and it came back humming.',
      npc: 'mensageiro',
    },
  },
  {
    id: 'lugar-floresta-que-anda-2027',
    ...janelaDaCarta('floresta-que-anda'),
    carta: {
      titlePt: 'Ontem ela estava aqui',
      titleEn: 'It was here yesterday',
      bodyPt: 'Desenhei um mapa até a floresta. A floresta andou. Desenhei outro.',
      bodyEn: 'I drew a map to the forest. The forest walked. I drew another one.',
      npc: 'mensageiro',
    },
  },
  {
    id: 'lugar-ceu-lento-2027',
    ...janelaDaCarta('ceu-lento'),
    carta: {
      titlePt: 'As luzes caem para cima',
      titleEn: 'The lights fall up',
      bodyPt: 'Neste lugar as luzes soltam o chão e sobem sem pressa. Sentei para ver uma ir embora.',
      bodyEn: 'In this place the lights let go of the ground and take their time. I sat down to watch one leave.',
      npc: 'mensageiro',
    },
  },
];

export const PRAZO_PRESENTE_MS = 7 * 86400_000;

/** A campanha com Créditos desta carta (`mid`), ou `null`. `ativa: false` desliga também o resgate. */
export function presenteDe(mid) {
  return CARTAS_GLOBAIS.find(g => g.ativa === true && (g.creditos ?? 0) > 0 && `global:${g.id}` === mid) ?? null;
}

/** A campanha de beta tester desta carta (`mid`), ou `null`. `ativa: false` desliga também o resgate. */
export function campanhaBetaDe(mid) {
  return CARTAS_GLOBAIS.find(g => g.ativa === true && g.betaTester === true && `global:${g.id}` === mid) ?? null;
}

/** As cartas globais vigentes em `now`, já com `mid` e `kind`. */
export function cartasGlobaisAtivas(now = Date.now()) {
  return CARTAS_GLOBAIS
    .filter(g => g.ativa === true && now >= g.desde && now < g.ate)
    .map(g => ({ ...g.carta, mid: `global:${g.id}`, kind: 'global' }));
}
