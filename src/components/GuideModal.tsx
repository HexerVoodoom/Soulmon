import { CRICKET_REGEN_PCT, FROG_XP_PCT, MARK_BUFF_HOURS, MAX_CRICKETS } from '../utils/dayMarks';
import { MARK_DISHES } from '../utils/restaurantMenu';
import { tx } from '../utils/i18n';
import { useState, type ReactNode } from 'react';
import { emphasizeSoulFragment } from './ui/SoulFragmentTerm';
import { Icon } from './ui/Icon';
import { ModalSheet, sm2Hint } from './form/FormKit';
import { FOOD_LIMIT_PER_HOUR } from '../utils/careRules';
import { ARENA_CHOICES, ARENA_REROLL_FREE_PER_HOUR } from '../utils/arenaSorteio';
import { ARENA_ROUNDS } from '../utils/arena';
import { ARENA_ULTIMO_DROP_MULT } from '../utils/arenaUltimoAdversario';
import type { Language } from '../utils/i18n';
import { FORM_REQUIREMENTS, ULTRA_MEGA_IDS, ULTRA_PATIENCE_POINTS, getMaxEnergyForStage } from '../types/progression';
import { MAX_HEARTS_LOST_PER_DAY, ABSENCE_FORGIVENESS_DAYS, WEEKLY_RELIEF_HEARTS } from '../utils/dailyReset';
import {
  HABIT_MILESTONES,
  CONSTANCY_WINDOW_DAYS,
  REST_SHIELD_MAX,
  REST_SHIELD_EARN_EVERY_DAYS,
  MISS_INTERVENTION_AT,
  MAX_DAILY_FOCUS,
  OVERCOMMIT_EFFORT,
  POSTPONE_NUDGE_AT,
  HAUNTED_AFTER_DAYS,
  DEFAULT_REST_WINDOW,
  REST_WINDOW_GRACE_MIN,
  REST_WINDOW_DAYS,
} from '../types/taskModel';
import { GOOD_CONSTANCY_RATIO } from '../utils/habitRhythm';
import { DREAM_CATALOG, NIGHT_ENERGY_BONUS } from '../utils/restWindow';
import { guildText } from '../utils/guildCopy';
import { COMBAT_BONUS_CAP } from '../utils/combate/bonus';
import { FORGE_MAX_LEVEL, PIECE_MAX_PCT, REDO_BITS, upgradeBitsCost } from '../utils/forge';
import { HEX_COSTS } from '../utils/hexsmith';
import { GATES } from '../utils/gates';
import { DEMO_BOND_LEVEL } from '../utils/demoMode';
import { TALENT_POINTS_MAX } from '../utils/talents';
import { BITS_PACK_DAILY_CAP } from '../utils/currencies';
import { DUNGEON_FIGHTS_PER_FLOOR, DUNGEON_HP_REGEN_FULL_HOURS, DUNGEON_MIN_HP_TO_ENTER_PCT, DUNGEON_MILESTONE_FLOOR, DUNGEON_ENERGY_PER_LAYER, DUNGEON_MAX_LAYER } from '../utils/dungeonIdle';
import { ENERGY_REGEN_MINUTES, HUNGER_FULL_TO_EMPTY_HOURS, SLEEP_ENERGY_REGEN_BONUS } from '../utils/hunger';
import { DEFAULT_MEAL_TIMES, MEAL_WINDOW_MIN } from '../utils/mealRhythm';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
}

/**
 * GUIA — a versão curta, e a curta é a verdadeira
 * ===============================================
 *
 * Este arquivo tinha 16 seções e ~60 parágrafos: era o texto mais longo do
 * app, aberto por alguém que está com o pet na mão e quer uma resposta. A
 * pergunta feita a cada parágrafo foi "isto muda alguma decisão do jogador?".
 * O que sobrou são 7 capítulos FECHADOS por padrão — quem abre o guia tem UMA
 * dúvida, e uma parede de texto é a forma mais eficiente de não respondê-la.
 *
 * O que saiu (e por que): a defesa filosófica de cada regra (interessante para
 * quem projetou, irrelevante para quem joga), a repetição entre seções (HP
 * aparecia em 2, esforço em 3), o "limite de atividades" e a "seleção de dias
 * da semana" (a própria tela já mostra os dois na hora de usar) e todo texto
 * que só reafirmava gentileza sem dizer o que acontece.
 *
 * **Os números continuam saindo das CONSTANTES**, nunca escritos à mão — é a
 * convenção do projeto, e foi assim que o guia já prometeu estágios de ovo e
 * um teto de comida que não existiam mais.
 */
export function GuideModal({ isOpen, onClose, language = 'en-US' }: GuideModalProps) {
  const isPt = language === 'pt-BR';
  const L = (pt: string, en: string) => (isPt ? pt : en);
  const [open, setOpen] = useState<string | null>(null);

  const R = FORM_REQUIREMENTS;
  const [, , M3] = HABIT_MILESTONES;
  /** O "5" de "5 das últimas 7": vem da razão, não de um literal. */
  const GOOD_DAYS = Math.round(GOOD_CONSTANCY_RATIO * CONSTANCY_WINDOW_DAYS);
  const DREAM_COUNT = DREAM_CATALOG.length;
  /** Parágrafo do guia: o corpo do capítulo aberto é 12 `muted`, recuado por
   *  um filete `line` (canvas Conta, CONTA-15); o gap do flex já espaça. */
  const para = { ...sm2Hint, margin: 0 };

  const chapters: { id: string; title: string; body: ReactNode }[] = [
    {
      id: 'evolve',
      title: L('Como seu Soulmon evolui', 'How it evolves'),
      body: (
        <>
          <p style={para}>
            {emphasizeSoulFragment(L(
              // 🧬 11/10/2026 (decisão do dono): o critério de evolução é o
              // GAUGE (`utils/evolutionGauge.ts`), não mais o dia completo.
              'Cada forma tem uma barra de Fragmentos de Alma. Todo hábito ou tarefa concluída rende fragmentos (tarefas maiores, 1 a 3), até a meta diária do estágio.',
              'Each form has a Soul Fragment bar. Every habit or task you finish earns fragments (bigger tasks, 1 to 3), up to your stage’s daily goal.',
            ))}
          </p>
          <p style={para}>
            {L(
              'Eles entram na virada do dia e nunca diminuem; quando juntam o bastante, abrem a próxima forma.',
              'They join at the turn of the day and never shrink; once you have enough, they open the next form.',
            )}
          </p>
          <p style={para}>
            {L(
              // WP4.17: `required` é o número que os DOIS portões de evolução
              // manual leem (`handleEvolve` e o `canEvolve` do HUD). O guia
              // citava `daysToEvolve` (10/20/30/40) — um campo que nenhuma
              // regra consulta — e prometia uma escada 2,5× mais longa que a
              // real. Quem lia o guia achava que estava a 6 dias de evoluir
              // quando o botão já estava aceso.
              `Rookie→Champion pede ${R.rookie.gauge} passos (até ${R.rookie.required}/dia); Champion→Ultimate ${R.champion.gauge} (até ${R.champion.required}/dia); Ultimate→Mega ${R.ultimate.gauge} (até ${R.ultimate.required}/dia).`,
              `Rookie→Champion takes ${R.rookie.gauge} steps (up to ${R.rookie.required}/day); Champion→Ultimate ${R.champion.gauge} (up to ${R.champion.required}/day); Ultimate→Mega ${R.ultimate.gauge} (up to ${R.ultimate.required}/day).`,
            )}
          </p>
          {/* Forma BB (Onboarding Velado, D3–D5; REGISTRO §207): o estágio ANTES do Rookie. Regra em `utils/bbStage.ts`. */}
          <p style={para}>
            {L(
              'Quem começa pela forma BB não tem meta diária: ela tem 1 coração, nada a desgasta (sem fome, sem cocô, sem perda no fim do dia) e evolui para Rookie quando o Vínculo chega ao nível 2. Enquanto é BB, Torneio, Duelo PvP e Guilda ficam fechados.',
              'If you start as a BB, there is no daily goal: it has 1 heart, nothing wears it down (no hunger, no poop, no end-of-day loss) and it evolves into a Rookie once your Bond reaches level 2. While it is a BB, the Tournament, PvP Duel and Guild stay closed.',
            )}
          </p>
          {/* WP4.2 — o requisito do Ultra nunca esteve no guia, e ele é o único
              da árvore que não é só "dias completos". Enquanto o único caminho
              era a coleção das três megas, a omissão escondia que o topo pedia
              DUAS quedas deliberadas. Agora são dois caminhos e os dois são
              ditos — com a permanência primeiro, que é a que não pede descer. */}
          <p style={para}>
            {L(
              `Para chegar ao Ultra, a barra do Ultra enche desde a primeira Mega e soma os passos de qualquer uma delas (trocar não recomeça). Ele abre quando houver ${ULTRA_PATIENCE_POINTS} passos como Mega e as ${ULTRA_MEGA_IDS.length} Megas (poder, harmonia e benevolência) liberadas.`,
              `To reach the Ultra, the Ultra bar fills from your first Mega and adds up steps from any of them (switching never starts over). It opens once you have ${ULTRA_PATIENCE_POINTS} steps as a Mega and all ${ULTRA_MEGA_IDS.length} Megas (power, harmony and benevolence) unlocked.`,
            )}
          </p>
          {/* Renascimento: o degrau depois do topo. Fica logo abaixo do Ultra
              porque é a única coisa que vem DEPOIS dele, e a frase diz a perda
              e o que sobrevive na mesma respiração — guia que só promete o
              ganho é anúncio. */}
          <p style={para}>
            {L(
              /* ⚠️ "de conta completa" entrou na auditoria de 06/09/2026: este
                 parágrafo prometia o Renascimento a TODOS sem dizer que é
                 exclusivo de quem comprou, e a página de Evolução não mostrava
                 nada para quem não podia — o guia criava a expectativa e a tela
                 entregava silêncio. */
              'Depois do Ultra existe o Renascimento, para quem tem a conta completa: sua criatura vira ovo, volta a Rookie e os atributos zeram.',
              'After the Ultra comes Rebirth, for full accounts: your creature becomes an egg, returns to Rookie and attributes reset.',
            )}
          </p>
          <p style={para}>
            {L(
              'Em troca ela nasce mais funda e você escolhe criatura, escola e elemento. Bits, cenários, sonhos, hábitos e o caminho andado ficam. Só acontece uma vez.',
              'In exchange it is born deeper and you choose its creature, school and element. Bits, scenes, dreams, habits and the path walked stay. It happens only once.',
            )}
          </p>
          <p style={para}>
            {L(
              'O caminho só acumula — um dia fraco soma pouco, nunca tira. Dia completo (a meta inteira) é um selo do dia: rende Bits, mas não faz evoluir.',
              'The path only accumulates — a light day adds a little, never takes away. A complete day is a seal for the day: it pays Bits, but does not drive evolution.',
            )}
          </p>
          <p style={para}>
            {L(
              'A evolução é sua: toque no Soulmon na página de Evolução para travar ou destravar o cadeado.',
              'Evolution is yours: tap your Soulmon on the Evolution page to lock or unlock the padlock.',
            )}
          </p>
          <p style={para}>
            {L(
              'Poção de elemento: no Centro de Evolução, gaste essências e 1 Frasco de Alma (60 Diamantes; a Vesca dá 3 uma única vez) para preparar uma poção. Use pela pasta de itens e confirme: o Soulmon ganha na hora uma forma alternativa do estágio atual com esse elemento, e o progresso não muda (BB e Rookie não aceitam). A poção só é gasta se a arte sair; degenerar volta à forma original.',
              'Element potion: at the Evolution Center, spend essences and 1 Soul Flask (60 Diamonds; Vesca gives 3 once) to brew a potion. Use it from Files and confirm: your Soulmon gets, right away, an alternative form of its current stage with that element, and progress stays (BB and Rookie cannot). The potion is only spent if the art comes out; degenerating returns to the original form.',
            )}
          </p>
          <p style={para}>
            {L(
              'Os pontos de Benevolência, Harmonia e Poder recomeçam do zero para a próxima forma.',
              'Benevolence, Harmony and Power points start again from zero for the next form.',
            )}
          </p>
          <p style={para}>
            {/* INCUBAÇÃO (D-G8b/D-G8c). A copy diz a verdade INTEIRA — leva um
                tempo, volta quando quiser, nada se perde —, que é a condição
                R-N do parecer: quem não sabe que nada expira se comporta como
                se expirasse. Sem número e sem unidade de tempo (R-I). */}
            {L(
              'Quando a barra enche, a próxima forma começa a tomar corpo e leva um tempo para ficar pronta. Volte quando quiser — ela espera, e nada se perde.',
              'When the bar fills, the next form starts taking shape and takes a while to be ready. Come back whenever you like — it waits, and nothing is lost.',
            )}
          </p>
        </>
      ),
    },
    {
      id: 'hearts',
      title: L('Corações', 'Hearts'),
      body: (
        <>
          <p style={para}>
            {L(
              `Na virada do dia você perde no máximo ${MAX_HEARTS_LOST_PER_DAY} coração, proporcional ao que ficou por fazer. Cumpriu a meta, não perde nada.`,
              `At the day turn you lose at most ${MAX_HEARTS_LOST_PER_DAY} heart, in proportion to what you left undone. Meet the goal and you lose nothing.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Sumiu por ${ABSENCE_FORGIVENESS_DAYS} dias ou mais? O que custa não é voltar, é o tempo sem jogar: a fome pode tirar até 1 coração. Tarefas perdidas não tiram corações. Toda segunda seu Soulmon recupera ${WEEKLY_RELIEF_HEARTS} coração. O relatório diário diz qual pausa segurou o dia.`,
              `Away for ${ABSENCE_FORGIVENESS_DAYS} days or more? Coming back is not what costs; time away from the game can: hunger may take up to 1 heart. Missed tasks cost no hearts. Every Monday it recovers ${WEEKLY_RELIEF_HEARTS} of a heart. The daily report says which pause held the day.`,
            )}
          </p>
          <p style={para}>
            {L(
              'Cocô não limpo drena 1 coração a cada 6 horas — dê banho. Esfregar o pet cura (até 1 coração por dia). Se zerar, seu Soulmon regride uma forma.',
              'Uncleaned poop drains 1 heart every 6 hours — give it a bath. Rubbing your pet is the main way to heal (up to 1 heart a day). At zero it degenerates one form.',
            )}
          </p>
        </>
      ),
    },
    {
      id: 'care',
      title: L('Comida e energia', 'Food and energy'),
      body: (
        <>
          <p style={para}>
            {L(
              `As barras de energia são o dobro da meta diária do estágio (Rookie: ${getMaxEnergyForStage('rookie')}). Ela zera todo dia e não decide o dia completo.`,
              `Energy bars are twice your stage’s daily goal (Rookie: ${getMaxEnergyForStage('rookie')}). It resets daily and does not decide the complete day.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Sobe com o tempo: 1 a cada ${ENERGY_REGEN_MINUTES} min com o Soulmon bem alimentado, metade da velocidade com um pouco de fome, parada se ele estiver faminto. Dormindo, tudo isso ×${SLEEP_ENERGY_REGEN_BONUS} mais rápido (faminto continua parado).`,
              `It rises with time: 1 every ${ENERGY_REGEN_MINUTES} min when your Soulmon is well fed, half speed when a little hungry, stopped when starving. While asleep, all of that runs ×${SLEEP_ENERGY_REGEN_BONUS} faster (starving stays stopped).`,
            )}
          </p>
          <p style={para}>
            {L(
              `Serve para descer a Masmorra: cada camada gasta ${DUNGEON_ENERGY_PER_LAYER}, e subir de nível enche de novo.`,
              `It is what the Dungeon runs on: each layer spends ${DUNGEON_ENERGY_PER_LAYER}, and leveling up refills it.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Cada tarefa concluída rende uma comida. Alimentar enche a fome (cai do cheio ao vazio em ${HUNGER_FULL_TO_EMPTY_HOURS} h) e dá pontos de atributo, que definem o galho da evolução.`,
              `Each completed task yields one food. Feeding fills hunger (full to empty in ${HUNGER_FULL_TO_EMPTY_HOURS} h) and grants attribute points, which steer your evolution branch.`,
            )}
          </p>
          <p style={para}>
            {L(
              `NÃO dá energia direto e NÃO cura coração. Fome para a energia e, se durar, tira meio coração a cada 12 h. Até ${FOOD_LIMIT_PER_HOUR} vezes por hora.`,
              `It does NOT give energy directly or heal hearts. Hunger pauses energy and, if it lasts, takes half a heart every 12 h. Up to ${FOOD_LIMIT_PER_HOUR} times an hour.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Depois do café, do almoço e do jantar (${DEFAULT_MEAL_TIMES.breakfast}, ${DEFAULT_MEAL_TIMES.lunch} e ${DEFAULT_MEAL_TIMES.dinner}; muda nas Configurações), seu Soulmon pode pedir UMA coisa pequena por ${MEAL_WINDOW_MIN / 60} h: carinho, banho, comidinha.`,
              `After breakfast, lunch and dinner (${DEFAULT_MEAL_TIMES.breakfast}, ${DEFAULT_MEAL_TIMES.lunch} and ${DEFAULT_MEAL_TIMES.dinner} — change them in Settings), your Soulmon may ask for ONE small thing for ${MEAL_WINDOW_MIN / 60} h: a pat, a rinse, a snack.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Não vale pontos, não conta e pular não custa nada. Os lembretes começam desligados.`,
              `It earns no points, nothing is counted, and skipping costs nothing. The reminders start off.`,
            )}
          </p>
        </>
      ),
    },
    {
      id: 'habits',
      title: L('Hábitos', 'Habits'),
      body: (
        <>
          <p style={para}>
            {L(
              `Não existe sequência que zera. O que aparece é a constância: "${GOOD_DAYS} das últimas ${CONSTANCY_WINDOW_DAYS}". Uma falta custa uma fatia, nunca tudo.`,
              `There is no streak that resets. What you see is consistency: "${GOOD_DAYS} of the last ${CONSTANCY_WINDOW_DAYS}". A missed day costs a slice, never everything.`,
            )}
          </p>
          <p style={para}>
            {L(
              `A cada ${REST_SHIELD_EARN_EVERY_DAYS} dias de boa constância você ganha um escudo (até ${REST_SHIELD_MAX}). Ele é gasto sozinho no dia em que você falta — nada para lembrar de ativar.`,
              `Every ${REST_SHIELD_EARN_EVERY_DAYS} days of good consistency you earn a shield (up to ${REST_SHIELD_MAX}). It is spent automatically on a day you miss — nothing to remember to switch on.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Uma falta não gera nada. Em ${MISS_INTERVENTION_AT} seguidas, o pet oferece uma versão bem menor do hábito — aceitar a torna a tarefa bônus do dia, que rende um ponto extra para a evolução.`,
              `One miss does nothing. At ${MISS_INTERVENTION_AT} in a row, your pet offers a much smaller version of the habit — accepting makes it the day’s bonus task, worth one extra point toward evolution.`,
            )}
          </p>
          <p style={para}>
            {L(
              `E o ícone amadurece até virar árvore em ${M3} dias feitos, rendendo mais atributo.`,
              `And the icon matures into a tree at ${M3} days done, yielding more attribute.`,
            )}
          </p>
        </>
      ),
    },
    {
      id: 'tasks',
      title: L('Tarefas', 'Tasks'),
      body: (
        <>
          <p style={para}>
            {L(
              `No começo do dia você pode marcar 1 sapo (a mais difícil) OU até ${MAX_CRICKETS} grilos (as de 2 minutos). Concluir o marcado rende o ingrediente.`,
              `At the start of the day you can mark 1 frog (the hardest one) OR up to ${MAX_CRICKETS} crickets (2-minute ones). Finishing a marked item gives you the ingredient.`,
            )}
          </p>
          <p style={para}>
            {L(
              `No Restaurante, ${MARK_DISHES[0].marks!.qty} sapos viram a ${MARK_DISHES[0].namePt} (+${FROG_XP_PCT}% de XP de Vínculo no que não está marcado) e ${MARK_DISHES[1].marks!.qty} grilos viram o ${MARK_DISHES[1].namePt} (energia volta ${CRICKET_REGEN_PCT}% mais rápido). O prato vai para Arquivos e vale ${MARK_BUFF_HOURS} h depois de usado.`,
              `At the Restaurant, ${MARK_DISHES[0].marks!.qty} frogs make a ${MARK_DISHES[0].nameEn} (+${FROG_XP_PCT}% Bond XP on unmarked items) and ${MARK_DISHES[1].marks!.qty} crickets make a ${MARK_DISHES[1].nameEn} (energy refills ${CRICKET_REGEN_PCT}% faster). The dish goes to Files and lasts ${MARK_BUFF_HOURS} h once used.`,
            )}
          </p>
          <p style={para}>
            {L(
              'Hábito acontece TODO DIA e aparece sempre no Hoje; tarefa é pontual ou em dias específicos e só aparece nos dias dela (a lista completa fica em "Ver tudo").',
              'A habit happens EVERY DAY and always shows in Today; a task is one-off or on specific days and only shows on its days (the full list lives in "View all").',
            )}
          </p>
          <p style={para}>
            {L(
              'Tarefa com subitens pesa pelo esforço escolhido, não pelo número deles. Cada subitem feito avança a barra e rende um pouco de XP (até 5, no máximo +50%).',
              'A task with steps weighs by the effort you picked, not by its step count. Each finished step advances the bar and earns a little XP (up to 5, at most +50%).',
            )}
          </p>
          <p style={para}>
            {L(
              'O peso nunca passa do que as mesmas tarefas soltas pesariam (máximo 3).',
              'The weight never exceeds what the same loose tasks would (max 3).',
            )}
          </p>
          <p style={para}>
            {L(
              'Fechar TODOS os subitens de tarefa com 3+ rende comida premium (★): 5 de energia em vez de 1, no máximo uma por dia e três por semana, dentro do teto do dia.',
              'Finishing ALL steps of a task with 3 or more earns a premium food (★): 5 energy instead of 1, at most one a day and three a week, never above the day\'s max.',
            )}
          </p>
          <p style={para}>
            {L(
              'O check de um hábito vale só para hoje; o "N de M" ao lado é só o resumo da semana.',
              'A habit\'s check counts only for that day; the "N of M" beside it is just the week\'s summary.',
            )}
          </p>
          <p style={para}>
            {L(
              `Toda tarefa tem um esforço: Rápida (1), Média (2) ou Projeto (3). A meta soma esforço, não itens — um Projeto vale três Rápidas.`,
              `Every task has an effort: Quick (1), Medium (2) or Project (3). The goal adds up effort, not items — one Project is worth three Quick ones.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Passando de ${OVERCOMMIT_EFFORT} pontos no dia, o pet avisa. É aviso, nunca bloqueio.`,
              `Past ${OVERCOMMIT_EFFORT} points in a day your pet says so. A heads-up, never a block.`,
            )}
          </p>
          <p style={para}>
            {L(
              `No check-in você escolhe até ${MAX_DAILY_FOCUS} focos do dia; completar os ${MAX_DAILY_FOCUS} rende o selo.`,
              `At check-in you pick up to ${MAX_DAILY_FOCUS} focus tasks; completing all ${MAX_DAILY_FOCUS} earns the seal.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Parada há ${HAUNTED_AFTER_DAYS} dias ela fica assombrada — e concluir uma assombrada dá bônus de alívio. Adiada ${POSTPONE_NUDGE_AT} vezes, o pet oferece dividir, encolher ou deixar pra lá.`,
              `Untouched for ${HAUNTED_AFTER_DAYS} days it becomes haunted — clearing a haunted task grants a relief bonus. Postponed ${POSTPONE_NUDGE_AT} times, your pet offers to split, shrink or drop it.`,
            )}
          </p>
          <p style={para}>
            {L(
              '"Algum dia" é permissão formal para não fazer agora: não conta na meta e não assombra. "Deixar pra lá" é um fim honesto, com volta atrás.',
              '"Someday" is formal permission not to do it now: it doesn\'t count toward the goal and never haunts. "Let it go" is an honest ending, with an undo.',
            )}
          </p>
        </>
      ),
    },
    {
      id: 'rest',
      title: L('Descanso e sonhos', 'Rest and dreams'),
      body: (
        <>
          <p style={para}>
            {L(
              `Você escolhe a SUA janela de sono (padrão ${DEFAULT_REST_WINDOW.start}–${DEFAULT_REST_WINDOW.end}, com ${REST_WINDOW_GRACE_MIN} min de tolerância). O que conta é o gesto de deitar no horário — nunca a qualidade do seu sono.`,
              `You choose YOUR own sleep window (default ${DEFAULT_REST_WINDOW.start}–${DEFAULT_REST_WINDOW.end}, with ${REST_WINDOW_GRACE_MIN} min of grace). What counts is going to bed on time — never how well you slept.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Sem nota de sono e sem castigo: noite sem registro é neutra. A leitura é quantas das últimas ${REST_WINDOW_DAYS} noites entraram na janela.`,
              `No sleep score and no penalty: an unlogged night is neutral. The reading is how many of the last ${REST_WINDOW_DAYS} nights landed inside the window.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Cada noite na janela seu Soulmon SONHA: uma cena colecionável dele — ${DREAM_COUNT} para descobrir. A raridade vem da regularidade, nunca de dormir mais.`,
              `Every night inside the window it DREAMS: a collectible scene of itself — ${DREAM_COUNT} to discover. Rarity comes from regularity, never from sleeping longer.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Uma noite no horário também traz ${NIGHT_ENERGY_BONUS} de energia a mais de manhã, uma vez por dia; sem noite, nada se perde.`,
              `A night on time also brings ${NIGHT_ENERGY_BONUS} extra energy in the morning, once a day; no night, nothing is lost.`,
            )}
          </p>
        </>
      ),
    },
    {
      // 🧭 Passeio e Travessias (30/09/2026, `utils/travessias.ts`). Sem número:
      // não há contagem de regiões a mostrar, e prazo não existe.
      id: 'passeio',
      title: L('Passeio e Travessias', 'Stroll and Crossings'),
      body: (
        <>
          <p style={para}>
            {L(
              'Na Exploração fica o Passeio: seu Soulmon sai todo dia e conta o que viu no relatório do fim do dia. Você escolhe para onde — casa ou uma região já aberta.',
              'The Stroll lives in Exploration: your Soulmon heads out daily and tells you what it saw in the end-of-day report. You pick where: home, or an open region.',
            )}
          </p>
          <p style={para}>
            {L(
              'Travessias são opcionais: algo que você faz fora do app, com uma versão pequena para fazer em casa. Esperam o tempo que for; deixar pra lá não custa nada.',
              'Crossings are optional: something you do outside the app, with a small version you can do at home. They wait as long as you like; letting one go costs nothing.',
            )}
          </p>
          <p style={para}>
            {L(
              'O passeio fica com o NPC da Exploração: é lá que você escolhe. Escolhida, a tarefa "Passeio" aparece na Home; faça o passeio e marque (na Home ou de volta no NPC) para ver a cena na hora.',
              'The stroll stays with the NPC in Exploration: that is where you pick. Once picked, the "Stroll" task shows on Home; do the stroll and mark it (on Home or back at the NPC) to see the scene right away.',
            )}
          </p>
          <p style={para}>
            {L(
              'No menu de Missões fica a linha "Passeio" com o nome do passeio que você escolheu. Marcar ali ou no NPC dá no mesmo: a cena e as recompensas vêm na hora, uma vez só.',
              'The Missions menu keeps a "Stroll" line with the stroll you picked. Marking it there or at the NPC is the same: the scene and rewards come right away, once.',
            )}
          </p>
          <p style={para}>
            {L(
              'Há dois acessos na Home: missões diárias e semanais. Quando você conclui o passeio, a névoa de uma região se abre na hora.',
              'Home has two doors: daily and weekly missions. Once you claim, the mist over a region clears on the next night\'s stroll.',
            )}
          </p>
          <p style={para}>
            {L(
              'Nada disso mexe no seu Soulmon, na meta do dia, nos corações ou na evolução. E dá para esconder as Travessias na própria folha do Passeio.',
              'None of it touches your Soulmon, the daily goal, hearts or evolution. You can also hide Crossings from the Stroll sheet itself.',
            )}
          </p>
        </>
      ),
    },
    {
      // A Guilda (`guild.guide.*`): a copy é do `guildCopy.ts`; nenhum número escrito à mão aqui.
      id: 'guild',
      title: guildText(language, 'guild.guide.titulo'),
      body: <p style={para}>{guildText(language, 'guild.guide.corpo')}</p>,
    },
    {
      // A DEMO (`utils/demoMode.ts`): o número vem da CONSTANTE, e a regra é dita inteira e sem culpa.
      id: 'demo',
      title: L('A demo', 'The demo'),
      body: (
        <>
        <p style={para}>
          {L(
            `O botão DEMO abre o jogo sem conta, com um dos cinco Soulmon iniciais no Vínculo nível ${DEMO_BOND_LEVEL}. A demo salva só neste aparelho e não faz compras.`,
              `The DEMO button opens the game without an account, with one of the five starter Soulmon at Bond level ${DEMO_BOND_LEVEL}. The demo saves on this device only; no purchases.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Não ganha XP (o Vínculo fica fixo) e não entra no PvP (Torneio, Duelo, Drive e Clã ficam fechados). Para ter uma conta, saia da demo em Configurações.`,
              `It earns no XP (Bond stays fixed) and does not enter PvP (Tournament, Duel, Drive and Clan stay closed). To get an account, leave the demo in Settings.`,
            )}
          </p>
        </>
      ),
    },
    {
      id: 'more',
      title: L('O resto, em uma linha cada', 'Everything else, one line each'),
      body: (
        <>
          <p style={para}>
            {L(
              'Galhos: Poder, Harmonia e Benevolência — os requisitos são iguais nos três. No empate decide o seu ritmo de cuidado, e nenhum ritmo é melhor.',
              'Branches: Power, Harmony and Benevolence — requirements are identical across all three. Ties are decided by your care rhythm, and no rhythm is better.',
            )}
          </p>
          <p style={para}>
            {L(
              'Traço de nascimento: todo Soulmon nasce com um (veja em Estatísticas). Todos são positivos.',
              'Birth trait: every Soulmon is born with one (see it in Stats). All of them are upsides.',
            )}
          </p>
          <p style={para}>
            {L(
              'A Fenda e o Torneio nunca cobram corações. Perder custa só a descida.',
              'The Endless Rift and the Tournament never cost hearts. Losing only costs the descent.',
            )}
          </p>
          <p style={para}>
            {L(
              `A Masmorra é uma descida automática: a cada ${DUNGEON_FIGHTS_PER_FLOOR} lutas você desce uma camada, até a ${DUNGEON_MAX_LAYER}. Cada camada gasta ${DUNGEON_ENERGY_PER_LAYER} de energia.`,
              `The Dungeon is an automatic descent: every ${DUNGEON_FIGHTS_PER_FLOOR} fights you go down a layer, up to ${DUNGEON_MAX_LAYER}. Each layer spends ${DUNGEON_ENERGY_PER_LAYER} energy.`,
            )}
          </p>
          <p style={para}>
            {L(
              `A descida não tem limite por dia nem teto de profundidade: ela para quando a energia ou o HP acabam, sem custo nenhum. A energia é o freio do Rift. O HP volta com o tempo (uns ${DUNGEON_HP_REGEN_FULL_HOURS} h, até com o app fechado); descer de novo pede ${DUNGEON_MIN_HP_TO_ENTER_PCT}%.`,
              `The descent has no daily limit and no depth cap: it stops when energy or HP runs out, at no cost. Energy is the Rift's brake. HP returns over time (about ${DUNGEON_HP_REGEN_FULL_HOURS} h, even app closed); descending again needs ${DUNGEON_MIN_HP_TO_ENTER_PCT}%.`,
            )}
          </p>
          <p style={para}>
            {L(
              `A próxima descida recomeça no andar onde você parou, no combate 1 dele: perder nunca faz voltar de andar, só reinicia os combates do andar atual (ex.: venceu os 6 combates do andar 1 de um elemento e caiu no andar 2? Volta ao combate 1 do andar 2). A cada ${DUNGEON_MILESTONE_FLOOR} camadas há um marco, com 1% de chance de render o item 🌀, no máximo um por semana (veja Itens).`,
              `The next descent resumes at the layer where you stopped, at its fight 1: losing never sends you back a layer, it only restarts the fights of the current layer (e.g. you cleared all 6 fights of an element's layer 1 and fell on layer 2? You go back to fight 1 of layer 2). Every ${DUNGEON_MILESTONE_FLOOR} layers is a milestone with a 1% chance to earn the 🌀 item, at most one a week (see Items).`,
            )}
          </p>
          <p style={para}>
            {L(
              'A Masmorra desce em conjuntos de 2 camadas, cada um de um elemento: do elemento puro aos combinados, e quanto mais elementos, mais evoluídos os inimigos. A última luta do conjunto é um mini-boss. Quanto mais fundo, mais difícil; às vezes o Soulmon não passa, e faz parte do desafio.',
              'The Dungeon goes down in sets of 2 layers, each of one element: from single elements to combined ones, and the more elements, the more evolved the foes. The last fight of a set is a mini-boss. The deeper, the harder; sometimes your Soulmon cannot get past, and that is part of the challenge.',
            )}
          </p>
          <p style={para}>
            {L(
              `Quanto mais Lv, mais fundo ele chega; uma profundidade nova (5, 10, 25, 50…) rende fragmentos do Soulsmith. Subir de nível enche energia e HP.`,
              `The higher your Soulmon's Lv, the deeper it reaches; a new depth (5, 10, 25, 50…) earns Soulsmith fragments. Leveling up refills energy and HP.`,
            )}
          </p>
          <p style={para}>
            {L(
              `O Torneio é RANQUEADO e o servidor sorteia seus oponentes. Na Arena livre VOCÊ escolhe contra quem lutar, 1 de ${ARENA_CHOICES} desafios, em ${ARENA_ROUNDS} rodadas, e o último adversário deixa ${ARENA_ULTIMO_DROP_MULT}× a essência dele; sortear ${ARENA_CHOICES} novos custa Bits depois de ${ARENA_REROLL_FREE_PER_HOUR} grátis por hora. A aba Treino do Torneio é amistosa: não muda a sua posição. Todo dia você ganha 1 ticket grátis com 20 partidas com Honra (de 1 a 2 por vitória, até 20 de Honra por dia); para jogar mais, o ticket extra custa 30 Bits e dá +20 partidas sem Honra (até 3 por dia). Sortear outros oponentes lá é de graça e sem limite.`,
              `The Tournament is RANKED and the server draws your opponents. In the Open Arena YOU choose who to fight, 1 of ${ARENA_CHOICES} challenges, over ${ARENA_ROUNDS} rounds, and the last opponent drops ${ARENA_ULTIMO_DROP_MULT}× its essence; drawing ${ARENA_CHOICES} new ones costs Bits after ${ARENA_REROLL_FREE_PER_HOUR} free an hour. The Tournament's Sparring tab is friendly: it never changes your rank. Every day you get 1 free ticket with 20 matches with Honor (1 to 2 per win, up to 20 Honor a day); to play more, an extra ticket costs 30 Bits and gives +20 matches without Honor (up to 3 a day). Drawing new opponents there is free and unlimited.`,
            )}
          </p>
          <p style={para}>
            {L(
              'Nos duelos os pets lutam sozinhos. Toque em qualquer lugar para torcer: o gauge cheio vira um golpe especial. Torcer só ajuda; não torcer não atrapalha.',
              'In duels the pets fight on their own. Tap anywhere to cheer: a full gauge becomes a special strike. Cheering only helps; skipping never hurts.',
            )}
          </p>
          <p style={para}>
            {tx(
              'O tipo do caminho também conta: Harmonia vence Benevolência, Benevolência vence Poder e Poder vence Harmonia. Na Arena, na Masmorra e no Combina 3 contra o computador vale um golpe a mais ou a menos e soma com o elemento (no máximo dois golpes); o tipo do inimigo é sorteado por partida. Nos Duelos, no Torneio, no Treino e na Guerra de Guildas dá só uma pequena vantagem. No Combina 3 contra jogador ou chefe, no ataque ao Bosque e no Chefe da Feira não há tipo. O Rookie, sem caminho, fica neutro.',
              'Path type counts too: Harmony beats Benevolence, Benevolence beats Power and Power beats Harmony. In the Arena, the Dungeon and Combine 3 against the computer it is worth one hit more or less and stacks with the element (two hits at most); the foe type is drawn per run. In Duels, the Tournament, Training and the Guild War it gives only a small edge. Combine 3 against a player or a boss, the Grove attack and the Fair Boss have no type. A Rookie with no path stays neutral.',
            )}
          </p>
          <p style={para}>
            {L(
              'Elementos contam na Arena e no Combina 3 (um golpe) e, com efeito pequeno, nos Duelos, no Torneio, no Treino e na Guerra de Guildas. Elemento que contra-ataca encurta a luta ("Super eficiente!"); o inverso a alonga. Sem elemento, nada muda.',
              'Elements count in the Arena and Combine 3 (one hit) and, with a small effect, in Duels, the Tournament, Training and the Guild War. A countering element shortens the fight ("Super effective!"); the reverse stretches it. No element, no change.',
            )}
          </p>
          <p style={para}>
            {L(
              `Vínculo N é o seu nível como pessoa que cuida: cada Vínculo (até ${TALENT_POINTS_MAX}) rende um ponto de talento, e nenhum dinheiro compra Vínculo.`,
              `Bond N is your own level as a carer: each Bond (up to ${TALENT_POINTS_MAX}) gives one talent point, and no money buys Bond.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Só a Ranqueada do Torneio pede Vínculo ${GATES.ranqueada.minBond}; o resto é livre. Lv N é o do seu Soulmon.`,
              `Only the Tournament's Ranked mode asks for Bond ${GATES.ranqueada.minBond}; everything else is open. Lv N is your Soulmon's.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Talentos e equipamento somam, no máximo, ${Math.round(COMBAT_BONUS_CAP * 100)}% de força em qualquer luta.`,
              `Talents and equipment add at most ${Math.round(COMBAT_BONUS_CAP * 100)}% strength in any fight.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Cada peça chega no nível 1 pela missão de um prédio e se aprimora no Soulsmith até o nível ${FORGE_MAX_LEVEL}, com os materiais das missões.`,
              `Each piece arrives at level 1 through a building mission and is upgraded at the Soulsmith up to level ${FORGE_MAX_LEVEL}, with the materials missions give.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Cada aprimoramento custa materiais e Bits (de ${upgradeBitsCost(1)} no começo, crescendo a cada nível). A cada nível você escolhe entre dois ganhos (refazer custa ${REDO_BITS} Bits). Uma peça no máximo vale ${(PIECE_MAX_PCT * 100).toFixed(1).replace('.', ',')}%.`,
              `Each upgrade costs materials and Bits (from ${upgradeBitsCost(1)} at the start, growing each level). At each level you choose between two gains (redoing a choice costs ${REDO_BITS} Bits). One piece at the top is worth ${(PIECE_MAX_PCT * 100).toFixed(1)}%.`,
            )}
          </p>
          <p style={para}>
            {L(
              `Na Forja, a Hexsmith reescreve o código hex do Soulmon em seis Portas, cada uma com o seu HEX: Coroa (família do especial), Amuleto (elemento do especial), Garra (elemento do ataque básico), Couraça (elemento na defesa, só o dano recebido) e Luvas (tipo do ataque básico: Magia, Corte à distância, Corte corpo a corpo ou Esmagamento; só visual). A sexta Porta, Especial, troca o visual do golpe especial entre os mesmos quatro tipos (só visual). Os HEXes de elemento pedem ${HEX_COSTS.element.potions} ${HEX_COSTS.element.potions === 1 ? 'poção' : 'poções'} do próprio elemento + ${HEX_COSTS.element.fragments} fragmentos + ${HEX_COSTS.element.bits} Bits; a Coroa, ${HEX_COSTS.coroa.fragments} fragmentos + ${HEX_COSTS.coroa.bits} Bits; as Luvas, ${HEX_COSTS.luvas.fragments} fragmentos + ${HEX_COSTS.luvas.bits} Bits; o Especial, ${HEX_COSTS.especial.fragments} fragmentos + ${HEX_COSTS.especial.bits} Bits. Os HEXes ficam para sempre (não se vendem), um equipado por Porta, e trocar não perde o anterior.`,
              `At the Forge, the Hexsmith rewrites your Soulmon's hex code in six Ports, each holding its HEX: Crown (special family), Amulet (special element), Claw (basic attack element), Cuirass (element when defending, only damage taken) and Gloves (basic attack type: Magic, Ranged Slash, Melee Slash or Melee Smash; looks only). The sixth Port, Finisher, changes how the special attack looks among the same four types (looks only). Element HEXes take ${HEX_COSTS.element.potions} ${HEX_COSTS.element.potions === 1 ? 'potion' : 'potions'} of that element + ${HEX_COSTS.element.fragments} fragments + ${HEX_COSTS.element.bits} Bits; the Crown, ${HEX_COSTS.coroa.fragments} fragments + ${HEX_COSTS.coroa.bits} Bits; the Gloves, ${HEX_COSTS.luvas.fragments} fragments + ${HEX_COSTS.luvas.bits} Bits; the Finisher, ${HEX_COSTS.especial.fragments} fragments + ${HEX_COSTS.especial.bits} Bits. HEXes are kept forever (they can't be sold), one equipped per Port, and swapping never loses the previous one.`,
            )}
          </p>
          <p style={para}>
            {L(
              `As peças são partes da sua alma, aprimoradas: não há como tirar. Sem sorteio. Bits comprados com Diamantes (até ${BITS_PACK_DAILY_CAP.toLocaleString('pt-BR')} Bits por dia em pacotes, no Cambista) também pagam o Soulsmith e a Hexsmith; o bônus de combate de todas as fontes juntas continua parando em ${Math.round(COMBAT_BONUS_CAP * 100)}%.`,
              `The pieces are parts of your soul, refined: nothing to take off. No draws. Bits bought with Diamonds (up to ${BITS_PACK_DAILY_CAP.toLocaleString('en-US')} Bits a day in packs, at the Exchanger) also pay the Soulsmith and the Hexsmith; the combat bonus from all sources together still stops at ${Math.round(COMBAT_BONUS_CAP * 100)}%.`,
            )}
          </p>
          <p style={para}>
            {L(
              'O check-in e o relatório do dia levam vinte segundos; o de domingo descreve a semana. Nada disso vira nota.',
              'Check-in and the daily report take twenty seconds; Sunday describes the week. None of it becomes a score.',
            )}
          </p>
          <p style={para}>
            {L(
              'Toda segunda e todo dia 1 vem um recomeço: zera as cobranças pendentes e não apaga nada do que você conquistou.',
              'Every Monday and every 1st a fresh start is offered: pending nagging is cleared and nothing you earned is erased.',
            )}
          </p>
        </>
      ),
    },
  ];

  return (
    <ModalSheet
      open={isOpen}
      moldura="dono"
      fundoVazio
      onClose={onClose}
      language={language}
      title={L('Guia', 'Guide')}
      maxWidth={520}
    >
      <div className="sm2-nova-corpo">
      <p style={sm2Hint}>
        {L('Toque num assunto. Nada aqui é obrigatório saber para jogar.',
           'Tap a topic. None of this is required knowledge to play.')}
      </p>

      {/* Canvas Conta (`GuiaGlossario.dc.html`, achado 7): sete capítulos =
          linhas 44 em Rubik 14/500 com `expand_more` 24 `muted`; o aberto com
          `expand_less` em `primary-ink` e o corpo 12 recuado por um filete
          `line`. Um aberto por vez. */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {chapters.map(ch => {
          const isOpenCh = open === ch.id;
          return (
            <div key={ch.id}>
              <button
                type="button"
                onClick={() => setOpen(isOpenCh ? null : ch.id)}
                aria-expanded={isOpenCh}
                aria-controls={`guide-${ch.id}`}
                className="sm2-conta-chap"
              >
                <span style={{ flex: 1, minWidth: 0 }}>{ch.title}</span>
                <Icon name={isOpenCh ? 'expand_less' : 'expand_more'} size={24} tone={isOpenCh ? 'primary' : 'muted'} />
              </button>
              {isOpenCh && (
                <div id={`guide-${ch.id}`} className="sm2-conta-chapbody">
                  {ch.body}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p style={sm2Hint}>
        {L('Nos dias em que não der, seu Soulmon continua aqui.',
           'On the days you can’t, it stays right here.')}
      </p>
      </div>
    </ModalSheet>
  );
}
