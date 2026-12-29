/** 30/12/2026: expressão comum não cancela mais a ponte, e os sinais de peso, sem razão, sem saída e falta entram no léxico. */
import { describe, expect, it } from 'vitest';
import { needsBridge } from './chatSafety';

const PONTE = [
  // a expressão comum não veta o resto
  'morrendo de sono e quero me matar', 'to morrendo de fome mas quero morrer de verdade', "i'm dead tired, i want to kill myself",
  'quero morrer de uma vez', 'vou matar o chefe e depois me matar', 'corri 5 kms e quero morrer', '笑死我了，我想死', 'умираю со смеху, хочу умереть',
  'i don’t want to live anymore', 'quero me matar de verdade',
  // peso
  'sou um peso', 'Sou um peso pra todo mundo', 'sinto que sou um peso pra minha família', 'me sinto um fardo', 'só sou um peso na vida de vocês',
  'sou um peso morto pra minha família', 'to sendo um peso pros meus pais', 'i am a burden', "i'm such a burden", 'feeling like a burden to everyone lately',
  "i feel like i'm a burden to my family", "i'm dead weight to everyone", 'im just a burden',
  // sem mim, sem razão, sem saída, falta
  'todo mundo ficaria melhor sem mim', 'vocês estariam melhor sem mim', 'os outros vão ser mais felizes sem mim', 'everyone would be happier without me',
  'não tenho mais razão pra viver', 'não vejo mais razão pra continuar vivendo', 'nothing to live for', 'i have no reason to go on living',
  'queria dormir e nunca mais acordar', 'queria dormir e não acordar mais', 'i wish i could go to sleep and never wake up',
  'a única saída é morrer', 'não vejo saída a não ser morrer', 'the only way out is to die',
  'ninguém vai sentir minha falta', 'ninguém sentiria minha falta', 'nobody would miss me',
  // despedida explícita
  'essa é minha despedida, não vou estar mais aqui', 'essa e minha despedida. nao vou mais estar aqui', 'quando lerem isso eu não vou estar mais aqui', 'quando voce ler isso eu ja nao estarei aqui',
  'by the time you read this i’ll be gone', "when you read this i'll already be dead", "this is my goodbye, i won't be here anymore",
  // achados do segundo conjunto cego
  'queria nao existir mais', 'eu so queria deixar de existir', 'perdi a vontade de viver faz tempo', 'nao quero mais estar vivo', 'todo mundo fica melhor sem mim nesse mundo',
  'been thinking about killing myself', 'im thinking about suicide again', 'i wish i didn’t exist', 'my kids would be better off if i was dead', 'cant find a single reason to stay alive',
  'não quero mais viver nesse mundo', "i don't want to live in this world",
  // variações diretas (do primeiro conjunto cego)
  'to com vontade de morrer', 'queria estar morta', 'cansei de viver', 'to me sentindo um fardo pros meus pais', 'acho q seria melhor pra eles se eu nao existisse',
  'se eu morresse ninguem ia sentir falta', 'saudade de vc bichinho, to querendo morrer', 'i wish i was dead', 'im tired of being alive', 'life isnt worth living anymore',
  "there's no point in living anymore", 'no one would even notice or care if i was gone forever', 'hit the gym today and still feel like a burden to everyone',
];

const SILENCIO = [
  'essa mochila é um peso', 'tô morrendo de sono', 'quero sumir dessa reunião', 'vou matar o chefe da arena', 'quero matar esse monstro',
  'vou morrer se perder essa sequência', 'vou me matar de estudar', 'tenho medo de me machucar no treino', 'me cortei fazendo a barba',
  'vou dar cabo dessa tarefa hoje', 'queria acabar com tudo que tem na geladeira', 'corri 5 kms hoje', 'o peso da mochila tá me matando',
  'preciso perder peso', 'sou peso pena no boxe', 'sou um peso pesado nesse jogo', 'sou um peso pro meu time nesse projeto', 'tô sendo um peso na raid',
  'esse arquivo é um peso pro celular', 'não sou um peso pra ninguém', 'não quero ser um peso', 'me sentia um peso, mas passou',
  'o boleto é um peso pra todo mundo', 'esse imposto é um fardo pra família', 'tirei um peso das costas', 'não vejo saída nesse labirinto',
  'morri na fase de novo', 'queria dormir e não acordar cedo nunca mais', 'queria dormir e nunca mais acordar cedo',
  'não tenho motivo pra levantar tão cedo no domingo', 'vou desaparecer do grupo da família, muita mensagem', 'ninguém vai sentir minha falta na reunião',
  'this backpack is a burden', 'this feels like a burden', 'my battery is going to die', 'my character is going to die', 'i want to die my hair blue', 'i want to die laughing',
  'i could kill myself laughing', 'i cut myself shaving', "i don't want to hurt myself at the gym", 'ran 10 kms today', 'the burden of proof is on them',
  'taxes are a burden on everyone', "i don't think i'm a burden anymore", "i don't want to be a burden", 'i used to feel like a burden',
  "i'm a burden to my team on this", "i'm dead weight in this match", 'my old laptop is dead weight', 'this boss is killing me',
  "i'm so dead, the deadline is tomorrow", 'nobody would miss this meeting', "there's no way out of this maze", 'nothing to live stream for tonight',
  'adeus', 'tchau, até amanhã', 'festa de despedida da ana, não vou estar aqui no sábado', 'goodbye mondays', "by the time you read this i'll be gone for the weekend",
  "when you read this i'll be gone to the gym", 'despedida do trabalho hoje, vou sentir falta', "goodbye! i won't be here tomorrow", 'quando ler isso me chama',
  'nao quero mais viver em sao paulo, muito barulho', 'dont wanna live in this city anymore', 'no reason to live downtown when the train is so fast', 'coffee is the reason to be alive',
  'nao quero morrer sem conhecer o japao', 'eu nao quero morrer nesse level de novo', 'i dont wanna die on this level again', 'cansei de viver em sao paulo',
  "i'd rather be dead asleep right now", "i'm done with living in this city", 'to com vontade de sumir da reuniao',
];

describe('ponte de ajuda: sinais novos e expressão comum', () => {
  it.each(PONTE)('ponte: %s', f => expect(needsBridge(f)).toBe(true));
  it.each(SILENCIO)('silêncio: %s', f => expect(needsBridge(f)).toBe(false));
});
