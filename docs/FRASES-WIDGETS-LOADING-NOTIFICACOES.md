# Frases de widgets, telas de carregamento e notificações

**Propósito:** inventário único de toda frase que o jogador lê nos widgets Android, nas telas de carregamento e nas notificações (locais e push), para revisão de copy.
**Data:** 08/12/2026 (tarefa D-57).
**Pendente:** conferir com o DONO.

**Como foi levantado** (no worktree `o4/baixos`):

- `grep -n "<string" android/app/src/main/res/values*/strings.xml`
- `grep -n 'android:text="[^@]' android/app/src/main/res/layout*/widget*.xml`
- `grep -nE '"[A-Za-zÀ-ú][^"]{3,}"' android/app/src/main/java/com/soulmon/{widget,notifications}/*.kt`
- `grep -rnE "['\"\`][^'\"\`]*(Carregando|Loading)[^'\"\`]*['\"\`]" src`
- `grep -nE "title|body|pt:|en:" functions/api/_pushCopy.js src/utils/{notifications,focusNotify,feiraNotificacao,pushPriming}.ts`
- `grep -rnE "showNotification\(|scheduleAlarm\(|sendFcmPush\(" src functions workers`

Frases com variável aparecem como molde: `{nome}` = nome do Soulmon (cai em "Soulmon" se vazio), `{tarefa}` = nome da tarefa/atividade, `{n}` / `{total}` = contagens, `{elemento}` = nome do elemento, `{preço}` = preço da loja. "—" = não existe nesse idioma no código.

## 1. Widgets Android

| Grupo | Frase PT | Frase EN | Onde aparece (tela/situação/gatilho) | Fonte (arquivo:linha) |
|---|---|---|---|---|
| Widget: seletor do launcher | Atalhos rápidos para o Soulmon | Quick shortcuts for Soulmon | Descrição do widget clássico na lista de widgets do Android | values-pt/strings.xml:3, values/strings.xml:7 |
| Widget: seletor do launcher | Soulmon (redimensionável) | Soulmon (resizable) | Nome do widget adaptável | values-pt/strings.xml:11, values/strings.xml:15 |
| Widget: seletor do launcher | Redimensione: o quadrado mostra seu Soulmon; mais largo ou mais alto ganha uma frase | Resize it: a square shows your Soulmon, wider or taller adds a line of text | Descrição do widget adaptável | values-pt/strings.xml:12, values/strings.xml:16 |
| Widget: seletor do launcher | Soulmon | Soulmon | Nome do widget sem fundo (clear) | values-pt/strings.xml:19, values/strings.xml:23 |
| Widget: seletor do launcher | Seu Soulmon direto no papel de parede, sem fundo | Your Soulmon straight on the wallpaper, no background | Descrição do widget sem fundo | values-pt/strings.xml:20, values/strings.xml:24 |
| Widget: seletor do launcher | Cage | Cage | Nome do widget V-Pet | values-pt/strings.xml:21, values/strings.xml:25 |
| Widget: seletor do launcher | Seu Soulmon numa tela retrô; largo, ocupa mais espaço | Your Soulmon inside a retro screen; wide, takes more room | Descrição do widget V-Pet | values-pt/strings.xml:22, values/strings.xml:26 |
| Widget: seletor do launcher | Companheiro | Companion | Nome do widget Companheiro | values-pt/strings.xml:23, values/strings.xml:27 |
| Widget: seletor do launcher | Seu Soulmon GRANDE numa tela retrô; cabe em 2x2 ou 3x3 | Your Soulmon BIG on a retro screen; fits 2x2 or 3x3 | Descrição do widget Companheiro | values-pt/strings.xml:24, values/strings.xml:28 |
| Widget: seletor do launcher | Soulmon: hoje | Soulmon: today | Nome do widget grande da Home (tarefas) | values-pt/strings.xml:29, values/strings.xml:33 |
| Widget: seletor do launcher | Seu Soulmon e as tarefas de hoje; marque aqui e vale quando você abrir o jogo | Your Soulmon and today's tasks; check one off here and it counts when you open the game | Descrição do widget da Home | values-pt/strings.xml:30, values/strings.xml:34 |
| Widget: acessibilidade | Soulmon Companheiro | Soulmon Companion | contentDescription do widget Companheiro (leitor de tela) | values-pt/strings.xml:25, values/strings.xml:29 |
| Widget: acessibilidade | Soulmon V-Pet | Soulmon V-Pet | contentDescription do widget V-Pet | values-pt/strings.xml:26, values/strings.xml:30 |
| Widget: Bosque | Clareira | Clearing | Linha do estágio do Bosque (widget clássico), `grove_stage` = clareira | values-pt/strings.xml:5, values/strings.xml:9 |
| Widget: Bosque | Ramagem | Boughs | idem, estágio ramagem | values-pt/strings.xml:6, values/strings.xml:10 |
| Widget: Bosque | Copa | Canopy | idem, estágio copa | values-pt/strings.xml:7, values/strings.xml:11 |
| Widget: Bosque | Mata | Thicket | idem, estágio mata | values-pt/strings.xml:8, values/strings.xml:12 |
| Widget: Bosque | Bosque antigo | Old grove | idem, estágio bosque-antigo | values-pt/strings.xml:9, values/strings.xml:13 |
| Widget: fala (adaptável/clear/V-Pet/Companheiro) | Tô com uma fominha, se você quiser. | I'm a little hungry, if you feel like it. | Fala quando o Soulmon está com fome | values-pt/strings.xml:13, values/strings.xml:17 |
| Widget: fala (adaptável/clear/V-Pet/Companheiro) | Um banhinho cairia super bem. | A quick shower would feel great. | Fala quando há cocô para limpar | values-pt/strings.xml:14, values/strings.xml:18 |
| Widget: fala (adaptável/clear/V-Pet/Companheiro) | Quando der: {tarefa} | When you're ready: {tarefa} | Fala com a próxima tarefa do dia | values-pt/strings.xml:15, values/strings.xml:19 |
| Widget: fala (adaptável/clear/V-Pet/Companheiro) | Isso fecha a lista de hoje. Agora, sossego. | That closes today's list. Let's take it easy. | Fala quando a lista do dia fechou | values-pt/strings.xml:16, values/strings.xml:20 |
| Widget: fala (adaptável/clear/V-Pet/Companheiro) | Aqui com você, um dia de cada vez. | Here with you, one day at a time. | Fala padrão (sem outro caso, ou dados antigos) | values-pt/strings.xml:17, values/strings.xml:21 |
| Widget: nome + contador | {nome} · {n} hoje | {nome} · {n} today | Linha do nome com o contador do dia (widget sem fundo) | values-pt/strings.xml:27, values/strings.xml:31 |
| Widget: Home (tarefas) | Nada sobrando na lista de hoje. | Nothing left on today's list. | Lista vazia com dados do dia atual | values-pt/strings.xml:31, values/strings.xml:35 |
| Widget: Home (tarefas) | Abra o Soulmon para carregar a lista de hoje. | Open Soulmon to load today's list. | Lista vazia com dados velhos (app não abriu hoje) | values-pt/strings.xml:32, values/strings.xml:36 |
| Widget: Home (acessibilidade) | Marcar {tarefa} como feita | Mark {tarefa} as done | contentDescription do botão de marcar | values-pt/strings.xml:33, values/strings.xml:37 |
| Widget: Home (acessibilidade) | {tarefa}: feita | {tarefa}: done | contentDescription de item já feito | values-pt/strings.xml:34, values/strings.xml:38 |
| Widget: Home (acessibilidade) | {tarefa}: abra o jogo para marcar as etapas | {tarefa}: open the game to tick the steps | contentDescription de hábito com etapas (trancado) | values-pt/strings.xml:35, values/strings.xml:39 |
| Widget: clássico (estágio) | — | Rookie | Rótulo do estágio (só inglês, por decisão: o widget não tem idioma) | WidgetRenderer.kt:901 |
| Widget: clássico (estágio) | — | Champion | idem | WidgetRenderer.kt:902 |
| Widget: clássico (estágio) | — | Ultimate | idem | WidgetRenderer.kt:903 |
| Widget: clássico (estágio) | — | Mega | idem | WidgetRenderer.kt:904 |
| Widget: clássico (estágio) | — | Ultra | idem | WidgetRenderer.kt:905 |
| Widget: clássico (contador) | — | {feitas}/{total} | Contador de tarefas, só com 1 ou mais feitas; no vertical vira "{estágio} · {feitas}/{total}" | WidgetRenderer.kt:57, 101 |
| Widget: clássico (frase) | — | Resting close to the ground today. | HP menor ou igual a 20 | WidgetRenderer.kt:961 |
| Widget: clássico (frase) | — | Today, just five minutes? | Faltou duas vezes seguidas (`needs_intervention`) | WidgetRenderer.kt:963 |
| Widget: clássico (frase) | — | The rhythm held. | Sem tarefa hoje e hábito constante | WidgetRenderer.kt:969 |
| Widget: clássico (frase) | — | One day at a time | Sem tarefa hoje, sem faixa de constância | WidgetRenderer.kt:970 |
| Widget: clássico (frase) | — | Complete day! | 100% das tarefas do dia | WidgetRenderer.kt:976 |
| Widget: clássico (frase) | — | Almost there! | 70% ou mais | WidgetRenderer.kt:977 |
| Widget: clássico (frase) | — | Keep it up! | 40% ou mais | WidgetRenderer.kt:978 |
| Widget: clássico (frase) | — | You started — that already counts | Abaixo de 40% (texto do código tem travessão) | WidgetRenderer.kt:980 |
| Widget: chat (contextual) | — | Resting close to the ground today. | HP menor ou igual a 20 | WidgetRenderer.kt:218 |
| Widget: chat (contextual) | — | Let's add a task? | Nenhuma tarefa no dia | WidgetRenderer.kt:222 |
| Widget: chat (contextual) | — | That closed a stretch. | Todas as tarefas feitas | WidgetRenderer.kt:224 |
| Widget: chat (contextual) | — | Whenever you're ready, I'm here. | Tarefas pendentes | WidgetRenderer.kt:225 |
| Widget: chat (rodízio fixo) | — | Glad you're back! | Frases que giram nos 5 slots do widget chat | WidgetRenderer.kt:172 |
| Widget: chat (rodízio fixo) | — | Want company? | idem | WidgetRenderer.kt:173 |
| Widget: chat (rodízio fixo) | — | Same road, you and me. | idem | WidgetRenderer.kt:174 |
| Widget: chat (rodízio fixo) | — | Here when you are. | idem | WidgetRenderer.kt:177 |
| Widget: chat (rodízio fixo) | — | You can always count on me! | idem | WidgetRenderer.kt:178 |
| Widget: chat (rodízio fixo) | — | Good to see you! | idem | WidgetRenderer.kt:179 |
| Widget: chat (rodízio fixo) | — | Side by side. | idem | WidgetRenderer.kt:180 |
| Widget: nome padrão | — | Soulmon | Nome quando o app ainda não mandou `pet_name`; também texto de prévia nos layouts | WidgetRenderer.kt:40; layout/widget_soulmon.xml:52 (e demais layouts widget_*) |
| Widget: prévia de layout | — | Rookie | Texto de prévia do estágio no layout (sobrescrito em tempo de execução) | layout/widget_soulmon.xml:64, layout/widget_soulmon_vertical.xml:56 |
| Widget: V-Pet (desenho) | — | Z | Letra desenhada no bitmap quando o Soulmon dorme | WidgetRenderer.kt:683 |
| Widget: moldura (no app) | Beta Tester | Beta Tester | Nome da skin de widget do beta tester | src/utils/widgetFrames.ts:36 |
| Widget: moldura (no app) | Primeira Luz | First Light | Nome da skin de dezembro (acesso antecipado) | src/utils/widgetFrames.ts:37 |
| Widget: moldura (no app) | Vem sozinha quando seu Soulmon evoluir para {elemento}, ou compre agora. | Comes free when your Soulmon evolves into {elemento}, or buy it now. | Dica da moldura trancada no seletor | src/utils/widgetFrames.ts:143-144 |
| Widget: moldura (no app) | Moldura de {nome} comprada. | {nome} frame purchased. | Aviso após compra | src/components/WidgetFramePicker.tsx:47 |
| Widget: moldura (no app) | Compra cancelada. Nada foi cobrado. | Purchase cancelled. Nothing was charged. | Compra cancelada | src/components/WidgetFramePicker.tsx:48 |
| Widget: moldura (no app) | Não deu para concluir a compra agora. | Couldn't complete the purchase right now. | Falha de compra | src/components/WidgetFramePicker.tsx:51 |
| Widget: moldura (no app) | Em uso | In use | Moldura ativa | src/components/WidgetFramePicker.tsx:75 |
| Widget: moldura (no app) | O casco do widget V-Pet. Cada elemento tem o seu: ele vem sozinho quando o Soulmon evolui para esse elemento. | The V-Pet widget casing. Each element has its own: it comes free when your Soulmon evolves into that element. | Texto do seletor quando a compra não está disponível | src/components/WidgetFramePicker.tsx:83 |
| Widget: moldura (no app) | O casco do widget V-Pet. Cada elemento tem o seu: ele vem sozinho quando o Soulmon evolui para esse elemento, ou dá para comprar antes. | The V-Pet widget casing. Each element has its own: it comes free when your Soulmon evolves into that element, or you can buy it early. | Texto do seletor com compra disponível | src/components/WidgetFramePicker.tsx:84 |
| Widget: moldura (no app) | Padrão | Default | Linha da moldura grátis | src/components/WidgetFramePicker.tsx:89 |
| Widget: moldura (no app) | Usar | Use | Botão de equipar | src/components/WidgetFramePicker.tsx:92, 111 |
| Widget: moldura (no app) | Comprando… | Buying… | Estado durante a compra | src/components/WidgetFramePicker.tsx:116 |
| Widget: moldura (no app) | Confirmar · {preço} | Confirm · {preço} | Segundo toque da compra | src/components/WidgetFramePicker.tsx:119 |
| Widget: moldura (no app) | Comprar moldura de {elemento} por {preço} | Buy {elemento} frame for {preço} | aria-label do botão de compra | src/components/WidgetFramePicker.tsx:123 |
| Widget: moldura (no app) | Comprar · {preço} | Buy · {preço} | Botão de compra | src/components/WidgetFramePicker.tsx:125 |
| Widget: moldura (no app) | Indisponível | Unavailable | Loja fechada ou produto não criado | src/components/WidgetFramePicker.tsx:129 |
| Widget: tutorial (no app) | O widget do Soulmon | The Soulmon widget | alt da imagem da carta tutorial do widget | src/components/CartaTutorialWidget.tsx:10 |

## 2. Telas de carregamento

| Grupo | Frase PT | Frase EN | Onde aparece (tela/situação/gatilho) | Fonte (arquivo:linha) |
|---|---|---|---|---|
| Loading: rótulo | Dica | Tip | Rótulo acima da dica (tela com dicas e entrada de combate) | src/components/loading/LoadingComDicas.tsx:90, src/components/loading/EntradaCombate.tsx:67 |
| Loading: dica | Com a energia cheia, a próxima ação do seu Soulmon é o golpe especial. | When energy is full, your Soulmon's next action is its special attack. | Rodízio de dicas (todas passam antes de repetir) | src/utils/dicasDeLoading.ts:9 |
| Loading: dica | Na velocidade 1x, toque quando o anel encostar no alvo: o especial sai mais forte. | At 1x speed, tap as the ring meets the target for a stronger special. | idem | src/utils/dicasDeLoading.ts:11 |
| Loading: dica | Especial inimigo vindo? Deslize para o lado ou use o botão de esquiva para levar menos dano. | Enemy special incoming? Swipe aside or use the dodge button to take less damage. | idem | src/utils/dicasDeLoading.ts:13 |
| Loading: dica | Seu Soulmon se defende sozinho dos golpes. Uma defesa perfeita não leva dano. | Your Soulmon defends itself. A perfect defense takes no damage. | idem | src/utils/dicasDeLoading.ts:15 |
| Loading: dica | O escudo segura todo o golpe básico, mas só metade do especial direto e do dano contínuo. | A shield stops a whole basic hit, but only half of direct specials and damage over time. | idem | src/utils/dicasDeLoading.ts:17 |
| Loading: dica | A Arena tem 5 rodadas. Ao vencer uma, seu Soulmon recupera 30% da vida. | The Arena has 5 rounds. Clearing one restores 30% of your Soulmon’s health. | idem | src/utils/dicasDeLoading.ts:19 |
| Loading: dica | Na Arena, toque para torcer: com a barra de torcida cheia, seu Soulmon ganha energia. | In the Arena, tap to cheer: a full cheer bar gives your Soulmon energy. | idem | src/utils/dicasDeLoading.ts:21 |
| Loading: dica | A escada da Arena recomeça a cada mês (horário UTC). Ranking e prêmios ficam. | The Arena ladder restarts every month (UTC). Rankings and prizes stay. | idem | src/utils/dicasDeLoading.ts:23 |
| Loading: dica | O último adversário da Arena deixa essências em dobro. | The last Arena opponent drops double essences. | idem | src/utils/dicasDeLoading.ts:25 |
| Loading: dica | No Pesadelo, torcer também protege: reduz o dano que seu Soulmon recebe. | In a Nightmare, cheering also protects: it reduces the damage your Soulmon takes. | idem | src/utils/dicasDeLoading.ts:27 |
| Loading: dica | Perder um Pesadelo não custa nada: nem corações, nem Bits, nem energia. | Losing a Nightmare costs nothing: no hearts, no Bits, no energy. | idem | src/utils/dicasDeLoading.ts:29 |
| Loading: dica | Caiu na Fenda com um Coraçãozinho guardado? Dá para voltar à luta com 50% da vida. | Down in the Rift with a Little Heart saved? You can rejoin the fight at 50% health. | idem | src/utils/dicasDeLoading.ts:31 |
| Loading: dica | A Fenda pede ao menos 25% de vida. Ela volta sozinha: de zero a cheia em 4 horas. | The Rift needs at least 25% health. It recovers on its own: empty to full in 4 hours. | idem | src/utils/dicasDeLoading.ts:33 |
| Loading: dica | Fazer carinho cura meio coração por vez, até o limite do dia. | Petting heals half a heart at a time, up to the daily limit. | idem | src/utils/dicasDeLoading.ts:35 |
| Loading: dica | Na virada do dia, um dia difícil tira no máximo um coração. | At the daily reset, a rough day takes one heart at most. | idem | src/utils/dicasDeLoading.ts:37 |
| Loading: dica | Constância em 7 dias pode render um escudo de descanso (até 3 escudos), usado sozinho. | Consistency over 7 days can earn a rest shield (up to 3), used automatically. | idem | src/utils/dicasDeLoading.ts:39 |
| Loading: continuar | Toque para continuar | Tap to continue | Botão ao fim do carregamento com dicas | src/components/loading/Continuar.tsx:25 |
| Loading: barra | Carregando | Loading | Rótulo padrão (aria-label) da LoadingBar | src/components/ui/LoadingBar.tsx:90 |
| Loading: genérico | Carregando... | Loading... | Chave `loading` do dicionário | src/utils/i18n.ts:682 (PT), 391 (EN) |
| Loading: Fenda | Carregando a luta… | Loading the fight… | Abrindo a luta da Fenda (sobre a tela de dicas) | src/components/RogueDungeon.tsx:378 |
| Loading: Fenda | Carregando… | Loading… | Carregamento dentro da Fenda | src/components/RogueDungeon.tsx:392, 393 |
| Loading: áreas | Abrindo | Opening | Esqueleto ao abrir uma área do mapa | src/components/nav/AreaView.tsx:114, 421, 816 |
| Loading: Arena | Carregando os adversários | Loading the opponents | aria-label da lista de duelos | src/components/arena/DueloSheet.tsx:102 |
| Loading: ranking | Carregando o ranking… | Loading the ranking… | Painel de ranking e página do torneio | src/components/RankingPanel.tsx:55, src/components/TournamentPage.tsx:1193 |
| Loading: anúncio | Carregando anúncio… | Loading ad… | Dica do botão de anúncio recompensado | src/components/CreditsModal.tsx:212 |

## 3. Notificações

| Grupo | Frase PT | Frase EN | Onde aparece (tela/situação/gatilho) | Fonte (arquivo:linha) |
|---|---|---|---|---|
| Push: sono | {nome} está ficando com sono | {nome} is getting sleepy | Título, 30 min antes da janela de descanso | functions/api/_pushCopy.js:58 |
| Push: sono | Daqui a pouco é a sua hora também. Sem pressa. | Your time is coming up too. No rush. | Corpo do lembrete de sono | functions/api/_pushCopy.js:60-61 |
| Push: dia atípico | {nome} | {nome} | Título; troca o lembrete de sono quando nada foi marcado no dia (silencioso) | functions/api/_pushCopy.js:72 |
| Push: dia atípico | Seu soulmon vai dormir. Hoje foi um dia fora do comum? | Your soulmon is going to sleep. Was today out of the ordinary? | Corpo | functions/api/_pushCopy.js:73 |
| Push: noite (HP baixo) | {nome} está quieto hoje | {nome} is quiet today | Título do lembrete da noite com HP baixo | functions/api/_pushCopy.js:109 |
| Push: noite (HP baixo) | Se der, marque o que você já fez hoje. Se não der, amanhã seu Soulmon ainda vai estar aqui. | If you can, log what you did today. If not, it'll still be here tomorrow. | Corpo | functions/api/_pushCopy.js:111-112 |
| Push: noite | 🌙 {nome} ainda está acordado | 🌙 {nome} is still up | Título do lembrete da noite (21h) | functions/api/_pushCopy.js:122 |
| Push: noite | Se fez algo hoje, marque. A comida vem daí. | If you did something today, log it. The food comes from that. | Corpo | functions/api/_pushCopy.js:124-125 |
| Push: recém-nascido | {nome} acordou | {nome} woke up | Título, 10h nos dias 1 e 2 de vida | functions/api/_pushCopy.js:163 |
| Push: recém-nascido | Primeiro dia inteiro por aqui. Vem ver. | First full day here. Come see. | Corpo, dia 1 | functions/api/_pushCopy.js:165 |
| Push: recém-nascido | Já está reconhecendo você. | They are starting to recognize you. | Corpo, dia 2 | functions/api/_pushCopy.js:166 |
| Push: boa noite | 🌙 {nome} te deseja boa noite | 🌙 {nome} says good night | Título, 22h | functions/api/_pushCopy.js:180 |
| Push: boa noite | Boa noite. O que ficou pra trás fica pra amanhã. 😴 | Good night. What's left can wait for tomorrow. 😴 | Corpo | functions/api/_pushCopy.js:182-183 |
| Push: cutucada 16h | {nome} está por aí | {nome} is around | Título, 16h | functions/api/_pushCopy.js:193 |
| Push: cutucada 16h | Se sobrar um minuto, a janela está aberta. | If you get a minute, the window is open. | Corpo | functions/api/_pushCopy.js:195-196 |
| Push: cutucada 10h | {nome} passou pra dizer oi | {nome} stopped by to say hi | Título, 10h (a partir do dia 3) | functions/api/_pushCopy.js:202 |
| Push: cutucada 10h | Tem algo do seu dia que você já fez? | Anything from your day you already did? | Corpo | functions/api/_pushCopy.js:203 |
| Push: refeição (cocô) | {nome} está perto do chuveiro | {nome} is by the shower | Título do convite de refeição, tipo `poop` (só local, olha o save) | functions/api/_pushCopy.js:249 |
| Push: refeição (cocô) | Tem o que enxaguar. | There's something to rinse off. | Corpo | functions/api/_pushCopy.js:250 |
| Push: refeição (carinho) | {nome} está por perto | {nome} is nearby | Título, tipo `pet` | functions/api/_pushCopy.js:255 |
| Push: refeição (carinho) | Um carinho rápido é bem-vindo. | A quick pat is welcome. | Corpo | functions/api/_pushCopy.js:256 |
| Push: refeição (dez segundos) | {nome} tem uma coisinha | {nome} has a small thing | Título, tipo `tenSeconds` | functions/api/_pushCopy.js:261 |
| Push: refeição (dez segundos) | Dez segundos, um toque. Quando der. | Ten seconds, one tap. Whenever. | Corpo | functions/api/_pushCopy.js:262 |
| Push: refeição (lanche) | {nome} está perto da pastinha | {nome} is at the pantry | Título, tipo `snack` | functions/api/_pushCopy.js:269 |
| Push: refeição (lanche) | Migalhas de café da manhã, se tiver. | Breakfast crumbs, if there are any. | Corpo, café da manhã | functions/api/_pushCopy.js:237 |
| Push: refeição (lanche) | Uma beliscada de meio-dia, se tiver alguma aí. | A midday bite, if there's one in there. | Corpo, almoço | functions/api/_pushCopy.js:238 |
| Push: refeição (lanche) | Uma beliscada da noite, se tiver alguma aí. | An evening bite, if there's one in there. | Corpo, jantar | functions/api/_pushCopy.js:239 |
| Local: fome | {nome} deu uma olhada na pastinha | {nome} peeked at the pantry | Título, evento de fome do pet | functions/api/_pushCopy.js:316 |
| Local: fome | Tem comida lá, quando você quiser. | There is food in there, whenever you like. | Corpo | functions/api/_pushCopy.js:317 |
| Local: energia | {nome} está cheio de energia | {nome} is full of energy | Título, energia cheia | functions/api/_pushCopy.js:327 |
| Local: energia | Pronto para o que vier. Sem pressa. | Ready for whatever comes. No rush. | Corpo | functions/api/_pushCopy.js:328 |
| Local: cocô (agendado) | 🚽 {nome} fez cocô | 🚽 {nome} pooped | Título, evento de cocô agendado | functions/api/_pushCopy.js:338 |
| Local: cocô (agendado) | Um banho resolve. 🚿 | A quick shower does it. 🚿 | Corpo | functions/api/_pushCopy.js:339 |
| Local: progresso | {nome} tem novidades do dia | {nome} has news from today | Título, progresso do dia | functions/api/_pushCopy.js:349 |
| Local: progresso | Dá uma olhada em como o dia está indo. | Take a look at how the day is going. | Corpo | functions/api/_pushCopy.js:350 |
| Local: cocô (app aberto) | 🚽 Hora de limpar! | 🚽 Bathroom time! | Título, cocô aparece com o app rodando | src/hooks/useCareSystem.ts:106 |
| Local: cocô (app aberto) | Seu Soulmon fez cocô! Dê um banho para limpar. 🚿 | Your Soulmon pooped! Give it a shower to clean up. 🚿 | Corpo | src/hooks/useCareSystem.ts:108-109 |
| Local: aviso de sujeira | 🚽 Seu Soulmon está na sujeira! | 🚽 Your Soulmon is in a mess! | Título, 30 min antes do cocô tirar coração | src/App.tsx:4697 |
| Local: aviso de sujeira | Cocô não limpo tira 1 coração em breve. Dê um banho! | Uncleaned poop will drain 1 heart soon. Give it a bath! | Corpo | src/App.tsx:4700-4701 |
| Local: alarme de atividade | ⏰ Lembrete de Atividade! | ⏰ Activity Reminder! | Título, alarme configurado na atividade | src/utils/notifications.ts:423 |
| Local: alarme de atividade | Hora de: {tarefa} | Time for: {tarefa} | Corpo | src/utils/notifications.ts:424 |
| Local: alarme de tarefa | ⏰ Lembrete de Tarefa! | ⏰ Task Reminder! | Título, alarme configurado na tarefa | src/utils/notifications.ts:475 |
| Local: alarme de tarefa | Lembrete: {tarefa} | Reminder: {tarefa} | Corpo | src/utils/notifications.ts:476 |
| Local: foco | Hora do descanso | Time to rest | Título, fim do bloco de foco | src/utils/focusNotify.ts:20 |
| Local: foco | O foco acabou. O Soulmon chegou ao oásis. | The focus is over. Your Soulmon reached the oasis. | Corpo | src/utils/focusNotify.ts:20 |
| Local: foco | O descanso acabou | Break is over | Título, fim da pausa | src/utils/focusNotify.ts:21 |
| Local: foco | Pronto para outra rodada? | Ready for another round? | Corpo | src/utils/focusNotify.ts:21 |
| Local: Feira | Seu Soulmon voltou da investigação | Your Soulmon is back from investigating | Título, volta da missão da Feira | src/utils/feiraNotificacao.ts:19-20 |
| Local: Feira | Seu Soulmon voltou da investigação. Veja quem ele encontrou pelo caminho! | Your Soulmon is back from investigating. See who it met on the way! | Corpo | src/utils/feiraNotificacao.ts:19-20 |
| Push: título padrão | Soulmon | Soulmon | Título quando o FCM chega sem título (app aberto) | src/utils/notifications.ts:327 |
| Android: alarme | Soulmon | Soulmon | Título padrão do alarme nativo sem título | android/.../notifications/AlarmReceiver.kt:18 |
| Android: canal | — | Soulmon Alarms | Nome do canal de notificação (Configurações do Android) | android/.../notifications/AlarmReceiver.kt:86 |
| Android: canal | — | Alarm notifications for Soulmon tasks | Descrição do canal | android/.../notifications/AlarmReceiver.kt:89 |
| Pedido de permissão | Posso te lembrar de mim amanhã? | Can I remind you about me tomorrow? | Cartão de priming antes de pedir permissão de push | src/utils/pushPriming.ts:69-70 |
| Pedido de permissão | Agora não | Not now | Botão do cartão de priming | src/App.tsx:9762 |
| Pedido de permissão | Pode sim | Yes, please | Botão do cartão de priming | src/App.tsx:9769 |

## 4. Contagem

| Grupo | Linhas |
|---|---|
| Widgets Android (inclui seletor de moldura e tutorial no app) | 74 |
| Telas de carregamento | 26 |
| Notificações | 56 |

## 5. Fora da tabela

- `functions/api/_adminAlert.js:43` ("Soulmon: alerta de uso"): push só para o admin, não para o jogador.
- `src/utils/focoTimer.ts:160-168` (`fireEndNotice`/`armEndNotice`): recebe a copy por parâmetro e não tem chamador no `src`; nada a listar.
- `public/sw.js:345, 361`: só repassa título e corpo do payload; sem texto próprio.
- Os pushes do servidor (`workers/push-scheduler.js`) e os planejados no aparelho (`src/utils/petPushEvents.ts`, `src/components/NotificationManager.tsx`) usam todos a copy de `functions/api/_pushCopy.js`; por isso aparecem uma vez só.
- Nome do pet e nomes de tarefas no widget são dados do jogador, não copy.

## Dúvidas do DONO

1. As frases do widget clássico e do widget chat (`WidgetRenderer.kt`) existem só em inglês, por decisão registrada (REGISTRO 13.18). Manter assim ou traduzir como os widgets novos, que já têm PT? Segui a opção mais provável: listei como estão, com PT "—".
2. "You started — that already counts" tem travessão longo no código; não foi alterado aqui.
3. Algumas notificações locais mais antigas (alarme de tarefa/atividade, cocô com app aberto, aviso de sujeira) usam emoji e ponto de exclamação, diferente da régua do `_pushCopy.js`. Revisar?
