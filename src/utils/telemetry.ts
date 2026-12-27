// ---------------------------------------------------------------------------
// TELEMETRIA MÍNIMA — o único número do repositório capaz de arbitrar uma
// decisão de produto.
//
// Por que existe: `docs/PLANO-PRODUTO.md` (Parte 2 e Parte 5). O north star
// declarado — "peso de esforço real concluído por usuário ativo por semana" —
// é hoje um slogan, porque ninguém consegue LER o número. Três auditorias
// seguidas erraram a contagem de telas do onboarding (4, depois 12, depois 13,
// medida real: 8) porque não havia dado nenhum para arbitrar. `onboarding_step`
// é a resposta direta a esse prejuízo.
//
// PRINCÍPIOS INEGOCIÁVEIS — este arquivo existe sob eles, não apesar deles.
// O core do produto diz que o Soulmon "nunca vira um cobrador, um medidor de
// culpa, nem um score". Telemetria mal feita seria pior que telemetria nenhuma.
//
//  1. AGREGADOS, NUNCA CONTEÚDO. Jamais trafega nome de tarefa, nome de hábito,
//     texto de `soulGoal`/`soulStruggle`, humor, e-mail, nome do usuário, nem
//     qualquer resposta do oráculo. Só contadores. A garantia não é uma promessa
//     no comentário: é uma ALLOWLIST de eventos e de props (`EVENT_SCHEMA`).
//     Prop desconhecida não é removida — ela REJEITA o evento inteiro. Denylist
//     ("remova `taskName`") falha calada no dia em que alguém inventa um campo
//     novo; allowlist falha fechada, que é o lado certo de errar.
//  2. SEM SDK DE TERCEIROS. Nada de Firebase Analytics, GA, Amplitude. Usa a
//     infra que já existe: Cloudflare Pages Function + KV (`functions/api/metrics.js`).
//     SDK de terceiro é um contrato de privacidade que não escrevemos e não
//     conseguimos auditar.
//  3. PSEUDÔNIMO, NUNCA IDENTIDADE. O `saveId` é SHA-256 do e-mail e liga a
//     pessoa ao save — usá-lo aqui religaria métrica a conta. Este módulo gera
//     um id PRÓPRIO, aleatório (`crypto.getRandomValues`), local, sem nenhuma
//     relação matemática com e-mail ou saveId. Ele serve para DEDUPE LOCAL
//     (`install` uma vez na vida, `day_active` uma vez por dia) e o servidor o
//     descarta antes de qualquer escrita — a KV guarda só contadores por dia.
//  4. OPT-OUT REAL. `setTelemetryEnabled(false)` para de enviar de verdade e
//     APAGA a fila pendente. `telemetryConsentCopy` diz em português claro (e
//     inglês, que é a base) exatamente o que sai e o que nunca sai.
//  5. FALHA SILENCIOSA. Telemetria NUNCA quebra o app, nunca atrasa render,
//     nunca gera toast. Rede caiu, endpoint 404, KV fora, localStorage
//     bloqueado — o app não percebe. Todo caminho público é `try/catch` e
//     nenhum é `await`ado.
//  6. SEM PII DERIVÁVEL. Nenhum timestamp de precisão alta (milissegundo é
//     fingerprint: ordena e correlaciona usuários entre eventos). A resolução
//     máxima é o DIA, e o servidor ainda recusa dia fora de uma janela curta.
//
// A MÉTRICA-NORTE, e como ela ficou legível sem afrouxar nada do que está
// acima: `docs/PLANO-PRODUTO.md` diz que "um north star que ninguém consegue
// medir é um slogan". A métrica aprovada é por PESSOA e por SEMANA — "concluiu
// ≥1 item real na semana" e "bateu o próprio `dailyGoalFor` em ≥4 dos 7 dias"
// — e um agregado diário anônimo não consegue calcular nenhuma das duas.
// A resposta NÃO foi guardar série por usuário: foi mover a contagem para o
// aparelho (`trackDayClosed`) e mandar só o resultado fechado (`week_active`,
// dois inteiros de 0 a 7). Ver o bloco "A MÉTRICA-NORTE" mais abaixo.
//
// FRONTEIRA: `EVENT_SCHEMA` está DUPLICADO em `functions/api/metrics.js` — as
// Pages Functions não importam de `src/`. Regra copiada é regra que diverge em
// silêncio (footgun 9), então existe teste de PARIDADE (`telemetry.test.ts`)
// que lê o arquivo do servidor e exige as mesmas chaves. Se você acrescentar um
// evento aqui, acrescente lá; o teste falha se esquecer.
// ---------------------------------------------------------------------------

import { readLocal, writeLocal, removeLocal, readJson, writeJson, readFlagState } from './safeStorage';
// A ÚNICA chave do app (e não da telemetria) que este módulo lê. Ela é lida,
// nunca escrita: quem manda no som é `utils/sounds.ts`; aqui só se mede.
import { STORAGE_KEYS } from './storageKeys';
// Módulo folha: o predicado do embed (a demo do portfólio não envia nada).
import { isEmbedMode } from './embedMode';

// ---------------------------------------------------------------------------
// Contrato de eventos
// ---------------------------------------------------------------------------

/** Os eventos. É o MÍNIMO que arbitra as decisões do plano — nada além. */
export type TelemetryEvent =
  /** Primeira abertura do app neste aparelho. Denominador de tudo. */
  | 'install'
  /** Passo do onboarding alcançado. Mede drop-off POR TELA — o dado que teria
   *  evitado três diagnósticos errados sobre o funil. */
  | 'onboarding_step'
  /** Escolheu um personagem pronto (caminho grátis). */
  | 'demo_pick'
  /** Primeira conclusão REAL. Abrir o app não conta nada (Parte 2). */
  | 'first_task_done'
  /** Abriu e concluiu ≥1 item no dia, com o PESO DE ESFORÇO do dia.
   *  `count(day_active)` = usuários ativos; `sum(effort)` = o north star. */
  | 'day_active'
  /** Viu a tela de compra — e por qual dos dois convites (`reason`). */
  | 'unlock_view'
  /** Comprou. */
  | 'purchase'
  | 'after_bad_day'
  | 'app_open'
  | 'push_optout'
  | 'retained'
  /** Bateu no teto diário de criação do modo demo. É o DENOMINADOR da pergunta
   *  "o cap é a fronteira certa?": sem ele, `unlock_view` de `task-limit` é um
   *  numerador sem denominador, e nenhuma taxa é calculável. */
  | 'demo_cap_hit'
  /** Criou uma atividade (tarefa ou hábito), com o CAMINHO por onde criou.
   *  O caminho existe porque os caminhos de criação NÃO são equivalentes: um
   *  consulta o teto do demo e os outros não (ver `TELEMETRY_CREATE_PATH`). */
  | 'activity_create'
  /** A SEMANA fechada de um usuário ativo: quantos dias ele concluiu ≥1 item
   *  real e em quantos ele bateu o PRÓPRIO objetivo do dia. É a métrica-norte
   *  inteira, e é o único evento cuja unidade é a SEMANA. Ver `trackDayClosed`. */
  | 'week_active'
  // ---- Rodada 2/3 do PLANO-MELHORIAS (WP0.5) — todos inteiros/enum, nada de texto ----
  /** Chegou ao REVEAL do Oráculo; `has_sprite` diz se viu a criatura ou só texto (WP1.1). */
  | 'reveal_seen'
  /** Fechou o check-in assumindo a meta (WP2.3). `focus_count` = focos escolhidos. */
  | 'checkin_commit'
  /** Concluiu uma tarefa que estava ASSOMBRADA (WP0.13). O numerador de
   *  "a pilha de culpa virou loop de jogo?" — `haunted_done / day_active`.
   *  Nunca o nome nem o id da tarefa. */
  | 'haunted_done'
  /** O ritual do dia FOI OFERECIDO (WP0.14). Existe para ser o DENOMINADOR de
   *  `checkin_commit`: sem ele, "80% assumem a meta" é uma fração sem debaixo,
   *  e um número desses decide errado com toda a confiança do mundo. */
  | 'checkin_shown'
  /** Fechou a tela de compra pelo "Agora não" (WP5.5), com o mesmo `reason`
   *  do `unlock_view`. É o DENOMINADOR honesto da oferta: sem ele, quem sai
   *  pelo X e quem sai pelo botão declarado somem no mesmo silêncio. */
  | 'unlock_dismiss'
  /** Um hábito cruzou um marco 7/21/66 (`tier` 1..3) — WP2.4. */
  | 'milestone'
  /** Um escudo de descanso foi consumido automaticamente — a régua do experimento WP2.1. */
  | 'shield_used'
  /** Voltou depois de ausência; `days` é BUCKET (0: 2–4, 1: 5–7, 2: 8–14, 3: 15+), nunca o número. */
  | 'welcome_back'
  /** Evoluiu; `level` 1..4 = champion/ultimate/mega/ultra. */
  | 'evolve'
  /** Fechou uma run da masmorra com `floors` andares limpos (1..5). */
  | 'dungeon_run'
  /** Subiu de nível de Vínculo (`level` 1..30). */
  | 'bond_level'
  /** Portão de login: o que a pessoa FEZ ali (`outcome`, ver o schema). Sem e-mail, sem texto. */
  | 'gate_login'
  /** Mesmo `outcome` do `gate_login` (agora 0..15), mais o versionCode do APK (`build`, 0 na web). Sem e-mail, sem texto. */
  | 'gate_login_vc'
  // ---- som-01 (SQUAD-SOM) — ver `squad-alpha-runs/som-01/discovery/metrica-de-som.md` ----
  /** Fotografia DIÁRIA do estado de som, no mesmo fechamento do `day_active`.
   *  `muted` = a preferência gravada no aparelho; `music` = a trilha foi
   *  iniciada POR GESTO ao menos uma vez no dia. Nunca sai se a preferência não
   *  puder ser lida com certeza (ver `soundStateProps`). */
  | 'sound_state'
  /** A TRANSIÇÃO ligado → mudo, por gesto do usuário, no máximo uma por dia.
   *  `age` é FAIXA (0 = dia da instalação, 1 = D1–D6, 2 = D7+), fechada no
   *  aparelho como o `retained` já faz. É o único evento que mede o perfil
   *  "usuário em público" sendo punido — e ele mede por REJEIÇÃO explícita. */
  | 'sound_off'
  // ---- Guilda (WPG-7, `PLANO-GUILDA.md` §10.8) — sem id de guilda nem pid ----
  /** Criou uma guilda (200 de `guildCreate`). */
  | 'guild_create'
  /** Entrou numa roda; `size` 2..12 é o tamanho depois de entrar. */
  | 'guild_join'
  /** Seguiu o próprio caminho; `size` 0..11 que ficou, `weeks` FAIXA 0..3 de permanência. */
  | 'guild_leave'
  /** Firmou o fio do dia (1ª vez no dia); `kind` 0 = fio. */
  | 'guild_thread'
  /** Feira: `outcome` 0 = rodada, 1 = dissipada vista, 2 = recuou vista. */
  | 'guild_raid'
  /** 1ª vez que o aparelho vê um estágio do Bosque; `level` 1..5. */
  | 'guild_stage'
  // ---- Ritmo das refeições (docs/REGISTRO-DE-DECISOES.md) — só inteiros em enum ----
  /** Uma janela de refeição foi atendida por um gesto de cuidado. `meal` 0 = café,
   *  1 = almoço, 2 = jantar; `kind` = micro-ação que fechou (0 comida, 1 banho,
   *  2 carinho, 3 "oi"/tarefa). Responde UMA pergunta — o convite é atendido? —
   *  e nunca vira régua de cobrança: não há meta por janela. */
  | 'meal_ritual'
  // ---- Tempo de uso (09/11/2026, docs/PLANO-METRICAS.md) — faixas e indices de registro, nunca segundos nem nomes ----
  /** Total do DIA gasto numa tela/feature/minigame, em FAIXA (`utils/usageTime.ts`). Um por (kind,item) por dia. */
  | 'time_spent'
  | 'minigame_start'
  | 'minigame_end'
  | 'task_done'
  | 'task_skipped'
  /** Fechamento do dia: peso planejado e peso feito (mesma unidade do `day_active`). */
  | 'day_close'
  | 'session_end';

/**
 * Allowlist de props por evento. `null` = evento sem prop nenhuma.
 *
 * Os tetos numéricos não são paranoia decorativa: sem eles um cliente com bug
 * (ou alguém curioso) grava `step: 9e99` e o agregado do dia vira lixo — e um
 * agregado em que ninguém confia não arbitra decisão nenhuma, que é o problema
 * inteiro que este módulo veio resolver.
 */
export const EVENT_SCHEMA: Record<TelemetryEvent, Record<string, { min: number; max: number }> | null> = {
  install: null,
  onboarding_step: { step: { min: 0, max: 51 }, funnel: { min: 0, max: 2 } },
  demo_pick: null,
  first_task_done: { tier: { min: 0, max: 2 } },
  day_active: { effort: { min: 0, max: 500 }, tier: { min: 0, max: 2 } },
  unlock_view: { reason: { min: 0, max: 4 }, tier: { min: 0, max: 2 } },
  /* WP0.9 — `reason` diz DE ONDE veio a compra, com o mesmo vocabulário do
     convite (`TELEMETRY_UNLOCK_REASON`) mais o 4 = onboarding. Sem ele, todas
     as compras eram um número só: dava para saber quantas, nunca qual convite
     as trouxe — e os convites testam hipóteses opostas sobre por que alguém
     paga (bati no teto × quero a criatura que é minha). */
  purchase: { tier: { min: 0, max: 2 }, reason: { min: 0, max: 4 } },
  demo_cap_hit: { path: { min: 0, max: 4 } },
  activity_create: { kind: { min: 0, max: 1 }, path: { min: 0, max: 4 }, tier: { min: 0, max: 2 } },
  week_active: {
    active_days: { min: 1, max: 7 },
    goal_days: { min: 0, max: 7 },
    tier: { min: 0, max: 2 },
  },
  /* WP0.12 — `duration` em FAIXA (0 = <5s, 1 = 5–15s, 2 = 15–60s, 3 = 60s+).
     Faixa e não segundos: segundo é quase um carimbo de tempo, e o que a
     pergunta precisa saber é se o reveal foi olhado ou pulado. */
  reveal_seen: { has_sprite: { min: 0, max: 1 }, funnel: { min: 0, max: 2 }, duration: { min: 0, max: 3 } },
  checkin_commit: { focus_count: { min: 0, max: 3 } },
  unlock_dismiss: { reason: { min: 0, max: 4 } },
  haunted_done: null,
  checkin_shown: null,
  /* ⚠️ `level`, NÃO `tier`: enquanto se chamava `tier`, o `applyAggregate`
     capturava a propriedade com a regra genérica de TIER DE CONTA e gravava o
     marco de 7 dias como `milestone.demo`. Ver o comentário no servidor. */
  milestone: { level: { min: 1, max: 3 } },
  shield_used: null,
  welcome_back: { days: { min: 0, max: 3 } },
  evolve: { level: { min: 1, max: 4 } },
  dungeon_run: { floors: { min: 1, max: 5 } },
  bond_level: { level: { min: 1, max: 30 } },
  /* WP0.10 — o convite de carinho depois de um dia ruim. `gap` é a distância
     em FAIXA (não data), `kind` diz se o app foi aberto (1) ou não (0). O
     fechamento é no APARELHO: a chave local que guarda "houve dia ruim" nunca
     é enviada. PROPÓSITO declarado: saber se o convite de carinho funciona —
     nunca calibrar cobrança, que é o uso que esta métrica torna possível e
     que o produto proíbe. */
  after_bad_day: { gap: { min: 0, max: 3 }, kind: { min: 0, max: 1 } },
  /* WP0.11 — de onde o app foi aberto (0 = direto, 1 = push, 2 = widget,
     3 = atalho, 4 = convite — `?src=convite`, o link que o dono manda no
     WhatsApp para os 10 do E0; review 07 §2, 21/09/2026). Existe para uma decisão só: CORTAR push que abre o app e não
     vira `day_active`. Um push que traz alguém que não faz nada é interrupção
     paga com atenção alheia. Dedupe por dia e origem. */
  app_open: { source: { min: 0, max: 4 } },
  /** WP0.11 — desligou o push. Sem prop: é o fato, não o motivo. */
  push_optout: null,
  /* WP0.2 — RETENÇÃO por marco, fechada no aparelho. `bucket` 0 = D1, 1 = D7,
     2 = D30. Sem data, sem id, sem série: o servidor agrega por dia como
     sempre, e a leitura (retained[1] da semana W+1 ÷ install da semana W) é
     APROXIMADA — e é declarada como aproximada. */
  retained: { bucket: { min: 0, max: 2 }, tier: { min: 0, max: 2 } },
  /* som-01 — SEM `tier`, de propósito: a decisão do eixo sonoro ("a trilha
     fica?", "o som afasta o perfil em público?") não se parte por demo/pago, e
     prop que não muda decisão nenhuma é coleta gratuita.
     `muted`/`music` são booleanos 0/1 — não há a folga-de-um do
     `onboardingStepCode` aqui, e se um dia `music` ganhar um terceiro estado a
     paridade profunda do teste pega os dois arquivos de uma vez. */
  sound_state: { muted: { min: 0, max: 1 }, music: { min: 0, max: 1 } },
  /* som-01 — `age` é FAIXA e nunca data: é ela que separa "o som é rejeitado
     NO CONTATO" de "o som cansa por REPETIÇÃO" sem carimbar coorte em evento
     nenhum. Sem prop de "de onde desligou": o produto não vai remover o botão
     de mudo de nenhum dos dois lugares, então o campo não muda decisão. */
  sound_off: { age: { min: 0, max: 2 } },
  /* Guilda (WPG-7) — ESPELHO de `functions/api/metrics.js`. Só inteiros em
     faixa: nunca id de guilda, pid, nome ou contagem por pessoa. */
  guild_create: null,
  guild_join: { size: { min: 2, max: 12 } },
  guild_leave: { size: { min: 0, max: 11 }, weeks: { min: 0, max: 3 } },
  guild_thread: { kind: { min: 0, max: 1 } },
  guild_raid: { outcome: { min: 0, max: 2 } },
  guild_stage: { level: { min: 1, max: 5 } },
  /* Ritmo das refeições — ESPELHO de `functions/api/metrics.js`. */
  meal_ritual: { meal: { min: 0, max: 2 }, kind: { min: 0, max: 3 } },
  time_spent: { kind: { min: 0, max: 2 }, item: { min: 0, max: 63 }, band: { min: 0, max: 11 } },
  minigame_start: { item: { min: 0, max: 15 } },
  minigame_end: { item: { min: 0, max: 15 }, outcome: { min: 0, max: 2 }, band: { min: 0, max: 11 } },
  task_done: { kind: { min: 0, max: 1 } },
  task_skipped: { kind: { min: 0, max: 1 } },
  day_close: { planned: { min: 0, max: 50 }, done: { min: 0, max: 50 } },
  session_end: { band: { min: 0, max: 11 }, build: { min: 0, max: 9999 } },
  // Portão de login (relatório de funil 13/11/2026): 42 chegaram ao portão e 16 passaram, e nada dizia por quê.
  // `outcome` 0 = tocou em "Entrar com Google", 1 = entrou, 2 = fechou a janela, 3 = sem resposta (2 min), 4 = rede,
  // 5 = configuração (domínio não autorizado, provedor desligado, popup bloqueado), 6 = outro erro. 7 = tocou em "DEMO".
  gate_login: { outcome: { min: 0, max: 15 } },
  // 8 = Google erro 10 (SHA/cliente OAuth), 9 = 12500, 10 = sem conta Google no aparelho, 11 = Play Services,
  // 12 = sem idToken / plugin ausente / Firebase recusou o token, 13 = logou mas a leitura do save falhou, 14 = beta fechado, 15 = sem Credential Manager.
  gate_login_vc: { outcome: { min: 0, max: 15 }, build: { min: 0, max: 9999 } },
};

export const TELEMETRY_EVENTS = Object.keys(EVENT_SCHEMA) as TelemetryEvent[];

/**
 * Qual dos DOIS funis o passo pertence. Os dois usuários são opostos (demo
 * grátis de 4 telas × ritual pago de 8+ telas) e somá-los no mesmo contador
 * produz um número que não descreve nenhum dos dois — o `onboarding_step` sem
 * esta prop mede a média de duas populações que nunca se encontram.
 *
 * `unknown` existe porque a intro é ANTERIOR à bifurcação: forçar um rótulo
 * ali seria inventar o caminho de quem ainda não escolheu.
 */
export const TELEMETRY_FUNNEL = { unknown: 0, demo: 1, paid: 2 } as const;
export type TelemetryFunnel = typeof TELEMETRY_FUNNEL[keyof typeof TELEMETRY_FUNNEL];

/**
 * O TIER da conta no momento do evento. Códigos IGUAIS aos do funil de
 * propósito — é o mesmo eixo demo × pago, lido em dois momentos diferentes da
 * vida do usuário (o funil descreve por qual onboarding ele passou; o tier,
 * o que ele É agora, inclusive depois de converter). Duas escalas para o mesmo
 * eixo dariam dois vocabulários para um conceito só.
 *
 * `unknown` não é preguiça: existe janela real (boot, onboarding antes da
 * bifurcação) em que o app ainda não sabe o tier, e rotular isso de `demo`
 * seria inventar população. Um `unknown` visível no agregado é um defeito de
 * fiação que se ENXERGA; um `demo` inventado é um número errado que passa.
 */
export const TELEMETRY_TIER = { unknown: 0, demo: 1, paid: 2 } as const;
export type TelemetryTier = typeof TELEMETRY_TIER[keyof typeof TELEMETRY_TIER];

/**
 * Por qual dos DOIS convites a tela de compra foi aberta (`UnlockReason` de
 * `components/UnlockAccountModal.tsx`). Sem isto, o convite do teto de criação
 * e o convite da árvore de evolução caem no mesmo contador — exatamente o
 * defeito da média-de-duas-populações que o `funnel` já resolveu para o
 * `onboarding_step`. Só que aqui é pior: os dois convites testam HIPÓTESES
 * OPOSTAS sobre por que alguém paga.
 */
/** `report` = oferta proativa no 1º dia perfeito (WP5.1); `shop` = card passivo na Loja. */
/** `revealDemo` (4) = o convite do REVEAL DEMO (REGISTRO 13.19 / canvas
 *  Onboarding-oráculo §31, achado 10) — a casa da 13.1. Coincide de propósito
 *  com `onboarding` em `TELEMETRY_PURCHASE_REASON`: a compra que sai dali É a
 *  compra do onboarding (`handleUnlockFull`), e o balde tem de ser um só. */
export const TELEMETRY_UNLOCK_REASON = { taskLimit: 0, evolution: 1, report: 2, shop: 3, revealDemo: 4 } as const;

/** WP0.9 — de onde a compra veio. Os quatro primeiros são os MESMOS de
 *  `TELEMETRY_UNLOCK_REASON` de propósito (o convite e a compra têm de ser
 *  comparáveis); `onboarding` é o caminho que não passa por convite nenhum. */
export const TELEMETRY_PURCHASE_REASON = { ...TELEMETRY_UNLOCK_REASON, onboarding: 4 } as const;

/**
 * O motivo do convite, traduzido para o número do schema.
 *
 * ⚠️ Existe porque os DOIS emissores eram ternários de duas pernas contra um
 * mapa de quatro (auditoria de 06/09/2026): um convite vindo do relatório
 * diário era gravado como `evolution`, e um dispensar vindo de lá virava
 * `task-limit`. O valor `report` (2) nunca era emitido por ninguém.
 *
 * O dano é do tipo que não fica vermelho: os números gravados eram válidos, só
 * eram o BALDE ERRADO — e o WP5.1 existe justamente para ser julgado por
 * origem daqui a 30 dias. Uma tradução com dono único é o que impede a
 * terceira perna de ser esquecida na próxima vez.
 */
export function unlockReasonCode(reason: 'task-limit' | 'evolution' | 'report' | 'shop' | 'reveal-demo' | 'ovo' | 'evolve-free'): number {
  switch (reason) {
    case 'task-limit': return TELEMETRY_UNLOCK_REASON.taskLimit;
    // D8: o convite de evolução da conta grátis cai no funil da árvore de evolução.
    case 'evolve-free':
    case 'evolution': return TELEMETRY_UNLOCK_REASON.evolution;
    case 'report': return TELEMETRY_UNLOCK_REASON.report;
    case 'shop': return TELEMETRY_UNLOCK_REASON.shop;
    // 'ovo' (§81): a tela do ovo-cristal do onboarding SUBSTITUIU o reveal demo — mesma faixa, funil comparável.
    case 'reveal-demo':
    case 'ovo': return TELEMETRY_UNLOCK_REASON.revealDemo;
  }
}

/**
 * WP0.10 — que TIPO de dia ruim ficou para trás.
 *
 * `heart` é perder coração na virada — a hipótese nº1 de churn do relatório
 * 07. `degeneration` é cair de estágio, que é raro e caro. Voltar depois de um
 * não diz nada sobre voltar depois do outro, e é por isso que o estudo pediu
 * os dois baldes. Até 06/09/2026 o emissor mandava a constante `1`.
 */
export const TELEMETRY_BAD_DAY = { heart: 0, degeneration: 1 } as const;

/** WP0.11 — origem da abertura. `invite` (4) é o `?src=convite` do link de
 *  E0 (review 07 §2, 21/09/2026): sem ele, chegada por convite conta como
 *  `direct` e o experimento não distingue. */
export const TELEMETRY_OPEN_SOURCE = { direct: 0, push: 1, widget: 2, shortcut: 3, invite: 4 } as const;

/**
 * Lê a origem da abertura do `?src=` da URL (posto pelo `sw.js` no clique da
 * notificação, e disponível para widget/atalho). Valor desconhecido cai em
 * `direct` — inventar uma origem nova a partir de query string de terceiro
 * seria deixar a métrica ser escrita por quem manda o link.
 */
export function openSourceFromUrl(search: string): number {
  const v = new URLSearchParams(search || '').get('src');
  if (v === 'push') return TELEMETRY_OPEN_SOURCE.push;
  if (v === 'widget') return TELEMETRY_OPEN_SOURCE.widget;
  if (v === 'shortcut') return TELEMETRY_OPEN_SOURCE.shortcut;
  // PT porque é o que vai no WhatsApp; EN aceito para não depender de quem
  // digita o link. Continua allowlist: qualquer outro valor é `direct`.
  if (v === 'convite' || v === 'invite') return TELEMETRY_OPEN_SOURCE.invite;
  return TELEMETRY_OPEN_SOURCE.direct;
}

/**
 * Lê a origem UMA vez e apaga o `?src=` da URL (review 07 §2 item 2). Sem
 * isto, o portão troca `saveId` e recarrega a página com a query, e quem
 * salva o link nos favoritos reemite `invite` toda semana. Chamar DEPOIS do
 * `track('app_open', …)` do boot. Nunca lança; sem `history`, não faz nada.
 */
export function limparOrigemDaUrl(): void {
  try {
    const w = (globalThis as { location?: Location; history?: History });
    if (!w.location || !w.history?.replaceState) return;
    if (!new URLSearchParams(w.location.search || '').has('src')) return;
    w.history.replaceState(null, '', w.location.pathname + w.location.hash);
  } catch {
    /* princípio 5 */
  }
}

/** WP0.12 — faixas de tempo no reveal, em segundos. Faixa, nunca o segundo. */
export function revealDurationBucket(segundos: number): 0 | 1 | 2 | 3 {
  const s = Number.isFinite(segundos) ? segundos : 0;
  if (s < 5) return 0;
  if (s < 15) return 1;
  if (s < 60) return 2;
  return 3;
}

/** WP0.10 — distância até o retorno depois de um dia ruim, em faixa de dias. */
export function afterBadDayGapBucket(dias: number): 0 | 1 | 2 | 3 {
  const d = Number.isFinite(dias) ? dias : 0;
  if (d <= 1) return 0;
  if (d <= 3) return 1;
  if (d <= 7) return 2;
  return 3;
}

/** Tarefa (item com prazo) × hábito (item recorrente). */
export const TELEMETRY_ACTIVITY_KIND = { task: 0, habit: 1 } as const;

/**
 * Por ONDE a atividade foi criada. Esta prop é a mais importante do
 * `activity_create`, e a razão é desconfortável: os caminhos NÃO se comportam
 * igual. Só `create_modal` consulta `canCreateDemoTaskToday()`; `home_edit`
 * (o botão principal da tela inicial), `ai_chat` e `tutorial` criam sem
 * consultar teto nenhum.
 *
 * Isso é um defeito conhecido e ele NÃO é consertado aqui — o conserto isolado
 * apertaria o modo grátis e está esperando decisão do dono. O que este código
 * faz é tornar o desvio CONTÁVEL: com estes rótulos, "quantas criações do demo
 * passaram por fora do teto" vira uma divisão, e a decisão para de depender de
 * quem leu o código por último.
 */
export const TELEMETRY_CREATE_PATH = {
  /** `CreateModal` — o ÚNICO que hoje consulta o teto do demo. */
  create_modal: 0,
  /** `EditModal` aberto pelo `+ adicionar` da tela inicial — não consulta. */
  home_edit: 1,
  /** Criação por sugestão da IA no chat — não consulta. */
  ai_chat: 2,
  /** Lote do tutorial — não consulta (provavelmente de propósito). */
  tutorial: 3,
  /** Criação durante o onboarding, antes de o jogo começar. */
  onboarding: 4,
} as const;

/**
 * Passos do onboarding são ids do componente e alguns são NEGATIVOS de
 * propósito (`DEMO_PICK`, `GOAL_STEP`, `STRUGGLE_STEP`, `AGE_BLOCK`,
 * `IDENTITY_STEP`, `CHOICE_STEP`, `EMAIL_STEP`, `GOOGLE_STEP` — ver
 * `SoulmonOnboarding.tsx`), para telas novas não renumerarem
 * o ritual. A allowlist só aceita número não-negativo dentro de faixa, então o
 * id vira um CÓDIGO estável aqui, num lugar só: `-1 → 44 … -5 → 40`, acima do
 * maior passo positivo que existe (REGISTER = 35). Mapear em cada call site
 * seria regra copiada (footgun 9).
 */
// 01/10/2026: era 45. O nome do jogador, as forças e o ponto de partida
// entraram no onboarding (NAME_STEP -10, STRENGTH_STEP -11, STARTER_STEP -12)
// e, com a base 45, -10 cairia em 35 = REGISTER. Subiu para 50 — o alarme de
// `telemetry.test.ts` prescreve exatamente isto. O `max` do schema acompanha.
export const NEGATIVE_STEP_BASE = 50;
// 25/11/2026: a faixa entre os positivos e a base acabou (só sobrava o código 46, que já teve outro dono). Ids de -16
// para baixo sobem ACIMA da base: -16 → 51. Nenhum código antigo muda nem é reusado. O `max` do schema acompanha.
export const FIRST_OVERFLOW_STEP = -16;
export const MAX_ONBOARDING_STEP_CODE = 51;
export function onboardingStepCode(step: number): number | null {
  if (!Number.isFinite(step)) return null;
  const code = step <= FIRST_OVERFLOW_STEP
    ? NEGATIVE_STEP_BASE + 1 + (FIRST_OVERFLOW_STEP - step)
    : step < 0 ? NEGATIVE_STEP_BASE + step : step;
  return code >= 0 && code <= MAX_ONBOARDING_STEP_CODE ? code : null;
}

/** Props aceitas. Note que NÃO existe campo de texto livre — de propósito. */
export interface TelemetryProps {
  /** Tempo de uso (docs/PLANO-METRICAS.md): `item` = índice no registro, `band` = faixa do total, `outcome` 0 vitória/1 derrota/2 saiu, `planned`/`done` = peso do dia, `build` = versão. */
  item?: number;
  band?: number;
  planned?: number;
  done?: number;
  build?: number;
  /** `onboarding_step`: índice da tela alcançada (já como código, ver
   *  `onboardingStepCode`). */
  step?: number;
  /** `onboarding_step`: qual funil (`TELEMETRY_FUNNEL`). Demo e pago NUNCA
   *  podem cair no mesmo contador. */
  funnel?: number;
  /** `day_active`: peso de esforço concluído no dia (hábito=1, tarefa=effort). */
  effort?: number;
  /** Tier da conta (`TELEMETRY_TIER`). **Não passe isto à mão** — `track`
   *  carimba sozinho a partir de `setTelemetryTier`. O campo existe aqui só
   *  para o `week_active` poder despachar o tier ARQUIVADO da semana fechada,
   *  que não é o de hoje. */
  tier?: number;
  /** `unlock_view` e `unlock_dismiss`: qual convite (`TELEMETRY_UNLOCK_REASON`). */
  reason?: number;
  /** `activity_create`: tarefa ou hábito (`TELEMETRY_ACTIVITY_KIND`). */
  kind?: number;
  /** `activity_create` e `demo_cap_hit`: por onde (`TELEMETRY_CREATE_PATH`). */
  path?: number;
  /** `week_active`: dias com ≥1 item real concluído na semana fechada. */
  active_days?: number;
  /** `week_active`: dias, dentre os ativos, em que bateu o próprio objetivo. */
  goal_days?: number;
  /** `checkin_commit`: focos escolhidos no check-in (0 a `MAX_DAILY_FOCUS`). */
  focus_count?: number;
  /** `reveal_seen`: viu a criatura desenhada (1) ou só texto (0). */
  has_sprite?: number;
  /** `milestone`: marco do hábito (1–3). `bond_level`: nível do Vínculo. `evolve`: nível alcançado. */
  level?: number;
  /** `app_open`: origem da abertura (`TELEMETRY_OPEN_SOURCE`). */
  source?: number;
  /** `retained`: qual marco (0 = D1, 1 = D7, 2 = D30). */
  bucket?: number;
  /** som-01 · `sound_state`: a preferência de som gravada (0/1). Só é
   *  preenchido quando a leitura é CERTA — ver `soundStateProps`. */
  muted?: number;
  /** som-01 · `sound_state`: a trilha foi iniciada por gesto no dia (0/1). */
  music?: number;
  /** som-01 · `sound_off`: idade da instalação em FAIXA — nunca data
   *  (0 = dia da instalação, 1 = D1–D6, 2 = D7+). */
  age?: number;
  /** `after_bad_day`: distância até o retorno, em FAIXA de dias — nunca data. */
  gap?: number;
  /** `reveal_seen`: quanto tempo o reveal ficou na tela, em faixa. */
  duration?: number;
  /** `welcome_back`: faixa de dias fora. */
  days?: number;
  /** `dungeon_run`: andares limpos na run (1–5). */
  floors?: number;
  /** `guild_join`: tamanho da roda DEPOIS de entrar (2–12). `guild_leave`: quantos ficaram (0–11).
   *  Só o tamanho — nunca quem, nunca id de guilda (`PLANO-GUILDA.md` §10.8). */
  size?: number;
  /** `guild_leave`: FAIXA de permanência (0 = menos de 1 semana, 1 = 1–3, 2 = 4–11, 3 = 12+) — nunca data. */
  weeks?: number;
  /** `guild_raid`: 0 = rodada, 1 = dissipada vista, 2 = recuou vista (a Feira é a fatia B2). */
  outcome?: number;
  /** `meal_ritual`: 0 = café, 1 = almoço, 2 = jantar. */
  meal?: number;
}

/** O que vai no corpo da requisição. Três campos, todos números ou enums. */
export interface TelemetryRecord {
  /** evento */
  e: TelemetryEvent;
  /** dia local, `YYYY-MM-DD`. A MAIOR resolução temporal que existe aqui. */
  d: string;
  /** props validadas pelo schema; ausente quando o evento não tem nenhuma. */
  p?: Record<string, number>;
}

/** O lote enviado ao servidor. */
export interface TelemetryBatch {
  v: 1;
  /** Pseudônimo local. O servidor valida o formato e DESCARTA — nunca vai à KV. */
  id: string;
  events: TelemetryRecord[];
}

// ---------------------------------------------------------------------------
// Limites
// ---------------------------------------------------------------------------

export const ENDPOINT = '/api/metrics';

/**
 * Teto da fila. A fila mora no localStorage (que é COMPARTILHADO com o save do
 * jogo na mesma origem — ver `safeStorage`), então uma fila sem
 * teto acaba estourando a cota e derrubando a gravação do PROGRESSO. Métrica
 * jamais pode custar o save de ninguém.
 *
 * Cheia, descartamos o evento NOVO e preservamos os antigos: o funil é a razão
 * de existir disto, e `install`/`onboarding_step` são justamente os primeiros.
 */
export const MAX_QUEUE = 200;

/** Teto por lote. Casa com o `MAX_EVENTS` do servidor. */
export const MAX_BATCH = 100;

/** Debounce do flush automático. Longo de propósito: nada aqui é urgente. */
const FLUSH_DEBOUNCE_MS = 5000;

// ---------------------------------------------------------------------------
// Chaves de storage
//
// Ficam AQUI e não em `storageKeys.ts` por uma razão de fronteira: a telemetria
// é um módulo opcional e removível — apagar este arquivo tem que apagar o
// recurso inteiro, sem deixar chave órfã no dicionário global do app.
// ---------------------------------------------------------------------------

const K_ENABLED = 'soulmon-telemetry-enabled';
const K_ID = 'soulmon-telemetry-id';
const K_QUEUE = 'soulmon-telemetry-queue';
/** Eventos gerados com o app OCULTO, à espera de a aba voltar (ver `track`). */
const K_HIDDEN = 'soulmon-telemetry-hidden';
/** Marcas de dedupe (`install`, `first_task_done`, `day_active:<dia>`). */
const K_SEEN = 'soulmon-telemetry-seen';
/** Tier ambiente (ver `setTelemetryTier`). Um número, nada mais. */
const K_TIER = 'soulmon-telemetry-tier';
/** Contagem da semana EM CURSO (ver `trackDayClosed`). Nunca sai daqui. */
const K_WEEK = 'soulmon-telemetry-week';
/** O acumulado de tempo de uso do aparelho (`utils/usageTime.ts`): apagado no opt-out, como a fila. */
export const K_USAGE = 'soulmon-telemetry-usage';
/** som-01 — o ÚLTIMO dia em que a trilha foi iniciada por gesto. Um dia, nunca
 *  uma série e nunca uma hora; **nunca é enviado** (mesmo desenho de
 *  `K_INSTALL_DAY`). Existe só para que o fechamento do dia — que acontece na
 *  virada, possivelmente em outra sessão — saiba o que aconteceu no dia que
 *  fechou. */
const K_MUSIC_DAY = 'soulmon-telemetry-music-day';
/**
 * WP0.2 — DIA DA INSTALAÇÃO, e ele **NUNCA é enviado**.
 *
 * Coorte por data é o que o cabeçalho deste módulo declara como trade-off do
 * dono, e a decisão (D1/D2) foi: ledger local, nada de id. Então a data mora
 * aqui, no aparelho, e o que sai é um INTEIRO de bucket — o mesmo desenho do
 * `WeekLedger`, que fecha a conta no aparelho e despacha só o resultado.
 * Há teste provando que esta chave não aparece no corpo do lote.
 */
const K_INSTALL_DAY = 'soulmon-telemetry-install';

/** Eventos que acontecem UMA VEZ NA VIDA deste aparelho. */
const ONCE_EVER: TelemetryEvent[] = ['install', 'first_task_done'];
/** Eventos que acontecem UMA VEZ POR DIA. */
// `checkin_shown` entra aqui (WP0.14) porque o ritual é 1×/dia por construção
// (`lastCheckInDate`) — mas o EFEITO que o oferece depende de `gameState`, e um
// re-render antes de a trava gravar contaria a mesma oferta duas vezes. Um
// denominador inflado mente para BAIXO em toda taxa que o usa.
const ONCE_PER_DAY: TelemetryEvent[] = ['day_active', 'checkin_shown', 'sound_state', 'sound_off'];

// ---------------------------------------------------------------------------
// Funções puras (o que os testes travam)
// ---------------------------------------------------------------------------

/**
 * Dia local em `YYYY-MM-DD`.
 *
 * Não reusa `dayKeyOf` (`utils/habitRhythm.ts`) porque aquele devolve
 * `toDateString()` — formato do MOTOR DE HÁBITOS, que precisa fazer aritmética
 * de dias. Aqui o formato é o da CHAVE DE AGREGADO no KV e precisa ser ISO e
 * ordenável. São dois requisitos diferentes sobre o mesmo conceito, não uma
 * regra copiada: nenhuma decisão de jogo depende deste formato.
 *
 * Local e não UTC: `day_active` descreve o dia do USUÁRIO. UTC jogaria a noite
 * de quem está em UTC−3 para o dia seguinte.
 */
export function telemetryDayKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Chave da SEMANA ISO de um dia `YYYY-MM-DD`, no formato `YYYY-Www`.
 *
 * A métrica-norte é semanal ("concluiu ≥1 item real NA SEMANA", "≥4 dos 7
 * dias"), então precisa de uma fronteira de semana que não dependa de o
 * usuário ter aberto o app. ISO (segunda a domingo) e não "os últimos 7 dias":
 * janela deslizante faz a mesma pessoa ser contada em semanas sobrepostas, e
 * "4 de 7" deixa de ter denominador fixo.
 *
 * A chave NUNCA é enviada — ela só existe no aparelho, para saber quando a
 * semana virou. O que trafega é o `week_active` já fechado.
 */
export function isoWeekKey(day: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const t = Date.parse(`${day}T00:00:00Z`);
  if (!Number.isFinite(t)) return null;
  const d = new Date(t);
  // Algoritmo ISO-8601: anda até a QUINTA-feira da semana; o ano dela é o ano
  // ISO (é o que faz a virada de ano cair na semana certa em vez de criar uma
  // "semana 53" fantasma que quebraria a comparação de igualdade).
  const dayNum = (d.getUTCDay() + 6) % 7; // segunda = 0
  d.setUTCDate(d.getUTCDate() - dayNum + 3);
  const isoYear = d.getUTCFullYear();
  const firstThursday = Date.UTC(isoYear, 0, 4);
  const ft = new Date(firstThursday);
  ft.setUTCDate(ft.getUTCDate() - ((ft.getUTCDay() + 6) % 7) + 3);
  const week = 1 + Math.round((d.getTime() - ft.getTime()) / (7 * 86400000));
  return `${isoYear}-W${String(week).padStart(2, '0')}`;
}

/**
 * Converte (evento, props) no registro que TRAFEGA — ou `null` se algo não
 * bate a allowlist.
 *
 * Esta é a função que faz o princípio 1 ser verificável em vez de prometido.
 * Chame com `{ taskName: 'ligar pro médico' }` e receba `null`: não existe
 * caminho por onde um texto do usuário chegue ao corpo da requisição, porque
 * NENHUMA prop de texto é aceita, em nenhum evento.
 */
export function sanitizeEvent(
  event: string,
  props?: Record<string, unknown> | null,
  day: string = telemetryDayKey(),
): TelemetryRecord | null {
  // `hasOwnProperty` e não `EVENT_SCHEMA[event]`: sem isso, `constructor` e
  // `toString` acham um valor no PROTÓTIPO e passam pela allowlist. É o buraco
  // clássico de allowlist feita com objeto literal.
  if (!Object.prototype.hasOwnProperty.call(EVENT_SCHEMA, event)) return null;
  const schema = (EVENT_SCHEMA as Record<string, Record<string, { min: number; max: number }> | null>)[event];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;

  const keys = props ? Object.keys(props) : [];
  if (!schema) {
    // Evento sem props: mandar prop aqui é sinal de erro de fiação (ou de
    // alguém tentando anexar dado). Recusa, não ignora em silêncio.
    if (keys.length > 0) return null;
    return { e: event as TelemetryEvent, d: day };
  }

  const out: Record<string, number> = {};
  for (const key of keys) {
    const rule = schema[key];
    if (!rule) return null; // prop desconhecida REJEITA o evento inteiro
    const raw = (props as Record<string, unknown>)[key];
    if (typeof raw !== 'number' || !Number.isFinite(raw)) return null;
    const n = Math.round(raw);
    if (n < rule.min || n > rule.max) return null;
    out[key] = n;
  }
  // Toda prop declarada no schema é obrigatória — `onboarding_step` sem `step`
  // não mede nada e só sujaria o agregado.
  for (const key of Object.keys(schema)) if (!(key in out)) return null;

  // Invariante ENTRE props — a faixa por campo não a alcança. Um `week_active`
  // com mais dias no objetivo do que dias ativos é aritmeticamente impossível,
  // e deixá-lo passar contaminaria justamente o numerador da métrica-norte.
  if (event === 'week_active' && out.goal_days > out.active_days) return null;

  return { e: event as TelemetryEvent, d: day, p: out };
}

/**
 * Aplica o teto da fila. Extraída para o teste poder travar QUAL evento cai
 * quando enche (o novo, nunca o histórico do funil).
 */
export function enqueueCapped(queue: TelemetryRecord[], record: TelemetryRecord): TelemetryRecord[] {
  if (queue.length >= MAX_QUEUE) return queue;
  return [...queue, record];
}

/** Monta o corpo do lote. Nada além de `v`, `id` e os registros já saneados. */
export function buildBatch(id: string, events: TelemetryRecord[]): TelemetryBatch {
  return { v: 1, id, events: events.slice(0, MAX_BATCH) };
}

// ---------------------------------------------------------------------------
// Consentimento
// ---------------------------------------------------------------------------

export interface TelemetryConsentCopy {
  title: string;
  /** O que É enviado, item a item. */
  sent: string[];
  /** O que NUNCA é enviado. Esta lista é o motivo de o texto ser honesto. */
  never: string[];
  toggleLabel: string;
  footnote: string;
}

/**
 * O texto do opt-out. Regra do repositório: todo texto de UI nasce em inglês e
 * o par PT-BR vem junto.
 *
 * Ele descreve o que o código faz — e o código é a allowlist logo acima. Se um
 * dia alguém acrescentar um evento e não mexer aqui, este texto vira mentira;
 * é por isso que a lista `sent` fala de CONTADORES e nomeia o pseudônimo em vez
 * de dizer "dados anônimos", que é a formulação que não quer dizer nada.
 */
export function telemetryConsentCopy(language: 'pt-BR' | 'en-US'): TelemetryConsentCopy {
  if (language === 'pt-BR') {
    return {
      title: 'Estatísticas de uso',
      sent: [
      'Quanto tempo você passa em cada tela, recurso e jogo, só como uma faixa do dia inteiro (por exemplo "de 1 a 2 minutos"), como os jogos terminam e quanto do esforço do dia você concluiu — nunca os segundos exatos, nunca o que são as suas tarefas.',
        'Contadores de momentos do app: primeira abertura, qual passo do onboarding você alcançou e por qual caminho (grátis ou completo), se escolheu um personagem pronto, sua primeira conclusão, se você abriu a tela de compra (e por qual convite), e se comprou.',
        'Se você está no modo grátis ou no completo — só isso, sem nada da sua conta.',
        'Quando você cria uma atividade: se foi tarefa ou hábito e por qual tela — nunca o que ela é.',
        'Se você bateu no limite diário de criação do modo grátis.',
        'Uma vez por dia, um sinal de "teve atividade hoje" com o PESO de esforço concluído (um número, como 4).',
        'Uma vez por semana, dois números de 0 a 7: em quantos dias você concluiu alguma coisa e em quantos alcançou a sua meta do dia. A contagem é feita aqui no aparelho; o que sai são só esses dois números.',
        'A data — só o dia, nunca a hora.',
        'Um identificador aleatório criado neste aparelho, sem nenhuma ligação com seu e-mail nem com seu save.',
        'Se o app travar: a mensagem técnica do erro, a versão do app e a tela (sem nada que você escreveu, e sem ligação com você), só para o dono corrigir a falha. Apaga sozinho em 14 dias.',
      ],
      never: [
        'Nome de tarefa, nome de hábito ou qualquer texto que você escreveu.',
        'Suas respostas do onboarding (o que você quer melhorar, o que atrapalha) e do Oráculo.',
        'Seu humor do check-in.',
        'Seu e-mail, seu nome ou o nome do seu Soulmon.',
        'Sua localização, seus contatos ou qualquer identificador de aparelho.',
      ],
      toggleLabel: 'Compartilhar uso',
      footnote: 'Fica tudo em servidor nosso (Cloudflare) como um total por dia, somado a todo mundo — não existe uma linha do tempo sua. Nenhuma empresa de análise recebe nada. Se você desligar, o envio para de verdade e a fila que estiver aqui é apagada.',
    };
  }
  return {
    title: 'Usage stats',
    sent: [
      'How long you spend on each screen, feature and game, only as a band for the whole day (for example "1 to 2 minutes"), plus how games end and how much of the effort planned for the day you completed — never exact seconds, never what your tasks are.',
      'Counters for app moments: first launch, which onboarding step you reached and which path you took (free or full), whether you picked a ready-made character, your first completion, whether you opened the purchase screen (and which invite brought you there), and whether you purchased.',
      'Whether you are on the free or the full mode — that alone, nothing else from your account.',
      'When you create an activity: whether it was a task or a habit, and from which screen — never what it is.',
      'Whether you hit the free mode\'s daily creation limit.',
      'Once a day, a "there was activity today" signal with the effort WEIGHT you completed (a number, like 4).',
      'Once a week, two numbers from 0 to 7: on how many days you completed something, and on how many you reached your own daily goal. The counting happens here on your device; only those two numbers leave it.',
      'The date — the day only, never the time.',
      'A random identifier created on this device, with no link to your email or your save.',
      'If the app crashes: the technical error message, the app version and the screen (nothing you wrote, and not linked to you), only so the owner can fix the bug. Deleted automatically after 14 days.',
    ],
    never: [
      'Task names, habit names, or any text you wrote.',
      'Your onboarding answers (what you want to improve, what gets in the way) or your Oracle answers.',
      'Your check-in mood.',
      'Your email, your name, or your Soulmon\'s name.',
      'Your location, your contacts, or any device identifier.',
    ],
    toggleLabel: 'Share usage',
    footnote: 'It lives on our own server (Cloudflare) as a daily total summed across everyone — there is no timeline of you. No analytics company receives anything. If you turn this off, sending really stops and whatever is queued here is deleted.',
  };
}

// ---------------------------------------------------------------------------
// Estado (localStorage via safeStorage — degrada, nunca lança)
// ---------------------------------------------------------------------------

/**
 * Ligada por padrão (opt-out), e é uma decisão consciente: só contador agregado
 * sai daqui, e um opt-IN sobre uma amostra de 5% mediria o funil dos curiosos em
 * vez do funil real — que é o mesmo defeito de não medir nada. O que torna isso
 * aceitável é o conjunto: sem conteúdo, sem identidade, e desligável de verdade.
 */
export function isTelemetryEnabled(): boolean {
  // EMBED (13/11/2026): a demo do portfólio pula o termo de consentimento, e a condição
  // do dono foi NADA sair. Guard duro, antes da preferência: `track`, `flush`, crash e
  // tempo de uso passam todos por aqui. Termo pulado NUNCA conta como consentido.
  if (isEmbedMode()) return false;
  return readLocal(K_ENABLED) !== 'false';
}

/** Liga/desliga. Desligar APAGA a fila — deixar bytes esperando seria enganação. */
export function setTelemetryEnabled(on: boolean): void {
  try {
    // `silent`: é preferência, não progresso. Falhar aqui não pode queimar o
    // único aviso de storage degradado que o app tem (ver safeStorage).
    writeLocal(K_ENABLED, on ? 'true' : 'false', { silent: true });
    if (!on) {
      removeLocal(K_QUEUE, { silent: true });
      removeLocal(K_HIDDEN, { silent: true }); // a fila de oculto é fila igual
      removeLocal(K_ID, { silent: true });
      // A contagem da semana também some. Ela nunca saiu do aparelho, mas
      // "desliguei e ele continuou contando meus dias" é uma frase que o opt-out
      // não pode deixar verdadeira.
      removeLocal(K_WEEK, { silent: true });
      removeLocal(K_USAGE, { silent: true });
    }
  } catch {
    /* princípio 5 */
  }
}

/**
 * Pseudônimo local. 32 hex de `crypto.getRandomValues` — NÃO derivado de
 * e-mail, de saveId nem de nada do usuário, e por isso não religável à conta.
 * Sem `crypto` (ambiente exótico), cai em `Math.random`: um pseudônimo fraco
 * ainda é um pseudônimo, e travar o app por isso violaria o princípio 5.
 */
export function telemetryId(): string {
  const existing = readLocal(K_ID);
  if (existing && /^[0-9a-f]{32}$/.test(existing)) return existing;
  let id = '';
  try {
    const bytes = new Uint8Array(16);
    const c = (globalThis as { crypto?: Crypto }).crypto;
    if (c?.getRandomValues) c.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    id = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  } catch {
    id = 'f'.repeat(32);
  }
  writeLocal(K_ID, id, { silent: true });
  return id;
}

/**
 * Declara o TIER da conta. Chame uma vez, de um efeito sobre
 * `gameState.accountTier` — e em nenhum outro lugar.
 *
 * Por que ambiente e não prop de call site: o tier é a mesma resposta para
 * TODOS os eventos, vinda de uma fonte única (`gameState.accountTier`). Pedir
 * que cada `track` a repita é regra copiada (footgun 9) com a pior falha
 * possível: o dia em que um call site esquece, o evento não some — ele entra no
 * balde errado, e um número errado é pior que um número faltando, porque
 * ninguém percebe.
 *
 * `null` volta para `unknown`, que é o estado honesto antes de o app saber.
 */
export function setTelemetryTier(tier: 'demo' | 'paid' | null | undefined): void {
  try {
    const code = tier === 'demo' ? TELEMETRY_TIER.demo
      : tier === 'paid' ? TELEMETRY_TIER.paid
        : TELEMETRY_TIER.unknown;
    writeLocal(K_TIER, String(code), { silent: true });
  } catch {
    /* princípio 5 */
  }
}

/** O tier ambiente vigente. `unknown` quando ninguém declarou. */
export function telemetryTier(): number {
  const raw = Number(readLocal(K_TIER));
  return raw === TELEMETRY_TIER.demo || raw === TELEMETRY_TIER.paid ? raw : TELEMETRY_TIER.unknown;
}

function readQueue(): TelemetryRecord[] {
  const q = readJson<TelemetryRecord[]>(K_QUEUE, []);
  return Array.isArray(q) ? q : [];
}

/** Fila do app oculto. Valor que não é lista (save editado, versão antiga) vira fila vazia, igual a `readQueue`. */
function readHidden(): HiddenRecord[] {
  const h = readJson<HiddenRecord[]>(K_HIDDEN, []);
  return Array.isArray(h) ? h : [];
}

function writeQueue(q: TelemetryRecord[]): void {
  writeJson(K_QUEUE, q, { silent: true });
}

function readSeen(): string[] {
  const s = readJson<string[]>(K_SEEN, []);
  return Array.isArray(s) ? s : [];
}

/**
 * WP0.2 — os três marcos de retenção, em DIAS desde a instalação.
 *
 * D1/D7/D30 é a régua padrão da indústria, e é a única leitura de retenção que
 * este app pode ter sem coorte: cada marco vira um inteiro, uma vez na vida.
 */
export const RETENTION_MARKS = [1, 7, 30] as const;

/** O bucket que a idade do save cruza, ou `null`. Puro, para o teste. */
export function retentionBucketFor(daysSinceInstall: number): 0 | 1 | 2 | null {
  const d = Number.isFinite(daysSinceInstall) ? Math.floor(daysSinceInstall) : -1;
  // O MAIOR marco já cruzado — quem some por 40 dias e volta emite o de 30, e
  // não os três de uma vez. `seenKeyFor` impede que ele repita depois.
  for (let i = RETENTION_MARKS.length - 1; i >= 0; i -= 1) {
    if (d >= RETENTION_MARKS[i]) return i as 0 | 1 | 2;
  }
  return null;
}

/**
 * Emite `retained` NA ABERTURA do app, se um marco foi cruzado.
 *
 * **Na abertura, e não no fechamento**, de propósito: o `WeekLedger` só
 * despacha no dia seguinte, então quem abandona nunca despacha — viés
 * aceitável para a métrica-norte e inaceitável justamente para retenção, que
 * mede quem ficou contra quem foi embora.
 *
 * A data de instalação fica no aparelho e nunca sai (`K_INSTALL_DAY`). Se ela
 * não existir ainda, este é o dia 0: grava e não emite nada.
 */
export function trackRetentionOnOpen(now: Date = new Date()): void {
  try {
    const hoje = telemetryDayKey(now);
    const inicio = readJson<string | null>(K_INSTALL_DAY, null);
    if (typeof inicio !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(inicio)) {
      writeJson(K_INSTALL_DAY, hoje, { silent: true });
      return;
    }
    const dias = Math.floor((Date.parse(`${hoje}T00:00:00Z`) - Date.parse(`${inicio}T00:00:00Z`)) / 86400000);
    const bucket = retentionBucketFor(dias);
    if (bucket === null) return;
    // `seenKeyFor` faz cada bucket sair UMA vez na vida (`ONCE_EVER_PREFIX`).
    track('retained', { bucket });
  } catch {
    /* princípio 5: telemetria não tem permissão de falhar em voz alta */
  }
}

/** Marca de dedupe de um evento, ou `null` se ele pode repetir livremente. */
function seenKeyFor(record: TelemetryRecord): string | null {
  if (ONCE_EVER.includes(record.e)) return record.e;
  if (ONCE_PER_DAY.includes(record.e)) return `${record.e}:${record.d}`;
  // WP0.11 — `app_open` é uma vez por dia POR ORIGEM. Sem a origem na chave,
  // quem abre pelo push de manhã e direto à tarde contaria só a primeira, e a
  // única pergunta que este evento existe para responder (o push traz gente
  // que faz alguma coisa?) ficaria sem denominador.
  if (record.e === 'app_open') return `app_open:${record.d}:${record.p?.source ?? 0}`;
  // WP0.2 — cada marco de retenção sai UMA vez na vida. Repetir infla a
  // fração de retenção, e uma retenção inflada é pior que nenhuma: ela mente
  // para cima justamente na métrica que decide se o produto continua.
  if (record.e === 'retained') return `retained:${record.p?.bucket ?? 0}`;
  return null;
}

// ---------------------------------------------------------------------------
// API pública
// ---------------------------------------------------------------------------

let flushTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * O app está em SEGUNDO PLANO?
 *
 * Vive aqui, e não em cada call site, pelo mesmo motivo do dedupe: quatro
 * componentes checando `document.hidden` por conta própria é regra copiada
 * (footgun 9). O `CompanionHUD` já faz isso para a fala idle; evento disparado
 * com o app oculto é dado sujo (a virada do dia roda num timer de 30s que não
 * para quando a aba some) e bateria queimada por métrica.
 *
 * Ambiente sem `document` (Node, teste de servidor) NÃO é "oculto": lá não
 * existe segundo plano nenhum.
 */
export function isDocumentHidden(): boolean {
  try {
    const doc = (globalThis as { document?: Document }).document;
    return !!doc && doc.visibilityState === 'hidden';
  } catch {
    return false;
  }
}

/**
 * Enfileira um evento. **Nunca lança, nunca bloqueia, nunca faz I/O de rede.**
 *
 * É idempotente onde o evento é conceitualmente único (`install`,
 * `first_task_done` uma vez na vida; `day_active` uma vez por dia), para que a
 * fiação possa chamar à vontade de dentro de um efeito do React sem inventar
 * o próprio controle — que seria regra copiada em quatro componentes.
 *
 * `day_active` ainda não enviado é SUBSTITUÍDO na fila pela chamada mais nova:
 * o peso do dia cresce ao longo do dia, e o número que interessa é o do
 * fechamento. O lugar natural de chamá-lo é a virada (`computeDailyReset`).
 */
export function track(event: TelemetryEvent, props?: TelemetryProps, day?: string): void {
  try {
    if (!isTelemetryEnabled()) return;
    // Segundo plano não ENVIA nem entra na fila principal — mas também não
    // descarta mais. Até 21/09/2026 este `if` era um `return`, e a virada do
    // dia (timer de 30s em `useDailyReset`, que não para com a aba oculta)
    // gerava `day_active` justamente à meia-noite com o PWA em segundo plano:
    // o evento morria aqui, `lastDayReport` não mudava mais, e o dia ativo
    // nunca era enviado — `week_active` (escrito depois) ficava certo e
    // `day_active` menor, sem ninguém saber por quê (review 07 §1.5, alto).
    // O dado é do dia que fechou, não da sessão; ele espera numa fila
    // própria e é reprocessado por `track` quando a aba volta
    // (`drainHiddenTelemetry`, ligado em `installTelemetryAutoFlush` e no boot).
    // Carimbo do tier: aqui, um lugar só, e no ENFILEIRAMENTO — não no envio.
    // A diferença importa: quem compra dispara `purchase` e converte no mesmo
    // segundo; carimbar no flush marcaria a compra como vinda de um pagante,
    // e a taxa de conversão do demo iria a zero por construção.
    const schema = EVENT_SCHEMA[event];
    const withTier = schema && 'tier' in schema && (!props || props.tier === undefined)
      ? { ...props, tier: telemetryTier() }
      : props;

    const record = sanitizeEvent(event, withTier as Record<string, unknown> | undefined, day ?? telemetryDayKey());
    if (!record) return;

    // A fila de oculto guarda o registro JÁ SANEADO (QA rodada 2, skeptic
    // #4): props cruas no localStorage eram o único lugar por onde um texto
    // podia esperar horas antes de a allowlist recusá-lo. E `ONCE_PER_DAY`
    // deduplica aqui também, por `(e, d)`: uma noite de aba oculta gerava
    // dezenas de `day_active` do mesmo dia até bater o teto — e o teto
    // descartava justamente os eventos que vinham DEPOIS.
    if (isDocumentHidden()) {
      let pendente = readHidden();
      if (ONCE_PER_DAY.includes(record.e)) {
        pendente = pendente.filter(r => !(r.e === record.e && r.d === record.d));
      }
      if (pendente.length >= MAX_HIDDEN) return;
      pendente.push(record);
      writeJson(K_HIDDEN, pendente, { silent: true });
      return;
    }

    const seenKey = seenKeyFor(record);
    if (seenKey && readSeen().includes(seenKey)) return;

    let queue = readQueue();
    // Dedupe NA FILA, para todo evento de `ONCE_PER_DAY`.
    //
    // A marca de `seen` só é gravada no FLUSH (ver `markSeen`), então ela impede
    // o reenvio depois de um despacho — não a repetição dentro da mesma sessão.
    // Esta linha era `record.e === 'day_active'` literal, e por isso a lista
    // `ONCE_PER_DAY` valia pela metade: qualquer membro novo herdava o nome da
    // regra sem herdar a regra. `checkin_shown` (WP0.14) é o primeiro membro
    // novo desde então, e é justamente um DENOMINADOR — repetir infla a fração
    // para baixo e o número mente com toda a confiança do mundo.
    //
    // A substituição (tira o antigo, põe o novo) e não "mantém o primeiro" é
    // exigência do `day_active`: ele carrega o `effort` do dia, que CRESCE ao
    // longo do dia, e o registro válido é o último. Para evento sem props os
    // dois comportamentos são idênticos.
    if (ONCE_PER_DAY.includes(record.e)) {
      queue = queue.filter(r => !(r.e === record.e && r.d === record.d));
    }
    // WP0.11 — `app_open` deduplica por dia E POR ORIGEM (mesma chave de
    // `seenKeyFor`). Se fosse só por dia, quem abre pelo push de manhã e
    // direto à tarde contaria uma abertura só, e a única pergunta que este
    // evento existe para responder ficaria sem denominador.
    if (record.e === 'app_open') {
      const origem = record.p?.source ?? 0;
      queue = queue.filter(r => !(r.e === 'app_open' && r.d === record.d && (r.p?.source ?? 0) === origem));
    }
    const next = enqueueCapped(queue, record);
    if (next === queue) return; // fila cheia: descarta o novo, preserva o funil
    writeQueue(next);
    scheduleFlush();
  } catch {
    /* princípio 5: telemetria não tem permissão de falhar em voz alta */
  }
}

/** O que espera em `K_HIDDEN`: o registro já SANEADO por `sanitizeEvent`
 *  (mesma forma da fila principal), com o dia carimbado na hora (não no
 *  drain — o drain pode ser amanhã). */
type HiddenRecord = TelemetryRecord;
/** Teto da fila de oculto. Menor que `MAX_QUEUE`: aba oculta por dias não
 *  deveria acumular mais do que um punhado de viradas. */
export const MAX_HIDDEN = 50;

/**
 * Reprocessa o que foi gerado com o app oculto, passando cada chamada por
 * `track` de novo — agora à vista, então todo o dedupe (`ONCE_PER_DAY`,
 * `app_open` por origem, `seen`) vale igual. Idempotente: a fila é esvaziada
 * ANTES do replay, e uma chamada com o app ainda oculto é no-op (senão o
 * replay devolveria tudo para a mesma fila).
 */
export function drainHiddenTelemetry(): number {
  try {
    if (isDocumentHidden()) return 0;
    const pendente = readHidden();
    if (pendente.length === 0) return 0;
    removeLocal(K_HIDDEN, { silent: true });
    for (const r of pendente) track(r.e, r.p, r.d);
    return pendente.length;
  } catch {
    return 0;
  }
}

/** Só para teste — o que espera a aba voltar. */
export function pendingHiddenTelemetry(): Array<{ e: TelemetryEvent; d: string }> {
  return readHidden().map(r => ({ e: r.e, d: r.d }));
}

// ---------------------------------------------------------------------------
// A MÉTRICA-NORTE — e por que ela é fechada NO APARELHO
//
// A métrica aprovada tem duas metades, e as DUAS são por PESSOA e por SEMANA:
//   · ATIVO = concluiu ≥1 item real (tarefa ou hábito) na semana;
//   · ALVO  = o ativo atinge o PRÓPRIO `dailyGoalFor` em ≥4 dos 7 dias.
//
// Nenhuma das duas sai do agregado de hoje, e não é por falta de contador: é
// por forma do dado. `m:YYYY-MM-DD` guarda somas do DIA sobre TODO MUNDO, sem
// identidade. "≥1 na semana" exige saber se o Fulano de terça é o mesmo de
// sexta; "≥4 de 7" exige comparar cada dia com o objetivo DAQUELA pessoa (que
// muda com o estágio e com o que ela cadastrou). Ler isso no servidor exigiria
// guardar uma série por usuário — que é exatamente o que os princípios 1, 3 e 6
// proíbem, e com razão.
//
// A saída não é afrouxar a privacidade: é mover a CONTAGEM para o único lugar
// que já conhece a própria história sem precisar guardá-la em lugar nenhum — o
// aparelho. O ledger abaixo vive no localStorage, nunca é enviado, e o que
// trafega é um `week_active` com dois inteiros de 0 a 7. O servidor ganha o
// histograma inteiro sem ganhar uma linha do tempo de ninguém.
//
// LIMITE, declarado em vez de escondido: a semana W só é despachada no primeiro
// fechamento de dia da semana W+1. Quem abandona o app nunca despacha a última
// semana, então o histograma é levemente enviesado a favor de quem ficou. Isso
// é aceitável para "o ativo médio bate o objetivo?" e seria inaceitável para
// retenção — e retenção continua ilegível por outra razão (ver G-3 no relato).
// ---------------------------------------------------------------------------

/** A semana EM CURSO, no aparelho. `d` são os dias ATIVOS já contados. */
interface WeekLedger {
  /** Chave ISO da semana (`isoWeekKey`). */
  w: string;
  /** Dias ativos da semana, sem repetição. */
  d: string[];
  /** Quantos desses dias bateram o próprio objetivo. */
  g: number;
  /** Tier vigente DURANTE a semana. Arquivado aqui porque quem converte na
   *  quarta não deve reetiquetar como "pago" a semana que viveu como demo. */
  t: number;
}

function readWeekLedger(): WeekLedger | null {
  const raw = readJson<WeekLedger | null>(K_WEEK, null);
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.w !== 'string' || !Array.isArray(raw.d)) return null;
  return { w: raw.w, d: raw.d.filter(x => typeof x === 'string'), g: Number(raw.g) || 0, t: Number(raw.t) || 0 };
}

/** Despacha uma semana FECHADA, se ela teve ao menos um dia ativo. */
function flushWeekLedger(ledger: WeekLedger | null): void {
  if (!ledger || ledger.d.length === 0) return; // semana sem atividade não é ativo
  const active = Math.min(ledger.d.length, 7);
  const goal = Math.min(ledger.g, active);
  // Datado no ÚLTIMO dia ativo da semana que fechou, e não em "hoje": o
  // agregado é por dia, e jogar a semana passada no balde de hoje deslocaria o
  // histórico. O servidor recusa defasagem acima de `MAX_DAY_SKEW_DAYS` — quem
  // some por um mês perde essa semana, e perder é melhor que datar errado.
  const last = [...ledger.d].sort().pop();
  track('week_active', { active_days: active, goal_days: goal, tier: ledger.t }, last);
}

/**
 * O fechamento de UM dia. É o único ponto de fiação da métrica-norte: chame na
 * virada do dia, com o relatório já fechado (`lastDayReport`).
 *
 * Faz duas coisas de uma vez de propósito — `day_active` e a contagem da semana
 * nascem do MESMO fato ("o dia X fechou com esforço E e a meta era M"). Dois
 * pontos de fiação para um fato só é como se chega a um `day_active` que existe
 * e a uma semana que não fecha.
 *
 * @param day     dia fechado, `YYYY-MM-DD` (nunca "hoje": é o dia que virou).
 * @param effort  peso de esforço concluído. `0` = dia NÃO ativo.
 * @param goalMet o esforço alcançou o `dailyGoalFor` DAQUELA pessoa naquele dia.
 */
export function trackDayClosed({ day, effort, goalMet }: {
  day: string; effort: number; goalMet: boolean;
}): void {
  try {
    const week = isoWeekKey(day);
    if (!week) return;
    const active = Number.isFinite(effort) && effort > 0;

    let ledger = readWeekLedger();
    if (!ledger || ledger.w !== week) {
      // A semana virou: despacha a anterior ANTES de abrir a nova. Um dia
      // atrasado de duas semanas atrás também cai aqui e fecha o que havia —
      // o que é o comportamento certo, porque a semana antiga já acabou.
      flushWeekLedger(ledger);
      ledger = { w: week, d: [], g: 0, t: telemetryTier() };
    }

    if (active) {
      // `day_active` primeiro: ele é o evento DIÁRIO e tem dedupe próprio.
      track('day_active', { effort }, day);
      // `sound_state` sai do MESMO ponto de fechamento e só quando `day_active`
      // sai — por construção, o denominador de S-b é o mesmo conjunto. Mover um
      // dos dois (para `app_open`, por exemplo) trocaria a população do
      // denominador sem nenhum erro: a fração passaria a ser "dias em que
      // abriu" mantendo o nome "dias em que fez algo". Há teste de fiação.
      const som = soundStateProps(day);
      if (som) track('sound_state', som, day);
      if (!ledger.d.includes(day)) {
        ledger.d.push(day);
        if (goalMet) ledger.g += 1;
      }
      // O tier da semana é o do PRIMEIRO dia ativo dela — quem converteu no
      // meio ainda viveu a semana como demo até ali.
      if (ledger.d.length === 1) ledger.t = telemetryTier();
    }
    writeJson(K_WEEK, ledger, { silent: true });
  } catch {
    /* princípio 5 */
  }
}

/** Só para teste/depuração — a semana em curso, que NUNCA é enviada. */
export function pendingWeekLedger(): WeekLedger | null {
  return readWeekLedger();
}

// ---------------------------------------------------------------------------
// SOM — `sound_state` e `sound_off` (run som-01)
//
// Desenho aprovado na Fase 0: `squad-alpha-runs/som-01/discovery/metrica-de-som.md`.
// Três coisas que este bloco NÃO faz, e que são a metade importante dele:
//
//  1. **Som não tem métrica-norte própria.** O único número que sobe quando o
//     som "vai bem" é EXPOSIÇÃO a som, e otimizar exposição é fazer barulho no
//     ônibus para o gráfico melhorar. O que se lê aqui é a taxa de
//     DESLIGAMENTO — um número que só pode piorar.
//  2. **Não há evento por SFX, por toggle, por duração, por volume nem por
//     dispositivo de saída.** A recusa e o motivo de cada um estão no §2 do
//     documento. Sequência de toggles reconstrói a rotina física da pessoa; o
//     agregado é diário e não guardaria a série de qualquer jeito.
//  3. ⚠️ **PROIBIÇÕES DE USO (normativas, herdadas do §5 e do guardrail G6).**
//     Estes dois eventos NUNCA podem:
//       · alimentar pontuação — dia completo, HP, evolução, missão ou Vínculo.
//         Um jogo que premia som ligado ensina a deixar o som ligado no ônibus;
//       · voltar para o usuário como número ("você ficou 12 dias com som") — é
//         o `constancy_pct` vetado com roupa nova;
//       · **virar nudge de reengajamento.** Nenhum push, copy, badge ou oferta
//         pode existir por causa de `sound_off`. "Notamos que você desligou o
//         som, quer tentar de novo?" é o app cobrando por uma escolha da
//         pessoa — e é precisamente o uso que estes eventos tornam possível e
//         que o produto proíbe. Há teste de fiação (`telemetry.som.test.ts`)
//         exigindo que a preferência de som só seja lida por `sounds.ts`, por
//         este módulo e pelo interruptor da tela de ajustes.
// ---------------------------------------------------------------------------

/**
 * As props de `sound_state`, ou `null` quando o estado é DESCONHECIDO.
 *
 * Puro e exportado por causa do §6 do documento: `isMuted()` devolve `false`
 * quando o storage falha, e num app que nasce sonoro isso faz "não conseguimos
 * ler" e "escolheu som" caírem no mesmo `muted=0` — leitura degradada
 * parecendo ADOÇÃO. Aqui a leitura é tri-estado e **o evento não sai** quando
 * não há certeza. É a mesma justificativa escrita em `setTelemetryTier`: um
 * número errado é pior que um número faltando, porque ninguém percebe.
 *
 * `'absent'` conta como 0 (não mudo) de propósito: o storage RESPONDEU e a
 * chave não existe, que é o default declarado do app — valor conhecido, não
 * buraco. Só `'unknown'` (storage inexistente, que lançou, ou com conteúdo
 * fora do formato) cala o evento.
 */
export function soundStateProps(day: string): { muted: number; music: number } | null {
  const estado = readFlagState(STORAGE_KEYS.SOUND_MUTED);
  if (estado === 'unknown') return null;
  return {
    muted: estado === 'on' ? 1 : 0,
    music: readJson<string | null>(K_MUSIC_DAY, null) === day ? 1 : 0,
  };
}

/**
 * A trilha foi iniciada POR GESTO. Chame do ponto que a inicia — hoje não há
 * trilha contínua no app, então não há call site, e `music` sai 0 todo dia.
 * A costura existe para que quem ligar a trilha não precise entrar aqui dentro.
 *
 * Grava um DIA e sobrescreve. Não conta quantas vezes: a pergunta de S2 é "em
 * que fração dos dias ativos ela foi ligada", e contagem por dia seria sinal
 * comportamental mais fino sem decisão pendurada.
 */
export function noteMusicStarted(now: Date = new Date()): void {
  try {
    writeJson(K_MUSIC_DAY, telemetryDayKey(now), { silent: true });
  } catch {
    /* princípio 5 */
  }
}

/**
 * `sound_off` — a transição ligado → mudo, por gesto.
 *
 * A faixa é fechada NO APARELHO a partir de `K_INSTALL_DAY`, que já existe e
 * nunca sai daqui (mesmo desenho de `retained`). Sem data de instalação
 * conhecida não há faixa honesta a emitir, e o evento **não sai** — pelo mesmo
 * motivo da leitura tri-estado acima.
 */
export function trackSoundOff(now: Date = new Date()): void {
  try {
    const hoje = telemetryDayKey(now);
    const inicio = readJson<string | null>(K_INSTALL_DAY, null);
    if (typeof inicio !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(inicio)) return;
    const dias = Math.floor((Date.parse(`${hoje}T00:00:00Z`) - Date.parse(`${inicio}T00:00:00Z`)) / 86400000);
    if (!Number.isFinite(dias) || dias < 0) return;
    // 0 = dia da instalação · 1 = D1–D6 · 2 = D7+.
    const age = dias === 0 ? 0 : dias < 7 ? 1 : 2;
    track('sound_off', { age }, hoje);
  } catch {
    /* princípio 5 */
  }
}

/** Agenda um flush preguiçoso. Nada aqui é urgente o bastante para render. */
function scheduleFlush(): void {
  try {
    if (flushTimer !== null) return;
    flushTimer = setTimeout(() => {
      flushTimer = null;
      flush();
    }, FLUSH_DEBOUNCE_MS);
    // Node/worker: não segura o processo vivo por causa de métrica.
    (flushTimer as unknown as { unref?: () => void })?.unref?.();
  } catch {
    /* idem */
  }
}

/**
 * Envia o lote. Dispara e esquece — **não devolve promessa e não é `await`ável
 * de propósito**, para que nenhum call site consiga acidentalmente esperar por
 * rede antes de pintar a tela.
 *
 * `navigator.sendBeacon` quando existir (sobrevive ao fechamento da aba, que é
 * exatamente quando o último passo do onboarding é perdido); `fetch` com
 * `keepalive` como reserva.
 *
 * A fila só é limpa quando a entrega foi ACEITA pelo transporte. Beacon que
 * devolve `false` (payload acima do limite do navegador, por exemplo) devolve a
 * fila ao lugar — perder o evento é aceitável, perder em silêncio quando dava
 * para tentar de novo amanhã não é.
 */
export function flush(): void {
  try {
    if (!isTelemetryEnabled()) return;
    const queue = readQueue();
    if (queue.length === 0) return;

    const batch = buildBatch(telemetryId(), queue);
    const rest = queue.slice(batch.events.length);
    const body = JSON.stringify(batch);

    // Marca o dedupe ANTES de mandar. Reenviar um `install` porque a rede caiu
    // inflaria a métrica de instalação — e um denominador inflado é pior que um
    // evento perdido: ele mente para baixo em TODAS as taxas de conversão.
    const seen = readSeen();
    for (const record of batch.events) {
      const key = seenKeyFor(record);
      if (key && !seen.includes(key)) seen.push(key);
    }
    writeJson(K_SEEN, seen.slice(-400), { silent: true });

    writeQueue(rest);

    const nav = (globalThis as { navigator?: Navigator }).navigator;
    if (nav?.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      if (nav.sendBeacon(ENDPOINT, blob)) return;
      writeQueue(queue); // transporte recusou: devolve tudo para a próxima
      return;
    }

    const f = (globalThis as { fetch?: typeof fetch }).fetch;
    if (!f) {
      writeQueue(queue);
      return;
    }
    // `.catch` obrigatório: uma promessa rejeitada sem handler vira
    // `unhandledrejection`, que em alguns builds sobe como erro no console do
    // usuário — telemetria não pode aparecer nem no console.
    void f(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => { /* princípio 5 */ });
  } catch {
    /* princípio 5 */
  }
}

/**
 * Registra o flush oportunista nos momentos em que a aba pode morrer.
 * Opcional e idempotente — quem faz a fiação chama uma vez no boot. Não é
 * efeito de import: um módulo que se pendura em `document` só por ter sido
 * importado é impossível de testar e de remover.
 */
export function installTelemetryAutoFlush(): () => void {
  const noop = () => { /* nada a desfazer */ };
  try {
    const doc = (globalThis as { document?: Document }).document;
    if (!doc?.addEventListener) return noop;
    const onHide = () => {
      if (doc.visibilityState === 'hidden') flush();
      // A aba voltou: o que foi gerado no escuro entra agora (review 07 §1.5).
      else drainHiddenTelemetry();
    };
    doc.addEventListener('visibilitychange', onHide);
    // Boot: a aba pode ter sido fechada com a fila de oculto cheia.
    drainHiddenTelemetry();
    return () => {
      try { doc.removeEventListener('visibilitychange', onHide); } catch { /* idem */ }
    };
  } catch {
    return noop;
  }
}

/** Só para teste — o estado real mora no localStorage de propósito. */
export function resetTelemetryForTest(): void {
  removeLocal(K_QUEUE, { silent: true });
  removeLocal(K_HIDDEN, { silent: true });
  removeLocal(K_SEEN, { silent: true });
  removeLocal(K_ID, { silent: true });
  removeLocal(K_ENABLED, { silent: true });
  removeLocal(K_TIER, { silent: true });
  removeLocal(K_WEEK, { silent: true });
  removeLocal(K_USAGE, { silent: true });
  if (flushTimer !== null) {
    try { clearTimeout(flushTimer); } catch { /* idem */ }
    flushTimer = null;
  }
}

/** Só para teste/depuração — o que está esperando para ser enviado. */
export function pendingTelemetry(): TelemetryRecord[] {
  return readQueue();
}
