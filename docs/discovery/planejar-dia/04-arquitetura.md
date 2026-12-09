# 04 · Arquitetura: Planejar o dia (agenda do dia)

Autor: alpha-architect · 06/12/2026 · base: `00-demanda.md` (D-01..D-12). Viabilidade lida no código real da worktree `planejar-dia`; nada de código foi editado.

## 0. O que já existe (e muda o custo)

| Peça | Onde | Consequência |
|---|---|---|
| `GameState.dayPlan` ("Reafirmar o dia", §66) | `src/utils/dayPlan.ts`, `GameStateContext.tsx:686`, servidor `functions/api/_dayPlan.js` + `save.js:609` | **Colisão de nome.** O nome `dayPlan` já é outra coisa (ids marcados para hoje). O novo dado NÃO pode usar `dayPlan`. Proposta: `agenda`. |
| Padrão de migração tolerante | `cadernoSave.ts` `normalizeEntries` (descarta lixo, nunca lança, teto, dedupe por id) + `GameStateContext.tsx:1861` (`normalizeEntries(loadedState.caderno)`) + espelho no servidor (`_dayPlan.js`, teste `dayPlan.parity.test.js`) | Copiar o padrão: campo opcional, leitura `?? []`, sanitizador cliente + espelho servidor + teste de paridade. Save antigo = campo ausente = agenda vazia. Zero migração destrutiva. |
| Alarme local nativo próprio | `src/plugins/SoulmonAlarmPlugin.ts` + `android/.../plugins/SoulmonAlarmPlugin.kt` (`scheduleExactAlarm` com `setExactAndAllowWhileIdle`, fallback inexato, `canScheduleExactAlarms`, `cancelAlarm`, persistência em prefs), `AlarmReceiver.kt`, `BootReceiver.kt` (re-agenda no boot/update) | **Não instalar `@capacitor/local-notifications`.** O app já tem tudo; Manifest já declara `POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM`, `RECEIVE_BOOT_COMPLETED`. |
| Caderno formato `plano` (PR #1563) | `cadernoSave.ts` | Texto livre de 3 prioridades; continua existindo, não é o modelo da agenda. |
| Login Google | `src/utils/auth.ts:230` `signInWithGoogle({ skipNativeAuth: true })`, sem escopos extras | Hoje só identidade. Calendário exige escopo novo (ver §3). |

## 1. Modelo de dados

Novo campo opcional `GameState.agenda?: AgendaState`, dono `src/utils/agendaSave.ts` (puro, como `cadernoSave.ts`).

```ts
type HHMM = string;                 // "07:00", grade de 15 min
interface AgendaItem {
  id: string;                       // [a-z0-9-]{1,40}
  name: string;                     // <= 80
  category: CategoryId;             // as categorias já existentes (src/types/categories.ts)
  start: HHMM; end: HHMM;           // end > start; sem cruzar meia-noite na v1
  repeat: 'once' | number[];        // 'once' => vale só em `day`; array = dias da semana 0..6
  day?: string;                     // YYYY-MM-DD, obrigatório se 'once' (dia do jogador, playerDay.ts)
  notify: boolean;
  gcalEventId?: string;             // só se espelhado na agenda externa
  createdAt: number;
}
interface AgendaState {
  items: AgendaItem[];              // teto 100
  skips: { id: string; day: string }[];            // exceção do dia: "hoje não" numa recorrente (teto 200, poda > 14 dias)
  overrides: { id: string; day: string; start: HHMM; end: HHMM }[]; // ajuste só do dia (D-07 "ajusta")
  confirmedDay?: string;            // D-07: último dia que o jogador confirmou o plano
  done: { id: string; day: string }[];             // check do compromisso POR DIA (dono, 08/12/2026; teto 200; sem pontos; o widget lê)
}
```

- **Fonte da verdade:** `items` + `skips` + `overrides`. **Derivado:** "atividades de hoje" = função pura `agendaDoDia(state, dayKey)` (recorrentes do dia da semana + `once` do dia − skips, aplicando overrides). Nada derivado vai ao save.
- **Sobreposição (D-04):** não é invariante; a grade apenas empilha em colunas (layout lane por interseção). Nada valida conflito.
- **D-08 (não é task):** item da agenda não tem `completed` (o check por dia mora em `done`, 08/12/2026). Não entra em `tasks`/`activities`, não conta na meta do dia, não aparece no `dayPlan` de reafirmação.
- **D-01 (sugerido a todos):** "Planejar o dia" é o *hábito* que dá a recompensa (D-09 = igual a task). Adoção por padrão = semear o hábito no onboarding e, para contas existentes, uma migração única idempotente com marca (`agendaSeeded: true`) — remover o hábito não ressemeia.
- **Migração:** aditiva. Cliente `sanitizeAgenda(loadedState.agenda)` no hydrate; servidor `functions/api/_agenda.js` espelhando tetos/regex em `save.js` (mesmo bloco do `dayPlan`), com teste de paridade. Precisa entrar no `saveCompat.contract.test.ts`, na exportação de dados e na exclusão da conta. **Ponto de não retorno:** nenhum; remover o campo é só ignorá-lo.
- **Sensibilidade:** nomes de compromisso são dado pessoal; tratar como o Caderno (fora de IA/telemetria/perfil público). Sugestão: contrato igual a `cadernoSensivel.contract.test.ts`.

## 2. Notificação local por atividade

- **Mecanismo:** `SoulmonAlarm.scheduleExactAlarm({ id: 'agenda:<itemId>:<day>', atMs })`. Já existe, já cai no inexato sem permissão, já sobrevive a reboot via `BootReceiver`.
- **Estratégia de agendamento:** janela rolante. A cada abertura do app / virada do dia / edição, cancelar e reagendar os avisos de **hoje e amanhã** dos itens com `notify`. Não usar repetição nativa (evita deriva de fuso e exceções). Limite prático: Android não tem teto rígido de alarmes por app, mas uma janela de 48 h mantém < ~50 alarmes.
- **Permissões Android 13+:** `POST_NOTIFICATIONS` (runtime, já pedido pelo fluxo atual de push/alarme). Alarme exato: Android 12–13 `SCHEDULE_EXACT_ALARM` (concedido por padrão até 13, revogável); Android 14+ vem **negado** para apps novos que não são despertador/agenda → pedir pela tela "Alarmes e lembretes" (já há `canScheduleExactAlarms`/fallback). `USE_EXACT_ALARM` não: a Play só aceita para apps de alarme/calendário como função principal (risco de rejeição).
- **Risco:** se o jogador nunca abre o app por 2 dias, o aviso do 3º dia não sai. Aceitável na v1 (BootReceiver re-agenda o que já estava salvo em prefs; para cobrir, o próprio AlarmReceiver poderia reagendar a próxima ocorrência — fase 3).
- **Web/PWA:** o plugin web é no-op. Sem notificação local confiável no navegador (Notification Triggers morreu). Alternativa só se o dono quiser: push do servidor via cron do worker (custo: agenda teria de ser lida no servidor; já está no save). Recomendação: web sem aviso na v1, com texto "avisos só no app Android".

## 3. Google Agenda (D-10)

| Opção | Leitura | Escrita | Custo/prazo | Risco |
|---|---|---|---|---|
| A. Escopo `calendar.events` via Google OAuth, REST no cliente | sim | sim | `calendar.events` é **sensível** (não restrito): verificação OAuth do Google, sem auditoria CASA paga; prazo típico 1–6 semanas, exige política de privacidade, vídeo de demonstração, domínio verificado. Até verificar: tela "app não verificado" e teto de 100 usuários. | `@capacitor-firebase/authentication` aceita `scopes` no `signInWithGoogle`, mas o access token do Google expira em 1 h e o plugin não dá refresh token → re-consentimento/silent sign-in frequente. Incremental scope no Android é frágil. |
| B. Igual A, mas token pelo worker (code flow com refresh token guardado no servidor) | sim | sim | mesma verificação + guardar refresh token (segredo por usuário, criptografar, exclusão de conta) | mais superfície de segurança; precisa do alpha-security |
| C. Android `CalendarContract` (provedor local) via plugin nativo próprio (padrão `SoulmonAlarmPlugin`) | sim (todas as contas sincronizadas no aparelho, inclusive Google) | sim (insere num calendário da conta Google; o próprio Android sincroniza) | sem OAuth, sem verificação, sem servidor. Permissões `READ_CALENDAR`/`WRITE_CALENDAR` (runtime, "perigosas", sem formulário especial na Play) | só Android; web/Steam sem integração. Plugin comunitário existente (`@ebarooni/capacitor-calendar`) cobre, mas um Kotlin próprio de ~150 linhas segue o padrão do repo |

**Recomendação: C** (CalendarContract, plugin nativo próprio). Resolve ler e escrever no Google Agenda do jogador hoje, sem verificação do Google, sem token no servidor, no mesmo padrão de plugin que o time já opera. A/B ficam para quando houver demanda web/Steam medida.

Escrita: criar evento só quando o jogador liga "colocar na minha agenda" no item (não espelhar tudo por padrão); guardar `gcalEventId`; editar/apagar o item atualiza/remove o evento. Recorrente vira evento com `RRULE:FREQ=WEEKLY;BYDAY=..`. Leitura: só os eventos do dia, exibidos na grade como blocos "da agenda" (somente leitura, não entram no save).

## 4. "Feito = ícone de calendário + modal do dia" em `DailyRituals.tsx`

- O hábito "Planejar o dia" já é renderizado como item de lista (linhas ~294–370: `done`, `onToggle`, `onLongPress`). A linha concluída hoje (`completedTasks`/hábito `completedToday`) ganha um slot `trailing` com ícone de calendário quando o id é o do hábito de planejar; tocar abre `AgendaDiaModal` (lista cronológica: passado esmaecido, próximo destacado, "agora" como linha).
- Encaixe mínimo: nova prop opcional `agendaHabitId?: string; onOpenAgendaDia?: () => void` em `DailyRituals` (como `dayPlan?` na linha 155). Sem prop = nada muda (os 7 testes `DailyRituals.*.render.test.tsx` seguem verdes). Toque no ícone precisa `stopPropagation` para não disparar o `onLongPress`/toggle da linha.
- Cuidado: o arquivo tem 668 linhas; o modal mora em componente próprio, não dentro de `DailyRituals`.

## 5. Fases, esforço e riscos

| Fase | Escopo | Esforço |
|---|---|---|
| F1 | `agendaSave.ts` + sanitizador servidor + paridade + hydrate + export/exclusão; grade do dia (D-02..D-04, D-06, D-07) e criação; hábito sugerido (D-01, D-09) | **G** |
| F2 | Ícone + modal do dia em `DailyRituals` (D-11) | **P** |
| F3 | Avisos por atividade via `SoulmonAlarm` (janela 48 h, D-05) | **P/M** |
| F4 | Plugin `CalendarContract` ler/escrever (D-10) + permissões e UI de consentimento | **M** |
| F5 (opcional) | Bônus Oficina/masmorra; aviso na web por push do servidor | fora do escopo |

Riscos: (1) confundir com `dayPlan` existente: nome e textos distintos; (2) fuso/virada: usar `playerDay.ts`, nunca `Date` local solto; (3) Android 14 nega alarme exato: aviso atrasa minutos, comunicar; (4) permissão de calendário recusada: degradar para agenda só interna; (5) save cresce: tetos 100/200; (6) duplicação de eventos na escrita: idempotência por `gcalEventId`.

## 6. ADRs curtos

**ADR-PD-1 · Campo `agenda` novo, não reaproveitar `dayPlan`.** Alternativas: estender `dayPlan` (prós: um campo; contras: semânticas opostas, quebra paridade servidor e testes §66); guardar no Caderno `plano` (contras: texto livre, sem horário). Consequência aceita: mais um sanitizador espelhado. Reverteria: se Reafirmar o dia for aposentado.

**ADR-PD-2 · Avisos pelo `SoulmonAlarm` existente com janela rolante de 48 h.** Alternativas: `@capacitor/local-notifications` (contras: dependência nova duplicando AlarmReceiver, dois canais); repetição nativa (contras: exceções e fuso). Consequência: sem aviso se o app ficar 2+ dias fechado. Reverteria: reclamação/medição de avisos perdidos > 5%.

**ADR-PD-3 · Google Agenda via `CalendarContract` (Android), não OAuth.** Alternativas: A e B da §3 (contras: verificação OAuth 1–6 semanas, token de 1 h sem refresh no plugin, ou refresh token no servidor). Consequência: sem integração na web/Steam. Reverteria: > ~20% dos jogadores ativos fora do Android pedindo integração.

**ADR-PD-4 · Item da agenda não é task.** Sem `completed`, não conta na meta; a recompensa vem do hábito "Planejar o dia". Reverteria: dono decidir pontuar atividade cumprida.

## Dúvidas para o dono

1. Integração com a agenda: (a) **Android via agenda do aparelho, sem login extra [recomendada]**; (b) login Google com permissão de agenda (verificação Google, semanas); (c) sem integração na v1.
2. O que vai para a agenda do jogador: (a) **só itens em que ele liga "pôr na minha agenda" [recomendada]**; (b) tudo que ele cria.
3. Aviso na web/PWA: (a) **sem aviso na web na v1 [recomendada]**; (b) push do servidor (mais custo e dado de agenda lido no servidor).
4. Grade: (a) **faixas de 1 h na tela, ajuste fino de 15 min [recomendada]**; (b) faixas de 30 min.
5. Atividade que cruza meia-noite (ex.: 23h–1h): (a) **não permitida na v1 [recomendada]**; (b) permitida.
