/**
 * A FILA CENTRAL DE APRESENTAÇÃO (14/10/2026, pedido do dono por voz: "tem que ter uma ordem de prioridade para não
 * haver sobreposição"). Dono ÚNICO de duas coisas: a ORDEM em que os intersticiais da Home/App se apresentam e a
 * regra de quem está na tela. Puro: sem React, sem storage, sem `Date`. O hook `hooks/usePresentationQueue.ts` só
 * liga isto ao React; o `App.tsx` só diz quem está PRONTO (`ready`) e o que fazer ao mostrar/fechar cada um.
 * O inventário de quem dispara o quê está em `docs/FILA-DE-MODAIS.md`.
 *
 * ## As quatro regras
 *  1. **Um por vez.** `pickPresentation` devolve UM id; o resto espera.
 *  2. **Prioridade explícita** (`PRESENTATION_ORDER`, do mais urgente ao mais leve). Quando o item da tela fecha, entra
 *     o MAIS PRIORITÁRIO dos que esperam. Itens que dependem de outro (as metas só depois do resumo; a apresentação
 *     do mapa só depois do level-up) respeitam a ordem por construção — ficam mais abaixo na lista.
 *  3. **Quem está na tela NÃO é expulso.** Um item mais prioritário que fica pronto DEPOIS espera o atual fechar
 *     (antes, a cadeia era recalculada a cada render e o item novo DESMONTAVA o que a pessoa estava lendo — o
 *     resumo do dia perdia a página, o check-in perdia o que ela marcou). Única exceção: o item ocioso (`welcome`),
 *     que não é um diálogo e cede a qualquer um.
 *  4. **Item que falha não trava a fila.** Um item em `failed` (erro de render, chunk que não carregou, fechamento
 *     que lançou) é pulado até a próxima abertura do app; nada é regravado por isso.
 *
 * ## O INÍCIO DE DIA (19/10/2026, dono — REGISTRO §111; D-64)
 * A ordem do começo do dia é: (0) o Soulmon dormindo na Home — acordar é um GESTO, não um modal (`utils/dayWake.ts`);
 * (1) o pesadelo, ou o sonho no lugar (nunca os dois); (2) o resumo de ontem COM o humor; (3) "Hoje" (`dayGoals` + `checkIn`
 * fundidos num modal só). TETO de 3 modais: as celebrações (`levelUp`, `evolveTask`, `groveMilestone`) entram DEPOIS, só se
 * sobrar vaga no teto — senão ficam para a próxima abertura; convites e configuração (`catalogLevelInvite`, o
 * priming de push) SAEM do início de dia: só aparecem numa abertura em que nada do início de dia/celebração foi mostrado.
 * Enquanto o Soulmon dorme à espera de ser acordado (`holdDayStart`), nada disso entra. Tudo isto é função PURA de
 * `(ready, current, failed, ctx)`: `ctx.shown` é o que já foi mostrado NESTA abertura do app (o hook o acumula).
 *
 * ## Persistência (o bug "abri de novo e vieram dois modais do mapa")
 * Esta fila NÃO guarda estado no save. Cada dono de evento marca "visto" **ao MOSTRAR**, não ao fechar
 * (`areaIntrosSeen`, `lastCelebratedLevel`, `STORAGE_KEYS.DAILY_REPORT_SHOWN`): fechar o app no meio não faz o
 * mesmo evento voltar. Um evento que NÃO chegou à tela continua pendente e volta uma única vez — quando for mostrado,
 * ganha a marca. Os rituais que pedem uma RESPOSTA (check-in, escolha de metas) seguem pendentes até a resposta.
 */

/** O id ocioso: "nenhum intersticial na tela". Sempre pronto, nunca sticky. */
export const PRESENTATION_IDLE = 'welcome' as const;

/**
 * A ORDEM. Do mais urgente ao mais leve (a posição é a prioridade):
 *  1. `welcomeTour` — a boas-vindas do primeiro uso (nada mais faz sentido antes dela);
 *  1b. `homeCoach` — o mini-tutorial da Home com a Ambra (`utils/homeCoach.ts`), só no dia do onboarding; segura a fila até acabar;
 *  1c. `skinCoach` — o tutorial de trocar a skin da Home (`components/coach/SkinCoach`), UMA vez, depois do dia do onboarding;
 *  2. `triage` — a única aberta por TOQUE do usuário: ele acabou de pedir;
 *  2a. `valorFeito` — "Quanto você fez?" (SPEC-v5 §3b): também só por toque (o "Ajustar" do toast do check);
 *  2b. `feiraEvento` — o chefe/desafio/dia calmo da Feira que a VOLTA da Missão encontra (aviso de gesto, fora do teto; 28/10/2026, `docs/PLANO-FEIRA-CHEFE.md`);
 *  2d. `evoStats` — o modalzinho "quanto subiu cada atributo" depois da cerimônia de evolução (05/11/2026): aviso de gesto, fora do teto, antes de `evolveTask`;
 *  2e'. `habitLevelUp` — a tela cheia de um hábito que ACABOU de subir de nível (23/12/2026): nasce do gesto de aceitar `catalogLevelInvite` e só depois de o nível subir; aviso de gesto, fora do teto, entra no lugar do convite que acabou de fechar;
 *  2e. `elementoNovo` — o modalzinho transparente "Elemento novo" (15/11/2026, dono; sem brilho; vários liberados = UM modal em carrossel): aviso de gesto, fora do teto, logo depois de `evoStats`;
 *  2f. `bbDemora` — o aviso "está demorando" do bebê exclusivo (01/12/2026): só na Home, sem cerimônia; nunca por cima de outra folha;
 *  ── INÍCIO DE DIA (D-64, REGISTRO §111), depois de acordar o Soulmon ──
 *  3. `nightmare` — o pesadelo da manhã (jogável) OU o sonho em tela cheia (aviso "entrar no sonho" + cena; dono, 20/12/2026) logo depois do despertar: o MESMO slot, nunca os dois;
 *  5. `dailyReport` — o resumo de ontem COM o humor (tarefas + corações + humor numa tela; depois a aventura, quando houver);
 *  5b. `evoRecap` — a barra da evolução enchendo (REGISTRO §190): 2ª página do resumo, MESMA vaga do teto; só com progresso;
 *  6. `areaIntro` — o NPC do prédio do Mapa, SÓ na primeira visita à área (tela cheia, sequência de falas);
 *  6b. `mapTutorial` — o tutorial do mapa (corvo e NPCs de área em `NpcSequence`), UMA vez, na 1ª abertura do Mapa;
 *  7. `catalogOnboarding` — escolher as primeiras metas (depende de já ter visto o resumo);
 *  8. `dayGoals` — "Hoje": marcar o que quer fazer HOJE E se comprometer com o foco, num modal só (REGISTRO §66 + §111);
 *  8b. `checkIn` — o compromisso sozinho, SÓ quando não há "Hoje" (`dayGoals`) pedindo/visto: os dois são UM modal;
 *  ── DEPOIS, se sobrar vaga no teto de 3 (senão, próxima abertura) ──
 *  9. `levelUp` (celebração), 10. `evolveTask` ("crie mais atividades" depois de evoluir), 11. `groveMilestone`;
 *  ── FORA do início de dia ──
 * 11a'. `formaCoach` — a Vesca ensina a trocar de forma (`components/coach/VescaCoach`), UMA vez, quando há outra forma no mesmo nível (26/12/2026): depois do início de dia e das celebrações, sem gastar o teto; o Soulmon dormindo o segura;
 * 11a''. `pocaoCoach` — a Vesca ensina a usar a primeira poção elemental (mesmo componente e mesma classe do `formaCoach`);
 * 11b. `vescaSurvey` — a pesquisa da Vesca abrindo sozinha UMA vez por rodada (27/12/2026): fora do teto; só o Soulmon dormindo, a abertura e o cristal a seguram (o App só diz pronto depois deles);
 * 11c. `diaAtipico` — "Foi um dia atípico?" (SPEC-v5 §4.2): à noite, desde 2 h antes da janela de sono, sem nada marcado e com uso na semana; "Agora não" adia sem gastar;
 * 12. `catalogLevelInvite`, 13. (o antigo `restSetup` virou passo do onboarding), convite: só numa abertura sem nada do início de dia;
 * 13b. `stepsInvite` — o convite curto da contagem de passos (só no app Android com contador e SÓ depois do onboarding; REGISTRO §283): na PRIMEIRA entrada,
 *     mesmo com início de dia (spec do dono, 29/11/2026): entra depois dele, sem gastar o teto; só o Soulmon dormindo o segura;
 * 13b'. `visitaLugar` — o convite de um lugar de Além dos Portões (`utils/lugares.ts`) e a visita que nasce dele: um lugar por abertura, uma vez cada; mesma classe do `weekendInvite`;
 * 13c. `weekendInvite` — o convite do 1º sábado (`utils/weekendInvite.ts`, 06/12/2026): UMA vez na vida; mesma classe do `stepsInvite` (depois do início de dia, sem gastar o teto; só o Soulmon dormindo o segura);
 * 13d. `groveColheita` — a Lilia convida a colher o fruto do Grove (D-137): só com fruto colhível para a pessoa, no máximo 1×/dia; mesma classe do `weekendInvite`;
 * 14. `unlockToast` — balãozinho NÃO bloqueante "<Prédio> desbloqueado no <local>" (nunca sticky: qualquer modal pronto o substitui);
 * 14b. `noticeToast` — balãozinho NÃO bloqueante de um aviso acionável (refeição, Refúgio, termos, triagem, recomeço), 1× por dia cada, o mais leve de todos;
 * 15. `welcome` — ocioso (o pedido de instalar/notificar decide sozinho se tem algo a dizer; não aparece no início de dia).
 */
export const PRESENTATION_ORDER = [
  'welcomeTour',
  'homeCoach',
  'skinCoach',
  'triage',
  'valorFeito',
  'dungeonReturn',
  'feiraEvento',
  'evoStats',
  'elementoNovo',
  'habitLevelUp',
  'bbDemora',
  'nightmare',
  'dailyReport',
  'evoRecap',
  'areaIntro',
  'mapTutorial',
  'catalogOnboarding',
  'dayGoals',
  'checkIn',
  'fundador',
  'earlyAccess',
  'levelUp',
  'evolveTask',
  'groveMilestone',
  'messenger',
  'formaCoach',
  'pocaoCoach',
  'vescaSurvey',
  'diaAtipico',
  'catalogLevelInvite',
  'stepsInvite',
  'visitaLugar',
  'weekendInvite',
  'groveColheita',
  'unlockToast',
  'noticeToast',
  PRESENTATION_IDLE,
] as const;

export type PresentationId = (typeof PRESENTATION_ORDER)[number];

/** Quem está pronto para aparecer agora. Id ausente = não pronto. */
export type PresentationReady = Partial<Record<PresentationId, boolean>>;

/** Itens que NÃO seguram a tela: o ocioso e o balão de desbloqueio (qualquer modal pronto os substitui). */
const NON_STICKY: ReadonlySet<PresentationId> = new Set<PresentationId>([PRESENTATION_IDLE, 'unlockToast', 'noticeToast']);

/** Nada bloqueante na tela: ocioso ou só um balãozinho. */
export const telaLivre = (id: PresentationId): boolean => NON_STICKY.has(id);

const NO_FAILED: ReadonlySet<PresentationId> = new Set();

/** O TETO de modais do início de dia (R2, REGISTRO §111): início de dia + celebrações, contados por TELA. */
export const START_OF_DAY_MODAL_CAP = 3;

/** O início de dia propriamente dito: entram depois de acordar, antes de qualquer celebração, e NUNCA são adiados pelo teto. */
export const DAY_START_IDS: readonly PresentationId[] = ['nightmare', 'dailyReport', 'evoRecap', 'dayGoals', 'checkIn'];

/** Celebrações: vêm DEPOIS do início de dia, e só se sobrar vaga no teto; senão, próxima abertura. */
export const CELEBRATION_IDS: readonly PresentationId[] = ['levelUp', 'evolveTask', 'groveMilestone', 'messenger'];

/** Convites e configuração: SAEM do início de dia (próxima abertura ou ação). */
export const INVITE_IDS: readonly PresentationId[] = ['catalogLevelInvite'];

/** Quem o Soulmon dormindo (`holdDayStart`) segura: início de dia, celebrações e convites. O que nasce de GESTO (triagem, intro de prédio, mapa) e o onboarding não. */
const HELD_WHILE_ASLEEP: ReadonlySet<PresentationId> = new Set<PresentationId>([...DAY_START_IDS, ...CELEBRATION_IDS, ...INVITE_IDS, 'stepsInvite', 'visitaLugar', 'weekendInvite', 'groveColheita', 'vescaSurvey', 'formaCoach', 'pocaoCoach']);

/** Contexto da fila (opcional: sem ele, a regra é a de sempre — sem teto, sem espera). */
export interface PresentationContext {
  /** O que já foi mostrado NESTA abertura do app (o hook acumula). */
  shown?: ReadonlySet<PresentationId>;
  /** O Soulmon dorme à espera de ser acordado: nada do início de dia, celebração ou convite entra. */
  holdDayStart?: boolean;
  /** Celebrações nascidas de GESTO nesta sessão (D-125: o level-up de uma tarefa feita no meio do dia): fora do teto de 3, que é só da abertura. */
  live?: ReadonlySet<PresentationId>;
}

const NO_SHOWN: ReadonlySet<PresentationId> = new Set();

export function isPresentationId(x: unknown): x is PresentationId {
  return typeof x === 'string' && (PRESENTATION_ORDER as readonly string[]).includes(x);
}

/** A posição na ordem (menor = mais urgente). Id desconhecido vai para o fim. */
export function presentationRank(id: PresentationId): number {
  return PRESENTATION_ORDER.indexOf(id);
}

/** A TELA que o id ocupa na contagem do teto: sonho e pesadelo são UMA tela (o mesmo id); "Hoje" (`dayGoals`/`checkIn`) é UMA tela. */
export function presentationSlotOf(id: PresentationId): string {
  if (id === 'evoRecap') return 'dailyReport'; // a barra da evolução é a 2ª página do resumo: não gasta vaga no teto
  if (id === 'dayGoals' || id === 'checkIn') return 'hoje';
  return id;
}

/** Quantos modais do início de dia + celebrações já foram mostrados (por tela, não por id). */
export function countedModals(shown: ReadonlySet<PresentationId> = NO_SHOWN): number {
  const slots = new Set<string>();
  for (const id of shown) if (DAY_START_IDS.includes(id) || CELEBRATION_IDS.includes(id)) slots.add(presentationSlotOf(id));
  return slots.size;
}

/** A pessoa está no início de dia? (o Soulmon dorme, ou já se mostrou/está pronto algo do início de dia ou celebração). O priming de push e o `welcome` ocioso esperam por isto. */
export function isDayStartActive(
  ready: PresentationReady,
  ctx: PresentationContext = {},
  failed: ReadonlySet<PresentationId> = NO_FAILED,
): boolean {
  if (ctx.holdDayStart) return true;
  const shown = ctx.shown ?? NO_SHOWN;
  for (const id of [...DAY_START_IDS, ...CELEBRATION_IDS]) {
    if (shown.has(id) || (ready[id] === true && !failed.has(id))) return true;
  }
  return false;
}

/** O id pode aparecer agora? Junta o "pronto" com as regras do início de dia (espera, exclusividade, teto, convites fora). */
function eligible(id: PresentationId, ready: PresentationReady, failed: ReadonlySet<PresentationId>, ctx: PresentationContext): boolean {
  if (id === PRESENTATION_IDLE || ready[id] !== true || failed.has(id)) return false;
  const shown = ctx.shown ?? NO_SHOWN;
  if (ctx.holdDayStart && HELD_WHILE_ASLEEP.has(id)) return false;
  // quem já foi mostrado NESTA abertura não é re-adiado (o atual não é expulso por uma regra que nasce depois dele)
  const already = shown.has(id);
  // "Hoje" é UM modal: o compromisso sozinho só entra quando não há o "Hoje" completo pedindo ou já visto
  if (id === 'checkIn' && !already && (ready.dayGoals === true && !failed.has('dayGoals') || shown.has('dayGoals'))) return false;
  // celebração: só se sobrar vaga no teto de 3
  if (CELEBRATION_IDS.includes(id) && !already && !ctx.live?.has(id) && countedModals(shown) >= START_OF_DAY_MODAL_CAP) return false;
  // convite/configuração: fora do início de dia
  if (INVITE_IDS.includes(id) && !already) {
    for (const d of [...DAY_START_IDS, ...CELEBRATION_IDS]) {
      if (shown.has(d) || (ready[d] === true && !failed.has(d))) return false;
    }
  }
  return true;
}

/**
 * Quem está na tela. `current` é quem estava na tela no render anterior (`PRESENTATION_IDLE`/`null` = ninguém).
 * Regra 3: se `current` ainda está pronto (e não falhou) ele PERMANECE — mesmo que apareça um mais prioritário.
 * Senão entra o mais prioritário entre os prontos; sem nenhum, o ocioso.
 */
export function pickPresentation(
  ready: PresentationReady,
  current: PresentationId | null = null,
  failed: ReadonlySet<PresentationId> = NO_FAILED,
  ctx: PresentationContext = {},
): PresentationId {
  if (current !== null && !NON_STICKY.has(current) && eligible(current, ready, failed, ctx)) return current;
  for (const id of PRESENTATION_ORDER) if (eligible(id, ready, failed, ctx)) return id;
  return PRESENTATION_IDLE;
}

/** A fila de espera inteira, na ordem em que vão entrar (o `current` primeiro). Para teste, telemetria e o doc. */
export function presentationBacklog(
  ready: PresentationReady,
  current: PresentationId | null = null,
  failed: ReadonlySet<PresentationId> = NO_FAILED,
  ctx: PresentationContext = {},
): PresentationId[] {
  const out: PresentationId[] = [];
  const first = pickPresentation(ready, current, failed, ctx);
  if (first === PRESENTATION_IDLE) return out;
  out.push(first);
  for (const id of PRESENTATION_ORDER) {
    if (id !== first && eligible(id, ready, failed, ctx)) out.push(id);
  }
  return out;
}

/** O que está PRONTO mas ficou para a próxima abertura/ação (teto de 3, convites fora, exclusividade). Para teste e telemetria. */
export function presentationDeferred(
  ready: PresentationReady,
  failed: ReadonlySet<PresentationId> = NO_FAILED,
  ctx: PresentationContext = {},
): PresentationId[] {
  return PRESENTATION_ORDER.filter(id => id !== PRESENTATION_IDLE && ready[id] === true && !failed.has(id) && !eligible(id, ready, failed, ctx));
}

/** Marca um id como falho (devolve um conjunto NOVO; já falho devolve o mesmo). */
export function withFailed(failed: ReadonlySet<PresentationId>, id: PresentationId): ReadonlySet<PresentationId> {
  if (failed.has(id)) return failed;
  const next = new Set(failed);
  next.add(id);
  return next;
}

/** Roda `fn` sem deixar um erro dele escapar (um fechamento que lança não pode travar a fila). `true` = rodou limpo. */
export function runGuarded(fn: (() => void) | undefined): boolean {
  if (!fn) return true;
  try { fn(); return true; } catch { return false; }
}

/** DEMO (portfólio): a fila fica INERTE — nenhum item entra sozinho; só toque explícito do usuário abre algo. */
export const INERT_READY: PresentationReady = Object.freeze({});
export function readyFor(demo: boolean, ready: PresentationReady): PresentationReady {
  return demo ? INERT_READY : ready;
}
