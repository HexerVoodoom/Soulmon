/**
 * ⚠️ AS CHAVES DEIXARAM DE SER `digiapp-*` EM 07/09/2026.
 *
 * O prefixo era herança do fork, e este arquivo (mais o `CLAUDE.md`) dizia que
 * ele era mantido **de propósito**, "porque renomear faria os usuários atuais
 * perderem o progresso local". O dono confirmou que **em 07/09/2026 ninguém
 * tinha usado o app em produção** — não havia usuário atual. Desde 20/10/2026
 * há usuários reais (teste fechado na Play) — ver CLAUDE.md › Compatibilidade.
 *
 * A migração abaixo (`migrateLegacyStorageKeys`) deixou de ser opcional: agora
 * é OBRIGATÓRIA, porque há saves reais em aparelhos de terceiros, além do do
 * dono. O custo de errar isso é o progresso deles. Ela roda uma vez, copia o
 * que achar e não apaga nada.
 */
import { readLocal, writeLocal } from './safeStorage';

export const STORAGE_KEYS = {
  /** Pré-download do onboarding: `{b: carimbo do build, m: 'essencial'|'tudo'}` (aparelho). Ver `utils/prefetchOnboarding.ts`. */
  PREFETCH_ONBOARDING: 'soulmon-prefetch-onboarding',
  /** Pré-download (aparelho): 'tudo' força baixar tudo em qualquer rede. Ver `definirPrefetchTudo`. */
  PREFETCH_MODO: 'soulmon-prefetch-modo',
  /** Pedido de avaliação na Play (aparelho): `{accepted?:true,lastAskedAt?:ms}`. Ver `utils/playReview.ts`. */
  PLAY_REVIEW: 'soulmon-play-review',
  /** Catálogo remoto (aparelho, D-48): o último manifesto VÁLIDO de cada fonte, já filtrado. Ver `utils/catalogoRemoto.ts`. */
  CATALOGO_REMOTO: 'soulmon-catalogo-remoto',
  CATALOGO_REMOTO_MOLDURAS: 'soulmon-catalogo-remoto-molduras',
  /** D-17 (aparelho): compras de Créditos confirmadas cujo pop-up ainda não levou OK `{[chave]: créditos}`; cartas locais do aviso. Ver `utils/avisoCompra.ts`. */
  COMPRA_SEM_OK: 'soulmon-compra-sem-ok',
  /** D-31 (aparelho): Soul Link confirmado e o pop-up fechou sem toque; o ritual do oráculo roda 1x na próxima abertura. Ver `utils/avisoCompra.ts`. */
  RITUAL_PENDENTE: 'soulmon-ritual-pendente',
  CARTAS_LOCAIS: 'soulmon-cartas-locais',
  GAME_STATE: 'soulmon_state_v1',
  /** WP0.10 — dia do último dia ruim, para fechar `after_bad_day` NO APARELHO.
   *  Esta chave nunca é enviada: o que sai é uma FAIXA de distância, e é por
   *  isso que ela mora aqui em vez de virar um campo de telemetria. */
  LAST_BAD_DAY: 'soulmon-last-bad-day',
  AI_SETTINGS: 'soulmon-ai-settings',
  THEME: 'soulmon-theme',
  /** Pele da interface: 'arte' (padrão) | 'minimal'. Ver `utils/uiSkin.ts`. */
  UI_SKIN: 'soulmon-ui-skin',
  LANGUAGE: 'soulmon-language',
  /** Idioma extra escolhido (código de `utils/idiomas.ts`); vazio = PT/EN de `LANGUAGE`. */
  LANGUAGE_EXTRA: 'soulmon-language-extra',
  ONBOARDING_COMPLETE: 'soulmon-onboarding-complete',
  USER_NAME: 'soulmon-user-name',
  EGG_TYPE: 'soulmon-egg-type',
  FIRST_TASK_POPUP_SHOWN: 'soulmon-first-task-popup-shown',
  NOTIFICATIONS_ENABLED: 'soulmon-notifications-enabled',
  /** O pedido de permissão da PRIMEIRA abertura já foi feito (uma vez só). */
  NOTIFICATION_FIRST_OPEN_ASKED: 'soulmon-notification-first-open-asked',
  PWA_INSTALL_DISMISSED: 'soulmon-pwa-install-dismissed',
  NOTIFICATION_PROMPT_DISMISSED: 'soulmon-notification-prompt-dismissed',
  /** WP1.5 — QUANDO o primeiro convite foi dispensado (epoch ms). A chave
   *  acima é booleana e continua sendo escrita; esta existe porque o segundo
   *  convite precisa das 24h. Ausente com a booleana ligada = dispensou antes
   *  desta versão, e aí a espera já passou (é a leitura segura). */
  NOTIFICATION_PROMPT_DISMISSED_AT: 'soulmon-notification-prompt-dismissed-at',
  /** WP1.5 — o SEGUNDO convite foi dispensado. Não existe terceiro. */
  NOTIFICATION_PRIMING_DISMISSED: 'soulmon-notification-priming-dismissed',
  SCHEDULED_NOTIFICATIONS: 'soulmon-scheduled-notifications',
  DAILY_NOTIFICATION_CHECK: 'soulmon-daily-notification-check',
  SAVE_ID: 'soulmon-save-id',
  /**
   * ADR-004 — revisão do save na nuvem vista por este aparelho: `{"saveId":string,"r":number}`.
   * Fora do GameState; dono `cloudSave.ts` (`utils/saveRevision.ts`). NÃO sobrevive ao
   * logout (é da conta, como SAVE_ID): fica fora da allowlist de `sessionReset`.
   */
  SAVE_REVISION: 'soulmon-save-revision-v1',
  /** Mensagem do portão depois de um 410 `account-deleted` (cloudSave.ts › reagirContaExcluida). Lida e apagada uma vez. */
  ACCOUNT_DELETED_NOTICE: 'soulmon-account-deleted-notice',
  USER_EMAIL: 'soulmon-user-email',
  /** Última vez que o app pediu o e-mail para proteger o progresso (epoch ms). */
  PROTECT_PROMPT_AT: 'soulmon-protect-prompt-at',
  IS_SLEEPING: 'soulmon-is-sleeping',
  /**
   * ⚠️ LEGADO — os tetos de cuidado NÃO moram mais aqui.
   *
   * Contador por APARELHO dava 12 comidas/hora e 2 corações/dia ao mesmo
   * jogador que usa PWA e APK. Hoje eles vivem no SAVE (`careCaps`, em
   * `utils/careCaps.ts`), e estas duas chaves existem apenas para a MIGRAÇÃO:
   * são lidas uma vez no load e apagadas em seguida. **Nada escreve nelas.**
   */
  FOOD_FEED_TIMES: 'soulmon-food-feed-times',
  RUB_HEAL_DAY: 'soulmon-rub-heal-day',
  DAILY_REPORT_SHOWN: 'soulmon-daily-report-shown',
  /** Recap da evolução (REGISTRO §190): snapshot JSON `{date,before,after}` do dia em que o modal da barra foi mostrado; é também o "visto". */
  EVO_RECAP_SNAPSHOT: 'soulmon-evo-recap-v1',
  /** Balão de aviso acionável já mostrado hoje: `<dia>|<chave>,<chave>` (REGISTRO §56). */
  NOTICE_TOAST_SEEN: 'soulmon-notice-toast-seen',
  /** Convite da Lilia para colher já mostrado hoje: `<saveId>|<dia do jogador>` (D-137). */
  GROVE_COLHEITA_CONVITE: 'soulmon-grove-colheita-convite',
  /** Balões de UMA vez na vida já mostrados (`termos`), `<chave>,<chave>` (REGISTRO §56). */
  NOTICE_TOAST_ONCE: 'soulmon-notice-toast-once',
  RUB_HINT_SHOWN: 'soulmon-rub-hint-shown',
  AUTO_SLEEP_ENABLED: 'soulmon-auto-sleep-enabled',
  AUTO_SLEEP_START: 'soulmon-auto-sleep-start',
  AUTO_SLEEP_END: 'soulmon-auto-sleep-end',
  DUNGEON_DIFFICULTY: 'soulmon-dungeon-difficulty',
  DUNGEON_BEST: 'soulmon-dungeon-best',
  DUNGEON_REACHED: 'soulmon-dungeon-reached',
  DUNGEON_HEART_DROPS: 'soulmon-dungeon-heart-drops',
  /** Últimos buffs do clã vistos (`utils/guildBuffs.ts`): só para o efeito local valer fora da folha da Guilda. Vence sozinho (`ate`). */
  CLAN_BUFFS: 'soulmon-clan-buffs',
  /** Velocidade da cena de combate da masmorra (1/2/3), preferência do aparelho (REGISTRO §36). */
  DUNGEON_SPEED: 'soulmon-dungeon-speed',
  /** Beta-2 (2.2): o que a pessoa abriu/recolheu na lista do dia (JSON `Record<string, boolean>`, chave `id|d`/`id|p`). Preferência de tela do aparelho — não é progresso e não vai para a nuvem. */
  RITUAL_OPEN: 'soulmon-ritual-open',
  /** Melhor pontuação do Elemental Fusion (Salão de Jogos), no aparelho como o recorde da Corrida. */
  MATCH3_BEST: 'soulmon-match3-best',
  DINO_BEST: 'soulmon-dino-best',
  /** Melhor pontuação do Soul Barrage (Salão de Jogos), no aparelho. */
  BARRAGE_BEST: 'soulmon-barrage-best',
  /** Recorde local do modo Avançado da Chuva de Almas (o Comum segue em `BARRAGE_BEST`). */
  BARRAGE_BEST_2: 'soulmon-barrage-best-2',
  /** H17 (01/10/2026) — ids de jogador/criatura que a pessoa já abriu na
   *  Biblioteca do Hall (JSON `string[]`). Só decide o que a lista mostra sem
   *  busca; não é progresso, não pontua e não vai para a nuvem. */
  LIBRARY_SEEN: 'soulmon-library-seen',
  /** Faixa de evoluções: `at` (relógio do servidor) do último aviso do feed já mostrado neste aparelho. */
  EVO_SEEN_AT: 'soulmon-evo-seen-at',
  /** 31/10/2026 — formas já vistas de cada Soulmon de outro jogador (`{ [id]: SeenForm[] }`, ≤ 8 por criatura). Só no aparelho, como `LIBRARY_SEEN`. Dono: `utils/libraryForms.ts`. */
  LIBRARY_FORMS: 'soulmon-library-forms',
  /** Dia (ISO do jogador) em que o bônus do Picross do dia já foi pago neste aparelho. */
  PICROSS_DAILY_PAID: 'soulmon-picross-daily-paid',
  /** Desenhos do Picross cuja BASE já foi paga hoje: `{ day, ids }` (QA L04-02; repetir o mesmo desenho no mesmo dia não paga de novo). */
  PICROSS_BASE_PAID: 'soulmon-picross-base-paid',
  SOUND_MUTED: 'soulmon-sound-muted',
  /** Volume por categoria (`utils/loudness.ts`), 0..1, JSON. Chave NOVA — a
   *  proibição #20 vale: `SOUND_MUTED` não é renomeada, só se ACRESCENTA. */
  SOUND_CATEGORY_VOLUMES: 'soulmon-sound-category-volumes',
  /** Estado da TRILHA, e ele é SEPARADO do mudo global — decisão S2
   *  (08/09/2026, `docs/REGISTRO-DE-DECISOES.md` §6.1). Motivo mecânico: o som
   *  do app NASCE LIGADO, porque `isMuted()` lê `readFlag`, que devolve `false`
   *  sem a chave. Isso é coerente para SFX (que só saem por gesto) e
   *  INCOMPATÍVEL com trilha, que é contínua — pendurar a trilha no `mute`
   *  global a faria nascer tocando, ou seja, autoplay, que a D11 veta.
   *  Atualização de 19/10/2026 (decisão do dono, REGISTRO §102): o interruptor
   *  "Música de combate" NASCE LIGADO. A chave NÃO mudou (não renomear, #20): o
   *  LEITOR (`trilhaLigada`) passou a usar `readFlagOr(..., true)`, então sem a
   *  chave vale LIGADO e só `'false'` explícito desliga. O autoplay segue vetado
   *  (D11): ligado é preferência, o som só sai depois de um gesto. */
  SOUND_TRACK_ENABLED: 'soulmon-sound-track-enabled',  // LEGADA (§129): só lida pela migração §129, não use
  /** Versão do esquema das preferências de som (REGISTRO §127). Ausente = aparelho anterior ao §102, em que
   *  `SOUND_TRACK_ENABLED='false'` podia ser herança da era "nasce desligada" e não escolha do jogador. `'1'` = a
   *  migração já rodou: um 'false' gravado DEPOIS dela é escolha explícita e vale. */
  SOUND_PREFS_VERSION: 'soulmon-sound-prefs-version',  // LEGADA (§129): só lida pela migração §129, não use
  /** A música-TEMA ("Stone Hall Decay"), decisão do dono de 07/10/2026 — revoga o
   *  "nasce desligada" (S2) SÓ para ela. Polaridade como a do mudo: a chave guarda
   *  DESLIGADA, então `readFlag` sem a chave devolve `false` e o tema nasce LIGADO.
   *  Ele continua só começando por gesto (D11): ligado ≠ tocando. */
  SOUND_THEME_OFF: 'soulmon-sound-theme-off',  // LEGADA (§129): só lida pela migração §129, não use
  /** A ÚNICA preferência de MÚSICA (REGISTRO §129, 19/10/2026): tema da Home + combate + Pesadelo. Polaridade OFF: ausente =
   *  LIGADA (`readFlag`). Dono: `audioBus.musicaLigada()`. Ligada ≠ tocando (D11: só depois de gesto). */
  SOUND_MUSIC_OFF: 'soulmon-sound-music-off',
  /** Marca da migração §129 (`'1'` = já rodou; as três chaves legadas foram removidas). */
  SOUND_MUSIC_VERSION: 'soulmon-sound-music-version',
  /** Volume mestre dos EFEITOS e da MÚSICA (0..1, ausente = 1). Só o modal de som da versão desktop grava (06/12/2026).
   *  Dono: `audioBus.volumeEfeitos()` / `volumeMusica()`. */
  SOUND_SFX_VOLUME: 'soulmon-sound-sfx-volume',
  SOUND_MUSIC_VOLUME: 'soulmon-sound-music-volume',
  FCM_TOKEN: 'soulmon-fcm-token',
  LAST_CLOUD_SYNC: 'soulmon-last-cloud-sync',
  /** '1' = há mudança do jogo que a nuvem ainda não confirmou. Escrita a cada mutação, apagada quando o
   *  servidor responde ok. É o que o logout lê para decidir se tenta sincronizar antes de apagar
   *  (`utils/sessionReset.ts`). Persistida de propósito: sobrevive a fechar o app offline. */
  SYNC_PENDING: 'soulmon-sync-pending',
  ORACLE_FORM: 'soulmon-oracle-form',
  /** WP1.7 — rascunho do ritual do Oráculo (`utils/oracleDraft.ts`): fechar o
   *  app no item 15 de 20 não perde as respostas. Apagado na geração, no
   *  `finish()` e no muro de idade. Nunca guarda e-mail, consentimento, idade
   *  do demo nem o resultado. */
  ORACLE_DRAFT: 'soulmon-oracle-draft',
  /** Rascunho do trecho ANTES da escolha gratis/completo — ver utils/gateDraft.ts. */
  GATE_DRAFT: 'soulmon-gate-draft',
  // Soulmon: perfil da alma gerado no onboarding (input + seed p/ regenerar)
  SOULMON_PROFILE: 'soulmon-profile',
  // ⚰️ APOSENTADA em 26/08/2026 — `soulmon-demo-tasks-created-today`
  //
  // Era o contador do cap DIÁRIO de criação no demo. O regime diário morreu: o
  // teto passou a ser TOTAL (6 ativas, `DEMO_ACTIVITY_TOTAL_CAP`), aparado na
  // leitura, e o contador não tem mais função nenhuma.
  //
  // A declaração sai, mas **o valor continua no `localStorage` de quem já usou
  // o app** — apagar a constante não apaga o dado do aparelho. Fica registrado
  // aqui para ninguém reaproveitar esse nome de chave para outra coisa e herdar
  // um número velho como se fosse novo. É órfão inofensivo: nada o lê.
  // Segundo onboarding: tutorial do jogo + criação obrigatória da 1ª tarefa
  TUTORIAL_COMPLETE: 'soulmon-tutorial-complete',
  /** ONBOARDING_VELADO: a introdução cinematográfica pré-login já tocou. */
  INTRO_CINEMATICA_VISTA: 'soulmon-intro-cinematica-vista',
  /** Opening para todos (01/12/2026): já tocou neste aparelho depois desta versão (espelho por conta: `coachSeen` 'abertura:geral'). */
  ABERTURA_GERAL_VISTA: 'soulmon-abertura-geral-vista',
  /** ONBOARDING_VELADO: a sequência narrativa (puzzle/tarefa/alimentar/duelo) já foi vista. */
  ONBOARDING_VELADO_VISTO: 'soulmon-onboarding-velado-visto',
  /** INÍCIO BB (17/11/2026): o nascimento ainda espera o BB e o chocar em tela cheia. JSON `{ pago, prompts? }`; some depois de chocar
   *  (`utils/inicioBB.ts`). Por aparelho de propósito: sem campo novo no save; outro aparelho só vê o BB já pronto. */
  BB_NASCIMENTO: 'soulmon-bb-nascimento',
  /** §P5-BB-DEMORA: até quando o aviso "está demorando" fica quieto depois de "esperar" (ms epoch). */
  BB_ESPERA_ATE: 'soulmon-bb-espera-ate',
  /** INÍCIO BB: o convite "para evoluir agora, assine" já abriu sozinho uma vez neste aparelho (rookie → champion, D8). */
  PAYWALL_CHAMPION_VISTO: 'soulmon-paywall-champion-visto',
  /** Até quando o botão "Gerar personagem" (Configurações › Sua conta) fica em espera (ms epoch). */
  GENERATE_CHARACTER_UNTIL: 'soulmon-generate-character-until',
  /** Quantos dos usos do botão "Gerar Soulmon" (teste fechado, `utils/generateCharacterUses.ts`) já foram gastos neste aparelho. */
  GENERATE_CHARACTER_USES: 'soulmon-generate-character-uses',
  /** O tour do corvo (`utils/welcomeTour.ts`): visto ou pulado, uma vez por aparelho. */
  WELCOME_TOUR_SHOWN: 'soulmon-welcome-tour-shown',
  // Login por link de e-mail: o Firebase exige reconfirmar o e-mail ao
  // completar o login, então ele fica guardado entre o envio e o retorno.
  PENDING_LOGIN_EMAIL: 'soulmon-pending-login-email',
  /** ISO de quando o pet foi dormir — a "outra ponta" da noite, lida ao acordar
   *  para `recordNight` gravar deitar E acordar (utils/restWindow.ts). */
  SLEEP_STARTED_AT: 'soulmon-sleep-started-at',
  /** D-23: ISO de quando o app foi aberto no período do lembrete de deitar (a noite "armada").
   *  De manhã, `decideArmedNight` (utils/restWindow.ts) grava a noite e a limpa. */
  NIGHT_ARMED_AT: 'soulmon-night-armed-at',
  /** §189: ISO da última vez que o app esteve ativo (carimbado a cada minuto); `decideMissedWindowNight` o lê. */
  LAST_ACTIVE_AT: 'soulmon-last-active-at',
  /** Ledger dos pushes de EVENTO do dia (fome, energia cheia, cocô, progresso): o que já saiu hoje,
   *  para nunca repetir no mesmo dia e para o teto de 4 contar o que já foi (utils/petPushEvents.ts). */
  PUSH_EVENT_LEDGER: 'soulmon-push-event-ledger',
  /** Lembrete de deitar (30 min antes da janela). Padrão LIGADO: só um 'false' gravado desliga. */
  SLEEP_REMINDER_ENABLED: 'soulmon-sleep-reminder-enabled',
  /** dayKey da última manhã em que o sonho já foi mostrado. Um por manhã: o
   *  feedback de sono é SÓ de manhã e SÓ uma vez (ortossonia é ansiedade). */
  MORNING_DREAM_SHOWN: 'soulmon-morning-dream-shown',
  /** Dia do JOGADOR em que o Soulmon foi ACORDADO pela última vez neste aparelho (19/10/2026, REGISTRO §110). Apresentação
   *  pura: sem esta marca de HOJE, a Home mostra o pet dormindo à espera do gesto de acordar; não é o sono real
   *  (`IS_SLEEPING`), não toca dreno, cocô nem janela de descanso (`utils/dayWake.ts`). */
  DAY_WOKE: 'soulmon-day-woke',
  /** G8 (01/10/2026): o modal de sono automático + janela de descanso já
   *  apareceu (uma vez só, na 1ª abertura do 2º dia — `utils/restSetup.ts`). */
  REST_SETUP_SHOWN: 'soulmon-rest-setup-shown',
  /** Dia da primeira abertura neste aparelho — fallback do convite do sono em save sem `bornAt`. */
  REST_SETUP_FIRST_OPEN: 'soulmon-rest-setup-first-open',
  /** `marcaAvisoTermos(...)` da última atualização de Termos/Privacidade que a
   *  pessoa dispensou com "Ok" (utils/termsNotice.ts, decisão #24). Fica no
   *  aparelho, não no save: é um aviso lido, não um consentimento. */
  TERMS_NOTICE_SEEN: 'soulmon-terms-notice-seen',
  /** `marcaAvisoTermos(...)` da versão cuja PRIMEIRA exibição já aconteceu
   *  (QA rodada 2, design A3): na primeira vez o banner entra em posição 1
   *  da fila de avisos; depois volta a ser o último. Aparelho, não save. */
  TERMS_NOTICE_SHOWN: 'soulmon-terms-notice-shown',
  /** GUILDA (`PLANO-GUILDA.md` §10.7) — o que ESTE aparelho já viu do Bosque: o
   *  último estágio reconhecido, as datas em que cada marco apareceu e o marco
   *  ainda por celebrar. Estado de UI, nunca de jogo (nada disto vai ao save;
   *  o ponteiro autoritativo da guilda é do servidor). Dono: `utils/groveLocal.ts`. */
  GUILD_LAST_STAGE: 'soulmon-guild-last-stage',
  /** GUILDA, a TERCEIRA e última chave de conveniência (decisão do dono, B2): os RECIBOS
   *  (`claimed.receipt`, opacos) dos resgates da Feira que ESTE aparelho já creditou. O recibo é
   *  determinístico por (conta, semana) e o KV é eventualmente consistente entre regiões — duas
   *  respostas 200 são possíveis, e é esta lista que impede o segundo crédito de Emblemas.
   *  Só recibos (nada de nome, guilda ou quantia). Dono: `utils/guildClaimLocal.ts`. */
  GUILD_CLAIMED: 'soulmon-guild-claimed',
  /** Caixa de cartas (§246): os `mid` das cartas novas que o Papus JÁ anunciou neste aparelho (CSV, até 50). Só o aviso da fila; o resto mora no servidor. */
  MAIL_ANNOUNCED: 'soulmon-mail-announced',
  /** Feira do Chefe: o último evento da volta que a fila JÁ mostrou (`<k>:<kind>:<dia>`), gravado ao MOSTRAR. */
  FEIRA_EVENTO_VISTO: 'soulmon-feira-evento-visto',
  /** Feira (04/11/2026): o desafio que a volta da Missão trouxe HOJE (`{ day, k, done }`). Só do aparelho, nunca no
   *  save — inimigo de um dia anterior não cumprido "escapou". Dono: `utils/feiraDesafio.ts`. */
  FEIRA_DESAFIO: 'soulmon-feira-desafio',
  FEIRA_VOLTA: 'soulmon-feira-volta',
  /** OFICINA DO FOCO (04/10/2026) — o timer em curso (modo, fase, `endAt` em timestamp). Só do
   *  aparelho, nunca no save. Dono: `utils/focoTimer.ts`. */
  FOCO_TIMER: 'soulmon-foco-timer',
  /** OFICINA DO FOCO — os "foquei" dos últimos dias, por dia (contagem + minutos). Sem total
   *  público, sem sequência. Aparelho, não save. Dono: `utils/focoTimer.ts`. */
  FOCO_SESSIONS: 'soulmon-foco-sessions',
  /** Histórico mínimo de sessões da Oficina; permanece apenas neste aparelho. */
  FOCO_WORKSHOPS: 'soulmon-foco-workshops',
  /** Planejamento único ativo da Oficina do Foco; local ao aparelho, sem XP ou envio ao save. */
  FOCO_WORKSHOP_PLAN: 'soulmon-foco-workshop-plan',
  /** Rascunho do planejamento da sessão: sobrevive a fechar a folha e a recarregar. */
  FOCO_PLAN_DRAFT: 'soulmon-foco-plan-draft',
  /** Chaves da sessão em preparo no quadro da Oficina (§247). */
  FOCO_JOURNEY_KEYS: 'soulmon-foco-journey-keys',
  /** Ritmo e cenário escolhidos por último no quadro da Oficina (§247). */
  FOCO_JOURNEY_PREFS: 'soulmon-foco-journey-prefs',
  /** A SESSÃO em andamento (§300): tarefa escolhida, o que o Soulmon achou e quantos focos já fecharam. Aparelho, não save. Dono: `utils/focusSession.ts`. */
  FOCO_SESSION: 'soulmon-foco-session',
  /** Antislop P6 (§378): `opId` dos gestos de Créditos (pacote de Bits, essência, reroll) cuja resposta o servidor ainda não
   *  CONFIRMOU, por conta + operação + item, com a hora em que nasceu. Reusado no toque seguinte para não debitar duas vezes.
   *  Fora do save de propósito (não é dado do jogador); some no logout (é da conta). Dono: `utils/pendingOpId.ts`. */
  PENDING_OP_IDS: 'soulmon-pending-op-ids',
  /** O DESCANSO em curso (§301): quando começou (timestamp), ritmo, cenário e o que o baú deu. Timestamps, não timers: o tempo segue com o app fechado. Aparelho. Dono: `utils/focusRest.ts`. */
  FOCO_REST: 'soulmon-foco-rest',
  /** Preferência da OFICINA DO FOCO: vibração curta ao fim. LIGADA por padrão (decisão do dono,
   *  04/10/2026): só `'false'` desliga. Interruptor em Configurações › Seus dados. */
  FOCO_VIBRATE: 'soulmon-foco-vibrate',
  /** Filtro de tela anos 90 (CRT) no fundo da Home (27/12/2026). Aparelho; só `'true'` liga. Dono: `utils/fundoCrt.ts`. */
  FUNDO_CRT: 'soulmon-fundo-crt',
  /** CHAMA (trataka, 04/11/2026): o último dia (`AAAA-MM-DD`) em que a sessão concluída pagou os Bits fixos. Aparelho. Dono: `components/refugio/ChamaGame.tsx`. */
  CHAMA_PAGO: 'soulmon-chama-pago',
  /** CHAMA: o aviso de segurança da 1ª vez já foi visto (`'1'`). Aparelho. */
  CHAMA_AVISO: 'soulmon-chama-aviso',
  /** CADERNO — chave LEGADA (04/10/2026, 1ª versão: só no aparelho). O Caderno agora mora em
   *  `GameState.caderno` (save na nuvem do titular); esta chave só é LIDA para migrar as
   *  anotações antigas para o save uma vez e é apagada em seguida. Dono: `utils/cadernoLocal.ts`. */
  CADERNO: 'soulmon-caderno',
  /** NPC que JÁ FALOU neste aparelho (rodada 7 · J2, 04/10/2026): a lista de `area:lote` cujo balão
   *  já digitou a fala uma vez — dali em diante a fala aparece inteira. Conveniência por aparelho,
   *  fora do save. Dono: `components/nav/NpcSpeech.tsx`. */
  NPC_FALA_VISTA: 'soulmon-npc-fala-vista',
  /** §333 (13/11/2026) — quando cada BALÃO DE DICA do Soulmon apareceu neste aparelho (`{relaxar?:ms,fome?:ms,cochilo?:ms,lilia?:ms}`),
   *  para o cooldown por tipo. Conveniência de UI, fora do save; o logout apaga. Dono: `hooks/useBalaoDica.ts`. */
  BALAO_DICAS_VISTAS: 'soulmon-balao-dicas-vistas',
  /** §383 (14/11/2026) — quantas vezes cada BALÃO DOURADO de evento sumiu sem toque HOJE neste aparelho
   *  (`{'balaoDourado:<tipo>:<dia>': n}`); no 2º, o App grava o `dispensar` do save. Fora do save; o logout apaga.
   *  Congelada: nunca renomear. Dono: `utils/balaoDourado.ts` (`registrarIgnorado`). */
  BALAO_DOURADO_IGNORADOS: 'soulmon-balao-dourado-ignorados',
  /** 18/11/2026 — widget grande da Home: os últimos ~200 `eid` da fila do widget que este aparelho já APLICOU
   *  (`string[]`). A fila é nativa e deste aparelho, então o registro também é; o pagamento já é idempotente pela
   *  tarefa sair da lista, isto só cobre reabrir no meio do `ack`. Congelada: nunca renomear. Dono: `utils/widgetEvents.ts`. */
  WIDGET_EVENTS_APPLIED: 'soulmon-widget-events-applied',
  /** L08-01 (20/10/2026) — QUARENTENA do save local que NÃO virou estado (JSON truncado, array/string, `hydrateSave`
   *  lançou, ou o local ficou atrás por cota cheia). Guarda `{formato, salvoEm, saveId, motivo, cru, cortado?}`
   *  ANTES de qualquer sobrescrita. SOBREVIVE ao logout (rastro forense, como `CONFLICT_BACKUP`). Dono: `saveQuarantine.ts`. */
  SAVE_QUARANTINE: 'soulmon-save-quarantine-v1',
  /** L08-02 (20/10/2026) — `writeLocal(GAME_STATE)` falhou (cota): o local ficou ATRÁS da nuvem. No boot seguinte
   *  vale "carga degradada": lê a nuvem antes de postar. É da CONTA: o logout apaga. Dono: `GameStateContext`. */
  LOCAL_STALE: 'soulmon-local-stale-v1',
  /** L08-03 (20/10/2026) — ANEL de até 3 cópias de segurança `{formato:'soulmon-backup-ring-v1', copias:[{saveId,salvoEm,motivo,state}]}`:
   *  recebe as cópias de logout e a que iria ser sobrescrita em `CONFLICT_BACKUP`. SOBREVIVE ao logout. Dono: `backupRing.ts`. */
  BACKUP_RING: 'soulmon-backup-ring-v1',
  /** L03-01 (21/10/2026) — gids dos presentes de amigos JÁ CREDITADOS neste aparelho (lista JSON, teto 200, FIFO).
   *  Impede recrédito quando o ack ao servidor se perde. É da CONTA: o logout apaga. Dono: `community.ts` (`resgatarPresentes`). */
  GIFTS_CREDITED: 'soulmon-gifts-credited-v1',
  /** `'1'` = a poção da pesquisa da Vesca espera um save ok na nuvem para o `survey-ack`. Dono: `surveyAck.ts`. */
  SURVEY_ACK_PENDENTE: 'soulmon-survey-ack-v1',
  /** Dados da leitura do rookie grátis que falhou de vez, com prazo de 7 dias. É da CONTA: o logout apaga. Dono: `rookiePendente.ts`. */
  ROOKIE_PENDENTE: 'soulmon-rookie-pendente-v1',
  /** Drive em accordion (Biblioteca): ids dos níveis FECHADOS, JSON string[]. */
  DRIVE_ACORDEAO_FECHADOS: 'soulmon-drive-fechados-v1',
} as const;

/**
 * Chaves da RECONCILIAÇÃO de `saveId` (`utils/cloudSave.ts`, B-R1).
 *
 * Moram numa tabela própria, e não dentro de `STORAGE_KEYS`, porque não são
 * preferência nem estado de jogo: são o rastro forense de UMA migração de
 * identidade. Nada as lê no caminho normal do app — elas existem para quando
 * alguém precisar desfazer à mão o que a reconciliação fez.
 *
 * ⚠️ **O VALOR de cada string é contrato com o aparelho do jogador.** Quem já
 * reconciliou tem estas duas chaves gravadas no `localStorage` dele.
 * `CONFLICT_BACKUP` guarda a cópia do progresso local descartado quando a nuvem
 * ganhou o conflito — renomeá-la não apaga o backup, torna-o inalcançável para
 * sempre, e sem erro nenhum para avisar. `storageKeys.reconcile.test.ts` trava
 * os dois valores como literais.
 */
export const RECONCILE_KEYS = {
  /** Id que o aparelho usava antes da re-derivação. Só diagnóstico. */
  PREVIOUS_SAVE_ID: 'soulmon-previous-save-id',
  /** Cópia do estado local descartado quando a nuvem ganhou o conflito. */
  CONFLICT_BACKUP: 'soulmon-reconcile-backup',
} as const;

/**
 * Copia o que sobrou das chaves `digiapp-*` para os nomes novos. UMA vez.
 *
 * Roda no boot, antes de qualquer leitura de estado. Três decisões, e as três
 * são sobre não destruir nada:
 *
 *  · **copia, não move.** O valor antigo fica no `localStorage`. Se esta
 *    migração tiver um defeito, o dado original continua lá para recuperar à
 *    mão — e localStorage sobrando não custa nada perto de um save perdido.
 *  · **nunca sobrescreve.** Se a chave nova já tem valor, ela ganha: a nova é
 *    a que o app vem escrevendo desde a atualização, e a antiga é passado.
 *  · **falha em silêncio.** `localStorage` lança em aba privada, com storage
 *    bloqueado e em alguns modos estritos. Uma migração que derruba o boot é
 *    infinitamente pior que uma migração que não acontece.
 *
 * ⚠️ Ela é temporária por natureza — existe só pelo save do dono, que é o
 * único que pode existir. Pode ser apagada assim que ele confirmar que abriu o
 * app depois desta versão.
 */
export function migrateLegacyStorageKeys(): void {
  const antiga = (nova: string) =>
    nova.startsWith('soulmon_state_') ? 'digiapp_state_v3' : nova.replace(/^soulmon-/, 'digiapp-');

  // Passa por `safeStorage` e não por `localStorage` cru: há guard exigindo
  // isso (`nenhum arquivo de src/ chama localStorage direto`), e ele está
  // certo — o wrapper já traz o try/catch e o aviso de storage degradado, que
  // é exatamente o que uma migração de boot não pode fazer errado.
  const alvos = [...Object.values(STORAGE_KEYS), ...Object.values(RECONCILE_KEYS)];
  for (const chave of alvos) {
    const origem = antiga(chave);
    if (origem === chave) continue;                  // já nasceu `soulmon-*`
    if (readLocal(chave) !== null) continue;         // a nova manda
    const valor = readLocal(origem);
    // `silent`: uma migração que não coube no storage não é notícia para o
    // usuário — ele não pediu nada e não há o que ele possa fazer.
    if (valor !== null) writeLocal(chave, valor, { silent: true });
  }
}
