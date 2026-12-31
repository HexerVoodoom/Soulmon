# Dados e save

> **Dono:** doc-redator-arquitetura · **Data:** 29/12/2026 (delta `c8c639d0..8aba8c29`); anterior: 09/12/2026 (lote 4, delta `34c8a1b0..HEAD`: Delta de 09/12/2026 (lote 4) ao fim — `_saveGuard.js`, `save.js`, `agenda`/`agenda.done`, `nightmares.outcomes`, campos novos do `GameState`, `resetGeral`); anterior: 09/11/2026 (delta `5229b1be..62f204e1b`: §2 contagem 180 e §2.12-G (21 campos novos de topo; `strollDiscovered` no `lastDayReport`; `receipt` na conclusão de tarefa), §4.1 `BARRAGE_BEST_2`/`EVO_SEEN_AT`/`FEIRA_DESAFIO`/`FOCO_PLAN_DRAFT`/`FOCO_JOURNEY_KEYS`/`FOCO_JOURNEY_PREFS`/`CHAMA_PAGO`/`CHAMA_AVISO`, §8.1 famílias 32-38, §9.2 chaves do widget redimensionável e do V-Pet); anterior: 02/11/2026 (delta `8649fa426..5229b1be`: §2 contagem 159 e §2.12-F (10 campos novos), §3.3-B `cloudHexForge`/`hexForge`, §4.1 `INTRO_CINEMATICA_VISTA`/`ONBOARDING_VELADO_VISTO`, §6 `diaDeVerdade`, §8.1 famílias 26-31 e `lastLoginAt`/`strayedAt`/`dirClosed`); anterior: 29/10/2026 (delta `f3acead1..e9fe5ef3d`: §2 contagem 149 campos e §2.12-E (campos novos), §2.11 `lastDayReport`, §4.1 chaves novas (`soulmon-evo-recap-v1`, `soulmon-last-active-at`, `soulmon-sync-pending`, …), §4.3 `listLocalKeys`/`readFlagOr`, §5.6 migrações de leitura e §5.7 a régua `saveCompat`); anterior: 11/10/2026 (delta `e71061b8..f3acead1`: §2.12-B campos novos do save); anterior: 30/09/2026 (delta `cfe27cc7..3532ccf5`: §2 campo `crossings` (Passeio + Travessias) e recontagem 96 → 97); anterior: 30/09/2026 (2ª sincronização do dia, delta `ae366480..5edfcfba`: §3 campos `review` e `refugeInvite` (Ateliê da Mente e Refúgio), §4 chave `PICROSS_DAILY_PAID`, §6 `playerDayIso`, §8.1 `rank:` ganha `pending` (duelo aberto); anterior: sincronização `8e6d0d9a..ae366480`: §5.5 migração dos caminhos, chave `ai:sprite:@admin`, `soulmonMeta.creature`); anterior: 29/09/2026 (sincronização da Guilda, delta `38c3ccb5..b657a340`: §8.1 — 11 famílias de chave `coop*` novas, TTL da guilda com Bosque, `storageKeys.ts` com `GUILD_LAST_STAGE` e `GUILD_CLAIMED`, exclusão e exportação); anterior: 27/09/2026 (sincronização do delta `c510c7e4..2336e4e7`: `incubation.notified` ⚰️ — `hydrateSave` não copia mais); anterior: 22/09/2026 (3ª sincronização do dia, delta `cd66940f..cf6315e1`: **91 campos de topo** (entraram `missionPerfectDays` e `minigameBits`), a linha de `gamePoints` ganhou as duas fontes de Bits, `totalPerfectDays` voltou a significar só dia completo REAL, e o `ent:` ganhou `rebirthSpriteResetAt` (#62); anterior: 2ª sincronização do dia, delta `a6c1cd8a..592e2c14`: as marcas "em curso 22/09" do §8 viraram fato datado — `del:done:` reabre no login posterior e é lida por toda rota autorizada, `pushidx` autenticado com a expulsa apagada, coop/`friends[]` na exclusão e no export, `closed:` com TTL; §3.3/§3.4 `excluida`/backup; §4.1 `TERMS_NOTICE_SHOWN`; §4.2 `CONFLICT_BACKUP` por exclusão; anterior no mesmo dia: §8.1/§8.2 reescritos a partir de `04-dados-r2.md` §1 — 25 famílias, TTLs reais, quem apaga na exclusão) · **Estado:** verificado em 27/09/2026 por doc-verificador (delta `c7bca6d0..78ef5367` — contagem refeita com `sed -n '161,537p' src/contexts/GameStateContext.tsx | grep -cE '^  [A-Za-z_][A-Za-z0-9_]*\??:'` → 92 (fim da interface na linha 537); linha `incubation?` conferida contra `Incubation`/`emptyIncubation`/`incubationFor`/`incubationReady`/`INCUBATION_MIN_MS` em `spriteTrigger.ts`, o hidratador em `GameStateContext.tsx`, `rebirth.ts` e `handleUpgradeRevealed`/`handleEvolve` no `App.tsx`); anterior: verificado em 22/09/2026 por doc-verificador (delta `cd66940f..cf6315e1` — contagem refeita com `sed -n '161,521p' src/contexts/GameStateContext.tsx | grep -cE '^  [A-Za-z_][A-Za-z0-9_]*\??:'` → 91; `hydrateSave` e `REBIRTH_SPRITE_RESET_FIELD` conferidos no fonte); anterior: verificado em 22/09/2026 por doc-verificador (delta `a6c1cd8a..592e2c14` — §3.3, §3.4, §4.1, §4.2, §8.1 linhas 3/7/8/11/12/13/15/23 e §8.2 linhas 24/25 conferidas contra o fonte; anterior no mesmo dia: delta `f4086ce0..a6c1cd8a`, QA Rodada 1 — §3.3 `deleted`/410, §4.1 `ACCOUNT_DELETED_NOTICE` + fila `soulmon-telemetry-hidden`, §8.1 `del:`/`del:done:`/`sprite:*`, §8.2 `pushidx:` conferidos símbolo a símbolo contra `cloudSave.ts`, `storageKeys.ts`, `telemetry.ts`, `_accountTombstone.js`, `_pushIdentity.js`, `account.js`; anterior: delta `f02a3166..4a8b8049`, execução das respostas #11–#39 — §2.1 `conquistasHerdadas` e §4.1 `TERMS_NOTICE_SEEN` conferidos símbolo a símbolo; anterior: sincronizado com `2580b73a..dc72579e` em 20/09/2026 por doc-redator-arquitetura)
> **Estado:** verificado em 29/12/2026 por doc-verificador (só as passagens do delta c8c639d0..8aba8c29); anterior: escrito em 09/12/2026 por doc-redator-arquitetura, verificado em 09/12/2026 por doc-verificador (lote 4); anterior: verificado em 09/12/2026 por doc-verificador (lote 1: delta 34c8a1b0..3990a1eb3, áreas Hunt/DreamScene/Hoje/dia atípico/codigos de criador/Strolls/widgets/voz; demais áreas do delta pendentes); anterior: verificado em 16/11/2026 por doc-verificador (delta `b0c1e59c..6b7773143`, só o Delta de 16/11/2026 ao fim, conferido símbolo a símbolo contra o fonte); anterior: verificado em 09/11/2026 por doc-verificador (delta `5229b1be..62f204e1b` conferido símbolo a símbolo contra o fonte; só o que o diff tocou); anterior: verificado em 02/11/2026 por doc-verificador (sincronizado até 5229b1be); anterior: verificado em 29/10/2026 por doc-verificador (delta `f3acead1..e9fe5ef3d`, só as passagens tocadas, conferidas símbolo a símbolo contra `GameStateContext.tsx`, `storageKeys.ts`, `safeStorage.ts`, `sessionReset.ts`, `evoRecap.ts`, `saveCompat.contract.test.ts` e `GameStateContext.hydrate.fuzz2.qa.test.tsx` em `e9fe5ef3d`); anterior: §2.12-B verificada em 11/10/2026 por doc-verificador contra `GameStateContext.tsx` em `f3acead1`; anterior: verificado em 30/09/2026 por doc-mantenedor (delta `cfe27cc7..3532ccf5`, só as passagens tocadas, conferidas símbolo a símbolo contra o fonte em `3532ccf5` — `utils/travessias.ts`, `utils/travessiasSave.ts`, `types/travessias.ts`, `PasseioSheet.tsx`, `adventure.ts` › `adventureOfNight`, `playAreaLots.ts`, `CompanionHUD` › `walkingTo`, `GameStateContext` › `crossings`; sem verificador independente — subagentes `doc-*` não registrados); anterior: verificado em 30/09/2026 por doc-verificador (delta ae366480..5edfcfba — 96 campos de `GameState` (comando corrigido: `??`), 52 chaves de `storageKeys.ts`, `sanitizeReview`/`sanitizeRefugeInvite` e defaults, `playerDayIso`, `rank:…pending` × `duelStart`/`match`/`forfeitPending`/`DUEL_PENDING_MS`); anterior: verificado em 30/09/2026 por doc-mantenedor (sem verificador independente nesta sessão: verificação própria, símbolo a símbolo por `grep` contra o fonte — `_admin.js`, `gmTools.ts`, `corvoAdocao.ts`, `AreaTopBar.tsx`, `npcScale.ts`, `attributes.ts`; só as seções tocadas; delta `8e6d0d9a..ae366480`); anterior: verificado em 29/09/2026 por doc-mantenedor (sem a ferramenta Agent nesta sessão: verificação própria, símbolo a símbolo por `grep` contra o fonte — exports de `_coop.js`/`guild.js`/`_profile.js`, módulos novos de `src/`, constantes e chaves de KV; delta `38c3ccb5..b657a340`, só as seções tocadas; `docsManual`/`docsSemMentira` verdes)
> **Sincronização:** 09/12/2026, delta `34c8a1b0..3990a1eb3` (lote 1: `diaAtipico` no servidor, chaves da ponte do widget), só o Delta de 09/12/2026 ao fim; doc-redator-arquitetura; Estado recarimbado pelo `doc-verificador` (lote 1).
> **Verificação:** `npx vitest run src/contexts src/utils/careCaps.test.ts src/utils/playerDay.contract.test.ts functions/api/save.test.js functions/api/saveId.parity.test.js desktop/renderer/src/cloudSync.test.ts` — em especial `GameStateContext.hydrate.fuzz.test.tsx` (todo campo não-opcional tem linha em `hydrateSave`), `GameStateContext.saveContent.test.tsx`, `GameStateContext.hostile.test.tsx`, `migrateDecor.test.ts` e `functions/api/_kv.fiacao.test.js`.
> **Não cobre:** o que cada regra FAZ com esses campos (→ `02-REGRAS-DE-NEGOCIO.md`), as rotas e credenciais (→ [08-INTEGRACOES-E-DEPLOY.md](08-INTEGRACOES-E-DEPLOY.md)), a arquitetura e as quatro superfícies (→ [05-ARQUITETURA.md](05-ARQUITETURA.md)), função por função (→ `06-REFERENCIA/`).
> **Precedência:** código > teste > `CLAUDE.md` > este documento. Onde discordarem, o código está certo e este doc tem defeito.

---

## 1. O caminho do dado, em uma frase

```
setGameState  →  writeLocal(GAME_STATE)                       [SEMPRE, síncrono]
              →  debounce  →  POST /api/save?id=<saveId>      [3 s, teto de 15 s]
                              → functions/api/save.js
                              → kv(env).put(<saveId>, JSON)   [TTL 1 ano, renovado]
```

E na volta:

```
GET /api/save?id=<saveId>  →  kv(env).getWithMetadata(<saveId>)
                           →  state.accountTier / state.credits SOBRESCRITOS
                              a partir de `ent:<saveId>`      [o servidor manda]
                           →  adoptCloudSave()  →  localStorage  →  reload
```

---

## 2. O `GameState`, campo a campo

**Fonte:** `interface GameState` em `src/contexts/GameStateContext.tsx`.
**Contagem (07/10/2026, Soulsmith: entrou `forge`): 110 campos de topo; 109 com `buildingQuests` (missão por prédio); 108 com `avatarId` (Tarefa C); 107 com `fichaJornada` (PR15b); a de 06/10/2026 era 106** no `export interface GameState` (linhas 193–648 de `src/contexts/GameStateContext.tsx`; o comando abaixo, ancorado no `export interface GameState`, dá **106** em `7c76eaf9`, com `talentPicks`, `equipment` e `bitsOrigin` do combate v3; a tabela de §2.1–§2.9 abaixo cita só parte dos campos acrescentados por outras sessões desde 30/09). Contagem anterior: **96 campos de topo** — `s=$(grep -n '^export interface GameState' src/contexts/GameStateContext.tsx | cut -d: -f1); sed -n "${s},591p" src/contexts/GameStateContext.tsx | grep -cE '^  [A-Za-z_][A-Za-z0-9_]*??:'` → **97** em `3532ccf5` (entrou `crossings`; a interface fecha na linha 591 — ⚰️ 582 até `cfe27cc7`); eram 96 em `5edfcfba` e 94 em `ae366480` (entraram `review` e `refugeInvite`). ⚠️ O intervalo fixo `161,N` citado abaixo já não serve: começa ANTES de `GameState` e conta campos de `ActivityStats` (`sed -n '161,582p'` daria 101, não 96) — o comando acima ancora no `export interface GameState`. Histórico: **92 campos de topo** em 24/09/2026 (`sed -n '161,537p' src/contexts/GameStateContext.tsx | grep -cE '^  [A-Za-z_][A-Za-z0-9_]*\??:'` → 92; ⚰️ o intervalo era `161,521` até entrar `incubation` (WP4.29), que empurrou o fim da interface; eram 91 em 22/09/2026; eram 89 em 21/09/2026 — entraram `missionPerfectDays` e `minigameBits` em `cf6315e1` (decisões do dono #41/#60 e #61/#63); e 88 em 09/09/2026, quando entrou `conquistasHerdadas` em `42b07bec`; extraídos do corpo da
interface, ignorando comentários e campos aninhados). O inventário
(`node scripts/docs-inventario.mjs`) diz **110** porque conta também as
sub-chaves de `soulmonMeta` e de `lastDayReport`, que aqui aparecem dentro da
linha do pai (§2.10 e §2.11).

**Contagem em 29/12/2026: 233 campos de topo** (`GameStateContext.hydrate.fuzz2.qa.test.tsx` → `toBe(233)`; o teste comenta cada campo somado). Entre 09/12 e 29/12/2026 entraram `lista` (D-134, lista de compras do widget; só nome e check, nunca em IA/telemetria; `normalizeLista`), `markKitchen` (D-115; `sanitizeMarkKitchen`, espelho `functions/api/_markKitchen.js`), `pocaoEmCurso` (`sanitizePocaoEmCurso`), `aguardaRookiePropria` (D-32, só `true`), `lastMonthlyRetro` (`AAAA-MM`), `conquistasExtrasPagas` (`sanitizeConquistasExtrasPagas`) e, aninhado, `rest.lastDream` (`{ id, dayKey }`). Todos têm linha em `hydrateSave`; ausentes em save antigo = vazio.

⚰️ Em 09/11/2026 eram **180 campos de topo** (+21 de 02 a 09/11, §2.12-G; `GameStateContext.hydrate.fuzz2.qa.test.tsx` → `toBe(180)`); antes, **contagem em 01/11/2026: 159 campos de topo** (+10 de 30/10 a 01/11, §2.12-F); antes, em 29/10/2026: **149 campos de topo** — o número que `GameStateContext.hydrate.fuzz2.qa.test.tsx` travava então (`camposDeGameState().length`; hoje `toBe(180)`, ver acima; eram 121 em 11/10/2026 e o teste comenta cada campo somado, com data). As tabelas de §2.1–§2.12-D citam só parte; os campos que nasceram entre 14 e 28/10/2026 estão em §2.12-E. A régua "todo campo tem linha própria no `hydrateSave`": §5.7.

**Ao load (29/12/2026):** `carregarSave` roda `curarCelebradoAposReset` depois do reset geral; `ownedBackgrounds` sempre ganha `bg-room` e `bg-cerejeira-bosque-de-cerejeiras`; `equippedDecor.wall = furn-ruinas-fiacao-com-musgo` migra para `floor-left` (`hydrateDecor`).

**Sincroniza para a nuvem?** O corpo do `POST /api/save` é
`JSON.stringify(gameState)` inteiro, então a resposta padrão é **sim**. As
exceções são poucas e estão marcadas: `accountTier` e `credits` são apagados
pelo servidor (`SERVER_OWNED_FIELDS` em `functions/api/save.js`) e devolvidos a
partir do entitlement; `equippedFurniture` é forçado a `undefined` no load e
some no primeiro `JSON.stringify`.

**Default no load** é o que `hydrateSave` (mesmo arquivo) escreve. Onde a coluna
diz "—", o campo é opcional e o padrão É a ausência.

### 2.1 Progresso e vitalidade

| Campo | Tipo | O que guarda | Módulo dono | Default no load | Nuvem |
|---|---|---|---|---|---|
| `healthPoints` | `number` | Corações. Aceita frações de 0.5. | `src/utils/careRules.ts`, `dailyReset.ts` | `min(maxHP, max(0, num(…, maxHP)))` — save sem HP nasce **cheio**, nunca 0 | sim |
| `maxHealthPoints` | `number` | Teto de HP da forma atual. | `src/types/progression.ts` (`MAX_HP_BY_FORM`) | **recalculado** de `evolutionStage` a cada load, nunca lido do save | sim |
| `energyPoints` | `number` | Barras de energia; enche só comendo, zera na virada. | `src/utils/careRules.ts` | `0` | sim |
| `perfectDays` | `number` | Dias completos acumulados desde a última evolução. Só cresce. | `src/utils/dailyReset.ts` | `0` | sim |
| `totalPerfectDays?` | `number` | Contador LIFETIME de dias completos **REAIS** (insumo de `achievements.ts` — `dias-completos-30`, `DIAS_COMPLETOS_PARA_CONQUISTA = 30` — e de `seasons.ts`). ⚠️ Desde a decisão do dono **#41/#60** (22/09/2026) o 🌀 Glitchtama **NÃO** soma aqui, e a missão deixou de lê-lo: o campo significa uma coisa só. | `src/utils/achievements.ts`, `src/utils/dailyReset.ts` | `0` | sim |
| `missionPerfectDays?` | `number` | **Campo novo em `cf6315e1`** (decisão do dono **#41/#60**, 22/09/2026). Dias completos vitalícios **para a MISSÃO** `mission-perfect-30`: reais **mais** os 🌀. Lido **só** por `src/utils/missions.ts`. Escrito pela virada (junto de `totalPerfectDays`) e por `specialItemUse.ts` (só ele). Linha vermelha #20 — save só ACRESCENTA. | `src/utils/missions.ts`, `src/utils/specialItemUse.ts` | `num(loadedState.missionPerfectDays, num(loadedState.totalPerfectDays, 0))` — **herda o vitalício antigo**, que já somava os 🌀, para a missão não andar para trás | sim |
| `conquistasHerdadas?` | `AchievementId[]` | Conquistas abertas por gatilho que NÃO existe mais, gravadas UMA vez no load (decisão #30, 21/09/2026). Hoje só `'dias-completos-30'` (ex-`tasks-100`). A única conquista persistida — todas as outras são derivadas. | `src/utils/achievements.ts` (leitura), `hydrateSave` (escrita) | save com o campo mantém (filtrado por `ACHIEVEMENT_IDS`); sem o campo: `['dias-completos-30']` se `gatilhoAntigoTasks100` (≥ 100 em `completedTasks + activityLog`), senão `[]` | sim |
| `lastDayWasPerfect` | `boolean` | O dia anterior fechou completo. ⚠️ **Escrito e nunca lido** (`grep -rnw lastDayWasPerfect src --include=*.ts --include=*.tsx \| grep -v test` → só tipo, hidrate e a escrita; `lastDayReport.wasPerfect` carrega a mesma informação — QA Rodada 2 `04` §2.1; candidato a morrer). | `src/utils/dailyReset.ts` | `false` | sim |
| `totalXP` | `number` | XP do Vínculo. O NÍVEL nunca é salvo — é `bondLevelFor(totalXP)`. | `src/utils/bond.ts` | `0` | sim |
| `powerPoints` · `harmonyPoints` · `benevolencePoints` | `number` | Os três atributos, que escolhem o galho. | `src/types/attributes.ts` | `0` cada | sim |
| `attributesSinceLastEvolution` | `{ power: number; harmony: number; benevolence: number }` | Atributos ganhos desde a última evolução — é este que decide o galho. | `src/utils/dailyReset.ts` | `{0,0,0}` campo a campo | sim |
| `evolutionStage` | `string` | Id da forma: `'rookie'`, `'{champion\|ultimate\|mega}-{power\|data\|benevolence}'`, `'ultra'`. | `src/types/progression.ts` | `'rookie'` se não for string | sim |
| `currentBranch` | `'power' \| 'harmony' \| 'benevolence'` | Galho corrente. | `src/types/progression.ts` | `'harmony'` para qualquer valor fora do enum | sim |
| `unlockedEvolutions` | `string[]` | Formas já alcançadas (álbum + missões). | `src/utils/missions.ts` | `['rookie']` quando vazio | sim |
| `formReachedAt?` | `Record<string, string>` | Quando cada forma foi alcançada (dia do jogador). Save antigo não tem, e a data **nunca é inventada**. | `src/utils/collectionDates.ts` | `{}` | sim |
| `evolutionLocked?` | `boolean` | O cadeado da página de Evolução. | `src/App.tsx` (`handleEvolve`) | — | sim |
| `degeneratedByHP` | `boolean` | O pet caiu por HP 0. | `src/utils/dailyReset.ts` | `false` | sim |
| `redeemed?` | `boolean` | Já caiu por HP 0 **e subiu de novo**. Cosmético e só no sentido positivo. | `src/App.tsx` | `false` | sim |
| `showRedeemed?` | `boolean` | Exibir a marca da volta — escolha do jogador, padrão não. | `src/App.tsx` | `false` | sim |
| `hideFromPublicList?` | `boolean` | Opt-out da lista pública do Torneio (TORC-5, 02/10/2026): `true` = a pessoa saiu. Só o `true` literal vale no load; o padrão é aparecer. Sobe como `publicHidden` no perfil. | `src/components/SettingsPage.tsx` (via `src/App.tsx`) | `false` | sim |
| `maxActivityCap` | `number` | Teto de atividades da forma. | `src/types/progression.ts` (`FORM_REQUIREMENTS[…].cap`) | derivado do estágio | sim |
| `lastResetDate` | `string` | `toDateString()` da última virada. É a chave do MOTOR de virada (`dayKeyOf`), **não** o dia do jogador. | `src/utils/dailyReset.ts`, `habitRhythm.ts` | `new Date().toDateString()` | sim |
| `rebirth?` | `RebirthRecord \| null` | O registro do Renascimento. **Nunca é apagado** — é ele que impede a segunda vez. | `src/utils/rebirth.ts` | — (ausência = jamais renasceu, nunca inferido) | sim |

### 2.2 Atividades, tarefas e histórico

| Campo | Tipo | O que guarda | Módulo dono | Default no load | Nuvem |
|---|---|---|---|---|---|
| `activities` | `Activity[]` | Os hábitos. Cada um: `id`, `name`, `category`, `emoji`, `steps[]`, `weekDays[]`, `alarm?`, `completedToday?`, `lastCompletedDate?`, `schedule?`, `anchor?`. | `src/types/taskModel.ts` (`normalizeSchedule`) | `[]`; item sem `id` string é **descartado**; `steps` sempre vira array (a virada faz `.length` nele) | sim |
| `tasks` | `Task[]` | As tarefas. Campos novos todos OPCIONAIS: `effort?`, `status?`, `startDate?`, `postponedCount?`, `createdAt?`, `lastTouchedAt?`, `focusDate?`, `ice?` (Prioridades, §313: `{tempo, esforco, recompensa, urgencia}`, 1–5; ausente ou quebrado = não classificada). | `src/utils/taskTriage.ts` | `[]`; item sem `id` string é **descartado** | sim |
| `completedTasks` | `CompletedTask[]` | Histórico de tarefas avulsas concluídas, com `effort` **carregado** (sem ele a virada cobraria coração de quem fez tudo) e `wasHaunted?`. | `src/utils/carePattern.ts` | `[]`; régua deliberadamente MAIS frouxa — só o NULLISH sai, porque histórico descartado não volta | sim |
| `activityStats` | `ActivityStats` | `{ [activityId]: { name, emoji, category, completionCount } }`. | `src/App.tsx` | entrada nullish removida; `name`/`emoji`/`completionCount` completados | sim |
| `activityLog?` | `string[]` | Timestamps ISO das ATIVIDADES concluídas. Existe porque `completedTasks` só recebe tarefa avulsa — sem isto o ritmo de cuidado ficava cego para o hábito. | `src/utils/carePattern.ts` | `[]` | sim |
| `habitRhythms?` | `Record<string, HabitRhythm>` | Constância por hábito: `done[]`, `missed[]`, `shielded[]`, `shields`, `totalDone`, `lastCompletedDate?`. Fica FORA da `Activity` porque a virada reescreve o array de atividades inteiro. | `src/utils/habitRhythm.ts` | `{}`; **cada entrada** é normalizada (`{a:{}}` chegava em `applyMissedDay` e derrubava a virada); `totalDone ≥ done.length` | sim |

### 2.3 Cuidado, cocô e tetos

| Campo | Tipo | O que guarda | Módulo dono | Default no load | Nuvem |
|---|---|---|---|---|---|
| `careCaps?` | `CareCaps` | **Onde os tetos de cuidado moram**: `feedTimes` (timestamps da janela de 1 h) e `rubHeal` (`{date, healed}` do dia). | `src/utils/careCaps.ts` | `mergeCareCaps(save, legado do localStorage, Date.now())` — idempotente | sim |
| `foodInventory` | `Record<string, number>` | A pastinha, por emoji de item. | `src/utils/specialItemUse.ts`, `shopBuy.ts` | valores viram inteiro ≥ 0 e entrada zerada é **removida** | sim |
| `poopEventsScheduled` | `number[]` | Instantes agendados dos cocôs do dia. | `src/hooks/useCareSystem.ts` | só números finitos (`'x'` viraria `NaN` e o cocô nunca mais apareceria) | sim |
| `poopEventsShown` | `number[]` | Índices que realmente apareceram na tela (o pulado por sono não penaliza). | `src/hooks/useCareSystem.ts` | idem | sim |
| `poopEventsCompleted` | `number[]` | Índices já limpos. | `src/hooks/useCareSystem.ts` | idem | sim |
| `poopPenaltyClockAt` | `number` | Relógio (epoch ms) do dreno de 6 h. | `src/utils/poopDrain.ts` | **`0` sempre** — restaurar o timestamp cru fazia o dreno cobrar as horas em que a pessoa não estava lá | sim (mas chega sempre zerado) |
| `poopDrainCharge?` | `{ day: string; hearts: number }` | Quanto o dreno já cobrou no DIA DO JOGADOR — é o que faz o teto ser diário, e não por tick. | `src/utils/poopDrain.ts` | só sobrevive com `day` string | sim |
| `glitchtamaUsadoEm?` / `glitchtamaCarry?` | `number` / `number` | Instante (ms) do último uso do 🌀 (buff +10% e cooldown de 7 dias) e a fração do +10% ainda não creditada. Espelho monotônico no servidor (`_glitchtama.js`). | `src/utils/glitchtamaBuff.ts` | timestamp absurdo no futuro vira "agora"; ausência = nunca usou, ninguém fica travado; carry limitado a [0,1) | sim |
| `glitchtamaDrop?` | `{ week: string; dropped: number }` | Teto semanal do DROP raro do Glitchtama na masmorra (1%/marco, 1/semana, REGISTRO §226). `week` = segunda-feira do dia do jogador. | `src/utils/glitchtamaDrop.ts` | só sobrevive com `week` string; ausência = nenhum drop na semana |
| `dungeonHp?` | `{ frac: number; at: number }` | **Campo novo de 08/10/2026** (descida idle da Masmorra). HP do jogador na masmorra: fração do máximo (0..1) + epoch ms da medida. NUNCA se lê direto: `hpAgora(state, now)` soma a regeneração por timestamp (`DUNGEON_HP_REGEN_FULL_HOURS` = 4). Cliente apenas — não compra vantagem. | `src/utils/dungeonIdle.ts` (`hpAgora`, `gravarHp`, `podeDescer`, `msAteDescer`); escrita em `DungeonGame` | `hydrateSave` aperta a [0,1] e descarta lixo; ausência = HP cheio, nunca dívida | sim |
| `minigameBits?` | `{ day: string; earned: number }` | **Campo novo em `cf6315e1`** (decisão do dono **#61/#63**, 22/09/2026). Ledger do teto diário de 💠 de **minijogo** (`MINIGAME_BITS_PER_DAY = 150`); `day` é o **dia do jogador**. Os Bits do **dia completo** (`BITS_PER_COMPLETE_DAY = 100`) **não** passam por aqui. No save e não no `localStorage` pelo mesmo motivo do `careCaps`/`poopDrainCharge`/`glitchtamaUse`: teto que se fura trocando de aparelho não é teto. | `src/utils/currencies.ts` (`creditMinigameBits`, `minigameBitsToday`, `remainingMinigameBits`) | só sobrevive com `day` string; ausência = dia inteiro disponível, nunca dívida | sim |
| `restDaysLeft?` · `restWeekKey?` | `number` · `string` | A folga da semana (`REST_DAYS_PER_WEEK`) e a segunda-feira a que ela pertence. | `src/utils/dailyReset.ts` (`restWeekKeyFor`) | `undefined` — ausência tem de significar "folga inteira", nunca "já gasta" | sim |
| `petPassive?` | `string` | O traço de nascimento. | `src/utils/passives.ts` | **`rollPetPassive()`** quando ausente — save sem traço ganha um no load | sim |

### 2.4 Noite: descanso, sonhos, pesadelos, aventuras

| Campo | Tipo | O que guarda | Módulo dono | Default no load | Nuvem |
|---|---|---|---|---|---|
| `rest?` | `RestState` | `window` (a janela escolhida), `nights[]` (`{date, sleptAt?, wokeAt?, onTime}`, cortado em `MAX_NIGHTS`), `dreams[]`, `dreamDates?` (`Record<dreamId, dayKey>` — a PRIMEIRA data de cada sonho, carimbada por `collectDream` (o id sorteado vem de `rollDream`; quem chama é o `App.tsx`), lida pelo "#NN · data" do Dex), `hideMetrics?`, `playerDayTz`. **Só agregados por noite** — nunca série de sensor. | `src/utils/restWindow.ts` | `hydrateRest`: `rest: {}` derrubava a árvore no primeiro render; noite sem `date` é descartada; `onTime` inválido vira `false` (o valor NEUTRO); `dreamDates` só sobrevive com entradas string→string não vazias (o resto some, nunca vira data inventada). ⚠️ Até 20/09/2026 (`8bc55437`) `hydrateRest` DESCARTAVA `dreamDates` a cada load — o save gravava, a abertura seguinte apagava, e a coleção voltava a "sem data". | sim |
| `nightmares?` | `NightmareState` | `fought[]` (dias já combatidos, teto de 30; um por dia do jogador, §149) e `pending?`; ciclo do sonho bom (`lurkDays`/`goodDream`/`goodDreams`); e `outcomes?` (06/12/2026, ver Delta de 09/12/2026 lote 4). | `src/utils/nightmares.ts` | `hydrateNightmares`: `fought` sempre array de string | sim |
| `adventures?` | `Array<{ id: string; day: string }>` | O diário de aventuras, com a data da PRIMEIRA vez. **Não paga nada** — nenhum Bit, item ou atributo depende dele. | `src/utils/adventure.ts` | entrada malformada é descartada, o load nunca cai | sim |
| `playLog?` | `PlayLog` | `date` da última brincadeira + `buff` de Bits do próximo minijogo. **Nunca** pode ser lido por dia completo, HP ou evolução. | `src/utils/petNeeds.ts` | `hydratePlayLog`: sem `date` string não existe registro; buff com `multiplier` não-numérico é descartado | sim |
| `steps?` | `StepsRecord` | **Só o agregado do dia**: `{date, baseline, today}`. Nunca série bruta, horário ou localização. | `src/utils/steps.ts` | `hydrateSteps`: sem `date` string, `undefined`; `baseline`/`today` ≥ 0 | sim |
| `stepsConsent?` | `'granted' \| 'declined'` | A resposta à tela de consentimento de passos. `'declined'` é PERMANENTE. | `src/utils/steps.ts` | só os dois valores conhecidos sobrevivem; o resto vira `undefined` = "ainda não perguntei" | sim |

### 2.5 Rituais e humor

| Campo | Tipo | O que guarda | Módulo dono | Default no load | Nuvem |
|---|---|---|---|---|---|
| `lastCheckInDate?` | `string` | Dia do jogador do último check-in concluído. | `src/utils/rituals.ts` (`needsCheckIn`) | `str(…)` | sim |
| `lastWeeklyReportDate?` | `string` | Dia do último relatório semanal mostrado (checado por SEMANA). | `src/utils/rituals.ts` | `str(…)` | sim |
| `lastFreshStartDate?` | `string` | Dia do último recomeço aceito. | `src/utils/rituals.ts` (`applyFreshStart`) | `str(…)` | sim |
| `moodLog?` | `Array<{ date: string; mood: 1..5 }>` | Check-in de humor. **Nunca alimenta pontuação.** | `src/utils/mood.ts` | entrada sem `date` string ou `mood` numérico é filtrada | sim |
| `lastDayReport?` | objeto (§2.11) | O relatório do dia anterior, escrito na virada. | `src/utils/dailyReset.ts` | só sobrevive como objeto **com `date` string** (lixo truthy abriria o modal vazio) | sim |
| `firstDay?` | `FirstDayProgress \| null` | Os três gestos do primeiro dia. Some sozinho na virada. | `src/utils/firstDay.ts` | `normalizeFirstDay(…) ?? undefined` | sim |
| `memoriesShown?` | `number[]` | Marcos de memória (30/90) já mostrados. | `src/utils/memories.ts` | só números | sim |

### 2.6 Economia e coleções

| Campo | Tipo | O que guarda | Módulo dono | Default no load | Nuvem |
|---|---|---|---|---|---|
| `gamePoints` | `number` | **Bits**. Duas fontes desde 22/09/2026: a virada credita `BITS_PER_COMPLETE_DAY` (100) a cada dia completo, e os minijogos creditam até `MINIGAME_BITS_PER_DAY` (150) por dia do jogador, com ledger em `minigameBits` (o nome do campo foi mantido). | `src/utils/currencies.ts` | `0` | sim |
| `emblems?` | `number` | **Emblemas** — a moeda do Torneio. | `src/utils/currencies.ts` | `0` | sim |
| `credits?` | `number` | **Créditos** — comprados com dinheiro real. Espelho apenas: a verdade é `ent:<saveId>`. | `functions/api/_entitlements.js` | `0` | ❌ **removido no POST**, devolvido pelo servidor no GET |
| `accountTier?` | `'demo' \| 'paid'` | O tier da conta. Espelho, mesma regra dos Créditos. | `functions/api/_entitlements.js` | `'demo'` só quando o save diz `'demo'`; qualquer outra coisa vira `'paid'` (saves anteriores ao campo são adotados como pagos) | ❌ **removido no POST**, devolvido no GET |
| `ownedBackgrounds` | `string[]` | Cenários comprados. | `src/utils/backgrounds.ts` | `Set([...lidos, 'bg-room'])` — o cenário grátis é sempre possuído | sim |
| `equippedBackground` | `string \| null` | Cenário equipado. | `src/utils/backgrounds.ts` | `null` | sim |
| `ownedFurniture?` | `string[]` | Decorações compradas. | `src/utils/shop.ts` | `[]` | sim |
| `equippedDecor?` | `Partial<Record<SlotId, string>>` | Um item de decoração por espaço do palco. | `src/utils/petStage.ts` | `hydrateDecor(migrateDecor(loaded))` — §5.2 | sim |
| `equippedFurniture?` | `string \| null` | ⚰️ **Depreciado.** Só existe para migrar. | — | forçado a `undefined`, some no primeiro `JSON.stringify` | não (some) |
| `droppedItems?` | `string[]` | Ids de item de loja que JÁ dropou (destrava a compra). ⚠️ **Lido e nunca escrito**: o leitor é `StatsPage.tsx` (jornada); ⚰️ esta linha dizia "escrito por `shop.ts` (`unlock:'drop'`)" — `grep -n "'drop'" src/utils/shop.ts` → 0, o escritor não existe (QA Rodada 2 `04` §2.1). | — (nenhum escritor) | `[]` | sim |
| `bestiary?` | `string[]` | Inimigos da masmorra já enfrentados (`linha-tier`). Só cresce. | `src/utils/dungeon.ts` (`enemyKey`) | `[]` | sim |
| `incubation?` | `Incubation` (`{ v: 1, since: Record<formId, string> }` — ⚰️ `notified: string[]` saiu em `4b87fee0`, 27/09/2026) | WP4.29 (D-G8b/D-G8c, 22/09/2026) — a incubação: `formId` → instante em que a forma ficou **apta** (não "gerando"; sem relação com o acervo de sprites). O gesto de evoluir só completa depois de `INCUBATION_MIN_MS`. O `since` de uma forma **nunca é apagado dentro da mesma criatura** (degenerar e re-subir reaproveita o relógio, parecer R-L); **zera** (`emptyIncubation()`) no Renascimento e na troca de criatura do upgrade demo→pago (`handleUpgradeRevealed`). | `src/utils/spriteTrigger.ts` (`incubationFor`, idempotente); escrito por um efeito do `App.tsx`, conferido em `handleEvolve` (`incubationReady`) | `undefined` se ausente/não-objeto/`since` inválido; senão só pares forma→string sobrevivem; `notified` de save antigo **não é copiado** (descartado em silêncio). Data inválida **não** é filtrada: `incubationReady` responde `true` para relógio corrompido e para forma sem registro (save antigo não ganha relógio novo) | sim |
| `weeklyMissions?` | `WeeklyMissionProgress` | `{week, counts, claimed}` da semana ISO corrente. | `src/utils/weeklyMissions.ts` (`forWeek`) | `undefined` se `week` não for string — a leitura seguinte devolve semana vazia | sim |
| `buildingQuests?` | `BuildingQuestState` | Missão por prédio + materiais (07/10/2026): `{day, visited[], claimed[], materials{id→0..99}}`. `day` = dia do JOGADOR; dia novo zera `visited`/`claimed` na leitura, o estoque passa. | `src/utils/buildingQuests.ts` (`sanitizeBuildingQuests`); servidor `_buildingQuests.js` (lista fechada de materiais, clamp 0..99) | `undefined` se `day` não for string; ids fora da lista caem | sim |
| `buildingIntrosSeen?` | `string[]` | Lista legada das apresentações por lote (saíram em 29/11/2026); hoje guarda o "visto" do mensageiro (`npc.mensageiro`). | `src/utils/buildingIntro.ts` |
| `areaIntrosSeen?` | `string[]` | Áreas cuja intro de 1ª visita já apareceu (29/11/2026), gravado ao mostrar; ausente = `[]`. Servidor: `_areaIntros.js`. | `src/utils/areaIntro.ts` |
| `focusLoot?` | `FocusLootLedger` | Recompensas do Pomodoro: dia do jogador, itens concedidos (0..8) e ids de foco já creditados. Materiais são somados a `buildingQuests.materials`; comidas a `foodInventory`. | `src/utils/focusExpedition.ts` (`sanitizeFocusLoot`, `applyFocusLoot`); `functions/api/_focusLoot.js` | ledger inválido vira `undefined`; máximo oito itens/recibos | sim |
| `season?` | `SeasonProgressState` | Estado da estação corrente. | `src/utils/seasons.ts` | `undefined` — a primeira virada tira a foto | sim |
| `dungeonKills?` · `dungeonRunsCompleted?` · `dinoBest?` | `number` | Contadores LIFETIME das missões. | `src/utils/missions.ts` | `0` cada — valor não-numérico viraria `NaN` permanente e a missão ficaria impossível | sim |
| `review?` | `ReviewState` (`{ cards, lastSessionDay? }`) | **Campo novo de 30/09/2026** (Ateliê da Mente, Revisão da Malha). Os cartões que a PESSOA escreve e a caixa de Leitner de cada um. Mora no save — e não no aparelho — porque é conteúdo dela: perder ao trocar de celular seria perder o que escreveu. Teto `REVIEW_MAX_CARDS`. | `src/utils/mente/revisao.ts` (`sanitizeReview`) | `{ cards: [] }` — cartão malformado é DESCARTADO, a varredura é limitada a um múltiplo de `REVIEW_MAX_CARDS`, lixo não derruba o load | sim |
| `refugeInvite?` | `RefugeInviteState` | **Campo novo de 30/09/2026** (convite ao Refúgio). Só DATAS (`lastShownDay`, `dismissedDay`, `acceptedDay`, `silencedUntil`, dia do jogador em ISO) e `dismissStreak` — **nunca o humor que disparou o convite** (dado sensível). Nada paga, nada conta. | `src/utils/refugio/convite.ts` (`sanitizeRefugeInvite`) | `undefined` se não for objeto; `dismissStreak` preso em `0..REFUGE_INVITE_DISMISSALS_TO_SILENCE`; data fora do formato vira `undefined` | sim |
| `crossings?` | `CrossingsState` (`{ opened, active, pending, destination, hidden, doneDay, pickDay, score, trip }`; `pickDay`/`score`/`trip` desde 04/10/2026 — dia da missão escolhida, total de Marcos de Aventura 0–9999 e a viagem da noite `{ day, region }`; todos opcionais num save antigo) | **Campo novo de 30/09/2026** (`3532ccf5`, Passeio + Travessias). Regiões abertas com o dia do jogador, a Travessia escolhida (sem data — não envelhece), os "Fiz" guardados (`pending`, nunca expira), o destino do Passeio e o interruptor. **Só ids, enum, `dayKey` e um booleano** — nada de texto livre, lugar ou foto (parecer 04 R-4). **Nenhum sistema do núcleo lê este campo** (há contrato). Leitura: `?? CROSSINGS_EMPTY`. | `src/utils/travessiasSave.ts` (`normalizeCrossings`; regra em `src/utils/travessias.ts`) | `CROSSINGS_EMPTY` se não for objeto; descarta `RegionId` inválido, casa em `opened`, dia fora de `AAAA-MM-DD`, id de desafio fora de `[a-z0-9-]{1,64}`, região repetida e `pending` já aberta; `destination` só se aberta e ≠ casa — lixo nunca derruba o load | sim |
| `fundadorDias?` / `fundadorUltimoDia?` / `fundadorPremios?` | `number` / `string` (ISO `YYYY-MM-DD` do dia do jogador) / `string[]` (ids da lista fechada de 4) | Conjunto Fundador (REGISTRO §509, 23/11/2026): dias acumulados com ≥1 tarefa/atividade concluída, último dia contado e prêmios concedidos (`founder-fundo`, `founder-moldura`, `founder-retrato`, `furn-cristal-fundador`). **Ausente = save anterior**: na carga, quem tem Soulmon criado recebe os 4 de uma vez (idempotente); conta nova nasce com `fundadorPremios: []`. Servidor: prêmios em UNIÃO, dias nunca diminuem, último dia nunca recua. | `src/utils/fundador.ts`, `functions/api/_fundador.js` | `sanitizeFundadorDias` (0), `sanitizeFundadorUltimoDia`, `sanitizeFundadorPremios` (ausente continua ausente até `concederFundador`) | sim |
| `natalDias?` / `natalPremios?` / `natalPresentes?` / `natalAvisados?` | `string[]` (dias ISO de dezembro/2026) / `string[]` (4 ids) / `number` / `string[]` | Evento de Natal (§P3-NATAL). O servidor escreve os três primeiros no POST do save (dias nunca somem, prêmio concedido nunca sai) e retira posse não concedida; o cliente só escreve `natalAvisados`. | `src/utils/natal.ts`, `functions/api/_natal.js` | `sanitizeNatalDias`, `sanitizeNatalIds`, `sanitizeNatalPresentes` | sim |
| `fundadorAvisados?` | `string[]` (ids da lista fechada de 4) | Conjunto Fundador, aviso (REGISTRO §523, 23/11/2026): prêmios cujo popup JÁ foi mostrado. Pendentes = `fundadorPremios` − `fundadorAvisados`. Ausente = nenhum avisado (conta existente vê o popup uma vez). Servidor: UNIÃO com o gravado. |
| `ownedFrames?` | `string[]` (ids `^[a-z0-9-]{1,40}$`, sem repetição, teto 200) | Cosmético (R8, 04/10/2026): posse de molduras de loja/conquista/evento (as de rank vêm da faixa). `sanitizeOwnedFrames` (load) e `clampOwnedFrames` (`save.js`). Leitura `?? []`. Não é dado pessoal sensível; nunca vai a perfil público ainda. |
| `avatarId?` | `string \| null` | Foto de perfil (Tarefa C, 07/10/2026): id de um NPC da LISTA FECHADA `src/assets/avatares/catalogo.json` (123 miniaturas webp; espelho `functions/api/_avatares.js`, paridade em `utils/avatar.test.ts`). Só o id vai ao save e ao servidor; `save.js` zera (`null`) o que não está na lista, e a moldura equipada (`equippedFrame`) também é conferida contra o catálogo fechado (`functions/api/_frames.js`). O perfil público (`community.js`: `profile`, `publicProfile`, `match.opponent`, linhas de rank) guarda e devolve `avatarId`/`frameId` pelas mesmas listas. Descrição EN é o padrão (`en` no catálogo; PT-BR derivado do slug). Leitura `?? null` → padrão determinístico do saveId (`utils/avatar.ts`). |
| `equippedFrame?` | `string \| null` | Cosmético (R8): a moldura escolhida. `sanitizeEquippedFrame` / `clampFrameId`. Leitura `?? null`. Não existe "sem moldura": `null`, "none", id desconhecido ou que deixou de valer (lugar de Mestre perdido) desenham o frame BÁSICO (`basico`, preto simples, grátis e de todos; `resolveEquippedFrame`/`frameOrBasic`), sem migrar o save — o id antigo fica guardado. |
| `caderno?` | `CadernoEntry[]` (`{ id, day, formato, text, at }`, até 120 × 2000 caracteres) | **Sensível** (04/10/2026): as anotações do Caderno. Sanitizado em `cadernoSave.normalizeEntries` (load) e `clampCaderno` (`save.js`). Nunca em IA/telemetria; exportado e apagado com a conta. |
| `trophies?` | `Array<{ season: string; place: 1\|2\|3 }>` | Troféus de season do Torneio. | `src/utils/seasons.ts`, `functions/api/community.js` | item sem `season` string ou `place` fora de 1..3 é filtrado (viraria medalha fantasma no palco) | sim |
| `talentPicks?` | `string[]` (um id de talento por grau, até `TALENT_POINTS_MAX` = 48; ids da árvore antiga voltam como ponto livre, REGISTRO §TALENTOS-48) | Combate v3 (PR7): os talentos escolhidos; os pontos NÃO são guardados (= Vínculo, que sai de `totalXP`). `sanitizeTalentPicks` (load, limitado ao Vínculo) e o mesmo no `save.js`; vetor inválido é descartado inteiro (vale 0 no duelo). No load quem roda é `hydrateTalentPicks` (`GameStateContext.tsx`). Árvore de 48 talentos desde 27/12/2026. | `src/utils/talents.ts`, `functions/api/_talents.js` | `[]` | sim |
| `equipment?` | `EquipmentState` (`{ owned: string[], equipped: { nucleo?, carapaca?, rastro? }, fragments }`) | Combate v3 (PR8a/b): o equipamento comprado e o que está nos 3 slots; id fora do catálogo ou slot forjado é descartado peça a peça (`sanitizeEquipment`, cliente e `_equipment.js`). `fragments` teto `FRAGMENTS_MAX` = 999. | `src/utils/equipment.ts`, `functions/api/_equipment.js` | `EMPTY_EQUIPMENT` | sim |
| `forge?` | `ForgeState` (`{ levels: {id→1..5}, picks: {id→('a'|'b')[]} }`) | O Soulsmith (07/10/2026, `utils/forge.ts`): nível por peça e as escolhas dos níveis 2..N. Peça possuída sem registro vale o nível equivalente do tier (sem migração gravada). Saneado no load (`sanitizeForge`) e no `save.js` (`_forge.js`). |
| `bitsOrigin?` | `BitsOrigin` (`{ day, free, fromCredits, paidLeft }`) | Combate v3 (PR8a): a PROCEDÊNCIA dos Bits. `gamePoints` segue um número só; `paidLeft` é quanto dele veio de Crédito (todo gasto consome o pago primeiro), e `free`/`fromCredits` contam o que entrou no dia. ⚠️ Desde §373 (14/11/2026) o campo NÃO gateia nada (o Bit vindo de Crédito paga tudo) e o teto da troca é do servidor (1.000 Bits/dia, `ent.bitsBuy`); segue escrito para compat e telemetria. Sem o campo, nada muda. | `src/utils/bitsOrigin.ts`, `functions/api/_equipment.js` | sem campo (`sanitizeBitsOrigin`) | sim |
| `bondRewardsClaimed?` | `string[]` | As recompensas COSMÉTICAS da escada de Vínculo já entregues. É a única coisa que a escada persiste. | `src/utils/bond.ts` | `[]` | sim |
| `bondDaily?` | `BondDailyLedger` | `{day, spent:{dungeon?, tournament?}}` — o teto diário SUAVE das fontes repetíveis. | `src/utils/bond.ts` | `hydrateBondDaily`: tudo que não for número finito e positivo vira zero; fonte desconhecida é descartada | sim |

### 2.7 Identidade da criatura

| Campo | Tipo | O que guarda | Módulo dono | Default no load | Nuvem |
|---|---|---|---|---|---|
| `soulmonStages?` | `CreatureStage[]` | A árvore de 11 formas do jogador, gerada pelo Oráculo e congelada. | `src/utils/oracle.ts` | item primitivo é filtrado (derrubaria a tela do Pet) | sim |
| `soulmonSkills?` | `Record<FichaStage, StageSkills>` | As duas skills de cada estágio. Persistidas porque o perfil do Oráculo mora só no `localStorage` e **não** vai à nuvem. | `src/utils/soulProfile/ficha/skills.ts` | — | sim |
| `fichaJornada?` | `{ v: 1; estagios: Partial<Record<FichaStage, { galhos; at; plano?; familia? }>> }` | PR15b (Combate v3): a janela de comportamento (`attributesSinceLastEvolution`) gravada na evolução manual sob o estágio que nasce. **Imutável** depois de gravada (degenerar e reevoluir reusa o registro — anti-reroll). Ausente em save de antes do PR15: nada muda até a próxima evolução, e a ficha atual nunca é reescrita. `galhos` é a fonte; `plano`/`familia` são espelho derivado. Zerado quando a criatura é substituída (renascimento, nova leitura). O servidor (PR15c, `functions/api/_fichaJornada.js`) sanea a forma (estágio válido, galhos finitos e com teto, `at` plausível, `familia` na lista fechada das 7), recalcula o `plano` dos `galhos` e faz cumprir a imutabilidade contra o save gravado (estágio já gravado nunca é sobrescrito; a `familia` entra uma vez); nunca recusa o save. Sem o campo, nada muda (reset/renascimento o apagam). Risco aceito pelo dono: ficha escolhida a dedo com o mesmo orçamento. | `src/utils/fichaJornada.ts` | ausente | sim |
| `elementoJornada?` | `{ v: 1; u: number; estagios: Partial<Record<FichaStage, { id; base }>> }` | §232: sorte fixa e elemento de cada estágio. Imutável no servidor (`_elementoJornada.js`). Ausente = save antigo, até a próxima evolução. |
| `soulmonClassTitles?` | `Record<FichaStage, ClassTitle>` | A classe (arquétipo do class-system) de cada estágio. Mesmo motivo de cache. | `src/utils/soulProfile/ficha/classTitle.ts` | — | sim |
| `soulmonMeta?` | objeto (§2.10) | Metadados do Oráculo usados fora da árvore. | `src/utils/oracle.ts`, `petName.ts` | — | sim |
| `spriteLibrary?` | `SpriteLibrary` | O acervo de sprites GERADOS, por forma, e o estado da adoção do visor. **Guarda só a URL** (~120 bytes): base64 aqui iria ao `localStorage` e subiria à KV a cada debounce. | `src/utils/spriteLibrary.ts` | `normalizeSpriteLibrary` devolve acervo vazio para qualquer coisa estranha — e acervo vazio é a arte de RESERVA, que nunca é erro | sim |
| `eggType?` | `StarterId` (`industrial`\|`nascente`\|`alento`\|`vida`\|`meteoro`) | Campo legado só lido pelo HUD, sorteado entre os 5 iniciais. **Migração (20/10/2026):** save com `'ignar'`/`'lumel'`/`'serah'` (e id desconhecido) passa por `migrateEggType` → `meteoro`/`alento`/`vida`/`meteoro`; nenhum outro campo muda. | `src/utils/sprites.ts` (`migrateEggType`, `RETIRED_LINE_STAND_IN`) | `migrateEggType(loaded ?? localStorage(EGG_TYPE))` (padrão `meteoro`) | sim |
| `demoCharacterId?` | `DemoCharacterId` = os 5 iniciais (`industrial`/`nascente`/`alento`/`vida`/`meteoro`, desde 07/10/2026) **ou** os 6 antigos (`kaelen`/`orrin`/`thalindra`/`igni`/`nautilu`/`astrase`) | Qual personagem pronto foi escolhido. Os 6 antigos não são mais oferecidos, mas save antigo continua carregando e renderizando. | `src/utils/sprites.ts` (`DEMO_CHARACTER_IDS`) | só os 11 ids conhecidos sobrevivem (`hydrateSave`, `DEMO_CHARACTER_IDS.find`) | sim |
| `demoLocal?` | `true` | **Demo local** (07/10/2026): save que nunca sai do aparelho — sem nuvem, sem XP, sem compra, sem PvP (`02-REGRAS-DE-NEGOCIO.md` §62). NÃO é `accountTier: 'demo'`. | `src/utils/demoMode.ts` (`isDemoMode`) | só `true` literal sobrevive | **não**: `cloudSave` recusa o save demo |
| `demoTint?` | `number` | Tonalidade do personagem do demo. `0` = original; `1..3` = as três. **Cosmético, zero mecânica.** | `src/utils/monetization.ts` | `0` | sim |
| `bornAt?` | `string` | O dia (do jogador) em que a criatura nasceu. **Nunca é inferido** em save antigo, e o upgrade não o reescreve. | `src/utils/anniversary.ts` | `undefined` se não for string — jamais um fallback calculado | sim |

### 2.8 Social

| Campo | Tipo | O que guarda | Módulo dono | Default no load | Nuvem |
|---|---|---|---|---|---|
| `pvpEnabled?` | `boolean` | Opt-in do PvP assíncrono. É o **portão do `pushProfile`**: com ele falso, nada é publicado no diretório. | `src/utils/community.ts`, `functions/api/community.js` | `false` | sim |
| `friends?` | `string[]` | Amigos aceitos (até 5), por id de perfil público. | `src/utils/community.ts` | `[]` | sim |

### 2.9 Onboarding, consentimento e oferta

| Campo | Tipo | O que guarda | Módulo dono | Default no load | Nuvem |
|---|---|---|---|---|---|
| `soulGoal?` · `soulStruggle?` | `string` | O "porquê" do usuário, respondido antes de qualquer mecânica. **Texto livre sobre a vida da pessoa** — é o campo mais sensível do save. | `src/utils/goalToCategory.ts` | `''` | sim |
| `consent?` | `ConsentRecord` | Quando (ISO) e QUAL versão de cada documento foi aceita. Um booleano não diz a que texto a pessoa disse sim. | `src/utils/consent.ts` (`normalizeConsent`) | `normalizeConsent(…)`; ausência **nunca** vira bloqueio | sim |
| `offerShownWeek?` | `string` | Semana ISO em que a oferta do value moment apareceu. O cap é sobre ter OFERECIDO. | `src/utils/offerMoment.ts` | `undefined` | sim |
| `offerDismissed?` | `boolean` | O jogador dispensou o convite PARA SEMPRE. Terminal de propósito. | `src/utils/offerMoment.ts` | `false` | sim |
| `playerDayTz?` | `PlayerDayAnchor` | O fuso FIXO em que o dia do jogador é contado. §6. | `src/utils/playerDay.ts` | `resolvePlayerDayAnchor(…)` — a do save VENCE | sim |

### 2.10 `soulmonMeta` (aninhado)

| Sub-chave | Tipo | O que guarda |
|---|---|---|
| `seed?` | `number` | A semente do Oráculo (permite regerar). |
| `baseName` | `string` | O nome da ESPÉCIE, gerado pelo Oráculo. |
| `petName?` | `string` | O nome que o JOGADOR deu. Ausente em quem manteve a sugestão; quem lê usa `soulmonDisplayName`, que cai no `baseName`. **Nunca sobrescreve `baseName`.** |
| `dominantElement?` · `dominantAlignment?` · `dominantRealm?` | `ElementId` · `AlignmentId` · `RealmId` | Os eixos dominantes da leitura. |
| `creature?` | `'corvo'` | (29/09/2026) Criatura de arte fixa adotada no lugar da gerada — hoje só o corvinho do administrador (`adoptCorvo`). Qualquer outro valor é descartado no load; `spriteLineOf` lê daqui. |

### 2.11 `lastDayReport` (aninhado)

`date`, `done`, `total`, `required`, `heartsLost`, `wasPerfect`,
`energyWasFull?`, `perfectDays`, `degenerated`, `welcomeBack?`,
`shieldsSpent?`, `daysAway?`, `weeklyRelief?`, `heartsRecovered?`,
`restDayUsed?`, `restDaysLeft?`; e, acrescentados depois de 11/10/2026: `gaugeGain?` (pontos de gauge que entraram na virada — o recap da evolução calcula `antes = depois − ganho`), `evolutionPoints?` (o gauge DEPOIS da virada), `hungerHeartsLost?` (corações que a fome tirou desde o resumo anterior, REGISTRO §45), `heartsAnimSeen?` (a animação de quebra dos corações já rodou NESTE relatório — mora dentro do relatório para a virada gravar um novo e a marca sumir sozinha; só `true` literal vale, lixo é descartado em `hydrateSave`; régua `GameStateContext.heartsAnimSeen.test.tsx`) e `pardonReason?` (qual perdão agiu, `utils/pardonReason.ts`).

⚠️ `restDayUsed` existe porque **perdão que a pessoa não soube que recebeu faz a
cobrança da semana seguinte parecer arbitrária** — a UI conta que a folga foi
usada.

### 2.12 O que a hidratação faz, e por quê

`hydrateSave` não é higiene decorativa: `/api/save` valida apenas que `state` é
um objeto, então **o TIPO de cada campo é dado não confiável** (vem da nuvem,
pode ter sido editado à mão). Um `tasks: {}` ou um `activities: 3` passa direto
por `?? padrão` e só explode dentro do updater da virada, que roda no mount — a
árvore do React desmonta e o usuário fica na **tela branca PERMANENTE**, porque
toda carga seguinte lê o mesmo save.

Os quatro ajudantes que fazem o que o `??` não faz: `arr` (é array?), `num` (é
número finito?), `obj` (é mapa simples, nem array nem null?) e `str` (é string?),
mais `strArr`/`numArr`.

⚠️ **Regra que não pode ser quebrada:** *todo campo não-opcional de `GameState`
precisa de linha em `hydrateSave`*. Faltaram `activities` e `healthPoints` por
muito tempo, e o resultado era literalmente a tela branca — inclusive para um
`{}` adotado da nuvem, porque `adoptCloudSave` grava qualquer objeto simples.
O guard é `src/contexts/GameStateContext.hydrate.fuzz.test.tsx`.

Ordem do inicializador: `readLocal(GAME_STATE)` → `JSON.parse` (array e
primitivo são **recusados**, não convertidos) → `hydrateSave` dentro de
`try/catch` → em qualquer falha, `freshGameState()`.

### 2.12-B Campos acrescentados em 11/10/2026 (delta `e71061b8..f3acead1`)

Todos entram com fallback `?? padrão` no load e sincronizam com a nuvem; o fuzz de hidratação (`GameStateContext.hydrate.fuzz.test.tsx`) cobre cada um.

| Campo | Tipo | O que guarda | Dono |
|---|---|---|---|
| `evolutionPoints` | `number` | **gauge de evolução** (critério de evolução). Ausente/corrompido → migra de `perfectDays` na mesma fração da barra (idempotente) | `utils/evolutionGauge.ts` (`hydrateEvolutionPoints`) |
| `premiumFood?` | `{day, dropped, used, week, weekDropped}` | tetos da comida premium (drop por dia/semana, uso por dia) | `utils/premiumFood.ts` |
| `dungeonHp?` | `{frac, at}` | HP persistente da descida idle (fração do máximo + instante, lido por `hpAgora`) | `utils/dungeonIdle.ts` |
| `dungeonAway?` | `DungeonAway` | **Campo novo de 11/10/2026** (REGISTRO §36): a descida que continua sozinha — camada, lugar na escada (0..6), HP, energia do especial, semente, instantâneo do jogador, marco pago, `since`. **Presente = o Soulmon está NA MASMORRA** (ocupado; plaquinha na Home). Ausente = em casa. Hidratação: registro inteiro ou nada (`sanitizeDungeonAway`, faixas presas). Não sobe `SAVE_SCHEMA_VERSION` (campo novo com `??`). A conta de quem ficou fora é `utils/dungeonAway.ts › applyDungeonAway`. | `utils/dungeonIdle.ts` · `utils/dungeonAway.ts` |
| `buildingQuests?` | `BuildingQuestState` | missão do dia por prédio | `utils/buildingQuests.ts` |
| `buildingIntrosSeen?` | `string[]` | Lista legada das apresentações por lote (saíram em 29/11/2026); hoje guarda o "visto" do mensageiro (`npc.mensageiro`). | `src/utils/buildingIntro.ts` |
| `areaIntrosSeen?` | `string[]` | Áreas cuja intro de 1ª visita já apareceu (29/11/2026), gravado ao mostrar; ausente = `[]`. Servidor: `_areaIntros.js`. | `src/utils/areaIntro.ts` |
| `lastCelebratedLevel?` | `number` | último nível do Vínculo celebrado (Level Up uma vez por nível) | `utils/levelUp.ts` |
| `focusLoot?` | `FocusLootLedger` | ganhos da expedição da Oficina do Foco | `utils/focusExpedition.ts` |
| `guildDonatedItem?` | `string \| null` | item doado ao slot da casa da guilda | `utils/guildHouse.ts` |
| `guildMission?` | `{day, returnAt} \| null` | missão da Feira/Arena em curso (Solmon fora da Home) | `utils/guildMission.ts` |
| `mealRhythm?` / `mealRitual?` | settings / registro | três janelas de refeição e o registro do rito | `utils/mealRhythm.ts` |
| `forge?` | `ForgeState` | Soulsmith: níveis das peças e materiais | `utils/forge.ts` |
| `demoCharacterId?` / `demoLocal?` | id / `boolean` | demo local com os 5 iniciais (nunca sobe com XP/compras) | `utils/demoMode.ts` |
| `repeatEveryDays?` / `wakeOn?` | `number` / `string` | em atividade/tarefa: repetição a cada N dias e data de reativação | `types/taskModel.ts` |

#### 2.12-C Campos acrescentados em 13/10/2026 (beta-2, frente B — REGISTRO §40)

Quatro campos opcionais, com sanitize no `hydrateSave` (lixo → ausente) e **sem subir `SAVE_SCHEMA_VERSION`** (campo novo com `??`). `fuzz2`: 124 → **128** (somar às demais frentes no merge).

| Campo | Tipo | O que guarda | Dono |
|---|---|---|---|
| `hunger?` | `{v: 0..100, at: ms}` | a FOME medida no instante `at`; lida SEMPRE por `hungerAt`/`energyStatus` (desce por timestamp, 14 h do cheio ao vazio). Ausente = cheia | `utils/hunger.ts` |
| `energyClock?` | `{at: ms, carry}` | o relógio da regeneração da energia: até onde foi contada e o progresso até a próxima unidade (ponto-ms). Moram no save para o timer não reiniciar ao fechar/navegar. Ausente = nasce na próxima leitura | `utils/hunger.ts` |
| `dungeonDaily?` | `{day: 'AAAA-MM-DD', layers}` | camadas da masmorra COMEÇADAS no dia do jogador (só estatística/compatibilidade: o limite diário de 10 camadas SAIU em 25/10/2026 e nada compara o contador a um teto; a energia é o único limite). Servidor: monotônico (`functions/api/_dayCounters.js`) | `utils/dungeonIdle.ts` |
| `checkIns?` | `{day, claimed: ('morning'\|'afternoon'\|'night')[]}` | janelas de check-in já resgatadas no dia do jogador; sem histórico. Servidor: monotônico | `utils/checkIns.ts` |

#### 2.12-D Campos acrescentados em 19/10/2026 (missão especial diária — REGISTRO §106)

Dois campos opcionais, **sem subir `SAVE_SCHEMA_VERSION`**. Migração: save antigo não tem os campos, então ausente = `undefined`, e toda leitura usa `??` (`stepGoal` ausente vira `DEFAULT_STEP_GOAL`; `specialMission` ausente vira "sem missão ainda", e `resolveSpecialMission` cria a do dia).

| Campo | Tipo | O que guarda | Dono |
|---|---|---|---|
| `specialMission?` | `{day, kind: 'steps'\|'rest', done, goal?, doneDays?, creditedDays?}` | a missão do dia do jogador; `goal` = meta de passos travada para `day` (primeira avaliação do dia; save antigo sem `goal` recebe a meta atual uma vez; a troca no `StepsCard` vale amanhã); `doneDays`/`creditedDays` (listas únicas, teto 7; migram de `lastDone`/`lastCredited` antigos) sobrevivem à troca de dia e impedem crédito duplo. Saneado no load (`sanitizeSpecialMission`); o servidor guarda opaco | `utils/specialMissions.ts` |
| `stepGoal?` | `number` | meta diária de passos escolhida (3000/5000/7000/10000; clamp 1000..30000 em `sanitizeStepGoal`) | `utils/steps.ts` |

Nenhum dado de saúde novo: continua só o agregado diário de passos (`steps`). O servidor não valida o gauge; a recompensa é local ao save.

#### 2.12-E Campos acrescentados entre 14 e 28/10/2026 (delta `f3acead1..e9fe5ef3d`)

Todos opcionais, com sanitizador próprio no `hydrateSave` (ausente/lixo → ausente ou vazio, nunca lança) e **sem subir `SAVE_SCHEMA_VERSION`**. A régua que prende "todo campo tem linha própria" é §5.7. Onde há espelho no servidor, está marcado.

| Campo | Tipo | O que guarda | Dono |
|---|---|---|---|
| `hungerPenalty?` | `{since, paid, unreported}` | penalidade de fome (REGISTRO §45): âncora, janelas de 12 h já resolvidas (anti-dupla) e o que o resumo do dia ainda vai contar | `utils/hungerPenalty.ts` |
| `dailyMissions?` | `DailyMissionsState` | missões diárias dos outros recursos (contagem por evento e as pagas; dia novo zera na leitura, REGISTRO §52) | `utils/dailyMissions.ts` |
| `firstTimes?` | `FirstTimesState` | primeiras vezes (missões únicas, REGISTRO §54). Save de quem já jogava (`totalXP > 0`) é semeado como cumprido e resgatado (`seedFirstTimes`), sem pagar | `utils/dailyMissions.ts` |
| `missionsClaimed?` | `string[]` | conquistas (`MISSIONS`) já resgatadas (REGISTRO §56); resgatar libera a COMPRA no Mercado. Sanitizada pelo servidor, sem teste de servidor (dívida congelada em `saveCompat`) | `utils/missions.ts` |
| `feats?` | `Feats` | feitos vitalícios dos recursos (rodada 6); só valor finito > 0, teto `FEAT_CAP` | `utils/feats.ts` |
| `mapTutorialSeen?` | `boolean` | o tutorial do Mapa já abriu; save com progresso (ou tour de boas-vindas visto) vira `true`, save vazio `false` | `utils/welcomeTourGate.ts` |
| `mindGameTutorials?` | `{eco?, zip?, patches?}` | tutorial da 1ª abertura de Eco/Trilha/Colcha, gravado AO MOSTRAR; ausente/lixo = `{}` | `utils/mente/mindTutorials.ts` |
| `dayPlan?` | `DayPlan` | o que a pessoa marcou para HOJE (reafirmar o dia, REGISTRO §66) | `utils/dayPlan.ts` |
| `chipsStage?` | `{stage, used}` | chips usados no estágio atual, todos os tipos (limite 3, D-97); zera ao evoluir/renascer | `utils/specialItemUse.ts` |
| `dungeonDepthRecord?` | `number` 0..999 | a camada mais funda já limpa; só sobe; saneado inline no `hydrateSave` (mesma regra de `sanitizeDepthRecord`) para não puxar a masmorra ao chunk de entrada | `utils/dungeonIdle.ts` |
| `riftMonth?` | `{m: 'AAAA-MM', best, claimed, base?}` | Endless Rift: score mensal (UTC); registro bom ou nada. Os Créditos do top 3 são pagos pelo servidor (`_riftPayout.js`), nunca lidos daqui | `utils/endlessRift.ts` |
| `rogueDungeon?` | `RogueRun` | incursão do Calabouço roguelike do dia (outro dia = incursão nova na leitura) | `utils/rogueDungeonSave.ts` |
| `dungeonReturnPending?` | `DungeonReturnSummary` | resumo da volta SOZINHA da masmorra, guardado até o aviso ser fechado | `utils/dungeonReturnSummary.ts` |
| `focusKeyDay?` | `string` (dia do jogador) | dia em que o "Prepare to Focus" deu a chave da Focus Workshop | `utils/focusKey.ts` |
| `claReceipts?` | `string[]` (≈ últimos 50) | recibos de prêmio dos prédios do clã já creditados; credita UMA vez por recibo | `utils/claCredit.ts` |
| `bosqueArvores?` | `BosqueArvores` | pico de cada uma das 4 árvores do Bosque e o ano-ciclo de conclusão | `utils/bosqueArvoresSave.ts` |
| `spritePose?` | `{flipX, altitude}` | preferência de pose do sprite; nenhuma regra de jogo a lê; lixo → padrão | `utils/spritePose.ts` |
| `defeatedElements?` | `string[]` | dex de elementos (27/10/2026): ids (20 base + 190 derivados) de inimigos identificados já vencidos. Começa VAZIO para todos (sem retroativo), só cresce; repetido/não-string é descartado. Servidor espelha | `utils/elementDex.ts` |
| `essences?` | `Record<elemento, n>` | essências dos elementos (28/10/2026, REGISTRO §183): só cresce, só coleta. Servidor: monotônico por elemento (`_essences.js`) | `utils/essences.ts` |
| `essenceAway?` | `EssenceAway` | quanto a descida automática já rendeu de essência no dia (teto `ESSENCE_AWAY_DAILY_CAP`). Servidor: monotônico no dia (`_dayCounters.js`) | `utils/essences.ts` |
| `arenaReroll?` | `ArenaReroll` | rerolls dos `ARENA_CHOICES` cards (4 desde §370) da Arena livre no dia do jogador (3 grátis, depois Bits); o contador também é a semente dos cards. Servidor: monotônico no dia | `utils/arenaSorteio.ts` |
| `arenaLadder?` | `number` | a escada da Arena (§222): runs vencidas; decide a forma por rodada e a força dos inimigos. Ausente = 0. Servidor: só cresce | `utils/arena.ts` |

`specialMission?`/`stepGoal?` estão em §2.12-D e `hunger`/`energyClock`/`dungeonDaily`/`checkIns` em §2.12-C. `eggType` agora é `StarterId` (`'industrial' | 'nascente' | 'alento' | 'vida' | 'meteoro'`) — §5.6.


#### 2.12-F Campos acrescentados entre 30/10 e 01/11/2026 (delta `8649fa426..5229b1be`)

Mesma regra de §2.12-E: opcionais, sanitizador próprio no `hydrateSave`, **sem subir `SAVE_SCHEMA_VERSION`**. Onde há espelho no servidor (`functions/api/_*.js`; Pages Functions não importam de `src/`), a paridade é travada por `*.parity.test.js`; o servidor só higieniza a FORMA e **nunca recusa o save**.

| Campo | Tipo | O que guarda | Dono / espelho no servidor |
|---|---|---|---|
| `essenceSpent?` | `Record<string, number>` | gasto ACUMULADO por essência (Poção de Elemento, 30/10): só cresce; o servidor só deixa `essences` baixar pelo aumento dele | `utils/essences.ts` · `_essences.js › enforceEssenceSpent`, `enforceEssences` (agora com 4 argumentos) |
| ⚰️ `evolutionPotion` | — | removido em 30/11/2026: `devolverPocaoPendente` devolve a poção pendente ao inventário na carga e apaga o campo. Novos: item `soulflask` em `foodInventory`, flag `grants.frascoAlma3_2026_11`; no servidor `ent.flaskGiftOp` | `utils/elementPotion.ts`, `utils/potionCosts.ts` |
| `potionElement?` | `string` | elemento que o Soulmon passou a carregar pela última poção consumida numa evolução (lido por `petElementOf`) | `utils/elementPotion.ts` |
| `evolutionCrystal?` | `EvolutionCrystal` | o CRISTAL da evolução (31/10): o jogador tocou Evoluir e a forma nova está sendo desenhada | `utils/evolutionCrystal.ts` (`sanitizeCrystal`) |
| `grants?` | `Grants` | concessões únicas já entregues (REGISTRO §209): flag no save em nuvem para nunca dar 2x; `applyBetaResetGrant` envolve o retorno do hydrate | `utils/betaResetGrant.ts` |
| `hexsmith?` | `HexsmithState` `{owned, equipped}` | a HEXSMITH (01/11, §216): itens que reescrevem elemento/especial/alcance. Posse só cresce (nunca se perde nem se vende); UM equipado por slot (`coroa`, `amuleto`, `garra`, `couraca`, `luvas`, `especial`). Leitura: `?? EMPTY_HEXSMITH` | `utils/hexsmith.ts` · `_hexsmith.js` — ver §3.3-B |
| `conquistasPagas?` | `AchievementId[]` | conquistas cujo prêmio em Bits JÁ foi pago (30/10). Ausente = save anterior: o App semeia com as já abertas, sem Bits retroativos. Os Pontos de Conquista são DERIVADOS, nunca gravados | `utils/achievements.ts` · `_conquistas.js` (`ACHIEVEMENT_IDS`, 15 ids) |
| `conquistasNiveisPagas?` | `AchievementLevelKey[]` | níveis 2/3 cujos Bits já foram pagos (`id@2`); à parte porque o app antigo apaga ids com `@` de `conquistasPagas`. Ausente = semear sem Bits | `utils/achievements.ts` · `_conquistas.js` |
| `conquistasExtrasPagas?` | `AchievementKey[]` | os 3 níveis das 13 conquistas de 20/12/2026 (`id`, `id@2`, `id@3`) já pagos; campo próprio porque app e servidor antigos apagam id desconhecido das outras listas. Ausente com `conquistasPagas` presente = lista vazia (paga o que já cumpriu) | `utils/achievements.ts` · `_conquistas.js` |
| `grants.frasco_pts_<n>` / `grants.frasco_mes_<AAAA-MM>` | `true` | Frasco de Alma já entregue (pontos / assinatura). O `save.js` repõe a marca gravada que faltar no save novo. Concedido: `ent.frascos {pts, meses, gastoPts?, gastoMeses?}` | `utils/flaskRewards.ts` · `_flaskShop.js` |
| `conquistaBase?` | `ConquistaBase` `{diasCompletos, fendas, formas, campeoes, habitos}` | foto do reset geral de 01/12: conquistas contam a partir dela. Ausente = desde zero | `_resetGeral.js` · `_conquistas.js` |
| `conquistaContagem?` | `{evolucoes, megas, elementos}` | o que a foto não deriva: evoluções, chegadas à mega e elementos vencidos desde o reset (o reset apaga) | `utils/achievements.ts`, `utils/elementDex.ts` · `_conquistas.js` |
| `mercMission?` | `MercMissionState` `{day, ordem, activityId, done}` | a missão de UM dia de UMA Ordem da Guilda dos Mercenários (plano do onboarding velado §11); ausente = nunca escolheu | `utils/mercMissionSave.ts` · `_mercMission.js` (só a forma) |
| `libraryAck?` | `{b, e, s}` | tamanhos de `bestiary`, `defeatedElements` e `strayPlayersSeen` na última abertura da Biblioteca (aviso "NEW"); ausente = sem retroativo | `utils/libraryNew.ts` · `_libraryAck.js › sanitizeLibraryAck` (inteiros 0..100 000) |
| `strayPlayersSeen?` | `StrayPlayerSeen[]` | desgarrados de JOGADORES vistos (§213): só cresce; aba Desgarrado da Biblioteca; no servidor, `STRAY_SEEN_MAX` = 200 | `utils/strayPlayers.ts` · `_libraryAck.js › sanitizeStrayPlayersSeen` |
| `librarySeen?` | `string[]` | "já vistos" da Biblioteca (10/11/2026, filtro H17 da aba Other players): ids de jogadores/simulados abertos na Biblioteca ou enfrentados no Torneio/Duelo. ≤ 500 (a mais antiga sai), ids `[A-Za-z0-9_.:-]{1,64}`, sem repetir. **Migra** da chave local `LIBRARY_SEEN` por UNIÃO no `hydrateSave` (save vence na ordem; idempotente; a chave antiga não é apagada); na nuvem adotada de outro aparelho entra por união (`hidratarNuvem`), nunca perde id | `utils/librarySeen.ts` · `hooks/useLibraryMemory.ts` · `_libraryMemory.js › sanitizeLibrarySeen` |
| `libraryForms?` | `Record<string, SeenForm[]>` | formas já vistas de cada Soulmon de outro jogador (10/11/2026): ≤ 500 jogadores × ≤ 8 formas (≤ 20 no contrato), dedupe estágio+URL, URL só de host de sprite permitido (`data:` descartado). Migra da chave local `LIBRARY_FORMS` por união; mesma mesclagem na nuvem adotada | `utils/libraryForms.ts` · `_libraryMemory.js › sanitizeLibraryForms` |

Mudanças em campos que já existiam: `evolutionStage` agora passa por `sanitizeStageId` (migração idempotente: `'bb'` e variantes viram `'bb'`, o resto fica intacto; a forma BB tem HP `BB_MAX_HP` = 1 (era 6 até 25/11/2026; o load apara `healthPoints` ao máximo, idempotente), `utils/bbStage.ts`); o `element` do perfil publicado sai de `petElementOf(gameState)` (elemento do SPRITE), e não mais de `soulmonMeta.dominantElement`.

#### 2.12-G Campos acrescentados entre 02 e 09/11/2026 (delta `5229b1be..62f204e1b`)

Mesma regra de §2.12-E/F: opcionais, sanitizador próprio no `hydrateSave` (save antigo entra `undefined`/vazio e nunca trava), **sem subir `SAVE_SCHEMA_VERSION`**. Só quatro têm trava no servidor (`save.js`, ver [06 api-workers](06-REFERENCIA/api-workers.md)): `widgetFramesOwned`, `dungeonKeyDay`, `elementoJornada` e `arenaLadder`; nos demais o servidor higieniza a FORMA ou repassa o blob.

| Campo | Tipo | O que guarda | Dono / espelho no servidor |
|---|---|---|---|
| `elementoJornada?` | `{ v: 1, u, estagios }` | o REGISTRO do elemento por estágio (§232): `u` = a sorte do Soulmon em [0,1), FIXA; `estagios[rookie…ultra] = { id, base }` (elemento do estágio e a base nº 1, que decide a vantagem). Save sem o campo = nada muda até a próxima evolução | `utils/elementoJornada.ts` (módulo leve, `petElementOf` lê dele; quem ESCREVE é `elementoCombinado.ts`) · `_elementoJornada.js › enforceImmutableElementoJornada` — **sorte e estágios já gravados não mudam** |
| `formasAlt?` | `Record<string, string[]>` | FORMAS ALTERNATIVAS (05/11): por forma (`champion`/`ultimate`/`mega`/`ultra`; nunca rookie nem bb), os elementos já desbloqueados, na ordem — o 1º é a forma original. Quem degenera e evolui de novo para o MESMO estágio com outro elemento (poção elemental) ganha uma forma nova daquele nível | `utils/formasAlternativas.ts` (`sanitizeFormasAlt`); a chave da arte é `forma@elemento` (`VALID_FORM_ID` do `_aiGuard.js` aceita o sufixo) |
| `formaAltEquipada?` | `Record<string, string>` | qual forma alternativa está equipada em cada forma (`formaAltEquipada[formId] = elemento`; ausente = a original). Cosmético: só muda qual desenho a representa; o visor vem de `spriteVisorOf(spriteLibrary, formasAlt, formaAltEquipada)` | `utils/formasAlternativas.ts` (`sanitizeFormaAltEquipada`) |
| `formaSnapshots?` | `FormaSnapshots` | O QUE CADA FORMA CARREGA (09/11, §257): por forma (o id do estágio, mais `@<elemento>` quando há alternativa equipada), uma FOTO do que a define em combate — elemento da poção (`potionElement`), registro do elemento do nível e o par de skills do nível (ataque básico/forma de golpe e especial). Tirada ao SAIR da forma (evoluir, degenerar, trocar), aplicada ao ENTRAR de novo; na queda a poção é limpa. Forma sem foto (save de antes de 09/11, forma nunca vivida) não tem o que restaurar. **Ao carregar** (`carregarSave` em `GameStateContext.tsx`, local e nuvem) o invariante da forma `original` equipada é reaplicado (`forcarOriginal`): elemento (e tipo de ataque) = o base do Soulmon, nunca o da última evolução paralela por poção (11/11, `formaEquipadaRecarga.test.ts`); cura saves já afetados | `utils/formaSnapshot.ts` (`sanitizeFormaSnapshots`; `App.tsx` e `dailyReset.ts` só delegam) |
| `evoStatFloor?` | `{ s, atk, def, spd }` | o PISO de atributo da evolução (REGISTRO §229, «Evoluir nunca reduz»): gravado pelo `handleEvolve`, vale só no estágio `s` | `utils/combate/level.ts` (`sanitizeStatFloor`) · `_combate.js › sanitizeStatFloor`, `statMaxOfStage`, `combatantAt(…, floor)` |
| `chipsReduceStage?` | `{ stage, used }` | chips de REDUÇÃO usados no estágio (limite próprio, `REDUCE_CHIPS_PER_STAGE`) | `sanitizeChipsStage` (o mesmo de `chipsStage`) |
| `dungeonPotions?` | `Record<string, number>` | as POÇÕES de cura que o jogador DEIXOU com o Soulmon na masmorra (08/11, §249): o Soulmon usa uma sozinha a cada queda da descida fora do app e o que sobra volta ao inventário quando a descida acaba. Mora FORA de `dungeonAway` de propósito (o registro da descida é apagado em vários caminhos). Invariante: estoque sem descida viva volta para o inventário (`devolverPocoes`, num `useEffect` do `GameStateProvider`, idempotente); o total inventário + estoque nunca sobe por estas funções. Teto 9999 por tipo | `utils/dungeonPotions.ts` (`sanitizeDungeonPotions`, `HEAL_POTIONS`); o servidor não valida |
| `funSession?` | `{ startedAt, rounds }` | a sessão dos minijogos de diversão (04/11): 1 energia abre `FUN_SESSION_ROUNDS` (3) rodadas de qualquer jogo do Salão (Corrida, PPT, Elemental Fusion, Chuva de Almas) por `FUN_SESSION_MS` (30 min); acabou rodada ou tempo → a próxima cobra mais 1 energia. A porta única é `startFunRound` (pura; recusa devolve a MESMA referência). Ateliê da Mente, Refúgio e Masmorra não entram | `utils/funSession.ts` (`sanitizeFunSession`) |
| `arenaRuns?` | `ArenaReroll` | runs da Arena TERMINADAS no dia (04/11): cada fim de run re-sorteia os `ARENA_CHOICES` cards de graça (entra na semente), sem tocar no `arenaReroll`. Sem valor econômico | `utils/arena.ts` (`sanitizeArenaReroll`); o servidor só repassa |
| `arenaLadder?` | `number` | a ESCADA da Arena (04/11, §222): vitórias de run acumuladas; decide a forma por rodada e a força dos inimigos. Ausente = 0 | `utils/arena.ts` (`sanitizeArenaLadder`) · `_dayCounters.js › enforceArenaLadder` (**só cresce**, teto 999) |
| `bossShards?` | `number` | Fragmento de Boss (03/11): +1 por BOSS vencido no Elemental Fusion; ainda sem uso. Inteiro 0..1 000 000; ausente = 0 | `utils/bossShards.ts` · `_bossShards.js` (`bossShards.parity.test.js`) |
| `glitchtamaDrop?` | `{ week, dropped }` | o drop RARO do 🌀 na masmorra (05/11): semana (segunda, `AAAA-MM-DD`) do último drop e quantos caíram; teto 1 por semana do jogador. Save antigo = nenhum drop na semana | `utils/glitchtamaDrop.ts` (`sanitizeGlitchtamaDrop`) |
| `restaurant?` | `{ buff?, day?, count? }` | o Restaurante do Mercado (05/11): o buff do prato (um por vez, 24 h: `atk`/`def`/`spd`/`regen`, valor limitado ao maior do cardápio — save editado não compra +50 %) e quantos pratos no dia do jogador | `utils/restaurantState.ts` (folha leve, `sanitizeRestaurant`); regra dos pratos em `restaurant.ts` |
| `especialNome?` · `especialNomeAt?` | `string` · `number` | o nome PÚBLICO do especial escolhido pelo jogador (≤ 20 caracteres; `''` = padrão) e quando o servidor o aceitou. **O servidor decide** (filtro de palavrão e troca limitada a 1 por semana) e o cliente reflete a resposta do `POST` do perfil (com aviso em `toast` quando rejeitado/limitado). Só vai no `POST` do perfil quando a pessoa já mexeu | `GameStateContext.tsx` · `_especialNomeRegra.js` (`ESPECIAL_NOME_MAX`, `ESPECIAL_NOME_COOLDOWN_MS` 7 dias) |
| `widgetFramesOwned?` | `string[]` | molduras do widget V-Pet que a EVOLUÇÃO liberou (ids de elemento base; 04/11). As COMPRADAS (dinheiro real) vivem no servidor, em `ent:<saveId>.frames`, e a posse efetiva é a UNIÃO (`effectiveOwnedFrames`). Cosmético. Save antigo = `[]` | `utils/widgetFrames.ts` · `_widgetFrames.js › enforceWidgetFramesOwned` — **o que o cliente manda a mais é descartado** (vale o já gravado + a moldura do elemento do pet para quem evoluiu) |
| `widgetFrame?` | `string \| null` | a moldura ESCOLHIDA (id de elemento base) ou `null`/ausente = a padrão; se a posse some (reembolso), o widget cai na padrão | `utils/widgetFrames.ts` (`sanitizeSelectedWidgetFrame`) · `save.js` (fora de `COUNTER_RING` vira `null`) |
| `mailClaimed?` | `string[]` | as cartas do Mensageiro (Papus, §241) já creditadas, por `mid`; deduplica o crédito do prêmio no cliente (o servidor marca o resgate; o crédito no save é idempotente por esta lista) | `utils/mensageiro.ts` (`sanitizeMailClaimed`) · `save.js` (até 100 ids ≤ 80 caracteres) |
| `dungeonKeyDay?` | `string` (`AAAA-MM-DD`) | o dia do jogador em que a pessoa concluiu a sessão da Oficina do Foco e abriu o Calabouço (§239) | `utils/focusKey.ts` (`sanitizeFocusKeyDay`) · `save.js` — **um dia NOVO só entra se o razão do servidor `fjd:<saveId>:<dia>` tem `done ≥ 1`** (§247; fecha a brecha em que a chave nascia só no aparelho) |
| `journeyCredited?` | `{ day, ids, older? }` | os recibos da JORNADA DO FOCO já creditados no dia mais novo e no anterior (`older`, 29/11/2026: o recibo de ontem que chega depois entra uma vez só) (§247); `ids` únicos, ≤ 60 caracteres, até 80. Quem PAGA é `/api/focus-journey` (razão `fjd:`); o cliente credita no save só o recibo que ainda não está aqui | `utils/focusBoard.ts` (`sanitizeJourneyCredited`) · `save.js` (só a forma) |
| `refugioEnergyDay?` | `string` (`AAAA-MM-DD`) | o dia do jogador em que o Refúgio já devolveu a energia (02/11): concluir UMA atividade (respiração inteira ou 30 bolhas calmas) devolve metade da energia máxima, no máximo 1× por dia somando as duas; sem número nem aviso | `utils/refugio/energia.ts` (`sanitizeRefugioEnergyDay`) |

**Aninhados e de item** (não contam como campo de topo): `lastDayReport.strollDiscovered?: string` — a chave do Soulmon descoberto no Passeio do relatório (`utils/strollDiscovery.ts`; presente = o dia já descobriu); `receipt?` na entrada da conclusão de tarefa (`TaskCompletionReceipt`, `utils/taskUncomplete.ts`) — o que a conclusão rendeu, para o estorno do «Desmarcar»; ausente em entrada antiga. `useTalentBonus.ts` mudou sem campo novo.

### 2.13 O que NUNCA vai para o save

| Coisa | Onde ela vive de verdade | Por quê |
|---|---|---|
| **Nível do Vínculo** (`bondLevel`) | derivado sempre: `bondLevelFor(totalXP)` em `src/utils/bond.ts` | Duas fontes para o mesmo número, uma delas gravada no aparelho, é o footgun 9 na forma mais cara. `hydrateSave` escreve `bondLevel: undefined` explicitamente — se um save adulterado trouxer o nível, ele **não entra no estado**. O gate de PvP (`BOND_PVP_MIN_LEVEL`) usa a MESMA derivação nos dois lados, e quem decide é o servidor (`functions/api/_bond.js`), porque o cliente é editável. |
| **Créditos** e **tier** | `ent:<saveId>` na KV, escrito só por `functions/api/_entitlements.js` | `SERVER_OWNED_FIELDS = ['accountTier', 'credits']` é apagado do POST e sobreposto no GET. Sem isso, bastava editar o `localStorage` para virar assinante. |
| **A série bruta de sono ou de passos** | não existe | Só agregados por noite/dia. É o que mantém o app fora do escopo de dado sensível da LGPD e das exigências de health app do Google Play. |
| **Áudio da transcrição** | não existe | `functions/api/transcribe.js` **repassa**, nunca grava: não há `put` de KV nem de R2 no arquivo, e não pode haver. |
| **`digimonName`** | ⚰️ **não existe mais** (07/09/2026) | O campo é `petName` em todo lugar — cliente, bridge (`pet_name`), chat e push. O servidor conhece **um** nome. |
| **`LEGACY_FORM_TIERS`** | ⚰️ **não existe mais** (07/09/2026) | Eram 57 ids de espécie de franquia no bundle. Id fora do esquema cai em `'rookie'` e o sprite em `fallbackSpriteForStage`, que responde com arte nossa por hash. |
| **`digivolutionSegments` / `digivolutionSegmentsNeeded`** | ⚰️ **saíram em 06/09/2026** | Escritos em todo save e lidos por ninguém. A chave continua no `localStorage` de quem já jogou; é órfã inofensiva. |

---

## 3. Persistência local e cloud save

### 3.1 O efeito do `GameStateProvider`

Um `useEffect` com dependência `[gameState]` faz, nesta ordem:

1. `writeLocal(GAME_STATE, JSON.stringify(gameState))` — **sempre**. Storage cheio
   (`QuotaExceededError`) ou bloqueado não pode derrubar a árvore: o jogo segue em
   memória e o usuário é avisado **uma vez**.
2. Pula o cloud save no primeiro render (o load inicial não é mutação).
3. Garante o `SAVE_ID` (gera `crypto.randomUUID()` se não houver).
4. Agenda o POST.

### 3.2 O debounce, e o teto contra inanição

| Constante | Valor | Papel |
|---|---|---|
| `CLOUD_SAVE_DEBOUNCE_MS` | `3000` | Debounce de **cauda**. É este amortecedor que impede a densidade de gesto de virar densidade de escrita: ~23 mutações de uma sessão cheia colapsam em ~14 POSTs. **Reduzi-lo "para encurtar a janela de conflito" PIORA o 409 e o custo.** |
| `CLOUD_SAVE_MAX_WAIT_MS` | `15000` | **R-4 — teto absoluto de espera.** Um debounce de cauda reinicia a cada mutação: um fluxo sustentado de mutações a menos de 3 s **nunca dispara o POST**, e a nuvem para de receber em silêncio. Com o teto, o POST sai no máximo 15 s depois da PRIMEIRA mutação pendente. |

⚠️ **R-1: nada no callback do timer pode chamar `setGameState`.** O efeito depende
de `[gameState]`; tocar o estado ali reiniciaria o debounce e reagendaria o POST
que acabou de falhar, e **cada gesto do jogador aceleraria o ciclo**. A única
exceção declarada é a reconciliação do `pvpBlocked`, que DESLIGA `pvpEnabled` — e
`pvpEnabled` é justamente o portão do `pushProfile`, então ela FECHA a porta em
vez de bater nela (guard: `GameStateContext.pvpBlocked.test.tsx`).

### 3.3 O caminho de erro tipado (`src/utils/cloudSave.ts`)

**Envio ao sair (29/12/2026).** Ir para segundo plano (`visibilitychange`, `pause`, `pagehide`) dispara o POST que esperava o debounce (`enviarPendente`, `GameStateContext.tsx`); escondido e com corpo abaixo de 20 mil caracteres vai com `keepalive` (`cloudSave.ts` › `postar`). Forja e Feira ganharam o `kind: 'auth'` (401/403/410, `recusaDeConta`). Login de conta sem save na nuvem grava já o `saveId` do e-mail (`restaurarContaNoLogin`).

`cloudSave` devolvia `boolean`, e todo status colapsava em `false` — save perdido
sem ninguém ver. Hoje cada código vira uma CLASSE, e cada classe carrega **por
código** as duas decisões que importam (`CLOUD_SAVE_POLICY`):

| `CloudSaveFailureKind` | Status | `retentavel` | `avisaJogador` |
|---|---|---|---|
| `offline` | `0` (a requisição nem saiu) | sim | não |
| `auth` | `401` | sim | sim |
| `identity` | `403` | **não** (quem conserta é `reconcileSaveId`) | sim |
| `conflict` | `409` (desde 21/10/2026, ADR-004: a `baseRevision` enviada não é a revisão gravada) | **não** (retentar é o loop que se auto-alimenta) | não pelo aviso de falha — quem trata é a **reconciliação** (§3.3-A), que mostra um aviso calmo próprio |
| `stale` | `412` | não | sim |
| `too-large` | `413` | não | sim |
| `server` | `5xx` | sim | não |
| `deleted` | `410` (`account-deleted`, desde `a6c1cd8a` — a conta foi excluída neste ou em outro aparelho; lápide de 30 dias no servidor, §8.1; desde `592e2c14` o corpo traz `deletedAt` em ms e o 410 vem de TODA rota autorizada, não só do save) | **não** (reenviar recriaria o que a pessoa mandou apagar) | sim — mas não é aviso, é PARADA: `reagirContaExcluida({ excluidaEm })` grava `ACCOUNT_DELETED_NOTICE` (com o `DD/MM` e a frase "o servidor libera o e-mail no próximo login"), **guarda o estado local em `CONFLICT_BACKUP` com `motivo: 'account-deleted'`** (desde `592e2c14` — o wipe deixou de ser irrecuperável), remove `GAME_STATE`/`SAVE_ID`/`LAST_CLOUD_SYNC`/`USER_EMAIL`, desloga e recarrega; o portão mostra a frase uma vez. O `cloudLoad` só reage ao 410 se `SAVE_ID` local for o mesmo id (carregar o save de outro id no login não é "minha conta sumiu"). **E o login confere a lápide ANTES de qualquer onboarding** (`checarContaExcluidaNoLogin`, desde `592e2c14`): conta com lápide fica no portão com o aviso; entrar de novo depois da exclusão REABRE no servidor (`auth_time` > `at`, §8.1 linha 23). |
| `client` | outro `4xx` | não | sim |

### 3.3-A Revisão e 409 (ADR-004, adotada em 21/10/2026)

- **Servidor (`functions/api/save.js`):** a revisão mora no METADATA da chave (`{ t, f, r, h }`; `r` = inteiro, registro antigo sem `r` = revisão 0; `h` = SHA-256 do texto gravado). O VALOR continua sendo o state cru — os três leitores do formato (`save.js`, `_bond.js`, `account.js › collect`) não mudam. `GET` devolve `{ found, state, revision }`. `POST { state, baseRevision? }`: sem `baseRevision` grava como antes (cliente em cache, overlay de desktop) e loga `save: escrita sem baseRevision`; base igual grava `r + 1` e devolve `{ ok, revision }`; base diferente com o MESMO `h` devolve `200 { ok, revision, duplicate: true }` (reenvio de um 200 perdido); base diferente com conteúdo diferente devolve **409 `{ error: 'conflict', revision }`** e não grava. A renovação de TTL do `GET` preserva `r` e `h`.
- **Cliente:** a revisão vista fica em `soulmon-save-revision-v1` (`{ saveId, r }`, fora do `GameState`, `src/utils/saveRevision.ts`; apagada no logout). `cloudSave` só manda `baseRevision` quando a revisão gravada é do MESMO `saveId`; o primeiro POST depois da atualização vai sem ela (transição) e passa a ter revisão. `adoptCloudSave`, `restaurarContaNoLogin` e `reconcileSaveId` gravam a revisão adotada.
- **Reconciliação (via própria, R-1):** o 409 só levanta um ref e um contador fora do jogo; o efeito de reconciliação relê a nuvem e aplica `decidirReconciliacao` (`src/utils/saveReconcile.ts`). A nuvem vence (a política que já existia), mas o local recusado vai ANTES para o anel `soulmon-backup-ring-v1` (motivo `conflito-409`; se o anel falhar, a quarentena); sem nenhuma das duas cópias nada é trocado e o POST fica suspenso. Aviso calmo PT/EN apontando Configurações > Seus dados. Nunca heurística por XP (o renascimento baixa XP de propósito). Nuvem indeterminada: até 4 novas leituras com recuo, POST suspenso.
- **Serialização e envio em dúvida (correção do gate adversarial):** `cloudSave` enfileira os POSTs por `saveId` — o seguinte só lê a base (`lerRevisao`) e envia depois que o anterior terminou, para o aparelho não tomar 409 contra a própria escrita. Se um POST com base N termina em falha de rede (status 0, pode ter chegado), fica guardado em memória de módulo "envio em dúvida: base N" (limpo em qualquer resposta HTTP). Um 409 com `revision === N + 1` nesse caso é lido como escrita própria: grava `N + 1` e reenvia o MESMO corpo uma vez; se passar, devolve ok sem reconciliar. Residual: se outro aparelho escreveu exatamente essa revisão e o nosso envio de fato não chegou, o reenvio sobrescreve como antes da ADR-004 (put cego) — só nesse caso raro.
- **Leitura atrasada:** o KV é eventual (~60 s entre PoPs), então o GET da reconciliação pode devolver revisão MENOR que a do 409. O provider guarda a `revision` do 409 e `decidirReconciliacao` recebe `revisaoMinima`: leitura abaixo dela = `esperar` (nova tentativa com recuo, POST suspenso), em vez de adotar e tomar outro 409 a cada ~3 s. O corpo da reconciliação mora em `src/utils/saveReconcileRun.ts`, carregado por `import()` (orçamento de bytes do chunk de entrada).
- **Leitura no boot e ao voltar de ≥ 5 min escondido (D2):** a mesma leitura; só adota se a revisão da nuvem for MAIOR que a vista e não houver mudança pendente. Com pendência, quem decide é o 409 do próximo POST.
- **Intervalo residual (declarado):** o KV não tem compare-and-set — dois POST dentro da janela get→put (e da consistência eventual de ~60 s entre PoPs, ADR-005) ainda podem ler a mesma revisão. A revisão fecha a janela de HORAS (aparelho velho por cima da nuvem), não a de segundos. O overlay de desktop ainda grava sem `baseRevision` (ADR-004 D4 fica para a release dele); o celular recebe o 409 e reconcilia.
- **Rollback:** reverter o código é seguro — o valor da chave nunca mudou de formato; o código antigo só deixa de gravar `r`/`h` no metadata (a revisão volta a 0). Ao re-ligar, um cliente com revisão gravada maior toma 409 uma vez e adota a nuvem com cópia no anel.
- **Réguas:** `functions/api/save.revision.test.js`, `src/utils/saveReconcile.test.ts`, `src/utils/cloudSave.revision.test.ts`, `src/contexts/GameStateContext.revision409.test.tsx`.

**Orçamento de retry, por `saveId` e não por chamada**: `CLOUD_SAVE_RETRY_TETO`
= `3` por `CLOUD_SAVE_RETRY_JANELA_MS` = `10 * 60_000`, com backoff
`CLOUD_SAVE_RETRY_BACKOFF_MS` = `[2000, 8000, 30000]`. Sucesso devolve o
orçamento. Um teto por chamada com ~14 saves/dia viraria 42 requisições
autenticadas/dia contra o Firebase e contra o Pages.

**O carimbo de sincronizado** (`LAST_CLOUD_SYNC`) só é gravado quando o servidor
confirma. Gravá-lo sem checar `res.ok` fazia o app afirmar que o progresso estava
na nuvem depois de um 401 — o jogador trocava de aparelho confiando nisso.

### 3.3-B A forja de HEX pelo servidor (01/11/2026, REGISTRO §216)

`cloudSave.ts › cloudHexForge(saveId, state, itemId)` devolve `HexForgeOutcome` (`{ ok: true, already }` ou `{ ok: false, kind: 'offline' | 'saldo' | 'conflict' | 'server' | 'auth' }`). Entra na MESMA fila dos POSTs do save (`filaDePosts`): primeiro sobe o estado local (`enviarSerializado`), depois chama `POST /api/save?id=&action=hexForge { itemId, baseRevision? }`. O servidor (`save.js`) lê o save GRAVADO, confere o saldo (`_hexsmith.js › forgeOnServer`: poções do elemento em `foodInventory`, `equipment.fragments`, Bits GANHOS = `gamePoints` menos `bitsOrigin.paidLeft`), debita e entrega o HEX numa escrita só (revisão +1) e devolve `hexsmith`, `gamePoints`, `foodInventory`, `equipment` e `bitsOrigin` para o cliente aplicar. Item já possuído = 200 `already`, sem cobrar. Erros: `invalid` 400, saldo (`potions`/`fragments`/`bits`) **402**, `baseRevision` velha **409** `conflict`, sem save 404. Sem rede ou sem confirmação, o cliente NÃO forja localmente. No POST normal do save, `enforceStoredHexOwned` fixa `owned` = o do save gravado (o cliente não acrescenta nem tira; item pedido fora da posse vira `console.warn` e é ignorado); o `equipped` do cliente vale se for de item possuído no slot certo, e o duelo lê os overrides daqui (`_duel.js`). Mesmo intervalo residual get→put do POST normal (ADR-004).

### 3.4 Adoção e reconciliação

| Função | Quando | Regra |
|---|---|---|
| `adoptCloudSave(saveId, state, email?)` | Único caminho que SUBSTITUI o save inteiro (onboarding, "proteger progresso", restaurar, login por e-mail). | **DADO PRIMEIRO, identidade depois.** Se o `writeLocal` do estado falhar, a identidade NÃO troca. Antes eram quatro call sites à mão, na ordem inversa: a identidade trocava sem o dado e o próximo `setGameState` subia o estado ANTIGO sob o `saveId` NOVO, sobrescrevendo o save do outro aparelho em silêncio. Nunca lança; devolve `'ok' \| 'invalid' \| 'storage'`. |
| `reconcileSaveId(email, estadoLocal)` | No login. | 1) `SAVE_ID` já é o derivado → **sai sem tocar a rede**. 2) Chave derivada vazia → **migra** (reaponta e sobe). 3) Chave derivada ocupada → **a NUVEM ganha**, e o local vai para `CONFLICT_BACKUP` ANTES de qualquer troca. 4) Nuvem indeterminada (5xx/offline) → **não migra** — dúvida não move dado. 5) Chave derivada com lápide (410) → `{ estado: 'excluida', saveId, excluidaEm? }` (desde `592e2c14`): nada é movido e `reagirContaExcluida` já correu. **A chave antiga nunca é apagada**, nem no aparelho nem na nuvem. |

O critério de (3) é assimetria de reversão: sobrescrever a nuvem destrói o
progresso de OUTRO aparelho de forma irrecuperável (`save.js` faz `put` cego, sem
versão e sem histórico); "perder" o estado local é recuperável porque ele foi
copiado byte a byte antes.

---

## 4. As chaves de `localStorage`

**Medido em 29/12/2026:** `grep -c "^  [A-Z0-9_]*: '" src/utils/storageKeys.ts` = **132** linhas de chave. Entre 09/12 e 29/12/2026 entraram `GROVE_COLHEITA_CONVITE` (`soulmon-grove-colheita-convite`, convite de colheita já mostrado hoje) e `FUNDO_CRT` (`soulmon-fundo-crt`, filtro anos 90 na Home; `utils/fundoCrt.ts`). As tabelas abaixo não listam todas, e os números do parágrafo seguinte são de 09/09 e 30/09/2026.

**Dono único:** `src/utils/storageKeys.ts`. São **44** em `STORAGE_KEYS` mais **2**
em `RECONCILE_KEYS` = 46 (contagem de 09/09/2026 — ⚠️ em 30/09/2026 `grep -c "^  [A-Z_]*: '" src/utils/storageKeys.ts` dá **52** (eram 51 em `ae366480`; entrou `PICROSS_DAILY_PAID`), com as duas da Guilda no fim da tabela abaixo; extraída das duas tabelas do
arquivo; é o mesmo 46 do inventário).

⚠️ **O prefixo é `soulmon-` desde 07/09/2026** (era `digiapp-`). A única exceção
de forma é `GAME_STATE`, que usa `_` e versão: `soulmon_state_v1` (era
`digiapp_state_v3`).

⚠️ **Nenhum arquivo de `src/` chama `localStorage` direto** — tudo passa por
`src/utils/safeStorage.ts`, e há guard exigindo isso.

### 4.1 `STORAGE_KEYS`

| Chave | Valor | O que guarda | Quem lê / escreve |
|---|---|---|---|
| `GAME_STATE` | `soulmon_state_v1` | O `GameState` serializado. | `GameStateContext.tsx`, `App.tsx`, `cloudSave.ts` |
| `LAST_BAD_DAY` | `soulmon-last-bad-day` | Dia do último dia ruim, para fechar `after_bad_day` **no aparelho**. Nunca é enviada: o que sai é uma FAIXA de distância. | `App.tsx` |
| `AI_SETTINGS` | `soulmon-ai-settings` | Personalidade do pet (`customKeywords` etc.) usada no prompt do chat. | `App.tsx` |
| `THEME` | `soulmon-theme` | `light`/`dark`/`system`. Chave reaproveitada do antigo seletor de skin — valor desconhecido vira `system`. | `ThemeContext.tsx` |
| `LANGUAGE` | `soulmon-language` | `pt-BR` / `en-US`. | `i18n.ts`, `App.tsx`, `GameStateContext.tsx` e **5** componentes — `ErrorBoundary`, `AISettingsModal`, `ConfirmDialog`, `SettingsModal`, `SoulmonOnboarding` (`grep -rl "STORAGE_KEYS.LANGUAGE" src/components`, 10/09/2026) |
| `ONBOARDING_COMPLETE` | `soulmon-onboarding-complete` | O ritual do Oráculo terminou. | `App.tsx` |
| `USER_NAME` | `soulmon-user-name` | O nome do JOGADOR (vai ao ranking público quando o PvP está ligado). | `App.tsx`, `GameStateContext.tsx` |
| `EGG_TYPE` | `soulmon-egg-type` | Linha de sprite genérico; semente do `eggType` do save. | `App.tsx`, `GameStateContext.tsx` |
| `FIRST_TASK_POPUP_SHOWN` | `soulmon-first-task-popup-shown` | O aviso da primeira tarefa já apareceu. | `App.tsx` |
| `RITUAL_OPEN` | `soulmon-ritual-open` | Beta-2 (2.2): o que a pessoa abriu/recolheu na lista do dia (JSON `Record<string, boolean>`, chave `id|d`/`id|p`, teto 200). Preferência de tela do aparelho, não progresso; não vai para a nuvem. | `App.tsx`, `utils/atividadesLista.ts` |
| `NOTIFICATIONS_ENABLED` | `soulmon-notifications-enabled` | O jogador ligou notificações. | `App.tsx` |
| `PWA_INSTALL_DISMISSED` | `soulmon-pwa-install-dismissed` | Dispensou o convite de instalar a PWA. | `InstallPrompt.tsx`, `WelcomePromptModal.tsx` |
| `NOTIFICATION_PROMPT_DISMISSED` | `soulmon-notification-prompt-dismissed` | Dispensou o PRIMEIRO convite de push. | `App.tsx`, `WelcomePromptModal.tsx` |
| `NOTIFICATION_PROMPT_DISMISSED_AT` | `soulmon-notification-prompt-dismissed-at` | QUANDO (epoch ms) — o segundo convite precisa das 24 h. Ausente com a booleana ligada = dispensou antes desta versão, e a espera já passou. | `App.tsx`, `WelcomePromptModal.tsx` |
| `NOTIFICATION_PRIMING_DISMISSED` | `soulmon-notification-priming-dismissed` | Dispensou o SEGUNDO convite. **Não existe terceiro.** | `App.tsx` |
| `SCHEDULED_NOTIFICATIONS` | `soulmon-scheduled-notifications` | Fila local de notificações agendadas. | `notifications.ts` |
| `DAILY_NOTIFICATION_CHECK` | `soulmon-daily-notification-check` | Dia do último varrimento de notificações. | `notifications.ts` |
| `SAVE_ID` | `soulmon-save-id` | A identidade do save neste aparelho (UUID antes do login; derivado do e-mail depois). | `GameStateContext.tsx`, `cloudSave.ts`, `App.tsx`, `entitlements.ts`, `playBilling.ts`, `aiClient.ts`, `SettingsPage.tsx`, `AccountDataSection.tsx` |
| `USER_EMAIL` | `soulmon-user-email` | E-mail normalizado do dono do save. | `cloudSave.ts`, `App.tsx`, `SettingsPage.tsx` |
| `PROTECT_PROMPT_AT` | `soulmon-protect-prompt-at` | Última vez (epoch ms) que o app pediu o e-mail para proteger o progresso. | `App.tsx` |
| `IS_SLEEPING` | `soulmon-is-sleeping` | O pet está dormindo (a cama é DESTE aparelho). | `App.tsx` |
| `FOOD_FEED_TIMES` | `soulmon-food-feed-times` | ⚰️ **LEGADO.** Nada escreve nela. Lida uma vez no load e **apagada** pela migração dos tetos. | `GameStateContext.tsx` (só migração) |
| `RUB_HEAL_DAY` | `soulmon-rub-heal-day` | ⚰️ **LEGADO**, idem. | `GameStateContext.tsx` (só migração) |
| `DAILY_REPORT_SHOWN` | `soulmon-daily-report-shown` | Dia em que o relatório diário já foi exibido (1×/dia). | `App.tsx` |
| `RUB_HINT_SHOWN` | `soulmon-rub-hint-shown` | A dica de esfregar já apareceu. | `CompanionHUD.tsx` |
| `AUTO_SLEEP_ENABLED` · `AUTO_SLEEP_START` · `AUTO_SLEEP_END` | `soulmon-auto-sleep-*` | O sono automático opcional e a janela dele. | `App.tsx`, `SettingsPage.tsx` |
| `DUNGEON_DIFFICULTY` | `soulmon-dungeon-difficulty` | `{week, level}` — a base semanal da masmorra. Semana nova zera. | `dungeon.ts` |
| `DUNGEON_BEST` | `soulmon-dungeon-best` | Melhor placar da masmorra. | `dungeon.ts` |
| `DUNGEON_HEART_DROPS` | `soulmon-dungeon-heart-drops` | `{date, count}` — o teto diário de coraçãozinho dropado (`HEART_DROP_DAILY_CAP`). | `dungeon.ts` |
| `DINO_BEST` | `soulmon-dino-best` | Melhor placar do Dino. | `DinoGame.tsx`, `App.tsx` |
| `PICROSS_DAILY_PAID` | `soulmon-picross-daily-paid` | **Nova em 30/09/2026.** Dia do jogador (ISO, `playerDayIso`) em que o bônus do Picross do dia já foi pago NESTE aparelho. Só do aparelho: não entra no save. | `src/components/mente/PicrossGame.tsx` |
| `EVO_RECAP_SNAPSHOT` | `soulmon-evo-recap-v1` | **Nova em 29/10/2026 (REGISTRO §190).** Snapshot JSON `{date, before, after}` do dia em que o modal da barra de evolução foi mostrado; é também o "visto" (não repete ao recarregar). Só do aparelho. | `utils/evoRecap.ts`, `App.tsx` |
| `LAST_ACTIVE_AT` | `soulmon-last-active-at` | **Nova em 28/10/2026 (REGISTRO §189).** ISO da última vez que o app esteve ativo, carimbado a cada minuto; `decideMissedWindowNight` o lê para contar a noite da janela sem app. | `App.tsx` |
| `SAVE_REVISION` | `soulmon-save-revision-v1` | Revisão do save na nuvem vista por este aparelho `{saveId, r}` (ADR-004, §3.3-A). Da CONTA: fora da allowlist do logout. | `utils/saveRevision.ts`, `cloudSave.ts` |
| `SYNC_PENDING` | `soulmon-sync-pending` | `'1'` = há mudança que a nuvem ainda não confirmou. Escrita a cada mutação, apagada quando o servidor responde ok; o logout a lê para decidir se tenta sincronizar antes de apagar. Persistida para sobreviver a fechar o app offline. | `GameStateContext.tsx`, `saveReconcileRun.ts`, `sessionReset.ts` |
| `GIFTS_CREDITED` | `soulmon-gifts-credited-v1` | gids dos presentes de amigos já creditados neste aparelho (lista JSON, teto 200, FIFO); impede recrédito quando o ack ao servidor se perde. Da conta: o logout apaga. | `utils/giftsCredited.ts`, `community.ts` |
| `PUSH_EVENT_LEDGER` | `soulmon-push-event-ledger` | Ledger dos pushes de EVENTO do dia (fome, energia cheia, cocô, progresso): o que já saiu hoje, para não repetir e para o teto `PUSH_DAILY_CAP` contar. | `NotificationManager.tsx`, `utils/petPushEvents.ts` |
| `SLEEP_REMINDER_ENABLED` | `soulmon-sleep-reminder-enabled` | Lembrete de deitar (30 min antes da janela). Padrão LIGADO: só `'false'` gravado desliga (`readFlagOr`). | `NotificationManager.tsx`, `SettingsPage.tsx` |
| `NIGHT_ARMED_AT` | `soulmon-night-armed-at` | ISO de quando o app foi aberto no período do lembrete de deitar (a noite "armada"); de manhã `decideArmedNight` grava a noite e a limpa. | `App.tsx`, `utils/restWindow.ts` |
| `NOTICE_TOAST_SEEN` / `NOTICE_TOAST_ONCE` | `soulmon-notice-toast-seen` / `soulmon-notice-toast-once` | Balões de aviso acionável já mostrados: `<dia>|<chave>,<chave>` (hoje) e `<chave>,<chave>` (uma vez na vida, `termos`) (REGISTRO §56). | `App.tsx` |
| `MAIL_ANNOUNCED` | `soulmon-mail-announced` | `mid` das cartas novas que o Papus já anunciou neste aparelho (CSV, até 50); só o aviso da fila (REGISTRO §246). | `App.tsx` |
| `DUNGEON_SPEED` | `soulmon-dungeon-speed` | Velocidade da cena de combate da masmorra (1/2/3), preferência do aparelho (REGISTRO §36). Sobrevive ao logout. | `DungeonGame.tsx`, `utils/dungeonIdle.ts` |
| `BARRAGE_BEST_2` | `soulmon-barrage-best-2` | Recorde local do modo Avançado da Chuva de Almas (o Comum segue em `BARRAGE_BEST`). Aparelho. | `SoulBarrage.tsx` |
| `MATCH3_BEST` / `BARRAGE_BEST` | `soulmon-match3-best` / `soulmon-barrage-best` | Melhor pontuação do Elemental Fusion e do Soul Barrage, no aparelho (como o recorde da Corrida). | `Match3Game.tsx`, `SoulBarrage.tsx` |
| `PICROSS_BASE_PAID` | `soulmon-picross-base-paid` | `{day, ids}` — desenhos do Picross cuja BASE já foi paga hoje (QA L04-02; repetir o mesmo desenho no mesmo dia não paga de novo). | `PicrossGame.tsx` |
| `FEIRA_DESAFIO` | `soulmon-feira-desafio` | O desafio que a volta da Missão trouxe HOJE (`{ day, k, done }`; 04/11). Só do aparelho, nunca no save — inimigo de um dia anterior não cumprido «escapou». | `utils/feiraDesafio.ts` |
| `FEIRA_EVENTO_VISTO` | `soulmon-feira-evento-visto` | Último evento da volta da Feira que a fila já mostrou (`<k>:<kind>:<dia>`), gravado ao MOSTRAR. | `App.tsx` |
| `GENERATE_CHARACTER_UNTIL` / `GENERATE_CHARACTER_USES` | `soulmon-generate-character-until` / `soulmon-generate-character-uses` | Espera (ms epoch) do botão "Gerar personagem" e quantos usos do "Gerar Soulmon" (teste fechado) já foram gastos neste aparelho. | `App.tsx`, `utils/generateCharacterUses.ts` |
| `EVO_SEEN_AT` | `soulmon-evo-seen-at` | Faixa de evoluções (04/11): o `at` (relógio do SERVIDOR) do último aviso do feed já mostrado neste aparelho. | `components/EvoBanner.tsx` |
| `LIBRARY_SEEN` | `soulmon-library-seen` | O que a pessoa já viu na Biblioteca. **Desde 10/11/2026 a fonte é `GameState.librarySeen` (nuvem); esta chave só é LIDA (migração por união) e nunca apagada** (sem provider de jogo ainda recebe a escrita). | `utils/librarySeen.ts` |
| `INTRO_CINEMATICA_VISTA` | `soulmon-intro-cinematica-vista` | ONBOARDING_VELADO: a introdução cinematográfica pré-login já tocou (aparelho). | `components/onboarding/intro/IntroCinematica` |
| `ONBOARDING_VELADO_VISTO` | `soulmon-onboarding-velado-visto` | ONBOARDING_VELADO: a sequência narrativa (puzzle/tarefa/alimentar/duelo) já foi vista (aparelho). | `components/onboarding/sequencia/` |
| `LIBRARY_FORMS` | `soulmon-library-forms` | Formas já vistas de cada Soulmon de outro jogador (`{ id: SeenForm[] }`, ≤ 8 por criatura, só host de sprite permitido). Desde 10/11/2026 a fonte é `GameState.libraryForms` (nuvem); a chave só é LIDA (migração por união), nunca apagada. Antes: aparelho, fora do save em nuvem (REGISTRO §210). | `utils/libraryForms.ts` |
| `FOCO_PLAN_DRAFT` | `soulmon-foco-plan-draft` | Rascunho do planejamento da sessão: sobrevive a fechar a folha e a recarregar. Aparelho. | `components/play/OficinaPlano.tsx` |
| `FOCO_JOURNEY_KEYS` / `FOCO_JOURNEY_PREFS` | `soulmon-foco-journey-keys` / `soulmon-foco-journey-prefs` | Jornada do foco (§247): as chaves da sessão em preparo no quadro da Oficina; e o ritmo e o cenário escolhidos por último. Aparelho; quem paga a jornada é o servidor (`/api/focus-journey`). | `components/play/FocusBoard.tsx`, `utils/focusBoard.ts` |
| `CHAMA_PAGO` / `CHAMA_AVISO` | `soulmon-chama-pago` / `soulmon-chama-aviso` | CHAMA (trataka, 04/11): o último dia (`AAAA-MM-DD`) em que a sessão concluída pagou os Bits fixos; e o aviso de segurança da 1ª vez já foi visto (`'1'`). Aparelho. | `components/refugio/ChamaGame.tsx` |
| `FOCO_WORKSHOP_PLAN` / `FOCO_WORKSHOPS` | `soulmon-foco-workshop-plan` / `soulmon-foco-workshops` | Plano da sessão de foco (Prepare to Focus → Focus Workshop) e as oficinas do aparelho; a CHAVE do dia vive no save (`focusKeyDay`). | `PrepararFocoSheet.tsx`, `OficinaSheet.tsx` |
| `SAVE_QUARANTINE` | `soulmon-save-quarantine-v1` | **Nova em 20/10/2026 (L08-01, REGISTRO §158).** `{formato, salvoEm, saveId, motivo, cru, cortado?}` — o texto do `GAME_STATE` que não virou estado (JSON ilegível, não-objeto, `hydrateSave` lançou) ou o local atrasado antes de adotar a nuvem. Guardado ANTES de qualquer sobrescrita, corte em 1.000.000 caracteres, idempotente; sobrevive ao logout (rastro forense). | `src/utils/saveQuarantine.ts`, `GameStateContext.tsx` |
| `LOCAL_STALE` | `soulmon-local-stale-v1` | **Nova em 20/10/2026 (L08-02).** Marca de que o último `writeLocal(GAME_STATE)` falhou (cota): o local pode estar atrás da nuvem. No boot, com `SAVE_ID`, vira carga degradada: não posta até ler a nuvem (encontrada = adotada). Apagada quando a gravação volta e no logout. | `GameStateContext.tsx` |
| `BACKUP_RING` | `soulmon-backup-ring-v1` | **Nova em 20/10/2026 (L08-03, REGISTRO §158).** `{formato, copias:[{saveId, salvoEm, motivo, state}]}`, no máximo 3 (a mais antiga sai; encolhe se a cota negar). Recebe a cópia do logout (só com progresso ou texto cru ilegível) e o valor anterior do `CONFLICT_BACKUP` antes de ele ser sobrescrito. Sobrevive ao logout. Nenhum leitor no app ainda (L08-04, pergunta ao dono). | `src/utils/backupRing.ts`, `sessionReset.ts`, `cloudSave.ts` |
| `SOUND_MUTED` | `soulmon-sound-muted` | Mudo global. **Sem a chave, `readFlag` devolve `false` e o som NASCE LIGADO** — coerente para SFX, que só saem por gesto. | `sounds.ts`, `telemetry.ts`, `EvolutionPath.tsx` |
| `SOUND_CATEGORY_VOLUMES` | `soulmon-sound-category-volumes` | Volume por categoria (0..1, JSON). Chave NOVA: `SOUND_MUTED` não foi renomeada, só se ACRESCENTA. | `audioBus.ts` |
| `SOUND_MUSIC_OFF` / `SOUND_MUSIC_VERSION` | `soulmon-sound-music-off` / `soulmon-sound-music-version` | (19/10/2026, REGISTRO §129) Preferência única "Música" (tema, combate e Pesadelo): polaridade "off", ausente = ligada; a marca guarda a migração `migrarPreferenciaDeMusica`. Dono: `musicaLigada()` em `audioBus.ts`. | `audioBus.ts` |
| `SOUND_TRACK_ENABLED` | `soulmon-sound-track-enabled` | ⚰️ LEGADA desde a §129 (só a migração a lê e remove; também `SOUND_THEME_OFF` e `SOUND_PREFS_VERSION`). Trilha ligada. **Polaridade invertida de propósito**: a chave guarda LIGADA, então sem ela `readFlag` devolve `false` e a trilha nasce DESLIGADA (⚠️ 19/10/2026: **não mais** — `readFlagOr(..., true)`, a chave nasce LIGADA e quem gravou `false` segue desligado; `docs/SOM.md` §11.2; 19/10/2026: a chave cobre também o Pesadelo, `docs/SOM.md` §12) — pendurar trilha no mudo global seria autoplay, que a D11 veta. | `audioBus.ts` |
| `TERMS_NOTICE_SEEN` | `soulmon-terms-notice-seen` | Versão dos termos/política cujo banner de atualização já foi visto (decisão #24, 21/09/2026). Sem ela, quem aceitou versão anterior vê o banner uma vez. | `termsNotice.ts`, `App.tsx` |
| `ACCOUNT_DELETED_NOTICE` | `soulmon-account-deleted-notice` | A frase do portão depois de um 410 `account-deleted` (§3.3). Escrita por `reagirContaExcluida`/`gravarAvisoContaExcluida` (com a data desde `592e2c14`), **lida e apagada uma vez** pelo inicializador de estado do `SoulmonOnboarding` — não reaparece na abertura seguinte. Desde `a6c1cd8a`. | `cloudSave.ts`, `SoulmonOnboarding.tsx` |
| `TERMS_NOTICE_SHOWN` | `soulmon-terms-notice-shown` | A `marcaAvisoTermos(...)` da versão cuja PRIMEIRA exibição do banner já aconteceu — distinta de `TERMS_NOTICE_SEEN` (dispensado): é o que põe o banner em posição 1 da fila de avisos da Home só na primeira vez (`App.tsx` › `termsNoticePrimeiraVez`). Desde `592e2c14` (QA Rodada 2 A3). | `App.tsx` |
| `GUILD_LAST_STAGE` | `soulmon-guild-last-stage` | O que ESTE aparelho já viu do Bosque (`GroveLocal`: `gid`, último estágio reconhecido, datas dos marcos, marco pendente, cenários já entregues). Estado de UI, **nunca de jogo**; o ponteiro da guilda é do servidor (`guildNoSave.contract.test.ts`). | `groveLocal.ts`, `useGroveWatch.ts`, `GuildSheet.tsx` |
| `GUILD_CLAIMED` | `soulmon-guild-claimed` | Os RECIBOS opacos dos resgates da Feira que este aparelho já creditou (impedem o segundo crédito de Emblemas se o KV devolver 200 duas vezes). Só recibos: sem nome, guilda ou quantia. | `guildClaimLocal.ts`, `GuildSheet.tsx` |
| `FOCO_TIMER` | `soulmon-foco-timer` | O timer da Oficina do Foco em curso (modo, fase, `endAt`). Só do aparelho, fora do save. |
| `FOCO_SESSIONS` | `soulmon-foco-sessions` | Os "foquei" dos últimos 14 dias (contagem + minutos por dia). Aparelho, fora do save. |
| `CADERNO` | `soulmon-caderno` | **Legada** (1ª versão do Caderno, só aparelho): lida UMA vez para migrar as anotações para `GameState.caderno` e apagada em seguida. |
| `NPC_FALA_VISTA` | `soulmon-npc-fala-vista` | Lista (JSON, até 64) de `area:lote` cujo NPC já digitou a fala uma vez neste aparelho (rodada 7 · J2): depois a fala aparece inteira. Conveniência de aparelho, fora do save. | `NpcSpeech.tsx` |
| `FOCO_VIBRATE` | `soulmon-foco-vibrate` | A vibração ao fim do foco; ligada por padrão (só `'false'` desliga). Aparelho. |
| `FUNDO_CRT` | `soulmon-fundo-crt` | Filtro de tela anos 90 no fundo da Home (27/12/2026); só `'true'` liga. Aparelho, sobrevive ao logout, fora do save. Migração: nenhuma, sem a chave fica desligado. Rollback: reverter o código, a chave que sobrar é ignorada. | `utils/fundoCrt.ts`, `SettingsPage.tsx`, `CompanionHUD.tsx` |
| `FCM_TOKEN` | `soulmon-fcm-token` | O token FCM deste aparelho. | `notifications.ts` |
| `LAST_CLOUD_SYNC` | `soulmon-last-cloud-sync` | ISO do último save confirmado PELO SERVIDOR. | `cloudSave.ts`, `SettingsPage.tsx` |
| `ORACLE_FORM` | `soulmon-oracle-form` | Estado do formulário da página do Oráculo (ferramenta de criação). | `OraclePage.tsx` |
| `ORACLE_DRAFT` | `soulmon-oracle-draft` | Rascunho do ritual: fechar o app no item 15 de 20 não perde as respostas. Apagado na geração, no `finish()` e no muro de idade. **Nunca guarda e-mail, consentimento, idade nem o resultado.** | `oracleDraft.ts` |
| `GATE_DRAFT` | `soulmon-gate-draft` | Rascunho do trecho ANTES da escolha grátis/completo. | `gateDraft.ts` |
| `SOULMON_PROFILE` | `soulmon-profile` | O perfil da alma gerado no onboarding (input + seed; `fichaVersao: 2` nos pets criados desde 26/12/2026, ausente nos antigos). **Mora só neste aparelho e NÃO vai à nuvem** — é por isso que `soulmonSkills`/`soulmonClassTitles` são cacheados no save. Contém nome, data, hora e local de nascimento. | `SoulmonOnboarding.tsx`, `PetPage.tsx`, `App.tsx`, `GameStateContext.tsx` (só o fuso, via `onboardingTimeZone`) |
| `TUTORIAL_COMPLETE` | `soulmon-tutorial-complete` | O segundo onboarding (tutorial + 1ª tarefa) terminou. | `App.tsx` |
| `WELCOME_TOUR_SHOWN` | `soulmon-welcome-tour-shown` | O tour do corvo (`WelcomeTour`) foi visto ou pulado neste aparelho (07/10/2026). Local, fora do save. | `App.tsx` |
| `PENDING_LOGIN_EMAIL` | `soulmon-pending-login-email` | O e-mail entre o envio do link de login e o retorno (o Firebase exige reconfirmar). | `auth.ts` |
| `SLEEP_STARTED_AT` | `soulmon-sleep-started-at` | ISO de quando o pet deitou — a "outra ponta" da noite, lida ao acordar para `recordNight` gravar deitar E acordar. | `App.tsx` |
| `MORNING_DREAM_SHOWN` | `soulmon-morning-dream-shown` | Dia da última manhã em que o sonho foi mostrado. Um por dia: o MODAL do sonho é SÓ entre 4h e 12h e SÓ uma vez. Fora da janela, ou com o pesadelo no slot, o sonho é coletado em silêncio no dex (`rest.dreams`), sem modal (§149, `dreamMode`). | `App.tsx` |
| `DAY_WOKE` | `soulmon-day-woke` | Dia do JOGADOR em que o Soulmon foi acordado pela última vez neste aparelho (19/10/2026). Sem a marca de hoje, a Home mostra o pet dormindo à espera do gesto de acordar. Apresentação pura: não é o sono real (`IS_SLEEPING`) e não toca dreno, cocô nem janela de descanso. | `App.tsx` |

Fora da tabela, de propósito (moram no próprio módulo, como `K_QUEUE`): as duas
filas da telemetria em `src/utils/telemetry.ts` — `soulmon-telemetry-queue`
(`K_QUEUE`, teto `MAX_QUEUE`) e, desde `a6c1cd8a`, **`soulmon-telemetry-hidden`**
(`K_HIDDEN`, teto `MAX_HIDDEN = 50`): o que `track` gerou com a aba OCULTA,
com o dia carimbado na hora, à espera de `drainHiddenTelemetry` quando a aba
volta. ⚰️ Até `f4086ce0` o evento em aba oculta era descartado — e o `day_active`
da virada (timer de 30 s que não para em segundo plano) morria à meia-noite.
As duas são apagadas juntas por `setTelemetryEnabled(false)`.

⚰️ **`soulmon-demo-tasks-created-today` foi aposentada em 26/08/2026** — era o
contador do cap DIÁRIO de criação no demo, que virou teto TOTAL
(`DEMO_ACTIVITY_TOTAL_CAP`). A declaração saiu; o valor continua no
`localStorage` de quem usou o app. Está registrada no próprio `storageKeys.ts`
para ninguém reaproveitar o nome e herdar um número velho como se fosse novo.

### 4.2 `RECONCILE_KEYS`

Tabela própria de propósito: não são preferência nem estado de jogo, são o rastro
forense de UMA migração de identidade. Nada as lê no caminho normal do app.

| Chave | Valor | O que guarda |
|---|---|---|
| `PREVIOUS_SAVE_ID` | `soulmon-previous-save-id` | O id que o aparelho usava antes da re-derivação. Só diagnóstico. |
| `CONFLICT_BACKUP` | `soulmon-reconcile-backup` | `{saveId, salvoEm, state}` — a cópia do progresso local descartado quando a nuvem ganhou o conflito. Desde `592e2c14` também `{ …, motivo: 'account-deleted' }` — o estado local que o 410 apaga (`reagirContaExcluida`), gravado ANTES do remove; desde 20/10/2026 (L08-03) o valor anterior vai para `BACKUP_RING` antes de ser sobrescrito, e o logout NÃO grava mais aqui (grava no anel). |

⚠️ **O VALOR de cada string é contrato com o aparelho do jogador.** Renomear
`CONFLICT_BACKUP` não apaga o backup: torna-o inalcançável para sempre, sem erro
nenhum para avisar. `storageKeys.reconcile.test.ts` trava os dois como literais.

### 4.3 `safeStorage.ts` — a única porta

| Função | O que faz |
|---|---|
| `readLocal` / `writeLocal` / `removeLocal` | `localStorage` com `try/catch`. `writeLocal` devolve `boolean` (falhou = `false`, nunca lança) e aceita `{ silent: true }` para não avisar o usuário. |
| `readJson<T>` / `writeJson` | Idem, com `JSON.parse`/`stringify` e fallback tipado. |
| `listLocalKeys` | Lista as chaves presentes; vazia em qualquer falha (ou storage falso sem `length`/`key`). Quem precisa de varredura completa (`sessionReset`) soma isto às chaves que CONHECE, então a lista vazia nunca esconde uma chave. |
| `readFlagOr(chave, fallback)` | Booleano que NASCE num valor quando a chave nunca foi gravada: só `'true'`/`'false'` explícitos mandam; storage ilegível cai no `fallback`. Usado pelos interruptores que nascem LIGADOS (`trilhaLigada`, `SLEEP_REMINDER_ENABLED`). |
| `readFlag` / `writeFlag` / `readFlagState` / `readNumber` | Açúcar. `readFlagState` distingue `'on' \| 'off' \| 'absent' \| 'unknown'` — ausência ≠ falha de leitura. |
| `onStorageDegraded` / `storageDegradedMessage` / `resetStorageNotice` | O canal do aviso ÚNICO por sessão (`read` \| `write` \| `quota`), com par PT/EN. O `GameStateProvider` o assina e emite um `toast.warning`. |

---

## 5. Migrações

### 5.1 Chaves legadas (`migrateLegacyStorageKeys`)

Roda em `src/main.tsx` **antes dos providers**, porque `GameStateProvider` lê o
save no inicializador do próprio estado. Três decisões, todas sobre não destruir
nada:

- **copia, não move** — o valor `digiapp-*` fica no `localStorage`; se a migração
  tiver defeito, o original está lá para recuperar à mão;
- **nunca sobrescreve** — se a chave nova já tem valor, ela ganha;
- **falha em silêncio** — `localStorage` lança em aba privada e em modo estrito;
  uma migração que derruba o boot é infinitamente pior que uma que não acontece.

O mapeamento é `soulmon-x` → `digiapp-x`, com a exceção de `soulmon_state_v1` →
`digiapp_state_v3`. Passa por `safeStorage` (há guard exigindo). Ela é
**temporária por natureza** — existe só pelo save do dono, e pode ser apagada
quando ele confirmar que abriu o app depois desta versão.

⚠️ `public/sw.js` continua varrendo os DOIS prefixos na limpeza de cache; tirar o
antigo deixaria lixo permanente na origem.

### 5.2 `equippedFurniture` → `equippedDecor`

`migrateDecor(loaded)` em `src/contexts/GameStateContext.tsx`. Roda uma vez, no
load, e o campo antigo é forçado a `undefined` logo em seguida (senão ele fica no
save para sempre e a migração reaparece).

A checagem é pela **PRESENÇA** de `equippedDecor`, não por ele estar cheio: um
mapa vazio é uma decisão do jogador ("desequipei tudo"), não ausência de
migração. Confundir os dois foi bug real — quem tinha save antigo desequipava o
item, recarregava e ele voltava sozinho. Guard: `src/contexts/migrateDecor.test.ts`.

O retorno de `migrateDecor` ainda passa por `hydrateDecor`, porque ele devolve
`loaded.equippedDecor` **cru** quando existe — um array ou um número passaria.

### 5.3 Tetos de cuidado (`careCaps`)

`mergeCareCaps(loadedState.careCaps, { feedTimes, rubHeal }, Date.now())` funde o
que sobrou no `localStorage` deste aparelho com o que já está no save, e em
seguida `removeLocal` apaga as duas chaves legadas.

É **idempotente** por construção (união de `feedTimes`, `max` de
`rubHeal.healed`), porque roda no save local **e de novo** quando a nuvem é
adotada — é isso que permite apagar as chaves antigas sem criar ponto de não
retorno.

O `now` da higienização é o relógio DESTE aparelho no instante do load:
timestamp de comida **no futuro** (relógio adiantado do outro aparelho, que agora
viaja no save) some na fusão, senão travaria a comida por horas (achado X-5).

⚠️ `src/utils/careCaps.ts` **não redeclara nenhuma constante de teto** e não
reimplementa a janela de 1 h — as REGRAS seguem em `src/utils/careRules.ts`. Há
teste travando isso.

### 5.5 Ids de caminho renomeados (29/09/2026)

`src/utils/branchMigration.ts` › `migrateBranchIds` (PURA, idempotente, devolve a MESMA referência sem nada antigo) reescreve, no `hydrateSave` do local e da nuvem, em `adoptCloudSave` e no desktop (`fetchRemoteSnapshot`/`normalizeForRules`): `evolutionStage`, `currentBranch`, `unlockedEvolutions` (**deduplicada** desde `fd8c4f6a`/B1), `soulmonStages[].id`, chaves de `spriteLibrary`/incubação, os três `*Points` (`virusPoints`→`powerPoints`, `dataPoints`→`harmonyPoints`, `vaccinePoints`→`benevolencePoints`), `attributesSinceLastEvolution`, os emojis dos chips na `foodInventory` (🦠/💾/💉 → 👊/🎶/🤲), `playLog.buff.attribute`, `rebirth` e relatórios. O servidor não migra as chaves KV: `_branchLegacy.js` só LÊ o id antigo (cache `sprite:img:<saveId>:<formId>` e contador `ent.aiForms.<formId>`), e escreve só o novo. Régua: `branchMigration.test.ts`, `branchRename.contract.test.ts`, `functions/api/branchLegacy.parity.test.js`.

### 5.4 Id de espécie legado

⚰️ **A migração de id de espécie de outra franquia foi apagada em 07/09/2026.**
Os três ids de linha também ERAM nomes de franquia, então o migrador traduzia um
nome proibido em outro. Ignar/Lumel/Serah foram aposentados em 20/10/2026 (`migrateEggType` os leva ao
inicial de reserva), e um id que a arte não
conheça cai em `fallbackSpriteForStage`, que responde com arte NOSSA por hash do
id — determinístico: o mesmo save renderiza sempre a mesma criatura.

---

### 5.6 Migrações de leitura acrescentadas depois de 11/10/2026

Todas idempotentes (rodar duas vezes = no-op) e feitas na LEITURA, em `hydrateSave` — nunca renomeiam o que está gravado (regra 2 da seção "Compatibilidade" do `CLAUDE.md`).

- **`eggType` (20/10/2026):** de `'ignar' | 'lumel' | 'serah'` para `StarterId`. As três linhas foram aposentadas e `migrateEggType` (`utils/sprites.ts`) as leva ao inicial de reserva de `RETIRED_LINE_STAND_IN`; qualquer outro lixo cai em `'meteoro'`. O mesmo vale para o `savedEggType` da chave `soulmon-egg-type`. A fixture de save legado mantém `'lumel'` de propósito (`GameStateContext.legacySave.test.tsx`).
- **`bestiary`:** `migrateBestiary` (`utils/bestiaryMigrate.ts`) acrescenta a chave nova `id-estágio` às antigas `linha-tier`, sem apagar as antigas.
- **`nightmares`:** `sanitizeNightmareState` (`utils/nightmares.ts`) é o único saneador — o mesmo que o servidor espelha — e entende o ciclo do sonho bom (`lurkDays`/`goodDream`/`goodDreams`).
- **`rest`:** `hydrateRest` ganhou `windowConfirmed` (`=== true`; save antigo = `false`) e `nightBonusDay` (só string não vazia).
- **`firstTimes`, `mapTutorialSeen`, `dayPlan`:** save sem o campo é *semeado* a partir do progresso que já existe (`seedFirstTimes`, `sanitizeMapTutorialSeen`, 1ª abertura do `dayPlan`), para ninguém rever o que já fez nem receber prêmio retroativo.
- **Energia:** `ENERGY_REGEN_MINUTES` passou a `60` (era 120); `LEGACY_ENERGY_REGEN_MINUTES = 120` fica como teto de sanidade do `carry` gravado na unidade antiga (`GameStateContext.beta2.persistencia.test.tsx`). A virada do dia não zera mais a energia (B7) — relógio e fome também passam.

### 5.7 A régua de compatibilidade (`saveCompat.contract.test.ts`)

Desde 20/10/2026 há usuários reais; `src/contexts/saveCompat.contract.test.ts` lê o FONTE (sem jsdom) e prende três coisas: (1) todo campo de `GameState` tem linha própria em `hydrateSave` e nenhuma só repassa o valor cru (`campo: loadedState.campo,` sem `??`/sanitizador); (2) todo campo que `functions/api/save.js` sanitiza (`'X' in state`) existe em `GameState` e tem teste em `functions/api/` (dívida congelada: `missionsClaimed`), e `save.js` não lê o save por forma opaca; (3) **nenhuma chave de `STORAGE_KEYS` já publicada some** — `CHAVES_EM_20_10_2026` é a lista literal congelada e chave nova entra em `NOVAS_DESDE_20_10_2026` no mesmo PR. ⚠️ O que a régua NÃO cobre: campo novo do cliente que o servidor não sanitiza (revisão de PR, com plano de rollback). Decisão: REGISTRO §148. O contador do fuzz2 (§2) é a outra metade: campo novo sem somar o número reprova.

## 6. O dia do jogador

> 01/11/2026: o parse do dia (`playerDay.ts › diaDeVerdade`) passou a recusar datas que não existem no calendário (`2026-02-31`, `2026-13-01`); antes rolavam para março/janeiro seguinte. Dia inexistente = `null`, como lixo.

**Dono:** `src/utils/playerDay.ts` (`playerDayKey`, `playerDayIso`, `resolvePlayerDayAnchor`,
`sanitizePlayerDayAnchor`, `anchorOffsetMs`, `deviceOffsetMs`).

**O problema:** `new Date().toDateString()` é o dia do **APARELHO**. Enquanto os
registros diários moravam no `localStorage`, isso era correto por construção — o
registro e o relógio eram do mesmo aparelho. Quando eles foram para o SAVE, que é
sincronizado, a premissa morreu: dois aparelhos em fusos diferentes discordam do
NOME do dia por `|offsetA − offsetB|` horas TODO DIA (Brasil↔Tóquio: 12 h;
Brasil↔Portugal: 4 h).

**A solução:** um fuso FIXO gravado no save (`playerDayTz`), resolvido UMA vez no
load pela ordem: (1) a âncora que **já está no save VENCE**; (2) o fuso IANA da
cidade de nascimento declarada no onboarding (que sabe de horário de verão); (3)
o offset DESTE aparelho, congelado.

**O formato** é uma string com a MESMA FORMA de `toDateString()` ("Wed Aug 26
2026") — o que torna a migração **invisível** para quem está no fuso de casa (a
string sai idêntica à já gravada) e mantém `Date.parse` funcionando.

**Segunda forma, desde 30/09/2026:** `playerDayIso(now, anchor)` devolve o MESMO dia do jogador em ISO (`YYYY-MM-DD`), para quem faz CONTA de dias (a Revisão da Malha soma intervalos; o convite ao Refúgio e o Picross do dia gravam essa forma). Mesma âncora e mesmo fallback (sem âncora = dia local do aparelho): as duas formas nunca discordam de QUE dia é, só de como ele se escreve. Régua: `src/utils/playerDayIso.test.ts`.

### 6.1 As sete famílias de consumidores

| Registro | Símbolo | Módulo |
|---|---|---|
| teto diário de **carinho** | `careCaps.rubHeal` (via `rubDecision`) | `src/utils/careUpdaters.ts`, `careCaps.ts` |
| **check-in** | `lastCheckInDate` | `src/App.tsx` (escrita) e `needsCheckIn` em `src/utils/rituals.ts` |
| **humor** | `moodLog[].date` | `recordMood`/`moodFor`, `src/utils/mood.ts` |
| **cocô** | `poopDrainCharge.day` | `applyPoopDrain`/`cleanPoop`, `src/utils/poopDrain.ts` |
| **brincar** | `playLog.date` | `src/utils/petNeeds.ts` + a IIFE do `PlayCard` no `src/App.tsx` |
| **a manhã** | `rest.nights[].date` / `restConstancy` | `recordNight`, `src/utils/restWindow.ts` |
| **o pesadelo** | `nightmares.fought[]` | `src/utils/nightmares.ts` |

Todas passam por `playerDayKey(now, playerDayTz)` — é esse o `grep` que acha a
família inteira. A régua VIVA da lista é
`src/utils/playerDay.contract.test.ts`, um guard de AST que pergunta, no ponto de
uso, quem produz a chave de dia.

### 6.2 Duas coisas que este arquivo deliberadamente NÃO faz

- **Não toca em `dayKeyOf`** (`src/utils/habitRhythm.ts`). Aquela é a chave do
  motor de hábitos, de `perfectDays`, da streak e do gatilho de virada.
  Redefini-la mudaria o significado de strings JÁ GRAVADAS em todo save e
  dispararia uma virada espúria em cada um. Há guard de fiação no AST.
- **Não usa UTC puro.** Em fuso negativo o dia UTC vira à tarde: para um
  brasileiro em UTC−3 o teto de carinho zeraria às 21 h.

### 6.3 A comida NÃO entra

`careCaps.feedTimes` é uma janela **DESLIZANTE** de timestamps
(`FOOD_LIMIT_PER_HOUR`, `src/utils/careRules.ts`), não um registro diário. Um
instante em ms é o mesmo instante nos dois aparelhos — não tem nome de dia para
discordar.

### 6.4 A `rest` leva a âncora DENTRO dela

`recordNight`, `restConstancy` e `src/utils/nightmares.ts` leem
`rest.playerDayTz` **do estado**, nunca por parâmetro. `hydrateRest` recebe a
MESMA referência de âncora que o `GameState` — duas âncoras resolvidas em pontos
diferentes do load poderiam divergir (basta o relógio virar entre as duas linhas)
e passariam a nomear a mesma noite de dois jeitos. Há guard de AST travando essa
linha.

---

## 7. O `saveId`, e as três implementações

**A regra:** `SHA-256("soulmon:" + e-mail.trim().toLowerCase())`, hex, cortado em
**32 caracteres**. O corte não é estético: sem ele o hash tem 64 caracteres, a
comparação do servidor nunca casa e **todo usuário autenticado toma 403**. O
formato tem de passar no `VALID_ID` do servidor: `/^[a-zA-Z0-9_-]{8,64}$/`.

**O salt namespeia o produto.** Com `digiapp:` o mesmo e-mail hasheava para a
MESMA chave nos dois produtos; `soulmon:` faz os dois derivarem chaves diferentes
mesmo enquanto o armazenamento cru é compartilhado.

| # | Implementação | Árvore | Ciclo de deploy |
|---|---|---|---|
| 1 | `emailToSaveId` em `src/utils/cloudSave.ts` | app web/PWA/APK | Cloudflare Pages, no push da `main` |
| 2 | `emailToSaveId` em `desktop/renderer/src/cloudSync.ts` | overlay Electron | tag `v[0-9]+.[0-9]+.[0-9]+` |
| 3 | `emailToSaveId` em `functions/api/_auth.js` | servidor | Pages Functions, no mesmo push |

**Divergir não dá erro nenhum**: o overlay lê um save inexistente e mostra um
bicho genérico; a do servidor devolve **403 para todo usuário autenticado**. Já
aconteceu — o código do desktop veio do fork com o salt `digiapp:`.

**Réguas** (comportamentais, não de texto): `functions/api/saveId.parity.test.js`
(as três) e `desktop/renderer/src/cloudSync.test.ts` (duas).

⚠️ Quem nunca logou tem `SAVE_ID = crypto.randomUUID()`, que **passa** no
`VALID_ID`. No dia em que o servidor exigir a derivação (`enforced: true`), esse
UUID vira 403 — e **re-login não conserta**, porque o erro está no `SAVE_ID`
gravado no aparelho. Quem conserta é `reconcileSaveId` (§3.4).

---

## 8. O que existe no servidor

### 8.1 KV de saves — `kv(env)` em `functions/api/_kv.js`

**Nunca leia `env.*_SAVES` direto** — há teste varrendo `functions/api/`
(`_kv.fiacao.test.js`). O acessor prefere `SOULMON_SAVES` e cai em
`DIGIAPP_SAVES`; `kvOrThrow(env)` é o mesmo namespace já estreitado, para uso
depois da guarda.

⚠️ **Estado em 09/09/2026:** desde 07/09/2026 o `wrangler.jsonc` declara
`SOULMON_SAVES` apontando para um namespace **próprio e vazio** (decisão histórica do dono de 07/09/2026:
separar sem migrar, porque então ninguém usava o app em produção — ⚰️ premissa vencida em 20/10/2026), e `DIGIAPP_SAVES`
fica declarado só como rede para o dado herdado continuar alcançável por
`wrangler kv key get`. Como `_kv.js` prefere o primeiro, é ele que vale. O painel
do Pages tem a própria lista de bindings, e é ela que vale em produção.

⚠️ **Regra nova, desde 20/10/2026 (há usuários reais, teste fechado na Play):** toda mudança de namespace, binding ou chave exige **migração de leitura** que aceite o nome antigo e **backup/cópia antes**, com plano de rollback no PR. Ver [`CLAUDE.md` › Compatibilidade — há usuários reais desde 20/10/2026](../../CLAUDE.md).

**Inventário canônico — 25 famílias de chave em dois namespaces** (reescrito em
22/09/2026 a partir de [`reviews/2026-09-22-qa-rodada-2/04-dados-r2.md`](../reviews/2026-09-22-qa-rodada-2/04-dados-r2.md)
§1; comando-base: `grep -nE "'[a-zA-Z_]+:'|\`[a-zA-Z_]+:" functions/api/*.js workers/*.js | grep -v test`
+ `grep -nE "\.(put|get|getWithMetadata|delete|list)\(" functions/api/*.js workers/*.js | grep -v test`).
⚰️ A versão anterior desta tabela documentava **11** famílias, com TTL "—" em `profile:`/`pid:`/
`rank:`/`gifts:` onde o código tem 365/400/120/60 d, `sprite:blob:` sem o prefixo e `ord:`
descrito como KV quando em produção (binding `DB` presente) o vínculo mora no D1.

Coluna **Excl.** = o que `functions/api/account.js` › `handleDeleteConfirm` faz com a chave
quando a conta é apagada. As marcas "em curso 22/09" desta tabela **aterrissaram em `592e2c14`**
(22/09/2026, QA Rodada 2) e viraram fato datado nas linhas 7, 8, 11, 12, 13, 15, 23 e 25 abaixo.

**Namespace de saves** (`kv(env)` → `SOULMON_SAVES`):

| # | Chave | Conteúdo | Escreve | TTL (constante) | Excl. |
|---|---|---|---|---|---|
| 1 | `<saveId>` | O `GameState` serializado (sem `accountTier`/`credits`), com `metadata: { t, f?, r?, h? }` (`r`/`h` = revisão e hash da ADR-004, §3.3-A; `f` = a 1ª gravação em ms, `firstSeenMeta`; o servidor do duelo a usa no teto S1 de 1 level por dia, `maxLevelFor`; sem `f` vale o level 1 até a próxima gravação, que o escreve; PR13). **Três leitores do formato cru**: `save.js`, `_bond.js` (gate de PvP lê `totalXP`) e `account.js › collect` — por isso a ADR-004 guardou a revisão no metadata, não num envelope. | `save.js` POST (e GET renova); **desktop** via `cloudSync.ts › pushCareAction` | `SAVE_TTL_SECONDS` = 365 d, renovado (`RENEW_AFTER_SECONDS` = 30 d — no máximo uma escrita extra por mês) | apaga (passo 8) |
| 2 | `ent:<saveId>` | O entitlement: `tier`, `credits`, `consumedOrders[]`, `orderDetails[]`, `auditedAt`, `aiLifetime{}`, `aiForms{}`, `adDate`, `adCount`, `updatedAt` e, desde 22/09/2026, **`rebirthSpriteResetAt`** (epoch ms — a marca de que o RENASCIMENTO já zerou `aiLifetime.sprite`; decisão do dono **#62**, `REBIRTH_SPRITE_RESET_FIELD` em `_entitlements.js`). Ela existe para o reset ser **uma vez por conta**, do mesmo jeito que o renascimento é um por save: sem ela, quem descobrisse a rota teria geração de sprite infinita (o teto vitalício era 26; hoje é 15 e o renascimento não zera mais, REGISTRO §34). ⚠️ `aiForms` **não** é zerado no renascimento — é teto por FORMA, e as formas de depois são outras. | `_entitlements.js › writeEntitlement` (**só** ele) | `RETENTION_TTL_SECONDS` = 5 anos, renovado em toda escrita | **minimiza** (passo 6); o TTL corre até o fim (política §8) |
| 3 | `ord:<orderId>` | O `saveId` que reivindicou o comprovante ("um recibo, uma conta"). **Só existe na KV quando `env.DB` está ausente**; em produção o binding `DB` existe e o vínculo mora em D1 `order_claims` (§8.3) — ⚠️ `plan().sobrevive` e `NOT_INCLUDED` ainda o citam como KV e a exportação não lista a linha D1. | `claimOrder` (sem `DB`) | 5 anos, renovado por reivindicação do mesmo dono | sobrevive (declarado) |
| 4 | `ord:steam:own:<appid>:<steamid>` | O mesmo vínculo para licença de posse Steam. **O `orderId` É a chave**: `steam:own:<appid>:<steamid>` carrega um **SteamID64, identificador de TERCEIRO**. ⚰️ **Sobrevivia 5 anos até 22/09/2026**, sob a justificativa fiscal da política §8 — que **não se aplica a licença de posse** (não há transação nossa). Decisão do dono **#54**: **APAGAR na exclusão**, privacidade vence a trava "um Steam, uma conta" (preço: quem apagou reativa a mesma licença numa conta nova). A chave é **derivada** de `ent:<saveId>.consumedOrders` (`account.js › steamLicenseKeysOf`), sem varredura, e a mesma string sai de `consumedOrders`/`orderDetails` no passo 6 — apagar só a chave reteria o SteamID pela porta de trás. Guard: `account.steamLicense.qa2.test.js`. | `_billing.js › verifySteamOwnership` → `claimOrder` | 5 anos (enquanto a conta viver) | **apaga (passo 5b)** |
| 5 | `spend:<saveId>:<opId>` | Idempotência do gasto de créditos; o valor é o entitlement inteiro. | `spendCredits` | `SPEND_TTL_SECONDS` = 24 h | não (expira) |
| 6 | `courtesy:count` | Contador global de contas de cortesia (`grantCourtesy`, teto `COURTESY_MAX_ACCOUNTS`, padrão 25). RMW sem CAS — o teto pode passar por corrida; irrelevante no volume. | `grantCourtesy` | 5 anos | global |
| 7 | `profile:<saveId>` | Perfil público (nome, pet, formas, pvp, `friends[]` = saveIds de até 5 terceiros). | `community.js › putProfile`; `account.js` (scrub de `friends`) | **365 d** (`putProfile`) | apaga (passo 7) — ⚠️ `pushProfile` do cliente o **recriava** no mesmo tick que recebia o 410 (`04` §0): fechado em `592e2c14` — `community.js` herda o 410 de `authorizeSaveAccess` (`gateTombstone`) e o `GameStateContext` só publica o perfil DEPOIS de `cloudSaveComRetry` ok (`publicarPerfil`) |
| 8 | `pid:<pid>` | Índice reverso identidade pública → `saveId`. Nenhuma resposta pública devolve `saveId` (teste `community.test.js`) — ⚠️ exceto `handleExport`, que devolvia `profile.friends`/`state.friends` crus: fechado em `592e2c14` (`pidDeAmigo`/`amigosComoPids` — só leitura; amigo sem pid aleatório é omitido, nunca o hash derivado; `account.coopExport.qa2.test.js`). | `community.js › indexPublicId` | **400 d** (sobrevive 35 d ao perfil apontando para nada — inofensivo, `getProfile` devolve null) | apaga |
| 9 | `rank:<season>:<saveId>` | Pontos de rank da season (`YYYY-MM`). Desde 30/09/2026 carrega também `pending` (`{ opp, oppSave, seed, at }`) — o **duelo aberto** do Torneio: a semente é sorteada no servidor em `duelStart` e guardada aqui; `match` a usa e zera; duelo que não fechou é derrota (`forfeitPending`, prazo `DUEL_PENDING_MS`). `pending` guarda o `oppSave`, por isso some junto com a chave na exclusão. | `community.js` (`duelStart`/`match`), regra em `_duel.js` | **120 d** | apaga |
| 10 | `gifts:<saveId>` | Bits pendentes de presente. | `community.js` | **60 d** | apaga |
| 11 | `closed:<season>` | Marca "esta season já foi premiada" (`closedKey`, `{ at, awarded }`). | `community.js` (fechamento de season) | **`CLOSED_SEASON_TTL` = 400 d** (desde `592e2c14`; ⚰️ sem TTL — era a única chave imortal por acidente, uma por mês; só precisa sobreviver ao retry do cron e a `rank:<season>:*`, 120 d) | global |
| 12 | `coop:<gid>` | O grupo cooperativo: `members[]` = saveIds, código, meta (`target = members.length × COOP_CHECKINS_POR_MEMBRO`). ⚠️ **Fora da exclusão até `592e2c14`**: membro apagado virava fantasma e o grupo nunca mais batia a meta. Desde `592e2c14` o estado mora em **`_coop.js`** (chaves, `COOP_*`, `gravarGrupo` renova os DOIS índices, `coopLeave`) e a exclusão chama `coopLeave` no passo 3b (`plan().apaga` lista `coop:<gid>` como "sua vaga no grupo"). | `_coop.js › gravarGrupo` (via `community.js`) | `COOP_TTL` = 120 d | sai do `members[]` (passo 3b, desde `592e2c14`; grupo vazio some com o código) |
| 13 | `coopOf:<saveId>` | Grupo do titular (chave COM o saveId). | `_coop.js › gravarGrupo` (renovada a cada gravação do grupo desde `592e2c14` — ⚰️ escrita UMA vez na entrada, evaporava aos 120 d com o grupo vivo) | 120 d | apaga (passo 3b, desde `592e2c14`) |
| 14 | `coopCode:<code>` | Código de convite → `gid`. | `gravarGrupo` | 120 d | global |
| 15 | `coopCk:<gid>:<saveId>` | Dias de presença do titular no grupo (`{ weekKey, days }`). | `_coop.js › gravarCheckins` | 120 d | apaga (passo 3b, desde `592e2c14`) |
| 15-A | `coopFio:<gid>:<saveId>` | O fio do titular na guilda (`{ lastDay, distinctDays, days[] (até 60), herdou? }`). Só o dono escreve. | `_coop.js › gravarFio` | 120 d — **sem TTL com Bosque plantado** (`prazoDoGrupo`, G17a) | apaga (na saída e na exclusão); a exportação traz só a do titular |
| 15-B | `coopGest:<gid>:<saveId>` | Os gestos que o titular mandou hoje (`{ day, kinds[] }`). | `guildGesture` | 3 d | apaga |
| 15-C | `coopHit:<gid>:<week>:<saveId>` | Os golpes do titular na Feira da semana (`{ week, days[], dmg }`) — o dano NUNCA sai do servidor. | `guildRaidHit` | `COOP_HIT_TTL` = 21 d | apaga em **toda** saída (M5) e na exclusão; a exportação traz só os próprios dias da semana |
| 15-D | `coopRaidOk:<gid>:<week>` | A marca de semana vencida (`{ at, hp, members }`) — uma vez gravada, a Feira dessa semana fica dissipada PARA SEMPRE. | `resolverFeira` (na LEITURA, valor constante e idempotente) | `COOP_RAIDOK_TTL` = 60 d | global (da guilda) |
| 15-E | `coopClaim:<saveId>:<week>` | O resgate registrado (`{ at, kind, emblems, selo, receipt, trophy? }`); o 409 o devolve. | `guildClaim` | `COOP_CLAIM_TTL` = 60 d | apaga (`apagarClaims`); exportação traz as semanas |
| 15-F | `coopPart:<saveId>:<week>` | A participação do titular na Feira (`{ gid, day }`): é onde mora o DIREITO ao resgate, que sobrevive à saída (A-1). | `marcarParticipacao` | 60 d | apaga (`apagarClaims`) |
| 15-G | `coopDias:<saveId>` | Os dias distintos de fio que o titular carrega de guildas anteriores (`{ n, days[] }`) — o relógio dos 7 dias do cenário não recomeça (M-2). | `guardarDiasDistintos` (na saída) | **sem TTL** (é progresso) | apaga (`apagarClaims`) |
| 15-H | `coopMem:<gid>:<saveId>` | O CARTÃO do membro: resumo DERIVADO das chaves dele (`coopCk`, `coopFio`, `coopGest`, `coopHit`, nome) que a vista lê — 1 GET por membro em vez de ~9 (A3). Reconstruído só pelo próprio membro a cada ação. | `renovarCartao` | `COOP_TTL` | apaga |
| 15-I | `coopShell:<saveId>` | O conjunto de semanas de Feira dissipada JÁ resgatadas (`{ ids[] }`) — conta a Concha da Maré (a cada 4). | `unirConjunto` (em `guildClaim`) | **sem TTL** (é conquista) | apaga (exclusão, `apagarClaims`); **nunca na saída** (é conquista) |
| 15-J | `coopScenes:<saveId>` | Os cenários `bg-guild-*` já liberados (`{ ids[] }`) — ficam com quem sai (G12). | `unirConjunto` (em `guildRewards`) | **sem TTL** | apaga (exclusão, `apagarClaims`); **nunca na saída** (é conquista) |
| 16 | `m:<YYYY-MM-DD>` | **Agregado diário** de telemetria — contadores somados de todo mundo; não há chave por usuário nem lista de eventos. | `metrics.js` POST | 730 d | global |
| 17 | `ai:<bucket>:<saveId>:<dia>` | Reserva/consumo do teto diário de IA por conta (`_aiGuard.js › reserve/release`; fail-closed — `put` falho = 503). Desde 22/09 a cota de `chat` é por tier (demo 30 / paid 120, provisório #55). | `_aiGuard.js` | `TTL_SECONDS` = 30 h | não (expira) |
| 18 | `ai:<bucket>:@all:<dia\|mês>` | O mesmo, global (teto de conta inteira e mensal). | `_aiGuard.js` | 30 h / 40 d | global |
| 18-A | `ai:sprite:@admin:<mês UTC>` | **Sub-teto mensal do admin para sprite** (29/09/2026): `ADMIN_SPRITE_MONTHLY_CAP` = 40, contador SEM PII (nem e-mail, nem saveId), TTL de mês. Estouro = 503 `ai-monthly-budget-reached`, igual ao teto global. Não é uma família nova de dado de jogador (mesmo namespace, mesmo `_aiGuard.js`); o total continua declarado como 25 famílias + esta variante. | `_aiGuard.js` (lê `ADMIN_SPRITE_MONTHLY_CAP` de `_admin.js`) | ~mês | admin |
| 19 | `sprite:img:<saveId>:<formId>` | Cache do sprite gerado (`{ image, provider, at, email }`) — arte paga, **sem TTL de propósito**. **`email` = o e-mail do titular em claro, gravado para o GM auditar quem gerou (`gm-soulmons.js`); nunca sai para o cliente; o export de conta o mostra (`spriteEmails`), a exclusão o apaga junto com o registro, e `scripts/backup-sprites.mjs` o omite do disco (QA beta3, decisão do dono 4; texto da política em PERGUNTAS-DO-DONO).** | `generate-sprite.js` | — | apaga (desde `a6c1cd8a`, `collectSprites`) |
| 20 | `sprite:lock:<saveId>:<formId>` | Lock de geração. | `generate-sprite.js` | 120 s | apaga |
| 21 | `sprite:blob:<token>` | O binário republicado quando o provedor devolve `data:` — a chave é um **token de 32 hex**, não o `saveId` (derivável de um e-mail); o token só existe dentro da URL `image` do cache. Servido por `sprite-image.js` com `Cache-Control: immutable`. Blob órfão (cache falhou) declarado. | `guardarBlob` | — | apaga via cache (token da URL própria; `account.deleteConfirm.qa.test.js`) |
| 22 | `del:<saveId>` | O token de confirmação da exclusão (`delete-request` → `delete-confirm`). | `account.js › handleDeleteRequest` | `CONFIRM_TTL_SECONDS` = 15 min | apagado no fim do `delete-confirm` só se `falhou.length === 0` |
| 23 | `del:done:<saveId>` | **Lápide de conta apagada** (`{ at }`), gravada ANTES da primeira destruição. Desde `592e2c14` lida por **`_auth.js › authorizeSaveAccess`** (`gateTombstone`, DEPOIS da autorização) — logo por TODA rota que autoriza em nome do `saveId` (`save`, `community`, `generate-sprite`, `entitlements`, `billing`, `chat`/`suggest-tasks`, `subscribe`/`fcm-subscribe` com `saveId`) → **410 `account-deleted` + `deletedAt`**; ⚰️ até `a6c1cd8a` só `save.js` a lia (`community.js` recriava `profile:`/`pid:` 3 s depois). **Reabertura (`592e2c14`, provisório #56):** `auth_time` do JWT (segundos, o instante do LOGIN — não o `iat`) posterior a `at` = a pessoa voltou → `clearTombstone` e a chamada segue; sessão anterior à exclusão continua 410; sem `auth_time` (auth desligada) nunca reabre; lápide sem `at` vale `at: 0`. ⚰️ Bloqueava o **próprio titular** por 30 d (loop wipe + logout — FATAL da R2). Retém um hash derivado do e-mail por 30 d pós-exclusão: **declarado** em `NOT_INCLUDED` da exportação (`account.js`) e em `public/privacidade.html` desde `592e2c14` (⚰️ "não declarado", `01` 1.4). | `_accountTombstone.js › writeTombstone` (`clearTombstone` se a varredura de amigos estourar antes de destruir, ou na reabertura) | `TOMBSTONE_TTL_SECONDS` = 30 d | — (sai na reabertura) |

**Famílias acrescentadas de 30/10 a 01/11/2026** (continuam o inventário acima, namespace de saves):

| # | Chave | Conteúdo | Escreve | TTL | Excl. |
|---|---|---|---|---|---|
| 26 | `freeGen:<saveId>` | O rookie GRÁTIS por e-mail (`{ image, provider, at }`, D6/D20). Uma geração por conta, para sempre. | `_freeGen.js › freeRookie` | **sem TTL, de propósito** | **NÃO apaga**: apagar e recriar a conta devolve o mesmo sprite |
| 26b | D1 `order_claims`: `freeslot:<hmac>`, `freegen:<hmac>`, `freetry:<hmac>:<n>` (data/hora em `claimed_at`) | Vaga e geração usada do rookie grátis; só HMAC do e-mail | `_freeSlot.js`, `_freeGen.js` | sem prazo | **NÃO apaga** (1x por e-mail) |
| 27 | `essbuy:<saveId>:<opId>` | Idempotência da compra de essência no Cambista; valor = a resposta (não grava para admin). | `entitlements.js › buy-essence` | 24 h | não (expira) |
| 28 | `rankIndex:<season>` | `{ v: 1, p: { <saveId>: pontos }, done, cursor }` — o índice ORDENÁVEL da season (REGISTRO §23). `p` é só candidato à ordem: a verdade é `rank:<season>:<saveId>`, reconferida por quem lê. | `_rankIndex.js › indexarPontos` (em todo `putRank`); `completarIndice`/`podarIndice` (leitura autenticada e `closeSeason`) | 120 d (= `rank:`) | global (ver nota) |
| 29 | `coopDir:<dirId>` | Uma entrada por clã COM VAGA no diretório: `{ gid, n, s }` + metadata `{ n, s }`; `dirId` opaco (hash de `gid`). | `_claDiretorio.js › sincronizarDiretorio` | com prazo; some quando o clã enche ou some | global |
| 30 | `coopReq:<saveId>` | O pedido de entrada PENDENTE de quem pede (`{ gid, dirId, rid, at }`), um por pessoa. | `gravarPedido` | `PEDIDO_TTL` = 7 d | apaga (`apagarPedido`, `account.js`) |
| 31 | `coopReqIn:<gid>:<requestId>` | O mesmo pedido visto pelo clã (`{ save, name, at }`); `requestId` = `idOpacoDoMembro(gid, save)`. | `gravarPedido` | 7 d | expira |

| 32 | `mail:<saveId>` | A fila de cartas do Mensageiro (Papus, §241): cartas com prêmio (`mid`, título/corpo PT e EN, `at`, prêmio, resgate) e o prêmio da temporada na 1ª leitura do mês; simulado nunca recebe. Carta SEM prêmio pendente some em 3 dias (`MAIL_TTL_MS`); com prêmio pendente nunca expira nem é apagada sem `force`. Teto de 30 cartas na fila e 100 `mid` resgatados | `_mensageiro.js`, `gm-carta-teste.js` | 400 d | apaga |
| 33 | `freq:<saveId>` · `gsent:<saveId>` · `gnote:<saveId>` · `gmir:<saveId>` | Amizade por convite (§243): convites `{ in, out }` pendentes; presentes que a conta já mandou hoje `{ day, to }`; histórico de quem presenteou `{ items, seenAt }` (a fila `gifts:` é destrutiva); e a marca idempotente da migração das amizades antigas (`friendsMigrate`). Lista mútua até 20 (`MAX_FRIENDS`), 20 Bits por presente, teto de 100 Bits recebidos por dia do jogador | `_amigos.js`, `community.js` | 400 d | apaga (`account.js`) |
| 34 | `fj:<saveId>` | O registro ATIVO da jornada do foco (§247): o relógio é do servidor | `focus-journey.js` | 3 d | apaga (`account.js`) |
| 35 | `fjd:<saveId>:<AAAA-MM-DD>` | O RAZÃO do dia da jornada do foco: o que foi pago por recibo (`<sid>:<k>`, `<sid>:done`), `items`, `ess`, `done`, `claims`, `grants`. Pagar é idempotente por recibo; `done ≥ 1` é o que deixa `dungeonKeyDay` entrar no save | `focus-journey.js` | 3 d | apaga (`account.js`) |
| 35-A | `wallret:<saveId>` | Voltas da exploração do papel de parede: `day` (UTC), `n` voltas pagas no dia, `seen` ids já vistos (até 100) | `wallpaper-return.js` | 30 d | apaga (`account.js`) |
| 36 | `evofeed:v1` | A faixa de evoluções: feed GLOBAL curto, sem saveId nem pid (apelido, criatura, forma, alinhamento, hora; 24 h, visível a qualquer pessoa — `PRIVACY_VERSION` `2026-11-09` §5). Escrito pela ação `profile` quando o estágio confirmado pelo save passa do pico da conta; a leitura refiltra pelo perfil atual (escondido, ausente ou sem PvP não sai) | `_evoFeed.js` via `community.js`; `account.js` tira a conta apagada | 2 d (`EVO_FEED_BLOB_TTL_S`) | tira a entrada |
| 37 | `feedback:<AAAA-MM-DD>:<id>` | A mensagem do modal de feedback/sugestão/bug (`{ type, message, ver, build, plat, lang, at, emailed }`), SEM identidade, IP nem user agent; gravada ANTES do envio por e-mail (fallback e histórico). Fora da cópia e da exclusão da conta | `feedback.js` | **30 d** (era 90 até 05/11/2026) | expira (não tem dono) |
| 38 | `ent:<saveId>` › `frames` | NÃO é chave nova: o campo `frames: string[]` dentro do entitlement — as molduras do widget V-Pet COMPRADAS (produto permanente `moldura_<elemento>`); só `applyVerifiedPurchase` escreve; `auditRefunds` tira a do pedido reembolsado. Só aparece quando há alguma | `_entitlements.js`, `_billing.js` | do entitlement | do entitlement |

Campos novos dentro de blobs existentes: `profile:<saveId>` ganhou `lastLoginAt` (ms; tocado no GET do save no máximo 1x/dia por `touchLastLogin`, e a cada POST do perfil) e `strayedAt` (a MARCA de desgarrado, que só a recuperação — 2 dias completos seguidos recalculados do save no POST — limpa); o blob `coop:<gid>` ganhou `dirClosed` (fila de pedidos fechada pelo anfitrião). Perfil escondido (`publicHidden`) e simulado nunca são desgarrados. ⚠️ Nota do #28: `p` usa saveIds (hash de e-mail) como CHAVES do mapa, numa chave global; o índice morre com a season (120 d) e a linha ausente (conta apagada) sai dele ao ser lida.

**Notas das chaves `coop*` (Guilda, 29/09/2026).** (1) O blob `coop:<gid>` ganhou
`bosqueProgress`, `progressDay`, `tideKey`/`tideBase`, `ornaments[]`, `fiosAvulsos`
(conjunto de ids OPACOS por dia — nunca contador, nunca saveId), `hostSave`, `desde{}` e
`prazoAte`; **com `bosqueProgress > 0` a guilda não expira** (G17a: `coop:`, `coopOf:`,
`coopCode:` e `coopFio:` perdem o TTL — o que a roda construiu não evapora por
inatividade), e sem Bosque plantado valem os 120 d. (2) **Nada disto está no save do
cliente**: o aparelho guarda só duas chaves de conveniência em `localStorage`
(`soulmon-guild-last-stage`, `soulmon-guild-claimed`, §4.1) e o que foi GANHO — cenários
`bg-guild-*`, Concha da Maré e Emblemas — entra no `GameState` pelos caminhos comuns
(`ownedBackgrounds`, `ownedFurniture`, `emblems`). (3) **Exclusão** (`handleDeleteConfirm`):
`coopLeave(..., { exclusao: true })` + `apagarClaims`; os fios ainda não fechados viram
contagem ANÔNIMA do Bosque (a obra nunca regride, LV-G3). **Exportação** (`action=export`):
`coop` traz `coopOf`, os próprios `coopCk`/`coopFio`, `grupo { id, name, joinedAs,
myDistinctDays, myLastThreadDay, myHitsThisWeek }` e `recompensas { claimedWeeks,
guildScenes, shellWeeks, raidWeeks, carriedThreadDays }` — nunca saveId nem nome de outro
membro, nunca dano. (4) O segredo `GUILD_MEMBER_SECRET` (só o NOME; mora em `wrangler secret`,
[08 §2.11-A](08-INTEGRACOES-E-DEPLOY.md)) entra no id opaco do membro (`idOpacoDoMembro`).

Teto do save: `MAX_STATE_BYTES` = `5 * 1024 * 1024` (o KV aceita 25 MB por
chave; 5 MB é ~50× o maior save real observado). Acima disso, **413**.

### 8.2 KV de push — `PUSH_SUBSCRIPTIONS`

Namespace separado, compartilhado pelos dois canais e lido pelo mesmo cron.

| # | Prefixo | Conteúdo | Escrito por | TTL | Excl. |
|---|---|---|---|---|---|
| 24 | `push:<hash do endpoint>` / `fcm:<…>` | `{ endpoint, keys: {p256dh, auth}, petName, bornAt?, language, saveId?, refreshedAt }` — Web Push (`saveId` desde `42b07bec`); `fcm:` = token de dispositivo Android com os mesmos campos de identidade. Lida por `workers/push-scheduler.js › drainPrefix`, que apaga a morta (404/410) **sem desindexar** — a entrada fica em `pushidx:` até o TTL; `lerIndice` pula entrada morta ("índice aponta, não prova"), sem efeito. | `subscribe.js` / `fcm-subscribe.js` via `gravarSeMudou` (`saveId` só com prova de posse desde `592e2c14` — `saveIdAutorizado`; sem prova, registro SEM `saveId`; lápide → 410) | `TTL_INSCRICAO` = 365 d | apaga pelo índice (`via:'index'`); `'index+scan'` quando o índice está cheio (≥ 16, desde `592e2c14`); fallback varredura sem índice |
| 25 | `pushidx:<saveId>` | **Índice inverso** (desde `a6c1cd8a`): `{ v: 1, keys: { 'push:<hash>': <epoch ms>, 'fcm:<hash>': … }, updatedAt }`. Teto `PUSHIDX_MAX = 16` (sai a mais velha). Escrito **mesmo quando o registro não mudou** (migração sem script). ⚠️ **Envenenável até `a6c1cd8a`**: 17 POSTs anônimos com o `saveId` da vítima expulsavam a inscrição real (também benigno: 16 reinstalações de PWA). Desde `592e2c14`: só o dono provado indexa (`authorizeSaveAccess` no `saveId` de `subscribe`/`fcm-subscribe`; não-ok → grava sem `saveId`) e **a inscrição expulsa pelo teto é apagada do KV junto** — INVARIANTE: toda inscrição viva com `saveId` está no índice (`subscribe.pushidx.qa2.test.js`). O cron continua sem tocar o índice. | `_pushIdentity.js › indexarInscricao` | 365 d, renovado a cada escrita | apaga |

O que as duas rotas compartilham (teto de 24 do apelido, lista fechada de idioma,
`bornAt` como `YYYY-MM-DD` sem hora e sem fuso, limite de taxa e a escrita-só-
quando-muda) mora em `functions/api/_pushIdentity.js` — `gravarSeMudou` só
reescreve quando o registro mudou **ou** quando passou de `REFRESCA_APOS_MS`, e
o `put` leva `expirationTtl: TTL_INSCRICAO`.

⚠️ **A idade da criatura morre junto com a subscription**: não existe registro
separado, e cancelar o push apaga o `bornAt` junto.

### 8.3 D1 — `order_claims`

Binding `DB`, banco `soulmon-billing` (`wrangler.jsonc`). Schema versionado em
`migrations/`:

```sql
-- 0001_order_claims.sql
CREATE TABLE IF NOT EXISTS order_claims (
  order_id   TEXT PRIMARY KEY,
  save_id    TEXT NOT NULL,
  claimed_at INTEGER NOT NULL
);
-- 0002_order_claims_expires_at.sql
ALTER TABLE order_claims ADD COLUMN expires_at INTEGER;
UPDATE order_claims SET expires_at = claimed_at + 157680000000 WHERE expires_at IS NULL;
```

`claimOrder` usa D1 quando `env.DB` existe (`claimOrderAtomic`: o `INSERT` **é** a
disputa, porque `order_id` é PRIMARY KEY) e cai no KV quando não existe — e o KV
é eventualmente consistente, então o mesmo comprovante pode valer para N contas.

Duas propriedades que o D1 replica do KV de propósito, para não haver duas
políticas para o mesmo dado: o prazo vira **coluna** (`expires_at`) e a limpeza é
**na leitura**, ANTES da disputa; e reivindicar pelo mesmo dono **renova** o
prazo (recibo em uso é recibo vivo), sem mexer em `claimed_at`. Linha legada com
`expires_at` NULL é prazo **desconhecido**, não vencido — o desempate é a favor de
manter.

Regras do diretório (`migrations/README.md`): ordem numérica, uma vez cada;
**migração aplicada não se edita** (escreve-se a próxima); e toda migração declara
no cabeçalho o que acontece com as linhas existentes.

---

## 9. Os dados das outras superfícies

### 9.1 Overlay Electron

**Namespace PRÓPRIO**: `STORAGE_KEY = 'soulmon_desktop_v1'`
(`desktop/renderer/src/config.ts`). Separado do save real de propósito — o que
mora ali é o que é DESTE APARELHO, e misturá-lo com o save corromperia o
progresso do celular sem chance de desfazer.

Fora desse estado, o mapa 3D (27/12/2026) guarda `soulmon_desktop_map_grain` e `soulmon_desktop_map_hint` no `localStorage` (`desktop/renderer/src/map/map.ts`), e a casca, a posição e o "sempre por cima" ficam no arquivo `desktop-prefs.json` (`desktop/electron/main.js` › `writePrefs`).

`DesktopState` (`desktop/renderer/src/state.ts`) tem duas metades declaradas:

- **espelho do save real** (cache de leitura, preenchido por
  `fetchRemoteSnapshot`): `stage`, `stageName`, `genericLine`, `demoCharacterId?`,
  `hearts`, `maxHearts`, `energy`, `maxEnergy`, `foodInventory`, `tasks[]`;
- **só do desktop**: `language`, `sleeping`, `sleepStartedAt`, e o restante do
  estado local da faixa.

A escrita de volta existe: `menu.ts` chama `pushCareAction` para carinho, comida,
tarefa, **banho e sono**, e quem decide cada uma é `desktop/renderer/src/care.ts`,
que **importa** `careRules`, `careUpdaters`, `careCaps`, `playerDay`,
`restWindow` e `poopDrain` de `src/utils/` — não são cópia. A fronteira de
cuidado é o `care.ts`, e não o `menu.ts`: este toca o DOM no topo e por isso
**nenhum teste em `node` consegue importá-lo**.

⚠️ **Comentário desatualizado encontrado em 09/09/2026:** o cabeçalho de
`desktop/renderer/src/cloudSync.ts` explica a cópia removida citando
`LEGACY_FORM_TIERS` como se ela existisse ("a `getStageLevel` do app cai em
`LEGACY_FORM_TIERS` quando o prefixo não casa"). A tabela foi **apagada em
07/09/2026** (`src/types/progression.ts` tem a lápide). O comportamento descrito
— o overlay importar `MAX_HP_BY_FORM`/`getStageLevel`/`getMaxEnergyForStage` em
vez de reimplementá-los — continua correto; só a justificativa envelheceu.

### 9.2 Widgets Android

O widget **não fala com o servidor**. O app grava em `SharedPreferences`
(`WidgetRenderer.PREFS_NAME`) pela ponte `SoulmonWidget`
(`src/plugins/SoulmonWidgetPlugin.ts` → `plugins/SoulmonWidgetPlugin.kt`), e o
`WidgetRenderer.kt` lê de lá.

**As chaves do bridge são CONGELADAS: só se ACRESCENTA.**

| Chave | Origem no `DigiWidgetData` | Observação |
|---|---|---|
| `pet_name` | `petName` | ⚰️ Era `digimonName` até 07/09/2026. |
| `current_stage` | `currentStage` | |
| `egg_type` | `eggType` | |
| `branch_type` | `branchType` | |
| `completed_tasks` · `total_tasks` | `completedTasks` · `totalTasks` | Só gravadas quando ≥ 0. |
| `hp` · `health_points` · `max_health_points` · `energy_points` | idem | Só gravadas quando ≥ 0. |
| `has_poop` | `hasPoop` | |
| `habit_steady` | `habitSteady?` | Chave **NOVA**: uma FAIXA, nunca o percentual. Ausente = sem histórico, que é diferente de "não está firme" — o plugin faz `editor.remove("habit_steady")` quando o campo não vem. |
| `habit_tier_max` | `habitTierMax?` | 0 = semente … 3 = árvore. |
| `needs_intervention` | `needsIntervention?` | A oferta dos 5 minutos. |
| `hungry_at` | `hungryAtMs?` | **NOVA (REGISTRO §221).** O INSTANTE (ms) em que a criatura passa a ter fome (`hungryFrom`, `utils/hunger.ts`) — a fome cai por timestamp, então o refresh de hora em hora com o app fechado acerta. Ausente = sem registro de fome. |
| `next_task` | `nextTaskName?` | **NOVA (§221).** O nome do que ainda falta hoje, ou ausente (`widgetNextTask`): vazio com a meta do dia cumprida; teto de 60 caracteres. |
| `day_ends_at` | `dayEndsAtMs?` | **NOVA (§221).** A próxima meia-noite do aparelho: até lá `next_task` e o placar valem; depois, com o app fechado, o widget não mostra a tarefa nem o «dia fechado» de ontem. |
| `lista_json` | `listaJson?` | **NOVA (D-134).** A lista de compras da aba List do widget grande (id, nome, feito); ausente ou vazia = o plugin remove. Os toques voltam pela fila como `list_done`/`list_undone` (`WidgetEventQueue`), sem pagar nada. |
| `vpet_frame` | `vpetFrame?` | **NOVA (04/11/2026).** Moldura escolhida do widget «Soulmon V-Pet»: id de elemento base da lista fechada de 20 (`WidgetVpet.FRAME_ELEMENTS`); qualquer outro valor REMOVE a chave e o renderer desenha o casco padrão. A posse é decidida no servidor (`widgetFramesOwned` por evolução ∪ `ent.frames` por compra). |

**Quem lê o quê (09/11/2026).** O widget redimensionável (`SoulmonWidgetAdaptiveProvider`, escondido do seletor desde #548), o transparente (`Clear`) e o V-Pet (`Vpet`) leem as MESMAS `SharedPreferences` dos antigos; a frase vem de `WidgetAdaptive.selectMessage` (fome → cocô → tarefa → dia fechado → gentil, com `hungry_at`/`next_task`/`day_ends_at`/`has_poop`/`completed_tasks`/`total_tasks`). Como as chaves novas são só acrescentadas, APK velho ignora e app velho falando com APK novo cai na frase gentil.

⚰️ **`constancy_pct`, `shields` e `bond_level` NÃO EXISTEM MAIS** (06/09/2026). As
três eram escritas e **nunca lidas** pelo renderer; percentual cru é linha
vermelha do produto e escudo exposto vira placar de uma proteção que só funciona
sendo silenciosa. O plugin **remove** as três a cada escrita, porque parar de
escrever não apaga o que já está no aparelho.

⚠️ **O widget não cobra**, e há régua: `src/plugins/widgetSemCobranca.contract.test.ts`
— que lê o FONTE Kotlin, porque nenhum teste em `node` alcança Kotlin.

`SoulmonAlarmPlugin.kt` usa a mesma casa para os alarmes, com chaves
`alarm_<notificationId>`.

## Delta de 16/11/2026 (`b0c1e59c..6b7773143`): campos novos do `GameState`, chaves, load e o servidor do save

> Estado: verificado em 16/11/2026 por doc-verificador. Fonte: `src/contexts/GameStateContext.tsx`, `contexts/useTalentBonus.ts`, `utils/cloudSave.ts`, `utils/storageKeys.ts`, `functions/api/save.js`.

**Campos novos (todos opcionais; save antigo lê como ausente):**

| Campo | Tipo / regra | Dono do sanitizador |
|---|---|---|
| `Activity.createdAt` | ISO do nascimento da atividade, gravado no portão `commitHabitCreate` (§371); serve ao "a cada N dias" sem histórico | `habitRhythm.ts` |
| `Activity.ice` | PRIORIDADES (12/11): 4 notas de 1 a 5; lixo/incompleto vira "não classificada" | `utils/iceScore.ts` (`sanitizeIce`) |
| `librarySeen` | ids de jogadores/simulados vistos, até 500; migra da chave local `LIBRARY_SEEN` por UNIÃO (a chave não é apagada); vai à nuvem | `utils/librarySeen.ts` |
| `libraryForms` | `{ id: SeenForm[] }`, até 500 jogadores x 8 formas; migra de `LIBRARY_FORMS` por união | `utils/libraryForms.ts` |
| `soulmonEvocacao` | por estágio: forma de evocador + arquétipo de origem; cache ADITIVO, primeiro valor vence (`migrarEvocacao`); atrás da flag `COMPANHEIRO_INVOCADO`; rollback = ignorar o campo | `utils/companheiroInvocado.ts` |
| `glitchtamaUsadoEm` / `glitchtamaCarry` / `glitchtamaBuy` | substituem `glitchtamaUse` (o teto diário saiu): instante (ms) do último uso do Glitchtama (buff +10% na progressão, cooldown de 7 dias), fração do buff ainda não creditada, e compras de TESTE no dia do jogador | `utils/glitchtamaBuff.ts`, `glitchtamaTeste.ts` |
| `minigameBits.cat` | Bits do dia por categoria (`minigames`/`explorar`/`arena`), aditivo (§456) | `utils/currencies.ts` (`sanitizeBitsCat`) |
| `dungeonResumeLayer` | ponto de largada do mapa de andares do Rift (§462): inteiro ÍMPAR em [1, 999], vale uma descida; o recorde não desce | `utils/riftMap.ts` |
| `energyClock` | agora o tipo `EnergyClock` (exportado de `utils/hunger.ts`) | `hunger.ts` |
| `funTickets` | tickets dos minijogos do Salão (09/11): 1 energia = 3 tickets, teto 5, lote de 24 h; substitui `funSession` | `utils/funTickets.ts` |
| `duelInvites` | convites de Duelo (§458): estoque 0..7 + carimbo da última troca; ausente = 7 | `utils/duelInvites.ts` |
| `balaoDourado` | balões dourados tocados hoje (`balaoDourado:<tipo>:<dia>`), só o dia corrente | `utils/balaoDourado.ts` |
| `tarefaAuto` | check automático por recurso, `<dia>\|<id>`, só o dia corrente; 1x/dia, nunca desmarca | `utils/tarefaLink.ts` |
| `soulmonVoiceMode` | `complementar` (padrão) ou `similar` (beta12 B2); em `similar` o veto de vulnerabilidade prevalece | `utils/soulmonCharacter.ts` |
| `bonusTask`, `bonusIntroSeen` | tarefa bônus do dia (13/11): +1 Fragmento acima do teto, limpa na virada; modal de apresentação visto uma vez | `utils/bonusTask.ts` |
| `weeklyBonus`, `lastWeeklyRetroDate`, `stageByWeek` | retrospectiva semanal (16/11): bônus de retorno (+1 Fragmento por dia concluído do hábito mais difícil), segunda já mostrada, forma no início de cada semana (últimas 3) | `utils/weeklyRetro.ts` |
| `lastMonthlyRetro` | mês (`YYYY-MM`) cuja retrospectiva mensal já foi mostrada | — |

Mudanças de comportamento de campo que já existia: o reroll da Arena sorteia `ARENA_CHOICES` cartas (4 desde o §370), e o push do ritmo de refeições agora vem LIGADO por padrão (`DEFAULT_MEAL_RHYTHM`; antes desligado, opt-in).

**Load (`GameStateContext.tsx`):**
- **Porta única `carregarSave`** = `forcarOriginal(hydrateSave(...))`: reaplica o invariante "a forma ORIGINAL é sempre o elemento base" (curava o bug de 11/11: o `potionElement` base posto ao equipar era descartado como órfão ao reabrir). `curarPocaoOrfa(...)` roda na hidratação do `potionElement`.
- **`hidratarNuvem(nuvem, atual)`**: nuvem adotada (409, boot, visível, carga degradada) vence o save inteiro, **menos** a memória da Biblioteca, que só cresce: `librarySeen`/`libraryForms` do aparelho entram por união (idempotente).
- **Categoria**: `migrateCategory` passa todo id antigo (`Health`...) por `normalizeCategory` (`types/categories`); desconhecido passa intacto.
- **Migrações novas**: `migrateWeeklyLegacy` (semanais legadas); `migrateCatalogHabitDaily` (§295: hábito do catálogo vira "todo dia"; precisa do catálogo, que mora fora do chunk de entrada, `data/catalogoCarga.ts`, então roda num `useEffect` quando o índice chega e devolve o MESMO estado se nada muda); `settleRetiredListed` (o Caderno saiu das diárias, 12/11: o que estava pronto e sem resgate é pago no load, sem perder pendência).
- ⚰️ `glitchtamaUse` (teto diário do Glitchtama) saiu do load.
- `useTalentBonus`: `riftBits` virou `riftBitsCap` (hoje o nó `sor-teto`; §393: Bits a mais no TETO diário da fenda, 0/10/20/30; o ganho por luta não muda); `riftBitsWith` foi removida.

**Chaves de storage novas** (`utils/storageKeys.ts`; todas de aparelho, fora do save): `PLAY_REVIEW` = `soulmon-play-review` (pedido de avaliação na Play); `CLAN_BUFFS` = `soulmon-clan-buffs` (últimos buffs do clã, vence por `ate`); `FEIRA_VOLTA` = `soulmon-feira-volta`; `FOCO_SESSION` = `soulmon-foco-session` (sessão em andamento, §300); `FOCO_REST` = `soulmon-foco-rest` (descanso em curso, §301, timestamps); `PENDING_OP_IDS` = `soulmon-pending-op-ids` (`opId` dos gestos de Créditos ainda não confirmados, reusado no toque seguinte para não debitar duas vezes; some no logout; §378); `BALAO_DICAS_VISTAS` = `soulmon-balao-dicas-vistas` (§333, cooldown por tipo; logout apaga); `BALAO_DOURADO_IGNORADOS` = `soulmon-balao-dourado-ignorados` (§383, congelada: nunca renomear).

**Cliente de nuvem (`cloudSave.ts`)**: duas compras que o SERVIDOR faz na mesma escrita, na mesma fila e disciplina de `cloudHexForge` (sobe o estado, age com a revisão resultante; sem rede = não compra e nada é debitado local; modo demo recusa): `cloudHexFair` (`POST /api/save?id=&action=hexFair`, item da Hexsmith na Feira, resultado `HexFairOutcome`) e `cloudHexRename` (`action=hexRename`, `HexRenameOutcome`). Mapa de status: 402 = `saldo`, 409 = `conflict`, 404 = `gone` (hexFair), 400 = `rejected` (hexRename).

**Servidor do save (`functions/api/save.js`, ver §8.1):**
- `hexRename` (`_hexRename.js`): valida o nome (régua do apelido), debita `HEX_RENAME_COST` (200) Bits do saldo e grava o nome (pet ou `especialNome`) na MESMA escrita (revisão +1); mesmo nome = 200 `already`.
- `hexFair` (`_feiraLoja.js`): confere que o item está na OFERTA de hoje (sorteada e gravada pelo servidor), ainda não comprado, tipo `hex`; debita só o preço da oferta em Bits ganhos; 404 `no-offer`, 409 recusa, 402 sem saldo; exige `feiraLigada(env)`.
- No POST normal, novos limpadores/conferências (monotônicos, nunca confiam no cliente): `sanitizeLibrarySeen`/`sanitizeLibraryForms` (`_libraryMemory.js`); `enforceWeeklyMissions`/`enforceDailyMissions` (`_missionEvents.js`, §307: semanais journal-days/focus-days/gift-sent e a diária `d-presente` só contam o que o servidor confirmou; sem o razão, o que veio de novo é descartado e volta ao gravado); `enforceFunTickets`; `enforceDuelInvites` (gasto só desce, aumento só com carimbo novo, teto 7); `enforceGlitchtamaUsadoEm` (o instante só anda para a frente: apagar o save local não devolve o uso semanal).
- **Orçamento de Bits** (§387, `_bitsOrcamento.js`, `BITS_ORCAMENTO_MODO = 'cortar'` desde 22/12/2026, S-01; ⚰️ modo observação): mede o crescimento de `gamePoints` entre gravações, escreve `g`/`ob`/`ot` no `metadata` do KV e o que passa da folga NÃO é gravado (`corte`); conta sem saldo gravado cresce a partir de 0; admin isento. `guildDonate` e `sparBuyTicket` conferem o saldo gravado (`saldoGravadoDe`; sem saldo legível, recusam). Falha dele é engolida: o save segue.
- **Delta de crédito** (D-35, `_deltaCredito.js`, CLAMP, dono 09/12): `evolutionPoints` e o total de `foodInventory` crescem no máximo `DELTA_OBS_EVOLUCAO`/`DELTA_OBS_COMIDA` por POST sobre o gravado; o excesso é cortado (log `crédito cortado no teto`) e o resto do save é aceito. Isentos: conta nova, gravado sem `evolutionPoints` e `?allowRegression=restore`. O hash `h` do metadata é o do estado ANTES do corte (reenvio idempotente).

**Não coberto neste delta:** a tabela campo a campo de §2 não foi reescrita (os campos acima são o delta); chaves de `localStorage` fora de `storageKeys.ts`; o formato exato do `metadata` `g`/`ob`/`ot`.

## Delta de 09/12/2026 (`34c8a1b0..3990a1eb3`): dia atípico no servidor e a ponte do widget (lote 1)

- **`diaAtipico` no servidor (PR6, #1599, SPEC-v5 §4.4).** O campo `diaAtipico?: DiaAtipico[]` (`src/utils/diaAtipico.ts`; entrada `{ day, sim, esc, poupou?, pts }`) já era sanitizado no cliente (`sanitizeDiaAtipico` na hidratação de `GameStateContext.tsx`). Agora `functions/api/save.js` também passa `state.diaAtipico` por `clampDiaAtipico(raw, nowMs)` (`functions/api/_diaAtipico.js`, espelho de `src/utils/diaAtipico.ts`; paridade em `functions/api/diaAtipico.parity.test.js`) quando a chave existe no estado. Só a FORMA e os limites: descarta dia que não existe no calendário ou que passa de amanhã (UTC), `sim` não booleano, `esc` fora de 0/1/2, dia repetido e a entrada da mesma semana que passa de `DIA_ATIPICO_POR_SEMANA`; `pts` é recalculado (`sim` vale 2, `não` vale 1); `poupou` vale no máximo uma vez por mês; corta em `DIA_ATIPICO_MAX`. **Nunca recusa o save.** Campo ausente continua ausente (o servidor não o cria).
- **Ponte do widget: chaves novas.** `tasksJson`, `agendaJson`, `agendaDay` e `voiceJson` (`src/plugins/SoulmonWidgetPlugin.ts`) são gravadas em `SharedPreferences` como `tasks_json`, `agenda_json`, `agenda_day` e `voice_json`; a fila de checks do widget vive em `soulmon_widget_events` (`WidgetEventQueue.Store`) e o registro do que o app já aplicou em `STORAGE_KEYS.WIDGET_EVENTS_APPLIED` (`soulmon-widget-events-applied`, teto `WIDGET_APPLIED_CAP`). Nada disso entra no `GameState` nem no save: o widget só espelha, e o check vira pagamento dentro do app (ver [05, Delta de 09/12/2026](05-ARQUITETURA.md)).
- **`nightsTotal?` em `rest`** (S45, `src/utils/restWindow.ts`, `nightsTotalOf`): noites dormidas na janela, vitalício (a régua de `rest-nights`; `nights` poda em 30). Save antigo sem o campo = as noites `onTime` ainda presentes em `nights`. Só cresce, uma vez por manhã.

**Não coberto neste delta (lote 1):** o que ficou para o lote 4 está na seção abaixo.

## Delta de 09/12/2026 (lote 4, `34c8a1b0..HEAD`): guarda de regressão, `agenda`, `nightmares.outcomes` e o resto do `save.js`

### A guarda de regressão do save (`functions/api/_saveGuard.js`, incidente de 17/11/2026)

- **O que é.** Um estado VAZIO (rookie, `totalXP` 0) foi gravado por cima do save real por um POST cego e depois adotado por outro aparelho. A guarda faz o servidor deixar de aceitar, sem gesto explícito, a troca de um save COM progresso por um SEM progresso. Não mexe no formato do valor nem do `metadata`.
- **O que conta como regressão** (`detectarRegressao(gravado, novo)`; `null` = sem regressão). Só avalia se o gravado `saveTemProgresso` (`soulmonMeta`, `demoCharacterId`, `activities` ou `completedTasks` não vazios, ou `totalXP > 0`; a mesma régua de `saveTemProgresso` em `src/utils/backupRing.ts`, travada por `save.guardaRegressao.test.js`). Então: novo sem progresso = `{ motivo: 'sem-progresso' }`; novo com `totalXP` abaixo de `REGRESSAO_FRACAO_XP` (0,5) do gravado = `{ motivo: 'xp-caiu' }`. Sem gravado parseável (conta nova, save ilegível) não há guarda.
- **Quando recusa.** No `POST`, depois de todo o saneamento e ANTES da trava de revisão e da escrita: se há regressão e a URL não traz `?allowRegression=restore|rebirth|reset` (`intencaoDeRegressao`; `INTENCOES_REGRESSAO`; qualquer outro valor = sem intenção), responde `409 { error: 'regression', revision }` e não grava. Com intenção, grava e registra `console.warn` com o motivo e a intenção. O cliente trata o 409 como `kind: 'regression'` (`cloudSave.ts`, `CLOUD_SAVE_POLICY.regression`: não retentável, não avisa pelo aviso de falha; desde 29/12/2026 o `GameStateContext` chama `avisarRegressao` 1x por sessão e o app oferece restaurar a nuvem). `allowRegression` hoje só é passado por `backupRestore.ts` (`'restore'`); o tipo `IntencaoRegressao` do cliente também aceita `'rebirth'` e `'reset'`, sem chamador no código de produção.
- **O backup.** Antes de QUALQUER regressão (recusada ou permitida) o raw anterior vai para a chave de KV `savebak:<saveId>:<ts>` (`guardarBackupAntesDeRegressao`): TTL `SAVEBAK_TTL_SECONDS` (30 dias), no máximo `SAVEBAK_MAX` (5) por save (as mais antigas são apagadas), `metadata { h: SHA-256 do raw, t }`. Idempotente: se o backup mais novo já tem o mesmo hash não escreve de novo (tentativa recusada em loop não gasta escrita). Melhor esforço: nunca lança.

### O resto do `functions/api/save.js` (o que o delta acrescentou)

Regra de sempre (§2.12-E/F/G): servidor só higieniza a FORMA e nunca recusa o save, salvo as travas listadas.

| O quê | Comportamento no `save.js` | Módulo |
|---|---|---|
| **Reset geral de 01/12/2026** | `resetarGravado` roda no 1º acesso depois de `RESET_GERAL_CORTE_MS` (01/12/2026 00:00 BRT): se o gravado `precisaDoResetGeral`, copia o raw para `prereset:<saveId>` (TTL 90 dias), grava o resetado com revisão +1 (o aparelho antigo toma 409 e adota a nuvem) e concede antes o vitalício do beta (`garantirVitalicio`). Falha LANÇA de propósito (sem cópia não se reseta). Além disso, save gravado com `reset_geral_` em `grants` e POST de aparelho sem a flag (`!temResetGeral`) = 409 `conflict`, mesmo sem `baseRevision`, salvo conta nascida depois do corte. Detalhe do que zera: `_resetGeral.js` | `_resetGeral.js` |
| **`agenda`, `agendaSeeded`** | ver seção abaixo | `_agenda.js` |
| **`hexPetRenames`** (D-95) | só sobe (zerar no cliente daria a troca grátis); `rename` do Soulmon cobra Diamantes do entitlement da 2ª troca em diante (`spendCredits`, mesmo `opId` = mesmo débito; 402 `diamonds` sem saldo; sem `baseRevision` válida = 409) e devolve `credits` | `_hexRename.js`, `_entitlements.js` |
| **`bbGenerico`** | uma vez `true` no gravado, nunca volta atrás (aparelho antigo sem o campo não apaga) | — |
| **Fundador** (`fundadorDias`, `fundadorUltimoDia`, `fundadorPremios`, `fundadorAvisados`) | dias nunca diminuem; ids de prêmio em UNIÃO com o gravado. Rota dev `POST ?action=fundadorGrant`: só o e-mail do dono (`ADMIN_EMAILS`, token verificado e DESTE save) concede os 4 prêmios + posse; outro caso = 403 idêntico; idempotente (`already`) | `_fundador.js` |
| **Early access** (`eaDias`, `eaPremios`, `eaAvisados`) | o servidor conta os dias e concede; devolve `earlyAccess` na resposta do POST | `_earlyAccess.js` |
| **Natal** (`natalDias`, `natalPremios`, `natalPresentes`, `natalConvidados`, `natalAvisados`) | roda depois do early access; conta presentes (`presentesDeNatal`) e convites (`convidadosDeNatal`, `avaliarConvidado`) só no período; falha no contador não derruba o save; devolve `natal` na resposta. `ligarAmizadePendente` fecha a amizade da indicação (D-72), nunca lança | `_natal.js`, `_natalConvite.js`, `_indicacao.js`, `_amigos.js` |
| **Golden Glitchtama** (`goldenGlitchtamaUsadoEm`, estoque `foodInventory['🌟']`) | instante monotônico (mesmo `enforceGlitchtamaUsadoEm` do 🌀); estoque limitado a `concedidos − usados` do entitlement (teto 12); o uso novo só é CONTADO (`ent.goldenUsed`) depois que o save grava (409/429 não gasta); entitlement ilegível cai no estoque gravado | `_memberPack.js`, `_entitlements.js` |
| **Arena** | `arenaSeason` (AAAA-MM, UTC) entra junto de `arenaLadder` em `enforceArenaSeason` (a escada volta a 0 na virada do mês) | `_dayCounters.js` |
| **Conquistas em 3 níveis** | `conquistasNiveisPagas`, `conquistaBase`, `conquistaContagem` saneados na forma; lixo = campo removido | `_conquistas.js` |
| **Pequenos** | `coachSeen` e `areaIntrosSeen` (listas curtas, teto 50 no primeiro); `habitRhythms[id].valores` (`clampHabitValores`); `diaAtipico` (Delta do lote 1); `cuidado` (D-101, `sanitizeCuidado`); `equippedHomeSkin`/`ownedHomeSkins` (`homeSkinIdOrNull`, `clampOwnedHomeSkins`); `journeyCredited` ganha `older` (o dia anterior, só se mais antigo que o `day`); `widgetFrame` aceita qualquer moldura do catálogo (`isWidgetFrameDoCatalogo`) ou a de beta; moldura de beta tester (`BETA_AVATAR_FRAME`) sem posse no entitlement sai do save e é devolvida ao save que a perdeu; Caderno aceita o formato `importa` | `_coachSeen.js`, `_areaIntros.js`, `_habitValores.js`, `_diaAtipico.js`, `_cuidado.js`, `_homeSkins.js`, `_widgetFrames.js`, `_betaTester.js` |
| **Teto de crédito** | D-35: corta `evolutionPoints`/`foodInventory` em gravado+teto (isentos: restore de backup e gravado sem `evolutionPoints`) | `_deltaCredito.js` |

As respostas de sucesso do POST ganharam `earlyAccess` e `natal` quando existem (também no `duplicate: true`).

### `agenda` (06/12/2026): forma, sanitização e quem escreve

- **Forma.** `agenda?: AgendaState` = `{ items: AgendaItem[]; skips: {id, day}[]; done?: {id, day}[] }` (`src/utils/agendaSave.ts`). Item: `{ id, name, category, start, end, repeat, day? }` com `start`/`end` em minutos do dia (0..1440, `end > start`), `repeat` = `'once'` (exige `day` ISO) ou lista de dias da semana 0..6. `agendaSeeded?: boolean` marca que o hábito "Planejar o dia" já foi adotado uma vez (só `true` literal vale).
- **`agenda.done`.** Lista de `{ id, day }`: o item daquele dia foi marcado como feito na grade. Não paga pontos nem Bits (a agenda é separada de hábitos e tarefas; só o hábito "Planejar o dia" pontua). Sanitização: só ids que SOBREVIVERAM em `items`, `day` ISO (`AAAA-MM-DD`), sem par `id|day` repetido, teto `AGENDA_MAX_DONE` (200, ficam os últimos). `removeItem` apaga também o `done` e o `skips` do id.
- **Quem escreve.** Só a tela da agenda (`AgendaSheet.tsx`): `toggleDone` alterna o par `(id, dia de hoje)`; `upsertItem`, `skipOn` (pular um dia de item recorrente, `skips`, teto `AGENDA_MAX_SKIPS` 200) e `removeItem` fecham o resto. O widget só espelha a agenda do dia (`agendaJson`/`agendaDay`, Delta lote 1) e não grava `done`.
- **Sanitização, dos dois lados.** `normalizeAgenda` (cliente, usada em `hydrateSave`: ausente = agenda vazia) e `functions/api/_agenda.js › normalizeAgenda` (servidor, `if ('agenda' in state)`) são espelhos com teste de paridade. Limites: `AGENDA_MAX_ITEMS` 100, `AGENDA_MAX_NAME` 80 (nome aparado), id `^[a-z0-9-]{1,40}$` sem repetição, `category` fora de `AGENDA_CATEGORIES` (as 10 áreas de vida) vira `proposito`; item inválido é descartado; nunca lança, nunca recusa o save.
- **Dado sensível, como o Caderno.** Nomes de compromisso nunca entram em payload de IA/chat, telemetria, métricas, perfil público ou guilda (`agendaSensivel.contract.test.ts`); entram na exportação e somem com a exclusão da conta.

### `nightmares.outcomes` (S48, 06/12/2026): forma, sanitização e quem escreve

- **Forma.** `outcomes?: string[]` dentro de `NightmareState`: o resultado do sorteio sonho/pesadelo de cada noite, `<dayKey>|dream` ou `<dayKey>|nightmare`, gravado UMA vez por noite para o resultado não mudar ao reabrir o app.
- **Quem escreve.** `recordOutcome(nm, dayKey, kind)` em `src/utils/sleepOutcome.ts`, chamado no `App.tsx` (o sorteio é `sleepOutcome(outcomeSeed(dayKey, saveId), fração da meta)`); `recordedOutcome` lê. Teto `MAX_OUTCOMES` = 14 (ficam os últimos).
- **Sanitização.** `sanitizeNightmareState` (cliente) e `sanitizeNightmares` (`functions/api/_nightmares.js`, servidor) são espelhos (`save.nightmares.test.js`): aceitam só strings de até 64 caracteres que terminam em `|dream` ou `|nightmare`, sem repetição, últimas 14; vazio = campo ausente.

### Campos novos do `GameState` e do load (delta do `GameStateContext.tsx`)

Todos opcionais, com sanitizador próprio no `hydrateSave`, sem subir `SAVE_SCHEMA_VERSION`. Os que já aparecem na tabela do servidor acima não repetem a descrição.

| Campo | Tipo | O que guarda | Dono |
|---|---|---|---|
| `megaPoints?` | `number` | pontos de Mega guardados enquanto o pet está abaixo da Mega; voltam ao entrar numa Mega | `pontosAoMudarDeEstagio` |
| `evolutionPotion?` | — | ⚰️ removido da interface e do `hydrateSave`: a poção pendente deixou de ser campo (a devolução é `devolverPocaoPendente`, na hidratação) | `utils/elementPotion.ts` |
| `hexPetRenames?` | `number` | trocas do nome do Soulmon na Hexsmith (servidor só deixa subir) | `save.js` |
| `goldenGlitchtamaUsadoEm?`, `goldenGlitchtamaCarry?` | `number` | instante do último uso do 🌟 (buff +5% por 30 dias) e a fração (0..1) ainda não creditada | `utils/goldenGlitchtama.ts` |
| `bbGenerico?` | `boolean` | a conta ficou com o bebê genérico por escolha | `save.js` |
| `receptaculo?` | `{ elemento: string }` | Soul Link sem vaga recusado (D-27): o summon é um selvagem do elemento do Oráculo | `data/rookiesSelvagens.ts` |
| `dungeonHp.deadAt?` | `number` | instante da morte na masmorra, junto de `frac` e `at` | `utils/dungeonIdle.ts` |
| `riftPortalsSeen?` | `number` 1..10 | portais do mapa do Rift já avisados (o desbloqueio sai do recorde) | `utils/riftMap.ts` |
| `arenaSeason?` | `string` `AAAA-MM` | temporada mensal da Arena em UTC; na virada `arenaLadder` volta a 0 (`arenaRollover`); ausente em save antigo = adota o mês atual sem zerar | `utils/arenaLadder.ts` |
| `coachSeen?`, `areaIntrosSeen?` | `string[]` | tutoriais de apontar e intros de prédio já vistos, gravados AO MOSTRAR | `utils/coachSeen.ts`, `utils/areaIntro.ts` |
| `rookieExclusivo?` | `RookieExclusivo` | prompt do rookie exclusivo grátis, só de quem o servidor confirmou vaga | `utils/freeRookie.ts` |
| `diaAtipico?` | `DiaAtipico[]` | ver Delta lote 1 | `utils/diaAtipico.ts` |
| `agenda?`, `agendaSeeded?` | ver acima | | `utils/agendaSave.ts` |
| `ownedHomeSkins?`, `equippedHomeSkin?` | `string[]`, `string \| null` | skins da Home (cosmético): só as COMPRADAS ficam em `ownedHomeSkins`; as grátis e de conquista são derivadas | `utils/homeSkin.ts` |
| `conquistasNiveisPagas?`, `conquistaBase?`, `conquistaContagem?` | `AchievementLevelKey[]`, `ConquistaBase`, `ConquistaContagem` | níveis 2 e 3 (`id@2`) já pagos (campo à parte porque o app antigo apaga ids com `@` de `conquistasPagas`); foto dos contadores no reset geral; evoluções/megas/elementos vencidos desde o reset | `utils/achievements.ts` |
| `cuidado?` | `CuidadoState` | humor baixo + tarefas Special (D-101) | `utils/cuidado.ts` |
| `fundadorDias?`, `fundadorUltimoDia?`, `fundadorPremios?`, `fundadorAvisados?` | `number`, `string`, `string[]` | Conjunto Fundador (23/11/2026). Ausente = conta existente (a concessão roda no load, idempotente); `freshGameState` já nasce com a lista vazia | `utils/fundador.ts` |
| `eaDias?`, `eaPremios?`, `eaAvisados?` | `string[]` | Early Access (29/11/2026), prêmios confirmados pelo servidor | `utils/earlyAccess.ts` |
| `natalDias?`, `natalPremios?`, `natalPresentes?`, `natalConvidados?`, `natalAvisados?` | `string[]`/`number` | Natal (§P3-NATAL), prêmios confirmados pelo servidor | `utils/natal.ts` |
| `Activity.levelPassos?`, `Activity.nivelAdiadoAte?` | lista de `PassoNivel`; dayKey | o que subiu em cada nível do hábito; "Agora não" no convite de subir | `utils/habitoNivel.ts` |
| `bonusTask?` | agora `BonusTaskState[]` (era um objeto) | lista de tarefas bônus | — |
| `rest.nightsTotal?`, `habitRhythms[id].lastShieldAt?`, `.valores?` | ver Delta lote 1 / `sanitizeValores` | cadência do escudo (D-36: sem ela o escudo zerava a cada load) e valor feito no check | `GameStateContext.tsx` |
| `journeyCredited.older?` | `{ day, ids }` | o dia anterior da jornada, para a virada não perder crédito | `save.js` |

⚠️ A contagem de campos de topo de §2 (180) não foi refeita neste lote; `GameStateContext.hydrate.fuzz2.qa.test.tsx` é a fonte. A tabela campo a campo de §2.1–§2.12 não foi reescrita: a tabela acima é o delta.

### `hydrateSave`, `carregarSave` e `resetGeral` no cliente

- **Porta de carga.** `carregarSave` = `hydrateSave` + `aplicarResetGeral(s, bornAt)` (importado de `functions/api/_resetGeral.js`, a MESMA regra do servidor: uma vez, por flag em `grants`, cobre quem não tem nuvem) + `forcarOriginal`. O `hydrateSave` termina encadeando `concederFundador`, `curarPosseEarlyAccess`, `curarPosseNatal` e `devolverPocaoPendente`, nessa ordem de dentro para fora, depois de `applyBetaResetGrant`.
- **Migrações de leitura novas.** `missionsClaimed`/`feats` passam por `migrateFairMission` (a diária da Feira que virou conquista, 29/11/2026); `arenaLadder`/`arenaSeason` por `arenaRollover`.
- **Troca de conta sem recarregar (D-23).** O provider assina `subscribeAuthState`: se o e-mail da sessão muda para outro diferente de `USER_EMAIL`, suspende o autosave, `reconcileSaveId` troca a identidade sem subir o estado da conta A e, ao adotar, recarrega a página. Antes o autosave seguia com o `saveId` de A (403).
- **Pesquisa da Vesca.** Depois de um POST ok com `grants[SURVEY_GRANT]` no estado enviado e a chave `SURVEY_ACK_PENDENTE` presente, confirma o `survey-ack`.
- **Chaves de `localStorage` novas** (`storageKeys.ts`, todas por aparelho ou por conta; nenhuma entra no save): `PREFETCH_ONBOARDING`, `PREFETCH_MODO`, `CATALOGO_REMOTO`, `CATALOGO_REMOTO_MOLDURAS`, `COMPRA_SEM_OK`, `RITUAL_PENDENTE`, `CARTAS_LOCAIS`, `UI_SKIN` (`'arte'` | `'minimal'`), `LANGUAGE_EXTRA`, `SOUND_SFX_VOLUME`, `SOUND_MUSIC_VOLUME`, `ABERTURA_GERAL_VISTA`, `BB_NASCIMENTO`, `BB_ESPERA_ATE`, `PAYWALL_CHAMPION_VISTO`, `WIDGET_EVENTS_APPLIED` (lote 1), `SURVEY_ACK_PENDENTE`, `ROOKIE_PENDENTE` (da conta: o logout apaga), `DRIVE_ACORDEAO_FECHADOS`. Os valores literais estão em `storageKeys.ts`.
- **KV novo.** `savebak:<saveId>:<ts>` (guarda de regressão, 30 dias, ≤ 5) e `prereset:<saveId>` (cópia antes do reset geral, 90 dias).

**Não coberto neste delta:** o corpo das funções `enforce*` de cada módulo `_*.js` (→ `06-REFERENCIA/api-workers.md`); a contagem de campos de topo; a descrição de `UiSkinContext.tsx` (novo, não é campo do save); `functions/gm/*` e `_lojaCla.js` (apagados) não foram tratados aqui.
