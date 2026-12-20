/**
 * DICAS DAS TELAS DE CARREGAMENTO: os recursos escondidos (dono, 08/12/2026; fonte:
 * `D:/Orquestracao/FALAS-SOULMON-REESCRITA.md` §5, só as verificadas). Cada dica aponta a PROVA no código
 * (arquivo + trecho) e, quando cita um prédio, o id de `buildingNames.ts`; `dicasDeLoading.test.ts` confere as duas.
 * Mudou a regra? Mude a dica. Nunca em tom de cobrança.
 */
import type { BuildingId } from './gates';

export interface Dica {
  id: string; pt: string; en: string;
  /** Prédio citado: o nome PT de `BUILDING_PLACE` tem de aparecer na dica. */
  predio?: BuildingId;
  /** Onde a regra mora: o arquivo tem de conter `trecho`. */
  prova: { arquivo: string; trecho: string };
}

export const DICAS: readonly Dica[] = [
  { id: 'tipo-ciclo', pt: 'Harmonia vence Benevolência, Benevolência vence Poder e Poder vence Harmonia.', en: 'Harmony beats Benevolence, Benevolence beats Power and Power beats Harmony.', prova: { arquivo: 'src/utils/typeAdvantage.ts', trecho: 'Harmonia > Benevolência > Poder > Harmonia' } },
  { id: 'hex-renomear', predio: 'forja.hexsmith', pt: 'Na Hexsmith, o lápis troca o nome do seu Soulmon e a chama troca o nome do ataque especial.', en: 'At the Hexsmith, the pencil renames your Soulmon and the flame renames its special attack.', prova: { arquivo: 'src/components/hex/HexRenameButton.tsx', trecho: 'lápis = nome do Soulmon, chama = nome do especial' } },
  { id: 'hex-equipar', predio: 'forja.hexsmith', pt: 'Na Hexsmith, equipar uma peça muda a aparência do Soulmon e o tipo do ataque.', en: "At the Hexsmith, equipping a piece changes your Soulmon's look and attack type.", prova: { arquivo: 'src/components/hex/HexsmithSheet.tsx', trecho: 'Equipar ⇄ Desequipar' } },
  { id: 'hex-encaixes', predio: 'forja.hexsmith', pt: 'A Hexsmith tem seis encaixes: coroa, amuleto, garra, especial, luvas e couraça.', en: 'The Hexsmith has six slots: crown, amulet, claw, special, gloves and armor.', prova: { arquivo: 'src/components/hex/HexsmithSheet.tsx', trecho: '(coroa, amuleto, garra, especial, luvas e couraça)' } },
  { id: 'oficina-item', predio: 'forja.oficina', pt: 'Na Oficina do Foco, cada sessão concluída rende um item pro seu Soulmon (até 2 por dia).', en: 'At the Focus Workshop, each finished session earns your Soulmon an item (up to 2 a day).', prova: { arquivo: 'src/utils/focusExpedition.ts', trecho: 'FOCUS_PLAN_DAILY_CAP = 2' } },
  { id: 'oficina-ritmo', predio: 'forja.oficina', pt: 'A Oficina do Foco tem ritmos de 15/5, 25/5, 50/10 e 90/20. Toque no lápis para escolher antes de começar.', en: 'The Focus Workshop has 15/5, 25/5, 50/10 and 90/20 rhythms. Tap the pencil to pick one before you start.', prova: { arquivo: 'src/components/play/OficinaPlano.tsx', trecho: '15/5, 25/5, 50/10 ou 90/20' } },
  { id: 'oficina-sapo', pt: 'Na Oficina, marque "o sapo": a tarefa que você mais evita vai logo no começo.', en: 'In the Workshop, tag "the frog": the task you dodge most goes up front.', prova: { arquivo: 'src/components/play/OficinaPlano.tsx', trecho: 'o mais difícil ou mais evitado' } },
  { id: 'refugio-respirar', predio: 'forja.refugio', pt: 'No Refúgio, uma respiração completa devolve energia ao seu Soulmon, uma vez por dia.', en: "At the Refuge, one full breathing session restores your Soulmon's energy, once a day.", prova: { arquivo: 'src/components/nav/AreaView.tsx', trecho: 'respiração inteira / 30 bolhas calmas) → energia do dia, 1×/dia' } },
  { id: 'refugio-bolhas', predio: 'forja.refugio', pt: 'No Refúgio, estourar 30 bolhas com calma também recupera a energia do dia.', en: "At the Refuge, popping 30 bubbles calmly also restores the day's energy.", prova: { arquivo: 'src/components/nav/AreaView.tsx', trecho: '30 bolhas calmas' } },
  { id: 'arena-torcida', pt: 'Na arena, torcer enche a barra do especial mais rápido.', en: 'In the arena, cheering fills the special bar faster.', prova: { arquivo: 'src/components/ArenaGame.tsx', trecho: 'o trecho da barra de especial que a torcida em andamento já encheu' } },
  { id: 'restaurante', pt: 'No Restaurante do Mercado, pratos especiais dão energia na hora ou bônus de ataque, defesa ou velocidade por horas.', en: 'At the Market Restaurant, special dishes give instant energy or attack, defense or speed boosts for hours.', prova: { arquivo: 'src/utils/restaurantMenu.ts', trecho: '`energy` = unidades de energia NA HORA; os outros duram `MEAL_BUFF_HOURS`' } },
  { id: 'drive-diamantes', predio: 'laboratorio.biblioteca', pt: 'Conquistas do Drive rendem Diamantes. Vale abrir de vez em quando.', en: 'Drive achievements pay out Diamonds. Worth checking now and then.', prova: { arquivo: 'src/App.tsx', trecho: 'Conquista do Drive: +${r.amount} Diamantes.' } },
  { id: 'indicacao', pt: 'Seu código de indicação fica em Conta. Cada amigo que entrar com ele rende 100 Bits.', en: 'Your referral code is under Account. Each friend who joins with it gives you 100 Bits.', prova: { arquivo: 'src/components/IndicacaoCodigo.tsx', trecho: '100 Bits por amigo que entrar com ele' } },
  { id: 'cla-arvore', predio: 'hall.guilda', pt: 'No Salão do Clã, a Lilia deixa você plantar uma árvore. Ela dá 1 fruto por semana: comida que também devolve energia.', en: 'At the Clan Hall, Lilia lets you plant a tree. It gives 1 fruit a week: food that also gives back energy.', prova: { arquivo: 'src/components/guild/EscolherArvoreModal.tsx', trecho: 'dá 1 fruto por semana' } },
  { id: 'cla-estacao', pt: 'A árvore da estação vem marcada na hora de plantar.', en: 'The seasonal tree is marked when you plant.', prova: { arquivo: 'src/components/guild/EscolherArvoreModal.tsx', trecho: 'A da estação vem marcada' } },
  { id: 'praca-presente', predio: 'hall.guilda', pt: 'Na Praça do Salão do Clã dá pra mandar um presente por dia aos colegas do clã.', en: 'In the Clan Hall square you can send clanmates a gift each day.', prova: { arquivo: 'src/components/guild/PracaVisor.tsx', trecho: 'D-10 presente diário' } },
  { id: 'praca-embrulho', pt: 'Quando chega presente na Praça, um embrulho aparece no canto.', en: 'When a gift arrives in the square, a parcel shows up in the corner.', prova: { arquivo: 'src/components/guild/PracaVisor.tsx', trecho: 'Um embrulho aparece no canto quando há presente à espera' } },
  { id: 'passeio-descoberta', predio: 'exploracao.passeio', pt: 'No Passeio, seu Soulmon pode descobrir um Soulmon novo, que entra direto no Drive.', en: 'On a Stroll, your Soulmon can find a new Soulmon that goes straight into the Drive.', prova: { arquivo: 'src/App.tsx', trecho: 'A DESCOBERTA do Passeio' } },
  { id: 'fenda-cuidar', predio: 'exploracao.fenda', pt: 'Durante a Fenda Sem Fim, comer, banho, dormir e carinho continuam liberados e abastecem a descida.', en: 'During the Endless Rift, feeding, baths, sleep and pats stay open and fuel the run.', prova: { arquivo: 'src/App.tsx', trecho: 'Cuidar (comer, banho, dormir, carinho) segue livre' } },
  { id: 'fenda-retirar', pt: 'Dá pra retirar seu Soulmon da Fenda a qualquer hora. O que ele já ganhou fica com você.', en: 'You can pull your Soulmon out of the Rift anytime. Whatever it earned stays yours.', prova: { arquivo: 'src/App.tsx', trecho: '"Retirar da Fenda": acerta a descida até agora' } },
  { id: 'tarefa-travada', pt: 'Tarefa travada? Dá pra dividir em partes menores, encolher ou deixar pra lá.', en: 'Stuck on a task? You can split it up, shrink it or let it go.', prova: { arquivo: 'src/components/GuideModal.tsx', trecho: 'o pet oferece dividir, encolher ou deix' } },
  { id: 'alivio', pt: 'Concluir uma tarefa parada há dias dá bônus de alívio.', en: 'Finishing a task that sat for days gives a relief bonus.', prova: { arquivo: 'src/components/GuideModal.tsx', trecho: 'concluir uma assombrada dá bônus de alívio' } },
  { id: 'algum-dia', pt: '"Algum dia" guarda uma tarefa sem contar na meta.', en: '"Someday" parks a task without counting against your goal.', prova: { arquivo: 'src/components/GuideModal.tsx', trecho: 'não conta na meta e não assombra' } },
  { id: 'caderno', predio: 'forja.caderno', pt: 'O Caderno leva direto à folha da missão do prédio.', en: "The Journal takes you straight to the building's mission page.", prova: { arquivo: 'src/App.tsx', trecho: 'A linha de missão de prédio (Caderno) leva ao lote com a folha aberta' } },
  { id: 'feira-chefe', predio: 'hall.feira', pt: 'De tempos em tempos, a Feira traz um chefe e um desafio.', en: 'Every so often the Fair brings a boss and a challenge.', prova: { arquivo: 'src/utils/feira.ts', trecho: 'A FEIRA: O CHEFE E O DESAFIO' } },
];

let indice = Math.floor(Date.now() / 1000) % DICAS.length;
/** Rodízio: passa por todas antes de repetir. */
export function proximaDica(): Dica {
  indice = (indice + 1) % DICAS.length;
  return DICAS[indice];
}
