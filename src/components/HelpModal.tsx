import { CRICKET_REGEN_PCT, FROG_XP_PCT, MARK_BUFF_HOURS, MAX_CRICKETS } from '../utils/dayMarks';
import { isDesktopStore } from '../utils/desktopStore';
import { ModalSheet, sm2Hint } from './form/FormKit';
import { emphasizeSoulFragment } from './ui/SoulFragmentTerm';
import { FOOD_LIMIT_PER_HOUR } from '../utils/careRules';
import { Language, tx } from '../utils/i18n';
import {
  HABIT_MILESTONES,
  CONSTANCY_WINDOW_DAYS,
  REST_SHIELD_MAX,
  REST_SHIELD_EARN_EVERY_DAYS,
  MAX_DAILY_FOCUS,
  OVERCOMMIT_EFFORT,
  HAUNTED_AFTER_DAYS,
  DEFAULT_REST_WINDOW,
  REST_WINDOW_DAYS,
} from '../types/taskModel';
import { GOOD_CONSTANCY_RATIO } from '../utils/habitRhythm';
import { GATES } from '../utils/gates';
import { ARENA_ROUNDS } from '../utils/arena';
import { ARENA_ULTIMO_DROP_MULT } from '../utils/arenaUltimoAdversario';
import { DUNGEON_ENERGY_PER_LAYER } from '../utils/dungeonIdle';
import { ENERGY_REGEN_MINUTES, SLEEP_ENERGY_REGEN_BONUS } from '../utils/hunger';
import { TALENT_POINTS_MAX } from '../utils/talents';
import { COMBAT_BONUS_CAP } from '../utils/combate/bonus';
import { FORGE_MAX_LEVEL } from '../utils/forge';
import { DREAM_CATALOG, NIGHT_ENERGY_BONUS } from '../utils/restWindow';
import { guildText } from '../utils/guildCopy';
import { DEMO_BOND_LEVEL } from '../utils/demoMode';
import { GUILD_MAX_MEMBERS, GUILD_LEGACY_MAX_MEMBERS, GUILD_TIDE_WEEKS, RAID_EMBLEMS, RAID_EMBLEMS_FLOOR, RAID_TROPHY_EVERY } from '../utils/guildRules';
import { DEFAULT_STEP_GOAL } from '../utils/steps';
import { SPECIAL_MISSION_GAUGE_WEIGHT } from '../utils/specialMissions';
import { MEAL_WINDOW_MIN, PUSH_DAILY_CAP } from '../utils/mealRhythm';

/**
 * GLOSSÁRIO — o que a palavra na tela quer dizer
 * ==============================================
 *
 * Este arquivo tinha 7 seções e 24 verbetes de até 90 palavras, e a maior
 * parte era o GUIA escrito de novo com outras palavras: HP, energia, comida,
 * escudo, assombrada e janela de descanso apareciam nos dois, com explicações
 * divergindo em detalhe. Aqui ficou só o que o `GuideModal` NÃO responde: a
 * tradução de um termo que a pessoa acabou de ler na interface, em UMA frase.
 *
 * Regra de corte aplicada: verbete que só repetia o guia saiu; verbete cuja
 * explicação já está impressa na própria tela (indicador de cocô, botão de
 * banho) saiu; e nenhuma descrição passa de duas linhas.
 *
 * **Os números continuam vindo das CONSTANTES** — glossário que escreve número
 * à mão passa a mentir no dia em que a regra muda.
 */

const [, , MS_3] = HABIT_MILESTONES;
/** O "5" de "5 das últimas 7" sai da razão que concede escudo, não de um literal. */
const GOOD_DAYS = Math.round(GOOD_CONSTANCY_RATIO * CONSTANCY_WINDOW_DAYS);
const DREAM_COUNT = DREAM_CATALOG.length;

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

/** Emoji aqui é CONTEÚDO do jogo (o item, a moeda), não ícone de interface. */
interface Term {
  icon: string;
  en: string;
  pt: string;
  descEn: string;
  descPt: string;
}

const TERMS: Term[] = [
  {
    icon: '❤️', en: 'Hearts (HP)', pt: 'Corações (HP)',
    descEn: 'Its health. Rubbing heals it; a bad day costs at most one, and it never drops to zero out of nowhere.',
    descPt: 'A saúde do seu Soulmon. Carinho cura; um dia ruim custa no máximo um, e nunca zera do nada.',
  },
  {
    icon: '⚡', en: 'Energy', pt: 'Energia',
    descEn: `The side bar: rises with time (1 every ${ENERGY_REGEN_MINUTES} min; slower hungry, stopped starving; ×${SLEEP_ENERGY_REGEN_BONUS} faster while asleep), resets daily. Dungeon fuel: ${DUNGEON_ENERGY_PER_LAYER} per layer.`,
    descPt: `A barra lateral: sobe com o tempo (1 a cada ${ENERGY_REGEN_MINUTES} min; mais devagar com fome, parada se faminto; ×${SLEEP_ENERGY_REGEN_BONUS} mais rápido dormindo), zera todo dia. Masmorra: ${DUNGEON_ENERGY_PER_LAYER} por camada.`,
  },
  {
    // Combate v3: Vínculo N (você) e Lv N (o Soulmon). Números das CONSTANTES; sem prazo, sem cobrança.
    icon: '🔗', en: 'Bond N / Lv N', pt: 'Vínculo N / Lv N',
    descEn: `Bond N is your level as a carer (up to ${TALENT_POINTS_MAX}); each gives a talent point. Lv N is your Soulmon's. Ranked opens at Bond ${GATES.ranqueada.minBond}.`,
    descPt: `Vínculo N é o seu nível como pessoa que cuida (até ${TALENT_POINTS_MAX}); cada um rende um ponto de talento. Lv N é o do Soulmon. A Ranqueada abre no Vínculo ${GATES.ranqueada.minBond}.`,
  },
  {
    // D-110 (dono, 09/12/2026): tipo do caminho, ±1 golpe, soma com o elemento até ±2.
    icon: '🔺', pt: 'Vantagem de tipo',
    get en() { return tx('Vantagem de tipo', 'Type advantage'); },
    get descEn() { return tx('Harmonia vence Benevolência, Benevolência vence Poder, Poder vence Harmonia. Contra o computador (Arena, Masmorra, Combina 3) vale um golpe, somado ao elemento (no máximo dois); em Duelos, Torneio, Treino e Guerra, só uma pequena vantagem. Combina 3 contra jogador ou chefe, ataque ao Bosque e Chefe da Feira não têm tipo. Rookie, sem caminho, é neutro.', 'Harmony beats Benevolence, Benevolence beats Power, Power beats Harmony. Against the computer (Arena, Dungeon, Combine 3) it is worth one hit, added to the element (two at most); in Duels, Tournament, Training and War, only a small edge. Combine 3 against a player or boss, the Grove attack and the Fair Boss have no type. A Rookie with no path is neutral.'); },
    descPt: 'Harmonia vence Benevolência, Benevolência vence Poder, Poder vence Harmonia. Contra o computador (Arena, Masmorra, Combina 3) vale um golpe, somado ao elemento (no máximo dois); em Duelos, Torneio, Treino e Guerra, só uma pequena vantagem. Combina 3 contra jogador ou chefe, ataque ao Bosque e Chefe da Feira não têm tipo. Rookie, sem caminho, é neutro.',
  },
  {
    // Vantagem elemental (dono, 27/10/2026): Arena e Combina 3 usam ±1 golpe exibido; PvP, ±0,09; selo "Super eficiente!" / "Pouco eficiente".
    icon: '⚔️', en: 'Element advantage', pt: 'Vantagem elemental',
    descEn: `Arena and Combine 3 (one hit), and a small effect in Duels, Tournament, Training and Guild War: a countering element shortens the fight ("Super effective!"); the reverse stretches it. No element, no change.`,
    descPt: `Arena e Combina 3 (um golpe) e, com efeito pequeno, Duelos, Torneio, Treino e Guerra de Guildas: elemento que contra-ataca encurta a luta ("Super eficiente!"); o inverso a alonga. Sem elemento, nada muda.`,
  },
  {
    // §384 (dono, 14/11/2026): o último adversário da Arena dropa em dobro (⚰️ §372 "+1 Presa"). Números das CONSTANTES.
    icon: '🏟️', en: 'Arena essence', pt: 'Essência da Arena',
    descEn: `Every opponent you defeat in the Arena leaves its element's essence; the last of the ${ARENA_ROUNDS} rounds drops ${ARENA_ULTIMO_DROP_MULT}×.`,
    descPt: `Cada adversário derrotado na Arena deixa a essência do elemento dele; o último das ${ARENA_ROUNDS} rodadas deixa ${ARENA_ULTIMO_DROP_MULT}×.`,
  },
  {
    icon: '❗', en: 'Missions', pt: 'Missões',
    descEn: 'One Home icon opens Missions: Dailies, Weekly, Achievements. A mission points at what to do; when it’s done, tap Claim. Nothing counts tasks, nothing is owed.',
    descPt: 'Um ícone na Home abre as Missões: Diárias, Semanal e Conquistas. A missão só aponta o que fazer; feita, toque em Resgatar. Nada conta tarefas, nada é cobrado.',
  },
  {
    icon: '✨', en: "Today's special", pt: 'Especial do dia',
    descEn: `One a day: with a step counter, it alternates ${DEFAULT_STEP_GOAL.toLocaleString('en-US')} steps and lying down in your rest window; without one, rest only. Worth ${SPECIAL_MISSION_GAUGE_WEIGHT} habit; skipping is free.`,
    descPt: `Uma por dia. Com contador, alterna ${DEFAULT_STEP_GOAL.toLocaleString('pt-BR')} passos e deitar na janela de descanso; sem contador, só descanso. Vale ${SPECIAL_MISSION_GAUGE_WEIGHT} hábito; pular é livre.`,
  },
  {
    icon: '🎖️', en: 'Talents & equipment', pt: 'Talentos e equipamento',
    descEn: `Talents (three paths) live in the Bond Sanctum, equipment at the Soulsmith in the Forge. Together they add at most ${Math.round(COMBAT_BONUS_CAP * 100)}% strength, whether the Bits were earned or bought; never drawn.`,
    descPt: `Talentos (três caminhos) ficam no Santuário do Vínculo; equipamento, no Soulsmith (na Forja). Juntos somam no máximo ${Math.round(COMBAT_BONUS_CAP * 100)}% de força, com Bits ganhos ou comprados; nunca sorteados.`,
  },
  {
    icon: '🍽️', en: 'Meal check-ins', pt: 'Convites das refeições',
    descEn: `After each meal your Soulmon may ask for one small thing: a pat, a rinse, a snack. No points, skipping is free. Reminders start off; never in your rest window.`,
    descPt: `Depois de cada refeição, seu Soulmon pode pedir algo pequeno: carinho, banho, comida. Sem pontos; pular não custa nada. Lembretes começam desligados.`,
  },
  {
    icon: '🥚', en: 'Rebirth', pt: 'Renascimento',
    descEn: 'After the Ultra: your creature becomes an egg and you choose who they come back as. Once per creature.',
    descPt: 'Depois do Ultra: sua criatura vira ovo e você escolhe quem ela volta a ser. Uma vez por criatura.',
  },
  {
    // P5: o glossário é uma das duas superfícies que a convenção do CLAUDE.md
    // manda atualizar junto com regra de jogo (a outra é o `GuideModal`, que
    // foi atualizado). Esta entrada ficou para trás.
    icon: '🧬', en: 'Soul Fragments', pt: 'Fragmentos de Alma',
    descEn: 'The evolution currency: each habit or task you finish earns Soul Fragments (bigger tasks more), up to the daily goal. They never shrink and open the next form.',
    descPt: 'A moeda da evolução: cada hábito ou tarefa feita rende Fragmentos de Alma (tarefa maior, mais), até a meta diária. Nunca diminuem e abrem a próxima forma.',
  },
  {
    icon: '📊', en: 'Complete Day', pt: 'Dia Completo',
    descEn: 'The whole daily goal done. A seal for the day that pays Bits — it no longer decides evolution (the path does).',
    descPt: 'A meta do dia inteira feita. Um selo do dia que rende Bits — não decide mais a evolução (quem decide é o caminho).',
  },
  {
    icon: '👊', en: 'Power / 🎶 Harmony / 🤲 Benevolence', pt: 'Poder / 🎶 Harmonia / 🤲 Benevolência',
    descEn: 'Attribute points from feeding. The dominant one picks which branch it evolves into. Benevolence, Harmony and Power points start again from zero for the next form.',
    descPt: 'Pontos de atributo ganhos alimentando. O dominante define o galho da evolução. Os pontos de Benevolência, Harmonia e Poder recomeçam do zero para a próxima forma.',
  },
  {
    // INCUBAÇÃO (D-G8b/D-G8c). Sem número e sem unidade de tempo (R-I); diz
    // que espera por você, que é a metade que impede a mecânica de ser lida
    // como prazo (R-N).
    icon: '🥚', en: 'Incubation', pt: 'Incubação',
    descEn: 'When the bar fills, the next form starts taking shape — it takes a while. Come back whenever you like: it waits for you, and nothing is lost.',
    descPt: 'Quando a barra enche, a próxima forma começa a tomar corpo — leva um tempo. Volte quando quiser: ela espera por você, e nada se perde.',
  },
  {
    // Forma BB (Onboarding Velado, D3–D5; REGISTRO §207). Regra em `utils/bbStage.ts`; só aparece no jogo com o interruptor ligado.
    icon: '🥚', en: 'The BB form', pt: 'A forma BB',
    descEn: 'A tiny first form before Rookie: 1 heart, no daily goal, nothing drains it. It can evolve once your Bond reaches level 2. Tournament, PvP Duel and Guild stay closed until then.',
    descPt: 'Uma forma pequenina antes do Rookie: 1 coração, sem meta diária, nada a desgasta. Pode evoluir quando o seu Vínculo chegar ao nível 2. Torneio, Duelo PvP e Guilda ficam fechados até lá.',
  },
  {
    icon: '🔒', en: 'Evolution padlock', pt: 'Cadeado de evolução',
    descEn: 'Tap your current Soulmon on the Evolution page. Locked, it never evolves — the path keeps adding up.',
    descPt: 'Toque no seu Soulmon atual na página de Evolução. Travado, seu Soulmon nunca evolui — o caminho segue somando.',
  },
  {
    icon: '🧪', en: 'Element potion', pt: 'Poção de elemento',
    descEn: 'Element potion: at the Evolution Center, spend essences and 1 Soul Flask (60 Diamonds; Vesca gives 3 once) to brew a potion. Use it from Files and confirm: your Soulmon gets, right away, an alternative form of its current stage with that element, and progress stays (BB and Rookie cannot). The potion is only spent if the art comes out; degenerating returns to the original form.',
    descPt: 'Poção de elemento: no Centro de Evolução, gaste essências e 1 Frasco de Alma (60 Diamantes; a Vesca dá 3 uma única vez) para preparar uma poção. Use pela pasta de itens e confirme: o Soulmon ganha na hora uma forma alternativa do estágio atual com esse elemento, e o progresso não muda (BB e Rookie não aceitam). A poção só é gasta se a arte sair; degenerar volta à forma original.',
  },
  {
    icon: '🌀', en: 'Glitchtama', pt: 'Glitchtama',
    descEn: 'Very rare item: each milestone (every 5 layers) of an Endless Rift descent has a 1% chance to drop one, at most once a week. Using it gives +10% evolution progress for 7 days — once a week.',
    descPt: 'Item muito raro: cada marco (a cada 5 camadas) de uma descida da Fenda tem 1% de chance de soltar um, no máximo uma vez por semana. Usar dá +10% de progressão de evolução por 7 dias — uma vez por semana.',
  },
  {
    icon: '🌟', en: 'Golden Glitchtama', pt: 'Golden Glitchtama',
    descEn: 'Use it for +5% evolution progress for 30 days; it adds to the common Glitchtama. If your exclusive baby is taking too long and you choose a generic one, you get one to make up for it, once per account.',
    descPt: 'Usar dá +5% de progressão de evolução por 30 dias; soma com o Glitchtama comum. Se o bebê exclusivo demorar e você ficar com um genérico, ganha um como compensação, uma vez por conta.',
  },
  {
    // 🧭 Passeio e Travessias (30/09/2026). Sem número, sem prazo, sem prêmio.
    icon: '🧭', en: 'Stroll & Crossings', pt: 'Passeio e Travessias',
    descEn: 'In Exploration: pick where your Soulmon strolls each day. Crossings are optional things you do outside the app that clear a new region’s mist, no deadline.',
    descPt: 'Na Exploração: escolha para onde seu Soulmon passeia. Travessias são coisas opcionais que você faz fora do app e abrem a névoa de uma região nova, sem prazo.',
  },
  {
    icon: '💗', en: 'Little Heart', pt: 'Coraçãozinho',
    descEn: 'Shop item and rare Endless Rift drop. Using it from Files heals 1 HP.',
    descPt: 'Item da loja e drop raro da Fenda. Usar pelos Arquivos cura 1 HP.',
  },
  {
    icon: '📈', en: 'Consistency', pt: 'Constância',
    descEn: `Replaces the streak: "${GOOD_DAYS} of the last ${CONSTANCY_WINDOW_DAYS}". Nothing here resets to zero.`,
    descPt: `Substitui a sequência: "${GOOD_DAYS} das últimas ${CONSTANCY_WINDOW_DAYS}". Nada aqui volta para zero.`,
  },
  {
    icon: '🛡️', en: 'Rest shield', pt: 'Escudo de descanso',
    descEn: `Earned every ${REST_SHIELD_EARN_EVERY_DAYS} days of good consistency (up to ${REST_SHIELD_MAX}), and spent automatically on a day you miss.`,
    descPt: `Ganho a cada ${REST_SHIELD_EARN_EVERY_DAYS} dias de boa constância (até ${REST_SHIELD_MAX}), e gasto sozinho no dia em que você falta.`,
  },
  {
    icon: '🌳', en: 'Habit maturity', pt: 'Maturidade do hábito',
    descEn: `Seed → Sprout → Sapling → Tree. The icon grows and the habit yields more attribute, up to ${MS_3} days done.`,
    descPt: `Semente → Broto → Muda → Árvore. O ícone cresce e o hábito rende mais atributo, até ${MS_3} dias feitos.`,
  },
  {
    icon: '🏋️', en: 'Effort', pt: 'Esforço',
    descEn: `Quick (1), Medium (2), Project (3). The goal adds up effort, not items; past ${OVERCOMMIT_EFFORT} in a day it's a heads-up, never a block.`,
    descPt: `Rápida (1), Média (2), Projeto (3). A meta soma esforço, não itens; passando de ${OVERCOMMIT_EFFORT} no dia é aviso, nunca bloqueio.`,
  },
  {
    icon: '⭐', en: 'Premium food', pt: 'Comida premium',
    descEn: 'Earned by finishing every step of a task with 3 or more steps. Fills your Soulmon\'s hunger (it does not give energy directly). One a day, three a week.',
    descPt: 'Vem de fechar todos os subitens de uma tarefa com 3 ou mais. Enche a fome do Soulmon (não dá energia direto). Uma por dia, três por semana.',
  },
  {
    icon: '🎯', en: 'Today\'s focus', pt: 'Foco do dia',
    descEn: `Up to ${MAX_DAILY_FOCUS} tasks chosen at check-in. Completing all ${MAX_DAILY_FOCUS} earns the day's seal.`,
    descPt: `Até ${MAX_DAILY_FOCUS} tarefas escolhidas no check-in. Completar as ${MAX_DAILY_FOCUS} rende o selo do dia.`,
  },
  {
    icon: '👻', en: 'Haunted', pt: 'Assombrada',
    descEn: `Overdue or untouched for ${HAUNTED_AFTER_DAYS} days. Clearing one pays a relief bonus — it is not a scolding.`,
    descPt: `Vencida ou parada há ${HAUNTED_AFTER_DAYS} dias. Concluir uma dá bônus de alívio — não é bronca.`,
  },
  {
    icon: '💤', en: 'Someday', pt: 'Algum dia',
    descEn: 'A deliberately inert list: out of the goal, never ages, never haunts. And it comes back whenever you want.',
    descPt: 'Uma lista deliberadamente parada: fora da meta, não envelhece, não assombra. E volta quando você quiser.',
  },
  {
    icon: '🌙', en: 'Let it go', pt: 'Deixar pra lá',
    descEn: 'An honest ending for a task that will not happen — with its own list and an undo.',
    descPt: 'Um fim honesto para a tarefa que não vai acontecer — com lista própria e volta atrás.',
  },
  {
    icon: '🛏️', en: 'Rest Window', pt: 'Janela de Descanso',
    descEn: `Your sleep window (default ${DEFAULT_REST_WINDOW.start}–${DEFAULT_REST_WINDOW.end}), read as "how many of the last ${REST_WINDOW_DAYS} nights": no score. A night on time brings ${NIGHT_ENERGY_BONUS} extra energy, once a day.`,
    descPt: `Sua janela de sono (padrão ${DEFAULT_REST_WINDOW.start}–${DEFAULT_REST_WINDOW.end}) conta "quantas das últimas ${REST_WINDOW_DAYS} noites": sem nota. Uma noite no horário traz ${NIGHT_ENERGY_BONUS} de energia extra, uma vez ao dia.`,
  },
  {
    icon: '🌠', en: 'Dream', pt: 'Sonho',
    descEn: `A collectible scene of your Soulmon, one per night inside the window. ${DREAM_COUNT} to discover.`,
    descPt: `Uma cena colecionável do seu Soulmon, uma por noite dentro da janela. São ${DREAM_COUNT} para descobrir.`,
  },
  {
    icon: '💠', en: 'Bits vs. 🎖️ Honor vs. 💎 Diamonds', pt: 'Bits vs. 🎖️ Honra vs. 💎 Diamantes',
    // Getters: a ponte do desktop é lida na hora de pintar; na Steam a frase da compra sai.
    get descEn() { return `Bits come from minigames and buy the shop. Honor comes from the Tournament (ranked and sparring) and buys cosmetics only.${isDesktopStore() ? '' : ' Diamonds are bought with real money.'}`; },
    get descPt() { return `Bits vêm dos minijogos e compram a loja. Honra vem do Torneio (ranqueada e treino) e compra só cosméticos.${isDesktopStore() ? '' : ' Diamantes são comprados com dinheiro real.'}`; },
  },
  {
    // DEMO LOCAL (`utils/demoMode.ts`): o nível vem da CONSTANTE.
    icon: '🧪', en: 'Demo', pt: 'Demo',
    descEn: `Try the game without an account at Bond ${DEMO_BOND_LEVEL}. Saved on this device only; no XP, no purchases, no PvP.`,
    descPt: `Experimente o jogo sem conta, no Vínculo ${DEMO_BOND_LEVEL}. Salva só neste aparelho; sem XP, sem compras, sem PvP.`,
  },
  // A GUILDA (`docs/NARRATIVA-COPY-GUILDA.md` §11): a copy mora em `guildCopy.ts` (dono único) e os
  // números vêm das CONSTANTES de `guildRules.ts`. O `icon` é dado, nunca desenhado aqui.
  ...guildTerms(),
  {
    icon: '🐸', en: 'Frog and cricket', pt: 'Sapo e grilo',
    descEn: `1 frog or up to ${MAX_CRICKETS} crickets a day. Finishing them gives ingredients for two Restaurant dishes that last ${MARK_BUFF_HOURS} h: +${FROG_XP_PCT}% Bond XP or ${CRICKET_REGEN_PCT}% faster energy.`,
    descPt: `1 sapo ou até ${MAX_CRICKETS} grilos por dia. Concluí-los dá ingredientes para dois pratos do Restaurante que duram ${MARK_BUFF_HOURS} h: +${FROG_XP_PCT}% de XP de Vínculo ou energia ${CRICKET_REGEN_PCT}% mais rápida.`,
  },
];

function guildTerms(): Term[] {
  const par = (icon: string, termo: Parameters<typeof guildText>[1], def: Parameters<typeof guildText>[1], vars?: Record<string, number>): Term => ({
    icon, en: guildText('en-US', termo), pt: guildText('pt-BR', termo),
    descEn: guildText('en-US', def, vars), descPt: guildText('pt-BR', def, vars),
  });
  return [
    par('🌳', 'guild.help.guilda.termo', 'guild.help.guilda.def', { max: GUILD_MAX_MEMBERS, legado: GUILD_LEGACY_MAX_MEMBERS }),
    par('🌳', 'guild.help.bosque.termo', 'guild.help.bosque.def'),
    par('🌳', 'guild.help.fio.termo', 'guild.help.fio.def'),
    par('🌳', 'guild.help.feira.termo', 'guild.help.feira.def', { cheio: RAID_EMBLEMS, piso: RAID_EMBLEMS_FLOOR }),
    par('🌳', 'guild.help.casa.termo', 'guild.help.casa.def'),
    par('🌳', 'guild.help.buffs.termo', 'guild.help.buffs.def'),
    par('🌳', 'guild.help.missao.termo', 'guild.help.missao.def'),
    par('🌳', 'guild.help.guerra.termo', 'guild.help.guerra.def'),
    par('🌳', 'guild.help.mare.termo', 'guild.help.mare.def', { semanas: GUILD_TIDE_WEEKS }),
    par('🌳', 'guild.help.concha.termo', 'guild.help.concha.def', { n: RAID_TROPHY_EVERY }),
  ];
}

export function HelpModal({ isOpen, onClose, language }: HelpModalProps) {
  const isPt = language === 'pt-BR';

  return (
    <ModalSheet
      open={isOpen}
      moldura="dono"
      fundoVazio
      onClose={onClose}
      language={language}
      title={tx('Glossário', 'Glossary')}
      maxWidth={520}
    >
      <div className="sm2-nova-corpo">
      {/* Copy §6 (L10, §16): é aqui que "o universo é descrito como universo".
          A 2ª oração bloqueia a inferência de tipologia ("então eu sou
          akasha") que a mera ADJACÊNCIA entre ficha da criatura e respostas
          da pessoa ensina (§6 da bíblia). */}
      <p style={sm2Hint}>
        {tx('O que cada palavra da tela quer dizer. O Soulmon tem um universo próprio: estes são os nomes dele, e nenhum deles descreve você.', 'What each word on screen means. Soulmon has a world of its own: these are its names, and none of them describe you.')}
      </p>

      {/* Canvas Conta (`GuiaGlossario.dc.html`, CONTA-16): `dl` com `dt`
          14/500 e `dd` 12 `muted`, sem acordeão e sem o emoji na frente — o
          `icon` fica no dado (é o glifo que a tela usa), não no glossário. */}
      <dl className="sm2-conta-gl">
        {TERMS.map(t => (
          <div key={t.en}>
            <dt>{emphasizeSoulFragment(isPt ? t.pt : t.en)}</dt>
            <dd>{emphasizeSoulFragment(isPt ? t.descPt : t.descEn)}</dd>
          </div>
        ))}
      </dl>
      </div>
    </ModalSheet>
  );
}
