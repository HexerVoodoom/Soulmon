/**
 * DICAS DAS TELAS DE CARREGAMENTO (dono, 29/11/2026). Só REGRAS REAIS do jogo: cada dica cita o dono da regra, e
 * `dicasDeLoading.test.ts` amarra os números às constantes. Mudou a regra? Mude a dica. Nunca em tom de cobrança.
 */
export interface Dica { id: string; pt: string; en: string }

export const DICAS: readonly Dica[] = [
  // utils/energia.ts (docblock, "Energia cheia")
  { id: 'energia', pt: 'Com a energia cheia, a próxima ação do seu Soulmon é o golpe especial.', en: "When energy is full, your Soulmon's next action is its special attack." },
  // utils/energia.ts (PvE, anel) + games/useGroupBattle.ts (o anel só abre em 1x)
  { id: 'anel', pt: 'Na velocidade 1x, toque quando o anel encostar no alvo: o especial sai mais forte.', en: 'At 1x speed, tap as the ring meets the target for a stronger special.' },
  // utils/energia.ts (esquiva) + combate/specials.ts DODGE_REDUCE_V3
  { id: 'esquiva', pt: 'Especial inimigo vindo? Deslize para o lado ou use o botão de esquiva para levar menos dano.', en: 'Enemy special incoming? Swipe aside or use the dodge button to take less damage.' },
  // utils/autoDefesa.ts autoDefense
  { id: 'defesa', pt: 'Seu Soulmon se defende sozinho dos golpes. Uma defesa perfeita não leva dano.', en: 'Your Soulmon defends itself. A perfect defense takes no damage.' },
  // utils/combate/specials.ts SHIELD_ABSORB
  { id: 'escudo', pt: 'O escudo segura todo o golpe básico, mas só metade do especial direto e do dano contínuo.', en: 'A shield stops a whole basic hit, but only half of direct specials and damage over time.' },
  // utils/arena.ts ARENA_ROUNDS, ROUND_CLEAR_HEAL
  { id: 'arena-rodadas', pt: 'A Arena tem 5 rodadas. Ao vencer uma, seu Soulmon recupera 30% da vida.', en: 'The Arena has 5 rounds. Clearing one restores 30% of your Soulmon’s health.' },
  // utils/energia.ts (barra de CHEER, Arena)
  { id: 'torcida', pt: 'Na Arena, toque para torcer: com a barra de torcida cheia, seu Soulmon ganha energia.', en: 'In the Arena, tap to cheer: a full cheer bar gives your Soulmon energy.' },
  // utils/arenaLadder.ts arenaSeasonKey / arenaRollover
  { id: 'temporada', pt: 'A escada da Arena recomeça a cada mês (horário UTC). Ranking e prêmios ficam.', en: 'The Arena ladder restarts every month (UTC). Rankings and prizes stay.' },
  // utils/arenaUltimoAdversario.ts ARENA_ULTIMO_DROP_MULT
  { id: 'ultimo', pt: 'O último adversário da Arena deixa essências em dobro.', en: 'The last Arena opponent drops double essences.' },
  // utils/dungeonFight.ts NIGHTMARE_KNOBS.guardPerCheer
  { id: 'pesadelo-torcida', pt: 'No Pesadelo, torcer também protege: reduz o dano que seu Soulmon recebe.', en: 'In a Nightmare, cheering also protects: it reduces the damage your Soulmon takes.' },
  // utils/nightmares.ts nightmareRewards
  { id: 'pesadelo-perder', pt: 'Perder um Pesadelo não custa nada: nem corações, nem Bits, nem energia.', en: 'Losing a Nightmare costs nothing: no hearts, no Bits, no energy.' },
  // utils/dungeonRevive.ts REVIVE_HP_FRAC, canOfferRevive
  { id: 'coracaozinho', pt: 'Caiu na Fenda com um Coraçãozinho guardado? Dá para voltar à luta com 50% da vida.', en: 'Down in the Rift with a Little Heart saved? You can rejoin the fight at 50% health.' },
  // utils/dungeonIdle.ts DUNGEON_MIN_HP_TO_ENTER_PCT, DUNGEON_HP_REGEN_FULL_HOURS
  { id: 'fenda-hp', pt: 'A Fenda pede ao menos 25% de vida. Ela volta sozinha: de zero a cheia em 4 horas.', en: 'The Rift needs at least 25% health. It recovers on its own: empty to full in 4 hours.' },
  // utils/careRules.ts RUB_HEAL_STEP, RUB_HEAL_DAILY_CAP
  { id: 'carinho', pt: 'Fazer carinho cura meio coração por vez, até o limite do dia.', en: 'Petting heals half a heart at a time, up to the daily limit.' },
  // utils/dailyReset.ts MAX_HEARTS_LOST_PER_DAY
  { id: 'virada', pt: 'Na virada do dia, um dia difícil tira no máximo um coração.', en: 'At the daily reset, a rough day takes one heart at most.' },
  // types/taskModel.ts REST_SHIELD_MAX, REST_SHIELD_EARN_EVERY_DAYS + utils/habitRhythm.ts applyMissedDay
  { id: 'escudo-descanso', pt: 'Constância em 7 dias pode render um escudo de descanso (até 3 escudos), usado sozinho.', en: 'Consistency over 7 days can earn a rest shield (up to 3), used automatically.' },
];

let indice = Math.floor(Date.now() / 1000) % DICAS.length;
/** Rodízio: passa por todas antes de repetir. */
export function proximaDica(): Dica {
  indice = (indice + 1) % DICAS.length;
  return DICAS[indice];
}
