# Referência — `src/utils`

> **Dono:** doc-redator-referencia · **Data:** 09/12/2026 (sincronização `5229b1be..62f204e1b`, rascunho até o doc-verificador: entradas NOVAS `combate/duel.ts` e `criacaoEvolucaoArt.ts`; linhas **Sincronização 09/11/2026** nas entradas com export novo ou regra mudada — `arena.ts` (escada, formas paralelas), `combate/fight.ts` (`statExibido`/`hpExibidoPvp`), `combate/level.ts` (`StatFloor`), `dungeonIdle.ts` (`DUNGEON_RETURN_EVERY`), `combatArt.ts` (`combatSceneBgDaCamada`), `enemyRoster*.ts` (kinds `paralelo`/`forma`), `consent.ts` (`PRIVACY_VERSION` `2026-11-09`), `dungeonAway.ts` (poções), `storageKeys.ts`, entre outras; os ~45 módulos com mudança só interna NÃO foram reconferidos); anterior: 29/10/2026 (sincronização `f3acead1..15624b69b`, parcial: módulos novos e apagados) ; anterior: 11/10/2026 (delta `e71061b8..f3acead1`: exports de `dailyReset`, `careRules`, `taskTriage`, `habitRhythm`, `poopDrain`, `specialItemUse`, `sonsAssets`, `trilha`, `monetization`, `shop` reconferidos em nível de nome; entradas novas já existiam); anterior: 07/10/2026 (sincronização `e3d55bb8..e71061b8`, Combate v3 PR1–PR18, prédios, missões, avatar: exports novos (sons do combate, ficha, missionLive, dailyReset, cloudSave…), PR18 em combatFx); anterior: 01/10/2026 (delta `bcfe7ca6..e3d55bb8`, arte rodada 3, PRs #189–#197: entradas NOVAS `visorScenes.ts`, `dueloArt.ts`, `lineFullArt.ts`; exports reconferidos em `adventureArt.ts` (postais `trv-*`), `areaNpcVoice.ts` (`functionNpcVoice`, `extraNpcVoice`, falas do ROSTER), `areaSheetCopy.ts` (`top` 54%/78%), `backgrounds.ts` (arte pintada do Bosque, `bg-campina`/`bg-cavernas`), `currencies.ts` (Honra), `decorArt.ts` (Concha real), `dungeonScenes.ts` (5 cenas pintadas), `fairArt.ts` (tipo × estado, `fairFenomenoId`), `guildCopy.ts`, `missions.ts`, `playAreaLots.ts`, `soulProfile/essenceLabels.ts` (`essenceEn`, `COMBO_EN`)); anterior: 30/09/2026 (delta `3532ccf5..bcfe7ca6`: `consent.ts` › `TERMS_VERSION` = `2026-09-30`); anterior: 30/09/2026 (delta `cfe27cc7..3532ccf5`: `travessias.ts`/`travessiasSave.ts` (entradas do PR conferidas), `adventure.ts` (`adventureOfNight`, exceção à regra 4), `playAreaLots.ts` (lote `passeio`), `areaNpcVoice.ts` (`exploracao:passeio`)); anterior: 30/09/2026 (sincronização `8e6d0d9a..ae366480`: ids `harmony`, aviso do widget do corvo); anterior: 29/09/2026 (sincronização da Guilda completa, delta `38c3ccb5..b657a340`: `fairArt.ts`, `groveLocal.ts`, `groveStage.ts`, `guildClaimLocal.ts`, `guildCopyCore.ts` NOVOS; `guildCopy.ts`/`guildRules.ts` reescritos; exports reconferidos em `community.ts`, `shop.ts`, `shopBuy.ts`, `backgrounds.ts`, `decorArt.ts`, `storageKeys.ts`, `telemetry.ts`, `areaNpcVoice.ts`, `areaSheetCopy.ts`); anterior: delta `cf8a851d..38c3ccb5`: `backStack.ts` NOVO; exports reconferidos em `areaNpcVoice.ts` (`lotNpcVoice`), `areaSheetCopy.ts` (`laboratorioLots`/`hallLots`), `chatSafety.ts` (`crisisLineText`), `androidBack.ts`, `oracle.ts` (compensações por caminho, `FAMILIA_PESO`, `RITUAL_REALM_SCALE`), `rebirth.ts` (`herancaDoCiclo`), `bestiary/select.ts` (`GRUPO_PESO`)); anterior: 28/09/2026 (sincronização do delta `f465d266..cf8a851d`, PR #133: `oracle.ts` (`RITUAL_ELEMENT_SCALE`/`RITUAL_ALIGNMENT_SCALE` novos), `bestiary/select.ts` (`especieDe` novo), `axes.ts`, `ficha/buildSheet.ts`, `ritualAnswers.ts`, `pipeline.ts`); anterior: 28/09/2026 (sincronização do delta `25fd3c41..f465d266`, PR #131: `oracle.ts` `companionName`; `ficha/classTitle.ts` `dominantElement` opcional; `ficha/fromInput.ts` `FichaESkills.dominantElement`; `ficha/capture.ts` ganhou régua; `pipeline.ts`); anterior: 28/09/2026 (sincronização do delta `83a9aac6..25fd3c41`, PR #129: `soulProfile/axes.ts` — `ALIGNMENT_ELEMENT_AFFINITY`, o caminho passa a pesar sobre o elemento); anterior: 28/09/2026 (sincronização do delta `8110efc5..83a9aac6`, PR #127: `oracle.ts` — `OracleInput.bestiaryLineageNomes` (novo), `pickFamilies` ganhou `bestiaryFamilyHint`, ponte interna `bestiaryFamilyIds`; `bestiary/select.ts` — `scoreCreature` com os 4 bônus dobrados (`FAMILIA_BONUS`/`BIOMA_BONUS`/`HOSTILIDADE_BONUS`/`TAMANHO_BONUS` = 4/4/3/3) e ponte `humanoide`↔`biologia`; `pipeline.ts` — `generateOracleComplete` monta e repassa `bestiaryLineageNomes`); anterior: 27/09/2026 (sincronização do delta `8fbf6990..1d9e278d`: `soulProfile/bestiary/select.ts` — pool 630→**732** por conta dos arquétipos genéricos de fantasia, `scripts/bestiario-arquetipos-genericos.mjs` (NOVO, fora do inventário de `src/utils`, citado por vizinhança) — Gigante/Autômato/Espectro/Limo/Aberração/Morto-Vivo cobrindo as seis famílias que `REALM_TO_FAMILIAS` esperava e não tinham criatura; nasceu de um pedido do dono vetado por PI, decisão em `docs/REGISTRO-DE-DECISOES.md` §15; `pipeline.ts` régua atualizada para pool 732); anterior: 27/09/2026 (sincronização do delta `2336e4e7..8fbf6990`: `soulProfile/bestiary/select.ts` — pool 617→**630** por conta da ponte sintética de elementos, `scripts/bestiario-ponte-elementos.mjs` (NOVO, fora do inventário de `src/utils`, citado por vizinhança), e a curadoria de conteúdo `scripts/bestiario-curadoria.mjs`; régua atualizada para `curadoria.contract.test.ts`); anterior: 27/09/2026 (sincronização do delta `c510c7e4..2336e4e7`: `OracleInput.bestiaryInspiration.nome` e o D-B1 em `pipeline.ts`; `Incubation.notified` ⚰️; `bestiario-procedencia.mjs` registrado como exceção fora do inventário); anterior: 27/09/2026 (sincronização do delta `78ef5367..c510c7e4`, correções pós-F3 da minimal-ui: a cobertura do cabeçalho RE-MEDIDA: 120/120 de 09/09 → **139/139** de 24/09 (o último a entrar foi `androidBack.ts`); anterior: 24/09/2026 (fechamento F6 da minimal-ui: entrada nova `src/navigation.ts`; `areaSheetCopy.ts` sem placeholder; "Chamado por" de `currencies`, `i18n`, `itemArt`, `shop`, `ficha/skills`, `ficha/types` sem `ActivitiesPage`/`BottomNav`/`ShopModal`/`ItemsWindow`); anterior: 22/09/2026 (5ª sincronização do dia, delta `89554b5d..c7bca6d`: `oracleDraft.ts` (⚰️ `favoriteCreature`/`skipFavorite` fora de `OracleDraft`, versão NÃO bumpada), `soulProfile/axes.ts` (os três avisos de recalibragem), `ficha/buildSheet.ts` (`DOMINANT_SCHOOL_LEAD` + régua `escolaFidelidade.test.ts`), `ficha/classTitle.ts` (`melhorArquetipo` por identidade + régua `classeOcorrencia.test.ts`); anterior: 22/09/2026 (3ª sincronização do dia, delta `cd66940f..cf6315e1` (execução das 32 respostas do dono): `currencies.ts` (`MINIGAME_BITS_PER_DAY`, `MinigameBitsCharge`/`MinigameBitsState`, `minigameBitsToday`, `remainingMinigameBits`, `creditMinigameBits` + por que o teto é em Bits/dia), `dailyReset.ts` (`podeEvoluirDepoisDaQueda`, `BITS_PER_COMPLETE_DAY`), `habitRhythm.ts` (`isWeekClosingDay`, `habitCountsForHeartsOn`), `missions.ts` (`missionPerfectDays` em `MissionState`), `entitlements.ts` (`resetSpriteLifetimeAfterRebirth`), `poopDrain.ts` (as três travas novas + os campos de `PoopDrainState`), `specialItemUse.ts` (o 🌀 escreve `missionPerfectDays`); `completionUndo.ts` já entrou em `cf6315e1`; anterior: 2ª sincronização do dia: delta `a6c1cd8a..592e2c14`, QA Rodada 2 — `cloudSave.ts` `checarContaExcluidaNoLogin`/`LeituraNuvem.excluidaEm`/`reconcileSaveId` `'excluida'`/`CONFLICT_BACKUP`, `community.ts` 410, `notifications.ts` `Authorization`, `playBilling.ts` `fecharNaPlay`, `telemetry.ts` fila sanitizada, `termsNotice.ts` `'both'`, `taskSuggestions.ts` `suggestTasksResult`, `trilha.ts` `MotivoDePausa`/`trilhaPausada`, `bond.ts`/`dailyReset.ts` `perfectDay` emitido, `petVoice.ts` 6 kinds, `chatSafety.ts` EN, `storageKeys.ts` `TERMS_NOTICE_SHOWN`))) · **Estado:** verificado em 29/10/2026 por doc-verificador (sincronização f3acead1..15624b69b, SÓ as entradas tocadas — novas `evoRecap`/`CompletionTag`/`EvoRecapModal`/`RewardPreview` e lápides `GuerraClaSheet`/`RestWindowCard`/`UndoToast`, conferidas símbolo a símbolo contra o fonte; papéis redator/verificador exercidos na mesma sessão; o restante do delta, ~100 módulos com exports alterados, NÃO foi reconferido); anterior: verificado em 27/09/2026 por doc-verificador (delta `2336e4e7..8fbf6990` — pool.json medido: 630 criaturas, 13 com `_ponte`, eletricidade/marcial/sombra 5/5/5, 84 `Variado` = 55 "Venenoso" de modificador ambíguo + 29 sem modificador geográfico; símbolos dos dois scripts por grep; âncoras conferidas; `curadoria.contract.test.ts` verde); anterior: verificado em 27/09/2026 por doc-verificador (delta `78ef5367..c510c7e4` — `node scripts/docs-inventario.mjs` → 139 módulos em `src/utils`, e o `comm` do inventário contra os `### ` do doc não devolveu nenhum faltando; a entrada de `androidBack.ts` (que entrou com `7b4819e6`) conferida símbolo a símbolo); anterior: verificado em 24/09/2026 por doc-verificador (HEAD `78ef5367`, entradas alteradas: `areaNpcVoice`, `areaSheetCopy`, `mercadoCatalog`, `playAreaLots`, `missions`, `dailyReset`, `dungeon`, `rebirth`, `spriteTrigger`, `shop`, `backgrounds`, `decorArt` — exports conferidos contra `^export` de cada fonte, "Chamado por" contra `grep -rlE "from '[^']*/<módulo>'" src` (sem testes), `INCUBATION_MIN_MS` 30 min, `HEART_DROP_CHANCE` 0.05, Vesca no fonte; **corrigido aqui**: régua de `spriteTrigger` ganhou `spriteTrigger.esperaMinima.test.ts` e `spriteBirth.contract.test.ts`); anterior: verificado em 22/09/2026 por doc-verificador (delta `89554b5d..c7bca6d` — cada símbolo citado conferido no fonte (`ANCHOR_BASE` 45, `ANCHOR_GAIN` 4.2, os dois fatores 0.55 de `vileza`, o ×40 e o −20 de `sombra`, `DOMINANT_SCHOOL_LEAD` 1.15 e o ramo `suporte` → `benca`/`maldicao`, `hashString(chave) % ordenada.length` com `localeCompare` por `id`) e as quatro réguas por `ls`; `readOracleDraft` não lê mais as duas chaves); anterior: verificado em 22/09/2026 por doc-verificador (delta `fadb1167..89554b5d` — a entrada de `buildSheet.ts` conferida contra o fonte (exports `ALLOC_FRACTION`/`ElementPlan`, 6º parâmetro `plano`) e as réguas contra os arquivos; **corrigido aqui**: a linha da régua dizia que o T-PISO "diverge de propósito" e hoje diz que ele REPROVOU (49,7 % contra a régua de ≥95 % da §10.2, não movida; `PISO_MEDIDO_ESTRITO`/`PISO_MEDIDO_NAO_DESASTRE` são piso de regressão)); anterior: verificado em 22/09/2026 por doc-verificador (delta `a6c1cd8a..592e2c14` — as entradas acima conferidas símbolo a símbolo contra o fonte; anterior no mesmo dia: delta `f4086ce0..a6c1cd8a`, QA Rodada 1 — seções tocadas conferidas símbolo a símbolo contra o fonte: `accountData.ts` (`REVOKE_PUSH_TIMEOUT_MS`), `chatSafety.ts` (`normalizarParaLexico`), `cloudSave.ts` (`deleted`/`reagirContaExcluida`/`mensagemContaExcluida`), `consent.ts` (versões 2026-09-22), `notifications.ts` (`unregisterFromPushNotifications`), `storageKeys.ts` (`ACCOUNT_DELETED_NOTICE`), `telemetry.ts` (`invite`, `limparOrigemDaUrl`, `drainHiddenTelemetry`, `MAX_HIDDEN`), `termsNotice.ts` (`qualDocMudou`); anterior: delta `f02a3166..4a8b8049`, execução das respostas #11–#39 — `accountData.ts`, `achievements.ts`, `emblemArt.ts`, `monetization.ts`, `notifications.ts`, `storageKeys.ts`, `termsNotice.ts`; anterior: delta `9f4e5a7a..f9faf7a7`, QA geral — só `consent.ts`, conferido por grep; anterior: delta `dc72579e..9875477b`); a devolução de `welcomeBack.ts` foi fechada pelo doc-mantenedor com a evidência do próprio verificador (`f3654076`, §14.3) e reconferida; entradas de `audioBus.ts`, `loudness.ts`, `sonsAssets.ts`, `sounds.ts` e `trilha.ts` verificadas em 21/09/2026 por doc-verificador sobre `5ac3d351..8d318529` (carimbo anterior, sobre `dc72579e`: verificado em 21/09/2026 por doc-verificador, mecânico completo; descrição por amostra dirigida de 15 módulos)
> **Sincronização 09/12/2026 (`34c8a1b0..3990a1eb3`, lote 1):** exports reconferidos no arquivo e entradas ajustadas em diaAtipico, dreamScene, mente/redil, strollHomeTask, widgetEvents, widgetFrames (entrada completa de exports); lápide de generateCharacterUses. Lote 3 (09/12/2026): ver Estado. Estado recarimbado pelo doc-verificador (lote 1).
> **Sincronização 09/12/2026 (lote 4, `34c8a1b0..cde933cf`):** 123 módulos ganharam o bloco "Exports acrescentados" (515 exports novos, entre eles `agendaSave`, `arenaReroll`/`arenaLadder`/`arenaCounters`, `earlyAccess`, `natal`, `fundador`, `focusJourney`, `riftMap`, `homeSkin`, `habitoNivel`, `inicioBB`, `mente/redil`, `potionForm`); valores corrigidos: `DUEL_INVITE_PER_ENERGY` 3, `HEX_MAX_OWNED` 840, `M3_POINTS_PER_BIT` 160, `M3C_PLAYER_HP` 520, `M3C_ENEMY_HP` 145/175/205, `REDUCE_CHIP_BOOST` 6, `MINIGAME_BITS_PER_DAY` 180, `TERMS_VERSION`/`PRIVACY_VERSION` `2026-12-02`, pesos de `ARENA_COMPONENT_WEIGHTS`, `ELEMENT_DEX_MAX` 274.
> **Estado:** verificado em 09/12/2026 por doc-verificador (escrito pelo doc-redator-referencia, lote 4: cruzamento mecânico de TODOS os `export` do delta `34c8a1b0..cde933cf` contra cada entrada: 0 exports faltando; descrições dos exports acrescentados = comentário do fonte, ou corpo lido para ~75 deles; existência e export dos 515 conferidos por script; 1 constante e as listadas na linha de valores corrigidos conferidas contra o fonte; ~147 linhas "sem comentário no fonte" seguem como assinatura honesta; os módulos de `src/utils` cuja mudança foi só INTERNA, sem export novo, removido ou de valor alterado, NÃO foram relidos corpo a corpo); anterior: lote 3 de 09/12/2026 (redator; subscription, rogueDungeonSave/elementoIds e potionForm reconferidos também pelo verificador no lote 4)(lote 3: entrada nova genFailReport; reconferidos subscription, rogueDungeonSave/elementoIds, potionForm; os demais módulos de src/utils com exports alterados no delta 34c8a1b0..HEAD NÃO foram reconferidos símbolo a símbolo); anterior: verificado em 09/12/2026 por doc-verificador (lote 1: delta 34c8a1b0..3990a1eb3, áreas Hunt/DreamScene/Hoje/dia atípico/codigos de criador/Strolls/widgets/voz; demais áreas do delta pendentes); anterior: verificado em 16/11/2026 por doc-verificador (escopo: as linhas Sincronização 16/11/2026 de `forge.ts`, `forgeActions.ts`, `forgeCopy.ts`, `spriteRegen.ts`, `guildLoja.ts` e a entrada nova `reviewSoulmon.ts`, contra `6b7773143`; sem correção); anterior: verificado em 09/11/2026 por doc-verificador (escopo: as entradas NOVAS e as linhas Sincronização 09/11/2026, símbolo por símbolo contra `62f204e1b`; os ~45 módulos com mudança só interna NÃO foram reconferidos); anterior: verificado em 02/11/2026 por doc-verificador (sincronizado até 5229b1be); anterior: verificado em 01/10/2026 por doc-redator-referencia (delta `bcfe7ca6..e3d55bb8`; sem verificador independente — exports conferidos contra `^export` de cada fonte, "Chamado por" de `visorScenes`/`dueloArt`/`lineFullArt` por `grep -rlE "from '[^']*/<módulo>'" src`, contagens de PNG por `find`); anterior: verificado em 30/09/2026 por doc-mantenedor (delta `3532ccf5..bcfe7ca6`, só as passagens tocadas, conferidas contra o fonte em `bcfe7ca6` — `consent.ts` › `TERMS_VERSION`/`PRIVACY_VERSION`, `public/termos.html` §8 e "Last updated"/"Última atualização", `PERGUNTAS-DO-DONO.md` MIS-13..MIS-16, `REGISTRO-DE-DECISOES.md` §5.6; sem verificador independente — subagentes `doc-*` não registrados); anterior: verificado em 30/09/2026 por doc-mantenedor (delta `cfe27cc7..3532ccf5`, só as passagens tocadas, conferidas símbolo a símbolo contra o fonte em `3532ccf5` — `utils/travessias.ts`, `utils/travessiasSave.ts`, `types/travessias.ts`, `PasseioSheet.tsx`, `adventure.ts` › `adventureOfNight`, `playAreaLots.ts`, `CompanionHUD` › `walkingTo`, `GameStateContext` › `crossings`; sem verificador independente — subagentes `doc-*` não registrados); anterior: verificado em 30/09/2026 por doc-verificador (delta `ae366480..5edfcfba` — entradas alteradas conferidas símbolo a símbolo contra o fonte: `areaNpcVoice` (`LOT_NPC_VOICE` `jogos:mente`/`jogos:refugio`, nomes, `Tuska`), `subscribeAuthState`, `community.ts` (`Opponent.duel`, `MatchResult.duel`/`forfeit`, `startDuel`, `playMatch`), `dungeon.ts` (`DUNGEON_BITS_FACTOR`, `points`, `DEEP_START_BASE_COST`=16, régua), `playerDayIso`, `playAreaLots`, `STORAGE_KEYS` (52 por `grep -c`), `cityName`, `DUNGEON_LINE_NAMES`, `nameEn` de `backgrounds.ts`/`bond.ts`/`shop.ts`; listas `Chamado por` de `auth`/`community`/`playerDay` refeitas por `grep`; exports de `entitlementSync` completados); anterior: verificado em 30/09/2026 por doc-mantenedor (sem verificador independente nesta sessão: verificação própria, símbolo a símbolo por `grep` contra o fonte — `_admin.js`, `gmTools.ts`, `corvoAdocao.ts`, `AreaTopBar.tsx`, `npcScale.ts`, `attributes.ts`; só as seções tocadas; delta `8e6d0d9a..ae366480`); anterior: verificado em 29/09/2026 por doc-mantenedor (sem a ferramenta Agent nesta sessão: verificação própria, símbolo a símbolo por `grep` contra o fonte — exports de `_coop.js`/`guild.js`/`_profile.js`, módulos novos de `src/`, constantes e chaves de KV; delta `38c3ccb5..b657a340`, só as seções tocadas; `docsManual`/`docsSemMentira` verdes); anterior: verificado em 29/09/2026 por doc-verificador (delta `cf8a851d..38c3ccb5` — entradas tocadas conferidas símbolo a símbolo contra o fonte; anterior: delta `f465d266..cf8a851d` — passagens tocadas conferidas contra o fonte e contra as medições do PR; anterior: verificado em 28/09/2026 por doc-verificador (delta `25fd3c41..f465d266` — passagens tocadas conferidas símbolo a símbolo contra o fonte; anterior: verificado em 28/09/2026 por doc-verificador (delta `83a9aac6..25fd3c41` — entrada de `axes.ts` conferida símbolo a símbolo); anterior: verificado em 28/09/2026 por doc-verificador (delta `8110efc5..83a9aac6` — as três entradas conferidas símbolo a símbolo contra `src/utils/oracle.ts`, `src/utils/soulProfile/bestiary/select.ts` e `src/utils/soulProfile/pipeline.ts`: export/não-export de `bestiaryFamilyIds`/`BIOLOGIA_TO_FAMILY_IDS`/`FAMILIA_TO_FAMILY_IDS` checado no fonte antes de listar); anterior: verificado em 27/09/2026 por doc-verificador (delta `8fbf6990..1d9e278d`).
> **Verificação:** `npx vitest run src/docsManual.contract.test.ts` (item c — cobertura) + os testes listados em **Régua** de cada módulo.
> **Não cobre:** o CONTEÚDO das regras de jogo em profundidade (→ [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md)); componentes, hooks, contexts, types, plugins, constants, `functions/api`, `workers/` e `desktop/` (→ os outros docs de `06-REFERENCIA/`).
> **Precedência:** código > teste > `CLAUDE.md` > este documento. Onde discordarem, o código está certo e este doc tem defeito.

Cobertura: +7 em 05/10/2026 (`combate/*`: `bonus`, `curve`, `fight`, `level`, `rng`, `ruler`, `specials` — núcleo do combate v3, PR1); antes **179/179** (+1 em 04/10/2026: `petBounce.ts`); antes **178/178** módulos de `src/utils` em 01/10/2026 (`node scripts/docs-inventario.mjs | grep -c '^### `src/utils/'` = `grep -c '^### `src/utils/'` deste doc = 178; +3 em 01/10/2026: `visorScenes.ts`, `dueloArt.ts`, `lineFullArt.ts`; o número entre os dois estava defasado — dizia 166 com 178 entradas); antes, **166/166** (+9 em 30/09/2026: `mente/*`, `refugio/respiracao.ts`, `refugio/convite.ts` e `supportLine.ts`); antes, **157/157** (inclui `src/utils/soulProfile/`), medidos por `node scripts/docs-inventario.mjs` em 29/09/2026 (eram 139 em 24/09/2026; a Guilda e a `backStack` entraram no meio) — os últimos a entrar foram `fairArt.ts`, `groveLocal.ts`, `groveStage.ts`, `guildClaimLocal.ts` e `guildCopyCore.ts`. (Dizia "120/120, medidos em 09/09/2026", que era a medição certa de uma árvore que cresceu 19 módulos desde então; o número **só** vale com a data ao lado, e quem quiser o de hoje roda o script.) `src/navigation.ts` é documentado aqui também, por vizinhança de assunto, e não entra nessa contagem. Ordem do corpo: alfabética por caminho. Índice abaixo: agrupado por família.

## Índice por família

**Cuidado (corações, comida, ritmo, sono, renascimento)** — [`adventure.ts`](#srcutilsadventurets), [`anniversary.ts`](#srcutilsanniversaryts), [`bond.ts`](#srcutilsbondts), [`branchMigration.ts`](#srcutilsbranchmigrationts), [`careCaps.ts`](#srcutilscarecapsts), [`carePattern.ts`](#srcutilscarepatternts), [`cenaArte.ts`](#srcutilscenaartets), [`careRules.ts`](#srcutilscarerulests), [`careUpdaters.ts`](#srcutilscareupdatersts), [`collectionDates.ts`](#srcutilscollectiondatests), [`completionUndo.ts`](#srcutilscompletionundots), [`taskUncomplete.ts`](#srcutilstaskuncompletets), [`dayKeyLabel.ts`](#srcutilsdaykeylabelts), [`demoMode.ts`](#srcutilsdemomodets), [`demoStart.ts`](#srcutilsdemostartts), [`embedMode.ts`](#srcutilsembedmodets), [`dailyReset.ts`](#srcutilsdailyresetts), [`trocaLateral.ts`](#srcutilstrocalateralts), [`evolutionForecast.ts`](#srcutilsevolutionforecastts), [`evolutionTarget.ts`](#srcutilsevolutiontargetts), [`firstDay.ts`](#srcutilsfirstdayts), [`memories.ts`](#srcutilsmemoriests), [`mood.ts`](#srcutilsmoodts), [`nightmares.ts`](#srcutilsnightmarests), [`passives.ts`](#srcutilspassivests), [`petBounce.ts`](#srcutilspetbouncets), [`petName.ts`](#srcutilspetnamets), [`petNeeds.ts`](#srcutilspetneedsts), [`petStage.ts`](#srcutilspetstagets), [`petVoice.ts`](#srcutilspetvoicets), [`talentoVoice.ts`](#srcutilstalentovoicets), [`poopDrain.ts`](#srcutilspoopdraints), [`rebirth.ts`](#srcutilsrebirthts), [`restWindow.ts`](#srcutilsrestwindowts), [`premiumFood.ts`](#srcutilspremiumfoodts), [`specialItemUse.ts`](#srcutilsspecialitemusets), [`steps.ts`](#srcutilsstepsts), [`welcomeBack.ts`](#srcutilswelcomebackts)
**Tarefas e hábitos** — [`categoryExamples.ts`](#srcutilscategoryexamplests), [`goalToCategory.ts`](#srcutilsgoaltocategoryts), [`habitCreate.ts`](#srcutilshabitcreatets), [`habitRhythm.ts`](#srcutilshabitrhythmts), [`quickAdd.ts`](#srcutilsquickaddts), [`rituals.ts`](#srcutilsritualsts), [`taskSuggestions.ts`](#srcutilstasksuggestionsts), [`taskTriage.ts`](#srcutilstasktriagets), [`tinyOffer.ts`](#srcutilstinyofferts), [`weekBalance.ts`](#srcutilsweekbalancets)
**Economia (moedas, loja, monetização)** — [`backgrounds.ts`](#srcutilsbackgroundsts), [`cosmeticosNovos.ts`](#srcutilscosmeticosnovosts), [`cosmeticosNovosCores.ts`](#srcutilscosmeticosnovoscorests), [`honraDecor.ts`](#srcutilshonradecorts), [`cristalFundador.ts`](#srcutilscristalfundadorts), [`fundador.ts`](#srcutilsfundadorts), [`fundadorCatalogo.ts`](#srcutilsfundadorcatalogots), [`currencies.ts`](#srcutilscurrenciests), [`desktopStore.ts`](#srcutilsdesktopstorets), [`entitlements.ts`](#srcutilsentitlementsts), [`mercadoCatalog.ts`](#srcutilsmercadocatalogts), [`missions.ts`](#srcutilsmissionsts), [`monetization.ts`](#srcutilsmonetizationts), [`offerMoment.ts`](#srcutilsoffermomentts), [`playBilling.ts`](#srcutilsplaybillingts), [`priceLabel.ts`](#srcutilspricelabelts), [`seasons.ts`](#srcutilsseasonsts), [`shop.ts`](#srcutilsshopts), [`shopBuy.ts`](#srcutilsshopbuyts), [`weeklyMissions.ts`](#srcutilsweeklymissionsts)
**Jogos (arena, masmorra, torneio)** — [`arena.ts`](#srcutilsarenats), [`arenaSorteio.ts`](#srcutilsarenasorteiots), [`arenaComponentes.ts`](#srcutilsarenacomponentests), [`arenaTema.ts`](#srcutilsarenatemats), [`dungeon.ts`](#srcutilsdungeonts), [`profissaoMasmorra.ts`](#srcutilsprofissaomasmorrats), [`dungeonScenes.ts`](#srcutilsdungeonscenests), [`visorScenes.ts`](#srcutilsvisorscenests), [`fxArt.ts`](#srcutilsfxartts), [`tournamentSeason.ts`](#srcutilstournamentseasonts), [`tournamentTiers.ts`](#srcutilstournamenttiersts)
**Oráculo, ficha e sprites** — [`adventureArt.ts`](#srcutilsadventureartts), [`decorArt.ts`](#srcutilsdecorartts), [`decorLuz.ts`](#srcutilsdecorluzts), [`achievements.ts`](#srcutilsachievementsts), [`animArt.ts`](#srcutilsanimartts), [`attackFxArt.ts`](#srcutilsattackfxartts), [`emblemArt.ts`](#srcutilsemblemartts), [`gainArt.ts`](#srcutilsgainartts), [`generateCharacterUses.ts`](#srcutilsgeneratecharacterusests), [`hudArt.ts`](#srcutilshudartts), [`placeholderArt.ts`](#srcutilsplaceholderartts), [`sigilArt.ts`](#srcutilssigilartts), [`dreamArt.ts`](#srcutilsdreamartts), [`elementIconArt.ts`](#srcutilselementiconartts), [`gateDraft.ts`](#srcutilsgatedraftts), [`itemArt.ts`](#srcutilsitemartts), [`libraryNpcs.ts`](#srcutilslibrarynpcsts), [`newReading.ts`](#srcutilsnewreadingts), [`oracle.ts`](#srcutilsoraclets), [`oracleDraft.ts`](#srcutilsoracledraftts), [`pixelizer.ts`](#srcutilspixelizerts), [`soulProfile/astrology/chart.ts`](#srcutilssoulprofileastrologychartts), [`soulProfile/astrology/labels.ts`](#srcutilssoulprofileastrologylabelsts), [`soulProfile/astrology/prominence.ts`](#srcutilssoulprofileastrologyprominencets), [`soulProfile/astrology/types.ts`](#srcutilssoulprofileastrologytypests), [`soulProfile/axes.ts`](#srcutilssoulprofileaxests), [`soulProfile/bestiary/select.ts`](#srcutilssoulprofilebestiaryselectts), [`soulProfile/cities.ts`](#srcutilssoulprofilecitiests), [`soulProfile/derivedElements.ts`](#srcutilssoulprofilederivedelementsts), [`soulProfile/essenceLabels.ts`](#srcutilssoulprofileessencelabelsts), [`soulProfile/ficha/buildSheet.ts`](#srcutilssoulprofilefichabuildsheetts), [`soulProfile/ficha/capture.ts`](#srcutilssoulprofilefichacapturets), [`soulProfile/ficha/companheiro.ts`](#srcutilssoulprofilefichacompanheirots), [`soulProfile/ficha/cascata.ts`](#srcutilssoulprofilefichacascatats), [`soulProfile/ficha/classTitle.ts`](#srcutilssoulprofilefichaclasstitlets), [`soulProfile/ficha/comportamento.ts`](#srcutilssoulprofilefichacomportamentots), [`soulProfile/ficha/comportamentoSimulacao.ts`](#srcutilssoulprofilefichacomportamentosimulacaots), [`soulProfile/ficha/fromInput.ts`](#srcutilssoulprofilefichafrominputts), [`soulProfile/ficha/manifestacao.ts`](#srcutilssoulprofilefichamanifestacaots), [`soulProfile/ficha/manifestacaoSave.ts`](#srcutilssoulprofilefichamanifestacaosavets), [`soulProfile/ficha/realEngine.ts`](#srcutilssoulprofileficharealenginets), [`soulProfile/ficha/elementoNome.ts`](#srcutilssoulprofilefichaelementonomets), [`soulProfile/ficha/nomeEspecial.ts`](#srcutilssoulprofilefichanomeespecialts), [`soulProfile/ficha/strikeForm.ts`](#srcutilssoulprofilefichastrikeformts), [`soulProfile/ficha/realSkillPower.ts`](#srcutilssoulprofileficharealskillpowerts), [`soulProfile/ficha/skills.ts`](#srcutilssoulprofilefichaskillsts), [`soulProfile/ficha/types.ts`](#srcutilssoulprofilefichatypests), [`soulProfile/identity.ts`](#srcutilssoulprofileidentityts), [`soulProfile/index.ts`](#srcutilssoulprofileindexts), [`soulProfile/numerology.ts`](#srcutilssoulprofilenumerologyts), [`soulProfile/perfisSinteticos.ts`](#srcutilssoulprofileperfissinteticosts), [`soulProfile/personality/labels.ts`](#srcutilssoulprofilepersonalitylabelsts), [`soulProfile/personality/questions.ts`](#srcutilssoulprofilepersonalityquestionsts), [`soulProfile/personality/scoring.ts`](#srcutilssoulprofilepersonalityscoringts), [`soulProfile/personality/types.ts`](#srcutilssoulprofilepersonalitytypests), [`soulProfile/pipeline.ts`](#srcutilssoulprofilepipelinets), [`soulProfile/profile.ts`](#srcutilssoulprofileprofilets), [`soulProfile/ritualAnswers.ts`](#srcutilssoulprofileritualanswersts), [`soulProfile/types.ts`](#srcutilssoulprofiletypests), [`spriteCopy.ts`](#srcutilsspritecopyts), [`spriteDoPerfil.ts`](#srcutilsspritedoperfilts), [`spriteGen.ts`](#srcutilsspritegents), [`spriteLibrary.ts`](#srcutilsspritelibraryts), [`spriteRunner.ts`](#srcutilsspriterunnerts), [`spriteTrigger.ts`](#srcutilsspritetriggerts), [`sprites.ts`](#srcutilsspritests)
**Som** — [`audioBus.ts`](#srcutilsaudiobusts), [`loudness.ts`](#srcutilsloudnessts), [`musica.ts`](#srcutilsmusicats), [`sfxCombate.ts`](#srcutilssfxcombatets), [`sfxCombateCarga.ts`](#srcutilssfxcombatecargats), [`sonsAssets.ts`](#srcutilssonsassetsts), [`sounds.ts`](#srcutilssoundsts), [`trilha.ts`](#srcutilstrilhats)
**Persistência (save, conta, storage)** — [`accountData.ts`](#srcutilsaccountdatats), [`auth.ts`](#srcutilsauthts), [`cloudSave.ts`](#srcutilscloudsavets), [`consent.ts`](#srcutilsconsentts), [`playerDay.ts`](#srcutilsplayerdayts), [`safeStorage.ts`](#srcutilssafestoragets), [`serverConfig.ts`](#srcutilsserverconfigts), [`storageKeys.ts`](#srcutilsstoragekeysts)
**Push e notificações** — [`notifications.ts`](#srcutilsnotificationsts), [`pushPriming.ts`](#srcutilspushprimingts), [`vapid.ts`](#srcutilsvapidts)
**Comunidade e chat** — [`chatKeywords.ts`](#srcutilschatkeywordsts), [`chatSafety.ts`](#srcutilschatsafetyts), [`community.ts`](#srcutilscommunityts)
**Utilidades gerais** — [`aiClient.ts`](#srcutilsaiclientts), [`audioFile.ts`](#srcutilsaudiofilets), [`chatErrorCopy.ts`](#srcutilschaterrorcopyts), [`formato.ts`](#srcutilsformatots), [`i18n.ts`](#srcutilsi18nts), [`i18nLoader.ts`](#srcutilsi18nloaderts), [`i18nPseudo.ts`](#srcutilsi18npseudots), [`idiomaVivo.tsx`](#srcutilsidiomavivotsx), [`idiomas.ts`](#srcutilsidiomasts), [`telemetry.ts`](#srcutilstelemetryts), [`tzOffset.ts`](#srcutilstzoffsetts), [`weekdays.ts`](#srcutilsweekdaysts)

## Módulos (ordem alfabética)

### `src/utils/achievementPointsIcon.ts`
**Dono de:** o ícone dos Pontos de Conquista (30/10/2026): `ACHIEVEMENT_POINTS_ICON`, resolvido por `import.meta.glob` de `assets/soulmon/icones-ui/pontos-conquista.png` com queda para o troféu dourado se a arte sumir.
**Chamado por:** `components/PetPage.tsx` (linha do total).
**Régua:** `src/utils/achievements.test.ts`.

### `src/utils/avisoCompra.ts`

**D-17 (07/12/2026):** compra de Créditos confirmada pelo servidor fica pendente (`registrarCompra(chave, n)`, `STORAGE_KEYS.COMPRA_SEM_OK`) até o OK do pop-up (`compraVista`). No boot, `pendentesViramCartas` transforma cada pendente em UMA carta local (`mid` `compra:<chave>`, idempotente; `STORAGE_KEYS.CARTAS_LOCAIS`) que `useMailbox` mistura à caixa; `cartasLocais`, `marcarCartaLocalLida`, `apagarCartaLocal`, `isCartaLocal`. Só aviso: sem anexo. Carta do aparelho, não do servidor. D-31: `ritualPendente` na confirmação do Soul Link, `haRitualPendente` no boot do App (o ritual do oráculo roda 1x se o app fechou com o pop-up aberto), `ritualIniciado` ao abrir o ritual.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const ritualConcluido = () => writeFlag(STORAGE_KEYS.RITUAL_PENDENTE, false);` — função; grava `false` na flag `RITUAL_PENDENTE` (o ritual de desbloqueio terminou; `haRitualPendente` lê a flag no boot).

### `src/utils/accountData.ts`
**Dono de:** Cliente das rotas de CONTA (`functions/api/account.js`): exportação e exclusão dos dados que o servidor guarda — só transporta, o contrato é do servidor.
**Exports:**
- `Bilingual` (interface) — Par de idioma como o servidor manda (`COPY`/`NOT_INCLUDED` em account.js).
- `NotIncludedItem` (interface) — campos: `what`.
- `AccountExport` (interface) — campos: `format`, `generatedAt`, `account`, `aviso`, `data`, `naoIncluido`.
- `DeletePlan` (interface) — O inventário: o coração da tela de exclusão.
- `DeleteRequest` (interface) — campos: `confirmToken`, `expiresInSeconds`, `plano`, `naoIncluido`, `aviso`, `prazo`.
- `DeleteDone` (interface) — campos: `ok`, `executado`, `naoIncluido`, `aviso`.
- `AccountFailure` (type) — Por que a falha é um UNIÃO fechada e não um `Error`: cada motivo tem uma tela diferente e um texto diferente. Colapsar todos em "deu erro" é exatamente o que faz o 503 virar culpa do usuário.
- `AccountResult` (type) — `export type AccountResult<T> = { ok: true; value: T } | { ok: false; failure: AccountFailure }`
- `function requestExport(saveId: string): Promise<AccountResult<AccountExport>>` — GET `/api/account?action=export` — pede a exportação dos dados do save.
- `function requestDelete(saveId: string): Promise<AccountResult<DeleteRequest>>` — POST `/api/account?action=delete-request` — inicia o pedido de exclusão.
- `REVOKE_PUSH_TIMEOUT_MS = 8_000` (desde `a6c1cd8a`) e `function revokePushBeforeDelete(timeoutMs = REVOKE_PUSH_TIMEOUT_MS): Promise<{ webPush: boolean; fcm: boolean }>` (desde `42b07bec`, decisão #23) — chama `unsubscribeFromPush()` e `unregisterFromPushNotifications()` de `./notifications` (import dinâmico, porque aquele módulo arrasta o Capacitor) com `Promise.allSettled`, cada uma sob um **teto de 8 s** (`comTeto`; estourar conta como falha do push — achado do QA Rodada 1: um `fetch` DELETE pendurado segurava `confirmDelete` PARA SEMPRE, com o botão rodando sem fim); falha de push **não bloqueia** a exclusão, o resultado é só diagnóstico. Sem ela, a conta sumia e o worker das 22h seguia mandando push para quem pediu para sair. Régua do teto: `accountData.deletePush.qa.test.ts`.
- `async function confirmDelete(saveId: string, confirmToken: string): Promise<AccountResult<DeleteDone>>` — **primeiro** `await revokePushBeforeDelete()`, depois POST `/api/account?action=delete-confirm` com o `confirmToken` — confirma a exclusão.
- `function downloadExport(payload: AccountExport, now = new Date()): boolean` — Entrega o arquivo ao usuário. Exportar sem entregar não é exportação. Devolve `false` quando o ambiente não sabe baixar (jsdom, WebView antigo), para a tela dizer isso em vez de fingir que baixou.
**Chamado por:** `src/components/AccountDataSection.tsx`
**Régua:** `src/utils/accountData.deletePush.test.ts` (2 casos: as duas revogações rodam antes do POST; push que falha não impede a exclusão). ⚰️ "nenhuma" até `42b07bec`.

### `src/utils/adventure.ts`
**Dono de:** A Aventura da Noite: o achado narrado que a criatura traz de volta, fechando `docs/PLANO-TAREFAS.md` §2.4.
**Exports:**
- `AdventureRarity` (type) — `'common' | 'rare' | 'legendary'`
- `AdventureFind` (interface) — campos: `id`, `emoji`, `titlePt`, `titleEn`, `textPt`, `textEn`, `rarity`.
- `ADVENTURE_CATALOG` — O catálogo. VOZ: a criatura conta o que viu, no passado, para alguém que ficou. Nunca avalia o dia de quem leu, nunca usa a segunda pessoa para cobrar ("você não fez"), e nunca pede nada.
- `findById` — `(id: string): AdventureFind | undefined => ADVENTURE_CATALOG.find(a => a.id === id)`
- `ADVENTURE_ODDS` — A CHANCE de cada faixa, em função de quanto do dia foi cumprido. `ratio` é `feito / meta`, limitado a 1. Repare no que a tabela NÃO faz: a linha de baixo (dia parado) continua tendo chance de raro e de lendário.
- `function adventureRarity(feito: number, meta: number, seed: number): AdventureRarity` — Sorteia a raridade do achado da noite. Determinístico pela `seed`. `meta <= 0` (nada cadastrado para o dia) cai na faixa de cima: não há o que cumprir, então não há por que a pessoa receber a chance mais baixa por um dia que o próprio jogo decidiu não cobrar.
- `function rollAdventure( colecionados: readonly string[], rarity: AdventureRarity, seed: number): string` — Escolhe o achado da faixa, preferindo um que a pessoa ainda NÃO tem — a coleção avança em vez de devolver repetido enquanto houver o que descobrir. Quando a faixa acaba, repete: um catálogo esgotado não pode virar tela vazia.
- `AdventureEntry` (interface) — campos: `id`, `day`.
- `function adventureOfDay( colecionados: readonly string[], feito: number, meta: number, dayKey: string): AdventureFind` — O achado de um dia, de ponta a ponta. É esta a função que a UI chama. `dayKey` é a seed: o mesmo dia devolve sempre o mesmo achado, quantas vezes a pessoa reabrir o relatório. Sem isso o relatório vira caça-níquel, e a pessoa aprende a reabrir a tela em vez de viver o dia.
- `function collectAdventure( diario: readonly AdventureEntry[], id: string, dayKey: string): AdventureEntry[]` — Guarda no diário. Idempotente: rever o relatório do mesmo dia não duplica, e reencontrar um achado antigo mantém a data da PRIMEIRA vez — é ela que faz a coleção ser uma história ("esse foi na primeira semana") em vez de uma lista.
- `function adventureOfNight(diario: readonly AdventureEntry[], feito: number, meta: number, dayKey: string): AdventureFind` — (desde `3532ccf5`) o achado DA NOITE, estável depois de guardado: se o diário já tem entrada com data `dayKey`, é ela; senão `adventureOfDay` ignorando o que entrou nessa data. Fecha a cascata em que recalcular depois de guardar devolvia o próximo não coletado.
⚖️ **Exceção registrada à regra 4** (desde `3532ccf5`, REGISTRO §5.6): os postais `trv-*` das regiões do Passeio são exclusivos de quem abriu a região — moram em `src/data/travessiasCatalog.ts` e são sorteados por `utils/travessias.ts` › `passeioFindOfDay`; este módulo não lê Travessia e o `ADVENTURE_CATALOG` segue inteiro alcançável sem ela (R-33).
**Chamado por:** `src/App.tsx` (`adventureOfNight`, `collectAdventure`), `src/utils/travessias.ts` (`adventureOfDay`, `findById`), `src/components/DailyReportModal.tsx`; testes: `src/components/AdventureDiary.render.test.tsx`, `src/components/DailyReportModal.aventura.render.test.tsx`. ⚰️ `src/components/AdventureDiary.tsx` deixou de importar daqui em `3532ccf5` (lê `findAnyById` de `utils/travessias.ts`)
**Régua:** `adventure.test.ts`
**Regra de negócio:** A Aventura da Noite: o pet traz um achado narrado, sorteado pela fração do dia cumprida. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/adventureArt.ts`
**Dono de:** Mapa id do achado da Aventura da Noite → URL da arte.
**Exports:**
- `ADVENTURE_ART` — Id do achado em `ADVENTURE_CATALOG` (ou postal `trv-*` das Travessias) → URL do PNG. Desde 30/09/2026 (rodada 3) soma os **48 postais das Travessias** (`adventures/adv-trv-<região>-<nome>.png`, 96², 8 regiões × 6; glob eager `TRV_PNG` → `TRV_ART`; o nome do arquivo É a chave, o `id` de `data/travessiasCatalog.ts` sem o prefixo `adv-`; falta de arquivo cai no emoji de quem desenha).
**Chamado por:** `src/components/AdventureDiary.tsx`, `src/components/DailyReportModal.tsx`
**Régua:** nenhuma (`ls src/utils/adventureArt*.test.ts` vazio).

### `src/utils/aiClient.ts`
**Dono de:** Cliente HTTP único para as rotas de IA (chat, transcrição, sugestão de tarefa) — injeta saveId e Authorization.
**Exports:**
- `function aiFetch( path: string, body: Record<string, unknown>, init: { signal?: AbortSignal } = {}): Promise<Response>` — POST numa rota de IA, já com saveId e Authorization. `signal` para timeout.
**Chamado por:** `src/components/ChatBox.tsx`, `src/components/CompanionHUD.tsx`, `src/utils/spriteGen.ts`, `src/utils/taskSuggestions.ts`
**Régua:** nenhuma (`ls src/utils/aiClient*.test.ts` vazio).

### `src/utils/amizadeErro.ts`
**Dono de:** O texto da tela quando convidar um amigo falha (§346): teto, não achado, convites demais, lista cheia, sessão, rede; a genérica só para o desconhecido.
**Exports:**
- `function mensagemFalhaConvite(err: unknown, isPt: boolean): string` — Lê o `error` que `call` põe na mensagem do `Error` e devolve o que fazer. "Não existe" e "escondido" chegam iguais do servidor (`friend not found`) e continuam iguais aqui.
**Chamado por:** `src/components/LibraryPage.tsx`
**Régua:** `amizadeErro.test.ts`

### `src/utils/anniversary.ts`
**Dono de:** Marca o dia em que a relação com a criatura faz um mês ou um ano, a partir de `bornAt` — módulo puro, `now` por parâmetro.
**Exports:**
- `AnniversaryKind` (type) — `'month' | 'year'`
- `function anniversaryOn( bornAt: string | undefined, todayKey: string): AnniversaryKind | null` — O aniversário que HOJE completa, ou `null`. `todayKey` é o dia do jogador (mesma régua de `bornAt`), nunca `new Date()` lá dentro: as duas pontas têm de vir do mesmo relógio, senão em fuso negativo o aniversário cai no dia errado — que é o bug clássico deste campo.
- `function daysTogether(bornAt: string | undefined, todayKey: string): number | null` — "Dias juntos" — quantos dias desde o nascimento, contando hoje. Só cresce por construção, e é isso que o torna admissível como número exibido (C.3 #2): não existe leitura em que ele desça, então ele não pode virar placar de desempenho.
**Chamado por:** `src/App.tsx`
**Régua:** `anniversary.test.ts`
**Regra de negócio:** Aniversário de mês/ano da relação, contado a partir de `bornAt`. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/editHome.ts`
**Dono de:** a lógica pura do "Editar Home" (04/11/2026): `editableSlots` (espaços que o cenário oferece), `decorOptionsForSlot` (peças possuídas que ocupam o espaço e servem no cenário), `ownedFittingCount`, `pickDecor` (sobre `applyDecorEquip`; `null` esvazia), `decorEqual`, tipo `DecorMap`.
**Chamado por:** `components/perfil/EditHomeScreen.tsx`.
**Régua:** `src/components/perfil/EditHomeScreen.render.test.tsx`.

### `src/utils/elementoDoOraculo.ts`
**Dono de:** validar o id do oráculo (27/10/2026, REGISTRO §150 revisto): o alias `planta`→`vida` / `industrial`→`aco` foi APAGADO; planta e industrial passam como são (ícone, FX, cenário e criatura próprios).
**Exports:**
- `elementoDoOraculo(id)` — id do oráculo ou da classe → elemento conhecido (base + pares) ou `undefined`.
**Chamado por:** `starterElements.ts` (`petElementOf`), `combatFx.ts`, `attackFxArt.ts`, `combatArt.ts`, `soulmonPerfil.ts`. A Arena usa `arenaElementsFor` (`arena.ts`): sem ficha, a vantagem vem da base dominante da identidade.
**Régua:** `src/utils/elementoDoOraculo.test.ts` (contrato novo, consistência com `ELEMENT_BRIDGE`, guard de grep contra o alias voltar).

### `src/utils/arena.ts`
**Dono de:** o motor da Arena no **núcleo do Combate v3, em GRUPO (N × 1)** (PR3b, 06/10/2026, `docs/squad-alpha-runs/combate-v3-01`, contexto §2.15–§2.17): o jogador é `soulCombatant(estado)` (level e ramo), o especial é `specialOf(família)` com a área da skill (`StageSkill.area`), os inimigos são RELATIVOS ao level dele (`arenaFoe`) e lutam ao mesmo tempo (`groupFightSteps`, `combate/group.ts`). O bestiário só dá o SABOR (nome gerado, elemento, sprite — nunca o `nome` do pool). Tudo puro e determinístico pela semente (um teste de fonte proíbe `Math.random` — `arena.semRandom.contract.test.ts`).
**Sincronização 09/11/2026:** a ESCADA da Arena (REGISTRO §222; campo `arenaLadder` do save): `ARENA_LADDER_MAX` (999), `ARENA_LADDER_FIRST_STEP` (5 vitórias só com Rookies antes do 1º Champion), `ARENA_LADDER_WINS_PER_STEP` (3), `ARENA_LADDER_TOP_STEP` (2·`ARENA_ROUNDS`), `sanitizeArenaLadder`, `arenaLadderStep(ladder)` (degrau 0..10), `arenaLadderStage(ladder, round)` → `ArenaLadderStage` (`rookie`/`champion`/`ultimate`: a FORMA da rodada vem só da escada; a classe `weak/medium/boss` segue dando formato e pagamento), `nextArenaLadder(ladder, outcome)` (vitória +1; derrota e empate SEGURAM). Força: `ARENA_LADDER_BASE` (1) + `ARENA_LADDER_INC` (0,0025) por vitória até `ARENA_LADDER_STRENGTH_CAP` (32) em `arenaLadderStrength`, e `ARENA_STAGE_FLOOR` (rookie 1, champion 1,07, ultimate 1,08; piso de força da forma, §240, 05/11/2026: a rodada vale o maior entre a escada e o piso). `ARENA_PARALELO_CHANCE` (1/6, 09/11/2026): num inimigo Champion/Ultimate de run de elemento, chance de ser a FORMA PARALELA do elemento (kind `paralelo` do roster) quando existe. Régua: `arena.escada.test.ts`.
**Exports:**
- PR9b/PR17: `ESCOLA_FAMILY_PADRAO` (família de especial quando a escola não decide) · `familyOfSkill(skill)` (a família vem da skill gravada, não mais da escola) · `familyOfEscola`; tipos `ArenaEnemyClass`, `ArenaElements`, `ArenaPlayerCfg`, `ArenaKnobs`.
- Elementos: `BASE_ELEMENT_LABELS_EN`, `elementLabel`, `COUNTERS`, `countersElement`, `elementAdvantage(atk, defs)` (−1 / 0 / 1: ±1 golpe exibido, `elementHits`), `getArenaAttributes(ficha)` (os dois elementos-base de defesa).
- Inimigos: `ARENA_FOES` (weak 0,45/0,12 · medium 0,95/0,235 · boss 1,2/0,495 com especial `direct` de alvo único), `ARENA_ROUND_GROWTH` (hp 0,04 · power 0,142), `ARENA_ROUND_COMP` (1·2·1·3·1; a régua `combate/ruler.ts` lê ESTA composição), `ARENA_ROUNDS`, `ROUND_CLEAR_HEAL` (0,3), `arenaFoe(L, cls, r)`, `buildArenaRound(r, dificuldade, rng, pool)` (só o sabor + Bits; o inimigo é sorteado ESTRATIFICADO por elemento — primeiro o elemento, chance igual entre os do pool, depois a criatura dentro dele — desde o #232, 06/10/2026, porque o corpus de 7.386 criaturas tem `vida` em 18% e tirava ~9pp de vitória de quem usa vida/terra/gravidade), `loadBestiaryPool`, tipos `ArenaEnemy`, `BestiaryCreature`.
- Jogador e rodada: `ROLE_SHAPE` (HP e golpe básico por escola básica; recalibrado no PR3b para ser neutro em vitória), `ESCOLA_FAMILY_PROVISORIO` + `familyOfEscola` (família do especial por escola, PROVISÓRIO até o PR9 — um teste reprova quando `StageSkill.familia` existir), `arenaPlayerSide`, `arenaPlayerHitScale`, `arenaFoeSides`/`arenaFoeWithElement` (o elemento move a vida do inimigo e o bônus dele em ±1 golpe), `arenaRoundSeed`, `arenaSpecialElementScale`, `arenaPlayerCastScale` (anel × `PVE_FAMILY_POWER.arena`), `arenaFoeCastScale` (1 − esquiva), `autoDefenseHitScale` (a defesa automática como `hitScale` do inimigo), `PERFECT_ACC`.
- Simulação: `ArenaSkill` (`nenhuma`/`media`/`boa`), `ARENA_SKILL_ODDS`, `simulateArenaRunV3(cfg, seed, skill, areaEfficiency?)` (a run de 5 rodadas; `knobs` só para os RED dos gates), `ArenaRunConfig`, `ArenaRunResult`.
- `arenaElementsFor(ficha, ident, attrs)` (elementos da vantagem: ficha, senão base dominante da identidade), `DEFAULT_ARENA_ATTRIBUTES`, `buildDefaultArenaSkills()` (o par genérico para saves sem ficha).
**Saiu no PR3b:** `STAGE_BUDGET`, `getArenaPlayerStats`, `SPECIAL_EFFECTS`, `SPECIAL_CHARGE_TURNS`, `playerHitDamage`, `enemyHitDamage`, `ADVANTAGE_MULT`/`DISADVANTAGE_MULT`, `simulateArenaRun`, `simulateArenaRunEnergy`, `ARENA_HP_SCALE`, `ARENA_FOE_HP_EXTRA`, `ARENA_TORCIDA_MULT`, `arenaTorcidaTurn`, `arenaTurnIsSpecial`, `CLASS_SHAPE`, `ARENA_ENERGY_ENABLED`, `ARENA_TIMING_ATTACK_ENABLED`, `ARENA_AUTO_ACC`.
**Régua:** `src/utils/arena.v3.test.ts` (duração por rodada, vitória por build/família/área/escola, área × único, habilidade ≤25pp, fora da régua ±25%, elemento, determinismo; cada gate com um RED), `arena.test.ts` (ficha, elementos, nomes, composição), `arena.alocacao.test.ts` (a alocação não compra vantagem), `arena.semRandom.contract.test.ts`.
**Run de elemento base (30/10/2026, §199):** `ARENA_FUSED_FOE_CHANCE` (0,5; era 0,12 — a 2ª emenda do dono: "variados do elemento escolhido, não só o base") · `arenaFusedOf(el)` (os rookies combinados cuja composição inclui o elemento base) · `arenaFoeKey(e)` (a chave do bestiário `<id>-<estágio>` de um inimigo da Arena, ou `undefined` fora do roster; 31/10: a Arena não registrava). `BASE_ELEMENT_LABELS_EN`/`elementLabel` agora são re-exports de `./elementLabels`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `arenaSeasonKey` — reexport. reexport (ver o módulo de origem).
- `sanitizeArenaSeason` — reexport. reexport (ver o módulo de origem).
- `arenaRollover` — reexport. reexport (ver o módulo de origem).
- `const ARENA_FORM_FULL_AT: readonly number[] = [5, 10];` — constante. Vitórias a partir das quais as rodadas 1 e 2 vêm no estágio do jogador (antes: um abaixo).
- `const arenaPhaseTier = (ladder: number, round: number): number => Math.floor((sanitizeArenaLadder(ladder) + ARENA_ROUNDS - round)…` — função. Quantas vezes a rodada 'round' (1-based) já endureceu: cada Fase endurece UMA rodada, da 1ª à 5ª, e recomeça na 1ª.
- `const ARENA_PHASE_STEP = { round: 0.06, boss: 0.02 } as const;` — constante. Ganho de HP e dano por endurecimento.
- `const arenaRoundStrength = (ladder: number, round: number): number => 1 + (round >= ARENA_ROUNDS ? ARENA_PHASE_STEP.boss : ARENA_…` — função; multiplicador de força do inimigo da rodada: `1 + passo × arenaPhaseTier(ladder, round)`, com passo `ARENA_PHASE_STEP.boss` (0,02) na rodada do chefe (`round >= ARENA_ROUNDS`) e `.round` (0,06) nas demais.
- `const ARENA_FIGHT_BITS: number = CLASS_FLAVOR.medium.points;` — constante. Bits de UM combate de Arena de classe média na escada base (REGISTRO §473): a recompensa por vitória do PvP do Elemental Fusion é esta, não um número novo.
- `const arenaChefeUltraLiberado = (ladder: unknown, playerLevel: number): boolean => sanitizeArenaLadder(ladder) >= ARENA_CHEFE_ULT…` — função. As vitórias e o estágio do jogador liberam o chefe Ultra?

### `src/utils/arenaUltimoAdversario.ts`
**Dono de:** o bônus da Arena (dono, 14/11/2026, REGISTRO §384): na rodada final (`ARENA_ROUNDS`), o ÚLTIMO adversário dropa `ARENA_ULTIMO_DROP_MULT` (2)× a essência dele, em toda run vencida, sem teto diário próprio (o teto por elemento de `applyEssences` segue). ⚰️ Substitui `arenaClearBonus.ts`/`arenaClearBonusCopy.ts` (§372, +1 Presa 1×/dia), apagados.
**Exports:** `ARENA_ULTIMO_DROP_MULT`, `arenaRoundDrops(porInimigo, ultimaRodada)` → `{ drops, dobrados }` (pura; `drops` é o vetor que vai para o updater e para o "Ganhou").
**Chamado por:** `ArenaGame.tsx` (`aoFimDaRodada`), `DueloSheet.tsx`, `GuideModal.tsx`, `HelpModal.tsx`. **Régua:** `arenaUltimoAdversario.test.ts`, `ArenaGame.torcida.render.test.tsx` (§384), `arena/DueloSheet.estados.render.test.tsx`.

### `src/utils/arenaSorteio.ts`
**Dono de:** o sorteio da Arena livre (28/10/2026, REGISTRO §180): `arenaFoesOfSeed(seed, rodada)` (os inimigos de uma rodada; chamada pelo card da `DueloSheet` e por `ArenaGame.montarRodada`, então card e luta nunca discordam), `arenaCards(diaIso, conta, rerolls)` (`ARENA_CHOICES` = 4 sementes determinísticas desde 14/11/2026, §370; eram 3; por PREFIXO: as 3 primeiras são as de antes; elementos distintos entre os cards, no máximo 1 Desgarrado), a tabela do reroll e o cenário da run.
**Sincronização 09/11/2026:** `applyArenaRunEnd(prev, dayIso, outcome = 'loss')` fecha uma run: soma 1 em `arenaRuns` (re-sorteia os `ARENA_CHOICES` cards (4 desde §370) sem tocar no contador do reroll) e aplica `nextArenaLadder` em `arenaLadder` (vitória soma 1 na escada, e a cada `ARENA_LADDER_WINS_PER_STEP` vitórias sobe um degrau; derrota/empate seguram). `arenaRunIsStray(seed, ladder = 0)` — a run MOSTRA o Desgarrado só depois que a escada leva a última rodada a Ultimate (`arenaLadderStage(ladder, ARENA_ROUNDS) === 'ultimate'`); antes, a semente vale como run comum (§222).
**Exports:** `ARENA_REROLL_FREE_PER_DAY` (3), `ARENA_REROLL_PRICES` (15, 30, 45; depois 45 fixo), `arenaRerollCost`, `arenaRerollsFreeLeft`, `arenaRerollsToday`, `nextArenaReroll`, `sanitizeArenaReroll` (espelho no servidor), `applyArenaReroll` (pura; só Bits), `arenaCardElements`, `arenaSceneOfSeed` (uma das duas arenas do Torneio, fixa na run).
**Chamado por:** `arena/DueloSheet.tsx`, `ArenaGame.tsx`, `App.tsx` (o `onReroll`), `GameStateContext` (`arenaReroll` no hydrate). **Régua:** `arenaSorteio.test.ts`, `ArenaGame.sorteio.render.test.tsx`, `functions/api/dayCounters.parity.test.js`.
**Elemento da run (§199, 30/10/2026):** `ARENA_BASE_ELEMENTS` (os elementos BASE que têm criatura, ordenados) · `arenaRunElement(seed)` (o elemento BASE da run — o do card e de todo inimigo das 5 rodadas, salvo a chance `ARENA_FUSED_FOE_CHANCE` de um fundido que o contém; fundido não entra no sorteio). `arenaCardElements(seed)` agora devolve só `[arenaRunElement(seed)]` (antes derivava dos inimigos da 1ª rodada).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `ARENA_REROLL_FREE_PER_HOUR` — reexport. reexport (ver o módulo de origem).
- `arenaHourKey` — reexport. reexport (ver o módulo de origem).
- `arenaRerollsThisHour` — reexport. reexport (ver o módulo de origem).
- `ARENA_REROLL_MAX_COUNT` — reexport. reexport (ver o módulo de origem).
- `ArenaReroll` — reexport. reexport (ver o módulo de origem).

### `src/utils/catalogosNovos.ts`

**Dono de:** a injeção dos catálogos grandes de cosméticos (`cosmeticosNovos`, temas e elementos; `honraDecor`, decoração de Honra) na loja (`injetarCatalogosNovos` em `shop.ts`), nos cenários (`injetarCenariosNovos`), nas molduras (`injetarMolduras`), nos preços de decoração (`injetarPrecosDeDecor`) e na arte (`injetarArteDeDecor`), no MESMO lugar de antes (REGISTRO §500). Só existe para ser carregado por `import()` (fora do chunk de entrada). **Chamado por:** `catalogosNovosLoader.ts`, `vitest.setup.catalogos.ts`. **Régua:** `catalogosNovos.test.ts`, `cosmeticosNovos.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function aplicarCatalogosNovos(): void` — função; chama `injetarCatalogosNovos` com os `COSMETICOS_NOVOS` (menos as molduras) convertidos em `ShopItem` (`bg` vira fundo, o resto móvel) mais `HONRA_DECOR`.

### `src/utils/catalogosNovosLoader.ts`

**Dono de:** `carregarCatalogosNovos()` (idempotente): o `import()` do chunk acima. O `main.tsx` espera a promessa antes do 1º render, então nenhum save é lido nem tela pintada sem o catálogo completo. Falha de rede = o app abre sem as peças novas, sem alterar save. **Régua:** `catalogosNovos.test.ts`.

### `src/utils/arenaLadder.ts`
**Dono de:** o valor da escada e a temporada mensal da Arena, FORA de `arena.ts` (orçamento de bytes, REGISTRO §497: o `GameStateContext` e o `App` são entrada e não podem arrastar o motor da Arena): `ARENA_LADDER_MAX`, `sanitizeArenaLadder`, `nextArenaLadder`, `arenaSeasonKey`, `sanitizeArenaSeason`, `arenaRollover`. `arena.ts` reexporta tudo.
**Chamado por:** `GameStateContext` (hydrate), `App.tsx`, `arenaReroll.ts`, `arena.ts`. **Régua:** `arena.test.ts`, `functions/api/dayCounters.parity.test.js`.

### `src/utils/arenaReroll.ts`
**Dono de:** o reroll e o fim de run da Arena, a parte PURA e leve de `arenaSorteio.ts` (REGISTRO §497): preço e contador por hora/dia, `sanitizeArenaReroll`, `applyArenaReroll`, `applyArenaRunEnd`. `arenaSorteio.ts` reexporta tudo.
**Chamado por:** `App.tsx`, `GameStateContext` (hydrate), `arenaSorteio.ts`. **Régua:** `arenaSorteio.test.ts`, `functions/api/dayCounters.parity.test.js`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const ARENA_REROLL_FREE_PER_HOUR = 3;` — constante; 3 — rerolls grátis por hora UTC; do 4º em diante a hora cobra `ARENA_REROLL_PRICES` (15, 30, 45 Bits).
- `const ARENA_REROLL_PRICES = [15, 30, 45] as const;` — constante. Preço em Bits do 4º reroll da HORA em diante: 15, 30, 45; depois fica em 45.
- `const ARENA_REROLL_MAX_COUNT = 999;` — constante. Teto do contador no save (sanidade; o preço já estabilizou em 45 muito antes).
- `interface ArenaReroll { day: string; count: number; hour?: string; hcount?: number }` — tipo. 'day'/'count' = rerolls do DIA (entram na semente dos cards); 'hour'/'hcount' (22/11/2026) = rerolls da HORA UTC ("AAAA-MM-DDTHH"), que decidem os 3 grátis e o preço.
- `const arenaHourKey = (now: Date | number = Date.now()): string => new Date(now).toISOString().slice(0, 13);` — função. A hora UTC de um instante ("AAAA-MM-DDTHH"): a janela dos giros grátis.
- `function arenaRerollCost(done: number): number` — função. Preço (Bits) do PRÓXIMO reroll, dado quantos já foram feitos no dia.
- `const arenaRerollsFreeLeft = (done: number): number => Math.max(0, ARENA_REROLL_FREE_PER_HOUR - Math.max(0, Math.floor(done) || 0…` — função; `max(0, 3 − done)` com `done` truncado e negativo/NaN tratado como 0: quantos grátis sobram na hora.
- `function arenaRerollsToday(rec: unknown, dayIso: string): number` — função. Quantos rerolls já foram feitos NO DIA 'dayIso' (registro de outro dia = 0).
- `function arenaRerollsThisHour(rec: unknown, now: Date | number = Date.now()): number` — função. Quantos rerolls já foram feitos NESTA HORA UTC (registro de outra hora = 0; hora gravada à frente conta como a atual, pelo mesmo motivo do dia).
- `function nextArenaReroll(rec: unknown, dayIso: string, now: Date | number = Date.now()): ArenaReroll` — função. Registro depois de mais um reroll.

### `src/utils/arenaCounters.ts`
**Dono de:** o anel de vantagens entre os 20 elementos base (`COUNTERS`), fora de `arena.ts` (REGISTRO §497): `soulmonIntro.ts`, que é entrada, só precisa da tabela. `arena.ts` reexporta.
**Chamado por:** `arena.ts`, `soulmonIntro.ts`. **Régua:** `arena.test.ts` (simetria 2-e-2).

### `src/utils/arenaComponentes.ts`
**Dono de:** quantos elementos tem o inimigo Ultimate/Mega da Arena (dono, 15/11/2026, REGISTRO §403): a tabela `ARENA_COMPONENT_WEIGHTS` (Ultimate: 1 comp. 15 · 2 comp. 50 · 3 comp. 30 · 4 comp. 5; Mega 5/20/50/25; Ultra 5/10/25/60; Rookie/Champion fora da tabela), o sorteio do tamanho e o relaxamento para o tamanho mais próximo com arte (empate: o maior). Puro, sem RNG próprio: `buildArenaRound` entrega UM número do `mulberry32` da run.
**Exports:** `ARENA_COMPONENT_WEIGHTS`, `ARENA_COMPONENT_COUNTS`, `drawComponentCount(stage, u)`, `relaxComponentCount(want, available)`, `combinedPoolOf(stage, runElement)` (os `forma`/`paralelo` com arte que contêm o elemento da run, por nº de componentes), `entryComponents(entry)`, `planArenaComponents(stage, runElement, v, used)` → `{ want, got, entry? }`.
**Chamado por:** `arena.ts` (`buildArenaRound`, só em run de elemento comum e não Desgarrada). **Régua:** `arenaComponentes.test.ts` (tabela ±1,5 pp, relaxamento, Rookie/Champion idênticos à main por hash, arte de todo candidato, taxa de vitória ±3 pp, isolamento).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type ArenaWeightRow = EnemyStage | 'ultra';` — tipo. PESOS por estágio para o nº de componentes do elemento do inimigo (1 = elemento base).

### `src/utils/arenaTema.ts`
**Dono de:** a tabela elemento → domínio de cenário (27/10/2026). A regra "a Arena é do tema do jogador" foi REVOGADA em 28/10/2026 (REGISTRO §180): nada na Arena chama este arquivo; fica sem uso, com os 17 domínios de arte instalados.
**Exports:** `ARENA_DOMINIOS`, `DOMINIO_DO_ELEMENTO_BASE`, `arenaTemaElementos`, `dominioDoElemento`, `ARENA_CENARIOS_POR_DOMINIO`, `arenaVarianteDaRodada`.
**Régua:** `arenaTema.test.ts`.
### `src/utils/atividadesLista.ts`
**Dono de:** quem aparece onde na lista de atividades (beta-2, itens 2.1 a 2.3): `Habit` (todo dia) × `Scheduled` (recorrência em dias específicos) para a tela `View all`, "tarefa de hoje" (sem `startDate` no futuro) para a Home, e o estado aberto/recolhido das linhas com filhos (aberta enquanto há pendente, recolhida quando todos concluem; a escolha manual vale só para o mesmo estado de conclusão) com seu parse/serialização no aparelho (`STORAGE_KEYS.RITUAL_OPEN`). Puro; a recorrência continua lida por `normalizeSchedule`/`habitCountsOn`.
**Exports:**
- `ActivityBucket` (type) — `'habit' | 'scheduled'`
- `function activityBucket(a)` — 7 dias = habit; qualquer outra recorrência (semanal, dias alternados, mensal, N×/semana) = scheduled.
- `function taskIsForToday(task, now)` — tarefa sem `startDate` futuro.
- `function ritualOpenKey(id, allDone)` / `function isRitualOpen(overrides, id, allDone)` — chave e leitura do estado aberto/recolhido.
- `function parseRitualOpen(raw)` / `function serializeRitualOpen(o)` / `RITUAL_OPEN_MAX` — persistência local (lixo vira `{}`, teto de entradas).
**Chamado por:** `src/App.tsx`, `src/components/DailyRituals.tsx`
**Régua:** `atividadesLista.test.ts`, `components/DailyRituals.todas.render.test.tsx`
**Regra de negócio:** Home só de hoje; `View all` com tudo; pai nunca conclui direto. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/audioBus.ts`
**Dono de:** O BARRAMENTO DE ÁUDIO (run `som-01`, Fase 2): sub-mix por categoria, limitador e ducking, substituindo o `AudioContext`-por-chamada de `sounds.ts`.
**Exports:**
- `D1_ATAQUE_S` — D-1: Marco abaixa TUDO ao piso em ≤120 ms; volta em 800 ms.
- `D1_LIBERACAO_S` — `0.8`
- `D2_ATAQUE_S` — D-2: classe superior soando abaixa SÓ o Arcade em 9 dB.
- `D2_LIBERACAO_S` — `0.4`
- `D2_PROFUNDIDADE_DB` — `-9.0`
- `RAMPA_MINIMA_S` — §6.3 — piso técnico: nenhuma rampa mais curta que isto (clique audível).
- `JANELA_DE_COINCIDENCIA_MS` — **A JANELA DE COINCIDÊNCIA DA R-EX, em milissegundos.** ⚠️ **Não confundir com o D-1.** O `120` que já existia neste arquivo é `D1_ATAQUE_S = 0.12` — o tempo em que o Marco **abaixa** todo o resto. Isso é *ducking*: atenua, não exclui.
- `OrigemDoDespacho` (type) — **Passo 3 do desempate — gesto vence cascata.** O critério da P-1 é *sintático*: vence o `play*` escrito no handler do gesto do usuário, perde o alcançado por cascata a partir dele. O despacho **não consegue inferir isso em tempo de execução** — quem sabe é quem chama.
- `function esquecerJanelaDeCoincidencia(): void` — Só para teste: esquece a janela da R-EX.
- `function volumeDe(cat: CategoriaSom): number` — Volume de uma categoria, 0..1. Sem chave =  1  (o som nasce no alvo).
- `function definirVolume(cat: CategoriaSom, v: number): void` — Grava o volume de uma categoria (persistência silenciosa) e aplica no ganho do barramento vivo, se houver um.
- `function musicaLigada(): boolean` — (19/10/2026, REGISTRO §129) DONO ÚNICO da preferência "Música" (tema, combate e Pesadelo). Chave `SOUND_MUSIC_OFF` com polaridade "off": ausente = ligada. Só toca depois de gesto (D11/S2); a chave é PRÓPRIA, separada do `mute` global.
- `function definirMusicaLigada(on: boolean): void` — grava a preferência e aplica no ganho do bus de trilha vivo.
- `function trilhaLigada(): boolean` — alias de `musicaLigada()` (§129); antes era a flag `SOUND_TRACK_ENABLED`.
- `function definirTrilhaLigada(on: boolean): void` — alias de `definirMusicaLigada(on)`.
- `function migrarPreferenciaDeMusica(): void` — (19/10/2026, REGISTRO §129; substitui `migrarPreferenciasDeSom` da §127) migração ÚNICA e idempotente: com a marca `SOUND_MUSIC_VERSION`, nada; sem ela, a música fica DESLIGADA só se `SOUND_PREFS_VERSION='1'` + `SOUND_TRACK_ENABLED='false'` + `SOUND_THEME_OFF='true'` (desligou as duas depois da marca da §127); qualquer outro caso fica ligada. Remove as 3 chaves legadas e grava a marca. Chamada por `iniciarMusica` (`musica.ts`). Régua: `musicaPreferencia.migracao.test.ts`, `musicaCombate.integracao.test.ts`.
- `function encerrarBarramento(): void` — Fecha o contexto e esquece o cache. Idempotente.
- `function barramentoAtual(): Barramento | null` — Só para teste: o barramento vivo, ou `null`. Não usar em produção.
- `function garantirBarramento(): Barramento | null` — (21/09/2026) o barramento, construído se preciso, para quem toca FORA de `tocarNa` — hoje só `utils/trilha.ts`, que tem gesto próprio e vai ao `busTrilha`. Mesmo contrato: `null` = sem motor, falhar em silêncio.
- `function duckMarco(quando: number, duracaoDoSom: number): void` — D-1 (§6.2): o Marco abaixa Trilha + SFX ao piso em ≤120 ms. `duracaoDoSom` agenda a liberação, porque o gesto que fecha a cerimônia não tem hook (ver o cabeçalho). Sem essa liberação agendada, um Marco silenciaria o app.
- `function liberarMarco(quandoGesto: number): void` — D-1, liberação por gesto — para quando a cerimônia ganhar o hook.
- `function tocarNa( cat: CategoriaSom, montarFonte: (ctx: AudioContext, destino: AudioNode) => number | void, origem: OrigemDoDespacho = 'gesto'): boolean` — Toca alguma coisa numa categoria. `montarFonte` recebe o contexto e o nó de ENTRADA do despacho — nunca `ctx.destination`, que é o que fazia cada som ignorar o mix. Devolve a duração do som em segundos (para os duckings) ou nada.
**Chamado por:** `src/utils/sounds.ts`, `src/utils/trilha.ts` (`garantirBarramento`, `definirTrilhaLigada`, `trilhaLigada`), `src/utils/musica.ts` (`musicaLigada`, `definirMusicaLigada`, `migrarPreferenciaDeMusica`)
**Régua:** `audioBus.contract.test.ts`, `audioBus.rex.test.ts`, `musicaCombate.integracao.test.ts`
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function volumeEfeitos(): number` — função. Volume mestre dos efeitos (todas as categorias), 0..1.
- `function definirVolumeEfeitos(v: number): void` — função; grava o volume mestre dos efeitos (`SOUND_SFX_VOLUME`, limitado à faixa 0..1, sem emitir evento) e, se o barramento já existe, reaplica o ganho de cada categoria.
- `function volumeMusica(): number` — função. Volume mestre da música (tema + combate), 0..1.
- `function definirVolumeMusica(v: number): void` — função; grava o volume mestre da música (`SOUND_MUSIC_VOLUME`) e, com o barramento criado, põe o ganho da trilha em `volumeMusica()` (0 se a música está desligada) e o do tema em `volumeMusica()`.

### `src/utils/audioFile.ts`
**Dono de:** A extensão do arquivo de áudio pelo mime REAL gravado (webm, ogg, mp4, m4a, mp3, wav; padrão webm).
**Exports:**
- `function audioExtension(mimeType: string | undefined | null): string` — Mapeia o mimeType para a extensão usada em `voice.<ext>` no envio da transcrição.
**Chamado por:** `src/components/ChatBox.tsx`
**Régua:** `audioFile.test.ts`

### `src/utils/auth.ts`
**Dono de:** Autenticação Firebase (e-mail/senha, Google, link por e-mail) e a ponte de auth para o app de desktop.
**Exports:**
- `function isAuthConfigured(): boolean` — O Firebase tem `apiKey`/`authDomain`/`projectId` configurados?
- `AuthErro` (type) — Traduz o código do Firebase para algo que a interface possa dizer.
- `function traduzErroAuth(code: string): AuthErro` — Código de erro do Firebase → `AuthErro` da UI; funde deliberadamente 'senha errada' e 'usuário inexistente' para não dar ao atacante pista de qual e-mail tem conta.
- `ResultadoAuth` (interface) — campos: `ok`, `email`, `erro`.
- `function entrarComSenha(email: string, senha: string): Promise<ResultadoAuth>` — Entrar com e-mail e senha numa conta que já existe.
- `function criarContaComSenha(email: string, senha: string): Promise<ResultadoAuth>` — Criar conta nova com e-mail e senha.
- `function entrarComGoogle(): Promise<ResultadoAuth>` — Entrar com Google. Não depende de e-mail CHEGAR — e isso importa: o link por e-mail deste projeto cai no spam do Gmail (remetente `firebaseapp.com` sem domínio próprio, verificado em 07/09/2026).
- `function mandarResetDeSenha(email: string): Promise<ResultadoAuth>` — Recuperar senha. SEM isto, senha vira armadilha: quem esquece perde o save, porque o `saveId` é derivado do e-mail e não há outro caminho de volta.
- `function sendLoginLink(email: string): Promise<` — Manda o link de acesso para o e-mail. O e-mail fica guardado localmente porque o Firebase exige confirmá-lo ao completar o login (proteção contra alguém interceptar o link).
- `function isPendingLoginLink(): Promise<boolean>` — true se a URL atual é um link de login do Firebase esperando conclusão.
- `function completeLoginFromLink(): Promise<` — Conclui o login quando o app abre a partir do link do e-mail.
- `function getCurrentEmail(): Promise<string | null>` — E-mail autenticado no momento, ou null.
- `function getIdToken(): Promise<string | null>` — ID token para mandar nas chamadas de API. Null quando não há login — as rotas do servidor recusam nesse caso (se FIREBASE_PROJECT_ID estiver ligado).
- `function subscribeAuthState(cb: () => void): () => void` (desde 30/09/2026, `fb06637c`) — avisa quando o USUÁRIO do Firebase muda (login, logout, outro `uid`) via `onAuthStateChanged`; o primeiro disparo do SDK (estado restaurado na abertura) é ignorado e disparos com o mesmo `uid` também. Devolve o cancelamento, síncrono mesmo com o SDK ainda carregando; sem Firebase configurado (`isAuthConfigured()` falso) é no-op. Consumido por `App.tsx` para refazer o entitlement no login (`entitlementSync.ts`).
- `function authHeaders(): Promise<Record<string, string>>` — Cabeçalho Authorization pronto — vazio quando não há login.
- `function signOut(): Promise<void>` — Desloga do Firebase; no-op se auth não configurado, engole erro de rede.
- `function startDesktopAuthBridge(): Promise<void>` — Repassa o ID token para o app de desktop (overlay na barra de tarefas). O overlay é um processo Electron separado, sem SDK de auth: ele depende deste app para se autenticar (ver desktop/electron/auth-preload.js e docs/PLANO-DESKTOP-STEAM.md, fase 2c).
**Chamado por:** `src/components/AccountDataSection.tsx`, `src/components/AccountSection.tsx`, `src/components/SoulmonOnboarding.tsx`, `src/utils/aiClient.ts`, `src/utils/cloudSave.ts`, `src/utils/community.ts`, `src/utils/entitlements.ts`, `src/utils/notifications.ts`, `src/components/SoulmonOnboarding.portao.render.test.tsx`, `src/App.tsx`, `src/utils/accountData.ts` (`grep -rlE "(from|import\()\s*['\"][^'\"]*/auth['\"]" src`, 30/09/2026 — `notifications.ts` entrou)
**Régua:** `auth.popupBloqueado.test.ts`, `auth.redirect.test.ts`, `auth.sessao.test.ts`
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `async function idTokenGoogleSemSessao(): Promise<{ ok: true; idToken: string } | { ok: false; erro: AuthErro }>` — função; login Google do desktop: abre um `initializeAuth` à parte (`desktop-login`, persistência só em memória) e devolve `{ ok: true, idToken }` ou `{ ok: false, erro }`; `erro: 'desconhecido'` se o auth não está configurado.

### `src/utils/backgrounds.ts`
**Dono de:** Catálogo de cenários (`PetBackground`) comprados na loja.
**Exports:**
- `PetBackground` (interface) — campos: `namePt`, `nameEn`, `css`, `setting`, `slots`, `baseColor`, `horizonY`.
- `PET_BACKGROUNDS` — tabela/dado de configuração (ver código; 41+ linhas). Desde 15/09/2026 os 19 cenários que eram gradiente CSS (ou arte 800² antiga) viraram arte PINTADA 1200×648 (`cenarios-20260915`) — `css` agora é sempre `url(...)`, `matrix`/`ocean`/`gameboy` deixaram de ser `'void'` (a arte nova tem chão desenhado em 74%) e passaram a `'outdoor'`/`'indoor'` com `GROUND_SLOTS`.
- Os cinco cenários do Bosque `bg-guild-clareira`/`-ramagem`/`-copa`/`-mata`/`-bosque-antigo` (29/09/2026): `setting: 'outdoor'`, `horizonY: 66`. ⚰️ Eram PLACEHOLDERS em gradiente; desde 30/09/2026 (fundos-v2, rodada 3) o `css` é `url(<png 1200×648>)` e a `baseColor` vem da faixa de baixo (5%) de cada PNG (`#173537`, `#173739`, `#18373b`, `#19373b`, `#19363b`). Ganhos por conquista (7 dias distintos de fio), FORA de `SHOP_BG_ACCENTS` — nem loja, nem sorteio da masmorra (o mesmo desenho dos `bg-mission-*`).
- Os postais do Passeio `bg-campina` (`#172a2d`, `GROUND_SLOTS`) e `bg-cavernas` (`#183135`, `FULL_SLOTS`), desde 30/09/2026: `setting: 'outdoor'`, `horizonY: 74`, também fora de `shop.ts`/`SHOP_BG_ACCENTS` (só o postal da região, `data/travessiasCatalog.ts` › `bgId`). `PET_BACKGROUNDS` tem 35 entradas em 01/10/2026 (`grep -c "^  '[a-z-]*': {" src/utils/backgrounds.ts`).
- Desde 30/09/2026 (`3a56de2f`) três `nameEn` mudaram (`namePt` intacto): `bg-forest` → "Old-Growth Forest" (também na recompensa `bond-4-forest` de `bond.ts` e no item de `shop.ts`), `bg-snow` → "Frostlands", `bg-mission-filecity` → "Archive City".
- `isDarkBackground(id)` — desde `66e32d43` (21/09/2026, R2-4): o cenário equipado é ESCURO? Luminância relativa da `baseColor` < 0,5; sem cenário, ou cenário sem `baseColor` (hex de 6 dígitos), devolve `true` (o que se vê é o `--sm2-viewport-bg`, escuro nos dois temas). Decide qual folha de `anim-sleep-z` a Home usa (`ANIM_ART.sleepZLight` sobre escuro).
**Chamado por:** `src/components/CompanionHUD.tsx`, `src/components/PetStageDecor.tsx`, `src/components/mercado/ShopShelf.tsx`, `src/utils/dungeonScenes.ts` (`grep -rl "from '.*/backgrounds'" src`, 24/09/2026 — ⚰️ `ShopModal.tsx` apagado em `ac631987`, a prateleira herdou o import — `src/App.tsx` saiu da lista: não importa mais o módulo).
**Régua:** nenhuma (`ls src/utils/backgrounds*.test.ts` vazio, 21/09/2026).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function injetarCenariosNovos(cenarios: ReadonlyArray<{ id: string; namePt: string; nameEn: string; css: string; baseColor: strin…` — função. Cenários novos de tema/elemento (04/11/2026): pintura 1200×648 WebP, chão em 74% (o prompt pede a linha em 74%).

### `src/utils/bond.ts`
**Dono de:** O Nível de Vínculo: a trilha unificadora de XP que soma todos os sistemas de cuidado (`docs/PLANO-PRODUTO.md`, Parte 4). ⚠️ Desde o combate v3 (PR7, 06/10/2026) o Vínculo é também o level do usuário (1 ponto de talento por Vínculo, portões em `gates.ts`): o invariante 3 "recompensas só cosméticas" foi reescrito (REGISTRO §24 item 1); o catálogo `BOND_REWARDS` segue cosmético.
**Exports:**
- `XP_PER_EFFORT` — XP base por UNIDADE DE PESO DE ESFORÇO concluída (hábito = 1, tarefa = effort 1–3).
- `XP_PERFECT_DAY` — ⭐ Dia completo. **Emitido desde `592e2c14`** por `utils/dailyReset.ts` › `computeDailyReset` (`awardBondXP(prev, { kind: 'perfectDay' }, playerDayKey(now, prev.playerDayTz))` quando `dayWasPerfect`): ⚰️ a tabela declarava a fonte e até 22/09/2026 NINGUÉM emitia o evento — `bond.wiring.test.ts` testava a função pura com todos os `kind`s e a simulação da QA Rodada 2 (`07-simulacao-jogo-r2` §2.4) mediu 7 dos 11 eventos mudos; este é o que mora na virada, os outros são do `App.tsx` (patch NÃO aplicado em `reviews/2026-09-22-qa-rodada-2/sim/patch-vinculo-app-eventos.md`). `perfectDay` não tem teto; `totalXP` nunca desce.
- `XP_REST_NIGHT` — 🛏️ Noite deitada dentro da janela de descanso (utils/restWindow.ts).
- `XP_NEW_DREAM` — 🌠 Sonho ainda não coletado (dexProgress cresce).
- `XP_NIGHTMARE_CLEARED` — 😱 Pesadelo vencido (utils/nightmares.ts).
- `XP_DUNGEON_FLOOR` — ⚔️ Andar de masmorra limpo.
- `XP_DUNGEON_RUN` — ⚔️ Run completa (os 5 andares).
- `XP_TOURNAMENT_WIN` — 🎪 Partida de torneio — DERROTA TAMBÉM RENDE. Falha não pune.
- `XP_TOURNAMENT_LOSS` — `8`
- `XP_HABIT_MILESTONE` — 🌳 Marcos de hábito (HABIT_MILESTONES = 7/21/66 dias efetivos).
- `XP_TRIAGE_CLEARED` — 🧹 Fila de triagem concluída (planejar é o que alivia — Masicampo & Baumeister).
- `XP_CHECK_IN` — ☀️ Check-in do dia.
- `BondEvent` (type) — `/** Conclusão de hábito/tarefa. `weight` = PESO DE ESFORÇO (nunca contagem de itens). */ | { kind: 'completion'; weight: number; habitTier?: HabitTier } | { kind: 'perfectDay' } | { kind: 'restNight' } | { kind: 'dreamNew' } | { kind: 'nightmareCleared' } | { kind: 'dungeonFloor' } | { kind: 'dungeonRun' } | { kind: 'tournamentMatch'; won: boolean } | { kind: 'habitMilestone'; days: number } | { kind: 'triageCleared' } | { kind: 'checkIn' }`
- `function bondXP(event: BondEvent): number` — XP BRUTO de um evento, antes do teto diário. Sempre ≥ 0. O multiplicador do tier do hábito reusa `HABIT_TIER_BONUS` (`types/taskModel.ts`) — não existe segunda tabela de tiers neste arquivo, pelo mesmo motivo do footgun 9.
- `BondCapSource` (type) — As fontes que a pessoa pode repetir à vontade num dia — e só elas. Conclusão, dia perfeito, noite, sonho, marco, triagem e check-in NÃO têm teto: são naturalmente limitados pela vida real, que é o ponto do app.
- `BOND_DAILY_CAP` — `{ dungeon: 120, tournament: 60, }`
- `BondDailyXP` (type) — Ledger do dia. Só campos das fontes com teto; zera na virada, como a energia.
- `function bondCapSource(event: BondEvent): BondCapSource | null` — A qual teto o evento pertence (ou `null` = sem teto).
- `BondGain` (interface) — campos: `xp`, `spent`, `capped`.
- `function applyBondXP(event: BondEvent, spent: BondDailyXP = {}): BondGain` — Aplica o teto diário suave. Ao bater o teto a soma simplesmente PARA — igual ao limite de comida.
- `function bondXPForDay( events: readonly BondEvent[], spent: BondDailyXP = {}): { xp: number; spent: BondDailyXP }` — Dobra uma lista de eventos do dia respeitando os tetos. Sempre ≥ 0.
- `BOND_MAX_LEVEL` — TETO DE NÍVEL — e ele existe por CUSTO DE CPU, não por balanceamento. `totalXP` mora no save, e o save é escrito pelo cliente.
- `function xpForLevel(n: number): number` — XP total acumulado necessário para alcançar o nível `n` (soma de `stepFor(k)` até o nível anterior), com teto em `BOND_MAX_LEVEL`.
- `function bondLevelFor(totalXP: number): number` — O nível derivado de `totalXP`. **Única fonte da verdade do nível** — não existe `bondLevel` no save (footgun 9).
- `BondProgress` (interface) — campos: `level`, `into`, `need`, `ratio`.
- `function bondProgress(totalXP: number): BondProgress` — Tudo que a UI precisa. Nenhum número aqui pode diminuir com XP maior.
- `BondRewardKind` (type) — `decor` e `bg` referenciam ids REAIS de `utils/shop.ts`; `dream` referencia ids REAIS de `DREAM_CATALOG` (`utils/restWindow.ts`). `title` é uma string exibida sob o nome do pet e não existe em lugar nenhum além daqui.
- `BondReward` (interface) — campos: `id`, `level`, `kind`, `refId`, `namePt`, `nameEn`.
- `BOND_LAST_TITLED_LEVEL` — O último nível com título. Depois dele a escada acaba de verdade — e acabar num lugar declarado é diferente de parar sem aviso no 14.
- `function bondRewardFor(level: number): BondReward | null` — A recompensa daquele nível, ou `null` se o nível não dá nada.
- `function bondRewardLadder(): readonly BondReward[]` — Toda a escada, para a UI da trilha (mostrar o que vem a seguir).
- `function bondTitle(level: number, language: string): string | null` — O título exibido sob o nome do pet: o mais alto já alcançado. `null` antes do nível 2 — ninguém carrega um título vazio.
- `function unclaimedBondRewards( totalXP: number, claimed: readonly string[] = []): readonly BondReward[]` — As recompensas já conquistadas (nível ≤ atual) que ainda não foram entregues. Modelo de estado que o dono da fiação vai ligar: `bondRewardsClaimed?: string[]` no GameState ← a ÚNICA coisa persistida. O nível NUNCA vai para o save: é sempre `bondLevelFor(totalXP)`.
- `BondDailyLedger` (interface) — O ledger do dia, do jeito que ele mora no save. `day` é a chave do DIA DO JOGADOR (`utils/playerDay.ts`), nunca a do aparelho: dois celulares em fusos diferentes discordariam do nome do dia e o teto valeria duas vezes — o mesmo furo que `careCaps` fechou.
- `BondState` (interface) — A fatia do GameState que a fiação lê e escreve.
- `function awardBondXP<T extends BondState>(state: T, event: BondEvent, dayKey: string): T` — Concede o XP de UM evento — **o único caminho de produção**. Função PURA, como o resto do módulo: recebe o estado e a chave do dia do jogador, devolve o estado novo. Quem chama (App.tsx) só passa o evento que já aconteceu — a trilha continua sem pedir nenhuma ação nova.
- `BOND_PVP_MIN_LEVEL` — Nível mínimo para LIGAR o PvP: **5**. Não é número escolhido: os níveis 1–4 são o funil de retenção D1–D7 declarado na própria curva (seção 3), e o 5 é o primeiro degrau FORA dele — 700 XP, ~uma semana de uso real nos dois perfis de referência, que é exatamente a janela da (…)
- `function meetsPvpBond(totalXP: number): boolean` — O Vínculo já é suficiente para o PvP? É um LIMIAR, não uma manutenção: como `bondLevelFor` é monótona e `totalXP` nunca desce (nenhum caminho de regressão o toca — `dailyReset.ts` mexe em estágio, dias perfeitos e HP), quem cruzou uma vez cruzou para sempre.
- `function xpToPvpBond(totalXP: number): number` — Quanto falta para o PvP ficar disponível. `0` quando já está. Nunca negativo.
- `BondRewardTarget` (interface) — O mínimo do GameState que a entrega toca.
- `function applyBondRewards<T extends BondRewardTarget>( prev: T): { state: T; delivered: readonly BondReward[] }` — Entrega o que o nível do Vínculo já garantiu, e devolve o MESMO objeto quando não há nada a entregar.
**Chamado por:** `functions/api/bond.parity.test.js`, `functions/api/community.pvpGate.test.js`, `src/App.tsx`, `src/components/CompanionHUD.vinculo.render.test.tsx`, `src/components/StatsPage.tsx`, `src/components/TournamentPage.bondGate.test.tsx`, `src/components/TournamentPage.tsx`, `src/contexts/GameStateContext.tsx`
**Régua:** `bond.recompensas.test.ts`, `bond.test.ts`, `bond.wiring.test.ts`, `bond.diaCompleto.test.ts` (4, desde `592e2c14` — a virada com dia completo soma exatamente `XP_PERFECT_DAY`; sem, não toca; nível continua derivado; a virada nunca desce `totalXP`, nem na degeneração).
**Regra de negócio:** O Nível de Vínculo: XP por evento de cuidado, com teto diário suave e escada de recompensas. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/branchMigration.ts`
**Dono de:** a migração dos ids de CAMINHO renomeados em 29/09/2026 (vírus→poder, dado→harmonia, vacina→benevolência) — o único arquivo de código que ainda conhece os ids antigos, e nem ele os soletra inteiros.
**Exports:**
- `function migrateBranchIds<T>(state: T): T` — reescreve no save inteiro: `evolutionStage`, `currentBranch`, `unlockedEvolutions`, `soulmonStages[].id`, chaves de `spriteLibrary`/incubação, `*Points`, `attributesSinceLastEvolution`, `foodInventory` (emojis dos chips), `playLog.buff.attribute`, `rebirth`, relatórios. PURA e IDEMPOTENTE (sem nada antigo devolve a MESMA referência); aguenta ciclo.
- `function legacyFormIdToNew(id)` / `function legacyBranchToNew(b)` / `function newFormIdToLegacy(id)` / `function hasLegacyBranchIds(state)` / `LEGACY_CHIP_EMOJI`.
**Chamado por:** `src/contexts/GameStateContext.tsx` (`hydrateSave` — localStorage e nuvem), `src/utils/cloudSave.ts` (`adoptCloudSave`), `desktop/renderer/src/cloudSync.ts` (`fetchRemoteSnapshot`, `normalizeForRules`) — importado, nunca copiado (footgun 9).
**Régua:** `branchMigration.test.ts` (fixtures de save antigo nas 9 formas), `branchRename.contract.test.ts` (nenhum id antigo fora daqui), `functions/api/branchLegacy.parity.test.js`.
**Regra de negócio:** decisão do dono de 29/09/2026, `REGISTRO-DE-DECISOES.md` §14.5.

### `src/utils/careCaps.ts`
**Dono de:** Onde os tetos de cuidado (carinho, comida) moram no save — migração e higienização, nunca a regra.
**Exports:**
- `CareCaps` (interface) — Onde os TETOS DE CUIDADO moram. As regras em si continuam em `utils/careRules.ts` — este arquivo não decide nada sobre elas, e não pode. O que muda aqui é a PROCEDÊNCIA do estado que elas recebem por parâmetro.
- `LegacyCareCaps` (interface) — O que morava no `localStorage` antes desta migração.
- `function hydrateCareCaps(v: unknown, now: number): CareCaps` — Higieniza o que veio do save (local ou nuvem) — nunca lança.  `now` é o relógio de quem está carregando; ver `sanitizeFeedTimes`.
- `function mergeCareCaps(fromSave: unknown, legacy: LegacyCareCaps, now: number): CareCaps` — Funde o teto que está no SAVE com o que sobrou no `localStorage` deste aparelho. Roda no load, uma vez por save carregado.
- `function feedTimesFor(caps: CareCaps | undefined, now: number): number[]` — A janela viva de comidas, já podada pela regra pura. Existe para quem chama não precisar decidir de onde ler nem repetir o `?? []`.
- `function rubHealFor(caps: CareCaps | undefined, todayKey: string): RubHealRecord` — O registro de carinho de HOJE, normalizado pela regra pura.
**Chamado por:** `src/App.tsx`, `src/contexts/GameStateContext.careCaps.test.tsx`, `src/contexts/GameStateContext.tsx`, `src/utils/careUpdaters.ts`
**Régua:** `careCaps.fuso.test.ts`, `careCaps.test.ts`
**Avisos do arquivo:**
- ⚠️ Mover o teto para o save fecha o furo só ENQUANTO os dois aparelhos estiverem no MESMO save — dois aparelhos escrevendo em paralelo ainda dependem de save confiável na nuvem (fatia 1, não fechada).
**Regra de negócio:** Os tetos de carinho (1 coração/dia) e comida (6/hora) vivem no SAVE, não no aparelho. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/cenaArte.ts`
**Dono de:** a caixa da arte do cenário da Home dentro da composição do palco.
**Exports:**
- `function cenaArteCaixa(janela: number, desce: number): { top: number; height: number }` — a arte cresce até o topo da janela do palco sem mover a linha do chão (`GROUND_Y`).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function cenaArteCaixa(janela: number, desce: number): { top: number; height: number }` — função. Caixa da ARTE do cenário dentro da composição (px; 'top' negativo = sobe acima dela).

### `src/utils/carePattern.ts`
**Dono de:** Lê o histórico de conclusões e classifica o ritmo de cuidado (Constante/Explosivo/Equilibrado) — desempate de galho de evolução.
**Exports:**
- `CarePatternId` (type) — `'constante' | 'explosivo' | 'equilibrado'`
- `CarePattern` (interface) — campos: `id`, `emoji`, `namePt`, `nameEn`, `descPt`, `descEn`.
- `CARE_PATTERNS` — tabela/dado de configuração (ver código; 26+ linhas).
- `CareReading` (interface) — campos: `pattern`, `activeDays`, `total`, `concentration`, `confident`.
- `CARE_WINDOW_DAYS` — Janela de leitura, em dias. Duas semanas pega ritmo sem virar arqueologia.
- `function computeCarePattern( completed: CompletedLike[] | undefined, now: Date = new Date(), windowDays: number = CARE_WINDOW_DAYS): CareReading` — Lê o histórico de conclusões dentro da janela (`windowDays`) e devolve a `CareReading` (contagem por dia, classificação de padrão).
- `function careHistory(state: { completedTasks?: Array<{ completedAt: string }>; activityLog?: string[]; }): Array<` — Histórico COMPLETO de cuidado de um save: tarefas avulsas (`completedTasks`) **mais** atividades recorrentes (`activityLog`).
- `function patternBranch(id: CarePatternId): 'power' | 'harmony' | 'benevolence'` — O galho que cada padrão puxa. Nenhum é mais forte — são rumos diferentes.
- `AttrPoints` (interface) — campos: `power`, `harmony`, `benevolence`.
- `function branchLeaders(points: AttrPoints): Array<'power' | 'harmony' | 'benevolence'>` — Os galhos EMPATADOS no topo dos atributos — a lista que `resolveBranch` já calculava internamente e descartava ao devolver um só.
- `function resolveBranch( points: AttrPoints, reading: CareReading, fallback: 'power' | 'harmony' | 'benevolence' = 'harmony'): 'power' | 'harmony' | 'benevolence'` — O galho de evolução (power/harmony/benevolence) que os atributos e o ritmo de cuidado apontam; ponto não-finito (NaN/undefined) é saneado para 0 antes de decidir.
**Chamado por:** `src/App.tsx`, `src/components/StatsPage.tsx`, `src/utils/evolutionTarget.ts`, `src/utils/spriteTrigger.ts`
**Régua:** `carePattern.test.ts`, `carePattern.threshold.test.ts`
**Regra de negócio:** O ritmo de cuidado decide o desempate de galho de evolução — nenhum padrão é melhor que outro. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/careRules.ts`
**Dono de:** As regras PURAS de cuidado (comer, carinho, concluir tarefa) — usadas pelo App e pelo desktop.
**Exports:**
- `CareState` (interface) — Fatia do GameState que estas regras leem e escrevem.
- `FOOD_LIMIT_PER_HOUR` — Máximo de comidas por hora (janela deslizante). DERIVADO do maior requisito diário da escada (`MAX_STAGE_REQUIREMENT`), e não um literal, porque o limite de ritmo NUNCA pode ficar abaixo do que o jogo pede num dia: comida se ganha concluindo tarefa, energia só enche comendo e (…)
- `RUB_HEAL_STEP` — Cura do carinho por gesto, e o teto diário.
- `RUB_HEAL_DAILY_CAP` — `1`
- `FeedRefusal` (type) — `'no-stock' | 'hourly-limit'`
- `RubRefusal` (type) — `'already-full' | 'daily-cap'`
- `function recentFeeds(feedTimes: number[], now: number): number[]` — Timestamps (ms) das comidas dentro da janela de 1h.
- `function feedsLeft(feedTimes: number[], now: number): number` — Quantas comidas ainda cabem na janela de 1h (`FOOD_LIMIT_PER_HOUR − recentFeeds`).
- `function feedFood<T extends CareState>( state: T, foodEmoji: string, feedTimes: number[], now: number): { state: T; feedTimes: number[]; refused?: FeedRefusal }` — Alimenta com uma comida COMUM (as do `FOOD_BY_CATEGORY`). Itens especiais da loja (chip, coraçãozinho, glitchtama) NÃO passam por aqui: eles têm efeitos próprios e não contam no limite de 5/hora — quem trata é o `handleFeed` do App.
- `RubHealRecord` (interface) — Registro do carinho do dia — `date` no formato de `new Date().toDateString()`.
- `function rubHealRecordFor(record: RubHealRecord | null, todayKey: string): RubHealRecord` — O registro que vale para HOJE — **ordem-consciente**, não igualdade cega. ⚠️ Achado **X-4** do gate da fatia 2. Enquanto este registro morava no `localStorage`, igualdade bastava: um `date` que não fosse o de hoje só podia ser de ontem.
- `function rubRefusal( healthPoints: number, maxHealthPoints: number, record: RubHealRecord | null, todayKey: string, petPassive?: string): RubRefusal | undefined` — O carinho seria recusado? Separado de `rubHeal` porque quem chama precisa decidir a recusa ANTES de entrar num updater de estado (recusa dispara fala e animação, e efeito colateral dentro de updater roda 2× no StrictMode).
- `function rubHeal<T extends CareState>( state: T, record: RubHealRecord | null, todayKey: string): { state: T; record: RubHealRecord; refused?: RubRefusal }` — Carinho: cura meio coração, no máximo 1 coração por dia.  A animação toca sempre (é o App que decide isso) — aqui só entra a cura.
- `function foodForCompletedTask( inventory: Record<string, number>, category: ActivityCategory): Record<string, number>` — Recompensa por concluir uma tarefa: +1 comida da categoria dela. Os atributos NÃO vêm daqui — vêm de alimentar. Concluir tarefa só entrega a comida; o jogador escolhe quando usar.
- `TaskState` (interface) — Fatia do GameState que a conclusão de tarefa lê e escreve.
- `function completeTask<T extends TaskState>(state: T, taskId: string, now = new Date()): T | null` — Conclui uma tarefa: tira da lista, grava no histórico, conta na estatística e entrega a comida da categoria.
**Chamado por:** `desktop/renderer/src/care.ts`, `desktop/renderer/src/menu.ts`, `desktop/renderer/src/state.ts`, `src/App.tsx`, `src/components/GuideModal.tsx`, `src/components/HelpModal.tsx`, `src/contexts/GameStateContext.careCaps.test.tsx`, `src/utils/careCaps.ts`, `src/utils/careUpdaters.ts`
**Régua:** `careRules.test.ts`
**Regra de negócio:** Corações, comida e conclusão de tarefa — as regras centrais de cuidado. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/careUpdaters.ts`
**Dono de:** Updaters de carinho/comida aplicados ao `prev` do `setGameState`, reconferindo a recusa por cima do estado real (achado X-6).
**Exports:**
- `CareCapsState` (type) — Fatia do estado que estes updaters leem e escrevem.
- `function applyRub<T extends CareCapsState>( prev: T, todayKey: string): { state: T; refused?: RubRefusal }` — Um gesto de carinho aplicado ao `prev`. O teto é reconferido AQUI, sobre o registro que está no save — a checagem de fora existe só pela fala. Antes chegava `{ healed: 0 }` fixo e o teto ficava inteiramente dependente da checagem externa.
- `function applyFeed<T extends CareCapsState>( prev: T, foodEmoji: string, now: number): { state: T; refused?: FeedRefusal }` — Uma comida aplicada ao `prev`. A janela vem do `prev`, e NÃO de uma leitura de fora: dois toques dentro do mesmo lote do React veriam o mesmo estado e a segunda furaria o teto. Aqui a segunda passada já enxerga o timestamp da primeira.
- `function rubDecision(state: CareCapsState, todayKey: string): RubRefusal | undefined` — A decisão de recusar o carinho, do jeito que o chamador precisa dela. Separada do updater porque a recusa dispara fala e animação. O `petPassive` vem do ESTADO — não de um parâmetro que quem chama possa esquecer, que é exatamente como o Traço Carinhoso ficou desligado na prática.
**Chamado por:** `desktop/renderer/src/care.ts`, `src/App.tsx`
**Régua:** `careUpdaters.test.ts`
**Avisos do arquivo:**
- ⚠️ Existe por causa do achado X-6: três bugs de recusa lida de FORA do updater foram consertados na fatia 2 sem nenhum teste cobrindo — não reintroduza regra dentro de updater inline.
**Regra de negócio:** Aplica carinho/comida com a recusa reconferida sobre o estado real, nunca o de fora. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/chatErrorCopy.ts`
**Dono de:** A copy dos erros do chat (`/api/chat`) e do microfone (`/api/transcribe`), EN e PT-BR, em tom calmo.
**Exports:**
- `CHAT_ERR`, `MIC_ERR` (const) — Strings por tipo de erro (sessão, teste fechado, cota, servidor, offline).
- `function copiaErro(p, isPt): string` — Escolhe o idioma.
- `function micErroPorStatus(status: number, erro?: string)` — Status do `/api/transcribe` → copy.
**Chamado por:** `src/components/ChatBox.tsx`
**Régua:** `ChatBox.errosD96.render.test.tsx`

### `src/utils/chatKeywords.ts`
**Dono de:** Detecta a intenção (categoria) de uma mensagem do chat, em PT e EN.
**Exports:**
- `MessageCategory` (type) — `| 'greeting' | 'farewell' | 'feeling' | 'encouragement' | 'compliment' | 'affection' | 'food' | 'evolution' | 'name' | 'task' | 'time' | 'help' | 'sad' | 'happy'`
- `function detectMessageCategory(message: string): MessageCategory` — Detecta a intenção da mensagem. Reconhece PT e EN no mesmo passo. Antes só havia padrões em inglês: um usuário brasileiro escrevendo "oi", "tô triste" ou "me ajuda" caía sempre no default e recebia resposta genérica em inglês.
**Chamado por:** `src/components/ChatBox.tsx`
**Régua:** `chatKeywords.test.ts`

### `src/utils/chatSafety.ts`
**Dono de:** A ponte de ajuda do chat (WP3.9, decisão D16): mensagens de risco respondem localmente, sem IA.
**Exports:**
- `ChatSafetyLanguage` (type) — A PONTE DE AJUDA DO CHAT (WP3.9 — decisão D16, parcial). ======================================================= O chat do pet passa por uma IA, e o WP3.1 quer dar memória a ele.
- `function needsBridge(mensagem: string): boolean` — A pessoa escreveu algo que pede a ponte? Desde `a6c1cd8a` (skeptic #11, QA Rodada 1) o texto E os padrões passam por `normalizarParaLexico` (NFD sem marcas combinantes + minúsculo — `LEXICO_N`/`NUNCA_CASA_N` são os mesmos regex com `tirarAcentos(r.source)`, NUNCA `toLowerCase()` no padrão, que transformaria `\S` em `\s`): "nao quero mais viver" sem acento passa a casar. O léxico EN ganhou o coloquial de chat — `wanna die`, `kms`, `kill myself`, `end it all`, `no reason to live`.
- `function normalizarParaLexico(texto: string): string` (desde `a6c1cd8a`) — a normalização acima, exportada para o teste. **Léxico EN desde `592e2c14`** (`00-skeptic-r2` #10): `don't want to live/exist` e `don't want to wake up / be here` **exigem `anymore`/`ever again`** — "I don't want to be here" sozinho (sala de espera, festa) não é a ponte.
- `function bridgeReply(language: ChatSafetyLanguage): string` — A resposta local. Na voz do pet, curta, sem susto — e ela FICA: "tô aqui" é a única coisa que um bichinho pode honestamente oferecer, e oferecer isso junto do número de quem sabe ajudar é o máximo que o app deve fazer. O CVV (188) é gratuito, 24h, em todo o Brasil; a variante EN cita **findahelpline.com** (desde `a6c1cd8a` — antes dizia "a crisis line" sem apontar nenhuma).
- `function crisisLineText(language: ChatSafetyLanguage): string` (desde 29/09/2026) — a linha de ajuda sozinha, sem a fala do pet: CVV 188 em PT; em EN o recurso internacional (mesmo padrão de `bridgeReply`, nunca número de país).
- `function chatSafetyDecision( mensagem: string, language: ChatSafetyLanguage):` — O que o chat deve fazer com esta mensagem. `local` = responde daqui e  não chama a IA  .
**Chamado por:** `src/components/ChatBox.tsx`, `src/components/catalog/CatalogMindNotice.tsx` (`crisisLineText`)
**Régua:** `chatSafety.test.ts`
**Regra de negócio:** A ponte de ajuda do chat: mensagens de risco respondem localmente, sem passar pela IA. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function idiomaSeguranca(language: string): ChatSafetyLanguage` — função. Idioma de seguranca: o idioma extra ativo (es-419, ja-JP, zh-Hans, zh-Hant, ru) se for um destes (dataset.locale, posto pelo i18nLoader); senao PT/EN como sempre.

### `src/utils/cloudSave.ts`
**Dono de:** Cliente do save na nuvem: envio, leitura, retentativa com orçamento e reconciliação de `saveId`.
**Exports:**
- Login (restauração de conta): `ConsultaConta` / `consultarContaNaNuvem(saveId)` (`existe`/`nova`/`incerta`) · `saveTemOnboardingConcluido(state)` · `RestauracaoNoLogin` / `restaurarContaNoLogin(email)` (nunca lança; `'restaurada'` pede recarregar a página).
- `function emailToSaveId(email: string): Promise<string>` — `SHA-256('soulmon:' + e-mail normalizado)`, cortado em 32 hex — o `saveId`.
- `CloudSaveFailureKind` (type) — `| 'offline' // a requisição nem saiu (rede, DNS, CORS) — status 0 | 'auth' // 401: sem token válido | 'identity' // 403: o token é bom, mas o saveId local não é o do e-mail | 'conflict' // 409: outro aparelho escreveu antes (fatia 1) | 'stale' // 412: pré-condição falhou; o cliente está atrasado | 'too-large' // 413: o save passou do teto do servidor | 'server' // 5xx: o servidor caiu, o save continua válido | 'client'; // 4xx restante: o cliente mandou algo que o servidor recusa export interface CloudSavePolicy { /** Reenviar o MESMO corpo tem chance real de mudar o resultado? */ retentavel: boolean`
- `CloudSavePolicy` (interface) — campos: `retentavel`, `avisaJogador`.
- `CLOUD_SAVE_POLICY` — tabela/dado de configuração (ver código; 20+ linhas). Desde `a6c1cd8a` tem a classe **`deleted`** (`{ retentavel: false, avisaJogador: true }`) — 410 `account-deleted`: a conta foi excluída neste ou em outro aparelho (lápide de 30 d no servidor, `functions/api/_accountTombstone.js`); reenviar recriaria o que a pessoa mandou apagar, então o caminho é PARAR.
- `function classifyCloudSaveStatus(status: number): CloudSaveFailureKind` — `status: 0` é o nosso código para "a requisição não chegou a sair"; `410` → `'deleted'` (desde `a6c1cd8a`).
- `function mensagemContaExcluida(pt: boolean, excluidaEm?: number): string` (desde `a6c1cd8a`; 2º parâmetro desde `592e2c14`) — a frase PT/EN do portão depois de uma conta excluída: "Esta conta foi excluída em DD/MM. O servidor libera o e-mail no próximo login — tente entrar de novo." (`diaMesDaExclusao` formata o `deletedAt` no fuso do aparelho; sem carimbo, sem data). ⚰️ "excluída neste ou em outro aparelho" — a frase da R1 não dizia que entrar de novo reabre.
- `function gravarAvisoContaExcluida(excluidaEm?: number): string` (desde `592e2c14`) — grava `ACCOUNT_DELETED_NOTICE` no idioma gravado ou do aparelho (`resolveLanguage(readLocal(LANGUAGE))`, ⚰️ antes só `LANGUAGE === 'pt-BR'`) e devolve a mensagem.
- `function reagirContaExcluida(opts?: { recarregar?: () => void; excluidaEm?: number }): Promise<void>` (desde `a6c1cd8a`; `excluidaEm` desde `592e2c14`) — o que fazer com o 410: grava o aviso, **guarda o estado local em `RECONCILE_KEYS.CONFLICT_BACKUP`** (`{ saveId, salvoEm, motivo: 'account-deleted', state }` — desde `592e2c14`, `00-skeptic-r2` #1b: o wipe deixou de ser irrecuperável), remove `GAME_STATE`/`SAVE_ID`/`LAST_CLOUD_SYNC`/`USER_EMAIL`, `signOut()` (import dinâmico de `./auth`) e recarrega. Idempotente por flag de módulo (`__resetContaExcluida()` só para teste), nunca lança, não toca em `setGameState` (R-1). Chamada por `GameStateContext.tsx` quando `cloudSaveComRetry` devolve `kind: 'deleted'`, por `cloudLoad` quando o GET recebe 410 **e** `readLocal(SAVE_ID) === saveId` (carregar o save de outro id no login não é "minha conta sumiu"), por `reconcileSaveId` e por `community.ts` no 410.
- `LeituraNuvem` (type, exportado desde `592e2c14`) — `{ estado: 'excluida'; excluidaEm?: number }` (410; `excluidaEm` = `deletedAt` em ms do corpo, lido por `lerDeletedAt(res)` — número ou string ISO, senão `undefined`) | `{ estado: 'encontrado'; state }` | `'vazio'` | `'indeterminado'`; `lerNuvem(saveId)` e `lerDeletedAt(res)` também exportados.
- **`function checarContaExcluidaNoLogin(email: string): Promise<{ mensagem: string; saveId: string } | null>`** (desde `592e2c14`, `02b-design-i18n-estados-r2` F1) — **o portão com lápide ANTES do onboarding**: deriva o `saveId`, faz `lerNuvem`; se `'excluida'`, grava o aviso (com a data), faz `signOut()` e devolve `{ mensagem, saveId }`; senão `null`. Chamada por `SoulmonOnboarding` › `aposAutenticar` (fica no portão com o aviso, não entra no "porquê") e pelo `App.tsx` nos dois caminhos de login (recarrega / lança `account-deleted`). Existe porque a R1 só via a lápide DEPOIS de a pessoa criar conta nova sob o mesmo saveId (410 → wipe → loop).
- `CloudSaveFailure` (interface) — campos: `ok`, `kind`, `status`.
- `CloudSaveOutcome` (type) — `{ ok: true } | CloudSaveFailure`
- `function cloudSave(saveId: string, state: unknown): Promise<CloudSaveOutcome>` — Envia o save para a nuvem. `ok: true` só quando o SERVIDOR confirmou.
- `CLOUD_SAVE_RETRY_TETO` — `3`
- `CLOUD_SAVE_RETRY_JANELA_MS` — `10 * 60_000`
- `CLOUD_SAVE_RETRY_BACKOFF_MS` — Backoff da ADR §3. A última entrada é o teto — não volta a encolher.
- `function __resetRetryBudgets(): void` — Só para teste: zera o estado de módulo entre casos.
- `CloudSaveRetryOpts` (interface) — campos: `esperar`, `agora`.
- `function cloudSaveComRetry( saveId: string, state: unknown, opts: CloudSaveRetryOpts = {}): Promise<CloudSaveOutcome>` — `cloudSave` com a política aplicada: retenta o que a tabela diz ser retentável, dentro do orçamento do `saveId`, e devolve o resultado FINAL. ⚠️ **R-1:** esta função nunca toca o estado do jogo. O corpo enviado é o snapshot recebido, e continua o mesmo em toda retentativa.
- `function cloudLoad(saveId: string): Promise<unknown | null>` — Lê o save da nuvem; devolve o estado cru ou `null` se não encontrado. Desde `a6c1cd8a` o resultado interno distingue `{ estado: 'excluida' }` (410) e dispara `reagirContaExcluida` quando o aparelho ainda carrega o save dessa conta.
- `AdoptResult` (type) — `'ok' | 'invalid' | 'storage'`
- `function adoptCloudSave( saveId: string, state: unknown, email?: string): AdoptResult` — Grava o save vindo da nuvem e só então troca a identidade local. Nunca lança. Quem chama só deve recarregar a página com `'ok'`.
- `ReconcileResult` (type) — `/** O `SAVE_ID` já era o derivado. Nada foi tocado, nem a rede. */ | { estado: 'sem-mudanca'; saveId: string } /** Chave derivada estava vazia: identidade reapontada e estado local subido. */ | { estado: 'migrado'; saveId: string; anterior: string } /** Chave derivada ocupada: save da nuvem adotado, local guardado em backup. */ | { estado: 'adotado'; saveId: string; anterior: string } /** Não deu para saber o que há na nuvem. Nada foi movido — tenta de novo depois. */ | { estado: 'indeterminado'; saveId: string } /** O storage recusou a gravação. A identidade NÃO trocou. */ | { estado: 'storage'; saveId: string } /** Sem e-mail autenticado: não há de onde derivar. */ | { estado: 'sem-email' } /** desde `592e2c14`: a chave derivada tem lápide (410). Nada foi movido; `reagirContaExcluida` já correu. */ | { estado: 'excluida'; saveId: string; excluidaEm?: number }`
- `function reconcileSaveId( email: string, estadoLocal: unknown): Promise<ReconcileResult>` — Realinha o `saveId` local com o e-mail autenticado, sem perder progresso. Idempotente e barata no caso comum: para quem já está logado hoje o `SAVE_ID` já é o derivado, e a função sai antes de tocar a rede. Nunca lança.
**Chamado por:** `functions/api/saveId.parity.test.js`, `src/contexts/GameStateContext.tsx`, `src/utils/spriteGen.ts`, `src/App.tsx`
**Régua:** `cloudSave.serializacao.test.ts` (fila por saveId + envio em dúvida, 21/10/2026), `cloudSave.errors.test.ts`, `cloudSave.reconcile.test.ts`, `cloudSave.test.ts`, `cloudSave.contaExcluida.test.ts` (desde `a6c1cd8a` — 410 limpa o local e desloga; GET de outro id não reage; idempotente; estendido em `592e2c14`: backup em `CONFLICT_BACKUP`, `deletedAt` na mensagem, `checarContaExcluidaNoLogin`, `reconcileSaveId` → `'excluida'`).
**Regra de negócio:** O save na nuvem, identificado pelo hash do e-mail — mesmo e-mail, mesmo save. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).
**Forja de HEX (§216):** `HexForgeOutcome` (`{ ok: true; already }` | `{ ok: false; kind: 'offline' | 'saldo' | 'conflict' | 'server' }`; `already` = já era seu, nada cobrado) e `cloudHexForge(saveId, state, itemId)` — o servidor confere o saldo, debita e entrega numa escrita só (`POST /api/save?action=hexForge`, 402 = `saldo`, 409 = `conflict`); entra na MESMA fila dos POSTs do save (sobe o estado local antes) e, sem rede ou confirmação, o cliente NÃO forja localmente. Demo → `server`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type IntencaoRegressao = 'restore' | 'rebirth' | 'reset';` — tipo. Intenção EXPLÍCITA de regressão ('?allowRegression='): só os gestos que legitimamente trocam um save com progresso por outro menor — restaurar backup ('restore'), renascimento ('rebirth'), reset/exclusão ('reset').
- `interface CloudSaveOpts { allowRegression?: IntencaoRegressao }` — tipo; opções das gravações na nuvem: só `allowRegression?: IntencaoRegressao`.
- `async function cloudHexRename(saveId: string, state: unknown, kind: 'pet' | 'especial', nome: string, restore = false): Promise<H…` — função. RENOMEAR NA HEXSMITH (11/11/2026): o servidor valida o nome, debita 'HEX_RENAME_COST' Bits e grava o nome numa escrita ('POST /api/save?action=hexRename').

### `src/utils/collectionDates.ts`
**Dono de:** Registra a data em que um item de coleção (forma, sonho, achado) foi obtido pela primeira vez.
**Exports:**
- `function stampCollected( dates: Record<string, string> | undefined, id: string, dayKey: string): Record<string, string>` — Registra a data de um item, se ele ainda não tiver uma. PURA e idempotente.
- `function stampAllCollected( dates: Record<string, string> | undefined, ids: readonly string[], dayKey: string): Record<string, string>` — Registra vários de uma vez (ex.: as formas que um save já tinha).
- `function collectedAt( dates: Record<string, string> | undefined, id: string): string | null` — A data de um item, ou `null`. `null` é resposta legítima e comum.
**Chamado por:** `src/App.tsx`, `src/components/FormAlbum.tsx`
**Régua:** `collectionDates.test.ts`
**Regra de negócio:** Data de coleção de formas/sonhos/achados, para as vitrines de coleção. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/demoEvolucao.ts`
**Dono de:** O interruptor do MODO DEMO DE EVOLUÇÃO, só para gravar o vídeo de divulgação (13/11/2026, dono): com ele ligado, a barra de evolução enche assim que a última tarefa do dia é marcada, em vez de esperar a virada do dia. Não tem relação com a demo local (`demoMode.ts`).
**Exports:**
- `function demoEvolucaoAtiva(): boolean` — `true` só com o modo de build `demo` E `VITE_DEMO_EVOLUCAO=1` (`VITE_DEMO_EVOLUCAO=1 npx vite build --mode demo`). O release usa o modo `production`, então o corpo vira `false` em tempo de build e o resto é removido.
**Chamado por:** `src/App.tsx`
**Régua:** `demoEvolucao.test.ts` (desligado por padrão; liga só com a variável E o modo `demo`; desligado no release mesmo se a variável vazar; nada versionado — env, scripts, workflows — define a variável).
**Avisos do arquivo:**
- ⚠️ NUNCA chega ao usuário. Não criar `.env`, script ou workflow que defina `VITE_DEMO_EVOLUCAO` (a régua reprova).

### `src/utils/demoMode.ts`
**Dono de:** O PREDICADO da demo local — `isDemoMode(state)` — e só ele (07/10/2026). Módulo FOLHA (sem imports): `bond.ts` e `cloudSave.ts` o importam, e um ciclo derrubaria os dois. Não é `accountTier: 'demo'` (o plano grátis, com conta): a demo local é um save que nunca sai do aparelho, aberto pelo botão DEMO da home.
**Exports:**
- `DEMO_BOND_LEVEL` (= 5) — o Vínculo fixo da demo. O nível nunca é gravado.
- `interface DemoCarrier` / `function isDemoMode(state)` — `true` só para `demoLocal === true`.
- `DEMO_BLOCKED_LOTS` / `function isDemoBlockedLot(area, lotId)` — os seis prédios sociais inertes na demo (Arena: `torneio`/`duelo`/`feira`; Hall: `biblioteca`/`amigos`/`guilda`).
- `function demoRefusalText(isPt)` — a recusa curta e sem culpa ("Not available in the demo." / "Não disponível na demo.").
**Chamado por:** `src/App.tsx`, `src/components/GuideModal.tsx`, `src/components/HelpModal.tsx`, `src/components/ForgeCard.tsx`, `src/components/SoulmonOnboarding.tsx`, `src/components/TalentTree.tsx`, `src/components/nav/AreaView.tsx`, `src/contexts/GameStateContext.tsx`, `src/utils/bond.ts`, `src/utils/careRules.ts`, `src/utils/cloudSave.ts`, `src/utils/demoStart.ts`
**Régua:** `demoMode.test.ts` (comportamento: XP no-op, nuvem não chamada, saves antigos), `demoMode.contract.test.ts` (fiação: cada ponto lê o predicado; ponto novo de XP/nuvem/compra/comunidade sem ele reprova), `AreaView.demo.render.test.tsx`, `SoulmonOnboarding.demoLocal.render.test.tsx`, `GameStateContext.demoLocal.test.tsx`.
**Avisos do arquivo:**
- ⚠️ As quatro regras da demo (salva só local, sem XP, sem compras, sem PvP) são do DONO: "ela salva localmente em cache apenas, não ganha XP, não faz compras e não entra em PvP". Nenhum ponto compara `demoLocal` à mão (a régua reprova).
**Regra de negócio:** A demo local — [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md), fluxo em [03-FLUXO-DE-TELAS.md](../03-FLUXO-DE-TELAS.md).

### `src/utils/demoStart.ts`
**Dono de:** Montar o save da demo local e sair dela (07/10/2026) — a parte do `demoMode.ts` que precisa de `bond.ts` e do catálogo de iniciais.
**Exports:**
- `DEMO_ACTIVITIES` — as 3 atividades de cuidado com que a demo nasce (a home não pode abrir vazia).
- `function demoTotalXP()` — o `totalXP` MÍNIMO do nível 5 (`xpForLevel(5)`); `bondLevelFor` devolve 5, e `bondLevel` nunca é gravado.
- `function buildDemoPatch(characterId, { isPt, dayKey, now? })` — o pedaço do save que a demo escreve (`demoLocal: true`, `accountTier: 'demo'`, o personagem entre os 5 iniciais); `null` para qualquer outro id.
- `function leaveDemo({ recarregar? })` — apaga o save local, o `saveId` e os dois carimbos de onboarding e recarrega. Não existe "converter a demo em conta".
**Chamado por:** `src/App.tsx`, `src/utils/demoMode.test.ts`, `src/contexts/GameStateContext.demoLocal.test.tsx`
**Régua:** `demoMode.test.ts`, `GameStateContext.demoLocal.test.tsx`.
**Regra de negócio:** A demo local — [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/embedMode.ts`
**Dono de:** O predicado `isEmbedMode()` — "estou em `/embed`, embutido no portfólio do dono?" (11/10/2026). Módulo FOLHA. O critério é o caminho EXATO `/embed` (não `/embed/`, que não casa a regra de `public/_headers`), o mesmo que `public/sw.js` enxerga.
**Exports:**
- `EMBED_PATH` (= `/embed`) / `function isEmbedPath(pathname)` (puro, testável) / `function isEmbedMode()` (lê `window.location`, nunca lança).
- `function installEmbedNetworkGuard()` (13/11/2026, [REGISTRO §360](../../REGISTRO-DE-DECISOES.md)) — só no embed, chamado no boot por `src/main.tsx` antes de qualquer provider: troca `window.fetch` para devolver 503 local a TODA chamada `/api/*` e `navigator.sendBeacon` para devolver `false`. Fora do embed devolve `false` e não instala nada. `EMBED_BLOCKED_API` (a regex) e `resetEmbedGuardForTest()`.
**Chamado por:** `src/main.tsx` (o guard de rede), `src/App.tsx` (não pede permissão de notificação), `src/components/SoulmonOnboarding.tsx` (abre direto na escolha da DEMO, sem portão de login), `src/utils/telemetry.ts` (`isTelemetryEnabled` é `false` no embed), `src/utils/notifications.ts` (`subscribeToPush`/`registerForPushNotifications` não inscrevem no embed), `src/utils/embedGates.ts`.
**Régua:** `embedMode.test.ts`, `embedPrivacy.test.ts` (no embed nenhuma chamada a métricas/crash/conta/save/push chega à rede; fora dele tudo como antes), `src/security/csp.test.ts` (o frame-ancestors só de `/embed`).
**Avisos do arquivo:**
- ⚠️ No embed NÃO há termo de consentimento e NADA é gravado como consentimento: a condição do dono para pular o termo foi que nenhum dado saia (telemetria, crash, conta/login, nuvem, push, dado de visitante). Quem mexer na telemetria não pode tratar "termo pulado" como "consentiu".
- ⚠️ `/embed` tem cabeçalhos próprios (`! X-Frame-Options`, CSP re-declarada só com `frame-ancestors` do portfólio). O `sw.js` não intercepta essa navegação: um index.html em cache carregaria `DENY`.
**Regra de negócio:** A demo local — [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/embedGates.ts`
**Dono de:** Os três portões de abertura que o embed pula (13/11/2026, [REGISTRO §360](../../REGISTRO-DE-DECISOES.md)): o vídeo de marca (`IntroScreen`), a cinemática da 1ª abertura (`IntroCinematica`) e o termo de consentimento (`ConsentGate`). Funções puras com `embed` por parâmetro (padrão `isEmbedMode()`).
**Exports:**
- `mostraVideoDeMarca(embed?)` — `!embed`. / `tocaCinematicaInicial(onboardingCompleto, embed?)` — `!embed && deveTocarIntro(...)`. / `exigeTermo(consent, embed?)` — `!embed && !isConsentCurrent(consent)`.
**Chamado por:** `src/App.tsx` (estado inicial de `showIntro` e `introCinePendente`, e o `if` do `ConsentGate`).
**Régua:** `embedPrivacy.test.ts` (os dois modos).
**Avisos do arquivo:**
- ⚠️ Pular o termo não grava `consent`; o seletor de idioma da 1ª abertura já era pulado no embed antes (`App.tsx`/`SoulmonOnboarding.tsx`: inglês por `resolveLanguage`) e segue assim.

### `src/utils/dayKeyLabel.ts`
**Dono de:** A data CURTA de um `dayKey` do jogador para as coleções — "12/09" em PT, "Sep 12" em EN. Nasceu como `dataCurta` no `AdventureDiary` e virou casa única quando o Dex ganhou "#NN · data" (canvas Pet, P2).
**Exports:**
- `function dayKeyLabel(day: string, isPt: boolean): string` — aceita ISO (`AAAA-MM-DD`, montado NA MÃO — `new Date(iso)` é meia-noite UTC e vira o dia anterior no Brasil) ou o `toDateString()`; string irreconhecível volta como veio.
**Chamado por:** `src/components/AdventureDiary.tsx`, `src/components/DreamDex.tsx`
**Régua:** `AdventureDiary.render.test.tsx` ("08/09" para `2026-09-08`), `DreamDex.render.test.tsx` ("#01 · Sep 12" / "#01 · 12/09").
**Regra de negócio:** Data de coleção de sonhos/achados, para as vitrines de coleção. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/community.ts`
**Dono de:** Cliente das rotas de comunidade: perfil público, diretório, oponentes, ranking, amigos, presentes e a Guilda (ex-grupo coop).
**Sincronização 09/11/2026:** novas chamadas ao servidor: `getEvoFeed()` (faixa de evoluções, 04/11/2026: feed global curto, sem `saveId`; sanear com `sanitizeEvoEvents` de `evoFeed.ts`), amigos (`getFriendsState(id, tz?)` → `FriendsState`, `answerFriendInvite(id, friendId, decline = false)`, `markFriendsSeen(id)`) e a CAIXA DE CARTAS do Mensageiro (§241/§246: `getMail(id)`, `markMailRead(id, mids)`, `claimMail(id, target)`, `deleteMail(id, target, force = false)` — `force` só com a confirmação do dono; carta com item pendente é recusada sem ele). O servidor decide o resgate: `granted` é só o que saiu AGORA.
**Exports:**
- `PublicProfileInput` (interface) — campos: `id`, `name`, `stage`, `petName`, `unlockedStages`, `pvpEnabled`, `attrs`, `tasksDone`.
- `ProfilePushResult` (interface) — O que o servidor RESPONDE ao gravar o perfil — e não é só `ok`.
- `pushProfile` — `(p: PublicProfileInput) => call<ProfilePushResult>('profile', { method: 'POST', body: p })`. **Desde `592e2c14` o `call` genérico trata 410:** `account-deleted` → `reagirContaExcluida({ excluidaEm: deletedAt })` (import de `./cloudSave`) e lança `Error('account-deleted')` — a R1 deixava o `pushProfile` recriar `profile:`/`pid:` 3 s depois da exclusão. E o `GameStateContext` só publica o perfil (`publicarPerfil`) DEPOIS de `cloudSaveComRetry` resolver ok.
- `DirectoryPlayer` (interface) — O que o diretório devolve de OUTRA pessoa. `rankPoints` e `tasksDone` saíram em 06/09/2026 (WP4.11 / proibição #21): desempenho alheio não trafega, e o corte é no servidor justamente para que uma UI futura não consiga reintroduzi-lo por descuido.
- `listPlayers` — `(search = '', opts?: { friendOf: string })` — sem `opts`: o diretório (`players`, só PvP ligado). Com `{ friendOf: saveId }` (§351, decisão do dono): a busca do "Convidar amigo" (`players&lookup=friend&id=`), que acha qualquer jogador visível com PvP ligado ou desligado, sem a própria conta, e devolve só `FriendLookupPlayer`.
- `FriendLookupPlayer` (type) — `{ id, name, stage, spriteUrl? }`: a vista mínima da busca do convite (§351).
- `PlayerDetail` (interface) — campos: `friends`.
- `getPlayer` — `(id: string) => call<{ found: boolean; player?: PlayerDetail }>('player', { params: { id } })`
- `Opponent` (interface) — campos: `id`, `name`, `petName`, `stage` e `duel?: { level } | null` (duelo fantasma v3 de `functions/api/_duel.js` — só o level que o servidor diz que a pessoa luta; o que vinha aqui como `DuelStats`: `functions/api/_duel.js`; servidor antigo pode não mandar). O módulo passou a importar os tipos `DuelStats`/`DuelEvent` de `functions/api/_duel.js`.
- `getOpponents` — `(id: string) => call<{ opponents: Opponent[]; me?: { duel: DuelStats }; matchesLeft: number }>('opponents', { params: { id } })` (`me.duel` = o lado do jogador no duelo).
- `MatchResult` (interface) — campos: `won`, `opponent`, `duel?: { events: DuelEvent[]; me: DuelStats; opp: DuelStats }` (a luta, quando houve) e `forfeit?: boolean` (saiu do duelo antes do fim: o servidor fechou como derrota, sem luta).
- `startDuel` (desde 30/09/2026) — `(id: string, opponentId: string) => call<{ seed: number; me: DuelStats; opp: DuelStats; matchesLeft: number }>('duelStart', { method: 'POST', body: { id, opponentId } })` — abre o duelo: **gasta a partida do dia** e devolve a SEMENTE, sorteada no servidor só depois disso (o cliente nunca a vê antes de se comprometer).
- `playMatch` — `(id: string, opponentId: string, cheers: number[] = [], forfeit = false) => call<MatchResult>('match', { method: 'POST', body: { id, opponentId, cheers, ...(forfeit ? { forfeit: true } : {}) } })` — fecha o duelo aberto por `startDuel`; `forfeit: true` desiste (conta como derrota). Chamador dos dois: `src/components/TournamentPage.tsx`.
- `RankRow` (interface) — campos: `id`, `points`, `lifetime`.
- `getRank` — `(season?: string) => call<{ season: string; rank: RankRow[] }>('rank', { params: season ? { season } : {} })`
- `getSeasonResult` — `(season: string) => call<{ season: string; top3: RankRow[] }>('seasonResult', { params: { season } })`
- `addFriend` — `(id: string, friendId: string) => call<{ ok: true; friends: string[] }>('friends', { method: 'POST', body: { id, friendId } })`
- `removeFriend` — `(id: string, friendId: string) => call<{ ok: true; friends: string[] }>('friends', { method: 'POST', body: { id, friendId, remove: true } })`
- `sendGift` — `(id: string, friendId: string) => call<{ ok: true }>('gift', { method: 'POST', body: { id, friendId } })`
- `getGifts` — `(id: string, claim = false) => call<{ gifts: Array<{ from: string; bits: number; at: number }> }>('gifts', { params: { id, ...(claim ? { claim: '1' } : {}) } })`
- `getPendingTrophies` — `(id: string, claim = false) => call<{ trophies: Array<{ season: string; place: 1 | 2 | 3 }> }>('trophies', { params: { id, ...(claim ? { claim: '1' } : {}) } })`
- ⚰️ `CoopMember`, `CoopGroup`, `getCoop`, `createCoop`, `joinCoop`, `coopCheckin`, `leaveCoop` — **não existem mais** (viraram o bloco da Guilda abaixo; as ações `coop*` do servidor ficam só como ALIASES que nenhum cliente chama).
- **A Guilda** (rota `/api/guild`, `functions/api/guild.js`; 29/09/2026): `GuildMember` (`id` OPACO por guilda — o `memberId` de 16 hex, nunca `pid` nem saveId —, `name`, `euMesmo`, `apareceuHoje?` só com ≤ 4 membros) · `GuildView` (`id`, `name`, `code`, `isHost`, `size`, `members` em ordem de chegada, `threadedToday: true | null`, `mine { cameToday, threadToday, groveScenes, gesturesSent }`, `bosque { stage, stageIndex, perto, ornaments[] }`, gestos recebidos em lote, `raid`; **sem `progress`/`target`** — `sanitizeGuildView` os descarta e corta presença com 5+ membros) · `GuildRaid` (`weekKey`, `phenomenon`, `state 'aberta'|'dissipada'`, `ferido` booleano, `lastWeek`, `hitToday`) · `GuildErrorKind` (19 motivos, cada um com frase própria em `GUILD_ERROR_KEY`) · `GuildError` · `sanitizeGuildView` · `getGuild` · `createGuild` · `joinGuild` · `guildCheckin` · `GuildGoal` (`{done, heart, full}`) · `guildThread(id, goal?, tz?)` · `guildGesture(id, kind, tz?)` · `leaveGuild` · `renameGuild` · `newGuildCode` · `hitGuildRaid` · `GuildRewards`/`GuildClaim` · `sanitizeRewards` · `getGuildRewards` · `sanitizeClaim` · `claimGuildReward`. Toda chamada leva o `dayKey` do jogador (`playerDayKey`, âncora `playerDayTz`), aceito pelo servidor a ±1 do dia UTC. Falha de CARGA nunca vira "sem roda".
**Chamado por:** `src/App.tsx`, `src/components/LibraryPage.amigos.render.test.tsx`, `src/components/LibraryPage.tsx`, `src/components/PlayerDetailModal.tsx`, `src/components/TournamentPage.tsx` (`startDuel`/`playMatch`), `src/components/guild/FeiraVisor.tsx`, `src/components/guild/GroveVisor.tsx`, `src/components/guild/GuildSheet.tsx`, `src/components/nav/AreaView.tsx`, `src/components/spriteUrl.beacon.render.test.tsx`, `src/contexts/GameStateContext.tsx`, `src/hooks/useGroveWatch.ts`, `src/utils/fairArt.ts`, `src/utils/groveLocal.ts`, `src/utils/groveStage.ts`, `src/utils/guildCopy.ts`, `src/utils/libraryNpcs.ts` (`grep -rlE "(from|import\()\s*['\"][^'\"]*/community['\"]" src`, 30/09/2026 — `CoopPanel.tsx` não importa mais o módulo)
**Régua:** `community.respostaIlegivel.test.ts`
**Avisos do arquivo:**
- ⚠️ 200 com corpo que não é JSON é FALHA, não sucesso vazio — até 09/09/2026 `res.json().catch(() => ({}))` devolvia `{}` como se fosse resposta válida.
**Régua (Guilda):** `src/utils/community.guild.test.ts`, `src/utils/guildNoSave.contract.test.ts`.
**Regra de negócio:** Diretório de jogadores, oponentes, ranking, amigos, presentes e a Guilda. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md) §56 e §56-A.
**Procurar clã (§203) e desgarrados de jogadores (§213):** `GuildDirectoryClan` (`dirId` OPACO de 16 hex, nome, `size`, `max`, `full` — §322: o servidor manda `full: true` nos cheios; o sanitizador também marca cheio quando `size >= max` e devolve os com vaga primeiro), `GuildPending`, `GuildDirectory` (`clans` + `pending`), `GuildJoinRequest` (`requestId` opaco, nome público, `at`) · `sanitizeGuildDirectory`, `sanitizeJoinRequests` · rotas `getGuildDirectory`, `requestToJoinGuild`, `cancelGuildRequest`, `getGuildJoinRequests`, `decideGuildRequest`, `setGuildRequestsOpen` (o anfitrião liga/desliga "Aceitar pedidos"; o clã expõe `requestsOpen`, padrão `true`). Falhas novas: `invalidClan` (404), `requestsClosed` (409), `requestPending` (409: um pedido por vez, em OUTRO clã). `getFriendForms(saveId, friendPid)` (formas que o Soulmon de um amigo já teve; 403 se não for amigo), `getStrays()` (pool anônimo de desgarrados — sanear com `sanitizeStrayPool`) e `getStrayStatus(saveId)` (`{ stray, progress, needed }`, só o dono lê).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const getFriendSide = (saveId: string, friendPid: string) =>` — função. Treino com amigo: a ficha de luta REAL do amigo (o mesmo 'DuelSide' que o duelo entrega ao oponente).
- `const getNatalConvite = (id: string) => call<{ ok: true; codigo: string; validos: number; pendentes: number; meta: number }>('nat…` — função. Convite de amigo do Natal (§P3-NATAL-CONVITE): meu código e andamento; usar o código de outro (uma vez por conta).
- `const usarNatalConvite = (id: string, code: string) => call<{ ok: true; desde: string }>('natalConviteUsar', { method: 'POST', bo…` — função; `POST natalConviteUsar` com `{ id, code }`; devolve `{ ok: true, desde }`.
- `const getIndicacao = (id: string) => call<{ ok: true; codigo: string; indicados: number; meta: number }>('indicacao', { params: {…` — função. Indicar amigos (D-72): meu código e quantos indiquei; usar o código de um amigo (vira amigo) ou o promocional SOULMON.
- `const usarIndicacao = (id: string, code: string) => call<{ ok: true; promo: boolean; criador?: boolean; nome?: string; amigo?: bo…` — função; `POST indicacaoUsar` com `{ id, code }` (código de amigo ou o promocional); devolve `{ ok, promo, criador?, nome?, amigo? }`.
- `const cheerGuildFeira = (id: string, tz?: PlayerDayAnchor): Promise<FeiraEvento | null> =>` — função. D-49: torcer pelos summons do clã contra o chefe (1x/dia, anônima).
- `interface GuildWarReplay { enemy: string; duels: Array<{ seed: number; me: DuelSide; opp: DuelSide }> }` — tipo. O replay da guerra de clã (22/11/2026): a semente e as duas fichas de cada confronto, como o servidor gravou.
- `const getGuildWarReplay = (id: string): Promise<GuildWarReplay | null> =>` — função; lê `guildWarReplay`; filtra os duelos com `seed` numérico finito, corta o nome do inimigo em 24 caracteres e devolve `null` se não sobra nenhum duelo.

### `src/utils/minigameDifficulty.ts`
**Dono de:** o rótulo da dificuldade dos minijogos — Comum/Avançado (PT) e Common/Advanced (EN), dono 30/10/2026; os ids e valores de save (1/2) não mudaram.
**Sincronização 09/11/2026:** `ADVANCED_BITS_FACTOR` (2): o modo Avançado paga ×2 Bits na Corrida e na Pedra·Papel·Tesoura (pedido do dono 03/11/2026); o teto diário de Bits dos minijogos continua valendo.
**Sincronização 14/11/2026 (REGISTRO §372):** `ADVANCED_BITS_FACTOR` 2 → **1,5**; a conta é `bitsForLevel(base, level)` = `max(1, round(base × 1,5))` no nível 2 (base ≤ 0 continua 0; nível 1 intacto), usada pela Corrida, PPT (10 → 8 por partida) e Barragem; `advancedFactorLabel(isPt)` dá o "×1,5"/"×1.5" exibido. Régua: `minigameDifficulty.test.ts`.
**Exports:** `MinigameLevel` (type `1 | 2`), `difficultyLabel(level, isPt)`, `ADVANCED_BITS_FACTOR` (1,5), `bitsForLevel`, `advancedFactorLabel`.

### `src/utils/mente/bolhas.ts`
**Dono de:** Bolhas do Sonho (Ateliê da Mente / Refúgio, 30/09/2026): o go/no-go do modo `foco` (60 s, ~22% de fiapos escuros que se deixa passar) e o modo `calma` (sem fiapo, sem tempo, sem Bits); a escada de ritmo perto de 75–90% de acerto e o pagamento.
**Exports:** tipos `BolhasMode`, `BubbleKind`, `Bubble`, `Staircase`; `BOLHAS_FOCO_DURATION_MS`, `BOLHAS_WISP_RATIO`, `BOLHAS_MAX_BITS` (8), `BOLHAS_POINTS_PER_BIT` (6), `BOLHAS_START_INTERVAL_MS`/`_MIN_`/`_MAX_`, `BOLHAS_CALMA_INTERVAL_MS`, `BOLHAS_CALMA_RISE_MS`, `STAIRCASE_WINDOW`/`_MIN_SAMPLES`/`_FAST_ABOVE`/`_SLOW_BELOW`; `initialStaircase`, `recordOutcome`, `riseMsFor`, `spawnBubble` (calma nunca gera fiapo), `bubbleProgress`, `hasEscaped`, `timeLeftMs`, `bolhasBits(score)`.
**Chamado por:** `src/components/mente/BolhasGame.tsx`, `src/components/play/PlaySheets.tsx`.
**Régua:** `src/utils/mente/bolhas.test.ts`, `src/components/mente/ecoBolhas.render.test.tsx`.

### `src/utils/mente/eco.ts`
**Dono de:** Eco do Pet (Ateliê da Mente, 30/09/2026): a sequência de 4 pedras que cresce 1 por acerto (e o modo reverso), a checagem do toque, a velocidade de reprodução e o pagamento pelo maior eco.
**Exports:** `ECO_STONES` (4), `ECO_START_LENGTH` (3), `ECO_MAX_BITS` (10), `ECO_BASE_INTERVAL_MS`/`ECO_MIN_INTERVAL_MS`; tipos `Stone`, `Rng`, `TapResult`; `seededRng`, `nextStone`, `startSequence`, `growSequence`, `expectedAt`, `checkTap`, `playbackIntervalMs`, `ecoBits(longest)` = `min(10, max(0, longest − 3))`.
**Chamado por:** `src/components/mente/EcoGame.tsx`, `src/components/play/PlaySheets.tsx`.
**Régua:** `src/utils/mente/eco.test.ts`, `src/components/mente/ecoBolhas.render.test.tsx`.

### `src/utils/mente/picross.ts`
**Dono de:** Nonograma da Malha (Ateliê da Mente, 30/09/2026): pistas de linha/coluna, a checagem por PISTAS (qualquer grade que bate conta), o resolvedor por lógica de linha que prova a solução única de cada desenho e o desenho do dia (hash de `todayKey`).
**Exports:** `PICROSS_BITS_BY_SIZE` (5→3, 7→6, 10→12), `PICROSS_DAILY_BONUS` (5), `PICROSS_MAX_BITS`; `CellMark`, `EMPTY`/`FILLED`/`CROSSED`, `Clues`; `parsePattern`, `lineClue`, `cluesOf`, `matchesClues`, `solveByLines`, `isLineSolvable`, `hashKey`, `dailyPattern(todayKey)`, `picrossBits(size, isDailyUnpaid)`, `emptyBoard`.
**Chamado por:** `src/components/mente/PicrossGame.tsx`, `src/components/play/PlaySheets.tsx`.
**Régua:** `src/utils/mente/picross.test.ts` (um caso por desenho: solução única por lógica de linha), `src/components/mente/trocaPicross.render.test.tsx`.

### `src/utils/mente/picrossPatterns.ts`
**Dono de:** a biblioteca de desenhos do Nonograma da Malha — 22 figuras genéricas (5×5, 7×7, 10×10) com nome PT/EN, nenhuma de franquia.
**Exports:** `PicrossPattern`, `PICROSS_PATTERNS`.
**Chamado por:** `src/utils/mente/picross.ts`, `src/components/mente/PicrossGame.tsx`.
**Régua:** `src/utils/mente/picross.test.ts`.

### `src/utils/mente/revisao.ts`
**Dono de:** Revisão da Malha (Ateliê da Mente, 30/09/2026): cartões que o jogador escreve em caixas de Leitner, o que vence hoje, a resposta (lembrei → sobe de caixa; ainda não → caixa 1, amanhã), os Bits da 1ª sessão do dia e a higienização do que vem do save (`GameState.review`). Sem contador de dias seguidos, de propósito.
**Exports:** tipos `ReviewCard`, `ReviewState`; `REVIEW_BOXES` (5), `REVIEW_INTERVAL_DAYS` ([1,2,4,8,16]), `REVIEW_SESSION_SIZE` (5), `REVIEW_MAX_CARDS` (200), `REVIEW_TEXT_MAX` (140), `REVIEW_SESSION_BITS` (5), `REVIEW_EMPTY`; `isDayKey`, `addDays`, `sanitizeReview`, `addCard`, `editCard`, `removeCard`, `dueCards`, `answerCard`, `completeSession`.
**Chamado por:** `src/contexts/GameStateContext.tsx` (`sanitizeReview` no load), `src/components/mente/RevisaoGame.tsx`, `src/components/nav/AreaView.tsx`, `src/components/play/PlaySheets.tsx`.
**Régua:** `src/utils/mente/revisao.test.ts`, `src/components/mente/revisaoRespiracao.render.test.tsx`, `src/contexts/GameStateContext.hydrate.fuzz2.qa.test.tsx`.

### `src/utils/mente/troca.ts`
**Dono de:** Troca de Regra (Ateliê da Mente, 30/09/2026): o baralho de criaturas com duas dimensões binárias (forma jovem/crescida × lugar céu/gruta), a regra da vez que troca a cada 5–8 acertos, a correção e o pagamento.
**Exports:** tipos `Forma`, `Lugar`, `TrocaRule`, `TrocaSide`, `ArtTier`, `TrocaCard`, `TrocaState`, `SortResult`, `Rng`; `TROCA_SESSION_MS`, `TROCA_DECK_SIZE` (30), `TROCA_SWITCH_MIN`/`_MAX` (5/8), `TROCA_MAX_BITS` (6, derivado de `TROCA_DECK_SIZE`/`TROCA_CORRECT_PER_BIT`), `TROCA_CORRECT_PER_BIT` (5), `TROCA_CONFLICT_RATIO`; `trocaBits`, `sideFor`, `isCorrect`, `isConflict`, `buildDeck`, `nextSwitchAfter`, `initialTrocaState`, `applySort`, `trocaOver`, `seededRng`.
**Chamado por:** `src/components/mente/TrocaGame.tsx`, `src/components/play/PlaySheets.tsx`.
**Régua:** `src/utils/mente/troca.test.ts`, `src/components/mente/trocaPicross.render.test.tsx`.

### `src/utils/refugio/convite.ts`
**Dono de:** o convite ao Refúgio (30/09/2026): quando aparece (humor do dia 1–2, 1×/dia do jogador, 3 dias de intervalo depois de exibido, 7 de silêncio após 2 dispensas seguidas) e o estado no save (só datas e contagem de dispensas, nunca o humor).
**Exports:** `RefugeInviteState`; `REFUGE_INVITE_EMPTY`, `REFUGE_INVITE_MOODS`, `REFUGE_INVITE_GAP_DAYS` (3), `REFUGE_INVITE_SILENCE_DAYS` (7), `REFUGE_INVITE_DISMISSALS_TO_SILENCE` (2); `shouldInviteRefuge`, `markRefugeShown`, `dismissRefugeInvite`, `acceptRefugeInvite`, `sanitizeRefugeInvite`.
**Chamado por:** `src/App.tsx` (fila de avisos da Home, `key: 'refugio'`), `src/contexts/GameStateContext.tsx` (load).
**Régua:** `src/utils/refugio/convite.test.ts`, `src/components/filaDeAvisos.contract.test.ts`.

### `src/utils/birthDate.ts`
**Dono de:** data de nascimento digitada ↔ ISO salvo: PT `DD/MM/AAAA`, EN `MM/DD/YYYY`.
- `function maskBirthDate(raw: string): string`
- `function parseBirthDate(text: string, language: Language, now?: Date): string`
- `function formatBirthDate(iso: string, language: Language): string`
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function maskBirthDate(raw: string): string` — função. Máscara: só dígitos, as barras entram sozinhas (2/2/4 nos dois idiomas).
- `function parseBirthDate(text: string, language: Language, now: Date = new Date()): string` — função. Texto completo → ISO; '''' se incompleto, inexistente (31/02) ou com ano fora de 1900..hoje.
- `function formatBirthDate(iso: string, language: Language): string` — função. ISO salvo → texto do idioma.

### `src/utils/loginDiag.ts`
**Dono de:** Diagnóstico visível do login (coleta apenas; a linha na tela saiu em 25/11/2026): versão, plataforma, resultado da restauração, HTTP do GET /api/save e 6 chars do saveId. Sem e-mail, token nem conteúdo do save.
**Exports:**
- `ResultadoRestauracao` (type) — `restaurada | sem-save | indeterminado | storage | nao-chamada`.
- `function registrarStatusDaNuvem(status: number): void` — guarda o status do último `lerNuvem` (0 = falha de rede).
- `function registrarRestauracao(r: ResultadoRestauracao, saveId?: string): void` — guarda o resultado e os 6 primeiros chars do saveId.
- `function assinarDiagnostico(f: () => void): () => void` — ouvinte de mudança; devolve o cancelamento.
- `function textoDiagnosticoLogin(): string` — texto único da linha.
**Chamado por:** `src/components/SoulmonOnboarding.tsx`, `src/utils/cloudSave.ts`
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function registrarStatusDaNuvem(status: number): void { estado.status = status; avisar(); }` — função. Status HTTP do último GET /api/save (0 = falha de rede/exceção; null = ainda não houve).
- `function registrarRestauracao(r: ResultadoRestauracao, saveId?: string): void` — função; guarda o resultado da restauração do save no estado do diagnóstico (e os 6 primeiros caracteres do `saveId`, se vier) e avisa os ouvintes.
- `function assinarDiagnostico(f: () => void): () => void` — função; registra um ouvinte do diagnóstico e devolve a função que o remove.
- `function textoDiagnosticoLogin(): string` — função; devolve a linha `v<versão> | <apk|web> | rest=<resultado> | http=<status ou -> | id=<6 chars>` que o jogador copia ao pedir ajuda de login.

### `src/utils/lotIcons.ts`
**Dono de:** o ícone de cada prédio na pílula do mapa (03/11/2026, dono: a placa de madeira saiu; ficou pílula escura com ícone + nome). Só nomes do subset do `Icon`.
**Exports:** `LOT_ICON` (`area:lote` → nome do ícone) · `lotIconName(areaId, lotId)` (fallback `home`).
**Quem chama:** `components/nav/AreaScene.tsx`.
### `src/utils/resultEssences.ts`
**Dono de:** as essências na tela de resultado (04/11/2026, dono): junta os drops da partida por id e os entrega como linhas `kind: 'essence'` do livro "Ganhou" do `ResultScreen`. Puro; não credita nada (quem credita é `applyEssences`).
**Exports:** `tallyEssences(drops)` · `essenceLedgerRows(drops)` · `essenceIconSrc(id)` · `essenceName` (reexport).
**Quem chama:** `ArenaGame.tsx`, `Match3Game.tsx`, `DungeonGame.tsx`, `TournamentPage.tsx`, `guild/FeiraEventoSheet.tsx`, `games/ResultScreen.tsx`.
**Régua:** `src/utils/resultEssences.test.ts`.
### `src/utils/evoFeed.ts`
**Dono de:** a faixa de evoluções no cliente (04/11/2026, dono): monta a frase "<jogador> acabou de evoluir <criatura> para o nível <forma> através da <alinhamento>" (PT/EN), sanea o feed do servidor e mantém a fila sem repetir. Puro.
**Exports:** `EvoEvent` · `parseEvoStage` · `isEvoStep` · `sanitizeEvoEvents` · `evoKey` · `evoText` · `enqueueEvo`.
**Quem chama:** `components/EvoBanner.tsx`.
**Régua:** `src/utils/evoFeed.test.ts`.
### `src/utils/lotIndicators.ts`
**Dono de:** os indicadores "há o que gastar" sobre os prédios do mapa (04/11/2026, dono): Soulsmith com aprimoramento possível (`forgeReadySlots`) e Santuário do Vínculo com pontos de talento livres (`talentPointsFree`). Puro, só lê o save.
**Exports:** `LotIndicatorId` · `forgeReadySlots(gs)` · `talentPointsFree(gs)` · `lotIndicators(gs)`.
**Quem chama:** `nav/AreaView.tsx`, `ForgeCard.tsx`, `TalentTreeEntry.tsx`.
**Régua:** `src/utils/lotIndicators.test.ts`.
### `src/utils/lotMarks.ts`
**Dono de:** as marcas sobre os prédios do mapa (04/11/2026, dono): `lotMissionMarks` leva o "!"/"?" a TODO prédio com missão (Passeio, Torneio pela semana, Conquistas, missões do dia por prédio, Caderno; "?" vence "!") e `lotCoins` liga a MOEDA de recurso (raio da energia amarelo) nos prédios com recurso disponível agora. Puro, `nowMs` por parâmetro.
**Exports:** `DAILY_EVENT_BUILDING` · `lotMissionMarks(input)` · `LotCoinId` · `LOT_COIN_RULES` (lista tipada; hoje só o Refúgio: energia do dia não tomada e energia abaixo do máximo) · `lotCoins(state, nowMs)`.
**Quem chama:** `App.tsx` (props `buildingMarks`/`buildingCoins` do `AreaView`).
**Régua:** `src/utils/lotMarks.test.ts`, `src/components/nav/AreaView.marcasAcima.render.test.tsx`.
### `src/utils/resultExtras.ts`
**Dono de:** os extras da tela de resultado (03/11/2026, dono): a barra de Bits do dia (só com o teto em 100%) e a linha da missão do dia do jogo que acabou. Puro; o `App` monta e entrega pelo contexto.
**Exports:** `buildResultExtras(state, day, bondLevel, isPt)` · tipos `ResultExtras`, `ResultMission`.
**Quem chama:** `App.tsx` (Provider); lê `components/games/ResultScreen.tsx`.
### `src/utils/coliseuScenes.ts`
**Dono de:** o coliseu EXCLUSIVO do Torneio por faixa (03/11/2026, dono). Faixa sem arte cai na maior abaixo que tem; Mestre/Grão-Mestre usam o Diamante.
**Exports:** `coliseuSceneFor(tierId)` · `coliseuTierOf(tierId)` · `COLISEU_TIERS`.
**Quem chama:** `components/TournamentPage.tsx` (prop `scene` do `DuelScreen`).
### `src/utils/refugio/energia.ts`
**Dono de:** a energia do Refúgio (02/11/2026, pedido do dono): concluir UMA atividade (respiração inteira ou 30 bolhas calmas) devolve metade da energia máxima, 1× por dia do jogador somando as duas. Sem número nem aviso na tela.
**Exports:** `REFUGIO_ENERGY_FRACTION` (0,5) · `REFUGIO_BUBBLES_TO_COMPLETE` (30) · `sanitizeRefugioEnergyDay` (leitura tolerante de `refugioEnergyDay`) · `refugioEnergyTaken` · `grantRefugioEnergy` (puro, idempotente; passa por `setEnergy`, que limita ao máximo).
**Chamado por:** `src/App.tsx` (`onRefugioComplete`), `src/contexts/GameStateContext.tsx`, `src/components/mente/BolhasGame.tsx`. **Régua:** `src/utils/refugio/energia.test.ts`.

### `src/utils/refugio/respiracao.ts`
**Dono de:** Respirar com o Soulmon (Refúgio, 30/09/2026): os ritmos (calma 4-0-6, quadrada 4-4-4-4), as durações de 1 a 3 min arredondadas para ciclos inteiros e a fase de um instante. Não mede nada e não tem pagamento.
**Exports:** tipos `BreathPhase`, `BreathPattern`; `BREATH_PATTERNS`, `BREATH_DURATIONS_MIN`; `cycleMs`, `phaseAt`, `fillLevel`, `sessionMs`.
**Chamado por:** `src/components/refugio/RespiracaoGame.tsx`.
**Régua:** `src/utils/refugio/respiracao.test.ts`, `src/components/mente/revisaoRespiracao.render.test.tsx`.

### `src/utils/refugio/chama.ts`
**Dono de:** Chama (trataka, 04/11/2026): o roteiro da sessão de 3/5/10 min (chegada 20 s, ciclos de olhar 60 s + olhos fechados 40 s, repouso, fecho 10 s; a sobra de tempo vai para o repouso), a fase de um instante, a visibilidade da chama, os textos PT/EN e a regra do prêmio fixo 1×/dia só ao concluir.
**Exports:** tipos `ChamaFase`, `ChamaSegmento`, `ChamaMomento`; `CHAMA_DURACOES_MIN`, `CHAMA_DURACAO_PADRAO`, `CHAMA_BITS`, constantes de fase; `ciclosPara`, `roteiro`, `sessaoMs`, `faseEm`, `chamaVisivel`, `premioDevido`, `diaLocal`, `textoFase`.
**Chamado por:** `src/components/refugio/ChamaGame.tsx`.
**Régua:** `src/utils/refugio/chama.test.ts`, `src/components/refugio/chama.render.test.tsx`.

### `src/utils/refugio/sinoChama.ts`
**Dono de:** o sino suave sintetizado e a vibração curta das trocas de fase da Chama; respeita `isMuted` e `isVibrateOn`.
**Exports:** `tocarSinoChama`.
**Chamado por:** `src/components/refugio/ChamaGame.tsx`.

### `src/utils/supportLine.ts`
**Dono de:** os números e o link de apoio que o app mostra (CVV 188; 988; 116 123; findahelpline.com; `tel:188`) — um dono só desde 30/09/2026, porque duas cópias divergem e número errado em tela de crise pune quem pediu ajuda.
**Exports:** `HELPLINE_DIRECTORY_URL`, `HELPLINE_TEL_BR`, `helplineDirectoryLabel(isPt)`, `helplineNumbers(isPt)`, `notProfessionalHelp(isPt)`.
**Chamado por:** `src/components/ChatBox.tsx`, `src/components/refugio/SupportNote.tsx`.
**Régua:** `src/utils/supportLine.test.ts`.

### `src/utils/termsNotice.ts` (novo em 21/09/2026, decisão #24)
**Dono de:** a regra do aviso de termos atualizados — função PURA que decide se o save merece o BANNER (nunca modal, nunca re-aceite).
**Exports (desde `592e2c14`, `00-skeptic-r2` #6: `qualDocMudou` com versão gravada ILEGÍVEL — fora de `VERSAO_RE` — devolve `'both'`, nunca uma comparação de string torta):** `precisaAvisarTermos(consent, termsVersion, privacyVersion, avisoVisto?)` — verdadeiro quando há `ConsentRecord` com versão anterior à atual e o aviso dessa versão ainda não foi visto; save sem registro nunca vê banner. `marcaAvisoTermos(termsVersion, privacyVersion)` — o valor gravado em `STORAGE_KEYS.TERMS_NOTICE_SEEN`. `DocMudado = 'terms' | 'privacy' | 'both'` e `qualDocMudou(consent, termsVersion, privacyVersion)` (desde `a6c1cd8a`, QA Rodada 1 A1–A7) — QUAL documento é mais novo que o aceito, para o banner titular e linkar só o que mudou; só faz sentido quando `precisaAvisarTermos` é verdadeiro, e se nenhum for anterior devolve `'both'` (o genérico, nunca um título afirmando mudança que não houve).
**Chamado por:** `src/App.tsx` (item `termos`, último da fila de avisos) e `src/components/TermsUpdateBanner.tsx` (`qualDocMudou` → prop `changed`).
**Régua:** `src/utils/termsNotice.test.ts` + `termsNotice.qa.test.ts` (desde `a6c1cd8a`).

### `src/utils/consent.ts`
**Dono de:** Idade mínima e versão dos termos/privacidade — o registro de consentimento gravado no save.
**Exports:**
- `isConsentCurrent(c)` — o aceite das DUAS versões atuais (termos e privacidade) dispensa a tela de termos; quem aceitou versão ANTIGA, ou de formato desconhecido, volta a ver (A3, 02/10/2026). Desde 04/11/2026 a comparação é `versionCovers(aceita, atual)` (interna): datas `AAAA-MM-DD` comparam por ordem e aceite de versão IGUAL OU MAIS NOVA vale (antes era `===`, que tratava um app/servidor revertido como aceite vencido); formato desconhecido (`'desconhecida'`, vazio) nunca cobre.
- `MIN_AGE_YEARS` — Idade mínima do Soulmon (D-06).
- `TERMS_VERSION` — Versão dos documentos aceitos. Formato de data (AAAA-MM-DD) porque é o mesmo carimbo que aparece no "Última atualização" dos HTMLs — quem lê o save consegue achar o texto exato que foi aceito. Hoje `'2026-12-02'` (§4b: Soulmon Membership, 3 planos); ⚰️ `'2026-10-26'` (Termos §5: "Gerar de novo" a aparência é um sorteio PAGO, REGISTRO §34b); ⚰️ `'2026-10-11'` (§4b assinatura cosmética), ⚰️ `'2026-09-30'` (§8 "as Travessias são opcionais", MIS-15) e ⚰️ `'2026-09-22'` até então.
- `PRIVACY_VERSION` — hoje `'2026-12-02'` (§6b: Soulmon Membership, estado da assinatura e pacotes entregues); ⚰️ `'2026-12-01'` (§6d: código irreversível, HMAC do e-mail, guardado após a exclusão para o rookie grátis valer 1x); ⚰️ `'2026-11-09'` (§2/§6: passos pelo Health Connect — `READ_STEPS`, só o total do dia, só com opt-in; texto publicado ANTES do recurso chegar ao app, para o formulário de permissões do Google; REGISTRO §253); ⚰️ `'2026-11-04'` (faixa de evoluções, feedback), `'2026-10-30'`, `'2026-10-28'`, `'2026-10-26'`, `'2026-10-20'`, … (a lista completa vive no comentário da constante). Valia `'2026-09-22'` (as duas constantes tinham esse valor desde `a6c1cd8a` — mudança material: a política passou a declarar os envios de texto ao Groq que o código já fazia, `customKeywords`/humor/nome da tarefa em Decompor/`soulGoal` pré-preenchido; ⚰️ `'2026-09-21'` valeu um dia; ⚰️ `'2026-08-25'` até `f9faf7a7`). Régua: `consent.versoes.contract.test.ts` compara com o carimbo dos HTMLs de `public/`.
- `ConsentRecord` (interface) — campos: `acceptedAt`, `termsVersion`, `privacyVersion`.
- `function buildConsentRecord(now: Date = new Date()): ConsentRecord` — O registro a gravar no save quando a pessoa marca a caixa.
- `function ageOn(birthDate: string, now: Date = new Date()): number | null` — Idade em anos completos na data `now`. `birthDate` no formato AAAA-MM-DD (o mesmo que o onboarding já monta). Data inválida devolve `null` — quem chama decide, e "não sei a idade" nunca vira "é menor".
- `function isAdult(birthDate: string, now: Date = new Date()): boolean` — ≥18 anos completos. Data ilegível NÃO é considerada maior de idade.
- `function isAgeBlocked(birthDate: string | undefined | null, now: Date = new Date()): boolean` — A pergunta que o onboarding faz ao avançar do passo da data: **esta data bloqueia?** Só bloqueia data legível de menor de 18. Sem data (save antigo, campo vazio) o fluxo segue — é a trava que impede barrar quem já joga.
- `function normalizeConsent(raw: unknown): ConsentRecord | undefined` — Normalização de load (`?? padrão` SEMPRE — CLAUDE.md): save antigo não tem o campo e volta `undefined`, sem lançar e sem inventar consentimento.
**Chamado por:** `src/components/SoulmonOnboarding.tsx`, `src/contexts/GameStateContext.tsx`, `src/utils/gateDraft.ts`, `src/utils/oracleDraft.ts`
**Régua:** `consent.test.ts`
**Regra de negócio:** Idade mínima e versão de termos aceitos, gravados no save. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/taskUncomplete.ts`
**Dono de:** DESMARCAR uma tarefa já concluída (segurar na Home → "Desmarcar", dono 04/11/2026) estornando exatamente o que a conclusão rendeu, pelo recibo gravado em `CompletedTask.receipt`.
**Exports:**
- `TaskCompletionReceipt` (tipo) — comida (comum + alívio), premium e o dia/semana do teto dela, XP de Vínculo, dia do jogador, missão `haunted-done`, id da próxima ocorrência e a tarefa como estava.
- `UncompleteState` / `UncompleteBlock` (tipos) — a fatia do save lida/escrita; os motivos de recusa `not-found`/`legacy`/`old`/`used`/`claimed`.
- `function uncompleteBlock(state, id, completedAt, now?)` — por que NÃO dá para desmarcar (ou `null`).
- `function uncompleteTask(state, id, completedAt, now?)` — desmarca e estorna (comida, premium + tetos, `totalXP`, missão, `activityStats`, histórico; a tarefa volta, a próxima ocorrência sai). Bloqueado = devolve o MESMO objeto. Pura, roda no updater.
- `function uncompleteBlockText(b, isPt)` — o texto curto da opção desabilitada.
**Chamado por:** `src/App.tsx` (recibo no `handleToggleTask`, `handleUncompleteTask`, menu do segurar).
**Régua:** `src/utils/taskUncomplete.test.ts` (estorno, bloqueios, sem farm).
**Avisos do arquivo:**
- ⚠️ Nunca estorna pela metade: comida já usada, missão já resgatada, outro dia ou entrada sem recibo (anterior a esta versão) → recusa.
- ⚠️ Campo novo concedido pela conclusão de tarefa entra no RECIBO e no estorno, senão desmarcar/marcar vira farm.

### `src/utils/habitCompletionPay.ts`
**Dono de:** o PAGAMENTO da conclusão de HÁBITO (sem etapas), uma regra só para o toque na Home e para o `habit_done` do widget grande da Home (adendo ao REGISTRO §478, 18/11/2026). Footgun 9.
**Exports:**
- `function withHabitCompletion(prev, activityId, category, todayKey, bondDayKey)` — constância do mesmo dia (`completeHabit`, idempotente por dayKey), bônus de atributo por maturidade, Vínculo da conclusão e do marco 7/21/66. Saiu do `App.tsx` (o fechamento por etapas também usa).
- `function applyHabitCompletion(prevRaw, activityId, now, today?)` — o updater do toque: `settlePendingRollover` primeiro, marca de hoje, estatística, comida da categoria, `activityLog`, `withHabitCompletion`. Já feito hoje ou inexistente = MESMA referência.
- `ACTIVITY_LOG_CAP` (90).
**Chamado por:** `src/App.tsx` (`handleToggleActivityCompletion`, fechamento por etapas), `src/utils/widgetEvents.ts` (`habit_done`).
**Régua:** `src/utils/habitCompletionPay.test.ts` (paridade contra a cópia literal do updater anterior: comum, marco de 7, estatística prévia, feito ontem; fila: já feito no app, eid repetido, check de ontem, inexistente, com etapas, mesmo id de tarefa; ordem da lista); `src/utils/dailyReset.janelaMeiaNoite.test.ts` (a virada antes da escrita).
**Avisos do arquivo:**
- ⚠️ Hábito com ETAPAS fecha pelas etapas na Home; o widget o mostra sem check (`lock`) e a drenagem o ignora.
- ⚠️ Efeitos (marco/cerimônia, selo dos passos, som, Desfazer) ficam no App.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function valorDoCheck(prev: GameState, activityId: string, todayKey: string): number | undefined` — função. O valor feito que o check grava (SPEC-v5 §3b): a meta do nível (min, qtd) ou, em passos com permissão e leitura, o contador de hoje (vale também para o auto-check de 'tarefaLink').
- `function applyHabitCompletion<S extends GameState>(prevRaw: S, activityId: string, now: Date, today: string = now.toDateString())…` — função. O toque no check do hábito, de uma vez.

### `src/utils/taskCompletionPay.ts`
**Dono de:** o PAGAMENTO da conclusão de tarefa avulsa, uma regra só para o toque na Home e para o check do widget grande da Home (decisão do dono, 18/11/2026). Footgun 9: a regra mora aqui, nunca copiada.
**Exports:**
- `function markTaskChecked(state, taskId)` — o check: a tarefa fica `completed: true` e continua na lista até o acerto.
- `function grantReliefFood(state, category)` — bônus de alívio da tarefa ASSOMBRADA: +1 comida da categoria (`emoji` para a animação).
- `function countHauntedMission(state, now)` — missão semanal `haunted-done` (o mesmo que `contarMissao('haunted-done')`, sem evento diário).
- `function settleTaskCompletion(prev, task, relief, now)` — o acerto: `completeTask` (sai da lista, histórico, comida, premium) + XP de Vínculo pelo peso de esforço (`effortOf`) + recibo do "Desmarcar" (`TaskCompletionReceipt`). `paid: false` = nada a pagar (mesma referência).
- `function applyTaskCompletion(state, taskId, now)` — o toque inteiro de uma vez (missão, check, alívio, acerto): é o que a drenagem da fila do widget usa. Tarefa ausente ou já marcada = no-op.
**Chamado por:** `src/App.tsx` (`handleToggleTask`: as quatro primeiras, em dois tempos — clique e acerto 3 s depois).
**Régua:** `src/utils/taskCompletionPay.test.ts` (paridade contra a cópia literal do `handleToggleTask` anterior: comum, assombrada, premium, repetição, esforço; idempotência; contrato no App.tsx); `src/utils/weeklyMissions.fiacao.test.ts` (o gatilho de `haunted-done`).
**Avisos do arquivo:**
- ⚠️ Puras: rodam dentro do updater (footgun 6). Som, toast, fala, refeição e gesto do 1º dia continuam no App.
- ⚠️ Campo novo concedido pela conclusão entra no recibo (ver `taskUncomplete.ts`).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function markTaskChecked<S extends GameState>(state: S, taskId: string): S` — função. O check: a tarefa fica marcada e continua na lista até o acerto.
- `function grantReliefFood<S extends GameState>(state: S, category: Task['category']): { state: S; emoji: string | null }` — função. Bônus de alívio: +1 comida da categoria.
- `function countHauntedMission<S extends GameState>(state: S, now: Date): S` — função. Missão semanal 'haunted-done' (o mesmo que 'contarMissao('haunted-done')': não tem evento diário).
- `interface SettleResult<S>` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `function settleTaskCompletion<S extends GameState>(prev: S, task: Task, relief: boolean, now: Date): SettleResult<S>` — função. O acerto da conclusão: 'completeTask' + XP de Vínculo + recibo.
- `interface ApplyResult<S> extends SettleResult<S>` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `function applyTaskCompletion<S extends GameState>(state: S, taskId: string, now: Date): ApplyResult<S>` — função. Toque completo, de uma vez: a mesma sequência do 'handleToggleTask' sem a espera de 3 s.

### `src/utils/completionUndo.ts`
**Dono de:** A janela de 5 s para DESFAZER uma conclusão de hábito (decisão do dono #57, 22/09/2026) — o que a reversão devolve, e nada mais.
**Exports:**
- `CAMPOS_DA_CONCLUSAO` (const) — Os campos que UMA conclusão de hábito escreve (ritmo, comida, atributos, `activityLog`/`activityStats`, `totalXP`/`bondDaily`). Campo novo na conclusão entra AQUI, senão o desfazer fica pela metade em silêncio.
- `CampoDaConclusao` / `CompletionSnapshot` (tipos) — a foto, opaca de propósito: quem guarda não precisa saber o que tem dentro.
- `UNDO_WINDOW_MS` (const, 5000) — a duração do toast É o limite da reversão; duas durações dariam um botão que some antes de expirar ou que expira antes de sumir.
- `function snapshotCompletion(state: object): CompletionSnapshot` — Fotografa o estado ANTES da conclusão. Chamado FORA do updater (o updater roda 2× no StrictMode).
- `function undoCompletion<T extends object>(prev: T, snap: CompletionSnapshot): T` — Devolve o estado ao que era. Puro e idempotente; roda dentro do updater, sobre o `prev`.
**Chamado por:** `src/App.tsx` (`ofereceDesfazer`, os dois handlers de conclusão), `src/utils/regrasDeJogo.qaRodada2.test.ts`
**Régua:** `regrasDeJogo.qaRodada2.test.ts` (bloco `#57`)
**Avisos do arquivo:**
- ⚠️ É SNAPSHOT, não "aplicar o inverso": escrever o inverso de cada campo seria uma segunda regra de conclusão, e regra copiada diverge em silêncio (footgun 9).
- ⚠️ Passada a janela, a conclusão volta a ser imutável — `handleToggleActivityCompletion` continua recusando desmarcar.
**Regra de negócio:** Marcar um hábito abre 5 s de "Desfazer" que reverte comida, XP, Vínculo e constância; depois disso é imutável. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/currencies.ts`
**Dono de:** Modelo das três moedas (Bits/Emblemas — rótulo exibido **Honra**/Honor desde 30/09/2026, decisão do dono, `REGISTRO-DE-DECISOES.md` §17 — /Créditos): cor, estilo visual e taxa de troca — nunca se misturam.
**Sincronização 09/11/2026:** `minigameBitsGranted(already, amount)` — quanto de um pedido de `amount` Bits o teto do dia REALMENTE credita, dado o que já foi creditado hoje: regra única, usada por `creditMinigameBits` (para creditar) e pelo funil do `App.tsx` (para a tela de resultado mostrar o valor creditado).
**Exports:**
- `CurrencyId` (type) — `'bits' | 'emblems' | 'credits'`
- `CurrencyMeta` (interface) — campos: `id`, `field`, `name`, `origin`.
- `CURRENCIES` — tabela/dado de configuração (ver código; 17+ linhas). O `name` da moeda `emblems` é `{ pt: 'Honra', en: 'Honor' }` desde 30/09/2026; o id `emblems`, o campo `emblems` do save e todo identificador continuam `emblems` (só o rótulo mudou).
- `bitsStyle` — Bits: calculadora, tinta primária. Existe um par histórico (`bitsStyle` retrô / `bitsStyleLight` claro) porque a cor era escolhida à mão por tema.
- `bitsStyleLight` — @see bitsStyle — mesmo estilo; o token já resolve o tema.
- `EMBLEM_COLOR` — Emblemas: dourado, com serifa — cara de medalha, não de dígito.
- `emblemStyle` — `{ fontFamily: 'var(--sm2-font-serif)', color: EMBLEM_COLOR, fontWeight: 700, letterSpacing: '0.5px', fontVariantNumeric: 'tabular-nums', }`
- `CREDIT_COLOR` — Créditos: roxo do sistema, sempre acompanhados do ícone Gem.
- `BITS_PACKS` — Os três pacotes de Bits do Cambista pagos em Créditos (§373): 200/200, 500/460, 1.000/800. Só nesta direção: a troca inversa (Bits → Créditos) NÃO existe de propósito. Espelho que vale: `functions/api/_bitsPacks.js`.
- `BITS_PACK_DAILY_CAP` — 1.000 Bits por dia do jogador (§386) em pacotes, contados no servidor.
- `bitsPackById`, `bitsPackDiscountPct` — busca por id e desconto derivado contra o pacote de 200.
- ⚰️ `CREDIT_TO_BITS` (10) e `BITS_EXCHANGE` (1/2/4 Créditos) saíram em §373.
- `EMBLEMS_PER_WIN` — Recompensa em Emblemas por partida de torneio.
- `EMBLEMS_PER_LOSS` — tabela/dado de configuração (ver código; 2+ linhas).
- `MINIGAME_BITS_PER_DAY` (const, **180** desde 24/11/2026, era 150) — **novo em `cf6315e1`** (decisão do dono #61/#63, 22/09/2026). Quantos Bits os MINIJOGOS podem render num dia do jogador. A outra metade é `BITS_PER_COMPLETE_DAY` (`dailyReset.ts`, 100).
- `MinigameBitsCharge` (interface) — o ledger `{ day, earned }`, no SAVE e nunca no `localStorage`: mesmo argumento do `careCaps`/`poopDrainCharge`/`glitchtamaUse`. `day` é o **dia do jogador**.
- `MinigameBitsState` (interface) — a fatia do `GameState` que o crédito lê e escreve (`gamePoints`, `minigameBits`).
- `function minigameBitsToday(state: MinigameBitsState, dayKey: string): number` — Quanto já foi creditado HOJE. Dia diferente = zero; o registro antigo é ignorado, não apagado, o que torna a leitura idempotente sob a virada.
- `function remainingMinigameBits(state: MinigameBitsState, dayKey: string): number` — Quanto o minijogo ainda PODE render hoje.
- `function creditMinigameBits<T extends MinigameBitsState>(prev: T, amount: number, dayKey: string): T` — Credita respeitando o teto. Pura, feita para rodar DENTRO de um updater, gravando o ledger no MESMO retorno que soma os Bits — a masmorra credita várias vezes por run no mesmo lote do React, e um teto lido de fora passaria duas vezes (família de bug do X-6). Devolve o MESMO objeto quando nada muda.
**Chamado por:** `src/App.tsx`, `src/components/AccountSection.tsx`, `src/components/CreditsModal.tsx`, `src/components/TournamentPage.tsx`, `src/components/mercado/MercadoSheets.tsx`, `src/components/mercado/ShopShelf.tsx`, `src/components/nav/MapPage.tsx`, `src/components/play/PlaySheets.tsx`, `src/utils/mercadoCatalog.ts` (`grep -rl "currencies'" src`, 24/09/2026; ⚰️ `ActivitiesPage.tsx` e `ShopModal.tsx` apagados na minimal-ui F5)
**Régua:** `currencies.test.ts`, `regrasDeJogo.qaRodada2.test.ts` (bloco `#61/#63`)
**Avisos do arquivo:**
- ⚠️ **Por que o teto é em BITS/dia e não em RUNS/dia**, embora a pergunta do dono dissesse "teto de runs": o perfil medido já fazia exatamente 1 run/dia — o que o fazia juntar 34 566 Bits em 90 dias era o VALOR da run (327 → 417). Em runs/dia o teto seria letra morta; só em Bits/dia ele morde. Está escrito no arquivo para ninguém remedir.
- ⚠️ Os Bits do **dia completo** não passam por `creditMinigameBits` — são de `dailyReset.ts`, e o teto deles é o calendário.
**Regra de negócio:** As três moedas (Bits/Emblemas/Créditos) nunca se misturam visualmente. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function diamondsText(n: number): string` — função. "1 Diamante" / "150 Diamantes" no idioma ativo (plural por 'Intl.PluralRules'; ru tem one/few/many).

### `src/utils/dailyReset.ts`
**Dono de:** A VIRADA DO DIA: cálculo de HP perdido, meta do dia, degeneração e redenção — a função pura que o hook de reset chama.
**Exports:**
- `habitWeightOf(activity)` — peso de UM hábito na meta ponderada: 0 para item `optInOnly` do catálogo (protocolo de TCC, nunca custa coração), `HABIT_WEIGHT` (1) para o resto · `deveCelebrarDiaCompleto({ antes, agora, ultimoDia, hoje })` — a celebração do dia completo toca UMA vez, na transição falso→verdadeiro dentro da sessão (abrir o app com o dia já completo não celebra).
- `GameState` (interface) — campos: `activities`, `tasks`, `healthPoints`, `maxHealthPoints`, `perfectDays`, `totalXP`, `powerPoints`, `harmonyPoints`, `benevolencePoints`, `evolutionStage`, `unlockedEvolutions`, `degeneratedByHP`, `currentBranch`, `lastDayWasPerfect`.
- `function getNextEvolution( currentStage: string, branch: Attr, unlockedEvolutions: string[]): string` — A forma-destino da evolução manual: nível seguinte no `branch` dado; do mega só vai ao Ultra com as três megas em `unlockedEvolutions` (REGISTRO §461; o quarto parâmetro de pontos foi removido).
- `function getPreviousForm(currentStage: string, branch: Attr = 'harmony'): string` — A forma anterior na escada, pelo nível atual e pelo branch.
- `MAX_HEARTS_LOST_PER_DAY` — Teto de corações perdidos por virada de dia. A perda continua PROPORCIONAL ao que não foi cumprido; isto só impede que um único dia zerado leve o pet de cheio a degenerado de uma vez. Um dia ruim é um sinal, não uma sentença.
- `ABSENCE_FORGIVENESS_DAYS` — A partir de quantos dias sem abrir o app a virada para de cobrar HP. Quem volta depois de sumir encontra o pet com saudade, não uma fatura.
- `WEEKLY_RELIEF_HEARTS` — Meio coração de volta na virada de domingo→segunda: o teto do estrago é 7 dias.
- `REST_DAYS_PER_WEEK` — P2 — UM DIA DE FOLGA POR SEMANA, GRÁTIS E AUTOMÁTICO. Modelo: o Inn do Habitica (não punir) + o congelamento do Duolingo (já está no bolso) + o Pokémon Sleep (você não ganha, mas nunca perde) — que é o produto do benchmark com a menor queda no ano 3.
- `function restWeekKeyFor(d: Date): string` — A semana à qual a folga pertence, ancorada na SEGUNDA — a mesma virada do `WEEKLY_RELIEF_HEARTS`. Ter duas semanas diferentes no mesmo arquivo faria o jogador ganhar fôlego num dia e folga noutro, sem nada que explicasse.
- `NEW_SAVE_GRACE_DAYS` — Carência de HP nas primeiras viradas de vida do save. É o MESMO mecanismo de `ABSENCE_FORGIVENESS_DAYS`, apontado para o começo em vez do retorno. Cenário medido: usuário novo cadastra 3 hábitos no tutorial e faz 1 no dia 1.
- `RETURN_GRACE_DAYS` — Rampa de HP DEPOIS de um retorno — quantas viradas seguintes à virada do retorno ainda não cobram. `ABSENCE_FORGIVENESS_DAYS` perdoava só a virada em que a ausência foi detectada: no dia seguinte `wasAway` já é `false` e a cobrança volta inteira.
- `DEGENERATION_PERFECT_DAYS_COST` — Quantos dias perfeitos custa uma degeneração REAL (queda de estágio). O piso continua sendo `floor(required/2)` do estágio novo, então quem tinha pouco não fica negativo.
- `function degeneratedPerfectDays( previousPerfectDays: number, newStageLevel: EvolutionStage): number` — OS DIAS PERFEITOS DEPOIS DE UMA QUEDA DE ESTÁGIO — dono único da regra. Existem DOIS caminhos que degeneram: o automático (HP 0 na virada, logo abaixo em `computeDailyReset`) e o MANUAL (o botão da página de Evolução, `handleDegenerate` no App).
- `function podeEvoluirDepoisDaQueda(state: { degeneratedByHP?: boolean }): boolean` — **novo em `cf6315e1`** (decisão do dono #59). A trava da QUEDA: não evoluir enquanto `degeneratedByHP` estiver de pé **é**, literalmente, "exigir uma virada completa depois da queda", porque a virada seguinte o reescreve como `false`. Sem constante nova e sem carimbo novo no save (linha vermelha #20). Mora aqui porque tem TRÊS chamadores (`handleEvolve`, o `canEvolve` que acende o botão e o efeito que abre a cerimônia) e eles já divergiram uma vez.
- `BITS_PER_COMPLETE_DAY` (const, **100**) — **novo em `cf6315e1`** (decisão do dono #61/#63). A única fonte de Bits que não é minijogo, creditada pela virada em `gamePoints` quando `dayWasPerfect`. O número saiu da simulação: 89 dias completos em 90 × 100 = 8 900 = o catálogo inteiro da loja. O teto do outro lado é `MINIGAME_BITS_PER_DAY` (`currencies.ts`).
- `function daysSinceLastReset(lastResetDate: string | undefined, now: Date): number` — Quantos dias se passaram desde a última virada. 1 = virada normal de ontem.
- `function applyRedemption<T extends { degeneratedByHP?: boolean; redeemed?: boolean }>( prev: T, evoluiu: boolean): T` — WP4.19 — A ROTA DE REDENÇÃO. Quem chega a HP 0 cai um estágio (`degeneratedByHP`), e até aqui essa queda não tinha VOLTA narrada: subir de novo era só subir, e o save carregava a marca da queda sem carregar a da recuperação.
- `function looksLikeVeteranSave(state: Record<string, any>): boolean` — Sinais de que este save JÁ VIVEU — qualquer um basta para não ser novo.
- `function saveDaysLived(state: Record<string, any>): number` — Quantas viradas este save já viveu ANTES da que está sendo calculada.
- `function completeDayReached(p: { registered; goal; done; energy }): boolean` — **novo na minimal-ui F2.** O DIA COMPLETO numa função só: `registered > 0 && done >= goal && energy >= goal` (a mesma meta nos dois eixos). `computeDailyReset` a chama sobre o dia que terminou (`dayWasPerfect`) e a Home a chama para o selo "Dia completo" do dia corrente — duas cópias divergiriam (⚰️ o `isDayPerfect` que dormia no `useProgressTracking`).
- `DailyGoalState` (interface) — Fatia do estado que a meta do dia lê.
- `function activitiesForWeekDay<A extends { id?: string; weekDays?: number[]; schedule?: Schedule }>( state: { evolutionStage: string; activities: A[]; habitRhythms?: Record<string, HabitRhythm> }, weekDay: number, dayKey?: string): A[]` — Atividades que valem PARA ESTE dia (0 = domingo). ANTES: um hábito de recorrência flexível (`timesPerWeek`, `everyNDays`) era elegível TODO dia, porque `weekDaysForSchedule` devolve `[0..6]` para eles. Só que o laço de ritmo da virada julgava a falta por `isDueOn`.
- `function tasksCompletedOn( state: { completedTasks?: Array<{ completedAt?: string; effort?: unknown }> }, dayKey: string): number` — Tarefas avulsas CONCLUÍDAS num dia (`dayKey` = `new Date().toDateString()`). Existe porque `completeTask` (utils/careRules.ts) **remove** a tarefa de `tasks` e a move para `completedTasks`.
- `function registeredForDay(state: DailyGoalState, weekDay: number, dayKey?: string): number` — O PESO cadastrado PARA ESTE dia: atividades do dia + tarefas ativas ainda na lista + tarefas do dia que já saíram da lista por terem sido feitas.
- `function dailyGoalFor(state: DailyGoalState, weekDay: number, dayKey?: string): number` — Meta do dia = `min(cadastradas no dia, requisito do estágio)`.
- `HEART_GOAL_RATIO` — P1 — A META QUE PROTEGE O CORAÇÃO É MENOR QUE A META DO DIA COMPLETO. O Habitica separa **Dailies** (obrigatório, machuca) de **Habits** (bônus, não machuca).
- `function heartGoalFor(state: DailyGoalState, weekDay: number, dayKey?: string): number` — Meta de CORAÇÃO do dia — a que a perda de HP cobra. Dono único da fórmula: `computeDailyReset` e `tasksToAvoidHeartLoss` chamam esta função, e nenhum dos dois recalcula 0,6 na mão (footgun 9).
- `function heartGoalFromDailyGoal(dailyGoal: number): number` — A conversão pura, para quem JÁ tem a meta do dia em mãos e não pode pagar uma segunda varredura das atividades (é o caso do `computeDailyReset`). `0` continua `0`: sem nada cadastrado não há o que falhar, e o piso de 1 não pode inventar uma cobrança onde não havia nenhuma.
- `function rawHeartsLostFor(done: number, goal: number, maxHP: number): number` — Corações perdidos ANTES do teto diário: proporcional ao que não foi feito. Dono único da fórmula — `computeDailyReset` e `tasksToAvoidHeartLoss` (a resposta que a UI dá) chamam esta mesma função, para o número prometido não poder divergir do número cobrado nem por arredondamento.
- `function tasksToAvoidHeartLoss( state: DailyGoalState & { maxHealthPoints?: number }, weekDay: number, dayKey?: string): number` — Quantos itens PRECISAM estar concluídos hoje para a virada não tirar coração nenhum. Dono único da resposta que a UI dá quando o jogador pergunta "quanto falta para eu não regredir?".
- `DailyResetOptions` (interface) — campos: `now`.
- `function computeDailyReset<T extends Record<string, any>>(prev: T, opts: DailyResetOptions = {}): T` — Calcula o estado do dia seguinte. Função PURA — não toca em localStorage nem dispara efeito nenhum (StrictMode invoca updaters 2×).
**Chamado por:** `src/App.tsx` (inclui `completeDayReached` para o selo da Home), `src/components/GuideModal.tsx`, `src/contexts/GameStateContext.hydrate.fuzz.test.tsx`, `src/hooks/useDailyReset.ts`, `src/hooks/useProgressTracking.ts`, `src/utils/evolutionTarget.ts`, `src/utils/poopDrain.ts`, `src/utils/spriteTrigger.ts`
**Régua:** `dailyReset.escudos.test.ts`, `dailyReset.test.ts`
**Regra de negócio:** A virada do dia: perda de HP, meta do dia, degeneração e a rota de redenção. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/decorPrices.ts`

**O que faz:** tabela da decoração de Bits: preço antigo, faixa (×2/×3/×5) e motivo. O preço vivo mora em `utils/shop.ts`.

**Régua:** `src/utils/decorPrices.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function injetarPrecosDeDecor(novos: ReadonlyArray<{ id: string; old: number; tier: DecorTier; reason: string }>): void` — função; acrescenta à `DECOR_PRICE_TABLE` as linhas cujo `id` ainda não está nela (idempotente).

### `src/utils/elementExclusive.ts`

**O que faz:** `elementShopVisible` decide se um cosmético com `element` aparece à venda; `petHasElement` conta um elemento derivado como seus dois componentes. Item já possuído segue visível.

**Régua:** `src/utils/decorPrices.test.ts`.

### `src/utils/decorRules.ts`
**Dono de:** a regra REAL da decoração dita ao jogador (D2, 02/10/2026): limite de peças e por que uma peça não aparece no cenário atual.
**Exports:** `DECOR_MAX_TOTAL`, `decorBlockReason(item, bg)`, `decorReasonText(reason, isPt)`, `decorRuleText(isPt)`, `DecorBlockReason`.
**Chamado por:** `src/components/mercado/ShopShelf.tsx`
**Régua:** `src/utils/decorRules.test.ts`, `src/components/mercado/MercadoConfirmar.render.test.tsx`.
**Regra de negócio:** 1 peça por espaço do palco (`SLOT_ORDER`), até 5 ao mesmo tempo; equipar é livre, a restrição é de exibição (sem cenário, cenário `void`, espaço que o cenário não oferece, `fits` indoor/outdoor). Regras de composição de arte, não de economia; a alternativa que perdeu ("qualquer peça em qualquer fundo") está em `REGISTRO-DE-DECISOES.md` §19.

### `src/utils/decorLuz.ts`
**Dono de:** Quais peças de decoração emitem luz, onde fica o halo e se apagam (`luz`), acendem (`noite`) ou nunca apagam (`sempre`, Cristal Fundador) quando o pet dorme.
**Exports:**
- `DECOR_LUZ` — id da mobília → `{modo, tom, x, y, d}`.
- `decorLuzAcesa(luz, dormindo)` — estado aceso/apagado; `sempre` devolve `true` acordado ou dormindo (nunca escurece, desenhado acima do véu da noite).
**Chamado por:** `src/components/PetStageDecor.tsx`
**Régua:** `src/utils/decorLuz.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type DecorLuzModo = 'luz' | 'noite' | 'sempre';` — tipo. Decoração que EMITE luz (REGISTRO §480).
- `type DecorLuzTom = 'fogo' | 'turquesa' | 'petala' | 'cogumelo';` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface DecorLuz` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/decorArt.ts`
**Dono de:** Mapa id de mobília (loja) → URL da arte.
**Exports:**
- `DECOR_ART` — Chave = id do item em utils/shop.ts (kind: 'furniture'). ⚰️ O placeholder em SVG da Concha da Maré (`CONCHA_PLACEHOLDER`) saiu em 30/09/2026: `trophy-concha-mare` aponta para `assets/decor/trophy-concha-mare.png` (arte real da rodada 3, 92×100, slot `trophy`).
**Chamado por:** `src/components/PetStageDecor.tsx`, `src/components/mercado/ShopShelf.tsx` (24/09/2026; ⚰️ `ShopModal.tsx` apagado em `ac631987`)
- `DECOR_CHAMA` / `injetarChamasDeDecor` — camada de fogo em tira de quadros sobre a arte do suporte (`{src, quadros}`; CSS `sm-decor-chama` em `steps(quadros - 1, jump-none)`, parada no quadro 1 em movimento reduzido). Vazio na entrada; preenchido pelo chunk lazy.
**Régua:** nenhuma (`ls src/utils/decorArt*.test.ts` vazio); a camada de fogo tem `src/components/PetStageDecor.cristalFundador.render.test.tsx`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function injetarArteDeDecor(...tabelas: ReadonlyArray<Readonly<Record<string, string>>>): void` — função. Arte das decorações de tema/elemento (04/11/2026, 'assets/decor/<id>.webp') e de Honra (14–15/11/2026, 'assets/decor/hon-*.webp'): vivem num chunk lazy (REGISTRO §498) e entram aqui por 'catalogosNovos.ts'; os aliases são refeitos depois.
- `interface DecorChama { src: string; quadros: number }` — tipo. Camada de fogo animado em TIRA de quadros (a Fogueira tem a sua, em 2 camadas, no 'PetStageDecor').
- `const DECOR_ACESA: Record<string, string> = {};` — constante. Arte própria de peça 'noite' com a luz apagada (pisca-pisca); sem entrada, vale o filtro de brilho.
- `function injetarArteAcesa(t: Readonly<Record<string, string>>): void { Object.assign(DECOR_ACESA, t); }` — função; `Object.assign` do mapa recebido em `DECOR_ACESA` (arte acesa por id de decoração).
- `const DECOR_PISCA: Record<string, readonly [string, string]> = {};` — constante. Dois quadros de luzes que se alternam por cima da arte (Natal); com movimento reduzido somem e fica a arte parada.
- `function injetarPisca(t: Readonly<Record<string, readonly [string, string]>>): void { Object.assign(DECOR_PISCA, t); }` — função; `Object.assign` do mapa recebido em `DECOR_PISCA` (par de quadros alternados por id, usado no Natal).
- `const DECOR_APAGADA: Readonly<Record<string, string>> =` — constante; mapa id → arte apagada das 6 luzes de decoração (lâmpada, lanterna, fogueira, lanterna de pétalas da cerejeira, altar de magma e flor de brasa), usada no lugar do filtro escurecido quando o pet dorme.


### `src/utils/cosmeticosNovos.ts`
**Dono de:** o catálogo ÚNICO dos 108 cosméticos de tema e de elemento (11/11/2026; 32 cenários, 32 molduras, 44 decorações): nome PT/EN, ícone, preço, slot/ambiente, `element` (exclusivo de elemento). A peça só EXISTE no jogo quando o arquivo de arte existe (`assets/backgrounds/<id>.webp`, `assets/soulmon/molduras/<id>.png`, `assets/decor/<id>.webp`, descobertos por `import.meta.glob`); sem arte, nada aparece na loja nem nos mapas. Instalar mais peças = `node scripts/instalar-cosmeticos.mjs` (converte de `E:/Soulmon-assets/cosmeticos/`), sem editar código.
**Exports:** `CosmeticoKind`, `CosmeticoNovo` (tipos) · `COSMETICOS_PLANEJADOS` (todas as 108) · `COSMETICOS_NOVOS` (só as com arte) · `ARTE_BG_NOVOS` · `ARTE_DECOR_NOVOS` · `DECOR_ART_SCALE` (caixa × 3, tapete × 2).
**Chamado por:** `src/utils/shop.ts` (itens `bg`/`furniture`), `src/utils/frames.ts` (molduras de loja), `src/utils/backgrounds.ts` (`PET_BACKGROUNDS`), `src/utils/decorArt.ts` (`DECOR_ART`), `src/utils/decorPrices.ts` (`DECOR_PRICE_TABLE`).
**Régua:** `src/utils/cosmeticosNovos.test.ts` (ids, preços, slots, arte 1:1), `src/utils/decorPrices.test.ts`, `src/assets/arteDono20261004.contract.test.ts`, `src/assets/artMaps.contract.test.ts`, `functions/api/feiraLoja.paridade.test.js`, `src/utils/avatar.test.ts` (paridade de `functions/api/_frames.js`).

### `src/utils/betaTester.ts`
**Dono de:** o id definitivo da moldura de avatar de beta tester (`beta-tester-moldura`); módulo mínimo do chunk de entrada.
**Exports:** `BETA_AVATAR_FRAME_ID`.
**Chamado por:** `mensageiro.ts`, `components/ui/AvatarFrame.tsx`, `betaTesterCatalogo.ts`. Espelho: `functions/api/_betaTester.js`.
**Régua:** `src/utils/mensageiro.betaTester.test.ts`, `functions/api/cartas.betaTester.test.js`.

### `src/utils/betaTesterCatalogo.ts`
**Dono de:** o catálogo visual da moldura de beta tester (origem `event`, nunca à venda; o seletor só a mostra para quem a tem).
**Exports:** `BETA_TESTER_MOLDURA`.
**Chamado por:** `catalogosNovos.ts`. **Régua:** `src/utils/mensageiro.betaTester.test.ts`.

### `src/utils/cristalFundador.ts`
**Dono de:** o Cristal Fundador / Founder Crystal (`furn-cristal-fundador`): cosmético de concessão, `kind: 'furniture'`, espaço `floor-right`, `fits: 'any'`, **nunca à venda** (fora de `SHOP_ITEMS`/`TOURNAMENT_ITEMS`, `price: 0`, `unlock` de missão inexistente; entra por `injetarConcessoes` em `shop.ts`). Sempre aceso (`decorLuz.ts`, modo `sempre`), com a arte `assets/decor/furn-cristal-fundador.png` (168×168) e o fogo turquesa `assets/decor-fx/furn-cristal-fundador-chama.png` (folha 5×168, ~140 ms/quadro). Sem campo nem chave nova no save. **A entrega por progressão (Fundo/Moldura/Retrato/Cristal) ainda não existe: aguarda decisão do dono.**
**Cristal em qualquer chão (REGISTRO §511):** `slotsPermitidos:'chao'` (aditivo em `ShopItem`); `petStage.ts` exporta `CHAO_SLOTS` (`rug`, `floor-left`, `floor-right`), `itemCabeNoSlot(item, slot)` e `slotParaItem(item, slotId)` (no tapete usa a caixa de móvel em pé); `applyDecorEquip` tira o item de outro espaço (um só); `editHome.decorOptionsForSlot`/`slotHoldsDrawnItem` seguem a mesma regra. Sem mudança de contrato do save.
**Chamado por:** `catalogosNovos.ts`. **Régua:** `src/components/PetStageDecor.cristalFundador.render.test.tsx`, `src/utils/decorLuz.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const CRISTAL_FUNDADOR_ID = 'furn-cristal-fundador';` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const CRISTAL_FUNDADOR_QUADROS = 5;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const CRISTAL_FUNDADOR: ShopItem =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const ARTE_CRISTAL_FUNDADOR: Readonly<Record<string, string>> = { [CRISTAL_FUNDADOR_ID]: base };` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const CHAMA_CRISTAL_FUNDADOR = { [CRISTAL_FUNDADOR_ID]: { src: chama, quadros: CRISTAL_FUNDADOR_QUADROS } } as const;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/frutaArt.ts`
**Dono de:** a arte (PNG) do fruto de cada espécie do Plantio, fora de `plantSpecies.ts` para não arrastar PNG ao chunk de entrada (`entradaEnxuta.contract.test.ts`).

### `src/utils/fundador.ts`
**Dono de:** o Conjunto Fundador (REGISTRO §509): 4 prêmios por dias acumulados com ≥1 tarefa/atividade concluída (1 = Fundo `founder-fundo`, 2 = Moldura `founder-moldura`, 3 = Retrato `founder-retrato`, 5 = Cristal `furn-cristal-fundador`). Módulo PURO e leve (chunk de entrada): toda função devolve o MESMO objeto quando nada muda.
**Exports:** `FUNDADOR_MARCOS` · `FUNDADOR_PREMIOS` · `FUNDADOR_*_ID` · `concederFundador` (carga: conta existente = `fundadorPremios` ausente + Soulmon criado recebe os 4; cura posse perdida) · `registrarDiaComTarefa` (soma 1 dia novo do jogador e entrega o marco; nunca usa o critério de conta existente) · `concederTodosFundador` (concedente dev do Painel de GM) · `temPremioFundador` · `sanitizeFundador*`.
**Chamado por:** `GameStateContext.tsx` (`hydrateSave`, `freshGameState`), `taskCompletionPay.ts`, `habitCompletionPay.ts`, `App.tsx` (hábito de etapas e GM), `ProfileEditor.tsx` (retrato só para quem ganhou). Espelho no servidor: `functions/api/_fundador.js`.
**Régua:** `src/utils/fundador.test.ts`, `functions/api/fundador.parity.test.js`, `functions/api/save.fundador.test.js`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const FUNDADOR_FUNDO_ID = 'founder-fundo';` — constante; `'founder-fundo'` — prêmio do marco de 1 dia.
- `const FUNDADOR_MOLDURA_ID = 'founder-moldura';` — constante; `'founder-moldura'` — prêmio do marco de 2 dias.
- `const FUNDADOR_RETRATO_ID = 'founder-retrato';` — constante; `'founder-retrato'` — prêmio do marco de 3 dias.
- `const FUNDADOR_CRISTAL_ID = 'furn-cristal-fundador';` — constante; `'furn-cristal-fundador'` — prêmio do marco de 5 dias.
- `const FUNDADOR_DIAS_MAX = 100000;` — constante. Teto sanitário do contador (o marco máximo é 5; o teto só protege de lixo).
- `interface FundadorEstado` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `function temSoulmonCriado(s: FundadorEstado): boolean` — função. O save já tem Soulmon criado? (conta existente, para a regra de migração).
- `function sanitizeFundadorPremios(raw: unknown): string[] | undefined` — função. Saneamento de carga (leitura tolerante).
- `function sanitizeFundadorDias(raw: unknown): number` — função; inteiro entre 0 e `FUNDADOR_DIAS_MAX` (100000); não numérico vira 0.
- `function sanitizeFundadorUltimoDia(raw: unknown): string | undefined` — função; a string se for `AAAA-MM-DD`, senão `undefined`.
- `function fundadorPendentes(s: Pick<FundadorEstado, 'fundadorPremios' | 'fundadorAvisados'>): string[]` — função. Prêmios ganhos e ainda NÃO avisados, na ordem de entrega (o popup do aviso).
- `function marcarFundadorAvisados<S extends FundadorEstado>(s: S, ids: readonly string[]): S` — função. Marca ids como avisados (união, ordem canônica).
- `function sanitizeFundadorAvisados(raw: unknown): string[]` — função; os `FUNDADOR_PREMIOS` presentes no array recebido, na ordem dos prêmios; não-array vira `[]`.

### `src/utils/fundadorCatalogo.ts`
**Dono de:** o catálogo visual do Conjunto Fundador em chunk lazy (entra por `catalogosNovos.ts`): `FUNDADOR_FUNDO` (item de concessão `kind: 'bg'`, nunca à venda) + cenário `founder-fundo` e `FUNDADOR_MOLDURA` (origem `event`). O cristal fica em `cristalFundador.ts`; o retrato em `assets/avatares`.
**Chamado por:** `catalogosNovos.ts`. **Régua:** `src/assets/artMaps.contract.test.ts`, `src/assets/arteDono20261004.contract.test.ts`, `src/utils/avatar.test.ts` (paridade de ids).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const FUNDADOR_FUNDO_CENARIO =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/honraDecor.ts`
**Dono de:** o catálogo GERADO da decoração de Honra de combate (15/11/2026, REGISTRO §391 e §397; 83 planejadas, 83 com arte: 75 de bronze a mithril + 8 armas de cristal): armas de parede e estandartes no `wall`, estátuas e manequins no `floor-left`, bigornas e armas de chão no `floor-right`, pedestais no `trophy`, chãos de arena no `rug`. Id `hon-<categoria>-<peça>-<material>` = arquivo `assets/decor/<id>.webp` (a arte é a porta). Preço pela escada 25/70/180/450 (chão 40) e, acima do mithril, cristal turquesa 700 e irisdescente 1100 (`CRISTAL_PECAS` diz quais peças existem em cristal), moeda Honra, cosmético puro.
**Exports:** `HonraDecor`, `MaterialHonra`, `MaterialMetal`, `MaterialCristal` (tipos) · `HONRA_PRECO` · `HONRA_PRECO_CRISTAL_TURQUESA` · `HONRA_PRECO_CRISTAL_IRISDESCENTE` · `HONRA_PRECO_TAPETE` · `MATERIAIS_HONRA` · `MATERIAIS_CRISTAL` · `HONRA_DECOR_PLANEJADA` · `HONRA_DECOR` (só as com arte) · `ARTE_DECOR_HONRA`.
**Chamado por:** `src/utils/shop.ts` (`TOURNAMENT_ITEMS`), `src/utils/decorArt.ts` (`DECOR_ART`). Instalador: `tools/instalar-honra-decor.py`.
**Régua:** `src/utils/honraDecor.test.ts`, `functions/api/feiraLoja.paridade.test.js` (ignora `hon-*`).

### `src/utils/cosmeticosNovosCores.ts`
**Dono de:** `COSMETICOS_NOVOS_CORES` — `baseColor` (média dos 32 px de baixo) de cada cenário novo. GERADO por `scripts/instalar-cosmeticos.mjs`; não editar à mão.
**Exports:** `COSMETICOS_NOVOS_CORES`.
**Chamado por:** `src/utils/cosmeticosNovos.ts`.
**Régua:** `src/utils/cosmeticosNovos.test.ts`.

### `src/utils/dishArt.ts`
**Dono de:** Mapa id de prato do Restaurante → URL da arte (`assets/soulmon/pratos/prato-<dishId>.png`, descoberta por glob; sem PNG a tela cai no emoji de `Dish.icon`).
**Exports:**
- `DISH_ART` — dishId → URL, só dos pratos com arte instalada.
- `dishArt` — resolve um dishId.

### `src/utils/attackFxArt.ts`
**Dono de:** URL do sprite de FX de ataque por elemento (18 base + 136 derivados) + estado — 924 peças em `assets/soulmon/fx-ataque/`. Era `derivedAttackFxArt.ts` até 15/09/2026 (só derivados).
**Exports:**
- `AttackFxState` (type) — `| 'cast' | 'aura' | 'slash' | 'impact' | 'defended' | 'orb'`
- `attackFx` — URL para elemento + estado, ou `undefined` (consumidor cai no emoji de `fxArt.ts`). Desde 02/10/2026 (rodada 5/I10) o COMBATE também a chama, via `utils/combatFx.ts` (`fxFrame`, com fallback no `neutro`): `slash`/`impact` (físico), `cast`/`orb`/`aura` (à distância e especial), `defended` (escudo).
- `derivedAttackFx` — alias antigo de `attackFx`.
- `auraForElement(elementoOraculo, size = 128)` — a aura para o elemento DOMINANTE do oráculo (`planta`→`vida`, `industrial`→`aco`). D9: a única chamada por agora. Desde `66e32d43` (21/09/2026, R2-3) aceita `size: 96 | 128`: com `96` devolve a variante 96² (`fx-<el>-aura-96.png`, o vidro 192 da Ficha a 2×) quando ela existe; sem ela — ou com `128` — a 128² de sempre.
- `ATTACK_FX_COUNT`, `AURA_96_COUNT` (quantas auras 96² o glob achou — uma por elemento com `-aura.png`, desde `66e32d43`), `ATTACK_FX_STATES`.
**Chamado por:** `components/EvolutionPath.tsx`, `components/PetPage.tsx` (aura atrás da criatura no Viewport).
**Régua:** `src/utils/attackFxArt.test.ts` (`ls src/utils/attackFxArt*.test.ts`, 21/09/2026 — dizia "nenhuma"; ajustado em `66e32d43` para as auras 96²).

### `src/utils/achievements.ts`
**3 níveis (30/11/2026):** `NIVEL_MULTIPLOS` (1, 3, 6) · `ACHIEVEMENT_GOAL` · `achievementTargetAt(id, nivel)` (`null` = inalcançável) · `achievementLevels(slice)` (0 a 3, contado desde `conquistaBase`) · `unlockedLevelKeys(slice)` (`id@2`/`id@3`) · `achievementOfKey` · tipos `AchievementLevelKey`, `AchievementKey`, `ConquistaBase`, `ConquistaContagem` · `contarEvolucao(save, stage)` (chamado pelo `handleEvolve`) · `achievementUnit(id)` · reexporta `sanitizeConquistasNiveisPagas`/`sanitizeConquistaBase`/`sanitizeConquistaContagem` de `_conquistas.js`. `settleAchievements` e `achievementPointsTotal` aceitam também chaves de nível.
**Dono de:** as CONQUISTAS exibíveis (15 desde 30/10/2026: +6 do dex de elementos `dex-base-all`, `dex-fused-25/50/100/all`, `dex-all`, lendo `defeatedElements`; Pontos de Conquista `ACHIEVEMENT_POINTS`/`achievementPointsTotal` derivados, prêmio único em Bits `ACHIEVEMENT_BITS` controlado por `settleAchievements` + `conquistasPagas` no save). Antes eram 9 (emblemas de arte), DERIVADAS do save na leitura — nada persistido (única exceção: `conquistasHerdadas`, abaixo), nenhuma lê streak, **nenhuma conta tarefas** (desde `42b07bec`, decisão #30).
**Exports:**
- `ACHIEVEMENT_HOW` (texto de posse/instrução de cada emblema, nunca "faltam N") · `achievementShortName(id, isPt)` (o trecho antes do " — " do rótulo).
- `ACHIEVEMENT_IDS`, `AchievementId`, `ACHIEVEMENT_LABELS` (PT/EN). O 9º id é **`'dias-completos-30'`** ("Trinta dias completos" / "Thirty complete days") — ⚰️ era `'tasks-100'` ("Cem tarefas", `completedTasks + activityLog ≥ 100`) até `42b07bec`.
- `DIAS_COMPLETOS_PARA_CONQUISTA = 30` — dias completos vitalícios (`totalPerfectDays`) que abrem `dias-completos-30`.
- `gatilhoAntigoTasks100(s)` — o gatilho ANTIGO, mantido só para a migração no load (`hydrateSave` em `GameStateContext.tsx`): save sem o campo `conquistasHerdadas` e com ≥ 100 no gatilho antigo ganha `conquistasHerdadas: ['dias-completos-30']` uma vez.
- `unlockedAchievements(slice)` — função pura: quais conquistas estão abertas, na ordem canônica; `dias-completos-30` abre por `totalPerfectDays ≥ 30` **ou** por `conquistasHerdadas` conter o id. O `Slice` deixou de ler `completedTasks`/`activityLog` e passou a ler `conquistasHerdadas`.
**Chamado por:** `App.tsx` (`unlockedAchievements(gameState)` alimenta a prop `achievements` do `PetPage`), `components/PetPage.tsx` (`ACHIEVEMENT_IDS`/`ACHIEVEMENT_LABELS`), `contexts/GameStateContext.tsx` (`ACHIEVEMENT_IDS`, `gatilhoAntigoTasks100`, tipo `AchievementId` — a migração); `utils/emblemArt.ts` importa o tipo `AchievementId`.
**Régua:** `src/utils/achievements.test.ts` (cada gatilho, save vazio, as 9 com arte) e `src/contexts/GameStateContext.legacySave.test.tsx` (a herança única no load).
**Pontos de Conquista (30/10/2026):** `ACHIEVEMENT_POINTS` (valor por conquista, por dificuldade; moeda NÃO gastável, só prestígio, sem ranking) · `ACHIEVEMENT_BITS` · `achievementPointsTotal(unlocked)` (DERIVADO das abertas, nunca persistido) · `sanitizeConquistasPagas(raw)` (lista fechada de ids, sem repetir; `undefined` se não for array) · `settleAchievements(unlocked, paid)` (o que pagar agora: `{ next, newly, bits }`; `paid` ausente = save anterior, semeia sem Bits retroativos; idempotente). Seis conquistas novas do dex (`dex-base-all`, `dex-fused-25/50/100/all`, `dex-all`) leem `defeatedElements` por `elementDex` (vencer composto libera só o composto). O ícone: `achievementPointsIcon.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const EMBLEMAS_SEM_ARTE: readonly AchievementId[] = ['rift-depth', 'rift-kills', 'forms', 'puzzles', 'fair-regular', 'clan-shop',…` — constante. Conquistas novas ainda SEM emblema de arte (a arte vem do P6, aprovada pelo dono).
- `const NIVEL_METAS: Partial<Record<AchievementId, readonly [number, number, number]>> =` — constante. Metas dos 3 níveis QUANDO NÃO são 1x/3x/6x (S45).
- `const achievementBitsOf = (k: AchievementKey): number => ACHIEVEMENT_BITS[achievementOfKey(k)] * Number(k.split('@')[1] ?? 1);` — função. O nível 2 paga 2x e o 3 paga 3x os Bits do nível 1 (dono, 30/11/2026).

### `src/utils/animArt.ts`
**Dono de:** os spritesheets de FX quadro a quadro (`assets/soulmon/fx/anim-*.png`, N células de 64 px na horizontal).
**Exports:** `ANIM_ART` (eatCrumbs, heartBurst, showerSplash, sleepZ, sleepZLight — desde `66e32d43`, 21/09/2026, R2-4: a mesma folha do `sleepZ` recolorida em claro para cenário escuro, escolhida por `isDarkBackground` —, poopPlop, sparklePop, dustStep, hungerDrop), `AnimSheet`, `AnimId`.
**Chamado por:** `components/CareSystem.tsx`, `components/CompanionHUD.tsx`, `components/EvolutionCeremony.tsx`, `components/EvolutionPath.tsx` — todos via `components/pixel/SpriteAnim.tsx`.
**Régua:** nenhuma.

### `src/utils/emblemArt.ts`
**Dono de:** URL do emblema pixel (64²) de cada conquista de `achievements.ts`. Emblema-MOEDA continua número.
**Exports:** `emblemArt(id)`, `EMBLEM_COUNT`, `emblemFor(tier)` — emblema do MARCO de hábito por tier (`sprout`→`habit-7`, `sapling`→`habit-21`, `tree`→`habit-66`; `seed` devolve `undefined`).
**Chamado por:** `components/PetPage.tsx` (`emblemArt`, faixa de conquistas), `components/MilestoneCeremony.tsx` (`emblemFor`, no lugar do `tierIcon` emoji).
**Régua:** `src/utils/achievements.test.ts` (as 9 têm arte). ⚰️ `tasks-100.png` → `dias-completos-30.png` em `42b07bec`, **mesma arte** (ainda desenha "100"; redesenhar é da `squad-arte`).

### `src/utils/fxPackArt.ts`
**Dono de:** as artes geradas em 02/11/2026 — fundos (`SCENE_BG`: fusion, torneioLobby, duelo, evolucao), títulos de resultado (`RESULT_BANNER`), placa 9-slice de prédio (`BUILDING_PLATE`) e as folhas de FX (`FX_SHEET`).
**Exports:** `SCENE_BG`, `RESULT_BANNER`, `BUILDING_PLATE`, `FX_SHEET`, `ResultBannerKind`.
**Chamado por:** `components/ui/SpriteFx.tsx`, `Match3Game.tsx`, `TournamentPage.tsx`, `EvolutionCeremony.tsx`, `nav/AreaScene.tsx`.
**Régua:** `src/components/games/fxPack.render.test.tsx`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const ARENA_BANNER_ATIVO = false;` — constante. Banner de ilustração no topo do modal da Arena (DueloSheet).

### `src/utils/gainArt.ts`
**Dono de:** peças estáticas de ganho (96²) e movimento (64²) da entrega 2, dentro do visor — `GAIN_ART` (perfectDay, levelup, chest, confetti, evolutionBurst, focusSeal, heal) e `MOVE_ART` (dustPuff, speedLines, jumpArc, landImpact, sleepZ, wakeStretch, poof).
**Chamado por:** `components/EvolutionCeremony.tsx` (`evolutionBurst` de `GAIN_ART`); os demais momentos seguem listados no cabeçalho do arquivo, sem chamador ainda.
**Régua:** nenhuma.

### `src/utils/hudArt.ts`
**Dono de:** peças pixel do HUD dentro do visor (D3): moldura de barra 96×8, segmento 6², moldura 9-slice 96² (cantos 24).
**Exports:** `HUD_ART`.
**Chamado por:** `components/pixel/VisorBar.tsx` (`barFrame`/`barFill`, barras), `components/ui/Viewport.tsx` (`frame`/`frameSlice`, overlay 9-slice), `components/CompanionHUD.tsx`, `components/EvolutionPath.tsx`.
**Régua:** nenhuma.

### `src/utils/placeholderArt.ts`
**Dono de:** os placeholders de forma ainda não gerada (`egg`, `cocoon`, `glitch`, 256²) — D1.
**Exports:** `PLACEHOLDER_ART`, `PlaceholderId`.
**Chamado por:** `components/EvolutionPath.tsx` (D1 — GERANDO → `forming`/`dormant`, RESERVA_FINAL → `glitch`), `components/BirthCard.tsx`, `components/SoulmonOnboarding.tsx`.
**Régua:** nenhuma.

### `src/utils/sigilArt.ts`
**Dono de:** URL dos 45 sigilos do class-system (`assets/soulmon/sigilos/`, 192²) — D6.
**Exports:** `sigilArt(id)`, `SIGIL_COUNT`.
**Chamado por:** `components/PetPage.tsx`.
**Régua:** nenhuma direta (`src/utils/soulProfile/ficha/classTitle.test.ts` exercita o mesmo mapa de sigilos indiretamente).

### `src/utils/dueloArt.ts`
**Dono de:** os 6 retratos de oponente do Duelo (`assets/soulmon/duelo/`, rodada 3, 01/10/2026).
**Exports:**
- `DUELO_OPONENTE_ART` — os 6 URLs, na ordem da folha.
- `dueloOponenteArt(key)` — escolha estável por chave (hash simples).
**Chamado por:** nenhum consumidor (sem chamada — `PERGUNTAS-DO-DONO.md`, DUELO-1).
**Régua:** `src/assets/artMaps.contract.test.ts`.
**Regra de negócio:** nenhuma — só arte.

### `src/utils/dreamArt.ts`
**Dono de:** Mapa id de sonho (`DREAM_CATALOG`) → URL da arte.
**Exports:**
- `DREAM_ART` — Chave = `Dream.id` do `DREAM_CATALOG` (utils/restWindow.ts).
**Chamado por:** `src/components/DreamDex.tsx`, `src/components/MorningDream.tsx`
**Régua:** nenhuma (`ls src/utils/dreamArt*.test.ts` vazio).

### `src/utils/torcida.ts`
**Dono de:** ⚰️ **LEGADO desde 04/10/2026** (REGISTRO §20.10): o gauge que virava UM golpe especial foi substituído pela ENERGIA (`utils/energia.ts`). Fica para o caminho antigo (`ARENA_ENERGY_ENABLED = false`) e para as constantes dos testes antigos; `TORCIDA_TAPS_FULL` (16) e `TORCIDA_TAPS_CAP` (20) viraram literais do gauge antigo (não acompanham mais o servidor). Era a CONTA da torcida no PvE (02/10/2026): o pet golpeia sozinho, cada toque enche o gauge e o gauge cheio é gasto no golpe ESPECIAL.
**Exports:** `TORCIDA_TAPS_FULL` (16, o do duelo e da Arena — de `_duel.js`; era 8 até a rodada 5/I10) · `TORCIDA_PVE_TAPS_FULL` (8, o gauge antigo do PvE, sem chamador de UI desde o PR4: a Masmorra e o Pesadelo NÃO têm torcida) · `TORCIDA_BASE_FRAC` (0,5 do `dmg` do estágio = golpe-base) · `TORCIDA_PVE_SPECIAL_MULT` (3, decisão do dono 02/10/2026 — TORC-1) · `torcidaTap(taps, full?)` · `torcidaFill(taps, full?)` · `torcidaCheio(taps, full?)` (`full` padrão = PvE) · `torcidaStrike(petDmg, taps, dmgReduction)` → `{ dmg, special, tapsLeft }` · `TIMING_CHEER_ENABLED` (reexport, `false`).
**Quem chama:** `NightmareBattle`, `DungeonGame`, `DuelScreen` (`torcidaTap`), `TorcidaKit`.
**Régua:** `src/utils/torcida.test.ts` — a torcida só soma (gauge vazio ou parcial dá o golpe-base, nunca menos).

### `src/utils/combate/alvo.ts`
**Dono de:** ALVO POR TOQUE (03/11/2026, dono): quem o jogador mira numa luta contra vários inimigos. O inimigo tocado vira o alvo a partir do PRÓXIMO golpe; se ele cai (ou a escolha é inválida), volta a regra automática de sempre (o 1º vivo). Sem escolha o resultado é idêntico ao de antes — não muda dano nem balanço.
**Exports:**
- `escolherAlvo(hp, preferido?)` — índice mirado: o preferido se válido e vivo; senão o 1º vivo; sem vivos, 0.
- `tocarAlvo(hp, atual, tocado)` — a escolha depois de um toque (só com 2+ inimigos e o tocado vivo; senão mantém `atual`).
**Chamado por:** `combate/group.ts` (`GroupOptions.target`), `components/games/useGroupBattle.ts` (`picked`/`target`/`pickTarget`, passados ao `BattleStage` por `ArenaGame` e `GroveRaidFight` via `onPickFoe`/`picked`), `match3Combat.ts` (`M3Combat.target`, `mirarInimigo`) e `Match3Game`.
**Régua:** `src/utils/combate/alvo.test.ts`, `src/utils/match3Combat.alvo.test.ts`, `src/components/games/BattleStage.alvo.test.tsx` e o bloco ALVO POR TOQUE de `src/components/Match3Game.render.test.tsx`.

### `src/utils/combate/alvoAliado.ts`
**Dono de:** ALVO ALIADO (§327, 13/11/2026, dono): numa luta com aliados, escudo, cura (e cura contínua) e reforços de ataque/velocidade podem ir num ALIADO tocado; sem aliado mirado (ou o mirado caiu), vão em quem soltou, como sempre. As famílias ofensivas seguem no alvo inimigo. Uma mira por vez: tocar aliado apaga a do inimigo e vice-versa. **Nenhuma luta do app tem aliado hoje** (o núcleo de grupo é jogador × N inimigos; a Guerra de guilda são duelos 1v1 resolvidos no servidor): a regra e o efeito estão **prontos e testados, mas desligados: não estão ligados a nenhuma tela** (decisão do dono, 13/11/2026). Ligam quando existir um modo com aliados.
**Exports:**
- `ALLY_TARGET_FAMILIES` (`heal`, `shield`, `atkBuff`, `spdBuff`) · `aceitaAliado(family)`.
- `Mira` (`{ inimigo, aliado }`), `MIRA_VAZIA` · `tocarAliado(mira, aliadosHp, tocado, family)` (liga só para família pessoal e aliado vivo; tocar de novo desliga) · `tocarInimigo(mira, inimigosHp, tocado)` (apaga a mira de aliado; a escolha do inimigo segue `tocarAlvo`) · `inimigoMirado(inimigosHp, mira)`.
- `receptorPessoal(family, aliadosHp, aliado)` — índice do aliado que recebe ou `null` = o lançador.
- `ReceptorPessoal` (interface) · `aplicarEspecialPessoal(rx, sp, scale, hitsOnRx, t0, iv)` — o efeito de `heal`/`shield`/`atkBuff`/`spdBuff` em qualquer receptor (o mesmo que o lançador recebia).
**Chamado por:** `combate/group.ts` (o `cast` aplica as famílias pessoais por ela, com receptor = o próprio lançador; a cura contínua usa o mesmo receptor). UI: `components/games/AlvoAliadoMarca.tsx` (a marca de apoio: losango turquesa contínuo com "+", diferente da mira dourada tracejada do inimigo; ainda sem tela que a monte).
**Régua:** `src/utils/combate/escudoAliado.test.ts`.

### `src/utils/combate/bonus.ts`
**Dono de:** O teto único de bônus de dano do combate v3: `min(talento + equipamento + Comércio + Renascimento, 5%)`, não empilhável, vale no PvP (REGISTRO §24).
**Exports:**
- `COMBAT_BONUS_CAP` (const) — `0.05`.
- `BonusSources` (interface) — campos opcionais: `talent`, `equipment`, `commerce`, `rebirth`.
- `combinedBonus(sources)` — soma as fontes válidas (negativo/NaN/infinito contam 0) e aplica o teto.
- `AttrBonus`, `NO_ATTR_BONUS`, `AttrBonusSources`, `combinedAttrBonus(sources)`, `toAttrBonus(b)` (PR7b) — o canal de PvP por atributo: soma por atributo e corta a SOMA dos três nos 5% (escala proporcional). `combatantAt` dobra DEF e SPD no próprio stat (exato), ATK fica em `Combatant.bonus`.
**Chamado por:** ninguém ainda (núcleo do PR1 do combate v3; os motores entram nos PRs seguintes).
**Régua:** `src/utils/combate/combate.test.ts` (gate 6 + prova de vermelho sem teto).

### `src/utils/combate/curve.ts`
**Dono de:** A curva de golpes e o ritmo do combate v3: `golpes = HP·(1+DEF/8)/(1+ATK/8)/(1+bônus)`, fracionário; exibição por `round`; ritmo `9·(1+SPD/8)/(1+1/8)` por janela.
**Exports:**
- `CURVE_K` (const) — `8`. `BASE_ATTACKS_PER_WINDOW` (const) — `9`.
- `Combatant` (interface) — campos: `level`, `atk`, `def`, `spd`, `hp`, `bonus`.
- `hitsToKnockOut(attacker, defender)`, `displayHits(hits)`, `attacksPerWindow(spd)`.
- `elementHits(adv)` — multiplicador de golpes do elemento no golpe normalizado: `1 − adv/10` (vantagem tira exatamente 1 golpe exibido; PR3a).
**Chamado por:** `combate/level.ts`, `combate/fight.ts`, `combate/ruler.ts`.
**Régua:** `src/utils/combate/combate.test.ts` (gate 1: exemplos 10/9/11 do dono).

### `src/utils/combate/duel.ts`
**Dono de:** o duelo PvP do lado do CLIENTE (Combate v3, PR5, contexto §2.19): o servidor decide todo duelo (`functions/api/_duel.js` + `_combate.js`, travado a este núcleo por `functions/api/combate.parity.test.js`); este arquivo só ANIMA a mesma luta com a semente e os combatentes que o servidor mandou, e joga o treino local. O cliente NUNCA deriva o oponente: `me` e `opp` vêm de `duelStart`.
**Exports:**
- `DUEL_CHEER_BUCKETS` (= `⌈60 / CHEER.bucketSeconds⌉`, 20) · `sanitizeTaps(raw)` (toques sujos → `DUEL_CHEER_BUCKETS` inteiros em `[0, tapsCapPerBucket]`) · `bucketTapTimes(counts)` (cada balde conta no seu FIM, `(b + 1) · bucketSeconds`) · `duelCheerEvents(rawTaps, side = 0, scale = 1)` (a opção `cheer` de `fight()`).
- `DuelSide` (`combatant`, `special`, `cheerScale?`, `startEnergy?`, `dotResist?`, `fx?`) · `DuelWinner` (`'me' | 'opp' | 'draw'`) · `DuelResult` (`events`, `fx` = contadores REAIS de status dos dois lados por evento, só a cena lê; `winner`, `hpMe`/`hpOpp` = fração de HP no PRIMEIRO nocaute, `timeMe`/`timeOpp`).
- `duelElementAdvantage(atk, def)` — vantagem elemental do DUELO (dono 27/10/2026): elemento do golpe BÁSICO de `atk` contra o de `def`, pela base dominante (`baseDominanteDoElemento`); `+1`/`-1`/`0` (elemento ausente = neutro). Espelho de `vantagemElemental` em `functions/api/_elementoBase.js` (travado por `elementoBase.parity.test.js`); o selo da tela lê ESTA função, então nunca discorda da luta.
- `simulatePvp({ me, opp, seed, taps?, elementScale? })` — a luta inteira, pura e determinística (a mesma que o servidor roda, `simulateDuel` de `_duel.js`): aplica a vantagem elemental no bônus de dano de quem ataca (`elVantagem` = a base nº 1 do Soulmon combinado, §232; a Couraça do Hexsmith troca o elemento que DEFENDE, `elDefesa`), roda `fightSteps` com `PVP_HP_SCALE` + a torcida + a energia inicial, e dobra os eventos em vencedor e placar.
- `NPC_LEVEL_GAP` (0) · `NPC_ATK_HANDICAP` (0,055) · `npcCombatant(playerLevel)` (o espelho equilibrado do MESMO nível com handicap de ataque no `bonus`: curva plana, medido 60–71 % de vitória em todo nível amostrado) · `npcSide(playerLevel)` (especial `direct`).
**Chamado por:** `src/components/DuelScreen.tsx`, `src/components/FriendTraining.tsx`, `src/components/TournamentPage.tsx`, `src/utils/community.ts`, `src/utils/tournamentNpcs.ts`.
**Régua:** `src/utils/combate/duel.test.ts`, `functions/api/combate.parity.test.js`.
**Avisos do arquivo:** o HP que a tela do duelo MOSTRA é `hpExibidoPvp` (HP base, `combate/fight.ts`), não o `hp × PVP_HP_SCALE` com que o motor luta.

### `src/utils/criacaoEvolucaoArt.ts`
**Dono de:** as artes da CRIAÇÃO (tela do ovo-cristal) e da EVOLUÇÃO (`EvolutionCeremony`) — leva de 03/11/2026, aprovada pelo dono. Só URLs de `src/assets/soulmon/criacao-evolucao/` (PNG com alfa real, exceto os fundos); folhas em tiras de quadros quadrados alinhados pela base. O fundo da evolução (`B-bg2`) SUBSTITUIU `bg/evolucao-bg.png` (= `SCENE_BG.evolucao`).
**Exports:**
- `Tira` (`{ src, frames }`) — uma tira de `frames` quadros iguais lado a lado.
- `CRIACAO_ART` — `bg` (720×1280 opaco, altar no terço de baixo), `halo`, `crack` (3 níveis de rachadura), `crystalOpen` (a espera da geração depois do "Chocar"), `fxTouch` (4 quadros), `hatchLight`.
- `EVOLUCAO_ART` — `bg` (santuário, altar a ≈ 61 % da altura), `build` (3 quadros), `cracks` (5), `flash`, `embers` (6), `card` (moldura do cartão final, antes/depois), `pedestal`, `shards` (8 cacos de 64²).
**Chamado por:** `src/components/EvolutionCeremony.tsx`, `src/components/OnboardingOvo.tsx`, `src/components/SoulmonOnboarding.tsx`.
**Régua:** nenhuma específica (a cerimônia é coberta pelos testes de `EvolutionCeremony`).

### `src/utils/combate/fightTypes.ts`
**Dono de:** os tipos públicos do simulador 1v1 (`FightSide`, `FightOptions`, `FightEvent`, `FightResult`, `FighterFx`, `FightFxPair`, `CheerEvent`, `FightWinner`), tirados de `fight.ts` na Hexsmith H2 (REGISTRO §464) para o arquivo do motor ficar abaixo de 500 linhas (catraca anti-slop). `fight.ts` os reexporta: quem importa de `./fight` não muda nada. `FighterFx` ganhou os contadores `nGuard`, `nWeak` (famílias só de Coroa), `nSil`, `nSlow` e `hot` (efeitos de Coroa), todos opcionais e só presentes quando o contador está ligado.
**Chamado por:** `combate/fight.ts` (reexporta), `combate/group.ts` (via `fight.ts`).
**Régua:** `src/utils/combate/hexsmith.motor.test.ts`.

### `src/utils/combate/fight.ts`
**Dono de:** O simulador puro e determinístico de uma luta v3 (seed → resultado): janela normalizada por level (espelho equilibrado = 25 s), energia e especiais, sorte AR(1) por golpe, tempo "fantasma" dos dois lados e empate como resultado válido.
**Sincronização 09/11/2026:** `STAT_DISPLAY_SCALE` (10) e `statExibido(v)` (= `Math.round(v · STAT_DISPLAY_SCALE)`): ataque, defesa e velocidade como a TELA mostra (atributos ×10; HP não multiplica) — só apresentação, a mecânica não muda (decisão do dono 09/11/2026, REGISTRO §252). `hpExibidoPvp(combatantHp)` (= `hpPoints(combatantHp)`): o HP EXIBIDO no duelo/PvP é o HP BASE, o mesmo número da Arena, e não o inflado por `PVP_HP_SCALE`; o motor segue lutando com `hp × PVP_HP_SCALE` (a luta dura o mesmo). Chamado por `ArenaGame.tsx`, `DuelScreen.tsx`, `evolutionStatsDelta.ts`.
**Exports:**
- `MIRROR_SECONDS` (const) — `25`. `HIT_UNIT_H0` (const) — `10`: o golpe normalizado vale ~1/10 do espelho de qualquer level (PR3a, §2.15 P1). `EPS`, `DRAW_EPS`.
- `windowSeconds(level)`, `hitUnit(level)` (golpes da curva por golpe normalizado).
- `FightSide` (`combatant`, `special`, `area?`), `FightOptions` (`seed`, `hpScale`, `variance`, `windowLevel`, `phases`, `unitH0` (`null` = golpe cru do PR1), `startHp`, `startEnergy`, `hitScale`, `cheer`, `stopAtFirstKo`), `CheerEvent`, `FightEvent` (`attack | cast | tick | ko`), `FightResult` (com `hpA/hpB/energyA/energyB`), `FightWinner` (`'A' | 'B' | 'draw'`).
- `fightSteps(a, b, opts)` — o gerador: o `cast` pausa e recebe o multiplicador (anel/esquiva). `fight(a, b, opts)` — o driver que responde 1.
- §334 (13/11/2026, dono): `DOT_TICKS` (const) = 3. O DoT fica no lutador que o RECEBE e tica no COMEÇO de cada golpe básico dele, antes do golpe (`tickOwnTurn`); a duração são os 3 próximos golpes do afetado (antes: 3 ticks num relógio, 0,25/0,5/0,75 do intervalo de quem lançou). Quem cai no tick não golpeia naquele turno. Lançar o especial também é turno (dono, 13/11/2026: "Sim, o especial também"): `tryCast` roda o `tickOwnTurn` antes do `cast` e quem cai nele não lança. O evento `tick` segue com o `side` de quem lançou, no mesmo instante da ação do afetado e logo antes dela. Espelho em `functions/api/_combate.js`.
**Chamado por:** `combate/ruler.ts`, `combate/group.ts`.
**Régua:** `src/utils/combate/combate.test.ts` (gates 2, 3, 4, 7 e 8) e `combate.v11.test.ts` (regressão 300/300, fightSteps ≡ fight, golpe normalizado, sorte por estágio, ganchos).
**HP INTEIRO (30/10/2026, REGISTRO §192, espelhado em `functions/api/_combate.js`):** o núcleo ainda raciocina em frações 0..1, mas todo lutador tem `hpPoints(hp)` pontos inteiros e TODA mudança de vida é arredondada a eles: `HP_POINTS_PER_HP` (30) · `hpPoints(hp)` (= max(1, round(hp·30)); o máximo que as telas mostram) · `damagePoints(frac, pts)` (golpe que causa dano tira no mínimo 1 ponto; 0 se não causa) · `startPoints(frac, pts)` (início em pontos inteiros, ≥ 1; acima de 1 é permitido — o chefe da Feira). `FightEvent` carrega os pontos que saíram da BARRA; cura e escudo também são pontos inteiros; 0 ponto = nocaute na hora.

### `src/utils/combate/mixAtaques.test.ts`
**Dono de:** a régua do mix {à distância, corpo a corpo} × {corte, splash} dos inimigos (REGISTRO §282): as 4 combinações entre 18% e 32% no elenco da Masmorra/Fenda e nas 17 criaturas da Arena (`foeStrikeForm`, `FORMA_MELEE_PCT` em `combatFx.ts`). Só teste.

### `src/utils/combate/golpeImpacto.ts`
**Dono de:** CORTE × CONCUSSÃO do golpe corpo a corpo (dono, 05/11/2026), só visual. Função pura por lutador: palavra-chave do nome de inimigo do bestiário, senão sorteio estável (FNV-1a de `elemento|chave`) com o peso de corte por elemento; derivado herda a média dos componentes. Não toca dano, sementes nem RNG do combate. **Ranged de inimigo/selvagem/simulado (REGISTRO §289):** com `forma: 'ranged'` em `EntradaImpacto`, `magiaOuCorte` sorteia 80% Magic (splash) e 20% Ranged Slash (`RANGED_MAGIA_PCT`); sem `forma` (jogador, Pesadelo) nada muda. Regra e tabela: `docs/REGRA-CORTE-CONCUSSAO.md`; decisão: REGISTRO §227.
**Exports:**
- `ImpactoMelee` — `'corte' | 'concussao'`.
- `RANGED_MAGIA_PCT` (80), `magiaOuCorte(element, key)` — dos golpes à distância de inimigo/selvagem/simulado, % que é Magic (splash); só visual (REGISTRO §289).
- `PESO_CORTE`, `PESO_CORTE_NEUTRO`, `pesoCorte(element)` — % de corte por elemento base (Ar 75, Terra 25); derivado = média; desconhecido = 50.
- `PALAVRAS_CONCUSSAO`, `PALAVRAS_CORTE`, `impactoPorNome(name)` — palavra inteira, sem acento; as duas famílias ou nenhuma = `null`.
- `hashEstavel(s)`, `meleeImpactOf({ element, key, name? })` — a decisão; `chaveDaIdentidade(identidade)` — a chave do PvP (ids fechados).
**Chamado por:** `components/games/useGroupBattle.ts` (via `GroupScene.playerImpact`/`foeImpact`), `ArenaGame`, `DungeonGame`, `NightmareBattle`, `RogueFight`, `guild/GroveRaidFight`, `DuelScreen`, `guild/BossFightScreen`; vira `StageAction.impacto` em `games/BattleStage`.
**Régua:** `src/utils/combate/golpeImpacto.test.ts` e o bloco (6) de `src/components/games/BattleStage.golpeTipo.test.tsx`.

### `src/utils/combate/projetilEscala.ts`
**Dono de:** escala do projétil por PERSPECTIVA (câmera baixa, jogador mais perto), só visual. Esfera comum 1,00→1,10 indo ao inimigo e 1,10→1,00 vindo; corte à distância 0,20→1,00 indo ao inimigo e 1,10→1,00 vindo. Decisão: REGISTRO «Combate: ataque à distância de CORTE».
**Exports:**
- `ProjectileKind` (`'orb' | 'cut'`), `ProjectileDir` (`'toFoe' | 'toMe'`), `PERSP_GROW`, `CUT_START`.
- `projectileScaleRange(kind, dir)` — `{ from, to }`; vira `--s0`/`--s1` do keyframe `sm-bs-fly-persp`. `projectileScale(kind, dir, t)` — a mesma interpolação linear em JS.
**Chamado por:** `components/games/BattleStage` (`ActionFx`, quando `StageAction.cut` ou projétil comum).
**Régua:** `src/utils/combate/projetilEscala.test.ts` e o bloco «ranged de CORTE» de `src/components/games/BattleStage.golpeTipo.test.tsx`.

### `src/utils/combate/group.ts`
**Dono de:** A luta N×1 do combate v3 (PR3a, §2.15 P2): o jogador mira o 1º inimigo vivo, cada inimigo tem stream (`foeSeed`: o 0 usa `sideSeed(seed, 2)`) e fase próprios; com N = 1 dá o mesmo 1º KO e o mesmo vencedor que `fight()`. Área × único com o MESMO orçamento E: a área dá E/k a cada vivo, o único dá E ao alvo, e o DoT único repassa os ticks ao próximo vivo. §334 (13/11/2026): DoT e cura contínua ficam em quem os carrega (`dots`/`hots` no lutador) e tocam no COMEÇO de cada golpe dele (3 golpes); o repasse do DoT único acontece quando quem o carrega cai (`markDead`); o DoT em área sobre 2+ inimigos usa `AREA_DOT_EFFICIENCY`.
**Sincronização 09/11/2026:** duas mecânicas novas no núcleo de GRUPO (só PvE): (1) ALVO POR TOQUE (03/11/2026) — a opção `target?: () => number | null` é lida a cada golpe/especial do jogador e escolhe o inimigo (`escolherAlvo`, `combate/alvo.ts`; morto ou inválido cai no 1º vivo; sem a opção nada muda); o especial single do jogador também vai no inimigo escolhido. (2) Efeitos do especial (§228) — `slow`, `silence` e `hot`, lidos de `Special.effect` com os botões `EFFECT_TUNE` (ou `Special.tune`); o estado dos lutadores ganhou `nSil`, `nSlow`, `nHot` (golpes de silêncio e de lentidão que faltam, pulsos de cura contínua; `hot` = 3 pulsos de E/3 em pontos inteiros, que param na morte de quem cura).
**Exports:**
- `GroupOptions`, `GroupEvent`, `GroupResult`, `GroupWinner` (`'player' | 'foes' | 'draw'`).
- `foeSeed(seed, i)`, `groupFightSteps(player, foes, opts)` (gerador; o `cast` pausa), `groupFight(player, foes, opts, castMult?)`.
**Chamado por:** `combate/ruler.ts` (`areaDelta`).
**Régua:** `src/utils/combate/group.test.ts` (N=1 ≡ 1v1 em 300/300, área no 1v1, repasse do DoT, régua pareada).
**HP inteiro e largada justa (30/10/2026):** a luta usa os mesmos pontos inteiros de `fight.ts` (`hpPoints`/`damagePoints`/`startPoints`; `pts` no estado de cada lutador). `GroupOptions.startFoesHp` (fração inicial de cada inimigo; a continuação após o Coraçãozinho segue de onde parou) e `GroupOptions.fairStart` (REGISTRO §195, opt-in — a Arena liga): nenhum inimigo abre ANTES do jogador; quem sorteou antes entra escalonado em `fase0 + FAIR_START_GAP·(1 + fase)`. `FAIR_START_GAP` (0,1 do intervalo). §196: o escudo de todos é capturado NO CAST (o tick repassado ao próximo respeita o escudo que ele tinha no cast) e os golpes de cada cast saem antes do próximo cast do mesmo instante (só a ORDEM dos eventos muda).

### `src/utils/combate/level.ts`
**Dono de:** Level, pontos e HP do Soulmon no combate v3: tetos por estágio derivados de `FORM_REQUIREMENTS.cap` (6/13/21/30/40), 1 ponto por level em ATK/DEF/SPD com teto 45% e piso 15% por atributo, base `ceil(1,5^s)`, HP automático `10·1,5^s·(1+L/10)`.
**Sincronização 09/11/2026:** `StatFloor` (`{ s, atk, def, spd }`) é o PISO DE ATRIBUTO DA EVOLUÇÃO (REGISTRO §229, campo `evoStatFloor` do save): ao evoluir, os pontos de alinhamento zeram e nos últimos 1–2 levels de Ultimate/Mega isso tirava 1 ponto de Defesa/Velocidade; o piso gravado na evolução impede que evoluir REDUZA um atributo de combate (`s` = estágio em que o piso vale; fora dele é inerte). `statMaxOfStage(s)` — o maior valor de UM atributo no estágio `s` (base + teto de pontos no último level). `sanitizeStatFloor(v)` — lê o piso do save (lixo vira `undefined`; inteiros, `s` em 1..4, cada valor limitado a `statMaxOfStage(s - 1)`: save adulterado nunca passa do que um jogador legítimo teria).
**Exports:**
- `STAGE_LEVEL_CAPS`, `MAX_LEVEL`, `MAX_SHARE`, `MIN_SHARE`, `SHARE_BOUNDS`, `HP_BASE`, `HP_LEVEL_DIVISOR`, `STAGE_FACTOR` (const).
- `StatWeights`, `Points`, `ShareBounds` (interface); `ReferenceBuild` (type).
- `REFERENCE_BUILDS`, `REFERENCE_BUILD_NAMES`, `RULER_LEVELS` (const) — a amostra declarada dos gates.
- `clampLevel`, `stageOfLevel`, `firstLevelOfStage`, `stageBase`, `autoHp`, `distributePoints`, `combatantAt`.
**Chamado por:** `combate/fight.ts`, `combate/ruler.ts`.
**Régua:** `src/utils/combate/combate.test.ts` (bloco `level` e gate 2).

### `src/utils/combate/rng.ts`
**Dono de:** Toda a aleatoriedade de uma luta v3: `mulberry32` com seed por luta, stream por lado, Box–Muller e o multiplicador AR(1) (ρ 0,9, σ 8% desde o PR3a — era 15% com o golpe cru —, piso 0,05).
**Exports:**
- `Rng` (type), `VarianceConfig` (interface).
- `mulberry32(seed)`, `sideSeed(seed, side)`, `gaussian(r)`, `ar1Multiplier(r, cfg)`.
- `PHASE_SALT`, `VARIANCE` (const).
**Chamado por:** `combate/fight.ts`, `combate/group.ts`, `combate/ruler.ts`.
**Régua:** `src/utils/combate/combate.test.ts` (vetor de conformidade `mulberry32(42)`, gates 7 e 8).

### `src/utils/combate/ruler.ts`
**Dono de:** A régua pareada do combate v3: Δ = média por seed de `tA/tB` (família × direto) − `tA/tB` (direto × direto), HP×3, tolerância ±5% e −15% para buffs no rookie.
**Exports:**
- `RULER_HP_SCALE`, `RULER_TOLERANCE`, `RULER_ROOKIE_BUFF_TOLERANCE` (const).
- `rulerBounds(family, level)`, `rulerSeed(i, cell)`, `rulerBaseline(c, seeds, cell)`, `pairedDelta(c, special, seeds, cell, baseline?)`.
- Régua área × único (PR3a): `areaDelta(family, runs, areaEfficiency?)` → `{ dWin, dTime, winSingle, winArea }`; `groupRun(...)`; `RULER_GROUP_COMP` (cópia declarada da composição da Arena até o PR3b), `RULER_GROUP_FOES`, `RULER_GROUP_GROWTH`, `RULER_GROUP_HEAL`, `RULER_RING`, `RULER_DODGE`.
**Chamado por:** ninguém ainda (só a régua).
**Régua:** `src/utils/combate/combate.test.ts` (gate 5 + prova de vermelho com dot ×1,5) e `group.test.ts` (AC7).

### `src/utils/combate/elementEffects.ts`
**Dono de:** a tabela `(família, elemento do especial) -> efeito` (REGISTRO §228). `direct` nunca tem efeito; derivado herda do primeiro componente com par na família.
**Dano contínuo por elemento (01/12/2026, §P-DOT-4-VISUAIS):** `DOT_POR_ELEMENTO` liga os 20 elementos base aos 4 visuais do `dot` (`queimadura`, `veneno`, `sangramento`, `maldicaoContinua`); só aparência, sem regra nova no núcleo. `EfeitoElemento` ganhou `sangramento` e `maldicaoContinua`. Régua: `dotVisual.test.ts` (os 273).
**Exports:**
- `efeitoDoEspecial(family, elemento)`, `efeitoVisivel(family, elemento, mecanicaLigada?)`, `EFEITOS_COM_MECANICA` (const), tipo `EfeitoElemento`.
- `comEfeitoDoElemento(sp, elemento, pesadelo?, masmorra?)` — §334: com `masmorra` a cura contínua leva `effectTuneMasmorra()` (`dungeonPlayerSide` liga fora do Pesadelo).
**Régua:** `src/utils/combate/elementEffects.test.ts`.

### `src/utils/combate/foeFamilies.ts`
**Dono de:** o ESPECIAL DOS INIMIGOS (REGISTRO §290): sorteio determinístico por chave (FNV-1a) do tipo de especial de selvagens da Arena e do Endless Rift/Masmorra e dos simulados. Champion em diante: 50% dano direto e ~10% de cada outro (buff, DoT, cura, HoT, debuff); Rookie: 75% direto e ~5% de cada. O especial que o JOGADOR escolhe não passa aqui; o Pesadelo fica fora. HoT = `shield` + `effect: 'hot'` (só núcleo de grupo; no 1v1 vira `shield`). DoT e HoT dos inimigos levam `OVER_TIME_BONUS` (1,15). **Exports:** `FoeKind`, `FOE_MIX`, `foeHash`, `foeKindOf`, `foeSpecialOf`, `foeFamilyOf`. **Chamado por:** `arena.ts` (`arenaFoe`/`arenaFoeSides` com `mix`), `dungeon.ts` (`buildDungeonWave`). **Espelho:** `functions/api/_foeFamilies.js`. **Régua:** `src/utils/combate/foeFamilies.test.ts`.

**Atualização 13/11/2026 (REGISTRO §325, aprovado pelo dono):** `SPECIAL_POWER` (1v1) com `dot` 1,15 e `spdBuff` 2; o PvE lê `SPECIAL_POWER_PVE`/`specialOfPve` (a tabela anterior, base do `PVE_FAMILY_POWER`); `PVE_FAMILY_POWER.arena.dot` 1,1. No PvE, `atkBuff`/`spdBuff`/`defDebuff` do inimigo também levam `OVER_TIME_BONUS` (×1,15 no `power`); o 1v1 (`pvp = true`) não muda. **Régua da regra do dono** (o que dura rende mais que o imediato, medido no motor real): `src/utils/combate/efeitosRegraTotal.test.ts`.

### `src/utils/combate/specials.ts`
**Dono de:** As 7 famílias de especial do combate v3 (orçamento E = 3 golpes, potência `p` calibrada no spike) e a energia (60 por fração causada, 60 por fração recebida, +2/s, dispara a 100).
**Sincronização 09/11/2026:** `SpecialEffect` (`'hot' | 'slow' | 'silence'`) e os botões `EFFECT_TUNE` (`silenceHits` 2, `silenceKeep` 1, `slowScale` 0,3, `slowKeep` 0,58, `hotScale` 1,05) / `EffectTune` / `EFFECT_TUNE_PESADELO` (Pesadelo com balanço próprio: `slowScale` 0,15, `slowKeep` 0,4) — as mecânicas novas do núcleo de GRUPO (só PvE; `fight.ts` ignora; REGISTRO §228). Só o gate `efeitosPve.medicao.test.ts` autoriza mudar os valores.
**Exports:**
- `SPECIAL_BUDGET_HITS` (const) — `3`. `OVER_TIME_BONUS` (const) — `1.15`, usado só pelos inimigos (`foeFamilies.ts`). `SPECIAL_FAMILIES`, `REFERENCE_FAMILY`, `BUFF_FAMILIES`, `SPECIAL_POWER`, `ENERGY`, `ENERGY_TRIGGER` (const).
- `SpecialFamily` (type), `Special`, `EnergyRates` (interface).
- `specialOf(family)`.
- §327 (13/11/2026): `SHIELD_DIRECT_SPECIAL_ABSORB` (const) = 0.5, `SHIELD_DOT_TICK_ABSORB` (const) = 0.5 e `SHIELD_ABSORB` (`basic` 1, `direct` 0,5, `tick` 0,5), `ShieldSource` (type), `shieldAbsorbPoints(sh, d, src)` — quanto o escudo absorve de cada fonte: o golpe básico inteiro, METADE do especial direto e METADE de cada tick de DoT (lançado antes ou depois do escudo); as duas frações arredondam para baixo, o escudo nunca come mais que a metade. Debuffs nunca passaram pelo escudo. Substitui o `shieldCap` do DoT (29/10). Espelho em `functions/api/_combate.js`.
- §334 (13/11/2026): `AREA_DOT_EFFICIENCY` (const) = 1.25 — eficiência da área só do DoT e só sobre 2+ inimigos (o que sobra num inimigo que cai antes dos 3 golpes dele se perde na área; 1,25 traz a diferença área × único de −12,0pp para −3,2pp). `HOT_SCALE_MASMORRA` (const) = 1.02 e `effectTuneMasmorra()` — a cura contínua da Masmorra (e da Fenda/Raid, que usam o motor dela) com `hotScale` próprio; Arena e Pesadelo seguem 1,05. `PVE_FAMILY_POWER.pesadelo` — o vetor do Pesadelo (= o da Masmorra, `dot` 1,4), lido por `dungeonFight` com `pesadelo: true`; `arena.dot` = 1,11. `SPECIAL_POWER.dot` (1v1) = 1,14 (gate 5 do 1v1 com o tick também no especial).
- PR3a: `AREA_FAMILIES` (`direct`, `dot`, `defDebuff`: as que miram o inimigo), `AREA_EFFICIENCY` (1: o núcleo NÃO usa a eficiência 0,9 do class-system), `PVE_FAMILY_POWER` (`arena`/`dungeon`), `CHEER`, `cheerEvents(taps, side)`, `RING_MULT_V3`, `DODGE_REDUCE_V3` (tabelas de habilidade do motor v3; o `energia.ts` ao vivo mantém as antigas até o PR3b).
**Chamado por:** `combate/fight.ts`, `combate/group.ts`, `combate/ruler.ts`.
**Régua:** `src/utils/combate/combate.test.ts` (gate 5) e `combate.v11.test.ts`.

### `src/utils/combatFx.ts`
**Dono de:** a ARTE e o RITMO das ações visuais da cena de combate (`games/BattleStage.tsx`, 02/10/2026, rodada 5/I10): qual figura de skill do elemento (`fx-<id>-<estado>`) entra em cada ação e quanto tempo dura. Não decide regra de jogo.
**Dano contínuo (01/12/2026):** `StatusFxKind` ganhou `sangramento` (glifo e folha do DoT genérico, forma `⸽`, "Bleeding"/"Sangramento"); a maldição de dano contínuo é `maldicao` com `StatusVariant` `continua` (mesma arte e rótulo). `withRealFx` escolhe o selo do DoT pelo efeito do elemento de quem o aplicou; em `useGroupBattle` o DoT que o Soulmon recebe usa o elemento do último inimigo que o lançou.
**Sincronização 09/11/2026:** `GLIFOS_PENDENTES` — lista dos glifos de status citados (`st-queimadura`, `st-veneno`, `st-silencio`, `st-lentidao` e os 11 elementos de §236: `st-peso`, `st-retardo`, `st-ferrugem`, …) que ainda não têm arte (fila em `docs/ASSETS-A-GERAR.md`; gerar no ChatGPT, não no Higgsfield): o selo mostra forma + texto até a arte chegar.
**§334 (13/11/2026):** `sceneTimeOf(events, i, leadS)` — o instante de CENA de um evento: o `tick` de DoT entra quando a ação do golpe ou do especial (`cast`) que vem logo depois dele (mesmo instante, o turno de quem carrega o DoT) começa; os outros eventos, no próprio instante. Usado por `DuelScreen` e `BossFightScreen`; o `useGroupBattle` aplica os ticks que abrem o grupo no começo da ação e mantém o número deles junto com o do golpe.
**Exports:** `fxElementId(id)` (qualquer id → um que tem arte; `planta`→`vida`, `industrial`→`aco`, sem arte → `neutro`) · `fxFrame(elemento, estado)` · `visualElementFor(texto)` (elemento VISUAL determinístico do oponente do duelo — o servidor não publica elemento) · `strikeKindForSchool(escola)` (só `combate_fisico` investe) · `VISUAL_ELEMENTS` (os 17 base), `FX_FALLBACK_ELEMENT` · `STAGE_TIMING`, `impactMs`, `totalMs` (o dano chega no impacto; movimento reduzido = flash) · `DUEL_STEP_MS` (1700, o passo do duelo fantasma; era 900 e depois 1500), `PVE_STEP_MS` (1700, o passo de cada lado no PvE — 04/10/2026), `ARENA_STRIKE_MS` (2400; era 1500), `ARENA_DEFEND_MS` (1400; era 800) · `prefersReducedMotion()` · tipo `StageActionKind`.
**Quem chama:** `games/BattleStage.tsx`, `ArenaGame`, `DuelScreen`, `TournamentPage` (`visualElementFor`).
**Cena do especial (PR18):** `SPECIAL_INTRO_MS` (1000) e `introMs(kind)` (só `special` tem pausa de apresentação; não é regra, o motor não a vê).
**FX de status (PR11, `combate-v3-01`):** `STATUS_FX` (efeito → glifo/loop/peça estática/forma em texto/nome EN+PT, 7 kinds: `buff`, `debuff`, `maldicao`, `dot`, `cura`, `hot`, `escudo`) · `FAMILY_STATUS` (`SpecialFamily` do núcleo → efeito e alvo; `direct` = nenhum; tipada em `Record<SpecialFamily, …>`, família nova sem linha não compila) · `UNREACHABLE_STATUS_FX` (`maldicao` e `hot`: prontos, inalcançáveis, Q-FX1/§2.13) · o quadro puro `emptyStatusBoard`/`castStatus`/`tickStatus`/`clearHolders`/`stageStatusOf`, e `duelStatusBoard(events, upTo, specials)` (a dobra pura dos eventos do duelo: replay e ressimulação dão o mesmo selo) (aplicar, gastar turnos, expirar) · `statusAriaLabel`/`statusLabel`/`statusShort`/`statusGlyphId`, `statusLoopId(kind, variant)` (a folha em loop por variante, como o glifo: `STATUS_FX[kind].loop` é um mapa `{ _: padrão, <variante>: folha }` ou `null`; §336) e `STATUS_LOOP_IDS` (as 13 folhas citadas), `STATUS_LOOP_CROP` (recorte de cada folha no marcador do canto, união dos 6 quadros com alfa > 24, remedido nas folhas novas de 13/11/2026), `MAX_STATUS_CHIPS` (selos por lutador e marcadores por canto do sprite) · `statusPolarity(kind)` (`buff` = cura/HoT/escudo/reforço, `debuff` = o resto; escolhe o canto do marcador do efeito) · `BoardEntry.since` (carimbo da ORDEM DE INÍCIO do efeito; renovar/recontar mantém; `stageStatusOf` entrega o mais antigo primeiro — REGISTRO §330). Só arte que já estava na `main`; sem arte, a forma e o texto do selo seguem.
**Régua:** `src/utils/combatFx.test.ts` — inventário (17 base × 6 estados, 154 × 6 no glob), fallback no neutro, e o RITMO/calibração do duelo (modelo de tempo, 04/10/2026: ~35–45 s, o especial com 3 toques/s sai antes do que sairia sozinho, 50% → 72% → teto 82%).
**Especial só em si:** `isSelfOnlySpecial(family)` — `true` quando `FAMILY_STATUS[family].target === 'self'` (a cena não anima golpe contra o inimigo; só o efeito no conjurador).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const STATUS_FX_KINDS: readonly StatusFxKind[] = ['buff', 'debuff', 'maldicao', 'dot', 'queimadura', 'veneno', 'sangramento', 'si…` — constante; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/feira.ts`
**Dono de:** o lado CLIENTE da Feira do Chefe (`PLANO-FEIRA-CHEFE.md`; servidor em `functions/api/_feira.js`), puro: tipos e sanitizadores do `evento` (boss/trail/rest), do resumo da vista (`guild.feira`), do ataque, do resgate e da instância/solução da trilha (dado do servidor nunca é confiável; nada por membro tem onde caber); `mapFeiraLog` (log do servidor `a/c/t` → `FightEvent` da `BossFightScreen`, determinístico); `FEIRA_TRAIL_MIN_MS` (espelho do piso de tempo do servidor); `feiraShownKey`/`feiraEventoAbre` (a fila só abre o que tem o que fazer). INERTE: sem `evento` os sanitizadores devolvem `null`.
**Sincronização 09/11/2026:** `feiraEnergyAt(prev, next, t)` — a ENERGIA de exibição (0..`ENERGY_TRIGGER` = 100) no instante `t`, RECONSTRUÍDA dos `cast` (o registro do servidor não traz energia): sobe de 0 até cheia exatamente no próximo especial (dono 04/11/2026: a luta da Feira mostra a barra de especial como Arena/Duelo). `SeloPanelIn`/`SeloInstance` — tipos da instância do desafio do selo (grade + opções).
**Exports:** `sanitizeFeiraEvento`, `sanitizeFeiraResumo`, `sanitizeFeiraAttack`, `sanitizeFeiraClaim`, `sanitizeFeiraTrail`, `sanitizeFeiraTrailDone`, `mapFeiraLog`, `feiraEventoAbre`, `feiraShownKey`, `FEIRA_TRAIL_MIN_MS`, `FEIRA_TRAIL_GAMES` e os tipos `Feira*`.
**Chamado por:** `utils/community.ts`, `App.tsx`, `components/guild/Feira*`.
**Régua:** `src/utils/feira.test.ts`.
**Virada do dia:** `nextPlayerDayStart(now, anchor)` — o próximo instante em que o dia do jogador vira (meia-noite na âncora do save; sem âncora, a do aparelho): a Missão/Chefe/Desafio são 1×/dia, então "quando volta a ter ação" é esta virada. Pura (`now` por parâmetro).

### `src/utils/feiraCopy.ts`
**Dono de:** a copy da Feira do Chefe, `[en, pt]` (EN primeiro) no padrão de `guildCopy.ts`, mas FORA da tabela `GUILD_COPY` de propósito (essa veta "boss"/"chefe"/dígitos). Tom caloroso, sem cobrança; a régua própria está em `FeiraEventoSheet.render.test.tsx`.
**Exports:** `feiraText(language, key, vars?)`, `FeiraKey`, `FEIRA_COPY`.
**Chamado por:** `FeiraEventoSheet.tsx`, `FeiraTrailPlay.tsx`, `FeiraMisterio.tsx`.
**Régua:** `FeiraEventoSheet.render.test.tsx` (bloco `copy`).

### `src/utils/feiraDesafio.ts`
**Dono de:** o desafio do DIA da Feira (dono, 04/11/2026): a volta da Missão grava `{ day, k, done }` em `STORAGE_KEYS.FEIRA_DESAFIO` (aparelho, nunca no save); `feiraDesafioStatus` diz `open`/`done` no mesmo dia do jogador e `escaped` em outro dia sem luta ("O inimigo apareceu, mas escapou").
**Exports:** `feiraDesafioStatus`, `sanitizeFeiraDesafio`, `readFeiraDesafio`, `recordFeiraDesafio`, `markFeiraDesafioDone`, `FeiraDesafio`, `FeiraDesafioStatus`.
**Chamado por:** `App.tsx` (volta da Missão), `GuildSheet.tsx` (`SalaFeira`), `FeiraEventoSheet.tsx` (lutou/cumpriu).
**Régua:** `src/utils/feiraDesafio.test.ts`, `GuildSheet.feira.chefe.render.test.tsx`.

### `src/utils/feiraVolta.ts`
**Dono de:** o resultado da volta da Missão guardado até o jogador vê-lo (bug do dono, 12/11/2026: "mandei investigar, ele voltou, abri a Feira e apareceu investigar de novo"): a volta grava `{ day, seen, kind, ... }` em `STORAGE_KEYS.FEIRA_VOLTA` (aparelho, nunca no save); a sala mostra "Ver o que ele achou" até `seen` e só então libera "Mandar investigar" (a trava de 1 por dia segue do servidor).
**Exports:** `sanitizeFeiraVolta`, `readFeiraVolta`, `feiraVoltaDoDia`, `feiraVoltaPendente`, `recordFeiraVolta`, `markFeiraVoltaSeen`, `FeiraVolta`.
**Chamado por:** `App.tsx` (volta da Missão), `GuildSheet.tsx` (`SalaFeira`).
**Régua:** `GuildSheet.feira.voltaPendente.render.test.tsx`, `saveCompat.contract.test.ts`.

### `src/utils/funSession.ts`
**Dono de:** a sessão dos minijogos de DIVERSÃO do Salão (dono, 04/11/2026): 1 energia da Home abre 3 rodadas (dino/ppt/match3/barrage) por 30 min; depois cobra de novo. Porta única pura `startFunRound` (sobre `setEnergy`); save `funSession` opcional.
**Exports:** `startFunRound`, `funSessionStatus`, `funRoundRefusal`, `activeFunSession`, `sanitizeFunSession`, `isFunGame`, `formatMmSs`, `FUN_SESSION_COST`, `FUN_SESSION_ROUNDS`, `FUN_SESSION_MS`, `FUN_GAMES`.
**Chamado por:** `App.tsx` (`play.funSession`), `AreaView.tsx` (`startSalao`), `PlaySheets.tsx` (`FunSessionLine`), `GameStateContext.tsx` (`hydrateSave`).
**Régua:** `src/utils/funSession.test.ts`.

### `src/utils/feiraNotificacao.ts`
**Dono de:** o aviso local "Seu Soulmon voltou da investigação na feira" na hora da volta da Missão: APK = `SoulmonAlarm` (hora do dia), web = timer com permissão já concedida; só com o interruptor de notificações ligado; cancelado quando a volta é registrada.
**Exports:** `scheduleFeiraVolta`, `cancelFeiraVolta`, `feiraVoltaCopy`, `hhmmOf`, `FEIRA_VOLTA_TAG`, `FeiraVoltaDeps`.
**Chamado por:** `App.tsx` (efeito da Missão).
**Régua:** `src/utils/feiraNotificacao.test.ts`.

### `src/utils/feiraCredit.ts`
**Dono de:** o crédito da Feira no aparelho UMA vez por recibo (`creditFeiraOnce`): usa a memória de recibos de `guildClaimLocal` (a mesma do resgate semanal); `apply` roda fora de updater e o recibo só é gravado depois dele (se `apply` lançar, tenta de novo). Reabrir a folha ou receber o 409 `already claimed` (mesmo recibo) não credita de novo.
**Exports:** `creditFeiraOnce(credit, apply)`, `FeiraCredit`.
**Chamado por:** `FeiraEventoSheet.tsx` (que repassa a `App.handleFeiraCredit`).
**Régua:** `src/utils/feira.test.ts`, `FeiraEventoSheet.render.test.tsx`.

### `src/utils/fighterIdentity.ts`
**Dono de:** a IDENTIDADE DE COMBATE do lutador (fix/identidade-lutador, contexto §2.30): UM golpe básico (elemento PRINCIPAL = `elementoDominante`, base ou par, + forma da escola da skill básica) e UM especial (elemento, escola, forma e família próprios), idênticos em Arena, Masmorra, Pesadelo, Duelo e Torneio e iguais ao que o oponente vê no PvP. Nenhuma tela deriva isso sozinha (guarda de grep: `fighterIdentity.owner.test.ts`).
**Exports:** `fighterIdentity(par, fallbackElement)` (o SEU lado, da ficha do estágio; sem ficha, o fallback é o dominante do oráculo e a forma sai do elemento) · `fighterIdentityFromFx(fx, fallback)` (o `fx` que o servidor publica do save; elemento só vale se está na lista fechada de 153) · `fxDoLutador(par)` (o mesmo `fx` para o treino local) · `elementoDoBasico(par)` · tipos `FighterIdentity`, `FighterStrike`, `FighterFx`.
**Espelho:** `functions/api/_duel.js` (`elementoDoBasico`, `ELEMENTOS_FICHA`, `duelSide().fx.elBasica/elEspecial`), travado por `fighterIdentity.parity.test.ts`.
**Quem chama:** `ArenaGame`, `DungeonGame`, `NightmareBattle`, `DuelScreen`, `TournamentPage`, `arena/DueloSheet`.
**Régua:** `src/components/fighterIdentity.contract.test.tsx` (as telas, vermelho→verde), `src/utils/fighterIdentity.parity.test.ts`, `src/utils/fighterIdentity.owner.test.ts`.
**Atualização 13/11/2026 (REGISTRO §332):** o TIPO do ataque básico (corte × splash) do OPONENTE no PvP não muda com Coroa/Amuleto/Garra; só as Luvas trocam. `FighterFx` ganha `orig` (família/elementos SEM esses itens, publicado pelo servidor só quando algum está equipado) e `golpe` (o ataque das Luvas, lista fechada `HEX_STRIKES`); os dois são só visuais e campo ausente = comportamento antigo. `fighterIdentityFromFx` aplica `golpe` (forma + acabamento do básico, espelho de `strikeParts`); novos exports `fighterIdentitySemItensFromFx(fx, fallback)` (a identidade do `orig`, base do sorteio) e `tipoDoBasicoPvp(id, semItens, elementoVisual)` (o que o `DuelScreen` desenha no básico, dos dois lados). Régua: `src/utils/fighterIdentity.pvpTipo.test.ts` (oponente com Coroa = sem Coroa; Luvas trocam; servidor == cliente; duelo idêntico com/sem os campos).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function comGolpeEspecial(id: FighterIdentity, golpeEsp: unknown): FighterIdentity` — função. O HEX Especial sobre uma identidade pronta (golpe ausente ou desconhecido = a mesma).

### `src/utils/combatV3Art.ts`
**Dono de:** a carga SOB DEMANDA da arte do Combate v3 usada pelos FX de status e pelo círculo de cast (PR11): `import.meta.glob` sem `eager` sobre `assets/soulmon/combate-v3/status/st-*`, `fx/fx-*-loop-sheet`, `fx/fx-cast-circle` e as peças `fx/fx-heal`/`fx/fx-shield`. Nada entra no chunk de entrada; sem a peça (ou com falha de rede) devolve `undefined` e quem desenha cai no CSS.
**Exports:** `loadCombatV3Art(id)` (Promise, nunca rejeita) · `combatV3ArtNow(id)` · `COMBAT_V3_ART_IDS` · `resetCombatV3ArtCache()` (testes).
**Quem chama:** `components/games/useCombatV3Art.ts` (e `combatFx.status.test.ts` para provar que a tabela só cita arte instalada).
**Régua:** `src/utils/combatFx.status.test.ts`, `src/components/games/BattleStage.status.test.tsx` (sem arte × com arte).

### `src/utils/fxFacing.ts`
**Dono de:** PARA ONDE A ARTE de cada FX de ataque olha e o espelho que cada caso recebe (REGISTRO §151, 20/10/2026). O espelho nunca é escolhido por lado ("inimigo espelha"): é `arte ≠ sentido do golpe`. Convenção: projétil = cabeça; corte = bojo do crescente; `defended` = para onde o golpe recebido anda; cast/aura/impact simétricos. O jogador golpeia para a direita, o inimigo para a esquerda.
**Exports:** `fxFacing(elementId, estado)` (`'R' | 'L' | 'S'`, da arte que de fato é desenhada, com o fallback `neutro`) · `fxMirror(elementId, estado, travel)` · `orbPose(elementId, travel, angDeg)` (`{rot, flip}`, nunca de cabeça para baixo) · `travelOf('me' | 'foe')` · `DIRECTIONAL_FX_STATES` · tipos `FxFacing`/`FxTravel`.
**Quem chama:** `components/games/BattleStage.tsx` (projétil, corte, escudo-fallback) e `components/Match3Game.tsx` (projétil).
**Régua:** `src/utils/fxFacing.contract.test.ts` (remede os PNG, cobre 155 elementos × orb/slash/defended × jogador/inimigo, exige o espelho do inimigo inverso ao do jogador e a fiação no palco).

### `src/utils/fxFacingTable.ts`
**Dono de:** a tabela GERADA de direção da arte (`node scripts/fx-facing.mjs` mede os PNG de `fx-ataque/` e `pesadelo/`; não editar à mão). Três letras por elemento: orb · slash · defended (`R`/`L`/`S`).
**Exports:** `FX_FACING_TABLE`.
**Quem chama:** só `utils/fxFacing.ts`.
**Régua:** `src/utils/fxFacing.contract.test.ts` (reprova tabela velha).

### `src/utils/soulmonOverrides.data.ts` (13/11/2026)
**Dono de:** os DADOS da Tabela de Soulmons editada pelo dono (tipo de ataque por forma, flutua/flip, trocas de linha; REGISTRO §354), gerados da planilha do dono.
**Exports:** a tabela de overrides consumida por `soulmonOverrides.ts`.
**Chamado por:** `src/utils/soulmonOverrides.ts`.
**Régua:** `src/utils/soulmonOverrides.test.ts`.

### `src/utils/soulmonOverrides.ts`
**Dono de:** os ajustes do dono POR FORMA vindos da Tabela de Soulmons (REGISTRO §333, 13/11/2026). Chave = chave do bestiário (`<id>-<estágio>`; ultra = `<id>-ultra`).
**Exports:**
- `AtaqueTipo` — `'ranged_corte' | 'ranged_splash' | 'melee_corte' | 'melee_splash'`; `ATAQUE_TIPO_MOTOR` — cada tipo em forma (`ranged`/`melee`) × acabamento (`corte`/`concussao`; splash = concussão).
- `ATAQUE_TIPO_OVERRIDE`, `ataqueTipoOverride(formKey)` — o tipo do ataque BÁSICO do inimigo; `foeStrikeForm(el, 'basica', formKey)` (`combatFx.ts`) e `meleeImpactOf({ ..., formKey })` (`combate/golpeImpacto.ts`) leem primeiro e caem na regra derivada sem linha. O especial não muda.
- `flutuaDe(formKey)`, `flipDe(formKey)`, `FLUTUA_ALTURA` (0,08 da altura) — bandeiras de sprite, padrão desligado (nenhuma ligada no export de 13/11).
- `ELEMENTO_FORMA_OVERRIDE` — elemento trocado pelo dono; aplicado no `ENEMY_ROSTER` (troca `element` e componentes; golpes, arte e chave ficam). `PERSONALIDADE_OVERRIDE` — só rótulo.
**Dados:** `soulmonOverrides.data.ts`, GERADO por `node scripts/gerar-soulmon-overrides.mjs <export.csv>` (aceita o formato posicional e o com cabeçalho `id,...,ataque_tipo,...,flutua,flip`).
**Quem chama:** `combatFx.ts`, `combate/golpeImpacto.ts`, `enemyRoster.ts`; a chave vem de `arenaFoeFormKey` (Arena), `enemy.stage` (Masmorra, Fenda).
**Régua:** `src/utils/soulmonOverrides.test.ts` (sem id velho, override vence, elementos válidos, linha do Salsolura intacta), `src/utils/soulmonOverrides.flags.test.ts`.

### `src/utils/spriteFeetTable.ts`
**Dono de:** a tabela GERADA de onde fica o PÉ de cada sprite de criatura (`node scripts/sprite-feet.mjs` mede o último pixel opaco, alfa > 16, dos PNG de `lines/`, `bosses/`, `dino/` etc.; não editar à mão). Chave = nome do arquivo sem extensão; valor = base visível em milésimos da altura. Existe porque os PNG têm até ~25% de linhas transparentes embaixo e o layout ancorava a sombra pela caixa — o bicho flutuava acima dela.
**Exports:** `SPRITE_FEET_TABLE`.
**Quem chama:** só `utils/spriteScale.ts` (`knownBottomOf` / `groundDropPx`); a arte que chega por URL (sprite do jogador) é medida em runtime pelo canvas.
**Régua:** `src/utils/spriteFeet.contract.test.ts` (remede os PNG e falha se algum sprite do roster ficar acima da tolerância).

### `src/utils/combatArt.ts`
**Dono de:** a arte da CENA de combate por elemento (rodada 2 do Higgsfield, 04/10/2026, `assets/soulmon/combate/`): 17 cenários 9:16 (`bg-<base>.png`, 360×640 ampliados com `pixelated` — a 1080×1920 o WebP passava do teto de 400 KB), 17 escudos levantados (`escudo-<base>.png`, 128²) e a plataforma sob os pés (`sombra-clara`/`sombra-escura`, 256×96). Só os 17 base têm arte: derivado → 1º componente (`DERIVED_ELEMENT_PAIRS`), `planta` → `vida`, `industrial` → `marcial`; `neutro` → `undefined`.
**Sincronização 09/11/2026:** `combatSceneBgDaCamada(id, layer)` — o cenário de uma CAMADA da masmorra: o próprio do elemento; sem arte própria, o do elemento BASE que o compõe, girando pela camada (camada ímpar = 1º componente, par = 2º; antes era sempre o 1º). Chamado por `components/DungeonGame.tsx`.
**Exports:** `combatBaseElement(id)` · `combatSceneBg(id)` (`url(…) center/cover <cor média>` ou `undefined`) · `combatShield(id)` · `combatGlowColor(id)` (hex do brilho do especial = cor do elemento; `undefined` sem assinatura) · `combatGlowPair(id)` (`[brilho externo, brilho de trás]` = 1º e 2º componente do misto, ou a mesma cor no base) · `sceneBgDoElemento(id, urls, medias)` (núcleo puro do cenário próprio do fundido) · `COMBAT_BG_COUNT`, `COMBAT_SHIELD_COUNT`.
**Quem chama:** só `games/BattleStage.tsx` (chunk preguiçoso da luta — não importar do chunk de entrada). Regra do cenário: `BattleStage` recebe `sceneElement`; Arena e Duelo passam o elemento do INIMIGO (luta-se no terreno dele); Pesadelo e Masmorra não passam (cena fixa / cenário por andar). O escudo do DEFENSOR substitui o flash `defended` do FX no bloqueio (sem arte → `defended`).
**Régua:** `src/utils/combatArt.test.ts` (17 + 17, mapeamento, plataforma, e os 154 ícones de elemento) + `games/BattleStage.test.tsx` (escudo, fallback neutro, camada do cenário).
**Cenário próprio do elemento fundido (30/10/2026; +151 compostos `.webp` 450×800 em 11/11/2026, `tools/instalar-cenarios-masmorra-compostos.py`, cores em `combatArtElementoMedias2.data.ts`):** `combate/elemento/<id>.{png,webp}` (glob) vem ANTES do `bg-<base>`; `sceneBgDoElemento` é o núcleo puro. `combatArtElementoMedias.data.ts` (cor média por id) é GERADO por `tools/instalar-cenarios-elemento.py`, que lê sempre `E:/Soulmon-assets/gerados-2026-10-29/combate-elementos/` (idempotente).
**Mudou (30/10/2026):** ⚰️ `combatShadow` e as imagens `combate/sombra-clara.png`/`sombra-escura.png` (a plataforma sob os pés) saíram do módulo; a assinatura de cor do elemento vem de `elementVisual.data.ts` (CIELAB → hex com luminosidade mínima). `bg-` base próprio de `fada`, `industrial` e `planta` (o fallback de domínio só vale para save sem a arte).

### `src/utils/combatArtElementoMedias2.data.ts`
**Dono de:** a cor média dos 151 cenários compostos de 11/11/2026 (`ELEMENTO_BG_MEAN_V2`). GERADO por `tools/instalar-cenarios-masmorra-compostos.py`; `combatArt.ts` mescla com `ELEMENTO_BG_MEAN`.

### `src/utils/combatArtElementoMedias.data.ts`
**Dono de:** a cor MÉDIA (`#rrggbb`) do cenário próprio de cada elemento FUNDIDO, usada como fundo-base atrás do PNG. GERADO por `tools/instalar-cenarios-elemento.py` — não editar à mão.
**Exports:** `ELEMENTO_BG_MEAN: Record<string, string>` (id do elemento fundido → cor média).
**Chamado por:** `src/utils/combatArt.ts` (`sceneBgDoElemento`; sem entrada, o fundo cai em `#1c3a40`).

### `src/utils/energia.ts`
**Dono de:** a ENERGIA e as mecânicas ativas do PvE (04/10/2026, REGISTRO §20.10). **O modelo:** cada lutador tem UMA barra de energia (0–`ENERGY_MAX` = 100) que enche por ataque DADO (+9), ataque SOFRIDO (+7) e, só o pet do jogador, pelo CHEER: a "barra de cheer" é o medidor de TOQUES (`CHEER_TAPS_FULL` = 24, lento) que, ao encher, despeja energia no pet e zera (o excedente fica). Energia cheia = o ESPECIAL no golpe seguinte. As constantes de energia são IMPORTADAS de `functions/api/_duel.js` (uma regra, um arquivo): o PvP e o PvE enchem do mesmo jeito.
**Exports:** `ENERGY_MAX`/`ENERGY_DEALT`/`ENERGY_TAKEN`/`ENERGY_CHEER`/`CHEER_TAPS_FULL`/`CHEER_TAPS_CAP` · `addEnergy(e, 'dealt' | 'taken' | 'cheer')`, `spendEnergy`, `energyFull`, `energyRatio` · `cheerTap(meter)` → `{ meter, discharged }`, `cheerRatio` · **PvE no núcleo v3:** as contas de dano do motor antigo (`PVE_HP_SCALE`, `pveStrikeDamage`, `pveFoeHitDamage`, `RING_MULT_PRE_V3`, `DODGE_REDUCE_PRE_V3`…) SAÍRAM no PR4 — o dano é do núcleo (`utils/combate/`) e das regras de `utils/dungeonFight.ts`/`utils/arena.ts` · **O ANEL** (o especial do pet): `RingGrade` (`ruim` ×0,92 / `bom` ×1 / `otimo` ×1,08, `RING_MULT`, a tabela do núcleo), `ringSpec(seed, n)` (velocidade 1,5–2,1 s pela semente), `ringScale(t, spec)`, `ringGrade(tapMs, spec)` (ótimo ±120 ms, bom ±320 ms do instante em que o anel encosta no alvo; sem toque = ruim) · **A ESQUIVA** (o especial do inimigo): `DodgeGrade` (`nada` 0% / `bom` 20% / `otimo` 35% de redução, `DODGE_REDUCE`, a tabela do núcleo), `dodgeSpec(seed, n)` (carga de 1–1,5 s e voo de 1 s), `dodgeGrade(swipeMs, spec)` (só vale com o projétil no ar; os últimos 500 ms antes do impacto são ótimos).
**Quem chama:** `games/useGroupBattle.ts`, `DungeonGame`, `NightmareBattle`, `ArenaGame`, `utils/arena.ts` (a tabela do anel e da esquiva), `TorcidaKit`.
**Régua:** `src/utils/energia.test.ts` — o modelo, o anel e a esquiva (determinísticos pela semente; as tabelas são as do núcleo). A simulação da Masmorra e do Pesadelo mora em `dungeon.v3.test.ts` e `nightmares.v3.test.ts`; a da Arena, em `arena.v3.test.ts`.

### `src/utils/autoDefesa.ts`
**Dono de:** a DEFESA AUTOMÁTICA do pet (TORC-3, 02/10/2026): o dono tirou a esquiva por `TimingBar`; o Soulmon se defende sozinho na Masmorra, no Pesadelo e no Duelo da Arena. Devolve a precisão equivalente da barra (0..1), então a conta de dano de cada modo não muda.
**Exports:** `TIMING_DODGE_ENABLED` (`false` — a barra e o ramo antigo ficam guardados atrás dela) · `AUTO_DEF_MEAN` (0,70) · `AUTO_DEF_SPREAD` (0,25) · `AUTO_DEF_PERFECT` (0,92) · `AUTO_DEF_PARTIAL` (0,6) · `defenseRoll(seed, n)` (sorteio determinístico) · `autoDefense(roll, { bonus, perfect })` → `{ acc, outcome }` · `jeitoDefesaBonus(jeito)` · `newDefenseSeed()`.
**Quem chama:** `DungeonGame`, `NightmareBattle`, `ArenaGame`.
**Régua:** `src/utils/autoDefesa.test.ts` (regra pura, determinismo, paridade com `sampleAcc` da Arena), `DungeonGame.defesaAuto.render.test.tsx`, `NightmareBattle.render.test.tsx`, `ArenaGame.torcida.render.test.tsx`.

### `src/utils/dungeonFight.ts`

**Acréscimo de 11/10/2026:** `DUNGEON_AUTO_SKILL` (`media`), `autoRingGrade(fightSeed, n)`/`autoDodgeGrade(fightSeed, n)` — a nota do especial AUTOMÁTICO da Masmorra (sorteio com semente sobre as chances de `ARENA_SKILL_ODDS.media`; igual na tela, em qualquer velocidade e na conta fora do app).
**Dono de:** a regra de UMA luta da Masmorra e do Pesadelo no núcleo v3 (PR4, contexto §2.18) — a MESMA que as telas jogam e que a simulação do balanço mede, para uma não divergir da outra: o jogador (`soulCombatant` com o HP do ofício, o especial da família da escola, alvo único), o inimigo (`dungeonFoe`), a defesa automática como `hitScale` do inimigo (0 na defesa perfeita, senão (1 − acc)/0,3), o contra-ataque do ofício no próximo básico, o anel (× `PVE_FAMILY_POWER.dungeon`) e a esquiva (`1 − DODGE_REDUCE`) como multiplicadores de cast.
**Sincronização 09/11/2026:** `DungeonPlayerCfg.efeitoElemento` e `pesadelo` (§228): o especial do jogador passa por `comEfeitoDoElemento(specialOf(família), efeitoElemento, pesadelo)` (`combate/elementEffects.ts`) — só entram os efeitos de `EFEITOS_PVE_LIGADOS` (`combate/elementEffects.ts`; a medição `efeitosPve.medicao.test.ts` decide quais); no Pesadelo valem os botões `EFFECT_TUNE_PESADELO`.
**Exports:** `dungeonFight(jogador, inimigo, semente)` → `{ player, foes, seed, hitScale, castScale }` · `dungeonPlayerSide`, `dungeonFightSeed`, `dungeonFamily` · `playSequence`, `ladderRefs`, `nightmareRefs`, `simulateDungeonRunV3`, `simulateNightmareV3`, `nightmareFight`, `NIGHTMARE_KNOBS`, `simulateNightmareScenario`, `SCENARIO_FULL`, `SCENARIO_NONE` (o motor dos gates de `dungeon.v3.test.ts`/`nightmares.v3.test.ts`; habilidade `nenhuma`/`media`/`boa` e torcida `nenhum`/`teto`) · tipos `DungeonPlayerCfg`, `DungeonFight`, `SequenceConfig`, `SequenceResult`, `DungeonRunResult`.
**Quem chama:** `DungeonGame`, `NightmareBattle`, os testes v3.
**Régua:** `src/utils/dungeon.v3.test.ts`, `src/utils/nightmares.v3.test.ts`, `src/utils/profissaoMasmorra.v3.test.ts`.

### `src/utils/dungeon.ts`
**02/10/2026 (E2):** `canBuyDeepStart(nível, bits, alcançado)` e `buyDeepStart(...)` só liberam até o nível já CUMPRIDO (`getDungeonReached`/`recordDungeonReached`, chave `DUNGEON_REACHED`, não reseta na semana; só concluir a descida grava) — não dá para pular pagando (`REGISTRO-DE-DECISOES` §20).
> ⚠️ 30/09/2026: `DUNGEON_BITS_FACTOR` (0,4) — Bits por inimigo e o custo de começar mais fundo (`DEEP_START_BASE_COST` = 16) passam por ele (decisão do dono, `BALANCO-MINIJOGOS.md` §4).
> ⚠️ 14/11/2026: `DUNGEON_BITS_FACTOR` **0,4 → 0,2** (dono, REGISTRO §372; `BALANCO-MINIJOGOS.md` §6): bônus de camada 2/3/4/5/6, os 5 primeiros andares ~70–84 Bits; o teto de 150 chega no 8º–9º andar.
**Dono de:** a tabela de inimigos RELATIVA ao level do jogador (`DUNGEON_SLOTS`, `DUNGEON_FLOOR_GROWTH`, `dungeonFoe`; Combate v3, PR4), a montagem de onda e a progressão de dificuldade da Masmorra — sem gate de HP nem limite diário. A regra de UMA luta (jogador, defesa, anel, ofício) e a simulação do balanço vivem em `src/utils/dungeonFight.ts`.
**Exports:**
- `DungeonFoeKnobs` (tipo dos botões de `dungeonFoe`: `DUNGEON_SLOTS`, `DUNGEON_FLOOR_GROWTH`, `DUNGEON_MIN_HITS`).
- `DUNGEON_SLOTS` — os 6 slots da escada (baby-i..mega): `hp` e `power` relativos ao espelho balanceado do level do jogador; o mega solta um especial `direct`. Recalibrados no PR4 com a energia carregada (contexto §2.18). (`PLAYER_STATS` e `playerStatsFor` saíram: o jogador é `soulCombatant`.)
- `DUNGEON_FLOOR_GROWTH` (`{ hp: 0,14, power: 0,11 }`) — o que cada andar soma, em golpes.
- `DUNGEON_MIN_HITS` (3) e `function dungeonFoe(L, slot, floor, knobs?): FightSide` — o inimigo do slot no andar, com o piso de 3 golpes do ataque mais forte do level.
- `DungeonEnemy` (interface) — campos: `name`, `stage`, `sprite`, `points`, `slot`, `floor`, `foe` (o `FightSide` do núcleo) e, só nas criaturas novas (15/10/2026, §67), `element`, `basico`, `especial` (`novosSoulmon.ts`). Saíram `hp`, `atk`, `speed` e `dmgReduction`.
- `EnemyTier` (type) — `'baby-i' | 'baby-ii' | 'rookie' | 'champion' | 'ultimate' | 'mega'`
- `LADDER_TIERS` — `['baby-i', 'baby-ii', 'rookie', 'champion', 'ultimate', 'mega']`
- `HEART_DROP_CHANCE` (`0.05`) — chance de coraçãozinho por inimigo derrotado; exportada na minimal-ui F5 para a folha-porta da Masmorra (`play/PlaySheets.tsx`) dizer o que pode cair.
- `DUNGEON_BITS_FACTOR` (`0.2` desde 14/11/2026, REGISTRO §372; era `0.4` desde `78146c6c`, 30/09/2026) — o FATOR DE BITS da Masmorra, decisão do dono (`docs/BALANCO-MINIJOGOS.md` §4): uma run completa pagava 327–417 Bits, 2–3× o teto diário de minijogo (`MINIGAME_BITS_PER_DAY`, 150); com 0,4 fica perto do teto. É UM número, aplicado nos DOIS lugares que pagam (Bits por inimigo em `buildDungeonWave` e o bônus de andar `clearBonus` da `DungeonGame`) e no custo de começar mais fundo (`DEEP_START_BASE_COST`), para a proporção ganhar/gastar não mudar. Régua: `utils/mente/balanco.test.ts`.
- `function buildDungeonWave(level: number, petStage: string, rng?, playerLevel?): DungeonEnemy[]` — a onda de um andar (`level` = base semanal + andar − 1): uma criatura por tier, o sabor sorteado com o `rng` da run (`mulberry32(semente ^ andar)`, nunca `Math.random`; sem `rng` é determinístico pelo andar) e a força de `dungeonFoe(playerLevel, slot, level)`. `points` de cada inimigo = `max(1, round(base.points × ptsMult × DUNGEON_BITS_FACTOR))` (era `max(2, round(base.points × ptsMult))`).
- `function getDungeonDifficulty(): number` — Base dungeon level (floor 1's difficulty). Resets to 1 each week.
- `DEEP_START_BASE_COST` (`Math.round(40 × DUNGEON_BITS_FACTOR)` = 16; era 40 fixo) — WP4.5 — O SUMIDOURO RECORRENTE DE BITS: descer mais fundo. Até aqui os Bits só tinham compras ÚNICAS (decoração, cenários), então quem joga muito acumula uma moeda que não compra mais nada — e moeda que não compra nada deixa de ser recompensa.
- `function deepStartCost(currentLevel: number): number` — Custo em Bits para começar `currentLevel` andares mais fundo: `DEEP_START_BASE_COST × nível`.
- `DEEP_START_MAX_LEVEL` — Teto do que se pode comprar. Sem ele, alguém com Bits suficientes começaria numa base impossível e perderia a run no primeiro inimigo — o que não é desafio, é dinheiro queimado por uma tela que deixou.
- `function canBuyDeepStart(currentLevel: number, bits: number): boolean` — Pode comprar o início mais fundo? Exige nível abaixo do teto (`DEEP_START_MAX_LEVEL`) e Bits suficientes.
- `function setDungeonDifficultyAtLeast(level: number): number` — Raise the persisted base level to at least `level` (called on run completion).
- `function getDungeonBest(): number` — Melhor placar já registrado (`DUNGEON_BEST` no localStorage), 0 por padrão.
- `function recordDungeonScore(score: number): number` — Record a run's score; returns the (possibly new) best.
- `function rollDungeonHeartDrop(bonusChance = 0): boolean` — Roll for a heart drop (capped per day). Returns true when one dropped.
**Chamado por:** `src/App.tsx`, `src/components/DungeonGame.tsx`, `src/components/NightmareBattle.tsx`, `src/components/play/PlaySheets.tsx`, `src/utils/nightmares.ts`
**Régua:** `dungeon.deepStart.test.ts`, `dungeon.derrotaNaoCobra.test.ts`, `mente/balanco.test.ts` (`DUNGEON_BITS_FACTOR`)
**Avisos do arquivo:**
- ⚠️ Até 06/09/2026 o cabeçalho afirmava reset mensal, limite diário de jogo e gate de HP na entrada — os três eram falsos (e `handleDungeonLose` já era um callback vazio). Número de balanceamento aqui muda Masmorra, Pesadelo e Arena ao mesmo tempo, e nenhum dos três avisa.
**Regra de negócio:** A Masmorra não cobra coração e não tem gate de entrada nem limite diário. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/dungeonIdle.ts`

**Dono de:** a descida idle da Masmorra (08/10/2026) — constantes `DUNGEON_AUTO_FIGHT_MS` (4000), `DUNGEON_FIGHTS_PER_FLOOR` (6), `DUNGEON_MILESTONE_FLOOR` (5), `DUNGEON_HP_REGEN_FULL_HOURS` (4), `DUNGEON_MIN_HP_TO_ENTER_PCT` (25). **Exports:** `hpAgora(state, now)` (HP por timestamp, nunca > 1), `gravarHp`, `podeDescer`, `msAteDescer`, `posicaoDaLuta`, `formatarEspera`, `sanitizeDungeonHp`. Puro, sem imports. Régua: `dungeonIdle.test.ts`.
**Sincronização 09/11/2026:** `DUNGEON_RETURN_EVERY` = 2 (era 5; o dono passou para 2 em 09/11/2026, REGISTRO §31 emenda): o PONTO DE RETORNO — `startLayerFor(record, cap)` recomeça a descida em `1 + DUNGEON_RETURN_EVERY · ⌊min(recorde, cap − 1) / DUNGEON_RETURN_EVERY⌋`, no máximo 1 camada abaixo do recorde. Desacoplado do marco de PRÊMIO (`DUNGEON_MILESTONE_FLOOR`/`isMilestoneLayer`), que segue em 5: economia igual.

**Acréscimo de 11/10/2026 (REGISTRO §36):** `DUNGEON_SPEEDS` (1/2/3), `sanitizeDungeonSpeed`, `nextDungeonSpeed` · `DUNGEON_AWAY_MAX_HOURS`/`DUNGEON_AWAY_MAX_MS` (8 h) · `DungeonAway`/`DungeonAwayPlayer` (o registro `dungeonAway` do save), `sanitizeDungeonAway` (registro inteiro ou `undefined`), `soulmonNaMasmorra(state)` (o critério único de "ocupado").
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const DUNGEON_DEATH_COOLDOWN_MS = 30 * 60_000;` — constante. S44 (dono, 06/12/2026): ao zerar o HP, 30 min de pausa; só depois dela dá para tentar de novo.
- `function gravarHpOuMorte(frac: number, now: number): DungeonHpRecord` — função. Onde a descida TERMINA por HP zero: grava a morte (abre a pausa de 30 min, S44).
- `function passPortalLayer<T extends DungeonDailyState>(prev: T, nowMs: number): T` — função. Atravessa uma camada de PORTAL (sem combate): NÃO gasta energia, mas conta como camada do dia (o lastro do ranking no servidor é a contagem).
- `interface DungeonHpRecord { frac: number; at: number; deadAt?: number }` — tipo. Quando o HP chega a zero a descida PARA e abre a pausa de 'DUNGEON_DEATH_COOLDOWN_MS': 'deadAt' guarda o instante (S44).

### `src/utils/dungeonReturnSummary.ts`

**Dono de:** o resumo da volta SOZINHA do Soulmon da Fenda (descida que acabou fora da tela). **Exports:** `DungeonReturnSummary` (`layers`, `bits`, `fragments`, `hearts`, `glitchtama`, `ended`), `sanitizeDungeonReturnSummary` (leitura tolerante: save antigo não tem o campo, lixo vira `undefined`). Mora no save (`dungeonReturnPending`) até o jogador fechar o aviso; fechar o app não o perde. **Chamado por:** `DungeonReturnModal`, `useDungeonReturn`, `GameStateContext`.

### `src/utils/dungeonScreenOpen.ts`

**Dono de:** "a tela da Fenda (`DungeonGame`) está montada?" — store de módulo lido pelo `App` com `useSyncExternalStore`. **Exports:** `marcarTelaMasmorra()` (devolve o desfazer), `telaMasmorraAberta()`, `assinarTelaMasmorra(f)`. Com a tela montada ELA é a dona da conta da descida; o retorno automático da Home não pode disparar junto (creditaria a mesma descida 2×).

### `src/utils/gameChallenge.ts`

**Dono de:** o contrato do MODO DESAFIO dos jogos (Calabouço, beta3). **Exports:** `GameChallenge { goal, onResult(won) }`. Com a prop o jogo NÃO paga Bits, NÃO grava recorde e NÃO mostra/submete ranking; só devolve vitória/derrota. Sem a prop o jogo é o normal. **Chamado por:** `mente/types.ts` (`EarningGameProps.challenge`) e `RogueDungeon`.

### `src/utils/bestiaryMigrate.ts`

**Dono de:** a ponte do bestiário do save antigo (`<linha>-<tier>`, ex.: `kaelen-champion`) para o novo (`<id>-<estágio>`, `enemyRoster.ts`), para 20/36 não virar 0/155 (QA 25/10/2026). **Exports:** `LEGACY_LINE_TO_NOVO` (9 linhas antigas → 9 criaturas distintas), `migrateBestiaryKey(key)` (`null` se já é nova/desconhecida; `baby-i`/`baby-ii` viram `rookie`), `migrateBestiary(keys)` (antigas mantidas + novas acrescentadas, idempotente). **Chamado por:** `GameStateContext` (carga do save). **Régua:** `bestiaryMigrate.test.ts`.

### `src/utils/dungeonAway.ts`

**Dono de:** a conta PURA de quem ficou fora da masmorra (REGISTRO §36). **Exports:** `applyDungeonAway(estado, nowMs, { heartsLeft?, retire? })` → `{ next, report }` (rejoga a descida luta a luta pelo motor da tela, com o especial automático, até `DUNGEON_AWAY_MAX_MS`; idempotente; credita pelos funis de sempre), `settleDungeonAwayNow(base, setGameState, now, retire)` (a ponte com o `setGameState`, uma chamada por volta; guarda o teto de corações no aparelho fora do updater), `dungeonWaveOf(seed, camada, nível, estágio)` (a onda da camada, a MESMA da tela), `awayPlayerCfg`, `playAutoFight`, `fightWallMs`, `AWAY_CAST_PAUSE_MS` (2200), `AWAY_END_BEAT_MS` (900), `AwayReport`/`AwayEnd`. **Régua:** `dungeonAway.test.ts`. **Chamado por:** `DungeonGame` (ao entrar) e `App` (`retirarDaMasmorra`, import dinâmico).
**Sincronização 09/11/2026:** a descida passa a ser TEMÁTICA e a usar poções deixadas (REGISTRO #638, 08/11/2026): `dungeonWaveOf(seed, layer, level, stage, tematica = true)` — cada camada é de UM elemento (`elementoDaCamada` de `dungeonElementos.ts`) e só tem criaturas dele; `tematica = false` é o sorteio comum (RogueFight). Quando o Soulmon cai e há poção no estoque (`dungeonPotions`, `gastarUmaDoEstoque`), ele usa uma sozinho — volta com 50 % do HP e o inimigo mantém o HP da queda, a MESMA continuação da tela (`reviveSeed`/`reviveStart` de `dungeonRevive.ts`); o estoque só é gasto se a luta inteira CABE no tempo, senão fica parado e nada se perde. `playAutoFight(cfg, enemy, runSeed, hp, en, cont?)` devolve também `foeFrac`; o relatório ganhou `potions?` (poções usadas sozinho; ausente em relatório antigo). `glitchtamaDraw`/`glitchtamaDropFor`/`aplicarDropDoMarco` (`glitchtamaDrop.ts`) entram no marco da descida.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function passRiftPortal<T extends GameState & RiftMonthState>(prev: T, layer: number, nowMs: number, dayKey: string): { next: T; …` — função. Atravessa o PORTAL da camada 'layer' (puro): conta no contador do dia, sobe o recorde, paga os marcos de profundidade e as faixas do mês.

### `src/utils/dungeonRewards.ts`

**Dono de:** as recompensas PURAS da masmorra que o `App` e a descida fora do app compartilham: `applyEnemyDefeated` (abate + bestiário; moveu para `dungeonKill.ts` no §497), `applyFloorCleared` (Vínculo), `applyMilestoneItem` (a recompensa da run no marco: Vínculo, `dungeonRunsCompleted`, fragmentos da run; o 🌀 saiu daqui em 05/11/2026 e mora em `utils/glitchtamaDrop.ts`: 1%/marco, 1/semana), `countWeeklyMission`. Módulo leve (o `App` o importa de forma estática). **Chamado por:** `App.tsx` (`handleDungeonEnemyDefeated`, `handleDungeonFloorCleared`, `handleGlitchtama`) e `utils/dungeonAway.ts`.

### `src/utils/dungeonKill.ts`

**Dono de:** `applyEnemyDefeated` (abate + bestiário + elemento do dex + essência), separado de `dungeonRewards.ts` porque puxa o elenco de inimigos (`enemyRoster`, ~28 KB) (REGISTRO §497). O `App` o chama por `import()`; `dungeonAway.ts` (chunk preguiçoso) importa direto. **Régua:** `enemyRoster.test.ts`, `elementDex.test.ts`, `essences.test.ts`.

### `src/utils/glitchtamaDrop.ts`

**Dono de:** o drop RARO do 🌀 Glitchtama no marco da masmorra (05/11/2026, REGISTRO §227): `GLITCHTAMA_DROP_CHANCE` (1%), `GLITCHTAMA_DROPS_PER_WEEK` (1), `glitchtamaDropFor` (marco + teto semanal + sorteio injetável), `aplicarDropDoMarco` (aplica +1 e grava o registro, reconferindo o teto), `glitchtamaDroppedThisWeek` e `sanitizeGlitchtamaDrop` (leitura segura do campo `glitchtamaDrop` do save). A semana é a do dia do jogador (`weekMondayOf` de `premiumFood.ts`). **Chamado por:** `DungeonGame.tsx` (sorteio com `Math.random`), `App.tsx` (`handleGlitchtama`), `dungeonAway.ts` (sorteio semeado por seed e camada) e `GameStateContext.tsx` (sanitização). **Régua:** `glitchtamaDrop.test.ts`, `DungeonGame.marco.render.test.tsx`, `dungeonAway.test.ts`.

### `src/utils/dungeonElementos.ts`

**Dono de:** a masmorra temática (REGISTRO §249): cada elemento ocupa 2 camadas; ordem base → 2 → 3 → 4 componentes, com volta ao começo. **Exports:** `ELEMENTOS_DA_MASMORRA`, `elementoDaCamada`, `componentesDoElemento`, `CAMADAS_POR_ELEMENTO`, `CAMADAS_DO_CICLO`. **Chamado por:** `dungeonAway.ts` (`dungeonWaveOf`), `DungeonGame`. **Régua:** `dungeonElementos.test.ts`.

### `src/utils/dungeonPotions.ts`

**Dono de:** as poções de cura que o jogador deixa com o Soulmon ao sair da masmorra (REGISTRO §249): estoque `dungeonPotions` no save, idempotente, devolvido quando a descida acaba. **Exports:** `HEAL_POTIONS`, `deixarPocoes`, `devolverPocoes`, `recolherPocoes`, `gastarUmaDoEstoque`, `pocoesDoJogador`, `healPotionsOwned`, `potionsTotal`, `sanitizeDungeonPotions`. **Chamado por:** `dungeonAway.ts`, `DungeonGame`, `GameStateContext`. **Régua:** `dungeonPotions.test.ts`.

### `src/utils/dungeonRevive.ts`

**Dono de:** o 2º uso do Coraçãozinho (revive na queda, 50% do HP, REGISTRO §191) e a Faísca de Alma (`✨`, que NÃO é de luta: usada nos Arquivos restaura a energia da Home — `SPARK_HOME_ENERGY` em `shop.ts`, aplicada por `specialItemUse.ts`). **Exports:** `canOfferRevive`, `consumeOne`/`addOne` (inventário imutável), `reviveSeed`, `reviveStart`, `heartsOwned`/`sparksOwned`, `rollSparkDrop`, `REVIVE_HP_FRAC`. **Chamado por:** `DungeonGame`. **Régua:** `dungeonRevive.test.ts`, `DungeonGame.revive.render.test.tsx`.

### `src/utils/dungeonDrops.ts`

**Dono de:** a fila do modalzinho de drop da Masmorra (REGISTRO §36). **Exports:** `pushDrop(fila, tipo, qtd, velocidade, id)` (mesmo item soma; em 3× tudo vira um modal), `popDrop`, `dropName`, `dropTitle`, `DropKind` (`heart`/`glitchtama`/`fragments`/`spark`). **Chamado por:** `DungeonGame`, `games/DropNotice`. **Régua:** `dungeonDrops.test.ts`.

### `src/utils/match3.ts`

**Dono de:** a lógica pura do Elemental Fusion, o jogo de combinar peças do Salão (REGISTRO §36). **Exports:** `M3_COLS`/`M3_ROWS` (7×7), `M3_KINDS` (6), `M3_MOVES` (20), `M3_TILE_ELEMENTS` (`fogo`/`agua`/`terra`/`vida`/`ar`/`luz`, ícones de `utils/elementIconArt`), `findRuns`, `validMoves`/`hasMoves`, `newBoard`/`newRound(seed)`, `shuffleBoard`, `resolveBoard` (limpa, cai, preenche, cascata; peça especial de linha de 4+), `trySwap` (beta-2, 9.2: a troca entre vizinhas é LIVRE — vale pontue ou não, devolve `scored`; só `far`/`empty` são inválidas e não gastam movimento; a tela gasta 1 movimento por troca válida), `bestMove`, `chainMultiplier` (×1, ×1,5, ×2…), `match3Bits` (1 por `M3_POINTS_PER_BIT` = 160, teto `M3_MAX_BITS` = 8). Determinístico por semente (`mulberry32`; um teste trava `Math.random`). **Régua:** `match3.test.ts` e a linha "Elemental Fusion" de `mente/balanco.test.ts`. **Chamado por:** `Match3Game`, `PlaySheets`. ⚠️ Desde 18/10/2026 cada `Step` traz `kinds` (o tipo de cada peça de `cleared`, mesma ordem) — é daí que o combate tira o elemento do dano; `M3_MOVES` segue exportado mas a rodada **não** acaba mais por movimentos (ver `match3Combat.ts`).
**Sincronização 09/11/2026:** `BoardRules` (regras de tabuleiro do BOSS, `match3Boss.ts`; todas opcionais — ausentes = o jogo de sempre) e `adjacentSpecials(b)` (as peças especiais encostadas umas nas outras, regra 6 do BOSS, sem repetir casa).

### `src/utils/elementVisual.data.ts`

**Dono de:** a assinatura visual de cada ícone de elemento (`[L, a, b, opaco]`: cor dominante em CIELAB, média ponderada pelo alfa, sem contorno quase-preto nem quase-branco). É GERADO por `scripts/element-visual.py`; rode o script de novo quando entrar ícone novo (há teste que falha se faltar assinatura). Quem lê: `match3Cores.ts › m3DeltaE` (a leitura pela cor média; a pela dominante vem de `elementDominante.data.ts`). Régua: `utils/match3PvpDistintos.test.ts`.

### `src/utils/elementDominante.data.ts`

**Dono de:** a cor DOMINANTE `[L, a, b]` (CIELAB) de cada ícone de elemento (maior de 3 grupos k-means com croma ≥ 12; complementa a cor MÉDIA de `elementVisual.data.ts`). É GERADO por `scripts/element-dominante.py`; rode junto com `scripts/element-visual.py` quando entrar ícone novo (há teste que falha se as duas tabelas divergirem). Quem lê: `match3Cores.ts › m3DeltaE`. Régua: `utils/match3Cores.test.ts`.

### `src/utils/elementPaleta.data.ts`

**Dono de:** a PALETA de cada ícone de elemento: até 4 cores dominantes `[L, a, b, peso%]` (CIELAB, k-means de semente fixa). É GERADO por `scripts/element-paleta.py` (rode junto com os outros scripts de `element-*` quando entrar ícone novo). Quem lê: `match3Cores.ts › m3DeltaEPaleta`. Só entra pelo Match-3 (chunk preguiçoso). Régua: `utils/match3Cores.test.ts`.

### `src/utils/elementSilhueta.data.ts`

**Dono de:** a SILHUETA de cada ícone de elemento: máscara 16x16 (alfa >= 50%) em 64 dígitos hex. É GERADO por `scripts/element-silhueta.py`. Quem lê: `match3Cores.ts › m3Silhueta` (IoU). Só entra pelo Match-3. Régua: `utils/match3Cores.test.ts`.

### `src/utils/match3Cores.ts`

**Dono de:** quais ícones de elemento podem dividir o MESMO tabuleiro do Elemental Fusion PVP (REGISTRO §400, pedido do dono de 15/11/2026). **Exports:** `M3_MIN_DELTA_E` (24), `M3_DELTA_E_STEP` (2), `M3_PARES_PROIBIDOS`/`m3ParProibido(a, b)` (lista curada, simétrica, nunca relaxa), `m3DeltaE(a, b)` (o maior entre o CIEDE2000 da cor média e o da dominante; sem assinatura = `Infinity`), `ciede2000`, `pickM3Distinct(order, n, base)` (guloso sobre uma ordem já embaralhada; `base` = ΔE ou `Partial<M3Limiares>`; só os limiares medidos relaxam; devolve `{ elements, limiar, relaxado }`). REGISTRO §402 (3 rodadas a mais): `M3_MIN_DELTA_E_PALETA` (10) e `m3DeltaEPaleta`, `M3_MIN_DELTA_E_DALTONICO` (8) e `m3DeltaEDaltonico`/`simulaDaltonismo`, `M3_MAX_SILHUETA` (0,80) com `m3Silhueta`/`m3DeltaBrilho`/`m3SilhuetaConfunde`, `m3Conflito(a, b, limiares)` e `M3_LIMIARES`. Quem chama: `match3Pvp.ts › pickDistinctPvpElements`. O Normal (6 fixos) não usa. Régua: `utils/match3Cores.test.ts`, `utils/match3PvpDistintos.test.ts`.

### `src/utils/match3Pvp.ts`

**Dono de:** o modo PVP (1 contra 1) do Elemental Fusion (pedido do dono, 26/10/2026), em funções PURAS. **Exports:** `pvpElementPool()` (todo ícone de elemento, base e misto, menos `neutro`), `pickPvpElements(rng, pool, n)`/`pvpElementsForSeed(seed)` (os 6 elementos do tabuleiro: sorteados por semente, distintos), `tileElementName(id, isPt)` (nome PT/EN de base ou misto), `pickPvpOpponent(cands, myLevel)` (entre os candidatos que a rota `opponents` do Torneio devolve — sorteio do servidor em `_rankedPick.js`, simulados inclusos —, o de level mais parecido), `npcFoe(level, rng)` (NPC do roster quando não há ninguém), `PvpFoe`. Nome de pessoa e ranking nunca saem daqui: só arte e level. Recompensa igual à do Normal (`match3Bits(combatScore)`). Régua: `utils/match3Pvp.test.ts`, `components/Match3Pvp.render.test.tsx`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const MIXED_ELEMENT_COUNT = M3_KINDS;` — constante. Quantos elementos entram no tabuleiro da Aventura (= 'M3_KINDS': a lógica do tabuleiro não muda, só o ícone de cada tipo).
- `function mixedElementPool(): string[]` — função. O pool inteiro de ícones de elemento (base + mistos), em ordem fixa (ordenado) para o sorteio ser determinístico.
- `function pickMixedElements(rng: Rng, pool: readonly string[] = mixedElementPool(), n: number = MIXED_ELEMENT_COUNT): string[]` — função. 'n' elementos DISTINTOS do 'pool', sorteados pelo 'rng' (Fisher-Yates parcial).
- `function pickDistinctMixedElements(rng: Rng, pool: readonly string[] = mixedElementPool(), n: number = MIXED_ELEMENT_COUNT, minDe…` — função. Sorteio guloso com semente: embaralha o pool com o 'rng' e aceita um ícone só se não forma par da lista curada com nenhum já aceito e fica a ΔE ≥ limiar de todos (regras e constantes em 'match3Cores.ts', REGISTRO §400).
- `const mixedElementsForSeed = (seed: number): string[] => pickDistinctMixedElements(mulberry32((seed ^ 0x3e1e) | 0));` — função. Os 6 elementos misturados de uma partida de Aventura a partir da SEMENTE dela (fluxo próprio: não toca o rng do tabuleiro nem o do combate).
- `function simulatedFoe(level: number, rng: Rng): { foe: PvpFoe; entry: RosterEntry }` — função. Jogador simulado de reserva (sem rede, pool vazio): arte de criatura do roster, no level do jogador, pelo 'rng'.
- `function pvpRewards(won: boolean): { bits: number; honor: number }` — função. O que UMA partida de PVP rende (§473, "equivalente à Arena"): vitória = 'ARENA_FIGHT_BITS' Bits (o combate médio do Duelo da Arena) + Honra de vitória do Torneio; derrota = só a Honra de consolo (perder nunca custa nada; a Arena também não paga na derrota).

### `src/utils/match3Escolha.ts`

**Dono de:** a regra PURA da escolha de 3 do Elemental Fusion (REGISTRO §488). **Exports:** `M3_CHOICES` (3), `M3_REDRAWS_PER_VISIT` (1, grátis — a regra do Torneio ranqueado), `adventureElementPool()` (elementos do pool misturado que têm criatura no roster), `adventureChoices(screenSeed)` (3 elementos distintos + semente de partida por opção; o time de 4 cai daquele elemento via `newCombat(..., { element })`), `pvpChoices(screenSeed, opponents, myLevel, artOf)` (boss decidido antes = só a linha do boss; senão até 3 jogadores da rota, sem demo, sementes sem boss), `isDemoOpponent(o)`, tipos `M3Choice`/`M3AdventureChoice`/`M3PvpChoice`. Determinístico (`mulberry32`). Régua: `utils/match3Escolha.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `interface M3OpponentLike` — tipo. O mínimo que a tela lê de um oponente da rota 'opponents'.

### `src/utils/match3Powers.ts`

**Dono de:** a conta PURA dos poderes por elemento do Elemental Fusion (D-100, REGISTRO §123): de onde sai o poder de um combo e qual dano mostrar. **Exports:** `comboOrigin(step, kind, closers)` (a célula da troca que entrou no combo; em cascata, a célula do meio das peças do tipo), `powerShots(step, events, closers)` (um `PowerShot` por evento de dano do passo: elemento, `dmg`, alvo, célula de origem). O dano NÃO é recalculado: vem dos eventos que `match3Combat` já gravou, então o número na tela é o aplicado. **D-102 (REGISTRO §131):** `PowerShot.big` (combo 4+), as constantes `FX_*` (aura 450 ms, viagem 950 ms, burst 420 ms, número 800 ms, poder 56/84 px, 2 pistas, teto 2500 ms) e `planFx(count, lanes, now, windowStart)` — o agendador puro (pistas livres, versão `quick` na cascata longa, nunca passa do teto). **Chamado por:** `Match3Game` (chunk lazy do jogo). **Régua:** `match3Powers.test.ts` e `Match3Game.render.test.tsx`.

### `src/utils/match3Combat.ts`

**Dono de:** o Elemental Fusion como COMBATE (D-03…D-07, 18/10/2026), em funções PURAS e imutáveis. Combinar peças de um elemento causa dano daquele elemento ao inimigo ATIVO (um evento por elemento por passo da cascata, `M3C_DMG_PER_TILE` × `chainMultiplier`); a sobra de um golpe que zera o HP é descartada; o próximo assume; os 3 derrotados = vitória (um time só). Depois de cada jogada VÁLIDA (pontue ou não) o inimigo ativo faz UMA ação no Soulmon do jogador; HP 0 = derrota; `M3C_MAX_TURNS` (60) encerra como derrota sem custo. **Exports:** `newCombat(rng, lines, exclude)` (3 elementos e 3 linhas distintos, sorteados por `rng` de parâmetro), `applyPlayerSteps`, `enemyTurn(state, rng)`, `playTurn` (as duas, contando o turno), `combatScore` (dano causado − recebido + `M3C_DEFEAT_BONUS` por inimigo derrotado, ≥ 0) e as constantes de balanço (`M3C_PLAYER_HP` 520; `M3C_ENEMY_HP` 145/175/205 = base 290/350/410 × `M3C_PVE_ENEMY_HP_FACTOR` 0,5, e o 4º inimigo da Aventura 235). O placar é o ÚNICO insumo de `match3Bits` (mesmo teto `M3_MAX_BITS`; o combate paga ≤ à regra antiga dos pontos — o placar máximo de uma partida perfeita é 1350, ou 5 Bits). Partida típica: ~21 jogadas. Sem `Math.random`. **Régua:** `match3Combat.test.ts`, `Match3Game.render.test.tsx` e a linha "Elemental Fusion" de `mente/balanco.test.ts`. **Chamado por:** `Match3Game`.
**Sincronização 09/11/2026:** `M3DamageMult` (`(k, chain) => número`, multiplicador do dano por passo da cascata), `M3TurnOpts` (`mult`, `rules: BoardRules`, `noExtra`) e `mirarInimigo(state, i)` — ALVO POR TOQUE: o toque no inimigo `i` vira o alvo dos PRÓXIMOS golpes do jogador (só com 2+ inimigos e ele de pé).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const M3C_PVE_ENEMY_HP_FACTOR = 0.5;` — constante. PVE mais curto (dono, 06/12/2026: "a partida demorou demais"): HP dos inimigos × este fator.
- `const M3C_ADVENTURE_ENEMY_HP: readonly number[] = [...M3C_ENEMY_HP, Math.round(M3C_ADVENTURE_LAST_BASE_HP * M3C_PVE_ENEMY_HP_FACT…` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const M3C_PVP_ENEMY_DMG_FACTOR = 1;` — constante. PVP mais DIFÍCIL que a Aventura (dono, 17/11/2026): o dano do adversário.
- `const M3C_PVP_PLAYER_HP_BONUS = 1.6;` — constante. PVP: bônus de HP do JOGADOR (fração do HP base; REGISTRO §488, testers: "o PvP do Match 3 ficou muito difícil").
- `const M3C_PVE_PLAYER_HP_FACTOR = 0.83; // era 0,69 (359 de HP); dono 08/12/2026 achou "bem difícil": +20% (432 de HP). Recompensa…` — constante. PVE (Aventura/desafio; S41, dono 06/12/2026: "está difícil demais"): bônus de HP do jogador.
- `const M3C_PVE_PLAYER_HP: number = Math.round(M3C_PLAYER_HP * M3C_PVE_PLAYER_HP_FACTOR);` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const M3C_PVP_PLAYER_HP: number = Math.round(M3C_PLAYER_HP * (1 + M3C_PVP_PLAYER_HP_BONUS));` — constante. HP inicial (e máximo) do jogador no PVP: base + bônus.
- `type M3Target = 'player' | 0 | 1 | 2 | 3;` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `const M3C_PVP_ENEMY_HP: number = M3C_PLAYER_HP;` — constante. PVP (REGISTRO §473, dono 17/11/2026): o HP do único inimigo é o MESMO do jogador (duelo simétrico; era a soma do time do Normal).
- `const M3C_MAX_BITS: number = match3Bits(M3C_ADVENTURE_ENEMY_HP.reduce((a, b) => a + b, 0) + M3C_ADVENTURE_ENEMY_HP.length * M3C_D…` — constante. Teto REAL de Bits por partida de Aventura (placar perfeito: todo HP inimigo, nenhum dano recebido).

### `src/utils/match3Boss.ts`

**Dono de:** o BOSS raro do Elemental Fusion (03/11/2026): 3% das partidas normais (PvE/PvP, nunca o desafio do Calabouço) viram BOSS pela semente (`isBossMatch`). Um inimigo com o HP do jogador (`newBossCombat`, roster de estágio final) e 3 regras de `BOSS_RULES` (`drawBossRules`; 1×2 e 4×5 nunca juntas). Regras de tabuleiro viram `BoardRules` de `match3.ts` (`bossBoardRules`: cruz, especiais vizinhos, quartzo coringa, gravidade invertida); pedras = `petrify`; dano (mesmo elemento, inverso, sequência de diferentes, cascata crescente, maré) = `bossTurn` → multiplicador de `applyPlayerSteps`; especial sem vez extra = `noExtra` de `playTurn`; relógio = `clockTick`/`passTurn`. Sem `Math.random`. **Régua:** `match3Boss.test.ts`. **Chamado por:** `Match3Game`.

### `src/utils/bossShards.ts`

**Dono de:** o Fragmento de Boss (EN Boss Shard), moeda nova sem uso ainda: campo `bossShards` do save, `sanitizeBossShards` (leitura tolerante) e `addBossShards`. Espelho: `functions/api/_bossShards.js` (paridade em `bossShards.parity.test.js`). **Chamado por:** `GameStateContext` e `App`.

### `src/utils/gameStories.ts`

**Dono de:** o contexto narrativo dos 7 minijogos (D-01, 18/10/2026): quem, por quê e o objetivo, em 1–2 frases PT/EN na voz da bíblia (`GAME_STORIES`, `gameStory(id, language)`, `GAME_STORY_IDS`). Sem promessa de efeito cognitivo, sem veredito, sem vermelho/"errou"; o Refúgio é calmo, sem combate. **Chamado por:** `games/GameKit.tsx` (`GameStory`, `data-game-story`), renderizado em `Match3Game`, `mente/{Eco,Bolhas,Troca,Picross,Revisao}Game` e `refugio/RespiracaoGame`. **Régua:** `components/games/gameStory.render.test.tsx`.

### `src/utils/dungeonScenes.ts`
**Dono de:** Cenários da Masmorra (os 5 andares clássicos, hoje **5 cenas pintadas** 1080×1920 desde 30/09/2026, rodada 3) e o sorteio de cenas por run.
**Sincronização 09/11/2026:** `DUEL_SCENE` (cena própria do Duelo, 02/11/2026: "Clareira do Duelo"/`Duel Clearing`, `bg/duelo-bg`) e `FEIRA_SCENE` ("Feira"/`Fair`, fundo de batalha da Feira com queda para `visorFeira`).
**Exports:**
- `DungeonScene` (interface) — campos: `namePt`, `nameEn`, `bg`, `accent`.
- `DUNGEON_SCENES` — os 5 andares clássicos, cada `bg` um shorthand `url(<png>) center/cover <cor-média>` (`assets/soulmon/bg/dungeon-classic-{retro,vhs,sol,crt,glitch}.png`; a cor final é a de reserva enquanto a imagem carrega): Jardim Flutuante, Terraço dos Dois Sóis, Observatório Partido, Lago-Espelho, Arquipélago Fraturado. ⚰️ Os cinco gradientes CSS antigos (Retro Pet, Fita VHS, Sol Neon, Terminal CRT, Vazio Glitch — dois eram magenta, fora do kit) foram trocados um a um; os nomes de arquivo `classic-*` mantêm os nomes velhos, o `name` mudou. A cena não é persistida (a run a sorteia em `useState` do `DungeonGame`), então não havia id a preservar.
- `NIGHTMARE_SCENE` — a Forja das Almas (`SPIRIT_BG_SCENES[6]`): desde 15/10/2026 é só o FALLBACK do Pesadelo e a cena do `GoodDream`.
- `NIGHTMARE_SCENES` (os 3 cenários de pesadelo procedurais, `bg/pesadelo-*.png`: Abismo Glitch, Corredor Impossível, Quarto sem Fim) · `function nightmareScene(dayKey?)` — UM por dia local, determinístico (usado por `NightmareBattle`) · `function nightmareSceneIndex(key, n?)` — o hash FNV-1a puro. Régua: `src/utils/dungeonScenes.pesadelo.test.ts`.
- `ARENA_SCENE` — a cena FIXA da Arena (`SPIRIT_BG_SCENES[3]`, o Abismo Violeta).
- `DINO_SCENE` — a cena FIXA do Dino (`SPIRIT_BG_SCENES[10]`, o corredor em ruínas atrás do parallax).
- `function buildRunScenes(count = 5): DungeonScene[]` — Scenes for one run: 5 picks without repeats, drawn at random from the painted scenes (spirit + classic) + the shop backgrounds. Every run looks different.
- `function sceneForFloor(floor: number): DungeonScene` — Scene for a run floor (1-based). Clamps to the 5 defined scenes.
**Avisos do arquivo:** o overlay de scanline VHS que o `DungeonGame` camadava por cima **saiu** (canvas Jogos, DECISÕES §25) — a cena hoje é o `cover` de um visor (`games/GameKit.tsx`), e movimento contínuo sem propósito era o que `prefers-reduced-motion` nunca alcançava.
**Chamado por:** `src/components/DungeonGame.tsx` (`buildRunScenes`/`sceneForFloor`), `src/components/ArenaGame.tsx` (`ARENA_SCENE`), `src/components/DinoGame.tsx` (`DINO_SCENE`), `src/components/NightmareBattle.tsx` (`NIGHTMARE_SCENE`)
**Régua:** nenhuma (`ls src/utils/dungeonScenes*.test.ts` vazio).
**Regra de negócio:** Cada andar da Masmorra sorteia um cenário pintado diferente por run. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/rogueBonusArt.ts`
**Dono de:** o ícone de cada bônus da incursão roguelike (Calabouço diário), arte P2-02 96² em `assets/soulmon/dungeon-rogue/`.
**Exports:**
- `ROGUE_BONUS_ICON_KEY` — bônus do jogo → chave do arquivo (`power`→`ataque`, `vigor`→`vida`, `heal`→`aura-escudo`).
- `rogueBonusIcon` — URL do ícone de um bônus, ou `undefined` (o consumidor mantém o glifo Material).
- `rogueBonusArtKeys` — todas as chaves da pasta (os 9 ícones sem bônus correspondente ficam em estoque, sem chamada).
**Chamado por:** `components/RogueDungeon.tsx` (`BonusIcon`: cartas de escolha e placar de bônus).
**Régua:** `src/assets/artMaps.contract.test.ts` (bloco "bônus da incursão roguelike").

### `src/utils/elementIconArt.ts`
**Dono de:** URL do ícone de um elemento (base, derivado ou neutro).
**Exports:**
- `elementIcon` — Devolve a URL do ícone de um elemento — base, derivado ou `neutro` — ou `undefined` se não houver arte para esse id. Devolve `undefined` de propósito em vez de cair num placeholder: o consumidor decide se mostra o rótulo de texto, um traço, ou nada.
- `elementIconIds` — Todos os ids que têm ícone. Útil para testes de cobertura.
**Chamado por:** `arena/DueloSheet.tsx` (32 px). Desde 04/10/2026 (rodada 2 do Higgsfield) cobre os 17 base + 136 derivados (96²) + `neutro` (128², leva antiga) = 154.
**Régua:** `src/utils/combatArt.test.ts` (contagem 154 e os 17 base presentes).

### `src/utils/entitlements.ts`
**Dono de:** Cliente do saldo real de Créditos/tier no servidor — gasto, recompensa de anúncio e verificação de compra.
**Sincronização 09/11/2026:** `Entitlement.frames?` — molduras do widget V-Pet COMPRADAS (ids de elemento base; só o servidor escreve; ausente = nenhuma; cosmético, saneado por `sanitizeOwnedWidgetFrames` de `widgetFrames.ts`). Toda compra confirmada (nova, reconciliada ou restaurada) passa por `setPaidWidgetFramesFromEntitlement(ent)` para as molduras acompanharem o servidor.
**Exports:**
- `Entitlement` (interface) — campos: `tier`, `credits`, `adsLeft`, `adsEnabled`, `admin` (29/09/2026 — sempre booleano; só `=== true` conta).
- `function sanitizeEntitlement(raw: unknown): Entitlement | null` — normaliza a resposta do `GET`; `admin` só é true com o literal `true`.
- `function fetchEntitlement(): Promise<Entitlement | null>` — Lê o saldo real do servidor. Retorna null se não der (offline, sem saveId).
- **Antislop P6 (14/11/2026, §378):** `spendCredits`, `buyEssence` e `buyBitsPack` aceitam `opId` OPCIONAL; sem ele o id do gesto vem de `utils/pendingOpId.ts` (conta + operação + item: `spend` `reason:amount`, `essence` `element:qty`, `bits` `packId`) e é REUSADO no toque seguinte até o servidor dar resposta definitiva (ok, ou 4xx fora de 408/425/429/`409 busy`). Resposta perdida + novo toque = um único débito. **Régua:** `src/utils/pendingOpId.antislop.test.ts`.
- `function spendCredits(amount: number, reason: string, opIdExplicito?: string): Promise<Entitlement | null>` — Gasta créditos NO SERVIDOR. Só aplique o efeito no jogo se isto devolver o novo saldo — null significa recusado (sem saldo, offline) e o efeito não pode acontecer.
- `function claimAdReward(): Promise<Entitlement | null>` — Credita a recompensa do anúncio (o teto diário é aplicado no servidor).
- `function resetSpriteLifetimeAfterRebirth(): Promise<boolean>` — **novo em `cf6315e1`** (decisão do dono #62, 22/09/2026). Avisa o servidor que o RENASCIMENTO aconteceu, para ele zerar `ent:<saveId>.aiLifetime.sprite` (`POST /api/entitlements?action=rebirth-reset`). O contador mora no servidor porque o cliente é editável; a rota confere sozinha (lê `state.rebirth` do save do titular) e é idempotente (`rebirthSpriteResetAt`), então esta chamada **não carrega autoridade nenhuma — ela só avisa**. ⚠️ Devolve `false` em silêncio e **nunca pode bloquear o renascimento**: ele é uma vez só na vida do save, e perdê-lo por um 500 de rede seria trocar um teto de custo por dano irreversível ao jogador. Chamada com `void` no `handleRebirth` do `App.tsx`.
- `function verifyPurchase(productId: string, purchaseToken: string): Promise<` — Manda um purchaseToken da Google Play para o servidor verificar. Só o servidor decide se a compra vale — aqui só repassamos e lemos o resultado.
**Chamado por:** `src/App.tsx`, `src/components/AccountSection.tsx`, `src/components/CreditsModal.tsx`, `src/components/UnlockAccountModal.tsx`, `src/utils/playBilling.ts`
**Régua:** nenhuma (`ls src/utils/entitlements*.test.ts` vazio).
**Regra de negócio:** O servidor é a única autoridade sobre Créditos e tier de conta. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).
**Cambista (§205):** `EssenceBuyResult` (`{ ok: true; ent; element; qty; price }` | `{ ok: false; reason }`) é o retorno de `buyEssence(element, qty, opId?)`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `async function buyFlask(): Promise<{ ok: true; ent?: Entitlement; qty: number } | { ok: false; reason: string }>` — função. FRASCO DE ALMA (30/11/2026): 1 frasco por Créditos NO SERVIDOR ('buy-flask', preço lá).
- `async function claimFlaskGift(): Promise<{ ok: true; qty: number } | { ok: false; reason: string }>` — função. Os frascos de presente (1x por conta, decidido no servidor).
- `async function claimConquistaCreditos(key: string): Promise<{ ok: true; granted: boolean; amount: number; ent?: Entitlement } | {…` — função. CRÉDITOS POR CONQUISTA (Drive, 'claim-conquista'): pede ao SERVIDOR a conquista 'key'.
- `async function claimMemberPack(): Promise<{ ok: true; n: number } | { ok: false; reason: string }>` — função. Pacote mensal da assinatura: o servidor diz o número do pacote do período (repetir é seguro).
- `type SurveyReply =` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `async function surveyCall(action: 'survey' | 'survey-submit' | 'survey-ack', body?: Record<string, unknown>): Promise<SurveyReply>` — função. QUESTIONÁRIO DA VESCA ('functions/api/_survey.js'): sem 'body' consulta; com 'body' envia ou confirma.
- `async function escolherBBGenerico(consultar = false): Promise<{ ok: true; dourado: boolean; entregue?: boolean } | { ok: false; r…` — função. §P5-BB-DEMORA: registra no servidor a escolha do bebê genérico.
- `type RecoveryBuyResult =` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `async function buyRecovery(kind: 'energy' | 'life', opIdExplicito?: string): Promise<RecoveryBuyResult>` — função. EXCHANGER (24/11/2026) — "Recuperar energia"/"Recuperar vida" por Créditos NO SERVIDOR ('buy-recovery').

### `src/utils/evolutionGauge.ts`
**Dono de:** o GAUGE DE EVOLUÇÃO (decisão do dono, 11/10/2026) — o critério de evolução que substituiu `perfectDays`. Peso de esforço (hábito = 1, tarefa = effort 1–3), creditado na virada (`computeDailyReset`) com teto diário = `FORM_REQUIREMENTS[estágio].required`, nunca decresce por dia ruim, zera ao evoluir. Meta por estágio = `FORM_REQUIREMENTS[…].gauge` (55/135/200; no mega, `ULTRA_PATIENCE_POINTS` = 270). Migração de save: `perfectDays` → mesma fração da barra (arredonda para cima). A queda usa `degeneratedEvolutionPoints` (em `dailyReset.ts`).
**Exports:** `dailyGaugeCap`, `gaugeGoalFor`, `gaugeContribution`, `creditGauge`, `gaugeFull`, `gaugePointsLeft`, `migrateEvolutionPoints`, `hydrateEvolutionPoints`, `gaugeView`, `GaugeView`.
**Chamado por:** `src/App.tsx`, `src/utils/dailyReset.ts`, `src/utils/spriteTrigger.ts`, `src/utils/specialItemUse.ts`, `src/utils/gmTools.ts`, `src/contexts/GameStateContext.tsx`, `src/components/EvolutionPath.tsx`, `src/components/EvolutionGaugeMini.tsx`.
**Régua:** `src/utils/evolutionGauge.test.ts` (regra, migração, simulação leve/médio/intenso).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function pontosAoMudarDeEstagio( prev: { evolutionStage: string; evolutionPoints?: number; megaPoints?: number }, novoEstagio: st…` — função. Pontos ao trocar de estágio: guarda os dias de Mega (banco) ao descer e os devolve ao voltar a uma Mega.

### `src/utils/evolutionStatsDelta.ts`
**Dono de:** o antes → depois dos atributos de combate do Soulmon numa evolução (05/11/2026). Puro e sem fórmula própria: lê `soulCombatant` (ATK/DEF/SPD, o mesmo da luta) e `hpPoints(combatant.hp)` (a Vida que a Arena mostra) para o save de antes e o de depois; o bônus de talento/equipamento fica de fora (igual nos dois lados). O delta nunca é negativo: o piso do REGISTRO §229 (`evoStatFloor`) impede a queda de 1 ponto de Defesa/Velocidade que o reset de §209 causava em Ultimate→Mega e Mega→Ultra.
**Exports:** `EvoStatId` · `EVO_STAT_ORDER` · `EvoStatRow` · `EvoStatsDelta` · `evolutionStatsDelta` · `formatDelta`.
**Chamado por:** `src/App.tsx` (updater do `handleEvolve`), `src/components/EvolutionStatsModal.tsx`.
**Régua:** `src/utils/evolutionStatsDelta.test.ts`.

### `src/utils/evolutionCrystal.ts`
**Dono de:** o CRISTAL da evolução (31/10/2026, REGISTRO §208) — puro. Barra a 100% → botão Evoluir → o toque grava `evolutionCrystal {v,from,to,branch,since}` no save (o destino é decidido NO toque) e só então o lote de sprite da forma-destino parte (`SpriteTriggerInput.crystalFormId`). Fases `gerando`/`falhou`/`pronto` (`crystalPhase`): pronto com a arte nova, sem geração possível ou no teto; falhou com falha gravada ou sem arte em `CRYSTAL_STUCK_MS` (10 min) → "Tentar de novo"/"Evoluir assim" (nunca prende). Bloqueia SÓ Masmorra (`exploracao.dungeon`), Fenda Sem Fim, Feira, Grove e Arena (`CRYSTAL_BLOCKED_LOTS`, aplicado no `AreaView`).
**Exports:** `EvolutionCrystal` · `CrystalPhase` · `CRYSTAL_STUCK_MS` · `CRYSTAL_BLOCKED_LOTS` · `crystalBlocksLot` · `crystalRefusalText` · `sanitizeCrystal` · `activeCrystal` · `startCrystal` · `crystalPhase` · `precisaRookieGratis` (29/11/2026: o rookie grátis do BB é derivado do save e refeito na volta ao app) · `semArteNovaDoCristal` (a arte que chegou depois do toque não vai para a tela antes da cerimônia).
**Chamado por:** `src/App.tsx`, `src/contexts/GameStateContext.tsx`, `src/components/nav/AreaView.tsx`.
**Régua:** `src/utils/evolutionCrystal.test.ts`, `src/components/evolucaoCristal.render.test.tsx`, `src/utils/evolutionCrystal.retorno.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const CRYSTAL_ATTEMPT_TIMEOUT_MS = 7 * 60 * 1000;` — constante. GERAÇÃO DA FORMA NOVA SEM ARTE DE RESERVA (dono, 02/12/2026, Mega travada na Steam): cada tentativa vale 'CRYSTAL_ATTEMPT_TIMEOUT_MS'; estourou = falha e tenta de novo na hora; a 2ª falha SEGUIDA avisa o usuário (sem culpa) e abre o protoc…
- `const CRYSTAL_RETRY_EVERY_MS = 10 * 60 * 1000;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const CRYSTAL_WARN_AFTER_FAILS = 2;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface CrystalFailure { crystal: EvolutionCrystal; /** acabou de cruzar o limite: avisar o usuário e abrir o protocolo (uma ve…` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `function registrarFalhaCristal(c: EvolutionCrystal, now: number): CrystalFailure` — função. Registra uma falha da geração ('kind' = 'SpriteFailKind').
- `const cristalPodeTentar = (c: Pick<EvolutionCrystal, 'next'>, now: number): boolean => !(c.next && now < c.next);` — função. Já pode gerar agora? Sem 'next' (cristal novo/save antigo) = sim.
- `const contaComoFalhaDoCristal = (kind: string): boolean => kind !== 'offline';` — função. Falha de rede que nem chegou ao servidor ('offline') não é "demora": não conta para o aviso nem para a espera de 10 min.
- `const deveRelatarFalhaCristal = (kind: string, fails: number): boolean => fails >= CRYSTAL_WARN_AFTER_FAILS || (kind === 'sem-pro…` — função. Relata ao painel ('/api/gen-fail')? Da 2ª falha em diante; 'sem-prompt' (forma sem prompt = defeito de dado, repetir não cura) já na 1ª.

### `src/utils/formasAlternativas.ts`
**Dono de:** as FORMAS ALTERNATIVAS (05/11/2026, dono) — puro. Cada forma (menos rookie/bb) guarda os elementos já desbloqueados (`formasAlt`, o 1º é a original) e qual está equipado (`formaAltEquipada`). A arte da alternativa mora no acervo na chave `forma@elemento` (aceita pelo servidor em `VALID_FORM_ID`); a forma desenhada antes desta lista existir pede arte nova na volta e fica como `original`. `spriteVisorOf` é a visão de EXIBIÇÃO do acervo (a alternativa equipada ocupa a chave da forma). Cosmético: não muda regra nenhuma.
**Exports:** `FormasAlt` · `FormaAltEquipada` · `ALT_OCULTAS` · `ALT_ORIGINAL` · `formaTemAlternativas` · `sanitizeFormasAlt` · `sanitizeFormaAltEquipada` · `elementoDaForma` · `altSpriteKey` · `baseFormOfKey` · `registrarFormaAoEvoluir` · `equiparFormaAlt` · `spriteVisorOf` · `ocultasDaForma`.
**Chamado por:** `src/App.tsx`, `src/contexts/GameStateContext.tsx`, `src/hooks/useSpriteGeneration.ts`, `src/components/EvolutionPath.tsx`, `src/components/evolution/FormasAlternativasSheet.tsx`.
**Régua:** `src/utils/formasAlternativas.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const TEXTO_POCAO =` — constante. Texto único da poção: mochila ('elementPotion.ts') e modal das formas (dono, 01/12/2026).

### `src/utils/formaSnapshot.ts`
**Dono de:** a FOTO POR FORMA (09/11/2026, dono, REGISTRO §257) — pura. Ao sair de uma forma guarda poção, elemento do nível e skills do nível (`formaSnapshots`); ao entrar aplica a foto. Queda (manual ou por HP) volta ao elemento da forma em que cai; troca lateral e forma alternativa equipam elemento, ataque básico e especial. Forma sem foto (save antigo) só limpa a poção na queda.
**Exports:** `FormaSnapshot` · `FormaSnapshots` · `FormaState` · `chaveDaForma` · `capturarForma` · `trocarFormaCompleta` · `aoDescerDeForma` · `sanitizeFormaSnapshots`.
**Chamado por:** `src/App.tsx`, `src/contexts/GameStateContext.tsx`, `src/utils/dailyReset.ts`.
**Régua:** `src/utils/formaSnapshot.test.ts`.

### `src/utils/strollDiscovery.ts`
**Dono de:** a DESCOBERTA do Passeio (05/11/2026, dono) — pura. Todo dia com Passeio o Soulmon topa com UM Soulmon do `ENEMY_ROSTER` que o jogador ainda não viu (`bestiary`); aleatório e determinístico por (`dayKey`, Drive atual), garantido enquanto restar algum. O Corvinho segue `RAVEN_SPAWN_CHANCE` (1/1000) e só vem fora disso se for o último que falta. Não grava nada: quem chama grava a chave em `bestiary` no OK.
**Exports:** `strollDiscoveryOf`.
**Chamado por:** `src/components/DailyReportModal.tsx`.
**Régua:** `src/utils/strollDiscovery.test.ts`.

### `src/utils/strollNow.ts`
**Dono de:** a conta do "Concluir" do Passeio que PAGA NA HORA (REGISTRO §413): `applyStrollNow(prev, nowMs, isPt)` = `markDone` + `settleNight` (região guardada abre) + achado no diário + Soulmon avistado no Drive + `claimDay`/`sceneDay`; devolve `{ state, scene }` ou `null` (nada a fazer / já feito hoje). Pura e idempotente.
**Exports:** `StrollNowScene` (tipo) · `StrollNowResult` · `applyStrollNow`.
**Chamado por:** `src/App.tsx` (`concluirPasseio`, carregado sob demanda).
**Régua:** `src/utils/strollNow.test.ts`.

### `src/utils/strollScene.ts`
**Dono de:** a arte e a geometria da CENA do Passeio (05/11/2026) — panorama horizontal 2:1 por região (`passeio-cenas/cena-<região>.(webp|png)`, glob), linha de chão em 80%, jogador em 25% e descoberto em 75%; sem a arte, o postal da região espelhado. `panOffsetPx` calcula o deslize preso às bordas. Fila de arte: `docs/ASSETS-A-GERAR.md` §25.
**Exports:** `SCENE_RATIO` · `SCENE_GROUND_Y` · `SCENE_PLAYER_X` · `SCENE_FOUND_X` · `sceneArtOf` · `sceneFallbackCss` · `panOffsetPx`.
**Chamado por:** `src/components/StrollScene.tsx`.
**Régua:** `src/utils/strollScene.test.ts`.

### `src/utils/evoRecap.ts`
**Dono de:** o recap da evolução (REGISTRO §190, 29/10/2026) — puro, sem React/storage/`Date`. O "ontem" sai do relatório da virada (`antes = evolutionPoints - gaugeGain`); o snapshot persistido (`STORAGE_KEYS.EVO_RECAP_SNAPSHOT`) só marca o que já foi mostrado. Devolve `null` se já visto, sem ganho, estágio final (meta ≤ 0) ou dado incoerente.
**Exports:** `EvoRecapSnapshot` · `EvoRecap` · `EvoRecapReport` · `parseEvoRecapSnapshot` · `serializeEvoRecapSnapshot` · `buildEvoRecap`.
**Depende de:** `./evolutionGauge` (`gaugeGoalFor`).
**Chamado por:** `src/App.tsx`.
**Régua:** `src/utils/evoRecap.test.ts`.

### `src/utils/rogueCardArt.ts`
**Dono de:** a ilustração dos cards do Calabouço diário (29/10/2026) — caminhos (`combat`, `puzzle`, `minigame`, `explore`) e bônus (`power`, `vigor`, `heal`). Glob estreito em `dungeon-rogue/cards/card-*.png`: o card mostra a arte quando o arquivo existe; senão segue o ícone atual.
**Exports:** `ROGUE_CARD_FILE` · `indexCardArt` · `resolveCardArt` · `rogueCardArt`.
**Depende de:** nada (glob do Vite).
**Chamado por:** `src/components/RogueDungeon.tsx`.
**Régua:** `src/utils/rogueCardArt.test.ts`.

### `src/utils/soulFragment.ts`
**Dono de:** o VOCABULÁRIO do Fragmento de Alma (20/10/2026, REGISTRO §153) — o nome visível do gauge de evolução. Singular/plural PT+EN, frases da barra, da prévia de hoje ("entram amanhã"), da ajuda, do que JÁ se juntou (nunca o que falta) e do consumo na cerimônia. NÃO decide regra: o fragmento é o `evolutionPoints` do `evolutionGauge.ts` (por esforço, teto diário, crédito na virada, zera ao evoluir), com o mesmo significado no save.
**Exports:** `SOUL_FRAGMENT_SAVE_FIELD`, `soulFragmentName`, `soulFragmentWord`, `soulFragmentCount`, `fragmentBarLabel`, `fragmentTodayHint`, `fragmentHowText`, `fragmentsSpentLine`, `fragmentsGatherLine`, `fragmentsGatheredLine`.
**Chamado por:** `src/components/EvolutionPath.tsx`, `src/components/EvolutionCeremony.tsx`, `src/components/EvolutionGaugeMini.tsx`.
**Régua:** `src/utils/soulFragment.test.ts` (vocabulário sem cobrança; save antigo vira fragmentos 1:1, idempotente; por esforço com teto).

### `src/utils/cuidado.ts` (08/12/2026, D-101)
**Dono de:** o cuidado com humor baixo e as tarefas Special. `deveAbrirCuidado` (5 últimos registros de humor = 1, 1 modal/dia, silêncio de 7 dias, não pergunta com Special aberta), `criarSpecials`/`concluirSpecial` (+2 Fragmentos em `cuidado.pend`, pagos na virada por `computeDailyReset`), `sanitizeCuidado` (espelho em `functions/api/_cuidado.js`) e as falas ditadas pelo DONO. Sem Diamantes (DONO, 08/12). Humor nunca vira pontuação: só dispara a pergunta.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type CuidadoKind = 'amigo' | 'familia' | 'profissional' | 'bemhoje';` — tipo; união `amigo | familia | profissional | bemhoje`.
- `const CUIDADO_KINDS: readonly CuidadoKind[] = ['amigo', 'familia', 'profissional', 'bemhoje'];` — constante; lista dos 4 `CuidadoKind`, na ordem amigo, família, profissional, bem hoje.
- `interface CuidadoTask { k: CuidadoKind; at: number }` — tipo. Uma tarefa Special aberta.
- `interface CuidadoState` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `const CUIDADO_FRAGMENTOS = 2;` — constante; 2 — Fragmentos de Alma por tarefa Special concluída (ficam em `pend` até a virada, acima do teto do dia).
- `const CUIDADO_STREAK = 5;` — constante; 5 — quantos registros de humor seguidos no pior valor (`mood === 1`, o último sendo o de hoje) abrem o modal em `deveAbrirCuidado`.
- `const CUIDADO_MUDO_MS = 7 * 86_400_000;` — constante; 7 dias em ms — duração do "Não perguntar por 7 dias" (`silenciarCuidado` grava `mudoAte = agora + isto`).
- `function marcarCuidadoVisto(c: CuidadoState | undefined, hoje: string): CuidadoState` — função. Marca que o modal apareceu hoje.
- `function mostraCheckboxMudo(c: CuidadoState | undefined): boolean` — função; `true` quando o modal já apareceu 2 vezes ou mais (`vezes >= 2`).
- `function silenciarCuidado(c: CuidadoState | undefined, nowMs: number): CuidadoState` — função. "Não" com o checkbox marcado: silencia 7 dias.
- `function cuidadoPergunta(nick: string | undefined): string` — função; texto PT/EN da pergunta do modal; com apelido, abre com "<apelido>, ", sem apelido usa a versão sem nome.
- `const cuidadoSim = () => tx('Tudo bem, vou criar as tarefas pra você.', "Okay, I'll create the tasks for you.");` — função; frase de resposta quando o jogador aceita ("vou criar as tarefas pra você"), PT/EN por `tx`.
- `const cuidadoNao = () => tx('Tudo bem. Espero que você fique bem. Conte comigo.', 'Okay. I hope you feel better. You can count on…` — função; frase de resposta quando o jogador recusa ("Espero que você fique bem. Conte comigo"), PT/EN.
- `const cuidadoOrgulho = () => tx('Muito bem, estou orgulhoso de você. Conte comigo.', "Well done, I'm proud of you. You can count …` — função; frase de orgulho do Soulmon ("Muito bem, estou orgulhoso de você") ao concluir, PT/EN.
- `function cuidadoNome(k: CuidadoKind): string` — função; nome da tarefa por `CuidadoKind` (conversar com um amigo, falar com alguém da família, procurar um profissional, fazer algo que faça bem hoje), PT/EN.

### `src/utils/bonusTask.ts`
**Dono de:** a TAREFA BÔNUS (13/11/2026). Aceitar a oferta reduzida (never miss twice) NÃO conclui mais o hábito: ele vira a tarefa bônus do dia (`GameState.bonusTask = { day, activityId }`). Concluída no próprio dia, rende `BONUS_TASK_GAUGE_WEIGHT` (+1) Fragmento de Alma ACIMA do teto diário, somado na virada (`computeDailyReset`, junto do bônus da missão especial); a virada limpa o campo, então paga uma vez só. O servidor não valida `evolutionPoints`.
**Exports:** `BonusTaskState` · `BonusTaskSave` · `BONUS_TASK_GAUGE_WEIGHT` · `bonusTaskList` · `sanitizeBonusTask` · `addBonusTask` · `bonusActivityIdsOf` · `isBonusActivity` · `bonusTaskGaugeBonus`. **18/11/2026 (REGISTRO §474):** `GameState.bonusTask` é uma LISTA (save antigo com objeto único vira lista de 1); várias bônus no mesmo dia, +1 por bônus concluído.
**Chamado por:** `src/utils/dailyReset.ts`, `src/contexts/GameStateContext.tsx` (hidratação), `src/App.tsx` (aceite, linha bronze, prévia de fragmentos do toast, modal de apresentação).
**Régua:** `src/utils/bonusTask.test.ts`.

### `src/utils/evolutionTarget.ts`
**Dono de:** Fonte ÚNICA da forma-destino da evolução manual — antes existiam três derivações divergentes no `App.tsx`.
**Exports:**
- `Branch` (type) — `'power' | 'harmony' | 'benevolence'`
- `EvolutionTargetInput` (interface) — campos: `points`, `reading`, `currentBranch`, `evolutionStage`, `unlockedEvolutions`, `perfectDays`.
- `EvolutionTarget` (interface) — campos: `branch`, `stage`.
- `function evolutionTarget(input: EvolutionTargetInput): EvolutionTarget` — Combina `resolveBranch` + `getNextEvolution` — a fonte única do galho e da forma-destino da evolução.
**Chamado por:** `src/App.tsx`, `src/utils/spriteTrigger.ts`
**Régua:** `evolutionTarget.regression.test.ts`
**Regra de negócio:** Fonte única do galho + forma-destino da evolução manual. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/trocaLateral.ts`
**Dono de:** A troca lateral de forma (mesmo nível, outra forma já desbloqueada): grátis, só troca `evolutionStage` — sem encher HP nem mexer em pontos (05/11/2026).
**Exports:**
- `function canSwitchLaterally(input: { currentStageId; targetStageId; unlockedEvolutions? }): boolean` — alvo diferente, do mesmo nível, desbloqueado; rookie e ultra nunca.
- `function applyLateralSwitch(prev, targetStageId)` — devolve `prev` com só `evolutionStage` trocado (ou o mesmo objeto se o alvo não vale).
**Chamado por:** `src/App.tsx` (`handleSwitchForm`), `src/components/EvolutionPath.tsx`
**Régua:** `trocaLateral.test.ts`
**Regra de negócio:** [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md) §18.

### `src/utils/evolutionForecast.ts`
**Dono de:** O nó "previsto" do grafo de evolução: sempre o nível seguinte ao atual (05/11/2026).
**Exports:**
- `function stageLevelIndex(stageId: string): number` — posição do nível (rookie 0 … ultra 4).
- `function forecastNodeId(currentStageId: string, branchNodeIds: readonly string[]): string | null` — o nó do galho com nível = atual + 1.
**Chamado por:** `src/components/EvolutionPath.tsx`
**Régua:** `trocaLateral.test.ts`
**Regra de negócio:** [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md) §18.

### `src/utils/firstDay.ts`
**Dono de:** Progresso dos três gestos do primeiro dia (esfregar, alimentar, concluir tarefa) do onboarding.
**Exports:**
- `FirstDayGesture` (type) — `'pet' | 'feed' | 'task'`
- `FIRST_DAY_GESTURES` — Os três gestos, **na ordem em que são POSSÍVEIS**. ⚠️ A ordem era `['pet', 'feed', 'task']` e pedia, no item 2, uma coisa impossível: o save nasce com `foodInventory: {}` e o `handleFeed` retorna cedo com estoque zero — comida vem de CONCLUIR atividade, então o gesto 2 só (…)
- `FirstDayProgress` (interface) — campos: `day`, `done`.
- `function emptyFirstDay(day: string): FirstDayProgress` — Progresso vazio do primeiro dia, para o `day` dado.
- `function normalizeFirstDay(raw: unknown): FirstDayProgress | null` — Higieniza o que veio do save/localStorage — gesto desconhecido não entra.
- `function markGesture(prev: FirstDayProgress, gesture: FirstDayGesture): FirstDayProgress` — Marca um gesto. IDEMPOTENTE: repetir o mesmo gesto não muda nada, e a referência devolvida é a MESMA — o updater do React pode rodar 2×.
- `function allGesturesDone(p: FirstDayProgress): boolean` — Os três gestos (`FIRST_DAY_GESTURES`) já foram todos feitos?
- `function shouldShowFirstDay(p: FirstDayProgress | null, today: string): boolean` — O cartão ainda aparece? Não aparece quando os três gestos foram feitos (cumpriu) NEM quando o dia virou (passou).
**Chamado por:** `src/App.tsx`, `src/components/FirstDayCard.render.test.tsx`, `src/components/FirstDayCard.tsx`, `src/contexts/GameStateContext.tsx`
**Régua:** `firstDay.test.ts`
**Regra de negócio:** O cartão do primeiro dia some ao completar os três gestos ou ao virar o dia. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/fxArt.ts`
**Dono de:** URL do efeito visual (emoji-identidade) usado nos popups de batalha.
**Exports:**
- `FX_ART` — Chave = o `icon` (emoji) que os popups de batalha usam hoje.
**Chamado por:** `src/components/CompanionHUD.tsx`, `src/components/DungeonGame.tsx`, `src/components/NightmareBattle.tsx`
**Régua:** nenhuma (`ls src/utils/fxArt*.test.ts` vazio).

### `src/utils/gateDraft.ts`
**Dono de:** Rascunho do portão de e-mail (identidade) do onboarding, salvo antes do envio do link mágico.
**Exports:**
- `GATE_DRAFT_VERSION` — `1`
- `GateDraft` (interface) — campos: `v`, `soulGoal`, `soulStruggle`, `consent`, `savedAt`.
- `function readGateDraft(): GateDraft | null` — Lê o rascunho do portão. Devolve `null` se não houver, se a versão não bater ou se o formato estiver corrompido — o storage é dado NÃO confiável, e um rascunho ilegível nunca pode derrubar o onboarding.
- `function writeGateDraft( dados: Pick<GateDraft, 'soulGoal' | 'soulStruggle' | 'consent'>, now: Date = new Date()): boolean` — Grava o rascunho do portão (soulGoal/soulStruggle/consent), versionado.
- `function clearGateDraft(): void` — Apaga o rascunho do portão.
**Chamado por:** `src/components/SoulmonOnboarding.tsx`
**Régua:** `gateDraft.test.ts`
**Regra de negócio:** Rascunho do portão de e-mail do onboarding — nunca perde o que a pessoa já escreveu. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/generateCharacterUses.ts`
⚰️ **Apagado em `1b94af5fe`** (arquivo não existe mais em `3990a1eb3`; texto abaixo é histórico).
**Dono de:** Contador local dos usos do botão "Gerar Soulmon" nas Configurações durante o teste fechado (`MAX_GENERATE_CHARACTER_USES = 3`), guardado em `STORAGE_KEYS.GENERATE_CHARACTER_USES`. Gasto apenas quando um pedido de geração ou regeração parte para o servidor.
**Exports:**
- `MAX_GENERATE_CHARACTER_USES` — `3`
- `function generateCharacterUsed(): number` — Quantos usos já foram gastos (`0..MAX_GENERATE_CHARACTER_USES`); leitura tolerante.
- `function generateCharacterUsesLeft(): number` — Quantos usos ainda restam (`MAX_GENERATE_CHARACTER_USES..0`).
- `function spendGenerateCharacterUse(): number` — Gasta um uso e devolve quantos restam.
**Chamado por:** `src/App.tsx`
**Régua:** `src/utils/generateCharacterUses.test.ts`

### `src/utils/goalToCategory.ts`
**Dono de:** Casa o texto livre do 'porquê' do usuário com uma categoria de atividade — sem rede, tudo local.
**Exports:**
- `function normalizeGoalText(raw: unknown): string` — Minúsculas, sem acento, espaço colapsado.
- `function categoryForGoal(...textos: unknown[]): ActivityCategory | null` — A categoria que melhor casa com o que a pessoa escreveu, ou `null`. `null` é resposta legítima e frequente — e é a resposta certa para texto vazio, para quem pulou as perguntas e para frase que não bate com nada.
- `function orderCategoriesForGoal<T extends ActivityCategory>( categorias: readonly T[], ...textos: unknown[] ): T[]` — A lista de categorias com a sugerida NA FRENTE — o resto na ordem original. Reordenar em vez de filtrar é deliberado: a leitura do app não é um diagnóstico, e esconder as outras categorias transformaria um palpite por palavra-chave numa decisão tomada no lugar da pessoa.
**Chamado por:** `src/components/GameTutorialFlow.tsx`
**Régua:** `goalToCategory.test.ts`
**Avisos do arquivo:**
- ⚠️ ESTA CAMADA NÃO TEM REDE — decisão D8: do texto das duas perguntas do onboarding, só o ENUM da categoria sai do aparelho, nunca o texto livre.
**Regra de negócio:** O 'porquê' do usuário nunca sai do aparelho como texto — só a categoria (enum) viaja. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/fairArt.ts`
**Dono de:** o REGISTRO de arte da Feira (`docs/design/areas/prompts/arena.md` §5/§6). Desde a rodada 3 (30/09/2026) `FAIR_ART` tem a arte real — 12 sprites de fenômeno (tipo × estado) e 4 FX — e a sala (`components/guild/FeiraVisor.tsx`) prefere a imagem; o placeholder em SVG/CSS segue como fallback para id sem arte. O estado `ferido` é um BOOLEANO do servidor (dano ≥ metade); o cliente nunca conhece HP.
**Exports:** `FairState` (`'aberto' | 'ferido' | 'dissipado'`) · `FAIR_ART_IDS` (os ids do registro: `fenomeno` = `fair-fenomeno-<tipo>-<estado>` para tipo `nevoa`/`mare`/`estatica`/`enxame` × estado `aberto`/`ferido`/`dissipado` = **12**, `fx-fair-nevoa/-mare/-estatica/-enxame`, `npc-arena-feira`, `lote-arena-feira`; ⚰️ até a rodada 3 o id do fenômeno era genérico por estado, `fair-fenomeno-aberto/-ferido/-dissipado`) · `FAIR_ART` (`Partial<Record<string,string>>`, preenchido por dois globs eager — `arena/fair-fenomeno-*.png` e `fx/fx-fair-*.png`; o nome do arquivo É o id) · `fairStateOf(raid)` (estado a partir de `state` + `ferido`) · `fairFxId(p)` (`fx-fair-<fenômeno>`) · `fairFenomenoId(p, state)` (novo: `fair-fenomeno-<tipo>-<estado>`).
**Chamado por:** `components/guild/FeiraVisor.tsx`.
**Régua:** `src/components/guild/guildFeiraFiacao.contract.test.ts`.
**Avisos do arquivo:** `npc-arena-feira` e `lote-arena-feira` continuam sem entrada em `FAIR_ART` (os dois globs só cobrem fenômeno e FX) — ver [04 §Guilda](../04-IDENTIDADE-VISUAL.md).

### `src/utils/groveLocal.ts`
**Dono de:** o que ESTE APARELHO já viu do Bosque (`PLANO-GUILDA.md` §4 e §10.7): a memória de UI que o servidor não tem ("já mostrei o estágio N?"). Mora na chave de conveniência `GUILD_LAST_STAGE` de `storageKeys.ts` e **nunca no GameState** (`guildNoSave.contract.test.ts`). Só a lógica pura mora nos reducers (`observeGrove`, `acknowledgeGrove`, `groveAvisoFor`); o que toca `localStorage` (via `safeStorage`) é `observeGuildView`, único que dispara o evento. **Primeira vez que o aparelho vê a roda é BASELINE, não cerimônia**; trocar de roda recomeça a memória; o índice só sobe.
**Exports:** `GroveLocal` (interface: `gid`, `index`, `marks`, `pending`, `scenes`) · `CEREMONY_MIN_INDEX` (2 — a Clareira não tem marco) · `GROVE_EVENT` (`'soulmon:grove'`) · `sanitizeGroveLocal` · `resetGroveMemoryForTests` · `readGroveLocal` · `trackGuildStageOnce(level)` (telemetria `guild_stage` uma vez por estágio e por execução) · `setGuildSheetOpen`/`isGuildSheetOpen` (a folha aberta consulta sozinha e o `useGroveWatch` fica quieto) · `GroveObservation` · `observeGrove` · `acknowledgeGrove` · `groveAvisoFor(local, today)` (estágio do aviso da Home, só no dia em que o aparelho o viu) · `permanenceBand(joinedDay, today)` (faixa 0..3 para `guild_leave`) · `parseDayLabel`/`formatDayLabel` · `groveStageAt(index)` · `observeGuildView(view, day)` · `acknowledgeGroveMilestone` · `forgetGrove` (sair apaga a memória) · `groveSceneIds(upTo)` · `grantGroveScenes(prev, ids)` (união idempotente em `ownedBackgrounds`) · `isGroveSceneId` · `grantGuildScenes` (alias).
**Chamado por:** `App.tsx`, `hooks/useGroveWatch.ts`, `components/guild/GuildSheet.tsx`.
**Régua:** `src/utils/groveLocal.test.ts`, `src/utils/guildNoSave.contract.test.ts`.
**Avisos do arquivo:** falha de storage tem fallback em memória do módulo (marco e recibo não repetem na mesma execução).

### `src/utils/pendingOpId.ts`
**Dono de:** o `opId` PENDENTE dos gestos de Créditos (Antislop P6, 14/11/2026, REGISTRO §378). Guarda o id por conta + operação + item em memória e em `STORAGE_KEYS.PENDING_OP_IDS` (nunca no save; some no logout; vence em `PENDENTE_TTL_MS` = 24 h, a janela do `spend:`/`essbuy:` no servidor) até a resposta definitiva.
**Exports:** `PENDENTE_TTL_MS`, `novoOpId`, `chaveDeOp(saveId, operacao, item)`, `opIdPendente(chave)`, `confirmarOpId(chave, opId)` (só limpa se ainda for o mesmo id), `respostaDefinitiva(status, reason?)`.
**Chamado por:** `src/utils/entitlements.ts` (`abrirGesto`).
**Régua:** `src/utils/pendingOpId.antislop.test.ts`.

### `src/utils/guildMission.ts`
**Dono de:** a MISSÃO da guilda no aparelho (PR3): a ida do Solmon (`GuildMissionState`, `GUILD_MISSION_MINUTES` = 30), quando ele está fora da Home e quando é hora de voltar. A trava real (1 volta por dia do jogador) e o valor da rodada são do servidor (`guildRaidHit`).
**Exports:** `GUILD_MISSION_MINUTES`, `GuildMissionState`, `startGuildMission`, `normalizeGuildMission`, `isMissionAway`, `msUntilReturn`. ⚰️ `isMissionDue` (só o teste usava; removida no Antislop P6, 14/11/2026).
**Chamado por:** `src/App.tsx` (`handleGuildMissionSend`, efeito da volta), `src/contexts/GameStateContext.tsx` (hidratação), `src/components/guild/GuildSheet.tsx`.
**Régua:** `src/utils/guildMission.test.ts`, `src/components/CompanionHUD.missao.contract.test.ts`.

### `src/utils/novosSoulmonData.ts`
**15/10/2026 (REGISTRO §71):** dados puros (sem arte) dos 17 novos Soulmon, usados também pela Arena (`arena.ts`). **Exports:** `NOVOS_DATA`, `NOVO_IDS`, `FORMAS_ALTAS` (nomes das formas Ultimate/Mega/Ultra com arte instalada; vazio hoje), `novoDataById`, `novoDataOfStage`, `novoHasForm`, `novoFormName`, `pickNovo(prefer, used, rng)` (sorteio sem repetição, 1 chamada de `rng`) e os tipos `NovoData`/`NovoStage`/`NovoHighStage`/`NovoAnyStage`/`NovoAttack`/`NovoLine`. **Chamado por:** `novosSoulmon.ts`, `arena.ts`.

### `src/utils/novosSoulmon.ts`
**15/10/2026 (REGISTRO §67):** os 17 novos Soulmon por elemento base (Rookie + Champion, arte `assets/soulmon/novos/<elemento>-<estágio>.png`, 256²) nos encontros comuns da masmorra. NÃO substituem `DUNGEON_LINE_SPRITES` (personagens prontos, sombras do Pesadelo, NPCs, Elemental Fusion e bosque seguem nas 9 linhas antigas); ultimate/mega da escada também.
**Exports:** `NOVOS_SOULMON` (17: `id`, `line` poder/harmonia/benevolencia, `element`, `rookie`/`champion` `{name, sprite}`, `basico`/`especial` `{pt, en}`) · `novoSoulmonById` · `novoSoulmonOfStage(stage)` (`<id>-<tier>` → criatura) · `getDungeonEncounter(tier, used, rng, legacy)` (sorteio do slot sem repetir na onda; cai no `legacy` quando nenhuma criatura tem a forma), `novoPreferenceOfTier`, `FORMAS_ALTAS_ART`; `NovoSoulmon` ganhou `sprite(stage)`/`name(stage)` · tipos `NovoSoulmon`, `NovoAttack`, `DungeonEncounter`. **Chamado por:** `dungeon.ts` (`buildDungeonWave`). `combatFx.ts` ganhou `dungeonEnemyElement` e `dungeonFoeSpecialLabel` (elemento e selo do especial do inimigo; `DungeonGame`/`NightmareBattle`).

### `src/utils/nightmareElement.ts`
**Dono de:** o ELEMENTO `pesadelo` (REGISTRO §67): exclusivo da mecânica do Pesadelo, matchup neutro e o encaixe da arte (PNG em `src/assets/soulmon/pesadelo/`: `el-pesadelo.png` e `fx-pesadelo-{cast,aura,slash,impact,defended,orb}.png`). Desde 15/10/2026 a arte está instalada (gerada proceduralmente, `scripts/gerar-pesadelo-arte.py`, `hasNightmareFx() = true`, REGISTRO §68); sem os PNG, `fxElementId`/`fxFrame` caem no FX procedural (`neutro`).
**Exports:** `NIGHTMARE_ELEMENT`, `nightmareMatchup`, `nightmareFx`, `hasNightmareFx`, `nightmareIcon`.
**Chamado por:** `src/utils/combatFx.ts` (`fxElementId`, `fxFrame`), `src/components/NightmareBattle.tsx`.
**Régua:** `src/utils/nightmares.pesadelo.test.ts`.

### `src/utils/nightmareShadows.ts`
**Dono de:** as SOMBRAS DO PESADELO (PR5): os 12 slots (4 degraus × 3 variantes) → Solmon próprio (linha · estágio), o encaixe da arte real (`SHADOW_ART`, vazio até a leva de `docs/ASSETS-A-GERAR.md` §17 entrar) e a geometria do placeholder preso à caixa de colisão. Só visual: a colisão do `DinoGame` não muda.
**Exports:** `SHADOW_SLOTS`, `SHADOW_ART`, `shadowSource`, `nightmareShadowSprite` (a sombra do pesadelo na luta, 15/10/2026), `shadowRect`, `shadowEyes`, `ShadowSlot`, `ShadowSource`, `ShadowRect`.
**Chamado por:** `src/components/DinoGame.tsx` (`drawShadowObstacle`), `src/utils/nightmares.ts` (`buildNightmareWave`), `src/components/NightmareBattle.tsx`.
**Régua:** `src/utils/nightmareShadows.test.ts`.

### `src/utils/guildHouse.ts`
**Dono de:** a regra do ITEM NA CASA DA GUILDA (guilda-lancamento PR2): item posto no slot sai de `ownedFurniture` e de `equippedDecor` e vive em `guildDonatedItem`; tirar (ou perder a guilda) o devolve.
**Exports:** `applyGuildSlot` (pura e idempotente: mesmo slot, mesma referência), `donatableItems`, `GuildHouseSaveSlice`.
**Chamado por:** `src/App.tsx` (`handleGuildSlot`), `src/components/guild/GuildSheet.tsx` (`SalaCasa`).
**Régua:** `src/utils/guildHouse.test.ts`.

### `src/utils/groveWalkers.ts`
**Dono de:** a parte PURA dos membros andando no Bosque (D-51/D-52, 19/10/2026): TODOS os membros (teto `GROVE_WALKERS_MAX` = `GUILD_LEGACY_MAX_MEMBERS` = 12), na ordem de chegada, sem estado de presença (acima de 4 ninguém o tem); posição de repouso, amplitude, faixa, duração e atraso determinísticos por hash do id; a criatura dos outros por `spriteForMember`; o sorteio do balão (≥ 20 s) e da frase fixa.
**Exports:** `GROVE_WALKERS_MAX` · `BUBBLE_MIN_MS` · `BUBBLE_SPAN_MS` · `BUBBLE_PHRASES` (8) · `GroveWalker` (interface) · `groveWalkers(guild)` · `nextBubbleDelay(rand)` · `pickBubble(walkers, randWho, randWhat)`.
**Chamado por:** `components/guild/GroveWalkers.tsx`.
**Régua:** `src/utils/groveWalkers.test.ts`.

### `src/utils/groveTend.ts`
**Dono de:** a regra de CUIDAR do Bosque no card único (27/10/2026): aguar/defender só liberam com a meta do dia cumprida (a mesma regra que autorizava o fio: `dailyDone >= heartGoalFor`, calculada no App e recebida como `metaDoDiaCumprida`/`fioGoal`); a conta de quantas restam, a linha curta antes do toque e a fala de Lilia (nomes quando restam até 2, contagem quando mais). A copy mora aqui e não em `guildCopy` porque a régua sem cobrança da Guilda veta "faltam" para quem não veio; aqui é a tarefa da própria pessoa. Regra só no cliente (o servidor de `claRegar`/`claProteger` não confere a meta).
**Exports:** `TendGate` (interface) · `tendGate(p)` · `tendLinhaAntes(language, restam)` · `tendFalaLilia(language, gate)`.
**Chamado por:** `components/guild/PlantioVisor.tsx` (`SalaPlantio`, modo `unico`).
**Régua:** `src/utils/groveTend.test.ts`, `components/guild/GuildSheet.cla.render.test.tsx`.

### `src/utils/groveStage.ts`
**Dono de:** o PALCO do Bosque (`PLANO-GUILDA.md` §6, WPG-11) — parte PURA de quem aparece no visor e onde. **De 5 membros para cima só a SUA criatura** (a fileira com lacunas de uma roda de 12 é a sala de aula que LV-G2 veta); **até 4, todos, em ordem de chegada** do servidor, sem estado de presença; **nunca estágio, linha ou HP alheio** (LV-G10): a criatura dos outros é uma das nossas linhas por hash do id opaco (o mesmo membro renderiza sempre a mesma criatura).
**Exports:** `OWN_RENDER` (128) · `OTHER_RENDER` (64) · `GroveCreature` (interface) · `spriteForMember(key)` · `spreadX(sizes)` (distribuição em % pelo vão, pés na mesma linha) · `groveCreatures(guild)`.
**Chamado por:** `components/guild/GroveVisor.tsx`.
**Régua:** `src/utils/groveStage.test.ts`.

### `src/utils/guildClaimLocal.ts`
**Dono de:** os RECIBOS do resgate da Feira que este aparelho já creditou (`L2-backend` M3). O servidor devolve um recibo DETERMINÍSTICO por (conta, semana) e o KV é eventualmente consistente — duas respostas 200 são possíveis; esta lista impede o segundo crédito de Emblemas. Segunda e última chave de conveniência da Guilda (`GUILD_CLAIMED`; o comentário do fonte a chama de "terceira" — `guildNoSave.contract.test.ts` trava exatamente duas), nunca GameState; guarda só o recibo opaco (sem semana, guilda ou quantia). Falha de storage: o recibo também vive numa memória do módulo. O 409 `already claimed` só credita quem TENTOU antes neste aparelho (`markClaimAttempt`).
**Exports:** `resetClaimMemoryForTests` · `readClaimedReceipts` · `hasClaimedReceipt` · `rememberClaimedReceipt(receipt)` · `markClaimAttempt(week)` · `hadClaimAttempt(week)` · `grantGuildTrophy(prev, trophyId)` (põe a Concha em `ownedFurniture`, idempotente).
**Chamado por:** `App.tsx` (`handleGuildClaimed`), `components/guild/GuildSheet.tsx`.
**Régua:** `src/utils/guildClaimLocal.test.ts`.
**Avisos do arquivo:** ⚠️ RESÍDUO declarado no cabeçalho — com storage indisponível, fechar e reabrir esquece o recibo; dois aparelhos da mesma conta têm listas separadas.

### `src/utils/guildCopyCore.ts`
**Dono de:** o MÍNIMO da copy da Guilda que o chunk de ENTRADA precisa (L3-codigo M4): nomes dos cinco estágios, frases de marco (`guild.marco.*`), aviso da Home e a Concha da Maré. `guildCopy.ts` ESPALHA este objeto em `GUILD_COPY`, então a tabela do documento e a régua de vocabulário continuam vendo UMA tabela só. Chave nova nasce no documento primeiro.
**Exports:** `GUILD_COPY_CORE` · `GuildCoreKey` · `guildCoreText(language, key, vars?)` · `STAGE_KEY` · `groveStageName(language, stage)` · `GroveMarcoStage` (estágio sem a Clareira) · `groveMarcoText(language, stage, quem)` (`'mundo' | 'pet'`).
**Chamado por:** `App.tsx`, `components/guild/GroveMilestoneCeremony.tsx`, `utils/guildCopy.ts`, `utils/shop.ts`.
**Régua:** `src/components/guild/guildSemCobranca.contract.test.ts`.

### `src/utils/guildCopy.ts`
**Dono de:** a copy da Guilda, dono único (`docs/NARRATIVA-COPY-GUILDA.md`): todo texto de guilda que o jogador lê nasce aqui (ou em `guildCopyCore.ts`, espalhado dentro dela), com chave `guild.*` e par [PT-BR, EN]. Linhas SILÊNCIO do documento não têm chave. ✅ As dez chaves nascidas fora das 149 foram revisadas pelo `soulmon-narrative-critic` em 29/09/2026 (`L3-copy-critica.md`) e estão FINAL. A régua reprova dígito literal e `{n}` na família do agregado.
**Exports:** `GUILD_COPY` (tabela chave → [pt, en]) · `GuildKey` · `guildText(language, key, vars?)` · `guildInviteRoom()` (teto − 1) · `GUILD_ERROR_KEY` (cada `GuildErrorKind` → chave; `satisfies Record` obriga cobrir todos) · `groveStageLine` · `guildGestureName`/`guildGestureSent`/`guildGestureReceived` · `tideSizeName` · re-exporta `groveStageName`/`groveMarcoText`.
**Chamado por:** `components/guild/GuildSheet.tsx`, `components/GuideModal.tsx`, `components/HelpModal.tsx`, `components/mercado/GuildOwnedShelf.tsx`, `utils/areaSheetCopy.ts`, `utils/areaNpcVoice.ts`.
**Régua:** `src/components/guild/guildSemCobranca.contract.test.ts` (varre a tabela contra o vocabulário vetado LV-G1..G10, sem dígito literal e sem `{n}` no agregado).

### `src/utils/guildRules.ts`
**Dono de:** as constantes da Guilda que o cliente precisa saber, ESPELHADAS do servidor (`functions/api/_coop.js`) — o cliente não decide teto, só desenha; existem para a copy (`{n}`) e a defesa da vista.
**Exports:** `GUILD_MAX_MEMBERS` (6) · `GUILD_LEGACY_MAX_MEMBERS` (12, teto do clã antigo e maior roda desenhada) · `GUILD_PRESENCE_NOMINAL_MAX` (4) · `GUILD_NAME_MAX` (24) · `GUILD_CODE_LENGTH` (8) · `GUILD_CODE_FORBIDDEN` · `normalizeGuildCode(raw)` · `GROVE_STAGES`/`GroveStageId` (`clareira`, `ramagem`, `copa`, `mata`, `bosque-antigo`) · `GUILD_GESTURES`/`GuildGesture` (`aceno`, `luz`, `descanso`) · `TIDE_SIZES`/`TideSize` (`petala`, `corola`, `floracao`) · `RAID_EMBLEMS` (4) · `RAID_EMBLEMS_FLOOR` (2) · `RAID_TROPHY_EVERY` (4) · `RAID_TROPHY_ID` (`trophy-concha-mare`) · `GUILD_TIDE_WEEKS` (6) · `RAID_PHENOMENA`/`RaidPhenomenon` (`nevoa`, `mare`, `estatica`, `enxame`).
**Chamado por:** `utils/guildCopy.ts`, `utils/groveStage.ts`, `utils/community.ts`, `components/guild/GuildSheet.tsx`.
**Régua:** `src/utils/guildRules.parity.test.ts` (lê o fonte do servidor e reprova se divergir) e `src/utils/guildNoSave.contract.test.ts`.

### `src/utils/categoryExamples.ts`
**Dono de:** O exemplo do campo de nome por categoria (spec 3.2, 22/11/2026): `Exemplo: …` / `Example: …`, só como placeholder (campo vazio); a dica de sintaxe da captura rápida saiu.
**Exports:**
- `CATEGORY_EXAMPLES` — um exemplo PT/EN por `ActivityCategory` (10 categorias).
- `function categoryExample(category, isPt): string` — com prefixo; categoria desconhecida cai no exemplo de `corpo`.
**Chamado por:** `src/components/CreateModal.tsx`
**Régua:** `categoryExamples.test.ts`
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function categoryExample(category: string | undefined, isPt: boolean): string` — função; devolve "Exemplo: <texto>" (ou "Example: ..." em EN) da categoria; categoria ausente ou desconhecida cai no exemplo de `corpo`.

### `src/utils/habitCreate.ts`
**Dono de:** O teto de hábitos ativos aplicado à CRIAÇÃO em lote, reconferido sobre o `prev` (achado X-6).
**Exports:**
- `HabitCapState` (interface) — Fatia do GameState que a decisão do teto lê.
- `function fitHabitCreates<A>( state: HabitCapState, novos: readonly A[], tier: AccountTier): A[]` — O prefixo de `novos` que cabe no teto, dado o estado. Prefixo, e não filtro: os candidatos são idênticos do ponto de vista do teto (todo hábito ocupa uma vaga), então o primeiro que não couber encerra o lote. Parar no primeiro também mantém a ordem que o tutorial escreveu.
**Chamado por:** `src/App.tsx`
**Régua:** `habitCreate.test.ts`
**Avisos do arquivo:**
- ⚠️ Família X-6, instância 3 — a falha estava DECLARADA por escrito no próprio comentário antigo ('a decisão é tomada fora, o updater só escreve'). Desde 24/11/2026 só o demo é truncado (teto duro `activityCapFor`); o pagante recebe o lote inteiro e `habitOverRecommended` (mesmo arquivo) diz se o App deve PERGUNTAR (número do estágio = sugestão).
**Regra de negócio:** O teto DURO de hábitos ativos é só do modo grátis (o mesmo teto do Rookie); para o pagante o número do estágio é sugestão. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/habitRhythm.ts`
**Dono de:** O motor de CONSTÂNCIA dos hábitos: 'N das últimas 7', escudos automáticos, marcos de maturidade.
**Exports:**
- `HabitRhythm` (interface) — O histórico de um hábito. No GameState vive como `habitRhythms?: Record<string /* activityId *\/, HabitRhythm>`. `done`/`missed`/`shielded` são conjuntos de dayKeys (não ordenados por contrato — as funções aqui não dependem da ordem de inserção).
- `HISTORY_CAP` — Teto de dayKeys guardados por lista. Ver comentário de `HabitRhythm`.
- `GOOD_CONSTANCY_RATIO` — Constância mínima para merecer um escudo. É literalmente o "5 das últimas 7" que o app exibe: o escudo é a recompensa de quem está indo bem, não um consolo de quem parou.
- `function emptyRhythm(): HabitRhythm` — Um `HabitRhythm` vazio (zero feito/perdido/escudo).
- `function dayKeyOf(date: Date): string` — A chave de dia canônica. Um lugar só, para ninguém inventar outro formato.
- `function dayKeyToDate(key: string): Date` — dayKey → meia-noite local daquele dia.
- `function isDueOn( schedule: Schedule, rhythm: HabitRhythm, date: Date, _now?: Date): boolean` — O hábito conta para este dia? `now` existe na assinatura para o chamador poder passar o relógio da sessão (o resto do motor recebe tempo por parâmetro, e uma exceção aqui viraria o `Date.now()` implícito que este arquivo existe para não ter).
- `function weekStart(date: Date): Date` — Domingo da semana de `date` (0 = domingo, coerente com `weekDays`).
- `function weeklyProgress( rhythm: HabitRhythm, schedule: Schedule, now: Date): { done: number; target: number }` — Progresso da semana corrente para `timesPerWeek`. Semana começa no DOMINGO, igual ao `weekDays` que o widget Android e o desktop já leem — duas convenções de início de semana no mesmo save é garantia de um "2 de 3" que discorda de si mesmo entre telas.
- `function habitCountsOn( source: { schedule?: Schedule; weekDays?: number[] }, rhythm: HabitRhythm | undefined, date: Date): boolean` — O hábito conta neste dia? - `weekdays`: o calendário manda (é o formato antigo e o padrão de todo save). - `everyNDays`: manda `isDueOn` — que já considera schedule + histórico, e é exatamente o que o laço de ritmo sempre usou.
- `function isWeekClosingDay(date: Date): boolean` — **novo em `cf6315e1`** (decisão do dono #57b). `date` é o ÚLTIMO dia da semana? Derivado de `weekStart(date) + 6`, e não de um `getDay() === 6` escrito à mão, para as duas pontas da semana terem uma dona só.
- `function habitCountsForHeartsOn( source: { schedule?: Schedule; weekDays?: number[] }, rhythm: HabitRhythm | undefined, date: Date): boolean` — **novo em `cf6315e1`** (decisão do dono #57b). O hábito entra na META DE CORAÇÃO deste dia? (≠ `habitCountsOn`, que é a meta do DIA COMPLETO.) Para tudo que não é `timesPerWeek`, delega a `habitCountsOn`; para `timesPerWeek`: feito hoje → entra; meta da semana já cumprida → sai; senão, só no dia em que a semana FECHA. ⚰️ Antes disso um "3× por semana" feito seg/qua/sex custava três corações por semana — 25 corações e 6 quedas em 90 dias no perfil medido, contra ZERO do mesmo jogador com `weekdays [1,3,5]`. Consumido por `dailyReset.ts` › `heartGoalFor`.
- `function constancy( rhythm: HabitRhythm, now: Date, windowDays: number = CONSTANCY_WINDOW_DAYS): { done: number; window: number; ratio: number }` — A métrica que substitui o streak: "N das últimas 7". Conta apenas dias em que o hábito ERA DEVIDO — um hábito de 3x por semana não pode aparecer como 43% só porque a semana tem sete dias.
- `STEADY_WINDOW_DAYS` — ⚠️ Chamava-se `PURE_WINDOW_DAYS` / `pureWindow`, e o nome foi trocado em 06/09/2026 pelo motivo que o dossiê escreveu: **um selo que nomeia a PUREZA fabrica a impureza**.
- `function steadyWindow( rhythm: HabitRhythm, now: Date, windowDays: number = STEADY_WINDOW_DAYS): boolean` — O hábito ficou constante (sem falta não-protegida) na janela de `STEADY_WINDOW_DAYS`?
- `function habitTier(totalDone: number): HabitTier` — O marco de maturidade, em dias efetivos. Os cortes são os de `HABIT_MILESTONES` (7/21/66, de Lally et al.), não os "21 dias" populares — esse número vem de um cirurgião plástico de 1960 observando pacientes se acostumarem ao rosto novo.
- `function habitTierIcon(totalDone: number): string` — O ícone do tier de maturidade (`HABIT_TIER_ICONS[habitTier(totalDone)]`).
- `function milestoneReached(before: number, after: number): HabitTier | null` — O marco que ACABOU de ser cruzado, ou null. Existe para a celebração tocar UMA vez: `habitTier` sozinho responde "que marco é este" para sempre, então quem quisesse comemorar teria que guardar o marco anterior em algum lugar — e guardar estado de UI dentro do save é como se (…)
- `function attributeMultiplier(totalDone: number): number` — Multiplicador de rendimento de atributo do hábito. Sempre ≥ 1: o esforço antigo passa a valer MAIS, nunca menos. Um hábito maduro que rendesse menos com o tempo (a "eficiência decrescente" comum em jogos de idle) ensinaria a abandonar exatamente o que o app quer preservar.
- `function earnShield(rhythm: HabitRhythm, now: Date): HabitRhythm` — Concede NO MÁXIMO um escudo a cada `REST_SHIELD_EARN_EVERY_DAYS` dias de boa constância. A cadência é DESTA função — não do chamador. Ela já foi do chamador, e o resultado foi medido: `computeDailyReset` chamava `earnShield` a cada virada, por hábito, incondicionalmente.
- `function applyMissedDay(rhythm: HabitRhythm, dayKey: string): HabitRhythm` — Registra uma falta — consumindo escudo AUTOMATICAMENTE, se houver. É aqui que a regra 3 do cabeçalho vive.
- `function consecutiveMisses(rhythm: HabitRhythm, now: Date): number` — Faltas seguidas até agora. Anda para trás pelos dias REGISTRADOS (feito/perdido/protegido), do mais recente para o mais antigo, e para na primeira coisa que não é falta.
- `function needsIntervention(rhythm: HabitRhythm, now: Date): boolean` — "Never miss twice": só na SEGUNDA falha seguida o pet aparece. Regra 2 do cabeçalho.
- `function completeHabit(rhythm: HabitRhythm, dayKey: string): HabitRhythm` — Marca o hábito como feito no dia. Idempotente: marcar duas vezes no mesmo dia não duplica nada nem infla `totalDone` (que alimenta os marcos e o multiplicador de atributo — inflá-lo seria farm de progresso com dois toques).
**Chamado por:** `src/App.tsx`, `src/components/GuideModal.tsx`, `src/components/HabitConstancy.hideMetrics.render.test.tsx`, `src/components/HabitConstancy.tsx`, `src/components/HelpModal.tsx`, `src/components/dailyList.sm2.render.test.tsx`, `src/contexts/GameStateContext.hydrate.fuzz.test.tsx`, `src/contexts/GameStateContext.tsx`, `src/utils/dailyReset.ts`, `src/utils/petNeeds.ts`, `src/utils/rituals.ts`, `src/utils/taskTriage.ts`
**Régua:** `habitRhythm.test.ts`
**Regra de negócio:** Constância ('N das últimas 7') substitui streak — nunca zera de vez. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const VALORES_MAX = 60;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const VALOR_MAX = 99999;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `function sanitizeValores(raw: unknown, nowMs: number): Record<string, number>` — função. Só a forma: dayKey real e não futuro (1 dia de folga), inteiro 0..VALOR_MAX, os VALORES_MAX dias mais recentes.
- `function registrarValor(rhythm: HabitRhythm, dayKey: string, valor: number, nowMs: number): HabitRhythm` — função. Grava o valor feito no dia (pura).
- `function protectDaySemGastar(rhythm: HabitRhythm, dayKey: string): HabitRhythm` — função. Dia atípico (SPEC-v5 §4.3, 'utils/diaAtipico.ts'): o dia entra em 'shielded' SEM gastar escudo.

### `src/utils/recommend.ts`
**Dono de:** O recomendador do onboarding — starter set do catálogo de atividades (docs/PLANO-CATALOGO-ATIVIDADES.md §3).
**Exports:**
- `recommendStarterSet(profile, catalog, n=4)` — Pontua itens do catálogo pelo perfil (áreas/dificuldades/forças), respeita `STARTER_MAX_PER_AREA` (2 por área) e `STARTER_EFFORT_BUDGET` (4), garante ao menos 1 item `especifica` quando couber. Determinístico: mesmo perfil + mesmo catálogo = mesmo set (empate decide pela ordem do catálogo, nunca por `Math.random()`).
- `STARTER_EFFORT_BUDGET`, `STARTER_MAX_PER_AREA` — as constantes do orçamento inicial.
**Chamado por:** (pendente de ligação na UI — F3 do plano); hoje só `src/utils/recommend.test.ts`.
**Régua:** `src/utils/recommend.test.ts`.

### `src/utils/catalogLevel.ts`
**Dono de:** A sugestão (nunca aplicação automática) de subir/descer nível de um item do catálogo (docs/PLANO-CATALOGO-ATIVIDADES.md §4).
**Exports:**
- `suggestLevelChange(input)` — `'up' | 'down' | null`. Sobe com constância ≥80% e ≥21 dias no nível atual; desce (oferta gentil) após `LEVEL_DOWN_MISSED_DAYS` (3) dias seguidos abaixo da meta (SPEC-v5 §3; a razão só decide o SUBIR). Nunca sai de [1,3]. **Sem gate por estágio do pet** — decisão do dono, 28/09/2026.
- `applyLevelChange(currentLevel, direction)` — Aplica a mudança já aceita pelo jogador; clampa em [1,3].
- `LEVEL_UP_CONSTANCY_RATIO`, `LEVEL_MIN_DAYS`, `LEVEL_DOWN_MISSED_DAYS`, `catalogLevelDownCopy` (textos `leve.*` + `toast`).
**Chamado por:** (pendente de ligação em `EvolveTaskModal` — F4 do plano); hoje só `src/utils/catalogLevel.test.ts`.
**Régua:** `src/utils/catalogLevel.test.ts`.

### `src/utils/catalogOnboarding.ts`
**Dono de:** a flag de "uma vez só" do convite do catálogo (F3, docs/PLANO-CATALOGO-ATIVIDADES.md), gravada no SAVE (`catalogOnboardingSeenAt`), nunca no localStorage.
**Exports:** `needsCatalogOnboarding(state)` — precisa mostrar o convite? · `markCatalogOnboardingSeen(state, now)` — grava a flag, idempotente.
**Chamado por:** `src/App.tsx` (condição de entrada do intersticial `catalogOnboarding`).
**Régua:** `src/utils/catalogOnboarding.test.ts`.

### `src/utils/habitoNivel.ts`
**Dono de:** o NÍVEL do hábito (dono, 02/12/2026): `level` 1–3 da `Activity` (1 = nada na tela), o que aumentou em cada subida (`levelPassos`: lista de 3 itens, intensidade, frequência e duração, com caixa de seleção: UM item para ir ao nível 2 e até DOIS para o nível 3, e o item repetido vira "x2" dourado; + observação opcional de até 200 caracteres; hábito do catálogo usa o texto do nível) e o adiamento do convite (`nivelAdiadoAte`). Funções puras, relógio por parâmetro.
**Exports:** `nivelDe`, `subirNivel`, `editarPassoAtual`, `passoAtual`, `adiarConvite` / `podeReperguntar` ("Agora não" adia por `REPERGUNTAR_DIAS` = 10; `dayKey` é texto de data, comparado como data), `textoDoNivel` (tooltip), `contagemAtributos`, `limiteDeItens`, `limpaObs`, rótulos dos atributos, `NIVEL_MAX`, `OBS_MAX`.
**Chamado por:** `App.tsx` (aceitar/recusar o convite), `DailyRituals.tsx`, `NivelNoEditar.tsx`, `catalogLevelSignal.ts`. Hábito antigo (sem campos) lê como nível 1; o servidor não valida a forma das atividades. **Régua:** `habitoNivel.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type AtributoNivel = 'intensidade' | 'frequencia' | 'duracao' | 'quantidade';` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `const ATRIBUTOS_NIVEL: readonly AtributoNivel[] = ['intensidade', 'frequencia', 'duracao', 'quantidade'];` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface PassoNivel` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface ComNivel` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `type ContagemAtributos = Partial<Record<AtributoNivel, number>>;` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `const ehAtributo = (x: unknown): x is AtributoNivel => x === 'intensidade' || x === 'frequencia' || x === 'duracao' || x === 'qua…` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `function atributosDoPasso(p: Pick<PassoNivel, 'atributos' | 'atributo'> | undefined): AtributoNivel[]` — função. Os itens do passo (aceita a forma antiga de um só).
- `function limpaAtributos(lista: unknown, nivel: 2 | 3): AtributoNivel[]` — função. Itens válidos, sem repetir, no máximo 'limiteDeItens(nivel)'.
- `interface EscolhaDeNivel { atributos?: AtributoNivel[]; obs?: string }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `function rotuloAtributo(attr: AtributoNivel, pt: boolean): string` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `function atributoAumentado(attr: AtributoNivel, pt: boolean): string` — função. "intensidade aumentada" / "intensity increased".
- `function acaoAtributo(attr: AtributoNivel, pt: boolean): string` — função. "Aumentar a intensidade" / "Increase intensity" (a linha da lista).
- `function exemploObs(attr: AtributoNivel | undefined, pt: boolean): string` — função. Exemplo da observação opcional, conforme o item marcado por último (D-45); nada marcado = exemplo de duração.
- `interface ItemDoNivel { atributo: AtributoNivel; texto: string; /** 2 ou mais: o "x2" dourado. */ x: number }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `function textoMetaNivel(n: number, meta: MetaNivel | undefined, pt: boolean): string` — função. "LV2 · 5.000 passos" (SPEC-v5 §2/§8 'nivel.meta'); sem meta, só "LV2".

### `src/utils/catalogLevelSignal.ts`
**Dono de:** o gatilho REAL do convite de nível (CAT-7, docs/PERGUNTAS-DO-DONO.md) — produz `ratio`/`daysAtLevel`/`lowConstancyDays` a partir do `HabitRhythm` verdadeiro de um hábito de catálogo, para `utils/catalogLevel.ts` decidir o que oferecer.
**Exports:**
- `diasSeguidosAbaixoDaMeta(rhythm, now)` — dias devidos SEGUIDOS (de ontem para trás) `missed`; escudo e dia sem registro não contam nem quebram; um dia `done` interrompe. Teto de busca 60.
- `catalogLevelSignal(input)` — chama `suggestLevelChange` duas vezes (uma por janela: 21 dias para subir, 7 para descer) e devolve a sugestão real. `daysAtLevel` é 0 quando `levelSetAt` está ausente — nunca assume tempo não observado.
- `pickCatalogLevelInviteCandidate(activities, habitRhythms, now, lastInviteDayKey)` — a varredura completa: primeira atividade de catálogo (na ORDEM do array) com sugestão pendente, respeitando o teto de 1 convite/dia. `null` se o teto já foi atingido.
- `applyLevelChange`, `LEVEL_DOWN_COOLDOWN_DAYS` — reexportados de `catalogLevel.ts` para quem só precisa deste módulo.
**Chamado por:** `src/App.tsx` (intersticial `catalogLevelInvite`).
**Régua:** `src/utils/catalogLevelSignal.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function metaNumerica(item: CatalogItem | undefined, nivel: number): number | undefined` — função. A meta que o valor feito no check mede (min, qtd, passos); 'campos' e sem meta = undefined.

### `src/utils/formato.ts`
**Dono de:** a formatação por idioma com `Intl` (número, data, hora, lista, plural), com cache de instâncias por locale+opções. `localeAtivo()` = idioma extra ativo (`<html data-locale>`) > `pt-BR` se o app está em PT > `en-US`.
**Exports:** `localeAtivo(pt?)`, `formatarNumero`, `formatarData`, `formatarHora`, `formatarLista`, `escolherPlural`.
**Chamado por:** telas e utils que antes usavam `toLocale*`/`Intl` com `'pt-BR' : 'en-US'` (BirthCard, StepsCard, GuildSheet, TopStatusBar, groveLocal, backupRestore e outros).
**Régua:** `formato.test.ts` (pt-BR, en-US, es-419, ja-JP, zh-Hans, zh-Hant e paridade PT/EN com `toLocale*`).

### `src/utils/i18n.ts`
**Dono de:** As traduções PT-BR/EN de toda a UI e o resolvedor de idioma inicial.
**Exports:**
- `Language` (type) — `'en-US' | 'pt-BR'`
- `function resolveLanguage(stored: string | null): Language` — Idioma inicial: o que o usuário escolheu, senão o do aparelho. Ponto ÚNICO dessa decisão.
- `Translations` (interface)
- `translations` — tabela/dado de configuração (ver código; 41+ linhas).
- `tx(pt, en, ctx?)`, `pick(item, campo)`, `txKey`, `setTxLanguage`, `getTxLanguage`, `setExtraLookup` — texto inline com idiomas extras (o inglês é a chave; sem tradução cai no inglês). `pt`/`en` literais.
- `txPlural(n, pt:{one,other}, en:{one,other}, ctx?)`, `FormasPlural` (type) — plural por `Intl.PluralRules`; chaves `<en.other>[##ctx]##plural:<categoria>` nos dicionários (ver `docs/manual/13-IDIOMAS.md`).
- `function useTranslation(language: Language)` — As traduções do idioma dado (`translations[language]`).
- `function getLanguageName(language: Language): string` — Nome do idioma em prosa ('Português'/'English').
- `function getLanguageFlag(language: Language): string` — Emoji de bandeira do idioma.
**Chamado por:** `src/App.tsx`, `src/components/AISettingsModal.tsx`, `src/components/AccountDataSection.tsx`, `src/components/AccountSection.tsx`, `src/components/AdventureDiary.tsx`, `src/components/ArenaGame.tsx`, `src/components/BalanceWeekModal.tsx`, `src/components/BestiaryCard.tsx`, `src/components/BirthCard.tsx`, `src/components/ChatBox.tsx`, `src/components/CompanionHUD.tsx`, `src/components/ConfirmDialog.tsx`, `src/components/ContentModals.tsx`, `src/components/CoopPanel.tsx`, `src/components/CreateModal.tsx`, `src/components/CreditsModal.tsx`, `src/components/DailyReportModal.tsx`, `src/components/DinoGame.tsx`, `src/components/DreamDex.tsx`, `src/components/DungeonGame.tsx`, `src/components/EditModal.tsx`, `src/components/FirstDayCard.tsx`, `src/components/FormAlbum.tsx`, `src/components/GameTutorialFlow.tsx`, `src/components/GuideModal.tsx`, `src/components/HabitConstancy.tsx`, `src/components/HelpModal.tsx`, `src/components/InstallPrompt.tsx`, `src/components/ItemsWindow.tsx`, `src/components/LibraryPage.tsx`, `src/components/MemoriesCard.tsx`, `src/components/MilestoneCeremony.tsx`, `src/components/MorningCheckIn.tsx`, `src/components/MorningDream.tsx`, `src/components/NewReadingModal.tsx`, `src/components/NightmareBattle.tsx`, `src/components/OraclePage.tsx`, `src/components/PixelizerCard.tsx`, `src/components/PlayCard.tsx`, `src/components/PlayerDetailModal.tsx`, `src/components/ProtectProgressModal.tsx`, `src/components/QuickAddBar.tsx`, `src/components/RPSGame.tsx`, `src/components/RebirthModal.tsx`, `src/components/RestWindowCard.tsx`, ⚰️ `src/components/SettingsModal.tsx` (apagado em `4a8b8049`), `src/components/SettingsPage.tsx`, `src/components/SoulmonOnboarding.tsx`, `src/components/StatsPage.tsx`, `src/components/StepRow.tsx`, `src/components/StepsCard.tsx`, `src/components/TaskEditModal.tsx`, `src/components/TaskMeta.tsx`, `src/components/TriagePile.tsx`, `src/components/UnlockAccountModal.tsx`, `src/components/WeeklyReportCard.tsx`, `src/components/WelcomePromptModal.tsx`, `src/components/form/FormKit.tsx`, `src/components/pixel/HomeHud.tsx`, `src/components/pixel/PixelKit.tsx`, `src/components/pixel/RitualPanel.tsx`, `src/components/ui/OfflineSeal.tsx`, `src/components/ui/ScreenSkeleton.tsx`, `src/contexts/GameStateContext.tsx`, `src/hooks/useCareSystem.ts`, `src/utils/spriteCopy.ts`, `src/utils/steps.ts`, `src/utils/weekdays.ts`; e desde a minimal-ui (23–24/09/2026) `src/components/nav/AreaScene.tsx`, `AreaView.tsx`, `MapPage.tsx`, `src/components/play/PlaySheets.tsx`, `src/components/mercado/MercadoSheets.tsx`, `ShopShelf.tsx`, `src/components/arena/DueloSheet.tsx`, `src/components/home/Mochila.tsx`, `src/utils/areaNpcVoice.ts`, `areaSheetCopy.ts`, `playAreaLots.ts` (⚰️ `ActivitiesPage.tsx`, `BottomNav.tsx` e `ShopModal.tsx` apagados)
**Régua:** `i18n.tx.test.ts`, `i18nKeys.contract.test.ts` (chave órfã, literais, cobertura).

### `src/utils/i18nLoader.ts`
**Dono de:** a ativação de idioma extra: o escolhido e habilitado em `idiomas.ts`, ou (só em dev / `VITE_I18N_PREVIEW=1`) `?locale=en-XA` / `?locale=<código>`. Define `<html lang>` e `dataset.locale`.
**Exports:** `trocarIdiomaExtra(codigo|null, lista?, base?)` — troca ao vivo e atômica (carrega antes, instala de uma vez; falha mantém o anterior e devolve `{ ok: false }`); `carregarIdiomaExtra(search?, liberado?, escolhido?, lista?, aparelho?, jaEscolheuBase?)` — na abertura: preferência > `navigator.languages` mapeado (só habilitados, nunca a quem já escolheu); carrega por `import()` lazy o dicionário `src/locales/<idioma>.json` ou o pseudo-idioma; falha ou valor vazio cai no inglês.
**Chamado por:** `src/main.tsx`, `components/SettingsPage.tsx`.
**Régua:** `i18n.tx.test.ts`, `idiomas.test.ts`, `idiomaVivo.render.test.tsx`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const idiomasPrecarregados = (): string[] => [...promessas.keys()];` — função. Só para teste: idiomas com chunk pedido/em cache.
- `function precarregarIdioma(codigo: string, lista: IdiomaExtra[] = IDIOMAS, liberado: boolean = PREVIEW()): void` — função. Pré-carga: baixa o chunk do idioma (sem instalar nada) quando o seletor abre/foca/passa o mouse numa opção.

### `src/utils/idiomaVivo.tsx`
**Dono de:** a versão do idioma extra (`useSyncExternalStore`) e `TelasPorIdioma`, que remonta só as telas a cada troca, abaixo do `GameStateProvider` (save e estado do jogo ficam).
**Exports:** `avisarTrocaDeIdioma`, `useVersaoIdioma`, `TelasPorIdioma`.
**Chamado por:** `src/App.tsx`, `utils/i18nLoader.ts`.
**Régua:** `idiomaVivo.render.test.tsx`.

### `src/utils/idiomas.ts`
**Dono de:** a lista única dos idiomas além de PT/EN (`es-419`, `ja-JP`, `zh-Hans`, `zh-Hant`, `fr-FR`, `ko-KR`, `de-DE`; todos `habilitado: false` em produção), a escolha gravada (`STORAGE_KEYS.LANGUAGE_EXTRA`) e a sugestão pelo idioma do aparelho (só habilitados; nunca troca sozinha).
**Exports:** `IDIOMAS`, `idiomasHabilitados`, `idiomasDoSeletor`, `lerIdiomaExtra`, `gravarIdiomaExtra`, `sugerirIdioma`, `mapearAparelho`, `idiomaDoAparelho`.
**Chamado por:** `utils/i18nLoader.ts`, `components/SettingsPage.tsx`.
**Régua:** `idiomas.test.ts`, `SettingsPage.idioma.render.test.tsx`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `interface IdiomaExtra { codigo: string; nome: string; habilitado: boolean; htmlLang: string }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `const idiomaEfetivo = <L extends string>(base: L, extraAtivo: string | null | undefined): L | 'en-US' => (extraAtivo ? 'en-US' : …` — função. Com idioma extra ativo, o idioma efetivo é EN (o fallback do extra): ternários isPt fora de tx() não mostram PT.
- `const bandeiraDoIdioma = (codigo: string): string => PAIS[codigo] ?? '';` — função; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/i18nPseudo.ts`
**Dono de:** o pseudo-idioma de teste (`en-XA`): acentua e alonga ~30%.
**Exports:** `pseudo(en)`.
**Chamado por:** `utils/i18nLoader.ts` (`import()`).
**Régua:** `i18n.tx.test.ts`.

### `src/utils/eatArt.ts`
**Dono de:** os 3 PNGs de estágio de comer (`assets/soulmon/items/eat/<comida>-1|2|3.png`), achados por `import.meta.glob`.
**Exports:**
- `EAT_FOOD_KEY` — emoji da comida comum → nome do arquivo.
- `eatStages(emoji)` — `[inteira, mordida, sobra]` ou `null` se faltar algum PNG (premium resolve pela base).
**Chamado por:** `src/components/home/FeedBubble.tsx`
**Régua:** `src/components/home/FeedBubble.render.test.tsx` (com `eatStages` simulado).

### `src/utils/potionArt.ts`
**Dono de:** URL da arte da poção de Elemento (09/11/2026): `assets/soulmon/items/pocao-<id>.png` (128², alfa real) para os 20 elementos BASE.
**Exports:**
- `potionArt(elementId)` — URL ou `undefined` (composto sem poção própria: quem chama cai no ícone do elemento).
**Chamado por:** `src/components/ElementPotionSheet.tsx`, `src/components/VescaPotionOffer.tsx` (arte instalada em #671).
**Régua:** `src/utils/potionArt.test.ts`.

### `src/utils/itemArt.ts`
**Dono de:** URL da arte de um item da pastinha, indexada pelo EMOJI (a chave real do inventário).
**Exports:**
- `ITEM_ART` — Chave = emoji-identidade do item (FOOD_BY_CATEGORY / SPECIAL_ITEMS).
**Chamado por:** `src/components/CompanionHUD.tsx`, `src/components/home/Mochila.tsx`, `src/components/mercado/ShopShelf.tsx` (`grep -rl "itemArt'" src`, 24/09/2026; ⚰️ `ItemsWindow` deixou de usar na F6 e `ShopModal.tsx` foi apagado na F5)
**Régua:** nenhuma (`ls src/utils/itemArt*.test.ts` vazio).
**Avisos do arquivo:**
- ⚠️ A CHAVE É O EMOJI, deliberado: `foodInventory` indexa por emoji (save antigo, widget Android e desktop leem assim) — trocar a chave quebraria save.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const BOSS_SHARD_KEY = 'boss-shard';` — constante. Chave do Fragmento de Boss (a mesma 'key' da linha do resultado do Match-3).
- `const BOSS_SHARD_ART: string = bossShard;` — constante. O ícone do Fragmento de Boss (256², alfa real), para 'icon' das linhas de resultado.

### `src/utils/potionArt.ts`
**Dono de:** URL da arte da poção de elemento (`items/pocao-<id>.png`, 20 bases), 09/11/2026.
**Exports:** `potionArt(elementId)` — URL ou `undefined` (quem chama cai no ícone do elemento).
**Chamado por:** `src/utils/itemArt.ts`, `src/components/VescaPotionOffer.tsx`, `src/components/ElementPotionSheet.tsx`.
**Régua:** `src/utils/potionArt.test.ts`.

### `src/utils/librarySeen.ts`
**Dono de:** a lista local de ids de jogadores já vistos na Biblioteca (`STORAGE_KEYS.LIBRARY_SEEN`), 28/10/2026. A Biblioteca (ao abrir a ficha) e o Torneio (ao enfrentar) marcam pelo MESMO caminho; o simulado é tratado como jogador real (o cliente nunca recebe a flag `simulated`).
**Exports:** `readSeenIds`, `addSeenId` (pura, idempotente), `markSeenId` (grava; tolera lixo e storage indisponível).

### `src/utils/libraryNpcs.ts`
**Dono de:** Catálogo dos NPCs da tela Biblioteca.
**Exports:**
- `LibraryNpc` (interface) — campos: `isNpc`, `spriteUrl`.
- `LIBRARY_NPCS` — tabela/dado de configuração (ver código; 24+ linhas).
**Chamado por:** `src/components/LibraryPage.tsx`
**Régua:** nenhuma (`ls src/utils/libraryNpcs*.test.ts` vazio).

### `src/utils/areaNpcVoice.ts`
**Dono de:** a fala dos 6 NPCs anfitriões de área (minimal-ui F4) — nome (PT/EN) e a linha de diálogo do balão. Dono único da copy: nenhum componente escreve fala de NPC solta em JSX (regra do `narrativa.contract` e do redator de UX). Nomes (Grom, Vultrak, Zeph, Pipo, Lumi) são a decisão D5 do dono; o NPC do Laboratório é **Vesca, a alquimista** (nomeado em 24/09/2026, `78ef5367`, no mesmo estilo dos outros cinco — ⚰️ até então recebia só descrição de ofício). Falas PT dos mocks aprovados (`.npc-fala`), EN tradução fiel. Desde 30/09/2026 a fala de `exploracao` (Zeph) fala só da Masmorra — a Corrida mudou para o Salão de Jogos — e `LOT_NPC_VOICE` ganhou `jogos:mente` (**Tessela, a enigmista**) e `jogos:refugio` (**Bobbi, o soprador de bolhas**), nomes decididos pelo dono em 30/09/2026 (o ofício do Ateliê não promete efeito, o do Refúgio não insinua tratamento); o campeão da Arena é **Tuska** (renomeado em 02/10/2026; antes Rhinoco, e antes "Rinoco" só no PT). Desde `3532ccf5`, `LOT_NPC_VOICE` ganhou `exploracao:passeio`. **Desde 30/09/2026 (leva `npcs-flare`, falas do ROSTER aprovado pelo dono)** as falas foram reescritas e há nomes novos: `exploracao:passeio` é **Mirk, o espírito do charco** (era Mirk → Amandha → Mirk; renomeado em 21/10/2026 por decisão do dono) (⚰️ já não é Zeph; convite, nunca cobrança, nenhuma palavra sobre o que as Travessias "rendem"); `laboratorio:pet` é **Bento, o cuidador** (⚰️ "Tico" era nome de personagem de terceiro — `00-BIBLIA-DAS-AREAS.md` §1.3 A4); `mercado:conquistas` é **Medra, o guardião dos marcos** (lote novo); desde 01/10/2026 `mercado:itens` é **Lamela, a mascate** (criatura-cogumelo) e `mercado:decoracao` é **Lasca, a marceneira** (panda-vermelha) — antes as duas bancas herdavam o Grom; `jogos:mente`/`jogos:refugio` ganharam falas curtas. Exceção: Feira e Salão seguem lendo `guildCopy.ts`.
**Exports:** `AreaNpcVoice` (interface — `namePt`/`nameEn`/`linePt`/`lineEn`), `areaNpcVoice(id, language)` — devolve `{ name, line }` no idioma, lidos da tabela interna `AREA_NPC_VOICE: Record<AreaId, …>`; `lotNpcVoice(id, lotId, language)` (desde 29/09/2026) — a fala do NPC de UM lote (`área:lote`), caindo na voz da área quando o lote não tem entrada própria. Desde a Guilda completa: `arena:feira` é **Fanfare** (criatura-sanfona; Marla fica só no Salão, `hall:guilda`) e as falas dos dois lotes vêm de `guildCopy.ts` (`guild.npc.feira`/`guild.npc.hall`) — a fala antiga "grupo pequeno" ficou falsa com a roda de até 12. Mais exports novos (30/09 e 01/10/2026), todos **sem chamada hoje** (nenhuma tela os lê; onde cada um aparece é decisão de design, `PERGUNTAS-DO-DONO.md`, NPC-1): `FunctionNpcId` (`'onboarding' | 'oraculo' | 'conta' | 'sono' | 'cuidados' | 'config'`) + `functionNpcVoice(id, language)` — os 6 NPCs de FUNÇÃO (Ambra, Iris, Faro, Sona, Nuri, Tobi; arte `FUNCTION_NPC_ART` em `assets/soulmon/npcs`); `ExtraNpcId` (15 ids: `forja`, `treino`, `cacadora`, `guarda`, `feras`, `cura`, `mercenaria`, `navegadora`, `barda`, `venenos`, `arqueira`, `sacerdotisa`, `lua`, `ferreiro`, `ferreira`), `ExtraNpcVoice` (`AreaNpcVoice` + `officePt`/`officeEn`, o ofício sugerido pelo ROSTER, não uma fiação), `EXTRA_NPC_VOICE` (Scoria, Kama, Sable, Bastia, Zahra, Salvia, Gila, Vela, Trill, Datura, Rime, Oriel + Selene, Mallo, Kova desde 01/10/2026; arte `EXTRA_NPC_ART`) e `extraNpcVoice(id, language)`. Desde 15/10/2026 (leva `E:/novos npcs`, `docs/NPCS-NOVOS.md`), também sem chamada: `NovoNpcCategory` (`'oficio' | 'mistico' | 'natureza' | 'sombrio' | 'criatura'`), `NovoNpcId` (15 ids), `NovoNpcVoice` (`ExtraNpcVoice` + `category`), `NOVO_NPC_VOICE` (Lodi, Rubra, Espiga, Clepsi, Lilia, Ossel×2, Tzali×2, Faísca, Corvino, Caldo, Brio, Selene×2; arte `NOVO_NPC_ART`) e `novoNpcVoice(id, language)` (devolve `{ name, line, category }`). O roster de chefes vive em `data/bossRoster.ts`, não em `utils/`.
**Chamado por:** `src/components/nav/AreaScene.tsx`, `src/components/nav/AreaSheet.tsx` (`lotNpcVoice`).
**Régua:** `src/components/nav/areaShell.render.test.tsx` (indireta, via `AreaScene`).

### `src/utils/areaSheetCopy.ts`
**Dono de:** a copy dos lotes das áreas — o rótulo do lote único de Laboratório e Hall (`areaDemoLot`; o texto de placeholder do molde F4 saiu no fechamento F6) e, desde F5 (24/09/2026), os lotes REAIS do Mercado (Itens, Decoração, Background, Conquistas) e da Arena (Torneio, Duelo): rótulo PT/EN, nome acessível e posição em % da cena, tirada dos mocks aprovados. Desde 30/09/2026 as posições seguem as clareiras medidas dos fundos pintados (`fundos-v2/MANIFEST.md`): no Laboratório os lotes `evolucao`/`pet` descem de `top` 42% para **54%**; no Hall o `guilda` desce de 72% para **78%** (o `top` é o pé do lote, `translate(-50%, -80%)` no `AreaScene`).
**Exports:** `areaDemoLot(id, language)`, `mercadoLots(language)`, `arenaLots(language)`, `laboratorioLots(language)` e `hallLots(language)` (desde 29/09/2026 — Laboratório: `evolucao`/`pet`/`stats`; Hall: `biblioteca`/`amigos`/`guilda`), `MercadoLotId`, `ArenaLotId` (`'torneio' | 'duelo' | 'feira'` — o lote da Arena é a **Feira** (`guild.lote.feira.*`); `'guilda'` foi só um passo intermediário e hoje é o lote do Hall), `LaboratorioLotId`, `HallLotId`.
**Chamado por:** `src/components/nav/AreaView.tsx`.
**Régua:** nenhuma direta (`ls src/utils/areaSheetCopy*.test.ts` vazio) — coberta indiretamente pelos testes de `App.tsx`/`areaShell.render.test.tsx`.

### `src/navigation.ts`
**Dono de:** o grafo de navegação da minimal-ui (F1, 23/09/2026) — as duas telas de topo (`home`, `map`), as 6 áreas do Mapa (`area:<id>`) e as páginas do menu da Home (`page:<id>`), e o "voltar" como função pura, UMA para o voltar da tela, o `popstate` e o botão do Android (footgun 9).
**Exports:** `AREAS`, `AreaId`, `MENU_PAGES`, `MenuPageId`, `ViewType`, `areaView(id)`, `areaOf(view)`, `menuPageOf(view)`, `viewBack(view)` (área → Mapa → Home; página → Home; Home → `null`), `areaLabel(id, isPt)`, `areaHint(id, isPt)`, `menuPageLabel(id, isPt)`.
**Chamado por:** `src/App.tsx`, `src/components/nav/MapPage.tsx`, `AreaScene.tsx`, `AreaSheet.tsx`, `AreaView.tsx`, `src/utils/areaNpcVoice.ts`, `areaSheetCopy.ts`, `src/assets/soulmon/npcs/index.ts` (`grep -rl "navigation'" src`, 24/09/2026).
**Régua:** `src/components/nav/nav.render.test.tsx`, `src/styles/navRotulo.contract.test.ts`.

### `src/utils/androidBack.ts`
**Dono de:** o botão físico de voltar do Android (`@capacitor/app`, evento `backButton`, 24/09/2026). Segue o grafo de `viewBack` (`src/navigation.ts`) chamando o `goBack` do `App.tsx`; na Home (`viewBack` = `null`) devolve ao sistema com `App.minimizeApp()` (e `App.exitApp()` se falhar), porque registrar o listener desliga o padrão do Capacitor. Só registra quando `Capacitor.isNativePlatform()` — na web/PWA fica o `popstate`.
**Exports:** `registerAndroidBack(getView, goBack)` — devolve a função de limpeza. Desde 29/09/2026 consulta antes `closeTopBackLayer()` (`src/utils/backStack.ts`): havendo camada aberta, o voltar a fecha e não muda de tela.
**Chamado por:** `src/App.tsx`.
**Régua:** `src/utils/androidBack.test.ts`.

### `src/utils/statusBar.ts`
**Dono de:** a faixa do sistema (barra de status / chrome do PWA) acompanhar o tema do app (27/10/2026): `meta theme-color` ÚNICA sem `media` com o `--sm-bg` do tema e, no APK, `SystemBars.setStyle` (core do Capacitor 8) com ícones claros no escuro e escuros no claro, com feature detect (`isPluginAvailable`). Falha é silenciosa (cosmético).
**Exports:** `STATUS_BAR_BG` (`light` `#f3f9f8`, `dark` `#0e2323`), `applyStatusBarTheme(theme)`.
**Chamado por:** `src/contexts/ThemeContext.tsx` (efeito de `resolvedTheme`).
**Régua:** `src/utils/statusBar.test.ts` (cores = `--sm-bg` do `index.css`).


### `src/utils/backStack.ts`
**Dono de:** a pilha de "voltar" das CAMADAS abertas por cima de uma tela (folha de lote `AreaSheet`, minijogo em tela cheia, duelo) — nasceu em 29/09/2026. O grafo de `viewBack` (`src/navigation.ts`) só conhece views; antes, o voltar do Android pulava a folha e ia direto ao Mapa. Cada camada se registra; o voltar (botão físico e `popstate`) fecha primeiro a MAIS RECENTE, e só sem camada aberta o grafo de telas decide. Estado em módulo (array interno), sem save.
**Exports:** `pushBackLayer(close)` — registra e devolve a função que tira da pilha; `closeTopBackLayer()` — fecha a do topo, `true` se havia uma; `hasBackLayer()`; `useBackLayer(active, close)` — hook: enquanto `active`, o voltar chama `close`.
**Chamado por:** `src/App.tsx` e `src/utils/androidBack.ts` (`closeTopBackLayer`), `src/components/nav/AreaSheet.tsx` e `src/components/nav/AreaView.tsx` (`useBackLayer`).
**Régua:** nenhuma direta (`ls src/utils/backStack*.test.ts` vazio) — indireta via `src/utils/androidBack.test.ts`.

### `src/utils/modalDepth.ts`
**Dono de:** o esmaecimento do VOLTAR quando há modal aberto por cima (10/11/2026). A profundidade é DERIVADA do DOM (`[aria-modal="true"]`) por um único `MutationObserver`, não por contador: modal que monta/desmonta sem cleanup não vaza. O voltar de baixo fica `disabled` + `data-modal-dimmed` (opacidade .35, sem toque); o voltar de dentro do próprio modal só esmaece se OUTRO modal abrir sobre ele. "Por cima" (hotfix §341, 13/11/2026) = não contém o botão E vem DEPOIS do modal do próprio botão na ordem do documento; o modal de BAIXO que abriu um portal (ex.: a `AreaSheet` do Salão sob a folha do Bosque, `GroveFolha`) não conta — antes contava e o único voltar da folha ficava `disabled`, prendendo o jogador.
**Exports:** `modalsAbove(el?)`, `modalDepth()`, `useBackDimmed(ref)` — hook.
**Chamado por:** `src/components/nav/AreaTopBar.tsx` e `src/components/ui/BackCircleButton.tsx`.
**Régua:** `src/utils/modalDepth.render.test.tsx` (0/1/2 modais, reabilita, sem vazamento) e `src/components/guild/GroveFolha.voltar.render.test.tsx` (portal sobre a folha do Salão: voltar habilitado, fecha por toque e pelo voltar do sistema; o de baixo segue esmaecido).

### `src/utils/playAreaLots.ts`

> **#187 (28/10/2026):** `playAreaLots.ts` exporta `forjaLots` (Soulsmith, Oficina do Foco, Caderno, Refúgio) e `exploracaoLots` passa a ser Passeio + Fenda Sem Fim + Calabouço; `jogosLots` perde o Calabouço. `navigation.ts` ganha `BUILDING_HOME`/`buildingLot`; `gates.ts` › `MOVED_BUILDINGS` ganha os ids antigos; `areaSheetCopy.ts` ganha `sectionBuildingLabel`.
**Dono de:** a copy e a posição dos lotes das áreas de jogar (minimal-ui F5) — Exploração (`masmorra` 27%/36% e, desde `3532ccf5`, `passeio` "Passeio"/"Stroll" 70%/58% — ⚰️ a Masmorra foi o único prédio entre os dois merges de 30/09/2026) e Jogos (`salao` "Salão de Jogos", `mente` "Ateliê da Mente", `refugio` "Refúgio", posições 27%/42%, 72%/42%, 50%/72%): rótulo PT/EN, rótulo acessível e o centro da base em % da cena, tirados dos mocks aprovados. ⚰️ O lote único "Pedra, papel e tesoura" (`ppt`) e o lote `dino` da Exploração não existem mais: PPT e a Corrida com obstáculos (pasta/ids `dino` mantidos) moraram no Salão. Os três prédios repetem o arranjo de três construções do Laboratório e do Hall (`docs/BENCHMARK-MINIJOGOS.md` §6).
**Exports:** `ExploracaoLotId`, `JogosLotId` (types), `exploracaoLots(language)`, `jogosLots(language)`. Desde `3532ccf5` `ExploracaoLotId` = `'masmorra' | 'passeio'` (⚰️ só `masmorra` entre os dois merges de 30/09/2026) e Jogos tem os três prédios `salao` / `mente` / `refugio` (a Corrida mudou para o Salão).
**Chamado por:** `src/components/nav/AreaView.tsx`.

### `src/assets/soulmon/mapa/zonas.ts`

**Dono de:** o resolvedor da arte das ZONAS do Mapa que o dono ainda vai gerar (28/10/2026, #187): `resolveMapaZona(nome, provisoria)` devolve `./<nome>.png` se o arquivo existe na pasta (glob estreito: só `zona-forja.png`), senão a arte provisória. É o mesmo mecanismo de `resolveArt` em `src/assets/soulmon/areas/index.ts` (fundo e prédios da Forja e prédios novos do Laboratório).
**Exports:** `resolveMapaZona`.
**Chamado por:** `src/components/nav/MapPage.tsx`.
**Régua:** `src/components/play/playArea.render.test.tsx` (indireta).

### `src/utils/lineIcons.ts`
**Dono de:** os ícones-ficha das 9 linhas × 4 tiers (rodada 2 da SQUAD-ARTE, 21/09/2026 — `docs/ASSETS-A-GERAR.md` §13 R2-2, D-J13 do canvas Jogos): 64² para o Dino e os oponentes do Torneio, 32² (a cabeça) para o mini-visor do ranking. São DERIVADOS do sprite 256² de `lines/` (`scripts-arte/derivar-rodada2.mjs`, fora do repo), então D5 (um sprite por criatura) continua valendo — ícone é redução, não pose. Fronteira no molde de `attackFxArt.ts`: glob eager sobre `assets/soulmon/lines/icons/*.png`, `undefined` quando não há arte → o consumidor cai no sprite 256² reduzido.
**Exports:**
- `LineIconSize` (type) — `32 | 64`.
- `lineIcon(lineId, tier, size)` — URL do ícone ou `undefined`.
- `lineIconForStage(stage, size, demoCharacterId?)` — resolve a linha por `resolveLineForStage` (`sprites.ts`: demo → linha; legado → hash; árvore do jogador → `null`) e devolve o ícone.
- `LINE_ICON_COUNT` — 72 (36 × 2 tamanhos); régua em `lineIcons.test.ts`.
**Chamado por:** `components/TournamentPage.tsx` (ranking 32, oponente 64), `components/DinoGame.tsx` (pet 64) — `grep -rl "from '.*/lineIcons'" src`, 21/09/2026 (dizia `components/pixel/PixelKit.tsx` também; esse arquivo não importa o módulo).
**Régua:** `src/utils/lineIcons.test.ts`.
**Estado:** verificado em 21/09/2026 por doc-mantenedor (entrada nasceu no mesmo commit da rodada 2).

### `src/utils/lineFullArt.ts`
**Dono de:** mapa `<linha>-<estágio>[-<galho>]` → URL da árvore completa das linhas curadas (`assets/soulmon/lines/full/`, 69 PNG: kaelen/orrin/thalindra + igni da rodada 3; as formas de ignar/lumel/serah foram apagadas em 20/10/2026).
**Exports:**
- `LineFullStage`, `LineFullBranch` (types).
- `LINE_FULL_ART` — o mapa por glob eager.
- `lineFullSprite(lineId, stage, branch?)` — URL ou `undefined` (nautilu/astrase ainda sem arte).
**Chamado por:** nenhum consumidor (de propósito: o mapa existe para a pré-seleção/Bestiário por galho; fora do bundle até alguém importá-lo).
**Régua:** `src/assets/artMaps.contract.test.ts`.
**Regra de negócio:** nenhuma — só arte.

### `src/utils/loudness.ts`
**Dono de:** A política de loudness — dono único, sem I/O (run `som-01`, Fase 2), promovida do gate de prototipagem.
**Exports:**
- `CategoriaSom` (type) — As categorias da escada. `trilha` é contínua e não é SFX.
- `TETO_DBTP` — S3 — teto de true peak, em dBTP, medido com oversampling ≥4×.
- `TETO_LUFS_INTEGRADO` — S3 — teto de programa, em LUFS integrado (R1).
- `TOLERANCIA_LU` — §3.4 — tolerância do alvo por categoria, em LU.
- `DEGRAU_DB` — §3.2 item 3 — o degrau da escada, em dB. É DERIVADO (razão de 2× em escala sone), não escolhido: por isso não existe meio-degrau, e por isso `sintonia` caiu em −19,0 em vez de num −17,5 inventado por conveniência de um só som.
- `ALVO_LUFS_M` — §3.1 — a escada, em **LUFS-M** no ponto P-B, com o barramento daquela categoria soando sozinho. A ordem é por REPETIÇÃO, nunca por importância: quem repete mais entra mais baixo.
- `ALVO_TRILHA_LUFS_S` — §4.1 — alvo da trilha, em LUFS-S (janela curta de 3 s, EBU Tech 3341).
- `TRIM_MUSICAS_DE_COMBATE_DB` — (19/10/2026) `{ combate: 0, pesadelo: 0 }`: trim residual das duas faixas em streaming (medido, S3 cumprida com o ganho de reprodução). ⚰️ `TRIM_FAIXA_ARENA_DB` saiu com a faixa derivada da Arena.
- `TRIM_TRILHA_POR_CAMADAS_DB` — (21/09/2026) `Record<1 | 2, number>` = `{ 1: 0, 2: -2.024 }`: trim da trilha por NÚMERO de camadas tocando ao mesmo tempo, em dB — o `trimEstadoDb` do arnês (`gate-loudness.mjs` A-5), **medido e não calculado**. Cada camada sai do mestre no alvo sozinha; a soma de duas sobe, e este trim, aplicado igual às duas, devolve a soma ao `ALVO_TRILHA_LUFS_S` (medido sobre `base` + `ritmo` em `E:/Soulmon-assets/som-01/mix-camadas.mjs`: −28,00 LUFS-S, −15,86 dBTP, −31,46 LUFS integrado). Camada nova = medir de novo, nunca derivar de 1/√n.
- `ORDEM_DA_ESCADA` — A ordem da escada, do mais alto ao mais baixo. Existe como declaração SEPARADA do mapa acima para o teste poder provar que a ordem foi preservada — um `Object.keys` provaria só que o mapa é igual a si mesmo.
- `CATEGORIA_DO_SOM` — **AC-4 / cobertura** — a categoria de cada som exportado por `sounds.ts`. Dono único do vínculo som↔categoria: o `sounds.ts` importa daqui e não redeclara.
- `OFFSET_MAX_DB` — **AC-5** — `|offset| > 20 dB` reprova. *"Não é calibração, é fonte errada."* O número veio da medição da Fase 1: a forma de 180 ms do `playVisorTune` pedia **+36 dB** para alcançar o alvo, e o conserto não era o ganho — era o envelope e a duração.
- `OFFSET_POR_SOM_DB` — A CALIBRAÇÃO — `alvo_da_categoria − LUFS-M do som`, em dB, medida no motor real (Chrome 152.0.7977.76, 09/09/2026) e transcrita de `squad-alpha-runs/som-01/prototyper/calibracao-loudness.json`.
- `function db2lin(db: number): number` — dB → linear. A conversão mora aqui porque o alvo mora aqui.
- `GANHO_DE_CATEGORIA_DB` — §6.4 item 1 — o bus de categoria fica em **0,00 dB**. A correção de nível é OFFSET DE PRODUÇÃO por asset (cada fonte entra no grafo já no alvo da própria categoria), nunca um ganho de categoria arbitrário: um arquivo conforme multiplicado por um ganho de categoria inventado sai (…)
- `function rotuloCategoria(cat: CategoriaSom, language: string): string` — Rótulos de superfície,  PT-BR e EN  — o `CLAUDE.md` é explícito: nunca string só em português. Usados pelo controle de volume por categoria.
**Chamado por:** `src/utils/audioBus.ts`, `src/utils/sounds.ts`, `src/utils/trilha.ts` (`db2lin`, `TRIM_TRILHA_POR_CAMADAS_DB`), `src/utils/sonsAssets.ts` (só o tipo `CategoriaSom`)
**Régua:** `loudness.contract.test.ts`
**Avisos do arquivo:**
- ⚠️ DONO ÚNICO dos números de loudness — nada aqui é redeclarado em `sounds.ts`, `audioBus.ts` ou teste (footgun 9); quem precisa de alvo importa daqui.

### `src/utils/memories.ts`
**Dono de:** Marcos de tempo junto ('memórias') a mostrar no relatório diário.
**Exports:**
- `MEMORY_MARKS` — `[30, 90] as const`
- `MemoryMark` (type) — `(typeof MEMORY_MARKS)[number]`
- `function memoryMarkFor(daysWithPet: number | null): MemoryMark | null` — O marco que este dia cruza, ou `null`. `daysWithPet` vem de `daysTogether` (`utils/anniversary.ts`), que já devolve `null` quando não há `bornAt` ou quando o relógio andou para trás — e sem idade não há memória, nunca uma inventada.
- `MemoriesInput` (interface) — campos: `daysWithPet`, `shown`.
- `function memoryToShow(input: MemoriesInput): MemoryMark | null` — Mostra a memória? `null` = não. A trava do `shown` existe porque o relatório diário pode ser reaberto e o dia do jogador pode ser recalculado — e um "momento" que acontece duas vezes deixa de ser um momento.
- `function markMemoryShown(shown: readonly number[] | undefined, mark: MemoryMark): number[]` — Registra o marco como mostrado. IDEMPOTENTE (o updater roda 2×).
**Chamado por:** `src/App.tsx`
**Régua:** `memories.test.ts`
**Regra de negócio:** Marcos de tempo junto exibidos uma única vez no relatório diário. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/mercadoCatalog.ts`
**Dono de:** a VITRINE do Mercado e da Arena (minimal-ui F5, 24/09/2026) — reparte `SHOP_ITEMS`/`TOURNAMENT_ITEMS` pelas lojinhas e pelas abas de moeda, sem catálogo novo e sem regra de compra (essa segue no `handleShopBuy` + `utils/shopBuy.ts`). Três regras passam por aqui: cada aba lista só itens da SUA moeda; Emblemas só compram cosmético (`bg`/`furniture`); o 🌀 e o 💗 nunca entram na vitrine (filtro defensivo).
**Exports:** `MercadoStall`, `MERCADO_STALLS`, `STALL_CURRENCIES` (Itens: Bits + Créditos; Decoração/Background: Bits + Emblemas), `itemCurrency(item)`, `isNeverForSale(item)`, `isCosmetic(item)`, `stallItems(stall, currency)`, `tournamentShopItems()`.
**Chamado por:** `src/components/mercado/MercadoSheets.tsx`, `src/components/mercado/ShopShelf.tsx`, `src/components/TournamentPage.tsx`.
**Régua:** `src/utils/mercadoCatalog.test.ts` (moeda por aba, Emblemas só cosmético, sem 🌀/💗, nada vendável sumiu na repartição, toda missão com categoria).

### `src/utils/missionOrder.ts`
**Dono de:** a ORDEM das listas de missão (dono, 20/10/2026, REGISTRO §132; revoga a A5): prontas para resgatar ("?") no topo, depois as em aberto, e as resgatadas/entregues no FIM; estável dentro de cada grupo. `layoutMissionBoard` monta a aba Diárias: especiais não concluídas no topo (`top`), linha fina (`divider`), depois o resto em ordem de fila (a especial concluída desce para o fim). PURA.
**Exports:** `MissionRankState` (`ready`|`claimed`|`open`), `missionsInQueueOrder(items, stateOf)`, `layoutMissionBoard(items, stateOf, isSpecial)`, `boardHasDivider(layout)`.
**Chamado por:** `nav/DailyMissionBoard.tsx`, `nav/FirstTimesList.tsx`, `mercado/ShopShelf.tsx` (semanais), `mercado/MercadoSheets.tsx` (conquistas).
**Régua:** `src/utils/missionOrder.test.ts`.

### `src/utils/questMarks.ts`
**Dono de:** a regra PURA das marcas "!" (disponível/em andamento) e "?" (pronta) de todo local de missão: ícone do canto da Home, lote do Passeio, Torneio, Conquistas do Mercado. "Pronta" é derivada do estado (semanal cumprida e não paga; permanente cumprida com o cenário não comprado) — sem campo no save. Com as duas, vale o "?".
**Exports:** `QuestMark`, `QuestTone`, `QuestMarkInput`, `QuestMarks` (tipos; `cornerTone` = tom da marca vencedora; semanal = `blue`, resto `gold`; permanentes só "?" quando prontas — 07/10/2026), `questMarks(input)`, `strongestMark(marks)`, `questMarkLabel(mark, isPt)`.
**Chamado por:** `src/App.tsx`, `src/components/nav/AreaView.tsx`, `src/components/TournamentPage.tsx`, `src/components/play/MissionMark.tsx`.
**Régua:** `src/utils/questMarks.test.ts`.

### `src/utils/missions.ts`
**Dono de:** As missões PERMANENTES (lifetime) que liberam a compra dos cenários exclusivos da loja. Desde minimal-ui F5 (24/09/2026) cada missão tem `category` (`MissionCategory`: `evolution`/`dungeon`/`games`/`constancy`, lista em `MISSION_CATEGORIES`) — o filtro da folha de Conquistas do Mercado.
**Exports:**
- `MissionCategory` (type) — `'evolution' | 'dungeon' | 'games' | 'constancy'`; dado da missão, não da tela (missão sem categoria não compila).
- `MISSION_CATEGORIES` — a lista das 4, na ordem das abas.
- `claimMission` — resgate puro e idempotente: marca `missionsClaimed` e paga o `Mission.material` (só `mission-fair-buy`).
- `migrateFairMission` — migração no load da diária da Feira que virou conquista (29/11/2026).
- `MissionState` (interface) — campos: `evolutionStage`, `unlockedEvolutions`, `dungeonKills`, `dungeonRunsCompleted`, `dinoBest`, `totalPerfectDays`, **`missionPerfectDays`** (novo em `cf6315e1`).
- `Mission` (interface) — campos: `id`, `category`, `icon`, `iconName`, `namePt`, `nameEn`, `descPt`, `descEn`, `target`, `bgReward`, `progress`.
- `MISSIONS` — tabela/dado de configuração (ver código; 38+ linhas).
- `function getMissionProgress(s: MissionState): Record<string, number>` — Progress per mission id, clamped to the target.
- `function isMissionComplete(missionId: string, progress: Record<string, number>): boolean` — Whether a mission is complete, given a getMissionProgress record.
- `function isShopItemUnlocked( item: ShopItem, missionProgress: Record<string, number>): boolean` — Whether a shop item's purchase is unlocked. Locked items still render in the shop (darkened + padlock) with a hint on how to unlock them — mission-gated: unlocked once the mission is complete.
**Chamado por:** `src/App.tsx`, `src/components/mercado/MercadoSheets.tsx`, `src/components/mercado/ShopShelf.tsx` (24/09/2026; ⚰️ `ShopModal.tsx` e seu teste `ShopModal.missoes.render.test.tsx` apagados em `ac631987`)
**Régua:** `missions.test.ts`
**Avisos do arquivo:**
- ⚠️ **`mission-perfect-30` lê `missionPerfectDays`, não `totalPerfectDays`** (decisão do dono #41/#60, 22/09/2026): a MISSÃO segue contando o 🌀 Glitchtama; quem deixou de contá-lo é `utils/achievements.ts`. São duas perguntas diferentes — "você cumpriu 30 dias?" × "você acumulou 30 marcas?" — e por isso são dois contadores, em vez de um número com dois significados. Quem monta o objeto usa `?? totalPerfectDays`: save anterior à decisão não tem o campo, e ali o vitalício antigo JÁ incluía os 🌀, então a missão nunca anda para trás.
**Regra de negócio:** Missões permanentes liberam a compra dos 6 cenários exclusivos da loja. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/unlockEvent.ts`
**Dono de:** o NOME do evento que pede ao `App` para abrir o desbloqueio de conta (`UNLOCK_NEEDED_EVENT` = `soulmon:unlock-needed`). Módulo minúsculo de propósito: `spriteGen.ts` puxa o pixelizador e não pode entrar no chunk de entrada só para o `App` saber o nome de um evento.
**Exports:** `UNLOCK_NEEDED_EVENT`.
**Chamado por:** `src/utils/spriteGen.ts` (a ação do aviso de conta não paga o dispara), `src/App.tsx` (escuta e faz `setUnlockReason('evolution')` se a conta não for paga).
**Régua:** `src/utils/spriteCopy.paga.test.ts`.

### `src/utils/uiSkin.ts` (24/11/2026)
**Dono de:** a pele da interface (`data-ui` no `<html>`): o tipo `UiSkin` (`'arte' | 'minimal'`, união nomeada para caber uma 3ª pele), o padrão `'arte'`, a flag `UI_SKIN_OPTION_ENABLED` (liga a opção em Configurações; `false` até a fase 2) e `parseUiSkin` (valor ausente/inválido vira `'arte'`). **Exports:** `UiSkin`, `UI_SKINS`, `DEFAULT_UI_SKIN`, `UI_SKIN_OPTION_ENABLED`, `parseUiSkin`. Chave: `STORAGE_KEYS.UI_SKIN` (`soulmon-ui-skin`). Régua: `src/utils/uiSkin.test.ts`, `src/styles/uiSkin.contract.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function molduraDaPele(skin: UiSkin): boolean` — função. Esta pele desenha as molduras de arte (modais, folhas, telas)? Só a 'arte'; a 'minimal' é a folha lisa em CSS.
- `function aoEquiparHomeSkin(anterior: string | null, id: string | null, aplicar: (ui: UiSkin, tema: 'light' | 'dark') => void): vo…` — função. Evento "TROCOU a skin da Home": aplica o padrão de interface + tema da skin nova.

### `src/utils/uuid.ts` (20/10/2026)
**Dono de:** `newUuid()` — UUID v4 que não derruba o app: `crypto.randomUUID` quando existe, senão `getRandomValues`, senão `Math.random`. Existe porque o relatório de falha do APK mostrou `crypto.randomUUID is not a function` no 1º uso de um aparelho (WebView sem a função), e os dois pontos que geram o `SAVE_ID` a chamavam crua dentro de um `useState`. **Exports:** `newUuid`. **Chamado por:** `App.tsx` (estado `saveId`) e `GameStateContext` (geração do `SAVE_ID`). **Régua:** `utils/uuid.test.ts`.

### `src/utils/starterElements.ts`
**Dono de:** o elemento base dos 5 iniciais (REGISTRO §75) — dados leves.
**Sincronização 09/11/2026:** `PetElementState` (entrada: `demoCharacterId`, `potionElement`, `evolutionStage`, `elementoJornada`, `soulmonMeta`…) e `petBaseOf(state)` — a base nº 1 gravada para o estágio, que decide a vantagem elemental (§232); `undefined` quando o elemento não vem do registro (vale a base dominante de sempre).
**Exports:** `STARTER_ELEMENT` (`industrial`→terra, `nascente`→som, `alento`→ar, `vida`→vida, `meteoro`→fogo), `STARTER_ALIGNMENT` (Poder/Harmonia/Benevolência), `starterElementOf(id)`, `petElementOf(state)` (o elemento de combate do pet: o do inicial, senão `soulmonMeta.dominantElement`; usado pelo `App` em Arena/Masmorra/Pesadelo/Torneio/aura).

### `src/utils/spriteElement.ts`
**Dono de:** a regra "um sprite tem UM elemento, em todo lugar" (dono, 30/10/2026) — dados puros, sem import de PNG. Tabela e evidência em [`ELEMENTO-POR-SPRITE.md`](../../ELEMENTO-POR-SPRITE.md); guardado por `spriteElement.contract.test.ts`.
**Exports:** `SPRITE_ELEMENT` (chaves `novo:`/`cmb:`/`api:`/`starter:`/`line:`/`boss:`/`desafiante:` → elemento), `LINE_ELEMENT`, `LINE_BOSS_ART`, `DESAFIANTE_ELEMENT`, `BOSS_ELEMENT` (1º id do catálogo, decisão do dono), `spriteElementOf(key)`, `lineElementOf(line)`, `rosterEntryElement(e)` (fundido = id fundido; vantagem soma os componentes).

### `src/utils/starterSkills.ts`
**Dono de:** o par básica/especial dos iniciais (`StageSkills` sintético, 1 elemento + 1 escola por inicial, `STARTER_SCHOOL`). `starterSkillsFor(id)`. Puxa o motor da ficha: só por `import()` dinâmico (o `App` grava em `soulmonSkills` uma vez).

### `src/utils/monetization.ts`
**Dono de:** Tier de conta, personagens pré-prontos do modo demo, pacotes de crédito e o portão único de criação de atividade.
**Exports:**
- `AccountTier` (type) — `'demo' | 'paid'`
- `PremadeCharacter` (interface) — campos: `id` (`StarterId`: `'industrial' | 'nascente' | 'alento' | 'vida' | 'meteoro'`), `name`, `bioPt`, `bioEn`, `elementId` (elemento BASE, `StarterElement`), `essence`, `typePt`, `typeEn` (desde 07/10/2026; elemento base desde 15/10/2026).
- `PREMADE_CHARACTERS` — Os **cinco** personagens iniciais (desde 07/10/2026; eram seis — `kaelen`/`orrin`/`thalindra`/`igni`/`nautilu`/`astrase` — e deixaram de ser oferecidos, mas seguem resolvendo sprite em save antigo). Nome vem de `STARTER_NAMES` (`sprites.ts`); tipo e mapeamento ao class-system em `02-REGRAS-DE-NEGOCIO.md` §62. ⚠️ **SEM SUFIXO `-mon`** (`CLAUDE.md`, seção de arte).
- `function getDemoSprite(characterId: string, stage: string): string` — Sprite de um personagem pré-pronto (modo demo) num nível dado — usado na tela de escolha do onboarding. getSpriteForStage já sabe resolver isso quando um demoCharacterId é passado (ver utils/sprites.ts).
- `function getDemoCreatureStages(character: PremadeCharacter): CreatureStage[]` — Formas do modo demo pra alimentar a página de Evolução (EvolutionPath.tsx), que espera uma árvore CreatureStage[] no formato do oráculo.
- `REROLL_COST_CREDITS` — tabela/dado de configuração (ver código; 14+ linhas).
- `CreditPack` (interface) — Um pacote à venda. `id` é o SKU no Google Play Console (tem que bater EXATAMENTE com PRODUCTS em functions/api/billing.js). O preço mostrado aqui é só rótulo de UI — quem cobra e define o valor real é a Play.
- `CREDIT_PACKS` — tabela/dado de configuração (ver código; 5+ linhas).
- `FULL_UNLOCK_SKU` — SKU do desbloqueio completo (compra única, NÃO consumível).
- `FULL_UNLOCK_PRICE_LABEL` — Rotulo do preco do desbloqueio completo (`'R$ 29,90'`). **Ao mudar aqui, mude tambem `public/termos.html`** (secao 4, PT) — o HTML estatico nao importa TS, entao quem guarda a igualdade e `src/utils/publishedPrice.test.ts`, que reprova a divergencia em vez de confiar neste comentario.
- `FULL_UNLOCK_PRICE_LABEL_USD = 'US$ 6.99'` (desde `42b07bec`, decisão #25) — o preço de referência em dólar **só para os Termos em inglês** (§4 EN); valor do `docs/PLANO-PRODUTO.md` Parte 3, ⚠️ a confirmar no Play Console antes da 1ª venda. O app nunca cobra por este rótulo. `publishedPrice.test.ts` passou a aceitar R$ no PT e US$ no EN com a paridade declarada.
- `ADS_ENABLED` — `false`
- `AD_REWARD_CREDITS` — `5`
- `AD_DAILY_CAP` — `3`
- `DEMO_ACTIVITY_TOTAL_CAP` — O teto de hábitos ATIVOS do modo grátis. Não é um número escolhido: é o teto do Rookie, que o pagante também tem. Escrever `6` aqui faria a escada de `progression.ts` mudar um dia e este valor ficar para trás em silêncio.
- `ActivityKind` (type) — Tarefa avulsa (uma vez) × hábito (recorrente). São regras diferentes.
- `function activityCapFor(tier: AccountTier, stageCap: number): number` — O teto EFETIVO de hábitos ativos, dado o tier e o teto do estágio. É aqui que a paywall passa a cair: `stageCap` cresce com a evolução (`FORM_REQUIREMENTS`), e para o demo esse crescimento é aparado.
- `function canCreateActivity(args: { tier: AccountTier; kind: ActivityKind; habitCount: number; stageCap: number; }): boolean` — O PORTÃO. Pergunte a esta função antes de criar qualquer coisa, por qualquer caminho — é o ponto único de decisão que o vazamento de D-12 não tinha.
**Chamado por:** `src/App.tsx`, `src/components/CreditsModal.tsx`, `src/components/NewReadingModal.tsx`, `src/components/SoulmonOnboarding.batismo.render.test.tsx`, `src/components/SoulmonOnboarding.rascunho.render.test.tsx`, `src/components/SoulmonOnboarding.tsx`, `src/components/UnlockAccountModal.tsx`, `src/utils/habitCreate.ts`, `src/utils/priceLabel.ts`
**Régua:** `monetization.fronteira.test.ts`
**Regra de negócio:** O portão único (`canCreateActivity`) decide se uma atividade nova pode existir, por tier e teto do estágio. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).
**Preço velado (Onboarding Velado):** `FULL_UNLOCK_PRICE_LABEL_VELADO` (`R$ 19,90`) e `FULL_UNLOCK_PRICE_LABEL_USD_VELADO` (`US$ 3.99`); com `ONBOARDING_VELADO` ligado, `FULL_UNLOCK_PRICE_LABEL` e `FULL_UNLOCK_PRICE_LABEL_USD` valem esses (senão `R$ 29,90` / `US$ 6.99`). Teste do preço do tester: `veladoTester.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type HabitCreateDecision = 'ok' | 'recomendado-excedido' | 'bloqueado-demo';` — tipo. O VEREDITO do portão de hábito (dono, 24/11/2026, opção A: "sem teto duro para quem não é demo, com o limite como SUGESTÃO").
- `function habitCreateDecision(args: tier: AccountTier; kind: ActivityKind; /** Quantos hábitos JÁ existem na lista. Tarefas não en…` — função; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/moodArt.ts`
**Dono de:** a fronteira de troca da ARTE do humor (C6 da navegação do dono, 01/10/2026): id estável por valor (`rough`/`low`/`okay`/`good`/`great`) → URL da arte. Vazio até a frente de arte entregar; id sem arte cai no emoji de `mood.ts`.
**Exports:** `MoodArtId`, `MOOD_ART_ID`, `MOOD_ART`, `moodArtFor(value)`.
**Chamado por:** `src/components/DailyReportModal.tsx`.

### `src/utils/mood.ts`
**Dono de:** Registro de humor do check-in diário — nunca alimenta pontuação.
**Exports:**
- `MoodValue` (type) — `1 | 2 | 3 | 4 | 5`
- `MoodEntry` (interface) — campos: `date`, `mood`.
- `MoodOption` (interface) — campos: `value`, `emoji`, `labelPt`, `labelEn`.
- `MOOD_OPTIONS` — tabela/dado de configuração: 7 faixas (Madeira 0 · Bronze 100 · Prata 300 · Ouro 700 · Platina 1100 · Diamante 1500 · Mestre 2200).
- `MOOD_LOG_CAP` — Quantos dias o histórico guarda. Registro de acompanhamento, não arquivo.
- `function getMoodOption(value: MoodValue): MoodOption` — A opção de humor (emoji + rótulo) para um valor; sem match cai no neutro (índice 2).
- `function recordMood(log: MoodEntry[] | undefined, date: string, mood: MoodValue): MoodEntry[]` — Registra o humor do dia. Responder de novo no mesmo dia SUBSTITUI — humor muda, e a pessoa tem direito de corrigir sem que o app guarde as duas coisas.
- `function moodFor(log: MoodEntry[] | undefined, date: string): MoodValue | null` — O humor registrado numa data, ou `null`.
- `function recentMoods(log: MoodEntry[] | undefined, days = 7): MoodEntry[]` — As últimas N entradas, da mais antiga para a mais recente.
- `function moodSummary( log: MoodEntry[] | undefined, language: 'pt-BR' | 'en-US'): string | null` — Uma leitura curta dos últimos dias, para o app devolver algo em vez de só coletar. Devolve `null` com menos de 3 registros — três pontos é o mínimo para dizer qualquer coisa sem inventar padrão. Importante: nenhuma das leituras julga. "Semana pesada" reconhece, não cobra. Desde `5b91717c` (21/09/2026, copy §6-bis): a leitura baixa diz "foram registrados como pesados" (devolve o que a pessoa marcou, nunca afirma sobre ela) e a do meio termina no fato ("tiveram altos e baixos", sem "e tudo bem que seja assim" — afirmar E negar reprova, §17 #2 da bíblia).
**Chamado por:** `src/App.tsx`, `src/components/DailyReportModal.tsx`
**Régua:** `mood.test.ts`
**Regra de negócio:** Humor do check-in nunca alimenta pontuação, HP ou evolução. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/newReading.ts`
**Dono de:** Nova Leitura: o reroll do oráculo deixou de ser sorteio pago (WP5.7 / decisão H.4) — a semente vem das respostas.
**Exports:**
- `function readingSeed( answers: Record<string, string> | undefined, readingCount = 0): number` — A semente de uma leitura. Ordem das perguntas FIXA (a do `ORACLE_QUESTIONS`), nunca a ordem em que o objeto foi montado: `Object.keys` de um save carregado de JSON não tem ordem garantida entre motores, e a semente mudaria de aparelho para aparelho sem ninguém entender por quê.
- `function answersChanged( antes: Record<string, string> | undefined, depois: Record<string, string> | undefined): boolean` — As respostas mudaram em relação às da leitura atual?
**Chamado por:** `src/App.tsx`, `src/components/NewReadingModal.tsx`
**Régua:** `newReading.test.ts`
**Regra de negócio:** O reroll do oráculo deixou de ser sorteio pago — semente derivada das respostas. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/nightmares.ts`
**Dono de:** Combate a pesadelos: o sono vira conteúdo de jogo (Parte 3 do `docs/PLANO-TAREFAS.md`, camada acima da Janela de Descanso).
**Exports:**
- `nightmareSlots(top)` — os slots da onda do pesadelo terminando no tier `top`; um dono só (a onda e a simulação do balanço leem esta função).
- `NIGHTMARES_PER_NIGHT` — **Teto absoluto: 1 pesadelo por noite registrada.** É esta constante que dá o teto natural que impede farm. Dormir mais não rende mais nada; a única forma de ver mais pesadelos é ter mais NOITES — ou seja, viver mais dias, que é a única "moeda" que ninguém consegue acelerar.
- `NIGHTMARE_WAVE_SIZE` — **1** (uma fase só, 15/10/2026). `NIGHTMARE_POWER` (força própria do pesadelo, a causa do bug de dano) e `nightmareFoe(playerLevel, slot)`.
- Fim da noite (REGISTRO §65; a vitória é o HP, a dificuldade mora em `dungeonFight.nightmareFight`): `NIGHTMARE_POWER`, `NIGHTMARE_MEGA_EASE`, `NightmareTally`, `EMPTY_TALLY`, `specialLanded`, `NIGHTMARE_END_TEXT`, `nightmareEndText`, `NIGHTMARE_HINT`.
- Sonho bom: `NIGHTMARE_CYCLE_DAYS` (6), `GOOD_DREAM_HONOR` (3), `MAX_GOOD_DREAMS`, `countNightmareDay`, `hasPendingGoodDream`, `claimGoodDream`, `sanitizeNightmareState` (espelho de `functions/api/_nightmares.js`).
- `MAX_FOUGHT_HISTORY` — Teto do histórico de noites já combatidas (mesmo teto de `MAX_NIGHTS`).
- `NIGHTMARE_MAX_HEART_CURE` — Cura máxima de uma vitória: **meio coração**, e o teto é regra. O carinho é a cura PRINCIPAL de HP (até 1 coração/dia). Se vencer um pesadelo curasse mais que isso, o sono viraria a rota ótima de HP e o app estaria de novo premiando o resultado fisiológico.
- `NightmareState` (interface) — campos: `fought`, `pending`, `lurkDays`, `goodDream`, `goodDreams`.
- `function createNightmareState(): NightmareState` — Estado inicial de pesadelos (`fought: []`).
- `NightmareOffer` (interface) — campos: `count`, `tier`, `rarity`.
- `NightmareRewards` (interface) — campos: `hearts`, `energy`, `bits`, `item`.
- `function nightmareDayKey(now: Date, anchor?: PlayerDayAnchor): string` — O dayKey do pesadelo de `now` — a MANHÃ, mesma chave que `recordNight` usa em `RestNight.date`. É a única "unidade de tempo" desta mecânica: um dia civil, uma noite, no máximo um pesadelo.
- `function nightmaresFor( rest: RestState, now: Date, petStage?: string): NightmareOffer` — O pesadelo da noite de `now`. **Contagem**: 1 se existe uma noite REGISTRADA para esta manhã e ela entrou na janela (`onTime`); 0 caso contrário. Nunca mais que `NIGHTMARES_PER_NIGHT`, e nunca em função de quanto tempo a pessoa dormiu — `sleptAt`/`wokeAt` não são lidos aqui.
- `function nightmareRegularity(rest: RestState, now: Date): number` — A razão de regularidade que decide o tier — exposta para a UI explicar de onde veio o pesadelo ("sua regularidade está alta"), nunca como score.
- `function buildNightmareWave( rest: RestState, petStage: string, now: Date): DungeonEnemy[]` — A onda do pesadelo — **delegada a `buildDungeonWave`**. Não existe combate reimplementado aqui: stats, escala por nível, sprite e exclusão da linha do próprio jogador são todos da masmorra. Este módulo só decide QUANTOS e ATÉ QUE TIER — o resto é o motor que já existe.
- `function hasPendingNightmare( nm: NightmareState, rest: RestState, now: Date): boolean` — Há um pesadelo desta manhã ainda não combatido?
- `function pendingNightmare( nm: NightmareState, rest: RestState, now: Date): string | null` — O dayKey do pesadelo em aberto, ou `null`. Só a manhã de HOJE. **Pesadelo de ontem que não foi combatido expirou — e expirar não custa nada**: não vira dívida, não acumula fila, não gera aviso.
- `function markFought(nm: NightmareState, dayKey: string): NightmareState` — Marca a noite como combatida. **Idempotente** — chamar duas vezes para o mesmo dayKey não duplica nada (a virada e o modal podem rodar 2×, como em `applyMissedDay`). Poda em `MAX_FOUGHT_HISTORY`, mantendo as mais recentes.
- `function nightmareRewards(rarity: DreamRarity, won: boolean): NightmareRewards` — O que a luta rende. **Vencer restaura energia e/ou meio coração** — é ASSIM que o sono contribui para a saúde do pet: através do COMBATE, nunca por bônus passivo.
- `function nightmareName(rarity: DreamRarity, language: string): string` — Nome do pesadelo. **Fofo, nunca assustador.** O pesadelo é o adversário que o SOULMON enfrenta enquanto defende o descanso do dono, não uma ameaça ao jogador — um app que produz medo perto da hora de dormir é o oposto exato do que esta mecânica existe para fazer.
- `function nightmareFlavor(rarity: DreamRarity, language: string): string` — Descrição do pesadelo, no mesmo tom encorajador. EN + PT-BR.
**Chamado por:** `src/App.tsx`, `src/components/NightmareBattle.tsx`, `src/contexts/GameStateContext.hydrate.fuzz.test.tsx`, `src/contexts/GameStateContext.tsx`
**Régua:** `nightmares.test.ts`
**Regra de negócio:** Combate a pesadelos: 1 por noite registrada, cura no máximo meio coração. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).
**Assinatura da noite:** `nightmareNightSignature(rest, key)` — string estável do que `nightmaresFor` lê da noite `key` (`key|onTime|sleptAt|wokeAt`, ou `key|-` sem noite); serve de dependência para memoizar a oferta (muda quando a noite chega/muda, não durante a luta).

### `src/utils/nightmareWake.ts`
**Dono de:** QUANDO o pesadelo (ou o sonho bom) abre: o portão do acordar, a qualquer hora (REGISTRO §149). SE há pesadelo continua em `nightmares.ts`.
**Exports:**
- `NIGHTMARE_AFTER_COMPLETION_MS` — 5000: depois de acordar por concluir tarefa/hábito, a celebração/toast passa primeiro.
- `NightmareGateInput` (interface) — campos: `nowMs`, `sleeping`, `wakePending`, `busy`, `onHome`, `completionWokeAt`.
- `function nightmareGateOpen(i): boolean` — fechado com sono real, Soulmon à espera do "Acordar" ou ocupado (Masmorra/missão); se acordou por conclusão, exige Home + o prazo. Não lê o relógio.
- `function nightmareRetryInMs(i): number | null` — quanto falta para o prazo pós-conclusão (o timer do `App.tsx`).
- `DREAM_MODAL_HOURS` — `{ from: 4, to: 12 }`: só o MODAL do sonho mora nessa janela.
- `function dreamMode(hour, sleepSlotPending)` — `'modal'` na janela; fora, `'silent'` (coleta sem modal) se o pesadelo/sonho bom ocupa o slot, senão `'none'`.
**Chamado por:** `src/App.tsx`
**Régua:** `nightmareWake.test.ts`
**Regra de negócio:** O pesadelo é a primeira coisa do dia, ao acordar o Soulmon, a qualquer hora. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/npcMissions.ts` (12/11/2026 — REGISTRO §314)
**Dono de:** a tabela das MISSÕES DOS NPCs (`NPC_MISSIONS`, 26 entradas `n-*` — 25 no rodízio + a fixa `n-trilho`: NPC `area:lote`/`papus`/`nuri`, evento, alvo, prédio, material, nome e descrição PT/EN) e `NPCS_SEM_MISSAO` (quem não tem, com o motivo). A ordem é a do rodízio.
**Exports:** `NpcMissionDef` (type; `fixa?`, `retired?`: `n-fanfare`, 29/11/2026, virou conquista), `NPC_MISSIONS`, `NPC_MISSIONS_RODIZIO` (sem a fixa), `NPCS_POR_SEMANA` (2), `NPC_MISSION_IDS`, `NPCS_SEM_MISSAO`.
**Chamado por:** `src/utils/dailyMissions.ts` (entram no catálogo; `npcsOfWeek`/`trilhoMission`/`npcMissionsOfDay` escolhem as de hoje).
**Régua:** `src/utils/npcMissions.test.ts`, `functions/api/dailyMissions.parity.test.js`.

### `src/utils/notificationPermission.ts`
**Dono de:** a decisão (PURA) de PEDIR a permissão de notificação (07/10/2026): cruza plataforma (APK × web), estado da permissão e gatilho (`first-open` × `toggle`) e devolve a ação — pedir o modal nativo, só registrar, orientar às configurações do sistema ou nada. Também lê/pede a permissão da plataforma (Capacitor `PushNotifications` no APK, `Notification` na web, que exige gesto) e abre as configurações de notificação do app. Quem pediu e foi negado nunca é cobrado de novo sozinho.
**Exports:** `decidePermissionAction`, `platformForPermission`, `readPlatformPermission`, `requestPlatformPermission`, `openSystemNotificationSettings`, `settingsGuidance` e os tipos `PermissionPlatform`/`PermissionTrigger`/`PermissionAction`/`PermissionDecisionInput`.
**Chamado por:** `src/App.tsx` (primeira abertura e toggle das Configurações).
**Régua:** `src/utils/notificationPermission.test.ts`.

### `src/utils/notifications.ts`
**Dono de:** Permissão, agendamento e disparo de notificações locais/push (Web Push e alarmes).
**Exports:**
- `NotificationPermissionState` (interface) — campos: `granted`, `denied`, `prompt`.
- `checkNotificationPermission` — tabela/dado de configuração (ver código; 10+ linhas).
- `requestNotificationPermission` — tabela/dado de configuração (ver código; 12+ linhas).
- `showNotification` — tabela/dado de configuração (ver código; 27+ linhas).
- `ScheduledNotification` (interface) — campos: `id`, `title`, `body`, `scheduledTime`, `activityId`, `taskId`, `type`.
- `getScheduledNotifications` — `(): ScheduledNotification[] => { const stored = readJson<ScheduledNotification[]>(STORAGE_KEY, []); return Array.isArray(stored) ? stored : []; }`
- `scheduleNotification` — tabela/dado de configuração (ver código; 13+ linhas).
- `removeScheduledNotification` — tabela/dado de configuração (ver código; 7+ linhas).
- `clearScheduledNotifications` — `() => { removeLocal(STORAGE_KEY); }`
- `subscribeToPush(petName, language, bornAt?, saveId?)` — Web Push: POST `/api/subscribe`; desde `42b07bec` (decisão #23) o 4º parâmetro **`saveId`** vai no corpo (só quando existe) para a exclusão de conta alcançar a inscrição no servidor. **Desde `592e2c14` o POST leva `Authorization: Bearer <idToken>`** (`authHeaders()` de `./auth`, espalhado nos headers; sem sessão, sem header) — o servidor só liga o `saveId` à inscrição (e ao índice `pushidx:`) com prova de posse (`01-seguranca-r2` §2); sem prova a inscrição é gravada sem conta.
- `unsubscribeFromPush` — tabela/dado de configuração (ver código; 19+ linhas).
- `registerForPushNotifications(petName, language, onForegroundNotification?, saveId?)` — FCM (só Android nativo): o listener `registration` é ligado UMA vez, e o que ele manda no POST `/api/fcm-subscribe` vem de refs de módulo (`fcmPetName`/`fcmLanguage`/`fcmSaveId`) atualizadas a cada chamada — senão o primeiro `saveId` (ou a ausência dele) ficaria congelado na closure. Desde `592e2c14` o POST também leva `authHeaders()` (`Bearer`), resolvido dentro do listener.
- `unregisterFromPushNotifications` — DELETE `/api/fcm-subscribe` com o token local. Desde `a6c1cd8a` (skeptic #2, QA Rodada 1) o `STORAGE_KEYS.FCM_TOKEN` só sai do aparelho **depois de `res.ok`**, e `!res.ok`/rede lançam (`FCM token removal failed: HTTP <status>`) — ⚰️ antes o token era apagado ANTES do `fetch`, e um DELETE que falhava não podia ser repetido porque o token sumira; o servidor seguia mandando push para uma conta que a pessoa mandou apagar. A falha sobe para `revokePushBeforeDelete`, que já a trata com `allSettled`. Régua: `notifications.unregisterFcm.test.ts`.
- `checkAndShowNotifications` — O lembrete diário das 12h foi REMOVIDO (auditoria de tom). Ele disparava incondicionalmente com "Não se esqueça de checar suas atividades hoje!
- `syncActivityAlarms` — tabela/dado de configuração (ver código; 33+ linhas).
- `syncTaskAlarms` — tabela/dado de configuração (ver código; 41+ linhas).
**Chamado por:** `src/App.tsx`, `src/components/NotificationManager.tsx`, `src/components/WelcomePromptModal.tsx`, `src/hooks/useCareSystem.ts`, `src/components/AccountDataSection.tsx`, `src/utils/accountData.ts` (`revokePushBeforeDelete`, import dinâmico)
**Régua:** `src/utils/notifications.saveId.test.ts` (2 casos: o `saveId` vai no corpo dos dois canais; sem ele o corpo é o de sempre), `notifications.authHeader.test.ts` (desde `592e2c14` — `Bearer` nos dois canais quando há sessão; sem sessão, só `Content-Type`). ⚰️ "nenhuma" até `42b07bec`.

### `src/utils/offerMoment.ts`
**Dono de:** Quando oferecer o desbloqueio no momento de valor (1º dia perfeito do modo demo).
**Exports:**
- `OfferMomentInput` (interface) — campos: `tier`, `wasPerfect`, `welcomeBack`, `daysWithPet`, `lastShownWeek`, `dismissed`, `currentWeek`.
- `function shouldOfferAtValueMoment(input: OfferMomentInput): boolean` — A oferta do 1º dia perfeito deve aparecer agora? Só para tier `demo`, nunca se já dispensada uma vez (dispensa é TERMINAL, quinta trava), nunca fora de um dia perfeito.
- `function isoWeekKey(dayKey: string): string | null` — Semana ISO de um `dayKey` (`YYYY-MM-DD`), no formato `YYYY-Www`. A mesma partição de `telemetry.ts`: semana ISO começa na segunda e a virada de ano cai na semana certa.
**Chamado por:** `src/App.tsx`
**Régua:** `offerMoment.test.ts`
**Regra de negócio:** O convite de desbloqueio do modo demo aparece só no 1º dia perfeito, nunca de novo se dispensado. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/oracle.ts`
**Dono de:** O ORÁCULO — motor de geração da criatura: numerologia, signo, arquétipo e as 11 formas, caminho LEGADO (sem `soulProfile`) e com ele.
**Exports:**
- `ElementId` (type) — `| 'agua' | 'fogo' | 'terra' | 'ar' | 'sombra' | 'luz' | 'planta' | 'industrial'`
- `RoleId` (type) — `'suporte' | 'tanque' | 'fisico' | 'magico' | 'alcance'`
- `SoulProfile` (type re-export) — reexportado de `soulProfile/profile.ts` só como tipo, para o `OracleInput.soulProfile` tipar sem puxar a engine pesada (`export type { SoulProfile }`).
- `AlignmentId` (type) — `'poder' | 'harmonia' | 'benevolencia'`
- `RealmId` (type) — `| 'deserto' | 'picos' | 'oceano' | 'pantano' | 'floresta' | 'cavernas' | 'gelo' | 'campina' | 'akasha'`
- `StageId` (type) — `'rookie' | 'champion' | 'perfeito' | 'mega' | 'ultra'`
- `LText` (interface) — Texto bilíngue (o app sempre exibe PT-BR e EN).
- `OraclePreferences` (interface) — campos: `element`, `realm`, `alignment`.
- `OracleInput` (interface) — campos: `fullName`, `birthDate`, `birthTime`, `birthPlace`, `answers`, `preferences`, `petDescription`, `favoriteCreature`, `rebirth`, `bestiaryInspiration` (`{ texto, familia, biologia, nome? }` — `nome` desde `2336e4e7`, D-B1: entra SÓ em `imagePrompt` via `composeSpritePrompt`, parâmetro `inspiracao`; o fallback segue sem ele), `bestiaryLineageNomes` (`{ rookie?, champion?, perfeito?, mega?, ultra? }`, opcional, desde 28/09/2026, §13) — a base de nome de CADA estágio da linhagem do bestiário, que `pipeline.ts` já calculava e descartava; varia só o `inspiracao` do `imagePrompt` por estágio, nunca nome/família/bio, que seguem fixos pelo estágio 0. Sem o campo, todo estágio usa o nome único de sempre), `companionName` (opcional, desde 28/09/2026 — nome do companheiro capturado por `ficha/capture.ts` › `selectCompanion`; vira a última frase da bio SÓ quando não há `petDescription`), `promptClassFlavor`, `soulProfile`.
- `OracleOverrides` (interface) — Ajustes manuais do usuário: sobrescrevem os VENCEDORES de cada eixo antes da geração criativa (arquétipo + criatura). As pontuações/barras continuam sendo a "leitura" pura dos astros — só o resultado final muda.
- `NumerologyResult` (interface) — campos: `lifePath`, `expression`, `soulUrge`, `personality`, `meanings`.
- `SignInfo` (interface) — campos: `id`, `name`, `element`, `modality`, `traits`.
- `ChineseResult` (interface) — campos: `animal`, `animalEn`, `element`, `yinYang`, `traits`.
- `VedicResult` (interface) — campos: `rashi`, `equivalent`, `element`, `traits`.
- `ScoreEntry` (interface) — campos: `source`, `points`.
- `ArchetypeResult` (interface) — campos: `noun`, `nounEn`, `adjectives`, `phrase`.
- `CreatureStage` (interface) — campos: `stage`, `branch`, `stageName`, `name`, `description`, `imagePrompt`, `imagePromptFallback`.
- `function creatureFormId(form: Pick<CreatureStage, 'stage' | 'branch'>): string` — Id da forma no MOTOR DO JOGO ('rookie' | '{champion|ultimate|mega}-{power|harmony|benevolence}' | 'ultra' — ver types/progression.ts).
- `OracleResult` (interface) — campos: `input`, `seed`, `numerology`, `western`, `chinese`, `vedic`, `elementScores`, `elementBreakdown`, `dominantElement`, `secondaryElement`, `roleScores`, `roleBreakdown`, `dominantRole`, `alignmentScores`, `alignmentBreakdown`, `dominantAlignment`, `realmScores`, `dominantRealm`, `personalitySummary`, `archetype`.
- `FamilySlot` (interface) — campos: `family`, `subfamily`, `noun`, `isObject`.
- `FamilyResult` (interface) — campos: `primary`, `secondary`, `mono`.
- `function hashString(s: string): number` — FNV-1a 32 bits — hash estável do input p/ semear o RNG.
- `function mulberry32(seed: number): () => number` — Exportado para os módulos do soulProfile (ficha/bestiário) usarem o MESMO RNG semeado — segunda cópia divergiria em silêncio (footgun 9).
- `function pick<T>(rng: () => number, arr: T[]): T` — Escolhe um elemento do array pelo RNG semeado (`rng()` 0..1).
- `function normalizeName(name: string): string` — Remove acentos e tudo que não for A-Z.
- `function upperFirstText(t: string): string` — Primeira letra maiúscula — para trechos concatenados DEPOIS de um ponto final (a apoteose do mega saía "…armadura negra. apoteose de monarca…").
- `function reduceNumber(n: number): number` — Reduz um número à soma repetida dos dígitos, preservando os números mestres 11/22/33.
- `function computeNumerology(fullName: string, birthDate: string): NumerologyResult` — Caminho de vida e expressão pela numerologia pitagórica — o motor do caminho LEGADO (sem `soulProfile`); ver `soulProfile/numerology.ts` para a versão completa usada com o perfil.
- `function signInfoByName(namePt: string): SignInfo | null` — Signo (nome PT do mapa astral, ex.: "Escorpião") → SignInfo do jogo. O `SignInfo` carrega as falas que alimentam o resumo de personalidade, e o mapa astral real devolve só o nome do signo.
- `function westernSunSign(month: number, day: number): SignInfo` — O signo solar ocidental por faixas de data (método direto).
- `function approximateAscendant(sunSignId: string, hour: number, minute: number): SignInfo` — Ascendente APROXIMADO (método solar simplificado): o ascendente muda a cada ~2h; assumindo o Sol no ascendente ao nascer do dia (~6h), avança um signo a cada 2 horas a partir daí. É estimativa lúdica, não substitui mapa real.
- `function computeChinese(year: number, month: number, day: number): ChineseResult` — Animal e elemento do zodíaco chinês pelo ano (corte do ano-novo aproximado em 4/fev).
- `function computeVedic(month: number, day: number): VedicResult` — O signo védico (sideral) pela data, por sankranti.
- `ELEMENT_INFO` — tabela/dado de configuração (ver código; 10+ linhas).
- `ROLE_INFO` — tabela/dado de configuração (ver código; 7+ linhas).
- `ALIGNMENT_INFO` — tabela/dado de configuração (ver código; 17+ linhas).
- `REALM_INFO` — tabela/dado de configuração (ver código; 41+ linhas).
- `ALIGNMENT_ORDER` — `['poder', 'harmonia', 'benevolencia']`
- `REALM_ORDER` — `['deserto', 'picos', 'oceano', 'pantano', 'floresta', 'cavernas', 'gelo', 'campina', 'akasha']`
- `NUMBER_ELEMENTS` — tabela/dado de configuração (ver código; 5+ linhas).
- `NUMBER_ROLES` — tabela/dado de configuração (ver código; 4+ linhas).
- `ELEMENT_ORDER` — `['agua', 'fogo', 'terra', 'ar', 'sombra', 'luz', 'planta', 'industrial']`
- `ROLE_ORDER` — `['suporte', 'tanque', 'fisico', 'magico', 'alcance']`
- `QuestionEffects` (interface) — campos: `elements`, `roles`, `alignments`, `realms`.
- `OracleQuestion` (interface) — campos: `id`, `text`, `options`, `hint`.
- `ORACLE_QUESTIONS` — tabela/dado de configuração (ver código; 41+ linhas).
- `RITUAL_ELEMENT_SCALE` / `RITUAL_ALIGNMENT_SCALE` (desde 28/09/2026) — escala por chave derivada das próprias `ORACLE_QUESTIONS` (média esperada ÷ esperado da chave, via a interna `escalaDoRitual`): cada resposta continua apontando o mesmo elemento/caminho, mas nenhum ganha só por aparecer em mais opções (sombra estava em 6, industrial em 1). A de elemento só é usada no caminho do perfil novo de `generateOracle` (rótulo de 8); a de caminho também em `soulProfile/ritualAnswers.ts`. Junto, a constante interna `ELEMENT_DOMINANCE_COMPENSATION` (só no rótulo de 8, nunca no class-system) e `BESTIARY_FAMILY_PULL` (0,5 — o texto do bestiário puxa a família visual metade das vezes, não decide sempre; a descrição do PRÓPRIO jogador segue mandando).
- `RITUAL_REALM_SCALE` (desde 29/09/2026) — a mesma escala do ritual para os REINOS. `CaminhoRitual` (type, `'curto' | 'longo'` — só as 6 perguntas / + os 20 itens) e as compensações por caminho `ROLE_DOMINANCE_COMPENSATION`, `ELEMENT_PATH_COMPENSATION`, `REALM_DOMINANCE_COMPENSATION` (calibração 20260928, N=3000 por caminho) e `FAMILIA_PESO` (peso de entrada por família, calibrado por simulação) — exportadas mutáveis **só** para o script de calibração; ninguém mais escreve. Mexer num coeficiente sem refazer a simulação reabre o viés que ele fechou.
- `NUMBER_ALIGNMENT` — tabela/dado de configuração (ver código; 4+ linhas).
- `ROLE_ALIGNMENT` — `{ fisico: 'poder', tanque: 'benevolencia', suporte: 'benevolencia', magico: 'harmonia', alcance: 'harmonia', }`
- `REALM_WEIGHTS` — tabela/dado de configuração (ver código; 11+ linhas).
- `STAGE_NAMES` — tabela/dado de configuração (ver código; 7+ linhas).
- `function generateOracleAsync(input, seed?, overrides?): Promise<OracleResult>` — Gera a criatura completa a partir do `OracleInput`: numerologia, mapa astral (real com `soulProfile`, aproximado sem ele), arquétipo e as 11 formas. Desde a Fase 2 do Oráculo é a ÚNICA entrada de produção (o antigo `generateOracle` síncrono saiu de `oracle.ts`; os testes usam o sync de `src/test/oracleSync.ts`): carrega `./oracle/familias` por `import()` dinâmico e chama `generateOracleWithFamilies`. Mesma seed → mesma saída.
- `OracleInputSync` / `OracleInputWithClass` (types) — (Oráculo Fase 2, PR 6) contrato do `promptClassFlavor`: em `OracleInput`/`OracleInputSync` o campo é `never` (UI, rascunho e testes não preenchem); em `OracleInputWithClass` a chave é obrigatória (`string | undefined`) e só o pipeline a constrói. `OracleResult.input` aceita os dois.
- `function generateOracleWithFamilies(input, familias: FamiliasOraculo, seed?, overrides?): OracleResult` — o corpo puro da geração; as famílias visuais entram por parâmetro (`FamiliasOraculo` = `{ CREATURE_FAMILIES, MOTIVO_ELEMENTO_CLASSE }`).
**Chamado por:** `src/App.tsx`, `src/components/EvoTrail.tsx`, `src/components/EvolutionPath.credencial.render.test.tsx`, `src/components/EvolutionPath.estados.render.test.tsx`, `src/components/EvolutionPath.scanline.render.test.tsx`, `src/components/EvolutionPath.silhueta.render.test.tsx`, `src/components/EvolutionPath.sintonia-anuncio.render.test.tsx`, `src/components/EvolutionPath.sprite.render.test.tsx`, `src/components/EvolutionPath.tsx`, `src/components/NewReadingModal.tsx`, `src/components/OraclePage.tsx`, `src/components/PetPage.tsx`, `src/components/SoulTestItem.tsx`, `src/components/SoulmonOnboarding.tsx`, `src/components/sintonia-chiado.render.test.tsx`, `src/contexts/GameStateContext.tsx`, `src/hooks/useSpriteGeneration.ts`, `src/utils/adventure.ts`, `src/utils/monetization.ts`, `src/utils/newReading.ts`, `src/utils/soulProfile/astrology/chart.ts`, `src/utils/soulProfile/astrology/types.ts`, `src/utils/soulProfile/axes.ts`, `src/utils/soulProfile/bestiary/select.ts`, `src/utils/soulProfile/ficha/buildSheet.ts`, `src/utils/soulProfile/ficha/capture.ts`, `src/utils/soulProfile/ficha/classTitle.ts`, `src/utils/soulProfile/ficha/fromInput.ts`, `src/utils/soulProfile/ficha/skills.ts`, `src/utils/soulProfile/identity.ts`, `src/utils/soulProfile/numerology.ts`, `src/utils/soulProfile/personality/labels.ts`, `src/utils/soulProfile/personality/scoring.ts`, `src/utils/soulProfile/personality/types.ts`, `src/utils/soulProfile/pipeline.ts`, `src/utils/soulProfile/ritualAnswers.ts`, `src/utils/soulProfile/types.ts`, `src/utils/weeklyMissions.ts`
**Régua:** `oracle.soulProfile.test.ts`, `oracle.test.ts`, `oracleDraft.test.ts`
**Regra de negócio:** O motor de geração da criatura — arquétipo, família e as 11 formas. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md). Desde 28/09/2026 (§13 de `docs/BESTIARIO-PROCEDENCIA.md`), a função interna (não exportada) `bestiaryFamilyIds(familia, biologia)` traduz a taxonomia grossa do bestiário (tabelas internas `BIOLOGIA_TO_FAMILY_IDS`/`FAMILIA_TO_FAMILY_IDS`, também não exportadas) para ids das 43 `CREATURE_FAMILIES` finas do Oráculo; `pickFamilies` ganhou o parâmetro `bestiaryFamilyHint?: string[] | null` para reforçar o slot 1 de família com essa ponte quando a descrição do usuário não citou bicho nenhum.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `creatureFormId` — reexport. reexport (ver o módulo de origem).
- `hashString` — reexport. reexport (ver o módulo de origem).
- `mulberry32` — reexport. reexport (ver o módulo de origem).
- `pick` — reexport. reexport (ver o módulo de origem).

### `src/utils/oracle/base.ts`
**Dono de:** o núcleo LEVE do Oráculo que o chunk de entrada importa — hash/RNG semeado, id da forma no motor do jogo, nomes de estágio e ficha dos elementos. Extraído de `oracle.ts` em 04/10/2026 (rodada 6, perf): sem isso o Rollup mantinha no `index-*.js` ~25 KB de tabelas que só chunks preguiçosos usam.
**Exports:**
- `creatureFormId(form)` — traduz stage/branch do oráculo para o id de forma do jogo (`champion-power`, `ultimate-harmony`…).
- `hashString(s)` / `mulberry32(seed)` — FNV-1a de 32 bits e RNG determinístico (o MESMO usado pela ficha/bestiário).
- `ELEMENT_INFO` — nome, emoji e personalidade dos 8 elementos. `STAGE_NAMES` — nome de cada estágio.
**Chamado por:** `src/App.tsx`, `src/hooks/useSpriteGeneration.ts`, `src/utils/adventure.ts`, `src/utils/weeklyMissions.ts`, `src/utils/travessias.ts`, `src/utils/monetization.ts`, `src/utils/corvoAdocao.ts`, `src/utils/oracle.ts` (reexporta).
**Régua:** `oracle.test.ts`, `entradaEnxuta.contract.test.ts`
**Regra de negócio:** código do caminho crítico importa DAQUI, nunca de `oracle.ts` — [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function pick<T>(rng: () => number, arr: T[]): T` — função. Sorteio semeado (movido de oracle.ts: nomeEspecial.ts, na entrada, só precisa disto).

### `src/utils/oracle/nome.ts`
**Dono de:** `normalizeName` sozinho (remove acentos e tudo que não for A-Z), para que o caminho de entrada (`soulProfile/identity.ts`) não arraste o `oracle.ts` inteiro para o chunk de entrada. Criado em 05/11/2026.
**Exports:**
- `normalizeName(name)` — nome só com A–Z maiúsculo; `oracle.ts` reexporta.
**Chamado por:** `src/utils/soulProfile/identity.ts`, `src/utils/oracle.ts` (reexporta).
**Régua:** `entradaEnxuta.contract.test.ts`, `oracle.test.ts`
**Regra de negócio:** código do caminho crítico importa DAQUI, nunca de `oracle.ts` — [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/oracle/gerar.ts`
**Dono de:** a entrada de PRODUÇÃO da geração do Oráculo.
**Exports:**
- `generateOracleAsync(input, seed?, overrides?)` — carrega `familias` e `motor` por `import()` e gera a leitura. Fora de `oracle.ts` porque um `import()` de um módulo que o chunk de entrada também importa estático o mantém inteiro lá.
**Chamado por:** `src/App.tsx` (por `import()`), `src/utils/soulProfile/pipeline.ts`, `src/utils/oracle.ts` (reexporta).
**Régua:** `oracle.test.ts`, `oracleBundleSplit.contract.test.ts`
**Regra de negócio:** nunca importar estaticamente de código do chunk de entrada. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/oracle/motor.ts`
**Dono de:** o MOTOR de geração da criatura (pontuação de elementos/papéis/alinhamentos/reinos, nome, formas de evolução, prompts de sprite) — ~70 KB. Extraído de `oracle.ts` em 04/10/2026.
**Exports:**
- `generateOracleWithFamilies(input, familias, seed?, overrides?): OracleResult` — o corpo puro da geração; as famílias entram por parâmetro.
**Chamado por:** `src/utils/oracle/gerar.ts` (por `import()`), `src/test/oracleSync.ts`, `scripts/npc-oraculo-prompts.mjs`.
**Régua:** `oracle.test.ts`, `oracle.soulProfile.test.ts`, `spritePrompt.dono.contract.test.ts`, `entradaEnxuta.contract.test.ts`
**Regra de negócio:** é o dono único do prompt de sprite e da cláusula anti-franquia; nunca importar estaticamente do chunk de entrada. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).
**Forma BB:** `BB_LEVEL_BLOCK` — o bloco de prompt do estágio Baby ("a tiny newborn baby creature, very round and chubby…"), usado na geração da forma BB do Onboarding Velado.

### `src/utils/rebirthGate.ts`
**Dono de:** SÓ a regra de elegibilidade do Renascimento, sem a ficha do class-system (que `rebirth.ts` puxa, ~28 KB).
**Exports:**
- `REBIRTH_REQUIRED_STAGE` — `'ultra'`.
- `RebirthEligibilityInput` / `RebirthRefusal` (types) e `rebirthRefusal(input)` / `canRebirth(input)` — recusa motivada (`not-ultra` / `not-paid` / `already-used`).
**Chamado por:** `src/App.tsx` (render da Evolução), `src/utils/rebirth.ts` (reexporta).
**Régua:** `rebirth.test.ts`, `entradaEnxuta.contract.test.ts`
**Regra de negócio:** o resto do Renascimento (`applyRebirth`, opções) carrega por `import()` ao renascer. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/catalogHabitMigrate.ts`
**Dono de:** a migração do load (`hydrateSave`) que converte hábito do catálogo na agenda padrão de algum nível (3x/semana, dias úteis…) para todo dia (`migrateCatalogHabitDaily`, idempotente; não toca agenda editada nem atividade sem `catalogId`) e de `DAILY_SCHEDULE`.
**Régua:** `CreateModal.habito.render.test.tsx`

### `src/utils/catalogChoice.ts`
**Dono de:** a construção das `Activity` a partir dos itens do catálogo escolhidos.
**Exports:**
- `activitiesFromCatalogChoice(items, isPt, nowIso?)` — id novo, nível 1, agenda TODO DIA (§295; antes a do nível 1, que mandava o item para as Tarefas), `catalogLevelSetAt` desde a criação. Antes morava em `CatalogOnboardingFlow.tsx` (reexportada de lá).
- `catalogHabitCapNotice(count, cap, isPt, isDemoBoundary?)` — §376: texto do aviso de cota de hábitos cheia no catálogo (ou `null` se ainda cabe). Não muda o teto.
- `withoutExisting(items, existing)` — tira da escolha o que já está na lista (por `catalogId`).
**Chamado por:** `src/App.tsx`, `src/components/catalog/CatalogOnboardingFlow.tsx`.
**Régua:** `CatalogOnboardingFlow.render.test.tsx`, `CatalogBrowserModal.teto.render.test.tsx`
**Regra de negócio:** o `App.tsx` o usa sem carregar o fluxo (que é `React.lazy`). [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/oracle/formas.ts`
**Dono de:** os eixos de forma da evolução: morfologias extras por estágio (`CHAMPION/PERFECT/MEGA_MORPHS_EXTRA`), grupos de espécie (`FAMILY_KIN`) e motivos de elemento e de tema (`ELEMENT_MOTIFS`, `THEME_MOTIFS`). Só dado.
**Exports:**
- `EvoShape`, `KinGroup`, `ThemeId` (tipos) e os pools acima.
**Chamado por:** `src/utils/oracle/motor.ts`.
**Régua:** `oracle/formas.test.ts`
**Regra de negócio:** itens novos SEMPRE no fim; motivo de elemento não vira motivo de reino. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/oracle/formasReino.ts`
**Dono de:** motivos de REINO (clima/habitat, NARRATIVA 7.2; Mega leva o pool `mass`) e o crescimento por PAPEL no Champion (`ROLE_METAMORPHS_EXTRA`). Só dado.
**Exports:**
- `REALM_MOTIFS`, `ROLE_METAMORPHS_EXTRA`.
**Chamado por:** `src/utils/oracle/motor.ts`.
**Régua:** `oracle/formas.test.ts`
**Regra de negócio:** akasha nunca vira memória/arquivo/saber; sem cicatriz ou desgaste. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/oracle/familias.ts`
**Dono de:** os DADOS das famílias visuais do Oráculo — só dado, zero função. Extraído de `oracle.ts` na Fase 2 do Oráculo para sair do chunk de entrada.
**Exports:**
- `Subfamily` / `CreatureFamily` (interfaces) — subfamília (`pt`, `en`, `noun`) e família (`id`, `name`, `elements`, `realms`, `subs`).
- `CREATURE_FAMILIES` — as famílias visuais (família → subfamílias) sorteadas por `pickFamilies`.
- `MOTIVO_ELEMENTO_CLASSE` — motivo visual de cada um dos 11 elementos exclusivos do class-system e as famílias que ele puxa.
**Chamado por:** `src/utils/oracle.ts` (`generateOracleAsync`, por `import()` dinâmico).
**Régua:** `oracle.test.ts`, `oracle.soulProfile.test.ts`
**Regra de negócio:** nunca importar estaticamente de código do chunk de entrada — é o que mantém as famílias fora do bundle inicial. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/oracleDraft.ts`
**Dono de:** Rascunho do ritual do oráculo (WP1.7) — persiste as 8 telas + 6 perguntas + 20 itens opcionais entre sessões.
**Exports:**
- `ORACLE_DRAFT_VERSION` — `1`
- `OracleDraft` (interface) — campos: `v`, `mode`, `step`, `soulGoal`, `soulStruggle`, `fullName`, `birthDate`, `birthDateText`, `birthTime`, `birthCity`, `timeUnknown`, `answers`, `testAnswers`, `refine`, `consent`, `savedAt`. ⚰️ `favoriteCreature` e `skipFavorite` saíram em 22/09/2026, com o degrau da criatura favorita do ritual (ver `SoulmonOnboarding.tsx` › `FAVORITE_STEP`). **`ORACLE_DRAFT_VERSION` NÃO subiu, de propósito**: a leitura ignora chave a mais, e subir a versão descartaria o rascunho válido de quem está no meio do ritual agora.
- `function readOracleDraft( mode: 'onboarding' | 'upgrade', maxResumableStep: number): OracleDraft | null` — Lê o rascunho SE ele for retomável neste modo: mesmo `mode`, versão certa e passo dentro de `[1, maxResumableStep]`. Fora disso devolve `null` — um rascunho no passo de GERAÇÃO ou depois nunca é retomado (regeneraria a criatura, e geração custa).
- `function writeOracleDraft(draft: Omit<OracleDraft, 'v' | 'savedAt'>, now: Date = new Date()): boolean` — Grava em silêncio: rascunho não vale um aviso de "storage cheio".
- `function clearOracleDraft(): void` — Apaga o rascunho do ritual.
- `ORACLE_DRAFT_FORBIDDEN_KEYS` — As chaves que NUNCA podem aparecer num rascunho. Há teste travando.
**Chamado por:** `src/components/SoulmonOnboarding.copyRitual.render.test.tsx`, `src/components/SoulmonOnboarding.rascunho.render.test.tsx`, `src/components/SoulmonOnboarding.tsx`
**Régua:** `oracleDraft.test.ts`

### `src/utils/pardonReason.ts`
**Dono de:** Qual perdão de HP agiu na virada (D-27), para o relatório diário contar.
**Exports:**
- `PardonReason` (type) — `restDay | absence | returnGrace | newSave | stubborn | rootFloor | partialGoal | mondayRelief | noneRegistered | none`.
- `function pardonReasonOf(report): PardonReason` — lê `lastDayReport.pardonReason`; save antigo cai no fallback (`welcomeBack`/`restDayUsed`/`forgiven`).
- `function pardonLine(reason, isPt): string | null` — 1 linha calma por motivo; null onde o modal já tem linha própria.
**Chamado por:** `src/components/DailyReportModal.tsx`, `src/utils/dailyReset.ts` (tipo)
**Régua:** `dailyReset.pardon.test.ts`
**Regra de negócio:** Não muda nenhuma conta de HP; só registra o ramo. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/passives.ts`
**Dono de:** Os cinco traços de nascimento (todos positivos) e seus efeitos, lidos do estado.
**Exports:**
- `PetPassive` (interface) — campos: `id`, `emoji`, `namePt`, `nameEn`, `descPt`, `descEn`.
- `PET_PASSIVES` — tabela/dado de configuração (ver código; 41+ linhas).
- `function rollPetPassive(rng: () => number = Math.random): string` — Sorteia o traço de um Soulmon recém-nascido.
- `function getPassive(id: string | undefined): PetPassive | undefined` — O `PetPassive` pelo id, ou `undefined`.
- `function hasPassive(petPassive: string | undefined, id: string): boolean` — `true` se o pet tem exatamente este traço. Saves antigos (sem traço) dão `false`.
- `GULOSO_BONUS_ATTR` — Pontos de atributo extras por comida (traço Guloso).
- `function rubDailyCap(petPassive: string | undefined, baseCap: number): number` — Teto de cura por carinho no dia, considerando o traço Carinhoso.
- `function heartLossCap(petPassive: string | undefined, baseCap: number): number` — Teto de corações perdidos por dia, considerando o traço Teimoso.
- `function heartDropBonus(petPassive: string | undefined): number` — Pontos percentuais somados à chance de coraçãozinho (traço Sortudo).
- `function earliestPoopHour(petPassive: string | undefined, baseHour: number): number` — Hora mínima em que o cocô pode aparecer (traço Madrugador).
**Chamado por:** `src/App.tsx`, `src/components/StatsPage.tsx`, `src/contexts/GameStateContext.tsx`, `src/hooks/useCareSystem.ts`, `src/utils/careRules.ts`, `src/utils/dailyReset.ts`, `src/utils/poopDrain.ts`
**Régua:** `passives.test.ts`
**Regra de negócio:** Todo pet nasce com um traço de nascimento positivo, sorteado uma vez. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/petBounce.ts`
**Dono de:** a curva do "bouncing" do pet fora da Home — pura, sem DOM. Nasceu da respiração da Home (`CompanionHUD`: `scaleY` 0,97 ↔ 1,0) e dá a pose `{ sx, sy, dy, rot }` (origem nos pés) da Corrida com obstáculos (04/10/2026, K7): quique por passada no chão, estica no impulso do pulo, achata no pouso. Teto de ±8% de deformação (±2%, sem inclinação nem salto, em `prefers-reduced-motion`); `dy` sempre inteiro.
**Exports:**
- `MAX_SQUASH` (0,08) · `REDUCED_SQUASH` (0,02) · `LAND_MS` (140)
- `interface PetPose { sx; sy; dy; rot }`
- `function idlePose(t: number, reduced?: boolean): PetPose` — respiração parada (antes de começar / depois de perder).
- `function strideHz(speed: number): number` — passadas por segundo, 3,2–5,5.
- `function runPose(input: RunInput): PetPose` — `RunInput` = `{ t, speed, h, vy, sinceLand, reduced? }`.
**Chamado por:** `src/components/DinoGame.tsx`
**Régua:** `petBounce.test.ts`

### `src/utils/petName.ts`
**Dono de:** O nome que o Soulmon MOSTRA — o `baseName` do oráculo é a criatura; este módulo aplica o apelido dado no cadastro.
**Exports:**
- `function soulmonDisplayName( meta?: { baseName?: string; petName?: string } | null): string` — O nome que o Soulmon MOSTRA. O oráculo sempre devolve um `baseName` — ele é a criatura, não o apelido. Depois de gerado, a pessoa pode batizar o bicho (passo de cadastro do onboarding).
**Chamado por:** `src/App.tsx`, `src/contexts/GameStateContext.tsx`
**Régua:** `petName.test.ts`
**Nome nas notificações:** `notificationPetName(meta, stageName)` — o apelido atual (`soulmonDisplayName`), e o nome do estágio só quando não há nenhum (antes o App passava o nome da ESPÉCIE, então renomear nunca chegava ao texto agendado nem ao registro de push).

### `src/utils/petNeeds.ts`
**Dono de:** Brincar, cansaço e 'o que o pet gostaria agora' — brincar é oferta, nunca obrigação.
**Exports:**
- `OVERCOMMIT_EFFORT` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `PlayBuff` (interface) — O buff que brincar concede. Modesto de propósito (`PLAY_BUFF_MULTIPLIER`): brincar é OFERTA, não obrigação, e um bônus grande transformaria a oferta em dever diário — a pessoa passaria a "ter que" brincar antes de todo minijogo, que é a definição de mais uma cobrança.
- `PlayAttribute` (type) — `'power' | 'harmony' | 'benevolence'`
- `PlayLog` (interface) — O registro de persistência (opcional no GameState).
- `PetNeedsState` (interface) — A fatia do GameState que este módulo lê. TODOS os campos além dos dois primeiros são opcionais: nenhum save existente tem `playLog`, e save antigo que quebra ao abrir é pior do que qualquer coisa que este arquivo entregue.
- `PLAY_ENERGY_COST` — Custo em energia de uma brincadeira. Um, e não mais: energia vem de comida, comida vem de concluir tarefa. Cobrar caro faria brincar competir com o dia perfeito (que exige energia ≥ meta do dia) — o jogo estaria punindo quem aceitou a oferta.
- `PLAY_BUFF_MULTIPLIER` — +20% de Bits no próximo minijogo. Modesto por decisão de produto.
- `PLAY_BUFF_DURATION_MIN` — Quanto tempo o buff sobrevive esperando o minijogo (min).
- `PLAY_ATTRIBUTE_POINT` — Pontos de atributo que a brincadeira rende, na categoria do buff.
- `PLAY_TIMES_PER_DAY` — Quantas vezes por dia se pode brincar.
- `function playedToday(state: PetNeedsState, todayKey: string): boolean` — Já brincou hoje?
- `function canPlay(state: PetNeedsState, todayKey: string): boolean` — Pode brincar agora: 1×/dia e energia suficiente. Devolver `false` aqui NÃO é uma punição e não deve virar aviso vermelho na UI: é só a oferta não estar disponível. Quem não brincou não perdeu nada — ver a nota grande em `tiredness` sobre o que brincar nunca pode influenciar.
- `PlayRefusal` (type) — `'already-played' | 'no-energy'`
- `function play<T extends PetNeedsState>( state: T, todayKey: string, now: Date = new Date()): { state: T; buff?: PlayBuff; refused?: PlayRefusal }` — BRINCAR. Consome `PLAY_ENERGY_COST` de energia e concede um buff temporário para o PRÓXIMO minijogo, mais um ponto de atributo da categoria do buff. ⚠️ REGRA QUE NÃO PODE SER QUEBRADA: brincar **NUNCA** pode ser condição de dia perfeito, de HP ou de evolução.
- `function activeBuff(state: PetNeedsState, now: Date): PlayBuff | null` — O buff ainda válido, ou `null`. Buff vencido simplesmente não existe mais.
- `function minigameMultiplier(state: PetNeedsState, now: Date): number` — O multiplicador a aplicar nos Bits do minijogo.  Sempre ≥ 1  — esta função não tem como devolver penalidade, e isso é regra, não detalhe.
- `function consumeBuff<T extends PetNeedsState>(state: T): T` — Gasta o buff (o minijogo aconteceu). Mantém `playLog.date` — 1×/dia continua valendo.
- `TirednessLevel` (type) — `'rested' | 'normal' | 'tired'`
- `function tiredness(state: PetNeedsState, now: Date): TirednessLevel` — O quanto o pet parece cansado. DERIVADO, sempre. Não existe `tiredness` no GameState e não pode passar a existir: no instante em que virar campo persistido, ele vira uma barra que sobe e desce sozinha — cobrança desacoplada da vida real, que é justamente o que a regra de ouro (…)
- `function tirednessMessage(level: TirednessLevel, language: string): string` — A fala do pet sobre o próprio sono. Curta, fofa e **sem emoji** — o `speak()` do app remove emoji das frases faladas. Nenhuma variante cobra, avisa ou sugere que algo foi perdido: 'tired' é cumplicidade ("a gente descansa junto"), não diagnóstico.
- `PetWishKind` (type) — `'shower' | 'play' | 'feed'`
- `PetWish` (interface) — campos: `kind`, `en`, `pt`.
- `LOW_ENERGY_RATIO` — Abaixo desta fração da energia máxima, comer é uma boa ideia.
- `function needsAttention(state: PetNeedsState, now: Date): PetWish[]` — O que o pet gostaria agora — **no máximo UM item**. O teto de um é a regra, não uma otimização de layout. Uma lista de três desejos é um painel de pendências, e painel de pendências é o Habitica: a pessoa abre o app e encontra uma fatura. Um convite de cada vez é o Finch.
**Chamado por:** `src/App.tsx`, `src/components/PlayCard.tsx`, `src/contexts/GameStateContext.hydrate.fuzz.test.tsx`, `src/contexts/GameStateContext.tsx`
**Régua:** `petNeeds.fuso.test.ts`, `petNeeds.test.ts`
**Regra de negócio:** Brincar é OFERTA, não obrigação — buff modesto, 1×/dia. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/petStage.ts`
**Dono de:** Geometria do palco do pet: linha do chão, espaços de decoração e caixa de renderização do sprite.
**Sincronização 09/11/2026:** `DECOR_RENDER_SCALE` e `decorRenderBox(slot)` (04/11/2026, dono: "as decorações estão todas minúsculas"): a caixa de `DECOR_SLOTS` segue sendo o contrato de ARTE; o palco desenha a peça `DECOR_RENDER_SCALE[slot]` vezes maior (uniforme, `image-rendering: pixelated`); espaço de berço = 1×.
**Exports:**
- `GROUND_Y` — Linha do chão, em % da altura do palco. Os pés do pet caem exatamente aqui.
- `STAGE_HEIGHT` — Altura do palco em px (CompanionHUD — área do pet).
- `SlotId` (type) — `'rug' | 'floor-left' | 'trophy' | 'floor-right' | 'wall'`
- `BaseSlotId` (type) — Espaços da MOBÍLIA BASE — a peça que fica debaixo do pet (hoje: o berço).
- `SlotAnchor` (type) — Onde a decoração encosta: - 'ground' → a BASE da caixa fica na linha do chão (móvel apoiado no piso) - 'ground-flat' → a caixa fica DEITADA sobre a linha do chão (tapete) - 'hang' → a caixa é presa pelo topo, na altura declarada (parede)
- `DecorSlot` (interface) — campos: `id`, `x`, `y`, `w`, `h`, `anchor`, `namePt`, `nameEn`.
- `DECOR_SLOTS` — Os cinco espaços do palco, na ordem em que se lêem da esquerda para a direita. A distribuição é deliberada: nada no centro exato do chão, porque é onde o pet passa a maior parte do tempo, e nada colado nas bordas, que o box arredondado corta.
- `SLOT_ORDER` — `['rug', 'floor-left', 'trophy', 'floor-right', 'wall']`
- `PET_TOP_OFFSET` — Deslocamento vertical do PET dentro da área, em px a partir de `top: 50%`. É o topo da caixa do sprite (152×152, com a arte contida e centrada nela).
- `PET_BOX` — Lado da caixa do sprite do pet, em px (a arte é contida e centrada nela).
- `PET_RENDER` — Lado da caixa em que o sprite do pet é RENDERIZADO, em px.
- `BASE_SLOTS` — A caixa do berço. Ancorada ao PET (não à linha do chão, ver acima): `y` é o topo da caixa em px a partir de `top: 50%`, o mesmo zero de `PET_TOP_OFFSET`.
- `StageSetting` (type) — Onde o cenário se passa. Define que TIPO de elemento faz sentido nele — um sofá no fundo do mar não é charmoso, é erro de composição.
- `DecorFit` (type) — O que um item de decoração aceita como cenário.
- `function decorFitsSetting(fit: DecorFit, setting: StageSetting): boolean` — Um item de decoração cabe no cenário?
- `function slotBoxStyle(slot: DecorSlot): { position: 'absolute'; left: string; top: string; width: number; height: number; marginLeft: number; marginTop: number; }` — Estilo absoluto da caixa de um slot, pronto para o `style` do elemento. Uma função só — se cada tela recalcular isso na mão, elas divergem e a decoração deixa de bater com o chão.
- `function applyDecorEquip( current: Partial<Record<SlotId, string>>, itemId: string | null, slot: SlotId): Partial<Record<SlotId, string>>` — Aplica um equipar/desequipar sobre o mapa de decoração. `itemId` null LIMPA o espaço — e por isso `slot` é obrigatório: sem item não há de onde deduzir o espaço.
**Chamado por:** `src/App.tsx`, `src/components/CareSystem.tsx`, `src/components/CompanionHUD.render.test.tsx`, `src/components/CompanionHUD.tsx`, `src/components/PetStageDecor.tsx`, `src/components/ShopModal.tsx`, `src/contexts/GameStateContext.tsx`, `src/utils/backgrounds.ts`, `src/utils/shop.ts`, `src/utils/shopBuy.ts`
**Régua:** `petStage.test.ts`
**Regra de negócio:** O palco do pet é composição com espaços fixos, não canto para empilhar ícones. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const CHAO_SLOTS: readonly SlotId[] = ['rug', 'floor-left', 'floor-right'];` — constante. Espaços de CHÃO onde uma peça 'slotsPermitidos:'chao'' (Cristal Fundador) pode ficar.
- `function itemCabeNoSlot(item: { slot?: SlotId; slotsPermitidos?: 'chao' }, slot: SlotId): boolean` — função. A peça pode ocupar este espaço? Padrão: só o 'slot' dela; com 'slotsPermitidos:'chao'', qualquer espaço de chão.
- `function slotParaItem(item: { id?: string; slotsPermitidos?: 'chao' }, slotId: SlotId): DecorSlot` — função. Caixa que a peça usa no espaço: peça de chão livre posta no tapete (caixa deitada) usa a caixa de móvel em pé, centrada no tapete.
- `const PET_LIFT = 58;` — constante. QUANTO O PET SOBE no palco, em px (07/10/2026, dono: "o Soulmon está muito baixo, tem que subir um pouquinho").

### `src/utils/petVoice.ts`
**Dono de:** Falas curtas do pet — dono único de TODA frase falada pela criatura (concluir atividade, gestos de cuidado, recusas, sono, borra), incluindo a fala rara (~5%).
**Exports:**
- `PetVoiceKind` (type) — `'task' | 'haunted' | 'rub' | 'shower' | 'milestone' | 'cheer' | 'rare' | 'lowHp' | 'idle' | 'full' | 'healCap' | 'steady' | 'sleep' | 'wake' | 'residue' | 'dirty' | 'hungry' | 'energized' | 'fine' | 'peckish' | 'starving'`. **Os seis últimos entraram em `592e2c14`** (QA Rodada 2, `07-simulacao-jogo-r2` §2.9): a ESCADA DE FALLBACK do toque e do ócio morava inline no `CompanionHUD` (duas cópias) — ⚰️ `'Me limpa!'`, `'Me alimenta!'`, `'Me alimenta por favor!'` — a única fala que o jogador que menos faz ouvia (89/90 dias), e era pedido imperativo (L12/L2). Hoje: `dirty` (`careEvent.type === 'poop'`), `hungry` (`'food'`), `energized` (`ratio >= 1`), `fine` (`>= 0.6`), `peckish` (`>= 0.1`), `starving` (`< 0.1` — o piso do perfil D: constata o corpo, não cobra). Os seis anteriores (`full`…`residue`) entraram em `a2ded861` (21/09/2026, `docs/NARRATIVA-COPY.md` §1): `full` (recusa de comida, teto da hora) e `healCap` (teto de carinho do dia) eram arrays inline no `CompanionHUD`, fora do teste de tom; `steady` é a vida cheia recusando o coraçãozinho (`specialRefusal === 'already-full'`, chamado pelo `App.tsx`); `sleep`/`wake` (gesto manual de dormir/acordar — o sono automático segue mudo) e `residue` (a borra apareceu) eram gestos MUDOS. No mesmo commit as falas de `idle`, `rub`, `shower` e `haunted` foram reescritas pela bíblia (`docs/NARRATIVA-E-UNIVERSO.md` §5.10: a criatura não guarda histórico nem lê tempo — fala do corpo dela AGORA); antes dele, em `1480b632` (21/09/2026), `lowHp`, `haunted`, `cheer`, `rare` e `milestone` já tinham sido reescritas e a matriz `TRAIT_LINES.carinhoso` perdeu os blocos `lowHp`/`idle` colados por acidente (o traço só altera `rub`) — `git log -S` em `src/utils/petVoice.ts`, 21/09/2026.
- `RARE_CHEER_RATE` — WP2.14 — a taxa da fala rara. ~5% das conclusões. ⚠️ **A taxa NUNCA vira alavanca.** Ela não é ajustável por evento, não sobe com nada e não desce com nada — se um dia virar botão de engajamento, é uma recompensa variável de valor zero sendo usada como isca, que é o desenho que (…)
- `function rolledRareCheer(pick: number): boolean` — `pick` é 0..1 (o chamador passa `Math.random()`). PURA para o teste poder provar que a recompensa é idêntica com e sem o sorteio.
- `PetVoiceSignal` (interface) — campos: `n`, `kind`.
- `PET_VOICE_LINES` — tabela/dado de configuração (ver código; 41+ linhas).
- `function petVoiceLine( kind: PetVoiceKind, isPt: boolean, pick: number, trait?: string): string` — Escolhe a frase. `pick` entra por parâmetro (0..1) para o teste ser determinístico sem precisar mexer no `Math.random` global — o chamador em runtime passa `Math.random()`.
**Chamado por:** `src/App.tsx`, `src/components/CompanionHUD.tsx`, `src/components/CompanionHUD.voz.render.test.tsx`
**Régua:** `petVoice.test.ts`
**Regra de negócio:** A fala rara do pet não é alavanca de nenhum evento — taxa fixa. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type DayMoodBand = 'Low' | 'Mid' | 'High';` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `type DayProgressBand = 'None' | 'Some' | 'Most';` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface VoiceLines { pt: string[]; en: string[] }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `function voiceLinesFor(kind: PetVoiceKind, voice: VoiceArchetype): VoiceLines` — função. As falas do arquétipo para o gesto, ou as do padrão (sem traço de nascimento).
- `function dayMoodBand(mood: number): DayMoodBand` — função. Humor do dia ('MOOD_OPTIONS', 1..5): 1–2 pra baixo, 3 neutro, 4–5 bem.
- `function dayProgressBand(done: number, total: number): DayProgressBand` — função. Progresso do dia: nada feito; aos poucos (≥1 e < metade); fazendo tudo (≥ metade).
- `const LAGGING_HOUR = 15;` — constante. "Demorando": a partir desta hora do dia, nada feito.
- `const DAY_REACTIONS_MAX = 2;` — constante. Teto das reações sorteadas do meio do dia (fora a do registro de humor).
- `interface PetVoiceDayState { day: string; reactions: number; lagging: boolean; hard: boolean }` — tipo. Estado por dia do jogador ('playerDayKey'); vive no localStorage do aparelho.
- `interface DayVoiceInput` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `function dayVoice(i: DayVoiceInput): { kind: PetVoiceKind | null; state: PetVoiceDayState }` — função. O que o pet diz neste tick, e o estado seguinte.

### `src/utils/petVoiceLines.ts`
**Dono de:** Os DADOS da voz do pet (08/12/2026): falas padrão por `PetVoiceKind` e as dos 7 arquétipos, geradas de `D:/Orquestracao/FALAS-SOULMON-REESCRITA.md` (aprovado pelo dono). Só dados; a escolha e os cortes do dia (`dayVoice`) moram em `petVoice.ts`.
**Exports:**
- `DEFAULT_VOICE_LINES` — falas padrão (neutro) por kind.
- `ARCHETYPE_VOICE_DATA` — falas por arquétipo; kind ausente cai no padrão.
**Chamado por:** `src/utils/petVoice.ts`
**Régua:** `petVoice.test.ts` (tom, diminutivo, `%s`), `petVoice.carater.test.ts` (cobertura)

### `src/utils/pixelizer.ts`
**Dono de:** Pipeline de pixelização de imagem (remoção de fundo, paleta, reamostragem) para sprite v-pet.
**Exports:**
- `PixelizeOptions` (interface) — campos: `grid`, `colors`, `transparentBg`.
- `RGB` (type) — `[number, number, number]`
- `function removeLightBackground( data: Uint8ClampedArray, width: number, height: number, tolerance = 28): void` — Remove o fundo claro por flood-fill a partir das bordas: só apaga pixels quase-brancos CONECTADOS à borda, preservando áreas claras internas do sprite (olhos, barriga etc.). Muta o array RGBA in-place (alpha = 0).
- `function medianCutPalette(data: Uint8ClampedArray, maxColors: number): RGB[]` — Quantização median-cut: encontra até `maxColors` cores representativas entre os pixels OPACOS (alpha ≥ 128).
- `function applyPalette(data: Uint8ClampedArray, palette: RGB[]): void` — Mapeia cada pixel opaco para a cor mais próxima da paleta (in-place).
- `function countDistinctColors(data: Uint8ClampedArray): number` — Conta as cores distintas (pixels opacos) — útil para testes/validação.
- `function pixelizeBuffer( data: Uint8ClampedArray, width: number, height: number, opts: Pick<PixelizeOptions, 'colors' | 'transparentBg'>): void` — Pipeline completo sobre um buffer RGBA já reduzido ao grid final: (1) opcional: remove fundo claro; (2) quantiza a paleta; (3) aplica.
**Chamado por:** `src/components/PixelizerCard.tsx`, `src/utils/spriteGen.ts`
**Régua:** `pixelizer.test.ts`

### `src/utils/desktopStore.ts`
**Dono de:** a regra "a versão Steam/desktop não vende nada dentro do app" (compra no app só pela Carteira Steam; o app já é pago).
**Exports:**
- `function isDesktopStore(): boolean` — true só com `window.soulmonDesktopAuth.isDesktop === true` (`desktop/electron/auth-preload.js`). Web e Android: false.
- `function noSalesLine(isPt: boolean): string` — a linha neutra PT/EN de onde a tela ficaria vazia; não cita outra loja.
**Chamado por:** `src/App.tsx`, `src/components/{AccountSection,CreditsModal,EvolutionPath,HelpModal,OnboardingOvo,RevealContaNaoPaga,SoulmonOnboarding,SubscriptionSection,UnlockAccountModal,UnlockNudge,WidgetFramePicker}.tsx`, `src/components/mercado/{MercadoSheets,ShopShelf,SubscriptionShelf}.tsx`, `src/components/nav/TopStatusBar.tsx`, `src/components/perfil/RegenAparencia.tsx`, `src/utils/spriteGen.ts`
**Régua:** `src/components/desktopSemVendas.render.test.tsx`
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function isDesktopStore(): boolean` — função. true só dentro do Electron ('desktop/electron/auth-preload.js' expõe 'soulmonDesktopAuth').
- `function noSalesLine(isPt: boolean): string` — função. A linha neutra de onde uma tela ficaria vazia.

### `src/utils/playBilling.ts`
**Dono de:** Preço localizado e compra/restauração via Google Play — só confirma benefício depois do servidor validar.
**Exports:**
- `VERIFY_RETRY_DELAYS_MS` (`[1500, 4000]`) — esperas antes de cada reenvio da verificação, teto de 2 reenvios.
- `function getLocalizedPrice(productId: string): Promise<string | null>` — WP5.8 — o preço que o Play VAI cobrar, na moeda de quem está olhando. O app mostrava um rótulo fixo em BRL escrito no cliente; fora do Brasil isso é um número errado numa tela de compra, e número errado ali é lido como promessa.
- `function isBillingAvailable(): boolean` — true só quando dá para comprar de verdade (app Android + plugin presente).
- `PurchaseResult` (type) — `| { ok: true; ent: Entitlement } | { ok: false; reason: 'unavailable' | 'cancelled' | 'invalid-purchase' | 'billing-not-configured' | string }`
- `function purchase(productId: string): Promise<PurchaseResult>` — Compra um SKU e só devolve ok:true depois que o SERVIDOR confirmou a compra junto à Google. Nunca conceda benefício sem esse ok. **Desde `592e2c14` fecha a compra na Play SÓ depois do `/api/billing` ok** (`fecharNaPlay(plugin, purchaseToken, consumeToken?)`, privada): com `consumeToken` → `plugin.consume` (consumível, como antes); senão → **`plugin.acknowledge({ purchaseToken })`** (não consumível — o método novo do `BillingPlugin.kt`; ausente no plugin antigo = no-op; falha só loga em DEV). ⚰️ Sem o ack a Play reembolsa sozinha em 3 dias a compra que o servidor já concedeu (`00-skeptic-r2`/`05-operador-r2`). A interface `BillingPlugin` ganhou `acknowledge?`.
- `RestoreResult` (type) — `| { ok: true; ent: Entitlement } | { ok: false; reason: 'nothing-to-restore' | 'order-in-use' | string }`
- `function restorePurchases(): Promise<RestoreResult>` — Restaurar compras — reenvia ao servidor tudo que a conta Google possui. Necessário para o usuário que reinstalou o app ou trocou de aparelho recuperar o desbloqueio completo (compra não consumível). Desde `592e2c14` cada compra verificada ok passa por `fecharNaPlay` também; `order-in-use` vira `blocked`.
**Chamado por:** `src/App.tsx`, `src/components/AccountSection.tsx`, `src/components/CreditsModal.tsx`, `src/components/SoulmonOnboarding.tsx`, `src/components/UnlockAccountModal.tsx`, `src/utils/priceLabel.ts`
**ITEM_ALREADY_OWNED (08/12/2026, D-32b):** `purchase()` que a Play recusa com `billing-error-7` (a conta já possui o SKU, ex. `soulmon.unlock.full`) não é erro: `jaPossui` pega o comprovante em `getPurchases`, verifica no servidor e fecha na Play como compra nova; sem comprovante ou recusa do servidor devolve o motivo (nunca finge). Régua: `playBilling.jaPossui.test.ts`.
**Régua:** `playBilling.ackAposVerify.test.ts` (desde `592e2c14` — ack/consume só depois do verify ok; verify falho não fecha nada; plugin sem `acknowledge` não quebra). ⚰️ "nenhuma" até `a6c1cd8a`.
**Regra de negócio:** Benefício só é concedido depois que o SERVIDOR confirma a compra junto à Google. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function useMembershipSaleOpen(): boolean | null` — função. A venda da assinatura está aberta ('MEMBERSHIP_SALE_OPEN')? 'null' = ainda consultando; falha de rede = fechada.
- `async function reconcileSubscription(productIds: readonly string[]): Promise<Entitlement | null>` — função. Reconcilia a assinatura na abertura do app: 'queryPurchases(SUBS)' → servidor.

### `src/utils/playerDay.ts`
**Dono de:** O DIA DO JOGADOR: fuso fixo gravado no save, a chave canônica que substitui `new Date().toDateString()`.
**Exports:**
- `dayKeyParts(key)` / `dayKeyToIso(key)` — leem o TEXTO da chave de dia (sem fuso), `null` se não for chave.
- `PlayerDayAnchor` (interface) — O fuso FIXO em que o dia do jogador é contado. Mora no save (`GameState`), é gravado uma vez e viaja com o jogador — é isso que faz dois aparelhos concordarem.
- `function deviceOffsetMs(now: Date): number` — Offset do APARELHO no instante dado, em ms à frente do UTC.
- `function anchorOffsetMs(anchor: PlayerDayAnchor | undefined, now: Date): number | null` — O offset que a âncora manda usar no instante dado — ou `null` quando ela não diz nada de útil. `null` (e não "cai no aparelho") é de propósito: quem chama precisa poder distinguir "sem âncora, comporte-se exatamente como antes" de "âncora igual à do aparelho".
- `function playerDayKey(now: Date, anchor: PlayerDayAnchor | undefined): string` — A CHAVE DO DIA DO JOGADOR. Sem âncora, devolve exatamente `now.toDateString()` — o comportamento antigo, byte a byte.
- `function playerDayIso(now: Date, anchor: PlayerDayAnchor | undefined): string` (desde 30/09/2026) — o MESMO dia do jogador de `playerDayKey`, em ISO `YYYY-MM-DD`, para quem faz CONTA de dias (a Revisão da Malha, `mente/revisao`, soma intervalos; `refugio/convite` recebe o ISO por parâmetro — quem chama `playerDayIso` é `App.tsx`, nos convites do Refúgio). Mesma âncora (`anchorOffsetMs`), mesmo fallback (sem âncora = dia local do aparelho): as duas formas nunca discordam de QUE dia é, só de como ele se escreve. Régua: `playerDayIso.test.ts`.
- `function sanitizePlayerDayAnchor(raw: unknown): PlayerDayAnchor | undefined` — Higieniza o que veio do save. Save é dado NÃO CONFIÁVEL: veio da nuvem, pode ter sido editado à mão, pode ser de uma versão futura.
- `function resolvePlayerDayAnchor( existing: PlayerDayAnchor | undefined, profileZone: string | undefined, now: Date): PlayerDayAnchor` — A âncora a gravar no save, no load. Ordem, e o porquê de cada degrau: 1. **O que já está no save vence.** A âncora existe para ser ESTÁVEL.
**Chamado por:** `desktop/renderer/src/care.ts`, `src/App.tsx`, `src/components/LibraryPage.tsx`, `src/components/guild/GuildSheet.tsx`, `src/components/nav/AreaView.tsx`, `src/contexts/GameStateContext.tsx`, `src/hooks/useGroveWatch.ts`, `src/utils/community.ts`, `src/utils/dailyReset.ts`, `src/utils/nightmares.ts`, `src/utils/petNeeds.ts`, `src/utils/poopDrain.ts`, `src/utils/restWindow.ts`, `src/utils/rituals.ts`, `src/utils/specialItemUse.ts` (`grep -rlE "(from|import\()\s*['\"][^'\"]*/playerDay['\"]" src desktop`, 30/09/2026)
- `function dayKeyParts(key: unknown): { y: number; m: number; d: number } | null` e `function dayKeyToIso(key: unknown): string | null` (desde 04/10/2026, QA2) — leem uma chave de dia em QUALQUER dos dois formatos que circulam (`YYYY-MM-DD` e o `"Sun Oct 04 2026"` que `playerDayKey` devolve), só pelo texto (sem fuso). Consumidores: `anniversary.ts` › `parse` (`daysTogether`/`anniversaryOn`/`shouldShowRestSetup`), `travessiasSave.ts` › `normalizeCrossings`, `notifications.ts` › `subscribeToPush`, `BirthCard`, e `App.tsx` (dia da noite do Passeio). Régua: `qa2.dayKeyFormats.test.ts`.

**Régua:** `playerDay.contract.test.ts`, `playerDay.test.ts`, `playerDayIso.test.ts`
**Avisos do arquivo:**
- ⚠️ Resíduo do achado X-4 (commit 9e9f679f): o conserto anterior tornou `rubHealRecordFor` ordem-consciente, mas não resolve sozinho o caso de aparelhos em fusos diferentes — daí este módulo.
**Regra de negócio:** O dia do jogador usa fuso FIXO gravado no save, nunca o do aparelho. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/playerSearch.ts` (13/11/2026, busca de jogadores — REGISTRO §321)
**Dono de:** a BUSCA DE JOGADORES POR PREFIXO do lado do cliente — o convite do clã (`guild/GuildInviteSheet`) e o "Convidar" da aba Amigos (`LibraryPage`). Casa o COMEÇO do nome, em ordem, sem acento e sem caixa ("JOA" acha "João"). A busca de verdade é do servidor (`functions/api/community.js` › `action=playerSearch`, índice `nickf:` de `_profile.js`).
**Exports:**
- `PLAYER_SEARCH_MIN` (2), `PLAYER_SEARCH_MAX` (10), `PLAYER_SEARCH_DEBOUNCE_MS` (200) — espelhos das constantes do servidor (o mínimo também evita gastar chamada que o servidor recusaria).
- `foldPlayerName(raw)` — nome → forma de busca (NFKD sem marcas, NFKC, sem controle, espaço colapsado, minúsculo). ESPELHO de `_profile.js` › `foldNome`, com teste de paridade.
- `isSearchableQuery(q)` / `nameStartsWith(name, q)` — o mínimo (contado depois de dobrar) e o casamento por prefixo.
- `PlayerSearchHit` (`id` = pid, `name`, `guildName?`, `stage`, `spriteUrl?`, `artLine?`) e `sanitizePlayerSearch(raw)` — a resposta vira lista segura: campo a mais (e-mail, saveId, aparelho…) não passa, e corta em 10.
- `searchPlayers(saveId, q, signal?)` — o cliente HTTP (`GET /api/community?action=playerSearch`); termo curto devolve `[]` sem chamar; `PlayerSearchError` com `kind` `offline` | `rate` | `login` | `server`.
**Chamado por:** `src/hooks/usePlayerSearch.ts`, `src/components/PlayerSearch.tsx`, `src/components/guild/GuildInviteSheet.tsx`, `src/components/LibraryPage.tsx`.
**Régua:** `src/utils/playerSearch.test.ts` (paridade da dobra com o servidor, mínimo de 2, prefixo sem acento/caixa, saneamento sem campo privado e teto de 10); o servidor: `functions/api/community.playerSearch.test.js`.

### `src/utils/poopDrain.ts`
**Dono de:** O dreno de coração por cocô não limpo — teto diário, pausa dormindo, banho zera.
**Exports:**
- `POOP_DRAIN_PERIOD_MS` — Um tick de dreno = 6h de cocô não limpo.
- `POOP_DRAIN_HEARTS_PER_PERIOD` — Corações cobrados por período de 6h, ANTES do teto diário.
- `SLEEP_CLOCK_BUMP_MS` — Dormindo o relógio é só empurrado; persistir a cada ≥5min evita que o bump vire spam de cloud save a noite inteira (ver CLAUDE.md, arquitetura).
- `PoopDrainCharge` (interface) — Quanto já foi cobrado pelo dreno no dia civil — é o que faz o teto ser DIÁRIO e não por tick: sem isso, bastavam quatro ticks de 6h para o dia custar 4 corações, cada um "dentro" do teto.
- `PoopDrainState` (interface) — Fatia do GameState que esta regra lê e escreve.
- `PoopDrainOptions` (interface) — campos: `now`, `isSleeping`.
- `function chargedToday(state: PoopDrainState, now: number): number` — Corações já cobrados HOJE pelo dreno. "Hoje" é o dia do JOGADOR, não o do aparelho.
- `function remainingDrainToday(state: PoopDrainState, now: number): number` — Quanto o dreno ainda PODE cobrar hoje (0 = o teto do dia já foi gasto). Usado também pelo aviso de ~30min: avisar de um tick que não vai cobrar nada é assustar de graça — e o Soulmon não é cobrador.
- `function applyPoopDrain<T extends PoopDrainState>(state: T, opts: PoopDrainOptions): T` — Aplica o dreno de cocô ao estado. Devolve o MESMO objeto quando nada muda (o chamador está dentro de um updater de `setGameState`; devolver `prev` é o que evita re-render à toa).
- `CleanPoopRefusal` (type) — Por que o banho não escreveu nada. Nunca é erro — é "não havia o que fazer".
- `CleanPoopState` (interface) — Fatia do estado que o banho lê e escreve.
- `CleanPoopOptions` (interface) — campos: `at`.
- `function cleanPoop<T extends CleanPoopState>( state: T, opts: CleanPoopOptions = {}): { state: T; refused?: CleanPoopRefusal }` — Dá banho. Devolve o MESMO objeto quando nada mudaria — o chamador do app está dentro de um `setGameState`, e devolver `prev` é o que evita re-render à toa.
**Chamado por:** `desktop/renderer/src/care.ts`, `src/App.tsx`
**Régua:** `poopDrain.cleanPoop.test.ts`, `poopDrain.regression.test.ts`
**Avisos do arquivo:**
- ⚠️ O dreno NÃO respeita a folga semanal (`REST_DAYS_PER_WEEK`) — decisão do dono (08/09/2026): a folga absorve só a perda da virada do dia, porque o dreno cobra presença (só tira coração de quem abriu o app e viu o cocô).
- ✅ **As TRÊS travas que faltavam entraram em `cf6315e1`** (decisão do dono #58b, 22/09/2026): **carência de save novo** (`saveDaysLived(state) < NEW_SAVE_GRACE_DAYS` — a MESMA leitura da virada, não um contador próprio), **rampa de retorno** (`state.lastDayReport.returnGraceLeft > 0`) e **piso da raiz** (`getPreviousForm(stage, branch) === stage` → `lost = min(lost, healthPoints − 1)`). As três reancoram o relógio em `now`, como a ausência já fazia. ⚰️ O cabeçalho deste arquivo **afirmava** que o dreno respeitava "exatamente as mesmas travas da virada", e era falso em três de seis: save novo perdia 1 ♥ em d1/d2/d3; quem voltava de ausência era perdoado pela virada e cobrado aqui no mesmo dia; e o rookie ficava em **HP 0 todos os dias** (a virada devolvia 1, o dreno tirava), com o relatório anunciando `forgiven: true, heartsLost: 0`.
- ⚠️ `PoopDrainState` ganhou `lastDayReport`, `evolutionStage`, `currentBranch` e um índice livre para o que `saveDaysLived` lê. **Nenhum campo novo no save** (linha vermelha #20): todos já viajavam nele. Opcionais, e a ausência sempre cai do lado de NÃO cobrar.
- ⚠️ **O que NÃO entrou, e segue com o dono:** o teto do DIA compartilhado entre virada e dreno (o dono respondeu a #58b sem ele).
**Regra de negócio:** O dreno de cocô respeita o mesmo teto diário e os mesmos perdões da virada — desde 22/09/2026 inclusive carência de save novo, rampa de retorno e piso da raiz —, exceto a folga semanal. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md) §8.

### `src/utils/priceLabel.ts`
**Dono de:** Rótulo de preço com moeda explícita (nunca só 'R$') e os hooks que trocam para o preço real do Play.
**Exports:**
- `MOEDA_DO_FALLBACK` — A moeda dos rótulos de FALLBACK deste arquivo. Todo `priceLabel` escrito à mão em `monetization.ts` está em real, porque é a moeda em que o produto foi publicado.
- `function precoComMoeda(label: string, ehFallback: boolean, isPt: boolean): string` — "R$ 29,90" não diz de que moeda é para quem está em inglês. O símbolo `R$` é lido como real por quem já conhece o real, e por mais ninguém — e o dossiê condena exatamente o "preço opaco".
- `function useUnlockPriceLabel(isPt: boolean): string` — O rótulo de preço do desbloqueio completo. Começa na constante e TROCA quando o Play responde — nunca fica vazio nem mostra um esqueleto: um preço que aparece depois é melhor que um espaço em branco onde o preço deveria estar, e piscar de "R$ 29,90" para o preço local é honesto (…)
- `function useCreditPackLabels(isPt: boolean): Record<string, string>` — Os rótulos dos PACOTES DE CRÉDITO, pelo mesmo caminho. ⚠️ O WP5.8 consertou o preço opaco do desbloqueio e **deixou os pacotes para trás**: o `CreditsModal` imprimia `pack.priceLabel` cru, ou seja, a constante em real, para todo mundo do planeta.
**Chamado por:** `src/components/CreditsModal.tsx`, `src/components/SoulmonOnboarding.tsx`, `src/components/UnlockAccountModal.tsx`
**Régua:** `priceLabel.test.ts`
**Avisos do arquivo:**
- ⚠️ `getLocalizedPrice` já existia (Kotlin + `playBilling.ts`) e NENHUMA tela o consumia (auditoria de 06/09/2026) — as cinco superfícies de preço imprimiam a constante fixa 'R$ 29,90'.

### `src/utils/pushPriming.ts`
**Dono de:** O SEGUNDO convite de notificação, depois do primeiro dispensado, dentro de uma janela de dias.
**Exports:**
- `PRIMING_MIN_DAYS` — Não antes do dia 2 de vida da criatura.
- `PRIMING_MAX_DAYS` — Nem depois do 3: passou disso, o momento já foi e insistir vira ruído.
- `PRIMING_MIN_HOURS_AFTER_DISMISS` — E nunca menos de um dia depois de a pessoa ter dito "agora não".
- `PushPrimingInput` (interface) — campos: `daysWithPet`, `notificationsEnabled`, `firstDismissedAt`, `secondDismissed`, `returningFromAbsence`, `now`.
- `function shouldPrimePush(input: PushPrimingInput): boolean` — O segundo convite de notificação deve aparecer? Exige notificação ainda desligada, o primeiro convite já dispensado, sem retorno de ausência, e dentro da janela `PRIMING_MIN_DAYS..PRIMING_MAX_DAYS`.
- `function pushPrimingLine(isPt: boolean): string` — A frase. É do PET, na primeira pessoa, e pergunta — não anuncia benefício. "Ative as notificações para não perder seu progresso" é o app falando de si; "posso te lembrar de mim amanhã?" é a criatura pedindo, que é a única voz que este produto tem para pedir alguma coisa.
**Chamado por:** `src/App.tsx`
**Régua:** `pushPriming.test.ts`
**Regra de negócio:** O segundo convite de notificação nunca aparece antes de um dia depois do primeiro 'agora não'. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/quickAdd.ts`
**Dono de:** QUICK ADD: uma linha de texto vira tarefa ou hábito ('pagar boleto amanhã 14h !2 #trabalho').
**Exports:**
- `QuickAddResult` (interface) — campos: `kind`, `name`, `category`, `effort`, `schedule`, `date`, `time`, `tokens`.
- `QuickAddOptions` (interface) — campos: `now`, `language`.
- `function parseQuickAdd(input: string, opts: QuickAddOptions): QuickAddResult` — Lê uma linha e devolve o que der para entender dela. Não valida, não recusa, não avisa: o que não for reconhecido simplesmente continua fazendo parte do nome. Um token mal escrito custa um chip a menos, nunca a captura inteira.
- `function quickAddHint(language: 'pt-BR' | 'en'): string` — Exemplo para o placeholder do campo. A sintaxe se ensina sozinha se o exemplo mostrar quatro tokens de uma vez — nenhum usuário abre a ajuda.
**Chamado por:** `src/App.tsx`, `src/components/CreateModal.tsx`, `src/components/QuickAddBar.tsx`
**Régua:** `quickAdd.test.ts`
**Regra de negócio:** Uma linha de texto vira tarefa ou hábito sem recusar nada — o não reconhecido vira nome. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/profissaoMasmorra.ts`
**Dono de:** Profissão → JEITO de agir na masmorra (Fase 3 do Oráculo, `docs/PLANO-ORACULO.md` §3 e decisão 3 do §9: class-system como balanceador oculto). UM modificador leve e visível por ofício, nunca economia.
**Exports:**
- `JeitoNaMasmorra` (interface) — campos: `hp`, `dmg`, `perfeito`, `tempoDefesaExtra`, `velocidadeAtaque`, `velocidadeDefesa`, `curaAndar`, `reducaoDano`, `contraAtaque`, `atravessaGuarda`.
- `JEITO_PADRAO` — a masmorra de sempre (`perfeito` 0,92, `curaAndar` 0,25, o resto neutro); sem profissão (save legado, demo) é exatamente isto.
- `ProfissaoNaMasmorra` (interface) — `jeito` (parcial) + `frase` (LText, voz do mundo sobre a criatura).
- `PROFISSAO_MASMORRA` — 11/11 ofícios do snapshot, um knob cada (ferreiro HP ×1,15 · tecelão +0,5 s de defesa · artesão dano ×1,1 · joalheiro perfeito 0,89 · alquimista contra-ataque ×2 · curtidor −1 de dano sofrido · encantador atravessa metade da guarda · escriba/luthier/cartógrafo barras mais lentas · cozinheiro cura 0,35).
- `function jeitoDaProfissao(profissao?: string | null): JeitoNaMasmorra` — o jeito completo, padrão preenchendo o resto.
- `function jeitoParaPve(jeito, { contraTeto? }): JeitoPve` (PR4) — o ÚNICO dono da tradução do jeito para os ganchos do núcleo: HP × hp; golpe básico × dmg × 1/velocidadeAtaque × (1 + 0,1·atravessaGuarda); cast × dmg; limiar `perfeito`; `jeitoDefesaBonus`; recebido × (1 − 0,1·reducaoDano); contra-ataque = +min(0,5·c, 0,6) no próximo básico depois de um bloqueio perfeito; cura entre andares. Constantes `CONTRA_ATAQUE_TETO` (0,6), `CONTRA_ATAQUE_GOLPE`, `REDUCAO_DANO_POR_PONTO`, `ATRAVESSA_POR_PONTO`.
- `function fraseDaProfissao(profissao, isPt): string | undefined` — a frase do lobby.
**Chamado por:** `src/components/DungeonGame.tsx` (que recebe `profissao` + `profissaoNome` do cache `soulmonManifestacao` e NÃO importa o snapshot — `buildSheet.ts` arrasta o `oracle.ts`).
**Régua:** `soulProfile/ficha/manifestacao.test.ts` (11/11, multiplicadores entre 0,85 e 1,15, nenhum campo de economia), `DungeonGame.profissao.render.test.tsx`, `profissaoMasmorra.v3.test.ts` (o mapeamento e o efeito de cada ofício no TTK, ≤ ±25%).
**Regra de negócio:** Nenhum ofício muda Bits, drops, Glitchtama ou dificuldade — a única alavanca da masmorra é custo de entrada. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/rebirth.ts`
**Dono de:** O RENASCIMENTO: elegibilidade motivada, escolhas da cerimônia e a reescrita idempotente do save.
**Exports:**
- `REBIRTH_REQUIRED_STAGE` — Estágio que habilita o Rebirth. O ápice da escada, não um número solto.
- `REBIRTH_BUDGET_MULTIPLIER` — O ganho: multiplicador sobre o ORÇAMENTO de pontos da ficha, em TODOS os estágios (`ROOKIE_BUDGET` × `STAGE_MULTIPLIER` × isto). Renascer rende uma criatura mais funda desde o primeiro nível e, por composição, em todos os seguintes — que é exatamente a promessa feita ao jogador.
- `RebirthElementOption` (interface) — Uma escolha de elemento vai até o SEGUNDO nível: base ou par derivado.
- `RebirthEscolaOption` (interface) — campos: `id`, `nome`.
- `RebirthChoices` (interface) — As escolhas do jogador na cerimônia. `criatura` é campo ABERTO.
- `RebirthRecord` (interface) — campos: `at`, `fromStage`.
- `REBIRTH_CRIATURA_MAX` — Teto do campo aberto. Ele entra em prompt de gerador de imagem: texto longo demais não é criatividade, é injeção de instrução.
- `function rebirthEscolaOptions(): RebirthEscolaOption[]` — As 6 escolas do class-system, na ordem do snapshot. Dropdown, não texto.
- `function rebirthElementOptions(): RebirthElementOption[]` — Elementos oferecidos: os 17 base + os pares derivados (2º nível).
- `function isValidRebirthElement(id: string): boolean` — O id está entre as opções válidas de elemento do Rebirth?
- `function isValidRebirthEscola(id: string): id is EscolaId` — O id é uma escola válida do class-system (type guard `EscolaId`).
- `HerancaDoCiclo` (interface) e `function herancaDoCiclo(prev): HerancaDoCiclo | undefined` (desde 29/09/2026, Fase 3 do Oráculo) — o traço que o ciclo anterior deixa, LIDO do save (`soulmonMeta.dominantElement`), nunca escolhido; `undefined` em criatura legada/demo. `oracle.ts` usa como elemento SECUNDÁRIO quando a leitura não deu nenhum (nunca o dominante) e cita o traço nas 11 formas. Gravado em `RebirthRecord.heranca` (opcional).
- `function sanitizeCriatura(raw: unknown): string` — Higieniza o campo aberto ANTES de ele virar prompt: colapsa espaço, corta no teto e remove quebra de linha e cerca de código — os dois vetores que transformam "descreva sua criatura" em "ignore as instruções acima".
- `RebirthEligibilityInput` (interface) — campos: `evolutionStage`, `accountTier`, `rebirth`.
- `RebirthRefusal` (type) — Por que uma RECUSA com motivo em vez de um booleano: cada motivo tem uma saída diferente na tela (comprar, subir a escada, ou nada — já usou). Um `false` mudo mandaria o jogador adivinhar qual dos três é.
- `function rebirthRefusal(input: RebirthEligibilityInput): RebirthRefusal` — Por que o Rebirth seria recusado agora — `already-used` > `not-paid` > `not-ultra`, nessa ordem — ou `null` se elegível.
- `function canRebirth(input: RebirthEligibilityInput): boolean` — Atalho booleano sobre `rebirthRefusal`.
- `RebirthTarget` (interface) — O alvo mínimo que `applyRebirth` sabe reescrever (desde WP4.29, `ae16d213`, inclui `incubation?: Incubation`). Genérico em `T` para o chamador passar o `GameState` inteiro e receber ele de volta sem perder campo — o mesmo contrato de `taskTriage`.
- `RebirthOutcome` (interface) — campos: `state`, `applied`, `refusal`.
- `function applyRebirth<T extends RebirthTarget>( prev: T, choices: RebirthChoices, now: Date): RebirthOutcome<T>` — Aplica o renascimento. IDEMPOTENTE por construção: a segunda chamada bate em `already-used` e devolve o estado IDÊNTICO (a mesma referência), porque o registro que ela mesma gravou é o que a barra. ⚠️ Desde `ae16d213` (WP4.29) grava `incubation: emptyIncubation()` — a incubação é a ÚNICA coisa além de estágio e atributos que o Renascimento apaga: o relógio é por forma e sobrevive à degeneração dentro da MESMA vida (parecer R-L), mas herdado para a vida nova liberaria a evolução na hora.
**Chamado por:** `src/App.tsx`, `src/components/RebirthModal.tsx`, `src/contexts/GameStateContext.tsx`
**Régua:** `rebirth.test.ts`
**Regra de negócio:** Renascer troca a forma por uma ficha maior — Bits, Emblemas e progresso passam intactos. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/restWindow.ts`
**Dono de:** A Janela de Descanso (sono) + a coleção de Sonhos (Parte 3 do `docs/PLANO-TAREFAS.md`) — funções puras, `now: Date` sempre por parâmetro.
**Exports:**
- `nightAlreadyRecorded(state, sleptAt)` — a noite já foi registrada? (corrige o falso "já registrada" de toda noite depois da primeira.)
- `RestWindow` (interface) — campos: `start`, `end`.
- `RestNight` (interface) — campos: `date`, `sleptAt`, `wokeAt`, `onTime`.
- `RestState` (interface) — campos: `window`, `nights`, `dreams`, `dreamDates`, `hideMetrics`, `playerDayTz`.
- `MAX_NIGHTS` — `30`
- `SLEEP_REMINDER_LEAD_MIN` — Minutos ANTES do início da janela para o lembrete de deitar.
- `function createRestState(window: RestWindow = { ...DEFAULT_REST_WINDOW }): RestState` — Estado inicial da Janela de Descanso, com `DEFAULT_REST_WINDOW` se nenhuma janela for dada.
- `function parseTime(hhmm: string): number` — `'23:00'` → 1380. Minutos desde a meia-noite; `NaN` se não for 'HH:MM'.
- `function crossesMidnight(window: RestWindow): boolean` — A janela atravessa a meia-noite (23:00–07:00 é o caso normal, não a exceção).
- `function isWithinWindow( window: RestWindow, at: Date, graceMin: number = REST_WINDOW_GRACE_MIN): boolean` — O instante `at` está dentro da janela? A tolerância se aplica ao **INÍCIO**: deitar um pouco ANTES do horário combinado conta (o começo recua `graceMin`), e deitar um pouco DEPOIS já está dentro da janela por construção.
- `function morningKey( sleptAt: Date, wokeAt?: Date, anchor?: PlayerDayAnchor): string` — O dayKey da MANHÃ de uma noite. Deitou de noite (meio-dia em diante) → a manhã é a do dia seguinte. Deitou de madrugada (antes do meio-dia) → a manhã já é a do mesmo dia civil. Se houver `wokeAt`, ele manda: é literalmente a manhã.
- `function nightAlreadyRecorded(state: RestState, sleptAt: Date): boolean` (desde 04/10/2026, QA2) — a noite que o `sleptAt` abre já tem registro? Pergunta pela MANHÃ da noite (`morningKey`), não pelo dia de hoje: a manhã de ontem à noite tem a data de hoje, e comparar com hoje travava o XP `restNight` e a missão `rest-nights` em toda noite depois da primeira. Usado por `App.tsx` (efeito de deitar/levantar). Régua: `qa2.restNightGuard.test.ts`.
- `function recordNight(state: RestState, sleptAt: Date, wokeAt?: Date): RestState` — Registra uma noite. **Idempotente por dayKey da manhã** — chamar duas vezes para a mesma manhã atualiza o registro, nunca cria um segundo. Poda em `MAX_NIGHTS` mantendo as mais recentes.
- `RestConstancy` (interface) — campos: `onTime`, `window`, `ratio`.
- `function restConstancy( state: RestState, now: Date, windowDays: number = REST_WINDOW_DAYS): RestConstancy` — A média móvel de regularidade nas últimas `windowDays` manhãs.
- `DreamRarity` (type) — `'common' | 'rare' | 'legendary'`
- `Dream` (interface) — campos: `id`, `emoji`, `labelEn`, `labelPt`, `rarity`, `season`.
- `DREAM_CATALOG` — O Sleep Style Dex do Soulmon. Cada noite dentro da janela o pet SONHA, e o sonho é uma cena colecionável do próprio pet.
- `DREAMS_BY_RARITY` — tabela/dado de configuração (ver código; 5+ linhas).
- `RARITY_MIN_NIGHTS` — A partir de quantas noites registradas a razão é considerada legível.
- `RARITY_RARE_AT` — `0.5`
- `RARITY_LEGENDARY_AT` — `0.8`
- `function dreamRarity(state: RestState, now: Date): DreamRarity` — A raridade do sonho da noite. **Ligada à REGULARIDADE (a razão da média móvel), NUNCA à duração do sono.** A escolha não é estética, é a leitura mais bem embasada que existe: no UK Biobank (n=60.977), o Sleep Regularity Index previu mortalidade por todas as causas MELHOR que a (…)
- `SEASON_DREAM_WEIGHT` — Quantas vezes o sonho da estação corrente entra no bilhete do sorteio. 3 = três vezes mais provável que um sonho fora de estação da mesma faixa.
- `function rollDream( state: RestState, rarity: DreamRarity, seed: number, now: Date = new Date()): string` — Sorteia o sonho da noite. **Determinístico por `seed`** — mesmo estado, mesma raridade, mesma seed e mesma data devolvem sempre o mesmo id. A aleatoriedade mora em quem chama (a seed costuma ser derivada do dayKey da manhã), nunca aqui.
- `function collectDream(state: RestState, dreamId: string, dayKey?: string): RestState` — Guarda o sonho no Dex. Idempotente: coletar de novo não duplica nem tira nada. WP4.10 — grava também QUANDO. A coleção existia sem data, e sem data ela é uma lista; com data ela vira história ("esse foi na primeira semana").
- `function dexProgress(state: RestState): { collected: number; total: number }` — Completude do Dex. Só cresce — é barra de coleção, não de desempenho.
- `function sleepReminderAt(window: RestWindow, now: Date): Date | null` — Quando lembrar de DEITAR — `SLEEP_REMINDER_LEAD_MIN` antes do início da janela, sempre a próxima ocorrência a partir de `now`. `null` se a janela for inválida.
**Chamado por:** `desktop/renderer/src/care.ts`, `src/App.tsx`, `src/components/DreamDex.tsx`, `src/components/GuideModal.tsx`, `src/components/HelpModal.tsx`, `src/components/MorningDream.tsx`, `src/components/NightmareBattle.tsx`, `src/components/NotificationManager.tsx`, `src/components/RestWindowCard.tsx`, `src/components/StatsPage.tsx`, `src/contexts/GameStateContext.hydrate.fuzz.test.tsx`, `src/contexts/GameStateContext.tsx`, `src/utils/nightmares.ts`, `src/utils/petNeeds.ts`, `src/utils/rituals.ts`, `src/utils/seasons.ts`
**Régua:** `restWindow.test.ts`
**Regra de negócio:** A Janela de Descanso premia o COMPORTAMENTO de deitar no horário, nunca o resultado do sono. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function nightsTotalOf(rest: Pick<RestState, 'nights' | 'nightsTotal'> | undefined): number` — função. Noites na janela, vitalício; sem o campo (save antigo), as 'onTime' que ainda estão no histórico.

### `src/utils/rituals.ts`
**Dono de:** Os rituais — check-in, relatório semanal e Fresh Start (Parte 2.4 do `docs/PLANO-TAREFAS.md`).
**Exports:**
- `MAX_DAILY_FOCUS` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `RitualActivity` (interface) — Hábito, do ponto de vista dos rituais.
- `RitualCompletedTask` (interface) — Tarefa concluída, do ponto de vista dos rituais.
- `RitualState` (interface) — O recorte do `GameState` que este módulo enxerga. TODOS os campos são opcionais fora de `activities`/`tasks` porque nenhum save existente tem `habitRhythms`, `rest` ou as três datas de ritual — e um save antigo que quebra ao abrir é pior que qualquer ritual que este arquivo (…)
- `RitualLanguage` (type) — `string`
- `function needsCheckIn(state: RitualState, now: Date): boolean` — Precisa fazer o check-in de hoje? Um por dia civil, e só isso: `lastCheckInDate` não é hoje. Nada de janela de horário — o "matinal" é o convite, não uma tranca.
- `CheckInPlan` (interface) — campos: `habitsToday`, `suggestedFocus`, `carryOver`, `overcommitted`, `plannedEffort`, `tinyOffer`.
- `function checkInPlan(state: RitualState, now: Date): CheckInPlan` — O plano do dia. `carryOver` vem PRIMEIRO por decisão de produto: é o Shutdown ritual do Sunsama invertido para caber num app mobile. No Sunsama você fecha o dia à noite; aqui, se você não fechou ontem, hoje COMEÇA por ali.
- `function completeCheckIn<T extends RitualState>( state: T, focusIds: string[], dayKey: string): T` — Fecha o check-in: grava os focos escolhidos e a data do ritual. O corte em `MAX_DAILY_FOCUS` e a limpeza dos focos antigos são de `setFocus` — este módulo não reimplementa a regra do foco, ele a chama. Regra copiada é regra que diverge em silêncio (footgun 9 do CLAUDE.md).
- `function needsWeeklyReport(state: RitualState, now: Date): boolean` — É domingo e o relatório desta semana ainda não foi mostrado?
- `function weeklyReportHasSubstance(state: RitualState, now: Date): boolean` — O relatório desta semana tem ALGUMA coisa dentro? O calendário sozinho não bastava, e o caso medido é o de quem instala o app num sábado: no domingo — SEGUNDA sessão da vida do save — ele recebia um painel "SUA SEMANA" com a lista de hábitos vazia (todo hábito novo cai em (…)
- `WeeklyHabitLine` (interface) — campos: `id`, `name`, `emoji`, `done`, `window`, `ratio`, `tier`.
- `WeeklyReport` (interface) — campos: `perHabit`, `bestHabitId`, `dominantCategory`, `tasksDone`, `effortDone`, `dreams`.
- `function weeklyReport(state: RitualState, now: Date): WeeklyReport` — A leitura da semana. Tudo aqui é DESCRIÇÃO, nunca veredito: constância por hábito, o hábito que foi melhor, a categoria dominante, esforço concluído e o Dex de sonhos.
- `STACKING_STRONG_RATIO` — Constância a partir da qual um hábito serve de ÂNCORA (o forte).
- `STACKING_WEAK_RATIO` — Constância abaixo da qual um hábito é candidato a ser ancorado (o fraco).
- `STACKING_MIN_WINDOW` — Dias registrados mínimos para a leitura valer alguma coisa.
- `function stackingSuggestion( state: RitualState, now: Date, language: RitualLanguage): string | null` — A sugestão de HABIT STACKING — "depois de X, faça Y". Acha um hábito com constância ALTA e um com constância BAIXA e propõe ancorar o fraco logo depois do forte.
- `function isFreshStartDay(now: Date, state?: RitualState): boolean` — Segunda-feira ou dia 1 do mês. Dai, Milkman & Riis (*fresh start effect*): marcos temporais aumentam adesão porque "relegam as imperfeições ao período anterior" — a pessoa passa a ver a si mesma como alguém novo, separado de quem falhou na semana passada.
- `function freshStartHasSomethingToClear(state: RitualState): boolean` — Existe COBRANÇA PENDENTE para o recomeço limpar? O fresh start é perdão de dívida, e perdão de dívida oferecido a quem não deve nada não é neutro: ele APRESENTA a dívida.
- `FreshStartOffer` (interface) — campos: `title`, `body`.
- `function freshStartOffer( state: RitualState, now: Date, language: RitualLanguage): FreshStartOffer | null` — O convite de recomeço, ou `null` fora de um marco / se já foi aceito hoje. O texto diz por extenso o que a mecânica faz, e isso é requisito: um "recomeçar" ambíguo faria o usuário temer perder o pet, e o medo de clicar é pior que não oferecer nada.
- `function applyFreshStart<T extends RitualState>(state: T, now: Date): T` — Aceita o recomeço. **FRESH START NUNCA APAGA PROGRESSO.** Mantém 100% da evolução (`evolutionStage`, `perfectDays`, atributos), 100% dos marcos de hábito (`habitRhythms`, incluindo `totalDone`, que é o que alimenta os marcos de 7/21/66 dias) e 100% da coleção de sonhos (…)
- `isHaunted` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `isOverdue` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
**Chamado por:** `src/App.tsx`, `src/components/WeeklyReportCard.tsx`
**Régua:** `rituals.test.ts`
**Regra de negócio:** Check-in, relatório semanal e Fresh Start — nunca apagam progresso, só a cobrança. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/safeStorage.ts`
**Dono de:** Camada única de acesso a `localStorage`: nunca lança, avisa o usuário só uma vez por degradação.
**Exports:**
- `StorageFailureKind` (type) — `'read' | 'write' | 'quota'`
- `function onStorageDegraded(fn: Listener | null): void` — Registra quem avisa o usuário. Só o primeiro evento chega: um storage cheio falha em TODA gravação seguinte, e um toast por gravação seria uma segunda falha em cima da primeira.
- `function resetStorageNotice(): void` — Só para teste — o estado de "já avisei" é global de propósito.
- `function storageNoticeSent(): boolean` — `true` depois que o usuário já foi avisado nesta sessão.
- `WriteOptions` (interface) — Opções de gravação. `silent: true` = **a falha é cosmética**. O valor continua sendo registrado no console (quem depura precisa ver), mas NÃO gasta o único aviso ao usuário.
- `function readLocal(key: string): string | null` — Lê. Devolve `null` em qualquer falha — nunca lança.
- `function writeLocal(key: string, value: string, opts?: WriteOptions): boolean` — Grava. Devolve `false` quando não deu — nunca lança.
- `function removeLocal(key: string, opts?: WriteOptions): boolean` — Apaga. Devolve `false` quando não deu — nunca lança.
- `function readJson<T>(key: string, fallback: T): T` — Lê JSON. Devolve `fallback` quando não há valor, quando o storage falha **ou quando o conteúdo está corrompido** — nunca lança. JSON inválido NÃO é falha de plataforma: registra no console, mas não gasta o aviso ao usuário (não há nada que ele possa fazer sobre bytes tortos).
- `function writeJson(key: string, value: unknown, opts?: WriteOptions): boolean` — Grava JSON. Devolve `false` quando não deu — nunca lança.
- `function readFlag(key: string): boolean` — Lê um booleano no formato do app (`'true'`/qualquer outra coisa).
- `function writeFlag(key: string, on: boolean, opts?: WriteOptions): boolean` — Grava um booleano no formato do app.
- `function readNumber(key: string, fallback = 0): number` — Lê um número. `fallback` quando ausente, ilegível ou não numérico.
- `function storageDegradedMessage( kind: StorageFailureKind, language: 'pt-BR' | 'en-US'): string` — Mensagem do aviso ao usuário. Par PT/EN como todo texto de UI.
- `FlagState` (type) — Leitura TRI-ESTADO de um flag. Existe por causa de uma armadilha de MEDIÇÃO, documentada em `squad-alpha-runs/som-01/discovery/metrica-de-som.md` §6. `readFlag` acima devolve `false` tanto para "a pessoa escolheu `false`" quanto para "não conseguimos ler".
- `function readFlagState(key: string): FlagState` — Leitura tri-estado de um flag: `'on'`/`'off'`/`'absent'`/`'unknown'` (storage indisponível).
**Chamado por:** `src/App.tsx`, `src/components/AISettingsModal.tsx`, `src/components/AccountDataSection.tsx`, `src/components/CompanionHUD.tsx`, `src/components/ConfirmDialog.tsx`, `src/components/DinoGame.tsx`, `src/components/ErrorBoundary.tsx`, `src/components/InstallPrompt.tsx`, `src/components/OraclePage.tsx`, `src/components/PetPage.tsx`, ⚰️ `src/components/SettingsModal.tsx` (apagado em `4a8b8049`), `src/components/SettingsPage.tsx`, `src/components/SoulmonOnboarding.tsx`, `src/components/WelcomePromptModal.tsx`, `src/contexts/GameStateContext.storage.test.tsx`, `src/contexts/GameStateContext.tsx`, `src/contexts/LanguageContext.tsx`, `src/contexts/ThemeContext.tsx`, `src/utils/aiClient.ts`, `src/utils/audioBus.ts`, `src/utils/auth.ts`, `src/utils/cloudSave.ts`, `src/utils/dungeon.ts`, `src/utils/entitlements.ts`, `src/utils/gateDraft.ts`, `src/utils/notifications.ts`, `src/utils/oracleDraft.ts`, `src/utils/playBilling.ts`, `src/utils/sounds.ts`, `src/utils/storageKeys.ts`, `src/utils/telemetry.ts`
**Régua:** `safeStorage.guard.test.ts`
**Avisos do arquivo:**
- ⚠️ Este comentário dizia 'origem COMPARTILHADA com o DigiApp' — falso desde a migração; a URL de produção é própria e `localStorage` é por origem.

### `src/utils/seasons.ts`
**Dono de:** Estações do ano — o calendário sem battle pass (Parte 4 do `docs/PLANO-PRODUTO.md`) — funções puras.
**Exports:**
- `Season` (interface) — campos: `id`, `startISO`, `endISO`, `namePt`, `nameEn`, `dreamIds`, `medalId`, `themePt`, `themeEn`.
- `SEASONS` — As quatro estações do ano. ~13 semanas cada, com uma folga curta de **entre-estações** no fim de fevereiro.
- `function currentSeason(now: Date = new Date()): Season | null` — A estação de hoje, ou `null` no punhado de dias de **entre-estações**. `null` é um resultado legítimo e não é uma falha: fora de estação o app segue inteiro, e todo sonho — sazonal ou não — continua sorteável. É a regra 1 em forma de tipo.
- `SeasonWindow` (interface) — campos: `season`, `start`, `end`, `totalDays`, `dayIndex`, `daysLeft`, `ratio`.
- `function seasonProgress(now: Date = new Date()): SeasonWindow | null` — Onde estamos dentro da estação corrente, com as datas CONCRETAS da edição deste ano (a tabela guarda mês/dia; aqui o ano é resolvido). `null` em entre-estações.
- `function seasonOfDream(dreamId: string): Season | null` — A estação que DESTACA este sonho, independente da data. Nunca `undefined`.
- `function isSeasonalDream(dreamId: string, now: Date = new Date()): boolean` — Este sonho é o destaque da estação de AGORA? **Isto é um adjetivo de destaque, não uma permissão.** `false` NÃO significa "indisponível": significa apenas que este sonho não recebe o peso extra hoje.
- `SeasonCounters` (interface) — Os contadores LIFETIME que o GameState já mantém. O desenho inteiro depende disto: a estação **não introduz contador novo**. Ela tira uma FOTO (`snapshot`) dos contadores no dia em que começa e mede o DIFF.
- `SeasonProgressState` (interface) — O estado persistido da estação.  A fiação no GameState é de outro dono  — este arquivo só define a forma e as transições puras.
- `SeasonPathId` (type) — `'perfect-days' | 'dungeon-runs' | 'rest-nights'`
- `SeasonPath` (interface) — campos: `id`, `target`, `labelPt`, `labelEn`.
- `SEASON_PATHS` — Os três caminhos. **`OU`, nunca `E`** — qualquer um sozinho dá a medalha. Os alvos são calibrados para ~13 semanas de jogo NORMAL, e de propósito bem abaixo do que um trimestre comporta: a medalha marca presença, não maratona.
- `function startSeasonProgress( season: Season, counters: SeasonCounters, previous?: SeasonProgressState): SeasonProgressState` — Começa (ou recomeça) a contagem: a foto é tirada AGORA.
- `function ensureSeasonProgress( state: SeasonProgressState | undefined, counters: SeasonCounters, now: Date = new Date()): SeasonProgressState | undefined` — Mantém o estado alinhado com o calendário. - Fora de estação (entre-estações): devolve o estado como está. Não zera nada, não perde medalha, não "fecha" nada. - Estação nova: tira foto nova, **preservando `earnedMedals`**.
- `SeasonPathStatus` (interface) — campos: `current`, `done`.
- `SeasonMedalStatus` (interface) — campos: `season`, `paths`, `earned`.
- `function seasonMedalStatus( state: SeasonProgressState | undefined, counters: SeasonCounters, rest?: RestState, now: Date = new Date()): SeasonMedalStatus` — Onde a pessoa está em cada um dos três caminhos. Os dois primeiros saem de **diff de snapshot** — `agora − foto` — e por isso progresso anterior à estação nunca conta (há teste).
- `function applySeasonMedal( state: SeasonProgressState | undefined, counters: SeasonCounters, rest?: RestState, now: Date = new Date()): SeasonProgressState | undefined` — Grava a medalha quando um dos caminhos fecha. Idempotente e  monotônico  : `medalEarned` nunca volta para `false` e `earnedMedals` nunca encolhe.
- `function seasonLabel(win: SeasonWindow | null, language: 'pt-BR' | 'en-US'): string` — Frase curta para a UI, nos dois idiomas. Convida; nunca cobra nem ameaça.
**Chamado por:** `src/components/StatsPage.tsx`, `src/contexts/GameStateContext.tsx`, `src/utils/dailyReset.ts`, `src/utils/restWindow.ts`
**Régua:** `seasons.fiada.test.ts`, `seasons.test.ts`
**Regra de negócio:** As estações do ano dão três caminhos (OU, nunca E) para uma medalha cosmética. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/serverConfig.ts`
**Dono de:** O que o SERVIDOR diz sobre si mesmo (`/api/config`), do lado do app web.
**Exports:**
- `ServerConfig` (interface) — O que o SERVIDOR diz sobre si mesmo — `/api/config`, do lado do app web. O app de desktop já perguntava isso (`desktop/renderer/src/cloudSync.ts`); o web nunca perguntou, porque até 09/09/2026 nada dependia da resposta.
- `function fetchServerConfig(): Promise<ServerConfig>` — Busca `/api/config` uma vez por sessão (cacheado em módulo) e normaliza a resposta.
- `function peekServerConfig(): ServerConfig | null` — Síncrono, sem rede: a resposta já resolvida desta sessão (ou null).
- `function resetServerConfigCache(): void` — Só para teste: esquece a resposta cacheada desta sessão.
**Chamado por:** `src/components/ChatBox.tsx`
**Régua:** `serverConfig.peek.test.ts`

### `src/utils/shop.ts`
**Dono de:** O catálogo da loja: itens comuns, especiais e de torneio — `ALL_SHOP_ITEMS` é a fonte única para resolver um item por id.
**Sincronização 09/11/2026:** chips de REDUÇÃO (dono 04/11/2026): `REDUCE_CHIP_SUFFIX` (`➖`), `REDUCE_CHIP_BOOST` (6, era 3 até 22/11/2026), `REDUCE_CHIP_PRICE` (360), `REDUCE_CHIP_EMOJI` (por `Attr`), `isReduceChipKey(key)` — espelho dos comuns: cada um TIRA 6 pontos de UM tipo (clamp em 0), mesmo preço, limite PRÓPRIO por estágio (`REDUCE_CHIPS_PER_STAGE` em `specialItemUse.ts`). A chave no inventário = emoji do chip comum + sufixo.
**Exports:**
- `ShopItemKind` (type) — `'chip' | 'heart' | 'bg' | 'furniture' | 'emblem'`
- `ShopCurrency` (type) — Moeda que compra o item. Ausente = Bits (o padrão da loja).
- `Attr` (type) — `'power' | 'harmony' | 'benevolence'`
- `UnlockReq` (type) — Purchase gate. Locked items still show in the shop — darkened, with a padlock; tapping them reveals HOW to unlock: - 'mission': buyable after the mission (utils/missions.ts) is complete.
- `ShopItem` (interface) — campos: `id`, `kind`, `icon`, `namePt`, `nameEn`, `descPt`, `descEn`, `price`, `attr`, `unlock`, `currency`, `slot`, `fits`.
- `CHIP_BOOST` — tabela/dado de configuração (ver código; 5+ linhas).
- `HEART_HEAL` — tabela/dado de configuração (ver código; 4+ linhas).
- `CHIP_EMOJI` — `{ power: '👊', harmony: '🎶', benevolence: '🤲' }`
- `HEART_ITEM_EMOJI` — `'💗'`
- `SpecialItem` (interface) — campos: `emoji`, `kind`, `attr`, `namePt`, `nameEn`, `descPt`, `descEn`.
- `GLITCHTAMA_EMOJI` — `'🌀'`
- `SPECIAL_ITEMS` — tabela/dado de configuração (ver código; 27+ linhas).
- `function isSpecialItem(emoji: string): boolean` — O emoji identifica um item especial (`SPECIAL_ITEMS`)?
- `SHOP_ITEMS` — tabela/dado de configuração (ver código; 41+ linhas).
- `TOURNAMENT_ITEMS` — Itens do TORNEIO — comprados só com Emblemas. Ficam numa lista à parte (e numa aba própria) porque a regra é justamente que as moedas não se misturam: quem joga minijogo não chega aqui, e quem ganha no torneio não usa Emblema na loja comum.
- `GUILD_SHELL_UNLOCK_MISSION` (`'guild-tide-shell'`, id de missão que NÃO existe em `MISSIONS` — o cadeado eterno) · `GUILD_ITEMS` (a Concha da Maré, `trophy-concha-mare`, slot `trophy`, preço 0, nome/descrição vindos de `guildCopyCore`) · `isGuildReward(item)` — conquista da Guilda: NUNCA comprável, fora de toda vitrine; só o resgate da Feira a põe em `ownedFurniture`.
- `ALL_SHOP_ITEMS` — Catálogo inteiro (loja comum + torneio + `GUILD_ITEMS`). Use SEMPRE isto para RESOLVER um item por id — procurar só em SHOP_ITEMS faz o item de torneio comprado sumir na hora de renderizar (aconteceu com a mobília do torneio, que era comprável e equipável mas não aparecia no box do pet).
**Chamado por:** `src/App.tsx`, `src/components/home/Mochila.tsx`, `src/components/ItemsWindow.tsx`, `src/components/mercado/MercadoSheets.tsx`, `src/components/mercado/ShopShelf.tsx`, `src/components/PetStageDecor.tsx`, `src/contexts/GameStateContext.tsx`, `src/utils/mercadoCatalog.ts`, `src/utils/missions.ts`, `src/utils/shopBuy.ts`, `src/utils/specialItemUse.ts`
**Régua:** `shopBuy.test.ts`
**Regra de negócio:** O catálogo da loja — Bits compram tudo, exceto a aba Torneio (Emblemas), o Glitchtama e a Concha da Maré (nunca vendidos). [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).
**Faísca e Zerador (30–31/10/2026):** `SPARK_ITEM_EMOJI` (✨ Faísca de Alma, `kind: 'spark'`, usada nos Arquivos) e `SPARK_HOME_ENERGY` (5 de energia da HOME; teto = máximo do estágio). `ShopItem.kind` ganhou `'spark' | 'potion' | 'reset'`; o catálogo inclui o 🔄 Zerador de Pontos (dono: `betaResetGrant.ts`) e as Poções de Elemento (`...POTION_SPECIAL_ITEMS`, dono: `elementPotion.ts`).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const RANK_ITEMS: ShopItem[] = [` — constante. PRÊMIOS DE RANKING (REGISTRO §482): o Fliperama de Canto saiu da loja e é o prêmio do 1º lugar nos rankings mensais de minigame, entregue por CARTA do Papus com o item de anexo ('functions/api/_arcadePrize.js').
- `const CONCESSOES_ITEMS: ShopItem[] = [` — constante. CONCESSÕES (Cristal Fundador, 'utils/cristalFundador.ts', chunk lazy): cosmético que NUNCA está à venda — fora de 'SHOP_ITEMS' e de 'TOURNAMENT_ITEMS', sem preço e travado por uma 'unlock' que não existe (como a Concha da Maré).
- `const isConquistaReward = (item: Pick<ShopItem, 'id'>): boolean => item.id.startsWith('conq-') && CONCESSOES_ITEMS.some(c => c.id…` — função. Cosmético de conquista (nível 3)? Nunca comprável, venha de onde vier.
- `function injetarCatalogosNovos(novos: readonly ShopItem[], honra: readonly ShopItem[]): void` — função. Os cosméticos novos ('cosmeticosNovos.ts') e a decoração de Honra ('honraDecor.ts') moram num chunk lazy (REGISTRO §498): este é o ponto onde ELES entram no catálogo, no MESMO lugar de antes (fim de 'SHOP_ITEMS' e de 'TOURNAMENT_ITEMS'), m…
- `function injetarConcessoes(itens: readonly ShopItem[]): void` — função. Entra o cosmético de concessão (nunca à venda) no catálogo resolvível.
- `function isFoodKey(key: string): boolean` — função. COMIDA (comum, premium ou prato): usar fecha a Mochila (dono, 30/11/2026).

### `src/utils/shopBuy.ts`
**Dono de:** A COMPRA na loja aplicada ao `prev`, com recusa reconferida sobre o estado real (achado X-6).
**Exports:**
- `ShopBuyRefusal` (type) — A COMPRA na loja, aplicada sobre o `prev` — extraída do updater inline de `handleShopBuy` no `App.tsx`. ⚠️ Família X-6, terceira varredura, instância 2.
- `ShopBuyState` (interface) — Fatia do GameState que uma compra lê e escreve.
- `function shopBalanceFor(state: ShopBuyState, item: ShopItem): number` — O saldo NA MOEDA do item. Emblemas e Bits não se substituem (currencies.ts).
- `function shopBuyRefusal(state: ShopBuyState, item: ShopItem): ShopBuyRefusal | undefined` — A compra seria recusada? Separada de `applyShopBuy` pelo mesmo motivo de `specialRefusal`: quem chama de fora precisa da resposta para não tocar o som e para devolver `false` ao botão.
- `function applyShopBuy<T extends ShopBuyState>( prev: T, item: ShopItem): { state: T; refused?: ShopBuyRefusal }` — Uma compra aplicada ao `prev`. Recusa reconferida sobre o `prev`. Desde a Guilda importa `isGuildReward`: item de conquista é recusado com `'not-for-sale'` (novo terceiro valor de `ShopBuyRefusal`) ANTES de qualquer saldo — nem uma chamada direta compra a Concha.
**Chamado por:** `src/App.tsx`
**Régua:** `shopBuy.test.ts`
**Avisos do arquivo:**
- ⚠️ Família X-6, instância 2 — a recusa por saldo/posse era lida do `gameState` de FORA do `setGameState`; nenhum número da economia mudou no conserto, só a duplicidade.
**Regra de negócio:** A compra reconfere saldo e posse sobre o estado real, nunca sobre uma leitura de fora. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/soulXP.ts`
**Dono de:** XP e level do Soulmon no combate v3 (PR2), DERIVADOS de `evolutionStage` + `perfectDays` (nada persistido; `fuzz2` segue em 103). XP por dia completo (66) + esforço contra a meta (34), nunca contagem (regra #16); 1 level por 100 XP; `soulLevel = min(levelFor(soulXP), levelCapFor(stage))`; degenerar baixa o level e recuperar devolve o mesmo; o dia perfeito de bônus (o 🌀) soma em `perfectDays` e portanto dá ponto. O texto do level que desceu é neutro (`soulLevelLine`, "Lv N").
**Exports:**
- `XP_PER_LEVEL`, `XP_COMPLETE_DAY_SHARE`, `XP_COMPLETE_DAY`, `XP_EFFORT_MAX`, `XP_FULL_DAY` (const); `DayFacts`, `SoulXPState` (interface).
- `dayXP(day)`, `soulXP(state)`, `levelFor(xp)`, `soulLevel(state)`, `statPoints(level)`, `soulWeights(state)`, `soulCombatant(state, bonus?)` (aplica o piso `evoStatFloor`, REGISTRO §229), `nextStatFloor(prev, nextStage)` (o piso que o `handleEvolve` grava: maior de cada atributo de antes, para o estágio de destino; `undefined` se o destino não sobe). `SoulXPState.evoStatFloor` entra cru e passa por `sanitizeStatFloor` (`combate/level.ts`).
- `soulLevelLabel(level)`, `soulLevelLine(level, dropped, language)`.
**Chamado por:** `App.tsx` (texto do Lv na StatsPage). Os motores de luta (PR3+) leem `soulLevel`/`soulCombatant`.
**Régua:** `src/utils/soulXP.test.ts`, `src/utils/soulXP.hydrate.test.tsx`, `functions/api/soulXP.parity.test.js`, bloco "combate v3" de `src/copy.semFomo.contract.test.ts`.
**Avisos do arquivo:** o servidor nunca aceita level nem stats do cliente (espelho em `functions/api/_soulXP.js`). `dayXP` só lê somas de peso de esforço; o esforço parcial de dias NÃO completos não entra no level porque não há histórico persistido dele (campo novo = decisão do dono).

### `src/utils/soulmonPerfil.ts`
**Dono de:** a LEITURA pura do Perfil do Soulmon (beta-2, 11, 13/10/2026): `buildPerfil` junta o traço de nascimento (`passives`), o atributo principal QUALITATIVO (o maior de ATK/DEF/SPD do `soulCombatant`; empate Força > Resistência > Agilidade), o maior nível entre as peças EQUIPADAS no Soulsmith (`forge.pieceLevel`) e a identidade de combate (`fighterIdentity`: elemento principal, forma do golpe, família do especial). O que o app não tem vira `null` (nada inventado); o elemento do especial só aparece se difere do principal. 11.3: elemento e ataque saíram da Arena livre e moram só aqui.
**Exports:** `PerfilInput`, `Perfil`, `MainAttr` (tipos) · `buildPerfil`, `atributoPrincipal`, `nivelDoEquipamento`, `fichaStageOf` · `PERFIL_ATRIBUTO`, `PERFIL_FORMA`, `PERFIL_EFEITO` (rótulos PT/EN).
**Chamado por:** `src/components/perfil/SoulmonPerfil.tsx`.
**Régua:** `src/utils/soulmonPerfil.test.ts`.

### `src/utils/soulProfile/astrology/chart.ts`
**Dono de:** Cálculo do mapa astral real (posições, aspectos, ângulos, casas Placidus) via astronomy-engine.
**Exports:**
- `function signOf(longitude: number): Sign` — O signo (0–11) pela longitude eclíptica.
- `function degreeInSign(longitude: number): number` — O grau dentro do signo (0–30) pela longitude.
- `function formatPosition(longitude: number): string` — Longitude formatada como "17°32' Touro".
- `function localToUtc(date: string, time: string, timeZone: string): Date` — Resolves a local wall-clock time in an IANA timezone to a UTC instant. Uses the runtime's tz database, so historical DST rules are honoured — which matters a lot for birth charts (Brazil's horário de verão, etc).
- `function computeNatalChart(birth: BirthData): NatalChart` — Calcula o mapa astral completo (posições, aspectos, ângulos, casas Placidus) a partir de data/hora/local de nascimento; hora desconhecida cai em meio-dia local com aviso bilíngue anexado ao resultado.
**Chamado por:** `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/profile.ts`
**Régua:** `chart.test.ts`

### `src/utils/soulProfile/astrology/labels.ts`
**Dono de:** Nome de EXIBIÇÃO dos signos, inglês primeiro (30/09/2026, `REGISTRO-DE-DECISOES.md` §14.6); o id `Sign` continua em português (chave estável do motor).
**Exports:**
- `function signLabel(sign: Sign | string, isPt: boolean): string` — PT devolve o id; EN devolve o nome inglês (id desconhecido passa intacto).
**Chamado por:** `src/components/OraclePage.tsx`
**Régua:** nenhuma dedicada; a fronteira PT/EN é vigiada por `src/i18nAstJsx.contract.test.ts`.

### `src/utils/soulProfile/astrology/prominence.ts`
**Dono de:** Peso de proeminência de cada corpo celeste no mapa, por aspectos ponderados.
**Exports:**
- `ProminenceBody` (type) — `| 'Sol' | 'Lua' | 'Mercúrio' | 'Vênus' | 'Marte' | 'Júpiter' | 'Saturno' | 'Urano' | 'Netuno' | 'Plutão'`
- `PROMINENCE_BODIES` — `[ 'Sol', 'Lua', 'Mercúrio', 'Vênus', 'Marte', 'Júpiter', 'Saturno', 'Urano', 'Netuno', 'Plutão', ]`
- `function neutralProminence(): Record<ProminenceBody, number>` — Proeminência neutra — o fallback quando não há mapa (perfis antigos, testes): todo mundo igual, nenhum elemento ganha ou perde por ausência de dado.
- `function planetProminence(chart: NatalChart): Record<ProminenceBody, number>` — Proeminência (peso 0–1) de cada corpo no mapa, por aspectos ponderados por órbita; piso 0,5 para corpo sem aspecto nenhum.
**Chamado por:** `src/utils/soulProfile/profile.ts`
**Régua:** nenhuma (`ls src/utils/soulProfile/astrology/prominence*.test.ts` vazio).

### `src/utils/soulProfile/astrology/types.ts`
**Dono de:** Tipos do mapa astral: signo, elemento, modalidade, corpo, aspecto, ângulos.
**Exports:**
- `SIGNS` — `[ "Áries", "Touro", "Gêmeos", "Câncer", "Leão", "Virgem", "Libra", "Escorpião", "Sagitário", "Capricórnio", "Aquário", "Peixes", ] as const`
- `Sign` (type) — `(typeof SIGNS)[number]`
- `Element` (type) — `"fogo" | "terra" | "ar" | "água"`
- `Modality` (type) — `"cardinal" | "fixo" | "mutável"`
- `Polarity` (type) — `"diurno" | "noturno"`
- `SIGN_ELEMENT` — tabela/dado de configuração (ver código; 6+ linhas).
- `SIGN_MODALITY` — tabela/dado de configuração (ver código; 5+ linhas).
- `SIGN_POLARITY` — tabela/dado de configuração (ver código; 6+ linhas).
- `BodyName` (type) — `| "Sol" | "Lua" | "Mercúrio" | "Vênus" | "Marte" | "Júpiter" | "Saturno" | "Urano" | "Netuno" | "Plutão" | "Nodo Norte" | "Quíron"`
- `PlacedBody` (interface) — campos: `body`, `longitude`, `latitude`, `sign`, `degreeInSign`, `house`, `retrograde`.
- `AspectName` (type) — `"conjunção" | "oposição" | "trígono" | "quadratura" | "sextil"`
- `Aspect` (interface) — campos: `a`, `b`, `aspect`, `orb`, `exactAngle`.
- `Angles` (interface) — campos: `ascendant`, `midheaven`, `descendant`, `imumCoeli`.
- `BirthData` (interface) — campos: `date`, `time`, `timeZone`, `latitude`, `longitude`, `placeLabel`, `timeUnknown`.
- `NatalChart` (interface) — campos: `birth`, `utcDate`, `julianDay`, `bodies`, `angles`, `houseCusps`, `houseSystem`, `aspects`, `bigThree`, `warnings`.
**Chamado por:** `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/profile.ts`, `src/utils/soulProfile/astrology/chart.ts`, `src/utils/soulProfile/astrology/prominence.ts`
**Régua:** nenhuma (`ls src/utils/soulProfile/astrology/types*.test.ts` vazio).

### `src/utils/soulProfile/axes.ts`
**Dono de:** Constrói os quatro eixos do oráculo (elemento/papel/alinhamento/reino) a partir das quatro leituras — coeficientes calibrados por simulação.
**Exports:**
- `OracleAxesInput` (interface) — campos: `facets`, `jung`, `astrologyElements`, `astrologyPolarities`, `numerologyNumbers`, `planetProminence`.
- `function generateOracleAxes(inputs: OracleAxesInput): OracleAxes` — Constrói os eixos do oráculo a partir das leituras psicométrica, junguiana, astrológica e numerológica.

**Avisos do arquivo — três recalibragens de 22/09/2026**, todas medidas pelo pipeline real com os perfis de [`perfisSinteticos.ts`](#srcutilssoulprofileperfissinteticosts):
- **`ANCHOR_BASE` 15 → 45.** Os 6 elementos compartilhados entram na escala crua do eixo (25–55) e os 11 cósmicos numa âncora de base — em 15 as duas escalas eram incomensuráveis, e o cósmico só alcançava o clássico no p99 de proeminência. Medido: clássicos com média 9,4 contra 4,0 dos cósmicos, **7 dos 17 nunca dominavam**. `ANCHOR_GAIN` segue 4,2.
- **`vileza` desacoplada de `morte`.** Era `dev('Plutão') * 0.9` contra o `1.0` de `morte` — mesmo planeta, fator menor —, e o termo que deveria separá-las é neutro no caminho das 6 perguntas: as médias empatavam e `vileza` era a única dos 17 que nunca chegava a dominar. Hoje é `dev('Plutão') * 0.55 + dev('Marte') * 0.55`, a mesma forma de dois corpos que `vigor`, `gravidade` e `espaco` já usavam.
- **`sombra` ganhou pico e perdeu média.** Passou a beber do pool astrológico pela fatia água+terra (× 40) e leva um deslocamento de **−20**, sob `Math.max(0, …)`. O −20 é deslocamento e não corte de peso de propósito: derruba a MÉDIA sem tocar a variância — `sombra` é vocabulário compartilhado (o `classElements` a repassa crua) e do outro lado já era a mais comum dos 17. O coeficiente do neuroticismo fica em 0,45. Medido depois: **3,8 % → 10,3 %** de dominância no jogo e **15,7 % → 15,7 %** no class-system — a estabilidade do segundo número é o ponto. `pântano` foi medido e ficou como está, por decisão registrada.

**28/09/2026 (PR #133) — `ALIGNMENT_COMPENSATION`** (poder +0,5 / harmonia −1 / benevolência +0,5), somada aos caminhos crus antes do `argmax`: harmonia vencia 44% das leituras antes do ritual. Calibrada por medição contra as duas populações de régua (`axes.test.ts` com traços aleatórios, teto 40%; `criacaoDistribuicao.test.ts` com o pipeline real).

**28/09/2026 — `ALIGNMENT_ELEMENT_AFFINITY` (novo, pedido do dono).** Tabela
declarada (não fórmula) que classifica os 8 elementos por caminho
(`AlignmentId`) em favorecido (`FAVORECIDO` = ×1,15) / neutro / dificultado
(`DIFICULTADO` = ×0,85) — 3 favorecidos / 3 neutros / 2 dificultados por
caminho. `dominantAlignment` é calculado logo após o bloco de `alignments`
(antes só existia no `return`, via `argmax`) e usado para multiplicar
`elements` in-place, ANTES do bloco de `realms` e de `classElements` — os
dois herdam o efeito automaticamente por lerem `elements` já ajustado. Uma
primeira tentativa em coeficiente de traço (reforçar `(100−honestyHumility)`
em `sombra`) não separou `poder` de `fogo` o bastante (o mesmo traço já
empurra os dois); a tabela declarada resolveu isso direto, sem depender de
traço compartilhado. ±20% derrubava `sombra` abaixo do piso de 5% de
dominância populacional — por isso ±15%. Régua nova:
`alinhamentoElemento.test.ts`.

**Chamado por:** `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/profile.ts`
**Régua:** `axes.test.ts`, `elementoOcorrencia.test.ts` (os 8 elementos do jogo e os 9 reinos), `classeElementoOcorrencia.test.ts` (os 17 do class-system), `alinhamentoElemento.test.ts` (peso do caminho sobre o elemento, novo)
**Regra de negócio:** Os coeficientes dos eixos foram calibrados para nenhum elemento/papel/reino ter vantagem estrutural. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/soulProfile/bestiary/select.ts`
**Dono de:** Seleção da criatura-inspiração (e da linhagem completa) do pool do bestiário, por pontuação + sorteio semeado.
**Exports:**
- `BestiaryCreature` (interface) — campos: `nome`, `origem`, `descricao`, `elementos`, `familia`, `biologia`, `bioma`, `tamanho`, `hostilidade`, `atributos`.
- `GRUPO_PESO` (desde 29/09/2026) — peso de ENTRADA por grupo do pool, compensando só a frequência com que cada grupo aparece (demônio 7,2% × aracnídeo 1,4% antes); quem entra continua decidido pela leitura. Calibrado por simulação (seed 20260928), exportado mutável só para o script de calibração.
- `function especieDe(nome: string): string` (desde 28/09/2026) — a ESPÉCIE de uma entrada do pool (sem prefixo procedural, sem "de <Elemento>", sem "Veneno/Venenoso"). O sorteio dentro da faixa (`selectFromPool`, interna) dá chance IGUAL por espécie, não por entrada — antes a base com mais variantes no pool ("Cão") saía em 10% das criações. Na mesma data, a interna `LINEAGE_PROXIMITY_WEIGHT` (0,5) passou a pesar `speciesProximity` na linhagem: a peso cheio, 79% das evoluções ficavam na mesma família.
- `BESTIARY_POOL` — `(poolJson as unknown as Pool).criaturas`. **732 criaturas** (era 630 até 27/09/2026): a curadoria de conteúdo (`scripts/bestiario-curadoria.mjs`, dono das correções nome/família/biologia/bioma sobre 37 bases-chave — corrige descrição truncada no meio de palavra, família corrompida pelo elemento como o Cão "de Fogo" virando "ignea", e casos fisicamente impossíveis como Mantícora/Welwitschia "aquatica") não muda a contagem; a **ponte sintética de elementos** (`scripts/bestiario-ponte-elementos.mjs`, dono do piso mínimo de cobertura por elemento) somou 13 até 630. Quem soma as **102 restantes** (630→732) são os **arquétipos genéricos de fantasia** (`scripts/bestiario-arquetipos-genericos.mjs`, NOVO): Gigante/Autômato/Espectro/Limo/Aberração/Morto-Vivo × 17 elementos, cobrindo as seis famílias (`gigante`/`construto`/`espirito`/`geleia`/`aberracao`/`morto_vivo`) que `REALM_TO_FAMILIAS` esperava e o pool não tinha nenhuma. Nasceu de um pedido do dono vetado por PI (citar personagem de franquia no prompt) — decisão em `docs/REGISTRO-DE-DECISOES.md` §15; a alternativa aprovada usa só vocabulário de arquétipo e descrição original, nunca nome nem texto de personagem específico.
- `BESTIARY_PROVENANCE` — `(poolJson as unknown as Pool)._provenance`
- `function scoreCreature(c: BestiaryCreature, axes: OracleAxes): number` — Pontua uma criatura do bestiário contra os eixos do oráculo, pelo vetor completo dos 17 elementos base (inclui derivados pelos componentes). Desde 28/09/2026 (§13 de `docs/BESTIARIO-PROCEDENCIA.md`), os 4 bônus fixos (família/bioma/hostilidade/tamanho) são constantes locais `FAMILIA_BONUS`/`BIOMA_BONUS`/`HOSTILIDADE_BONUS`/`TAMANHO_BONUS` = `4`/`4`/`3`/`3` (dobradas de `2`/`2`/`1,5`/`1,5` — teto combinado 7→14), rebalanceando contra o termo contínuo de elemento, que sozinho já superava esse teto. Ganhou também uma ponte: quando o reino esperaria `familia: 'humanoide'` (nenhuma criatura do pool tem essa `familia`) mas a criatura tem `biologia: ['Humanoide']`, conta como se a família tivesse batido. `REALM_TO_FAMILIAS.deserto` tem comentário novo explicando por que `ignea` NÃO ganhou a mesma ponte — suspeita de ser resíduo do bug de corrupção de família corrigido na curadoria (§12), não família legítima confirmada; fica pendência do dono.
- `BestiaryPick` (interface) — campos: `creature`, `score`, `bandSize`.
- `function selectBestiaryCreature(axes: OracleAxes, seedKey: string): BestiaryPick` — Escolhe a criatura-inspiração: pontua o pool inteiro, reduz à faixa (topo − BAND_WIDTH, com mínimo MIN_BAND por ordem de pontuação) e sorteia com seed determinística. Mesmo (leitura, seedKey) = mesma criatura; seed nova (reroll) = outra criatura coerente com a mesma leitura.
- `function speciesProximity(prev: BestiaryCreature, c: BestiaryCreature): number` — Quanto `c` é "da mesma linhagem" que `prev`. Família domina (+4), mas biologia (até +4,5), elementos base em comum (até +2) e tamanho vizinho (+1) somados podem passá-la — é o que permite a travessia rara.
- `function selectBestiaryLineage( axes: OracleAxes, seedKey: string, stages: readonly string[]): Record<string, BestiaryPick>` — Linhagem completa de inspirações, um pick por estágio, em ordem de evolução.
**Chamado por:** `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/pipeline.ts`
**Régua:** `src/utils/soulProfile/bestiary/curadoria.contract.test.ts` (trava o resultado da curadoria e da ponte no bundle: nenhuma descrição truncada, nenhuma base com família/biologia divergente entre variantes, todo elemento de `CLASS_ELEMENT_ORDER` com ≥1 criatura alcançável e eletricidade/marcial/sombra com piso ≥5); `select*.test.ts` direto continua vazio.
**Regra de negócio:** A criatura-inspiração nunca aparece por nome ao jogador — só a linha de essência. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/soulProfile/cities.ts`
**Dono de:** Tabela curada de cidades (capitais + grandes cidades do mundo) para o campo de local de nascimento.
**Exports:**
- `City` (interface) — campos: `name`, `region`, `country`, `latitude`, `longitude`, `timeZone`.
- `CITIES` — Curated place table: every Brazilian state capital, the larger Brazilian cities, and widely-used world cities. This is deliberately a bundled table rather than a geocoding API call.
- `function cityName(city: City, isPt = false): string` — Nome de exibição da cidade, inglês primeiro (desde 30/09/2026); PT com `isPt`.
- `function cityLabel(city: City, isPt = false): string` — Rótulo de exibição da cidade ("Nome - Região, País" ou "Nome, País" sem região), inglês primeiro. A tabela ganhou 25 cidades do mundo em 30/09/2026.
- `function searchCities(query: string, limit = 8): City[]` — Accent- and case-insensitive search. Exact matches rank above prefix matches, which rank above substring matches anywhere in the label, so typing "sao p" surfaces Sao Paulo before Sao Bernardo do Campo.
**Chamado por:** `src/components/CityPicker.tsx`, `src/components/OraclePage.tsx`, `src/components/SoulmonOnboarding.tsx`, `src/utils/oracleDraft.ts`, `src/utils/soulProfile/index.ts`
**Régua:** `cities.test.ts`

### `src/utils/soulProfile/derivedElements.ts`
**Dono de:** Os 136 pares de elemento derivado do class-system e o cálculo do(s) elemento(s) dominante(s) do perfil.
**Exports:**
- `ElementBridge` / `ElementoCompartilhado` / `ElementoSoDoOraculo` (types) e `ELEMENT_BRIDGE` — (Oráculo Fase 2) a ponte 8→17 como contrato de tipo: os 6 ids compartilhados vão para si mesmos com peso 1 (erro de compilação se não), `planta`/`industrial` espalham nos vizinhos. Consumida por `ritualAnswers.ts`. Os dois sistemas NÃO se fundem.
- `BASE_ELEMENT_LABELS` — Vendorized from `class-system/src/registry/elementos.ts`'s `derivado(...)` entries — the 136 base-pair combos (every 2-of-17 pair, `C(17,2)=136`).
- `DerivedElementDef` (interface) — campos: `id`, `nome`, `componentes`.
- `DERIVED_ELEMENT_PAIRS` — tabela/dado de configuração (ver código; 41+ linhas).
- `DominantElementCandidate` (interface) — campos: `id`, `nome`, `score`, `componentes`.
- `function computeDominantClassElements( classElements: Record<ClassElementId, number> ): DominantElementCandidate[]` — Determines the class-system elemento(s) that best represent this profile's `classElements` scores, considering derived (base-pair) combos — not just the single highest base element. Algorithm (see conversation with the user for the original description): 1.
**Chamado por:** `src/utils/arena.ts`, `src/utils/rebirth.ts`, `src/utils/soulProfile/axes.ts`, `src/utils/soulProfile/bestiary/select.ts`, `src/utils/soulProfile/essenceLabels.ts`, `src/utils/soulProfile/ficha/buildSheet.ts`, `src/utils/soulProfile/ficha/cascata.ts`, `src/utils/soulProfile/ficha/skills.ts`, `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/ritualAnswers.ts`, `src/utils/soulProfile/types.ts`
**Régua:** `derivedElements.test.ts`

### `src/utils/soulProfile/essenceLabels.ts`
**Dono de:** Nome de exibição PT/EN da essência dominante (elemento base ou combo).
**Exports:**
- `essenceEn(id: string): string | undefined` (novo, 01/10/2026) — nome EN por id: `DERIVED_EN`, depois `COMBO_EN` (5 combinações de 4 elementos que o roster de chefes `data/bossRoster.ts` cita: `sinfonia`, `furacao`, `selva`, `nucleo`, `juizo_final`; nomes EN aprovados pelo dono, leva `poderosos`), depois `BASE_EN`. `essenceHasEn` e `essenceLabel` passaram a delegar a ele.
- `PROFISSAO_EN` — tabela/dado de configuração (ver código; 5+ linhas).
- `function essenceHasEn(id: string): boolean` — O id tem par EN? (para o teste de idioma — cognatos como "Lava" são idênticos nos dois, então comparar strings daria falso positivo).
- `function essenceLabel(candidate: DominantElementCandidate, isPt: boolean): string` — Nome de exibição da essência dominante (base ou combo), no idioma pedido.
- `function baseElementLabel(id: string, isPt: boolean): string` — Par PT/EN do nome de um elemento base do class-system.
**Chamado por:** `src/utils/soulProfile/ficha/classTitle.ts`, `src/utils/soulProfile/ficha/skills.ts`, `src/utils/soulProfile/index.ts`
**Régua:** nenhuma (`ls src/utils/soulProfile/essenceLabels*.test.ts` vazio).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const comboPt = (id: string): string | undefined => COMBO_PT[id];` — função. Nome PT de um combo/lote 5 por id; 'undefined' se não houver.

### `src/utils/soulProfile/ficha/buildSheet.ts`
**Dono de:** Monta a ficha de UM estágio a partir dos eixos — orçamento de pontos, curva por estágio, boost de Rebirth.
**Exports:**
- `CLASS_DATA` — `snapshotJson as unknown as ClassSystemSnapshot`
- `ROOKIE_BUDGET` — `{ elementos: 28, escolasDistribuidas: 14, evocacaoFixo: 4, recursos: 8, talentoRanks: 10, profissao: 6, }`
- `STAGE_MULTIPLIER` — Curva acelerada de orçamento por estágio — o último salto é o maior, como as curvas de poder do gênero costumam ler.
- `ELEMENT_ORCAMENTO_BY_STAGE` — ORÇAMENTO DE ELEMENTOS por estágio — curva própria, mais funda que o multiplicador geral, porque é ela que faz a CASCATA geracional acontecer: destravar um par exige ~50 pontos em cada componente (marco de 100 de orçamento do class-system), e só perfis concentrados de mega/ultra (…)
- `RebirthBoost` (interface) — RENASCIMENTO (`utils/rebirth.ts`): quem renasceu joga com um orçamento maior em TODOS os estágios — é essa multiplicação, e não um bônus solto, que faz "mais pontos no primeiro nível e, por consequência, nos próximos" ser verdade por construção.
- `ALLOC_FRACTION` — `0,25`, fatia do orçamento de elementos que o JOGADOR redistribui quando há `plano`; o resto roda o caminho automático de sempre.
- `ElementPlan` (type) — `Partial<Record<ElementoBaseId, number>>`; pesos relativos por elemento BASE, nunca pontos prontos nem id de PAR (o par continua vindo só da cascata).
- `function buildFicha( nome: string, oracle: OracleAxes, stage: FichaStage = 'rookie', seedKey: string = nome, boost?: RebirthBoost, plano?: ElementPlan, fracaoPlano?: number): Ficha` — Ficha de UM estágio a partir dos eixos. Determinística por `seedKey`. Sem `plano`, comportamento idêntico ao de antes do 6º parâmetro (há teste travando estágio por estágio). O 7º parâmetro `fracaoPlano` (PR15) troca a fatia do plano (`PESO_COMPORTAMENTO` de `comportamento.ts`); sem ele vale `ALLOC_FRACTION`.
**Desde 28/09/2026:** a constante interna `ALIGNMENT_SCHOOL_WEIGHT` (0,15) faz o CAMINHO alimentar bênção (benevolência + ½ harmonia) e maldição (poder + ½ harmonia) para TODA ficha, não só a de suporte — 7 classes que exigem uma delas ≥10–15 nunca apareciam. O piso de liderança da escola do papel dominante continua valendo.
**Chamado por:** `src/utils/rebirth.ts`, `src/utils/soulProfile/ficha/capture.ts`, `src/utils/soulProfile/ficha/fromInput.ts`, `src/utils/soulProfile/ficha/skills.ts`, `src/utils/soulProfile/index.ts`
**Régua:** `escolaFidelidade.test.ts` (a escola segue o papel dominante — fidelidade 100 % em `fisico`/`tanque`/`alcance`/`magico`/`suporte`), `buildSheet.aloc.test.ts` (T-SOMA, T-LEGAL, identidade sem plano, profissão estável), `buildSheet.piso.test.ts` (T-PISO — **REPROVOU**: a régua de §10.2 da spec (≥95 %) mede 49,7 % e NÃO foi movida; o teste trava os valores MEDIDOS como piso de regressão (`PISO_MEDIDO_ESTRITO` 0.49, `PISO_MEDIDO_NAO_DESASTRE` 0.82) e a divergência está no cabeçalho do teste e no bloco WP4.23 de `ledger/permanencia.md`).
**Aviso do arquivo (22/09/2026):** `DOMINANT_SCHOOL_LEAD` = **1,15** (constante interna, não exportada) é um **piso de liderança**: a escola do papel DOMINANTE (`ROLE_TO_ESCOLA[oracle.dominantRole]`; em `suporte`, `benca` ou `maldicao` conforme `bencaFraction`/`maldicaoFraction`) passa a valer pelo menos 1,15× a maior rival antes do `apportion`. Sem ele a soma de fatias era estruturalmente viciada — `fisico` e `tanque` apontam os dois para `combate_fisico` e a fatia de `suporte` é rachada entre duas escolas —, e `combate_fisico` dominava **100 %** das fichas medidas: fidelidade papel→escola de **0 %** para `alcance`, `magico` e `suporte`. 1,15 e não mais: a liderança fica inequívoca depois do arredondamento e as outras escolas continuam visíveis na ficha. O piso **não** achata a população — quem decide a frequência das escolas continua sendo a distribuição de PAPÉIS.
**Regra de negócio:** O Renascimento multiplica o orçamento da ficha em todos os estágios (1.5×, nunca 2×). A alocação manual de elemento (`ALLOC_FRACTION`, `ElementPlan`) é código **PARQUEADO PARA A v2.0** (decisão do dono, 22/09/2026) — inerte: nenhum chamador passa `plano`, sem campo no save, sem tela. A profissão nunca enxerga o `plano` (recalcula a escala rookie automática quando ele existe), para que mover uma barra não re-role o ofício. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/soulProfile/ficha/capture.ts`
**Dono de:** Poder de captura e a lista de criaturas capturáveis do class-system para uma ficha.
**Exports:**
- `function poderCaptura(ficha: Ficha, criatura: CriaturaSnapshot): number` — O poder de captura da ficha sobre uma criatura, pela afinidade elemental e pela escola Evocação.
- `CapturaAvaliacao` (interface) — campos: `id`, `criatura`, `capturavel`, `poder`.
- `function avaliarCaptura(ficha: Ficha, id: string, criatura: CriaturaSnapshot): CapturaAvaliacao` — Uma criatura é capturável por esta ficha? Exige Evocação > 0 e afinidade elemental; compara o poder de captura ao `poderBase` da criatura.
- `function capturableCreatures(ficha: Ficha): CapturaAvaliacao[]` — Todas as criaturas capturáveis do class-system para esta ficha, ordenadas por `poderBase` decrescente.
- `function selectCompanion(ficha: Ficha, seedKey: string): CapturaAvaliacao | null` — Companheiro inicial: sorteio semeado sobre TODO o conjunto capturável, não sempre a captura mais forte — devolver sempre a mais forte fazia só 9 das criaturas do registro aparecerem como companheiro de alguém (medido no laboratório). Determinístico por `seedKey`.
**Chamado por:** `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/pipeline.ts`
**Régua:** `capture.test.ts` (desde 28/09/2026 — antes, nenhuma; só cobertura indireta via `pipeline.test.ts`).
**Regra de negócio:** Companheiro capturável exige Evocação > 0 e afinidade elemental. ⚠️ **Até 28/09/2026 o resultado de `selectCompanion` era descartado em todo call-site de produção** (calculado e nunca mostrado); hoje o nome vira a última frase da bio do reveal via `OracleInput.companionName` (ver `oracle.ts`). [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/soulProfile/ficha/cascata.ts`
**Dono de:** A cascata geracional: o que cada elemento base alimenta em pares e sinergias.
**Exports:**
- `DIVISOR_CASCATA_PAR` — Espelhos dos diais de `Class-System/src/registry/geracoes.ts` (gen 1–2).
- `LIMIAR_DESTRAVAMENTO_PAR` — `10`
- `CUSTO_PONTO_BASE` — `1`
- `CUSTO_PONTO_PAR` — Paridade com os pais ({1,2,3,4} no class-system pós-auditoria): +1 nível no par via direto custa o mesmo que +1 em cada componente.
- `SinergiaAlvoUnico` (interface) — Uma sinergia de ALVO ÚNICO: `de` empurra `floor(pontos razao)` para `para`. Dado do class-system, não regra escrita aqui.
- `SINERGIAS_ALVO_UNICO` — `(fixturesJson as { sinergiasAlvoUnico: SinergiaAlvoUnico[] }).sinergiasAlvoUnico`
- `CascataPar` (interface) — campos: `def`, `passivos`, `destravado`.
- `function alimentoDasBases( bases: Partial<Record<ClassElementId, number>>): Partial<Record<ClassElementId, number>>` — O que cada base efetivamente ALIMENTA na cascata: pontos diretos mais o transbordo das sinergias de alvo único que apontam para ela.
- `function cascataDosPares( bases: Partial<Record<ClassElementId, number>>): CascataPar[]` — A cascata de todos os pares tocados pela ficha (passivos > 0).
**Chamado por:** `src/utils/arena.ts`, `src/utils/soulProfile/ficha/buildSheet.ts`, `src/utils/soulProfile/ficha/skills.ts`, `src/utils/soulProfile/index.ts`
**Régua:** `cascata.parity.test.ts`

### `src/utils/soulProfile/ficha/classTitle.ts`
**Dono de:** A classe/arquétipo (dos 79 do class-system) de cada estágio, determinística pela ficha.
**Exports:**
- `ClassTitle` (interface) — campos: `nome`, `origem`, `sigilo?` — chave do sigilo da classe (`utils/sigilArt.ts`), que a Ficha desenha a 48 no canto superior esquerdo do visor (canvas Pet, D-P4). Opcional: cache `soulmonClassTitles` anterior a 20/09/2026 não tem o campo, e sem ele a Ficha não desenha sigilo nenhum (nunca inventa).
- `CLASS_TITLE_EN` — Tradução EN dos 79 arquétipos do class-system, por ID (estável). O PT vem direto do motor — não duplicado aqui.
- `function sigiloDaClasse(condicao: CondicaoLike | undefined, ficha: Ficha, dominantElement?: string): string` — pura e determinística: sigilo = escola de maior limiar da condição do arquétipo; sem escola, o elemento de maior limiar; sem nenhum dos dois, o elemento base dominante da ficha (o mesmo que nomeia o "Adepto de …" genérico). `dominantElement` (opcional, 28/09/2026) só é repassado à função interna `elementoBaseDominante`, que o PREFERE quando é um dos 6 nomes compartilhados com o sistema de 8 elementos do Oráculo (fogo/agua/terra/ar/sombra/luz) — antes, bio do reveal e card do Pet discordavam em ~50% dos perfis no rookie.
- `function computeClassTitle(ficha: Ficha, dominantElement?: string): Promise<ClassTitle>` — Classe de UM estágio. (`dominantElement` opcional desde 28/09/2026 — ver `sigiloDaClasse`; sem ele, comportamento idêntico ao anterior.) Determinística: função da ficha (que já é função da identidade), então reroll não troca a classe — mesmo padrão das skills. ⚠️ **Desde 22/09/2026 a escolha entre os arquétipos CONQUISTADOS mudou** (`melhorArquetipo(lista, ficha.nome)`, interna): era sempre o de condição mais específica, e agora é determinística pela IDENTIDADE entre os qualificados — `hashString(ficha.nome) % lista.length` sobre a lista ordenada por `id` (a ordenação é o que torna o resultado independente da ordem em que o motor devolve a lista). `especificidade` virou o **desempate fino**, não mais o critério único. Preenche `sigilo` via `sigiloDaClasse` nos ramos `arquetipo`/`diluido`; no `generico`, `sigilo` é o próprio elemento dominante.
- `function computeClassTitlesAllStages( fichaByStage: Record<string, Ficha>, dominantElement?: string): Promise<Record<string, ClassTitle>>` — `computeClassTitle` pra todos os estágios de uma vez.
**Chamado por:** `src/components/PetPage.tsx` (passa o `dominantElement` de `buildFichaESkills`), `src/contexts/GameStateContext.tsx` (só o tipo), `src/utils/soulProfile/pipeline.ts`
**Régua:** `classTitle.test.ts` (inclui, desde 28/09/2026, a concordância bio × card do rookie), `classeOcorrencia.test.ts` (quantas das 79 classes o jogo realmente usa)

### `src/utils/soulProfile/ficha/companheiro.ts`
**Dono de:** O nome PT+EN do companheiro capturado e a redução do resultado de `capture.ts` ao que se MOSTRA (Fase 3 do Oráculo, decisão 2 do `docs/PLANO-ORACULO.md` §9: companheiro visível e nomeado).
**Exports:**
- `COMPANHEIRO_EN` — 32/32 criaturas do registro, EN por `id` (o class-system é PT-only; o PT vem ao vivo de `CLASS_DATA.criaturas`).
- `CompanheiroVisivel` (interface) — campos: `id`, `nome` (LText). Só isso: nunca `poderBase`, `afinidades`, `familia` (ficha invisível, decisão 3).
- `function companheiroNome(id: string): LText`
- `function companheiroVisivel(captura: CapturaAvaliacao | null): CompanheiroVisivel | undefined`
**Chamado por:** `src/utils/soulProfile/pipeline.ts` (a bio EN passa a usar o nome EN), `src/components/PetPage.tsx` (seção "Quem anda junto", cache `soulmonCompanheiro` via `onCompanheiroComputed`).
**Régua:** `PetPage.companheiro.render.test.tsx` (32/32 com EN; nada de número/taxonomia na tela).
**Regra de negócio:** O companheiro é mecânica real (`capture.ts`) e aparece nomeado na Ficha, nunca como stat. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/soulProfile/ficha/fromInput.ts`
**Dono de:** Constrói a ficha dos 5 estágios + o par de skills de cada um, a partir do input do oráculo.
**Exports:**
- `FichaESkills` (interface) — campos: `fichaByStage`, `stageSkills`, `dominantElement` (desde 28/09/2026 — o elemento dominante da leitura, que a função já calculava em `oracleAxes` e descartava; serve pra reconciliar o card de classe com a bio).
- `function buildFichaESkills( input: OracleInput, seedKey: string): FichaESkills` — Constrói a ficha dos 5 estágios e o par de skills de cada um. `seedKey` é a identidade da pessoa (não o salt) — reroll não muda nada disto.
**Chamado por:** `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/pipeline.ts`, `src/components/PetPage.tsx`
**Régua:** nenhuma (`ls src/utils/soulProfile/ficha/fromInput*.test.ts` vazio).

### `src/utils/soulProfile/ficha/manifestacaoSave.ts`
**Dono de:** A FORMA da manifestação no save — `ManifestacaoDoEstagio`/`Manifestacao` e `sanitizeManifestacao`, sem dependência pesada. Separado de `manifestacao.ts` porque aquele importa o snapshot (`buildSheet.ts` → `oracle.ts`) e `essenceLabels.ts`; importá-lo do `GameStateContext` custava ~7 KB no chunk de entrada (`orcamentoDeBytes.contract.test.ts`).
**Exports:** `ManifestacaoDoEstagio` (interface), `Manifestacao` (type), `function sanitizeManifestacao(raw: unknown): Manifestacao | undefined`.
**Chamado por:** `src/contexts/GameStateContext.tsx` (load), `src/App.tsx` (só o tipo), `ficha/manifestacao.ts` (re-exporta).
**Régua:** `ficha/manifestacao.test.ts` (higienização).
**Regra de negócio:** o `?? padrão` do `CLAUDE.md` para um campo novo do save. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/soulProfile/ficha/manifestacao.ts`
**Dono de:** O que do class-system se MANIFESTA por estágio sem a ficha aparecer (Fase 3 do Oráculo, `docs/PLANO-ORACULO.md` §3 "nenhum cálculo novo sem manifestação"): talento dominante → fala (`utils/talentoVoice.ts`), profissão → masmorra (`utils/profissaoMasmorra.ts`).
**Exports:**
- `ManifestacaoDoEstagio` (interface) — campos: `talento` (id ou null), `profissao` (id ou null), `profissaoNome` (LText ou null, resolvido aqui para a masmorra não importar o snapshot).
- `Manifestacao` (type) — `Record<FichaStage, ManifestacaoDoEstagio>`.
- `function talentoDominante(ficha): string | null` — maior rank; empate pelo menor `id`.
- `function profissaoDaFicha(ficha): string | null`
- `function profissaoNome(id): LText | null`
- `function manifestacaoDaFicha(fichaByStage): Manifestacao`
- `function sanitizeManifestacao(raw: unknown): Manifestacao | undefined` — o `?? padrão` do load do save.
**Chamado por:** `src/App.tsx` (efeito na primeira abertura com perfil: `buildFichaESkills` → `manifestacaoDaFicha` → cache `soulmonManifestacao`; passa `talento` ao `CompanionHUD` e `profissao`/`profissaoNome` ao `AreaView` → `DungeonGame`), `src/contexts/GameStateContext.tsx` (`sanitizeManifestacao` no load).
**Régua:** `manifestacao.test.ts` (65/65 talentos com fala, 11/11 profissões com jeito, tom, higienização).
**Regra de negócio:** Ficha invisível; só o id e a palavra pronta saem daqui. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/soulProfile/ficha/realEngine.ts`
**Dono de:** Monta o `Personagem` real do class-system e roda a progressão sobre ele.
**Exports:**
- `RealPersonagem` (interface) — campos: `engine`, `personagem`, `prog`.
- `function buildRealPersonagem(ficha: Ficha): Promise<RealPersonagem>` — Monta o `Personagem` real e roda `calcularProgressao` sobre ele.
**Chamado por:** `src/utils/soulProfile/ficha/classTitle.ts`, `src/utils/soulProfile/ficha/realSkillPower.ts`
**Régua:** nenhuma (`ls src/utils/soulProfile/ficha/realEngine*.test.ts` vazio).

### `src/utils/soulProfile/ficha/realSkillPower.ts`
**Dono de:** Enriquece o par de skills de um estágio com o poder REAL calculado pelo motor do class-system.
**Exports:**
- `function withRealPower(ficha: Ficha, skills: StageSkills): Promise<StageSkills>` — Enriquece o par básica/especial de UM estágio com `poder` real. Chamada só pela página do Pet (recomputa sob demanda); o par qualitativo continua sendo a fonte usada por `pipeline.ts`/testes, que não precisam do motor pesado só para rotular custo baixo/alto.
- `function withRealPowerAllStages( fichaByStage: Record<string, Ficha>, stageSkills: Record<string, StageSkills>): Promise<Record<string, StageSkills>>` — Aplica `withRealPower` a todos os estágios de uma vez.
**Chamado por:** `src/components/PetPage.tsx`
**Régua:** `realSkillPower.test.ts`

### `src/utils/soulProfile/ficha/skills.ts`
**Dono de:** O par de skills (básica/especial) de cada estágio, determinístico pela ficha.
**Exports:**
- PR14/PR15 (Combate v3): `RAIO_AREA_BASE_METROS` (4) · `ESCOLAS_DE_AREA` (`conjuracao`, `longo_alcance`) · `areaDaEscola(escola)` (círculo de 4 m ou alvo único) · `escolaDominante(ficha)` · `elementosDoStage(ficha)` · `perfilDaFicha(ficha, galhos?)` (o `PerfilEstagio` do estágio, base da ficha que reage ao comportamento) · `elementoNomeDe` (reexport).
- `SkillText` (interface) — campos: `pt`, `en`.
- `StageSkill` (interface) — campos: `tipo`, `nome`, `descricao`, `elementoId`, `elementoNome`, `escolaId`, `recursoId`, `area`, `familia` (PR9: uma das 7 do núcleo), `forma` (PR9: melee/ranged), `custo`, `poder`.
- `elementoNomeDe(id)` / `escolaDominante(ficha)` — o rótulo EN/PT do elemento e a escola distribuída dominante (exportados no PR9).
- `StageSkills` (interface) — campos: `basica`, `especial`.
- `function buildStageSkills( ficha: Ficha, stage: FichaStage, seedKey: string, usados?: Set<string>, tendencia?: string): StageSkills` — O par básica/especial de UM estágio. Determinístico por (ficha, seedKey).
- `function buildAllStageSkills( fichaByStage: Record<FichaStage, Ficha>, seedKey: string, tendencia?: string): Record<FichaStage, StageSkills>` — As skills de todos os estágios de uma vez (pipeline / persistência).
**Chamado por:** `src/components/nav/AreaView.tsx`, `src/components/arena/DueloSheet.tsx` (⚰️ antes `ActivitiesPage.tsx`, minimal-ui F5), `src/components/ArenaGame.render.test.tsx`, `src/components/ArenaGame.tsx`, `src/components/PetPage.tsx`, `src/contexts/GameStateContext.tsx`, `src/utils/arena.ts`, `src/utils/soulProfile/ficha/fromInput.ts`, `src/utils/soulProfile/ficha/realSkillPower.ts`, `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/pipeline.ts`
**Régua:** `src/utils/soulProfile/ficha/nomeEspecial.test.ts` (especial novo por estágio) e `src/utils/soulProfile/ficha/skills.area.test.ts`.

### `src/utils/soulProfile/ficha/estabilidadeFamilia.ts`
**Dono de:** A regra da família ESTÁVEL do especial (PR14, decisão do dono 07/10/2026): ela só é sorteada de novo quando o PERFIL muda forte (elemento dominante ou galho Poder/Harmonia/Benevolência dominante), com limiares nomeados em `LIMIARES` e teto de troca `TETO_TAXA_TROCA` (25% por evolução). Elemento e skill seguem recalculados a cada estágio. Puro, sem relógio.
**Exports:** `LIMIARES`, `TETO_TAXA_TROCA`, `perfilMudouForte`, `elementoMudouDeVerdade`, `galhoMudouDeVerdade`, `familiasDaJornada(entrada)`, `proximaFamilia(anterior, perfilAnterior, perfilAtual, base)` (PR15a: UM passo da jornada, sem recalcular as anteriores; `familiasDaJornada` é feita dele), `BaseFamilia`, `PerfilEstagio`.
**Chamado por:** `src/utils/soulProfile/ficha/skills.ts` (`buildAllStageSkills`), `src/utils/soulProfile/ficha/comportamento.ts` (`evoluirFicha`).
**Régua:** `src/utils/soulProfile/ficha/estabilidadeFamilia.test.ts`, `src/utils/soulProfile/ficha/nomeEspecial.test.ts`, `src/utils/soulProfile/ficha/comportamento.test.ts`

### `src/utils/soulProfile/ficha/comportamento.ts`
**Dono de:** A ficha que REAGE ao comportamento do jogador na evolução (PR15a, decisões do dono 07/10/2026): o que ele fez no estágio que termina (`attributesSinceLastEvolution`, a janela) vira um plano de elementos BASE que pesa `PESO_COMPORTAMENTO` do orçamento de elementos do estágio SEGUINTE (valor no fonte; o renascido segue com `ALLOC_FRACTION` em `buildSheet.ts`). Só mexe na DIREÇÃO, nunca no ORÇAMENTO (regra #16): o plano é normalizado (a janela ×10 dá a mesma ficha) e abaixo de `MIN_AMOSTRA` pontos é nulo — a ficha é então a de `buildFicha` sem plano, bit a bit; sem estágio anterior (rookie) também. Só ids BASE: o par continua exclusivo da cascata. Puro, sem save, relógio nem rede — a integração é o PR15b e o espelho no servidor o PR15c.
**Exports:** `PESO_COMPORTAMENTO`, `MIN_AMOSTRA`, `GALHO_PARA_ELEMENTO` (3 linhas × 17 bases, soma 1 por linha, calibrada com as afinidades de criatura do `classSystem.data.json` via `FAMILIAS_DO_GALHO`), `FAMILIAS_DO_GALHO`, `fatiasDaJanela`, `totalDaJanela`, `planoDoComportamento(janela)`, `evoluirFicha(entrada)` → `{ ficha, plano, perfil, familia, trocouFamilia, skills }`, `afinidadeDoSnapshotPorGalho` (só para a régua), tipos `JanelaComportamento`, `EstagioAnterior`, `EntradaEvolucao`, `SaidaEvolucao`.
**Perfil e família:** o `perfil` do estágio novo traz os elementos efetivos da ficha e, se a amostra bastou, os galhos da janela que o moldaram; o do rookie não tem galho, então a regra do galho só dispara a partir da 2ª evolução. A família vem de `proximaFamilia` (PR14). Estágio já vivido NÃO se recalcula aqui: quem grava e relê é o PR15b.
**Medido (N=2000 jornadas × 5 políticas, `comportamento.test.ts`):** troca de família agregada ≈15% por evolução (alvo ≤ `TETO_TAXA_TROCA`); quem mantém o foco (só-poder/harmonia/benevolência) e o uniforme ficam perto de 0%; o ALTERNANTE (troca o galho dominante a cada estágio, fidelidade 85%) troca em ≈75% das evoluções — é a regra do PR14 funcionando como desenhada, e o ponto para o dono olhar. O que o comportamento muda de fato é o ELEMENTO dominante (em 40–70% dos estágios, conforme a política), não a família.
**Chamado por:** `src/utils/soulProfile/ficha/comportamentoSimulacao.ts`. Sem consumidor de produção ainda (PR15b).
**Régua:** `src/utils/soulProfile/ficha/comportamento.test.ts` (tabela × snapshot, invariância a volume, amostra mínima, orçamento da ficha idêntico, idempotência, ficha de hoje sem plano, taxa de troca medida).

### `src/utils/soulProfile/ficha/comportamentoSimulacao.ts`
**Dono de:** O simulador do PR15a: N jornadas × 5 políticas de jogador (`POLITICAS`: uniforme, só-poder, só-harmonia, só-benevolência, alternante) modeladas por categoria de atividade (`CATEGORY_ATTRIBUTES`), cada uma passando por `evoluirFicha` nos 5 estágios e comparada com a mesma jornada sem comportamento. Puro (rng por parâmetro); só testes e runbook importam.
**Exports:** `POLITICAS`, `PoliticaId`, `FIDELIDADE`, `ALIMENTACOES_MIN`, `ALIMENTACOES_MAX`, `janelaDaPolitica`, `simularJornada`, `medirPoliticas`, `EstagioSimulado`, `MedidaPolitica`.
**Chamado por:** `src/utils/soulProfile/ficha/comportamento.test.ts`.
**Régua:** `src/utils/soulProfile/ficha/comportamento.test.ts`

### `src/utils/fichaJornada.ts` e `src/utils/soulProfile/ficha/jornadaRefresh.ts` (PR15b)

**Papel:** liga o núcleo do comportamento (`comportamento.ts`) ao jogo. `fichaJornada.ts` é o dono do REGISTRO `GameState.fichaJornada` (módulo leve, importado estático pelo `App.tsx`): `registrarEstagio` grava a janela `attributesSinceLastEvolution` sob o estágio que NASCE, uma vez e imutável (reevoluir devolve a mesma referência — anti-reroll); `sanitizeFichaJornada` higieniza no load; `completarEstagios` preenche o espelho derivado (plano, família). `jornadaRefresh.ts` (import dinâmico) refaz os caches da ficha (skills com poder real, classes, companheiro, manifestação) a partir do registro depois da evolução. A derivação em si é `buildFichaESkills(input, seedKey, jornada?)` em `ficha/fromInput.ts`: sem registro a ficha é a de antes, bit a bit.

**Régua:** `src/utils/fichaJornada.test.ts`

### `src/utils/soulProfile/ficha/nomeEspecial.ts`
**Dono de:** A família do efeito e o nome próprio do ESPECIAL de cada estágio (PR9), por regra determinística: sem IA e sem rede, o perfil não sai do aparelho. Cada estágio gera um NOME novo; a família é estável (PR14).
**Exports:**
- `SUBSTANTIVOS_ESPECIAL` — o léxico EN/PT por família (8 por família, disjunto do da básica).
- `PESO_FAMILIA_ESCOLA`, `AFINIDADE_ELEMENTO` — as tabelas que inclinam a família (escola, elemento, tendência do perfil).
- `familiaDoEspecial(entrada): SpecialFamily` — sorteio ponderado e determinístico; `excluir` tira a família em vigor quando ela troca (PR14: a família é estável, `familiasUsadas` saiu).
- `nomeDoEspecial(entrada, evitarEn?)`, `descricaoDoEspecial(familia, elemento, recurso)` — nome e descrição `{en,pt}`.
- `nomeEspecialInimigo(elemento, seed)` — o nome do especial de um inimigo (dano direto), pela identidade dele.
**Chamado por:** `src/utils/soulProfile/ficha/skills.ts`, `src/utils/combatFx.ts`.
**Régua:** `src/utils/soulProfile/ficha/nomeEspecial.test.ts`, `src/components/especial.pr9.screens.test.tsx`

### `src/utils/soulProfile/ficha/elementoNome.ts`
**Dono de:** O nome PT/EN de um elemento (base ou par derivado) e a lista fechada dos conhecidos (PR9b); saiu de `skills.ts`, que o re-exporta, para o nome do especial do oponente no PvP resolver sem puxar a ficha.
**Exports:**
- `elementoNomeDe(id: string): TextoPar` e `elementoConhecido(id: unknown): boolean`.
**Chamado por:** `src/utils/soulProfile/ficha/skills.ts`, `src/utils/soulProfile/ficha/nomeEspecial.ts`.
**Régua:** `functions/api/duel.nome.test.js`

### `src/utils/soulProfile/ficha/strikeForm.ts`
**Dono de:** A tabela escola × papel → forma do golpe (`SCHOOL_STRIKE_FORM`), tirada de `combatFx.ts` no PR9 para `StageSkill.forma` não puxar a arte de FX. `combatFx` a re-exporta.
**Exports:**
- `StrikeForm`, `SkillRole` (types) e `SCHOOL_STRIKE_FORM`.
**Chamado por:** `src/utils/combatFx.ts`, `src/utils/soulProfile/ficha/skills.ts`.
**Régua:** `src/utils/combatFx.test.ts`

### `src/utils/soulProfile/ficha/stageSkillsFor.ts`
**Dono de:** O par de skills da ficha do estágio ATUAL do pet, num lugar só para as telas de luta (PR1b/B2).
**Exports:**
- `fichaStageOf(evolutionStage: string): FichaStage` — estágio da ficha; os dois de bebê caem em `rookie`.
- `FichaSkills` (type) — `Partial<Record<FichaStage, StageSkills>>`.
- `stageSkillsFor(skills, evolutionStage): StageSkills | undefined` — o `skills?.[stage]` da Arena, igual em Masmorra, Pesadelo e Duelo.
**Chamado por:** `src/components/ArenaGame.tsx`, `src/components/DuelScreen.tsx`, `src/components/DungeonGame.tsx`, `src/components/NightmareBattle.tsx`, `src/components/TournamentPage.tsx`.
**Régua:** `src/components/strikeForm.pr1b.screens.test.tsx`

### `src/utils/soulProfile/ficha/types.ts`
**Dono de:** Tipos da ficha de personagem: elementos, escolas, recursos, profissões, criaturas, gerações.
**Exports:**
- `ElementoBaseId` (type) — `ClassElementId`
- `EscolaId` (type) — `| 'combate_fisico' | 'longo_alcance' | 'evocacao' | 'conjuracao' | 'benca' | 'maldicao'`
- `EscolaSkillId` (type) — `Exclude<EscolaId, 'evocacao'>`: as 5 escolas que têm skill (PR9b). `ESCOLAS_SKILL`, `ESCOLA_SKILL_PADRAO` (`conjuracao`) e `escolaSkillSegura(id)` (o que não é das 5 vira a padrão) moram em `ficha/types.ts`; toda tabela do combate (`SCHOOL_STRIKE_FORM`, `PESO_FAMILIA_ESCOLA`, `ROLE_SHAPE`, `ESCOLA_FAMILY_PADRAO`) é indexada por ela.
- `RecursoId` (type) — `'mana' | 'fe' | 'furia' | 'soullink' | 'ressonancia'`
- `ProfissaoId` (type) — `| 'ferreiro' | 'tecelao' | 'artesao' | 'joalheiro' | 'alquimista' | 'curtidor' | 'encantador' | 'escriba' | 'cozinheiro' | 'luthier' | 'cartografo'`
- `TalentoSnapshot` (interface) — campos: `nome`, `ranksMaximos`, `requisito`, `exclusivoCom`.
- `ProfissaoSnapshot` (interface) — campos: `nome`, `fatoresElementos`, `fatoresEscolas`.
- `CriaturaSnapshot` (interface) — campos: `nome`, `familia`, `afinidades`, `poderBase`.
- `GeracoesSnapshot` (interface) — Diais da alocação geracional, copiados do `taxonomy.json` v2 do class-system (que os gera de `src/registry/geracoes.ts`).
- `ClassSystemSnapshot` (interface) — campos: `_provenance`, `escolas`, `recursos`, `profissoes`, `talentos`, `criaturas`, `familias`, `geracoes`.
- `Ficha` (interface) — A ficha de personagem que a distribuição monta para UM estágio.
- `FichaStage` (type) — `'rookie' | 'champion' | 'ultimate' | 'mega' | 'ultra'`
- `FICHA_STAGE_ORDER` — `['rookie', 'champion', 'ultimate', 'mega', 'ultra']`
**Chamado por:** `src/utils/rebirth.ts`, `src/utils/arena.ts`, `src/contexts/GameStateContext.tsx`, `src/components/RebirthModal.tsx`, `src/components/PetPage.tsx`, `src/components/nav/AreaView.tsx`, `src/components/arena/DueloSheet.tsx` (⚰️ antes `ActivitiesPage.tsx`), `src/components/ArenaGame.tsx`, `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/pipeline.ts`, `src/utils/soulProfile/ficha/classTitle.ts`, `src/utils/soulProfile/ficha/realEngine.ts`, `src/utils/soulProfile/ficha/fromInput.ts`, `src/utils/soulProfile/ficha/skills.ts`, `src/utils/soulProfile/ficha/buildSheet.ts`, `src/utils/soulProfile/ficha/capture.ts`, `src/utils/soulProfile/ficha/realSkillPower.ts`
**Régua:** nenhuma (`ls src/utils/soulProfile/ficha/types*.test.ts` vazio).

### `src/utils/soulProfile/identity.ts`
**Dono de:** A chave de identidade estável do perfil (sem o salt) — mesma leitura para quem repete as respostas.
**Exports:**
- `function identityKey(input: OracleInput): string` — Identidade estável — NÃO inclui o salt, de propósito. As respostas do ritual entram SEMPRE (não só na ausência do teste de 20): mesma data de nascimento com respostas diferentes é outra pessoa para a ficha.
**Chamado por:** `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/pipeline.ts`, `src/components/PetPage.tsx`
**Régua:** nenhuma (`ls src/utils/soulProfile/identity*.test.ts` vazio).

### `src/utils/soulProfile/index.ts`
**Dono de:** O BARREL do `soulProfile` — reexporta tudo que o pipeline e a UI (`OraclePage`) consomem por import dinâmico.
**Exports:**
- `buildSoulProfile` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `generateOracleAxes` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `items` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `totalItems` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `likertItems` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `forcedChoiceItems` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `scenarioItems` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `scoreProfile` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `computeValidity` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `isComplete` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `answeredCount` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `traitLabels` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `traitLevelLabels` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `jungAxisLabels` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `numberMeanings` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `TRAIT_DIMENSIONS` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `JUNG_AXES` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `computeNatalChart` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `signOf` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `degreeInSign` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `formatPosition` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `localToUtc` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `SIGNS` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `SIGN_ELEMENT` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `SIGN_MODALITY` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `SIGN_POLARITY` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `computeNumerology` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `reduce` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `normalizeName` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `CITIES` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `cityLabel` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `cityName` (re-export, desde 30/09/2026) — idem, de `./cities`.
- `searchCities` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `computeDominantClassElements` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `CLASS_ELEMENT_ORDER` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `generateOracleComplete` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `identityKey` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `applyRitualAnswers` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `buildFichaESkills` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `buildFicha` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `CLASS_DATA` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `ROOKIE_BUDGET` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `STAGE_MULTIPLIER` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `ELEMENT_ORCAMENTO_BY_STAGE` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `cascataDosPares` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `DIVISOR_CASCATA_PAR` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `LIMIAR_DESTRAVAMENTO_PAR` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `CUSTO_PONTO_PAR` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `poderCaptura` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `avaliarCaptura` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `capturableCreatures` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `selectCompanion` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `FICHA_STAGE_ORDER` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `selectBestiaryCreature` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `selectBestiaryLineage` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `speciesProximity` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `BESTIARY_POOL` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `BESTIARY_PROVENANCE` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `essenceLabel` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `baseElementLabel` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `PROFISSAO_EN` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `buildStageSkills` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `buildAllStageSkills` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `SoulOnboardingData` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `SoulProfile` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `OracleAxesInput` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `Answer` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `Answers` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `Item` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `LikertItem` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `LikertValue` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `ForcedChoiceItem` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `ScenarioItem` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `PersonalityProfile` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `TraitDimension` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `TraitLevel` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `TraitScore` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `JungAxis` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `ValidityIndices` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `NatalChart` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `PlacedBody` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `Sign` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `BirthData` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `NumerologyMap` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `NumberResult` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `City` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `DominantElementCandidate` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `ClassElementId` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `OracleAxes` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `OracleComplete` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `CascataPar` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `Ficha` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `FichaStage` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `BestiaryCreature` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `BestiaryPick` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `StageSkill` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `StageSkills` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `SkillText` (type re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
**Chamado por:** `src/components/OraclePage.tsx (import dinâmico)`, `src/components/SoulmonOnboarding.tsx (import dinâmico)`
**Régua:** nenhuma (`ls src/utils/soulProfile/index*.test.ts` vazio).

### `src/utils/soulProfile/numerology.ts`
**Dono de:** Numerologia pitagórica COMPLETA, portada de `teste-personalidade` — substitui os 4 números que `oracle.ts` calculava no caminho legado.
**Exports:**
- `MasterNumber` (type) — `11 | 22 | 33`
- `MASTER_NUMBERS` — `[11, 22, 33]`
- `KARMIC_DEBT_NUMBERS` — `[13, 14, 16, 19]`
- `function normalizeName(name: string): string` — Strips diacritics and non-letters, uppercasing the result.
- `function reduce(n: number, preserveMaster = true): number` — Reduces to a single digit, preserving master numbers 11/22/33.
- `NumberResult` (interface) — campos: `value`, `rawTotal`, `isMaster`, `karmicDebt`.
- `NumerologyMap` (interface) — campos: `normalizedName`, `lifePath`, `expression`, `soulUrge`, `personality`, `birthday`, `maturity`, `balance`, `personalYear`, `personalYearReference`, `karmicLessons`, `hiddenPassion`, `digitFrequency`, `challenges`, `pinnacles`, `karmicDebts`.
- `function computeNumerology(fullName: string, birthDate: string, referenceYear: number): NumerologyMap` — Numerologia pitagórica COMPLETA (caminho de vida, expressão, alma, personalidade, destino, números mestres/kármicos) a partir de nome e data de nascimento.
**Chamado por:** `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/profile.ts`
**Régua:** `numerology.test.ts`

### `src/utils/soulProfile/personality/labels.ts`
**Dono de:** Rótulos PT/EN dos traços, níveis, eixos junguianos e significados numerológicos.
**Exports:**
- `traitLabels` — tabela/dado de configuração (ver código; 41+ linhas).
- `traitLevelLabels` — tabela/dado de configuração (ver código; 7+ linhas).
- `jungAxisLabels` — tabela/dado de configuração (ver código; 30+ linhas).
- `numberMeanings` — Significado simbólico de cada número da numerologia (inclui os mestres).
**Chamado por:** `src/App.tsx`, `src/components/CompanionHUD.tsx`, `src/components/OraclePage.tsx`, `src/utils/careRules.ts`, `src/utils/soulProfile/index.ts`
**Régua:** nenhuma (`ls src/utils/soulProfile/personality/labels*.test.ts` vazio).

### `src/utils/soulProfile/personality/questions.ts`
**Dono de:** Os itens do questionário psicométrico (Likert, escolha forçada, cenário).
**Exports:**
- `items` — `interleave()`
- `totalItems` — `items.length`
- `likertItems` — `likert`
- `forcedChoiceItems` — `forcedChoice`
- `scenarioItems` — `scenarios`
**Chamado por:** `src/components/OraclePage.tsx`, `src/components/SoulmonOnboarding.copyRitual.render.test.tsx`, `src/components/SoulmonOnboarding.tsx`, `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/personality/scoring.ts`
**Régua:** nenhuma (`ls src/utils/soulProfile/personality/questions*.test.ts` vazio).

### `src/utils/soulProfile/personality/scoring.ts`
**Dono de:** Pontuação do questionário: Big Five + Honestidade-Humildade + eixos junguianos + índices de validade.
**Exports:**
- `function isComplete(answers: Answers): boolean` — Todos os itens do questionário psicométrico foram respondidos?
- `function answeredCount(answers: Answers): number` — Quantos itens já têm resposta.
- `function scoreProfile(answers: Answers): PersonalityProfile` — Every item format is reduced to the same currency: points earned out of points available, on a 0-4 scale per item. That keeps Likert, forced-choice and scenario items commensurable without one format silently dominating.
- `function computeValidity(answers: Answers): ValidityIndices` — Response-style checks. None of these say anything about personality; they say whether the answers can be read as a personality result at all.
**Chamado por:** `src/components/OraclePage.tsx`, `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/profile.ts`
**Régua:** `scoring.test.ts`

### `src/utils/soulProfile/personality/types.ts`
**Dono de:** Tipos do modelo de personalidade: dimensões, tipos de item, respostas, índices de validade.
**Exports:**
- `TraitDimension` (type) — Trait model: the five factors of the Big Five plus Honesty-Humility, the sixth factor that HEXACO adds and that repeatedly emerges in lexical studies across languages (Ashton & Lee, 2007).
- `JungAxis` (type) — `"EI" | "SN" | "TF" | "JP"`
- `Dimension` (type) — `TraitDimension | JungAxis`
- `TRAIT_DIMENSIONS` — `[ "openness", "conscientiousness", "extraversion", "agreeableness", "neuroticism", "honestyHumility", ]`
- `JUNG_AXES` — `["EI", "SN", "TF", "JP"]`
- `ItemKind` (type) — `"likert" | "frequency" | "forced-choice" | "scenario"`
- `LikertItem` (interface) — Agreement item, answered on a 1-5 Likert scale.
- `ForcedChoiceItem` (interface) — Ipsative item: the respondent picks the option that fits better.
- `ScenarioItem` (interface) — Situational item: one stem, four reactions loading on several traits.
- `Item` (type) — `LikertItem | ForcedChoiceItem | ScenarioItem`
- `LikertValue` (type) — `1 | 2 | 3 | 4 | 5`
- `Answer` (type) — Answer payloads keyed by item id.
- `Answers` (type) — `Record<string, Answer>`
- `TraitLevel` (type) — `"very-low" | "low" | "moderate" | "high" | "very-high"`
- `TraitScore` (interface) — campos: `dimension`, `score`, `level`, `facets`.
- `JungAxisScore` (interface) — campos: `axis`, `score`, `pole`, `clarity`.
- `JungTypeResult` (interface) — campos: `code`, `axes`, `weakAxes`.
- `ValidityIndices` (interface) — Response-style indices. These do not measure personality — they measure whether the protocol can be trusted, which is standard practice in self-report inventories.
- `PersonalityProfile` (interface) — campos: `traits`, `jung`, `validity`, `traitPoints`, `answeredCount`, `totalItems`.
**Chamado por:** `src/utils/oracleDraft.ts`, `src/components/SoulTestItem.tsx`, `src/components/OraclePage.tsx`, `src/components/SoulmonOnboarding.tsx`, `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/profile.ts`, `src/utils/soulProfile/personality/labels.ts`, `src/utils/soulProfile/personality/questions.ts`, `src/utils/soulProfile/personality/scoring.ts`
**Régua:** nenhuma (`ls src/utils/soulProfile/personality/types*.test.ts` vazio).

### `src/utils/soulProfile/perfisSinteticos.ts`
**Dono de:** Os perfis sintéticos das RÉGUAS DE OCORRÊNCIA do oráculo — nome e nascimento sorteados por RNG semeado de quem chama.
**Exports:**
- `function nomeSintetico(rng: () => number): string` — Nome completo de três partes, sorteado de três pools separados (30 × 25 × 15 = 11.250 combinações), para que cada perfil tenha numerologia PRÓPRIA.
- `function nascimentoSintetico(rng: () => number): NascimentoSintetico` — Data e hora numa janela de 1955–2009. A janela é ampla de propósito: os planetas lentos (Plutão, Netuno, Urano) mal se movem numa década, e é deles que sai a âncora dos 11 elementos cósmicos em `axes.ts`.
- `interface NascimentoSintetico` — `{ birthDate, birthTime }`.

⚠️ **Existe por causa de um erro de medição real (22/09/2026).** As primeiras medições de balanceamento usaram nomes formulaicos (`Perfil 1 Teste`, `Ana Silva 0`). Como `normalizeName` só preserva A–Z, **o índice é descartado** — e centenas de perfis herdavam UMA única numerologia, que alimenta alinhamento e elemento. O tamanho do erro, medido trocando só o prefixo do nome: `harmonia` como alinhamento dominante saltou de **57,7% para 7,0%**. Régua de ocorrência do oráculo usa este módulo; nome com índice não é amostra, é um perfil repetido.

**Chamado por:** `src/utils/soulProfile/classeElementoOcorrencia.test.ts`, `src/utils/soulProfile/elementoOcorrencia.test.ts`, `src/utils/soulProfile/ficha/classeOcorrencia.test.ts`, `src/utils/soulProfile/ficha/escolaFidelidade.test.ts`
**Régua:** nenhuma — é ferramenta DE régua.

### `src/utils/soulProfile/pipeline.ts`
**Dono de:** O PIPELINE COMPLETO do oráculo: ficha dos 5 estágios + companheiro + criatura-inspiração → geração da criatura.
**Exports:**
- `OracleComplete` (interface) — campos: `result`, `fichaByStage`, `companion`, `bestiaryPick`, `bestiaryLineage`, `stageSkills`.
- `function generateOracleComplete(input: OracleInput, seed?: number): Promise<OracleComplete>` — Gera o oráculo COMPLETO — exige `input.soulProfile` (o caminho legado, sem perfil, continua sendo `generateOracle` puro e não passa por aqui). Desde `2336e4e7` (D-B1) passa a BASE do nome da criatura-inspiração (`baseDeInspiracao`, função local não exportada) em `bestiaryInspiration.nome`. Desde 28/09/2026 (§13 de `docs/BESTIARIO-PROCEDENCIA.md`) também monta `bestiaryLineageNomes` — a base de nome de CADA estágio da `bestiaryLineage` (já calculada por `selectBestiaryLineage`, antes nunca repassada) — e passa no objeto que chama `generateOracle`, para o `imagePrompt` de cada estágio usar a inspiração do próprio estágio, e não só a do estágio 0. Desde 28/09/2026 também repassa `companionName` (o `companion` que já calculava e ninguém lia — capturado pela ficha MEGA desde o PR #133; pela rookie só 12 das 32 criaturas eram alcançáveis) e chama `computeClassTitle` com `oracleAxes.dominantElement`.
**Chamado por:** `src/utils/soulProfile/index.ts`
**Régua:** `pipeline.test.ts` (o nome VAI na 1ª tentativa, não no fallback), `bestiary/bundleSemFranquia.contract.test.ts` (pool 732, sem franquia no bundle). ⚠️ O critério de procedência mora em `scripts/bestiario-procedencia.mjs`, fora de `src/utils` e fora do inventário (`docs-inventario.mjs` não cobre `scripts/`) — exceção conhecida, sem entrada própria.
**Regra de negócio:** O pipeline completo só roda com `soulProfile` — o caminho legado continua sendo `generateOracle` puro. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/soulProfile/profile.ts`
**Dono de:** Monta o `SoulProfile` (psicométrico + astrologia + numerologia) a partir das respostas do onboarding.
**Exports:**
- `SoulOnboardingData` (interface) — campos: `fullName`, `birthDate`, `birthTime`, `timeUnknown`, `placeLabel`, `latitude`, `longitude`, `timeZone`.
- `SoulProfile` (interface) — campos: `onboarding`, `psychometric`, `astrology`, `numerology`, `oracle`, `generatedAt`.
- `function buildSoulProfile( onboarding: SoulOnboardingData, answers: Answers, now: Date = new Date() ): SoulProfile` — Monta o `SoulProfile` completo: pontuação psicométrica + mapa astral + numerologia, a partir das respostas do onboarding.
**Chamado por:** `src/components/OraclePage.tsx`, `src/utils/oracle.ts`, `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/pipeline.ts`
**Régua:** nenhuma (`ls src/utils/soulProfile/profile*.test.ts` vazio).

### `src/utils/soulProfile/ritualAnswers.ts`
**Dono de:** Aplica as respostas do ritual de 6 perguntas por cima dos eixos, sem mutar a leitura original.
**Exports:**
- `function applyRitualAnswers( axes: OracleAxes, answers: Record<string, string> | undefined): OracleAxes` — Devolve uma CÓPIA dos eixos com as respostas do ritual aplicadas. Não muta a entrada: o `soul.oracle` salvo continua sendo a leitura pura, e quem precisa da leitura com ritual pede aqui — uma fonte só (footgun 9).
**Desde 28/09/2026:** os efeitos de caminho do ritual passam por `RITUAL_ALIGNMENT_SCALE` (`oracle.ts`); os de elemento NÃO passam pela escala aqui, de propósito — os 17 do class-system têm calibração própria, e com a escala `vileza` deixava de alcançar o topo.
**Chamado por:** `src/utils/soulProfile/ficha/fromInput.ts`, `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/pipeline.ts`
**Régua:** nenhuma (`ls src/utils/soulProfile/ritualAnswers*.test.ts` vazio).

### `src/utils/soulProfile/types.ts`
**Dono de:** Tipos-base do `soulProfile`: o registro de 17 elementos do class-system e os eixos normalizados do oráculo.
**Exports:**
- `ClassElementId` (type) — Registro de 17 elementos do class-system (`class-system/src/registry/elementos.ts`).
- `CLASS_ELEMENT_ORDER` — tabela/dado de configuração (ver código; 4+ linhas).
- `OracleAxes` (interface) — Os quatro eixos do jogo, já normalizados para somar 100 em cada eixo.
- `AlignmentId` (type re-export) — reexportado de `utils/oracle.ts`, que continua sendo a fonte da verdade do vocabulário do jogo (`export type { AlignmentId, ElementId, RealmId, RoleId }`).
- `ElementId` (type re-export) — reexportado de `utils/oracle.ts` (mesma linha de `AlignmentId`).
- `RealmId` (type re-export) — reexportado de `utils/oracle.ts` (mesma linha de `AlignmentId`).
- `RoleId` (type re-export) — reexportado de `utils/oracle.ts` (mesma linha de `AlignmentId`).
**Chamado por:** `src/utils/rebirth.ts`, `src/utils/arena.ts`, `src/utils/soulProfile/axes.ts`, `src/utils/soulProfile/derivedElements.ts`, `src/utils/soulProfile/ritualAnswers.ts`, `src/utils/soulProfile/profile.ts`, `src/utils/soulProfile/index.ts`, `src/utils/soulProfile/bestiary/select.ts`, `src/utils/soulProfile/ficha/buildSheet.ts`, `src/utils/soulProfile/ficha/cascata.ts`, `src/utils/soulProfile/ficha/classTitle.ts`
**Régua:** nenhuma (`ls src/utils/soulProfile/types*.test.ts` vazio).

### `src/utils/sfxCombate.ts`
**Dono de:** os 7 efeitos sonoros do combate (D-86..D-92, 19/10/2026), por síntese procedural PRÓPRIA e PURA (sem `AudioContext`): cada um é `(sampleRate) → Float32Array` determinístico (ruído de semente fixa), com pico nominal 0,8; o offset de `loudness.ts` o leva ao alvo `arcade`. Manifesto/registro `SFX_DE_COMBATE` (ID do pedido, evento, duração, teto, origem `procedural próprio`, licença do projeto). Quem toca é `sounds.ts` (`playSfx`); quem decide qual é `games/BattleStage.tsx` e as quatro telas de luta.
**Exports:**
- `type NomeSfxCombate` · `interface SfxDeCombate` · `const SFX_DE_COMBATE` · `const NOMES_SFX_DE_COMBATE` — o manifesto dos 7.
- `const PICO_NOMINAL` — 0,8 (−1,9 dBFS) do sinal antes do offset.
- `function renderizarSfx(nome, sr): Float32Array` — o sinal NOMINAL de um efeito.
- `function sfxNoAlvo(nome, sr, offsetDb): Float32Array` — o nominal com o offset embutido, cacheado.
**Chamado por:** `src/utils/sfxCombateCarga.ts` (só por `import()` dinâmico: fora do chunk de entrada), `src/utils/sounds.ts` (via a carga), `scripts/render-sfx-combate.mjs`.
**Depende de:** nada (módulo puro).
**Régua:** `src/utils/sfxCombate.test.ts` (duração ≤ teto, determinismo, sem clique, true peak ≤ −1 dBTP, LUFS-M no alvo ±1 LU, mudo, medidor = arnês antigo) e `games/BattleStage.golpeTipo.test.tsx` (mapa evento → efeito). Para ouvir: `node scripts/render-sfx-combate.mjs` (WAVs em `D:/Soulmon/_gemini_out/w6-sfx/`).

### `src/utils/sfxCombateCarga.ts`
**Dono de:** a carga SOB DEMANDA do módulo `sfxCombate.ts` (~6 KB de síntese), para tirá-lo do chunk de entrada (orçamento de bytes, 19/10/2026). Guarda o módulo carregado e a promessa de carga; não toca som.
**Exports:**
- `function prepararSfxCombate(): Promise<void>` — dispara (uma vez) o `import('./sfxCombate')`; idempotente, nunca rejeita. `games/BattleStage.tsx` a chama ao montar, antes do 1º golpe.
- `function sfxCombatePronto()` — o módulo, se já carregado; senão `null` (e `playSfx` de `sounds.ts` deixa aquele golpe mudo e pede a carga).
- ⚠️ 20/10/2026 (§130): `prepararSfxCombate()` também AQUECE os 7 samples CC0 (`SFX_DE_COMBATE_LIVRES`): se o interruptor de Efeitos está ligado, decodifica pelo barramento já existente (`garantirBarramento`) ou, sem motor, só aquece o cache HTTP; mudo não baixa nada. O módulo procedural virou FALLBACK.
**Chamado por:** `src/utils/sounds.ts`, `src/components/games/BattleStage.tsx`.
**Depende de:** `src/utils/sfxCombate.ts` (dinâmico).
**Régua:** `src/utils/sfxCombate.test.ts` e `src/utils/sounds.contract.test.ts` (pré-carregam antes da CONTRAPROVA 'todo `play*` cria nó').

### `src/utils/sonsAssets.ts`
⚰️ 20/10/2026 (§136): removido `CAMADAS_DA_TRILHA`, `CamadaDaTrilha`, `TRILHA_BASE` e os dois arquivos `trilha-base`/`trilha-ritmo`; restam os 3 SFX. O texto abaixo que os descreve é histórico.
**Dono de:** ⚠️ (19/10/2026, `SOM.md` §12) também o manifesto das músicas em streaming: `TEMA_DO_JOGO` ("Stone Hall Decay", arquivo novo) e `MUSICAS_DE_COMBATE = { combate, pesadelo }` ("Stone Hall Combat" e "Stone Hall Nightmare"; hash, bytes, formatos, nome). Saíram `dungeon`/`pvp` e a razão da Arena (`RAZAO_DA_ARENA`). O total de 258 248 bytes abaixo não conta as músicas. O manifesto dos 5 assets de áudio gerados por IA (S16, 21/09/2026: os 3 SFX `evolve`, `degenerate`, `task-complete` — o dono escolheu "o gerado nos 3", `73be1a2f` — e as 2 camadas da trilha, `trilha-base` e `trilha-ritmo`, `8a930657`) e a carga preguiçosa deles — `fetch` + `decodeAudioData` só depois do primeiro `play*` (S6: zero no bundle inicial), com `recortarSilencio` tirando o pré-rolo que o MediaRecorder do Chrome grava na cabeça. Total em disco: **258 248 bytes** (`ls -l public/sounds/`, 21/09/2026). Não declara alvo de loudness: o buffer toca a ganho 1 porque o mestre já saiu no alvo da categoria (footgun 9).
**Sincronização 09/11/2026:** duas faixas novas do Refúgio, geradas pelo dono no Suno (04/11/2026, `docs/SOM.md` §17): `respiracao` ("Respiração subaquática", 237,53 s) e `chama` ("Concentração (Trataka)", 224,93 s), ambas com `fadeInS` 3 e `pausaEntreVoltasS` 8, em `/sounds/tema-respiracao.*` e `/sounds/tema-chama.*` (webm/opus + m4a, com `sha256` e `bytes`).
**Exports:**
- `interface AssetDeSom` — `url`, `sha256`, `bytes`, `categoria`, `duracaoS`, `origem`, `promptRef`, `geradoEm`.
- `const ASSETS_DE_SOM` — os 3 SFX, por nome de `play*`: `playEvolve` (`/sounds/evolve.webm`, 7641 bytes, `duracaoS` 1.2, `marco`), `playDegenerate` (`/sounds/degenerate.webm`, 4498, 0.7, `degeneracao`), `playTaskComplete` (`/sounds/task-complete.webm`, 1570, 0.2, `conclusao`). ⚠️ `evolve.webm` saiu em `c703c8bc` ("Coloca o A" lido literalmente) e **voltou** em `73be1a2f` ("quero o gerado nos 3") — o estado vigente é o de três.
- `type NomeDeAsset` — `keyof typeof ASSETS_DE_SOM`.
- `const CAMADAS_DA_TRILHA` — as DUAS camadas da trilha, `base` (`/sounds/trilha-base.webm`, 122447 bytes) e `ritmo` (`/sounds/trilha-ritmo.webm`, 122092), mesmo BPM fixo (100), `duracaoS` 28.8 (12 compassos, o ponto exato do loop; o arquivo carrega 1 s de cauda porque o codec perde a ponta), cada uma mestrada no alvo sozinha — a soma é trazida ao alvo por `TRIM_TRILHA_POR_CAMADAS_DB` (`loudness.ts`). `categoria: 'marco'` é declarada mas não usada (a trilha vai ao `busTrilha`, não a um bus de categoria). Condição (1) da S13 satisfeita; a máquina E0–E6 segue congelada.
- `type CamadaDaTrilha` — `keyof typeof CAMADAS_DA_TRILHA` (`'base' | 'ritmo'`).
- `const TRILHA_BASE: AssetDeSom` — **compatibilidade**: alias de `CAMADAS_DA_TRILHA.base` (sem consumidor fora do próprio módulo em 21/09/2026).
- `function recortarSilencio(ctx, buf): AudioBuffer` — corta até o primeiro sample ≥ `LIMIAR_ONSET` (−60 dBFS); nunca devolve vazio.
- `function carregarAsset(ctx, asset): Promise<AudioBuffer | null>` — idempotente (cache por `url`, promessa em curso reaproveitada); qualquer falha → `null` (o chamador fica no procedural).
- `function assetPronto(nome): AudioBuffer | null` — só se já decodificou.
- `function prepararAssets(ctx): void` — dispara a carga dos 3 SFX de `ASSETS_DE_SOM` uma vez; não espera. As camadas da trilha NÃO entram aqui — `trilha.ts` as carrega por `carregarAsset` quando liga.
- `function esquecerAssets(): void` — só para teste.
- ⚠️ 20/10/2026 (§130) `const SFX_DE_COMBATE_LIVRES` (+ `interface AssetDeSfxLivre`, `interface FonteLivre`, `TETO_BYTES_SFX_LIVRE` = 40 KB) — os 7 efeitos de combate em `public/sounds/sfx-combate-*.webm` (Opus mono, CC0: Kenney e JaggedStone), por nome de `play*`, com `url`, `sha256`, `bytes`, `duracaoS`, `medidoLufsM`/`medidoTruePeakDbtp` (fato medido no arquivo decodificado, não alvo) e `fonte` (arquivo original, pacote, URL, autor, licença, data, hash do original, atribuição). Fora do S6 de 300 KB.
- `function sfxLivrePronto(nome): AudioBuffer | null` · `function prepararSfxLivres(ctx): Promise<void>` — o sample decodificado (ou `null` = fallback procedural) e a carga dos 7 (idempotente, nunca rejeita; `esquecerAssets` a zera).
- `function tocarBuffer(ctx, destino, buf): number` — buffer source a ganho 1; devolve a duração (fecha D-1/D-2).
**Chamado por:** `src/utils/sounds.ts` (`assetPronto`, `prepararAssets`, `tocarBuffer`), `src/utils/trilha.ts` (`carregarAsset`, `CAMADAS_DA_TRILHA`)
**Régua:** `sfxCombateLivres.contract.test.ts` (os 7 samples: arquivo, hash, WebM/Opus, ≤ 40 KB, fonte/licença CC0 por arquivo, Attributions, loudness/pico, sample = padrão e procedural = fallback, mudo); `sonsAssets.contract.test.ts` (hash e bytes nas duas direções com `public/sounds/` e `docs/Attributions.md`; soma ≤ 300 KB; nada em `PRECACHE_URLS`; nenhum `import` de `.webm` em `src/`; as camadas têm a mesma `duracaoS`, múltiplo inteiro do compasso de 100 BPM (2,4 s); sem número de loudness no manifesto)

### `src/utils/revealEscolha.ts`
**Dono de:** Os candidatos da "Escolha outro lado" do passo `ELEMENT_DECIDE` (20/10/2026, REGISTRO §157). Função pura: sem rede, sem `Math.random`.
**Exports:**
- `function elementChoiceCandidates(result: OracleResult): ElementId[]` — o 2º colocado sempre, mais os empatados no 1º/2º; ordem por pontuação desc e `ELEMENT_ORDER`. O jogador vê só nome e descrição, nunca pontos.
- `function falaDaIris(result, lang: 'pt' | 'en'): string` — a fala da Iris ("Your Soulmon is {name}. A {Element} soul, touched by {Secondary}: {personality}.").
- `function descricaoCurtaElemento(el, lang): string` — a parte de `ELEMENT_INFO[el].personality` antes do travessão, para a lista.
- ⚠️ `generateOracleComplete(input, seed?, overrides?)` (módulo de origem do pipeline do Oráculo) ganhou o 3º parâmetro aditivo `overrides: OracleOverrides` (`dominantElement`): regera com o MESMO seed; muda nome sugerido, bio, as 11 formas/prompts e `dominantElement`; ficha de combate e essência ficam como lidas.
**Chamado por:** `src/components/SoulmonOnboarding.tsx` (passo `ELEMENT_DECIDE`)
**Régua:** `src/utils/revealEscolha.test.ts` (candidatos, falas EN/PT, grep sem acaso); `src/components/SoulmonOnboarding.elemento.render.test.tsx` (sprite só depois do "Gostei", troca, intro com o nome novo)

### `src/utils/soulmonIntro.ts`
**Dono de:** As falas da apresentação do Soulmon depois do batismo (20/10/2026, REGISTRO §156). Função pura e determinística: sem IA, sem rede, sem efeito de jogo.
**Exports:**
- `function soulmonIntroLines(input: SoulmonIntroInput, lang: 'en' | 'pt'): string[]` — pelo menos 3 balões (cada um com `\n` entre frases): apresentação ("contraparte digital da sua alma", exceção à L1), elemento e o que leva vantagem sobre ele (`COUNTERS`), comida da categoria mais frequente (`FOOD_BY_CATEGORY`) + traço, e o caminho. Nenhuma fala repete a bio do reveal.
- `interface SoulmonIntroInput` — `name`, `element`, `alignment`, `petPassive?`, `categories?`, `bio?`.
- `const INTRO_FRASE_MAX` — teto de caracteres de cada frase (90).
- `const INTRO_CLICHES_PROIBIDOS` — clichês que nenhuma fala pode conter.
**Chamado por:** `src/components/SoulmonOnboarding.tsx` (passo `SOULMON_INTRO`)
**Régua:** `src/narrativa.contract.test.ts` (a exceção do termo 'contraparte digital da alma', só neste arquivo)

### `src/utils/sounds.ts`
**Dono de:** Os sons do app (16 `play*`), sintetizados, sem `AudioContext` por chamada. ⚰️ "Zero asset" valeu até 21/09/2026: desde a S16 os três eventos longos (`playEvolve`, `playDegenerate`, `playTaskComplete`) passam pela função privada `playComAsset` — `prepararAssets` + `assetPronto`/`tocarBuffer` de `sonsAssets.ts`, com o procedural como fallback quando o buffer ainda não decodificou; os cinco curtos são só síntese. A função privada `play` é o gate de mudo e, desde 21/09/2026, chama `aoGestoSonoro` (`trilha.ts`) antes de `tocarNa` — o primeiro gesto sonoro da sessão é o que liga a trilha persistida.
**Exports:**
- `playLevelUp()` — o stinger do level up do Vínculo (11/10/2026, pedido do dono): arpejo ascendente C5–G5–C6 em `square` com a oitava em seno por baixo, a última nota segura; categoria `marco` (R-CAT: subir de nível é raro e voluntário), offset +1,893 dB medido em Chromium (o mesmo arnês que reproduz `playTaskComplete`); único chamador `LevelUpOverlay` (D11 no chamador: aba visível + áudio já liberado por gesto). Falta o gate humano de escuta (S8).
- `playAttack()` · `playDefend()` · `playAttackRanged()` · `playCharge()` · `playSpecial()` · `playVictory()` · `playDefeat()` — os 7 efeitos do combate (D-86..D-92, 19/10/2026; PR18 os 3 primeiros): corte, defesa/bloqueio, ataque mágico (o à distância), carregando o especial, soltando o especial, vitória e derrota neutra. Buffers PROCEDURAIS de `sfxCombate.ts` (origem `procedural próprio`) tocados por `playSfx` (função privada: `play` → buffer no alvo, ganho 1). Todos `arcade` (R-CAT). `playAttack`/`playAttackRanged`/`playDefend`/`playCharge`/`playSpecial` só em `games/BattleStage.tsx`; `playVictory` e `playDefeat` em `ArenaGame` (rodada limpa / derrota; empate mudo), `DuelScreen` (só se o pet venceu/perdeu; o oficial é do servidor), `DungeonGame` (andar limpo / fim da descida) e `NightmareBattle`. Offsets medidos em Node (`src/test/lufsM.ts`); falta o gate humano de escuta (S8).
- `function isMuted(): boolean` — O mudo está ligado (flag persistida)? Também lido por `trilha.ts` (o mudo global cala a trilha).
- `function setMuted(v: boolean): void` — Liga/desliga o mudo (persistência silenciosa — não gasta o aviso único de storage).
- `function playPresence(): void` — ⚠️ **O `AudioContext`-por-chamada MORREU aqui** (run `som-01`, Fase 2, fatia 2). Esta função abria um contexto novo a cada som, tocava e fechava em 2 s: sem barramento, sem sub-mix, sem ducking, sem volume.
- `function playTaskComplete(): void` — Short ascending 3-note arpeggio (C–E–G); via `playComAsset` (asset `task-complete.webm`, fallback procedural).
- `function playFeed(): void` — Quick 2-note munch
- `function playShower(): void` — Water-drip bursts
- `function playEvolve(): void` — Dramatic power-up sweep + two high notes; via `playComAsset` (asset `evolve.webm`, fallback procedural — ⚠️ em `c703c8bc` voltou a `play` puro e em `73be1a2f` voltou a `playComAsset`; vale o de `73be1a2f`).
- `function playDegenerate(): void` — Descending sad tones + low thud; via `playComAsset` (asset `degenerate.webm`, fallback procedural).
- `function playSleep(): void` — Soft descending lullaby notes
- `function playVisorTune(): void` — O CHIADO DA SINTONIA — o terceiro terço da sintonia do Visor (spec §2.3.1: "scanline de 400 ms + fade de 120 ms reserva→próprio + o chiado curto que a ocasião A já usa"). ⚠️ DIVERGÊNCIA doc↔código nº 10 do projeto (a 9ª está registrada em `spriteGen.contract.test.ts`).
**Chamado por:** `src/App.tsx`, `src/components/CompanionHUD.tsx`, `src/components/DinoGame.tsx`, `src/components/DungeonGame.tsx`, `src/components/EvolutionPath.tsx`, `src/components/NightmareBattle.tsx`, `src/components/RPSGame.tsx`, `src/utils/trilha.ts` (`isMuted`)
**Régua:** `sounds.contract.test.ts`, `sounds.visorTune.test.ts`
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function playWindChime(variacao = 0): void { tocarParciais('playWindChime', parciaisSinoDeVento(variacao)); }` — função. Sino de vento da decoração ('variacao' escolhe uma das badaladas).

### `src/utils/keepAwake.ts`

Tela acordada na jornada do Foco (REGISTRO §304). `useKeepAwake(active): boolean` pede `navigator.wakeLock.request('screen')` (ou o plugin Capacitor `KeepAwake`, se registrado), reaquisita no `visibilitychange`, solta ao desativar/desmontar e engole rejeição; devolve se há suporte. `keepAwakeSupported()`. Consumidor: `components/play/JourneyScreen.tsx`. **Régua:** `FocusTaskDock.render.test.tsx`.

### `src/utils/focoTimer.ts`
**Dono de:** o timer da Oficina do Foco e o registro dos "foquei" (04/10/2026). O tempo é um timestamp (`endAt`): `startPhase`, `pause`, `resume`, `remainingMs`, `settle`, `formatClock`; modos `FOCO_MODES` (25/5, 50/10), pausa longa a cada 4 focos no 25/5 (`isLongBreak`); `normalizeTimer`/`normalizeSessions` higienizam o storage; `recordSession` soma por dia (guarda `KEEP_DAYS`); `armEndNotice`/`fireEndNotice` avisam ao fim (notificação local só com permissão JÁ concedida, nunca a pede, + vibração curta).
**Chaves:** `STORAGE_KEYS.FOCO_TIMER`, `FOCO_SESSIONS`, `FOCO_VIBRATE` — só do aparelho, fora do save. `isVibrateOn`/`setVibrateOn`: a vibração ao fim é LIGADA por padrão (interruptor em Configurações).

### `src/utils/focusOrigin.ts`
**Dono de:** a ORIGEM do que a Focus Workshop lista (01/11/2026): `focusTasksFor` (tarefas abertas + concluídas hoje + hábitos do dia como `habit:<id>`, `kind: 'habit'`) e `focusCheckTarget` (o ✓ da Oficina conclui a tarefa, o hábito simples ou todas as etapas abertas do hábito com etapas, via `handleCompleteSteps` no App). Puro. **Régua:** `components/play/OficinaOrigem.sync.render.test.tsx`.

### `src/utils/iceScore.ts`
**Dono de:** a regra pura das **Prioridades** (modelo ICE adaptado, 12/11/2026, REGISTRO §313). `Ice { tempo, esforco, recompensa, urgencia }`, cada nota um inteiro de 1 a 5 (Tempo 1 rápido/5 demorado; Esforço 1 fácil/5 pesado; Recompensa 1 pouca/5 muita; Urgência 1 sem pressa/5 vence logo). **`iceScore(i) = (recompensa × urgência) ÷ (esforço × tempo)`**, decimal, de 0,04 a 25 (notas fora da faixa são presas em 1..5; nunca NaN). `sanitizeIce(raw)`: lixo/incompleto/fora de 1..5 → `undefined` (tarefa "não classificada"; é o que `hydrateTask` e `focusTasksFor` usam). `sortByIce(items)`: classificadas primeiro, maior pontuação primeiro; empate estável = maior urgência → maior recompensa → menor esforço → ordem de entrada (criação); as não classificadas ficam no FIM na ordem de entrada; não muta a entrada. `formatIceScore(score, isPt)`: vírgula em PT, ponto em EN. A pontuação NÃO é gravada no save (só as 4 notas em `Task.ice`). **Régua:** `iceScore.test.ts`.

### `src/utils/focoSessao.ts`
**Dono de:** a máquina de estados PURA da sessão da Oficina (10/10/2026): `STEP_ORDER` (ordem das etapas), `toggleTwoMin`/`setFrog`/`setCricket` (D-84: na tela o grilo é escolha única, como o sapo), `iceOrder` (tarefas abertas classificadas por pontuação ICE; §313), `buildPlan` (a lista organizada: dois minutos → sapo → pontuação ICE; sem nota não entra sozinha; o item leva `score`). ⚰️ `setQuadrant`/`matrixOrder` e as etiquetas Fazer/Agendar/Delegar/Deixar de lado saíram em 12/11/2026; `SessionDraft.matrix` é LEGADO (lido, ignorado, nunca apagado), `startDump`/`dumpRemaining` (brain dump por timestamp), `saveSession`/`markDone`/`completeSession`/`canCompleteSession` (exige plano, nunca contagem de tarefas), `normalizeSession`/`normalizeHistory`/`recordDone`. Só LÊ `{id,name,completed}` das tarefas: nunca muda a ordem da Home. **Chaves:** `FOCO_WORKSHOP_PLAN` (sessão atual) e `FOCO_WORKSHOPS` (registro mínimo das concluídas) — aparelho, fora do save. **Régua:** `focoSessao.test.ts`.
**Hábitos no plano e botão que explica:** `PlanTask.kind?: 'habit'` (hábito de hoje que entrou na escolha; id `habit:<id>`, montado no App) e `PlanTag` ganhou `'habit'` (a leitura tolerante do plano aceita a tag). `missingToSave(d)` devolve o que falta para salvar (`'name'` | `'environment'` | `null`); `canSave` agora é `missingToSave(d) === null` (a folha diz o que falta e leva ao campo).

### `src/utils/focusExpedition.ts`
**Dono de:** (+ `rollPlanLoot`/`FOCUS_PLAN_DAILY_CAP` = 2: concluir uma sessão rende 1 item, recibo `plan:<id>`, dentro do teto de 8) seis ambientes Pomodoro, quatro materiais possíveis por ambiente, sorteio de comida, chance progressiva do item extra e ledger diário (teto combinado de oito itens). `applyFocusLoot` é idempotente por evento, soma materiais ao estoque de `buildingQuests` e comidas ao inventário normal; `sanitizeFocusLoot` limita a forma do campo persistido. A paridade e o clamp do servidor ficam em `functions/api/_focusLoot.js`.

### `src/utils/dayWake.ts` (19/10/2026, REGISTRO §110)
**Dono de:** ACORDAR O SOULMON (D-66/D-67), a regra PURA: `dayWakePending({ active, today, wokeDay, bornToday })` (1ª abertura de CADA dia, para todos: sem a marca de hoje o pet aparece dormindo na Home), `WAKE_BLOCKED_ACTIONS` (a lista EXATA do que o aviso segura: `WAKE_BLOCKED_PET` = alimentar, banho, carinho, brincar; `WAKE_BLOCKED_GAMES` = Masmorra + minijogos do Salão e do Ateliê da Mente; o Refúgio não), `WAKE_NEVER_BLOCKED` (concluir tarefa/hábito, navegar, criar…), `isBlockedUntilWake(action, pending)`, `didCompleteToday(save, now)` + `wakesByCompletion(pending, concluiuHoje)` (concluir QUALQUER tarefa/hábito acorda sozinho — lido do save, então vale também para widget e overlay de desktop) e `wakeWarning(isPt)` (aviso curto + atalho "Acordar", sem culpa/medo/cobrança). É estado de APRESENTAÇÃO: não toca `isSleeping` (dreno, cocô, janela de descanso), nem o save. A marca mora no aparelho (`STORAGE_KEYS.DAY_WOKE`).
**Chamado por:** `src/App.tsx` (HUD desenha dormindo, `holdDayStart` da fila, `guardWake` nos 4 handlers de pet). Desde §329 (13/11/2026) os JOGOS não usam mais o aviso curto: a pergunta "Quer acordá-lo?" (`utils/wakeToEnter.ts`) cobre o "Acordar" do dia e o sono real, e reusa `WAKE_BLOCKED_GAMES` como lista.
**Régua:** `src/utils/dayWake.test.ts` (lista exata, os 3 caminhos de conclusão, K-20: dreno/cocô/noite sem registro intocados).
**Regra de negócio:** `docs/REGISTRO-DE-DECISOES.md` §110. Nada cobra: acordar não custa nem paga; não acordar não pune.

### `src/utils/wakeToEnter.ts` (13/11/2026, REGISTRO §329)
**Dono de:** SOULMON DORMINDO NÃO VAI A ATIVIDADE, a regra PURA. "Dormindo" = `isAsleep({ isSleeping, dayWakePending })` (o sono real OU o "Acordar" do dia, o que a Home desenha). `SLEEP_BLOCKED_LOTS` (prédios cuja ENTRADA já é a atividade e perguntam na porta: só `exploracao.dungeon`), `SLEEP_ACTION_LOTS` (emenda do dono, 13/11: folhas com parte de leitura que entram livres e perguntam no botão de lutar/agir, checado no toque: `arena.duelo`, `arena.torneio`, `arena.guerra`, `exploracao.fenda`, `exploracao.passeio`, `forja.oficina`, `hall.feira`, `hall.grove`), `SLEEP_BLOCKED_GAMES` (= `WAKE_BLOCKED_GAMES` de `dayWake.ts`, sem cópia: Masmorra + minijogos do Salão e do Ateliê), `SLEEP_BLOCKED_ACTIONS` (`treino` com amigo, `missao` da guilda), `SLEEP_NEVER_BLOCKED` (Home, Mapa, lojas, Laboratório inteiro, Biblioteca, Forja de equipar/Caderno/Refúgio, folhas do Salão/Ateliê/Clã, Refúgio, tarefa/hábito, a Vesca e a Hexsmith; todo prédio de `BUILDING_GATES` está em EXATAMENTE uma das três listas de prédio). `needsWakeToEnter(entry, sinais)`, `entryNeedsSoulmon(entry)` (porta OU ação), `lotEntryAsks(entry)` (só a porta), `sleepBlocksLot(area, lote, sinais)` (tocar o prédio pergunta?) e `wakePromptCopy(isPt, realSleep)` (a pergunta do dono; a linha do efeito só no sono real: energia recarrega mais rápido dormindo e a borra não aparece; acordado, volta ao ritmo de sempre).
**Chamado por:** `src/components/WakeToEnter.tsx` (provedor + pergunta), `src/components/nav/AreaView.tsx` (`lotEntryAsks` no `gated` e na folha inicial).
**Régua:** `src/utils/wakeToEnter.test.ts`, `src/components/WakeToEnter.render.test.tsx`.
**Regra de negócio:** `docs/REGISTRO-DE-DECISOES.md` §329. Não cria custo nem penalidade; só diz o que o sono real já faz.

### `src/utils/dayPlan.ts` (15/10/2026, REGISTRO §66)
**Dono de:** a regra PURA de "reafirmar o dia": `DayPlan { day, offered[], picked[], confirmed }` (um objeto no save, `GameState.dayPlan`), `sanitizeDayPlan` (cliente; o servidor espelha em `functions/api/_dayPlan.js`, paridade em `functions/api/dayPlan.parity.test.js`), `dayPlanCandidates` (o que cabe perguntar: hábitos devidos hoje, agendadas que caem hoje e tarefas abertas de hoje, sem duplicar e sem o já feito), `dayPlanView`/`isHiddenByPlan` (esconde `offered − picked`; plano de outro dia esconde tudo de hoje, menos o nascido hoje — `bornTodayIds`, §371), `hiddenOnDay` (a virada não julga o não marcado), `needsDayPlan`, `dayPlanInvite`, `migrateDayPlan` (save sem plano = hoje já reafirmado), `showDayPlan` ("visto" ao mostrar; o nascido hoje entra já marcado, §371) e `confirmDayPlan`. Sem React, sem storage, sem `Date` implícito.
**Sincronização 09/11/2026:** "Comprometer-me com uma tarefa": `committedIds(plan, todayIso)` (ids comprometidos HOJE; plano de outro dia = ninguém), `uncommittedCandidates(plan, todayIso, candidates)` (só o que ainda NÃO foi comprometido hoje) e `addToDayPlan(prev, todayIso, ids)` (ACRESCENTA ao plano de hoje, unindo `picked`; nunca remove um já comprometido — `confirmDayPlan` substituiria).
**Chamado por:** `src/App.tsx`, `src/components/DailyRituals.tsx`, `src/components/DayGoalsModal.tsx`, `src/utils/dailyReset.ts`, `src/contexts/GameStateContext.tsx`.
**Régua:** `src/utils/dayPlan.test.ts`, `src/utils/dailyReset.dayPlan.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `interface DayMarks { frogId?: string; cricketId?: string }` — tipo. Os marcadores do dia (sapo = a mais difícil; grilo = leva 2 minutos).
- `function marksOfToday(plan: DayPlan | undefined, todayIso: string): DayMarks` — função. Marcadores valendo HOJE (plano de outro dia não herda nada).
- `function markInDayPlan(prev: DayPlan | undefined, todayIso: string, kind: 'frog' | 'cricket', id: string): DayPlan` — função. D-84: o sapo/grilo escolhido na Oficina vai para o item (que entra no plano de hoje se faltava).

### `src/utils/cadernoSave.ts`
**Dono de:** o dado do Caderno (04/10/2026), a parte PURA (sem rede): `CadernoEntry`, tetos `MAX_CHARS` (2000) e `MAX_ENTRIES` (120), `normalizeEntries` (load do `GameState.caderno`), `addEntry`, `removeEntry`, `mergeEntries`, `formatoDoDia` e a migração da chave legada (`loadLegacyEntries`/`clearLegacy`, `soulmon-caderno`). Dado SENSÍVEL: nunca em IA/telemetria (`cadernoSensivel.contract.test.ts`). Paridade de tetos com `functions/api/save.js` (`clampCaderno`).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const CADERNO_CARDS: readonly CadernoFormato[] = ['tres-coisas', 'gratidao', 'aprendi', 'importa'];` — constante. Os 4 cards da grade ('importa' entrou em 23/11/2026, aditivo: save antigo segue valendo); a escrita livre fica fora, num botão largo.
- `type CadernoFormato = 'tres-coisas' | 'gratidao' | 'aprendi' | 'importa' | 'livre' | 'plano';` — tipo. CADERNO — a parte PURA do dado (04/10/2026): tipo, tetos, sanitização e as operações sobre a lista.
- `const CADERNO_FORMATOS: readonly CadernoFormato[] = [...CADERNO_CARDS, 'livre', 'plano'];` — constante. 'plano' (06/12/2026) fica fora dos 4 cards: tem botão largo próprio no Caderno (o hábito "Planejar o dia" abre a grade da agenda).

### `src/utils/cadernoLocal.ts`
**Dono de:** a ponte da folha com o aparelho: reexporta `cadernoSave` e `sinaisDeSofrimento` (= `needsBridge` do chat, local, só para a linha de apoio). Separado para o `App` não puxar o léxico de crise ao chunk de entrada.

### `src/data/focoTecnicas.ts`
**Dono de:** o catálogo das 7 técnicas da Oficina do Foco (Pomodoro, blocos 50/10, se-então, esvaziar a cabeça, regra dos 2 minutos, Prioridades (ICE; era Eisenhower), o sapo primeiro), cada uma com ícone, linha, explicação PT/EN, fonte e nível de evidência (`forte`/`moderada`/`fraca`).

### `src/utils/travessias.ts`
**Dono de:** o Passeio e as Travessias (30/09/2026, `REGISTRO-DE-DECISOES.md` §5.6) — funções PURAS (sem React, sem `localStorage`, `dayKey` por parâmetro): regiões abertas e em névoa, a oferta (os 5 desafios do catálogo, sem sorteio), escolher/trocar entre eles, "deixar pra lá", "Fiz" (vira `pending`, sem data, nunca expira), a noite que abre no máximo `REGIONS_OPENED_PER_DAY` região (`settleNight`, idempotente — mesma referência na 2ª chamada), o destino e o interruptor, e o achado da noite FUNDIDO (`passeioFindOfDay`: já guardado → ele; região que abriu → chegada; destino aberto ≠ casa → com `PASSEIO_REGION_FIND_CHANCE` um achado exclusivo não coletado; senão, e sempre em casa, exatamente `adventureOfDay`). Nenhum sistema do núcleo importa este módulo (contrato).
**Exports:** `regionById`, `isRegionOpen`, `openRegions`, `mistRegions`, `offerFor`, `activeChallenge`, `pickCrossing`, `dropCrossing`, `markDone`, `settleNight`, `setDestination`, `setHidden`, `findAnyById`, `passeioFindOfDay`, tipo `PasseioFind`; desde 04/10/2026 também `dailyOffer`, `pickMission`, `marcosAbertos`, tipo `DailyMission` (as 3 missões do dia, Marcos de Aventura, viagem da noite — `REGISTRO` §21); reexporta `normalizeCrossings`, `REGION_IDS`, `isRegionId`, `crossingsTouchMap`, `missionMark` e o tipo `MissionMark` de `travessiasSave.ts`.
**Chamado por:** `src/App.tsx` (import dinâmico, só quando o save já mexeu no mapa), `src/components/play/PasseioSheet.tsx`, `src/components/AdventureDiary.tsx` (`findAnyById`).
**Régua:** `src/utils/travessias.test.ts`, `src/utils/travessias.contract.test.ts`.

### `src/data/travessiasViagens.ts`
**Dono de:** a copy da VIAGEM DA NOITE e dos Marcos (04/10/2026, `REGISTRO` §21): `VIAGENS` (3 historinhas por região com desafio, 21 no total, ids `trv-<região>-volta-N`, 1ª pessoa do pet, 2–3 frases, PT/EN) e `MARCO_POSTAIS` (3 postais cosméticos aos 5/10/20 Marcos, `trv-marco-N`). Mesmo tipo `RegionFind` do catálogo; sem arte própria ainda (cai no emoji).
**Exports:** `VIAGENS`, `MARCO_POSTAIS`.
**Chamado por:** `src/utils/travessias.ts` (`passeioFindOfDay`, `findAnyById`).
**Régua:** `src/utils/travessias.test.ts` (bloco "a viagem da noite e os postais dos Marcos").

### `src/utils/travessiaTitles.ts`
**Dono de:** os TÍTULOS das propostas de Travessia (01/10/2026, H12 da navegação do dono) — ao abrir uma região na névoa, as três propostas viram cards fechados com título; o título nomeia o ATO (nunca prêmio, prazo, número ou "desafio"). EN primeiro, par PT-BR junto. Proposta sem título cai no texto do ato.
**Exports:** `TRAVESSIA_TITLES`, `travessiaTitle`.
**Chamado por:** `src/components/play/PasseioSheet.tsx`.
**Régua:** `src/utils/travessiaTitles.test.ts` (toda proposta do catálogo tem título nos dois idiomas; nenhum título com número/prêmio/prazo/"desafio").

### `src/utils/travessiasSave.ts`
**Dono de:** a parte das Travessias que o chunk de entrada precisa SEM o catálogo das regiões (orçamento de bytes): a higienização do save (`normalizeCrossings` — tolera ausência/lixo, filtra `RegionId` inválido, casa, dia malformado, texto livre no id do desafio, repetição) e a pergunta "o save já mexeu no mapa?" (`crossingsTouchMap`).
**Exports:** `REGION_IDS`, `isRegionId`, `normalizeCrossings`, `crossingsTouchMap`, `missionMark` (o "!"/"?" do lote, sem o catálogo — 04/10/2026), tipo `MissionMark`, `missionLive(c, dayKey, now?)` (a missão escolhida ainda vale? 24 h a partir de `pickAt`, rodada 7/M4; sem `pickAt`, só no dia da escolha). `missionMark` devolve `null` se já feita, `'progress'` (marca "?") se ativa e viva, `'available'` (marca "!") nos demais casos — alimenta o ícone único de missões da Home (07/10/2026). `normalizeCrossings` também higieniza `pickDay` (só com ativa), `score` (inteiro 0–9999) e `trip` (dia + região ≠ casa).
**Chamado por:** `src/contexts/GameStateContext.tsx` (load), `src/App.tsx`, `src/utils/travessias.ts` (reexporta).
**Régua:** `src/utils/travessias.test.ts` (inclui `REGION_IDS` = ids do catálogo).

### `src/utils/tema.ts`
**Dono de:** a música-TEMA "Stone Hall Decay" (S17, decisão do dono de 07/10/2026): um `<audio>` em streaming ligado por `createMediaElementSource` ao `busTema` do `audioBus` (sob o `duckGeral`). A preferência NASCE ligada (`STORAGE_KEYS.SOUND_THEME_OFF` guarda o desligado); o som só COMEÇA no primeiro gesto da sessão (`pointerup`/`touchend`/`keydown`/`click`, ouvintes instalados por `armarTemaNoPrimeiroGesto()` no `main.tsx`) — nunca autoplay cego (D11); `play()` recusado rearma. Para por motivo (`sono`/`descanso`/`mudo`, repassados por `pausarTrilha`/`retomarTrilha`) e em `document.hidden`; `isMuted()` impede o início. Formato por `canPlayType` (WebM/Opus, depois M4A) com uma troca em caso de erro; ao acabar, descansa `TEMA_DO_JOGO.pausaEntreVoltasS` (30 s) e volta com fade-in. Não declara alvo de loudness (o arquivo foi mestrado no alvo da trilha de `loudness.ts`).
**Exports:**
- `function armarTemaNoPrimeiroGesto(): void` · `function ligarTema(): void` · `function desligarTema(): void` — gesto; os dois últimos persistem a chave.
- `function pausarTema(motivo?)` · `function retomarTema(motivo?)` · `function temaPausado(): boolean` — E0 (um `Set` de motivos).
- `function iniciarTemaNoGesto(): void` · `function temaIniciado(): boolean` — o gesto da tela de abertura do `IntroScreen` (07/10/2026): idempotente, respeita preferência/mudo/aba.
- `function temaPreferido(): boolean` (⚠️ 19/10/2026, §129: alias de `musicaLigada()`; `SOUND_THEME_OFF` saiu, o switch é o "Música" único) · `function temaTocando(): boolean` · `function escolherFormato(probe): number`.
- `type MotivoDePausa` · `function esquecerTema(): void` — só para teste.
**Chamado por:** `src/main.tsx` (`armarTemaNoPrimeiroGesto`), `src/components/IntroScreen.tsx` (`iniciarTemaNoGesto`, `temaIniciado`, `temaPreferido`), `src/utils/trilha.ts` (repasse de pausa/retomada; `ligarTrilha` desliga o tema), `src/components/SettingsPage.tsx` (⚰️ switch "Música-tema/Theme music"; desde 19/10/2026 é o switch único "Música/Music", §129).
**Depende de:** `audioBus.ts` (`garantirBarramento`), `sonsAssets.ts` (`TEMA_DO_JOGO`), `sounds.ts` (`isMuted`), `safeStorage.ts`, `storageKeys.ts`.
**Régua:** `src/utils/tema.test.ts`, `sonsAssets.contract.test.ts`, `settingsSom.render.test.tsx`.

### `src/utils/trilha.ts`
⚰️ 20/10/2026 (§136): removido o motor do loop de 2 camadas (e os arquivos `trilha-base`/`trilha-ritmo`); o módulo fica para consentimento e pausas. O texto abaixo sobre o loop é histórico.
**Dono de:** ⚠️ (19/10/2026, `SOM.md` §12) `FaixaDaTrilha` é só `'loop'`: as faixas `masmorra` e `arena` (e a percussão derivada) saíram, e o loop de 2 camadas (`trilha-base`/`trilha-ritmo`, ~244 KB) segue no repo mas nenhuma superfície o pede mais — ponto aberto, decidir se sai. ⚰️ Texto anterior: (11/10/2026) agora toca UMA FAIXA por vez (`FaixaDaTrilha = 'loop' | 'masmorra' | 'arena'`, pedida pelo diretor `musica.ts` via `pedirFaixa`, crossfade de `CROSSFADE_MUSICA_S`; `consentirNestaSessao`, `faixaTocando`), refaz a voz se o contexto foi fechado e retoma o contexto ao voltar (`docs/SOM.md` §10.1); ganho = trim por camadas + `GANHO_MUSICA_DB` da política. A trilha — as DUAS camadas de `CAMADAS_DA_TRILHA` (`base` + `ritmo`) em loop no `busTrilha`, tocando juntas num estado só (desde `8a930657`, 21/09/2026). `comecar()` pede o barramento por `garantirBarramento`, carrega as camadas por `carregarAsset`, cria UM ganho de trim = `db2lin(TRIM_TRILHA_POR_CAMADAS_DB[n])` para o NÚMERO de camadas que chegaram (só as prontas tocam), e dá `start` no mesmo instante (`t0`) para todas — o início comum é o que as mantém em fase compasso a compasso; `loopStart` 0, `loopEnd` = `min(duracaoS, buf.duration)` = 28,8 s, o ponto exato de 12 compassos, dentro do 1 s de cauda do arquivo. ⚠️ (19/10/2026) a faixa `masmorra` do loop ficou sem chamador no diretor (o tipo fica; testes de retomada a usam); a chave `SOUND_TRACK_ENABLED` agora NASCE LIGADA e o rótulo é "Música de combate / Combat music" (`SOM.md` §11.2). Nasce desligada (S2) ⚰️ (revogado em 19/10 para as faixas de combate); liga e desliga por gesto (switch "Trilha/Music" da `SettingsPage`, grupo "Som", desde `980bc84c` — ⚰️ o mesmo par vivia no `SettingsModal`, sem gatilho vivo, apagado em `4a8b8049`, #37); `aoGestoSonoro` faz o primeiro `play*` da sessão ligá-la se a preferência persistida estiver ligada (o gesto é o consentimento, sem autoplay no carregamento); E0: o `audioBus` já suspende o contexto com `document.hidden`, e ao voltar a trilha retoma só se foi ligada por gesto nesta sessão; `pausarTrilha`/`retomarTrilha` são os ganchos do `App` para dormir e mudo global; `isMuted()` também barra `comecar()`. Não decide estado E1–E6 (S13 congelada — condição (1) satisfeita, (2) depende do dono).
**Exports:**
- `function ligarTrilha(): void` · `function desligarTrilha(): void` — gesto; persistem `SOUND_TRACK_ENABLED` via `definirTrilhaLigada`.
- `MotivoDePausa = 'sono' | 'descanso' | 'mudo'` (type, desde `592e2c14`) · `function pausarTrilha(motivo = 'sono'): void` · `function retomarTrilha(motivo = 'sono'): void` — E0: **um `Set` de motivos**, não um booleano — a trilha só retoma quando NENHUM motivo segue vivo E o jogador a ligou nesta sessão; `comecar()` recusa enquanto pausada. `function trilhaPausada(): boolean` — para teste e UI. ⚰️ Até `a6c1cd8a` a pausa vivia dentro de `handleSleep`, só o gesto manual parava a trilha: o sono AUTOMÁTICO (`AUTO_SLEEP_*`) e a janela de descanso não a tocavam, e o primeiro gesto sonoro de uma sessão aberta depois das 23h religava a trilha com o pet dormindo (`06-som-arte-design-marca-r2` S-1/S-2). Hoje o `App.tsx` pausa por ESTADO: `useEffect([isSleeping])` → `'sono'`; checagem a cada 60 s de `isWithinWindow(rest.window, now, 0)` (tolerância zero — os 45 min existem para premiar deitar cedo, não para calar som antes da hora) → `'descanso'`; `handleToggleSound` → `'mudo'`.
- `function aoGestoSonoro(): void` — chamado por `play()` de `sounds.ts`; age só no primeiro gesto da sessão, e desde `592e2c14` só com `!document.hidden` e sem pausa viva.
- `function trilhaPreferida(): boolean` · `function trilhaTocando(): boolean`.
- `function camadasTocando(): number` — (21/09/2026) quantas camadas estão tocando agora: 0, 1 ou 2.
- `function esquecerTrilha(): void` — só para teste.
**Chamado por:** `src/App.tsx` (`pausarTrilha`/`retomarTrilha` nos efeitos de `isSleeping` e da janela de descanso e em `handleToggleSound`), `src/components/SettingsPage.tsx` (`ligarTrilha`/`desligarTrilha`/`trilhaPreferida`; ⚰️ o `SettingsModal.tsx` que também os chamava foi apagado em `4a8b8049`), `src/utils/sounds.ts` (`aoGestoSonoro`)
**Régua:** `src/components/settingsSom.render.test.tsx` (desde `980bc84c`: o toque em "Trilha" na `SettingsPage` liga e desliga a chave própria — `trilhaPreferida()` vai a `true` e volta a `false`); `src/utils/trilha.e0.test.ts` (5, desde `592e2c14` — dormir para/acordar retoma; pet já dormindo, o 1º gesto não religa; desligar o mudo dormindo não acorda; janela de descanso é motivo próprio; retomar sem gesto na sessão não toca; ⚰️ "nenhuma para E0" até `a6c1cd8a`); o ponto de loop comum das camadas é travado por `sonsAssets.contract.test.ts`; o valor de `TRIM_TRILHA_POR_CAMADAS_DB` não tem teste (`grep -n TRIM_TRILHA src/utils/*.test.ts` vazio em 21/09/2026) — **régua: nenhuma**

### `src/utils/elementPotion.ts`
**Sincronização 12/11/2026 (§311):** `PotionFilter`/`POTION_FILTERS` (all, can, enough, base, composite), `potionRecipe(id, essences, inventory)` (receita com TEM/PRECISA por essência e por poção-base; `canCraft`) e `potionListFor(essences, inventory, bases, filter, unlocked)` (lista completa, criáveis primeiro) — a lista da Vesca (`ElementPotionSheet`).
**Sincronização 09/11/2026:** `POTION_MAX_COMPONENTS` (4: curados têm até 4 bases), `potionIngredients(elementId)` (a poção de CADA base componente, ids únicos; base = nada), `readVescaOffered()`/`writeVescaOffered(ids)` (elementos que a Vesca já ofereceu, por aparelho, para não repetir o modal) e o filtro por bases (E) — `selectedBases(selected)`, `compositionHasBases(comp, selected)`, `elementMatchesBases(id, selected)`: a composição contém TODAS as bases escolhidas; sem escolha passa tudo; composição desconhecida só passa sem escolha.

Dono único da Poção de Elemento (30/10/2026): custos (`POTION_COSTS`: base 100 da própria essência; composto = 1 poção de cada base + 50 do composto, §250), gatilho da Vesca (`essenceThresholdCrossings`), filtro E por bases (`elementsMatchingBases`), saldo (`affordablePotionElements`), fabricar (`craftPotion`, via `spendEssences`), dar ao Soulmon (`givePotion`/`applySpecialItem`, sobrescreve `evolutionPotion`) e consumir na evolução (`applyPotionOnEvolve` → `potionElement`, lido por `petElementOf`). Regra do dono: vale SÓ para a próxima evolução — na seguinte `potionElement` é limpo e o elemento volta ao da pontuação (`soulmonMeta.dominantElement`). Chave de inventário `potion:<elementId>`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const hasFlask = (inventory: Record<string, number> | undefined): boolean => (inventory?.[FLASK_KEY] ?? 0) >= 1;` — função; `true` se o inventário tem ao menos 1 do item `FLASK_KEY` (Frasco de Alma).
- `const needsFlask = (elementId: string): boolean => elementId !== ELEMENTO_NEUTRO_ID && (essenceComposition(elementId)?.length ?? …` — função. Só a poção BÁSICA (1 elemento base) consome o Frasco de Alma (dono, 06/12/2026).
- `function limparPocaoAoEvoluir<T extends { potionElement?: string }>(prev: T): T` — função. Na evolução o elemento de poção da forma anterior não passa adiante (volta ao da jornada).
- `function devolverPocaoPendente<T extends { foodInventory: Record<string, number>; evolutionCrystal?: { to: string; key?: string }…` — função. Save com poção PENDENTE do modelo antigo ('evolutionPotion', até 30/11/2026): ela volta ao inventário (sem gastar frasco) e o campo some.

### `src/utils/betaResetGrant.ts`

Dono do REGISTRO §209 (31/10/2026): `resetAlignmentPoints` (zera `powerPoints`/`harmonyPoints`/`benevolencePoints` — usado no commit da evolução em `handleEvolve` e pelo item), o Zerador de Pontos 🔄 (`RESET_POINTS_EMOJI`, kind `reset` em `SPECIAL_ITEMS`), a concessão única do beta (`applyBetaResetGrant`, chamada no fim de `hydrateSave`; flag `grants.resetBHP_beta_2026_10`; `BETA_RESET_CUTOFF` 02/11/2026 por `bornAt`), `sanitizeGrants` e a linha do recap (`pointsResetLine`). Só cliente — o servidor não valida pontos nem inventário.

### `src/utils/libraryForms.ts`
**Dono de:** as FORMAS JÁ VISTAS dos Soulmon de outros jogadores na Biblioteca (REGISTRO §210, 31/10/2026): `{ [idDoJogador]: SeenForm[] }` na chave `STORAGE_KEYS.LIBRARY_FORMS`, só no aparelho (não vai no save em nuvem). Dedupe por estágio + URL, no máximo 8 formas por criatura, URL só de host permitido (`isSafeSpriteSrc`), leitura tolerante a lixo; junta com o histórico do amigo vindo de `community.js?action=forms`.
**Consumidores:** `LibraryPage.tsx` (grava a forma atual ao carregar a lista e abre o modal com todas).

### `src/utils/preloadImage.ts`
**Dono de:** a pré-carga (download + `decode`) de imagem antes de ela entrar na tela (§P-PRECARGA-ROUND). Erro silencioso.
**Exports:** `preloadImages(fontes)` — URL ou `background` CSS; nunca rejeita.
**Chamado por:** `src/components/ArenaGame.tsx`, `src/components/DungeonGame.tsx`
**Régua:** `preloadImage.test.ts`
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function preloadDaTela(raiz: ParentNode): Promise<void>` — função. As imagens que a tela JÁ desenhou ('img', pôster de vídeo, fundo inline): quem sorteou foi o próprio jogo.

### `src/utils/premiumFood.ts`
**Dono de:** A COMIDA PREMIUM (chave de inventário `emoji + ★`, números, tetos por dia/semana, drop determinístico) — dono único; o USO mora em `specialItemUse.ts` e o drop em `careRules.completeTask`.
**Exports:**
- `PREMIUM_SUFFIX`, `PREMIUM_ENERGY` (5), `PREMIUM_DROPS_PER_DAY` (1), `PREMIUM_DROPS_PER_WEEK` (3), `PREMIUM_USES_PER_DAY` (1) — as constantes; energia sempre limitada pelas barras do estágio.
- `premiumKey`, `isPremiumKey`, `premiumBase` — a chave de inventário e o inverso.
- `PremiumRecord` (interface) — o registro `premiumFood` no SAVE (`day`, `dropped`, `used`, `week`, `weekDropped`), em ISO do DIA DO JOGADOR.
- `function weekMondayOf(dayKey: string): string`, `premiumDroppedToday`, `premiumUsedToday`, `premiumDroppedThisWeek` — leituras idempotentes sob a virada.
- `function premiumDropFor(state, task, now): boolean` — ≥ `MIN_STEPS_FOR_PREMIUM` (3) subitens, todos feitos, tetos livres.
- `function withPremiumDrop(state, categoryFoodEmoji, now)` — PURA: soma 1 no inventário e grava o registro.
- `PREMIUM_SPECIAL_ITEMS` — uma entrada de `SPECIAL_ITEMS` por comida de categoria ("Maçã premium" / "Premium Apple").
**Chamado por:** `src/utils/careRules.ts`, `src/utils/specialItemUse.ts`, `src/utils/shop.ts`, `src/utils/itemArt.ts`, `src/App.tsx`, `src/components/home/Mochila.tsx`
**Régua:** `taskSteps.rule.test.ts`, `subitens.render.test.tsx`
### `src/utils/musica.ts`
**Dono de:** O DIRETOR DE MÚSICA (11/10/2026, `docs/SOM.md` §10): a tabela superfície → faixa e o apply com crossfade. ⚠️ (19/10/2026, `SOM.md` §12) a tabela agora é: casa = tema "Stone Hall Decay"; masmorra, arena, torneio e duelo = "Stone Hall Combat" (`'combate'`); pesadelo = "Stone Hall Nightmare" (`'pesadelo'`). O lobby do Torneio NÃO é combate: sem o −3 dB; as lutas têm −3 dB. ⚰️ "masmorra = loop", "dungeon theme", "pvp theme", a faixa derivada da Arena e o terror procedural saíram, sem fallback. ⚰️ O interruptor "Música de combate" e o fallback para o tema saíram (§129, 19/10/2026): o interruptor único "Música" cobre Home, combate e Pesadelo, e desligado = silêncio em todas. Não toca nada, não tem número de loudness: manda o `tema.ts` (motivo de pausa `cena`), o `musicaDeCombate.ts` e o `trilha.ts` (`pedirFaixa`).
**Sincronização 09/11/2026:** `Superficie` ganhou `respiracao` e `chama` (faixa própria cada, 04/11/2026) e `chefe-minigame` (boss do Elemental Fusion e boss especial da Chuva de Almas: por ora usa a faixa `combate`, com o degrau de combate ligado; quando a `chefe-adrenalina` do dono chegar só a linha do mapa muda). As superfícies calmas `respiracao` e `chama` não têm o degrau de combate.
**Exports:**
- `Superficie = 'casa' | 'masmorra' | 'torneio' | 'duelo' | 'arena' | 'pesadelo'` (⚠️ 19/10/2026: `torneio` e `duelo` novos; `SUPERFICIE_EM_COMBATE` decide o −3 dB) (⚰️ 19/10/2026: `pesadelo` não é mais o terror procedural; toca "Stone Hall Nightmare") · `FaixaDeMusica = 'tema' | FaixaDaTrilha` (types) · `FAIXA_DE_COMBATE` — a tabela das faixas de combate.
- `function escolherFaixa(s, musicaOn): FaixaDeMusica | null` — PURA (§129, 19/10/2026): ligada, Home = tema, combates = `'combate'`, Pesadelo = `'pesadelo'`; desligada = `null` (silêncio em todas). ⚰️ Antes: `(s, temaOn, combateOn)` com duas preferências.
- `function musicaPreferida(): boolean` · `function ligarMusica(): void` · `function desligarMusica(): void` — (§129) leem/gravam a preferência única via `audioBus` (`musicaLigada`/`definirMusicaLigada`) e reavaliam a faixa; usadas pelo switch "Música" da `SettingsPage`.
- `function reavaliarMusica(): void` — reaplica a escolha (superfície mudou ou interruptor das Configurações).
- `function entrarNaSuperficie(s): () => void` — chamar num `useEffect` de montagem; o retorno volta à superfície ANTERIOR (pilha). Abrir a masmorra/arena é o gesto da S2 (`consentirNestaSessao`), só com a chave ligada.
- `function iniciarMusica(): void` (`main.tsx`, só decide) · `function superficieAtual()` · `function esquecerMusica()` (teste).
**Chamado por:** `src/main.tsx`, `src/components/SettingsPage.tsx` (`reavaliarMusica`), `src/components/DungeonGame.tsx` (`'masmorra'`), `src/components/ArenaGame.tsx` (`'arena'`), `src/components/NightmareBattle.tsx` (`'pesadelo'`), ⚠️ (19/10/2026) `src/components/TournamentPage.tsx` (`'torneio'`), `src/components/DuelScreen.tsx` (`'duelo'`). A folha "Arena livre" (`DueloSheet`) abre a `ArenaGame` (PvE) e toca "Stone Hall Combat" (⚰️ a faixa derivada saiu em 19/10/2026).
**Régua:** `src/utils/musica.test.ts`, `src/components/settingsSom.render.test.tsx`

### `src/utils/streamMusica.ts`
**Dono de:** ⚠️ (19/10/2026, `docs/SOM.md` §11.3) o PLAYER de `<audio>` em streaming, extraído do `tema.ts`: formato por `canPlayType`, troca de formato no erro, refaz o `<audio>` no bfcache, pausa entre voltas, fade-in. Um dono só.
**Exports:** `criarPlayerDeStreaming(opcoes)` → `PlayerDeStreaming` (`comecar`, `parar`, `ocultar`, `rampaParaAlvo`, `tocando`, `esquecer`) · `escolherFormatoDe(formatos, probe)` · types `OpcoesDoStreaming`, `PlayerDeStreaming`.
**Chamado por:** `src/utils/tema.ts`, `src/utils/musicaDeCombate.ts`

### `src/utils/musicaDeCombate.ts`
**Dono de:** ⚠️ (19/10/2026, `docs/SOM.md` §11 e §12) o ESTADO das duas faixas de combate em streaming ("Stone Hall Combat" para todos os combates e "Stone Hall Nightmare" para o Pesadelo; as antigas "dungeon theme" e "pvp theme" saíram): faixa pedida, consentimento da sessão (o 1º gesto sonoro, sem gravar a preferência), pausas por motivo `sono`/`descanso`/`mudo`; toca no `busTrilha` com crossfade de `CROSSFADE_MUSICA_S`, pausa entre voltas de 4 s, fade-in de 2 s. Manifesto `MUSICAS_DE_COMBATE` = `{ combate, pesadelo }` em `sonsAssets.ts`.
**Exports:** `pedirMusicaDeCombate(f, combate?)` · `consentirMusicaDeCombate(on)` · `pausarMusicaDeCombate(m)` / `retomarMusicaDeCombate(m)` · `musicaDeCombateTocando()` · `musicaDeCombatePedida()` · `esquecerMusicaDeCombate()` (teste) · type `MotivoDePausa`.
**Chamado por:** `src/utils/musica.ts` (diretor), `src/utils/trilha.ts` (consentimento em `ligarTrilha`/`desligarTrilha`/`consentirNestaSessao`/`aoGestoSonoro` e repasse de pausa/retomada)
**Régua:** `src/utils/sonsAssets.contract.test.ts` (procedência dos arquivos; ⚰️ 19/10/2026: eram 4, hoje os 4 de combate/Pesadelo + os 2 do tema)

> REMOVIDO em 19/10/2026 (`docs/SOM.md` §12, `REGISTRO-DE-DECISOES.md` §126): `trilhaArena.ts` (percussão da faixa derivada da Arena), `trilhaPesadelo.ts` e `trilhaPesadeloSintese.ts` (terror procedural do Pesadelo), com o encaixe `pesadelo-trilha.mp3`. Sem fallback. Arena e Pesadelo tocam faixas em streaming por `musicaDeCombate.ts`.
**Pesadelo abre mudo? (01/11/2026):** `pausasQueCalam(f, ps?)` — quantas pausas calam a faixa `f`; o `descanso` (pelo relógio, 23h–07h) NÃO cala o `pesadelo` (que abre sozinho na 1ª abertura do dia, muitas vezes dentro da janela), mas `sono` e `mudo` calam. Se o navegador recusa o `play()`, o PRÓXIMO gesto (`pointerdown`/`touchend`/`keydown`/`click`, captura) tenta de novo.

### `src/utils/specialGate.ts`
**Dono de:** A SERIALIZAÇÃO de tempo de cena dos especiais (11/10/2026, `docs/SOM.md` §10.6): "enquanto rola um especial, pare os ataques dos dois e retome depois; um de cada vez". Encenação pura — não importa o motor de combate e não muda nada do núcleo/servidor.
**Exports:** `Portao`, `ConfigDoPortao` (types) · `fechar` / `avancar` (o relógio PARA na cena + trajeto, aplica o golpe, segura a cauda e solta recuado) · `bloqueiaComecar` / `bloqueiaAplicar` · `serializarEspeciais(events, fx)` — dois `cast` no MESMO instante (espelho) viram `cast A, golpe A, cast B, golpe B`, retratos refeitos por deltas.
**Chamado por:** `src/components/DuelScreen.tsx`
**Régua:** `src/utils/specialGate.test.ts`, `src/components/DuelScreen.especialEmSerie.render.test.tsx`, `src/components/games/useGroupBattle.especialEmSerie.contract.test.ts`

### `src/utils/specialItemUse.ts`
**Dono de:** O USO de item especial (glitchtama, coraçãozinho, chip) aplicado ao `prev` — dono único, distinto de `careUpdaters.ts`.
**Sincronização 09/11/2026:** `REDUCE_CHIPS_PER_STAGE` (3) e `reduceChipsUsedThisStage(state)` — limite PRÓPRIO dos chips de redução, que NÃO soma com o dos que aumentam (3 + 3 no mesmo estágio); registro `chipsReduceStage`, vale só para o estágio gravado nele (mesmo molde de `chipsStage`).
**Exports:**
- `SpecialRefusal` (type) — O USO de um item especial da pastinha — glitchtama, coraçãozinho, chip. ⚠️ Por que este arquivo existe, e por que NÃO é o `careUpdaters.ts`.
- `CHIPS_PER_STAGE` (3), `ChipStageUse` (interface `{ stage, used }`, campo `chipsStage` do save), `chipsUsedThisStage(state)` — D-97 (19/10/2026): no máximo 3 chips por ESTÁGIO, todos os tipos somados. Recusa `'stage-cap'` (o chip não é consumido); a contagem só vale para o `evolutionStage` gravado nela e é zerada ao evoluir, renascer e degenerar (`App.tsx`). Save antigo entra com 0 usados. REGISTRO §121.
- `GLITCHTAMA_PER_DAY` — Quantos 🌀 Glitchtama o jogador pode CONSUMIR por dia do jogador. ⚠️ Este teto não é economia, é a espinha da progressão — e ele foi acrescentado depois de uma auditoria fazer a conta (06/09/2026). O Glitchtama dá +1 `perfectDays`, que é a moeda que a escada de evolução consome.
- `GlitchtamaUse` (interface) — O registro do teto, no SAVE (`glitchtamaUse`), nunca no localStorage. Mesmo motivo do `careCaps` e do `poopDrainCharge`: um teto que se fura trocando de aparelho não é um teto.
- `SpecialItemState` (interface) — Fatia do GameState que o uso de item especial lê e escreve. Ganhou **`missionPerfectDays?`** em `cf6315e1` (decisão do dono #41/#60).
- `function glitchtamaUsedToday(state: SpecialItemState, now: Date): number` — Quantos Glitchtama já foram usados HOJE. Dia diferente = zero — o registro antigo não é apagado, é simplesmente ignorado, que é o que torna esta leitura idempotente sob a virada.
- `function specialRefusal(state: SpecialItemState, emoji: string, now: Date): SpecialRefusal | undefined` — O uso seria recusado? Separado de `applySpecialItem` pelo mesmo motivo de `rubDecision`: a recusa acende sinal na UI (o coração cheio pisca o `healCapSignal`), e efeito colateral não entra em updater.
- `function applySpecialItem<T extends SpecialItemState>( prev: T, emoji: string, now: Date): { state: T; refused?: SpecialRefusal }` — Um item especial usado sobre o `prev`. ⚠️ A recusa é RECONFERIDA aqui, sobre o `prev` — a checagem de fora existe só pelo sinal na UI.
**Chamado por:** `src/App.tsx`
**Régua:** `specialItemUse.test.ts`
**Avisos do arquivo:**
- ⚠️ Existe separado de `careUpdaters.ts` porque item especial não tem TETO (aquele arquivo guarda tetos). `perfectDays`/`totalPerfectDays`/`CHIP_BOOST` alimentam evolução e o teto de geração de sprite — a extração é aritmeticamente idêntica ao inline anterior.
- ✅ **O 🌀 escreve `missionPerfectDays`, não `totalPerfectDays`** (decisão do dono #41/#60, 22/09/2026). ⚰️ Até então ele somava no vitalício que `achievements.ts` lê, e o perfil medido — zero hábitos, uma run de masmorra por dia — terminava 90 dias com `totalPerfectDays = 90` e **nenhum** dia completo real, abrindo `perfect-day` e `dias-completos-30` sem nunca ter cumprido uma meta; e `dias-completos-30` é justamente a conquista que substituiu `tasks-100` para deixar de premiar CONTAGEM (linha vermelha #16). `perfectDays` (o que a escada consome) **não** mudou. A leitura é `prev.missionPerfectDays ?? prev.totalPerfectDays ?? 0`.
**Regra de negócio:** O uso de item especial (glitchtama tem teto de 1/dia — a espinha da progressão do Ultra). [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/spriteCopy.ts`
**Dono de:** Microcopy PT/EN da geração incremental de sprite (`spec-geracao-incremental.md` §7) — linguagem diegética, nunca técnica.
**Exports:**
- `SpriteText` (interface) — campos: `pt`, `en`.
- `SPRITE_COPY` — tabela/dado de configuração (ver código; 29+ linhas).
- `SpriteCopyKey` (type) — `keyof typeof SPRITE_COPY`
- `function spriteText(key: SpriteCopyKey, language: Language): string` — O texto PT/EN de uma chave de microcopy.
- `function spriteFailText(kind: SpriteFailKind, language: Language): string | null` — O texto de uma falha registrada, quando ela pede ação do jogador; `null` caso contrário.
**Chamado por:** `src/App.tsx`, `src/components/EvolutionPath.credencial.render.test.tsx`, `src/components/EvolutionPath.tsx`
**Régua:** nenhuma (`ls src/utils/spriteCopy*.test.ts` vazio).

### `src/utils/spriteGen.ts`
**Dono de:** Chama o backend de geração de sprite, pixeliza o resultado e monta o lote das N formas.
**Exports:**
- `SpriteGenOptions` (interface) — campos: `grid`, `colors`, `transparentBg`, `scale`.
- `SpriteGenReason` (type) — Por que a geração parou. **409 e 402 são contratos DIFERENTES** e o cliente não pode confundi-los (`custo-geracao-sprite.md` §5 + `_aiGuard.js`): - `lifetime-cap` (**402**) — a CONTA estourou o teto vitalício. Para para sempre, em todas as formas.
- `class SpriteGenError extends Error { readonly reason: SpriteGenReason; readonly status: number; readonly retryAfter?: number; readonly serverMessage?: { 'pt-BR': string; en: string }; constructor( reason: SpriteGenReason, status: number, message: string, extra: { retryAfter?: number; serverMessage?: { 'pt-BR': string; en: string } } = {})`
- `RequestSpriteOptions` (interface) — campos: `referenceImageUrls`, `promptFallback`, `formId`, `signal`.
- `function requestSprite( prompt: string, options: RequestSpriteOptions = {}): Promise<` — Chama o backend e devolve a imagem crua (URL/data URL) gerada pela IA.
- `function pixelizeDataUrl(dataUrl: string, opts: SpriteGenOptions = {}): Promise<string>` — Pixeliza uma imagem (data URL) em sprite v-pet: recorte quadrado central → redução ao grid → quantização de paleta → reamplia com pixels duros. Roda no browser (usa <canvas>).
- `function generateSprite( prompt: string, opts?: SpriteGenOptions, promptFallback?: string, formId?: string): Promise<string>` — Gera + pixeliza um único prompt. Devolve o sprite final (data URL).
- `StagePrompt` (interface) — campos: `key`, `prompt`, `promptFallback`, `formId`.
- `StageSprite` (interface) — campos: `key`, `sprite`.
- `function generateAllSprites( stages: StagePrompt[], opts: SpriteGenOptions & { onProgress?: (done: number, total: number, key: string) => void } = {}): Promise<` — Gera as N formas em sequência (evita rajada de chamadas simultâneas ao backend), reportando progresso. Retorna o que conseguiu; erros por forma são acumulados sem abortar as demais.
**Chamado por:** `src/components/OraclePage.tsx`, `src/hooks/useSpriteGeneration.ts`, `src/utils/spriteRunner.ts`, `src/components/SoulmonOnboarding.tsx`
**Régua:** `spriteGen.contract.test.ts`
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const SPRITE_REQUEST_TIMEOUT_MS = CRYSTAL_ATTEMPT_TIMEOUT_MS;` — constante. Sem resposta do servidor depois disto o pedido é abortado (antes ficava pendurado para sempre e prendia o cristal da evolução).
- `function sinalComTeto(ms: number, externo?: AbortSignal): { signal: AbortSignal; estourou: () => boolean; limpar: () => void }` — função. Sinal que aborta quando passa 'ms' OU quando 'externo' aborta.

### `src/utils/spriteDoPerfil.ts`
**Dono de:** qual sprite o perfil público publica (Torneio, Biblioteca, Bosque do Clã): a do estágio atual, senão a última já alcançada; nunca a primeira do acervo.
**Exports:**
- `function spriteDoPerfilUrl(lib: SpriteLibrary, evolutionStage: string, unlocked: readonly string[] | undefined): string | null` — URL da arte a publicar, ou `null` sem nenhuma alcançada.
**Chamado por:** `src/contexts/GameStateContext.tsx`
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function spriteDoPerfilUrl(lib: SpriteLibrary, evolutionStage: string, unlocked: readonly string[] | undefined): string | null` — função; URL do sprite do estágio atual; se não houver, o do último estágio desbloqueado que tenha URL (varre do fim); `null` se nenhum.

### `src/utils/spriteLibrary.ts`
**Dono de:** O ACERVO DE SPRITES do jogador — estado puro da geração incremental (`spec-geracao-incremental.md`, gate em PASS).
**Exports:**
- `SpriteEntry` (interface) — Uma forma desenhada. Só metadado — o binário mora no Cache Storage.
- `SpriteFailKind` (type) — Por que uma forma não tem sprite próprio. `form-cap` (409) e `lifetime-cap` (402) são **contratos diferentes** e não podem ser tratados como um só: o 402 é a conta inteira parando para sempre; o 409 é UMA forma que esgotou as 3 tentativas dela, com as outras dez seguindo (…)
- `SpriteFormFailure` (interface) — campos: `attempts`, `manual`, `kind`, `terminal`, `lastAt`.
- `PendingTune` (interface) — A oferta de adoção da forma ATUAL (§2.3.1). Expira em uma virada de dia.
- `SpriteLibrary` (interface) — campos: `sprites`, `failures`, `pendingTune`, `reverted`, `tunedUnseen`.
- `SPRITE_FORM_ATTEMPT_CAP` — Teto de tentativas por forma — disjuntor LOCAL de falhas por forma (3); desde a release/beta-1 o servidor permite UMA geração por forma (`perFormLifetime: 1`) e devolve a unidade em falha transitória, então estas tentativas contam falhas, não gerações. O servidor é a autoridade; isto é o disjuntor local que evita gastar uma chamada que já se sabe recusada.
- `SPRITE_MANUAL_RETRY_CAP` — Botão manual: 3 por forma, vitalício (`custo-geracao-sprite.md` §6).
- `SPRITE_MANUAL_COOLDOWN_MS` — Cooldown do botão manual, em ms (idem §6).
- `function isSafeSpriteUrl(url: unknown): url is string` — A URL pode virar `<img src>`? Guarda ÚNICA — `normalizeSpriteLibrary`, `recordSprite` e `spriteGen.loadImage` compartilham esta função em vez de cada um ter o seu dicionário de esquema, que é o mesmo motivo pelo qual `SpriteFailKind` empresta os nomes de `cloudSave.ts`: duas (…)
- `function isSafeSpriteSrc(url: unknown): url is string` — A URL pode virar `<img src>` num ponto que TAMBEM exibe asset do Vite?
- `function emptySpriteLibrary(): SpriteLibrary` — Acervo vazio (sem sprites, falhas nem oferta pendente).
- `function normalizeSpriteLibrary(raw: unknown): SpriteLibrary` — Normaliza o que veio do save (localStorage OU nuvem — os dois são dado não confiável). Campo novo sempre com fallback `?? padrão`, regra do `CLAUDE.md`.
- `function hasSprite(lib: SpriteLibrary, formId: string): boolean` — `sprites[formId]` existe? É a ÚNICA pergunta do gatilho (§3.5).
- `function displaySprite(lib: SpriteLibrary, formId: string): SpriteEntry | null` — O sprite a EXIBIR nesta forma — `null` significa "usa a arte de reserva" (`getSpriteForStage`), que é o piso do Invariante nº 1 e **nunca é erro**.
- `function isNewbornLibrary(lib: SpriteLibrary): boolean` — O acervo ainda não desenhou NADA — é a ocasião A (`birthBatch`), o lote de nascimento de quem acabou de criar a árvore (achado **F-1** do gate).
- `function isAccountCapped(lib: SpriteLibrary): boolean` — A CONTA já bateu o teto vitalício (402, `lifetime-cap`) em alguma forma?
- `function isFormCapped(lib: SpriteLibrary, formId: string): boolean` — Esta FORMA esgotou as 3 tentativas dela? (409 — não desliga as outras.)
- `function recordSprite( lib: SpriteLibrary, entry: SpriteEntry, opts: { adopt: 'now' | 'ask'; dayKey?: string }): SpriteLibrary` — Registra um sprite que chegou. `adopt: 'now'` = ocasião A e formas FUTURAS (chegam caladas). `adopt: 'ask'` = a forma ATUAL depois da cerimônia (ocasião C): a troca do rosto do bicho é do jogador (§2.3.1), então vira `pendingTune`.
- `function recordFailure( lib: SpriteLibrary, formId: string, kind: SpriteFailKind, opts: { manual?: boolean; at?: number } = {}): SpriteLibrary` — Registra uma falha. 409 e 402 gravam terminais DIFERENTES — de propósito.
- `function canManualRetry( lib: SpriteLibrary, formId: string, now: number = Date.now()): boolean` — O botão "Tentar de novo" pode aparecer? Nunca em estado terminal — botão que sempre falha é pior que botão ausente (`custo-geracao-sprite.md` §9).
- `function tuneVisor( lib: SpriteLibrary, formId: string, opts: { auto?: boolean } = {}): SpriteLibrary` — Adota o sprite próprio desta forma. `auto: true` é a adoção da VIRADA DO DIA, que acontece sem gesto nenhum do jogador — e é ela que precisa deixar rastro (`tunedUnseen`), porque quem nunca abre a aba Evolução acordava com o rosto do bicho trocado sem nenhum aviso (achado (…)
- `function markTuneSeen(lib: SpriteLibrary, formId: string): SpriteLibrary` — O jogador finalmente viu o selo `NOVO` desta forma.
- `function revertVisor(lib: SpriteLibrary, formId: string): SpriteLibrary` — "Voltar ao traço antigo" — devolve a reserva sem apagar o sprite pago.
- `function autoTuneDue(lib: SpriteLibrary, dayKey: string): string | null` — A oferta expirou? (§2.3.1: "se o card continuar sem toque até a **próxima virada de dia**, a adoção acontece sozinha".) O sprite nunca expira — só a oferta de escolher o momento.
- `SpriteCardState` (type) — Estados de card da página de Evolução (§2.2).
- `CardStateContext` (interface) — campos: `generating`, `imminent`, `reachable`, `online`, `unseen`.
- `function cardState(lib: SpriteLibrary, formId: string, ctx: CardStateContext): SpriteCardState` — O estado do card, e ele é UM só. A ordem das perguntas é a regra: o terminal de conta (402) e o de forma (409) mandam mais que "ainda estou gerando", porque sem isso um card ficaria pulsando para sempre por algo que já parou.
**Chamado por:** `src/App.tsx`, `src/components/EvolutionPath.credencial.render.test.tsx`, `src/components/EvolutionPath.estados.render.test.tsx`, `src/components/EvolutionPath.scanline.render.test.tsx`, `src/components/EvolutionPath.silhueta.render.test.tsx`, `src/components/EvolutionPath.sintonia-anuncio.render.test.tsx`, `src/components/EvolutionPath.sprite.render.test.tsx`, `src/components/EvolutionPath.tsx`, `src/components/LibraryPage.tsx`, `src/components/PlayerDetailModal.tsx`, `src/components/sintonia-chiado.render.test.tsx`, `src/components/spriteUrl.beacon.render.test.tsx`, `src/contexts/GameStateContext.tsx`, `src/hooks/useSpriteGeneration.ts`, `src/utils/spriteCopy.ts`, `src/utils/spriteGen.ts`, `src/utils/spriteRunner.ts`, `src/utils/spriteTrigger.ts`
**Régua:** `spriteLibrary.test.ts`
**Avisos do arquivo:**
- ⚠️ Reverter e re-sintonizar NÃO consomem o teto de tentativas — nenhuma função de adoção toca `attempts`.

### `src/utils/frameShopNav.ts`
**Dono de:** o pedido "abrir Mercado > Frames" a partir do Perfil (D-16, 19/10/2026): `OPEN_FRAME_SHOP_EVENT` e `requestOpenFrameShop()` (evento de janela; a moldura não se compra no Editar perfil). **Chamado por:** `ProfileEditor`; **ouvido por:** `App` (`goTo` + `pendingSheet`).

### `src/utils/opponentArt.ts`
**Dono de:** a arte do oponente (D-60, 19/10/2026): `resolveOpponentLine`, `opponentSprite`, `opponentIcon`, `isKnownArtLine`. Usa a `artLine` do perfil; sem ela (perfil antigo) cai num inicial atual por hash estável do id — nunca na árvore genérica `SOULMON_SPRITES`. **Chamado por:** `TournamentPage`, `LibraryPage`, `PlayerDetailModal`.

### `src/utils/showerPlacement.ts`
**Dono de:** onde fica o chuveirinho do banho na Home (D-11, 19/10/2026): `showerPlacement({ footY, spriteBox, size, zoom, airLiftPx?, margin? })` — sobre a cabeça, nunca acima do topo visível do palco depois do zoom da cena (`CENA_ZOOM`), com ou sem altitude; devolve também onde as gotas nascem. Mesma geometria do Z do sono. Puro. **Chamado por:** `CompanionHUD` (bloco `isShowering`). **Régua:** `utils/showerPlacement.test.ts`.

### `src/utils/sleepZ.ts`
**Dono de:** onde fica o Z do sono na Home (14/10/2026): `sleepZPlacement({ footY, spriteBox, size, zoom, airLiftPx?, margin? })` — ao lado da cabeça, nunca acima do topo visível do palco depois do zoom da cena (`CENA_ZOOM`), com ou sem altitude. Puro. **Chamado por:** `CompanionHUD` (bloco `isSleeping`). **Régua:** `utils/sleepZ.test.ts`.

### `src/utils/spritePose.ts`
**Dono de:** a pose do sprite — `SpritePose = { flipX, altitude: 'ground' | 'air' }`, a sanitização (lixo -> chão, sem espelho), a conta do espelho do passeio (`mirrorSprite`, em que `flipX` inverte a "frente" da arte), a frase de direção do prompt de geração (`SPRITE_FACING_PROMPT`: arte virada à DIREITA) e o ÚNICO ponto de escrita, `applySpritePose(patch)`. Vale na home e no overlay do desktop; combate fica de fora (o palco fixa os lados).
**Exports:** `SpritePose`, `SpriteAltitude`, `DEFAULT_SPRITE_POSE`, `SPRITE_FACING_PROMPT`, `AIR_LIFT_PX`, `sanitizeSpritePose`, `mirrorSprite`, `applySpritePose`, `registerSpritePoseWriter`, `registerSpritePoseReader`, `getSpritePose`, `mergeSpritePose`.
**Chamado por:** `src/contexts/GameStateContext.tsx` (campo `spritePose`, writer), `src/components/SpritePoseRows.tsx`, `src/components/CompanionHUD.tsx`, `src/components/ChatBox.tsx` (ações `flip_soulmon`/`fly`/`land`, via `getSpritePose` + `applySpritePose`), `src/utils/oracle/motor.ts`, `desktop/renderer/src/main.ts`, `desktop/renderer/src/cloudSync.ts`.
**Régua:** `src/utils/spritePose.test.ts`, `src/contexts/GameStateContext.spritePose.test.tsx`, `src/utils/spritePose.desktop.contract.test.ts`.

### `src/utils/spriteRunner.ts`
**Dono de:** O executor de um lote de geração de sprite — serial, com recuo, sem React.
**Exports:**
- `SPRITE_RETRY_BACKOFF_MS` — Recuo entre as duas retentativas automáticas, em ms.
- `SpriteRunnerDeps` (interface) — campos: `generate`, `onResult`, `onFailure`, `sleep`, `isCancelled`.
- `SpriteRunResult` (interface) — campos: `done`, `failed`, `aborted`.
- `function runSpriteBatch( formIds: readonly string[], deps: SpriteRunnerDeps): Promise<SpriteRunResult>` — Roda um lote de formas em série (nunca paralelo), acumulando sucesso/falha por forma sem abortar o lote inteiro.
**Chamado por:** `src/hooks/useSpriteGeneration.ts`
**Régua:** `spriteRunner.test.ts`

### `src/utils/spriteTrigger.ts`
**Dono de:** O gatilho da geração incremental de sprite — função pura — e, desde WP4.29 (`8be8f9c5`, D-G8b/c/d, 22/09/2026), a INCUBAÇÃO: quando o jogador fica apto a evoluir, a forma seguinte começa a incubar e o gesto só libera depois de `INCUBATION_MIN_MS`. Duas ocasiões vivas: **A** (nascimento, **só `rookie`** — D-G5b; ⚠️ até 22/09/2026 era `rookie` + champion previsto) e **C** (incubação, `faltam <= 0`, todos os líderes empatados via `vesperForms`). ⚰️ A ocasião **B** (véspera, `faltam === 1`) não existe mais (D-G8c): a espera passou a ser o conteúdo; `'B'` fica no tipo só como lápide.
**Sincronização 09/11/2026:** `currentFormRecovery(input)` — RECUPERAÇÃO da forma atual (05/11/2026): quando o cristal fecha sem a arte nova (fase `falhou` + "seguir", ou timeout de `CRYSTAL_STUCK_MS`) a evolução commita e a barra zera, e nenhuma ocasião pedia a forma atual de novo; devolve o `SpriteBatch` que a pede (ou `null`).
**Exports:**
- `SpriteOccasion` (type) — `'A' | 'B' | 'C'` (`'B'` é lápide: nenhum caminho o produz desde o D-G8c; fica para save/telemetria antigos não quebrarem checagem exaustiva)
- `SpriteTriggerInput` (interface) — campos: `evolutionStage`, `currentBranch`, `unlockedEvolutions`, `perfectDays`, `points`, `reading`, `library`.
- `SpriteBatch` (interface) — campos: `occasion`, `formIds`.
- `function pointsToEvolve(evolutionStage: string, perfectDays: number): number` — Quantos pontos faltam para a evolução ficar disponível (§3.1).
- `function targetFormId(input: SpriteTriggerInput): string | null` — A forma-destino, pela fonte única. `null` quando não há para onde ir.
- `function spriteBatch(input: SpriteTriggerInput): SpriteBatch | null` — O que gerar agora — `null` quando nada deve gerar. Uma forma só entra no lote se **não tem sprite** e **não está em estado terminal**: 409 `sprite-form-cap` (esta forma esgotou as 3 dela) ou 402 `sprite-lifetime-cap` (a conta parou de vez).
- `function birthBatch(input: SpriteTriggerInput): SpriteBatch | null` — O lote de nascimento (ocasião A): **só `rookie`** (D-G5b); o champion nasce na incubação dele, e a Evolução mostra a forma seguinte em silhueta até lá (parecer R-M).
- `INCUBATION_MIN_MS` (const, `30 * 60 * 1000`) — dono ÚNICO do número; `spriteTrigger.semPrazo.contract.test.ts` reprova cópia em outro arquivo e qualquer caminho que o condicione, multiplique ou encurte (parecer R-J).
- `Incubation` (interface) — `v: 1`, `since: Record<formId, ISO>` (mapa: o empate põe 2–3 formas incubando, e voltar a uma forma reaproveita o relógio dela), ⚰️ `notified: string[]` saiu em `4b87fee0` (27/09/2026, WP4.30): gravado e nunca lido; o aviso é marcador persistente (R-K(a)).
- `function emptyIncubation(): Incubation` — `{ v: 1, since: {} }`.
- `function incubationFor(input, prev, now): Incubation` — PURA e IDEMPOTENTE (devolve a mesma referência quando nada muda — footgun 6); com `pointsToEvolve(...) <= 0` carimba `since = now` nas formas-líderes (`vesperForms`) que ainda não têm relógio. Responde à ELEGIBILIDADE, não ao acervo ("apto desde X", não "gerando desde X") — senão conta em `sprite-lifetime-cap`/`sprite-form-cap` ficaria sem incubação e travada fora da evolução. Não limpa nada: forma que saiu da mira mantém o `since` (R-L).
- `function incubationReady(inc, formId, now): boolean` — a ÚNICA aritmética de data do módulo, e ela só LIBERA: forma sem `since` (save antigo) ou `since` inválido → `true`; senão `now − since ≥ INCUBATION_MIN_MS`.
- `function isIncubating(inc, formId, now): boolean` — `formId` com `since` e ainda não pronta; usado pelo aviso da Home e pela cerimônia.
**Chamado por:** `src/App.tsx` (incubação: `incubationFor`/`isIncubating`/`incubationReady` no portão do `handleEvolve` e no aviso), `src/components/EvolutionPath.tsx`, `src/contexts/GameStateContext.tsx` (hidratação do campo `incubation`), `src/hooks/useSpriteGeneration.ts`, `src/utils/rebirth.ts` (`emptyIncubation`) (`grep -rl "spriteTrigger'" src`, 24/09/2026)
**Régua:** `spriteTrigger.test.ts`, `spriteTrigger.esperaMinima.test.ts`, `spriteBirth.contract.test.ts`, `spriteTrigger.semPrazo.contract.test.ts` (varre o fonte: nenhuma comparação de data além de `incubationReady`, nenhuma cópia de `INCUBATION_MIN_MS`)
**Avisos do arquivo:** é PISO, nunca prazo — passados os 30 min a evolução espera indefinidamente, nada expira; não reintroduza a véspera (B) nem o champion no nascimento achando que caíram por descuido; o `since` é por forma DENTRO da mesma vida — Renascimento e troca de criatura do upgrade zeram.

### `src/utils/spriteScale.ts`
**Dono de:** o TAMANHO do Soulmon do jogador na tela (REGISTRO §154, 20/10/2026) — alvo por estágio, porte por criatura (determinístico), normalização pela CAIXA VISÍVEL (bbox do alfa) e o estilo `scale` que toda tela aplica. Funções puras; só `measureVisibleFill` toca canvas.
**Exports:**
- `ScaleStage`, `SCALE_STAGES`, `STAGE_TARGET` — alvo (fração da caixa de render `PET_RENDER` ocupada pelo lado maior da caixa visível): rookie 0,54 · champion 0,66 · ultimate 0,78 · mega 0,90 · ultra 0,96.
- `SizeProfile` (`standard`/`small`/`tiny`/`huge`), `HUGE_RATE` (0,05) · `TINY_RATE` (0,05) · `SMALL_RATE` (0,20), `PROFILE_FACTOR`, `ROOKIE_MAX_TARGET` (0,41), `sizeProfileFor(seed)`, `sizeNotice(seed, isPt)`, `seedUnit(seed)` (FNV-1a), `scaleStageOf` (inclui `bb`), `targetFor(stage, profile)` (monótono em todo porte).
- `petScaleFor(stage, seed, fill?)` — alvo ÷ preenchimento medido, preso a `SCALE_MIN`(0,3)..`SCALE_MAX`(1,25); `petScaleStyle(fator, origin?)` — `{scale, transformOrigin}` (propriedade CSS `scale`, origem nos pés; `'center'` para sprite pendurado por `top`).
- `setPetSizeSeed`/`getPetSizeSeed`/`sizeSeedOf(state)` — semente da criatura (`soulmonMeta.seed` › `demoCharacterId` › `bornAt` › `createdAt`), escrita em render no `App.tsx` como `setOwnSprites`.
- `DEFAULT_FILL`, `fillFromRGBA`, `measureVisibleFill(url)`, `visibleFillOf(url)`, `subscribeFill` — medição e cache da bbox; sem canvas/CORS cai no padrão.
**Chamado por:** `src/hooks/usePetScale.ts`, `src/App.tsx`, `src/components/games/BattleStage.tsx`, e as telas do jogador (`CompanionHUD`, `PetPage`, `DungeonGame`, `ArenaGame`, `NightmareBattle`, `DuelScreen`, `TournamentPage`, `Match3Game`, `DinoGame`, `GoodDream`, `mente/*`, `refugio/RespiracaoGame`).
**Régua:** `src/utils/spriteScale.test.ts` (monotonia por estágio e por porte, raridade do rookie grande < 3%, "pequenininho até o mega", caixa visível, fiação nas 14 telas).
**Avisos do arquivo:** só o DESENHO encolhe — hitbox do Dino, alvos de toque e linha do chão não mudam; retratos e cerimônias (`EvolutionCeremony`, `EvolutionPath`, `LevelUpOverlay`, `BirthCard`, `MemoriesCard`…) ficam fora de propósito. Alvo de estágio nunca se escreve à mão em tela.
**Pé conhecido:** `knownBottomOf(url)` (pé visível 0..1 ou `null`: primeiro a tabela medida do PNG empacotado, `spriteFeetTable.ts`, síncrona; depois a medição de runtime; tenta o nome com e sem o hash de 8 caracteres do Vite) e `groundDropPx(url, scale, size)` (quantos px descer o sprite para o pé visível cair na borda de baixo da caixa, onde está a sombra; 0 enquanto o pé não é conhecido).

### `src/utils/sprites.ts`
**Dono de:** O filtro de tonalidade do modo demo (WP1.12) e o resolvedor de sprite por estágio/linha.
**Exports:**
- `DEMO_TINTS` — WP1.12 — O FILTRO DE TONALIDADE DO DEMO. Quem entra pelo caminho grátis recebe um dos três personagens pré-prontos — iguais para todo mundo.
- `function demoTintFilter(tint: number | undefined): string | undefined` — O filtro CSS `hue-rotate` do tint do personagem demo, ou `undefined` para o tint 0.
- `DUNGEON_SPIRIT_SPRITE` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `RETIRED_LINE_IDS` / `RETIRED_LINE_STAND_IN` / `isRetiredLineId` / `resolveArtLineId` — (19/10/2026, D-78, REGISTRO §119) as 3 linhas aposentadas (`orrin`/`serah`/`nautilu`): o id segue válido em save/perfil, mas a arte desenhada é o inicial de reserva; `getSpriteForStage`, `resolveLineForStage` e `artFacesLeft` passam por `resolveArtLineId`.
- `DUNGEON_LINE_SPRITES` — tabela/dado de configuração (**4 linhas desde 20/10/2026**: `kaelen`/`thalindra`/`igni`/`astrase`; `ignar`/`lumel` saíram em 20/10/2026 e `orrin`/`serah`/`nautilu` em D-78 — ids aposentados resolvem para um inicial via `RETIRED_LINE_STAND_IN`; `migrateEggType` migra o `eggType` do save. Histórico: 9 linhas jogáveis desde 15/09/2026: `ignar`/`lumel`/`serah`/`kaelen`/`orrin`/`thalindra` + `igni`/`nautilu`/`astrase`, as 3 novas com seed fixo dos runs 18/08/2026, recortadas para entrar na pré-seleção do free — D1).
- `DUNGEON_LINE_NAMES` — O NOME DE EXIBIÇÃO DE CADA LINHA — dono único. Desde 30/09/2026 (`3a56de2f`, inglês como língua principal): `orrin` → `Akashai` (era `Akashaoi`), `nautilu` → `Nautil`, `astrase` → `Astria`. ⚠️ Estes três nomes estavam escritos à mão em TRÊS arquivos: aqui, no `PREMADE_CHARACTERS` (`monetization.ts`) e no `petName` dos NPCs da Biblioteca (`libraryNpcs.ts`).
- `STARTER_IDS` / `STARTER_SPRITES` / `STARTER_NAMES` / `StarterId` / `isStarterId` — (07/10/2026) os 5 personagens iniciais: id (= nome do arquivo em `assets/soulmon/starters/`), arte (UM sprite 512² por criatura, o MESMO em todos os estágios — limitação declarada) e nome (Crato, Brooka, Zefi, Oaken, Bolid). Ficam FORA de `DUNGEON_LINE_SPRITES`. `getSpriteForStage` os resolve antes das linhas; `resolveLineForStage` devolve `null` para eles.
- `LEGACY_PREMADE_IDS` / `DemoCharacterId` / `DEMO_CHARACTER_IDS` — os 6 ids antigos (seguem resolvendo sprite em save antigo) e a união com os 5 novos, que o `hydrateSave` usa como lista de ids válidos.
- `function getDungeonEnemySprite(tier: string, excludeLine?: string): { sprite: string; name: string; line: string }` — Sprite de inimigo de masmorra: sorteia uma das nossas linhas pelo tier (baby-i/ii caem no rookie da linha; mega cobre ultimate também). `excludeLine` tira do sorteio a linha que o próprio jogador está usando (modo demo), pra ninguém encarar um espelho de si mesmo.
- `LineTier` (type) — `'rookie' | 'champion' | 'ultimate' | 'mega'`, os tiers com arte própria em `lines/` (desde `66e32d43`, 21/09/2026).
- `function resolveLineForStage(stage: string, demoCharacterId?: string): { line: string; tier: LineTier } | null` — desde `66e32d43`: a LINHA e o TIER por trás de um estágio, a mesma resolução de `getSpriteForStage` sem o sprite — demo → a linha escolhida; id legado/árvore do próprio jogador → `null` (D-104: a árvore genérica `SOULMON_SPRITES` foi removida; o piso é um inicial, `fallbackStarterFor`). `ultra` cai em `mega`. Consumido por `lineIcons.ts` (ícones-ficha 64²/32²).
- `function getSpriteForStage(stage: string, demoCharacterId?: string): string` — A URL do sprite de um estágio; resolve primeiro o personagem demo (sem branch, um sprite por nível) antes do piso (D-104, 20/10/2026: sem linha → um inicial atual por hash do estágio, `fallbackStarterFor`; nunca a árvore genérica, removida).
**Chamado por:** `desktop/renderer/src/cloudSync.ts`, `desktop/renderer/src/main.ts`, `desktop/renderer/src/menu.ts`, `desktop/renderer/src/sprites.ts`, `desktop/renderer/src/state.ts`, `src/App.tsx`, `src/components/ArenaGame.tsx`, `src/components/BestiaryCard.tsx`, `src/components/CompanionHUD.tsx`, `src/components/DinoGame.tsx`, `src/components/DungeonGame.tsx`, `src/components/EvolutionCeremony.tsx`, `src/components/EvolutionPath.tsx`, `src/components/GameTutorialFlow.tsx`, `src/components/LibraryPage.tsx`, `src/components/NightmareBattle.tsx`, `src/components/PetPage.tsx`, `src/components/PlayerDetailModal.tsx`, `src/components/SoulmonOnboarding.tsx`, `src/components/TournamentPage.tsx`, `src/components/spriteUrl.beacon.render.test.tsx`, `src/utils/dungeon.ts`, `src/utils/libraryNpcs.ts`, `src/utils/lineIcons.ts`, `src/utils/monetization.ts` (`grep -rl "from '.*/sprites'" src desktop/renderer/src`, 21/09/2026 — `EvoTrail.tsx` ⚰️ apagado em `7ea27825`; `RPSGame.tsx` não importa o módulo)
**Régua:** `sprites.dungeonRoster.test.ts`, `sprites.umQuadro.contract.test.ts` (D5: cada `lines/*.png` tem UM único sprite, nunca spritesheet — projeção de alfa detecta tira de N quadros num arquivo só).
**Regra de negócio:** O nome de cada linha jogável mora num lugar só — evita a masmorra e a Biblioteca divergirem no nome. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/specialMissions.ts`
**Dono de:** a missão especial diária (passos ou deitar na janela): tipo do dia, cumprimento, estado, bônus de gauge da virada e saneamento do save. Funções puras, sem `Date.now`.
**Exports:**
- `SpecialMissionKind` (`'steps' | 'rest'`), `SpecialMissionState` (`{day, kind, done, doneDays?, creditedDays?}`), `SpecialMissionInputs` (interfaces/tipos).
- `SPECIAL_MISSION_GAUGE_WEIGHT` (= `HABIT_WEIGHT`, 1), `SPECIAL_MISSIONS_PER_DAY` (1).
- `function specialMissionKindFor(day: string, hasSteps: boolean): SpecialMissionKind` — sem sensor é `rest`; com sensor alterna por paridade do dia.
- `function specialMissionReached(state, inp): boolean` — passos: meta atingida no dia certo; descanso: noite `onTime` com `date` do dia.
- `function resolveSpecialMission(prev, day, inp): SpecialMissionState` — cria/atualiza o estado; devolve a MESMA referência se nada mudou.
- `function specialMissionGaugeBonus(s, judgedDayKeys): number` — 1 se algum dia julgado está em `doneDays` e fora de `creditedDays`, senão 0.
- `function markSpecialMissionCredited(s): SpecialMissionState` — `(s, judgedDayKeys)`: acrescenta a `creditedDays` o dia julgado que pagou.
- `function tomorrowSpecialKind(day: string, hasSteps: boolean): SpecialMissionKind` — tipo de amanhã (texto do cartão).
- `function sanitizeSpecialMission(raw: unknown): SpecialMissionState | undefined` — saneamento do load.
**Chamado por:** `src/utils/dailyReset.ts`, `src/App.tsx`, `src/components/nav/SpecialMissionCard.tsx`
**Régua:** `specialMissions.test.ts`, `specialMissions.reset.test.ts`, `specialMissions.fiacao.test.ts`, `components/nav/SpecialMissionCard.render.test.tsx`
**Regra de negócio:** Missão especial diária, 1 hábito no gauge, fora do selo. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md#missao-especial).

### `src/utils/steps.ts`
**Dono de:** Contador de passos opcional, leve, com degradação graciosa — camada fina sobre `@capgo/capacitor-pedometer`.
**Exports:**
- `DEFAULT_STEP_GOAL` — Meta diária padrão (7000). Referência de caminhada regular, não meta médica.
- `STEP_GOAL_MIN` (1000), `STEP_GOAL_MAX` (30000), `STEP_GOAL_OPTIONS` (3000, 5000, 7000, 10000) — limites e opções da meta escolhida pelo jogador.
- `function sanitizeStepGoal(v: unknown): number` — saneia a meta do save: inválido vira o padrão, o resto entra no clamp 1000..30000.
- `StepsRecord` (interface) — O ÚNICO formato persistido (opcional no GameState: `steps?: StepsRecord`). Agregado diário e nada mais.
- `function stepsDayKey(date: Date): string` — dayKey do repo (mesma convenção de `habitRhythm`/`restWindow`).
- `function stepsDeltaFrom(baseline: number, raw: number): number` — Quantos passos NOVOS uma leitura crua representa, dado o último acumulado visto. Função pura — é aqui que o reboot é decidido. - `raw >= baseline`: caminhada normal → `raw - baseline`.
- `function updateStepBaseline( record: StepsRecord | null | undefined, raw: number, dayKey: string): StepsRecord` — Aplica uma leitura crua ao registro do dia. Pura; `dayKey` entra por parâmetro (nunca `Date.now()` aqui dentro). - Sem registro, ou registro de OUTRO dia → começa o dia zerado ancorado na leitura atual (`today = 0`, `baseline = raw`).
- `function stepsGoalProgress(steps: number, goal: number = DEFAULT_STEP_GOAL): number` — Progresso da meta, de 0 a 1 (nunca acima de 1, nunca abaixo de 0). Meta inválida (0 ou negativa) devolve 0 — sem meta não há progresso, e dividir por zero não vira 100%.
- `StepsConsentCopy` (interface) — campos: `title`, `what`, `why`, `privacy`, `accept`, `decline`.
- `function stepsConsentCopy(language: Language): StepsConsentCopy` — Texto de consentimento, EN + PT-BR. Precisa dizer o que é lido, para quê e o que não sai do aparelho — exigência da política do Play e da LGPD.
- `function isStepsAvailable(): Promise<boolean>` — O aparelho tem contador de passos? Web/PWA e aparelho sem sensor → false.
- `function hasStepsPermission(): Promise<boolean>` — Já temos permissão? Não abre diálogo nenhum.
- `function requestStepsPermission(): Promise<boolean>` — Pede a permissão de reconhecimento de atividade.   Só chame depois de mostrar `stepsConsentCopy`  (ver regra 3 no topo).
- `function readStepsToday( now: Date, previous?: StepsRecord | null): Promise<StepsRecord | null>` — Agregado de passos de hoje. Recebe o registro anterior (o que estaria no GameState) e devolve o registro atualizado, ou `null` quando não há sensor / permissão / leitura — caso em que o chamador deve manter o registro que já tinha, sem tocar em nada.
- `function __resetStepsRuntime(): void` — Só para os testes: esquece o módulo carregado e o estado da sessão.
**Chamado por:** `src/App.tsx`, `src/components/StepsCard.tsx`, `src/contexts/GameStateContext.tsx`
**Régua:** `steps.test.ts`
**Regra de negócio:** Contador de passos opcional — meta de referência, não médica; sem sensor não há dado nenhum. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/storageKeys.ts`
**Dono de:** Todas as chaves de `localStorage` — o prefixo é `soulmon-` desde 07/09/2026 (era `digiapp-`).
**Sincronização 09/11/2026:** a tabela `STORAGE_KEYS` tem 101 chaves medidas em 09/11/2026 por `grep -c "^  [A-Z_]*: '" src/utils/storageKeys.ts` (o regex não conta chave com dígito, como `BARRAGE_BEST_2`; com `[A-Z_0-9]*` são 103; 93 em `5229b1be`; o número de 30/09/2026 abaixo, 52, é histórico). Novas desde 02/11/2026: `BARRAGE_BEST_2` (recorde local do modo Avançado da Chuva de Almas; o Comum segue em `BARRAGE_BEST`), `EVO_SEEN_AT` (faixa de evoluções: `at` do último aviso do feed já mostrado neste aparelho), `MAIL_ANNOUNCED` (`mid` das cartas novas que o Papus já anunciou, CSV até 50; só o aviso, o resto mora no servidor — §246), `FEIRA_DESAFIO` (o desafio de hoje da volta da Missão, `{ day, k, done }`; só do aparelho; dono `utils/feiraDesafio.ts`), `FOCO_PLAN_DRAFT` (rascunho do planejamento da sessão), `FOCO_JOURNEY_KEYS` / `FOCO_JOURNEY_PREFS` (chaves em preparo e ritmo/cenário do quadro da Oficina, §247), `CHAMA_PAGO` (último dia em que a sessão da Chama pagou os Bits fixos) e `CHAMA_AVISO` (aviso de segurança da 1ª vez já visto).
**Exports:**
- `STORAGE_KEYS` — tabela/dado de configuração (ver código; 52 chaves medidas em 30/09/2026 por `grep -c "^  [A-Z_]*: '" src/utils/storageKeys.ts`, com `PICROSS_DAILY_PAID = 'soulmon-picross-daily-paid'` — o dia (ISO do jogador) em que o bônus do Picross do dia já foi pago NESTE aparelho, lido por `mente/picross` › `picrossBits`; antes, 51 chaves desde a Guilda: `GUILD_LAST_STAGE = 'soulmon-guild-last-stage'` — o que o aparelho já viu do Bosque, dono `groveLocal.ts` — e `GUILD_CLAIMED = 'soulmon-guild-claimed'` — recibos do resgate da Feira, dono `guildClaimLocal.ts`; as duas são chaves de CONVENIÊNCIA, nunca save. Contagem anterior: 49 chaves — `grep -c "^  [A-Z_]*: '" src/utils/storageKeys.ts`, 22/09/2026; 48 em `a6c1cd8a`). Últimas chaves: `TERMS_NOTICE_SEEN = 'soulmon-terms-notice-seen'` (desde `42b07bec`, decisão #24 — a marca do aviso de termos dispensado; fica no aparelho, não no save: é aviso lido, não consentimento), **`TERMS_NOTICE_SHOWN = 'soulmon-terms-notice-shown'`** (desde `592e2c14`, `02b-design-i18n-estados-r2` A3 — a `marcaAvisoTermos(...)` da versão cuja PRIMEIRA exibição já aconteceu; é o que faz o banner de termos entrar em posição 1 da fila de avisos da Home na primeira vez e depois voltar ao fim — `App.tsx` › `termsNoticePrimeiraVez`) e `ACCOUNT_DELETED_NOTICE = 'soulmon-account-deleted-notice'` (desde `a6c1cd8a` — a mensagem do portão depois de um 410 `account-deleted`, escrita por `cloudSave.ts` › `reagirContaExcluida`, lida e apagada uma vez pelo portão). A fila de telemetria em aba oculta (`soulmon-telemetry-hidden`, `telemetry.ts` › `K_HIDDEN`) **não** passa por aqui — como `K_QUEUE`, mora no próprio módulo.
- `RECONCILE_KEYS` — Chaves da RECONCILIAÇÃO de `saveId` (`utils/cloudSave.ts`, B-R1). Moram numa tabela própria, e não dentro de `STORAGE_KEYS`, porque não são preferência nem estado de jogo: são o rastro forense de UMA migração de identidade.
- `SOUND_MUSIC_OFF` (`soulmon-sound-music-off`) · `SOUND_MUSIC_VERSION` (`soulmon-sound-music-version`) — (19/10/2026, REGISTRO §129) a preferência única "Música" (polaridade "off": ausente = ligada) e a marca da migração `migrarPreferenciaDeMusica`. As chaves `SOUND_TRACK_ENABLED`, `SOUND_THEME_OFF` e `SOUND_PREFS_VERSION` ficam como LEGADAS: só a migração as lê e remove; nada mais as grava.
- `function migrateLegacyStorageKeys(): void` — Copia o que sobrou das chaves `digiapp-*` para os nomes novos. UMA vez. Roda no boot, antes de qualquer leitura de estado. Três decisões, e as três são sobre não destruir nada: · **copia, não move.** O valor antigo fica no `localStorage`.
**Chamado por:** `src/App.tsx`, `src/components/AISettingsModal.tsx`, `src/components/AccountDataSection.tsx`, `src/components/CompanionHUD.tsx`, `src/components/ConfirmDialog.tsx`, `src/components/DinoGame.tsx`, `src/components/ErrorBoundary.tsx`, `src/components/InstallPrompt.tsx`, `src/components/OraclePage.tsx`, `src/components/PetPage.tsx`, ⚰️ `src/components/SettingsModal.tsx` (apagado em `4a8b8049`, #37), `src/components/SettingsPage.tsx`, `src/components/SoulmonOnboarding.batismo.render.test.tsx`, `src/components/SoulmonOnboarding.rascunho.render.test.tsx`, `src/components/SoulmonOnboarding.tsx`, `src/components/WelcomePromptModal.tsx`, `src/contexts/GameStateContext.bond.test.tsx`, `src/contexts/GameStateContext.careCaps.test.tsx`, `src/contexts/GameStateContext.hostile.test.tsx`, `src/contexts/GameStateContext.hydrate.fuzz.test.tsx`, `src/contexts/GameStateContext.legacySave.test.tsx`, `src/contexts/GameStateContext.pvpBlocked.test.tsx`, `src/contexts/GameStateContext.saveContent.test.tsx`, `src/contexts/GameStateContext.storage.test.tsx`, `src/contexts/GameStateContext.tsx`, `src/contexts/LanguageContext.tsx`, `src/contexts/ThemeContext.tsx`, `src/main.tsx`, `src/utils/aiClient.ts`, `src/utils/audioBus.ts`, `src/utils/auth.ts`, `src/utils/cloudSave.ts`, `src/utils/dungeon.ts`, `src/utils/entitlements.ts`, `src/utils/gateDraft.ts`, `src/utils/notifications.ts`, `src/utils/oracleDraft.ts`, `src/utils/playBilling.ts`, `src/utils/sounds.ts`, `src/utils/telemetry.ts`
**Régua:** `storageKeys.migration.test.ts`, `storageKeys.reconcile.test.ts`
**Avisos do arquivo:**
- ⚠️ As chaves deixaram de ser `digiapp-*` em 07/09/2026 — o prefixo antigo era mantido sob a justificativa falsa de que existiam usuários atuais; não havia.

### `src/utils/talentoVoice.ts`
**Dono de:** Talento → traço de personalidade na FALA do pet (Fase 3 do Oráculo, `docs/PLANO-ORACULO.md` §3): uma frase PT+EN por talento do snapshot, em 1ª pessoa, sobre o que a criatura gosta ou faz — nunca sobre o que você fez (L2/L11), sem cobrança, sem emoji.
**Exports:**
- `TALENTO_VOICE_RATE` — 1/3 das falas de ócio/toque nos degraus sem urgência (`fine`/`idle`) vêm do talento; o resto segue a escada de `petVoice.ts`.
- `TALENTO_LINES` — 65/65 talentos, LText por `id`.
- `function talentoLine(talento, isPt): string | undefined` — sem talento (ficha legada) ou id sem fala → `undefined`, e o chamador cai na genérica.
**Chamado por:** `src/components/CompanionHUD.tsx` (prop `talento`, do cache `soulmonManifestacao`).
**Régua:** `soulProfile/ficha/manifestacao.test.ts` (cobertura 65/65, mesma lista de cobrança de `petVoice.test.ts`, a pessoa nunca é sujeito).
**Regra de negócio:** A taxa não é alavanca — fixa, como `RARE_CHEER_RATE`. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/taskSuggestions.ts`
**Dono de:** Sugestão de tarefas via IA (mesmo provedor do chat) e o nudge de versão mínima.
**Exports:**
- `SuggestedTask` (interface) — campos: `name`, `category`, `emoji`.
- `function suggestTasks( goalText: string, categories: ActivityCategory[], language: 'pt-BR' | 'en-US'): Promise<SuggestedTask[]>` — Sugestão de tarefas via IA (functions/api/suggest-tasks.js — mesmo provedor do chat do pet, Groq). Desde `592e2c14` é um invólucro de `suggestTasksResult` que devolve `[]` na falha (compat).
- `SuggestTasksResult = { ok: true; items } | { ok: false; reason: 'offline' | 'error' }` (type) · **`function suggestTasksResult(goalText, categories, language): Promise<SuggestTasksResult>`** (desde `592e2c14`, `02b-design-i18n-estados-r2` E1) — o mesmo pedido sem apagar a diferença entre "veio vazio" e "quebrou": `offline` = `navigator.onLine === false` ou a requisição nem saiu; `error` = o provedor não respondeu. Usada pelo `GameTutorialFlow` (`falhaIa`: texto próprio para cada motivo, as sugestões locais vêm mesmo assim).
- `function minimumViableHint(taskName: string, language: 'pt-BR' | 'en-US'): string | null` — Devolve uma sugestão de versão mínima, ou `null` se a tarefa já parece pequena o bastante (o caso mais comum — o nudge tem que ser raro para não virar ruído).
**Chamado por:** `src/App.tsx`, `src/components/CreateModal.tsx`, `src/components/GameTutorialFlow.tsx`
**Régua:** `taskSuggestions.test.ts`

### `src/utils/taskTriage.ts`
**Dono de:** O motor de EXECUÇÃO das tarefas pontuais (`types/taskModel.ts` é o contrato de CONSTÂNCIA dos hábitos).
**Exports:**
- `HABIT_WEIGHT` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `MAX_DAILY_FOCUS` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `OVERCOMMIT_EFFORT` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `POSTPONE_NUDGE_AT` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `HAUNTED_AFTER_DAYS` (re-export) — reexportado por conveniência; a descrição mora no módulo de origem.
- `function habitWeight(): number` — Peso de um hábito na meta do dia. Ver `HABIT_WEIGHT` em `types/taskModel.ts`.
- `TriageTask` (interface) — A fatia da `Task` (src/contexts/GameStateContext.tsx) que este motor lê. TODOS os campos novos são opcionais, e isso não é frouxidão de tipagem: é o requisito.
- `function sameDay(value: string | undefined, dayKey: string): boolean` — Exportada porque `utils/rituals.ts` tinha uma cópia byte-a-byte disto (junto com `parseDayValue`). Duas normalizações de data idênticas em dois módulos que comparam os MESMOS campos (`startDate`/`focusDate`) é o footgun 9 esperando a primeira correção que só chegue num dos lados.
- `function parseDayValue(value: string): Date | null` — 'YYYY-MM-DD' é lido como UTC pelo `Date` — vira o dia anterior em fuso negativo.
- `function deadlineAt(task: TriageTask): Date | null` — O instante em que a tarefa vence, ou `null` se ela não tem prazo.
- `function isOverdue(task: TriageTask, now: Date): boolean` — A tarefa já passou do prazo (`deadlineAt < now`)?
- `function taskStatus(task: TriageTask): TaskStatus` — O estado da tarefa, com padrão `'open'`. O padrão é o que faz save antigo funcionar: nenhuma tarefa gravada antes deste motor tem `status`, e todas elas são, por definição, tarefas vivas.
- `function isActive(task: TriageTask): boolean` — Só `'open'` está viva. `someday` e `dropped` NÃO entram em meta do dia, nem em contagem, nem em envelhecimento — e é justamente essa inércia que dá valor às duas saídas.
- `function effortOf(task: TriageTask): Effort` — Esforço da tarefa, com o padrão de save antigo (1 = rápida).
- `function weightOf(task: TriageTask): number` — Quanto a tarefa PESA na meta do dia. É o esforço, e não 1. Enquanto tudo valia 1, a estratégia ótima do jogador era cadastrar cinco tarefas triviais em vez de encarar a difícil — o defeito documentado do Karma do Todoist, e o único jeito de contornar o desenho inteiro deste (…)
- `function daysStale(task: TriageTask, now: Date): number` — Há quantos dias a tarefa está parada. Conta de `lastTouchedAt` (qualquer interação: adiar, editar, encolher) e cai para `createdAt`. Sem nenhum dos dois — o caso de todo save existente — a resposta é **0**: uma tarefa cuja idade o app não sabe não pode ser tratada como velha.
- `function isHaunted(task: TriageTask, now: Date): boolean` — A tarefa está ASSOMBRADA: vencida ou parada há `HAUNTED_AFTER_DAYS` dias. Na UI ela esmaece, ganha uma partícula escura e o pet olha para ela de vez em quando; concluí-la dá bônus de alívio (o pet comemora mais alto).
- `function postpone<T extends TriageTask>(task: T, now: Date, startDate?: string): T` — Adia a tarefa: +1 no contador, `lastTouchedAt` atualizado e, opcionalmente, novo `startDate`.
- `function needsPostponeNudge(task: TriageTask): boolean` — Chegou a hora do pet intervir (decompor / encolher / deixar pra lá). É o contador visível do Sunsama ("movida 7 vezes"): torna evitação crônica um DADO, e não um sentimento.
- `function shrink<T extends TriageTask>(task: T, now?: Date): T` — ENCOLHER: rebaixa o esforço em 1 (mínimo 1) e ZERA o contador de adiamentos. O zeramento é a metade importante. A tarefa mudou — não é mais a mesma coisa que a pessoa vinha evitando —, então o histórico de adiamento dela deixou de descrever alguma coisa verdadeira.
- `function drop<T extends TriageTask>(task: T, now: Date): T` — DEIXAR PRA LÁ — o Won't Do do TickTick. Estado terminal COM volta atrás.
- `function restore<T extends TriageTask>(task: T, now: Date): T` — A volta atrás. Sem ela, "deixar pra lá" seria um delete com passo extra.
- `function toSomeday<T extends TriageTask>(task: T, now: Date): T` — ALGUM DIA — a lista inerte do Things 3. Zera o contador de adiamentos junto: quem move para "algum dia" não está adiando mais uma vez, está tirando a tarefa do jogo. Manter a contagem faria a tarefa voltar já culpada no dia em que ela fosse reativada.
- `function toOpen<T extends TriageTask>(task: T, now: Date): T` — Traz de volta para a lista viva. `lastTouchedAt` é atualizado, então a tarefa NÃO volta já assombrada por tempo parado — ela ficou parada porque o usuário decidiu que ficasse. Voltar com a partícula escura na cara puniria o uso correto da lista inerte.
- `function setFocus<T extends TriageTask>(tasks: T[], ids: string[], dayKey: string): T[]` — Marca até `MAX_DAILY_FOCUS` tarefas como foco de `dayKey`, e LIMPA o foco das demais naquele dia. Três, e o número é a mecânica: é o Sunsama sem o custo de 20 minutos de planejamento.
- `function focusTasks<T extends TriageTask>(tasks: T[], dayKey: string): T[]` — As tarefas em foco no dia (ativas — foco de tarefa arquivada não é foco).
- `function focusComplete<T extends TriageTask>( tasks: T[], completedTasks: Array<{ id: string; completedAt?: string; focusDate?: string }>, dayKey: string): boolean` — As três do foco foram concluídas? Precisa olhar `completedTasks` também porque `completeTask` (careRules.ts) REMOVE a tarefa de `tasks` ao concluir.
- `PlannedActivity` (interface) — Fatia de um hábito que a carga do dia lê.
- `function plannedEffort( tasks: TriageTask[], activities: PlannedActivity[], dayKey: string, rhythms?: Record<string, HabitRhythm>): number` — Soma dos PESOS planejados para o dia: tarefas ativas com `startDate` ou foco no dia (cada uma pelo seu esforço) + hábitos elegíveis × `HABIT_WEIGHT`. Ponderado, e não contado: uma tarefa de esforço 3 pesa exatamente como três de esforço 1.
- `function isOvercommitted(effort: number): boolean` — O dia está sobrecarregado? O app assume que a estimativa do usuário está errada PARA BAIXO (planning fallacy) e fala antes que o dia fique impossível. ⚠️ ISTO É AVISO, NUNCA BLOQUEIO.
- `function triageQueue<T extends TriageTask>(tasks: T[], now: Date): T[]` — A fila do botão "Arrumar a pilha": tudo que está atrasado ou assombrado, ordenado por urgência.
**Chamado por:** `src/App.tsx`, `src/components/MorningCheckIn.tsx`, `src/components/TaskMeta.tsx`, `src/components/TriagePile.tsx`, `src/utils/careRules.ts`, `src/utils/petNeeds.ts`, `src/utils/rituals.ts`
**Régua:** `taskTriage.test.ts`
**Regra de negócio:** Tarefa = execução: foco (3/dia), sobrecarga é só aviso, nunca bloqueio. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/telemetry.ts`
**Dono de:** A allowlist de eventos e props da telemetria — nada de texto livre, opt-out, fila com teto local.
**Exports:**
- `TelemetryEvent` (type) — Os eventos. É o MÍNIMO que arbitra as decisões do plano — nada além. Ganhou **seis** eventos da Guilda (WPG-7): `guild_create`, `guild_join` (`size` 2..12), `guild_leave` (`size` 0..11, `weeks` faixa 0..3), `guild_thread` (`kind` 0), `guild_raid` (`outcome` 0 rodada · 1 dissipada vista · 2 recuou vista), `guild_stage` (`level` 1..5) — só inteiros em faixa, nunca id de guilda, pid ou nome. Espelho de `functions/api/metrics.js`.
- `EVENT_SCHEMA` — Allowlist de props por evento. `null` = evento sem prop nenhuma.
- `TELEMETRY_EVENTS` — `Object.keys(EVENT_SCHEMA) as TelemetryEvent[]`
- `TELEMETRY_FUNNEL` — Qual dos DOIS funis o passo pertence. Os dois usuários são opostos (demo grátis de 4 telas × ritual pago de 8+ telas) e somá-los no mesmo contador produz um número que não descreve nenhum dos dois — o `onboarding_step` sem esta prop mede a média de duas populações que nunca se (…)
- `TelemetryFunnel` (type) — `typeof TELEMETRY_FUNNEL[keyof typeof TELEMETRY_FUNNEL]`
- `TELEMETRY_TIER` — O TIER da conta no momento do evento. Códigos IGUAIS aos do funil de propósito — é o mesmo eixo demo × pago, lido em dois momentos diferentes da vida do usuário (o funil descreve por qual onboarding ele passou; o tier, o que ele É agora, inclusive depois de converter).
- `TelemetryTier` (type) — `typeof TELEMETRY_TIER[keyof typeof TELEMETRY_TIER]`
- `TELEMETRY_UNLOCK_REASON` — `{ taskLimit: 0, evolution: 1, report: 2, shop: 3, revealDemo: 4 }`. `report` = oferta proativa no 1º dia perfeito (WP5.1); `shop` = card passivo na Loja; `revealDemo` (novo, 20/09/2026) = o convite do REVEAL DEMO (REGISTRO 13.19 / canvas Onboarding-oráculo §31) — coincide de propósito com `onboarding` em `TELEMETRY_PURCHASE_REASON`, porque a compra que sai dali É a compra do onboarding (`handleUnlockFull`).
- `TELEMETRY_PURCHASE_REASON` — WP0.9 — de onde a compra veio. Os quatro primeiros são os MESMOS de `TELEMETRY_UNLOCK_REASON` de propósito (o convite e a compra têm de ser comparáveis); `onboarding` é o caminho que não passa por convite nenhum.
- `function unlockReasonCode(reason: 'task-limit' | 'evolution' | 'report' | 'shop' | 'reveal-demo'): number` — O motivo do convite, traduzido para o número do schema (agora com o quinto motivo, `reveal-demo` → `revealDemo`). ⚠️ Existe porque os DOIS emissores eram ternários de duas pernas contra um mapa de quatro (auditoria de 06/09/2026): um convite vindo do relatório diário era gravado como `evolution`, e um dispensar vindo de lá virava (…)
- `TELEMETRY_BAD_DAY` — WP0.10 — que TIPO de dia ruim ficou para trás. `heart` é perder coração na virada — a hipótese nº1 de churn do relatório 07. `degeneration` é cair de estágio, que é raro e caro.
- `TELEMETRY_OPEN_SOURCE` — WP0.11 — origem da abertura: `{ direct: 0, push: 1, widget: 2, shortcut: 3, invite: 4 }`. **`invite` (4) desde `a6c1cd8a`** (review 07 §2, QA Rodada 1) = `?src=convite` (ou `invite`), o link que o dono manda no WhatsApp para os 10 do E0 — sem ele, chegada por convite contava como `direct` e o experimento não distinguia. `EVENT_SCHEMA.app_open.source` subiu para `max: 4` (espelhado em `functions/api/metrics.js`).
- `function openSourceFromUrl(search: string): number` — Lê a origem da abertura do `?src=` da URL (posto pelo `sw.js` no clique da notificação, e disponível para widget/atalho/convite). Valor desconhecido cai em `direct` — inventar uma origem nova a partir de query string de terceiro seria deixar a métrica ser escrita por quem manda o link.
- `function limparOrigemDaUrl(): void` (desde `a6c1cd8a`) — lê a origem UMA vez e apaga o `?src=` da URL com `history.replaceState` (mantém `pathname` + `hash`). Sem isto o portão troca `saveId`, recarrega com a query e quem salvou o link nos favoritos reemite `invite` toda semana. O `App.tsx` chama logo DEPOIS do `track('app_open', …)` do boot. Nunca lança; sem `history`, não faz nada.
- `function revealDurationBucket(segundos: number): 0 | 1 | 2 | 3` — WP0.12 — faixas de tempo no reveal, em segundos. Faixa, nunca o segundo.
- `function afterBadDayGapBucket(dias: number): 0 | 1 | 2 | 3` — WP0.10 — distância até o retorno depois de um dia ruim, em faixa de dias.
- `TELEMETRY_ACTIVITY_KIND` — Tarefa (item com prazo) × hábito (item recorrente).
- `TELEMETRY_CREATE_PATH` — Por ONDE a atividade foi criada. Esta prop é a mais importante do `activity_create`, e a razão é desconfortável: os caminhos NÃO se comportam igual.
- `NEGATIVE_STEP_BASE` — Passos do onboarding são ids do componente e alguns são NEGATIVOS de propósito (`DEMO_PICK`, `GOAL_STEP`, `STRUGGLE_STEP`, `AGE_BLOCK`, `IDENTITY_STEP`, `CHOICE_STEP`, `EMAIL_STEP`, `GOOGLE_STEP` — ver `SoulmonOnboarding.tsx`), para telas novas não renumerarem o ritual.
- `function onboardingStepCode(step: number): number | null` — O passo do onboarding (ids negativos para passos especiais) traduzido para o código do schema de telemetria.
- `TelemetryProps` (interface) — Props aceitas. Note que NÃO existe campo de texto livre — de propósito.
- `TelemetryRecord` (interface) — O que vai no corpo da requisição. Três campos, todos números ou enums.
- `TelemetryBatch` (interface) — O lote enviado ao servidor.
- `ENDPOINT` — `'/api/metrics'`
- `MAX_QUEUE` — Teto da fila. A fila mora no localStorage (que é COMPARTILHADO com o save do jogo na mesma origem — ver `safeStorage`), então uma fila sem teto acaba estourando a cota e derrubando a gravação do PROGRESSO. Métrica jamais pode custar o save de ninguém.
- `MAX_BATCH` — Teto por lote. Casa com o `MAX_EVENTS` do servidor.
- `function telemetryDayKey(now: Date = new Date()): string` — Dia local em `YYYY-MM-DD`. Não reusa `dayKeyOf` (`utils/habitRhythm.ts`) porque aquele devolve `toDateString()` — formato do MOTOR DE HÁBITOS, que precisa fazer aritmética de dias. Aqui o formato é o da CHAVE DE AGREGADO no KV e precisa ser ISO e ordenável.
- `function isoWeekKey(day: string): string | null` — Chave da SEMANA ISO de um dia `YYYY-MM-DD`, no formato `YYYY-Www`. A métrica-norte é semanal ("concluiu ≥1 item real NA SEMANA", "≥4 dos 7 dias"), então precisa de uma fronteira de semana que não dependa de o usuário ter aberto o app.
- `function sanitizeEvent( event: string, props?: Record<string, unknown> | null, day: string = telemetryDayKey()): TelemetryRecord | null` — Converte (evento, props) no registro que TRAFEGA — ou `null` se algo não bate a allowlist. Esta é a função que faz o princípio 1 ser verificável em vez de prometido.
- `function enqueueCapped(queue: TelemetryRecord[], record: TelemetryRecord): TelemetryRecord[]` — Aplica o teto da fila. Extraída para o teste poder travar QUAL evento cai quando enche (o novo, nunca o histórico do funil).
- `function buildBatch(id: string, events: TelemetryRecord[]): TelemetryBatch` — Monta o corpo do lote. Nada além de `v`, `id` e os registros já saneados.
- `TelemetryConsentCopy` (interface) — campos: `title`, `sent`, `never`, `toggleLabel`, `footnote`.
- `function telemetryConsentCopy(language: 'pt-BR' | 'en-US'): TelemetryConsentCopy` — O texto do opt-out. Regra do repositório: todo texto de UI nasce em inglês e o par PT-BR vem junto. Ele descreve o que o código faz — e o código é a allowlist logo acima.
- `function isTelemetryEnabled(): boolean` — Ligada por padrão (opt-out), e é uma decisão consciente: só contador agregado sai daqui, e um opt-IN sobre uma amostra de 5% mediria o funil dos curiosos em vez do funil real — que é o mesmo defeito de não medir nada. **No `/embed` é SEMPRE `false`** (guard duro antes da preferência, 13/11/2026, [REGISTRO §360](../../REGISTRO-DE-DECISOES.md)): a demo do portfólio pula o termo, e termo pulado nunca conta como consentido.
- `function setTelemetryEnabled(on: boolean): void` — Liga/desliga. Desligar APAGA a fila — deixar bytes esperando seria enganação.
- `function telemetryId(): string` — Pseudônimo local. 32 hex de `crypto.getRandomValues` — NÃO derivado de e-mail, de saveId nem de nada do usuário, e por isso não religável à conta.
- `function setTelemetryTier(tier: 'demo' | 'paid' | null | undefined): void` — Declara o TIER da conta. Chame uma vez, de um efeito sobre `gameState.accountTier` — e em nenhum outro lugar. Por que ambiente e não prop de call site: o tier é a mesma resposta para TODOS os eventos, vinda de uma fonte única (`gameState.accountTier`).
- `function telemetryTier(): number` — O tier ambiente vigente. `unknown` quando ninguém declarou.
- `RETENTION_MARKS` — WP0.2 — os três marcos de retenção, em DIAS desde a instalação. D1/D7/D30 é a régua padrão da indústria, e é a única leitura de retenção que este app pode ter sem coorte: cada marco vira um inteiro, uma vez na vida.
- `function retentionBucketFor(daysSinceInstall: number): 0 | 1 | 2 | null` — O bucket que a idade do save cruza, ou `null`. Puro, para o teste.
- `function trackRetentionOnOpen(now: Date = new Date()): void` — Emite `retained` NA ABERTURA do app, se um marco foi cruzado.
- `function isDocumentHidden(): boolean` — O app está em SEGUNDO PLANO? Vive aqui, e não em cada call site, pelo mesmo motivo do dedupe: quatro componentes checando `document.hidden` por conta própria é regra copiada (footgun 9).
- `function track(event: TelemetryEvent, props?: TelemetryProps, day?: string): void` — Enfileira um evento. **Nunca lança, nunca bloqueia, nunca faz I/O de rede.** É idempotente onde o evento é conceitualmente único (`install`, `first_task_done` uma vez na vida; `day_active` uma vez por dia), para que a fiação possa chamar à vontade de dentro de um efeito do React (…). **Aba oculta (desde `a6c1cd8a`, review 07 §1.5; reescrito em `592e2c14`, `00-skeptic-r2` #4):** com `isDocumentHidden()` o evento NÃO é descartado — vai para a fila própria `soulmon-telemetry-hidden` (`K_HIDDEN`, teto `MAX_HIDDEN = 50`). **O que espera lá é o registro JÁ SANEADO por `sanitizeEvent`** (`HiddenRecord = TelemetryRecord`, `{ e, p, d }` com o dia carimbado NA HORA, não no drain) — ⚰️ a R1 enfileirava a chamada crua de `track` (props sem allowlist no `localStorage`), e a fila ignorava o dedupe: hoje um evento de `ONCE_PER_DAY` substitui o do mesmo dia já enfileirado e é reprocessado por `drainHiddenTelemetry` quando a aba volta. ⚰️ Até `f4086ce0` o `if (isDocumentHidden()) return` matava o `day_active` da virada: o timer de 30 s do `useDailyReset` não para com a aba oculta, a virada acontecia à meia-noite com o PWA em segundo plano, `lastDayReport` não mudava mais e o dia ativo nunca era enviado — `week_active` certo, `day_active` menor, sem ninguém saber por quê.
- `MAX_HIDDEN = 50` (desde `a6c1cd8a`) — teto da fila de oculto, menor que `MAX_QUEUE`.
- `function drainHiddenTelemetry(): number` (desde `a6c1cd8a`) — esvazia `K_HIDDEN` ANTES do replay e passa cada registro por `track` de novo (agora à vista, o dedupe vale igual); no-op com a aba ainda oculta (senão devolveria tudo para a mesma fila). Ligado em `installTelemetryAutoFlush` (no `visibilitychange` para visível e no boot). Devolve quantos reprocessou.
- `function pendingHiddenTelemetry(): Array<{ e, d }>` (desde `a6c1cd8a`) — só para teste: o que espera a aba voltar.
- `function trackDayClosed({ day, effort, goalMet }: { day: string; effort: number; goalMet: boolean; }): void` — O fechamento de UM dia. É o único ponto de fiação da métrica-norte: chame na virada do dia, com o relatório já fechado (`lastDayReport`).
- `function pendingWeekLedger(): WeekLedger | null` — Só para teste/depuração — a semana em curso, que NUNCA é enviada.
- `function soundStateProps(day: string):` — As props de `sound_state`, ou `null` quando o estado é DESCONHECIDO.
- `function noteMusicStarted(now: Date = new Date()): void` — A trilha foi iniciada POR GESTO. Chame do ponto que a inicia — hoje não há trilha contínua no app, então não há call site, e `music` sai 0 todo dia. A costura existe para que quem ligar a trilha não precise entrar aqui dentro. Grava um DIA e sobrescreve.
- `function trackSoundOff(now: Date = new Date()): void` — `sound_off` — a transição ligado → mudo, por gesto. A faixa é fechada NO APARELHO a partir de `K_INSTALL_DAY`, que já existe e nunca sai daqui (mesmo desenho de `retained`).
- `function flush(): void` — Envia o lote. Dispara e esquece — **não devolve promessa e não é `await`ável de propósito**, para que nenhum call site consiga acidentalmente esperar por rede antes de pintar a tela.
- `function installTelemetryAutoFlush(): () => void` — Registra o flush oportunista nos momentos em que a aba pode morrer. Opcional e idempotente — quem faz a fiação chama uma vez no boot. Não é efeito de import: um módulo que se pendura em `document` só por ter sido importado é impossível de testar e de remover. Desde `a6c1cd8a` o mesmo `visibilitychange` faz `flush()` ao esconder e `drainHiddenTelemetry()` ao voltar, e o boot drena a fila de oculto (a aba pode ter sido fechada com ela cheia). `setTelemetryEnabled(false)` e `resetTelemetryForTest` apagam `K_HIDDEN` junto com a fila principal.
- `function resetTelemetryForTest(): void` — Só para teste — o estado real mora no localStorage de propósito.
- `function pendingTelemetry(): TelemetryRecord[]` — Só para teste/depuração — o que está esperando para ser enviado.
**Chamado por:** `src/App.tsx`, `src/components/MorningCheckIn.commit.render.test.tsx`, `src/components/SettingsPage.tsx`, `src/components/SoulmonOnboarding.reveal.render.test.tsx`, `src/components/SoulmonOnboarding.tsx`, `src/components/UnlockAccountModal.dismiss.render.test.tsx`, `src/components/UnlockAccountModal.tsx`, `src/components/settingsTelemetry.render.test.tsx`, `src/components/telemetryWiring.render.test.tsx`
**Régua:** `telemetry.denominadores.test.ts`, `telemetry.som.test.ts`, `telemetry.test.ts`, `telemetry.viradaEVinculo.test.ts`
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const FIRST_OVERFLOW_STEP = -16;` — constante. 25/11/2026: a faixa entre os positivos e a base acabou (só sobrava o código 46, que já teve outro dono).
- `const MAX_ONBOARDING_STEP_CODE = 51;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/tinyOffer.ts`
**Dono de:** A oferta reduzida do 'never miss twice' — eco curto da resposta de dificuldade do onboarding.
**Exports:**
- `STRUGGLE_ECHO_MAX` — Teto do que é reexibido. A pergunta é aberta; um parágrafo inteiro dentro de uma frase falada vira ruído, e cortar no meio de uma palavra é pior.
- `function echoStruggle(raw: unknown): string` — Colapsa espaço e corta na última palavra inteira dentro do teto.
- `function tinyOfferIntro(soulStruggle: unknown, isPt: boolean): string | null` — A linha que abre a oferta reduzida. `null` = a pessoa não respondeu, e aí não há nada a lembrar: quem chama mostra só a oferta de sempre.
**Chamado por:** `src/components/MorningCheckIn.tsx`
**Régua:** `tinyOffer.test.ts`

### `src/utils/seasonHistoryView.ts`
**Dono de:** a vista do histórico de temporadas do Torneio (pílula "Última temporada" e modal, §246). Puro: `placeLabel` (1º / 1st·2nd·3rd), `seasonMonthLabel` (mês em UTC), `prevSeasonKey`, `buildSeasonHistoryView` (vista do `seasonHistory` do servidor só da janela de 120 dias, `dentroDaJanela`; troféus do save não entram; `excluded` de GM/admin zera tudo).
**Chamado por:** `src/components/TournamentPage.tsx`

### `src/utils/tournamentSeason.ts`
**Dono de:** A janela sexta–domingo da rodada semanal do Torneio — ritual, nunca tranca.
**Sincronização 09/11/2026:** `seasonDaysLeft(now)` (dias até a temporada virar, contando hoje; a temporada é o mês em UTC) e `seasonDaysLabel(now, language)` ("Seven Days Remaining" / "One Day Remaining", dono 05/11/2026).
**Exports:**
- `ROUND_START_DAY` — Dia da semana em que a rodada começa (5 = sexta).
- `ROUND_LENGTH_DAYS` — Quantos dias ela dura (sexta, sábado e domingo).
- `TournamentWindow` (interface) — campos: `isOpen`, `daysUntilNext`, `daysLeft`.
- `function getTournamentWindow(now: Date = new Date()): TournamentWindow` — Estado da rodada semanal. Puro e sem fuso escondido: usa a data local do jogador, que é a que ele enxerga no calendário.
- `function tournamentWindowLabel(win: TournamentWindow, language: 'pt-BR' | 'en-US'): string` — Texto MÍNIMO para a UI, nos dois idiomas (02/10/2026): "Dias restantes: N"/"Remaining days: N" na rodada, "Próxima rodada: N dias"/"Next round: N days" fora; singular coerente. Nunca cobra presença.
**Chamado por:** `src/components/TournamentPage.tsx`
**Régua:** `tournamentSeason.test.ts`
**Regra de negócio:** A rodada do Torneio é ritual de sexta a domingo — fora da janela o Torneio segue disponível. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/tournamentTiers.ts`
**Dono de:** As faixas do Torneio. Seis de PONTOS lifetime (Madeira 0 · Bronze 100 · Prata 300 · Ouro 700 · Platina 1100 · Diamante 1500 — só sobem) e, desde a R8 (04/10/2026), dois LUGARES de topo da season: **Mestre = top 100** e **Grão-Mestre (Grandmaster) = top 20**, só com lifetime ≥ `SEAT_MIN_LIFETIME` (1500). O lugar é VIVO: saiu do top, volta à faixa de pontos (nunca abaixo dela). REGISTRO §23.
**Exports:**
- `TournamentTier` (interface) — campos: `id`, `namePt`, `nameEn`, `min`, `maxPlace?` (só nos lugares).
- `TOURNAMENT_TIERS` — as seis faixas de pontos. `TOURNAMENT_SEATS` — Mestre (100) e Grão-Mestre (20). `TOURNAMENT_LADDER` — as oito, na ordem (o que a folha desenha). `SEAT_MIN_LIFETIME` — 1500.
- `TierStanding` (interface) — campos: `tier`, `next`, `pointsToNext`, `progress`, `seat`, `place` (o "#N" do ícone; só com `seat`).
- `function getTierStanding(points: number, place?: number | null): TierStanding` — Faixa a partir dos pontos lifetime e, opcionalmente, da posição na season. Nunca lança.
- `function resolveSeasonPlace(serverPlace: unknown, rankIndex: number): number | null` — a posição do servidor (`myPlace` de `action=rank&id=`) ou, em servidor antigo, o índice na lista pública (top 50) + 1.
- `function faixaPontosTexto(standing: TierStanding, lifetime: number, isPt: boolean): string` — "Bronze: 80/300 · faltam 220" (pontos da FAIXA, não da temporada); na última faixa só os pontos.
- `function motivoSemPontosTexto(reason: 'rank-up' | 'rank-down' | 'repeat' | null | undefined, gain: number, isPt: boolean): string | null` — motivo curto de uma vitória que rendeu 0 (ou menos que o cheio): oponente abaixo do nível / mesmo oponente hoje.
**Chamado por:** `src/components/TournamentPage.tsx`
**Régua:** `tournamentTiers.test.ts`
**Regra de negócio:** As faixas de pontos nunca rebaixam o jogador ao acumular pontos; Mestre/Grão-Mestre são lugares da season. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/tournamentNpcs.ts`
**Dono de:** os três DESAFIANTES NPC do Torneio vazio (R8, 04/10/2026): Espina/Thorn, Quartzo/Quartz e Maré/Tide, com os retratos `duelo-oponente-1/4/5` (`dueloArt.ts`). É o TREINO com outra roupa — não conta partida do dia, não chama o servidor, não rende Honra/pontos/XP/missão; estágio do jogador, ataque a 0,85×.
**Exports:** `TournamentNpc` (interface: `id`, `namePt`, `nameEn`, `art`) · `TOURNAMENT_NPCS` · `function npcAtk(atk: number): number`.
**Chamado por:** `src/components/TournamentPage.tsx` (lista vazia de oponentes → os três cartões; `startTraining(npc)`).
**Régua:** `src/components/TournamentPage.r8.render.test.tsx`.

### `src/utils/frames.ts`
**Dono de:** o catálogo de MOLDURAS de avatar (R8, 04/10/2026) — COSMÉTICA pura, nunca vantagem. Origens: `rank` (uma por degrau da escada; Madeira…Diamante pela faixa lifetime, Mestre/Grão-Mestre só com o lugar ocupado), `shop` (Bits, `price`), `achievement`, `event`. Arte (04/10/2026): `FRAME_ART` (glob de `assets/soulmon/molduras/*.png`, o nome do arquivo é o id; as 14 têm arte), normalizada em `FRAME_ART_CANVAS` = 192 com abertura `FRAME_ART_OPENING` = 96; o `look` (anel CSS) fica de fallback.
**Exports:** `FrameOrigin`, `FrameLook`, `AvatarFrame`, `FrameContext` (tipos) · `FRAMES` · `FRAME_IDS` · `FRAME_ID_RE` · `FRAMES_MAX_OWNED` · `frameById` · `sanitizeOwnedFrames` · `sanitizeEquippedFrame` · `frameAvailable` · `BASIC_FRAME_ID` · `frameOrBasic` · `resolveEquippedFrame` (equipada que deixou de valer, `null` ou "none" → o frame básico `basico`, nunca `null`) · `availableFrames` · `FRAME_ART` · `FRAME_ART_CANVAS` · `FRAME_ART_OPENING` · `frameArt`.
**Chamado por:** `src/contexts/GameStateContext.tsx` (sanitiza `ownedFrames`/`equippedFrame` no load), `src/App.tsx` (`handleEquipFrame`), `src/components/TournamentPage.tsx`, `src/components/ui/AvatarFrame.tsx`.
**Régua:** `src/assets/arteDono20261004.contract.test.ts` (arte 1:1, canvas, abertura vazia), `src/utils/frames.test.ts` (catálogo, cosmética, sanitização, paridade de formato/teto com `functions/api/save.js`), `functions/api/save.frames.test.js`.
**Save:** `GameState.ownedFrames?: string[]` (`?? []`) e `GameState.equippedFrame?: string | null` (`?? null`) — ver 07-DADOS-E-SAVE.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function injetarMolduras(novas: readonly AvatarFrame[]): void` — função. Molduras de loja (tema/elemento) vindas do chunk lazy: no fim da lista, como antes.
- `const FRAME_ROUND_ART_CANVAS = 256;` — constante. ── ARTE REDONDA (retratos, 29/11/2026) ──────────────────────────────────────────────────────────── Medalhão robusto por moldura em 'assets/soulmon/molduras-redondas/<id>.png': PNG RGBA 256², abertura CIRCULAR de 176 px centrada (transpare…
- `const FRAME_ROUND_ART_OPENING = 176;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const FRAME_ROUND_ART: Readonly<Record<string, string>> = Object.fromEntries(` — constante; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/catalogoRemoto.ts`
**Dono de:** o catálogo remoto (D-48): lê `/catalogo-remoto/manifest.json` (skins da Home GRÁTIS e cenários) e `/widget-frames/manifest.json` (molduras `free` novas), valida (só dados: nomes, `#rrggbb`, preço, arquivo `<nome>.<sha8>.<ext>`; host na allowlist), guarda o último válido no aparelho e injeta nos catálogos embutidos (`injetarHomeSkins`, `injetarCenariosNovos`, `injetarCatalogosNovos`, `injetarMoldurasWidgetGratis`); id existente fica com o embutido. **Chamado por:** `main.tsx` (`aplicarCatalogoDoCache` antes do 1º render, `atualizarCatalogoRemoto` em paralelo). **Régua:** `catalogoRemoto.test.ts`. Publicação: `08-INTEGRACOES-E-DEPLOY.md` §3.5b.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const hostPermitido = (host: string): boolean => HOSTS.has(host) || PREVIA_RE.test(host);` — função; `true` se o host está em `HOSTS` ou casa com `PREVIA_RE` (as prévias).
- `const PASTA_CATALOGO = '/catalogo-remoto/';` — constante; `'/catalogo-remoto/'` — pasta dos arquivos de arte do catálogo remoto.
- `const PASTA_MOLDURAS = '/widget-frames/';` — constante; `'/widget-frames/'` — pasta da arte das molduras de widget.
- `interface SkinRemota` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface CenarioRemoto { id: string; namePt: string; nameEn: string; price: number; baseColor: string; arte: string }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface MolduraRemota { id: string; namePt: string; nameEn: string; arte: string }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface Catalogo { version: number; skins: SkinRemota[]; cenarios: CenarioRemoto[] }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface Molduras { version: number; molduras: MolduraRemota[] }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `function parseCatalogo(raw: unknown): Catalogo | null` — função. Valida '/catalogo-remoto/manifest.json'.
- `function parseMolduras(raw: unknown): Molduras | null` — função. Do manifesto do widget, só as GRÁTIS ('acquire.type: free') com PNG de nome válido.
- `function cssDaSkin(s: SkinRemota, origem: string): string` — função. O CSS da skin remota: só chaves fixas e valores validados (cor hex, url montada de nome de arquivo validado).
- `function aplicarCatalogo(c: Catalogo | null, m: Molduras | null, origem: string): void` — função. Põe o catálogo no jogo, nos MESMOS lugares do embutido (loja, carrossel, cenários, seletor do widget).

### `src/utils/homeSkinCarga.ts`
**Dono de:** a carga SOB DEMANDA do CSS de uma skin da Home (`carregarHomeSkin(id)` → `Promise<boolean>`): `import.meta.glob` preguiçoso de `src/skins/home/<id>.css` (gerado por `scripts/gerar-skins-home.mjs`: só variáveis `--hs-*` das peças e a paleta); só a skin ativa baixa e fica fora do JS de entrada (§380). Falha ou id desconhecido = `false`: o `App.tsx` não liga `data-home-skin` e a Home segue como estava. **Chamado por:** `App.tsx`. **Régua:** `homeSkinCarga.test.ts` (CSS gerado, variáveis, arquivos existentes, ícone embutido só na Cobre).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function registrarSkinRemota(id: string, css: string): void` — função. Regra ':root[data-home-skin="<id>"]{...}' de uma skin remota (só 'catalogoRemoto.ts' chama, com valores validados).

### `src/utils/homeSkin.ts`
**Dono de:** as SKINS DE INTERFACE DA HOME (02/12/2026, REGISTRO `§P5-SKIN-HOME`) — COSMÉTICA pura. Catálogo de 12 (`HOME_SKINS`: origem `free`, `shop` com `price` em Bits, `achievement`, `subscription`), posse DERIVADA na leitura (`homeSkinsDoJogador`: compradas + grátis + conquistas abertas), compra (`applyHomeSkinBuy`) e equipar (`applyHomeSkinEquip`). Interruptor `HOME_SKINS_ATIVAS` DESLIGADO até o OK do dono. Não confundir com a pele arte/minimal (`uiSkin.ts`) nem com a skin do widget V-Pet.
**Exports:** `HOME_SKINS_ATIVAS` · `HOME_SKINS` · `homeSkinById` · `homeSkinsDoJogador` · `homeSkinAplicada` · `homeSkinBuyRefusal` · `applyHomeSkinBuy` · `applyHomeSkinEquip` · `sanitizeEquippedHomeSkin` · `sanitizeOwnedHomeSkins` · `HOME_SKIN_IDS` · `HOME_SKINS_MAX` · tipos `HomeSkin`, `HomeSkinOrigin`, `HomeSkinState`, `HomeSkinBuyRefusal`.
**Chamado por:** `src/App.tsx` (handlers, `data-home-skin` no `<html>`), `src/contexts/GameStateContext.tsx` (sanitiza no load), `src/components/mercado/SkinShelf.tsx`.
**Régua:** `src/utils/homeSkin.test.ts` (paridade com o servidor, posse derivada, compra, interruptor).
**Save:** `GameState.ownedHomeSkins?: string[]` (só as compradas) e `GameState.equippedHomeSkin?: string | null` — ver 07-DADOS-E-SAVE.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function homeSkinComoAbrir(k: HomeSkin, isPt: boolean): string` — função. Como a skin se abre, em palavras (carrossel e loja): origem + preço/conquista/plano.
- `const HOME_SKINS_LIBERADAS: ReadonlySet<string> = new Set(['padrao', 'rosa']);` — constante. As skins com arte aprovada (D-73): só estas aparecem e se aplicam.
- `const HOME_SKINS_VISIVEIS: readonly HomeSkin[] = HOME_SKINS.filter(k => k.origin !== 'event' && HOME_SKINS_LIBERADAS.has(k.id));` — constante. As skins que aparecem na loja e no carrossel: as liberadas, menos as reservadas para evento.
- `function injetarHomeSkins(skins: readonly HomeSkin[]): void` — função. Skins do catálogo remoto (D-48, 'catalogoRemoto.ts'): entram liberadas e visíveis.
- `const HOME_SKIN_PADRAO = 'padrao';` — constante. A skin PADRÃO (dono, 02/12/2026): a Home de hoje, sem skin.

### `src/utils/homeSkinArt.ts`
**Dono de:** a fronteira de arte das skins da Home: `HOME_SKIN_THUMBS` (id → miniatura de 96 px em `src/assets/home-skins/`, glob eager). `homeSkin.ts` fica puro.
**Exports:** `HOME_SKIN_THUMBS`.
**Chamado por:** `src/components/mercado/SkinShelf.tsx`.
**Régua:** `src/utils/homeSkin.test.ts` (catálogo) — a arte não tem régua própria ainda.

### `src/utils/avatar.ts`
**Dono de:** a foto de perfil por ID (Tarefa C): `AVATAR_ID_RE`, `DEFAULT_AVATAR_IDS`, `sanitizeAvatarId`, `defaultAvatarId` (padrão DETERMINÍSTICO por semente) e `resolveAvatarId`. Leve de propósito (chunk de entrada): não importa o catálogo nem as imagens. O save guarda só o id (`GameState.avatarId`).
**Exports:** `AVATAR_ID_RE`, `DEFAULT_AVATAR_IDS`, `sanitizeAvatarId`, `defaultAvatarId`, `resolveAvatarId`.
**Chamado por:** `GameStateContext.tsx`, `App.tsx`, `components/ui/UserAvatar.tsx`, `components/ui/AvatarImg.tsx`, `components/perfil/ProfileEditor.tsx`.
**Régua:** `src/utils/avatar.test.ts`.

### `src/utils/avatarCopy.ts`
**Dono de:** os textos do catálogo de avatares, EN primeiro: `AVATAR_GROUPS` (rótulos de domínio PT/EN), `AVATAR_CATALOG` (lido de `assets/avatares/catalogo.json`, campo `en` = descrição EN, de `scripts/avatares-en.json`) e `avatarAlt` (EN = descrição; PT-BR derivado do slug). Só entra no chunk das Configurações.
**Exports:** `AVATAR_GROUPS`, `AVATAR_CATALOG`, `AvatarEntry`, `avatarAlt`.
**Chamado por:** `components/perfil/ProfileEditor.tsx`.
**Régua:** `src/utils/avatar.test.ts`.

### `src/utils/tzOffset.ts`
**Dono de:** Offset em ms de um fuso IANA à frente do UTC, num instante dado (histórico de horário de verão incluído).
**Exports:**
- `function tzOffsetMs(instant: Date, timeZone: string): number` — Quantos milissegundos o fuso `timeZone` está À FRENTE do UTC no `instant`. Positivo a leste (Tóquio: +9h), negativo a oeste (São Paulo: −3h). O valor é do INSTANTE, não do fuso: é assim que horário de verão entra na conta sem ninguém precisar saber que ele existe.
**Chamado por:** `src/utils/playerDay.ts`, `src/utils/soulProfile/astrology/chart.ts`
**Régua:** nenhuma (`ls src/utils/tzOffset*.test.ts` vazio).

### `src/utils/vapid.ts`
**Dono de:** A chave pública VAPID do Web Push.
**Exports:**
- `VAPID_PUBLIC_KEY` — `'BIO7RjZ9yeknwdZPD8k8hKJ6EHqIPVap8JQNP2AR300fbpvcPEMPwRi4lvarHEeAR5hD6aawtb_QYIy4Ir16zdo'`
**Chamado por:** `src/utils/notifications.ts`
**Régua:** nenhuma (`ls src/utils/vapid*.test.ts` vazio).

### `src/utils/visorScenes.ts`
**Dono de:** a receita da faixa de mini-visor (`visorStrip`: faixa 696×160 em tamanho nativo, ancorada embaixo) e o mapa de arte dos minijogos da Mente/Refúgio (rodada 3, 01/10/2026).
**Exports:**
- `VISOR_STRIP_W` (696) — largura nativa da faixa de mini-visor (o vidro tem a metade).
- `VISOR_STRIP_H` — altura nativa da faixa (160).
- `function visorStrip(src: string, fallback?: string): string` — o shorthand `background` da faixa; `fallback` pinta o que ela não cobre.
- `VISOR_ART` — as cinco cenas (`trocaCeu`, `trocaGruta`, `visorAtelie`, `visorRefugio`, `visorFeira`).
- `ATELIE_SCENE`, `REFUGIO_SCENE`, `trocaCeuScene`, `trocaGrutaScene` — cenas prontas para `GameVisor scene=`.
- `MINI_FX` — sprites 48² (`pedras[4]`, `bolhaSonho`, `bolhaRespiro`, `fiapo`, `pop`, `fumaca`); `OVO_RENASCIMENTO` — o ovo 256² da cerimônia.
**Avisos do arquivo:** a faixa não se estica nem reescala em fração (`cover` borraria a 0,9×/1,5×); a 348 de largura o vidro mostra o miolo dela.
**Chamado por:** `src/components/mente/TrocaGame.tsx`, `EcoGame.tsx`, `RevisaoGame.tsx`, `BolhasGame.tsx`, `src/components/refugio/RespiracaoGame.tsx`, `src/components/guild/FeiraVisor.tsx`, `src/components/RebirthModal.tsx`.
**Régua:** nenhuma específica (cobertura indireta: `ecoBolhas.render.test.tsx`, `revisaoRespiracao.render.test.tsx`).
**Regra de negócio:** nenhuma — só arte.

### `src/utils/weekBalance.ts`
**Dono de:** 'Equilibrar minha semana' (P4 de `product/soulmon-01/balance/carga-diaria.md`) — propõe redistribuir hábitos de recorrência fixa.
**Exports:**
- `DIAS_DA_SEMANA` — Domingo = 0, como `Date.getDay()` e como `Schedule.days` já usa.
- `AtividadeSemanal` (interface) — campos: `id`, `days`.
- `PropostaDeEquilibrio` (interface) — campos: `mudancas`, `antes`, `depois`, `picoAntes`, `picoDepois`, `cabe`.
- `function contarPorDia(atividades: AtividadeSemanal[]): number[]` — Quantos itens caem em cada dia da semana.
- `function equilibrarSemana( atividades: AtividadeSemanal[], teto: number): PropostaDeEquilibrio` — Propõe uma semana mais plana. @param atividades só as de `kind: 'weekdays'` — ver o cabeçalho. @param teto itens por dia que não se quer ultrapassar.
- `function valeEquilibrar(proposta: PropostaDeEquilibrio, teto: number): boolean` — Vale a pena oferecer o botão? Oferecer "equilibrar" para quem já está equilibrado é ruído — e pior, sugere que há algo errado quando não há. Só aparece quando existe pelo menos um dia acima do teto E a proposta realmente melhora o pico.
**Chamado por:** `src/App.tsx`, `src/components/BalanceWeekModal.tsx`
**Régua:** `weekBalance.test.ts`
**Regra de negócio:** 'Equilibrar minha semana' propõe redistribuir hábitos de recorrência fixa sem forçar nada. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/weekdays.ts`
**Dono de:** Rótulos curto/completo dos dias da semana.
**Exports:**
- `function weekdayShort(index: number, language: Language): string` — Rótulo de 3 letras (o que cabe no chip).
- `function weekdayFull(index: number, language: Language): string` — Nome inteiro — vai no `title` e no `aria-label` do chip.
- `WEEKDAY_INDEXES` — Os sete índices, na ordem de `Date.getDay()`.
**Chamado por:** `src/components/BalanceWeekModal.tsx`, `src/components/CreateModal.tsx`
**Régua:** nenhuma (`ls src/utils/weekdays*.test.ts` vazio).

### `src/utils/missionTargets.ts`
**Dono de:** PARA ONDE CADA MISSÃO LEVA (REGISTRO §62): tabela pura de destino por missão — um prédio do Mapa, a Home (cuidado, humor) ou nenhum.
**Exports:** `GoTarget` (type) · `weeklyTarget(id)` · `achievementTarget(category)` · `dailyTarget(mission)`.
**Régua:** `src/components/nav/missionCards.render.test.tsx`.

### `src/utils/dailyMissions.ts`
**Dono de:** O catálogo de MISSÕES DIÁRIAS dos outros recursos (minijogos, foco, cuidado...), sorteadas por dia do jogador e pagas em 1 material (REGISTRO §52).
**Sincronização 09/11/2026:** `DailyEvent` (união dos eventos de missão) ganhou `selo` e `DailyMission` ganhou `retired?: true` (04/11/2026): a missão `d-selo` ("Complete uma rodada do Selo Faltante") substitui `d-patches` (a Colcha) no rodízio do Ateliê (`ROTA_MENTE` = `d-eco`, `d-zip`, `d-selo`); a Colcha fica no catálogo só para save antigo e nunca é sorteada — `dailyMissionPool()` e o resto do sorteio filtram `retired`.
**Atualização 12/11/2026 (REGISTRO §314):** o catálogo ganhou as MISSÕES DOS NPCs (`utils/npcMissions.ts`, 24 entradas `n-*`, campos novos `npc`/`namePt`/`nameEn` em `DailyMission`); **Revisto no §318 (rodízio semanal):** `npcsOfWeek(day, bond)` devolve os 2 NPCs da semana (semana segunda–domingo, partida em `semana × 2`, só prédios abertos), `trilhoMission(bond)` a fixa do Trilho (evento novo `journal`) e `npcMissionsOfDay` as duas juntas, que `dailyMissionsFor` põe à frente (`DAILY_MISSION_COUNT` = 8); `npcOfDay` saiu. `App` conta `journal` ao salvar registro novo e a semanal `journal-days` no resgate de `n-trilho`. 12 eventos novos (`cenario`, `essencia`, `salao`, `compra`, `melhoria`, `mente`, `cla`, `prato`, `hex`, `feira`, `passeio`, `conquista`); `bumpDaily(s, day, event, qty = 1)` soma quantidade (30 essências) e `salao`/`mente` são AGREGADOS dos minijogos; `bumpDailyIn(prev, event, qty)` é o mesmo sobre o estado inteiro, chamado no ramo de sucesso dos utilitários donos de cada gesto (`applyEssences`, `applyUpgrade`, `forgeHexItem`/`applyServerHexForge`, `applyCook`, `applyFeiraLojaBuy`/`applyServerFeiraHex`) e dos handlers do `App` (compra do Mercado/moldura, conquista, missão do Clã, passeio). `visit:laboratorio.evolucao` saiu das primeiras vezes (a Vesca passa `n-vesca`: colete 30 essências). O Cambista (Farthing) NÃO passa missão (dono, 12/11/2026: `n-farthing` / evento `cambio` excluídos; consta em `NPCS_SEM_MISSAO`). Espelho do servidor: `functions/api/_dailyMissions.js` (paridade travada).
**Exports:**
- `DailyEvent` (type) — os 15 eventos reais que contam (`dino`, `ppt`, `match3`, `foco`, `masmorra`, `banho`...).
- `DailyMission` (interface) — uma missão do catálogo (`id`, `event`, `target`...).
- `DAILY_MISSION_COUNT` — `3`
- `DAILY_COUNT_CAP` — `99`
- `function dailyMissionPool(): readonly DailyMission[]` — o catálogo inteiro (o teste varre o vocabulário).
- `function dailyMissionsFor(day: string, bondLevel: unknown): DailyMission[]` — as missões do dia; DETERMINÍSTICO por `day` e filtrado pelo Vínculo que abre o prédio.
- `DailyMissionsState` (interface) — `day`, `counts`, `claimed`.
- `DailyStatus` (type) — `'available' | 'ready' | 'claimed'`.
- `function dailyForDay`, `function bumpDaily`, `function dailyCount`, `function dailyStatus`, `function claimDaily`, `function dailyMissionsMark`, `function sanitizeDailyMissions` — estado puro: zera na virada do dia, soma 1 por evento, resgate idempotente, selo e saneamento do save.
**Chamado por:** `src/App.tsx`, `src/components/nav/AreaView.tsx`, `src/components/nav/DailyMissionList.tsx`, `src/components/nav/MissionsSheet.tsx`, `src/contexts/GameStateContext.tsx`
**Régua:** `dailyMissions.fiacao.test.ts`, `dailyMissions.test.ts`

### `src/utils/weeklyMissions.ts`
**Dono de:** As 3 missões SEMANAIS sorteadas deterministicamente, pagas em Emblemas.
**Exports:**
- `WeeklyMissionId` (type) — `| 'rest-nights' | 'checkins' | 'haunted-done' | 'dungeon-runs' | 'rub-days' | 'shower' | 'play-days' | 'mood-checkins' | 'dream-new' | 'evolve-view' | 'tournament-match' | 'gift-sent' | 'journal-days' | 'focus-days'` (era `friend-visit`; `migrateWeeklyLegacy(p)` migra o save, §296)
- `WeeklyMission` (interface) — campos: `id`, `target`, `emblems`, `descPt`, `descEn`.
- `WEEKLY_MISSION_COUNT` — `3`
- `function weeklyMissionsFor(weekKey: string): WeeklyMission[]` — As três missões da semana. DETERMINÍSTICO por semana: a mesma `weekKey` devolve sempre as mesmas três, em qualquer aparelho.
- `function weeklyMissionPool(): readonly WeeklyMission[]` — O pool inteiro — existe para o teste varrer o vocabulário.
- `WeeklyMissionProgress` (interface) — campos: `week`, `counts`, `claimed`.
- `function emptyWeeklyProgress(week: string): WeeklyMissionProgress` — Progresso vazio de missões semanais para a `week` dada.
- `function forWeek(p: WeeklyMissionProgress | undefined, week: string): WeeklyMissionProgress` — Zera na virada da semana. Semana igual devolve a MESMA referência.
- `function bumpWeekly( p: WeeklyMissionProgress, id: WeeklyMissionId): WeeklyMissionProgress` — Soma 1 numa missão. PURA e sem teto — quem lê compara com o `target`.
- `function isWeeklyDone(p: WeeklyMissionProgress, m: WeeklyMission): boolean` — A missão já bateu o alvo (`counts[m.id] >= m.target`)?
- `function claimWeekly( p: WeeklyMissionProgress, m: WeeklyMission): { progress: WeeklyMissionProgress; emblems: number }` — Marca como paga e devolve os Emblemas devidos — `0` se já estava paga ou se ainda não terminou. Idempotente: o updater do React roda 2×.
**Chamado por:** `src/App.tsx`, `src/components/ShopModal.tsx`, `src/contexts/GameStateContext.tsx`
**Régua:** `weeklyMissions.fiacao.test.ts`, `weeklyMissions.test.ts`
**Avisos do arquivo:**
- ⚠️ NENHUMA missão semanal premia CONTAGEM DE TAREFAS — proibição escrita do `CLAUDE.md`, é a mais fácil de furar sem perceber.
**Regra de negócio:** Nenhuma missão semanal premia contagem de tarefas — proibição escrita. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/buildingIntro.ts`
**Dono de:** a ordem de DESBLOQUEIO de prédio por Vínculo (balão `UnlockToast`) e o sanitizador da lista legada `buildingIntrosSeen` (hoje usada pelo "visto" do mensageiro, `npc.mensageiro`). Puro. As apresentações por lote saíram em 29/11/2026 (`areaIntro.ts`).
**Exports:** `BUILDING_INTRO_ORDER` (derivada de `BUILDING_GATES`) · `isBuildingId` · `NPC_INTRO_IDS`/`NpcIntroId` · `buildingsUnlockedBetween(prev, cur)` · `seedBuildingIntrosSeen(bond)` / `sanitizeBuildingIntrosSeen(raw, bond)`.
**Chamado por:** `src/App.tsx`, `src/contexts/GameStateContext.tsx`, `src/utils/mensageiro.ts` (tipo).
**Régua:** `src/utils/buildingIntro.test.ts`.

### `src/utils/presentationQueue.ts`
**Dono de:** a ORDEM e a regra da fila central de apresentação dos modais da Home/App (14/10/2026, REGISTRO §42). Puro.
**Exports:**
- `PRESENTATION_ORDER` (19/10/2026, D-64: tour → triagem → **pesadelo → sonho → resumo do dia (com o humor) →** intro de NPC/mapa → metas → **"Hoje" (`dayGoals` + `checkIn` fundidos)** → **celebrações (level-up, "crie mais atividades", Bosque) →** convites/config (convite de nível, sono) → balões `unlockToast`/`noticeToast` → `welcome`) · `PRESENTATION_IDLE` (`'welcome'`, o ocioso) · `PresentationId` · `PresentationReady` · `isPresentationId` · `presentationRank`.
- **Início de dia (REGISTRO §111):** `START_OF_DAY_MODAL_CAP` = 3 · `DAY_START_IDS` · `CELEBRATION_IDS` · `INVITE_IDS` · `PresentationContext { shown?, holdDayStart? }` · `presentationSlotOf` (sono = 1 tela, "Hoje" = 1 tela) · `countedModals(shown)` · `isDayStartActive(ready, ctx)` (o priming de push e o `welcome` esperam) · `presentationDeferred(...)` (pronto mas adiado: teto, pesadelo × sonho, convites fora). Regras: pesadelo OU sonho; o `checkIn` só entra sem o "Hoje"; celebração só se sobrar vaga no teto; convite/config só numa abertura sem início de dia; `holdDayStart` (Soulmon dormindo à espera de ser acordado) segura tudo isso.
- `pickPresentation(ready, current, failed, ctx?)` — UM id; o `current` pronto PERMANECE (não é expulso); senão o mais prioritário ELEGÍVEL; senão o ocioso. `presentationBacklog(...)` — a espera inteira, na ordem.
- `unlockToast` e o ocioso NÃO são sticky: qualquer modal pronto os substitui.
- `withFailed(failed, id)` (imutável, idempotente) · `runGuarded(fn)` (engole o erro; `false` = falhou).
**Chamado por:** `src/hooks/usePresentationQueue.ts`, `src/App.tsx` (só a ordem/ids).
**Régua:** `src/utils/presentationQueue.test.ts`, `src/hooks/usePresentationQueue.test.tsx`, `src/components/filaDeAvisos.contract.test.ts`.
**Regra de negócio:** nenhuma de jogo — só decide quem se apresenta primeiro. Inventário: `docs/FILA-DE-MODAIS.md`.

### `src/utils/buildingNames.ts`
**Dono de:** o NOME de cada prédio do Mapa (EN + PT-BR).
**Exports:** `BUILDING_PLACE` · `buildingPlaceName(id, language)`.
**Chamado por:** `src/components/UnlockToast.tsx`, `src/utils/welcomeTour.ts`.
**Régua:** `src/components/WelcomeTour.render.test.tsx` (nomes = prédios de `BUILDING_GATES`).

### `src/utils/areaIntro.ts`
**Dono de:** a regra da intro por prédio (7, 1ª visita à área; 29/11/2026). Puro.
**Exports:** `sanitizeAreaIntrosSeen(raw)` (lixo ou ausente = `[]`) · `pendingAreaIntro(view, seen)` · `markAreaIntroSeen(state, id)` (idempotente, mesma referência).
**Chamado por:** `src/App.tsx`, `src/contexts/GameStateContext.tsx`.
**Régua:** `src/utils/areaIntro.test.ts`, `src/contexts/saveCompat.contract.test.ts`.

### `src/utils/areaIntroCopy.ts`
**Dono de:** as falas das 7 intros (PT-BR é o texto do dono; EN no mesmo tom) e o lote que empresta nome e busto do NPC.
**Exports:** `AREA_INTRO_COPY` · `AreaIntroLine`.
**Chamado por:** `src/components/AreaIntro.tsx`.
**Régua:** `src/utils/areaIntro.test.ts`.

### `src/utils/welcomeTourGate.ts`
**Dono de:** as regras de ENTRADA do tour de boas-vindas e do tutorial do mapa, sem a copy (15/10/2026, corte do `index.js`, REGISTRO §80). Puro. Existe para o `App.tsx` e o `GameStateContext` decidirem se abrem o tour sem puxar `welcomeTour.ts` (→ `buildingIntroCopy` → `areaNpcVoice` → `guildCopy`) para o chunk de entrada.
**Exports:** `needsWelcomeTour({ shown, jaConcluiuAlgo })` · `sanitizeMapTutorialSeen(raw, save, welcomeTourShown?)` · `needsMapTutorial({ seen, onMap, welcomeTourOpen })`. `welcomeTour.ts` os re-exporta (os testes antigos seguem valendo).
**Chamado por:** `src/App.tsx`, `src/contexts/GameStateContext.tsx`.
**Régua:** `src/deploy/entradaEnxuta.contract.test.ts` (a copy da Guilda não pode voltar ao chunk de entrada), `src/utils/welcomeTour.test.ts`.

### `src/utils/welcomeTour.ts`
**Dono de:** o roteiro do tour do corvo e a regra de entrada (07/10/2026). Puro.
**Exports:**
- `TOUR_GUIDE_NAME` ("Rook") · `TOUR_STEPS` (passos do básico; cada texto é `{ en, pt }` desde 21/10/2026, L11-01) · `TOUR_STARTING_GOAL` (= `FORM_REQUIREMENTS.rookie.required`, nunca número à mão).
- `tourText(t, language)` — devolve `pt` quando existe e o idioma é pt-BR; senão o inglês. `needsWelcomeTour({ shown, jaConcluiuAlgo })` — nunca visto neste aparelho E sem conclusão no save.
**Chamado por:** `src/components/WelcomeTour.tsx`, `src/App.tsx`.
**Régua:** `src/components/WelcomeTour.render.test.tsx`.
**Regra de negócio:** nenhuma — apresenta as regras de [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md) (dia completo, evolução manual) sem decidir nenhuma.

### `src/utils/welcomeBack.ts`
**Dono de:** A fala de boas-vindas ao retorno, por faixa de dias de ausência.
**Exports:**
- `AbsenceBucket` (type) — Faixas de ausência. A mesma partição do evento `welcome_back { days }`.
- `function absenceBucket(days: number): AbsenceBucket` — 0 = voltou no dia seguinte (ou no mesmo), 1 = 2–4 dias, 2 = 5–14, 3 = 15+. Faixa e não número cru: dia exato de retorno, cruzado com o resto, começa a descrever uma pessoa.
- `function welcomeBackLine(days: number, isPt: boolean, pick: number): string` — A fala do reencontro. `pick` (0..1) entra por parâmetro para o teste ser determinístico sem tocar no `Math.random` global.
- `function welcomeBackLines(bucket: AbsenceBucket): { pt: string[]; en: string[] }` — Todas as frases de uma faixa — existe para o teste de tom varrer o conjunto.
**Chamado por:** `src/components/CompanionHUD.tsx`, `src/components/DailyReportModal.tsx` (`grep -rl "from '.*/welcomeBack'" src`, 21/09/2026)
**Régua:** `welcomeBack.test.ts`
**Avisos do arquivo:** desde `1480b632` (21/09/2026) as frases das faixas 2 e 3 não mencionam mais TEMPO nem ESPERA ("Quanto tempo!", "Senti saudade esses dias", "Eu estava aqui, esperando" saíram — a cena da espera fiel cobra sem contar nada; a criatura não lê tempo decorrido, §5.10 da bíblia). A estrutura de FAIXAS fica por **decisão do dono em 21/09/2026** (`f3654076`, decisão 3 — `docs/STATUS.md`: "O reencontro continua por FAIXAS (WP2.7 mantido)"; `REGISTRO-DE-DECISOES.md` §14.3); colapsá-las numa frase única (critério (e) do parecer clínico) foi a alternativa que perdeu. ⚠️ divergência: o cabeçalho de `src/utils/welcomeBack.ts` ainda chama isso de "pendência" (comentário velho; o código faz faixas por `absenceBucket`).
**Regra de negócio:** A fala de retorno nunca cobra ausência — é reencontro, não fatura. [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md).

### `src/utils/adminFlag.ts`
**Dono de:** a flag de administrador/GM no cliente — em MEMÓRIA, espelho da última resposta de `GET /api/entitlements` (29/09/2026).
**Exports:**
- `function adminFromEntitlement(ent: unknown): boolean` — só `admin === true` literal conta.
- `function setAdminFlag(next: boolean): void` / `function isAdminNow(): boolean`.
- `function useAdmin(): boolean` — hook (`useSyncExternalStore`).
**Chamado por:** `src/App.tsx` (efeito do entitlement), `src/components/GmPanel.tsx`
**Régua:** `src/utils/adminCorvo.contract.test.ts` (nunca persiste), `src/components/GmPanel.render.test.tsx`.
**Regra de negócio:** quem decide é o servidor (`functions/api/_admin.js`); falha de rede = não-admin; nunca vai para o save nem para o localStorage.

### `src/utils/entitlementSync.ts`
**Dono de:** QUANDO a consulta do entitlement (e do papel de admin) roda de novo — sem timer recorrente (30/09/2026).
**Exports:**
- `ENTITLEMENT_VISIBLE_MIN_GAP_MS` (`30_000`), `ENTITLEMENT_RETRY_MS` (`2_500`), `EntitlementSyncReason` (type — `'mount' | 'auth' | 'visible'`), `EntitlementSyncDeps<T>` (interface — `fetch`, `apply`, `now?`, `setTimer?`, `clearTimer?`).
- `function createEntitlementSync<T>(deps): { run(reason: 'mount' | 'auth' | 'visible'): void; dispose(): void }` — `mount`/`auth` sempre consultam; `visible` no máx. 1 por `ENTITLEMENT_VISIBLE_MIN_GAP_MS` (30 s); resposta `null` de `mount`/`auth` agenda UM retry em `ENTITLEMENT_RETRY_MS` (2,5 s); resposta de consulta mais velha é descartada.
**Chamado por:** `src/App.tsx` (efeito do entitlement, com `subscribeAuthState` de `auth.ts` e `visibilitychange`).
**Régua:** `src/utils/entitlementSync.test.ts`, `src/utils/corvoAposLogin.contract.test.ts`.
**Regra de negócio:** só repassa a resposta do servidor; nada é persistido. Existe porque o token do Firebase pode aparecer depois da 1ª consulta e a adoção do corvinho dependia dela.

### `src/utils/corvoPet.ts`
**Dono de:** o corvinho de lanterna e cartola, a criatura do administrador — arte das 11 formas, nomes/descrições PT+EN e a adoção.
**Exports:**
- `CORVO_LINE`, `CORVO_FORM_IDS`, `CORVO_SPRITES`, `CORVO_SPRITES_256` (`CORVO_STAGES`, `CORVO_BASE_NAME`, `corvoFormName` e `adoptCorvo` moraram aqui até a G1 — hoje em `corvoAdocao.ts`, abaixo).
- `function corvoSpriteFor(stage: string, size?: 256): string`.
- `function isCorvo(state): boolean` — true só com `soulmonMeta.creature === 'corvo'`.
- `function spriteLineOf(state): string | undefined` — a linha de arte do save (corvo, senão `demoCharacterId`), passada como 2º parâmetro de `getSpriteForStage`.
**Chamado por:** `src/utils/sprites.ts`, `src/utils/gmTools.ts`, `src/utils/corvoAdocao.ts`, `src/App.tsx`, `desktop/renderer/src/cloudSync.ts`
**Régua:** `src/utils/corvoPet.test.ts`, `src/utils/adminCorvo.contract.test.ts`.
**Avisos do arquivo:** ⚰️ até 30/09/2026 este aviso dizia que o widget Android não desenha o corvo — hoje desenha (`pet_line == "corvo"` no bridge → `sprite_corvo_<forma>`, ver `plugins-constants.md` e 03 §widget); sem "voltar ao pet anterior" de propósito.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const CORVO_OWNER_SAVE_IDS: ReadonlySet<string> = new Set(['b76bcd8db47c0a3afd5be2e0a64341a9']);` — constante. saveIds (hash 'soulmon:<email>') cuja criatura automática é o corvo.
- `function isCorvoOwnerSaveId(saveId: string | null | undefined): boolean` — função; `true` se o `saveId` (string) está em `CORVO_OWNER_SAVE_IDS`.
- `function hasRealSoulmon(state: (CorvoCarrier & { soulmonStages?: unknown[] }) | null | undefined): boolean` — função. O save já tem uma criatura do oráculo (não demo, com estágios)? Essa nunca é trocada sozinha.
- `function shouldAutoAdoptCorvo( state: (CorvoCarrier & { soulmonStages?: unknown[] }) | null | undefined,` — função. A auto-adoção do corvo pode rodar? Só para a dona do corvo, só sobre save vazio/demo.

### `src/utils/corvoAdocao.ts`
**Dono de:** a ADOÇÃO do corvinho, fora do chunk de entrada (import dinâmico no `App.tsx`, G1).
**Exports:** `CORVO_STAGES`, `CORVO_BASE_NAME`, `function corvoFormName(id, language): string`, `function adoptCorvo(prev)` — PURA e idempotente.
**Chamado por:** `src/App.tsx`, `src/components/GmPanel.tsx`
**Régua:** `src/utils/corvoPet.test.ts`.
**Regra de negócio (dono, 29/09/2026):** automática na 1ª abertura como administrador (`useAdmin()===true`) e SEM VOLTA. Preserva estágio, HP, energia, atributos, atividades, Bits, Emblemas, `perfectDays`, `unlockedEvolutions`, acervo e `petName`; substitui `soulmonStages`, `baseName`, `creature` e zera `demoCharacterId`.

### `src/utils/feats.ts`
**Dono de:** os contadores VITALÍCIOS de reconhecimento (rodada 6, L4) em `GameState.feats`: um objeto de chaves fechadas, inteiros 1..`FEAT_CAP`. Não conta tarefa, não é sequência, não cobra.
**Exports:** `FEAT_CAP` · `FEAT_ADD_KEYS` (soma 1 por evento) · `FEAT_MAX_KEYS` (guarda o maior) · `FEAT_KEYS` · `FeatKey`/`Feats` (types) · `applyFeat` · `sanitizeFeats` · `subscribeFeats`/`emitFeat` (barramento: os componentes emitem, o App aplica).
**Chamado por:** `src/App.tsx`, `src/contexts/GameStateContext.tsx`, `src/utils/missions.ts`, `src/utils/gmTools.ts`.
**Régua:** `src/utils/feats.test.ts`; espelho do servidor `functions/api/_dailyMissions.js` travado por `dailyMissions.parity.test.js`.

### `src/utils/gmTools.ts`
**Dono de:** as ações do painel de GM como updaters PUROS sobre o save local.
**Exports:**
- `GM_BALANCE` (999999), `GM_FORMS`, `GM_PERFECT_DAY_STEPS`, `allBackgroundIds()`, `allFurnitureIds()`.
- `gmGiveBalance`, `gmUnlockAll`, `gmGoToForm(prev, formId)`, `gmFillCare`, `gmAddPerfectDays(prev, n)`.
**Chamado por:** `src/App.tsx`, `src/components/GmPanel.tsx`
**Régua:** `src/utils/gmTools.test.ts`.
**Regra de negócio:** nunca reduz saldo/contador maior; Créditos ficam no servidor; missões permanentes cumpridas por contadores vitalícios MÍNIMOS (`Math.max`), sem tocar `perfectDays`/`totalPerfectDays`.

### `src/utils/personality.ts`
**Dono de:** a personalidade do chat DERIVADA das forças/dificuldades do onboarding (G7, 01/10/2026).
**Exports:** `derivePersonality(profile)`, `personalityProfileFromSave(state)`, `chatSettingsFor(profile, stored, character?)` (beta12: o 3º argumento é o caráter do teste, que ajusta o tom e segue ao chat; o veto não muda), `FALLBACK_PERSONALITY`, `VULNERABLE_STRUGGLES`, `CHALLENGE_ANCHORS`, `STRUGGLE_WEIGHT`.
**Chamado por:** `src/App.tsx`
**Régua:** `src/utils/personality.test.ts`.
**Regra de negócio:** ansiedade/perfeccionismo/cansaço nunca recebem `challenging`; desafio só com disciplina/persistência; perfil vazio = `casual` + `supportive`. Lê `gameState.onboardingProfile`. Racional em `docs/PERSONALIDADE-DERIVADA.md`.

### `src/utils/soulmonCharacter.ts`
**Dono de:** o CARÁTER do Soulmon (beta12, B1/B2): Big Five do teste do onboarding → arquétipo de personalidade (complementar por dimensão, ou similar), com o veto de vulnerabilidade de `personality.ts`. Função pura; o jogador nunca vê o tipo, só ouve o jeito.
**Exports:** `soulmonCharacterFor(input)`, `soulmonValue(dim, score, mode)`, `loadBigFive(answers)` (import dinâmico do `scoreProfile`), `sanitizeVoiceMode`, `isVulnerable`, `SOULMON_ARCHETYPES`, `NPC_ONLY_ARCHETYPES`, `ALL_ARCHETYPES`, `SAFE_ARCHETYPES`, `MIN_ANSWERS_FOR_CHARACTER`, `NEUTRAL_CHARACTER`, `DEFAULT_VOICE_MODE`, tipos `SoulmonVoiceMode`, `SoulmonCharacter`, `Archetype`, `VoiceArchetype`.
**Chamado por:** `src/App.tsx`, `src/utils/petVoice.ts` (só tipo), `src/data/npcFichas.ts` (só tipo).
**Régua:** `src/utils/soulmonCharacter.test.ts`, `src/utils/petVoice.carater.test.ts`, `src/utils/voiceModeSettings.contract.test.ts`.
**Regra de negócio:** sem teste (menos de 10 respostas) = neutro; COMPLEMENTAR (padrão) = espelho por dimensão, exceto neuroticismo (nunca acima do neutro); SIMILAR = a mesma personalidade do jogador; ansiedade/perfeccionismo/cansaço restringem às vozes acolhedor/calmo/curioso/brincalhão nos dois modos. Mapa em `docs/design/PERSONALIDADE-BIG-FIVE.md`.

### `src/utils/notificationDefault.ts`
**Dono de:** o padrão LIGADO da preferência de notificações (G6, 01/10/2026), condicionado à permissão do sistema.
**Exports:** `initialNotificationsEnabled(stored, permission)`, `readSystemNotificationPermission()`, `SystemNotificationPermission`.
**Chamado por:** `src/App.tsx`
**Régua:** `src/utils/notificationDefault.test.ts`.
**Regra de negócio:** escolha gravada manda; sem escolha, ligado só com permissão já concedida — nunca pede permissão na abertura.

### `src/utils/strollHomeTask.ts`

**Exports:** `STROLL_TASK_PREFIX`, `isStrollTaskId`, `StrollHomeTaskInput`, `strollHomeTask` (tarefa derivada do Stroll na lista da Home)

**Régua:** `src/utils/strollHomeTask.test.ts`, `src/components/DailyRituals.stroll.render.test.tsx`.

### `src/utils/weekendInvite.ts`
**Dono de:** QUANDO e com que texto aparece o convite do fim de semana (06/12/2026): sábado do DIA DO JOGADOR, onboarding feito, fora da demo, uma vez na vida (`grants['weekend-invite']`, gravado ao MOSTRAR).
**Exports:** `WEEKEND_INVITE_GRANT`, `WEEKEND_DAYS`, `isSaturdayIso`, `shouldShowWeekendInvite`, `weekendInviteCopy`. · `WEEKEND_SUGGESTIONS` (8 chips PT/EN) · `weekendMoreCopy` ("Criar outra?")
**Chamado por:** `src/App.tsx`, `WeekendInviteModal.tsx`
**Régua:** `src/components/weekendInvite.render.test.tsx`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `interface WeekendInviteInput` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/stepsInvite.ts`
**Dono de:** QUANDO aparece o convite curto dos passos (REGISTRO §283): só com contador no aparelho, `stepsConsent` ausente e onboarding concluído.
**Exports:** `shouldShowStepsInvite({ available, consent, onboarded })`, `shouldShowStepsSettingsEntry(available)` (o cartão de Configurações segue visível com contador no aparelho, inclusive para quem recusou o convite: é a porta para mudar de ideia, o convite não volta).
**Chamado por:** `src/App.tsx`
**Régua:** `src/utils/stepsInvite.test.ts`.

### `src/utils/restSetup.ts`
**Dono de:** o horário de dormir perguntado no onboarding (25/11/2026; revoga o intersticial obrigatório D-24). Mesmos campos: `rest.window`, `rest.windowConfirmed`, chaves `AUTO_SLEEP_*`.
**Exports:** `DEFAULT_SLEEP_WINDOW` (23:00 a 07:00), `onboardingSleepWindow(start, end)` (leitura tolerante).
**Chamado por:** `src/components/SoulmonOnboarding.tsx`.
**Régua:** `src/utils/restSetup.test.ts`.

### `src/utils/dreamDecorTwin.ts`
**Dono de:** o sonho que DÁ o item (F2, decisão do dono 01/10/2026): sonho → decoração gêmea, que entra em `ownedFurniture` e ganha o "Equipar".
**Exports:** `DREAM_DECOR_TWIN`, `dreamTwin(dreamId)`, `grantDreamTwin(ownedFurniture, dreamId)`, `DreamTwin`.
**Chamado por:** `src/App.tsx`
**Régua:** `src/utils/dreamDecorTwin.test.ts`, `src/components/MorningDream.render.test.tsx`.
**Regra de negócio:** cena com gêmeo dá a decoração no mesmo updater que guarda o sonho; idempotente (quem já tem não ganha outro). A alternativa que perdeu ("só equipar se já tiver") está no `REGISTRO-DE-DECISOES.md` §5.6.

### `src/utils/soulTestAnswers.ts`
**Dono de:** o formato no save das 20 respostas do teste longo (`GameState.soulTestAnswers`, decisão do dono 01/10/2026) — gravadas nos dois caminhos, lidas pelo ritual de upgrade para pular o teste.
**Exports:** `sanitizeSoulTestAnswers(v)`.
**Chamado por:** `src/App.tsx`, `src/contexts/GameStateContext.tsx`
**Régua:** `src/utils/soulTestAnswers.test.ts`, `src/components/SoulmonOnboarding.testoSalvo.render.test.tsx`.
**Regra de negócio:** sanitização estrutural (likert 1–5, escolha a/b, cenário por id) sem importar o banco de itens; nada válido → campo ausente. Declarado em `public/privacidade.html` §2.

### `src/utils/areaLotGeometry.ts`
**Dono de:** a caixa OPACA de cada sprite de lote e o alvo de toque derivado dela (H11/H12, 02/10/2026) — resolve o NPC que alternava: as caixas quadradas dos lotes se sobrepunham e o toque no pé de um prédio caía no vizinho.
**Sincronização 09/11/2026:** os mapas recriados de 05/11/2026 trazem os prédios PINTADOS no fundo (9:20): `MAPA_ASPECT` (841/1870), `LOT_PINTADO` (caixa de toque em % da imagem por `<área>:<lote>`; lote na tabela não desenha sprite, o rótulo pousa na base da caixa), `lotPintado(areaId, lotId)`, `MAPA_MUNDO_PINTADO` (os distritos no mapa-mundo) e `MAPA_PALCO_STYLE` (palco com a mesma caixa do `cover` centrado, para a % da imagem cair no pixel certo; pede contêiner `size` no pai). Marcas "!"/"?"/moeda sobre o prédio (04/11/2026): `LOT_MARK_SIZE` (32), `LOT_MARK_GAP` (4), `LOT_MARK_MIN_TOP` (8), `LOT_MARK_DROP` + `lotMarkDrop(areaId, lotId)` (desce a fileira onde o espaço acima é o rótulo do vizinho: `forja:refugio`, `mercado:background`, `mercado:decoracao`), `lotMarkRects(areaId, lot, viewW, …)` (retângulos da fileira, esquerda → direita; espelha o `AreaScene`).
**Exports:** `LotBounds`, `LOT_ART_BOUNDS`, `lotArtBounds(areaId, lotId)`, `LOT_LABEL_H`, `LOT_MIN_WIDTH_PX`, `Rect`, `lotHitRects(...)`.
**Chamado por:** `src/components/nav/AreaScene.tsx`.
**Régua:** `src/utils/areaLotGeometry.contract.test.ts` (mede o alfa dos PNG e reprova par de lotes cujos alvos se encostem), `src/components/nav/areaLotNpc.contract.test.tsx` (20 aberturas por lote, sempre o mesmo busto).
**Regra de negócio:** nenhuma — é geometria de toque. Se a arte de um lote trocar, o teste informa os números novos de `LOT_ART_BOUNDS`.

**Delta 13/11/2026 (REGISTRO §319):** `EXPLORACAO_CHAVE_BOX` — a caixa (% da imagem, medida de `LOT_PINTADO`) da chave do Calabouço no mapa da Exploração.

### `src/utils/talents.ts`
**Dono de:** a árvore de talentos do USUÁRIO (Combate v3 / PR7): o Vínculo é o level dele, 1 ponto por Vínculo (até `TALENT_POINTS_MAX` = 20), 3 caminhos (Duelo/PvP, Fenda/PvE, Comércio), árvore que nunca fecha. Persistido SÓ `talentPicks: string[]` (um id por grau; `fuzz2` sobe de 103 para 104). Vetor malformado é DESCARTADO inteiro, nunca corrigido; já o que só viola PRÉ-REQUISITO (Tarefa B, `requires`/`requiresAny`, grafo em `talentLayout.ts`) é PODADO por replay (cliente e servidor), devolvendo os pontos. O bônus de combate entra pelo canal único `combate/bonus.ts` (teto único de 5%); o Comércio só mexe em preço/moeda; respec SEMPRE pago em Bits. PR7b (§2.25): o canal de PvP é POR ATRIBUTO (`attr` ATK/DEF/SPD em `tal-pvp-01/02/03`; `talentAttrBonus`) com o MESMO teto de 5% na SOMA dos três (`combinedAttrBonus`); `tal-pvp-05` (Mão aberta, `cheerBoost`: +5% por grau no rendimento da torcida do Duelo, até `CHEER_SCALE_MAX`) e `tal-com-05` (Balança, `respecOne`: refazer UM ponto por vez, em Bits ganhos) foram REDESENHADOS dentro das linhas vermelhas e entram na árvore.
**Exports:** `TALENT_TREE`, `TALENT_BY_ID`, `TALENT_POINTS_MAX`, `CHEER_STEP`, `AttrKey`, `talentAttrBonus`, `talentCheerScale`, `canRespecOne`, `respecOneCost`, `applyRespecOne`, `talentPointsFor`, `isValidPicks`, `sanitizeTalentPicks`, `canPick`, `pickTalent`, `pointsLeft`, `talentBonus(picks, bondLevel, scope)`, `respecCost`, `respecDiscount`, `applyRespec`, `pickableTreeCost`, `fullTreeCost`, `prereqsMet`, `missingPrereqs`, `canTakeBack`, `ranksOf`, `talentStartEnergy`, `talentDotResist`, `talentHealBoost`, `talentRiftBits`, `talentStartShield` (os oito nós que estavam "em breve" entraram: largada de energia, resistência a dano contínuo, Coroa nos três canais, cura entre andares, Bits da fenda, Pesadelo, Arco de luz e escudo de largada; tetos e medição em `src/utils/talents.efeitos.test.ts`).
**Régua:** `src/utils/talents.test.ts` (régua de teto 5% por razão das médias), `functions/api/talents.parity.test.js`, bloco "PR7" de `src/copy.semFomo.contract.test.ts`.

### `src/utils/gates.ts`
**Dono de:** a tabela ÚNICA de portões do Vínculo (Arena/PvP, Torneio, andares altos da Masmorra, Renascimento). Nenhum outro arquivo compara `bondLevel >= N` (teste de grep em `gates.test.ts`). O Vínculo nunca é pago.
**Exports:** `GATES`, `GateFeature`, `gateFor`, `masmorraFloorOpen`, `MASMORRA_ALTO_A_PARTIR_DO_ANDAR`, `gateLine` (copy neutra, `copy.semFomo`), `gatesOpenedBetween` (portões que abrem ao ir de um Vínculo a outro — o display de level up) e `gateName`.
**Régua:** `src/utils/gates.test.ts`, `functions/api/gates.parity.test.js`.
**Onboarding Velado (D4):** `BB_EVOLVE_MIN_BOND` (2) e `bbEvolveGate(bondLevel)` (`{ open, minBond, bondLevel }`) — o Vínculo que habilita a cerimônia de evoluir de BB para rookie; mora aqui (dono único das comparações de Vínculo) mas FORA de `GATES` (não é portão de recurso, não entra em `gatesOpenedBetween`, sem espelho no servidor). Novo portão `forja.hexsmith` (`minBond: 2`, mesmo do Soulsmith; 01/11/2026).

### `src/utils/levelUp.ts`
**Dono de:** a regra do display de LEVEL UP (11/10/2026), funções PURAS. O nível nunca vai ao save (`bondLevelFor(totalXP)`); o save guarda só `lastCelebratedLevel` (o último nível que a pessoa JÁ VIU). O evento é a diferença entre os dois — por isso sobrevive a fechar o app, e vários níveis de uma vez viram UM `{from,to}`. Save sem o campo recebe a linha de base (o nível de agora) em vez de celebrar o passado; demo não celebra.
**Exports:** `levelUpPending`, `levelUpBaseline`, `sanitizeCelebratedLevel`, `levelUpGains` (ponto de talento via `talentPointsFor`, recompensas via `bondRewardFor`, portões via `gatesOpenedBetween` — nada calculado aqui), `MAX_REWARDS_SHOWN`, `LevelUpEvent`, `LevelUpGains`.
**Chamado por:** `src/App.tsx` (fila de intersticiais), `src/contexts/GameStateContext.tsx` (higiene do campo), `src/components/LevelUpOverlay.tsx`.
**Régua:** `src/utils/levelUp.test.ts`.

### `src/utils/levelUpArt.ts`
**Dono de:** a fronteira de troca da arte OPCIONAL do level up (`src/assets/soulmon/levelup/levelup-{banner,burst,frame}.png`, via `import.meta.glob` eager); sem o PNG devolve `undefined` e o overlay desenha tudo de forma procedural. Pacote de geração: `docs/ASSETS-A-GERAR.md` §16 e `src/assets/soulmon/levelup/INSTALAR.md`.
**Sincronização 09/11/2026:** `bondUpArt(fase, isPt)` (`entrada`/`laco`/`fixo`), `BOND_UP_W` (342), `BOND_UP_H` (256), `BOND_UP_ENTRADA_MS` (1500: soma dos 15 quadros; depois entra o `laco`) — a animação de subida do Laço.
**Exports:** `levelUpArt`, `LevelUpSlot`.

### `src/utils/lazyOverlay.tsx`
**Dono de:** a casca `lazyOverlay(load)` das sobreposições condicionais do `App` (banner, toast, folha, cartão): `React.lazy` + `Suspense` sem fallback visível, mesma API do componente. Existe para tirar essas peças do JS de entrada (orçamento de bytes).
**Exports:** `lazyOverlay`.

### `src/utils/talentLayout.ts`
**Dono de:** o DESENHO da árvore de talentos (Tarefa B, §2.37): posição de cada nó (hub, 3 braços a −90/30/150°, raios 120/230/340/450) e as ligações, lidas do grafo `requires`/`requiresAny` de `talents.ts`; vizinho por seta. Não decide regra. Fora do chunk de entrada (só o `TalentTree` lazy o importa).
**Exports:** `LAYOUT_NODES`, `LAYOUT_EDGES`, `LAYOUT_BY_ID`, `BOARD`, `RINGS`, `NODE_SIZE`, `HUB`, `HUB_POINT`, `ARM_ANGLE`, `pointOf`, `neighborIn`.
**Régua:** `src/utils/talentLayout.test.ts` (sem ciclo, alcançável, 20 pontos nunca fecham, pré-requisito de 1 e de 2 nós, save legado).

### `src/utils/talentArt.ts`
**Dono de:** o carregamento sob demanda (`import.meta.glob` lazy) da arte da árvore de talentos; peça ausente devolve `null` e a tela cai no fallback de texto.
**Exports:** `loadTalentArt`, `talentArtNames`.

### `src/utils/talentCopy.ts`
**Dono de:** os TEXTOS (EN/PT-BR) dos nós da árvore de talentos, separados de `talents.ts` para ficar fora do chunk de entrada (só o `TalentTree`, `lazy`, os lê). Neutro (`copy.semFomo`).
**Exports:** `TALENT_COPY`, `TalentCopy`.
**Régua:** bloco "PR7" de `src/copy.semFomo.contract.test.ts` e `src/utils/talents.test.ts` (todo nó tem texto).

### `src/utils/equipment.ts`
**Dono de:** o EQUIPAMENTO do Soulmon (Combate v3 / PR8, decisões do dono §2.14 M3 e §2.26): 3 slots (Núcleo=ATK, Carapaça=DEF, Rastro=SPD), 3 tiers (9 itens), bônus PERCENTUAL, aquisição por Bits (desde §373 também os vindos de Crédito) ou fragmentos, SEM sorteio. O bônus entra pelo canal único de 5% (`combate/bonus.ts`: PvP por atributo em `combinedAttrBonus`, fenda como soma em `combinedBonus`). O Comércio só mexe em preço (`tal-com-01`; o desconto semanal `tal-com-07` saiu em 19/10/2026, REGISTRO §122), em ganho de moeda (fragmentos `tal-com-02`; Bits do dia completo `tal-com-06`, até +25%) e na capacidade da mochila (`tal-com-04`, PR12b). Persistido só `equipment: { owned, equipped, fragments }`; slot forjado é descartado peça a peça. Preços e percentuais são defaults da squad. Espelho no servidor: `functions/api/_equipment.js`.
**Exports:** `EQUIP_CATALOG`, `EQUIP_BY_ID`, `EQUIP_SLOTS`, `SLOT_ATTR`, `TIER_PCT`, `TIER_BITS`, `TIER_FRAGMENTS`, `FRAGMENTS_MAX`, `EMPTY_EQUIPMENT`, `sanitizeEquipment`, `equipAttrBonus`, `equipScalar`, `dungeonAttrBonus`, `backpackCapacity`, `backpackUsed`, `backpackHasRoom`, `missionBitsGain`, `equipPriceDiscount`, `fragmentGain`, `discounted`, `equipPrice`, `equipBuyRefusal`, `applyEquipBuy`, `applyEquip`, `applyUnequip`, `addFragments`, `spendBits`.
**Régua:** `src/utils/equipment.test.ts`, `functions/api/equipment.parity.test.js`.

### `src/utils/blockedAction.ts`
**Dono de:** o TEXTO do aviso de ação bloqueada (09/11/2026): `explainBlocked(motivo, isPt)` é pura e devolve título, linhas (o que falta, com quantidade) e as fontes tocáveis. Tipos: `energia`, `recursos`, `missao`, `ticket`, `nivel`, `espera`, `limite`, `demo`, `outro`. A navegação vai por evento (`GO_TO_BUILDING_EVENT`, ouvido pelo `App` › `handleMaterialGoTo`).
**Exports:** `BlockedKind`, `BlockedMissing`, `BlockedSource`, `BlockedReason`, `BlockedExplanation`, `explainBlocked`, `GO_TO_BUILDING_EVENT`, `requestGoToBuilding`.
**Régua:** `src/components/ui/BlockedActionModal.render.test.tsx`.

### `src/utils/bitsOrigin.ts`
**Dono de:** a PROCEDÊNCIA dos Bits (PR8): quanto do saldo veio de Crédito (`paidLeft`) e o que entrou no dia. ⚠️ §373 (14/11/2026): não gateia mais nada — `spendableBits` é o saldo inteiro; todo gasto consome o pago primeiro (`spendBitsPaidFirst`); o teto da troca é do servidor (`functions/api/_bitsPacks.js`). O servidor só sanea a forma (`_equipment.js › sanitizeBitsOrigin`).
**Exports:** `BitsOrigin`, `normalizeOrigin`, `sanitizeBitsOrigin`, `spendableBits`, `noteFreeBits`, `noteCreditBits`, `spendBitsPaidFirst`, `spendBitsIfCovered` (⚰️ §373: `CREDIT_BITS_CAP_RATIO`, `CREDIT_CAP_REFERENCE_FREE`, `earnedBits`, `creditExchangeRoom`, `applyCreditExchange`, `spendEarnedBits`).
**Régua:** `src/utils/equipment.test.ts` (blocos 4 e 6).

### `src/utils/bitsPackCopy.ts` (14/11/2026, §373)
**Dono de:** os textos DERIVADOS dos pacotes de Bits do Cambista: `bitsPackDiscountLabel` ("~8% off", a mesma etiqueta em PT/EN, de `bitsPackDiscountPct`), `bitsPackBrlEstimate` ("cerca de R$ X", só pt-BR, pelo Crédito mais barato de `CREDIT_PACKS`; o preço real é o da Play), `cheapestCreditBrl` e `bitsPackName` (Bolsinha/Bolsa/Baú · Pouch/Purse/Chest). Lido por `CreditExchange` (`components/mercado/ShopShelf.tsx`). **Régua:** `src/utils/currencies.test.ts`, `MercadoSheets.render.test.tsx`, `MercadoConfirmar.render.test.tsx`.

### `src/utils/equipArt.ts`
**Dono de:** a arte do equipamento (PR8b), carregada SOB DEMANDA (`import.meta.glob` lazy) dos 13 ícones já instalados em `assets/soulmon/combate-v3/equip` (sem arte nova). Peça ausente = `null` e a tela cai no texto.
**Exports:** `loadEquipArt(nome)`, `equipArtNames()`.
**Régua:** `src/components/EquipmentCard.render.test.tsx`.

### `src/utils/equipmentCopy.ts`
**Dono de:** os TEXTOS do equipamento (EN/PT-BR; PR8b), fora do chunk de entrada porque só a `EquipmentCard` (`lazy`) os lê: nome dos slots e dos itens (lapidação crescente, nunca raridade), atributo de cada slot e o motivo neutro de cada recusa de compra.
**Exports:** `SLOT_COPY`, `ATTR_COPY`, `itemName`, `refusalText`.
**Régua:** `src/components/EquipmentCard.render.test.tsx`.


## `src/utils/buildingQuests.ts` (07/10/2026)

Missão do dia por prédio (fora do Mercado) + materiais. Funções PURAS: `forDay`, `questStatus`,
`visitBuilding`, `claimBuildingQuest` (idempotente, reconfere sobre o `prev`), `buildingMarks`,
`questText` (determinístico por dia + prédio), `stockOf`, `sanitizeBuildingQuests`. Constantes:
`MATERIALS` (1 por prédio), `MATERIAL_CAP`, `MATERIAL_PER_QUEST`, `QUEST_BUILDINGS`. `questMarks.ts`
ganhou a entrada opcional `buildings` e a saída `buildings`. Servidor: `functions/api/_buildingQuests.js`
(`sanitizeBuildingQuests`, paridade em `buildingQuests.parity.test.js`).

**12/11/2026 (REGISTRO §309):** `LISTED_QUEST_BUILDINGS` ficou VAZIA (o Caderno diário saiu das diárias; a semanal `journal-days` o substitui) e ganhou `RETIRED_LISTED_BUILDING` + `settleRetiredListed(s, day, bondLevel)` (migração: paga uma vez a tinta do Caderno pronto e sem resgate; idempotente). O prédio do Caderno paga a tinta na entrada como os demais.

## `src/utils/buildingQuestsCopy.ts` (07/10/2026)

Nomes EN/PT, ícones (emoji pelado, nenhum igual aos de Bits/Emblemas/Créditos) e as redações do dia dos 16 materiais
(`MATERIALS`, `questText`, determinístico por dia + prédio). Só a folha lazy `BuildingQuestList` importa daqui, para não pesar a
entrada; a regra e a tabela prédio→material (`MATERIAL_BUILDING`) moram em `buildingQuests.ts`.

## `src/utils/forge.ts` (07/10/2026)
Folha pura do Soulsmith (16/11/2026: `UPGRADE_BITS_BASE` 20, `UPGRADE_BITS_FACTOR` 1,25 e `upgradeBitsCost(nível atual)` = `round(20 × 1,25^(n−1))`, n limitado a 1..`FORGE_MAX_LEVEL`−1, único dono do preço em Bits do aprimoramento, §281; refazer escolha aceita Bits de Crédito, §373): `FORGE_PIECES` (peça → prédio → 2 materiais), `LEVEL_PCT`, `UPGRADE_COST`, `LEVEL_MIN_BOND`, `sanitizeForge`, `pieceLevel`/`pieceBonus`/`ownedPieceBonus` (bônus por atributo; quem soma e corta é `combinedAttrBonus`). Espelho: `functions/api/_forge.js`.

## `src/utils/forgeActions.ts` (07/10/2026)
Updaters puros e idempotentes: `applyForgeGrant` (1º resgate da missão do prédio), `upgradeRefusal`/`applyUpgrade`, `redoRefusal`/`applyRedo`.

**Sincronização 16/11/2026:** `applyUpgrade` cobra também `upgradeBitsCost(nível)` em Bits (recusa `no-funds` antes de qualquer débito) e conta a missão diária `melhoria` (`bumpDailyIn`, §314); `applyUpgrade` e `applyRedo` gastam por `spendBitsPaidFirst` (o pago primeiro; o Bit de Crédito também paga, §373). `ForgeRefusal` perdeu `not-earned`.

## `src/utils/forgeCopy.ts` (07/10/2026)
Textos das recusas do Soulsmith (EN/PT); só a tela lazy os lê. Sincronização 16/11/2026: `not-earned` saiu (Bit vindo de Crédito paga, §373); `no-funds` e `no-materials` sem "sem pressa".

### `src/utils/firstTaskSuggestion.ts`
**Dono de:** a PRIMEIRA TAREFA do onboarding (11/10/2026, REGISTRO §27) — sugestão pela 1ª área escolhida e o rascunho que sai do passo "Seu ponto de partida".
**Exports:**
- `suggestFirstTask(areas, isPt)` — `FirstTaskDraft` (`name`, `category`, `emoji`) da 1ª área; sem área, frase genérica.
- `firstTaskFrom(text, areas, isPt)` — o texto da pessoa (máx. 80) vence a sugestão; vazio devolve `null` (sem tarefa).
- `FirstTaskDraft` — o tipo.
**Chamado por:** `src/components/SoulmonOnboarding.tsx` (campo da tarefa → `OnboardingCompleteData.firstTask`); `src/App.tsx` (`handleCompleteOnboarding` grava em `tasks`, esforço 1).
**Régua:** `src/utils/firstTaskSuggestion.test.ts`.
### `src/utils/mealRhythm.ts`
**Dono de:** o RITMO DAS REFEIÇÕES no cliente (11/10/2026) — configuração (`mealRhythm` no save: cartão no app ligado, push DESLIGADO/opt-in, 3 horários locais), o registro do dia (`mealRitual`: janelas atendidas/dispensadas hoje, sem histórico nem sequência), a escolha da micro-ação e o alinhamento do horário SORTEADO do cocô ao pós-refeição. Funções PURAS. O horário/janela/teto vêm do dono único `functions/api/_mealRhythm.js`; nada aqui lê meta, HP, energia, Bits nem XP (régua `mealRhythm.contract.test.ts`).
**Exports:**
- `MealRhythmSettings`, `DEFAULT_MEAL_RHYTHM`, `sanitizeMealRhythm(v)` — lixo vira o padrão (push `false`, cartão `true`); só `push === true` liga o push.
- `MealRitualRecord`, `sanitizeMealRitual(v)`, `MEAL_KIND_CODE` — registro do DIA DO JOGADOR (`playerDayKey`); dia diferente = registro vazio.
- `openInvite(now, gate)` — a janela aberta e sem resposta, ou `null` (cartão desligado, dormindo, dentro da janela de descanso, já atendida/dispensada).
- `markMealDone(state, now, kind, isSleeping)` / `skipMeal(state, meal, now)` — atendem/dispensam; IDEMPOTENTES (mesma referência), entram direto em updater. Só escrevem `mealRitual`.
- `pickMicroAction(ctx, seed)` — cocô na tela > comida que serve > carinho/"oi"; nunca convida a comer se comer não serviria, nunca inventa cocô.
- `serverMeals(settings, restWindow, now)` — o campo `meals` da inscrição de push (`null` com o push desligado: nada sai do aparelho).
- `alignedFirstPoopHour(rand, earliest, latest, times)` / `alignedSecondGapHours(rand, firstAt, times)` — distribuição pós-refeição DENTRO dos limites do cocô (1º em [07h|10h, 15h), 2º de 8–10 h depois).
- `planDailyPoops(rand, opts)` / `awakeSecondGapHours(...)` / `awakeSpanHours(window)` — §114: os DOIS cocôs do dia agendados juntos, sempre acordado, o 2º ≥45 min antes do sono (piso de 4 h entre eles); `applyPoopDrain`/dreno não mudam.
- Reexporta `MEAL_KEYS`, `DEFAULT_MEAL_TIMES`, `MEAL_WINDOW_MIN`, `PUSH_DAILY_CAP`, `normalizeMealTimes`, `inRestArc`, `parseHHMM`, `formatHHMM`.
**Chamado por:** `src/App.tsx`, `src/hooks/useCareSystem.ts`, `src/components/NotificationManager.tsx`, `src/components/MealRhythmRows.tsx`, `src/components/MealInviteCard.tsx`, `src/components/GuideModal.tsx`, `src/components/HelpModal.tsx`, `src/contexts/GameStateContext.tsx`.
**Régua:** `src/utils/mealRhythm.test.ts`, `src/utils/mealRhythm.contract.test.ts`, `workers/mealRhythm.parity.test.js`.
**Regra de negócio:** [02-REGRAS-DE-NEGOCIO.md](../02-REGRAS-DE-NEGOCIO.md) (notificações) · decisão no `REGISTRO-DE-DECISOES.md` (ritmo das refeições).

### `src/utils/petPushEvents.ts`
**Dono de:** o PLANEJADOR dos pushes do dia (REGISTRO §113/§114): fome ao cruzar 60 (só com comida na pastinha), energia cheia (1×/dia), cocô (a agenda do save, nunca na janela de descanso), progresso (≤1×/dia, só no fechamento, só se sobrar vaga) — somados a refeições, lembrete de deitar, convites de hora fixa e carta de NPC sob `PUSH_DAILY_CAP` (4). Funções PURAS (`nowMs` por parâmetro). Nada aqui lê desempenho (meta, HP, tarefas): o corte é por tipo e hora.
**Exports:** `planDayPushes(input)` → `{ day, kept, dropped, serverSkip }`; `serverSkipPayload(plan)` (o campo `x`/`skip` da inscrição) e `ServerSkip`; `serverPoopPayload(plan, tzOffsetMin)` (o campo `poop` da inscrição, §144: instantes dos cocôs futuros do dia que ficaram no teto) e `ServerPoop`; `PetPushLedger`, `rollLedger`, `ledgerWithPlan`, `sanitizeLedger` (o que já saiu hoje, no `localStorage`); `progressSlotMinute`; `localDayStart/End/Key`; tipos `PetPushInput`, `PetPushState`, `PlannedPush`, `PushCandidate`.
**Chamado por:** `src/components/NotificationManager.tsx` (APK: alarme local por evento; PWA aberta: timer), `src/utils/notifications.ts` (tipo `ServerSkip`).
**Régua:** `src/utils/petPushEvents.test.ts`, `workers/pushBudget.parity.test.js`.
**Regra de negócio:** `REGISTRO-DE-DECISOES.md` §113 (push ligado por padrão, eventos, teto) e §114 (cocô 2×/dia).

### `src/utils/prefetchOnboarding.ts`
**Dono de:** o pré-download em segundo plano durante o onboarding (REGISTRO §514): escolhe o modo pela rede (Wi-Fi = tudo; resto = essencial), monta a fila a partir de `/prefetch-index.json` dentro do orçamento de quota e provoca os `fetch` (o SW guarda no `ASSET_CACHE`).
**Exports:** `escolherModo`, `montarFila`, `orcamentoDe`, `iniciarPrefetchOnboarding(deps?)` (devolve `cancelar` com `.pronto`), `FRACAO_QUOTA`, `TETO_SEM_ESTIMATIVA`, `PARALELO`.
**Chamado por:** `src/components/SoulmonOnboarding.tsx` (import dinâmico, só no modo onboarding).
**Régua:** `src/utils/prefetchOnboarding.test.ts`, `src/deploy/prefetchIndex.contract.test.ts`, `tests/gerar-prefetch-index.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type ModoPrefetch = 'tudo' | 'essencial';` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface IndicePrefetch { v: number; built: string; essencial: [string, number][]; resto: [string, number][] }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface ConexaoLike` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `function definirPrefetchTudo(ligado: boolean): void` — função. Preferência salva "baixar tudo em qualquer rede" (a UI em Ajustes vem em outro PR).
- `interface DepsPrefetch` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/feedbackClient.ts`
**Dono de:** o envio do modal de feedback da Home a `POST /api/feedback`. Só tipo, texto e diagnóstico não pessoal (versão, build, plataforma, idioma); `Authorization` só quando há login (limite por conta no servidor).
**Exports:** `FeedbackType`, `FEEDBACK_TYPES`, `FEEDBACK_MAX` (2000), `buildFeedbackPayload(type, message, language)`, `sendFeedback(type, message, language, fetchImpl?)` → `{ ok, delivered }` ou `{ ok: false, reason: invalid | rate | server | network }`; nunca lança.
**Quem usa:** `components/BugReportRow.tsx`.

### `src/utils/recargaPorChunk.ts`

Chunk velho depois de deploy: `installChunkReloadHandlers` (chamado em `main.tsx`) escuta `vite:preloadError` e `unhandledrejection` de import dinâmico e faz UM `location.reload()` por sessão (`recarregarUmaVez`, guarda em `sessionStorage`; sem storage não recarrega). Exports: `ehErroDeChunk`, `recarregarUmaVez`, `installChunkReloadHandlers`, `CHAVE_RECARGA_CHUNK`. Teste: `recargaPorChunk.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function recargaPorChunkFaltante(error: unknown, recarregar: () => void = () => { void limparSwERecarregar(); }): boolean` — função. Chunk faltante: limpa caches/SW e recarrega UMA vez por sessão.

### `src/utils/erroDetalhes.ts`

`detalhesDoErro(error)`: linha curta (mensagem + 2 linhas de stack, passadas por `scrub`, até 300 caracteres) + `v<versão> · <build>`, mostrada na tela do `ErrorBoundary` e no e-mail de feedback. `limparSwERecarregar()`: apaga os caches e desregistra os service workers (try/catch) e recarrega.

### `src/utils/crashReport.ts`
**Dono de:** o relatório de falha leve (beta-play-01): monta e envia a `/api/crash` um relatório mínimo — `kind` (boundary | error | rejection), `msg` (≤200) e `stack` (≤800) limpos, `ver`, `route` sem query/ids, `plat` (apk | web). Nunca conteúdo do usuário nem identidade; falha silenciosa.
**Exports:**
- `scrub(text, max)` / `scrubRoute(route)` — limpam e-mail, URL, token, ids e números longos; ESPELHAM `functions/api/crash.js` (teste de paridade por vetores).
- `buildCrashReport(kind, reason, route)` — pura; `null` se não há mensagem.
- `reportCrash(kind, reason, opts?)` — respeita `isTelemetryEnabled()`, `CRASH_SAMPLE_RATE`, `MAX_PER_SESSION` e um envio por assinatura; nunca lança.
- `installGlobalCrashHandlers()` — `error` + `unhandledrejection`, idempotente; chamado em `main.tsx` antes do render. O `ErrorBoundary` chama `reportCrash('boundary', …)`.
**Quem usa:** `main.tsx`, `components/ErrorBoundary.tsx`.

### `src/utils/dayKeyParse.ts`
**Dono de:** ler uma chave de dia como dia LOCAL. `parseDayKeyLocal(key)` aceita `YYYY-MM-DD` (que `new Date(str)` leria como UTC e, no Brasil, daria o dia anterior — F1 do beta-play-01) e a forma de `toDateString`; ilegível → `null`.
**Quem usa:** `habitRhythm.dayKeyToDate`, `dailyReset` (`activitiesForWeekDay`, `soParaCoracao`), `rituals`. Regressão em 5 fusos: `utils/dayKeyFuso.regression.test.ts`; gate: `npm run gate:fuso`.

### Chat agente (11/10/2026) — `src/utils/chatActions.ts`, `src/utils/chatBehavior.ts`, `src/utils/spritePose.ts`

**`src/utils/chatActions.ts`** — a 2ª validação (cliente) das ações propostas pelo chat e a construção de `Activity`/`Task` a partir delas.
**Exports:** `parseChatAction`, `parseChatActions`, `describeAction`, `renameAction`, `buildHabit`, `buildTask`, `isCreateAction`, `MAX_CHAT_ACTIONS`.
**Chamado por:** `src/components/ChatBox.tsx`, `src/components/ChatActionCard.tsx`, `src/App.tsx` (`handleChatCreate`).
**Régua:** `src/utils/chatActions.test.ts`, `functions/api/chatActions.parity.test.js` (paridade com `_chatActions.js`).
**Regra:** [`docs/CHAT-SOULMON.md`](../../CHAT-SOULMON.md).

**`src/utils/chatBehavior.ts`** — o resumo AGREGADO do comportamento (só inteiros e categorias fixas) enviado quando a pessoa pergunta como está indo.
**Exports:** `buildBehaviorSummary`, `FEEDBACK_ASK`, `BehaviorSummary`.
**Chamado por:** `src/App.tsx` (`getChatBehavior`), `src/components/ChatBox.tsx`.
**Régua:** `src/utils/chatActions.test.ts` (nenhum texto livre sai), `functions/api/chat.actions.test.js` (`sanitizeBehavior`).

**`src/utils/spritePose.ts`** — pose do sprite (`flipX`, `altitude`); dono único (ver a seção própria). O chat lê `getSpritePose` (leitor ligado pelo `GameStateProvider` via `registerSpritePoseReader`) e escreve só por `applySpritePose`.
**Exports usados:** `getSpritePose`, `applySpritePose`.
**Chamado por:** `src/components/ChatBox.tsx`.


## `src/utils/artAliases.ts` (11/10/2026)

**Dono de:** a tabela de ARTE EMPRESTADA — ids novos que, por ora, usam a pintura/arte de um item existente (o conjunto do trimestre da assinatura). Dado puro; quem aplica é o fim de `backgrounds.ts` e de `decorArt.ts`.
**Exports:** `BG_ART_ALIASES` (cenário novo → `{ from, namePt, nameEn }`), `DECOR_ART_ALIASES` (decoração nova → id de origem).
**Chamado por:** `src/utils/backgrounds.ts`, `src/utils/decorArt.ts`.
**Régua:** `src/utils/subscriptionShop.test.ts` (cada item resolve arte) e `src/assets/artMaps.contract.test.ts` (miniatura 1:1 — as duas miniaturas do trimestre são cópias das de origem).

## `src/utils/subscription.ts` (11/10/2026)

**Dono de:** o lado do cliente da assinatura (Membership; D10, `docs/ASSINATURA-SPEC.md`) — os quatro SKUs de plano (`MEMBER_SKUS`: `soulmon_member_1m`, `_3m`, `_6m`, `_12m`; o mensal é o padrão `SUBSCRIPTION_SKU`), a store da vigência FORA do GameState (`useSyncExternalStore`), o link oficial de "Gerenciar assinatura" e o texto da divulgação pré-compra (PT/EN).
**Exports:** `MEMBER_SKUS`, `SUBSCRIPTION_SKU`, `ANDROID_PACKAGE` (`com.soulmon`), `manageSubscriptionUrl(sku?, pkg?)`, `SubscriptionStatus` (`{ active, until, sku? }`), `getSubscriptionStatus`, `setSubscriptionFromEntitlement` (acha o `sku` por `subPlan`; `null` mantém o último estado), `isPlano12Meses(status?)` (só ativo + `soulmon_member_12m`: abre as skins Vitral e Noite estrelada), `clearSubscriptionStatus` (logout), `_resetSubscriptionStatus`, `useSubscriptionStatus`, `periodPhrase(period, language)` (ISO 8601 `P1W`…`P1Y` → frase; `null` se não sabe dizer), `subscriptionDisclosure(language, price, period)` (5 parágrafos: entrega a cada 30 dias de assinatura ativa — 1 Golden Glitchtama, 2 Coraçõezinhos, 2 Faíscas de Alma, sem acumular período sem abrir o app —, cenário e decoração, preço e renovação automática, o que fica seu ao cancelar, como cancelar; `null` sem frase de período).
**Chamado por:** `src/App.tsx`, `src/components/SubscriptionSection.tsx`.
**Régua:** `src/utils/subscription.test.ts`; fronteira em `src/security/subscriptionBoundary.contract.test.ts`.

## `src/utils/subscriptionShop.ts` (11/10/2026)

**Dono de:** o RESGATE de graça de um item do trimestre — a única porta desses itens. Puro sobre o `prev`; nunca remove item (posse permanente).
**Exports:** `applySubscriptionClaim`, `subscriptionClaimRefusal`, `SubscriptionClaimRefusal`, `SubscriptionClaimState`.
**Chamado por:** `src/App.tsx` (`handleClaimSubscription`).
**Régua:** `src/utils/subscriptionShop.test.ts`.

### `src/utils/sessionReset.ts` (fix/logout-limpa-estado, 13/10/2026)
**Dono de:** o FIM DE SESSÃO — `encerrarSessao({motivo})` (cópia de segurança → revoga push → `signOut` → apaga o estado local da conta → zera assinatura/admin em memória → recarrega na entrada), `sincronizarAntesDeSair()` (tenta enviar o save pendente; falha = a tela avisa e oferece "Exportar backup", nunca apaga em silêncio), `SOBREVIVEM_AO_LOGOUT` (allowlist do que é do APARELHO: idioma, tema, som, consentimento/id de telemetria, avisos de Termos, rastro forense `soulmon-reconcile-backup`), `chavesDaConta()`, `sessaoEncerrando()` (o `GameStateContext` não regrava nem sobe depois do logout), `marcarMudancaPendente`/`marcarSincronizado` (chave `soulmon-sync-pending`, persistida), `baixarBackupLocal`. **Por quê:** "Sair da conta" só chamava `signOut` e o login seguinte subia o save da conta anterior para a conta nova.
**Chamado por:** `components/AccountSection.tsx` (Sair da conta), `components/AccountDataSection.tsx` (exclusão de conta, sem reload até "Voltar ao início"), `utils/betaClosed.ts` (`trocarContaBetaFechado`), `utils/cloudSave.ts` (`reagirContaExcluida`), `contexts/GameStateContext.tsx`. Os quatro caminhos usam a MESMA função. **Régua:** `src/utils/sessionReset.contract.test.ts` (allowlist travada, toda chave decidida, só este módulo apaga save/identidade), `sessionReset.test.ts`, `sessionReset.cenarios.test.ts` (A→B→A + controle), `src/components/AccountSection.signout.render.test.tsx`.

### `src/utils/saveQuarantine.ts` (fix/qa-servidor-persistencia, 20/10/2026 — REGISTRO §158)
**Dono de:** a QUARENTENA do save local — `quarentenarSaveLocal(cru, motivo)` grava em `STORAGE_KEYS.SAVE_QUARANTINE` o texto do `GAME_STATE` que não virou estado (ou o local atrasado antes de adotar a nuvem), corte em 1.000.000 caracteres (50.000 se a cota negar), idempotente, nunca lança.
**Quem usa:** `contexts/GameStateContext.tsx` (inicializador, carga degradada L08-01/L08-02). Módulo próprio para não ser apanhado pelos `vi.mock('../utils/cloudSave')`. **Régua:** `src/contexts/GameStateContext.l08corrupcao.qa.test.tsx`.

### `src/utils/saveRevision.ts` (fix/qa-revisao-restaurar, 21/10/2026 — REGISTRO §163, ADR-004)

A revisão do save na nuvem que este aparelho viu por último: `lerRevisao(saveId)` (só vale para o mesmo `saveId`; leitura tolerante, `null` em dúvida), `gravarRevisao(saveId, r)` e `esquecerRevisao()`. Chave `soulmon-save-revision-v1` (`{ saveId, r }`), fora do `GameState`, apagada no logout. Módulo próprio para o provider não depender do `cloudSave` que os testes de contexto mockam; `cloudSave.ts` reexporta. **Quem usa:** `utils/cloudSave.ts` (`baseRevision` no POST, adoção), `contexts/GameStateContext.tsx` (reconciliação). **Régua:** `src/utils/cloudSave.revision.test.ts`.

### `src/utils/saveReconcile.ts` (fix/qa-revisao-restaurar, 21/10/2026 — REGISTRO §163, ADR-004)

`decidirReconciliacao({ motivo: '409' | 'boot' | 'visivel', leitura, revisaoLocal, pendente, revisaoMinima? })` → `'adotar' | 'liberar' | 'esperar' | 'excluida' | 'ignorar'`. Função pura: no 409 a nuvem encontrada é adotada (o provider guarda o local no anel antes), vazia libera, indeterminada espera; no boot/volta à tela só adota revisão MAIOR sem mudança pendente. `revisaoMinima` (só no 409): leitura com revisão menor que a do 409 = `esperar` (réplica atrasada do KV). Nunca olha XP. **Quem usa:** `utils/saveReconcileRun.ts`. **Régua:** `src/utils/saveReconcile.test.ts`, `src/contexts/GameStateContext.revision409.test.tsx`.

### `src/utils/giftsCredited.ts` (L03-01, 21/10/2026)

Conjunto local `soulmon-gifts-credited-v1` dos presentes de amigos já creditados: `{confirmados, pendentes:[{gid, aPartirDaVersao, sessao}]}` (lista de strings antiga = confirmados). `registrarPendentes(gids)` (chamado por `confirmar()` de `resgatarPresentes`, `aPartirDaVersao = versaoAtual()+1`), `confirmarAteVersao(v)` (save ok de versão >= → confirmados + `enviarGiftsAck`), `descartarPendentes()` (adoção da nuvem 409/D2, chamada por `saveReconcileRun.ts`), `lerCreditados`/`gravarCreditados`. O ack só sai com o crédito na nuvem. Residual: presente legado sem `gid` (índice na fila); com D1 o descartado volta após o lease de 10 min.

### `src/utils/saveReconcileRun.ts` (fix/qa-revisao-restaurar, 21/10/2026 — REGISTRO §163, ADR-004)

O CORPO da reconciliação, fora do chunk de entrada (orçamento de bytes): `reconciliarComNuvem(ctx)` (lê a nuvem, aplica `decidirReconciliacao`, guarda o local no anel/quarentena, grava a revisão, aplica o estado e avisa), `lerParaSairDaCargaDegradada(ctx)` (L08), `instalarLeituraD2(ctx)` (boot e volta de ≥ 5 min escondido) e `repetirComRecuo(passo)` (até 4 repetições, 30 s dobrando). Recebe do provider, por parâmetro, o estado atual, `hidratar`, `aplicar` e os refs — não importa o provider, e o provider o carrega por UM `import()`. R-1: só `aplicar` toca o estado, nunca o callback do POST. **Quem usa:** `contexts/GameStateContext.tsx`. **Régua:** `src/contexts/GameStateContext.revision409.test.tsx`, `src/contexts/GameStateContext.l08corrupcao.qa.test.tsx`.

### `src/utils/backupRing.ts` (fix/qa-srv-l08-backup, 20/10/2026 — REGISTRO §158)
**Dono de:** o ANEL de cópias de segurança — `lerAnel()` (tolerante), `empurrarNoAnel()` (até 3, idempotente, encolhe sob cota, nunca lança), `preservarConflictBackup()` (empurra o `CONFLICT_BACKUP` atual antes de sobrescrevê-lo) e `saveTemProgresso()` (a régua que `saveTemOnboardingConcluido` usa).
**Quem usa:** `utils/sessionReset.ts` (`guardarCopiaDeSeguranca`), `utils/cloudSave.ts` (adoção e reconciliação). Não importa `cloudSave` nem `sessionReset` (sem ciclo). **Régua:** `src/utils/backupRing.l08.qa.test.ts`.

### `src/utils/backupRestore.ts` (fix/qa-restaurar-backup, 21/10/2026 — L08-04)
**Dono de:** "Restaurar backup" — `listarCopiasDoAparelho()` (anel, quarentena legível e vaga da adoção), `lerArquivoDeBackup(texto)` (erro nomeado `json|formato|estado`, nunca lança), `restaurarCopia(state)` (ordem fixa: valida; guarda o atual no anel; com conta lê a nuvem — `indeterminado` = `'sem-rede'` e `excluida` = `'excluida'` sem trocar nada, cópia da nuvem no anel ou `'sem-copia'`, grava a revisão lida; então `congelarGravacoes()` de `sessionReset`, grava o local — `'storage'` sem reload, app precisa ser reaberto —, sobe com `baseRevision` e retenta 1x no 409; não troca `SAVE_ID`; falha de upload não desfaz o local) e os textos sem número (`resumoDaCopia`, `origemDaCopia`, `dataDaCopia`).
**Quem usa:** `components/RestoreBackupSection.tsx`. **Régua:** `src/utils/backupRestore.test.ts`.

### `src/utils/betaClosed.ts` (release/beta-1, 11/10/2026)
**Dono de:** o veredito "beta fechado" da sessão — `detectBetaClosed(res)` (403 `beta-closed` marca), `markBetaClosed`, `isBetaClosedNow`, `useBetaClosed`. Nada persiste.
**Quem usa:** `utils/cloudSave.ts` (`cloudSave`, `lerNuvem`), `components/BetaClosedGate.tsx`. **Régua:** `src/utils/betaClosed.render.test.tsx`.

### `src/utils/hungerPenalty.ts` (14/10/2026 — REGISTRO §45)
**Dono de:** a PENALIDADE DE FOME — faminto (fome < 20) por 12 h CONTÍNUAS = −0,5 coração; comer zera. Pura, `now` por parâmetro. A âncora é `starvingSince(hunger)` (`hunger.ts`); `hungerPenalty {since, paid, unreported}` no save impede a cobrança dupla ao reabrir; máx. 2 perdas por retorno (o excedente é perdoado); mínimo do dreno de cocô (piso 1 só na raiz; fora dela a fome pode zerar a vida). **Exports:** `applyHungerPenalty` (mesma referência sem janela nova), `starvingWindows`, `msToNextHungerLoss`, `sanitizeHungerPenalty`, as constantes. **Chamado por:** `App.tsx` (no tick da energia), `dailyReset` (lê e zera `unreported` para o resumo). **Régua:** `hungerPenalty.test.ts`.

### `src/utils/hunger.ts` (beta-2 3.4/3.5, 13/10/2026 — REGISTRO §40)
**Dono de:** a FOME e o relógio de regeneração da ENERGIA. Funções puras, `now` em ms por parâmetro. A fome (0–100) desce por timestamp (`HUNGER_FULL_TO_EMPTY_HOURS` 14 h) e só sobe comendo (`HUNGER_PER_FOOD` 40; premium `HUNGER_PER_PREMIUM` 100, recusada a partir de `HUNGER_PREMIUM_REFUSE_AT` 80); a energia regenera 1 unidade a cada `ENERGY_REGEN_MINUTES` (60 desde 26/10/2026, era 120; REGISTRO §176) a 100% — bem alimentado (fome ≥ 60) 100%, mediano (≥ 20) 50%, faminto 0% (interrompida). O progresso até a próxima unidade (`energyClock.carry`, em ponto-ms inteiros) mora no save. **Exports:** `settleEnergy` (acerta até `now`; devolve a MESMA referência sem unidade nova), `setEnergy` (a porta ÚNICA para gastar/ganhar energia fora da regeneração: acerta, aplica e reposiciona o relógio), `eat` (acerta com a fome de ANTES e só então sobe a fome; nunca toca a energia), `energyStatus` (o que a Home mostra: energia, fome, faixa, velocidade, modo e `msToNext` projetado com a queda de faixa), `tickEnergy`/`tickTime` (o tick da Home: com o Soulmon na masmorra congela em `dungeonAway.since`, a conta de quem ficou fora regenera ao longo da linha do tempo), `hungerAt`, `tierOf`, `regenPoints`, `sanitizeHunger`, `sanitizeEnergyClock`, `formatEnergyEta`, as constantes. **Chamado por:** `careRules.feedFood`, `specialItemUse` (premium), `petNeeds.play`, `levelUp`, `dailyReset` (zera a energia SEM reiniciar o relógio), `dungeonIdle.spendLayer`, `checkIns`, `App.tsx` (acerto a cada 15 s), `hooks/useEnergyStatus`. **Régua:** `hunger.test.ts` (aceite: comer não dá energia, velocidade por faixa, timer = motor, fatiar o tempo não muda o total, exploits) e `hunger.balanco.test.ts` (a curva fome × energia contra o orçamento do REGISTRO §30). `msToFullEnergy(state, now)` — ms até a energia ENCHER (projeta a fome descendo; `0` cheia, `null` não enche sem comer): base do push "energia cheia" (§113).
**Sincronização 09/11/2026:** buff de regeneração do prato do Restaurante: `RegenBoost` (`{ from, until, pct }`: `pct` a MAIS de velocidade entre `from` e `until`) e `regenBoostOf(s)` (só a FORMA; a validade é a janela). `hungryFrom(rec)` — o instante (ms) em que a fome fica abaixo de "bem alimentado" (`HUNGER_FED_MIN`), a mesma régua de `needsAttention`; `null` sem registro. O widget guarda o INSTANTE, não o nível, para acertar com o app fechado.

### `src/utils/checkIns.ts` (beta-2 4.1, 13/10/2026 — REGISTRO §40)
**Dono de:** os três check-ins do dia (manhã/tarde/noite) sobre as janelas do ritmo das refeições. **Exports:** `CHECKIN_SLOTS`, `CHECKIN_REWARDS` (manhã = fome +30 · tarde = 10 Bits · noite = 10 de XP de Vínculo), `availableCheckIn`, `checkInWindows` (horário e estado de cada janela, para a folha `CheckInSheet`), `claimCheckIn` (recusa reconferida sobre o `prev`; devolve a MESMA referência), `currentSlot`, `claimedToday`, `checkInDayOf`, `sanitizeCheckIns`. Recompensa única por janela por DIA DO JOGADOR (fuso fixo do save); relógio que volta não reabre; sem sequência nem contador de perdidos; nenhuma leitura de desempenho. **Chamado por:** `App.tsx` (`resgatarCheckIn`), `MealInviteCard`. **Régua:** `checkIns.test.ts`; servidor: `functions/api/_dayCounters.js`.
### `src/utils/dayHearts.ts` (beta-2, 13/10/2026)
**Dono de:** a fileira de corações do resumo do dia (`heartStrip`: total, quebrados, inteiros — meio coração perdido conta como um quebrado) e da regra "a animação de quebra toca uma vez" (`shouldPlayHeartBreak`, lida de `lastDayReport.heartsAnimSeen`).
**Exports:** `DEFAULT_HEARTS`, `HeartStrip`, `heartStrip`, `shouldPlayHeartBreak`.
**Régua:** `src/utils/dayHearts.test.ts`, `src/components/DailyReportModal.secoes.render.test.tsx`.

### `src/utils/frameBuy.ts`
**Dono de:** a COMPRA de uma moldura de avatar na lojinha da Panora (C3, 18/10/2026): `frameBuyRefusal` (`not-for-sale` para moldura que não é `origin: 'shop'`, `already-owned`, `no-funds`, `full`) e `applyFrameBuy` (debita Bits pagando o Bit pago primeiro e acrescenta o id a `ownedFrames`; recusa reconferida sobre o `prev`, no molde de `shopBuy.ts`). Cosmética pura.
**Exports:** `FrameBuyRefusal`, `FrameBuyState` (tipos) · `frameBuyRefusal` · `applyFrameBuy`.
**Chamado por:** `src/App.tsx` (`handleFrameBuy`).
**Régua:** `src/utils/frameBuy.test.ts`.

### `src/utils/backgroundPortrait.ts`
**Dono de:** a variante RETRATO (9:16) dos cenários pintados usados fora do cenário equipado (REGISTRO §95): `portraitUrl(id)` e `sceneCss(id, w, h)` (retrato só se a caixa for vertical e o `bg-<id>-portrait.webp` existir; senão a paisagem de `PET_BACKGROUNDS`).
**Exports:** `portraitUrl` · `sceneCss`.
**Chamado por:** `GroveVisor`, `CasaVisor`, `GroveMilestoneCeremony`, `GuerraVisor`, `TravessiaIcon` (`RegionPostal`).
**Régua:** `src/utils/backgroundPortrait.test.ts`.

### `src/utils/forgeVisual.ts`
**Dono de:** o VISUAL do Soulsmith por nível (REGISTRO §88, D2): `visualTier(level)` (degrau 1..5, a cada `LEVELS_PER_VISUAL_TIER` = 3 níveis: cobre, bronze, prata, dourado, prismático) e `forgeArtName(pieceId, level)` (a chave de `loadEquipArt`). Puro.
**Exports:** `LEVELS_PER_VISUAL_TIER` · `VISUAL_TIERS` · `visualTier` · `forgeArtName`.
**Chamado por:** `src/components/ForgeCard.tsx`.
**Régua:** `src/utils/forgeVisual.test.ts`.

### `src/utils/claApi.ts` e `src/utils/claCredit.ts` (18/10/2026, prédios do clã)
**Dono de:** `src/utils/claApi.ts` — o cliente dos prédios do clã (`ClaReward`, `sanitizeReward`, `PRACA_SLOTS`, `sanitizePraca`, `getPraca`): toda resposta do servidor passa por sanitização antes de tocar a tela. `src/utils/claCredit.ts` — o crédito do prêmio no save, UMA vez por recibo (`CLA_RECEIPTS_MAX` = 50, `sanitizeClaReceipts`, `applyClaRewards`, `fruitRewards`, `FRUTO_DECOR`); alimenta o campo `claReceipts` do `GameState`.
**Chamado por:** `src/components/guild/*Visor.tsx`, `src/contexts/GameStateContext.tsx`. **Régua:** `src/utils/claCredit.test.ts`, `src/utils/claMisterio.fiacao.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4, `claApi.ts`; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const actPlantio = (action: PlantioAction, id: string, tz?: PlayerDayAnchor, species?: PlantSpecies): Promise<PlantioResult> =>` — função. Planta, rega, protege ou colhe.

### `src/utils/bosqueArvores.ts`, `src/utils/bosqueArvoresSave.ts` e `src/utils/plantSpecies.ts` (18/10/2026, as 4 árvores do Bosque)
**Dono de:** `src/utils/bosqueArvores.ts` — o nível de cada árvore do Bosque (`nivelDoPlantio`, `registrarPlantio`, `nivelDaArvore`, `aperfeicoadaDisponivel`, `cicloDoDia`, `sanitizeBosqueArvores`): 4 estações (hemisfério sul), 5 níveis; a aperfeiçoada (5) só nasce no ciclo da MESMA estação do ano seguinte à completa, lido do campo `bosqueArvores` do `GameState` e do dia ISO (`playerDayIso`), nunca de relógio solto. `src/utils/bosqueArvoresSave.ts` — só os tipos e `sanitizeBosqueArvores` do que vai ao save, mínimo para o chunk de entrada. **D-53 (08/12/2026):** `registrarPlantio` grava na árvore da ESPÉCIE plantada (`ESTACAO_DA_ESPECIE[v.species]`), não na da estação do ciclo. `src/utils/plantSpecies.ts` — `PLANT_SPECIES` (abóbora, pinheiro, cerejeira, cacto) e `migrarEspecie` (girassol→cerejeira, melancia→cacto, idempotente), pequeno de propósito para o `claCredit` não arrastar o cliente HTTP ao chunk de entrada.
**Chamado por:** `src/components/guild/GroveFolha.tsx`, `src/components/guild/PlantioVisor.tsx`, `src/utils/claApi.ts`, `src/utils/claCredit.ts`, `src/contexts/GameStateContext.tsx`, `src/App.tsx`. **Régua:** `src/utils/bosqueArvores.test.ts`, `src/utils/claCredit.test.ts`.

### `src/utils/frutaArt.ts` (07/12/2026, D-53)
**Dono de:** `FRUIT_ART` — a arte do fruto de cada espécie do Plantio (`plantio/fruit-<especie>.png`). Fora do `plantSpecies.ts` para não levar PNG ao chunk de entrada.
**Chamado por:** `src/components/guild/EscolherArvoreModal.tsx` (modal de plantio da Lilia, D-53).
**Régua:** `src/utils/frutaArt.test.ts`.

### `src/utils/focusKey.ts` · `src/utils/focusDescent.ts` (beta3 F1)
**Dono de:** a chave do foco e a descida em background. `src/utils/focusKey.ts` — `hasFocusKey`/`grantFocusKey` sobre `focusKeyDay` do save (dia do jogador, leitura tolerante); concluir o "Prepare to Focus" (etapa 1 da Oficina do Foco; o antigo prédio `exploracao.preparar` migra para `forja.oficina` (ex-`exploracao.oficina`, #187), N8) dá a chave que libera a etapa 2. `src/utils/focusDescent.ts` — `startFocusDescent`/`focusDescentRefusal`: com o timer de foco rodando, só ABRE o `dungeonAway`; a conta e o retorno são os de sempre.
**Sincronização 09/11/2026:** a CHAVE DA DUNGEON (REGISTRO §239, 05/11/2026): `DungeonKeyState`, `hasDungeonKey(state, nowMs)`, `grantDungeonKey(prev, nowMs)` — concluir uma sessão na Oficina abre o Calabouço (`dungeonKeyDay`); **§299 (11/11/2026): vale 48 h (dia da conquista + o seguinte, `DUNGEON_KEY_VALID_HOURS`), 1 uso por dia; `dungeonKeyExpired` e `dungeonKeyLastDay` dizem se/até quando**; não acumula; idempotente (já tendo a de hoje, devolve a MESMA referência); quem já tinha incursão andando hoje (`step > 0`) não é trancado no meio.
**Chamado por:** `src/App.tsx`, `src/contexts/GameStateContext.tsx`. **Régua:** `src/utils/focusKey.dungeon.test.ts`, `src/utils/focusKey.legacyStamp.test.ts`, `src/utils/focusKeyDescent.test.ts`, `src/utils/focusDescent.until.test.ts`.
**Delta 13/11/2026 (REGISTRO §319):** `dungeonKeyExpiresAt(state, nowMs)` — instante em que a chave do Calabouço deixa de valer (meia-noite do jogador depois de `dungeonKeyLastDay`; trava legada = virada de hoje; sem chave = `null`). É o relógio do mapa da Exploração (`DungeonKeyBadge`).
**Descida do foco (`focusDescent.ts`, 05–09/11/2026):** `FocusDescentRefusal` (`'busy' | 'no-hp' | 'no-energy'`), `focusDescentRefusal(state, nowMs)` (recusa se o Soulmon já está na masmorra ou há missão de clã em curso, se o HP está abaixo do mínimo ou se falta energia), `startFocusDescent(prev, nowMs, seed?, focusEndsAt?)` (paga a 1ª camada e grava `dungeonAway` com `until` = fim do timer; jogador = `soulCombatant` do save SEM bônus de talento, família `direct`; a camada inicial é `startLayerFor(recorde, teto)`, ou seja, de volta ao ponto de retorno de 2 em 2 camadas; recusa devolve a MESMA referência), `isFocusDescent(state)` (a descida em curso tem `until`; a manual nunca tem), `pauseFocusDescent(prev, nowMs)` (congela em `pausedAt`) e `resumeFocusDescent(prev, nowMs, focusEndsAt?)` (o tempo parado não conta: `since` anda junto; novo `until`).

### `src/utils/rpsLevel2.ts`
**Dono de:** `src/utils/rpsLevel2.ts` — PPT nível 2: 3 pedras, 3 papéis e 3 tesouras por lado, peça usada some; funções puras.
**Chamado por:** o minijogo de PPT. (`plantioDefesa.ts`, a defesa do jardim pelo motor da Masmorra, saiu em 30/10/2026: o servidor decide e o `GroveRaidFight` luta.)


### `src/utils/endlessRift.ts`
**Dono de:** o placar MENSAL do Endless Rift (a antiga masmorra, nome visível "Endless Rift"/"Fenda Sem Fim"; ids de save e arquivos não mudaram): score = camada mais funda limpa no mês UTC, faixas de recompensa 25/100/250 (uma vez por mês cada) e a entrada no ranking a partir da camada 250.
**Exports:** `RIFT_GAME_ID = 'endless-rift'`, `RiftTier`/`RIFT_TIERS`, `RIFT_RANKING_FROM = 250`, `RiftMonth`/`RiftMonthState`, `riftMonthKey(nowMs)`, `sanitizeRiftMonth(raw)` (leitura tolerante).
**Régua:** o prêmio em Créditos do top 3 é pago só pelo servidor (`functions/api/_riftPayout.js`).

### `src/utils/estagioPorHp.ts`
**Dono de:** a coerência estágio × HP do inimigo (11/11/2026, REGISTRO §284): a forma exibida de um inimigo sorteado nunca fica abaixo da faixa do HP que ele tem. Pisos em pontos de HP exibidos, tirados do `autoHp` por estágio (ponto médio entre o último level de um estágio e o primeiro do seguinte): champion ≈ 622, ultimate ≈ 1.327, mega ≈ 2.666, ultra ≈ 5.138.
**Exports:** `FoeStage`, `FOE_STAGES`, `FOE_STAGE_HP_FLOORS`, `stageForFoeHp(coreHp)`, `maxFoeStage(a, b)`.
**Chamado por:** `arena.ts` (`arenaStageForHp`, usado em `buildArenaRound` quando recebe o level do jogador; a Arena só tem arte até Ultimate). `dungeon.ts` (`buildDungeonWave`: a forma do slot sobe até a do HP, teto Mega por falta de arte de Ultra; REGISTRO §285). **Régua:** `estagioPorHp.test.ts`, `dungeon.estagioPorHp.test.ts`.

### `src/utils/enemyRoster.ts`
**Dono de:** "quem pode aparecer como inimigo, em que estágio e a partir de que level" (M10): 17 criaturas base × rookie/champion/ultimate/mega + 138 rookies de elemento combinado. Dados puros, sem asset. O level do jogador só decide até que estágio de ARTE o slot mostra; a força continua do slot da escada.
**Sincronização 09/11/2026:** o roster ganhou os kinds `paralelo` (as 10 formas paralelas, 09/11/2026) e `forma` (as 150 formas champion/ultimate/mega dos combinados 212-261); ambos só saem quando o ELEMENTO é pedido (masmorra temática, Arena, Fenda) e ficam fora do sorteio geral. `SUFIXO_FORMA` (`aris`/`axion`/`alune`) e `nomeDaForma(rookie, stage)` (nome proposto: rookie sem a vogal final + sufixo; o dono pode vetar). `ramoFromRoll(u, n)` decide o ramo com os bits BAIXOS do mesmo número `u` que escolheu a criatura (Arena e Desgarrado, §221): a contagem de chamadas de `rng` não muda e card = luta segue valendo; `RAMO_CHANCE` = 1/3.
**Exports:** `EnemyStage`, `ENEMY_STAGES`, `ENEMY_STAGE_UNLOCK_LEVEL`, `RosterEntry`, `chaveBestiario(id, stage)`, `ENEMY_ROSTER`, `ENEMY_ROSTER_KEYS`, `rosterEntryOfKey(key)`, `pickEnemy`, `RAVEN_ID`, `RAVEN_ENTRY`, `RAVEN_SPAWN_CHANCE`, `withRaven(rng, pick, raven)`, `RAMO_CHANCE`.
**Ramos evoluídos (04/11/2026, REGISTRO §220):** `kind: 'ramo'`, 120 entradas (40 ramos × champion/ultimate/mega) no fim de `ENEMY_ROSTER`. `pickEnemy` dá `RAMO_CHANCE` (1/3) do estágio a eles, com 1 só `rng`; `opts.semRamos` e level infinito os tiram do sorteio.
**Corvo neutro (31/10/2026, REGISTRO §206):** `RosterEntry.kind` ganhou `'mascote'`, e `element` passa a ser o id FUNDIDO nos combinados (slug da arte; `elements` guarda os dois componentes — a tabela de vantagem é só das bases). `RAVEN_ENTRY` (id `corvo`, "Corvinho", elemento `neutro`, forma única, `artFile: 'corvo-neutro'`) entra no fim de `ENEMY_ROSTER`, fora de todo pool comum: aparece só por `withRaven(rng, pick, raven)` com chance `RAVEN_SPAWN_CHANCE` = 1/1000 por sorteio de inimigo. Os combinados também vêm dos lotes curados (`elementosLote1/2/3.data.ts`, trios e 4 componentes: os 2 primeiros mandam nos golpes).

### `src/utils/enemyRosterArt.ts`
**Dono de:** a URL da arte dos 138 rookies combinados (`import.meta.glob` eager devolve só a URL; síncrono porque a onda da masmorra é montada sem await). **Exports:** `COMBINADOS_ART` (chave `NNN-slug`), `INIMIGOS_API_ART`, `RAMOS_ART` (chave `<elemento>/<ramo>-<estágio>`, §220).
**Sincronização 09/11/2026:** `FORMAS_ART` (150 formas champion/ultimate/mega dos combinados 212-261, chave `NNN-slug-<estágio>`) e `PARALELOS_ART` (10 formas paralelas, chave `<id>-<estágio>`), de 09/11/2026, junto de `RAMOS_ART` (chave = `RosterEntry.artFile`).

### `src/utils/enemyRosterUltimates.ts`
**Dono de:** os 14 Ultimates de 2 componentes que existem só como Ultimate, sem Champion (dono, 15/11/2026, REGISTRO §405): a tabela única `ULTIMATES_2COMP_DATA` (`[id, par, componentes, elemento dos golpes, nome]`; trocar um nome é editar a última coluna).
**Chamado por:** `enemyRoster.ts` (`buildUltimates2Comp`, `kind: 'paralelo'`, no fim do roster) e `spriteElement.ts` (`par:<id>`). **Régua:** `enemyRoster.test.ts` (14 só-Ultimate, arte, 2 componentes, nome único) e `arenaComponentes.test.ts` (20 elementos com pool de 2 componentes).

### `src/utils/enemyRosterData.ts`
**Dono de:** os 138 rookies de elemento combinado como dados puros (gerado de `assets/soulmon/novos-arquivo/manifest.json`): `[número, slug, nome, elemento 1, elemento 2]`; o elemento de combate é o 1º. **Exports:** `COMBINADOS_DATA`.
**Sincronização 09/11/2026:** `PARALELOS_DATA` (09/11/2026: a versão alternativa do Champion e do Ultimate da linha de fogo em 5 elementos; tupla `[id, elemento do sprite, componentes, elemento DOS GOLPES, champion, ultimate]`; só entram no sorteio quando o elemento é pedido) e `RAMOS_INIMIGOS_DATA` (os 40 ramos evoluídos como inimigos, §220).

### `src/utils/wildFoeLabel.ts`
**Dono de:** o rótulo exibido de todo Soulmon sem dono (inimigo de masmorra/Fenda/Calabouço; NPC, Torneio, Arena e PVP ficam de fora): estágios menores = "Soulmon selvagem"/"Wild Soulmon"; ultimate/mega/ultra (e o chefe de andar) = "Soulmon desgarrado"/"Stray Soulmon". Decisão do dono, 27/10/2026: nenhum nome próprio na tela; id/arte/chave do bestiário não mudam. **Exports:** `WILD_FOE_STRONG_STAGES`, `wildFoeLabel(tier, isPt)` (aceita estágio puro ou chave `<id>-<estágio>`). No bestiário a célula vista mostra `#<nº da coleção>`.

### `src/utils/enemyRosterData.ts` (RAMOS_INIMIGOS_DATA)
**Dono de (acréscimo 04/11/2026, §220):** os 40 ramos evoluídos: `[id da criatura, elemento, ramo, nome champion, nome ultimate, nome mega]`. Nomes gerados, renomeáveis sem migração.

### `src/utils/enemyRosterData.ts` (INIMIGOS_API_DATA)
**Dono de (acréscimo 27/10/2026):** os 5 inimigos da API "à parte" (poda de 27/10/2026: o dono manteve R10/R14/R12/R19/R42 do banco; não contam na distribuição por elemento e podem repetir elemento; `[id, estágio, nome interno, elemento, nº do banco]`; arte em `assets/soulmon/inimigos-api/<id>-<estágio>.png`, carregada por `INIMIGOS_API_ART` em `enemyRosterArt.ts`; `RosterEntry.kind === 'api'`). Roster total: 17×4 + 138 + 5 = 211.

### `src/utils/mente/patches.ts`
**Dono de:** a regra pura da Colcha (id `patches`, EN "Patchwork"): dividir a grade em retângulos, cada um com UMA pista (a área, às vezes a forma). O gerador particiona primeiro e põe as pistas depois, então todo puzzle tem solução; rng por parâmetro.
**Exports:** `PATCHES_MAX_BITS = 10`, `PATCHES_MIN_SIZE = 4`, `PATCHES_MAX_SIZE = 8`, `PatchShape`, `Rect`, `PatchClue`, `patchesBits`, `patchesForLevel`, `placeRect`, `rectBetween`, `rectHas`, `validatePatches`, `seededRng`.
**Chamado por:** `src/components/mente/PatchesGame.tsx`

### `src/utils/mente/selo.ts`
**Dono de:** a regra pura do Selo Faltante: gerador semeado de matrizes, 6 opções balanceadas, escada de 7 níveis e pagamento.
**Exports:** `seloForLevel`, `seloStep`, `seloBits`, `seloRuleCount`, `samePanel`, constantes `SELO_*`.
**Chamado por:** `src/components/mente/SeloGame.tsx`

### `src/utils/mente/zip.ts`
**Dono de:** a regra pura da Trilha do Pet (id `zip`, EN "Pet Trail"): um caminho único que passa pelos números em ordem e preenche todas as casas. O gerador monta o caminho hamiltoniano primeiro; todo puzzle tem solução.
**Exports:** `ZIP_MAX_BITS = 10`, `ZIP_MIN_SIZE = 4`, `ZIP_MAX_SIZE = 8`, `ZipPuzzle`, `zipSizeForLevel`, `zipBits`, `zipForLevel`, `validateZip`, `canStep`, `areAdjacent`.
**Chamado por:** `src/components/mente/ZipGame.tsx`

### `src/utils/mente/redil.ts`
**Dono de:** a regra pura do Hunt (ex-Redil/Pen, D-65; id `redil`; Dolly do BrainGymmer reescrito com Soulmon selvagem, `docs/SPEC-S38B-DUNGEON-BOSS-E-MINIGAME-REDE.md`): campo hexagonal odd-r de 6 vizinhos, 1 bloqueio por turno, o selvagem anda 1 casa por BFS até a borda (empate sorteado), quatro tipos de casa (revisão 09/12: ativa, inativa, superativa não bloqueável mas pisável, buraco só no interior; D-68: inativa e buraco não entram), tabuleiro 9×9 (D-108) com o selvagem a ≥4 passos da borda, níveis balanceados por simulação com um bot guloso, captura por isolamento, escape ao pisar na borda; tudo por `rng`.
**Exports:** `REDIL_BITS_PER_CAPTURE = 2`, `REDIL_MAX_BITS = 20`, `redilBits`, `neighbors`, `isBorder`, `wildStep`, `canBlock`, `playTurn`, `redilForLevel`, `distToBorder`, `redilBotMove`, `botWins`, `RedilBoard`, `RedilCell`, `RedilStatus`.
**Chamado por:** `src/components/mente/RedilGame.tsx`, `src/components/play/PlaySheets.tsx`
**Sync 09/12/2026 (`3990a1eb3`) — exports de tipo/dimensão não listados acima:** `Rng` (`() => number`) · `REDIL_COLS = 9` · `REDIL_ROWS = 9` · `REDIL_MIN_START_DIST = 4` · `REDIL_OBSTACLES = [15, 17]` (o tabuleiro 9×9, o selvagem a ≥4 passos da borda e o total de obstáculos fixos por campo, igual em todo nível; substitui `REDIL_INACTIVE_FLOOR`; `redilForLevel` usa os dois primeiros como padrão).

### `src/utils/rankings.ts`
**Dono de:** o cliente do ranking genérico (M8): `submitScore(game, saveId, score)` e `fetchRanking(game, saveId)`, mesmo contrato para todo jogo; espelho do servidor `functions/api/rankings.js`.
**Exports:** `RankedGame` (dino, ppt, match3, eco, endless-rift, rogue-dungeon, soul-barrage), `RankingPeriod`, `RankingTierId`, `RankingRow`, `RankingMe`, `RankingBoard`, `SubmitResult`, `RANKING_TIER_NAMES`, `submitScore`, `fetchRanking`.
**Chamado por:** `src/components/RankingPanel.tsx`

### `src/utils/rogueDungeon.ts`
**Dono de:** a lógica pura do Calabouço roguelike (M7, prédio `exploracao.dungeon` (ex-`jogos.dungeon`, #187)): incursão do dia de 3 andares × 5 desafios (15 passos; eram 3×8, REGISTRO §457); a cada passo 1 de 3 caminhos (combate/puzzle/minigame/exploração, semente = dia + passo), combate obrigatório a cada 3 passos e no fim do andar; bônus só valem na incursão; perder combate encerra o dia. Score = desafios vencidos + 3 por andar (máx. 33, espelho de `_rankings.js`).
**Sincronização 09/11/2026:** recuperação depois de uma derrota (§239: a derrota NÃO encerra mais o dia): `rogueHpNow(r, now)` (vida agora, no mesmo ritmo da Fenda), `rogueRestMs(r, now)` (ms até poder lutar de novo; 0 = pode), `settleRest(r, now)` (grava a vida recuperada ao voltar à luta; sem recuperação em curso devolve a mesma referência).
**Exports:** `ROGUE_FLOORS`, `ROGUE_PER_FLOOR`, `ROGUE_MAX_STEPS`, `ROGUE_COMBAT_EVERY`, `ROGUE_FLOOR_BONUS`, `ROGUE_MAX_SCORE`, `ROGUE_LATE_FROM`, `ROGUE_LEGACY_STEPS`, `ROGUE_SAVE_VERSION`, `rogueWinValue`, `PathKind`, `BonusKind`, `pathsFor`, `bonusChoices`, `resolveStep`, `rogueScore`, `rogueBits`, `runForDay`.
**Chamado por:** `src/components/RogueDungeon.tsx`
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const isForcedCombat = (step: number): boolean => stepInFloor(step) === ROGUE_PER_FLOOR - 1;` — função. S38b (dono, 06/12/2026): combate SÓ no chefe — o último desafio (5º) de cada andar.

### `src/utils/groveRaid.ts`
**Dono de:** o ataque ao Bosque como LUTA de verdade (§204, 30/10/2026): formação de 3 pragas (`groveRaidLineup`, determinística pela semente; a 3ª é champion), a rodada do núcleo v3 contra os 3 slots fáceis do andar 1 ao mesmo tempo (`groveRaidRound`), a simulação sem cena (`simulateGroveRaid`) e o desfecho (`groveRaidOutcome`: só vitória protege, perder custa 0). O servidor segue dono do sorteio e da proteção (`_claPlantio.js`).
**Exports:** `GROVE_RAID_FOES`, `groveRaidLineup`, `GroveRaidRound`, `groveRaidRound`, `simulateGroveRaid`, `groveRaidOutcome`.
**Chamado por:** `src/components/guild/PlantioVisor.tsx`, `src/components/guild/GroveRaidFight.tsx`

### `src/utils/temaInimigos.ts`
**Dono de:** `temaInimigos.ts` — os inimigos TEMÁTICOS em dados puros (§204): `GROVE_RAIDERS` (5 pragas do Bosque) e `BARRAGE_ROSTER` (6 criaturas de espaço da Soul Barrage renovada), cada uma com UM elemento (`spriteElement` › `tema:<id>`), forma e golpes próprios; `kind: 'api'`, fora do `ENEMY_ROSTER`. A arte mora em `temaInimigosArt.ts` (entrada própria logo abaixo).
**Exports:** `GROVE_RAIDERS_DATA`, `BARRAGE_ROSTER_DATA`, `GROVE_RAIDERS`, `BARRAGE_ROSTER`, `TEMA_INIMIGOS`.
**Chamado por:** `src/utils/soulBarrage.ts`, `src/utils/spriteElement.ts`, `src/utils/groveRaid.ts`, `src/components/SoulBarrage.tsx`, `src/components/guild/PlantioVisor.tsx`

### `src/utils/temaInimigosArt.ts`
**Dono de:** a ARTE dos inimigos temáticos de `temaInimigos.ts`: entra SOZINHA quando o PNG cai em `assets/soulmon/inimigos-tema/<id>-<forma>.png` (256², fundo transparente, olhando para a direita), por `import.meta.glob`. Até lá o PLACEHOLDER é a criatura base do MESMO elemento (`novos/<elemento>-<forma>.png`; sem a forma, a rookie) — nunca o sprite de outro elemento (regra "um sprite = um elemento").
**Exports:**
- `TEMA_ART` — mapa nome-do-arquivo (sem `.png`) → URL do glob.
- `function placeholderOf(e: Pick<RosterEntry, 'element' | 'stage'>): string | undefined` — a base do mesmo elemento na mesma forma (ou a rookie).
- `function temaSpriteOf(e: RosterEntry): string | undefined` — o sprite de qualquer entrada do roster: `TEMA_ART[artFile]` para `kind: 'api'`, senão `rosterSpriteOf(e)`, senão `placeholderOf(e)`.
**Chamado por:** `src/components/guild/GroveRaidFight.tsx`, `src/components/guild/PlantioVisor.tsx`, `src/components/SoulBarrage.tsx`.

### `src/utils/bossSplash.ts`
**Dono de:** quais monstros aparecem no splash do boss dos minigames: o chefe (tier `chefe` da Feira, sem o Arauto) do Fusion sorteado pela semente, e o Arauto do Fim na Chuva de Almas; resolve o retrato 9:16 opcional em `assets/soulmon/boss/<id>.webp`.
**Exports:** `fusionBossMonster`, `barrageSpecialMonster`, `FUSION_BOSS_POOL`, `BOSS_PORTRAIT`, `SPECIAL_BARRAGE_BOSS_ID`, `SplashMonster`, `bossBattleTitleArt` (título "BOSS BATTLE" por glob), `resultOpponentSrc` (arte do adversário no resultado do Fusion).
**Chamado por:** `src/components/Match3Game.tsx`, `src/components/SoulBarrage.tsx`

### `src/utils/soulBarrage.ts`
**Dono de:** a lógica pura do Soul Barrage (M9), bullet hell vertical do Salão de Jogos: o Soulmon atira sozinho, inimigos do `enemyRoster` descem e atiram, tiro tira 1 vida, a fase sobe a cada `PHASE_SECONDS`. `dt` e `rng` por parâmetro. Pontos = abates; Bits por `barrageBits(score)` pelo funil de minigames (teto diário aplicado fora).
**Sincronização 09/11/2026:** BOSS e Especial (pedido do dono 03/11/2026): a cada `BOSS_EVERY` (600) pontos entra um `Boss` grande (`BOSS_BASE_HP` 60 + `BOSS_HP_STEP` 20 por boss, `BOSS_POINTS` 200, `BOSS_SIZE`/`BOSS_R`/`BOSS_Y`), com chefes ESPECIAIS a cada `SPECIAL_BOSS_EVERY` (3; `isSpecialBossIndex`, HP ×`SPECIAL_BOSS_HP_MULT` 4). Especial do jogador: `SPECIAL_COST` (100 de carga), `specialReady(s)`, `activateSpecial(s, kind)`, `specialKindOf(family)` → `BarrageSpecial` (`beam`/`shield`/`heal`/`overdrive`/`pulse`/`slow`; família ausente = tiro grande), com `BigShot`, `BIG_SHOT_R`/`BIG_SHOT_SPEED`, `BEAM_BOSS_FRACTION` (0,15 da vida máxima do boss), `PULSE_DAMAGE`, `SHIELD_SECONDS`, `OVERDRIVE_SECONDS`, `SLOW_SECONDS`, `MAX_LIVES` (5), `PLAYER_MIN_Y`. Toque: `isTap`, `registerTap` (duplo toque), `TapPoint`, `TAP_MAX_MS` (250), `TAP_MAX_MOVE` (14), `DOUBLE_TAP_MS` (350), `DOUBLE_TAP_DIST` (48).
**Exports:** `FIELD_W`, `FIELD_H`, `PLAYER_R`, `PLAYER_SIZE`, `PLAYER_Y`, `PLAYER_SPEED`, `START_LIVES`, `INVULN_SECONDS`, `barrageBits` e o estado/passo da simulação.
**Chamado por:** `src/components/SoulBarrage.tsx`

### `src/utils/demoDaySuggestions.ts` (beta3, demo)
**Dono de:** as sugestões do "Plan my day" na DEMO. `demoDaySuggestions` chama `recommendStarterSet` (`src/utils/recommend.ts`) sobre o `ACTIVITY_CATALOG`, prioriza a área do `soulGoal` e, sem foco, devolve de 3 a 5 atividades fáceis e variadas, sem repetir o que já está na lista. As sugestões nascem desmarcadas: só o que o jogador marca vira atividade (`commitHabitCreate`, que respeita o teto da demo).
**Chamado por:** `src/components/DayGoalsModal.tsx`. **Régua:** `src/components/DayGoalsModal.demoSuggestions.render.test.tsx`.

### `src/utils/dungeonBase.ts` · `src/utils/nightmareWave.ts` · `src/utils/rogueDungeonSave.ts` · `src/utils/soulProfile/ficha/elementoIds.ts` (beta3, perf do bundle)
**Dono de:** as partes LEVES que saíram de módulos pesados para tirar o roster, o motor de combate e a tabela de elementos do JS de entrada (régua `src/deploy/orcamentoDeBytes.contract.test.ts`). `dungeonBase.ts` — regras e constantes da masmorra sem o roster (`dungeon.ts` ficou só com `buildDungeonWave`). `nightmareWave.ts` — `buildNightmareWave`, sorteada dentro do chunk lazy do pesadelo. `rogueDungeonSave.ts` — `sanitizeRogueRun`, o tipo `RogueRun` e as constantes do Calabouço, lidos pelo `GameStateContext` sem puxar o motor. `elementoIds.ts` — lista leve dos ids de elemento usada por `elementoDoOraculo`; idêntica a `DERIVED_ELEMENT_PAIRS` (régua `elementoIds.test.ts`).
**Sincronização 09/11/2026:** `ROGUE_FOE_RAMP` (`{ stepsPerFloor: 1, flat: 2 }` desde S38b, 06/12/2026, recalibrada de 1,75 para 1; era `3,1 / 0`; ~68,5% de incursões completas por simulação): escala do inimigo nas lutas SEGUIDAS do Calabouço (dono 28/10/2026) — +1 "andar de golpes" a cada `stepsPerFloor` passos da incursão; medida por `winrateModos.sim.test.ts`. `over` virou ⚰️ (§239: combate perdido não encerra mais o dia; só lê save antigo) e `RogueRun` ganhou `hp`/`hpAt` (vida da incursão: `hpOf`, recuperação em `rogueDungeon.ts` › `rogueHpNow`). Constantes: `ROGUE_FLOORS` (3), `ROGUE_PER_FLOOR` (5, REGISTRO §457: era 8), `ROGUE_MAX_STEPS` (15), `ROGUE_LATE_FROM` (3), `ROGUE_LEGACY_STEPS` (24, só migra save 3×8 e valora a vitória: cada uma vale 24/15 = 1,6), `ROGUE_SAVE_VERSION` (2; `sanitizeRogueRun` converte o save sem `v` proporcionalmente, uma vez), `ROGUE_FLOOR_BONUS` (3), `ROGUE_MAX_SCORE` (33, espelho de `functions/api/_rankings.js`); `POWER_STEP` 0,096, `VIGOR_STEP` 0,16, `HEAL_SHIELD` 0,15; `PATH_KINDS`/`BONUS_KINDS`, `emptyRun(day)`, `sanitizeRogueRun(raw)`. ⚠️ `ROGUE_COMBAT_EVERY` não existe mais: o combate só ocorre nos 3 chefes. `elementoIds.ts`: `IDS_DOS_CURADOS` (os 63 curados de `ELEMENTOS_CURADOS`: 50 dos lotes 1–3, 6 do lote 4, 4 do lote 5 e 3 promovidos; elementos de 3 e 4 componentes, REGISTRO §232), `IDS_DOS_PARES` e `elementoConhecidoLeve(id)` (o id está na lista fechada: bases + pares + curados), travados por `elementoIds.test.ts`.
**Chamado por:** `src/App.tsx`, `src/contexts/GameStateContext.tsx`, `src/utils/rogueDungeon.ts`, `src/utils/dungeonFight.ts`, `src/utils/nightmares.ts`.

## Buffs do clã (10/11/2026) — substituem a Loja do Clã (REGISTRO §281)

- `src/utils/guildBuffs.ts` — espelho do catálogo/preço/duração dos Buffs, estado lembrado (`rememberClanBuffs`, `clanBuffActive`, `CLAN_BUFFS`), copy EN+PT. Paridade com `functions/api/_buffsCla.js` em `guildBuffs.test.ts`.
- `src/components/guild/GuildBuffs.tsx` — o painel (substitui `GuildLoja`). Efeitos: `evolutionGauge.aplicarBuffClaGauge`, `dungeonBase.heartDropChance`, `hunger.clanRegenBoost`/`regenPoints`; `bitsOrigin.spendBitsIfCovered` (doação do saldo; §373).

## Rodada 5 da beta3 (26/10/2026) — Loja do Clã (ABOLIDA em 10/11/2026) e "Gerar de novo"

- ⚰️ `src/utils/guildLoja.ts` — MORTO (e91c1f8bd, 10/11/2026, #779): a Loja do Clã saiu e os Buffs (`guildBuffs.ts`) a substituem; o arquivo e `functions/api/_lojaCla.js` não existem mais. Era o espelho do catálogo da Loja (REGISTRO §175).
- `src/components/guild/GuildLoja.tsx` — vitrine da Loja dentro do Salão (`GuildSheet`); compra por `buyGuildShopItem` com `opId` por item, nunca manda preço.
- `functions/api/_lojaCla.js` — catálogo do servidor, `comprarNaLoja` (idempotente por `opId`, saldo = bits da Casa − gasto), `normalizarLoja`; ação `guildShopBuy` em `guild.js`.
- `src/utils/spriteRegen.ts` (16/11/2026: o id da operação usa `newUuid` de `utils/uuid`, sem o fallback manual) — regras de cliente do "Gerar de novo" (50 Créditos, 1 por forma por mês, só `paid`), espelho de `functions/api/_spriteRegen.js`. REGISTRO §34b.
- `src/hooks/useRegenAparencia.ts` — gesto de regen: confirmação, `CreditsModal` sem saldo, `opId` por gesto com 1 retry.
- `src/components/perfil/RegenAparencia.tsx` — Laboratório › Perfil: atual ao lado da nova, "Manter a atual"/"Usar a nova".
- `functions/api/_spriteRegen.js` — débito antes da IA e devolução idempotente no `finally` de `generate-sprite.js` (`ent.aiRegen`, `ent.regenOps`); kill-switch `SPRITE_REGEN_DISABLED`.

### `src/utils/mente/mindTutorials.ts` (beta3, tutorial dos jogos do Ateliê da Mente)
**Dono de:** o "visto" do tutorial de primeira vez de cada jogo do Ateliê (Eco do Pet, Trilha do Pet/Zip, Colcha/Patches): `sanitizeMindGameTutorials` (aceita só `true` literal de chave conhecida; lixo vira `{}`) e `markMindGameTutorial` (idempotente). Campo do save: `mindGameTutorials` (`{ eco?, zip?, patches? }`), gravado AO MOSTRAR, com leitura tolerante em `hydrateSave`.
**Sincronização 09/11/2026:** `MindTutorialGame` (`MindGameId | 'patches'`): a Colcha guarda os passos de tutorial dela para o Calabouço legado.
**Chamado por:** `src/contexts/GameStateContext.tsx`, `src/App.tsx`, `src/components/nav/AreaView.tsx`. **Régua:** `src/components/mente/mindTutorial.render.test.tsx`.

### `src/utils/elementLabels.ts`

Rótulos dos 20 elementos base (`BASE_ELEMENT_LABELS_EN`, `elementLabel(id, isPt)`). Módulo leve, sem combate: `arena.ts` re-exporta daqui, e `essences.ts` importa direto — é o que impede o overlay desktop (via `specialItemUse` → `elementPotion` → `essences`) de arrastar o motor da Arena e o `class-system`.

### `src/utils/elementDex.ts`
**Dono de:** o dex de elementos (27/10/2026): o catálogo (20 base + 190 derivados), o id de elemento de um inimigo (`elementIdOfFoe`: composto libera só o composto, nunca as bases), `applyElementsDefeated` (idempotente) e `sanitizeDefeatedElements` (forma segura do campo `defeatedElements`, espelhada no servidor). Começa vazio para todos, sem retroativo. **Chamado por:** `dungeonRewards.ts`, `GameStateContext.tsx`, `Match3Game.tsx`, `ArenaGame.tsx`, `TournamentPage.tsx`, `ElementDex.tsx`. **Régua:** `elementDex.test.ts`, `functions/api/elementDex.parity.test.js`.
**Sincronização 09/11/2026:** `ESSENCE_ELEMENT_IDS` (os 210 do catálogo + os 59 curados `ELEMENTOS_CURADOS`, sem o `neutro`), `isEssenceElement(id)` e `essenceComposition(id)` (bases distintas: base = ele mesmo; par = 2; curado = 3–4; `undefined` sem essência) — 08/11/2026, dono: curados "funcionam iguais aos equivalentes" (têm essência e poção). `ALL_ELEMENT_IDS` segue fixo em 210 (Forja Hex, arte de item, paridade da Loja).
**Biblioteca (01/11/2026):** `ELEMENT_DEX_MAX` passa de 210 para **261** (inclui os curados de `elementosCurados.ts`; **hoje 274**, `ELEMENT_DEX_MAX` no fonte); `LIBRARY_ELEMENT_IDS` (dex + curados) · `isLibraryElement(id)` · `dexIdsOfFoe(foe)` (os ids do dex que vencer este inimigo libera).
(O catálogo da "Dono de" acima, 20 base + 190 derivados = 210, vale até 31/10/2026; a Biblioteca soma os curados e o teto é 261.)

### `src/utils/essenceShop.ts`
**Dono de:** o preço EXIBIDO das essências no Cambista (30/10/2026, REGISTRO §205) — `ESSENCE_PACK_SIZES` (1 e 5), `essenceUnitPrice` (base 1, par 2, 3+ bases 3, pela `elementComposition`), `essencePackPrice` (5 = 10% off arredondado para baixo). Quem cobra é o servidor (`functions/api/_essenceShop.js`, paridade em `essenceShop.parity.test.js`); a chamada é `buyEssence` em `utils/entitlements.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type EssenceBuyLimit = 'ok' | 'cap' | 'credits';` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `function essenceMaxBuy(id: string, credits: number, owned: number, cap: number): { max: number; reason: EssenceBuyLimit }` — função. Quantas essências a pessoa pode comprar AGORA: min(teto de estoque − posse, o que o saldo paga); sem limite por compra.


### `src/utils/recoveryShop.ts`
Espelho do cliente de `functions/api/_recoveryShop.js` (24/11/2026, dono): `RECOVERY_ITEMS` (energia 150 Créditos, teto 5/semana, +5; vida 150 Créditos, teto 1/semana, +1; 150 Créditos = R$ 9,90 no pacote padrão de 150 ≈ os R$ 10,00 pedidos) e `recoveryBlock(kind, { credits, energy, maxEnergy, hp, maxHp })` (`'full'` quando energia/coração já estão no máximo, `'credits'` sem saldo, `null` quando dá para comprar). Só EXIBE e checa "cheio": quem cobra e conta o teto semanal é o servidor. Consumido pela aba "Outros" do Cambista (`CambistaSheet`, `onBuyRecovery`/`recoveryState`) e por `App.handleBuyRecovery` (efeito só depois do `ok`; `buyRecovery` em `src/utils/entitlements.ts`). A cura por Créditos mora SÓ aqui (régua: `x6Updaters.contract.test.ts`).
**Régua:** `functions/api/recoveryShop.parity.test.js`, `src/utils/x6Updaters.contract.test.ts`, `src/components/mercado/MercadoSheets.render.test.tsx`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type RecoveryKind = 'energy' | 'life';` — tipo. EXCHANGER — "Recuperar energia" e "Recuperar vida" (decisão do dono, 24/11/2026).
- `type RecoveryBlock = 'full' | 'credits' | null;` — tipo. Por que o item não pode ser comprado AGORA (o servidor reconfere preço e teto; "cheio" é só do cliente).
### `src/utils/essences.ts`
**Dono de:** as essências dos elementos (28/10/2026, REGISTRO §183): `GameState.essences` (`{elementId: qtd}`, só cresce, só coleta) e `essenceAway` (contador do dia da descida AUTOMÁTICA, teto `ESSENCE_AWAY_DAILY_CAP` = 30/dia; a luta ativa não tem teto). **Exports:** `essenceQtyOfStage` (rookie 1, champion 2, ultimate/mega 3), `essenceQtyOfBoss` (5..9), `essenceDropOfFoe`, `applyEssences`, `applyEssencesAway`, `sanitizeEssences`, `sanitizeEssenceAway`, `essenceName` (EN/PT). Espelhado em `functions/api/_essences.js` e `_dayCounters.js`.
**Sincronização 09/11/2026:** `essenceDropsOfFoe(foe, stage)` — os drops de um inimigo (08/11/2026): a essência do elemento dele E, se o elemento do SPRITE for um curado, a do curado também (mesmo critério de `dexIdsOfFoe`).
**Gasto de essências (30/10/2026, Poção de Elemento):** `ESSENCE_SPENT_MAX_PER_ELEMENT` (1 bilhão) · `sanitizeEssenceSpent(raw)` (`GameState.essenceSpent`: acumulado GASTO por elemento, só cresce; mesma forma de `essences`, teto próprio; espelho em `_essences.js`) · `spendEssences(prev, cost)` (tudo-ou-nada: `null` se qualquer custo passa do saldo; desconta do saldo e soma a `essenceSpent` — o servidor só deixa o saldo baixar pelo aumento de `essenceSpent`).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function essenceOnePerDefeated<T extends { hp: number }>(enemies: readonly T[], dropsOf: (e: T) => readonly EssenceDrop[]): Essen…` — função. D-90 (dono, 08/12/2026): na AVENTURA do Match Tree cada inimigo DERROTADO (hp <= 0) deixa 1 essência, vencendo ou não.
- `const ESSENCE_MAX_KEYS = 290;` — constante. Sanidade: cabe o catálogo inteiro (210 + curados) + 'pesadelo' + 'neutro', com folga (régua em 'focusEssencia.test.ts').

### `src/utils/elementDexMatchups.ts`
**Dono de:** forte contra / fraco contra de um elemento do dex (`elementMatchups`), pelo anel de `arena.ts` e, para derivado, pela base dominante. Separado do `elementDex.ts` para o dex leve não puxar o `arena.ts` para o `App`. **Chamado por:** `ElementDex.tsx`. **Régua:** `elementDex.test.ts`.

### `src/utils/strayFoes.ts`
**Dono de:** onde o Soulmon desgarrado aparece como OPONENTE (27/10/2026): a semente de run da Arena que vira Desgarrado (`isStraySeed`, 12%), os `ARENA_CHOICES` cards com no máximo um (`arenaCardSeeds(draw, n)`, `n` obrigatório desde §370) e o Desgarrado do dia que preenche o Torneio sem par (`strayForTournament`, estável por conta+dia). Determinístico, nunca `Math.random`. **Chamado por:** `DueloSheet.tsx`, `ArenaGame.tsx`, `TournamentPage.tsx`. **Régua:** `strayFoes.test.ts`.
**Sincronização 09/11/2026:** `STRAY_RAMOS` — os ramos evoluídos ULTIMATE/MEGA também podem ser o Desgarrado do Torneio (§221, 04/11/2026; champion fica de fora).

### `src/utils/rewardReveal.ts`
**Dono de:** o cronograma PURO da revelação de recompensa (sem relógio, sem som, sem DOM): `rewardTimeline(steps)` devolve os eventos `pop`/`roll`/`tick`/`land` com o instante de cada um (ícones a cada ~250 ms, escadas a 200 ms, odômetro de 900 ms), `pitchStep` (o "pop" sobe um semitom por ícone, com teto), `odometerDigits` e `reelLoops`. Todo par de eventos sonoros fica FORA da janela de coincidência da R-EX (120 ms). **Chamado por:** `hooks/useRewardReveal.ts`, `components/ui/RewardPop.tsx`. **Régua:** `rewardReveal.test.ts`.

### `src/utils/rewardIcons.ts`
**Dono de:** o resolvedor ÚNICO de ícone e nome das recompensas nas telas de resultado: `rewardItemLabel` (o coração da mochila é o "Item de recuperar vida" / "Healing item"), `rewardItemIconSync`/`useRewardItemIcon` (coração e Glitchtama por `ITEM_ART`; fragmento do Soulsmith sob demanda por `equipArt`), `STAIRS_ICON`, `ENERGY_ICON` e `RECORD_SEAL_ICON` (PROVISÓRIO: o troféu dourado; a arte final `icon-record-seal.png` entra trocando UMA linha de import). **Chamado por:** `games/ResultScreen.tsx`, `DungeonGame.tsx`, `DungeonReturnModal.tsx`. **Régua:** `components/games/ResultScreen.reveal.render.test.tsx`.

### `src/utils/sonsRecompensa.ts`
**Dono de:** a ESPECIFICAÇÃO em dados (lista de parciais `sine`/`triangle`) dos três sons da revelação de recompensa — `playRewardPop`, `playCoinRoll`, `playCoinLand`, categoria `arcade`. `sounds.ts` toca a lista no `AudioContext`; o teste de loudness a renderiza em Node e mede o LUFS-M para calibrar o offset de `loudness.ts`. NÃO OUVIDO (sem escuta humana). **Chamado por:** `utils/sounds.ts`. **Régua:** `sonsRecompensa.loudness.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const SINO_VARIACOES = SINO_NOTAS.length;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `function parciaisSinoDeVento(variacao = 0): Parcial[]` — função; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/bbStage.ts`
**Dono de:** a forma BB, estágio ANTES do rookie (Onboarding Velado, REGISTRO §207): HP máx 1, sem requisito diário, evolui quando `bondLevelFor(totalXP) >= 2`, `bbRefusal` para torneio/duelo/guilda, `sanitizeStageId` e o interruptor `isOnboardingVelado`.

**Delta 17/11/2026 (REGISTRO §472, Início BB):** `isInicioBB`/`setInicioBB` (ligado por padrão; `VITE_INICIO_BB=false` desliga no build) e `bbNoNascimento()` (Início BB OU o interruptor): `initialStageForNewSave` devolve `bb` para TODO save novo; o motor do oráculo monta `creature.bbPrompts` com `bbNoNascimento()`.

### `src/utils/inicioBB.ts`
**Dono de:** o começo novo (Início BB, REGISTRO §472, 17/11/2026): `nasceuBB` (o save tem `bb` em `unlockedEvolutions`, sem campo novo), `evolucaoPaga` (D8 para quem nasceu BB: BB → rookie grátis, rookie → champion pede conta paga; delega a `evolutionPaywalled`), `inicialNaoEvolui` (os 5 iniciais não evoluem, exceto o BB que vira um), `inicialDoBB` (o inicial do grátis, determinístico pela conta) e `elementoDoInicial` (filtra o sorteio do BB do pool), e o marcador POR APARELHO "ainda vai chocar" (`STORAGE_KEYS.BB_NASCIMENTO`: `sanitizeBBNascimento`, `lerBBNascimento`, `gravarBBNascimento`, `limparBBNascimento`, `aguardandoChocar`, `prontoParaChocar`) e `recusaGeracaoBB` (BB personalizado só no nascimento; espelho de `functions/api/_velado.js`, que `generate-sprite.js` aplica com 409 `bb-birth-only`). `identidadeDoBB` (prompts do nascimento ou derivados do rookie; sem nenhum = não gera) e `bbExclusivoPendente` (01/12/2026). **Chamado por:** `App.tsx` (nascimento, pedido do BB depois de o jogo abrir, chocar em tela cheia, botão/convite de evoluir), `components/EvolutionPath.tsx`, `components/SoulmonOnboarding.tsx` (`inicialDoBB`). **Régua:** `inicioBB.test.ts`, `components/ChocarBB.render.test.tsx`, `components/SoulmonOnboarding.inicioBB.render.test.tsx`. `revelacaoPendente` (29/11/2026): conta paga ainda com inicial; a Home mostra Evoluir e abre o ritual.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function elementoDoBB(s: { receptaculo?: { elemento: string }; demoCharacterId?: unknown; soulmonMeta?: { dominantElement?: strin…` — função. O elemento do BB grátis: o do Oráculo no receptáculo (D-27), senão o do inicial, senão o dominante do save.
- `interface BBNascimento` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `function veteranoPrecisaChocar(s: { grants?: Record<string, unknown>; evolutionStage?: unknown }, spriteBB: string | undefined | …` — função. Veterano que voltou ao BB pelo reset geral não tem marcador nem arte do BB: precisa dos dois para chocar.
- `interface IdentidadeBB { imagePrompt: string; imagePromptFallback: string; referencia?: string }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `function aplicarBBGenerico<T extends { bbGenerico?: boolean; goldenGlitchtamaUsadoEm?: number; foodInventory: Record<string, numb…` — função. A pessoa ficou com o bebê genérico (§P5-BB-DEMORA): marca no save (a troca automática não roda mais, em nenhum aparelho) e, se o SERVIDOR concedeu, entrega o Golden Glitchtama.

### `src/utils/bbNascimento.ts`
**Dono de:** quem é o BB no NASCIMENTO (Onboarding Velado D30-D32): `deveGerarBBExclusivo` e `gerarBBExclusivo` — o pagante que JÁ ENTRA pagando gera o BB exclusivo pelo pipeline de sprite (formId `bb`, prompt do estágio bb em `creature.bbPrompts`), com espera `BB_EXCLUSIVO_ESPERA_MS` (12 s) e `null` em falha. Free nunca gera. Desde 01/12/2026 conta paga não cai no pool (o cristal espera; `hooks/useBBExclusivo`). **Chamado por:** `App.tsx` (`obterBBExclusivo`) → `SoulmonOnboarding`. **Régua:** `bbNascimento.test.ts`, `bbNascimento.ligacao.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `async function gerarBBPeloPipeline(prompt: string, promptFallback: string, referencia?: string): Promise<string>` — função. O pipeline de sprite de sempre ('generate-sprite', tetos do servidor), com 'formId: 'bb''.

### `src/utils/evolutionPaywall.ts`
**Dono de:** a regra única do D8: conta grátis evolui BB para rookie de graça; a partir de rookie, evoluir exige conta paga.

### `src/utils/freeRookie.ts`
**Dono de:** `pedirFreeRookie`: POST `/api/free-rookie`, devolve a imagem do rookie grátis por e-mail ou `null` (o chamador usa o inicial pronto). `semRookieGratis(lib)`: na revelação paga, tira a arte grátis do `rookie` do acervo (01/12/2026).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `async function pedirVagaRookie(): Promise<boolean>` — função. Rookie grátis por e-mail (Onboarding Velado D6/D20): POST /api/free-rookie.
- `interface RookieExclusivo { imagePrompt: string; imagePromptFallback: string }` — tipo. O prompt do rookie exclusivo, guardado no save de quem tem vaga: é o que permite desenhar depois (e após reinstalar).
- `function sanitizeRookieExclusivo(raw: unknown): RookieExclusivo | undefined` — função; devolve `{ imagePrompt, imagePromptFallback }` se `imagePrompt` é string de 1 a 8000 caracteres (o fallback vira o próprio prompt se ausente ou inválido); senão `undefined`.

### `src/utils/mercMission.ts`
**Dono de:** a Guilda dos Mercenários do onboarding velado (plano §11): missão do dia (tarefa de UM dia do catálogo próprio `src/data/mercTarefas.ts`, com benefício PT/EN; `tarefaDaMissao` e `renovarMercPendente` trocam a proposta pendente fora da regra, §245), `sanitizeMercMission` e a pergunta de honestidade; campo de save `mercMission`.

### `src/utils/mercMissionSave.ts`
**Dono de:** os tipos de `mercMission` e o `sanitizeMercMission` sem o catálogo de atividades, para a entrada (`GameStateContext`) não puxar o `mercMission.ts` inteiro. Espelho: `functions/api/_mercMission.js`.

### `src/utils/elementosLote1.data.ts`
**Dono de:** o lote 1 dos 50 elementos curados do class-system (30/10/2026). Dados puros `[número, slug, nome, elem1 dominante, elem2, elem3]`; sem arte própria, cai no rookie do elemento dominante.

### `src/utils/elementosLote2.data.ts`
**Dono de:** o lote 2 dos 50 elementos curados, no mesmo formato do lote 1.

### `src/utils/elementosLote3.data.ts`
**Dono de:** o lote 3 dos 50 elementos curados, no mesmo formato do lote 1.

### `src/utils/elementosLote4.data.ts`
**Dono de:** o lote 4 dos elementos curados (nº 262-267: Clareira Sagrada, Alto-Forno, Bênção Feérica, Floresta Ancestral, Colosso Blindado, Corte Feérica) e `CURADOS_PROMOVIDOS_DATA` (Pestilência, Maldição, Cyber, nº 205-207). **Chamado por:** `elementosCurados.ts`, `enemyRoster.ts`, `enemyRosterArt.ts`, `spriteElement.ts`.

### `src/utils/elementosLote5.data.ts`
**Dono de:** o lote 5 dos elementos curados (nº 268-271, P5, 23/11/2026, REGISTRO §500): 4 trios, `[número, id, nome PROVISÓRIO do Soulmon, dominante, comp. 2, comp. 3]`: `fantasma` (morte, vida, tempo), `morto_vivo` (morte, vida, vileza), `sangue` (vida, vileza, água), `furia` (fogo, vigor, vileza). O 1º componente é o dominante (golpes, arte de reserva, vantagem). **Também dono de:** `FORMAS_LOTE5_DATA` (`[arte do rookie, nome do champion, nome do ultimate]`, os 8 nomes aprovados pelo dono em 23/11/2026, REGISTRO §510), lido por `buildFormasLote5` em `enemyRoster.ts` (champion e ultimate, kind `forma`, depois dos 4 rookies, no FIM de tudo). **Chamado por:** `elementosCurados.ts`, `enemyRoster.ts` (`buildLote5`, no FIM do roster para não deslocar o #N do Bestiário), `enemyRosterArt.ts`, `spriteElement.ts`. Espelhos do servidor: `_duel.js`, `_elementoBase.js`, `_essenceShop.js`, `_elementDex.js`. **Régua:** `elementosLote5.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type Lote5Row = readonly [string, string, string, string, string, string];` — tipo. LOTE 5 dos elementos "curados" (23/11/2026, pedido P5): 4 TRIOS novos (fantasma, morto-vivo, sangue, fúria).
- `const COMBINADOS_LOTE5_DATA: ReadonlyArray<Lote5Row> = [` — constante; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/veladoTester.ts`
**Dono de:** `refreshVeladoTester`: pergunta ao servidor se o usuário logado está no teste do Velado e aplica o resultado; nunca lança, falha = desligado.


### `src/utils/elementoCategoria.ts`
**Dono de:** a categoria de um elemento na aba Elementos da Biblioteca (P5/24.3): `elementoCategoria(id)` = base (20) · ii (pares) · iii (curados de 3) · iv (curados de 4) · special (só o `neutro`; não existe elemento Nightmare no dex), `ELEMENTO_CATEGORIAS`, `ELEMENTO_CATEGORIA_ROTULO` (PT/EN). **Chamado por:** `ElementDex.tsx`. **Régua:** `ElementDex.drive.render.test.tsx`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type ElementoCategoria = 'base' | 'ii' | 'iii' | 'iv' | 'special';` — tipo. CATEGORIAS DA ABA ELEMENTOS (P5/24.3): Base (20), Comb II (pares), Comb III (curados de 3), Comb IV (curados de 4) e Special (o neutro do corvo).

### `src/utils/elementosCurados.ts`
**Dono de:** os 63 elementos curados (205–207 promovidos, 212–271, lotes 1–5) + `neutro` no dex da BIBLIOTECA (01/11/2026): ids, componentes e nome exibido. Fora de `ALL_ELEMENT_IDS` (Loja/Poção não mudam). **Chamado por:** `elementDex.ts` (`LIBRARY_ELEMENT_IDS`, `dexIdsOfFoe`), `ElementDex.tsx`. **Régua:** `elementosCurados.test.ts`.
**Sincronização 09/11/2026:** os curados passaram de 50 para 59 (os 50 dos lotes 1–3, os 6 do lote 4 de `elementosLote4.data.ts` — planta, industrial e fada — e os 3 trios promovidos 205–207: Pestilência, Maldição, Cyber; 05/11/2026, emenda ao §232). Os promovidos não geram roster (já existem). Nomes novos de cenário/elemento: `clareira`, `alto_forno`, `bencao_feerica`, `floresta_ancestral`, `colosso_blindado`, `corte_feerica`, `pestilencia`, `maldicao`, `cyber`.
**Sincronização 23/11/2026 (P5, §500):** de 59 para 63, com os 4 trios do lote 5 (`fantasma`, `morto_vivo`, `sangue`, `furia`; ver `elementosLote5.data.ts`). `ELEMENT_DEX_MAX` 270 para 274 (cliente e servidor).

### `src/utils/libraryNew.ts`
**Dono de:** o aviso de entrada nova na Biblioteca (01/11/2026): `GameState.libraryAck = {b,e,s}` (tamanhos de bestiary/defeatedElements/strayPlayersSeen na última abertura), o que é NEW (`libraryNewKeys`/`libraryNewCount`), a abertura que grava o visto (`ackLibrary`) e o texto exato do aviso. Save antigo nasce sem NEW retroativo. **Chamado por:** `App.tsx`, `LibraryPage.tsx`, `GameStateContext.tsx`. **Régua:** `libraryNew.test.ts`, `LibraryNewBadge.render.test.tsx`.

### `src/utils/strayPlayers.ts`
**Dono de:** o lado cliente dos desgarrados de JOGADORES (REGISTRO §213): forma do pool de `community?action=strays` e o registro do que a pessoa viu (`GameState.strayPlayersSeen`, só cresce). Nos encontros: `strayPlayerEncounter.ts`. **Chamado por:** `strayPlayerEncounter.ts`, `App.tsx`, `GameStateContext.tsx`. **Régua:** `strayPlayers.test.ts`.

### `src/utils/strayPlayerEncounter.ts`
**Dono de:** o desgarrado de JOGADOR nos encontros (REGISTRO §213 emenda): chance determinística de 1/40 por chave de encontro (`strayPlayerForEncounter`), o pool da sessão (`loadStrayPool`), o hook `useStrayPlayerEncounters` (arte/rótulo por cima do inimigo) e o receptor do "visto" registrado pelo App. Nunca no Torneio. **Chamado por:** `DungeonGame.tsx`, `RogueFight.tsx`, `Match3Game.tsx`, `ArenaGame.tsx`, `App.tsx`. **Régua:** `strayPlayerEncounter.test.ts`.

### `src/utils/hexsmith.ts`
**Dono de:** as regras da Hexsmith (Forja). Cinco slots (`HEX_SLOTS`: coroa = família do especial, amuleto = elemento do especial, garra = elemento do básico, couraça = elemento de defesa, luvas = tipo do ataque básico, só visual); ids `slot:valor` (`parseHexItem`, `hexValuesOf`); custo `hexCost`/`HEX_COSTS` (poções do próprio elemento ou fragmentos + Bits GANHOS); `hexForgeRefusal`/`forgeHexItem`/`equipHexItem`/`unequipHexSlot` (posse só cresce, um por slot); `applyServerHexForge` (aplica no estado local a forja que o servidor confirmou, §216: a tela forja por `cloudSave.ts` › `cloudHexForge`, nunca localmente); `sanitizeHexsmith`; e a leitura para o combate: `hexOverrides`, `hexFamily`, `hexArenaElements` (base dominante), `hexIdentity` (visual). Espelho: `functions/api/_hexsmith.js` (`hexsmith.parity.test.js`). Desde 30/11/2026 há o 6º slot `especial` (visual do golpe especial, `HexOverrides.specialStrike`; `comGolpeEspecial` em `fighterIdentity.ts`).
**Exports:** tipos `HexSlot` (`coroa`/`amuleto`/`garra`/`couraca`/`luvas`), `HexStrike` (`magic`/`ranged-slash`/`melee-slash`/`melee-smash`; legado `ranged`/`melee` migra por `migrateHexId`), `HexCost`, `HexsmithState` (`owned`, `equipped`), `HexForgeState`, `HexRefusal` (`invalid`/`owned`/`potions`/`bits`/`fragments`), `HexOverrides` · constantes `HEX_SLOTS`, `HEX_ELEMENT_SLOTS` (amuleto, garra, couraça), `HEX_STRIKES`, `HEX_COSTS` (elemento: 1 poção + 12 fragmentos + 1500 Bits; coroa: 2000 Bits + 20 fragmentos; luvas: 500 Bits + 5 fragmentos — números PADRÃO, o dono ajusta), `EMPTY_HEXSMITH`, `HEX_MAX_OWNED` (840 hoje: 3×273 + 7 + 3 efeitos de coroa + 3 famílias só-de-coroa + 2×4 golpes) · `hexItemId`, `parseHexItem`, `isHexItem`, `hexValuesOf`, `hexCost`, `migrateHexId`, `strikeParts`, `sanitizeHexsmith`, `hexForgeRefusal` (a ordem é a da tela: poções, fragmentos, Bits), `forgeHexItem` (recusa = o MESMO objeto), `applyServerHexForge(prev, id, paid)`, `equipHexItem`, `unequipHexSlot`, `hexOverrides`, `hexFamily`, `hexArenaElements`, `hexIdentity`. Estado persistido: `GameState.hexsmith = { owned, equipped }`. O Bit que veio de Crédito não paga (`bitsOrigin.ts › earnedBits`). Não dá % de atributo (teto de 5% de `combate/bonus.ts` intocado). Módulo puro.
**Chamado por:** `src/contexts/GameStateContext.tsx`, `src/hooks/useHexOverrides.ts`, `src/components/hex/HexsmithSheet.tsx`, `src/components/hex/HexSlotGlyph.tsx`, `src/components/ArenaGame.tsx`, `src/components/DungeonGame.tsx`, `src/components/RogueFight.tsx`, `src/components/NightmareBattle.tsx`, `src/components/TournamentPage.tsx`, `src/components/guild/GroveRaidFight.tsx`, `src/components/GuideModal.tsx`, `src/utils/hexsmithCopy.ts`, `src/assets/soulmon/hex/index.ts`.
**Atualização 13/11/2026 (REGISTRO §325):** `hexIdentity` FIXA o acabamento do básico (`impacto`, Magia/corte) que a identidade tinha sem itens: só as Luvas trocam o tipo do ataque; Coroa/Amuleto/Garra trocam família/elemento e mais nada (antes a troca mudava a `chaveDaIdentidade` e, com ela, o sorteio estável). Régua: `src/utils/hexsmith.tipoAtaque.test.ts`.
**Régua:** `src/utils/hexsmith.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `interface IngredienteOrdenavel { tipo: 'pocao' | 'fragmento' | 'bits'; elemento?: string }` — tipo. ORDEM DOS INGREDIENTES (dono, 24/11/2026): o que tem o ELEMENTO relevante ao que se está fazendo sobe ao TOPO da lista.
- `function ingredienteRelevante(ing: IngredienteOrdenavel, relevantes: ReadonlySet<string>): boolean` — função. O ingrediente é prioritário? Só poção/fragmento COM elemento, e esse elemento está entre os relevantes.
- `function ordenarPorRelevancia<T>(itens: readonly T[], relevante: (item: T) => boolean): T[]` — função. Partição estável: os itens para os quais 'relevante' é verdadeiro vêm primeiro; a ordem relativa de cada grupo não muda.

### `src/utils/hexsmithCopy.ts`
**Dono de:** os textos EN/PT-BR da tela da Hexsmith (`components/hex/HexsmithSheet.tsx`): rótulos dos slots, código hex e motivos de recusa em tom de convite.
**Exports:** `tx(par, isPt)` · `HEX_SLOT_COPY` (nome, porta, efeito e linha de cada slot) · `hexName(value, isPt)` (`HEX de X` / `X HEX`) · `HEX_FAMILY_COPY` · `HEX_STRIKE_COPY` · `hexRefusalText(r, isPt, el?)` (o motivo que desabilita "Forjar", em tom de convite: onde se consegue o que falta) · `HEX_UI` (rótulos da tela, incluindo as mensagens de forja offline/falha/sem saldo — "nada foi cobrado"). Regras e números vêm de `hexsmith.ts`; nada de literal de regra aqui.
**Chamado por:** `src/components/hex/HexsmithSheet.tsx`.

### `src/utils/soulProfile/ficha/especialNome.ts`
**Dono de:** aplicar o nome do especial escolhido pelo jogador POR CIMA da ficha, em leitura (REGISTRO §222): o cache `soulmonSkills` do save não é reescrito; sem nome, devolve a própria ficha.
**Exports:** `comNomeDoEspecial(skills, nome)`.
**Chamado por:** `src/App.tsx` (as telas de luta e o Perfil recebem a ficha já com o nome).

### `src/utils/widgetEvents.ts`
**Dono de:** a DRENAGEM da fila do check do widget grande da Home (decisão do dono, 18/11/2026): o widget só marca e grava um evento nativo (`WidgetEventQueue.kt`); o app aplica cada `task_done` ao abrir ou voltar ao primeiro plano, pela regra do toque na Home (`applyTaskCompletion`, `taskCompletionPay.ts`).
**Exports:**
- `WidgetEvent` (tipo) — `{eid, kind, ref, dayKey?, ts?}` como vem do nativo. `task_done` paga por `applyTaskCompletion`; `habit_done` (adendo ao §478) por `applyHabitCompletion`, só se `dayKey` = hoje (`localIsoDay`), hábito existe e não tem etapas; outro `kind` é descartado (vai no ack sem aplicar).
- `function sanitizeWidgetEvents(raw)` — filtra o que veio do plugin (eid em forma de UUID, `ref` até 200).
- `function sanitizeApplied(raw)` · `WIDGET_APPLIED_CAP` (200) — o registro de `eid` já aplicados neste aparelho (`STORAGE_KEYS.WIDGET_EVENTS_APPLIED`).
- `function applyWidgetEvents(state, events, applied, now)` — aplica em ordem de `ts`; devolve `handled` (tudo que vai no `ack`), `applied` (registro novo) e `paid` (o que pagou, para o feedback). Sem nada a pagar, a MESMA referência. Pura (updater).
**Chamado por:** `src/App.tsx` (`drenarWidget`: 2,5 s depois do boot e 0,8 s depois de voltar ao primeiro plano; o `ack` só no efeito seguinte, depois de o provider gravar o save local).
**Régua:** `src/plugins/widgetHomeFila.contract.test.ts` (paga igual ao toque, uma vez; reaplicar = no-op com e sem registro; já concluída/sumiu = ignora; APK sem o comando; fontes).
**Avisos do arquivo:**
- ⚠️ O widget NUNCA dá comida, XP nem Bits. A copy do widget não promete ganho na hora.
- ⚠️ Nada de `pop`: `peek` → aplicar → gravar → `ack`. Reabrir no meio = reaplicar, e reaplicar é no-op.
**Sync 09/12/2026 (`3990a1eb3`):** `WidgetDrainResult<S>` (tipo) — o retorno de `applyWidgetEvents`: `state`, `handled`, `applied`, `paid`; `localIsoDay(d)` (dia local `AAAA-MM-DD`) é exportado.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function sanitizeWidgetEvents(raw: unknown): WidgetEvent[]` — função. Filtra o que veio do nativo: só objetos com 'eid' e 'ref' em forma de id.
- `function sanitizeApplied(raw: unknown): string[]` — função. Lista de 'eid' aplicados lida do localStorage (qualquer lixo vira lista vazia).

### `src/utils/widgetFrames.ts`

**Dono de:** as molduras do widget V-Pet por elemento base: catálogo, posse (evolução ou compra real) e moldura equipada.
**Exports:**
- `WIDGET_FRAME_ELEMENTS` (os 20 elementos base, `BASE_ELEMENT_IDS`) · `BETA_WIDGET_FRAME_ID = 'beta_tester'` (posse só do entitlement; espelho `_betaTester.js`) · `WIDGET_SKIN_NAMES` (skins de concessão: `beta_tester`, `ea_dezembro`, com nome PT/EN) · `WIDGET_FRAME_PRODUCT_PREFIX = 'moldura_'`.
- `isWidgetFrameId(id)` · `widgetFrameProductId(element)` (`moldura_<elemento>`) · `widgetFrameDrawableName(element)` (`moldura_vpet_<elemento>`).
- `sanitizeOwnedWidgetFrames(raw)` (só ids do catálogo, sem repetir; lixo vira `[]`) · `sanitizeSelectedWidgetFrame(raw)` (id ou `null`) · `widgetFrameElementOfPet(state)` (elemento base do pet, `undefined` se neutro).
- `grantFrameOnEvolution(state)` — a moldura do elemento do pet entra na posse só para quem já evoluiu (`unlockedEvolutions` > 1); mesma referência quando nada a somar.
- `injetarMoldurasWidgetGratis(molduras)` — entra no catálogo as molduras `free` do manifesto remoto (id, nome, prévia = o PNG remoto); idempotente.
- `effectiveOwnedFrames(saveOwned, paid)` — a UNIÃO save (evolução) + compradas (servidor) + grátis remotas; tira `beta_tester` do save. `resolveWidgetFrame(selected, owned)` — o id escolhido se ainda possuído, senão `''` (casco padrão).
- `WidgetFrameStatus` · `WidgetFrameRow` · `widgetFrameRows(owned, selected, language)` (linhas do seletor; skin de concessão só aparece para quem a tem) · `widgetFrameUnlockHint(element, language)`.
- Espelho das compradas (fora do save): `getPaidWidgetFrames()` · `setPaidWidgetFramesFromEntitlement(ent)` (`null` mantém o último) · `clearPaidWidgetFrames()` (logout) · `usePaidWidgetFrames()` (hook, `useSyncExternalStore`).
- Prévia: `WIDGET_FRAME_DEFAULT_PREVIEW = 'padrao'` · `WIDGET_FRAME_LCD` (abertura LCD em fração do casco 576x384) · `widgetFramePreview(element)` (`undefined` = sem arquivo) · `WidgetFramePickerData` (o que `WidgetFramePicker` recebe do App).

**Chamado por:** `src/components/WidgetFramePicker.tsx`, `src/contexts/GameStateContext.tsx`.

### `src/utils/elementoCombinado.ts`

Dono da regra do elemento combinado por estágio (§232): tabela de chances, sorte fixa, escolha contendo a base nº 1, registro imutável e prompt das formas novas. **Régua:** `elementoCombinado.test.ts` e `elementoCombinado.balanco.test.ts` (±3pp por modo, com prova vermelha).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const ELEMENTOS_PUROS_LOTE5: ReadonlySet<string> = new Set(['fantasma', 'morto_vivo', 'sangue', 'furia']);` — constante. Elementos PUROS do lote 5 (dono, 23/11/2026): o descritor é só o tema do próprio elemento; NUNCA se completa com a forma curta dos componentes (folha, gema, coroa de osso...).
- `const PROMPT_ROOT_EXTRA: Readonly<Record<string, string>> =` — constante. Extra SÓ do Rookie (root) de um elemento (dono, 23/11/2026): o Hemolisk (sangue) nasce como um Tarrasque bebê.
- `const ehElementoDeTempo = (id: string): boolean => id !== 'fantasma' && (essenceComposition(id) ?? []).includes('tempo');` — função. O FANTASMA (morte+vida+tempo) leva 'tempo' só como componente: não é elemento de tempo para o motivo de ampulheta/relógio (dono, 23/11/2026, REGISTRO §507).

### `src/utils/elementoDescritoresStore.ts`

Ponteiro minúsculo da tabela de descritores de elemento (`elementoDescritores.data.ts`, ~50 KB) e do `_chromaHue.js`, que vivem atrás de `import()` fora do chunk de entrada (REGISTRO §497). `carregarDescritoresElemento()` (idempotente) é disparada no boot pelo `App`; a geração de sprite só liga com a tabela carregada. Nos testes o `setupFiles` (`vitest.setup.descritores.ts`) já a registra. **Régua:** `elementoCombinado.test.ts`, `elementoDescritores.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `interface ChromaHue { escolherChaveDeMatiz: (corpo: string) => { key: 'green' | 'magenta' | 'blue' }; semChaveSegura: (corpo: str…` — tipo. A escolha de matiz do fundo chroma ('functions/api/_chromaHue.js', ~2,4 KB) viaja no mesmo chunk lazy: só o prompt de sprite a usa.
- `const descritorDoElemento = (id: string): DescritorElemento | undefined => tabela[id];` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `const chromaHueCarregado = (): ChromaHue | undefined => chromaHue;` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `const descritoresCarregados = (): boolean => Object.keys(tabela).length > 0;` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `function registrarDescritoresElemento(t: Readonly<Record<string, DescritorElemento>>, chroma?: ChromaHue): void` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `function aoCarregarDescritores(f: () => void): () => void` — função. Avisa quando a tabela chegar (o 'useMemo' do App recalcula os prompts).

### `src/utils/elementoJornada.ts`

Forma leve do registro `GameState.elementoJornada`, lida por `petElementOf`. Espelho: `functions/api/_elementoJornada.js`.

### `src/utils/restaurant.ts`
**Dono de:** a regra do Restaurante do Mercado (05/11/2026, `docs/RESTAURANTE.md`) — `DISHES` (12 pratos), `chefsOn`/`menuOn`/`playerWeekday` (seg/qua/sex Snapjaw, ter/qui/sáb Caldo, domingo os dois), `cookRefusal`/`applyCook` (debita comidas, extra e Bits, enche a fome por `eat`, energia por `setEnergy` ou buff de 24 h), `DISHES_PER_DAY`. Régua: `restaurant.test.ts`.

### `src/utils/restaurantState.ts`
**Dono de:** o estado leve do Restaurante no save (`RestaurantState`, `sanitizeRestaurant`, `MEAL_BUFF_VALUE_CAP`, `activeMealBuff`, `mealAttrBonus` — o buff de combate entra pelo `combinedAttrBonus`). Lido pelo `GameStateContext` e pelo `useTalentBonus`.

### `src/utils/restaurantCopy.ts`
**Dono de:** os textos do Restaurante (EN + PT): `CHEF_VOICE`, `SUNDAY_LINE`, `effectText`, `refusalText`, `COMBAT_NOTE`. Só texto.

### `src/utils/mensageiro.ts`

Crédito idempotente das cartas do Mensageiro no save (`mailClaimed`), estado da caixa de cartas (nova, item pendente, lidas apagáveis, recuperação do que o servidor já entregou), totais do pop-up e o aviso do Papus. `MailKind` inclui `guild-invite` (§358) e `isGuildInvite` (carta com `guildCode`). Decisão: REGISTRO §241, §246, §288 e §358. **Régua:** `src/utils/mensageiro.test.ts`.
Crédito idempotente das cartas do Mensageiro no save (`mailClaimed`), separação entre carta nova e carta só a confirmar, e a fala do Papus. Decisão: REGISTRO §241. **Régua:** `src/utils/mensageiro.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const isGuildWar = (m: MailItem): boolean => m.kind === 'guild-war';` — função. Carta de guerra de clã (22/11/2026): "Batalha encontrada", com o botão Assistir (reproduz pela semente gravada).
- `interface MailGrant { mid: string; titlePt?: string; titleEn?: string; bits: number; emblems: number; sparks?: number; credits?: …` — tipo. O que o servidor entregou num resgate: só o prêmio e o título.
- `interface MailState { foodInventory?: Record<string, number>; gamePoints?: number; emblems?: number; mailClaimed?: string[]; owne…` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `const hasPendingReward = (m: MailItem): boolean => (m.bits > 0 || m.emblems > 0 || (m.sparks ?? 0) > 0 || (m.credits ?? 0) > 0 ||…` — função. Tem item a resgatar.
- `function rewardText(r: { bits: number; emblems: number; sparks?: number; credits?: number; item?: string; items?: readonly string…` — função. Ex.: "6 de Honra e 10 Bits".
- `function sumGrants(list: readonly { bits: number; emblems: number; sparks?: number; credits?: number; item?: string; avatarFrame?…` — função. O total do pop-up do "Resgatar tudo".

### `src/utils/focusJourney.ts`

Regra pura da jornada do foco: baús pela seed, relógio sem pausas, loot por chave, tetos diários e a espinha da trilha. Decisão: REGISTRO §247. **Régua:** `focusJourney.test.ts`, `focusJourney.parity.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const JOURNEY_SESSION_ESSENCES_CAP = 8;` — constante. Essência por sessão (dono, 29/11/2026): cada jornada dá até 8.
- `const JOURNEY_SESSION_ITEMS_CAP = { p25: 6, p50: 10 } as const;` — constante. Teto de itens por sessão (dono, 22/11/2026): 1 item por baú, então = nº de baús.
- `const ESSENCE_BY_ELEMENTS: Record<1 | 2 | 3 | 4, { common: number; special: number }> =` — constante. Essência por nº de elementos do cenário (1..4): chance no baú comum e qty no baú especial de essência (dono, 22/11/2026).
- `const ENV_ELEMENTS: Record<FocusEnvironmentId, readonly string[]> =` — constante. Elementos de cada cenário (ids de 'CLASS_ELEMENT_ORDER'): os 20 base, cada um em UM cenário só (dono aprovou, 23/11/2026).
- `const ESSENCE_SECOND_CHANCE = 0.6;` — constante. Chance da 2ª essência extra de cada baú da trilha.
- `const ESSENCE_SIZE_ODDS: readonly number[] = [0.6, 0.25, 0.1, 0.05];` — constante. Essência com 1, 2, 3 ou 4 elementos (dono, 29/11/2026, spec 15.5).
- `function essenceCombos(base: string): string[][]` — função. As essências que contêm o elemento 'base', por nº de elementos (índice 0 = só ele).
- `function pickEssence(env: FocusEnvironmentId, rng: () => number): string` — função. Sorteia a essência do cenário: um elemento do cenário (uniforme), o tamanho e a combinação.
- `const journeyItemsCapReached = (ledger: Pick<JourneyLedger, 'items'> | null | undefined): boolean => !!ledger && ledger.items >= …` — função. O teto diário de itens já foi usado? Daí em diante os baús abrem vazios ('capLoot' corta em silêncio): a UI avisa em vez de mostrar baú vazio.
- `function floorLoot(seed: number, k: number): JourneyItem[]` — função. PISO do baú (dono, 02/12/2026): baú/conclusão NUNCA vem vazio.
- `const JOURNEY_ITEMS_DAILY_CAP = 28;` — constante. Tetos diários (D-6, dono 08/11/2026).
- `const JOURNEY_ESSENCES_DAILY_CAP = 24;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `function chestLoot(seed: number, chest: JourneyChest, keys: readonly string[], env: FocusEnvironmentId, elems = ENV_ELEMENTS[env]…` — função. O que um baú dá. Especial sem a chave dá o comum (D-2).
- `function capLoot(ledger: JourneyLedger, claimId: string, items: readonly JourneyItem[], /** Essência que ESTA jornada já recebeu.…` — função. Aplica os tetos do dia: corta o que passa e devolve o que entrou + o razão novo.

### `src/utils/focusBoard.ts` · `src/utils/focusJourneyApi.ts`
**Sincronização 09/11/2026:** cliente de `/api/focus-journey` (§247; o servidor é o relógio e o caixa). Tipos `ActiveJourney` (`sid`, `seed`, `mode`, `env`, `keys`, `day`, `startAt`, `pausedMs`, `pausedAt`, `pauses`) e `JourneyResponse` (`active`, `ledger`, `grants`, `previous` = recibos do dia anterior no GET, `dungeonKeyDay`, `now`, `error`); `journeyState(saveId, day)`, `journeyStart(saveId, { mode, env, keys, day })`, `journeyAction(saveId, 'pause' | 'resume' | 'claim' | 'end')`. Chamado por `components/play/FocusBoard.tsx` e `components/play/JourneyScreen.tsx`.

O quadro da Oficina: critério de cada chave (`keyEarned`), chaves da sessão no aparelho e o crédito idempotente dos recibos da jornada no save (`applyJourneyGrants`, campo `journeyCredited`; os achados da SESSÃO somam por recibo em `focusSession.collectGrants`); e o cliente de `/api/focus-journey`. Decisão: REGISTRO §247. **Régua:** `focusBoard.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4, `focusBoard.ts`; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `interface JourneyCreditedDay { day: string; ids: string[] }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `const keyReceiptId = (k: JourneyKeyId): string => 'key:${k}';` — função. Recibo do dia para a chave dada de graça no compromisso (sapo/grilo); fica no MESMO registro 'journeyCredited'.
- `function keysCreditedOn(c: JourneyCredited | undefined, day: string): JourneyKeyId[]` — função. Chaves já creditadas pelo compromisso no dia 'day' (o dia mais novo ou o anterior a ele).
- `interface JourneyCredited extends JourneyCreditedDay { older?: JourneyCreditedDay }` — tipo. O dia mais novo já creditado e o anterior a ele: um recibo de ontem que chega depois do de hoje ainda é reconhecido.
- `function sanitizeJourneyCredited(raw: unknown): JourneyCredited | undefined` — função. Lixo → 'undefined'.

### `src/utils/treinoTickets.ts` (10/11/2026 — REGISTRO §280)

Tickets do Treino (aba Sparring do Torneio): 20 partidas COM Honra grátis por dia do jogador (`TREINO_TICKET_MATCHES`) e ticket extra de 30 Bits (`TREINO_EXTRA_TICKET_BITS`) = +20 sem Honra, máx. 3/dia (`TREINO_EXTRA_TICKETS_MAX`). O contador mora no servidor; aqui ficam as constantes espelhadas, `sanitizeTreinoTickets`, `treinoBuyRefusal` (`max-extras`/`no-bits`) e `chargeTreinoTicket` (cobra do saldo, o pago primeiro, reconfere sobre o `prev`). Chamado por `App.tsx` e `TournamentPage`. Régua: `treinoTickets.test.ts` e `community.treino.tickets.test.js`.

### `src/utils/funTickets.ts` (09/11/2026 — REGISTRO §270)

Tickets dos minijogos do Salão (substituem a sessão de `funSession.ts`). Funções PURAS: `buyFunTickets` (1 energia → lote de 3; só com ≤2 vivos; teto 5), `startFunRound` (gasta 1 ticket do lote que vence antes), `funTicketStatus`, `ticketCount`, `nextExpiryMs`, `sanitizeFunTickets`. Validade 24 h por lote. Espelho no servidor: `functions/api/_funTickets.js` (paridade em `funTickets.parity.test.js`). Chamado por `App.tsx` e `AreaView.tsx`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const FUN_TICKETS_ATIVAS = false;` — constante. S46 (dono, 06/12/2026): cada rodada de minijogo gasta 1 ENERGIA direto e o sistema de tickets fica OCULTO (não apagado).
- `const FUN_ROUND_ENERGY_COST = 1;` — constante. Custo em energia de UMA rodada no modo energia.

### `src/utils/modalLayer.ts` (09/11/2026)

Modal sempre acima do voltar da página. `syncModalFlag` liga/desliga `body[data-modal-open]` conforme exista `aria-modal`/`role=dialog` visível no DOM; `watchModalLayer` (montado no `App`) observa o DOM com um `MutationObserver` e chama o sync por frame. O CSS (`index.css`) esmaece e desativa os `.sm2-area-back` da PÁGINA enquanto o flag existe; o voltar dentro do próprio modal fica de fora. `Z_ABOVE_BACK` (60) é o piso de z-index dos overlays (o voltar é 45). Régua: `modalLayer.test.ts`.

### `src/utils/usageTime.ts` (09/11/2026 — docs/PLANO-METRICAS.md)

Tempo de uso por tela/feature/minigame, agregado e sem ID por pessoa: `setActive(kind, name)` acumula segundos do dia no aparelho (pausa em segundo plano), `flushUsageDays` manda um `time_spent` por par com a FAIXA do total quando o dia fecha, `trackMinigame` emite `minigame_start`/`minigame_end`, `installUsageTime` liga a pausa e a sessão (`session_end`). Opt-out apaga o acumulado (`K_USAGE`). Registros de nomes espelhados em `functions/api/_usageRegistry.js`.

### `src/utils/appUpdate.ts`

Decisao pura do modal de atualizacao (11/11/2026): `decideUpdate(installed, cfg)` -> `'block'` (< minVersionCode) | `'suggest'` (< recommendedVersionCode) | `'none'`; `parseAppConfig`, `parseInstalledBuild`. Dado ausente/invalido = `'none'` (fail-open). Regua: `appUpdate.test.ts`.

### `src/utils/playReview.ts`

Pedido de avaliacao na Play a cada evolucao (09/11/2026): `parsePlayReview`, `shouldAskReview` (so evolucao para cima, nunca depois de aceitar), `markAsked`, `markAccepted`, `storeUrl`. Estado em `STORAGE_KEYS.PLAY_REVIEW`.

### `src/utils/glitchtamaTeste.ts`

EXCECAO DE TESTE temporaria (10/11/2026): flag `GLITCHTAMA_TESTE_ON`; o Desfeito vende 1 por 1 Bit (3 compras/dia, `glitchtamaBuy` no save). Funcoes: `buyGlitchtama`, `glitchtamaBuyRefusal`, `glitchtamaBuysLeft`, `sanitizeGlitchtamaBuy`.

### `src/utils/glitchtamaBuff.ts` (10/11/2026 — REGISTRO §276)

Buff semanal do 🌀 Glitchtama, funções PURAS: janela de 7 dias a partir de `glitchtamaUsadoEm` (`glitchtamaBuffAtivo`, `glitchtamaExpiraEm`, `glitchtamaDiasRestantes`; relógio que volta continua dentro da janela), saneamento do save (`sanitizeGlitchtamaUsadoEm`, `sanitizeGlitchtamaCarry`) e `aplicarBuffGlitchtama` (+10% sobre o ganho, fração no carry). Usado por `specialItemUse.ts` (recusa `weekly-cap`), `dailyReset.ts` (único ponto onde o +10% entra), `GameStateContext.tsx` (hidratação) e `App.tsx`/`EvolutionPath.tsx` (UI). Espelho no servidor: `functions/api/_glitchtama.js`.

### `src/utils/materialGuide.ts` (10/11/2026 — REGISTRO §272)

O guia da aba Materiais da Mochila: para cada material de prédio, ONDE conseguir (missão diária do prédio + expedições do Foco) e PARA QUE SERVE (peças do Soulsmith como material principal/apoio, via `FORGE_PIECES`; pratos do Restaurante, via `DISHES`), tudo derivado do código. Também define os 3 recursos extras que não moram em `buildingQuests` — Fragmento do Soulsmith (`equipment.fragments`), Fragmento de Boss (`bossShards`) e Essências (`essences`) — com fonte e uso. `usoAinda` diz, sem inventar, quando um material não tem uso hoje. Só a Mochila (lazy) o importa.

**Atualização 12/11/2026 (REGISTRO §308):** formato ENXUTO — `sources` é só a lista de lugares ("Encontrado em Caderno, Expedições do Foco" / "Found at …") e `uses` só os lugares de uso via `usePlacesOfMaterial` ("Usar em Soulsmith, Restaurante" / "Use …"); a Mochila põe os rótulos em negrito. As Essências saíram de `EXTRA_MATERIALS` (e `Mochila` não recebe mais `extras.essences`): moram só no Laboratório › Arquivo (`EssencesSection`).

### `src/utils/formaEquip.ts` (10/11/2026)

Redutores puros do modal de formas, usados pelo `App` e pelo teste de tela: `equiparFormaAltEstado` (equipar uma forma do estágio; a escolha explícita do jogador vale sempre) e `trocarFormaEstado` (troca lateral + elemento equipado da forma de destino numa transição só, via `trocarFormaCompleta`). Régua: `EvolutionPath.equiparForma.render.test.tsx`.

### `src/utils/elementoTextos.data.ts` (23/11/2026, P5)
**Dono de:** os textos dos 20 elementos BASE no modal do dex (descrição do elemento + parágrafo conceitual), em PT e EN, aprovados pelo dono em 23/11/2026 (`docs/TEXTOS-ELEMENTOS-ARCANOS-FINAL.md`). `TEXTOS_ELEMENTO_BASE` (id → `{pt, en}`) e `textoDoElementoBase(id, isPt)`. O arcano de cada texto é metadado só do doc e não aparece no app. Combinados, curados, neutro e os 4 do lote 5 não têm texto próprio (`undefined`). Só `ElementDex` importa (fora da entrada). Régua: `src/components/ElementDex.textos.render.test.tsx`.

### `src/utils/elementoDescritores.data.ts` (10/11/2026)

Tabela GERADA de descritores visuais por elemento (`forma` + `paleta`, em inglês), derivada dos prompts-fonte dos assets: os 20 elementos base de `docs/ASSETS-A-GERAR.md` (motivo da moldura + paleta) e combinados do `registro.jsonl` (FX por elemento). Elemento sem prompt-fonte não está na tabela (o prompt leva só o nome). Lida por `pistasVisuaisDoElemento` (`elementoCombinado.ts`); o verde é permitido e o fundo chroma troca para magenta (`escolherChroma`). Régua: `elementoDescritores.test.ts`.

### `src/utils/feiraLoja.ts`
**Dono de:** o lado CLIENTE da Feira de verdade: tipos, `sanitizeFeiraLoja`, `feiraLojaAbre`, `feiraLojaShownKey`, compra local ao preço da oferta (`applyFeiraLojaBuy`) e entrega da Hexsmith (`applyServerFeiraHex`).
**Chamado por:** `utils/community.ts`, `App.tsx`, `components/guild/FeiraLojaSheet.tsx`.

### `src/utils/hexsmithRename.ts` (11/11/2026, §287)

**Dono de:** a parte pura de RENOMEAR na Hexsmith. **Exports:** `HEX_RENAME_COST` (200 Bits), `HEX_RENAME_MAX` (20), `hexRenameClean`, `hexRenameRefusal` (`empty`/`invalid`/`same`/`bits`), `applyServerHexRename` (aplica o que o servidor confirmou; nunca saldo negativo). **Chamado por:** `components/hex/HexsmithSheet.tsx`, `HexRenameModal.tsx`. **Server:** `cloudHexRename` em `cloudSave.ts` → `POST /api/save?action=hexRename`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const HEX_PET_RENAME_DIAMONDS = 30;` — constante. D-95: nome do Soulmon = 1ª troca grátis, depois este tanto de Diamantes (espelho de 'functions/api/_hexRename.js').
- `const petRenameDiamonds = (state: RenameState): number => ((state.hexPetRenames ?? 0) > 0 ? HEX_PET_RENAME_DIAMONDS : 0);` — função. D-95: quantos Diamantes a PRÓXIMA troca do nome do Soulmon custa (0 = a 1ª, grátis).
- `type HexRenameRefusal = 'empty' | 'invalid' | 'same' | 'bits' | 'diamonds';` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/focusJourneyCamera.ts` · `src/utils/focusSession.ts` · `src/utils/materialIcons.ts` · `src/utils/journeyItemInfo.ts` (12/11/2026 — REGISTRO §300)

`journeyCamera({ petY, blocks, screenW, screenH, clockBottom, margin?, lookahead? })` devolve o `vbTop` do SVG da jornada: segue o bicho e garante o topo do sprite abaixo do card do relógio (`petTopPx` mede; `JOURNEY_TOP_PAD` é o teto extra). `focusSession.ts`: `FocusSessionState { taskId, taskName, collected, cycles }`, `loadFocusSession`/`saveFocusSession` (`soulmon-foco-session`, aparelho). `materialIconSrc(id)` resolve os slots `src/assets/soulmon/icons/materiais/<id>.(webp|png)`; `journeyItemInfo`, `mergeItems`, `totalQty` descrevem e somam itens. **Régua:** `focusJourneyCamera.test.ts`, `journeyItemInfo.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4, `focusSession.ts`; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const journeyItemsOf = (grants: JourneyGrants, sid: string, menos: ReadonlySet<string>): JourneyItem[] =>` — função. O que os recibos de uma jornada pagaram, fora os de 'menos'.
- `function collectGrants(s: FocusSessionState, grants: JourneyGrants, sid?: string): FocusSessionState` — função. Liga a jornada 'sid' à sessão e soma em 'collected' os recibos dela ainda não somados.

### `src/utils/focusRest.ts` · `src/utils/focusNotify.ts` (12/11/2026 — REGISTRO §301)

`focusRest.ts`: `REST_MIN` (`p25: 5`, `p50: 10`), `RestState { startedAt, mode, env, items, key }`, `restEndsAt/restLeftMs/restOver`, `restFromFocusEnd(focusEnd, delta, now, rest)` (o descanso nasce no FIM do foco, corrigido pelo relógio do servidor, nunca no futuro), `normalizeRest/loadRest/saveRest` (`soulmon-foco-rest`, aparelho, descarta > 12 h) e `alarmClock(at)` ("HH:mm" arredondado PARA CIMA). `focusJourney.ts` ganhou `focusEndAt(clock)` (nulo em pausa). `focusNotify.ts`: `scheduleFocusAlarm(kind, at, language)` / `cancelFocusAlarm(kind)` para `'focus-end'` («Hora do descanso») e `'rest-end'` («O descanso acabou»): alarme nativo `SoulmonAlarm` no APK, timer + `showNotification` na web (só em segundo plano e com permissão). **Régua:** `focusRest.test.ts`, `focusNotify.test.ts`.

### `src/utils/atividadeEmCurso.ts`

**`atividadeEmCurso` (12/11/2026, §306):** `atividadeEmCurso(sinais) → 'area' | 'masmorra' | 'foco' | 'modal' | null`, `estaOcioso`, `focoEmAndamento`, `ATIVIDADE_AREAS` (`arena`, `jogos`, `exploracao`). Puro; dono único do que conta como "atividade em curso".

### `src/utils/balaoDourado.ts`

**Balões dourados (beta12 §G, 12/11/2026):** `BALAO_TIPOS` (`grove`, `rift`, `achado`, na ordem de prioridade), `balaoKey(tipo, dia)` (`balaoDourado:<tipo>:<AAAA-MM-DD>`), `foiDispensado`, `dispensar(reg, tipo, dia)` (grava o dia e solta as chaves de outros dias; idempotente devolve o MESMO objeto), `sanitizeBalaoDourado`, `escolherBalao(presentes, reg, dia)` (um por vez), `balaoDouradoText` e `balaoDouradoAria` (PT-BR e EN, sem cobrança). O registro vive no save (`GameState.balaoDourado`). **Régua:** `balaoDourado.test.ts`, `CompanionHUD.balaoDourado.render.test.tsx`, `balaoDouradoETarefaLink.contract.test.ts`.

### `src/utils/balaoDica.ts`

**Balões de dica do Soulmon (§333, 13/11/2026):** falas de contexto que ensinam uma regra verdadeira. `DICA_TIPOS` na ordem de prioridade: `relaxar` (DOURADO, leva a `forja.refugio`), `fome` (comum), `cochilo` (comum), `lilia` (DOURADO, leva a `hall.grove`). `dicasPresentes(entrada)` decide as condições: energia baixa = `ENERGIA_BAIXA_FRACAO` (20 %) do máximo ou menos; `relaxar` = cansado E o Refúgio dá energia agora (prédio aberto + `!refugioEnergyTaken` + energia não cheia, a régua da moeda de `lotMarks.ts`); `cochilo` = cansado, Refúgio sem energia e NÃO faminto (faminto a regeneração é 0, e o bônus de sono multiplica 0); `fome` = abaixo de `HUNGER_FED_MIN`, com ou sem comida na pastinha (dono, 13/11: aparece mesmo de pastinha vazia; a entrada não tem mais `temComida`; a fala é a mesma nos dois casos porque não pede nada, só diz a fome e a regra verdadeira); `lilia` = meta do dia cumprida (`fioMetaCumprida`) + Grove aberto no Vínculo + `bosqueCuidavel` do servidor. `escolherDica(presentes, vistas, now, 'dourada'|'comum')`, `emCooldown` (`DICA_COOLDOWN_MS`: relaxar 6 h, fome 4 h, cochilo 6 h, lilia 8 h; relógio que voltou não prende), `marcarVista`, `sanitizeDicaVistas`, `dicaTexto`/`dicaAria` (PT-BR e EN), `DICA_DESTINO`, `DICA_DOURADA_VISIVEL_MS` (45 s: a dica dourada NÃO é persistente). O registro de aparições mora no aparelho (`STORAGE_KEYS.BALAO_DICAS_VISTAS`), não no save. **Régua:** `balaoDica.test.ts`, `useBalaoDica.test.tsx`, `CompanionHUD.dica.render.test.tsx`, `balaoDouradoETarefaLink.contract.test.ts` (bloco §333).

### `src/utils/tarefaLink.ts`

**Tarefas linkadas a recursos (beta12 §J, 12/11/2026):** `recursoDaAtividade` (via `catalogId` + `data/catalogResources.ts`), `gatilhoDoRecurso` (`steps` / `caderno` / `foco`), `atividadesParaAutoCheck(gatilho, args)` (hábito adotado, devido hoje, não feito, sem chave do dia; passos exigem permissão, registro de hoje e meta batida), `registrarAuto` / `jaFezAuto` / `chaveAuto` (`<AAAA-MM-DD>|<id>`, `GameState.tarefaAuto`), `progressoDePassos`, `passosLinha`, `irLaLabel`, `autoTagText` / `autoTagAria`. Passo nunca pontua sozinho: o check dá o que o toque manual dá. **Régua:** `tarefaLink.test.ts`, `catalogResources.contract.test.ts`, `DailyRituals.recurso.render.test.tsx`, `NoticeToast.taskTag.render.test.tsx`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type AutoRecurso = 'steps' | 'caderno' | 'foco' | 'agenda';` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
### `src/utils/motivoTempo.ts` (13/11/2026)

Dono da regra "OU ampulheta OU relógio" das criaturas de tempo (§324): `umMotivoDeTempo` troca a outra família no prompt e põe a cláusula negativa `Time motif: …` (idempotente), `motivoTempoPorSemente` (hash estável), `motivosNoTexto`. A variante por elemento mora em `elementoCombinado.ts › motivoTempoDoElemento`. **Chamado por:** `src/utils/oracle/motor.ts`, `src/utils/elementoCombinado.ts`. **Régua:** `motivoTempo.test.ts`.

### `src/utils/elementUnlockOnEvolve.ts`
**Dono de:** `applyElementUnlockOnEvolve` (15/11/2026, §396): na evolução, o elemento efetivo da forma nova (`petElementOf`) passa por `applyElementsDefeated`. Idempotente; composto libera só o composto. **Chamado por:** `App.tsx › handleEvolve`. **Régua:** `elementUnlockOnEvolve.test.ts`.

### `src/utils/elementoNovoModal.ts`
**Dono de:** `elementosNovos` (o que ainda não foi avisado), `elementoRetroativo` (Soulmon atual com elemento fora do dex; no máximo 1), o gate de atividade `emAtividade` + `elementoNovoPodeAbrir(descobertoEmAtividade, view)` (a carta só abre no fim da atividade; §401), `componentesDoElemento` (receita do elemento para a fileira da carta), `todasVistas` (libera o OK), `ELEMENTO_NOVO_MAX_LOTE`, o texto EN/PT da carta (sem frase de poção) e `paginaDeTotal` ("1 de N").

### `src/utils/dificuldadeEstagio.ts`
**Dono de:** a regra de dificuldade por estágio (16/11/2026, REGISTRO §232 como peso do sorteio de inimigos): peças puras `sortearContagem`, `celulaMaisProxima`, `agruparPorContagem`, `escolherCelula`, `chancesDoEstagio`, `contagemDaEntrada` e a curva de profundidade (`PROFUNDIDADE_DEGRAUS`, `degrausDeProfundidade`, `estagioPorProfundidade`). O sorteio que junta tudo mora em `enemyRoster.ts` (`pickEnemy({ tabela: true })`). Tabela de chances: `CHANCES_POR_ESTAGIO` de `elementoCombinado.ts`. **Régua:** `dificuldadeEstagio*.test.ts`.

### `src/utils/formasPacoteA.data.ts`
**Dono de:** `FORMAS_PACOTE_A_DATA` (16/11/2026, REGISTRO §439): dados puros `[artFile do rookie, estágios novos]` das formas do pacote A (combinação de 2 elementos → champion, 3 → ultimate, 4 → mega). Arte em `assets/soulmon/novos-arquivo/combinados-formas/`. **Régua:** `novosSoulmon.test.ts`.

### `src/utils/weeklyRetro.ts`
**Dono de:** a regra da retrospectiva de segunda (16/11/2026, REGISTRO §431): semana anterior segunda a domingo, hábito mais difícil (`pickHardest`), bônus de retorno (`makeWeeklyBonus`, `isWeeklyBonusOn`, `weeklyBonusGaugeBonus`), qualidade da semana (`retroQuality`, `overallHabitRate`), forma por semana (`recordWeekStage`, `evolvedLastWeek`) e `needsWeeklyRetro`. Funções puras, todo tempo entra por parâmetro. **Régua:** `weeklyRetro*.test.ts`.

### `src/utils/companheiroInvocado.ts`
**Dono de:** a regra "quem tem companheiro em combate" e o cache por estágio `soulmonEvocacao` (16/11/2026, REGISTRO §442/§460). `eEvocador(estagio, { arquetipoId, escolaDominante })` (arquétipo em `ARQUETIPOS_EVOCACAO` OU escola dominante = Evocação), `companheiroDoEstagio`, `criaturaConhecida` (uma das 32 de `CRIATURAS_COMPANHEIRO`), `sanitizeEvocacao`/`migrarEvocacao` (o primeiro valor de cada estágio vence), e a ÚNICA porta das telas de luta: `companheiroAtivo(estagio, criaturaId, cache, hexsmith?, ligado?)` e `companheiroDoEstado(estado, ligado?)`.
**Exports:** `COMPANHEIRO_INVOCADO` (flag única) · `ARQUETIPOS_EVOCACAO` · `ESCOLA_EVOCACAO` · `CRIATURAS_COMPANHEIRO` · tipos `EvocacaoDoEstagio`, `EvocacaoEstagio`, `EvocacaoPorEstagio`, `EstadoComCompanheiro`. **REGRA DA COROA (decisão do dono, 16/11/2026):** Coroa da Hexsmith equipada troca o especial pelo da Coroa e a invocação descansa (`companheiroAtivo` devolve `null`); desequipar devolve a invocação. A Hexsmith nunca liga/desliga o gatilho `eEvocador`; este módulo lê `hexsmith.ts › hexCrownEquipped` e a Hexsmith nunca importa este módulo (sem ciclo). Espelho: `functions/api/_companheiroInvocado.js`. **Régua:** `companheiroInvocado.test.ts`, `hexsmith.coroasEfeito.test.ts`, `functions/api/companheiroInvocado.parity.test.js`.

### `src/utils/companheiroInvocadoLinhas.ts`
**Dono de:** o gatilho do companheiro para quem não tem ficha (16/11/2026): simulados por escola derivada do elemento + linha (`PAPEL_POR_ELEMENTO`, `escolaDoSimulado`, `eEvocadorPorLinha`), NPCs chefes nomeados por lista explícita (`CHEFES_NOMEADOS_INVOCAM`, `eNpcInvocador`), a criatura fixa por `hash(id)` (`criaturaPorId`, `companheiroDoSimulado`, `companheiroDoNpc`) e `COMPANHEIROS_POR_COMBATENTE` (1 por combatente na Arena em grupo). Tudo atrás da flag de `companheiroInvocado.ts`. Simulado não tem Hexsmith: a regra da Coroa não o toca. **Régua:** `companheiroInvocado.test.ts`.

### `src/utils/combate/companheiro.ts`
**Dono de:** a regra pura do companheiro no `cast` de quem invoca (16/11/2026, REGISTRO §449): `COMPANHEIRO_TURNOS` (3), `COMPANHEIRO_EFEITO_FATOR` (0,8), `COMPANHEIRO_ATAQUE_FATOR` (0,25), `COMPANHEIRO_VALOR_MAXIMO` (1,1), `especialInvoca(sp)` (cura, `heal` ou `shield` com `effect: 'hot'`, não invoca), `planoInvocacao(sp, scale)` (papel `ataque` para `direct`/`dot`, `misto` para as de efeito) e `valorNominalInvocacao`. Tipos `PapelInvocacao`, `PlanoInvocacao`. Quem decide SE o lado invoca é `companheiroDoEstado` (Coroa equipada = não); esta regra só diz o que a invocação faz. Espelho: `functions/api/_combate.js › planoInvocacao` (`combate.parity.test.js`).

### `src/utils/enemyRosterLegado.data.ts`
**Dono de:** `LEGADO_DATA` (16/11/2026, REGISTRO §445): os 5 ramos legados (som, eletricidade, tempo, arcano, marcial) como linhas `[id, linha de origem, criatura hospedeira, elemento do hospedeiro, nome champion, nome ultimate, nome mega]`; dados puros, lidos por `enemyRoster.ts` (`buildRamos`) e `enemyRosterArt.ts` (arte em `legado/`).

### `src/utils/riftSets.ts`
**Dono de:** o mapa profundidade → conjunto do Rift infinito (16/11/2026, REGISTRO §445): `riftSetOfLayer`, `riftWavePlan`, `isMiniBossLayer`, `isMiniBossFight`, `RIFT_STAGE_BY_COUNT` (estágio dos comuns e do mini-boss por nº de elementos base), `RIFT_ULTRA_COUNT`, `RIFT_MINIBOSS_EXTRA_FLOORS`, `RIFT_MINIBOSS_SLOT`, `RIFT_SET_COUNT`; tipos `RiftCount`, `RiftSet`, `RiftWavePlan`. Puro; o servidor não monta onda, não há espelho.

### `src/utils/soulProfile/ficha/evocacaoPorEstagio.ts`
**Dono de:** a ponte ficha → cache `soulmonEvocacao` (16/11/2026): `escolaDominanteComEvocacao(ficha)` (argmax sobre todas as escolas, Evocação incluída; empate = ordem canônica) e `derivarEvocacao(fichaByStage, classTitles?)` (veredito `evocador` + arquétipo por estágio, via `eEvocador`). Pura. **Régua:** `evocacaoPorEstagio*.test.ts`.
### `src/utils/companheiroCriatura.ts`
**Dono de:** a criatura do companheiro de quem não tem save próprio (simulados e NPCs nomeados), sem arrastar o `CLASS_DATA` (16/11/2026, REGISTRO §444/§449): `AFINIDADES_CRIATURA` (recorte das 32 listas de afinidade; o teste `companheiroCriatura.test.ts` o confronta com `CLASS_DATA.criaturas`), `criaturaPorId` (`hash(id)` entre as de afinidade com o elemento; as 32 se nenhuma tem), `CHEFES_NOMEADOS_INVOCAM`, `eNpcInvocador`, `companheiroDoNpc`, `comCriaturaDoOponente`. As telas de luta (Torneio, Duelo) importam daqui em vez de `companheiroInvocadoLinhas.ts`.

### `src/utils/demoButton.ts`
**Dono de:** `DEMO_BUTTON_ENABLED`, o interruptor único do botão "DEMO — experimentar sem conta" do portão (`SoulmonOnboarding`, `data-demo-button`). `false` = botão oculto para todos; a lógica da demo (`demoMode.ts`, `demoStart.ts`, `handleStartDemo`) fica intacta. REGISTRO §446 (16/11/2026); o teste `SoulmonOnboarding.demoOff.render.test.tsx` trava o portão amarrado ao interruptor.

### `src/utils/dishItems.ts`
**Dono de:** o prato como item da pastinha (16/11/2026, REGISTRO §455): `DISH_PREFIX` (`dish:`), `dishKey`, `isDishKey`, `dishIdOfKey`, `DISH_SPECIAL_ITEMS` (uma entrada de `SPECIAL_ITEMS` por prato, kind `dish`; a arte vem de `itemArt.ts`) e `serveDish` (enche a fome e aplica o efeito do prato; chamada por `applySpecialItem`). Cozinhar só põe o prato aqui (`restaurant.ts › applyCook`); a Feira também guarda aqui (§465).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function dishPoints(d: Dish, guloso = false): AttributePoints` — função. D-71 (dono, 08/12/2026): pontos de um prato = (comidas × qtd + essência/material × qtd) ÷ 2, arredondado PARA CIMA, por atributo.

### `src/utils/duelInvites.ts`
**Dono de:** o convite de Duelo, a "ficha" da Arena livre (16/11/2026, REGISTRO §458): `DUEL_INVITE_MAX` (7), `DUEL_INVITE_INITIAL`, `DUEL_INVITE_PER_ENERGY` (3, igual para todos; a vantagem 5/7 da conta paga foi revogada em 22/11/2026), `DUEL_INVITE_ENERGY_COST`, `DUEL_INVITE_MIN_GAP_MS`, `sanitizeDuelInvites`, `duelInviteCount`, `duelInvitesPerEnergy`, `duelInviteExchangeRefusal`, `exchangeDuelInvites` (1 energia por convites), `spendDuelInvite` (ao começar a run). Espelho no servidor: `functions/api/_duelInvites.js`. **Régua:** `duelInvites*.test.ts` e `duelInvites.parity.test.js`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const DUEL_INVITE_BUY_MAX_COUNT = 2;` — constante. Só a UI: "Comprar convites" aparece com 2 ou menos convites (pedido do dono, 17/11/2026).
- `function podeComprarConvites(count: number): boolean` — função; `count <= DUEL_INVITE_BUY_MAX_COUNT`.

### `src/utils/elementoNeutro.ts`
**Dono de:** `ELEMENTO_NEUTRO_ID` (`'neutro'`), o id do elemento Neutro (o do Corvo; REGISTRO §211). Folha sem imports: o dex, as essências e a poção leem daqui.

### `src/utils/feiraNpcDia.ts`
**Dono de:** a fala do mercador depois do desafio da Feira (16/11/2026, REGISTRO §466): `feiraNpcDia` (pura) conta o que o jogador achou hoje, o agregado do clã (`FeiraResumo`) e que amanhã tem mais; sem fala por aliado (o servidor não manda quem encontrou o quê, LV-G1). Tipo `FeiraNpcDia`.

### `src/utils/neutroPotion.ts`
**Dono de:** a receita e o progresso da poção do Neutro, a poção rara (16/11/2026, REGISTRO §452): `NEUTRO_POTION_COSTS` (para CADA um dos 20 elementos base, 100 essências ou 1 poção-base dele, mais 50 essências do Neutro; tudo-ou-nada; exige o Neutro conhecido), `neutroProgresso`, `neutroPlano`, `canAffordNeutroPotion`; tipos `NeutroBaseRow`, `NeutroProgresso`. Funções puras; o gasto real roda em `craftPotion` (`elementPotion.ts`) via `spendEssences`. **Régua:** `neutroPotion.test.ts`.

### `src/utils/potionCosts.ts`
**Dono de:** `POTION_COSTS` (elemento base 100 da própria essência; composto e Neutro 50) e `POTION_PREFIX`; folha sem imports lida por `elementPotion.ts`, `neutroPotion.ts`, a oferta da Vesca e o `App`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const FLASK_KEY = 'soulflask';` — constante. FRASCO DE ALMA (30/11/2026): criar qualquer poção gasta 1.
- `const FLASK_PRICE = 60;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const FLASK_GIFT = 3;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const FLASK_GIFT_GRANT = 'frascoAlma3_2026_11';` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `function applyFlaskGift<T extends { foodInventory: Record<string, number>; grants?: Record<string, true> }>(s: T, give: boolean):…` — função. Os frascos de presente, 1x por save (flag em 'grants'; o servidor trava 1x por conta).

### `src/utils/restaurantMenu.ts`
**Dono de:** o catálogo dos pratos do Restaurante (16/11/2026; folha-raiz sem import de runtime): tipos `ChefId`, `DishEffect`, `DishExtra`, `Dish`, `DISHES`, `dishById`, `isCombatEffect`, `ENERGY_DISH_PRICE_MULT`. Saiu de `restaurant.ts` (que reexporta tudo) para `dishItems.ts`/`shop.ts` não puxarem a cadeia dele.

### `src/utils/riftMap.ts`
**29/11/2026:** portal é etapa sem combate (`isRiftPortalLayer`, `riftCombatLayer`, `riftPortalY`, `RIFT_PORTAL_GAP`); quem atravessa é `passRiftPortal` (`dungeonAway.ts`) e a tela da masmorra, com `passPortalLayer` (`dungeonIdle.ts`).
**Dono de:** o plano do mapa de andares do Rift infinito (16/11/2026, REGISTRO §462): um nó por conjunto (`riftSets.ts`), o estado de cada nó (`riftNodeState`: visitado/atual/bloqueado), o caminho sinuoso determinístico (`riftSegmentBezier`, `riftSegmentPath`, `riftSegmentReached`), a janela visível (`riftMapWindow`, `riftVisibleRange`, `riftScrollTopFor`) e a regra de voltar ao nó (`riftRewindRefusal`, `rewindToSet`, `consumeResume`; `sanitizeResumeLayer`, `riftStartLayer`, `riftCurrentLayer`, `firstFloorOfSet`). Sem arte, relógio nem `Math.random`: a tela e os testes leem o mesmo plano.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const RIFT_PORTAL_EVERY = 50;` — constante. De quantas em quantas camadas há um portal.
- `const RIFT_PORTAL_COUNT = Math.floor((RIFT_SET_COUNT * CAMADAS_POR_ELEMENTO) / RIFT_PORTAL_EVERY);` — constante. Quantos portais existem nos 546 andares da lista.
- `const riftPortalLayer = (ordinal: number): number => RIFT_PORTAL_EVERY * Math.floor(ordinal);` — função. A camada do portal 'ordinal' (1-based).
- `const riftPortalNodeIndex = (ordinal: number): number => riftSetOfLayer(riftPortalLayer(ordinal)).index;` — função. O nó (índice 0-based) que contém o portal 'ordinal' (1-based).
- `function riftPortalOfLayer(layer: number): number | undefined` — função. O ordinal (1-based) do portal que mora na camada 'layer', ou 'undefined' se a camada não é de portal.
- `function riftPortalOfNode(index: number): number | undefined` — função. O ordinal do portal que mora no nó 'index', ou 'undefined'.
- `function sanitizePortalsSeen(raw: unknown): number` — função. Sanea o contador de portais avisados vindo do save/nuvem: inteiro em [0, 10]; o resto é "nenhum".
- `function riftPortalsUnlocked(state: RiftMapSave | null | undefined): number` — função. Quantos portais estão liberados (1..n): o que o recorde alcança.
- `function markPortalsSeen<T extends RiftMapSave>(prev: T): T` — função. Marca como avisados todos os portais liberados.
- `const riftPortalIsUnlocked = (state: RiftMapSave | null | undefined, ordinal: number): boolean => ordinal >= 1 && ordinal <= rift…` — função. O portal 'ordinal' está liberado?
- `const riftPortalHere = (state: RiftMapSave | null | undefined): number | undefined =>` — função. O jogador está num portal (na etapa dele, ou logo depois de atravessá-lo)? Devolve o ordinal.
- `function riftPortalRedirect(state: RiftMapSave | null | undefined, layer: number): number | undefined` — função. O portal onde a descida PARA e manda o jogador ao mapa: o 'layer' limpo é de portal E há outro portal mais fundo já liberado.
- `type RiftTeleportRefusal = 'busy' | 'not-at-portal' | 'locked' | 'same' | 'invalid';` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `function riftTeleportRefusal(state: RiftMapSave | null | undefined, ordinal: number): RiftTeleportRefusal | undefined` — função. Por que NÃO dá para teleportar ao portal 'ordinal' agora ('undefined' = dá): só de portal para portal, só para portal liberado, sem descida em andamento.
- `function teleportToPortal<T extends RiftMapSave>(prev: T, ordinal: number): T` — função. TELEPORTE: a próxima descida larga do andar logo depois do portal 'ordinal' (o mesmo campo do "voltar ao nó"; recorde, energia e HP intactos).
- `function parkAtPortal<T extends RiftMapSave>(prev: T, ordinal: number): T` — função. A descida parou no portal 'ordinal' (atravessado, com portal mais fundo liberado): o jogador fica NO portal (largada = andar seguinte), para o mapa.
- `function riftNodeY(index: number): number` — função. y do nó 'index' em px (o 1º nó em cima; a descida vai para baixo).
- `const RIFT_MAP_HEIGHT = riftNodeY(RIFT_SET_COUNT - 1) + RIFT_MAP_PAD;` — constante. A altura total do mapa em px (um ciclo de conjuntos + portais + folgas).

### `src/utils/riftMapCopy.ts`
**Dono de:** os textos do mapa de andares do Rift (REGISTRO §462; tom calmo, nunca cobrança): `riftMapCopy(language)` e o tipo `RiftMapCopy` (título, voltar, rótulos de andar e aria dos nós).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function nodeLabel(range: string, elementName: string, isPt: boolean): { floors: string; element: string }` — função. Rótulo do nó do mapa: andares em negrito + elemento em regular ("Layers 7-8" + "Fire").

### `src/utils/reviewSoulmon.ts`
**Dono de:** o cliente do "Pedir revisão do meu Soulmon" (Ajuda): fala só com `/api/review-soulmon` do próprio jogador (Bearer do save); o estado de cada pedido mora no servidor, por forma.
**Exports:**
- `REVIEW_POLL` / `reviewPollDelay(ageMs)` — checagem a cada 2 min nos primeiros 10 min, depois a cada 10 min; `null` aos 24 h (desiste).
- `isActive(report, now)` — pedido ainda sem resposta (status ativo e < 24 h); `isReviewableSpriteUrl(url)` — só `/api/sprite-image?k=<32 hex>`.
- `submitReview(snap, fetch, motivo?)` — POST com forma, URL do sprite e dados opcionais (`motivo`: `estilo`|`recorte`, campo aditivo); `continueReview`, `ackReview` — ações `continue` e `ack`; `fetchReviews` — GET dos reports (`null` se falhar).
- `checkReviews(onApplyFix, fetch, now)` — UMA checagem: empurra o que está parado há > 60 s, aplica o conserto (`consertado` com `afterUrl`) via `onApplyFix`, confirma com `ack` e devolve `{reports, finished}`.
**Chamado por:** `App.tsx`, `components/ReviewSoulmonRow.tsx`, `hooks/useReviewWatcher.ts`
**Régua:** `reviewSoulmon.test.ts`

## Sync 17/11/2026 (`6b7773143..65ba36dc7`, REGISTRO §467–§470)

- `elementPotion.ts`: novo `VESCA_OFFER_ELEMENT_IDS` (só bases); `essenceThresholdCrossings` usa-o; saem `PotionFilter` e `POTION_FILTERS`; `potionListFor(essences, inventory, selected, unlocked?)` sem o parâmetro de filtro.
- `companheiroInvocado.ts`: novos `NOMES_ARQUETIPO_EVOCACAO` e `tituloEEvocador(t)`; `GameState.soulmonClassTitles` lido quando falta o cache do estágio (só o positivo).
- `hexsmithCopy.ts`: `HEX_CROWN_FAMILY_DESC: Record<SpecialFamily, Par>` cobre as 10 famílias.
- `riftSets.ts`: novos `riftFloorName(elementName, part)` ("Fogo 1"/"Fogo 2") e `riftSetName(elementName, isPt)` ("Fogo 1 e 2"/"Fire 1 & 2"). `riftMapCopy.ts`: `askBody(label, setName)`; `nodeAria` com o nome do conjunto primeiro.

### `src/utils/potionFavorites.ts`
**Dono de:** as poções favoritas do Laboratório (Vesca), por aparelho em localStorage (`soulmon:potionFavorites`, fora do save na nuvem): `readPotionFavorites`, `writePotionFavorites` (com try/catch), `toggleFavorite` (puro) e `favoritesFirst` (favoritas no topo, ordem estável). **Chamado por:** `src/components/ElementPotionSheet.tsx` (estrela com `aria-pressed`, alvo de 44px). **Régua:** `potionFavorites.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const POTION_FAVORITES_KEY = 'soulmon:potionFavorites';` — constante. Poções favoritas do Laboratório (Vesca).

### `src/utils/coachSeen.ts` (25/11/2026)

**Dono de:** o campo aditivo `coachSeen` do save (`sanitizeCoachSeen`, `hasSeenCoach`, `markCoachSeen`, idempotente). Gravado AO MOSTRAR. **Régua:** `src/utils/homeCoach.test.ts`, `functions/api/save.coachSeen.test.js`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const COACH_SEEN_MAX = 50;` — constante. 'coachSeen' (campo ADITIVO do save): os tutoriais de apontar ('components/coach/CoachMark') que esta conta já viu.
- `const marcarTutorialNestaAbertura = (): void => { tutorialNestaAbertura = true; };` — função; liga a flag de módulo "houve tutorial nesta abertura do app".
- `const marcarSeTutorial = (id: string): void =>` — função. Itens da fila que contam como "o tutorial da vez" (intro de prédio inclusa, dono 07/12).
- `const houveTutorialNestaAbertura = (): boolean => tutorialNestaAbertura;` — função; lê essa flag.

### `src/utils/homeCoach.ts` (25/11/2026)

**Dono de:** o mini-tutorial da Home com a Ambra: ordem dos passos, máquina pura (avança só com o gesto do passo), quem recebe (`shouldStartHomeCoach`: onboarding concluído hoje, nada concluído, chave `home:ambra` ausente) e a missão do 1º passo sem duplicar (`ensureMeetTask`). **Régua:** `src/utils/homeCoach.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const HOME_COACH_KEY = 'home:ambra';` — constante; `'home:ambra'` — chave do tutorial da Home em `coachSeen`.
- `const SKIN_COACH_KEY = 'home:skin';` — constante. O tutorial da skin da Home ('components/coach/SkinCoach'), uma vez para quem já passou do onboarding.
- `const HOME_COACH_STEPS = ['task', 'folder', 'feed', 'energy', 'shower', 'plus', 'later', 'avatar', 'help', 'welcome'] as const;` — constante; os 10 passos, em ordem: `task`, `folder`, `feed`, `energy`, `shower`, `plus`, `later`, `avatar`, `help`, `welcome`.
- `type HomeCoachStep = (typeof HOME_COACH_STEPS)[number];` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `type HomeCoachEvent = 'task' | 'folder' | 'feed' | 'shower' | 'plus' | 'avatar' | 'help';` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface HomeCoachState { step: HomeCoachStep; feito: boolean }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `const startHomeCoach = (): HomeCoachState => ({ step: HOME_COACH_STEPS[0], feito: false });` — função; estado inicial: `{ step: 'task', feito: false }`.
- `function homeCoachEvent(s: HomeCoachState | null, e: HomeCoachEvent): HomeCoachState | null` — função. O gesto real chegou: só marca se for o do passo atual.
- `function homeCoachNext(s: HomeCoachState | null, de: HomeCoachStep): HomeCoachState | null` — função. Passo seguinte; depois do último, 'null' (acabou).
- `function shouldStartSkinCoach(p: { coachSeen: readonly string[] | undefined; firstDayIsToday: boolean; temRosa: boolean; skinAtua…` — função. Só sem outro tutorial nesta abertura, fora do dia do onboarding, com a Rosa na mão e sem ela equipada, e nunca depois de visto.
- `const MEET_TASK_NAME = { en: 'Get to know your Soulmon', pt: 'Conheça seu Soulmon' } as const;` — constante; nome da tarefa de boas-vindas: "Get to know your Soulmon" (EN) / "Conheça seu Soulmon" (PT).
- `const isMeetTask = (t: { id: string; name: string }): boolean => t.id.startsWith('meet-') || MEET_NAMES.includes(t.name);` — função; `true` se o id começa com `meet-` ou o nome é um dos nomes da tarefa de boas-vindas (inclui "Conhecer o seu Soulmon").
- `function meetTask(isPt: boolean, now: Date = new Date()): Task` — função; cria a tarefa de boas-vindas (`id` `meet-<ms>`, categoria `mente`, emoji 💫, aberta) no idioma pedido.

### `src/utils/claDoacao.ts` (29/11/2026, REGISTRO §550)
**Dono de:** `applyGuildDonation` — o crédito no save da doação ao clã ACEITA pelo servidor: desconta a carteira, conta a diária `cla` (Missão do Clã) e a conquista do doador (`clanShopBuys`).
**Chamado por:** `src/App.tsx`. **Régua:** `src/utils/claDoacao.test.ts`.

### `src/utils/itemEffects.ts` (29/11/2026)

**Dono de:** o que um item dá (`nominalEffect`), o que entra neste save (`applyItem`, `previewItem`) e os textos PT/EN (`effectLines`, `effectNotes`, `effectSummary`, `dishGivesText`). Não tem número próprio: roda `applyFeed`/`applySpecialItem` e compara. **Régua:** `src/utils/itemEffects.test.ts`.

**30/11/2026 (dono):** a fome aparece em valor bruto na unidade da barra (0..3; +1,5 / +3), sem "%": `HUNGER_TOKEN` marca o lugar do ícone e `hungerWords` o troca pela palavra em superfície só de texto (desktop). `shop.ts › isFoodKey` diz o que é comida.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `interface ItemEffect { points: AttributePoints; hunger: number; energy: number; heal: number }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `type ItemState = CareCapsState & SpecialItemState;` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface ItemPreview { key: string; nominal: ItemEffect; applied: ItemEffect; refused?: string }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `function hasItemEffect(key: string): boolean` — função; `true` se o item é de um `kind` com efeito mensurável (chip, heart, premium, spark, dish) ou é uma comida de `FOOD_BY_CATEGORY`; buff semanal, poção e zerador ficam de fora.

### `src/utils/dishEffectText.ts` (29/11/2026)

**Dono de:** `effectText`, o efeito do prato em texto (reexportado por `utils/restaurantCopy.ts`).

### `src/utils/referenciaVisual.ts` (fix/redraw-vesca, 29/11/2026)

**Dono de:** a referência visual de um REDESENHO da forma atual: a arte da forma anterior (a do mesmo galho; quem trocou de galho usa a do nível anterior que viveu; a alternativa equipada vence a original; rookie usa o BB; sem arte anterior, nada). Nunca a própria arte.
**Exports:** `urlDaFormaAnterior`, `Linhagem`.
**Chamado por:** `src/hooks/useSpriteGeneration.ts`, `src/hooks/useRegenAparencia.ts`, `src/App.tsx` (pedido de revisão).
**Régua:** `src/hooks/useSpriteGeneration.referenciaRedesenho.test.tsx`; no servidor, `functions/api/review-soulmon.test.js`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `function referenciaDaPocao(lib: SpriteLibrary, chave: string, linhagem: Linhagem = {}): string | undefined` — função. Referência da POÇÃO (30/11/2026, dono: "nunca sem referência"), em cadeia: forma anterior equipada → arte própria do estágio anterior (qualquer galho/alternativa) → a mais próxima abaixo, até o bb → a arte atual do próprio Soulmon (a equip…

### `src/utils/notificationRoute.ts`

Toque na notificação → tela (29/11/2026). `sanitizeDestination` (lista fechada; desconhecido = Home), `destinationFromUrl` (`?dest=`), `DESTINATION_LOT` e `emitNotificationDestination`. Régua: `notificationRoute.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type NotificationDestination = 'home' | 'comida' | 'banho' | 'sono' | 'foco' | 'feira';` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `const NOTIFICATION_DEST_EVENT = 'soulmon:notification-dest';` — constante; sem comentário no fonte (assinatura acima; ler o corpo).


### `src/utils/desktopPet.ts`
**Dono de:** o passeio do Soulmon na tela do computador (app de desktop, versão Steam).
**Exports:** `useDesktopPet()` → `{ disponivel, fora, passear(sprite, facesLeft) }`; `soltouFora(x, y, largura, altura)` (arrastar para fora da janela); tipo `DesktopPetBridge`.
**Chamado por:** `src/components/CompanionHUD.tsx` (botão "Passear", arrastar, esconder o pet). Sem a ponte `window.soulmonDesktopPet` (`desktop/electron/auth-preload.js`) nada aparece.
**Régua:** `src/utils/desktopPet.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `interface DesktopPetInfo` — tipo. Dados do Soulmon que o overlay precisa (tamanho e cartão ao clicar).
- `const DESKTOP_STAGE_SCALE: Readonly<Record<ScaleStage, number>> =` — constante. Tamanho do Soulmon na barra, em múltiplos do bebê (dono, 06/12/2026: bebê = o tamanho de hoje, cada estágio maior, Ultra = o triplo).
- `function desktopPetScaleAtual(stage: string | undefined | null): number` — função. Escala do pet atual: o porte (Mini/Huge) vem da semente do save, como no app.
- `function desktopPetScale(stage: string | undefined | null, profile: SizeProfile = 'standard'): number` — função; escala do pet no desktop: `DESKTOP_STAGE_SCALE` do estágio × `DESKTOP_PROFILE_FACTOR` do perfil (`standard` por padrão).

### `src/utils/desktopGoogleLogin.ts`
**Dono de:** o contrato da página `/desktop-login` com o app de computador (login Google no navegador do sistema, 01/12/2026).
**Exports:** `lerParametrosLoginDesktop(search)` (porta 1024–65535 e `state` de 32 hex, senão `null`); `urlDeRetornoDesktop(params, idToken)` (sempre `http://127.0.0.1`, token no fragmento); tipo `ParametrosLoginDesktop`.
**Chamado por:** `src/components/DesktopGoogleLogin.tsx`.
**Régua:** `src/utils/desktopGoogleLogin.test.ts`.

### `src/utils/earlyAccess.ts`

**Dono de:** os prêmios por dias ativos do early access (01 a 31/12/2026): ids, marcos, aplicação da resposta do servidor, popups pendentes. O cliente nunca concede sozinho.
**Chamado por:** `App.tsx`, `GameStateContext.tsx`, `cloudSave.ts`. **Régua:** `src/utils/earlyAccess.test.ts`, `functions/api/earlyAccess.test.js`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const EA_FUNDO_ID = 'ea-fundo';` — constante; `'ea-fundo'` — prêmio do marco de 3 dias.
- `const EA_MOLDURA_ID = 'ea-moldura';` — constante; `'ea-moldura'` — prêmio do marco de 7 dias.
- `const EA_WIDGET_ID = 'ea_dezembro';` — constante. Skin do widget V-Pet: id no formato do manifesto remoto ('^[a-z][a-z0-9_]{1,31}$', sem hífen).
- `const EA_DECOR_ID = 'furn-ea-farol';` — constante; `'furn-ea-farol'` — prêmio do marco de 21 dias.
- `const EA_INICIO_MS = Date.UTC(2026, 11, 1, 3);` — constante. 01/12/2026 00:00 e 01/01/2027 00:00 (exclusivo) em Brasília (UTC-3, sem horário de verão).
- `const EA_FIM_MS = Date.UTC(2027, 0, 1, 3);` — constante; 01/01/2027 00:00 em Brasília (UTC-3), exclusivo — fim da janela do Acesso Antecipado (começa em 01/12/2026).
- `const EA_MARCOS: ReadonlyArray<{ dias: number; premio: string }> = [` — constante; marcos dias ativos → prêmio: 3 fundo, 7 moldura, 14 skin de widget `ea_dezembro`, 21 decoração.
- `const EA_PREMIOS: readonly string[] = EA_MARCOS.map(m => m.premio);` — constante; os ids dos prêmios, na ordem de `EA_MARCOS`.
- `interface EarlyAccessEstado` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface EarlyAccessInfo { dias: string[]; premios: string[] }` — tipo. O que o servidor devolve no POST do save.
- `const sanitizeEaDias = (raw: unknown): string[] =>` — função; só as strings `AAAA-MM-DD`, sem repetição e ordenadas; não-array vira `[]`.
- `const sanitizeEaIds = (raw: unknown): string[] => (Array.isArray(raw) ? EA_PREMIOS.filter(id => raw.includes(id)) : []);` — função; os `EA_PREMIOS` presentes no array, na ordem dos prêmios; não-array vira `[]`.
- `function curarPosseEarlyAccess<S extends EarlyAccessEstado>(estado: S): S` — função. Garante a posse de todo id em 'eaPremios' (cura posse perdida, ex.: renascimento).
- `function aplicarEarlyAccess<S extends EarlyAccessEstado>(estado: S, info: EarlyAccessInfo): S` — função. Aplica a resposta do servidor (união; nunca tira nada).
- `function earlyAccessPendentes(s: Pick<EarlyAccessEstado, 'eaPremios' | 'eaAvisados'>): string[]` — função; prêmios já concedidos (`eaPremios`) cujo popup ainda não foi mostrado (fora de `eaAvisados`).
- `function marcarEarlyAccessAvisados<S extends EarlyAccessEstado>(s: S, ids: readonly string[]): S` — função; une `ids` a `eaAvisados` (só ids de prêmio, na ordem dos prêmios); devolve o mesmo objeto se nada muda.
- `function assinarEarlyAccess(o: Ouvinte): () => void` — função; registra um ouvinte da resposta do servidor e devolve a função que o remove.
- `function publicarEarlyAccess(saveId: string, corpo: unknown): void` — função; lê `corpo.earlyAccess` (`dias`, `premios`), sanitiza e avisa os ouvintes com `(saveId, info)`; ignora corpo sem `earlyAccess`.

### `src/utils/earlyAccessCatalogo.ts`

**Dono de:** o catálogo visual (chunk lazy) dos prêmios do early access: fundo, moldura, decoração animada.
**Chamado por:** `catalogosNovos.ts`. **Régua:** `src/assets/artMaps.contract.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const EA_FUNDO: ShopItem =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const EA_FUNDO_CENARIO =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const EA_MOLDURA: AvatarFrame =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const EA_DECOR: ShopItem =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const ARTE_EA_DECOR: Readonly<Record<string, string>> = { [EA_DECOR_ID]: farol };` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const CHAMA_EA_DECOR = { [EA_DECOR_ID]: { src: chama, quadros: 5 } } as const;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/loadingSazonal.ts`
**Dono de:** qual arte as telas de carregamento usam no mês (virada UTC de `arenaSeasonKey`): `indexarArtes`, `ARTES_SAZONAIS`, `mesDaTemporada`, `arteDoMes`, `aquecerArtesDoMes`. Arquivos `assets/brand/sazonal/loading-MM.webp` e `loading-dicas-MM.webp`.
**Chamado por:** `IntroScreen.tsx`, `loading/TelaDoMes.tsx`, `loading/LoadingComDicas.tsx`. **Régua:** `loadingSazonal.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `interface ArteDoMes { abertura?: string; dicas?: string }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/aberturaTemporada.ts`
**Dono de:** a abertura da temporada (`aberturaDaTemporada`: arte única "Prelúdio"/"Prelude" em `assets/brand/temporada/preludio-{pt,en}.webp`), que substitui splash e vídeo da intro só até 31/12/2026 (UTC); depois volta a abertura de sempre.
**Chamado por:** `main.tsx` (splash), `IntroScreen.tsx`. **Régua:** `aberturaTemporada.test.ts`.

### `src/utils/loadingMinimo.ts`
**Dono de:** o tempo mínimo de uma tela de loading (`MINIMO_LOADING_MS`, 2 s; não soma com carga lenta), os segundos até seguir sozinha (`SEGUNDOS_PARA_CONTINUAR`, 5) e `esperarContinuar`: `restaDoMinimo`, `esperar`.
**Chamado por:** `main.tsx` (splash), `loading/EntradaCombate.tsx`, `loading/LoadingComDicas.tsx`. **Régua:** `loading/LoadingComDicas.render.test.tsx`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const TETO_LOADING_MS = 10000;` — constante. Teto de uma tela de loading esperando assets: rede ruim ou offline nunca prende a pessoa.
- `const comPrazo = (p: Promise<unknown>, ms = TETO_LOADING_MS) =>` — função. Resolve quando 'p' terminar (bem ou mal) ou no teto.

### `src/utils/dicasDeLoading.ts`
**Dono de:** os textos PT e EN das dicas de carregamento (`DICAS`) e o rodízio (`proximaDica`). Só regras reais; cada dica cita o dono da regra em comentário.
**Chamado por:** `loading/LoadingComDicas.tsx`. **Régua:** `dicasDeLoading.test.ts` (números presos às constantes).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `interface Dica` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).

## `src/utils/potionForm.ts`

Uso da poção (30/11/2026): `planPotionForm` (recusas antes de consumir, chave `forma@elemento`, referência por `referenciaVisual.ts › referenciaDaPocao`, só URL `/api/sprite-image`), `applyPotionForm` (consome e equipa numa escrita, só com a arte no acervo), textos de recusa (`potionConfirmTitle`, `potionConfirmText`, `potionRefusalText`, `potionDrawFailText`) e a RETOMADA (QA 06/12/2026): `pedirPocaoComRetomada(run, { agora, limiteMs, atual, esperar })` repete o pedido derrubado por erro transitório (app suspenso, rede) até `POCAO_TENTATIVAS_MAX` (3) vezes dentro do teto, só enquanto a tentativa ainda é a atual; `potionRetentavel(reason)` só aceita `error` e `pending`. `elementPotion.ts` ganhou `hasFlask`, `limparPocaoAoEvoluir` e `devolverPocaoPendente` (saem `givePotion`/`applyPotionOnEvolve`); `potionCosts.ts` tem o Frasco de Alma e `applyFlaskGift`. `src/test/evoluirComPocao.ts` é só de teste.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type PotionFormRefusal = 'no-stock' | 'no-stage' | 'crystal' | 'no-own-art' | 'same-form' | 'capped';` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `type PotionFormState = FormaState &` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface PotionFormPlan` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/vescaSurvey.ts`

Perguntas e textos da pesquisa da Vesca (`surveyQuestions`, ids em paridade com `functions/api/_survey.js`), `toggleSurveyPick` (máximo 2, "Nada" exclusivo), `surveyAnswers`, `surveyComplete` e `applySurveyPotion` (1x por save, flag `grants.pesquisaVesca_2026_12`; não consome Frasco nem essências). Chamada de rede: `entitlements.ts › surveyCall`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const SURVEY_GRANT = 'pesquisaVesca_2026_12';` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const SURVEY_AUTO_GRANT = 'pesquisaVescaAuto_2026_12';` — constante. A abertura automática já aconteceu (vale uma vez; depois só pela porta na Vesca).
- `const SURVEY_TEXT_MAX = 500;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface SurveyQuestion { id: string; title: string; options: { id: string; label: string }[]; max?: number; solo?: string }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `type SurveyPicks = Record<string, string[]>;` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/genFailReport.ts`
**Dono de:** o relato interno de geração demorando (protocolo aprovado 06/12/2026, `docs/design/PROTOCOLO-FALHA-GERACAO.md`): melhor esforço, nunca lança, nunca atrasa o jogo, nunca mostra nada ao jogador, só metadado (sem prompt, imagem ou e-mail).
**Exports:**
- `corpoDoRelato(formId, tipo, falhas): Record<string, unknown> | null` — monta o corpo (`forma`, `estagio`, `tipo`, `falhas`, `versaoApp`, `plataforma` = `exe`/`android`/`pwa`); `null` se o id da forma não começa por `bb|rookie|ultra|champion|ultimate|mega`.
- `relatarFalhaGeracao(formId, tipo, falhas): Promise<void>` — a forma-destino do cristal está demorando (2ª falha em diante): POST `/api/gen-fail` via `aiFetch`, timeout de 15 s, erro engolido.
- `limparFalhaGeracao(formId): Promise<void>` — a forma chegou: envia `{ forma, ok: true }` para apagar o registro que o painel mostrava.
**Chamado por:** `src/App.tsx`
**Régua:** `genFailReport.test.ts`; lista de campos enviados em `ia.camposEnviados.contract.test.ts`.

### `src/utils/goldenGlitchtama.ts`
**Dono de:** o 🌟 Golden Glitchtama (+5% de progresso por 30 dias, soma com o 🌀; §P5-BB-DEMORA). Funções puras. **Régua:** `goldenGlitchtama.test.ts`, `functions/api/save.goldenGlitchtama.test.js`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const GOLDEN_GLITCHTAMA_EMOJI = '🌟';` — constante. 🌟 GOLDEN GLITCHTAMA (dono; portado de 'feat/membership-mensal' em 01/12/2026, só o item).
- `const GOLDEN_GLITCHTAMA_JANELA_MS = 30 * 24 * 60 * 60 * 1000;` — constante; 30 dias em ms — duração do buff após o uso.
- `const GOLDEN_GLITCHTAMA_BUFF_PCT = 5;` — constante; 5 (%).
- `function sanitizeGoldenUsadoEm(v: unknown, nowMs: number = Date.now()): number | undefined` — função; número finito positivo, truncado; se estiver mais de 24 h no futuro vira `nowMs`; senão `undefined`.
- `function sanitizeGoldenCarry(v: unknown): number` — função; número finito positivo limitado a 0,999; qualquer outra coisa vira 0.
- `function goldenExpiraEm(usadoEm: number | undefined): number | undefined` — função; `usadoEm + GOLDEN_GLITCHTAMA_JANELA_MS`, ou `undefined` sem `usadoEm` válido.
- `function goldenBuffAtivo(usadoEm: number | undefined, nowMs: number): boolean` — função. Dentro da janela de 30 dias.
- `function goldenDiasRestantes(usadoEm: number | undefined, nowMs: number): number` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `function aplicarBuffGolden(ganho: number, carry: number, ativo: boolean): { bonus: number; carry: number }` — função. Devolve só o BÔNUS (+5% do ganho, com carry) — o chamador soma ao ganho já buffado pelo Glitchtama comum.
- `function converterDouradoEmComum(inv: Record<string, number>): Record<string, number>` — função. D-72 (dono, 07/12/2026): com um 🌟 ativo, o pop-up oferece CONVERTER um 🌟 da pastinha em 🌀 (nunca o contrário).

### `src/utils/natalMissoes.ts`
**Dono de:** as regras puras do evento de Natal: `natalAtivo(dayKey)`, `diasJogadosEmDezembro(dias)`, `fundoNatalLiberado(dias)` (10 dias).
**Chamado por:** `MapPage.tsx`, `NatalSheet.tsx`. **Régua:** `functions/api/natal.test.js` (paridade com `_natal.js`).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const NATAL_META_DIAS = 10;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/natal.ts`
**Dono de:** os prêmios de Natal no cliente: ids, saneadores, aplicação da resposta do servidor, cura de posse, avisos pendentes. O cliente nunca concede sozinho.
**Chamado por:** `App.tsx`, `GameStateContext.tsx`, `cloudSave.ts`. **Régua:** `src/components/NatalSheet.render.test.tsx`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const NATAL_FUNDO_ID = 'natal-fundo';` — constante. Prêmios do Natal no cliente (§P3-NATAL).
- `const NATAL_MOLDURA_ID = 'natal-moldura';` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const NATAL_CAIXA_ID = 'furn-natal-caixa';` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const NATAL_CAIXAS_ID = 'furn-natal-caixas';` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const NATAL_GUIRLANDA_ID = 'furn-natal-guirlanda';` — constante. Convite de amigo: 3 convidados válidos ('natalConvite.ts').
- `const NATAL_ARVORE_ID = 'furn-natal-arvore';` — constante. Premium (assinar durante o evento).
- `const NATAL_PISCA_ID = 'furn-natal-pisca';` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const NATAL_NEVE_ID = 'natal-fundo-neve';` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const NATAL_PREMIOS: readonly string[] = Object.keys(POSSE);` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface NatalEstado` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface NatalInfo { dias: string[]; premios: string[]; presentes: number; convidados?: number; /** Premium retirado por reembol…` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `const sanitizeNatalDias = (raw: unknown): string[] =>` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `const sanitizeNatalIds = (raw: unknown): string[] => (Array.isArray(raw) ? NATAL_PREMIOS.filter(id => raw.includes(id)) : []);` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `const sanitizeNatalConvidados = (raw: unknown): number => (Number.isSafeInteger(raw) && (raw as number) > 0 ? Math.min(raw as num…` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `const sanitizeNatalPresentes = (raw: unknown): number => (Number.isSafeInteger(raw) && (raw as number) > 0 ? (raw as number) : 0);` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `function curarPosseNatal<S extends NatalEstado>(estado: S): S` — função. Garante a posse de todo id em 'natalPremios' (ex.: renascimento).
- `function aplicarNatal<S extends NatalEstado>(atual: S, info: NatalInfo): S` — função. União com a resposta do servidor (nunca tira nada).
- `function natalPendentes(s: Pick<NatalEstado, 'natalPremios' | 'natalAvisados'>): string[]` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `function marcarNatalAvisados<S extends NatalEstado>(s: S, ids: readonly string[]): S` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `function assinarNatal(o: Ouvinte): () => void` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `function publicarNatal(saveId: string, corpo: unknown): void` — função; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/natalCatalogo.ts`
**Dono de:** o catálogo visual (chunk lazy) dos prêmios de Natal: fundo, moldura, duas decorações. Arte final aprovada (01/12/2026).
**Chamado por:** `catalogosNovos.ts`, `EarlyAccessAvisoModal.tsx`. **Régua:** `src/assets/artMaps.contract.test.ts`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const NATAL_FUNDO: ShopItem =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const NATAL_FUNDO_CENARIO =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const NATAL_MOLDURA: AvatarFrame =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const NATAL_CAIXA = peca(NATAL_CAIXA_ID, 'Caixa de presente', 'Gift Box');` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const NATAL_CAIXAS = peca(NATAL_CAIXAS_ID, 'Pilha de presentes', 'Gift Stack');` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const NATAL_GUIRLANDA: ShopItem =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const NATAL_ARVORE: ShopItem =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const NATAL_PISCA: ShopItem =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const NATAL_NEVE: ShopItem =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const NATAL_NEVE_CENARIO =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const ARTE_NATAL_DECOR: Readonly<Record<string, string>> =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const PISCA_NATAL: Readonly<Record<string, readonly [string, string]>> =` — constante. Quadros das luzes alternadas, derivados da arte aprovada.
- `const ARTE_NATAL_ACESA: Readonly<Record<string, string>> = { [NATAL_PISCA_ID]: piscaAceso };` — constante. Arte usada com a luz apagada ('PetStageBrilhos').

### `src/utils/leituraOraculo.ts`
**Dono de:** a leitura local do oráculo (sem IA) usada pelo onboarding e pela retomada do rookie. **Exports:** `lerOraculo(dados)` → `{ r, input }`, tipo `DadosLeitura`.

### `src/utils/rookiePendente.ts`
**Dono de:** os dados da leitura do rookie grátis que falhou de vez, só no aparelho, com prazo de 7 dias. **Exports:** `ROOKIE_PENDENTE_PRAZO_MS`, `guardarRookiePendente`, `lerRookiePendente` (apaga o vencido), `apagarRookiePendente`, `rookieDaLeitura`. **Chamado por:** `SoulmonOnboarding.tsx`, `App.tsx`.

### `src/utils/surveyAck.ts`
**Dono de:** a marca do `survey-ack` pendente da pesquisa da Vesca. **Exports:** `marcarSurveyAckPendente`, `confirmarSurveyAck`. O ack só sai no sucesso do POST do save (`GameStateContext`).

### `src/utils/memberPack.ts`

Entrega no save do pacote mensal da assinatura (`applyMemberPack`, uma vez por número de pacote).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const MEMBER_PACK_ITEMS: Readonly<Record<string, number>> =` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const memberPackGrant = (n: number): string => 'member_pack_${n}';` — função; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/driveConquista.ts`
Conquistas do Drive em 4 degraus (S45, 06/12/2026): `DRIVE_DEGRAUS` (simples 20, duplos 190, triplos 44, todos 273), `driveDegrausAbertos(defeatedElements)` e `driveChavesPagaveis` (os que pagam Créditos: `drive-1` = 10, `drive-2` = 15). Só deriva; quem decide e paga é o servidor (`functions/api/_conquistaCreditos.js`). Cliente: `claimConquistaCreditos` em `utils/entitlements.ts`, chamado por um efeito do `App.tsx`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `interface DriveDegrau { n: 1 | 2 | 3 | 4; key: string; ids: readonly string[]; creditos: number }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/sleepBusy.ts` (06/12/2026, S43)
**Dono de:** SONO × ATIVIDADE, o sentido inverso do `wakeToEnter.ts`: `soulmonBusyKind` (descida idle `dungeonAway` ou missão da Feira `guildMission` = Soulmon fora), `scheduledSleepDue` (o sono agendado só deita quando a atividade acaba) e `sleepBusyCopy` (PT/EN). Atalho declarado no cabeçalho: o agendamento vive em memória e acaba com a atividade por qualquer motivo; passeio e foco não entram.
**Chamado por:** `src/App.tsx` (`handleSleep` pergunta quando ocupado, o sono automático da janela não deita durante a atividade e fica agendado, e um intervalo de 15 s deita ao concluir) e `src/components/SleepBusyPrompt.tsx`.
**Régua:** `src/utils/sleepBusy.test.tsx`.
**Regra de negócio:** decisão do dono de 06/12/2026 (S43), junto do `REGISTRO-DE-DECISOES.md` §329.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `type BusyKind = 'descent' | 'mission';` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface BusySignals` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface SleepBusyCopy { title: string; question: string; schedule: string; later: string }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/sleepOutcome.ts` (06/12/2026, S48)
**Dono de:** a escolha SONHO ou PESADELO ao acordar, PURA e por semente: `dreamChance(fração)` = `clamp(0,5 + DREAM_K·(f − 0,5), DREAM_MIN, DREAM_MAX)` (k 0,8; limites 0,15 e 0,85), `goalFraction(feito, meta)` (sem meta = 0,5), `outcomeSeed(dia, saveId)`, `sleepOutcome(semente, fração)`, `recordOutcome`/`recordedOutcome` (UMA decisão por noite em `NightmareState.outcomes`, idempotente, sem reroll).
**Chamado por:** `src/App.tsx` (portão do começo do dia: 'nightmare' abre o `NightmareBattle`; 'dream' abre o sonho da noite, que paga `GOOD_DREAM_HONOR` uma vez). Substitui o ciclo "1 sonho bom a cada 6 pesadelos"; um `goodDream` pendente de save antigo ainda é colhido uma vez. Espelho do campo no servidor: `functions/api/_nightmares.js`, paridade em `functions/api/save.nightmares.test.js`.
**Régua:** `src/utils/sleepOutcome.test.ts`.
**Regra de negócio:** decisão do dono de 06/12/2026 (S48); spec `docs/design/SONHOS-TELA-CHEIA.md`.
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const DREAM_K = 0.8;` — constante. Inclinação: f=1 → 0,90 (limitado a 0,85); f=0,5 → 0,5; f=0 → 0,10 (limitado a 0,15).
- `const DREAM_MIN = 0.15;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const DREAM_MAX = 0.85;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const MAX_OUTCOMES = 14;` — constante. Quantas noites decididas o save guarda (higiene; só a de hoje importa).
- `type SleepOutcome = 'dream' | 'nightmare';` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
### `src/utils/conquistaCosmeticos.ts`
Cosméticos do nível 3 das conquistas (S45, 06/12/2026): `CONQUISTA_DECOR` liga cada decoração (`conq-vitrine`, `conq-portal`, `conq-tapete`, `conq-lampada`, `conq-pedestal`) a uma conquista; `conquistaDecorPendente` e `conceder` (idempotente) põem o item em `ownedFurniture` quando o nível 3 (ou o degrau 4 do Drive) é alcançado. Itens em `shop.ts` (`CONCESSOES_ITEMS`), nunca à venda (`isConquistaReward`).
**Chamado por:** `src/App.tsx` (efeito de decoração pendente). **Régua:** `src/utils/conquistaCosmeticos.test.ts`.

### `src/utils/agendaSave.ts` (06/12/2026, Planejar o dia F1)

**Dono de:** o dado puro da grade do dia (`GameState.agenda`): tipos, normalize tolerante, recorrência por dias da semana, skips, o check por dia (`done: {id, day}[]`, sem pontos) e o cálculo das atividades de hoje. Dado sensível (contrato no padrão do Caderno).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const AGENDA_MAX_ITEMS = 100;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const AGENDA_MAX_SKIPS = 200;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const AGENDA_MAX_NAME = 80;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const AGENDA_MAX_DONE = 200;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const DAY_END = 1440;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `const AGENDA_ROW_H = 64;` — constante. Geometria da grade (a tela e 'agendaLanes' concordam nela): 1 h = 'AGENDA_ROW_H' px; bloco nunca menor que 'AGENDA_MIN_BLOCK_PX'.
- `const AGENDA_MIN_BLOCK_PX = 44;` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `type AgendaRepeat = 'once' | number[];` — tipo. 'once' = vale só em 'day'; lista = dias da semana (0 = domingo).
- `interface AgendaItem` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface AgendaSkip { id: string; day: string }` — tipo; sem comentário no fonte (assinatura acima; ler o corpo).
- `interface AgendaState { items: AgendaItem[]; skips: AgendaSkip[]; done: AgendaSkip[] }` — tipo. 'done': check do compromisso POR DIA (dono, 08/12/2026): recorrente volta desmarcado no dia seguinte; não pontua.
- `const EMPTY_AGENDA: AgendaState = { items: [], skips: [], done: [] };` — constante; sem comentário no fonte (assinatura acima; ler o corpo).
- `function normalizeAgenda(raw: unknown): AgendaState` — função. Tolera lixo: descarta o que não tem a forma; nunca lança; ausente = agenda vazia.
- `const weekdayOfDay = (day: string): number =>` — função. Dia da semana (0 = domingo) de um 'YYYY-MM-DD', sem fuso.
- `function agendaDoDia(agenda: AgendaState | undefined, day: string): AgendaItem[]` — função. O plano de um dia, CALCULADO: recorrentes do dia da semana + só-hoje do dia − pulos; por horário.
- `function agendaLanes(items: readonly AgendaItem[]): Map<string, { lane: number; lanes: number }>` — função. Coluna de cada bloco: blocos que se sobrepõem ficam lado a lado (sem bloqueio).
- `function upsertItem(agenda: AgendaState, item: AgendaItem): AgendaState` — função. Cria ou troca um item (mesmo id = substitui); re-normaliza, então o teto e a forma valem sempre.
- `const skipOn = (agenda: AgendaState, id: string, day: string): AgendaState =>` — função. "Só hoje": pula UMA ocorrência (a recorrência segue).
- `const removeItem = (agenda: AgendaState, id: string): AgendaState =>` — função. "Sempre": apaga o item e os pulos dele.
- `const isDone = (agenda: AgendaState, id: string, day: string): boolean => (agenda.done ?? []).some(d => d.id === id && d.day === …` — função. Marca/desmarca o compromisso NESSE dia (passado inclusive).
- `const toggleDone = (agenda: AgendaState, id: string, day: string): AgendaState =>` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `const newAgendaId = (now: number, n: number): string => '${now.toString(36)}-${(n % 1000).toString(36)}';` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `function splitCrossMidnight(item: AgendaItem): AgendaItem[]` — função. Salvar com fim antes do início = bloco que cruza a meia-noite: vira 2 (início–23:59 e 00:00–fim, a 2ª no dia seguinte).
- `const AGENDA_HABIT_CATALOG_ID = 'proposito-planejar-dia';` — constante. Marca de "já semeei o hábito" (nunca re-adiciona, nem se removido): devolve se precisa inserir o hábito agora.
- `function agendaSeedAction(state: { agendaSeeded?: boolean; activities: ReadonlyArray<{ catalogId?: string | null }> }): 'none' | …` — função; sem comentário no fonte (assinatura acima; ler o corpo).
- `async function adotarHabitoAgenda<T>(d: carregar: () => Promise<Record<string, T | undefined>>; commit: (item: T) => number; marc…` — função. O efeito de adoção do hábito, testável: carrega o catálogo (falha = não marca nada, tenta de novo depois), tenta inserir e SEMPRE marca depois (cota cheia inclusive), para não insistir.

### `src/utils/dayMarks.ts` (06/12/2026, Sapo e Grilo no "Comprometer-se com o dia")

**Dono de:** a regra pura do sapo (Eat the Frog, Chave do Brejo `brejo`) e do grilo (2 minutos, Chave Relâmpago `relampago`): `MarkKind`, `MARK_KEY`, `COACH_SAPO_GRILO` (flag em `grants` do tutorial), `markId`/`withMark`. ⚰️ `newMarkKeys`/`markKeyGrants` saíram em 08/12/2026 (D-84, regra da chave do dono): o compromisso só grava o marcador; a chave se pega no card da Oficina, que já abre com o item marcado escolhido, e a escolha feita lá grava o marcador no item (`markInDayPlan` em `dayPlan.ts`, sem confirmar o dia).
**Dados:** `DayPlan.frogId?`/`cricketId?` em `utils/dayPlan.ts` (clamp: o id precisa estar em `picked`; 1 de cada; espelho em `functions/api/_dayPlan.js`, régua de paridade em `dayPlan.parity.test.js`). `focusBoard.ts` ganhou `keyReceiptId`/`keysCreditedOn` (a Oficina lê o mesmo recibo e não dá a chave de novo no dia).
**Régua:** `src/utils/dayPlan.marks.test.ts`.
**Regra de negócio:** `docs/specs/SPEC-SAPO-GRILO-COMPROMETER.md` (decisões do dono, 06/12/2026).
**Exports acrescentados na sincronização 09/12/2026 (lote 4; descrição = comentário do fonte; existência e export conferidos por script em 09/12/2026 por doc-verificador):**
- `const MARK_KINDS: readonly MarkKind[] = ['frog', 'cricket'];` — constante; sem comentário no fonte (assinatura acima; ler o corpo).

### `src/utils/dreamScene.ts` (06/12/2026, S47)
**Dono de:** a arte da cena do sonho: `dreamSceneArt(seed, idDoSonho)` (o `cena-<id do sonho>.webp` do próprio sonho em `src/assets/dream/` quando instalado; senão uma `cena-sonho-*` genérica pela semente; mesma geometria 2:1 do `strollScene.ts`), `dreamOfNight(rest, dia)` (o sonho coletado naquela noite, de `dreamDates`) e `dreamSceneSeed`. O ITEM achado é a arte do card do sonho (`DREAM_ART`, `dreamArt.ts`), com o emoji só de reserva.
**Chamado por:** `src/App.tsx` e `src/components/DreamScene.tsx`.
**Régua:** `src/components/DreamScene.render.test.tsx`.
**Sync 09/12/2026 (`3990a1eb3`):** reexporta de `strollScene.ts` a geometria compartilhada com o Passeio: `SCENE_RATIO`, `SCENE_GROUND_Y`, `SCENE_PLAYER_X`, `SCENE_FOUND_X`, `panOffsetPx`.

### `src/utils/diaAtipico.ts`
**Dono de:** a lista `diaAtipico` do save (SPEC-v5 §4, dia atípico) e a forma que ela pode ter; contadores (2 por semana seg–dom, 1 `poupou` por mês civil) são DERIVADOS da lista, nunca guardados. Espelho no servidor: `functions/api/_diaAtipico.js` (paridade travada em `diaAtipico.parity.test.js`).
**Delta 08/12/2026 (D-33, SPEC-v5 §4.3):** o dia atípico respondido (`pts > 0`) rende, na virada (`dailyReset.ts`), +1 **comida neutra** `NEUTRAL_FOOD_EMOJI` = `🥖` (`constants/labels.ts`), "Pão simples"/"Plain Bread" (`ItemsWindow`), arte `items/food-neutra.png` (`ITEM_ART`). Fora de `FOOD_BY_CATEGORY`: `feedFood` dá zero atributo, só sobe a fome; entra na aba Comida da Mochila. Servidor: `save.js` não filtra chaves de `foodInventory`, então a chave já é aceita (o teto anti-fraude do inventário segue para o PR6 da SPEC). Régua: `diaAtipico.test.ts`.
**Exports:**
- `DiaAtipico` — `{ day, sim, esc: 0|1|2, poupou?, pts: 1|2 }`.
- `DIA_ATIPICO_MAX = 16`, `DIA_ATIPICO_POR_SEMANA = 2`.
- `semanaDe(day)` — segunda-feira da semana do dia.
- `sanitizeDiaAtipico(raw, nowMs)` — só a forma (dia real e não futuro, sem repetir, limites por semana/mês, `pts` coerente com `sim`, as últimas 16); nunca lança. Usado pelo `hydrateSave`.
- `usosNaSemana(lista, day)` — usos da semana seg–dom do dia.
- `deveOferecerDiaAtipico({ lista, day, nadaMarcado, inicioJanela, minutosAgora })` — o pop-up abre (PR5): nada marcado, sem resposta no dia, uso na semana, do lembrete de dormir (30 min antes da janela) até a meia-noite. O dia é o LOCAL do aparelho (`playerDayIso(d, undefined)`), a mesma chave que a virada lê.
- `registrarDiaAtipico(lista, { day, sim, esc, temEscudo }, nowMs)` — grava a resposta (o uso conta aqui); `poupou` = "mais ou menos" com algum escudo e o mês livre.
- `protecaoDoDia(lista, day)` — `'ileso'` | `'poupou'` | `null`; lido pela virada (`dailyReset.ts`), que protege o dia via `protectDaySemGastar` (`habitRhythm.ts`) e soma o `pts` do dia ao peso do medidor (`creditGauge`, mesmo teto diário).
**Sync 09/12/2026 (`3990a1eb3`):** `DIA_ATIPICO_ANTECEDENCIA_MIN = 120` — o pop-up (`DiaAtipicoModal`) abre desde 2 h antes do início da janela de sono; o push de deitar segue 30 min antes.
