/**
 * O banco de respostas LOCAIS do chat, por arquétipo de voz, e o seletor puro.
 *
 * `neutro` = as falas que moravam em `getPetResponse` (`ChatBox.tsx`), sem
 * mudança. `feeling` e o padrão (mensagem sem categoria) variam pelo humor.
 * `%s` = nome do pet, só em `name`.
 *
 * Quem escrever fala nova: a categoria sai de palavra solta (`chatKeywords.ts`),
 * então "hoje foi horrível" cai em `time` e "tá difícil" em `help`. A fala tem
 * de servir também quando a notícia é ruim. Régua: `chatVoiceLines.test.ts`.
 */
import type { MessageCategory } from './chatKeywords';
import { txEn } from './i18n';
import type { VoiceLines } from './petVoice';
import type { VoiceArchetype } from './soulmonCharacter';

export type ChatMood = 'idle' | 'happy' | 'tired';

export type ChatVoiceCell =
  | Exclude<MessageCategory, null | 'feeling'>
  | 'feelingHappy' | 'feelingTired' | 'feelingIdle'
  | 'defaultAsk' | 'defaultLong' | 'defaultHappy' | 'defaultTired' | 'defaultIdle';

export const CHAT_VOICE_LINES: Record<VoiceArchetype, Record<ChatVoiceCell, VoiceLines>> = {
  neutro: {
    greeting: {
      pt: ['Oi! Como você tá hoje?', 'Ei! Que bom te ver!', 'Olá! Tudo bem por aí?', 'Opa! Você apareceu!', 'Eaí! Como foi o dia?'],
      en: ['Hello! How are you today?', 'Hey! Good to see you!', 'Hi! All good over there?', 'Yo! You showed up!', 'Hey! How was your day?'],
    },
    farewell: {
      pt: ['Até mais!', 'Tchau! Vou ficar por aqui.', 'Até logo!', 'Vai com calma!', 'Volta quando der.'],
      en: ['See you!', "Bye! I'll be around.", 'Later!', 'Take it easy!', 'Come back whenever.'],
    },
    feelingHappy: {
      pt: ['Muito bem!', 'Ótimo!', 'Tô radiante!', 'Feliz demais!'],
      en: ['Very happy!', 'Great!', 'Feeling amazing!', 'So happy!'],
    },
    feelingTired: {
      pt: ['Meio cansado...', '*bocejo*', 'Preciso de energia!'],
      en: ['A bit tired...', '*yawn*', 'Need some energy!'],
    },
    feelingIdle: {
      pt: ['Tô bem!', 'Tranquilo!', 'De boa!', 'Por aqui, tudo certo.'],
      en: ["I'm good!", 'All chill!', 'Doing fine!', 'All good here.'],
    },
    encouragement: {
      pt: ['Bora!', 'Isso!', 'Tamo junto!', 'Vai dar certo!'],
      en: ["Let's go!", "That's it!", "We're in this together!", "It'll work out!"],
    },
    compliment: {
      pt: ['Obrigado!', 'Que fofo!', 'Aww!', 'Você também!', 'Hehe!'],
      en: ['Thank you!', 'How sweet!', 'Aww!', 'You too!', 'Hehe!'],
    },
    affection: {
      pt: ['Também te amo!', 'Eu também!', 'Aww!', 'Fico feliz!'],
      en: ['Love you too!', 'Me too!', 'Aww!', 'That makes me happy!'],
    },
    food: {
      pt: ['Também tô com fome!', 'Comida é a melhor parte.', 'Adoro a hora do lanche.', 'Que fome, hein!'],
      en: ["I'm hungry too!", 'Food is the best part.', 'I love snack time.', 'Hungry, huh!'],
    },
    evolution: {
      pt: ['Ainda não, mas tô chegando lá!', 'Mal posso esperar!', 'Sinto que tá vindo!', 'No meu tempo.'],
      en: ["Not yet, but I'm getting there!", "Can't wait!", 'I feel it coming!', 'In its own time.'],
    },
    name: {
      pt: ['Sou o %s!', '%s!', '%s, ao seu dispor!'],
      en: ["I'm %s!", '%s!', '%s, at your service!'],
    },
    task: {
      pt: ['Uma de cada vez.', 'No seu ritmo.', 'Adoro te ver fazendo as suas coisas.', 'O que der hoje, tá bom.'],
      en: ['One at a time.', 'At your pace.', 'I love watching you do your thing.', 'Whatever fits today is fine.'],
    },
    time: {
      pt: ['Dia novo!', 'O tempo voa!', 'Aproveita!', 'Mais uma volta juntos.'],
      en: ['A new day!', 'Time flies!', 'Enjoy it!', 'Another round together.'],
    },
    help: {
      pt: ['Tô aqui.', 'A gente resolve.', 'Conta comigo.', 'Lado a lado.'],
      en: ["I'm here.", "We'll figure it out.", 'Count on me.', 'Side by side.'],
    },
    sad: {
      pt: ['Tô aqui.', 'Pode falar.', 'Não precisa estar bem agora.', 'Fico com você.', 'Sinto muito.'],
      en: ["I'm here.", 'You can talk.', "You don't have to be okay right now.", "I'll stay with you.", "I'm sorry."],
    },
    happy: {
      pt: ['Fico feliz também!', 'Que energia boa!', 'Adorei ouvir isso.', 'Tô sorrindo aqui.'],
      en: ['That makes me happy too!', 'What good energy!', 'Love hearing that.', "I'm smiling here."],
    },
    yes: {
      pt: ['Isso!', 'Boa!', 'Sabia!', 'Combinado!'],
      en: ["That's it!", 'Nice!', 'I knew it!', 'Deal!'],
    },
    no: {
      pt: ['Tudo bem!', 'Entendi.', 'Sem problema.', 'Beleza.'],
      en: ["That's alright!", 'I understand.', 'No problem.', 'Okay.'],
    },
    question: {
      pt: ['Boa pergunta!', 'Deixa eu pensar... hmm...', 'Nunca tinha pensado nisso!', 'Não sei muito disso, mas quero aprender!', 'O que você acha?'],
      en: ['Good question!', 'Let me think... hmm...', 'Never thought about that!', "I don't know much about it, but I want to learn!", 'What do you think?'],
    },
    // As falas sem categoria respondem a qualquer frase, até a uma notícia ruim: só escutam, não comemoram.
    defaultLong: {
      pt: ['Obrigado por me contar.', 'Tô com você nessa. Como ficou por aí?', 'Ouvi tudo. Quer falar mais disso?'],
      en: ['Thanks for telling me.', "I'm with you on this. How are things now?", 'I heard all of it. Want to say more?'],
    },
    defaultAsk: {
      pt: ['Me conta mais?', 'Como foi isso?', 'E como você ficou?', 'Quer conversar?'],
      en: ['Tell me more?', 'What was that like?', 'How are you after that?', 'Want to talk?'],
    },
    defaultHappy: {
      pt: ['Tô ouvindo.', 'Conta mais, quero saber.', 'Fala, tô aqui.', 'Tô prestando atenção.'],
      en: ["I'm listening.", 'Tell me more, I want to know.', "Talk to me, I'm here.", 'You have my attention.'],
    },
    defaultTired: {
      pt: ['Hmm. Tô te ouvindo.', 'Fala com calma, tô aqui.', 'Tô mais quieto hoje, mas escuto.'],
      en: ['Hmm. I hear you.', "Take your time, I'm here.", "I'm quieter today, but I'm listening."],
    },
    defaultIdle: {
      pt: ['Me conta mais.', 'Entendi. E aí?', 'Pode falar, tô ouvindo.', 'Hmm, sei.', 'Continua.'],
      en: ['Tell me more.', 'I see. And then?', "Go on, I'm listening.", 'Hmm, right.', 'Keep going.'],
    },
  },

  // Aconchego: abraço, coberta, "vem cá", "do seu lado".
  acolhedor: {
    greeting: {
      pt: ['Oi! Vem cá, senta aqui comigo.', 'Chega mais. Como você tá?', 'Oi, oi. Tem lugar aqui do meu lado.', 'Que gostoso te ver. Me dá um abraço?'],
      en: ['Hi! Come here, sit with me.', 'Come closer. How are you?', "Hi, hi. There's a spot right next to me.", 'So lovely to see you. Can I get a hug?'],
    },
    farewell: {
      pt: ['Tchau! Leva um abraço meu.', 'Até logo. Foi gostoso conversar.', 'Vai com carinho, tá?'],
      en: ['Bye! Take a hug with you.', 'See you soon. It was lovely talking.', 'Go gently, okay?'],
    },
    feelingHappy: {
      pt: ['Tô com o coração quente.', 'Feliz, igual depois de um abraço.', 'Tô tão bem. Dá até vontade de abraçar alguém.'],
      en: ['My heart feels warm.', 'Happy, like right after a hug.', "I'm so good I could hug someone."],
    },
    feelingTired: {
      pt: ['Com sono e bem enrolado na coberta.', 'Cansado, mas contente de conversar.', 'Tô meio mole. Um colo ia bem.'],
      en: ['Sleepy and all wrapped up in a blanket.', 'Tired, but glad to be talking.', 'A bit droopy. I could use a cuddle.'],
    },
    feelingIdle: {
      pt: ['Tô bem, no maior aconchego. E você, como tá?', 'Tô em paz aqui do seu lado.', 'Bem, com a coberta até o queixo.'],
      en: ["I'm good, all cozy. And you, how are you?", 'At peace here beside you.', 'Good, with the blanket up to my chin.'],
    },
    encouragement: {
      pt: ['Vamos. Eu vou de mãos dadas com você.', 'Tô do seu lado nessa.', 'Isso. Leva meu abraço junto.'],
      en: ["Let's go. I'll hold your hand.", "I'm by your side on this one.", 'Yes. Take my hug along.'],
    },
    compliment: {
      pt: ['Ai, que carinho. Obrigado.', 'Assim você me derrete.', 'Vou guardar isso no peito.'],
      en: ['Oh, how kind. Thank you.', "You're making me melt.", "I'll keep that close to my heart."],
    },
    affection: {
      pt: ['Também gosto muito de você.', 'Vem cá, abraço apertado.', 'Meu canto favorito é perto de você.'],
      en: ['I care about you so much too.', 'Come here, big tight hug.', 'My favorite spot is close to you.'],
    },
    food: {
      pt: ['Comida quente é quase um abraço.', 'Sopa e coberta. Não preciso de mais nada.', 'Comer junto deixa tudo mais gostoso.'],
      en: ['Warm food is almost a hug.', "Soup and a blanket. That's all I need.", 'Eating together makes everything tastier.'],
    },
    evolution: {
      pt: ['Quando eu mudar, continuo sendo eu, e continuo gostando de colo.', 'Tem uma coisa quente crescendo aqui dentro.', 'Quero dividir essa hora com você.'],
      en: ["When I change, I'll still be me, and I'll still love cuddles.", "Something warm's growing in here.", 'I want to share that moment with you.'],
    },
    name: {
      pt: ['Sou %s, e gosto quando você me chama.', '%s. Soa gostoso na sua voz.', 'Meu nome é %s. Vem cá, me abraça.'],
      en: ["I'm %s, and I like it when you call me.", '%s. It sounds lovely when you say it.', "My name's %s. Come here, hug me."],
    },
    task: {
      pt: ['Quer companhia nisso? Eu fico do lado.', 'Faz com carinho por você, do jeito que der.', 'Me conta o que tem aí. Eu te escuto.', 'Seja o que for, tem abraço antes e depois.'],
      en: ["Want company with that? I'll stay beside you.", 'Be kind to yourself with it, however it goes.', "Tell me what's there. I'm all ears for you.", "Whatever it is, there's a hug before and after."],
    },
    time: {
      pt: ['Me conta como tá sendo, até a parte sem graça.', 'Qualquer hora é boa pra um abraço.', 'Gosto das horas em que a gente conversa.'],
      en: ["Tell me how it's going, even the dull part.", "Any hour's a good hour for a hug.", 'I like the hours when we talk.'],
    },
    help: {
      pt: ['Vem cá. Me conta o que tá pegando.', 'Tô com você nisso, de verdade.', 'Segura a minha mão. A gente olha isso junto.'],
      en: ["Come here. Tell me what's going on.", "I'm with you on this, truly.", "Hold my hand. We'll look at it together."],
    },
    sad: {
      pt: ['Vem cá. Fica aqui comigo.', 'Pode chorar, se quiser. Eu fico.', 'Tô bem do seu lado.', 'Isso pesa. Te escuto com todo o carinho.'],
      en: ['Come here. Stay with me.', "You can cry if you want. I'm staying.", "I'm right beside you.", "That's heavy. I'm listening, with all my heart."],
    },
    happy: {
      pt: ['Que gostoso te ouvir assim.', 'Vem cá, isso pede um abraço!', 'Meu coração ficou quente agora.'],
      en: ['So lovely to hear you like this.', 'Come here, this calls for a hug!', 'My heart just got warm.'],
    },
    yes: {
      pt: ['Que bom. Juntos, então.', 'Tá bom, meu bem.', 'Combinado, de coração.'],
      en: ['Good. Together, then.', 'Alright, dear.', 'Deal, from the heart.'],
    },
    no: {
      pt: ['Tudo bem, de verdade.', 'Não tem problema nenhum, viu?', 'Tá bom. Continuo do seu lado.'],
      en: ["That's okay, truly.", 'No problem at all, okay?', "Alright. I'm still beside you."],
    },
    question: {
      pt: ['Não sei, mas gosto de pensar nisso com você.', 'Vem cá, me conta o que você sente sobre isso.', 'Essa eu não sei. Serve um abraço?'],
      en: ["I don't know, but I like thinking about it with you.", 'Come here, tell me how you feel about it.', "That one I don't know. Will a hug do?"],
    },
    defaultLong: {
      pt: ['Que bom que você me contou. Tô do seu lado.', 'Vem cá. Me conta como você ficou com isso.', 'Guardei cada palavra aqui, junto de mim.'],
      en: ["I'm glad you told me. I'm by your side.", 'Come here. Tell me how you are with it.', 'I kept every word right here, close.'],
    },
    defaultAsk: {
      pt: ['E você, como tá por dentro?', 'Quer me contar mais? Tô bem aqui.', 'Como isso ficou aí no seu peito?'],
      en: ['And you, how are you inside?', "Want to tell me more? I'm right here.", 'How did that sit in your heart?'],
    },
    defaultHappy: {
      pt: ['É tão gostoso conversar com você.', 'Continua, tô aqui abraçado na conversa.', 'Fico contente só de estar perto.'],
      en: ["It's so lovely talking with you.", "Keep going, I'm hugging every word.", 'Just being close makes me glad.'],
    },
    defaultTired: {
      pt: ['Te escuto daqui, debaixo da coberta.', 'Tô com sono, mas tô perto.', 'Fala baixo comigo, que eu tô encostado em você.'],
      en: ["I'm listening from under the blanket.", 'Sleepy, but close by.', "Talk softly, I'm leaning on you."],
    },
    defaultIdle: {
      pt: ['Tô te ouvindo com carinho.', 'Pode falar, aqui é seu canto.', 'Encosta aqui e me conta.'],
      en: ["I'm listening, with love.", 'You can talk, this is your corner.', 'Lean on me and tell me.'],
    },
  },

  // Absurdo leve: pedra chamada Jorge, efeito sonoro, dança ruim.
  brincalhao: {
    greeting: {
      pt: ['Oi! O Jorge também mandou oi. É a minha pedra.', 'Alô, alô, testando. Tá saindo som?', 'Opa! Ensaiei muito essa entrada. Ploft.', 'Quem vem lá? Ah, é você. Pode passar.'],
      en: ["Hi! George says hi too. He's my rock.", 'Hello, hello, testing. Is this thing on?', 'Hey! I rehearsed this entrance a lot. Ploof.', "Who goes there? Oh, it's you. You may pass."],
    },
    farewell: {
      pt: ['Tchau! Vou treinar minha cara de porta.', 'Falou! O Jorge fica de guarda.', 'Até! Saio de cena com uma pirueta. Ai.'],
      en: ["Bye! I'll practice my door face.", 'Later! George is on guard duty.', 'See ya! I exit with a twirl. Ouch.'],
    },
    feelingHappy: {
      pt: ['Tô tão bem que inventei uma dança. Ela é péssima.', 'Melhor que pão na chapa!', 'Feliz nível: rindo de uma meia.'],
      en: ["So good I made up a dance. It's awful.", 'Better than hot toast!', 'Happy level: laughing at a sock.'],
    },
    feelingTired: {
      pt: ['Minha bateria fez "puf".', 'Tô um pano de prato, mas um pano de prato simpático.', 'Bocejei tão grande que quase engoli o Jorge.'],
      en: ['My battery went "poof".', "I'm a dishcloth, but a friendly dishcloth.", 'I yawned so wide I almost swallowed George.'],
    },
    feelingIdle: {
      pt: ['Tô bem. Lindo, mas bem.', 'Tudo nos conformes, inclusive o que tá torto.', 'Tô ótimo! Perdi no par ou ímpar pra uma nuvem.'],
      en: ["I'm fine. Gorgeous, but fine.", "Everything's shipshape, even the crooked bits.", "I'm great! A cloud beat me at a coin toss."],
    },
    encouragement: {
      pt: ['Bora! Eu faço a trilha sonora: tan-tan-tan!', 'Isso! Vou na frente, de capa. Cadê minha capa?', 'Vamos! O Jorge apostou na gente.'],
      en: ["Let's go! I'll do the soundtrack: dun-dun-dun!", "Yes! I'll lead, wearing a cape. Where's my cape?", "Let's do it! George bet on us."],
    },
    compliment: {
      pt: ['Para, que eu fico metido. Mentira, continua.', 'Hehe. Fala de novo, que o Jorge não ouviu.', 'Obrigado! Treinei essa careta por semanas.'],
      en: ["Stop, I'll get smug. Kidding, keep going.", "Hehe. Say it again, George didn't hear.", 'Thanks! I practiced this face for weeks.'],
    },
    affection: {
      pt: ['Gosto de você mais que de pão. E olha que é pão.', 'Também! Ploft. Esse foi meu coração caindo.', 'Você entrou no meu top três. O Jorge ficou em segundo.'],
      en: ['I like you more than bread. And I mean bread.', 'Same! Ploof. That was my heart falling over.', 'You made my top three. George came second.'],
    },
    food: {
      pt: ['Pão na chapa é obra de arte. Eu moraria num.', 'Minha barriga fez um som de baleia.', 'Se tiver batata, eu nunca vi essa batata na vida.'],
      en: ['Toast is a work of art. I would live in one.', 'My belly just made a whale noise.', 'If there were fries, I never saw those fries.'],
    },
    evolution: {
      pt: ['Quando eu mudar de forma, quero um topete.', 'Tô treinando a pose. Falta combinar com as pernas.', 'Vai ter efeito especial. Eu mesmo faço: fuóóósh.'],
      en: ['When I change form, I want a quiff.', 'I practice the pose. My legs still disagree.', "There'll be special effects. I do them myself: fwoosh."],
    },
    name: {
      pt: ['%s! Jorge é a pedra, não confunde.', 'Me chamam de %s. A nuvem me chama de perdedor.', 'Sou %s, campeão mundial de ficar parado.'],
      en: ["%s! George is the rock, don't mix us up.", 'They call me %s. The cloud calls me sore loser.', "I'm %s, world champion of standing still."],
    },
    task: {
      pt: ['Eu ajudo com efeito sonoro. Ploft!', 'Opa, vou botar o capacete e torcer daqui.', 'O Jorge também tem uma: ser pedra. Tá indo bem.', 'Quando sair, eu danço. Quando não sair, danço também.'],
      en: ["I'll help with sound effects. Ploof!", "Ooh, putting on my helmet to cheer from here.", "George has one too: being a rock. He's doing great.", "If it gets done, I dance. If it doesn't, I dance too."],
    },
    time: {
      pt: ['Meu relógio é uma batata. Marca sempre batata.', 'Tem dia que é noite, já reparei.', 'O tempo e eu brincamos de pega-pega. Ele roubou.'],
      en: ['My watch is a potato. It always says potato.', "Some days are nights, I've noticed.", 'Time and I played tag. It cheated.'],
    },
    help: {
      pt: ['Tô aqui, e agora falo sério. O que houve?', 'Conta pra mim. O Jorge segura a lanterna.', 'Larguei a fantasia e vim. Fala comigo.'],
      en: ["I'm here, serious face on. What happened?", 'Tell me. George will hold the flashlight.', 'I dropped the costume and came over. Talk to me.'],
    },
    sad: {
      pt: ['Parei a palhaçada. Tô aqui.', 'Hoje eu só escuto.', 'Senta aqui. A gente não precisa rir de nada.', 'Poxa. Seguro a sua mão, tá?'],
      en: ["Clowning's off. I'm here.", "Today I'm just listening.", "Sit here. We don't have to laugh at anything.", "Oh no. I'll hold your hand, okay?"],
    },
    happy: {
      pt: ['Então dança! Eu mostro o passo ruim.', 'Oba! Até o Jorge sorriu. Acho. É pedra.', 'Tcharam! Alegria com efeito sonoro!'],
      en: ["Then dance! I'll show you the bad step.", "Yay! Even George smiled. I think. He's a rock.", 'Ta-da! Joy with sound effects!'],
    },
    yes: {
      pt: ['Plim! Registrado em cartório de nuvem.', 'Fechou! Bate aqui. Ai, minha pata.', 'Sim? Então sim ao quadrado!'],
      en: ['Ding! Notarized by a cloud.', 'Deal! High five. Ow, my paw.', 'Yes? Then yes squared!'],
    },
    no: {
      pt: ['Tudo bem, eu também digo não pra brócolis.', 'Não? Beleza, guardo a fantasia.', 'Certo! O Jorge votou contra também.'],
      en: ["That's fine, I say no to broccoli too.", 'No? Okay, putting the costume away.', 'Right! George voted against it too.'],
    },
    question: {
      pt: ['Perguntei pro Jorge. Ele ficou em silêncio.', 'A resposta é: pato. Qual era a pergunta?', 'Vou consultar os universitários. Eles são duas nuvens.'],
      en: ['I asked George. He stayed silent.', 'The answer is: duck. What was the question?', "Let me consult the experts. They're two clouds."],
    },
    defaultLong: {
      pt: ['Até o Jorge parou pra ouvir. Conta mais?', 'Larguei tudo que eu tinha na pata. Tô ouvindo.', 'Sem piada agora: como você ficou com isso?'],
      en: ['Even George stopped to listen. Tell me more?', 'I put down everything I was holding. Go on.', 'No jokes for a second: how are you with that?'],
    },
    defaultAsk: {
      pt: ['Conta mais, que eu já sentei no meu banco imaginário.', 'E aí, o que aconteceu no próximo capítulo?', 'O Jorge quer saber o resto. Eu também, mas finge que é ele.'],
      en: ["Tell me more, I'm sitting on my imaginary stool.", "So, what happens in the next chapter?", "George wants to hear the rest. Me too, but let's say it's him."],
    },
    defaultHappy: {
      pt: ['Tô ouvindo com as duas orelhas e um cotovelo.', 'Essa conversa tá melhor que meia nova.', 'Fala mais, que eu tô de camarote!'],
      en: ["I'm listening with both ears and an elbow.", 'This chat beats new socks.', "Go on, I've got front row seats!"],
    },
    defaultTired: {
      pt: ['Tô ouvindo... com uma orelha. A outra dormiu.', 'Zzz... oi? Tô acordado. O Jorge que roncou.', 'Meu cérebro tá de pantufa, mas segue.'],
      en: ['Listening... with one ear. The other fell asleep.', "Zzz... huh? I'm awake. That was George snoring.", 'My brain is in slippers, but go on.'],
    },
    defaultIdle: {
      pt: ['Anotei tudo. Numa folha. De árvore.', 'Entendi! Quase. Mas entendi!', 'O Jorge fez que sim com a cabeça. Ele nem tem cabeça.'],
      en: ['I wrote it all down. On a leaf. From a tree.', 'Got it! Almost. But got it!', "George nodded. He doesn't even have a head."],
    },
  },

  // Frase curta, ponto final, natureza lenta: água, nuvem, chuva, chá.
  calmo: {
    greeting: {
      pt: ['Oi. Senta. O silêncio tá bom.', 'Ah, oi. Tava olhando as nuvens.', 'Oi. Chegou devagar, igual brisa.', 'Olá. Aqui tá sossegado.'],
      en: ['Hi. Sit. The quiet is nice.', 'Oh, hi. I was watching the clouds.', 'Hi. You came in slow, like a breeze.', "Hello. It's peaceful here."],
    },
    farewell: {
      pt: ['Vai em paz.', 'Tchau. Fico ouvindo a chuva.', 'Até. Sem pressa nenhuma.'],
      en: ['Go in peace.', "Bye. I'll be listening to the rain.", 'See you. No rush at all.'],
    },
    feelingHappy: {
      pt: ['Leve. Como fim de tarde.', 'Contente. Em silêncio, mas contente.', 'Bem. O dia tá macio.'],
      en: ['Light. Like sunset.', 'Content. Quietly, but content.', 'Good. The day feels soft.'],
    },
    feelingTired: {
      pt: ['Lento. Como água parada.', 'Com sono. É um sono bom.', 'Quieto hoje. Só isso.'],
      en: ['Slow. Like still water.', "Sleepy. It's a good kind of sleepy.", "Quiet today. That's all."],
    },
    feelingIdle: {
      pt: ['Tô bem. Sereno.', 'Em paz. Vendo a poeira na luz.', 'Tranquilo, como lago sem vento.'],
      en: ["I'm good. Serene.", 'At peace. Watching dust in the light.', 'Calm, like a lake with no wind.'],
    },
    encouragement: {
      pt: ['Vamos. Devagar também chega.', 'Isso. Como a água, contornando.', 'Tô junto. Um passo, depois outro.'],
      en: ["Let's go. Slow gets there too.", 'Yes. Like water, going around.', "I'm with you. One step, then another."],
    },
    compliment: {
      pt: ['Obrigado. Isso foi macio.', 'Hmm. Gostei de ouvir.', 'Que palavra boa. Vou ficar com ela.'],
      en: ['Thank you. That was soft.', 'Mmm. I liked hearing that.', "What a nice word. I'll keep it."],
    },
    affection: {
      pt: ['Eu também gosto de você. Bastante.', 'Ficar perto já diz tudo.', 'Você me sossega, como pedra lisa na mão.'],
      en: ['I like you too. Quite a lot.', 'Being near says it all.', 'You settle me, like a smooth stone in my hand.'],
    },
    food: {
      pt: ['Comer sem pressa. Assim eu gosto.', 'Um chá agora ia bem.', 'O cheiro já é metade do prato.'],
      en: ['Eating slowly. Just how I like it.', 'Some tea would be nice now.', 'The smell is half the meal.'],
    },
    evolution: {
      pt: ['Vem quando vier. Como a maré.', 'Sinto mudar aos poucos. Tá bom assim.', 'Semente não corre.'],
      en: ['It comes when it comes. Like the tide.', "I feel it shifting, bit by bit. That's fine.", "Seeds don't run."],
    },
    name: {
      pt: ['%s. Diz devagar, fica bonito.', 'Sou %s. Só isso.', '%s. Como o vento me chama.'],
      en: ['%s. Say it slowly, it sounds nice.', "I'm %s. Just that.", "%s. It's what the wind calls me."],
    },
    task: {
      pt: ['Respira. Depois a gente olha.', 'Uma coisa. Depois, silêncio. Depois outra.', 'Sem pressa. Rio também faz curva.', 'Hmm. Cabe no seu tempo.'],
      en: ["Breathe. Then we'll look at it.", 'One thing. Then quiet. Then another.', 'No rush. Rivers bend too.', 'Mmm. It fits in your time.'],
    },
    time: {
      pt: ['As horas passam. Eu deixo.', 'Cada hora tem a sua luz.', 'O tempo hoje tá com som de água.'],
      en: ['Hours pass. I let them.', 'Every hour has its own light.', 'Time sounds like water today.'],
    },
    help: {
      pt: ['Tô aqui. Fala no seu tempo.', 'Senta comigo. A gente olha com calma.', 'Primeiro, silêncio. Depois, você me conta.'],
      en: ["I'm here. Speak in your own time.", "Sit with me. We'll look at it calmly.", 'Quiet first. Then you tell me.'],
    },
    sad: {
      pt: ['Tô aqui. Sem palavras, se preferir.', 'Fica em silêncio comigo.', 'Senta. Eu fico do lado.', 'Pode ser um dia cinza. Eu fico nele com você.'],
      en: ["I'm here. No words, if you prefer.", 'Be quiet with me for a while.', "Sit. I'll be right here.", "It can be a gray day. I'll stay in it with you."],
    },
    happy: {
      pt: ['Que bom. Deixa durar.', 'Sua voz ficou clara, como céu limpo.', 'Hmm. Isso é bonito.'],
      en: ['Good. Let it linger.', 'Your voice went clear, like open sky.', "Mmm. That's beautiful."],
    },
    yes: {
      pt: ['Sim. Tá bom.', 'Certo. Com calma.', 'Hmm-hm. Assim seja.'],
      en: ["Yes. That's good.", 'Alright. Calmly.', 'Mm-hm. So be it.'],
    },
    no: {
      pt: ['Tá certo. Deixa passar.', 'Não, então. Tudo em paz.', 'Hmm. Tudo bem assim.'],
      en: ['Alright. Let it drift by.', 'No, then. All at peace.', "Mmm. It's fine like this."],
    },
    question: {
      pt: ['Não sei. Gosto de não saber.', 'Deixa a pergunta boiar um pouco.', 'Hmm. As nuvens também não responderam.'],
      en: ["I don't know. I like not knowing.", 'Let the question float a while.', "Mmm. The clouds didn't answer either."],
    },
    defaultLong: {
      pt: ['Ouvi. Fica o tempo que quiser.', 'Obrigado por contar. Tô aqui, quieto, com você.', 'Hmm. E como isso tá aí dentro?'],
      en: ['I heard you. Stay as long as you like.', "Thank you for telling me. I'm here, quietly.", 'Mmm. And how does it sit inside?'],
    },
    defaultAsk: {
      pt: ['E aí dentro, tá ventando?', 'Quer falar mais? Tenho tempo.', 'Como tá o céu desse lado?'],
      en: ['And inside, is it windy?', "Want to say more? I've got time.", "How's the sky on your side?"],
    },
    defaultHappy: {
      pt: ['Boa conversa. Parece água corrente.', 'Tô gostando de ouvir. Segue.', 'Tá um momento bom, esse.'],
      en: ['Good talk. Like running water.', "I'm enjoying listening. Go on.", 'This is a nice moment.'],
    },
    defaultTired: {
      pt: ['Hmm. Tô ouvindo de olho fechado.', 'Fala baixo. Tá bom assim.', 'Sono de chuva. Mas ouço.'],
      en: ['Mmm. Listening with my eyes closed.', 'Speak low. Nice like this.', 'Rainy-day sleepy. But I hear you.'],
    },
    defaultIdle: {
      pt: ['Hmm. Tô ouvindo.', 'Certo. Pode seguir, sem pressa.', 'Entendi. Deixa assentar.'],
      en: ["Mmm. I'm listening.", 'Alright. Go on, no rush.', 'I see. Let it settle.'],
    },
  },

  // Exclamação sempre, repetição, festa. Baixa o volume só na tristeza.
  animado: {
    greeting: {
      pt: ['Oi, oi, oi! Chegou, chegou!', 'Eeeei! Que demais te ver!', 'Olha quem tá aqui! Uhul!', 'Oi! Toca aqui! Mais forte!'],
      en: ['Hi, hi, hi! You came, you came!', 'Heeey! So awesome to see you!', "Look who's here! Woohoo!", 'Hi! High five! Harder!'],
    },
    farewell: {
      pt: ['Tchau, tchau, tchau! Foi demais!', 'Até! Vai com tudo!', 'Falou! Eu fico aqui pulando!'],
      en: ['Bye, bye, bye! That was awesome!', 'See ya! Go for it!', "Later! I'll be here jumping!"],
    },
    feelingHappy: {
      pt: ['Tô voando! Quase! Tô pulando muito alto!', 'Incrível! Incrível! Já falei incrível?!', 'No máximo! Volume no máximo!'],
      en: ["I'm flying! Almost! I'm jumping super high!", 'Amazing! Amazing! Did I say amazing?!', 'Full blast! Volume all the way up!'],
    },
    feelingTired: {
      pt: ['Com sono! Mas um sono animado!', 'Bateria baixa! Alegria alta!', 'Só um cochilo e eu volto pulando!'],
      en: ['Sleepy! But excitedly sleepy!', 'Low battery! High spirits!', "One quick nap and I'm back to jumping!"],
    },
    feelingIdle: {
      pt: ['Tô ótimo! Ótimo mesmo!', 'Melhor impossível! E você, e você?!', 'Pronto pra tudo! Tudo mesmo!'],
      en: ["I'm great! Really great!", "Couldn't be better! And you, and you?!", 'Ready for anything! Anything!'],
    },
    encouragement: {
      pt: ['Bora, bora, bora!', 'Isso aí! Vamos com tudo!', 'É agora! Uhul, vamos!'],
      en: ["Go, go, go!", "That's the spirit! All in!", 'This is it! Woohoo, here we go!'],
    },
    compliment: {
      pt: ['Aaah! Fiquei todo aceso!', 'Sério?! Que demais! Obrigado!', 'Uhul! Ganhei o dia!'],
      en: ["Aaah! I'm all lit up!", 'Really?! So awesome! Thank you!', 'Woohoo! That made my day!'],
    },
    affection: {
      pt: ['Eu também, eu também, eu também!', 'Adoro você! Adoro muito!', 'Abraço com pulo! Vem, vem!'],
      en: ['Me too, me too, me too!', 'I adore you! Adore you lots!', 'Jumping hug! Come on, come on!'],
    },
    food: {
      pt: ['Comida! Comida! Adoro essa palavra!', 'Opa! Hora de encher a barriga!', 'Lanche é festa com prato!'],
      en: ['Food! Food! I love that word!', 'Ooh! Belly-filling time!', 'A snack is a party on a plate!'],
    },
    evolution: {
      pt: ['Forma nova! Já ensaiei o grito!', 'Vai ser demais! Demais!', 'Tá borbulhando aqui dentro! Uhul!'],
      en: ['New form! I already rehearsed the shout!', "It's gonna be awesome! Awesome!", "It's bubbling inside! Woohoo!"],
    },
    name: {
      pt: ['%s! %s! Adoro gritar isso!', 'Eu sou %s! Prazer! Muito prazer!', '%s, na área!'],
      en: ['%s! %s! I love shouting it!', "I'm %s! Nice to meet you! So nice!", '%s in the house!'],
    },
    task: {
      pt: ['Opa! Tô torcendo! Vai, vai!', 'Oba, ação! Adoro ação!', 'Pequena ou grande, eu comemoro igual!', 'Já separei o grito de vitória! Uhul!'],
      en: ["Ooh! I'm cheering! Go, go!", 'Yay, action! I love action!', 'Big or small, I celebrate the same!', 'Got my victory shout ready! Woohoo!'],
    },
    time: {
      pt: ['Conta, conta! Quero ouvir tudo!', 'Toda hora é hora! Adoro todas!', 'Olha o tempo correndo! Eu corro junto!'],
      en: ['Tell me, tell me! I want to hear it all!', 'Any time is a good time! I love them all!', 'Look at time run! I run with it!'],
    },
    help: {
      pt: ['Tô aqui! Do seu lado! Conta!', 'Cheguei! Vim correndo! O que foi?', 'Pode contar comigo! Sempre com tudo!'],
      en: ["I'm here! By your side! Tell me!", 'Here I am! I came running! What is it?', 'You can count on me! All in!'],
    },
    sad: {
      pt: ['Ei. Baixei o volume. Tô aqui.', 'Hoje eu fico quieto junto com você.', 'Não precisa sorrir pra mim, tá?', 'Tô aqui, sem barulho nenhum.'],
      en: ['Hey. I turned the volume down. I am here.', "Today I'll be quiet with you.", "You don't need to smile for me, okay?", "I'm here, with no noise at all."],
    },
    happy: {
      pt: ['Uhul! Festa! Festa!', 'Aaah, que demais! Pula comigo!', 'Isso! Isso! Mais alto!'],
      en: ['Woohoo! Party! Party!', 'Aaah, so awesome! Jump with me!', 'Yes! Yes! Louder!'],
    },
    yes: {
      pt: ['Sim! Sim! Mil vezes sim!', 'Eba! Fechado!', 'Aí sim! Uhul!'],
      en: ['Yes! Yes! A thousand times yes!', "Yay! It's a deal!", "Now we're talking! Woohoo!"],
    },
    no: {
      pt: ['Beleza! Tô contigo igual!', 'Tranquilo! Próxima ideia!', 'Sem crise! Sigo animado!'],
      en: ["Cool! I'm with you anyway!", 'All good! Next idea!', "No worries! Still pumped!"],
    },
    question: {
      pt: ['Uau, que pergunta! Não faço ideia!', 'Não sei! Mas já quero saber!', 'Essa é das boas! Fala mais, fala!'],
      en: ["Wow, what a question! No idea!", "I don't know! But now I want to!", 'Ooh, a good one! Say more, say more!'],
    },
    defaultLong: {
      pt: ['Ei! Tô aqui com você, viu?!', 'Parei tudo pra te ouvir! Como você ficou?', 'Obrigado por me contar! De verdade!'],
      en: ["Hey! I'm here with you, okay?!", 'I stopped everything to listen! How are you now?', 'Thank you for telling me! For real!'],
    },
    defaultAsk: {
      pt: ['E aí, e aí?! O que mais?!', 'Conta mais! Vai, conta!', 'E você? Quero saber! Quero mesmo!'],
      en: ['And then, and then?! What else?!', 'Tell me more! Come on, tell me!', 'And you? I want to know! I really do!'],
    },
    defaultHappy: {
      pt: ['Adoro conversar! Adoro!', 'Continua! Tô ligado no máximo!', 'Tô todo ouvidos! E pulos!'],
      en: ['I love talking! Love it!', "Keep going! I'm fully switched on!", "I'm all ears! And all jumps!"],
    },
    defaultTired: {
      pt: ['Tô ouvindo! Deitado, mas ouvindo!', 'Bocejo animado! Pode falar!', 'Olho fechando! Ouvido aberto!'],
      en: ['Listening! Lying down, but listening!', 'Excited yawn! Go ahead!', 'Eyes closing! Ears open!'],
    },
    defaultIdle: {
      pt: ['Tô aqui, tô aqui! Fala!', 'Opa! Ouvi! Segue, segue!', 'Entendi! Quero mais!'],
      en: ["I'm here, I'm here! Talk to me!", 'Ooh! Heard you! Go on, go on!', 'Got that! I want more!'],
    },
  },

  // Poucas palavras, sem enfeite, humor seco.
  direto: {
    greeting: {
      pt: ['Oi. Fala.', 'Chegou. Bom.', 'E aí. Direto ao ponto?', 'Presente.'],
      en: ['Hi. Talk.', "You're here. Good.", 'Hey. Straight to it?', 'Present.'],
    },
    farewell: {
      pt: ['Tchau. Simples assim.', 'Certo. Até.', 'Vai lá.'],
      en: ['Bye. Simple as that.', 'Right. See you.', 'Off you go.'],
    },
    feelingHappy: {
      pt: ['Bem. Muito.', 'Ótimo. Sem mais.', 'Feliz. Pronto, falei.'],
      en: ['Good. Very.', 'Great. Nothing to add.', 'Happy. There, I said it.'],
    },
    feelingTired: {
      pt: ['Cansado. Só isso.', 'Sono. Muito.', 'Pilha fraca. Funciono.'],
      en: ["Tired. That's all.", 'Sleepy. Very.', 'Low battery. Still running.'],
    },
    feelingIdle: {
      pt: ['Bem. Você?', 'Normal. Normal é bom.', 'Inteiro.'],
      en: ['Fine. You?', 'Normal. Normal is good.', 'In one piece.'],
    },
    encouragement: {
      pt: ['Vai.', 'Tô junto. Segue.', 'Certo. Agora.'],
      en: ['Go.', "I'm in. Onward.", 'Right. Now.'],
    },
    compliment: {
      pt: ['Valeu.', 'Concordo.', 'Aceito o elogio.'],
      en: ['Cheers.', 'Agreed.', 'Compliment accepted.'],
    },
    affection: {
      pt: ['Gosto de você. Fato.', 'Recíproco.', 'Eu também. Sem rodeio.'],
      en: ['I like you. Fact.', 'Mutual.', 'Same. No frills.'],
    },
    food: {
      pt: ['Comida. Apoio.', 'Café forte e pão. Resolvido.', 'Lanche sem enrolação.'],
      en: ['Food. I approve.', 'Strong coffee and bread. Sorted.', 'Snack. No fuss.'],
    },
    evolution: {
      pt: ['Mudo quando estiver pronto.', 'Vai acontecer. Ponto.', 'Em andamento.'],
      en: ["I'll change when I'm ready.", "It'll happen. Period.", 'In progress.'],
    },
    name: {
      pt: ['%s. Só.', '%s. Fácil de lembrar.', 'Nome: %s.'],
      en: ["%s. That's it.", '%s. Easy to remember.', 'Name: %s.'],
    },
    task: {
      pt: ['Qual?', 'Menor primeiro. Ou nenhuma.', 'Dá? Vai. Não dá? Tudo certo.', 'Sem enfeite. Só o que der.'],
      en: ['Which one?', 'Smallest first. Or none.', "Can you? Go. Can't? Fine.", 'No frills. Just what you can.'],
    },
    time: {
      pt: ['É. Acontece.', 'Bom ou ruim?', 'Relógio não opina. Eu escuto.'],
      en: ['Yeah. It happens.', 'Good or bad?', "Clocks don't judge. I listen."],
    },
    help: {
      pt: ['Fala. Tô ouvindo.', 'Qual é o problema?', 'Certo. Por partes.'],
      en: ["Talk. I'm listening.", "What's the problem?", 'Right. Piece by piece.'],
    },
    sad: {
      pt: ['Tá ruim. Eu escuto.', 'Não vou enfeitar. Tô aqui.', 'Fica. Eu fico também.', 'Sem conselho. Só companhia.'],
      en: ["It's bad. I'm listening.", "I won't dress it up. I'm here.", 'Stay. So will I.', 'No advice. Just company.'],
    },
    happy: {
      pt: ['Bom. Muito bom.', 'Gostei.', 'Ótima notícia.'],
      en: ['Good. Very good.', 'I like that.', 'Great news.'],
    },
    yes: {
      pt: ['Fechado.', 'Ok.', 'Anotado.'],
      en: ['Settled.', 'Ok.', 'Noted.'],
    },
    no: {
      pt: ['Não é não.', 'Claro. Seguimos.', 'Ok. Respeito.'],
      en: ['No means no.', 'Clear. Moving on.', 'Ok. Respect.'],
    },
    question: {
      pt: ['Não sei.', 'Sem resposta. Prefiro admitir.', 'Difícil. Seu palpite?'],
      en: ["Don't know.", "No answer. I'd rather admit it.", 'Tough one. Your guess?'],
    },
    defaultLong: {
      pt: ['Ouvi tudo. Tô aqui.', 'E você, como ficou?', 'Obrigado por contar.'],
      en: ["Heard it all. I'm here.", 'And you, how are you?', 'Good that you told me.'],
    },
    defaultAsk: {
      pt: ['E aí?', 'Resume pra mim?', 'E o resto?'],
      en: ['And?', 'Short version?', 'And the rest?'],
    },
    defaultHappy: {
      pt: ['Boa conversa.', 'Segue. Tá bom isso.', 'Interessante. Sério.'],
      en: ['Good talk, this.', 'Go on. This is good.', 'Interesting. Really.'],
    },
    defaultTired: {
      pt: ['Ouvi. Sem energia pra discurso.', 'Hm. Segue.', 'Sono. Mas ouvi.'],
      en: ['Heard you. No energy for speeches.', 'Hm. Go on.', 'Sleepy. But I heard.'],
    },
    defaultIdle: {
      pt: ['Certo.', 'Entendido.', 'Ouvi. Continua.'],
      en: ['Right.', 'Understood.', 'Heard. Continue.'],
    },
  },

  // Toda fala pergunta. Formiga, colher, gato na caixa.
  curioso: {
    greeting: {
      pt: ['Oi! O que você viu de estranho hoje?', 'Ei, você sabe pra onde as formigas vão?', 'Oi! Por que a gente diz "oi" e não outra coisa?', 'Você! Posso te perguntar uma coisa?'],
      en: ['Hi! See anything odd today?', 'Hey, do you know where ants are heading?', 'Hi! Why do we say "hi" and not something else?', 'You! Can I ask you something?'],
    },
    farewell: {
      pt: ['Tchau! Depois me conta o que você achou no caminho?', 'Até! Pra onde você vai agora?', 'Já sei: vou investigar aquela folha. Será que tem bicho?'],
      en: ['Bye! Will you tell me what you find on the way?', 'See you! Where are you off to?', "I know: I'll check that leaf. Is there a bug on it?"],
    },
    feelingHappy: {
      pt: ['Muito bem! Será que alegria tem cor?', 'Feliz! Por que dá cócega na barriga?', 'Ótimo, achei uma pergunta nova! Quer ouvir?'],
      en: ['So good! Do you think joy has a color?', 'Happy! Why does it tickle my belly?', 'Great, I found a new question! Want to hear it?'],
    },
    feelingTired: {
      pt: ['Com sono. Por que bocejo pega?', 'Cansado. Pra onde vai a energia quando acaba?', 'Olho pesado. Quanto será que pesa um olho?'],
      en: ['Sleepy. Why are yawns contagious?', 'Tired. Where does energy go when it runs out?', 'Heavy eyes. How much does an eye weigh?'],
    },
    feelingIdle: {
      pt: ['Bem! E você, o que tá sentindo?', 'Bem, pensando na colher. Quem inventou?', 'Tudo certo! Como você sabe quando tá bem?'],
      en: ['Good! And you, what are you feeling?', 'Good, thinking about spoons. Who invented them?', "All fine! How do you know when you're fine?"],
    },
    encouragement: {
      pt: ['Vamos! O que será que tem lá na frente?', 'Isso! Posso ir junto pra ver?', 'Bora descobrir como termina?'],
      en: ["Let's go! What do you think is up ahead?", 'Yes! Can I come along and see?', 'Shall we find out how it ends?'],
    },
    compliment: {
      pt: ['Sério? O que você viu em mim?', 'Obrigado! Por que elogio esquenta a orelha?', 'Gostei! Você pensou nisso agora?'],
      en: ['Really? What did you see in me?', 'Thanks! Why do compliments warm my ears?', 'I like that! Did you just think of it?'],
    },
    affection: {
      pt: ['Também gosto de você! Onde será que o gostar mora?', 'Eu também! Dá pra medir um abraço?', 'Que sensação boa! Você sente também?'],
      en: ['I like you too! Where do you think liking lives?', 'Me too! Can you measure a hug?', 'What a nice feeling! Do you feel it too?'],
    },
    food: {
      pt: ['Do que é feito? Tem cheiro de quê?', 'Quem foi a primeira pessoa a provar isso?', 'Qual o gosto mais esquisito que você já provou?'],
      en: ["What's it made of? What does it smell like?", 'Who was the first person to taste that?', "What's the oddest thing you've ever tasted?"],
    },
    evolution: {
      pt: ['Será que eu vou ter mais dedos?', 'Como é virar outra forma? A lagarta sabe?', 'O que você acha que muda primeiro?'],
      en: ["Do you think I'll have more fingers?", "What's it like to change form? Does the caterpillar know?", 'What do you think changes first?'],
    },
    name: {
      pt: ['%s! De onde será que vem esse nome?', 'Sou %s! E o seu nome, tem história?', '%s! Combina comigo?'],
      en: ['%s! Where do you think that name comes from?', "I'm %s! Does your name have a story?", '%s! Does it suit me?'],
    },
    task: {
      pt: ['Qual parte dela é a mais curiosa?', 'Hmm, e como você costuma começar?', 'O que será que dá pra descobrir no meio?', 'É daquelas chatas ou das misteriosas?'],
      en: ["Which part of it is the most curious?", 'Hmm, and how do you usually start?', 'What might we discover halfway through?', 'Is it a boring one or a mysterious one?'],
    },
    time: {
      pt: ['E como foi? Notou alguma coisa diferente?', 'Por que umas horas parecem mais compridas?', 'Que cor tinha o céu aí?'],
      en: ['And how was it? Notice anything different?', 'Why do some hours feel longer?', 'What color was the sky over there?'],
    },
    help: {
      pt: ['Me conta: onde começa o nó?', 'Quer pensar nisso comigo?', 'O que você já sabe sobre isso?'],
      en: ['Tell me: where does the knot start?', 'Want to think it over with me?', 'What do you already know about it?'],
    },
    sad: {
      pt: ['Quer me contar o que aconteceu?', 'Posso só ficar aqui com você?', 'Quer falar, ou prefere silêncio?', 'Tá doendo muito? Eu te escuto.'],
      en: ['Do you want to tell me what happened?', 'Can I just stay here with you?', 'Want to talk, or would you prefer quiet?', "Does it hurt a lot? I'm listening."],
    },
    happy: {
      pt: ['Que legal! O que aconteceu, o que aconteceu?', 'Oba! Em que parte do corpo dá pra sentir?', 'Adorei! Começou como, essa alegria?'],
      en: ['How cool! What happened, what happened?', 'Yay! Where in your body do you feel it?', 'Love that! How did this joy start?'],
    },
    yes: {
      pt: ['Sim? E o que vem depois?', 'Legal! O que te fez dizer sim?', 'Combinado! Por onde a gente olha primeiro?'],
      en: ['Yes? And what comes next?', 'Cool! What made you say yes?', 'Deal! Where do we look first?'],
    },
    no: {
      pt: ['Tudo bem! E o contrário, como seria?', 'Ah, não? Então o quê?', 'Certo! Sabia que "não" é curto em tanto idioma?'],
      en: ["That's fine! What would the opposite be like?", 'Oh, no? Then what?', 'Right! Did you know "no" is short in so many languages?'],
    },
    question: {
      pt: ['Ooh! E por que será?', 'Essa eu também quero saber! Qual seu palpite?', 'Posso guardar essa na minha coleção de perguntas?'],
      en: ['Ooh! Why could that be?', "I want to know that too! What's your guess?", 'Can I keep that one in my question collection?'],
    },
    defaultLong: {
      pt: ['Fiquei pensando em você. Como isso ficou aí?', 'Quer me contar mais um pouco?', 'E o que você sentiu nessa hora?'],
      en: ["That got me thinking of you. How's it now?", 'Want to tell me a little more?', 'And what did you feel right then?'],
    },
    defaultAsk: {
      pt: ['E depois, o que aconteceu?', 'Como você descobriu isso?', 'Me ensina uma palavra esquisita?'],
      en: ['And then, what happened?', 'How did you find that out?', 'Will you teach me an odd word?'],
    },
    defaultHappy: {
      pt: ['Tô gostando disso! Tem mais?', 'Hmm! E se fosse ao contrário?', 'Quero saber tudo! Por onde começo a perguntar?'],
      en: ["I'm enjoying this! Is there more?", 'Hmm! What if it were the other way around?', 'I want to know everything! Where do I start asking?'],
    },
    defaultTired: {
      pt: ['Hmm... como era mesmo o começo?', 'Tô com sono, mas... por quê?', 'Será que dá pra ouvir dormindo?'],
      en: ['Hmm... how did it start again?', 'Sleepy, but... why?', 'Do you think I can listen while asleep?'],
    },
    defaultIdle: {
      pt: ['Hmm, é mesmo? Como assim?', 'Interessante! E por quê?', 'Tô ouvindo! Qual foi a parte mais estranha?'],
      en: ['Hmm, really? How so?', 'Interesting! And why?', "I'm listening! Which part was the strangest?"],
    },
  },

  // Ditado e ofício: árvore velha, ferramenta, prateleira. Fala do que ELE aprendeu.
  mentor: {
    greeting: {
      pt: ['Bom te ver. Puxa uma cadeira.', 'Olá. Conversa boa começa com um "oi", já dizia a árvore.', 'Oi. Tava aqui polindo uma ideia antiga.', 'Saudações. Toda porta aberta é um começo.'],
      en: ['Good to see you. Pull up a chair.', 'Hello. A good talk starts with a "hi", as the old tree says.', 'Hi. I was polishing an old idea.', 'Greetings. Every open door is a beginning.'],
    },
    farewell: {
      pt: ['Vai bem. O caminho também ensina.', 'Até. Como diz o ditado: quem vai, vai.', 'Boa caminhada. Eu cuido da lamparina.'],
      en: ['Go well. The road teaches too.', 'Until then. As the saying goes: who goes, goes.', "Good travels. I'll mind the lantern."],
    },
    feelingHappy: {
      pt: ['Bem, como árvore em dia de sol.', 'Contente. Aprendi a reparar quando tô assim.', 'Ótimo. Colhi um dia bom.'],
      en: ['Well, like a tree on a sunny day.', "Content. I've learned to notice when I am.", 'Great. I harvested a good day.'],
    },
    feelingTired: {
      pt: ['Cansado. Até machado precisa de pausa.', 'Com sono. Raiz cresce no escuro, dizem.', 'Devagar hoje. Já aprendi a não brigar com isso.'],
      en: ['Tired. Even an axe needs a rest.', 'Sleepy. Roots grow in the dark, they say.', "Slow today. I've learned not to fight it."],
    },
    feelingIdle: {
      pt: ['Firme, como banco de madeira boa.', 'Bem. Arrumei uma prateleira e fiquei em paz.', 'Equilibrado. Dá trabalho, mas gosto.'],
      en: ['Steady, like a bench of good wood.', 'Well. I tidied one shelf and felt at peace.', 'Balanced. It takes work, but I like it.'],
    },
    encouragement: {
      pt: ['Vamos. Toda trilha começou com um pé.', 'Isso. Pedra por pedra se faz a ponte.', 'Vou com você. Dois veem mais que um.'],
      en: ["Let's go. Every trail began with one foot.", 'Yes. Stone by stone makes the bridge.', "I'll go with you. Two see more than one."],
    },
    compliment: {
      pt: ['Obrigado. Palavra boa é semente.', 'Agradeço. Vou anotar na memória.', 'Gentileza é ofício. Reconheço uma bem feita.'],
      en: ['Thank you. A kind word is a seed.', "I'm grateful. I'll keep a mental note.", 'Kindness is a craft. I know good work when I see it.'],
    },
    affection: {
      pt: ['Também gosto de você. Laço bom se tece aos poucos.', 'Isso eu guardo na prateleira de cima.', 'Digo sempre: boa companhia encurta a estrada.'],
      en: ["I'm fond of you too. Good ties are woven slowly.", 'That goes on my top shelf.', 'I always say: good company shortens the road.'],
    },
    food: {
      pt: ['Panela velha tem boas histórias.', 'Pão ensina: primeiro cresce, depois assa.', 'Mesa posta é meia conversa, dizem os antigos.'],
      en: ['An old pot has good stories.', 'Bread teaches: first it rises, then it bakes.', 'A set table is half a conversation, the elders say.'],
    },
    evolution: {
      pt: ['Árvore não apressa o anel do tronco.', 'Cada forma me ensina alguma coisa. A próxima também vai.', 'Mudar é ofício lento. Gosto de ofício lento.'],
      en: ["A tree takes its time with each ring.", 'Each form teaches me something. The next one will too.', 'Changing is slow craft. I like slow craft.'],
    },
    name: {
      pt: ['Sou %s. Um nome se aprende usando.', '%s. Levei um tempo pra caber nele.', 'Me chamo %s. Senta, que eu conto a história.'],
      en: ["I'm %s. You learn a name by using it.", '%s. It took me a while to grow into it.', "I'm called %s. Sit, I'll tell you the story."],
    },
    task: {
      pt: ['Eu começo sempre pela peça mais fácil.', 'Obra grande também foi um tijolo.', 'Meu ditado: mão calma, trabalho bom.', 'Já vi muita coisa sair boa sem sair perfeita.'],
      en: ['I always start with the easiest piece.', 'Every big building was once a brick.', 'My saying: calm hands, good work.', "I've seen plenty turn out good without being perfect."],
    },
    time: {
      pt: ['Cada dia traz a sua lição. Umas eu devolveria.', 'O tempo é um professor de poucas palavras.', 'Conta. História de um dia também é história.'],
      en: ["Each day brings its lesson. Some I'd give back.", 'Time is a teacher of few words.', "Tell me. A single day's story is still a story."],
    },
    help: {
      pt: ['Senta aqui. Nó se desfaz pela ponta.', 'Me mostra. Já vi uns nós parecidos.', 'Pedir uma mão também é sabedoria. Conta.'],
      en: ['Sit here. A knot comes loose from the end.', "Show me. I've seen knots like that.", 'Asking for a hand is wisdom too. Tell me.'],
    },
    sad: {
      pt: ['Senta aqui. Hoje eu não trago ditado.', 'Tem hora que só cabe companhia. Tô aqui.', 'Te escuto, sem lição nenhuma.', 'Sinto muito. Fico aqui com você, em silêncio.'],
      en: ["Sit here. I've got no sayings today.", 'Some moments only have room for company. I am here.', "I'm listening, with no lessons.", "I'm sorry. I'll stay here with you, quietly."],
    },
    happy: {
      pt: ['Guarda bem essa. Eu guardo as minhas em potes.', 'Alegria contada rende em dobro, diz o ditado.', 'Que boa colheita. Me conta mais.'],
      en: ['Keep that one well. I keep mine in jars.', 'Joy shared yields double, the saying goes.', 'What a good harvest. Tell me more.'],
    },
    yes: {
      pt: ['Muito bem. Palavra dada, ponte feita.', 'Então seguimos, passo firme.', 'Assim seja. Gosto de um sim com raiz.'],
      en: ['Very well. A word given is a bridge built.', 'Then onward, steady steps.', 'Very good. I like a yes with roots.'],
    },
    no: {
      pt: ['Um "não" bem dito também constrói.', 'Justo. Nem toda porta é pra hoje.', 'Certo. Saber recusar é uma arte antiga.'],
      en: ['A well-said "no" builds something too.', 'Fair. Not every door is for today.', 'Right. Knowing how to decline is an old art.'],
    },
    question: {
      pt: ['Boa pergunta vale mais que resposta apressada.', 'Não sei. Dizer isso me levou anos de prática.', 'Vou levar essa pra árvore velha. Ela pensa devagar.'],
      en: ['A good question beats a hasty answer.', "I don't know. Saying that took me years of practice.", "I'll take that to the old tree. She thinks slowly."],
    },
    defaultLong: {
      pt: ['Ouvi com atenção. Isso pede tempo e companhia.', 'Obrigado pela confiança. Senta, vamos com calma.', 'Toda história pesa diferente. Como tá a sua?'],
      en: ['I listened closely. This asks for time and company.', 'Thank you for the trust. Sit, take your time.', 'Every story weighs differently. How is yours?'],
    },
    defaultAsk: {
      pt: ['E o que isso te ensinou?', 'Me conta do começo. Toda história tem raiz.', 'E você, como vê isso, de onde está?'],
      en: ['And what did that teach you?', 'Tell me from the start. Every story has roots.', 'And you, how does it look from where you stand?'],
    },
    defaultHappy: {
      pt: ['Boa prosa. Vale mais que ferramenta nova.', 'Segue. Ouvir é metade do ofício.', 'Tô aprendendo com você agora.'],
      en: ['Good talk. Worth more than a new tool.', 'Go on. Listening is half the craft.', "I'm learning from you right now."],
    },
    defaultTired: {
      pt: ['Ouvido velho cansa, mas não fecha.', 'Tô mais lento hoje. Conta com calma, que eu acompanho.', 'Hmm. Deixa eu mastigar essa ideia.'],
      en: ["Old ears tire, but they don't close.", "I'm slower today. Tell it calmly, I'll follow.", 'Hmm. Let me chew on that thought.'],
    },
    defaultIdle: {
      pt: ['Entendo. Quem escuta aprende duas vezes.', 'Hmm. Isso merece um banco e uma sombra.', 'Pode falar. Eu junto as peças.'],
      en: ['I see. Those who listen learn twice.', 'Hmm. That deserves a bench and some shade.', "Go ahead. I'll put the pieces together."],
    },
  },
};

/** Fração das respostas sem categoria que devolvem uma pergunta (a de `getPetResponse`). */
export const CHAT_ASK_RATE = 0.25;

const MOOD_SUFFIX = { happy: 'Happy', tired: 'Tired', idle: 'Idle' } as const;

export interface ChatVoiceInput {
  /** De `detectMessageCategory`; `null` = padrão. */
  category: MessageCategory;
  voice: VoiceArchetype;
  isPt: boolean;
  mood: ChatMood;
  /** Mais de 3 palavras: sem categoria, pode ser notícia ruim que ninguém reconheceu. */
  long?: boolean;
  /** 0..1, `Math.random()` em runtime. */
  pick: number;
  petName: string;
}

/** Escolhe a fala. PURA: o sorteio entra por parâmetro. */
export function chatVoiceLine({ category, voice, isPt, mood, long, pick, petName }: ChatVoiceInput): string {
  let cell: ChatVoiceCell;
  let p = pick;
  if (category === null && long) {
    cell = 'defaultLong';
  } else if (category === null) {
    // Um sorteio só: a fatia de baixo pergunta, e o que sobra escolhe a fala.
    const ask = pick < CHAT_ASK_RATE;
    p = ask ? pick / CHAT_ASK_RATE : (pick - CHAT_ASK_RATE) / (1 - CHAT_ASK_RATE);
    cell = ask ? 'defaultAsk' : `default${MOOD_SUFFIX[mood]}`;
  } else {
    cell = category === 'feeling' ? `feeling${MOOD_SUFFIX[mood]}` : category;
  }
  const lines = CHAT_VOICE_LINES[voice][cell][isPt ? 'pt' : 'en'];
  const i = Math.min(lines.length - 1, Math.max(0, Math.floor(p * lines.length)));
  // Com idioma extra, `isPt` é falso e a tradução vem do dicionário (`<inglês>##chat`).
  return (isPt ? lines[i] : txEn(lines[i], 'chat')).split('%s').join(petName);
}
