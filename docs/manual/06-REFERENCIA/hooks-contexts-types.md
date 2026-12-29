# Referência — hooks, contexts, types

> **Dono:** doc-redator-referencia · **Data:** 29/12/2026 (delta `c8c639d0..8aba8c29`: exports reconferidos e entradas com comportamento mudado; módulos só com mudança interna não foram relidos, ver linha abaixo); anterior: 09/12/2026 (delta `34c8a1b0..cde933cf`: `GameStateContext.tsx` 2635 linhas/227 campos, `useMailbox` cartas locais, `useDialogA11y` `markInertExceto`, `usePresentationQueue` `skip`, `useSpriteGeneration` cristal/poção, `useRegenAparencia` `linhagem`, `useItemForm` hábito sem dia marcado, `progression.ts` gauge 55/135/200, `activityCatalog.ts` `MetaNivel`); anterior: 09/11/2026 (sincronização `5229b1be..62f204e1b`, rascunho até o doc-verificador: `GameStateContext.tsx` (2351 linhas, 180 campos de topo; campos novos listados na entrada), `useTalentBonus.ts` (prato do Restaurante), `useProgressTracking.ts` (`activityDoneOn`), `useSpriteGeneration.ts` (forma alternativa)); anterior: 11/10/2026 (delta `e71061b8..f3acead1`: `GameState` ganha 13 campos (ver `07 §2.12-B`); `progression.ts` › `FORM_REQUIREMENTS.gauge`, `ENERGY_HEADROOM`; `taskModel.ts` › `effortWithSteps`); anterior: 07/10/2026 (sincronização `e3d55bb8..e71061b8`, Combate v3 PR1–PR18, prédios, missões, avatar: `useGameStateOptional`, `ULTRA_COLOR`, `MISSION_WINDOW_MS`/`LOG_MAX`); anterior: 30/09/2026 (delta `cfe27cc7..3532ccf5`: `types/travessias.ts` (entrada do PR conferida); `GameStateContext.tsx` — campo `crossings` e `normalizeCrossings` no load, 1648 linhas, 97 campos); anterior: 29/09/2026 (delta `ae366480..5edfcfba`: `GameState.review`/`refugeInvite` e a hidratação em `GameStateContext.tsx`); anterior: 29/09/2026 (Guilda completa, delta `38c3ccb5..b657a340`: `useGroveWatch.ts` NOVO); anterior: 27/09/2026 (sincronização do delta `c510c7e4..2336e4e7`: `hydrateSave` deixa de copiar `incubation.notified` ⚰️); anterior: 22/09/2026 (3ª sincronização do dia, delta `cd66940f..cf6315e1`: `GameStateContext.tsx` **1542 linhas** e **91** campos de topo — os dois campos novos do save (`missionPerfectDays`, #41/#60, e `minigameBits`, #61/#63) com a leitura que `hydrateSave` faz de cada um; anterior: 2ª sincronização do dia: delta `a6c1cd8a..592e2c14`, QA Rodada 2 — `GameStateContext.tsx` `publicarPerfil` só após save ok e `hydrateSave` de `soulmonMeta`/`soulmonSkills`/`soulmonClassTitles`/`evolutionLocked`) · **Estado:** verificado em 29/12/2026 por doc-verificador (só as passagens do delta c8c639d0..8aba8c29); anterior: verificado em 27/09/2026 por doc-verificador (HEAD `78ef5367` — `wc -l` → 1577, `sed -n '161,537p' … | grep -cE` → 92 (interface fecha na linha 537), `incubation?` na linha 242 e o bloco de `hydrateSave` conferido no fonte); anterior: verificado em 22/09/2026 por doc-verificador (delta `cd66940f..cf6315e1` — `wc -l` → 1542 e `sed -n '161,521p' … | grep -cE '^  [A-Za-z_][A-Za-z0-9_]*\??:'` → 91, com os dois blocos de `hydrateSave` conferidos no fonte); anterior: verificado em 22/09/2026 por doc-verificador (delta `a6c1cd8a..592e2c14` — entrada `GameStateContext.tsx` conferida símbolo a símbolo, `wc -l` 1523; anterior no mesmo dia: delta `f4086ce0..a6c1cd8a`, QA Rodada 1 — `reagirContaExcluida` no `.then` do cloud save, `wc -l`; anterior: delta `f02a3166..4a8b8049`, `conquistasHerdadas` e a migração em `hydrateSave`; anterior: mecânico completo)
> **Estado:** escrito em 09/12/2026 por doc-redator-referencia, verificado em 09/12/2026 por doc-verificador; anterior: verificado em 16/11/2026 por doc-verificador (delta `b0c1e59c..6b7773143` conferido símbolo a símbolo contra o fonte; só o que o diff tocou); anterior: verificado em 09/11/2026 por doc-verificador (escopo: as linhas Sincronização 09/11/2026 e a contagem de campos/linhas de `GameStateContext.tsx` contra `62f204e1b`); anterior: verificado em 02/11/2026 por doc-verificador (sincronizado até 5229b1be); anterior: verificado em 30/09/2026 por doc-mantenedor (delta `cfe27cc7..3532ccf5`, só as passagens tocadas, conferidas símbolo a símbolo contra o fonte em `3532ccf5` — `utils/travessias.ts`, `utils/travessiasSave.ts`, `types/travessias.ts`, `PasseioSheet.tsx`, `adventure.ts` › `adventureOfNight`, `playAreaLots.ts`, `CompanionHUD` › `walkingTo`, `GameStateContext` › `crossings`; sem verificador independente — subagentes `doc-*` não registrados); anterior: verificado em 30/09/2026 por doc-verificador (delta `ae366480..5edfcfba` — `wc -l src/contexts/GameStateContext.tsx` → 1637; `awk` da interface `GameState` | `grep -cE` → 96 (94 em `ae366480`); `review?`/`refugeInvite?` nas linhas da interface e `hydrateSave` com `sanitizeReview`/`sanitizeRefugeInvite` conferidos, e os exports nos donos `utils/mente/revisao.ts` e `utils/refugio/convite.ts`; corrigidos: cabeçalho da entrada (1577→1637, 92→96) e o 'entra vazio' do `refugeInvite`); anterior: verificado em 29/09/2026 por doc-mantenedor (sem a ferramenta Agent nesta sessão: verificação própria, símbolo a símbolo por `grep` contra o fonte — exports de `_coop.js`/`guild.js`/`_profile.js`, módulos novos de `src/`, constantes e chaves de KV; delta `38c3ccb5..b657a340`, só as seções tocadas; `docsManual`/`docsSemMentira` verdes)
> **Não relido em 29/12/2026:** 7 de 12 módulos modificados no delta `c8c639d0..8aba8c29` (mudança interna, sem export novo; contagem: `git diff --name-only --diff-filter=M` menos as entradas com nota de 29/12).
> **Verificação:** `npx vitest run src/hooks src/contexts src/types` — cada símbolo abaixo foi lido no corpo do arquivo, não só no JSDoc.
> **Não cobre:** regra de negócio em profundidade (→ `02-REGRAS-DE-NEGOCIO.md`), `src/App.tsx` (→ `06-REFERENCIA/components.md`), `src/utils/*` que os hooks/contexts importam (→ `06-REFERENCIA/utils.md`).
> **Precedência:** código > teste > `CLAUDE.md` > este documento. Onde discordarem, o código está certo e este doc tem defeito.

## Índice
- [src/hooks](#src-hooks) — `useCareSystem.ts` · `useDailyReset.ts` · `useDeferredFlush.ts` · `useDialogA11y.ts` · `useGroveWatch.ts` · `useLibraryMemory.ts` · `useLongPress.ts` · `useMailbox.ts` · `useOrdemCongelada.ts` · `usePresentationQueue.ts` · `useItemForm.ts` · `useProgressTracking.ts` · `usePetScale.ts` · `useSpriteGeneration.ts`
- [src/contexts](#src-contexts) — `GameStateContext.tsx` · `LanguageContext.tsx` · `ThemeContext.tsx`
- [src/types](#src-types) — `attributes.ts` · `category-icons.ts` · `progression.ts` · `taskModel.ts`

---

## src/hooks

### `src/hooks/useVescaSurveyAuto.ts`
**Dono de:** saber se a pesquisa da Vesca deve abrir sozinha (01/12/2026): pergunta ao servidor uma vez por abertura (`survey`) e só devolve `true` para beta, não respondida e com save na nuvem.
**Exports:** `useVescaSurveyAuto(active)`.
**Chamado por:** `src/App.tsx` (item `vescaSurvey` da fila).
**Régua:** `src/components/VescaSurvey.render.test.tsx` (tela), `functions/api/survey.test.js` (gate beta).
**Avisos do arquivo:** a marca de "já abriu" é do App (`grants`, `SURVEY_AUTO_GRANT`), gravada ao mostrar.

### `src/hooks/useMailbox.ts`
**Dono de:** o espelho local da caixa de cartas (`mail`, `unread`) e as ações `openLetter`, `claim`, `claimAll`, `remove`, `removeRead`, `answerInvite` (convite de amizade, §288) e `joinGuildFromLetter` (convite de clã, §358: o `joinGuild` do Salão com o `guildCode` da carta; entrou = tira da caixa todo convite de clã; já em clã ou código morto = a carta sai; cheio = fica; sem rede = lança); relê ao abrir, ao voltar à aba e a cada 5 min; credita no save só o que o servidor entregou. **Sincronização 09/12/2026:** cartas LOCAIS (D-17): no boot `pendentesViramCartas()` transforma compra de Créditos sem OK no pop-up em carta de aviso (`utils/avisoCompra.ts`), mescladas a `mail` por `sortMail`; `openLetter`/`remove`/`removeRead` tratam `isCartaLocal` sem ir ao servidor (e `removeRead` soma as locais ao total). `claim`/`claimAll` de carta com `credits`/`avatarFrame` chamam `syncCredits` (relê o entitlement: saldo, tier e a skin de widget de beta tester); `canClaimAll` passou a usar `hasPendingReward`. **Chamado por:** `src/App.tsx`. Decisão: REGISTRO §246.

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** export (tipo) `GuildLetterResult`.

### `src/hooks/useLibraryMemory.ts`
**Dono de:** a porta única da memória da Biblioteca (10/11/2026). `useLibraryMemory()` devolve `{ seen, formsMap, markSeen, record }`: com provider lê/escreve `GameState.librarySeen`/`libraryForms` (nuvem; updaters devolvem o mesmo objeto se nada muda), sem provider cai nas chaves locais.

### `src/hooks/useCareSystem.ts`
**Dono de:** o agendamento do cocô — quando o primeiro e o segundo evento do dia aparecem na tela, nunca a regra de quanto custa não limpar (isso é `src/utils/poopDrain.ts`).
**Sincronização 09/12/2026:** a notificação do cocô ficou curta ("Um banho resolve. 🚿" / "A quick shower does it. 🚿"); a lógica não mudou.
**Sincronização 01/11/2026:** forma BB (`isBBStage`) não agenda cocô (Onboarding Velado D3); o agendamento só roda se o estado AINDA está sem `poopEventsScheduled` (o sorteio é aleatório; um segundo disparo — StrictMode, adoção da nuvem — trocaria a hora de um cocô já agendado) e o mesmo índice nunca entra duas vezes em `poopEventsShown` (idempotente).
**Exports:**
- `useCareSystem({ gameState, careEvent, setCareEvent, setMessageTrigger, setGameState, language, isSleeping })` — dois `useEffect`. O primeiro agenda o horário do PRIMEIRO cocô do dia (07h–15h, ou a partir da hora que `earliestPoopHour` devolver para o traço Madrugador) quando `poopEventsScheduled` está vazio E `lastResetDate` já é hoje. O segundo faz `setInterval` de 10s: quando o relógio passa da hora agendada, dispara `setCareEvent({type:'poop', ...})`, incrementa `messageTrigger`, chama `showNotification` (PT/EN) e agenda o SEGUNDO cocô (8–10h depois do primeiro aparecer). Nunca dispara com `isSleeping` ou com `careEvent` já preenchido. Devolve `{}` — o retorno existia para uma fala de cobrança que foi removida de propósito (comentário no corpo: "Antes isto trocava a fala do pet por 'Complete a task!'... cobrança, e errada").
**Chamado por:** `src/App.tsx`.
**Régua:** nenhum teste próprio (`useCareSystem.test.*` não existe); a regra de cobrança do cocô em si é travada por `src/utils/poopDrain.regression.test.ts` e `src/utils/poopDrain.cleanPoop.test.ts`.
**Avisos do arquivo:** o retorno `{}` existe de propósito — não reintroduzir a fala de cobrança que o comentário do corpo descreve e rejeita.

### `src/hooks/useDailyReset.ts`
**Dono de:** disparar `computeDailyReset` quando o dia vira, e nada além disso — a regra da virada mora em `src/utils/dailyReset.ts`.
**Exports:**
- `useDailyReset({ gameState, setGameState })` — `performDailyReset` (via `useCallback`) chama `setGameState(prev => computeDailyReset(prev))`. Um `useEffect` roda `checkRollover` na montagem e a cada 30s (nunca um ticker de 1s — footgun documentado no próprio corpo); se `rolloverPendingFor(gameState.lastResetDate)` for `true`, dispara o reset. Devolve `{ rolloverPending }`, usado por quem precisa **não agir** durante a janela entre a virada civil e o commit do reset (achado X-7 do comentário: o `busy` de `useSpriteGeneration` cobria só 3 das 4 ocasiões declaradas).
- `rolloverPendingFor(lastResetDate)` — `new Date().toDateString() !== lastResetDate`. É a pergunta "o dia de hoje já é outro em relação ao último reset commitado?", isolada para o teste importar a mesma função que o hook usa (em vez de reimplementá-la, que foi o defeito original: o teste antigo tinha uma cópia `simulateReset` que testava uma evolução automática que `MANUAL_EVOLUTION` proíbe).
**Chamado por:** `src/App.tsx`. Testado via import direto em `src/contexts/GameStateContext.hydrate.fuzz.test.tsx`.
**Régua:** `src/hooks/useDailyReset.test.ts`, `useDailyReset.clock.test.ts`, `useDailyReset.rollover.test.ts`.
**Avisos do arquivo:** "não reimplemente a lógica aqui — foi assim que o teste antigo passou a testar uma cópia" (comentário logo acima de `performDailyReset`); `rolloverPending` deve ser devolvido daqui, nunca recalculado no `App.tsx`, "uma dona só".

### `src/hooks/useDeferredFlush.ts`

- `function useDeferredFlush(delayMs: number): (fn: () => void) => void` (desde 04/10/2026, QA2) — `setTimeout` que também roda o pendente na hora se a aba for escondida (`visibilitychange`), a página descarregada (`pagehide`) ou o dono desmontar; cada `fn` roda uma vez. Usado por `App.tsx` › `handleToggleTask` (a conclusão da tarefa avulsa, 3 s depois do toque). Régua: `useDeferredFlush.test.tsx`, `qa2.taskFinalize.contract.test.ts`.

### `src/hooks/useDialogA11y.ts`
**Dono de:** o contrato de acessibilidade de TODO diálogo modal do app — foco inicial, focus trap, Escape, devolução de foco e travamento do fundo (scroll + árvore de acessibilidade). Um hook só para os quatro diálogos do motor de rituais, porque os quatro tinham o mesmo contrato quebrado de formas diferentes (ver o cabeçalho do arquivo: `MorningCheckIn`/`TriagePile` sem trap nem Escape, `MorningDream` com Escape por acidente, `NightmareBattle` sem foco inicial).
**Exports:**
- `useDialogA11y<T>(open, onClose)` — devolve um `ref` a ser posto no elemento raiz do diálogo (`role="dialog" aria-modal="true"`). Quando `open` vira `true`: guarda `document.activeElement` (para devolver o foco depois), trava o scroll do documento e do scroller interno do `App.tsx` (`overflow:hidden` em `html`/`body` + guarda de `touchmove`/`wheel` em captura), inertiza os IRMÃOS do nó do diálogo (nunca o `#root` inteiro — os diálogos não são portais), foca o primeiro elemento focável (ou o próprio container), e registra um `keydown` em captura no `document` que fecha em Escape e faz o Tab circular dentro da lista de focáveis (remedida a cada Tab). No cleanup: remove o listener, desfaz a inertização, destrava o scroll e devolve o foco a quem abriu (se ainda estiver no DOM).
- `default` — reexporta `useDialogA11y`.
- **Desde 24/11/2026 (Hexsmith):** `hideOthers` não inertiza mais um irmão inteiro que contém controle da moldura (`[data-aco-medalhao]`, `[data-moldura-info]`): `markInertExceto` desce na árvore e inertiza só o que não os contém — o ✕ e o "i" seguem vivos com uma tela interna aberta. O pulo de diálogos "por cima" (`[data-npc-sequence]`, `[data-dialog-top]`) passou a checar `matches` além de `querySelector`.
**Chamado por:** `src/components/NightmareBattle.tsx`, `DailyReportModal.tsx`, `TournamentPage.tsx`, `MorningCheckIn.tsx`, `form/FormKit.tsx`, `TriagePile.tsx`; ⚰️ `MorningDream.tsx` (apagado em `61a1047ee`).
**Régua:** `src/hooks/useDialogA11y.test.tsx`.
**Avisos do arquivo:** trata de propósito quatro casos que a versão ingênua erra — diálogos empilhados (contagem de referência em `lockCount`/`inertRefs`), restauro exato do `overflow` original, `inert` ausente em WebView antigo (cai em `aria-hidden` + o trap de Tab), e desmontagem abrupta (nada em estado React, tudo no cleanup do efeito, contagens saneadas com `Math.max(0, …)`). O hook **não** desenha véu — cada diálogo continua dono do próprio véu.

### `src/hooks/useSwipeNav.ts`
**Dono de:** o swipe horizontal para navegar entre itens nos pop-ups de detalhe do Drive (24/11/2026). **Exports:** `useSwipeNav({ onPrev, onNext, hasPrev, hasNext })` — handlers de ponteiro para o contêiner do conteúdo (com `touch-action: pan-y`); `decideSwipe(dx, dy)` puro (`next` = esquerda, `prev` = direita, `null`); `SWIPE_MIN_PX` (40), `SWIPE_RATIO` (1,5). Ignora gesto que começa em controle interativo e vertical predominante; extremos não disparam.
**Chamado por:** `ElementModal.tsx`, `BestiaryCollection.tsx`.
**Régua:** `src/hooks/useSwipeNav.test.tsx`.

### `src/hooks/useLongPress.ts`
**Dono de:** o gesto TOCAR E SEGURAR (~500 ms) das linhas da lista do dia (dono 04/11/2026).
**Exports:** `useLongPress(onLongPress)` — handlers de ponteiro + `onClickCapture` (engole o toque curto depois do segurar) + `onContextMenu` (botão direito, tecla Menu, Shift+F10, toque longo nativo); `LONG_PRESS_MS` (500); `MOVE_TOL_PX` (10 — mexer mais que isso, ou o navegador assumir a rolagem, cancela).
**Chamado por:** `src/components/pixel/RitualPanel.tsx` (`RitualRow` › `onLongPress`).
**Régua:** `src/components/DailyRituals.segurar.render.test.tsx`.

### `src/hooks/useOrdemCongelada.ts`
**Dono de:** a ordem da lista da Home não saltar sob o dedo (QA L06-07, dono 21/10/2026): devolve os ids recém-concluídos, que ficam ~2 s no lugar antes de descer.
**Sincronização 01/11/2026:** o prazo que venceu sai de `timers.current` (a lista não acumula timers numa sessão longa).
**Exports:** `useOrdemCongelada(doneIds, ms = ORDEM_CONGELADA_MS)` — `ReadonlySet<string>` dos ids congelados; `ORDEM_CONGELADA_MS` (2000). Quem já estava concluído na 1ª pintura nunca congela; cada conclusão tem prazo próprio e os prazos só caem com o componente.
**Chamado por:** `src/components/DailyRituals.tsx` (os dois `sort`: tarefas `t:<id>` e hábitos `h:<id>`).
**Régua:** `src/hooks/useOrdemCongelada.test.ts`.

### `src/hooks/usePlayerSearch.ts` (13/11/2026, busca de jogadores — REGISTRO §321)
**Dono de:** a busca enquanto digita: espera `PLAYER_SEARCH_DEBOUNCE_MS` (200 ms) depois da última tecla, cancela a chamada anterior (`AbortController`), guarda o resultado de cada termo enquanto o componente vive e devolve `{ state, retry }` — `state` é `short` | `loading` | `ready` (`hits`) | `error` (`errorKind`); offline (`navigator.onLine === false`) vira erro `offline` sem chamar.
**Chamado por:** `src/components/PlayerSearch.tsx`, `src/components/LibraryPage.tsx`. **Régua:** `src/components/PlayerSearch.render.test.tsx`.

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** export (tipo) `PlayerSearchState`.

### `src/hooks/usePresentationQueue.ts`
**Dono de:** ligar a fila pura de apresentação (`utils/presentationQueue.ts`) ao React (14/10/2026, REGISTRO §42): deriva quem está na tela a cada render (guardando o item atual num `ref`, para não ser expulso por um mais prioritário), chama `onShow(id)` UMA vez por entrada na tela (onde cada dono grava o "visto"), registra a camada de "voltar" (Android/navegador) que fecha o item da tela por `onDismiss(id)`, e expõe `fail(id)` (erro de render, chunk que não carrega, fechamento que lança: pula o item e tenta o fechamento dele).
**Exports:** `usePresentationQueue({ ready, holdDayStart?, onShow?, onDismiss? })` → `{ current, dismiss, fail, skip, dayStartActive }`; `skip(id)` pula o item só nesta abertura, SEM `onDismiss` (o evento não é consumido e volta na próxima). Desde 19/10/2026 (REGISTRO §111) acumula num `ref` o que já foi mostrado NESTA abertura do app (teto de 3 modais) e `holdDayStart` segura o início de dia enquanto o Soulmon dorme à espera de ser acordado.
**Chamado por:** `src/App.tsx` (uma vez).
**Régua:** `src/hooks/usePresentationQueue.test.tsx` (ordem, um por vez, não expulsa, `onShow` uma vez, voltar do Android, fechamento que lança, cenário exato do dono).
**Avisos do arquivo:** `onShow`/`onDismiss` que lançam NUNCA travam a fila (`runGuarded`); a fila não guarda nada no save.

### `src/hooks/useGroveWatch.ts`
**Dono de:** o App OLHAR o Bosque (`PLANO-GUILDA.md` §4) — a cerimônia de marco e o aviso da Home precisam saber que o estágio subiu sem a pessoa abrir o Salão. **Só pergunta ao servidor quem já tem roda NESTE aparelho** (existe memória em `groveLocal`): quem nunca abriu a Guilda não paga requisição a cada abertura. **Sem timer** — consulta ao montar e ao voltar ao app (`visibilitychange`), nunca em intervalo (footgun de re-render/cloud save). **Uma consulta por volta**: com a folha aberta (`isGuildSheetOpen`) o hook fica quieto. Cenários `bg-guild-*` vão ao SAVE por `onScenes` (fora de updater), e **só com a confirmação do servidor** (`mine.groveScenes` da vista que acabou de chegar) — nunca de um número guardado no aparelho, que é editável (L3-codigo B1).
**Exports:** `useGroveWatch({ saveId, playerDayTz?, onScenes })` → a memória local (`GroveLocal | null`: `pending`, `scenes`, `marks`), que o `App.tsx` usa para o intersticial `groveMilestone` e o aviso `marcoBosque`. Escuta `GROVE_EVENT` e o evento `storage` para relê-la.
**Chamado por:** `src/App.tsx`.
**Régua:** `src/hooks/useGroveWatch.test.tsx`.
**Avisos do arquivo:** só pergunta com a página visível (`document.hidden`), com memória de roda e sem a folha aberta; sem rede ou sem login fica a memória que já existe.

### `src/hooks/useItemForm.ts`
**Dono de:** o estado de formulário de criar/editar UMA tarefa (`useItemForm`) e o estado do seletor de recorrência + âncora de UM hábito (`useHabitSchedule`), separados porque `EditModal` (edita hábito) não usa o formulário de tarefa e `CreateModal` usa os dois.
**Sincronização 01/11/2026 (QA):** novo export `chaveDoItem(item)` (`id:<id>` / `item` / `''`). O efeito que (re)preenche o formulário passou a depender de `[isOpen, chaveInicial]` e lê `initialData` por ref — antes dependia do OBJETO, que muda a cada reconstrução do estado (virada do dia, adoção da nuvem) e fazia o formulário aberto voltar ao valor salvo no meio da digitação. Vale para `useItemForm` e para o formulário de hábito.
**Exports:**
- `Step`, `AlarmData`, `ItemFormInitialData` — tipos do formulário de tarefa.
- `useItemForm({ isOpen, initialData, defaultCategory })` — estado de nome/categoria/passos/prazo/alarme/esforço/`startDate`. No `useEffect` de `isOpen`, preenche a partir de `initialData` (com `normalizeEffort` para save antigo sem `effort`) ou reseta para os padrões. Expõe `handlePresetClick`/`handleCustomTimeChange` (calcula o horário do alarme a partir do prazo, com offset de 2h/1h/30min), `handleAddStep`/`handleUpdateStepLabel`/`handleDeleteStep`, e os builders `buildAlarm`/`buildDeadline`/`buildStartDate` que devolvem `undefined` quando o campo está desativado (em vez de um objeto vazio).
- `todayIso(d = new Date())` — `YYYY-MM-DD` no fuso LOCAL (não `toISOString()`, que converte para UTC e adianta o dia a oeste de Greenwich).
- `ALL_WEEK_DAYS` — `[0,1,2,3,4,5,6]`.
- `ScheduleKind` — `Schedule['kind']`.
- `UseHabitScheduleProps`, `useHabitSchedule({ isOpen, initial })` — estado POR MODO (`weekdays`/`timesPerWeek`/`everyNDays`) para trocar de modo e voltar sem perder o que a pessoa já tinha marcado. `buildSchedule()` monta o `Schedule` do modo ativo; `buildWeekDays()` deriva os dias equivalentes via `weekDaysForSchedule` (compat com widget Android/desktop); `applySchedule(s)` aplica um `Schedule` vindo de fora (Quick Add) sem perder os outros modos; `isValid` só falha no modo `weekdays` sem nenhum dia marcado.
- `anchorSentence(anchor, language)` — monta a frase da âncora do hábito ("Depois de X, no Y.") nos dois idiomas; `null` se não há `after` nem `where`.
**Sincronização 09/12/2026:** `useHabitSchedule` em CRIAÇÃO (sem `initial`) começa com `weekDays` vazio (nenhum dia marcado) em vez de `ALL_WEEK_DAYS`; edição segue lendo o item.
**Chamado por:** `src/components/TaskEditModal.tsx`, `CreateModal.tsx`, `EditModal.tsx`.
**Régua:** nenhum teste próprio deste arquivo; comportamento coberto indiretamente pelos testes de render de `CreateModal`/`TaskEditModal`/`EditModal` (ex.: `src/components/CreateModal.presets.render.test.tsx`).
**Avisos do arquivo:** `useHabitSchedule` "vive fora do `useItemForm`" de propósito — uma segunda cópia divergiria em silêncio, e a divergência não dá erro nenhum: "o hábito simplesmente passaria a cobrar num ritmo que o usuário não escolheu". O padrão de "a cada N dias" é contar da CONCLUSÃO (`fromCompletion = true`), porque é o único que não acumula atrasada.

### `src/hooks/useProgressTracking.ts`
**Dono de:** o "hoje" recalculado quando o dia vira (sem ticker) e a barra/humor do pet — quanto do dia já foi feito contra a meta ponderada do dia, na MESMA unidade dos dois lados (peso de esforço).
**Sincronização 09/11/2026:** novo export `activityDoneOn(activity, dayKey)` — "o hábito do dia está fechado?", dono único (o numerador da meta e o widget perguntam aqui): hábito com etapas fecha na ÚLTIMA etapa (todas `completed`; `completedToday` nunca é escrito para ele); sem etapas vale `completedToday && lastCompletedDate === dayKey`. `useProgressTracking` passou a usá-la em vez da conta própria. Também lida por `plugins/SoulmonWidgetPlugin.ts`.
**Exports:**
- `doneWeightFor(state, weekDay, dayKey)` — soma o peso de esforço concluído no dia: hábitos do dia fechados (`HABIT_WEIGHT` cada, via a mesma lista que `dailyGoalFor` usa — `activitiesForWeekDay`) + tarefas marcadas ainda na lista (`normalizeEffort(t.effort)`) + tarefas já em `completedTasks` (`tasksCompletedOn`). Exportada porque o `App.tsx` também precisa do número (toast "uma ação, várias barras") e recontar ali já causou três divergências em silêncio — é o dono único do lado "feito" na UI.
- `useProgressTracking(gameState)` — usa o hook interno `useTodayKey` (recalcula `today` em `resetSignal` mudando, `visibilitychange` e `focus`, nunca por ticker) para derivar `todayWeekDay`, `dailyTotal` (= `dailyGoalFor`, NUNCA o cadastro cru), `dailyDone` (`doneWeightFor` com teto em `dailyTotal` — não existe "mais que 100%"), `progress` (0–100, considerando passo como concluído só quando TODOS os passos da atividade fecham) e `todayAttributes` (soma power/harmony/benevolence das atividades completas hoje, via `CATEGORY_ATTRIBUTES`).
**Chamado por:** `src/App.tsx`.
**Régua:** `src/hooks/useProgressTracking.test.ts`.
**Avisos do arquivo:** o denominador NÃO É o cadastro cru — antes ele contava `activities.length + tasks.length + completedTasks.length`, o que fazia o widget Android mostrar "6/9" mesmo quando 6 já cumpria a meta do dia. Também NÃO existe uma segunda definição de "dia perfeito" aqui (havia uma, morta, comentário no corpo diz para não recriá-la — a real vive em `computeDailyReset`/`lastDayReport.wasPerfect`). Passo de atividade não move mais a barra sozinho — só quando todos os passos fecham (antes punia visualmente quem quebra tarefa grande em passos pequenos).

### `src/hooks/usePetScale.ts`
**Dono de:** a fiação React do porte do Soulmon — mede a caixa visível do sprite (uma vez, em cache) e devolve o fator de `utils/spriteScale.ts`; a regra é do módulo, não do hook.
**Sincronização 01/11/2026:** novo export `useGroundDrop(url, scale, size)` → px (+ = para baixo) para o PÉ visível do sprite da Home pousar na linha do chão/sombra (`groundDropPx` de `utils/spriteScale.ts`); a tabela do PNG empacotado responde no primeiro quadro, sprite de URL (jogador) entra quando o canvas mede (`measureVisibleFill`/`subscribeFill`).
**Exports:**
- `usePetScale(stage, url, seed?)` — fator numérico; re-renderiza quando a medição chega.
- `usePetScaleStyle(stage, url, seed?)` — o estilo `{scale, transformOrigin}` pronto para o `<img>`.
**Chamado por:** `src/components/CompanionHUD.tsx`, `PetPage.tsx`, `DungeonGame.tsx`, `ArenaGame.tsx`, `NightmareBattle.tsx`, `DuelScreen.tsx`, `TournamentPage.tsx`, `Match3Game.tsx`, `DinoGame.tsx`, `GoodDream.tsx`, `mente/RevisaoGame.tsx`, `mente/EcoGame.tsx`, `mente/BolhasGame.tsx`, `refugio/RespiracaoGame.tsx`.
**Régua:** `src/utils/spriteScale.test.ts` (fiação).

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** export que faltava: `useFeetShift(url, scale, size)`.

### `src/hooks/useSpriteGeneration.ts`
**Dono de:** a FIAÇÃO de quando um lote de geração incremental de sprite parte — não a regra (gatilho é de `utils/spriteTrigger.ts`, acervo é de `utils/spriteLibrary.ts`, execução é de `utils/spriteRunner.ts`).
**Sincronização 09/12/2026:** novos argumentos `formas` (`formasAlt`/`formaAltEquipada`, escolhem a arte da forma anterior via `urlDaFormaAnterior`, `utils/referenciaVisual.ts`), `onCrystalFailure(formId, kind)` → epoch ms da próxima tentativa permitida, `onCrystalSuccess(formId)` e `crystalRetryAt`. A falha da forma do cristal (inclusive sem prompt ou 202 esgotado) conta no cristal (`contaComoFalhaDoCristal`) e a reavaliação espera o prazo devolvido; o pedido do cristal não tem retentativa interna (`semRetentativa`). A referência `referenceImageUrls` de uma forma redesenhada é a arte da forma ANTERIOR (nunca o sprite atual); para a próxima forma é a da equipada. Novo membro do status `potion(formKey, stage, referencia?)`: UMA tentativa para a Poção de Forma (`utils/potionForm.ts`), não grava a arte (o `applyPotionForm` grava junto do consumo), devolve `{entry}` ou `{reason}` (`busy`, `timeout`, `form-cap`/`lifetime-cap` registram falha); novo export `POCAO_TIMEOUT_MS` (7 min).
**Sincronização 09/11/2026:** forma alternativa (`forma@elemento`, `utils/formasAlternativas.ts`): o prompt é o da forma-base (`baseFormOfKey`) com a frase "Elemental theme of this form: <nome EN do elemento>." acrescentada ao `imagePrompt` e ao `imagePromptFallback`; o nome do elemento (`elementoNomeDe`) é importado sob demanda, fora do bundle de entrada, e a frase nunca entra duas vezes.
**Sincronização 01/11/2026 (QA 31/10):** novo export `SPRITE_REEVALUATE_AFTER_FAILURE_MS` (5 min). Um contador `reavaliar` entra nas dependências do efeito "O lote": lote limpo reavalia na hora (o próximo lote devendo parte em seguida); lote com falha espera o prazo (um timer só, limpo ao desmontar) — nunca laço imediato de retentativa, que queimaria o teto. No cristal da evolução (31/10/2026) o lote é o da forma-destino, mesmo com o acervo ainda vazio.
**Exports:**
- `whenIdle(fn)` — `requestIdleCallback({timeout:5000})` com fallback `setTimeout(2000)`; devolve o cancelador.
- `UseSpriteGenerationArgs`, `SpriteGenerationStatus` — tipos de entrada/saída do hook.
- `useSpriteGeneration(args)` — dois efeitos. (1) adoção automática (`autoTuneDue`): quando não `busy` e há troca pendente, adota o sprite tunado em janela ociosa e sinaliza `tunedAnnouncement`. (2) o lote em si: quando `enabled && !busy && stages.length`, calcula o lote (`birthBatch` no nascimento, senão `spriteBatch`) em janela ociosa e chama `executarLote`. `executarLote(formIds, {adoptCurrentNow, manual})` é o ÚNICO caminho de geração do app (usado tanto pelo lote automático quanto pelo botão "Tentar de novo"): chama `runSpriteBatch`, que para cada forma pede `requestSprite` (com a imagem da forma anterior como referência, cadeia image2image) e grava resultado (`recordSprite`) ou falha (`recordFailure`) no acervo. `retry(formId)` é o gesto manual — confere `canManualRetry` (teto de 3 + cooldown de 60s) antes de despachar, com trava contra toque duplo (`manualPendente`).
- `libraryOf(state)` — `state.spriteLibrary ?? emptySpriteLibrary()`.
**Chamado por:** `src/App.tsx`.
**Régua:** nenhum teste próprio deste hook; a fiação em torno dele é coberta por `src/utils/spriteManualRetry.contract.test.ts`, `src/utils/spriteBirth.contract.test.ts`, `src/utils/spriteLibrary.test.ts`, `src/components/EvolutionPath.sintonia-anuncio.render.test.tsx`.
**Avisos do arquivo:** obedece quatro regras de janela do §3.3 da spec (depois do primeiro paint · em ocioso · nunca durante virada/relatório/cerimônia/cuidado · um lote por vez, serial). "Não simplifique o ramo `hasFormCap`" não é deste arquivo, mas o comentário de `_aiGuard.js` que ele alimenta pelo `formId` enviado em `requestSprite`.

---

## src/contexts

### `src/contexts/GameStateContext.tsx` (2693 linhas — `wc -l`, 29/12/2026 em `8aba8c29`; 2635 em `cde933cf`; 2351 em `62f204e1b`, 09/11/2026; 2241 em `5229b1be`; 1648 em `3532ccf5`, 30/09/2026; 1637 em `cfe27cc7`; 1622 em `ae366480`; 1577 em 24/09/2026 após WP4.29; 1542 em 22/09/2026 após `cf6315e1`; 1523 em `592e2c14`, 1503 em `a6c1cd8a`, 1485 em 21/09, 1463 em 10/09/2026)
**Dono de:** o `GameState` inteiro (tipo + valor inicial + hidratação de save + persistência local e na nuvem). É o maior contexto do app e a única fonte do estado do jogo.
**Sincronização 09/12/2026:** a interface `GameState` tem 227 campos de topo (`sed -n '319,1071p' src/contexts/GameStateContext.tsx | grep -cE '^  [A-Za-z_][A-Za-z0-9_]*\??:'`; 196 em `34c8a1b0`). Campos novos, todos opcionais e saneados em `hydrateSave` (o dono da regra é o `utils/` citado): `megaPoints` (pontos de Mega guardados abaixo da Mega, `pontosAoMudarDeEstagio`), `hexPetRenames` (D-95, trocas de nome na Hexsmith), `goldenGlitchtamaUsadoEm`/`goldenGlitchtamaCarry` (`utils/goldenGlitchtama.ts`), `bbGenerico` (§P5-BB-DEMORA), `receptaculo` (D-27), `riftPortalsSeen` (0..10), `arenaSeason` (`"AAAA-MM"`; `arenaRollover` zera `arenaLadder` na virada do mês, `utils/arenaLadder.ts`), `coachSeen` e `areaIntrosSeen` (tutoriais e intros de 1ª visita, gravados ao mostrar), `agenda`/`agendaSeeded` (a grade "Planejar o dia", `utils/agendaSave.ts`; dado sensível), conjuntos sazonais com prêmio confirmado pelo servidor — `fundador*` (`utils/fundador.ts`), `ea*` (`utils/earlyAccess.ts`), `natal*` (`utils/natal.ts`) —, `ownedHomeSkins`/`equippedHomeSkin` (`utils/homeSkin.ts`), `conquistasNiveisPagas`/`conquistaBase`/`conquistaContagem` (`utils/achievements.ts`), `rookieExclusivo` (`utils/freeRookie.ts`), `diaAtipico` (`utils/diaAtipico.ts`), `cuidado` (D-101, `utils/cuidado.ts`); em `Task`/`Activity` entram `levelPassos` e `nivelAdiadoAte` (nível do hábito vale também para hábito criado pela pessoa). Mudaram de forma: `bonusTask` agora é lista (`BonusTaskState[]`), `journeyCredited` ganha `older`, `dungeonHp` ganha `deadAt`, `evolutionPotion` saiu do tipo (a poção órfã volta por `devolverPocaoPendente`), `BB_MAX_HP` vale 1. O load passa por `aplicarResetGeral` (reset geral de 01/12/2026, mesma regra do servidor, importado de `functions/api/_resetGeral.js`) e pela concessão `concederFundador`/`curarPosseEarlyAccess`/`curarPosseNatal`; `migrateFairMission` migra a diária da Feira para conquista. Novo `useEffect` (D-23): troca de conta sem recarregar — `subscribeAuthState` → `reconcileSaveId`; se `adotado`, recarrega a página; durante a troca o autosave fica suspenso (`reconciliando`). Após o POST do save, `confirmarSurveyAck` confirma a poção da pesquisa da Vesca (`SURVEY_GRANT`). O sprite do perfil público passou a vir de `spriteDoPerfilUrl` (última arte alcançada).
**Sincronização 09/11/2026:** a interface `GameState` tem 180 campos de topo em 09/11/2026 (`sed -n '274,928p' src/contexts/GameStateContext.tsx | grep -cE '^  [A-Za-z_][A-Za-z0-9_]*\??:'`; o "97" de 30/09/2026 no histórico do cabeçalho é de outra medição). Campos novos desde 02/11/2026, todos opcionais, hidratados por `sanitize*` em `hydrateSave` (save antigo entra vazio/`undefined`; ver `api-workers.md` para o espelho no servidor): `elementoJornada` (o elemento de cada estágio e a sorte fixa, §232, `utils/elementoJornada.ts`), `formasAlt` / `formaAltEquipada` (formas alternativas por elemento, 05/11/2026, `utils/formasAlternativas.ts`; o visor usa `spriteVisorOf`), `formaSnapshots` (O QUE CADA FORMA CARREGA, 09/11/2026: poção, elemento do nível e skills de cada forma já vivida, `utils/formaSnapshot.ts`), `especialNome` / `especialNomeAt` (nome do especial escolhido, público; o servidor filtra e limita a troca a 1/semana em `_especialNomeRegra.js` e o save passa a refletir a resposta, com toast se rejeitado ou no limite), `glitchtamaDrop` (teto semanal do drop raro do 🌀), `restaurant` (buff do prato do Restaurante + pratos do dia, `utils/restaurantState.ts`), `chipsReduceStage` (limite próprio dos chips de redução), `evoStatFloor` (piso de atributo da evolução, §229, gravado por `handleEvolve`), `dungeonPotions` (poções deixadas com o Soulmon na masmorra, 08/11/2026), `funSession` (sessão dos minijogos de diversão: 1 energia = 3 rodadas em 30 min). Também novos e opcionais desde 02/11/2026 (21 no total, medido pelo diff da interface contra `5229b1be`): `arenaLadder` (escada da Arena, §222), `arenaRuns` (runs da Arena terminadas no dia), `bossShards` (fragmento de Boss do Elemental Fusion, ainda sem uso), `dungeonKeyDay` (chave do Calabouço, §239), `journeyCredited` (recibos da jornada do foco já creditados, §247), `mailClaimed` (cartas do Mensageiro já creditadas, §241), `refugioEnergyDay` (dia em que o Refúgio devolveu a energia), `widgetFrame` / `widgetFramesOwned` (moldura do widget V-Pet escolhida e liberadas pela evolução), `arenaRuns` / `arenaLadder` (runs da Arena terminadas no dia e a escada, §222), `mailClaimed` (cartas do Mensageiro já creditadas, §241), `dungeonKeyDay` (a chave do Calabouço, §239), `journeyCredited` (recibos da jornada do foco já creditados no dia, §247), `refugioEnergyDay` (dia em que o Refúgio devolveu a energia, 1×/dia), `widgetFramesOwned` / `widgetFrame` (molduras do widget V-Pet liberadas pela evolução e a escolhida; as COMPRADAS vivem no servidor em `ent.frames`), `bossShards` (Fragmento de Boss do Elemental Fusion; ainda sem uso). Também: o item de `completedTasks` ganhou `receipt?` (o estorno do "Desmarcar", `utils/taskUncomplete.ts`) e o relatório diário ganhou `strollDiscovered?` (a chave do Soulmon descoberto no Passeio, `utils/strollDiscovery.ts`). Invariante de montagem: um `useEffect` devolve ao inventário (`devolverPocoes`) as poções deixadas quando NÃO há descida viva (`dungeonPotions && !dungeonAway`), idempotente.
**Campos novos do `GameState` (sincronização 01/11/2026; todos opcionais, hidratados por leitura tolerante `sanitize*` e espelhados no servidor — ver `api-workers.md`):** `libraryAck` (aviso NEW da Biblioteca, `utils/libraryNew.ts`), `strayPlayersSeen` (desgarrados de jogadores vistos, §213), `essenceSpent` (gasto acumulado por essência; o servidor só deixa `essences` baixar por ele), `evolutionPotion`/`potionElement` (Poção de Elemento, `utils/elementPotion.ts`; `potionElement` é lido por `petElementOf`), `evolutionCrystal` (o cristal da evolução, `utils/evolutionCrystal.ts`), `hexsmith` (itens da Hexsmith, posse só cresce), `conquistasPagas` (conquistas cujo prêmio em Bits já foi pago; ausente = o App semeia sem Bits retroativos), `mercMission` (missão do dia da Guilda dos Mercenários), `grants` (concessões únicas, `utils/betaResetGrant.ts`, `applyBetaResetGrant`). `evolutionStage` agora passa por `sanitizeStageId` (migração idempotente do id `'bb'`); `getMaxHPForStage` devolve `BB_MAX_HP` na forma BB; o perfil público manda `element: petElementOf(gameState)`.
**Exports:**
- `useGameStateOptional()` — como `useGameState`, mas sem lançar fora do provider (a Arena lê o level assim; sem provider cai no estágio).
- `migrateDecor(loaded)` — save antigo guardava UMA decoração (`equippedFurniture`, badge de canto); a migração devolve o mapa `equippedDecor` novo, colocando o item antigo no espaço (`slot`) que ele declara. Roda uma vez no load; checa a PRESENÇA de `equippedDecor` (não se está vazio) para não confundir "nunca migrou" com "desequipou tudo".
- `Step`, `Activity`, `Task`, `CompletedTask`, `ActivityStats` — interfaces de dados do jogo. `Activity` é o contrato de CONSTÂNCIA (hábito); `Task` é o contrato de EXECUÇÃO (tarefa pontual) — campos novos de `Task` são todos opcionais com padrão seguro (save antigo lê `effort:1`, `status:'open'`, sem `daysStale`), para não assombrar em massa o backlog de quem só atualizou o app.
- `GameState` — a interface do save inteiro (**97** campos de topo em `3532ccf5` — entrou `crossings`; 96 antes; comando na entrada `review`/`refugeInvite` abaixo, 30/09/2026; eram 92 em 24/09/2026 por `sed -n '161,537p'` (faixa fixa, não comparável), `incubation` entrou; eram 91 em 22/09, 89 em 21/09 e 88 em 10/09/2026, corrigido de "110" por doc-verificador; ver `docs/manual/07-DADOS-E-SAVE.md` para a lista — se aquele doc ainda citar "110", a divergência é dele, não deste arquivo). `demoCharacterId` aceita 6 ids desde 15/09/2026 (`c11dc49d`; `'kaelen' | 'orrin' | 'thalindra' | 'igni' | 'nautilu' | 'astrase'`; eram só os 3 primeiros). Campo novo em `42b07bec` (decisão #30): **`conquistasHerdadas?: AchievementId[]`** — conquistas abertas por um gatilho que NÃO existe mais, gravadas UMA vez na migração do load; hoje só `'dias-completos-30'` (ex-`tasks-100`). É a única conquista persistida. `hydrateSave`: save que JÁ tem o campo mantém (filtrado contra `ACHIEVEMENT_IDS`, mesmo `[]`); save sem o campo ganha `['dias-completos-30']` se `gatilhoAntigoTasks100(loadedState)` (≥ 100 em `completedTasks + activityLog`), senão `[]` — só nessa hora, porque `activityLog`/`completedTasks` são podados e a leitura derivada fecharia. Régua: `GameStateContext.legacySave.test.tsx`.
- `getMaxHPForStage(stage)` — `MAX_HP_BY_FORM[getStageLevel(stage)]`.
- `CLOUD_SAVE_DEBOUNCE_MS = 3000` — debounce de CAUDA do cloud save; reinicia a cada mutação. Medido: colapsa ~23 mutações de uma sessão cheia em ~14 POSTs.
- `CLOUD_SAVE_MAX_WAIT_MS = 15000` — teto absoluto de espera (R-4): sem ele, um fluxo sustentado de mutações a menos de 3s de distância nunca dispara o POST e o cloud save para em silêncio.
- `GameStateProvider({ children })` — inicializa o estado lendo `STORAGE_KEYS.GAME_STATE` do `localStorage` (via `readLocal`/`safeStorage`, nunca lança — save corrompido, storage bloqueado ou array/primitivo no lugar de objeto caem em `freshGameState()`), monta um `useEffect` que grava local a cada mudança e agenda o cloud save com o debounce de cauda + teto R-4, avisa o jogador (toast, uma vez por classe de falha por sessão) quando o save falha, e publica o perfil público (`pushProfile`) só se `pvpEnabled` — **e, desde `592e2c14`, só DEPOIS de `cloudSaveComRetry` confirmar `ok`** (`publicarPerfil()` dentro do `.then`; QA Rodada 2, `01-seguranca-r2` §1.3 / `04-dados-r2` §0: em paralelo, o `pushProfile` regravava `profile:`/`pid:` no mesmo tick em que o save tomava 410 — o diretório público renascia 3 s depois da exclusão; save recusado = perfil não sobe. Consequência: com o cloud save falhando, o interruptor local de PvP e o diretório divergem pelo tempo da falha). Trata a recusa de PvP do servidor (`resposta.pvpBlocked === true`) desligando `pvpEnabled` localmente — o único `setGameState` permitido dentro do `.then` do save, porque fecha a porta do próprio `if` em vez de reabrir o ciclo (comentário R-1 explica por que não viola a proibição de `setGameState` no callback de save).
- `useGameState()` — `useContext(GameStateContext)`, lança se usado fora do provider.

⚠️ **`hydrateRest` descartava `dreamDates` a cada load, achado em 20/09/2026** (WP4.10, a data da PRIMEIRA coleta de cada sonho): `collectDream` carimbava a data, o save gravava, e a próxima abertura do app apagava de novo — o "#NN · data" do Dex nunca ficava persistido. Desde `8bc55437` (20/09/2026) `hydrateRest` preserva só entradas string→string não vazias de `raw.dreamDates`; o resto some, mas nunca vira data inventada.

**Chamado por:** `useGameState` tem 2 consumidores fora deste arquivo — `src/App.tsx` e `src/main.tsx` (monta o `GameStateProvider`). `getMaxHPForStage`, `migrateDecor` e as interfaces (`Activity`, `Task`, …) são importados por dezenas de componentes em `src/components/`.
**Régua:** `src/contexts/GameStateContext.bond.test.tsx`, `.careCaps.test.tsx`, `.cloudErrors.test.tsx`, `.hostile.test.tsx`, `.hydrate.fuzz.test.tsx`, `.legacySave.test.tsx`, `.pvpBlocked.test.tsx`, `.saveContent.test.tsx`, `.storage.test.tsx`, `.conquistas.qa.test.tsx` (desde `a6c1cd8a` — saves tortos que a migração `tasks-100` → `dias-completos-30` pode encontrar na nuvem, provados por EXECUÇÃO do provider), `.hydrate.fuzz2.qa.test.tsx` (5, desde `592e2c14` — os 89 campos × 14 valores hostis, montando o `App` inteiro), `.perfilAposSave.qa.test.tsx` (4, desde `592e2c14` — `pushProfile` só depois do save ok; 410 não publica), `migrateDecor.test.ts`.
**Dois campos NOVOS em `cf6315e1` (execução das respostas do dono, 22/09/2026):**
- **`missionPerfectDays?: number`** (decisão **#41/#60**) — dias completos vitalícios **para a MISSÃO** `mission-perfect-30`: reais **mais** os 🌀 Glitchtama. `totalPerfectDays` volta a significar só dias completos REAIS, e é ele que `achievements.ts` e `seasons.ts` leem. `hydrateSave`: `num(loadedState.missionPerfectDays, num(loadedState.totalPerfectDays, 0))` — save anterior à decisão **herda** o vitalício antigo, que já somava os 🌀, e por isso a missão nunca anda para trás.
- **`minigameBits?: { day: string; earned: number }`** (decisão **#61/#63**) — ledger do teto diário de Bits de **minijogo** (`MINIGAME_BITS_PER_DAY = 150`, `utils/currencies.ts`); os Bits do **dia completo** não passam por aqui. `hydrateSave` usa o mesmo argumento do `glitchtamaUse`: só sobrevive com `day` string, e save antigo entra `undefined` e ganha o dia inteiro.
Os dois são **acréscimo**, nunca renomeação (linha vermelha #20 — save só ACRESCENTA). Ver [07-DADOS-E-SAVE.md](../07-DADOS-E-SAVE.md).
**Campo NOVO no delta `cfe27cc7..3532ccf5` (30/09/2026, Passeio + Travessias):** **`crossings?: CrossingsState`** — regiões abertas, a Travessia escolhida, os "Fiz" guardados, o destino do Passeio e o interruptor; só ids, enum, `dayKey` e um booleano (parecer 04 R-4); nenhum sistema do núcleo lê o campo (contrato `src/utils/travessias.contract.test.ts`); leitura `?? CROSSINGS_EMPTY`. `hydrateSave` copia por `crossings: normalizeCrossings(loadedState.crossings)` (`src/utils/travessiasSave.ts`, que mora fora de `utils/travessias.ts` para o catálogo não entrar no chunk de entrada) — lixo é descartado, nunca derruba o load. Com ele a interface tem **97** campos de topo (mesmo `awk` abaixo).
**Dois campos NOVOS no delta `ae366480..5edfcfba` (30/09/2026, prédios de Jogos):** **`review?: ReviewState`** (Revisão da Malha, Ateliê da Mente) — os cartões que o jogador escreve e a caixa de Leitner de cada um; dono da regra e da higienização `utils/mente/revisao.ts` (`sanitizeReview`); mora no save, não no aparelho, porque é conteúdo da pessoa. **`refugeInvite?: RefugeInviteState`** (convite ao Refúgio) — só DATAS e a contagem de dispensas, nunca o humor que disparou o convite (dado sensível); dono `utils/refugio/convite.ts` (`sanitizeRefugeInvite`). `hydrateSave` copia os dois por `review: sanitizeReview(loadedState.review)` e `refugeInvite: sanitizeRefugeInvite(loadedState.refugeInvite)` — cartão malformado é DESCARTADO pelo dono da regra, nunca derruba o load, e save sem o campo entra como `{ cards: [] }` (`review`) ou `undefined` (`refugeInvite`: `sanitizeRefugeInvite` devolve `undefined` se o bruto não é objeto). A interface `GameState` tem 96 campos de topo (`awk '/^export interface GameState/{f=1} f{print} f&&/^}/{exit}' src/contexts/GameStateContext.tsx | grep -cE '^  [A-Za-z_][A-Za-z0-9_]*\??:'`, 30/09/2026; 94 em `ae366480` — a contagem de 92 acima foi feita por `sed` de faixa fixa e não é comparável). O arquivo tem 1637 linhas (`wc -l`, 30/09/2026; 1622 em `ae366480`; ver o cabeçalho desta entrada para as anteriores).
**Campo NOVO em WP4.29 (`8be8f9c5`, D-G8b/D-G8c, 22–24/09/2026): `incubation?: Incubation`** (tipo de `utils/spriteTrigger.ts`) — `formId` → instante em que a forma começou a incubar; o gesto de evoluir só completa depois de `INCUBATION_MIN_MS`. É "apto desde X", não "gerando desde X" (sem relação com o acervo de sprites), e o `since` de uma forma nunca é apagado enquanto a criatura for a mesma (degenerar e re-subir reaproveita o relógio — parecer R-L; o Renascimento e o upgrade zeram). `hydrateSave` higieniza o que vem da nuvem: objeto não-array com `since` objeto não-array, só pares forma→string sobrevivem, `notified` (⚰️ `4b87fee0`, 27/09/2026) não é copiado; data inválida NÃO é filtrada de propósito (`incubationReady` responde `true` para relógio corrompido — nunca prende ninguém). Ausente = save anterior, e forma sem registro conta como pronta. Acréscimo (linha vermelha #20).

**Hydrate de campos crus (desde `592e2c14`, QA Rodada 2 `04-dados-r2` #9):** o fuzz de 89 campos × 14 valores hostis derrubava a tela com `soulmonMeta` cru (`petName`/`baseName` não-string chegavam ao render). `hydrateSave` passou a sanear **`soulmonMeta`** (só objeto não-array; `baseName: str() ?? ''`, `petName: str()`), **`soulmonSkills`** e **`soulmonClassTitles`** (objeto não-array ou `undefined`) e **`evolutionLocked`** (`=== true`). ⚰️ Os quatro passavam crus da nuvem para o estado.
**Conta excluída (desde `a6c1cd8a`):** quando `cloudSaveComRetry` devolve `kind: 'deleted'` (410 `account-deleted`), o `.then` chama `reagirContaExcluida()` de `utils/cloudSave.ts` e retorna — limpa o local (com backup em `CONFLICT_BACKUP` desde `592e2c14`), desloga e volta ao portão SEM tocar em `setGameState` (R-1 respeitado; não é aviso, é parada). O perfil não sobe nesse caminho (`publicarPerfil` só roda no `ok`).
**Avisos do arquivo:** R-1 (nada de `setGameState` dentro do `.then` do cloud save, exceto o caso declarado do `pvpBlocked`, que fecha a porta em vez de reabrir o ciclo — há teste travando: `GameStateContext.pvpBlocked.test.tsx`) · R-3 (um aviso por classe de falha, por sessão — não a cada gesto) · R-4 (teto de espera contra a inanição do debounce). `CLOUD_SAVE_DEBOUNCE_MS` não deve ser reduzido "para encurtar a janela de conflito" sem refazer a conta — piora o 409 e o custo.

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** a interface `GameState` tem 233 campos de topo (`sed -n '/^export interface GameState {/,/^}/p' src/contexts/GameStateContext.tsx | grep -cE '^  [A-Za-z_][A-Za-z0-9_]*\??:'`). Campos novos, opcionais e saneados em `hydrateSave`: `pocaoEmCurso`, `aguardaRookiePropria`, `markKitchen`, `lista` (D-134), `conquistasExtrasPagas`, `lastMonthlyRetro`; `talentPicks` passa por `hydrateTalentPicks`. Save novo ou antigo sempre possui o cenário `bg-cerejeira-bosque-de-cerejeiras`. Sync: o POST pendente do debounce sai na hora ao ir para segundo plano (Q-03: `visibilitychange`/`pause`/`pagehide`) e a recusa `regression` do servidor chama `avisarRegressao()` (Q-01, modal `CloudRegressionPrompt`). Export que faltava: `hidratarNuvem(nuvem, atual?)`. Rollback: os campos são aditivos; app anterior os ignora.

### `src/contexts/LanguageContext.tsx`
⚰️ **Módulo morto — sem chamador fora dele mesmo, verificado em 08/09/2026** (`src/components/p5DiaCompleto.contract.test.ts`, comentário que dispensa `src/utils/i18n.ts` da varredura de texto: "`useLanguage` — que não tem um único chamador fora do próprio `LanguageContext.tsx`"). `LanguageProvider` não é montado em `src/main.tsx` (que monta `ThemeProvider` e `GameStateProvider`, não este); o app inteiro escreve texto com `isPt ? … : …` inline, lendo `resolveLanguage(readLocal(STORAGE_KEYS.LANGUAGE))` direto (`src/App.tsx`). `src/translations/en.ts` e `pt.ts` (ver `plugins-constants.md`) só são lidos por este arquivo — logo também estão órfãos na prática.
**Dono de:** nada em uso — seria o dono do idioma via Context API, função hoje cumprida por `resolveLanguage`/`isPt` inline.
**Exports:**
- `LanguageProvider({ children })` — lê `STORAGE_KEYS.LANGUAGE` do `localStorage`, expõe `{ language, setLanguage, t }`; `t(key)` resolve chave aninhada em `translations.{en,pt}` com fallback para inglês.
- `useLanguage()` — `useContext`, lança se fora do provider.
**Chamado por:** ninguém fora deste arquivo (grep 09/09/2026).
**Régua:** nenhuma — não há teste próprio; a decisão de manter ou remover é registrada em `docs/STATUS.md`.
**Avisos do arquivo:** nenhum comentário próprio de aviso; a divergência (módulo nunca montado) não está declarada no código, só é reconstruível pela ausência de chamador.

### `src/contexts/UiSkinContext.tsx` (24/11/2026)
**Dono de:** a pele da interface (`'arte'` | `'minimal'`) e a sincronização do atributo `data-ui` no `<html>`, no mesmo molde do `ThemeContext`. **Exports:** `UiSkinProvider({ children })` (lê `STORAGE_KEYS.UI_SKIN` via `safeStorage`; inválido/ausente/storage indisponível = `'arte'`; grava com `silent`) e `useUiSkin()` (`{ skin, setSkin }`, lança fora do provider). O `data-ui` inicial vem de um script inline em `index.html` (hash na CSP de `public/_headers`). **Chamado por:** `src/main.tsx`, `src/components/UiSkinRow.tsx`. **Régua:** `src/contexts/UiSkinContext.test.tsx`.

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** exports que faltavam: `useUiSkinOpcional()` (`null` fora do provider), `useMolduraAtiva()`, `useArteNoMinigame(ativo)`.

### `src/contexts/ThemeContext.tsx`
**Dono de:** o tema visual (claro/escuro/sistema) e a sincronização do atributo `data-theme` no `<html>`.
**Sincronização 01/11/2026:** o valor do Provider (`{ mode, resolvedTheme, setMode }`) é memoizado com `useMemo` — um objeto novo por render re-renderizava todo consumidor de `useTheme()` à toa. Mesma API.
**Exports:**
- `ThemeMode` — `'light' | 'dark' | 'system'`.
- `ThemeProvider({ children })` — lê o modo salvo (`STORAGE_KEYS.THEME`; valor inválido — resíduo do antigo seletor de skin default/win98/glitch — vira `'system'`). Resolve `'system'` sempre para `'dark'` (`resolveSystemPreference` NÃO segue o SO de propósito — comentário: o visual do jogo "só existe pensado pro tema escuro"). Sincroniza `document.documentElement.dataset.theme` a cada mudança de `resolvedTheme`, e escuta `prefers-color-scheme` só quando o modo é `'system'`. `setMode(next)` grava no storage (falha silenciosa — preferência cosmética) e atualiza o estado.
- `useTheme()` — `useContext`, lança se fora do provider.
**Chamado por:** `src/main.tsx` (monta `ThemeProvider`); `useTheme` tem 1 consumidor real em `src/components/` — `SettingsPage.tsx` (`grep -rn "\buseTheme\b" src/components --include=*.tsx --include=*.ts`, 10/09/2026, corrigido de "3 consumidores" por doc-verificador: a única outra ocorrência, em `ui/sonner.tsx`, é um COMENTÁRIO explicando por que aquele arquivo parou de usar `useTheme` — não é uma chamada real).
**Régua:** nenhum teste próprio deste arquivo; contraste de tokens por tema é travado em `src/styles/tokens.contrast.test.ts` (ver `plugins-constants.md`).
**Avisos do arquivo:** o `data-theme` inicial já é setado por um script inline em `index.html` (antes do primeiro paint, evita FOUC) — este provider só assume o controle depois que o React monta.

---

## src/types

### `src/types/travessias.ts`
**Dono de:** os TIPOS e as CONSTANTES do Passeio e das Travessias (30/09/2026): `RegionId` (os 8 reinos com superfície), `HOME_REGION` (`campina`), `CrossingArea`, `CrossingChallenge` (id, área, texto pleno e pequeno EN/PT, `minAge: 13` — sem campo que diferencie a versão pequena nem campo de prêmio, há contrato), `RegionFind`, `Region`, `REGIONS_OPENED_PER_DAY` (1), `PASSEIO_REGION_FIND_CHANCE` (0,5), `CrossingsState` (só ids, enum e `dayKey` — parecer 04 R-4; desde 04/10/2026 + `pickDay`, `score` e `trip`), `MARCO_THRESHOLDS` (5/10/20), `MISSIONS_OFFERED_PER_DAY` (3) e `CROSSINGS_EMPTY`.
**Chamado por:** `src/utils/travessias.ts`, `src/utils/travessiasSave.ts`, `src/data/travessiasCatalog.ts`, `src/contexts/GameStateContext.tsx` (`crossings?`), `src/App.tsx`, `src/components/nav/AreaView.tsx`, `src/components/play/PasseioSheet.tsx`.
**Régua:** `src/utils/travessias.contract.test.ts` (d).

**Delta 07/10/2026:** `MISSION_WINDOW_MS` (24 h — quanto vale a missão escolhida, sem troca; rodada 7/M4) e `LOG_MAX` (60 entradas do registro).

### `src/types/attributes.ts`
**Dono de:** os três atributos do jogo (Poder/Harmonia/Benevolência — internamente `power`/`harmony`/`benevolence`), a cor e o rótulo canônicos de cada um, e o mapeamento categoria de atividade → atributo/galho de evolução.
**Exports:**
- `ULTRA_COLOR` (`#F2C200`) — o amarelo do Ascendente (forma Ultra), o círculo do nó dela (rodada 7, I3).
- `AttributePoints`, `ActivityCategory` — tipos base.
- `ALIGN_TO_ATTR` — alinhamento do oráculo → galho de evolução; era um mapa local de `EvolutionPath`, virou compartilhado quando `EvoTrail` da Home passou a precisar dele.
- `CATEGORY_ATTRIBUTES` — quanto cada categoria de atividade rende em cada atributo.
- `XP_THRESHOLDS` — limiares de XP.
- `BranchType` — o galho (`power`/`harmony`/`benevolence`).
- `ATTR_COLOR` — FONTE ÚNICA DA VERDADE da cor de cada atributo; nenhuma tela deve redeclarar.
- `ATTR_LABEL` — FONTE ÚNICA DA VERDADE do nome que o jogador vê (os ids internos `power`/`harmony`/`benevolence` são herdados do fork e nunca aparecem na UI).
- `ATTR_INK` — a mesma cor de `ATTR_COLOR`, na luminosidade que passa 4,5:1 como texto, por tema (resolvida via variável CSS).
- `ATTR_ON_FILL_INK` — tinta escura para texto por cima de um preenchimento de atributo (mede 5,4–7,0:1 contra os 2,4–3,1:1 do branco).
- `EvolutionBranch`, `EVOLUTION_BRANCHES` — os três galhos como dado estruturado.
**Chamado por:** 24 arquivos (`grep -rl "from '.*/attributes'" src | wc -l`, 10/09/2026 — corrigido de "23" por doc-verificador) — entre eles `TaskEditModal.tsx`, `ItemsWindow.tsx`, `PlayerDetailModal.tsx`, `StatsPage.tsx`, `EvoTrail.tsx`, `CreateModal.tsx`.
**Régua:** cobertura indireta via testes de render dos componentes que o usam; nenhum `attributes.test.ts` próprio.
**Avisos do arquivo:** `ATTR_LABEL` — "este comentário..." (nota sobre não expor `power`/`harmony`/`benevolence` na UI).

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** `CATEGORY_ATTRIBUTES` mudou (D-119): 3 perfis puros (corpo P, mente H, relações B), as 6 combinações 2+1 e finanças 1/1/1; sem migração de pontos. Exports: `ARVORE_COR` (cor dos ramos da árvore; Benevolência `#F2C230`), `ABSOLUTE_TYPE`, `CAMINHO_COR`, `CAMINHO_SEM_COR`, `corDoCaminho`.

### `src/types/categories.ts`

Fonte única das 10 categorias (sono, corpo, mente, foco, aprendizado, relações, casa, finanças, propósito, criatividade): `LIFE_AREAS`, `ACTIVITY_CATEGORIES`, `LIFE_AREA_LABEL` e `normalizeCategory` (migra ids antigos Health, Fitness, Wellness, Discipline, Work, Study, Social, Creativity). Hábito e tarefa usam a mesma lista; cada categoria soma 3 pontos e o conjunto fecha Poder 10 / Harmonia 10 / Benevolência 10 (`attributes.ts`). Desde 09/12/2026 o rótulo de `foco` é "Foco e Trabalho" / "Focus & Work" (o id segue `foco`). Travado por `categories.contract.test.ts`.

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** export `LEGACY_CATEGORY_MAP`.

### `src/types/category-icons.ts`
**Dono de:** o ícone (Material Symbol) e o rótulo PT de cada categoria de atividade, tolerantes a categoria vinda de save antigo/seed que não bate com `ActivityCategory`.
**Exports:**
- (`CATEGORY_ICON_IMG` / `categoryIconImg`, o PNG pixel-art dos chips, SAÍRAM em 20/09/2026 — canvas Atividades D-A7; o vetor abaixo é o único caminho.)
- `CATEGORY_ICON_NAME` — categoria → nome de ícone Material Symbols Rounded; todo nome está no inventário de 99 do subset de `src/styles/tokens.md`.
- `categoryIconName(category)` — tolerante à categoria vinda do ESTADO (pode não ser uma `ActivityCategory` válida): devolve `undefined` e ninguém desenha ícone.
- `CATEGORY_ICONS` — mapa categoria → emoji.
- `CATEGORY_LABELS_PT` — rótulo em português de cada categoria.
- `categoryLabel(category, language)` — rótulo final, nos dois idiomas.
**Chamado por:** 7 arquivos (`grep`, 09/09/2026) — `TaskEditModal.tsx`, `CreateModal.tsx`, `WeeklyReportCard.tsx`, `GameTutorialFlow.tsx`, `EditModal.tsx`, `App.tsx`.
**Régua:** nenhum teste próprio; o subset de ícones citado é travado por `src/styles/iconInventory.contract.test.ts`.
**Avisos do arquivo:** nenhum comentário de aviso formal além das notas de tolerância a dado sujo já citadas nos exports.

### `src/types/progression.ts`
**Dono de:** a escada de evolução inteira — os 11 ids de forma, requisito diário por estágio, HP máximo por estágio, energia máxima, a regra do Ultra (três megas + barra de 45 dias, REGISTRO §461), e se a evolução é manual.
**Sincronização 01/11/2026:** novos exports `BB_STAGE` (`'bb'`) e `BB_MAX_HP` (1 desde 25/11/2026) — a FORMA BB, estágio ANTES do rookie (Onboarding Velado D3, 30/10/2026). ⚠️ Revoga PARCIALMENTE o "não existe estágio antes do rookie" do `REGISTRO-DE-DECISOES` e do `CLAUDE.md`: vale SÓ para `bb`. Fica FORA de `FORM_REQUIREMENTS` de propósito (sem requisito diário, gauge nem teto de level; não entra em `STAGE_LEVEL_CAPS`/`MAX_STAGE_REQUIREMENT`); para nível/sprite cai em `rookie` (`getStageLevel`). As regras vivem em `utils/bbStage.ts` (`isBBStage`, `sanitizeStageId`, `bbEvolveReady`, `bbRefusal`).
**Exports:**
- `FORM_REQUIREMENTS` — requisito diário (tarefas/hábitos) por estágio; desde 30/11/2026 o `gauge` é rookie 55 · champion 135 · ultimate 200 (era 30/45/60: 1ª Mega em ~90 dias com 90% da meta diária; decisão do dono).
- `ULTRA_PATIENCE_DAYS` / `ULTRA_PATIENCE_POINTS` — a meta da barra do Ultra (45 dias de teto do mega; 270 pontos). Desde 30/11/2026 os pontos contam desde a PRIMEIRA mega (qualquer uma equipada) e somam entre trocas e quedas; as três megas liberadas são só a porta do destravar.
- `ULTRA_MEGA_IDS`, `megasLiberadas(unlocked)`, `hasMegaCollection`, `canReachUltra({ unlockedEvolutions })` — o Ultra só abre com as três megas liberadas (16/11/2026).
- `MAX_HP_BY_FORM` — HP máximo por NÍVEL de estágio (rookie/champion/ultimate=3 · mega=4 · ultra=5).
- `EvolutionStage` — tipo do id de forma.
- `MAX_STAGE_REQUIREMENT` — o maior requisito diário da escada (hoje 6, mega/ultra); todo outro teto do jogo deriva deste, nunca de um literal.
- `getStageLevel(stageId)` — nível do estágio a partir do prefixo do id (`'champion-power'` → `'champion'`); id fora do esquema cai em `'rookie'`.
- `getStageBranch(stageId)` — atributo (`power`/`harmony`/`benevolence`) embutido no id, se houver.
- `getMaxEnergyForStage(stageId)` — energia máxima = `FORM_REQUIREMENTS.required` do estágio.
- `canSelectWeekdays(...)`, `AVAILABLE_BRANCHES`, `AvailableBranch`, `clampBranch(...)` — auxiliares de seleção de galho.
- `STAGE_LEVEL_CAPS`, `stageIndexOf(stageId)`, `levelCapFor(stageId)` — teto de level do Soulmon por estágio (6/13/21/30/40), ACUMULADO de `FORM_REQUIREMENTS.cap` (combate v3, PR2); dono único, nunca número paralelo.
- `MANUAL_EVOLUTION = true` — a evolução nunca dispara sozinha na virada; quem dispara é o jogador, tocando na criatura com a barra cheia.
**Chamado por:** 35 arquivos (`grep -rl "from '.*/progression'" src desktop functions | wc -l`, 10/09/2026 — corrigido de "33" por doc-verificador), incluindo `desktop/renderer/src/cloudSync.ts` (`MAX_HP_BY_FORM`, `getStageLevel`, `getMaxEnergyForStage` — deixou de ser cópia em `d56bba7a`, ver footgun 9 do `CLAUDE.md`) e `functions/api/_aiGuard.js` (comentário cita as 11 formas por referência a este arquivo, mas `VALID_FORM_ID` é uma regex própria — não importa este módulo, porque Pages Functions não importam de `src/`).
**Régua:** `src/types/progression.test.ts`, `src/types/ultra.doisCaminhos.test.ts`.
**Avisos do arquivo:** ⚰️ `LEGACY_FORM_TIERS` não existe mais (57 ids de espécie Bandai removidos em 07/09/2026) — id fora do esquema cai direto em `'rookie'`.

### `src/types/taskModel.ts` (368 linhas — corrigido de "369" por doc-verificador, `wc -l`, 10/09/2026)
**Dono de:** TODOS os tipos e constantes do motor de tarefas/hábitos (`docs/PLANO-TAREFAS.md`) — dono único, nenhum outro arquivo inventa número deste domínio.
**Exports:**
- `Schedule` — como um hábito se repete: `weekdays` (modelo antigo, padrão de save velho), `timesPerWeek`, `everyNDays` (`from: 'schedule' | 'completion'`).
- `HabitAnchor` — a âncora do hábito (`after`/`where`), implementation intention de Gollwitzer.
- `Effort` — 1 rápida · 2 média · 3 projeto; `DEFAULT_EFFORT`.
- `HABIT_WEIGHT = 1` — peso fixo de um hábito na meta do dia (não varia porque o valor do hábito está em repetir, não em ser difícil).
- `ROUTINE_PRESETS`, `RoutinePreset`, `presetDeRotina(...)` — presets de rotina (P4 do dossiê de carga diária).
- `normalizeEffort(v)` — esforço válido, com padrão 1 para save antigo sem o campo.
- `TaskStatus` — `'open' | 'someday' | 'dropped'`.
- `POSTPONE_NUDGE_AT` — quantos adiamentos até o pet intervir (decompor/encolher/deixar pra lá).
- `HAUNTED_AFTER_DAYS` — dias parada até a tarefa ficar "assombrada".
- `MAX_DAILY_FOCUS = 3` — quantas tarefas podem ser foco do dia.
- `OVERCOMMIT_EFFORT` — carga de esforço a partir da qual o pet avisa (aviso, nunca bloqueio).
- `HABIT_MILESTONES` — 7/21/66 dias efetivos (Lally et al. 2010).
- `HABIT_CHEER_AT` — dias intermediários em que o pet comenta, sem serem marco.
- `cheerReached(...)` — o dia de fala que acabou de ser cruzado, ou `null`.
- `HabitTier`, `HABIT_TIER_BONUS` — degrau do marco → bônus de rendimento de atributo (0/10/20/30%).
- `HABIT_TIER_ICONS` — glifo de cada degrau (restrito a Emoji ≤11.0, ver aviso).
- `CONSTANCY_WINDOW_DAYS` — a janela de constância ("N das últimas 7").
- `REST_SHIELD_MAX`, `REST_SHIELD_EARN_EVERY_DAYS` — escudos de descanso.
- `MISS_INTERVENTION_AT` — "never miss twice": intervenção só na 2ª falta seguida.
- `DEFAULT_REST_WINDOW`, `REST_WINDOW_GRACE_MIN`, `REST_WINDOW_DAYS` — Janela de Descanso.
- `normalizeSchedule(...)` — lê `weekDays` antigo como `Schedule`.
- `weekDaysForSchedule(...)` — dias da semana equivalentes a um `Schedule` (compat com widget Android/desktop, que não carregam o motor novo).
**Chamado por:** 33 arquivos (`grep -rl "from '.*/taskModel'" src | wc -l`, 09/09/2026, reconferido em 10/09/2026 por doc-verificador — bate) — `TaskEditModal.tsx`, `RestWindowCard.tsx`, `GuideModal.tsx`, `MorningCheckIn.tsx`, `HelpModal.tsx`, `CreateModal.tsx`, `HabitConstancy.tsx`, `EditModal.tsx`, e utils como `habitRhythm.ts`/`taskTriage.ts`/`restWindow.ts`/`dailyReset.ts`.
**Avisos do arquivo:** `HABIT_TIER_ICONS` — "TODOS TÊM DE SER Emoji 11.0 OU ANTERIOR" (`🪴` U+1FAB4 é 13.0 e renderizava como caixa vazia). Nenhum outro módulo deve reinventar número deste domínio — os módulos de `src/utils/habitRhythm.ts`, `taskTriage.ts`, `restWindow.ts`, `rituals.ts` só APLICAM as constantes daqui.
**Régua:** cobertura indireta via `src/utils/habitRhythm.test.ts`, `taskTriage.test.ts`, `restWindow.test.ts` e os testes de render dos formulários listados acima.

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** exports que faltavam: `MIN_STEPS_FOR_PREMIUM` (3), `STEPS_EFFORT_CAP` (3), `suggestedEffortForSteps`, `taskEffort`.

### `src/types/activityCatalog.ts`
**Dono de:** Os tipos do catálogo de atividades curado (docs/PLANO-CATALOGO-ATIVIDADES.md §1) — `CatalogItem`, `LifeArea`, `StruggleId`, `StrengthId`, `CatalogLevel`, `CatalogLevelSpec`, `CatalogEvidence`/`EvidenceLevel`, e os rótulos bilíngues `LIFE_AREA_LABEL`/`STRUGGLE_LABEL`/`STRENGTH_LABEL`. O pool em si é dado, não tipo — mora em `src/data/activityCatalog.ts`.
`CATALOG_RESOURCES` ganhou `'agenda'` (a grade do dia, `utils/agendaSave.ts`) e `CatalogLevelSpec` ganhou `meta?: MetaNivel` (`{tipo: 'passos'|'min'|'qtd'|'campos', valor, unidade?}`, SPEC-v5 §2: só onde o nível sobe um número; sem ela o nível muda só a frequência).
**Chamado por:** `src/data/activityCatalog.ts`, `src/utils/recommend.ts`, `src/utils/catalogLevel.ts`.
**Régua:** `src/utils/recommend.test.ts`, `src/utils/catalogLevel.test.ts`; a evidência de cada item do pool é conferida em `docs/CATALOGO-EVIDENCIAS.md`.

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** export (tipo) `CatalogResource`.

### `src/contexts/useTalentBonus.ts`
**Dono de:** o bônus de talento do jogador. `useTalentBonus('pve')`: Arena e Pesadelo, pelo canal único `combinedBonus` (teto de 5%). `usePvpTalents()` (PR7b): o canal de PvP POR ATRIBUTO (`combinedAttrBonus`, teto de 5% na soma dos três) e o `cheerScale` da torcida, que o treino do Torneio usa (o duelo real é decidido no servidor, `_duel.js`). Sem Provider vale 0 / 1.
**Sincronização 09/11/2026:** o prato do Restaurante (`mealAttrBonus({ restaurant }, Date.now())`, `utils/restaurantState.ts`) entra nos dois canais: em `useTalentBonus` pelo canal escalar (só o ATK, junto de `talent` e `equipment` em `combinedBonus`) e em `useDungeonBonus` por atributo (`combinedAttrBonus({ talent: dungeonAttrBonus(...), meal })`), sempre sob o MESMO teto de 5 % sobre a soma. Lido na montagem da luta.
`useDungeonBonus()` (PR12a): a Masmorra, por atributo (talento de PvE no ATK + equipamento em ATK/DEF/SPD, um teto de 5% na soma).
**Exports:** `useTalentBonus`, `useDungeonBonus`, `usePvpTalents`, `PvpTalents`.
**Régua:** `src/contexts/useTalentBonus.test.tsx`.

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** **Muda o texto acima.** `useTalentBonus()` não recebe mais escopo; `cheerScale` ⚰️ saiu de `PvpTalents`. Exports: `useRiftTalents` (`healBoost`, `riftBitsCap`, `startShield`, `heartChance`), `RiftTalents`, `useTalent(kind)` (valor de um talento), `useBitsPrice()` (preço com o desconto do talento, o mesmo da compra) e o reexport `NO_ATTR_BONUS`.

### `src/hooks/useEnergyStatus.ts` (beta-2 3.4/3.5)
**Dono de:** o `energyStatus(state, now)` memoizado para a Home, recalculado a cada 15 s. Não guarda contador: o `now` só dispara o re-render. **Exports:** `useEnergyStatus(state, everyMs?)`. **Chamado por:** `App.tsx` (alimenta o número da energia, a contagem da dica da energia (`EnergyTimer`) e o `HungerIndicator`). **Régua:** `utils/hunger.test.ts` (a conta); os componentes em `components/home/`.

### `src/hooks/useDungeonReturn.ts` (beta-2 6.2)
**Dono de:** o instante de retorno do Soulmon na masmorra para a placa da Home — o fim que a MESMA conta determinística de `applyDungeonAway` vai dar, a partir do estado PERSISTIDO (teto de 8 h; antes se a energia, o HP, o limite diário ou o portão acabarem). Carrega o motor por `import()` dinâmico; até lá vale o teto. **Exports:** `useDungeonReturn(state, everyMs?)` → `{ returnAt, msLeft }`. **Chamado por:** `App.tsx` (→ `CompanionHUD.masmorraRetornoMs`). **Régua:** `hooks/useDungeonReturn.test.tsx` (não reinicia ao reabrir; muda com o estado).
**Sincronização 01/11/2026:** `away` saiu das dependências do memo (a chave `key` já o carrega serializado; `sanitizeDungeonAway` cria um objeto novo a cada render e o memo nunca segurava nada).

### `src/hooks/useRewardReveal.ts`
**Dono de:** a EXECUÇÃO do cronograma da revelação de recompensa (dono, 28/10/2026): quem já estourou (`isShown`), quem está rolando/pousou (`isRolling`/`isLanded`), `skip` (toque pula, sem som) e o som. É o ÚNICO chamador de `playRewardPop`/`playCoinRoll`/`playCoinLand` e guarda a D11 (`sonoLiberado`: aba visível + áudio já liberado por um gesto da sessão). Movimento reduzido / `instant` = tudo no estado final e mudo.
**Exports:** `useRewardReveal(steps, { active, instant?, sound? })` · `sonoLiberado()` · `prefersReducedMotion()`.
**Chamado por:** `src/components/games/ResultScreen.tsx`, `DungeonReturnModal.tsx`, `ui/BitsReveal.tsx`. **Régua:** `games/ResultScreen.reveal.render.test.tsx`, `utils/cortes.contract.test.ts` (A-3).

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** export (tipo) `RewardReveal`.

### `src/hooks/useHexOverrides.ts`
**Dono de:** ler do save (`GameState.hexsmith`) o que os itens da Hexsmith equipados reescrevem (`hexOverrides`). Usado por Arena, Masmorra, Pesadelo, Bosque, Desafio e treino do Torneio. Sem Provider = nada.

### `src/hooks/useOcioso.ts` e `src/hooks/useOfertaPendente.ts`

**`useOcioso` e `useOfertaPendente` (12/11/2026, §306):** `useOcioso({ view, naMasmorra, esperando }) → { ocioso, motivo }` lê `utils/atividadeEmCurso.ts` (área de atividade, masmorra, foco em andamento relido a cada 2 s só com `esperando`, `useModalDepth`). `useOfertaPendente(fila, ocioso, onMostrar?) → id | null`: a cabeça da fila só entra com ócio e fica até sair da fila; `onMostrar` roda uma vez. Uso: Vesca em `App.tsx`. `utils/modalDepth` ganhou `useModalDepth()`.

### `src/hooks/useGroveAtaque.ts`

**`useGroveAtaque({ saveId, playerDayTz, enabled, reler }) → boolean` (beta12 §G, 12/11/2026):** lê o `underAttack` de `claPlantio` (`claApi.getPlantio`) só com memória de roda neste aparelho, ao montar, ao voltar ao app e ao voltar à Home, com intervalo mínimo `GROVE_ATAQUE_MIN_MS` (60 s) e sem timer. `bosqueSobAtaque(vista)` é a regra pura (planta de pé, não madura, atacada, ainda sem proteção). Nada vai para o save (`guildNoSave.contract`).

**`colhivel` (23/12/2026, 1 fruto de cada árvore):** `bosqueColhivel(vista)` = qualquer árvore completada do clã com fruto por colher esta semana, lida por `arvoresColhiveis` (`src/utils/groveColhiveis.ts`, módulo puro: o hook da Home não importa o `claApi`); servidor antigo (sem `trees`) cai na planta corrente madura.

**`useGroveEstado(...) → { atacado, cuidavel }` (§333, 13/11/2026):** a MESMA consulta serve os dois sinais; `useGroveAtaque` virou um invólucro que devolve só `atacado`. `bosqueCuidavel(vista)` = planta de pé, não madura e ação do dia sorteável (`canDraw`) ou sorteada (`task`), a condição do botão "Cuidar" do `PlantioVisor`. **§355 (13/11/2026):** `bosqueDefendivel({ atacado, cuidavel }, metaCumprida)` decide o balão dourado do Bosque: só sob ataque, com a meta do dia cumprida (`fioMetaCumprida`) e cuidado do dia por fazer; sem ação possível não há balão.

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** `GroveEstado` = `{ atacado, cuidavel, colhivel }`; export `bosqueColhivel(vista)`. Consulta descartada ou com erro não conta como feita (a próxima volta tenta de novo).

### `src/hooks/useBalaoDouradoIgnorado.ts`

**§383 (14/11/2026):** `useBalaoDouradoIgnorado({ naHome, onDispensar })` → `{ oculto(tipo), ignorar(tipo, dia) }`. O HUD chama `ignorar` quando o balão dourado de evento passa `BALAO_DOURADO_VISIVEL_MS` (5 s) na tela sem toque: soma 1 em `STORAGE_KEYS.BALAO_DOURADO_IGNORADOS` (`registrarIgnorado`, `utils/balaoDourado.ts`) e esconde o balão até a próxima abertura (Home de novo, ou o app de volta ao primeiro plano); no 2º do dia chama `onDispensar` (o `dispensar` do save). **Régua:** `useBalaoDouradoIgnorado.test.tsx`.

### `src/hooks/useBalaoDica.ts`

**§333 (13/11/2026):** `useDicaVistas()` → `[vistas, marcar]` (registro de aparições no aparelho, `STORAGE_KEYS.BALAO_DICAS_VISTAS`, leitura tolerante). `useDicaDourada({ presentes, vistas, bloqueado, onMostrar })` → `{ ativa, encerrar }`: escolhe a dica dourada fora do cooldown quando nada bloqueia (Home na tela e nenhum balão dourado de evento na vez), grava a aparição e a tira do visor em `DICA_DOURADA_VISIVEL_MS`; sai na hora se a condição acabar.

### `src/hooks/useRegenAparencia.ts`
**Dono de:** a fiação do "Gerar de novo" a aparência (Laboratório › Perfil; REGISTRO §34b): só o gesto — a regra de cota, tier e dinheiro é do servidor (`_spriteRegen.js`: débito antes, idempotente por `opId`, devolve se falhar) e a regra de tela é de `utils/spriteRegen.ts`. Caminho de geração à parte do lote (`useSpriteGeneration`): o lote nunca cobra; este só parte por toque, depois de uma confirmação.
**Exports:** `useRegenAparencia({ library, updateLibrary, stages, formId, accountTier, credits, onCredits, onNeedCredits, dayKey, generatingOther })` → `{ availability, working, confirming, notice, ask, cancel, confirm, keepCurrent, useNew }` · tipos `RegenWhy`, `RegenNotice` (`{ why, refunded: boolean | null }`), `UseRegenAparenciaArgs`, `RegenAparencia`.
- `ask` — 1º toque: sem saldo chama `onNeedCredits`; disponível, abre `confirming`.
- `confirm` — acha o `CreatureStage` cuja `creatureFormId` bate com `baseFormOfKey(formId)` (16/11/2026: a chave de uma forma alternativa resolve para a forma base; antes comparava `formId` cru e forma alternativa não achava o estágio); gera um `opId` (`newRegenOpId`), chama `requestSprite` com `regenPaid: { opId }` e reenvia UMA vez com o MESMO `opId` se a rede cair (status 0); no sucesso grava na biblioteca (`recordSprite`, adoção `'ask'`) e `markRegenUsed`, emite o feat `regens` e atualiza o saldo; na falha confere o saldo real por `fetchEntitlement` e só afirma `refunded` quando o saldo não caiu (`month-used` marca o mês como usado; `no-credits` abre os Créditos). Trava `emVoo` contra toque duplo.
- `keepCurrent` descarta o sprite novo (`discardNewSprite`); `useNew` o adota (`tuneVisor`).
**Sincronização 09/12/2026:** novo argumento opcional `linhagem` (`Linhagem` de `utils/referenciaVisual.ts`); `confirm` manda a arte da forma anterior (`urlDaFormaAnterior`) em `referenceImageUrls` do `requestSprite`.
**Chamado por:** `src/App.tsx` (`regenAparencia`), tipos em `src/components/perfil/RegenAparencia.tsx`. **Régua:** `src/components/perfil/RegenAparencia.render.test.tsx`, `useSpriteGeneration.regenerarForma.test.tsx`.

### `src/hooks/useReviewWatcher.ts`
**Dono de:** o acompanhamento do "Pedir revisão do meu Soulmon" (servidor: `review-soulmon.js`, `gm-reviews.js`). O estado de cada pedido mora no SERVIDOR, por forma; o hook só lê.
**Exports:** `useReviewWatcher({ snapshot, onApplyFix, onFinished, now? })` → `ReviewWatcher { current, active, team, sending, error, request }` · tipos `ReviewRequestError` (`network | cooldown | limit | server | no-sprite | null`), `UseReviewWatcherArgs`, `ReviewWatcher`.
- Leitura: `checkReviews` ao montar e ao VOLTAR ao app (`visibilitychange`/`focus`; aba oculta cancela o timer). Com pedido ativo, repete por `reviewPollDelay(idade do mais novo)` (2 min nos primeiros 10 min, 10 min até 24 h); sem pedido ativo, nenhum timer. Trava `busy` impede checagens sobrepostas.
- Ao concluir: `onApplyFix(formId, url)` aplica o sprite novo (só da forma dele) e `onFinished(reports)` avisa UMA vez.
- `request(motivo?)` (`'estilo' | 'recorte'`) — recusa sem `snapshot` ou com `sending`; `isReviewableSpriteUrl` falso vira erro `no-sprite`; `submitReview`; erro mapeia `status 0` → `network`, `review-cooldown` → `cooldown`, 429 → `limit`, resto → `server`, e relê o servidor para a tela dizer a verdade (pedido ativo em outro aparelho).
- `active` = `sending` ou pedido ativo da forma equipada; `team` = ativo e `status 'aguardando-equipe'` (entregue à equipe por e-mail, não à IA).
**Chamado por:** `src/App.tsx` (`reviewWatcher`); tipo de erro em `src/components/ReviewSoulmonRow.tsx`. **Régua:** `src/hooks/useReviewWatcher.test.tsx`. **Regra de negócio:** → `02-REGRAS-DE-NEGOCIO.md`.

### Sincronização 16/11/2026 (delta `b0c1e59c..6b7773143`, verificado em 16/11/2026)
Entradas novas acima: `useRegenAparencia`, `useReviewWatcher`. Já cobertos antes neste arquivo: `useBalaoDica`, `useBalaoDouradoIgnorado`, `useGroveAtaque`, `useLibraryMemory`, `useOcioso`, `useOfertaPendente`, `usePlayerSearch`; `useDialogA11y`, `useItemForm`, `useMailbox`, `useSpriteGeneration`, `GameStateContext`, `useTalentBonus` e os tipos (`activityCatalog`, `attributes`, `categories`, `category-icons`, `progression`, `travessias`) têm a entrada no corpo do arquivo. Nenhum arquivo desta árvore foi apagado no delta.

### `src/hooks/useWindChime.ts`
**Dono de:** agendador do sino de vento da decoração (badaladas aleatórias, D11: aba visível + áudio liberado, sem movimento reduzido).
**Exports:** `useWindChime(ativo)`, `SINO_MIN_MS`, `SINO_MAX_MS`.
**Chamado por:** `src/components/PetStageDecor.tsx`

### `src/hooks/useDesktopNav.ts`

`useDesktopNav({ pronto, view, modais, bondLevel, irPara, abrirFolha })` (27/12/2026): recebe a área ou o prédio pedido pelo mapa 3D do desktop (`watchDesktopNav`, `src/utils/desktopNav.ts`) e navega com as mesmas travas do destino da notificação: espera o app pronto e sem modal, não tira o jogador de área de atividade, o pedido expira em 2 min; área trancada pelo Vínculo (`areaLockedAt`) abre o Mapa, que explica a trava. Uso: `App.tsx`. Régua: `src/hooks/useDesktopNav.render.test.tsx`.

### `src/hooks/useDestinoDaNotificacao.ts`

`useDestinoDaNotificacao({ pronto, view, modais, irPara, abrirFolha, abrirMochila })` (29/11/2026): recebe o destino do toque (URL, service worker, evento da página, plugins do APK) e navega quando não há modal; não sai de área de atividade; pedido expira em 2 min. Uso: `App.tsx`.

### `src/hooks/useBBExclusivo.ts`
**Dono de:** quem entrega a arte do BB (01/12/2026): pool só para free confirmado pelo servidor ou save sem identidade; conta completa gera o exclusivo e tenta de novo (`BB_RETENTAR_MS`, `BB_PENDENTE_MS`; teto do dia ou do orçamento diário = volta no dia UTC seguinte). Após 1 falha ou `BB_DEMORA_MS` (180 s) no cristal mostra `BBDemorando`: esperar (quieto por `BB_SONECA_MS`, 6 h) ou ficar com o do pool (`escolherBBGenerico` → `aplicarBBGenerico`; §P5-BB-DEMORA). **Export:** `useBBExclusivo`. **Chamado por:** `App.tsx`. **Régua:** `useBBExclusivo.test.ts`, `functions/api/generate-sprite.bbExclusivo.test.js`.

**Sync 29/12/2026 (`c8c639d0..8aba8c29`):** a prop `desistir` ⚰️ saiu; com o pool indisponível nasce o bebê genérico (`BB_GENERICO`, `utils/sprites.ts`) em vez de ficar no cristal. Constantes exportadas: `BB_RECONSULTA_MS`, `BB_AVISO_ESGOTADO`, `BB_AVISO_FALHOU_ESCOLHA`, `ateAmanhaUTC`.
