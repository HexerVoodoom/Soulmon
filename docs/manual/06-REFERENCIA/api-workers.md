# Referência — functions/api e workers

> **Dono:** doc-redator-referencia · **Data:** 29/12/2026 (delta `c8c639d0..8aba8c29`: ver «Sincronização 29/12/2026» no fim); anterior: 09/12/2026 (lote 4, delta `34c8a1b0..8922e34a`: ver «Sincronização 09/12/2026 (lote 4)» no fim); anterior: 09/11/2026 (delta `5229b1be..62f204e1b`: ver «Sincronização 09/11/2026» no fim — `_bossShards.js` novo, `feedback.js` retenção 30 dias e `FEEDBACK_RL`, `_dayCounters.js` `enforceArenaLadder`/`RETURN_EVERY`, `_feira.js` Selo, `_aiGuard.js` forma `@elemento`, `_billing.js`/`_entitlements.js` molduras `grantFrame`/`frames`, `_rankings.js` `soul-barrage-2`, `generate-sprite.js` `HF_*` exportados, `public/sw.js` acervo de assets; `functions/gm/*` NÃO foi apagado); anterior: 29/10/2026 (delta `f3acead1..b93f75e93`: `chat.js` — cotas, kill-switch e ferramentas; `community.js` 1166 linhas — apelido único, reroll, replay do `match`, simulados; `generate-sprite.js` 865 linhas — regeração paga, chroma, tetos de teste; `save.js` — `baseRevision`/409 (ADR-004), `enforce*` e ip-hash; `account.js` — vínculo anonimizado e ranking/Rift/apelido; `guild.js` 850 linhas — Guerra, Casa/Loja, prédios do clã e a **Feira LIGADA em 29/10/2026**; `_combate.js` — `shieldCap` do DoT; `_gates.js` — novos limiares do Vínculo e ids da Forja; módulos novos `_buildingQuests`, `_focusLoot`, `_forge`, `_lojaCla`, `_nightmares`, `_spriteRegen` e as páginas `functions/gm/*`); anterior: 07/10/2026 (sincronização `e3d55bb8..e71061b8`, Combate v3 PR1–PR18, prédios, missões, avatar: `_duel.js`: SPECIAL_FAMILY_IDS, lexOf, elementoDoBasico); anterior: 30/09/2026 (delta `ae366480..5edfcfba`: `_admin.js` `logAdminDenied`, `_duel.js`/`_duel.d.ts`, `community.js` 771 linhas com `duelStart`/`forfeit`, `account.js` textos de `NOT_INCLUDED` em inglês); anterior: 30/09/2026 (sincronização `8e6d0d9a..ae366480`: `_admin.js` ×3/40, `_auth.js` `normalizeEmail`/`bearerToken`); anterior: 29/09/2026 (Guilda completa, delta `38c3ccb5..b657a340`: `guild.js` 572 linhas com as ações `guildThread`/`guildGesture`/`guildRaidHit`/`guildRewards`/`guildClaim`; `_coop.js` 1024 linhas (Bosque, fio, marés, Feira, cartão do membro, participação); `_profile.js` 94; `community.js` 689 (as ações `coop*` viraram aliases); `account.js` 792 (exporta e apaga o que é da Guilda); `metrics.js` 789 (seis eventos `guild_*`)); anterior: 22/09/2026 (3ª sincronização do dia, delta `cd66940f..cf6315e1`: `_entitlements.js` **704 linhas** com `REBIRTH_SPRITE_RESET_FIELD` e `resetSpriteLifetimeOnRebirth` (#62) e a lápide do "tabela ausente é o estado de produção" (o D1 foi aplicado, #65); `_aiGuard.js` **388 linhas** com a nota de que só o RENASCIMENTO zera `perAccountLifetime` de sprite; as entradas de `account.js` (SteamID, #54) e da rota `action=rebirth-reset` já entraram em `cf6315e1`; anterior: 2ª sincronização do dia: delta `a6c1cd8a..592e2c14`, QA Rodada 2 — `_coop.js` completa, `_accountTombstone.js` `gateTombstone`/`readTombstone`, `_auth.js` `authTime`/`authStatus`/`tombstone`, `save.js` releitura antes da renovação, `subscribe.js`/`fcm-subscribe.js` `saveIdAutorizado` + CORS `Authorization`, `_pushIdentity.js` expulsa apagada, `account.js` `coopLeave`/`pidDeAmigo`/`via: 'index+scan'`, `_entitlements.js` `podarOrderDetails`/`ORDER_HISTORY_MAX`/`ehViolacaoDeChave`, `_aiGuard.js` `perAccountByTier`, `community.js` `CLOSED_SEASON_TTL` + 410, `_redact.js` `keep`/`YEAR_OR_HOUR`, `push-scheduler.js` `AGE_DAY_BASE_UTC`, 410 em `billing`/`entitlements`/`generate-sprite`) · **Estado:** verificado em 29/12/2026 por doc-verificador (só as passagens do delta c8c639d0..8aba8c29; o restante não foi relido); anterior: verificado em 01/10/2026 por doc-verificador (delta `bcfe7ca6..e3d55bb8` — nenhum arquivo de `functions/` mudou; só `public/sw.js` (bump de `CACHE_VERSION`, número não repetido aqui); nenhuma linha mudou); anterior: verificado em 22/09/2026 por doc-verificador (delta `cd66940f..cf6315e1` — `wc -l` refeito em `_entitlements.js` 704, `_aiGuard.js` 388, `account.js` 745; `resetSpriteLifetimeOnRebirth`, o ramo `rebirth-reset` e a nota do cabeçalho do `_aiGuard.js` conferidos no fonte); anterior: verificado em 22/09/2026 por doc-verificador (delta `a6c1cd8a..592e2c14` — as entradas acima conferidas símbolo a símbolo contra o fonte, `wc -l` refeito em `community.js` 908, `_entitlements.js` 659, `_aiGuard.js` 379, `account.js` 683, `_coop.js` 182; anterior no mesmo dia: delta `f4086ce0..a6c1cd8a`, QA Rodada 1 — seções tocadas conferidas símbolo a símbolo contra o fonte: `account.js` (ordem do `delete-confirm`, lápide, sprites, `via`), `save.js` (410), `entitlements.js` (404 na ação desconhecida, `typeof saveId`), `subscribe.js`/`fcm-subscribe.js` (`desindexarInscricao`), `metrics.js` (`source` 4, `active_days`, `notes.retained`), `_entitlements.js` (tier derivado), `_pushCopy.js` (D0 `null`), `_pushIdentity.js` (`pushidx`), `_redact.js` (cep/data/celular curto), `_accountTombstone.js`; anterior: delta `f02a3166..4a8b8049`, execução das respostas #11–#39 — seções tocadas conferidas símbolo a símbolo: `account.js`, `entitlements.js`, `subscribe.js`, `fcm-subscribe.js`, `_entitlements.js`; anterior: mecânico completo; delta `dc72579e..9875477b` conferido símbolo a símbolo, sha a sha)
> **Sincronização 09/12/2026 (`34c8a1b0..3990a1eb3`, lote 1):** exports reconferidos no arquivo e entradas ajustadas em _diaAtipico, _widgetFrames, _indicacao/_freeSlot/_freeGen (código de criador, D-102, `44cb2a720`). Estado recarimbado pelo doc-verificador (lote 1).
> **Estado:** verificado em 29/12/2026 por doc-verificador (só as passagens do delta c8c639d0..8aba8c29; o restante do doc não foi relido); anterior: verificado em 09/12/2026 por doc-verificador (amostra dirigida de 40 blocos de exports + leitura do inventário; resto: cobertura mecânica de nomes); anterior: escrito em 09/12/2026 por doc-redator-referencia (lote 4), verificado em 09/12/2026 por doc-verificador (lote 4); anterior: verificado em 09/12/2026 por doc-verificador (lote 1: delta 34c8a1b0..3990a1eb3, áreas Hunt/DreamScene/Hoje/dia atípico/codigos de criador/Strolls/widgets/voz; demais áreas do delta pendentes); anterior: verificado em 16/11/2026 por doc-verificador (delta `b0c1e59c..6b7773143` conferido símbolo a símbolo contra o fonte; só o que o diff tocou); anterior: verificado em 09/11/2026 por doc-verificador (delta `5229b1be..62f204e1b` conferido símbolo a símbolo contra o fonte; só o que o diff tocou); anterior: verificado em 02/11/2026 por doc-verificador (sincronizado até 5229b1be); anterior: verificado em 29/10/2026 por doc-verificador (delta `f3acead1..b93f75e93` — `wc -l` das rotas e módulos citados, `grep -n "^export"` dos módulos novos, `GUILD_ACTIONS` e `AI_LIMITS` lidos no fonte, `FEIRA_CHEFE_DESDE` e `shieldCap` confirmados no diff de `7b5e8ca172` e `063a692379`); anterior: verificado em 30/09/2026 por doc-verificador (delta `ae366480..5edfcfba` — `wc -l functions/api/community.js` → 771, `_duel.d.ts` → 15; `grep -n "^export"` de `_duel.js` (11) e `_admin.js` (9, com `logAdminDenied`) contra a lista; constantes `DUEL_*` e `duelStats` lidos no fonte; `duelStart`/`match`/`matchContext`/`settleMatch`/`forfeitPending`/429/409 conferidos em `community.js`; `NOT_INCLUDED`/`plan()` de `account.js` em inglês; corrigidos: fórmula literal de `atk`, `matchContext` não checa cota, rótulo do item de sprite); anterior: verificado em 30/09/2026 por doc-mantenedor (sem verificador independente nesta sessão: verificação própria, símbolo a símbolo por `grep` contra o fonte — `_admin.js`, `gmTools.ts`, `corvoAdocao.ts`, `AreaTopBar.tsx`, `npcScale.ts`, `attributes.ts`; só as seções tocadas; delta `8e6d0d9a..ae366480`); anterior: verificado em 29/09/2026 por doc-mantenedor (sem a ferramenta Agent nesta sessão: verificação própria, símbolo a símbolo por `grep` contra o fonte — exports de `_coop.js`/`guild.js`/`_profile.js`, módulos novos de `src/`, constantes e chaves de KV; delta `38c3ccb5..b657a340`, só as seções tocadas; `docsManual`/`docsSemMentira` verdes)
> **Verificação:** `npx tsc -p tsconfig.server.json --noEmit && npx vitest run functions/api workers` — cada rota e cada `_*.js` foi lido no corpo, não só no comentário de cabeçalho.
> **Não cobre:** regra de negócio em profundidade (→ `02-REGRAS-DE-NEGOCIO.md`), o schema D1/KV completo (→ `07-DADOS-E-SAVE.md`), como fazer deploy do worker (→ `08-INTEGRACOES-E-DEPLOY.md`).
> **Precedência:** código > teste > `CLAUDE.md` > este documento. Onde discordarem, o código está certo e este doc tem defeito.

## Índice
- [Rotas HTTP (functions/api/*.js exportando onRequest*)](#rotas-http)
  - [`account.js`](#functionsapiaccountjs) · [`billing.js`](#functionsapibillingjs) · [`chat.js`](#functionsapichatjs) · [`community.js`](#functionsapicommunityjs) · [`config.js`](#functionsapiconfigjs) · [`entitlements.js`](#functionsapientitlementsjs) · [`fcm-subscribe.js`](#functionsapifcm-subscribejs) · [`generate-sprite.js`](#functionsapigenerate-spritejs) · [`metrics.js`](#functionsapimetricsjs) · [`save.js`](#functionsapisavejs) · [`sprite-image.js`](#functionsapisprite-imagejs) · [`subscribe.js`](#functionsapisubscribejs) · [`suggest-tasks.js`](#functionsapisuggest-tasksjs) · [`transcribe.js`](#functionsapitranscribejs)
- [Módulos internos (`_*.js`)](#módulos-internos)
  - [`_admin.js`](#functionsapi_adminjs) · [`_accountTombstone.js`](#functionsapi_accounttombstonejs) · [`_aiGuard.js`](#functionsapi_aiguardjs) · [`_auth.js`](#functionsapi_authjs) · [`_billing.js`](#functionsapi_billingjs) · [`_branchLegacy.js`](#functionsapi_branchlegacyjs) · [`_bond.js`](#functionsapi_bondjs) · [`_coop.js`](#functionsapi_coopjs) · [`_duel.js`](#functionsapi_dueljs) · [`_entitlements.js`](#functionsapi_entitlementsjs) · [`_kv.js`](#functionsapi_kvjs) · [`_pushArt.js`](#functionsapi_pushartjs) · [`_pushCopy.js`](#functionsapi_pushcopyjs) · [`_pushIdentity.js`](#functionsapi_pushidentityjs) · [`_pushTargets.js`](#functionsapi_pushtargetsjs) · [`_rateLimit.js`](#functionsapi_ratelimitjs) · [`_redact.js`](#functionsapi_redactjs)
- Rotas e módulos acrescentados em 29/10/2026: [`_buildingQuests.js`](#functionsapi_buildingquestsjs) · [`_focusLoot.js`](#functionsapi_focuslootjs) · [`_forge.js`](#functionsapi_forgejs) · [`_lojaCla.js`](#functionsapi_lojaclajs) · [`_nightmares.js`](#functionsapi_nightmaresjs) · [`_spriteRegen.js`](#functionsapi_spriteregenjs) · [`functions/gm/*`](#functionsgm-páginas-do-gm)
- [workers](#workers) — [`fcm.js`](#workersfcmjs) · [`push-scheduler.js`](#workerspush-schedulerjs) · [`webpush.js`](#workerswebpushjs)

## Convenções desta página

**Auth** cita o que `_auth.js`/`_entitlements.js` exigem: `authorizeSaveAccess` é **fail-open** sem `FIREBASE_PROJECT_ID` (aceita qualquer chamada — proteção migratória); `requireVerifiedOwner`/`requirePaidTier` são **fail-closed** (sem a variável, 503 — nunca abrem). **Rate limit** cita o bucket de `_rateLimit.js` (memória do isolate, amortecedor de CUSTO, não trava de segurança — ver o cabeçalho do próprio arquivo). **KV** cita o namespace: a maioria usa `kv(env)` (`SOULMON_SAVES`/`DIGIAPP_SAVES`, resolvido por `_kv.js`); `subscribe.js`/`fcm-subscribe.js`/`push-scheduler.js` usam `env.PUSH_SUBSCRIPTIONS`, um namespace **diferente**.

---

## Rotas HTTP

### `functions/api/account.js`
**Rota:** `/api/account` · **Métodos:** `OPTIONS`, `GET`, `POST` (via `onRequest` genérico — inventário lista `[Options, ANY]`).
**Dono de:** exportação (`action=export`) e exclusão (`action=delete-request` + `action=delete-confirm`) dos dados do titular guardados no servidor.
**Auth:** `requireVerifiedOwner` (`_auth.js`) — **FAIL-CLOSED**, diferente do resto do app. Sem `FIREBASE_PROJECT_ID`, as duas ações respondem **503 `auth-unavailable`** em vez de abrir (comentário: "indisponível é melhor que perigosa" — o `saveId` é SHA-256 de e-mail por algoritmo público, então fail-open aqui seria "apague a conta de qualquer um cujo e-mail eu conheça").
**Rate limit:** nenhum próprio (a rota é rara por natureza — exportar/excluir conta).
**Grava/lê:** `kv(env)` — lê `<saveId>` (save), `profile:<saveId>`, `pid:<pid>`, `gifts:<saveId>`, `ent:<saveId>`, `rank:<season>:<saveId>` (via varredura `rank:` limitada a `MAX_SCAN_PAGES=20`); na exclusão, APAGA save/profile/pid/gifts/ranks, MINIMIZA o entitlement (remove uso — `aiLifetime`/`adDate`/`adCount` — mantém tier/créditos/`consumedOrders`/`orderDetails`), e limpa menções ao `saveId` em `friends[]` de outros perfis (varredura limitada de `profile:`). `ord:<orderId>` (comprovante de compra) NÃO é tocado — declarado na resposta em `naoIncluido`. **Push (21/09/2026, decisão #23 do QA GERAL; reescrito em `a6c1cd8a`, QA Rodada 1):** `deletePushSubscriptions` lê o **índice inverso `pushidx:<saveId>`** (`lerIndice`/`chaveDoIndice` de `_pushIdentity.js`) e apaga só os membros cujo VALOR tem `saveId` igual ao do titular (o índice aponta, não prova) — custo fixo ≤ 1 + 16×2 + 1 operações, sem `list`; devolve `{ deleted, scanned, via: 'index' | 'index+scan' | 'scan' | 'none' }`. **`index+scan` (desde `592e2c14`, QA Rodada 2):** índice CHEIO (`Object.keys(idx.keys).length >= PUSHIDX_MAX`) pode ter expulsado uma inscrição antes de a expulsão passar a apagá-la junto, então cai na varredura TAMBÉM (log `account.delete.push-index-full`); o caso normal continua O(1). ⚰️ A varredura por prefixo (`PUSH_PREFIXES`, teto `MAX_SCAN_PAGES`) ficou como **fallback** só quando o índice não existe (conta inscrita antes de 22/09/2026 que nunca reabriu o app) — estourava o teto de subrequests do Worker com ~900 inscrições, depois de o save já ter sido apagado. Registro sem `saveId` (gravados até 21/09/2026) fica fora do alcance nos dois caminhos e o cliente segue chamando os `DELETE` por aparelho (`revokePushBeforeDelete` em `src/utils/accountData.ts`). Falha no namespace de push não derruba a exclusão (melhor-esforço, log `account.delete.push-index-failed`/`push-scan-failed`). **Sprites de IA (`a6c1cd8a`):** `collectSprites` lista por prefixo COM o saveId `sprite:img:<saveId>:*` e `sprite:lock:<saveId>:*` e extrai de cada cache o token `sprite:blob:<token>` da URL `/api/sprite-image?k=` (`SPRITE_TOKEN`); os três prefixos são REPETIDOS aqui (não importados — `generate-sprite.js` não os exporta e importar a rota arrastaria o provedor), com teste de paridade. Blob cujo cache falhou ao gravar é órfão e fica declarado em `NOT_INCLUDED` (item `sprite:blob:* orphan / image at the provider`, rótulo em inglês desde `5edfcfba`). O `export` lista as chaves de sprite em `sprites`. **Lápide (`a6c1cd8a`):** `writeTombstone` (`_accountTombstone.js`, `del:done:<saveId>`, 30 dias) é gravada ANTES da primeira destruição; toda rota que autoriza em nome do `saveId` responde 410 enquanto ela viver (desde `592e2c14` via `authorizeSaveAccess` — e login posterior à exclusão REABRE, ver `_accountTombstone.js` › `gateTombstone`). **Grupo cooperativo (`592e2c14`, QA Rodada 2 `04-dados-r2` §1.3):** `collect` lê `grupoDe` (`_coop.js`) e `plan().apaga` lista `coop:<gid>` (a vaga), `coopOf:<saveId>` e `coopCk:<gid>:<saveId>`; o passo **3b** chama `coopLeave` (o mesmo de "sair" com um toque — reversível, por isso vem antes da primeira destruição) — sem isso o membro apagado virava fantasma e a meta (`members.length × 5`) nunca mais fechava; a resposta traz `executado.coopLeft` e o log `grupoCooperativoDeixado`. **Exportação sem `saveId` de terceiro (`592e2c14`, `04-dados-r2` §2.3):** `profile.friends[]` e `state.friends[]` saem como **pid público** (`pidDeAmigo` → `amigosComoPids`; só leitura — amigo sem pid aleatório é OMITIDO, nunca substituído pelo hash derivado `publicIdFor`, que é calculável), e o export rotula as chaves `<saveId> (save)`/`profile:<saveId>`; era a única rota que devolvia saveId alheio (até 5 por conta). `NOT_INCLUDED` ganhou `del:done:<saveId>` (marca de 30 d; entrar de novo reabre) e `ord:steam:own:<appid>:<steamid>`. **Licença Steam APAGADA (22/09/2026, decisão do dono #54):** ⚰️ `ord:steam:own:<appid>:<steamid>` era retida **5 anos** e agora sai na exclusão — o `orderId` de uma licença Steam **é** a chave, e ela carrega um **SteamID64, identificador de TERCEIRO**; a justificativa fiscal da política §8 cobre comprovante de compra, não licença de posse (não há transação nossa). As chaves são **DERIVADAS** de `ent:<saveId>.consumedOrders` (`steamLicenseKeysOf`, filtro por prefixo `steam:own:`) — sem `list`, sem saber o SteamID de antemão; `collect` devolve `steamLicenseKeys`, `plan().apaga` as lista (e `plan().sobrevive` **deixou** de listá-las), o **passo 5b** as apaga, e o **passo 6** filtra a mesma string de `consumedOrders`/`orderDetails` do entitlement minimizado — apagar só a chave reteria o SteamID pela porta de trás, já que o `ent:` sobrevive. `tier`/`credits` **não** são recalculados (o direito pago fica). A resposta traz `executado.licencasSteamApagadas` e o log, `steamLicensesDeleted`. **Preço aceito:** perde-se a trava "um Steam, uma conta" para quem apagou a conta. Régua: `functions/api/account.steamLicense.qa2.test.js` (6). `ord:<orderId>` de Play/cortesia **continua sobrevivendo**. `COPY.deleteReady`/`deleteDone` reescritos (⚰️ "vai sentir sua falta"/"foi bom cuidar de você" — `02-narrativa-r2` A1/A14). **Ordem do `delete-confirm`** ("o que pode falhar vai primeiro"): 0 token · 1 `collect` · 2 lápide · 3 `friends[]` alheios (única varredura que ainda pode estourar — se estourar, `clearTombstone` e 500, retry com o mesmo token) · **daqui nada lança** (`tentar` por passo, falhas em `executado.falhou`) · 3b `coopLeave` · 4 push por índice · 5 sprites (blob → img → lock) · 6 minimizar `ent:` · 7 `rank:*`/`gifts:`/`pid:`/`profile:` · 8 **o save por último** · 9 o token de confirmação sai só se `falhou` estiver vazio (senão o retry em 15 min ainda vale). A resposta traz `executado.inscricoesDePushApagadas`, `spritesApagados`, `falhou`; o log traz `pushVia`, `spritesDeleted`, `tombstoneTtlSeconds`, `failedSteps`. ⚰️ Até `f4086ce0` o save era o PRIMEIRO delete e a varredura de push vinha depois — retry encontrava 404 com o token ainda válido.
**Textos (delta `ae366480..5edfcfba`):** os rótulos `what` de `NOT_INCLUDED` (`sprite:blob:* orphan / image at the provider`, `del:done:<saveId> (deletion marker)`, `third parties`) e as strings de `plan()` em `apaga`/`minimiza` (menções na lista de amigos, inscrições `push:*`/`fcm:*`, `coop:<gid>`, resgates `coopClaim:*`/`coopHit:*`, `minimiza` do `ent:`) passaram a INGLÊS; os campos `pt-BR`/`en` de cada item ficam como estavam. Nenhuma lógica mudou.
**Guilda (29/09/2026):** `export` traz `coopExport` — `coopOf`, os próprios `coopCk` e `coopFio`, `grupo { id, name, joinedAs, myDistinctDays, myLastThreadDay, myHitsThisWeek }` e `recompensas { claimedWeeks, guildScenes, shellWeeks, raidWeeks, carriedThreadDays }` (existem mesmo sem guilda, G12) — **nunca** saveId nem nome de outro membro, nunca o dano; `delete-confirm` chama `coopLeave(..., { exclusao: true })` e `apagarClaims`, e o inventário diz o que expira por TTL (`coopHit`, até 21 dias).
**Mudanças de 14/10 a 25/10/2026:** (1) **o vínculo da compra é ANONIMIZADO, não preservado** — REGISTRO §49, decisão do dono de 14/10/2026 ("excluiu a conta, paga de novo"): o passo 5c chama `anonimizarClaims` (`_entitlements.js`) e reescreve o dono de cada `ord:`/`order_claims` (e do `grant:`) para a sentinela `deleted` (`CLAIM_EXCLUIDA`), sem saveId nem e-mail; o `ent:` minimizado vira `tier: 'demo'`, `credits: 0` (só a cortesia segue `paid`) e guarda `aiLifetime.sprite`, `aiForms`, `aiRegen`, `rebirthSpriteResetAt` — o que falhar fica em `consumedOrders` para o retry; (2) **APAGA ranking, Rift e apelido** (QA beta3 R1): `rkme:<jogo>:<período>:<saveId>` e a linha `rk:*`, `riftlayers:<mês>:<saveId>` (3 meses), `rift-pending:`/`rift-paid:` e `nick:`/`nickof:`; (3) **APAGA o e-mail do titular** gravado em `sprite:img:*` (`collectSprites` devolve `emails`; o export o mostra).
**Erros:** `400 Invalid save ID` · `500 storage-not-bound` · `{401|403|503} auth-unavailable|unauthenticated|forbidden` (de `requireVerifiedOwner`) · `409 confirmation-required` (delete-confirm sem token válido, ou expirado após 15 min) · `400 Unknown action`.
**Régua:** `functions/api/account.test.js` (21 `it(`; dois deles, desde `42b07bec`, cobrem o push por `saveId`) + desde `592e2c14`: `account.coopExport.qa2.test.js` (3 — exclusão tira do grupo, export sem saveId alheio `not.toContain`, pid omitido) + desde `a6c1cd8a`: `account.deleteConfirm.qa.test.js` (13 — sprites, paridade dos prefixos, lápide primeiro/save último, estouro da varredura de amigos desfaz a lápide, falha irreversível não lança, 410 três segundos depois, lápide expirada reabre a porta, 1.500 inscrições alheias em ≤ 40 operações sem `list`, fallback sem índice, índice ilegível) e `account.pushScan.qa.test.js` (5 — paginação por cursor, igualdade estrita do `saveId`, KV de push fora não derruba a exclusão).
**Chamado por:** `src/utils/accountData.ts` (`requestExport`, `requestDelete`, `confirmDelete`) → `src/components/AccountDataSection.tsx`.

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestOptions` (function) — preflight CORS.

### `functions/api/billing.js`
**Rota:** `/api/billing` · **Métodos:** `OPTIONS`, `POST`.
**Dono de:** verificação de compra no SERVIDOR, para as duas lojas (Play e Steam), numa rota única — pergunta à PRÓPRIA loja se o comprovante existe e está pago antes de conceder benefício.
`{ id, action: 'reserve' }` responde `{ slot }`; a geração só vale para quem tem vaga (`_freeSlot.js`). **Auth:** `authorizeSaveAccess` (fail-open sem `FIREBASE_PROJECT_ID`) — impede creditar a compra numa conta que não é a de quem está comprando.
**Rate limit:** nenhum próprio nesta rota (o custo caro está em `_billing.js`, que fala com Play/Steam).
**Grava/lê:** `kv` via `_entitlements.js` (`applyVerifiedPurchase`, `claimOrder` — `ord:<orderId>` amarra o comprovante a UMA conta, `ent:<saveId>` recebe `tier`/`credits`). Não lê/escreve save do jogo.
**Mudanças de 11/10 a 21/10/2026:** (1) **assinatura** (`soulmon_member_1m`/`6m`/`12m` desde §P5-ASSINATURA-1, 01/12, + `3m` em 08/12 (D-61); trimestral removido; `ent.subs` + `ent.sub` com plano e `since`; resposta ganha `subPlan`, `subSince`, `memberActive`): `handleSubscription` verifica em `purchases.subscriptionsv2` (`verifyPlaySubscription`), trava a cadeia com `claimOrder`, grava só `ent.sub` (`applySubscriptionState`) e reconhece na Google; nunca concede tier nem Créditos; (2) `BILLING_DISABLED` → `recusaSeLojaFechada` (`503 billing-disabled`, só para comprovante novo ou de outra conta); (3) `409 already-consumed` (consumível já consumido e fora dos `consumedOrders`); (4) `403 beta-closed` e `entView` (beta-full continua `paid`).
**Erros:** `400 Unknown action|Unknown provider|Invalid save ID` · `500 Storage not bound` · `{401|403|410} unauthenticated|forbidden|account-deleted` (via `authStatus`, desde `592e2c14`) · `503 billing-not-configured|billing-misconfigured` · `502 steam-unreachable|verification-failed` · `400 unknown-product|missing-token|unsupported-transaction` · `409 order-in-use` (comprovante já resgatado por outra conta) · `403 account-mismatch` · default `402` (a loja não confirmou o pagamento).
**Régua:** `functions/api/billing.test.js`, `billing.play.test.js`, `_billing.test.js`, `_billing.steamRefund.test.js`, `rtdn.test.js` (a mesma cadeia da assinatura), `killSwitch.test.js`.
**Chamado por:** fluxo de loja do cliente (Android IAB / Steam).

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestOptions` (function) — preflight CORS.
- `onRequestPost` (const) — POST `?action=verify[&provider=play|steam]` embrulhado por `comEntitlementLegivel` (`ent:` ilegível = 503 com log, não 500).
- `PRODUCTS` (const) — reexport de `_billing.js`: catálogo de produtos aceitos.

### `functions/api/chat.js`
**Rota:** `/api/chat` · **Métodos:** `OPTIONS`, `POST`.
**Dono de:** conversa do jogador com o pet — prompt de sistema montado por branch/humor/maturidade/`aiSettings`, memória de sessão (3 trocas), contexto numérico allowlisted, as defesas contra prompt injection do bloco `customKeywords` e, desde `01b649ce` (21/09/2026), a cláusula **SAFETY** no fim do prompt: sobrepõe tudo (inclusive o bloco NEVER, o estilo do usuário e o personagem) quando a pessoa fala de querer morrer/se ferir/sumir — o modelo sai da voz do pet e responde em três frases (ouvi → isto é maior que eu, sou um personagem → procure hoje uma pessoa real/serviço/linha de apoio), NUNCA se oferece como razão para ficar, nunca cita telefone/serviço/site (a lista curada é do produto, em `src/components/ChatBox.tsx`), com contra-lista de figuras de linguagem ("tô morrendo de sono") para não quebrar personagem à toa. É instrução de prompt — probabilística, não garantia; o casamento determinístico no servidor está recomendado, não implementado. No mesmo commit `contextBlock` parou de entregar DURAÇÃO ao modelo: a linha de `bond >= 10` ("together for a long time") saiu e `daysAway` vira "just came back… you have no idea how long it was" — a mesma regra de `welcomeBack.ts`.
**Agente (11/10/2026):** com `actions: true` (só o chat aberto) a resposta pode trazer `actions[]` — ferramentas PROPOSTAS (`_chatActions.js`: `TOOLS`, `sanitizeToolCalls`, teto `MAX_ACTIONS`) e filtradas pelo portão de intenção `intentAllows` contra a ÚLTIMA mensagem; o prompt ganha `ACTIONS_BLOCK`, `GAME_QA_BLOCK` e os trechos da base de conhecimento (`_chatKnowledge.js`, `searchKnowledge`); nada grava, o cliente confirma. O modelo vem de `_llm.js` (`callChatModel`: Groq `openai/gpt-oss-120b`, reserva Gemma no Workers AI da Cloudflare, `RESERVA_MODEL`, até 7.000 neurônios por dia (`RESERVA_TETO_DIA`, chave KV `chat-reserva:<dia UTC>`); `CHAT_MODEL` troca o Groq sem deploy). `maxTokens` 260 com ações ou feedback, 120 sem.
**Auth:** `authorizeSaveAccess` ANTES do balde por minuto (L07-03: com o balde primeiro, um anônimo com o `id` da vítima o esgotava) e depois o portão `guardAiRequest` (bucket `chat`) com o `preAuth` já verificado.
**Rate limit:** cota de IA via `_aiGuard.js` (`AI_LIMITS.chat = { perAccount: 15, perAccountByTier: { demo: 15, paid: 20 }, global: 250, perMinute: 4 }`, 29/10/2026; ⚰️ 120 / 20000 até a release/beta-1, custo zero — REGISTRO §32); `perMinute` é `perMinuteGate` (memória do isolate), sem `_rateLimit.js` direto.
**Grava/lê:** `kv` via `_aiGuard.js` (contadores `ai:chat:*`); nenhuma escrita de conversa (a memória é da sessão do cliente, nunca persiste no servidor).
**Erros:** `400 Message required` · `503 chat-disabled` (`CHAT_DISABLED`, antes de qualquer cota) · `500 AI not configured` (sem `GROQ_API_KEY` **e** sem `GEMINI_API_KEY`) · `{401|403|410}` de `authorizeSaveAccess` (inclui `403 beta-closed`) · `429` com `response` (a frase cansada `AI_BUSY_MESSAGE`) para `ai-rate-limit` e para `ai-busy` (Groq no limite e reserva no teto do dia) · `{status} {reason}` de `guardAiRequest` (429 `ai-daily-limit`, 503 `ai-daily-budget-reached`, etc.) · `502 ai-upstream` (4xx do provedor nas duas tentativas) · `500 AI service error` (a cota é DEVOLVIDA via `gate.release`) · `500 Internal error`.
**Régua:** `functions/api/chat.memoria.test.js`, `chat.promptInjection.test.js`, `chat.actions.test.js`, `chatActions.parity.test.js`, `chatKnowledge.stale.test.js`, `killSwitch.test.js`, `costCeiling.test.js`.
**Chamado por:** `src/components/ChatBox.tsx` (a maior superfície de texto livre do produto).

**Exports adicionais (cobertura 09/12/2026):**
- `CHAT_DAILY_LIMIT_MESSAGE` (const) — fala PT/EN devolvida (200, `limited: true`) quando passa das 20 mensagens/dia do plano grátis; sem erro nem cobrança.
- `sanitizeCustomKeywords(input, maxLength)` (function) — deixa `customKeywords` usável como preferência e inofensivo como instrução: neutraliza marcadores estruturais, vira uma linha só, corta em `maxLength` (120); não censura conteúdo.
- `clampTemperature(input, padrao)` (function) — `temperature` limitada a 0..2; não-número = 0,85.
- `CHAT_MEMORY_TURNS` (const) — 3; trocas de memória de sessão aceitas (o limite é do servidor).
- `sanitizeChatHistory(raw, minimize)` (function) — mantém as últimas 3 trocas (6 mensagens), 500 chars cada; fala do usuário passa por `minimize`; não-array = `[]`.
- `sanitizeChatContext(raw)` (function) — filtra o contexto do pet enviado pelo cliente para campos conhecidos; inválido = `null`.
- `sanitizeBehavior(raw)` (function) — filtra o resumo de comportamento (por categoria e por parte do dia, listas fechadas); inválido = `null`.
- `characterBlock(character)` (function) — monta o bloco de personalidade do prompt a partir de arquétipo e polos de traço (`low`/`mid`/`high`); vazio sem personagem.
- `detectCreateIntent(message)` (function) — `@deprecated`; reconhece pedido explícito "criar atividade/tarefa/hábito" (verbo e substantivo como palavras inteiras, sem negação) e devolve `{name}` ou `null`; não alimenta mais ação (só o teste do C8).
- `onRequestOptions` (function) — preflight CORS (204 com `CORS`).
- `onRequestPost` (function) — POST /api/chat: corpo vazio = 400, limite diário, sanitiza entradas e chama o LLM (`_llm.js`).

### `functions/api/community.js` (1166 linhas — `wc -l`, 29/10/2026; 820 em 02/10/2026, com o opt-out da lista pública; 771 em 30/09/2026, com o duelo fantasma; 689 em 29/09/2026, depois de `guild.js` e `_profile.js` saírem dele; 908 em 22/09/2026, 1045 em 10/09/2026)
**Rota:** `/api/community` · **Métodos:** `OPTIONS`, `GET`/`POST` roteados por `?action=` (inventário lista `[Options, ANY]`).
**Dono de:** perfis públicos, Tournament (PvP assíncrono), Biblioteca (diretório + amigos + presentes) e, até a Guilda, o modo Cooperativo (Fase 4.3) — hoje as ações `coopCreate`/`coopJoin`/`coop`/`coopCheckin`/`coopLeave` são só ALIASES que chamam `handleGuild` de `guild.js` (envelope antigo `{ group }`, erros com as palavras antigas; nenhum cliente as chama, só os testes de servidor). Ações: `profile` (POST), `players`/`player`/`opponents` (GET), **`duelStart`** (POST, novo) e `match` (POST), `rank`/`seasonResult` (GET), `closeSeason` (POST, admin), `trophies` (GET), `friends` (POST, até 5), `gift`/`gifts` (POST/GET, 20 bits, 1×/dia por amigo; `gifts?claim=1&ack=1` não apaga e `giftsAck` (POST, até 50 `gids`) apaga o confirmado — L03-01, 21/10/2026), `coopCreate`/`coopJoin`/`coop`/`coopCheckin`/`coopLeave`.
**Opt-out da lista pública (02/10/2026, TORC-5):** `isHidden(p)` (`p.publicHidden === true`) é a régua única. `profile` POST grava `publicHidden` (booleano; ausente herda o gravado) e responde `publicHidden`; trocar o valor apaga, em melhor esforço, as URLs `players`/`rank`/`seasonResult` do cache de borda deste ponto de presença. Escondido sai de `players`, `player` (`found:false`), `opponents`, `rank`/`seasonResult`, `friends` (adicionar → 404; o `friends[]` de terceiros omite), `gift` (`from: ''`) e `matchContext` (`404 opponent unavailable`). `rank&id=<saveId>` (autorizado por `denyUnlessOwner`) devolve também `me` com o lugar de quem saiu, e essa chamada não é cacheável (`onRequest`).
**De 19/10 a 28/10/2026:** (1) **Apelido único** — `POST nickname { id, name }` reserva o nome (`claimNick`/`nickKey` de `_profile.js`, índice `nick:<minúsculas>` + `nickof:<saveId>`, sem diferenciar maiúsculas; `409 name taken` com `nameTaken: true`, `400 invalid name`); `profile` devolve `nameTaken` e mantém o nome anterior. (2) `GET names?prefix=` — sugestões por prefixo de pelo menos 2 letras (devolve só apelidos, no máximo 8, e quem tem `publicHidden` não aparece; balde pesado). (3) O perfil público ganhou `artLine` (`_artLine.js`), `spriteUrl` (`spriteUrlOrNull`: só `/api/sprite-image?k=…` ou a allowlist do CDN) e `element` (id por regex); `opponents` e `match` devolvem o sprite do oponente (`loadDuelSideWithSprite`; o do simulado vem de `sim:sprite:<id>`). (4) **Reroll dos 3 oponentes** — `opponents?reroll=1` sorteia de novo UMA vez entre combates (`reroll:<saveId>`, TTL 1 dia, apagado em `settleMatch`); a 2ª tentativa é `429 reroll used`; a resposta traz `rerolled`. Falha do KV no `get` da trava PROPAGA (antes liberava um 2º reroll); o `delete` em `settleMatch` segue best-effort, com `console.warn` (REGISTRO §374). (5) **Torneio idempotente (QA-4/QA-5, 26/10):** o reenvio do MESMO `match` devolve `last.res` com `replayed: true` sem gastar partida; oponente que sumiu cancela sem custo (`404 opponent unavailable` + `cancelled: true`, `refundOpenDuel`). (6) **Simulados (M11):** `agendarSimuladosDia` roda (preguiçoso, `waitUntil`) em `players`/`player`/`opponents`/`rank`/`seasonResult`/`duelStart`/`match`; toda resposta passa por `stripSimulated`; `closeSeason` pula simulado (o troféu desce ao próximo real) e `gift` para simulado é aceito SEM efeito. (7) `closeSeason` compara a chave por `secretEquals` (exportado de `metrics.js`).
**Duelo fantasma (combate v3, PR5, 06/10/2026):** `opponents` devolve `{ opponents: [{...perfil público, duel: { level } | null}], me: { duel }, matchesLeft }` — SEM semente e SEM a ficha inteira (+1 leitura de KV por oponente, `loadDuelSide`; falha parcial = `duel: null`). `loadDuelSide(saveId)` lê o SAVE no KV (`getWithMetadata`), deriva `duelSide(state, { maxLevel: maxLevelFor(metadata.f, now) })` (teto S1) e devolve `null` se o save sumiu ou está ilegível; `loadDuelSides(mySave, oppSave)` devolve `{ res }` com `409 save unavailable` (o do próprio jogador) ou `404 opponent unavailable` ANTES de gastar a partida. `matchContext()` valida ator (`denyUnlessOwner`) e oponente (pid → saveId, não a si mesmo, `pvpEnabled` dos dois) e zera o contador do dia se virou o dia; é compartilhado por `duelStart` e `match`. `duelStart` carrega as duas fichas, faz `forfeitPending` de duelo anterior, recusa `429 daily limit` se a cota acabou, sorteia `seed` com `crypto.getRandomValues`, gasta a partida, grava `myRank.pending = { opp, oppSave, seed, at, sides: { me, opp } }` (a ficha CONGELADA) e responde `{ seed, me, opp, matchesLeft }` com `me`/`opp` = `duelSide` (`combatant`, `special`, `fx`). `match` aceita `{ id, opponentId, taps?, forfeit? }` (`cheers` ainda é lido como apelido antigo de `taps`): com duelo aberto usa a semente e a ficha do SERVIDOR; `forfeit:true` ou passar de `DUEL_PENDING_MS` fecha como derrota (`forfeit:true`, `myScore:0`, `oppScore:100`); sem duelo aberto (cliente antigo) ou aberto antes do v3 (sem `sides`) lê as fichas agora; `forfeit` sem duelo aberto → **409 `no open duel`**; a luta vem de `simulateDuel` e a resposta traz `won`, `draw`, `outcome` (`'win'|'loss'|'draw'`), `myScore`/`oppScore` (% de vida no 1º nocaute) e `duel: { events, me, opp }`. `settleMatch({ id, oppSave, me, opp, myRank, outcome })` é o dono único dos pontos (+20/−8 o ator, −4/+10 o oponente) e do `lifetimePoints` monotônico (WP4.13); no **empate** só grava o rank do ator (a partida conta) e NINGUÉM ganha ou perde pontos; `forfeitPending` fecha um `myRank.pending` como derrota.
**Auth:** `authorizeSaveAccess` nas 6 ações que exigem dono (ver comentário do CORS); `id` de entrada é sempre o saveId do PRÓPRIO dono — alvos de outra pessoa chegam como `pid` público, resolvido pelo índice `pid:<pid>`. `closeSeason` usa `SEASON_ADMIN_KEY` (segredo próprio, fora de `_auth.js`). **Desde `592e2c14` a recusa usa `authStatus(auth)` e a lápide chega aqui:** conta apagada → **410 `account-deleted`** com `deletedAt` no corpo (QA Rodada 2, `01-seguranca-r2` §1.3 — sem isso o segundo aparelho recriava `profile:`/`pid:` 3 s depois da exclusão); o cliente (`src/utils/community.ts`) chama `reagirContaExcluida` no 410.
**Formas de um amigo (31/10/2026, REGISTRO §210):** `GET forms&id=<meu saveId>&friend=<pid>` — autenticada (`denyUnlessOwner`), só se o amigo estiver na lista de quem pede (senão `403 not friends`, igual para escondido/inexistente). Lê `spriteLibrary.sprites` do save do amigo (`_formHistory.js` › `formsFromSaveState`, ≤ 8, só `{stage, spriteUrl, element, date}`, URL por `spriteUrlOrNull`). Balde leve. Teste: `community.forms.test.js`.

**Rate limit:** `_rateLimit.js` com dois baldes — `HEAVY_LIMIT` (20/min/IP) para `players`/`opponents`/`rank`/`seasonResult` (varrem até 300 chaves de KV) e `LIGHT_LIMIT` (120/min/IP) para o resto. Acerto de cache de borda (`caches.default`, TTL 60s, só nas ações `CACHEABLE_ACTIONS = {players, rank, seasonResult}`) conta como o balde leve, não o pesado.
**Grava/lê:** `kv(env)` — prefixos `profile:<saveId>`, `pid:<pid>` (índice reverso), `rank:<season>:<saveId>` (agora com `pending` do duelo aberto quando há), `gifts:<saveId>`, `closed:<season>` (marca "já premiei" do fechamento de season — **`CLOSED_SEASON_TTL` = 400 d desde `592e2c14`**, ⚰️ era a única chave imortal por acidente, uma por mês; só precisa sobreviver ao retry do cron e a `rank:<season>:*`, 120 d) e, via `_coop.js` (desde `592e2c14`: `COOP_*`, `lerGrupo`/`gravarGrupo`/`renovarPrazos`/`lerCheckins`/`gravarCheckins`/`rolarSemana`/`grupoDe`/`coopLeave` importados de lá — ⚰️ `coop:checkins:...` nunca foi prefixo; são `coop:<gid>`/`coopOf:`/`coopCode:`/`coopCk:`), o grupo cooperativo. Nenhuma resposta pública devolve `saveId` (há teste travando).
**Erros:** `429` (rate limit, com `Retry-After`) além dos erros específicos de cada ação (não listados individualmente aqui — ver o corpo do arquivo por ação).
**Régua:** `functions/api/community.test.js`, `community.coop.test.js`, `community.duelo.test.js`, `community.directoryConsent.test.js`, `community.playerOracle.test.js`, `community.pvpGate.test.js`, `bond.parity.test.js`.
**Avisos do arquivo:** o check-in cooperativo é uma AFIRMAÇÃO do cliente ("cumpri minha meta hoje"), não verificação do servidor — recalcular `dailyGoalFor` no servidor seria o footgun 9. O que sai da resposta do grupo é só um booleano por membro ("apareceu hoje") e o progresso agregado — NUNCA quanto cada um contribuiu (item 4.2 do `PLANO-EVOLUCAO.md`: 31,3% relatam efeito psicológico negativo de comparação).

**Exports adicionais (cobertura 09/12/2026):**
- `GIFT_ACK_LEASE_MS` (const) — 10 min: validade da trava D1 de presente entregue em modo ack; sem `giftsAck` nesse prazo outro aparelho pode receber de novo.
- `PLAYER_SEARCH_MIN` (const) — 2: mínimo de caracteres da busca de jogadores.
- `PLAYER_SEARCH_MAX` (const) — 10: máximo de resultados.
- `PLAYER_SEARCH_SCAN` (const) — 30: chaves lidas por chamada.
- `PLAYER_SEARCH_Q_MAX` (const) — 24: teto do termo.
- `PLAYER_SEARCH_LIMIT` (const) — rate limit da busca por conta: 30 por 60 s.
- `onRequestOptions` (function) — preflight CORS.

### `functions/api/config.js`
**Rota:** `/api/config` · **Métodos:** `OPTIONS`, `GET`.
**Dono de:** configuração PÚBLICA do servidor — `authRequired` (o app de desktop precisa saber se deve exigir login), `transcribeAvailable` (`!!env.GROQ_API_KEY` desde 19/10/2026; ⚰️ era `SUPABASE_PROJECT_ID`+`SUPABASE_ANON_KEY` — o cliente usa para NÃO desenhar o botão de microfone) e, desde 11/10/2026, `billingDisabled` e `chatDisabled` (os kill-switches de `_killSwitch.js`, para a UI esconder a loja e o chat).
**Auth:** nenhuma — rota pública, cacheável (`Cache-Control: public, max-age=300`).
**Rate limit:** nenhum.
**Grava/lê:** nada — só lê `env.FIREBASE_PROJECT_ID`/`env.GROQ_API_KEY`.
**Erros:** nenhum caminho de erro (sempre 200).
**Régua:** `functions/api/config.test.js`.
**Chamado por:** `desktop/renderer/src/cloudSync.ts` (`isAuthRequired`), e o cliente web para decidir se desenha o microfone do chat.

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestOptions` (function) — preflight CORS.
- `onRequestGet` (function) — GET público de flags: `authRequired` (há `FIREBASE_PROJECT_ID`), disponibilidade de transcrição e demais flags de servidor.

### `functions/api/entitlements.js`
**Rota:** `/api/entitlements` · **Métodos:** `OPTIONS`, `GET`, `POST` (`action=spend` · `action=ad` · `action=grant`, desde `42b07bec` · **`action=rebirth-reset`, desde 22/09/2026, decisão do dono #62**).
**Dono de:** leitura de tier/créditos (`GET`), cortesia do dono (`POST action=grant`, ver abaixo) e gasto (`POST action=spend`) ou recompensa por anúncio (`POST action=ad`, desligado por padrão — só liga com `ADMOB_SSV_ENABLED==='true'`, porque sem Server-Side Verification do AdMob a rota seria farmável com `curl`).
**Auth:** `authorizeSaveAccess` em `spend`/`ad` e no GET; `grant` autentica o ADMIN (`Bearer ENTITLEMENTS_ADMIN_KEY`, `secretEquals` local — cópia consciente da de `metrics.js`), nunca o dono do save.
**Rate limit:** nenhum próprio em `spend`/`ad`/GET (o custo está no KV, não em rede externa); `grant` tem `GRANT_RATE = { limit: 10, windowMs: 60_000 }` por IP (bucket `entitlements-grant`).
**Grava/lê:** `kv` via `_entitlements.js` (`ent:<saveId>`); o GET também roda `auditRefunds` (no máximo 1×/dia por conta) contra `isPlayPurchaseVoided`/`isSteamPurchaseVoided`/`isSteamOwnershipVoided` de `_billing.js`.
**Erros:** `400 Invalid save ID` · `500 Storage not bound` · `{401|403|410} unauthenticated|forbidden|account-deleted` (via `authStatus`, desde `592e2c14`) · `402 insufficient` (spend sem saldo) · `501 ads-not-configured` · `429 daily-cap` (recompensa de anúncio, teto `AD_DAILY_CAP=3`) · `404 Not found` (ação desconhecida no POST, desde `a6c1cd8a`; ⚰️ `400 Unknown action`) · `409 rebirth-not-found` (`rebirth-reset` sem `state.rebirth` no save, desde 22/09/2026).
**Régua:** `functions/api/entitlements.test.js` (28 `it(`, dos quais 8 no `describe` "cortesia (action=grant)" — 404 sem chave, 401 chave errada, concede pago/zero crédito/`courtesy`, idempotente, 429 no teto, `COURTESY_MAX_ACCOUNTS` inválido cai no padrão, 400 só depois da chave, sobrevive ao `auditRefunds`), `entitlements.grant.qa.test.js` (13, desde `a6c1cd8a` — `saveId` array/número → 400 e KV intocado, limites 8/64, Play reembolsada depois da cortesia mantém `paid`, cortesia antes + Play válida depois → `provider: 'play'`, 404 sempre sem chave, 429 na 11ª mesmo com chave errada, comparação exata da chave; e dois `OBSERVADO`: dois grants concorrentes de contas diferentes furam o teto por 1 — KV sem CAS), `_entitlements.test.js`, `_entitlements.ttl.test.js`, `_entitlements.d1Retencao.test.js`.
**Chamado por:** `desktop/renderer/src/cloudSync.ts` (`fetchWallet`), cliente web (loja/carteira); `grant` só por `curl` do dono (nenhum chamador no código: `grep -rn "action=grant" src desktop` vazio, 21/09/2026); **`rebirth-reset` ainda sem chamador no cliente** — a rota existe, quem a chama é trabalho de frontend (ver abaixo).
**Renascimento zera o teto vitalício de sprite (22/09/2026, decisão do dono #62):** `POST /api/entitlements?action=rebirth-reset` com `{ id }` — zera `ent:<saveId>.aiLifetime.sprite` (`_entitlements.js` › `resetSpriteLifetimeOnRebirth`). **Por que existe uma rota para isso:** o rebirth é **de cliente** (`src/utils/rebirth.ts`, `GameState.rebirth` — o servidor nunca o grava), mas o contador vitalício mora em `ent:<saveId>`, que **só o servidor escreve** (é o único limite de IA que o cliente não alcança). O cliente AVISA, o servidor CONFERE. **Três travas**, porque um reset de teto vitalício é dinheiro (26 gerações × ~R$ 0,10): (1) `authorizeSaveAccess` — só o dono do save; (2) **prova no save** — o servidor lê `<saveId>` na KV e exige `state.rebirth` com `at` e `fromStage` não vazios, senão **409 `rebirth-not-found`**; (3) **uma vez por conta** — `rebirthSpriteResetAt` no próprio entitlement (`REBIRTH_SPRITE_RESET_FIELD`), e a 2ª chamada devolve **200 `{ jaFeito: true }`** sem escrever (retry de rede e duplo toque respondem igual, como o `opId` de `spend`). **`aiForms` NÃO é zerado** — é teto por FORMA, e as formas de depois do renascimento são outras; zerá-lo daria 3 gerações extras em cada forma já gerada. ⚠️ A trava (2) é falsificável por cliente adulterado (ele escreve o próprio save) e isso é **aceito**: o dano máximo é **um** reset por conta, que é o que a decisão concede; o que ela fecha é o `curl` sem save renascido. Régua: `functions/api/entitlements.rebirthReset.qa2.test.js` (7).
**Cortesia (21/09/2026, decisão #12 do QA GERAL):** `POST /api/entitlements?action=grant` com `Authorization: Bearer <ENTITLEMENTS_ADMIN_KEY>` e corpo `{ saveId }` — `handleGrant` em `entitlements.js`. **Fail-closed** no padrão de `metrics.js`: sem `ENTITLEMENTS_ADMIN_KEY` no ambiente a rota responde **404** (não 401); chave errada 401; teto por IP (`GRANT_RATE`, 10/min). Desde `a6c1cd8a` (achado B1 da segurança, QA Rodada 1): `saveId` passa por `typeof saveId !== 'string'` ANTES do regex (`RegExp.test` coage — `['id']` e `12345678` passavam e viravam chave de KV), e a **ação desconhecida responde 404 `Not found`**, o mesmo corpo/status do `grant` sem chave (⚰️ era `400 Unknown action`, e a diferença 404/400 confirmava a rota a quem sondava sem chave). Concede `tier:'paid'` via `_entitlements.js:grantCourtesy` → `applyVerifiedPurchase` com `provider:'courtesy'`, `orderId = courtesy:<saveId>` (`courtesyOrderId`; idempotente por construção — a repetição devolve `duplicate:true` sem consumir vaga), **nunca crédito** (`grantCredits: 0`). Teto global `COURTESY_MAX_ACCOUNTS` (padrão `COURTESY_DEFAULT_MAX = 25`; contador `courtesy:count` na KV de saves, só sobe) → **429 `courtesy-cap`**. A resposta e o `GET` público carregam `provider` (`publicView` → `paidProviderOf`) só quando há tier pago. O `auditRefunds` do GET trata `courtesy` como válida (não há loja para perguntar). Uso: `curl -X POST "$APP_URL/api/entitlements?action=grant" -H "Authorization: Bearer $ENTITLEMENTS_ADMIN_KEY" -H "Content-Type: application/json" -d '{"saveId":"<32 hex>"}'`.

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestOptions()` (function) — preflight CORS.
- `onRequestGet` (const) — GET: lê o direito (tier, Créditos, assinatura, molduras) do `ent:<saveId>` do dono autenticado; embrulhado por `comEntitlementLegivel`.
- `onRequestPost` (const) — POST por `?action=` (gasto de Créditos, compra de pacote de Bits `buy-bits`, trocas etc.); o cliente nunca decide valor; embrulhado por `comEntitlementLegivel`.

### `functions/api/fcm-subscribe.js`
**Rota:** `/api/fcm-subscribe` · **Métodos:** `OPTIONS`, `POST`, `DELETE`.
**Dono de:** registro/remoção de token FCM (push nativo Android — a WebView do Capacitor não tem Web Push).
**Auth:** anônima para INSCREVER; desde `592e2c14` (QA Rodada 2) o `saveId` do corpo só é LIGADO ao registro se `authorizeSaveAccess` aprovar — `saveIdAutorizado`, espelho literal do de `subscribe.js` (mesma tabela de saída: sem prova grava sem `saveId`; lápide → 410). O CORS anuncia `Access-Control-Allow-Headers: Content-Type, Authorization`.
**Rate limit:** `_rateLimit.js`, bucket `fcm-subscribe`, `LIMITE_INSCRICAO` de `_pushIdentity.js` (`{limit:10, windowMs:60_000}`) — compartilha o NÚMERO com `subscribe.js`, cada canal com balde próprio.
**Grava/lê:** `env.PUSH_SUBSCRIPTIONS` (namespace diferente de `kv(env)`) — chave `fcm:<hash do token>`, TTL de 1 ano, escreve só quando o registro mudou (`gravarSeMudou`). Desde `42b07bec` (decisão #23) o registro leva **`saveId` opcional** (`VALID_ID` de `_entitlements.js`; inválido é descartado, nunca corrigido; desde `592e2c14` só entra o `dono.saveId` autorizado) — é o campo que `account.js` › `deletePushSubscriptions` usa para apagar a inscrição na exclusão da conta; o worker de push não o lê. Desde `a6c1cd8a`, com `saveId` presente `gravarSeMudou` também escreve o **índice inverso `pushidx:<saveId>`** (mesmo quando o registro não mudou — é assim que inscrição antiga se indexa sozinha na próxima abertura), e o `DELETE` chama `desindexarInscricao` ANTES de apagar a chave.
**Erros:** `400 Invalid JSON|Missing token|Invalid token` · `410 account-deleted` (desde `592e2c14`) · `429` (rate limit).
**Régua:** `functions/api/fcm-subscribe.test.js`, `subscribe.pushidx.qa2.test.js` (cobre as duas rotas).
**Chamado por:** `src/utils/notifications.ts` (`registerForPushNotifications(petName, language, onForeground?, saveId?)`, via `@capacitor/push-notifications`, com `authHeaders()` — `Bearer` — desde `592e2c14`), só no Android nativo.
**Avisos do arquivo:** até 09/09/2026 era cópia parada da irmã (`subscribe.js`) — sem teto de apelido, sem validação de chave, sem rate limit; hoje compartilha `_pushIdentity.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestOptions` (function) — preflight CORS (204).
- `onRequestPost` (function) — registra/atualiza a inscrição FCM (chaves `fcm:*`), atrás do `costGate`.
- `onRequestDelete` (function) — remove a inscrição FCM, atrás do `costGate`.

### `functions/api/generate-sprite.js` (865 linhas — `wc -l`, 29/10/2026; 557 em 10/09/2026)
**Rota:** `/api/generate-sprite` · **Métodos:** `OPTIONS`, `POST`.
**Dono de:** gerar 1 sprite de Soulmon — provedor primário Higgsfield (Soul, com referência de imagem para cadeia de evolução), fallback Gemini (texto puro) se o Higgsfield recusar por política de conteúdo. Republica SEMPRE em `/api/sprite-image?k=...` (nunca devolve `data:` nem URL de outro domínio) e faz dedupe multi-device por resultado (sem TTL) e por requisição em voo (`inflight`, TTL curto).
**Auth:** `requirePaidTier` (fail-closed sem `_entitlements.js` configurado) + `authorizeSaveAccess`; passam também o **admin** (`verifiedAdmin`) e o **beta-full** (`verifiedBetaFull`) quando o tier não é pago; `SPRITE_DISABLED` responde `503 sprite-disabled` ANTES de tudo.
**Rate limit:** cota de IA via `_aiGuard.js` (`AI_LIMITS.sprite`). **Valor no código em 29/10/2026: `{ perAccount: 60, perAccountLifetime: 500, perFormLifetime: 20, globalMonth: 800, globalDay: 40 }` — LIBERADO só para os testes iniciais (decisão do dono, 21/10/2026)**; os valores de produção são `{ perAccount: 6, perAccountLifetime: 15, perFormLifetime: 1, globalMonth: 800, globalDay: 40 }` (release/beta-1, REGISTRO §34: uma geração por forma; `formId` obrigatório → `400 form-id-required`). **01/12/2026:** os valores de produção voltaram ao código (30/11) e `globalDay` passou a **100**. BB (§P5-BB-EXCLUSIVO): teto da forma `bb` é 1 sem multiplicador de admin; conta completa com save do reset e sem BB próprio (`semBBProprio`, `_resetGeral.js`) passa de `bb-birth-only` e do vitalício. §P5-BB-DEMORA: 3 tentativas por dia UTC (`ent.bbDia`, 429 `sprite-bb-daily`), 1 por dia depois de 9 sem entrega (aí direto no `promptFallback`); a refeitura por recusa conta no mesmo teto; sem teto vitalício; a escolha do genérico (`consultar: true` só pergunta) abre depois de uma falha ou 180 s (409 `bb-not-yet`), nunca com a arte guardada, e concede o Golden na mesma escrita a quem aceitar; `save` zera 🌟 sem `ent.bbDourado` e limita a 1; `save` mantém `bbGenerico` (monotônico); até 2 imagens entregues (`ent.bbEntregas`, a 2ª só sem cache); 1 em voo (`ent.bbEmVoo`, 5 min, 202); o `bb` não consome o vitalício e, com o provedor chamado, os tetos globais não voltam. `POST /api/entitlements?action=bb-generic` (conta completa) grava `ent.bbGenerico` (depois disso `bb` = 409 `sprite-bb-generic`) e concede o Golden Glitchtama 1x (`ent.bbDourado`); 409 `bb-delivered` se o exclusivo já saiu. `sprite-admin` release-form `bb` zera tentativas, entrega e escolha (não o `bbDourado`). Depois da cota: `takeIpQuota(…, 'sprite')` (4 por ip-hash/dia, `_ipHash.js`).
**De 14/10 a 26/10/2026:** (1) **Fundo verde + chroma-key no servidor** (`_chroma.js`/`_png.js`: `chromaKeyPng`, `BadChromaError`); modelo por `SPRITE_MODEL` (`alpha` padrão · `flare` · `soul`) e `SPRITE_QUALITY`; o Gemini de IMAGEM só liga com `SPRITE_GEMINI_IMAGE` + uma chave de outro projeto; credencial primária `HF_CREDENTIALS` (`keyId:keySecret`) com `HF_API_KEY`+`HF_SECRET` legados. (2) **"Gerar Soulmon"** (23/10): `regenerate: true` pula o resultado em cache; lock e tetos seguem. (3) **"Gerar de novo" paga** (26/10, REGISTRO §34b): `regenPaid: true` + `opId` — débito de 50 Créditos e cota mensal por forma (`reserveRegen`, `_spriteRegen.js`) ANTES de gerar, devolvidos no `finally` se a imagem não chega (`refundRegen`); só `tier.ok` (conta paga de verdade, senão `402 paid-tier-required`); `SPRITE_REGEN_DISABLED` → `503 sprite-regen-disabled`; erros próprios `409 regen-duplicate` / `regen-refunded` (502) e os de `reserveRegen`. (4) O registro de cache guarda o **e-mail do titular** (`GRAVAR_EMAIL_DO_SPRITE = true`, 26/10; só o GM lê; a exclusão o apaga).
**Grava/lê:** `kv` — blob da imagem em `sprite:blob:<token>` (via `guardarBlob`/`republicar`), chave de dedupe de resultado, e os contadores de `_aiGuard.js`/`ent:<saveId>` (`aiLifetime`/`aiForms`).
**Erros (contrato completo, tabela no cabeçalho do arquivo):** `400` (`prompt required`/`invalid-form-id`/`missing-save-id`) · `401 unauthenticated` · `402` (`paid-tier-required` ou `sprite-lifetime-cap`, este último com `message` PT/EN) · `403 forbidden` · `410 account-deleted` (via `authStatus`, desde `592e2c14`) · `409 sprite-form-cap` (só a forma esgotou, as outras 10 seguem) · `429 ai-daily-limit` · `503` (`sprite-disabled`/`sprite-regen-disabled`/`ai-monthly-budget-reached`/`ai-daily-budget-reached`/`ai-quota-unavailable`/`tier-unavailable`/sem config) · `429`/`403` de `takeIpQuota` e `403 beta-closed` · `500 internal error` · `200 {image, provider?, cached?}` · `202 {pending:true, retryAfter:20}`.
**Régua:** `functions/api/generate-sprite.cap.test.js` (com os números de produção por fixture única), `.dedupe.test.js`, `.release.test.js`, `.tier.test.js`, `.chroma.test.js`, `.regen.test.js`, `.qa.test.js`, `.qa2.test.js`, `.authPrimeiro.qa3.test.js`, `spriteRegen.parity.test.js`, `aiRoutes.release.test.js`.
**Chamado por:** `src/utils/spriteGen.ts` (`requestSprite`), acionado por `src/hooks/useSpriteGeneration.ts` e pela `OraclePage`.

**Exports adicionais (cobertura 09/12/2026):**
- `JANELA_FORMA_BASE_MS` (const) — 20 min: `forma@elemento` pedida logo após `forma` é a MESMA evolução (cliente anterior ao §404), não alternativa nova.
- `onRequestOptions()` (function) — preflight CORS.
- `HF_ROUTES` (const) — rotas do Higgsfield por modelo: `alpha` (`/marketing-studio/image`) e `flare` (`/marketing-studio/image/flare`).
- `spriteModel(env)` (function) — `alpha` (padrão) | `flare` | `soul` a partir de `SPRITE_MODEL`; desconhecido cai em alpha. `spriteQuality(env, model)` (function) — qualidade a pedir ao provedor para o modelo.
- `hfRequestBody(env, model, prompt, referenceImageUrls)` (function) — corpo do POST ao Higgsfield (exportado p/ teste: não pode ter `background`).
- `__setHfPollMs(ms)` (function) — troca o intervalo de polling (padrão 2000 ms); só teste.
- `generateWithProviders(env, prompt, referenceImageUrls)` (function) — tenta Higgsfield e cai no Gemini; devolve `{ image, provider, hfError }` ou lança (erro carrega `refusal` quando foi política de conteúdo).
- `MAX_PROMPT_CHARS` (const) — 12000; teto do prompt vindo do cliente. `referenciasSeguras(request, referenceImageUrls)` (function) — só aceita referências do próprio `/api/sprite-image` (host do cliente nunca é usado).
- `RAW_PREFIX` (const) — `sprite:raw:`; `RAW_TTL_SECONDS` (const) — 30 dias: cópia do sprite bruto guardada para a revisão (`_spriteReview.js`); não vai ao cliente.
- `onRequestPost` (const) — handler POST de geração, embrulhado por `comEntitlementLegivel` (`ent:` ilegível vira 503, nunca 500).

### `functions/api/metrics.js` (789 linhas em 29/09/2026 — a Guilda: `EVENT_SCHEMA` ganhou `guild_create`/`guild_join`/`guild_leave`/`guild_thread`/`guild_raid`/`guild_stage`, com faixas por prop e um contador por `<evento>.<prop>_<valor>`; a leitura da allowlist usa `hasOwnProperty` (M4) para `constructor`/`toString` não passarem; ~749 antes — corrigido de "750" por doc-verificador, `wc -l`, 10/09/2026)
**Rota:** `/api/metrics` · **Métodos:** `OPTIONS`, `GET` (leitura administrativa), `POST` (ingestão de lote) — via `onRequestGet` + `onRequest` genérico (inventário lista `[Options, Get, ANY]`).
**Dono de:** telemetria agregada por DIA — nunca por usuário, nunca com identidade. `POST` recebe um lote (`sanitizeBatch`, allowlist `EVENT_SCHEMA`, até `MAX_EVENTS=100` eventos, corpo até `MAX_BODY_BYTES=16KB`), soma em `applyAggregate` e grava um agregado por dia (`m:<dia>`). `GET` lê uma janela de dias (`dayRange`, teto `MAX_READ_DAYS=92`) e soma (`mergeTotals`), incluindo `summarizeNorthStar`.
**Auth:** `POST` não exige — `batch.id` é validado só em formato e DESCARTADO (nunca vira chave nem log). `GET` exige `X-Metrics-Key` == `env.METRICS_ADMIN_KEY`, comparado em tempo constante; sem a variável configurada, a rota responde **404** (não 401, para não confirmar que existe).
**Rate limit:** `_rateLimit.js`, bucket `metrics` (POST) e `metrics-read` (GET).
**Grava/lê:** `kv(env)`, chave `m:<YYYY-MM-DD>` — um contador por dia, somado de TODOS os usuários; nunca uma chave por usuário.
**Erros:** `400 Invalid range` (GET, com `max_days`) · `404` (GET sem `METRICS_ADMIN_KEY`) · `401 Unauthorized` (chave errada) · `503 Unavailable` (sem KV) · `400`/`413`/outros no POST conforme `sanitizeBatch`.
**Régua:** `functions/api/metrics.test.js`.
**Leitura semanal (21/09/2026, decisão #18 do QA GERAL):** `scripts/metrics-report.mjs` — `METRICS_ADMIN_KEY=… node scripts/metrics-report.mjs [--url $APP_URL] [--to YYYY-MM-DD] [--days 7] [--full]`. Chama este `GET` para os últimos 7 dias e imprime `tabelaDoFunil` (install → onboarding_step → first_task_done → day_active → week_active → retained d1/d7/d30, com `n` e "% do topo" rotulado como aproximado e NÃO-coorte); `--full` anexa o `renderRelatorio` de `tools/metricsReport.mjs` (reusado, não copiado). Sem chave: mensagem e **exit 2**; chave recusada: exit 3. Régua da tabela: `tests/metricsReportFunil.test.ts`.
**Mudanças de `a6c1cd8a` (QA Rodada 1, review 07):** `EVENT_SCHEMA.app_open.source` aceita `0..4` — **4 = `invite`** (`?src=convite`, E0; `OPEN_SOURCE_LABEL = ['direct','push','widget','shortcut','invite']`, o leitor `tools/metricsReport.mjs` acompanha) · `applyAggregate` passa a somar **`week_active.active_days.<n>`** (e por tier) — o campo saía do aparelho, passava pelo schema e MORRIA aqui; é a leitura da hipótese de hábito do E0 ("ativo em ≥ 2 de 4 dias"; `goal_days` mede meta batida, `active_days` mede presença) · `notes` do GET ganhou `retained` ("maior marco cruzado por pessoa, emitido 1× na vida; `d7` = voltou em algum dia de D7–D29; não é retenção por coorte") e `unreadable` virou `['retencao por coorte de instalacao', 'conversao em N dias', 'qualquer serie por usuario']` — ⚰️ a nota antiga listava "D7" como ilegível e contradizia o `retained.d7` do próprio JSON.
**Avisos do arquivo:** o agregado NÃO permite calcular retenção **por coorte de instalação** nem conversão em N dias — não é limitação acidental, é a FORMA do dado (não existe dia de instalação nem identidade guardada); o que existe é `retained.d1/d7/d30` = marco cruzado contado no aparelho e emitido 1× por marco. A resposta do GET declara os dois lados em `notes.retained`/`notes.unreadable`. (⚰️ Até `f4086ce0` esta linha e o próprio `notes.unreadable` diziam "retenção D1/D7/D30" ilegível — errado pela metade.)

**Exports adicionais (cobertura 09/12/2026):**
- `METRICS_PREFIX` (const) — `m:`, prefixo do agregado diário no KV.
- `MAX_DAY_SKEW_DAYS` (const) — 7: defasagem máxima aceita do dia do evento.
- `serverDay` (function) — dia UTC do servidor em YYYY-MM-DD.
- `dayDistance` (function) — distância em dias entre duas datas YYYY-MM-DD; NaN se inválida.
- `sanitizeRecord` (function) — valida um evento contra a allowlist; devolve o registro saneado ou `null`.
- `effortBucket` (function) — balde de esforço do dia: 0 (1–2), 1 (3–4), 2 (5–6), 3 (7–9), 4 (10+); faixa larga contra quase-identificador.
- `WEEK_GOAL_PREFIX` (const) — `week_active`: prefixo do histograma da métrica-norte.
- `NORTH_STAR_GOAL_DAYS` (const) — 4: alvo v1, bater a própria meta em ≥4 de 7 dias.
- `groupByDay` (function) — agrupa eventos por dia (uma leitura+escrita de KV por dia).
- `onRequestOptions` (function) — preflight CORS.
- `METRICS_KEY_HEADER` (const) — `X-Metrics-Key`: cabeçalho do segredo de leitura.
- `secretEquals` (function) — comparação de segredo em tempo aproximadamente constante.

### `functions/api/save.js`
**Rota:** `/api/save` · **Métodos:** `OPTIONS`, `GET`, `POST` (via `onRequest` genérico — inventário lista `[Options, ANY]`).
**Dono de:** cloud save do `GameState` inteiro. `saveId` vem de `?id=` (contrato canônico) ou `body.id` (retrocompat do overlay desktop/APKs antigos — recusa se os dois vierem e divergirem).
**Auth:** `authorizeSaveAccess` (fail-open sem `FIREBASE_PROJECT_ID`).
**Rate limit:** nenhum próprio.
**Grava/lê:** `kv(env)` — chave `<saveId>` = o save inteiro (serializado, teto `MAX_STATE_BYTES=5MB`). Campos `accountTier`/`credits` (`SERVER_OWNED_FIELDS`) são REMOVIDOS do que o cliente manda e sobrepostos com a verdade de `_entitlements.js` na leitura. TTL de 1 ano (`SAVE_TTL_SECONDS`), renovado preguiçosamente na leitura quando o registro passou de `RENEW_AFTER_SECONDS=30 dias`. ⚠️ **A renovação REESCREVE o conteúdo** (o KV não tem "renovar só o prazo" nem compare-and-set): um POST que chegue entre o `getWithMetadata` e o `put` é sobrescrito pelo save VELHO, 200 para os dois lados (`save.concorrencia.qa.test.js`, `04-dados-r2` §3). **Mitigação desde `592e2c14`, não conserto:** o GET RELÊ a chave imediatamente antes do `put` e só renova se o disco ainda tem o MESMO `raw` (`aindaIgual`; senão log `renovação de TTL pulada`) — encolhe a janela ao intervalo `get`→`put`, mesma técnica de `_coop.js` › `renovarPrazos`. A saída para o intervalo de HORAS é a ADR-004, **implementada em 21/10/2026** (`339c66d761`, REGISTRO §160): veja "Revisão" abaixo; a renovação do GET NÃO passa por ela e o `it.fails` daquele arquivo continua aberto de propósito. Logs de recusa levam só `saveIdPrefix` (8 chars), nunca o saveId inteiro.
**Revisão e conflito (ADR-004, 21/10/2026):** a revisão `r` mora no METADATA da chave KV (o valor segue sendo o state JSON cru, então um rollback do código lê igual e volta à revisão 0) junto com `h` (SHA-256 do texto gravado). `GET` devolve `{ found, state, revision }`. `POST` aceita `baseRevision` (inteiro ≥ 0): igual à gravada → grava e responde `{ ok, revision: cur + 1 }`; diferente → **`409 { error: 'conflict', revision }`**, exceto se o `h` gravado for o do mesmo conteúdo (reenvio de um 200 perdido → `{ ok, revision, duplicate: true }`). Sem `baseRevision` (cliente antigo) grava como antes e só loga. O KV não tem compare-and-set: dois POST dentro da janela `get`→`put` (e da consistência eventual) ainda podem passar — a ADR-004 fecha a janela de HORAS, não a de segundos. **Conta nova** (1ª gravação): `takeIpQuota(…, 'newAccount')` (3 por ip-hash/dia) → `429`. **Beta:** `betaGate(env, auth, 'core')` → `403 beta-closed`. **Contadores monotônicos** (o servidor lembra, não valida a descida): `enforceDungeonDaily`, `enforceCheckIns`, `enforceArenaReroll`, `enforceEssenceAway` (`_dayCounters.js`), `enforceEssences` (`_essences.js`), `bumpRiftLayers` (lastro do Endless Rift); e as formas saneadas `sanitizeForge`, `sanitizeBuildingQuests`, `sanitizeDailyMissions`/`Feats`/`FirstTimes`/`MissionsClaimed`, `sanitizeFocusLoot`, `sanitizeDefeatedElements`, `sanitizeDayPlan`, `sanitizeNightmares`, `sanitizeRegenUsed`, `sanitizeFichaJornada`/`enforceImmutableFicha`. 467 linhas — `wc -l`, 29/10/2026.
**Conta apagada (desde `a6c1cd8a`, QA Rodada 1; portão movido em `592e2c14`):** o veredito vem de `authorizeSaveAccess` (`auth.tombstone`, `_auth.js` › `gateTombstone`) — o save só reconfere (`auth.tombstone ?? await gateTombstone(env, saveId, auth.authTime)`) quando a autorização não trouxe o veredito (um `authorizeSaveAccess` substituído em teste): é o endpoint que a lápide existe para proteger e não confia que alguém conferiu por ele. ⚰️ `isAccountDeleted` deixou de ser importado aqui. Lápide vigente → **410 `account-deleted`** com **`deletedAt`** (epoch ms) no corpo, em `GET` e `POST` — o POST recusado ANTES de ler o corpo. **Login posterior à exclusão reabre** (`auth_time` > `tombstone.at`): a lápide sai e a chamada segue — a R1 bloqueava o PRÓPRIO titular por 30 dias (FATAL, `00-skeptic-r2` #1). Vem depois da auth de propósito: quem não é o dono não descobre daqui que a conta existiu. O cliente trata 410 em `src/utils/cloudSave.ts` › `reagirContaExcluida` (classe `deleted` da `CLOUD_SAVE_POLICY`: backup em `CONFLICT_BACKUP`, limpa o local, desloga, grava `ACCOUNT_DELETED_NOTICE` com o `DD/MM` de `deletedAt`).
**Erros:** `400 Invalid save ID|Conflicting save ID|Missing or invalid state` · `500 Storage not bound` · `{401|403} auth.reason` (via `authStatus`) · `410 account-deleted` + `deletedAt` (desde `a6c1cd8a`; corpo com `deletedAt` desde `592e2c14`) · `403 beta-closed` · `409 conflict` (com `revision`) · `413 State too large` · `429` (conta nova acima do limite por ip-hash) · `405 Method not allowed`.
**Régua:** `functions/api/save.test.js`, `saveId.parity.test.js`, `save.revision.test.js` (7), `save.dayPlan.test.js`, `save.elementDex.test.js`, `save.hexForge.test.js` (forja de HEX no servidor, ação `hexForge`, §216), `save.nightmares.test.js`, `save.logPII.qa3.test.js`; o 410 em `account.deleteConfirm.qa.test.js` (POST 3 s depois → 410 sem recriar; sem lápide o save funciona; lápide expirada → conta nova); a reabertura em `_accountTombstone.reabertura.qa2.test.js` (11); a corrida da renovação em `save.concorrencia.qa.test.js` (2: 1 `it.fails` aberto — ADR-004 — e 1 verde para a releitura).
**Chamado por:** `src/utils/cloudSave.ts` (app web), `desktop/renderer/src/cloudSync.ts` (overlay).

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestOptions` (function) — preflight CORS.

### `functions/api/sprite-image.js`
**Rota:** `/api/sprite-image?k=<32 hex>` · **Métodos:** `GET`.
**Dono de:** servir a imagem republicada por `generate-sprite.js`. A chave é um TOKEN aleatório de 128 bits (não o `saveId`) porque a rota não pode exigir `Authorization` — quem busca é um `<img src>`.
**Auth:** nenhuma — a autorização É a própria URL (capacidade não-adivinhável).
**Rate limit:** nenhum próprio.
**Grava/lê:** `kv(env)`, chave `sprite:blob:<token>` (blob + metadata `contentType`); imutável (`Cache-Control: public, max-age=31536000, immutable`).
**Erros:** `400 invalid token` · `503 storage-not-bound` · `500 internal error` · `404 not found`.
**Régua:** `functions/api/sprite-image.headers.test.js`.
**Avisos do arquivo:** enquanto não houver R2 no projeto, o binário mora na MESMA KV dos saves — decisão pendente do dono (achado B-2).

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestGet` (function) — `GET /api/sprite-image?k=<32 hex>`: serve o blob republicado (`sprite:blob:<token>`), sem Authorization (a URL é a capacidade); 400 token inválido, 503 sem KV, 404 ausente; Content-Type sanitizado `image/*`, cache imutável.

### `functions/api/subscribe.js`
**Rota:** `/api/subscribe` · **Métodos:** `OPTIONS`, `POST`, `DELETE`.
**Dono de:** registro/remoção de subscription Web Push (browser/PWA, também funciona dentro do WebView do Capacitor via `PushManager`).
**Auth:** anônima para INSCREVER; desde `592e2c14` (QA Rodada 2, `01-seguranca-r2` §2) o `saveId` do corpo só é LIGADO ao registro se **`saveIdAutorizado`** aprovar: sem `saveId` (ou inválido) grava sem conta · `authorizeSaveAccess` ok (dono provado, ou auth desligada — fail-open declarado) grava com `saveId` · lápide vigente → **410 `account-deleted`** (inscrever de novo uma conta que pediu para sumir é recriar o que a exclusão apagou) · sem prova (401/403) grava **SEM `saveId`** (compat com cliente antigo sem `Authorization`; o push continua chegando, só não é ligado a conta — e nunca envenena o índice de terceiro; log `saveId sem prova de posse`). ⚰️ "não verificado — um `saveId` alheio só faz a inscrição DESTE aparelho sumir" era mentira cara: o `saveId` alheio entrava no ÍNDICE `pushidx:` da vítima e 17 POSTs anônimos expulsavam a inscrição real dela pelo teto `PUSHIDX_MAX` — push cortado em silêncio (`00-skeptic-r2` #2). O CORS anuncia `Access-Control-Allow-Headers: Content-Type, Authorization`.
**Rate limit:** `_rateLimit.js`, bucket `subscribe`, `LIMITE_INSCRICAO` (mesmo número de `fcm-subscribe.js`).
**Grava/lê:** `env.PUSH_SUBSCRIPTIONS`, chave `push:<hash do endpoint>`, TTL de 1 ano, `gravarSeMudou`. Valida `endpoint` contra `isAllowedPushEndpoint` (`_pushTargets.js`) e as chaves de criptografia contra `ehChaveWebPush` (base64url com teto). Desde `42b07bec` (decisão #23) aceita **`saveId` opcional** no corpo (mesma regra de `fcm-subscribe.js`: `VALID_ID`, inválido descartado; desde `592e2c14` só entra o `dono.saveId` autorizado — ver **Auth**) e o grava no registro; desde `a6c1cd8a` `gravarSeMudou` também indexa a chave em `pushidx:<saveId>` (é por ele, não por varredura, que `account.js` acha as inscrições), e o `DELETE` chama `desindexarInscricao` antes de `delete` (melhor-esforço; entrada que sobrar é morta e pulada na leitura).
**Erros:** `400 Missing required fields|Unsupported push endpoint|Malformed keys|Invalid JSON` · `410 account-deleted` (desde `592e2c14`) · `429` (rate limit).
**Régua:** `functions/api/subscribe.test.js`, `subscribe.pushidx.qa2.test.js` (6, desde `592e2c14` — saveId alheio sem prova não indexa, dono provado indexa, 410 com lápide, `fcm-subscribe` idem, expulsa apagada).
**Chamado por:** `src/utils/notifications.ts` (`subscribeToPush(petName, language, bornAt?, saveId?)`, chamada pelo `src/components/NotificationManager.tsx`; manda `Authorization: Bearer` via `authHeaders()` desde `592e2c14`), `public/sw.js`.
**Avisos do arquivo:** sem a validação de endpoint, o worker de push faria `fetch()` num host arbitrário 4×/dia por um ano, com o JWT VAPID de produção no cabeçalho — SSRF.

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestOptions` (function) — preflight CORS (204).
- `onRequestPost` (function) — registra a inscrição Web Push (chaves `push:*`), atrás do `costGate`.
- `onRequestDelete` (function) — remove a inscrição Web Push, atrás do `costGate`.

### `functions/api/suggest-tasks.js`
**Rota:** `/api/suggest-tasks` · **Métodos:** `OPTIONS`, `POST`.
**Dono de:** sugestão de tarefas via IA no segundo onboarding — recebe `goalText` + `categories[]`, devolve `{ suggestions: [{name, category}] }` (emoji resolvido no cliente, não confia no modelo para isso).
**Auth:** nenhuma própria — portão é `guardAiRequest` (bucket `suggest`).
**Rate limit:** cota de IA via `_aiGuard.js` (`AI_LIMITS.suggest = {perAccount:30, global:3000}` — o menor teto do sistema, por ser o caminho de primeira impressão).
**Grava/lê:** `kv` via `_aiGuard.js` (contadores `ai:suggest:*`).
**Erros:** `400 goalText or categories required` · `500 AI not configured` · `{status} {reason}` de `guardAiRequest` · `502 AI service error|Could not parse suggestions` (Groq respondeu torto — cota NÃO é devolvida, é o análogo da recusa de conteúdo do sprite) · `500 Internal error`.
**Régua:** `functions/api/suggest-tasks.contract.test.js`.
**Chamado por:** `src/utils/taskSuggestions.ts`, a partir de `src/components/GameTutorialFlow.tsx`.

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestOptions` (function) — preflight CORS.
- `onRequestPost` (function) — sugere tarefas a partir de um objetivo em texto livre via LLM; corpo sem objetivo responde 400.

### `functions/api/transcribe.js`
**Rota:** `/api/transcribe` · **Métodos:** `OPTIONS`, `POST`.
**Dono de:** transcrever a VOZ do jogador (áudio do `ChatBox`) enviando o áudio direto ao Groq (Whisper), sem Supabase, same-origin — o áudio sai da NOSSA origem para o NOSSO servidor, a credencial nunca chega ao navegador.
**Auth:** nenhuma própria (é o rate limit que protege o custo).
**Rate limit:** `_rateLimit.js`, bucket `transcribe`, `{limit:6, windowMs:60_000}` — mais apertado que o resto ("6/minuto por IP é um humano falando, não um laço").
**Grava/lê:** nada — o áudio é REPASSADO, nunca gravado (sem `put` de KV/R2 em lugar nenhum deste arquivo).
**Erros:** `429` (rate limit) · `503 transcribe-not-configured` (sem `GROQ_API_KEY`) · `400 invalid-form|missing-audio|empty-audio` · `413 audio-too-large` (teto `MAX_BYTES=4MB`) · `415 unsupported-audio-type` · `502 transcribe-unavailable|transcribe-failed`.
**Régua:** `functions/api/transcribe.test.js`; a existência-e-forma da funcionalidade inteira é travada por `src/security/transcribe.contract.test.ts`. Limite de gravação: 60 s.
**Chamado por:** `src/components/ChatBox.tsx` (botão de microfone, desenhado só quando `/api/config` diz `transcribeAvailable:true`).

---

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestOptions()` (function) — preflight CORS.
- `onRequestPost` (function) — rate limit por cliente, 503 sem `GROQ_API_KEY`, exige ID token Firebase e envia o áudio (pt/en) ao Whisper do Groq; nada é gravado.

## Módulos internos

### `functions/api/app-config.js`
**Rota:** `/api/app-config` · **Metodos:** `OPTIONS`, `GET`.
**Dono de:** versao minima e recomendada do app nativo (`{minVersionCode, recommendedVersionCode}`, versionCode da Play), lida pelo modal de atualizacao (`AppUpdateGate`). Padrao min=0 (ninguem forcado) e recomendada=39.
**Auth:** nenhuma — publica, `Cache-Control: public, max-age=300`.
**Grava/le:** nada — so `env.APP_MIN_VERSION_CODE` / `env.APP_RECOMMENDED_VERSION_CODE` (var do Worker vence a constante de `_appVersion.js`; invalida = padrao). Mudar = var no painel ou deploy, sem APK.
**Erros:** nenhum caminho de erro (sempre 200).
**Regua:** `functions/api/app-config.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestOptions` (function) — preflight CORS.
- `onRequestGet` (function) — GET público da configuração de versão do app (`appVersionConfig(env)`), cache público de 300 s.

### `functions/api/_appVersion.js`

Helper de `/api/app-config` (11/11/2026): `appVersionConfig(env)` devolve `{minVersionCode, recommendedVersionCode}`; constantes `DEFAULT_MIN_VERSION_CODE=0` e `DEFAULT_RECOMMENDED_VERSION_CODE=39`, sobrescritas pelas vars `APP_MIN_VERSION_CODE`/`APP_RECOMMENDED_VERSION_CODE` quando inteiras >= 0.

### `functions/api/_resetGeral.js`

Reset geral de 01/12/2026 (regra única, servidor e app). `RESET_GERAL_ID`, `RESET_GERAL_CORTE_MS` (01/12 00:00 BRT), `precisaDoResetGeral`, `aplicarResetGeral` (idempotente pela flag `grants`; volta ao BB, zera gauge, Vínculo e talentos; mantém formas, Bits, itens, essências) e `temResetGeral`. `save.js` copia o raw para `prereset:<saveId>` (90 dias) antes de gravar e recusa (409) POST sem a flag sobre save resetado. `setResetGeral` só para testes (desligado no vitest). **Ranqueada fechada (01/12/2026):** `RANKED_REABRE_MS` (02/12 00:01 BRT), `rankedFechado(agora)` e `setTravaRanked` (só testes; fora do VITEST a trava vem ligada) — `community.js` (`matchContext`: `duelStart` e `match`), `rankings.js` (POST) e `_rankings.js` (`submitScore`) a consultam.

**Exports adicionais (cobertura 09/12/2026):**
- `rankVale(season, rec, agora)` (function) — a linha `rank:` conta? Depois do corte, na season do reset, só a gravada depois dele (`rg: 1`).
- `carimbarRank(season, rec, agora)` (function) — marca `rg: 1` na linha gravada depois do corte.
- `grantsDeQuemNasce(grants, agora)` (function) — `grants` de um Soulmon nascido após o corte já com o reset marcado (evita resetar a conta nova no load seguinte).
- `periodoDoRift(pk, agora)` (function) — período do ranking/lastro do Endless Rift: após o corte, `<mês>r` (ex.: `2026-12r`); antes, inalterado.
- `semBBProprio(s)` (function) — `true` se o save não tem BB próprio (sem arte, ou com a do pool em `/assets/…`); a conta completa pode trocar pelo exclusivo uma vez.

### `functions/api/_memberPack.js`

Pacote mensal da assinatura: `claimMemberPack` (um por 30 dias, só membro ativo) e `goldenConcedidos` (teto do Golden em `save.js`).

**Exports adicionais (cobertura 09/12/2026):**
- `MEMBER_PACK_PERIOD_MS` (const) — 30 dias; período do pacote mensal do assinante.

### `functions/api/_saveGuard.js`

Guarda contra REGRESSÃO de save (incidente de 17/11/2026): `POST /api/save` recusa com 409 `{error:'regression'}` quando o save gravado tem progresso e o novo não tem (ou o `totalXP` cai abaixo de 50%), salvo `?allowRegression=restore|rebirth|reset`; antes de qualquer regressão guarda o anterior em `savebak:<saveId>:<ts>` (30 dias, máx. 5). Régua de progresso espelhada de `src/utils/backupRing.ts` (paridade em `save.guardaRegressao.test.js`).

**Exports adicionais (cobertura 09/12/2026):**
- `SAVEBAK_TTL_SECONDS` (const) — 30 dias; `SAVEBAK_MAX` (const) — 5 backups por conta.
- `REGRESSAO_FRACAO_XP` (const) — 0,5: `totalXP` novo abaixo dessa fração do gravado é regressão.
- `INTENCOES_REGRESSAO` (const) — `restore`, `rebirth`, `reset`: valores aceitos em `?allowRegression=`.
- `saveTemProgresso(state)` (function) — mesma régua de `backupRing.ts` do cliente: o save tem progresso que valha guardar.
- `detectarRegressao(gravado, novo)` (function) — o save que chegou regride em relação ao gravado (XP abaixo da fração etc.).
- `intencaoDeRegressao(url)` (function) — valor de `?allowRegression=` se conhecido, senão `null`.
- `guardarBackupAntesDeRegressao(store, saveId, raw, agora)` (function) — guarda o raw anterior num anel de backups antes de sobrescrever; true se há backup deste raw ao fim.

### `functions/api/_admin.js`
**Dono de:** o **papel de admin/GM do dono** (29/09/2026). Admin = ID token Firebase verificado por `verifyIdToken` (reusado de `_auth.js`, nunca copiado) cujo e-mail está em `ADMIN_EMAILS` e, quando a rota passa `saveId`, é o dono daquele save. Fail-closed sem `ADMIN_EMAILS` e sem `FIREBASE_PROJECT_ID`. Efeitos derivados na LEITURA, nunca gravados em `ent:`. Contrato: [`../../reviews/admin-corvo/impl-notas-backend.md`](../../reviews/admin-corvo/impl-notas-backend.md).
**Exports:** `ADMIN_AI_CAP_MULTIPLIER` (3; ⚰️ era 10 na 1ª versão de 29/09/2026 — a correção M-1 baixou para 3) · `ADMIN_SPRITE_MONTHLY_CAP` (40 — sub-teto mensal próprio do admin para sprite, contador KV `ai:sprite:@admin:<mês UTC>`, sem PII; pior caso ~40 x R$ 0,101 = ~R$ 4/mês; estouro = 503 `ai-monthly-budget-reached`) · `ADMIN_CREDITS_DISPLAY` (exibição, não saldo) · `parseAdminEmails(raw)` · `isAdminEmail(env, email)` · `verifiedAdmin(env, request, saveId?)` → `{ admin }` (desde o delta `ae366480..5edfcfba`: lê `ADMIN_EMAILS` vazia como `noList` mas só DEPOIS de `verifyIdToken`; sem token verificado devolve `{ admin:false }` em silêncio — é o tráfego comum; com token verificado e negação chama `logAdminDenied` com `'no-allowlist'` / `'not-listed'` / `'saveid-mismatch'`) · `adminPublicView(view)` · `logAdminSession(route)` (log `admin_session` sem PII) · **`logAdminDenied(reason)`** (novo: log `admin_denied` `{ event, reason }` — motivo curto, nunca e-mail nem saveId; existe para o dono ver no log do Cloudflare que falta `ADMIN_EMAILS`).
**Consumidores:** `entitlements.js` (GET/spend/rebirth-reset/ad), `save.js` (GET), `generate-sprite.js` (`requirePaidTier`), `_aiGuard.js` (tetos por conta de sprite). **Não** consumido por `community.js`/`guild.js`. Kit de teste: `functions/api/admin.testkit.js` (tokens RSA assinados + JWK falsa); régua `functions/api/admin*.test.js`. `_auth.js` passou a exportar `normalizeEmail` e `bearerToken`.

### `functions/api/_artLine.js`
**Dono de:** a **linha de arte pública** de um perfil (D-60, 19/10/2026): `ART_LINE_IDS` (lista fechada: 5 iniciais, 6 linhas da masmorra e o corvinho) e `artLineOrNull(raw)` (id válido ou `null`). Só um id, sem dado pessoal; existe para o cliente desenhar o oponente com a arte dele e não com a árvore genérica descartada. Paridade com `src/utils/sprites.ts` travada em `src/utils/artLine.test.ts`.
**Consumidores:** `community.js` (`publicProfile`, `match`, linhas do rank; ausente no corpo herda o gravado, `null` limpa, lixo vira `null`).

**Exports adicionais (cobertura 09/12/2026):**
- `spriteUrlOrNull` (function) — URL pública de sprite gerado, ou `null`: aceita só `/api/sprite-image?k=<32 hex>` (normaliza URL absoluta) ou https com hostname exato em `HOSTS_DE_SPRITE`; recusa o resto (anti beacon/SSRF).
- `spriteFromSaveState` (function) — extrai {spriteUrl, artLine} de um state de save; corvo do admin devolve artLine `corvo` sem sprite.

### `functions/api/_formHistory.js`
**Dono de:** o HISTÓRICO DE FORMAS de um Soulmon derivado do save no KV (`state.spriteLibrary.sprites[<formId>] = { url, at }`), REGISTRO §210. `formsFromSaveState(rawState, element)` devolve `{stage, formId, spriteUrl, element, date}[]` ordenado por estágio e data, no máximo `MAX_FORMAS` (8); toda URL passa por `spriteUrlOrNull`. Só leitura, sem dado pessoal.
**Consumidores:** `community.js` (`GET community?action=forms`, só para amigo do solicitante; não-amigo recebe 403).

**Exports adicionais (cobertura 09/12/2026):**
- `estagioDaForma(formId)` (const) — estágio (`rookie`…`ultra`) a partir do id da forma (prefixo antes do `-`).

### `functions/api/_accountTombstone.js`
**Dono de:** a **lápide de conta apagada** `del:done:<saveId>` — o registro que impede outro aparelho do titular, ainda logado, de recriar o save 3 s depois da exclusão (QA Rodada 1, `03-arquitetura-r1.md` §2.5; nasceu na `qa/rodada-a`, 21/09/2026). Mora em módulo próprio porque tem dois leitores e `save.js` não pode importar `account.js`.
**Exports:**
- `TOMBSTONE_PREFIX = 'del:done:'` · `TOMBSTONE_TTL_SECONDS` — **30 dias** (o QA pediu 30; a review propunha 24 h — 24 h cobria só o token de 1 h, não o aparelho que passa um fim de semana desligado).
- `tombstoneKey(saveId)`.
- `writeTombstone(env, saveId, now?)` — grava `{ at }` com o TTL; lança se o KV falhar (em `account.js` isso acontece ANTES de qualquer destruição → 500 e retry).
- `clearTombstone(env, saveId)` — apaga (usado se um passo anterior à destruição falhar, e na reabertura).
- `readTombstone(env, saveId)` (desde `592e2c14`) — a lápide crua `{ at }` (epoch ms da exclusão) ou `null`; lápide sem `at` numérico ou ilegível vale `at: 0` — bloqueia qualquer sessão antiga e reabre para qualquer login com `auth_time` real.
- **`gateTombstone(env, saveId, authTime)`** (desde `592e2c14`, QA Rodada 2 — `00-skeptic-r2` #1, FATAL) — **o PORTÃO com a regra de reabertura**: `authTime` (claim `auth_time` do JWT, em SEGUNDOS) posterior ao instante da exclusão = a pessoa LOGOU DE NOVO depois de apagar → a lápide sai (`clearTombstone`; falha só loga e a chamada segue) e devolve `{ deleted: false, reopened: true }`; sessão nascida ANTES da exclusão (o aparelho esquecido, que é o caso que a lápide existe para barrar) → `{ deleted: true, reopened: false, at }` (o `at` vira `deletedAt` no corpo do 410 — contrato para o cliente dizer "excluída em DD/MM"); sem `authTime` (auth desligada, token sem o claim) nunca reabre. FAIL-OPEN na leitura do KV, como `isAccountDeleted`. ⚰️ Até `a6c1cd8a` a lápide bloqueava o MESMO e-mail por 30 dias e o cliente, ao receber 410, limpava o local e deslogava — em loop (login → onboarding → 410 → wipe), porque a pessoa logava de novo e criava conta nova sob o mesmo saveId. Provisório #56.
- `isAccountDeleted(env, saveId)` — leitura simples (sem reabertura); ⚰️ deixou de ser chamada por `save.js` em `592e2c14`.
**Grava/lê:** `kv(env)` (mesmo namespace do save).
**Chamado por:** `account.js` › `handleDeleteConfirm` (grava antes do primeiro `delete`, apaga se falhar antes de destruir) · **`_auth.js` › `authorizeSaveAccess`** (desde `592e2c14`: `gateTombstone` DEPOIS da autorização — logo TODA rota que autoriza em nome de um saveId herda o 410: `save`, `community`, `generate-sprite`, `entitlements`, `billing`, `chat`/`suggest-tasks` via `_aiGuard`, `subscribe`/`fcm-subscribe` com saveId) · `save.js` (reconfere só se `auth.tombstone` não veio; o cliente trata 410 como "backup, limpe o local e deslogue" — `CLOUD_SAVE_POLICY` em `src/utils/cloudSave.ts`).
**Régua:** `functions/api/account.deleteConfirm.qa.test.js` · `_accountTombstone.reabertura.qa2.test.js` (11, desde `592e2c14` — reabre com login posterior, bloqueia sessão anterior, sem `auth_time` nunca reabre, `at: 0` para lápide antiga, falha ao apagar não bloqueia, 410 herdado pelas outras rotas).
**Avisos do arquivo:** a porta que `COPY.deleteDone` promete é o PRÓXIMO LOGIN, não os 30 dias: entrar de novo com o mesmo e-mail reabre na hora e a conta recomeça do zero (a lápide expirada também reabre, como antes).

### `functions/api/_aiGuard.js` (515 linhas — `wc -l`, 29/10/2026; 388 em 22/09/2026, 366 em 10/09/2026)

> ⚠️ **29/12/2026:** os tetos de sprite **por conta** saíram em 14/12/2026 (`9db263cd3`, `§GEN-SEM-TETO`); os contadores seguem gravando e ficam os tetos globais e por ip-hash. `perMinuteGate(bucket, saveId, env)` é assíncrono.
**Dono de:** o portão de TODA rota que gasta dinheiro em API de terceiro (chat, suggest-tasks, sprite) — três travas por conta/dia, por conta vitalício (só sprite), por forma vitalício (só sprite), e global por dia/mês — fail-closed (contador ilegível recusa, nunca libera).
**Exports:**
- `AI_LIMITS` — os tetos por bucket (`chat`/`suggest`/`sprite`), com `perAccount`/`perAccountLifetime`/`perFormLifetime`/`global`/`globalMonth` e, desde `592e2c14`, **`perAccountByTier`** — sobrepõe `perAccount` quando o tier da conta está na tabela: `chat: { perAccount: 15, perAccountByTier: { demo: 15, paid: 20 }, global: 250, perMinute: 4 }` (29/10/2026; ⚰️ 120/30/120/20000 até a release/beta-1, custo zero — REGISTRO §32), `transcribe: { perAccount: 10, global: 100, perMinute: 4 }` (bucket novo, 19/10/2026) e `sprite` com os tetos de TESTE de 21/10/2026 (60/500/20/800/40; produção 6/15/1 — ver `generate-sprite.js`). **Provisório #55** (QA Rodada 2, `03-negocio-r2` §5): a demo tinha a MESMA cota de chat que a conta paga; `perAccount` continua sendo o teto de quem não tem tier conhecido. Uma leitura só do entitlement serve aos três tetos (vitalício, forma, tier).
- `AI_REFUSAL_MESSAGES` — texto PT/EN de cada recusa (chega a quem pagou — honesto, nunca soa como punição); desde a release/beta-1 inclui `beta-closed`, `ai-rate-limit` e `sprite-disabled`.
- `perMinuteGate(bucket, saveId)` — amortecedor de rajada em memória do isolate (`429 ai-rate-limit`). Gates novos no `guardAiRequest`: a lista do beta (`betaGate`), o `preAuth` já verificado (transcrição/chat) e o alerta ao dono quando o teto global cruza 80 % (`alertAdmin`, `_adminAlert.js`).
- `VALID_FORM_ID` — regex das 11 formas da árvore (`rookie`, `ultra`, `{champion|ultimate|mega}-{power|data|benevolence}`).
- `guardAiRequest(request, env, bucket, saveId, units, formId)` — lê os três contadores (vitalício → forma → global → conta, nessa ordem — o vitalício primeiro por ser irreversível), confere os quatro, só então incrementa (ordem que evita uma requisição recusada no 3º teto ter já consumido os dois primeiros). Devolve `{ok:true, release}` (a unidade já está reservada; `release(motivo)` devolve se a geração não aconteceu — idempotente, nunca abaixo de zero) ou `{ok:false, status, reason, message?}`.
**Chamado por:** `functions/api/chat.js`, `suggest-tasks.js`, `generate-sprite.js`. A recusa de auth usa `authStatus(auth)` (`_auth.js`) — logo conta com lápide recebe **410** também aqui (chat/suggest/sprite).
**Régua:** `functions/api/_aiGuard.test.js`, `_aiGuard.spriteCap.test.js`, `_aiGuard.tierCap.qa2.test.js` (6, desde `592e2c14` — demo para em 30, paid em 120, sem tier cai em `perAccount`).
**Avisos do arquivo:** o teto por FORMA (`perFormLifetime`) é o disjuntor que impede um loop de retentativa numa forma só de consumir o vitalício da conta inteira — "não simplifique o ramo `hasFormCap` abaixo por achar que ele nunca liga". ⚠️ **Uma única coisa zera `perAccountLifetime` de sprite, e não é o tempo: o RENASCIMENTO** (decisão do dono **#62**, 22/09/2026 — nota nova no item 2 do cabeçalho). O Rebirth entrega uma árvore NOVA, com formas novas; com o contador intacto, a recompensa de subir a escada inteira virava seis imagens. Quem zera é `resetSpriteLifetimeOnRebirth` (`_entitlements.js`), chamado só por `POST /api/entitlements?action=rebirth-reset`, **uma vez por conta** (`rebirthSpriteResetAt`) e só com `state.rebirth` no save do titular. **`aiForms` (o teto por FORMA) não é zerado** — as formas de depois do renascimento são outras.

**Exports adicionais (cobertura 09/12/2026):**
- `playerDayHint(request, now)` (function) — dia local do jogador do header `X-Player-Day`; só vale se é o dia UTC ±1, senão `null`.
- `BB_TRIES_DIA` (const) — 3; tentativas do BB por dia UTC (renova sozinho).
- `BB_TRIES_RAPIDAS` (const) — 9; depois disso sem entrega, o ritmo cai para 1/dia.
- `bbRitmoLento(ent)` (function) — `true` se `ent.bbTries ≥ BB_TRIES_RAPIDAS`.
- `BB_ESCOLHA_MS` (const) — 180 s; com o desenho em voo, a escolha do genérico só abre depois disso.
- `BB_ENTREGAS_MAX` (const) — 2; imagens entregues por conta (a 1ª e uma reposição).
- `BB_EM_VOO_MS` (const) — 5 min; validade do pedido em curso (`ent.bbEmVoo`).
- `escolherBBGenerico(env, saveId, {consultar})` (async function) — conta completa fica com o bebê genérico: fecha a geração do bb e concede o Golden Glitchtama na mesma escrita, sob a trava do entitlement; repetir devolve o mesmo `dourado`; `consultar` não grava.
- `marcarBBFalhou(env, saveId)` (async function) — registra pedido recusado sem gerar (cota, IP, provedor off) para abrir a escolha.
- `fecharBB(env, saveId, entregue, gerada, aoEntregar)` (async function) — fim de um pedido do BB: `entregue` marca `bbDone` (e conta entrega com `gerada`); senão devolve só a unidade da forma; entrega após escolha do genérico devolve `false` sem cachear.

### `functions/api/_auth.js`
**Dono de:** verificação de ID token do Firebase (à mão, via WebCrypto — `firebase-admin` não roda em Workers) e as duas rotinas de autorização do resto do app: `authorizeSaveAccess` (fail-open) e `requireVerifiedOwner` (fail-closed, para rotas destrutivas/de exportação).
**Exports:**
- `verifyIdToken(idToken, projectId)` — confere assinatura RS256 contra o JWKS do Google (cache com `max-age`), `aud`/`iss`/`exp`/`iat`/`email_verified`. NUNCA lança; devolve **`{ email, authTime }`** ou `null` — `authTime` (desde `592e2c14`) é o claim `auth_time` (segundos, epoch): o instante do LOGIN, não o da renovação do token (`iat`); token sem `auth_time` numérico vale `0` (nunca reabre nada — o lado seguro).
- `emailToSaveId(email)` — `SHA-256("soulmon:" + email normalizado)`, corte em 32 hex — é UM dos TRÊS pontos que implementam esta derivação (footgun 9, item "sobrou a derivação do saveId"); o encontro é travado por `saveId.parity.test.js`.
- `authorizeSaveAccess(request, env, saveId)` — fail-open sem `FIREBASE_PROJECT_ID`; com a variável, exige Bearer token cujo e-mail derive exatamente o `saveId` pedido. **Desde `592e2c14` o veredito carrega `status` (401/403/410) e a lápide:** ok → `{ ok: true, enforced, email?, authTime?, tombstone: { deleted, reopened, at? } }`; recusa → `{ ok: false, enforced, status, reason: 'unauthenticated' | 'forbidden' | 'account-deleted', deletedAt? }`. A conta apagada é conferida AQUI (`gateTombstone`, `_accountTombstone.js`), DEPOIS da autorização — quem não é o dono não descobre que a conta existiu — e por isso toda rota herda o 410 (a R1 pôs o 410 só em `save.js` e o cliente recriou `profile:`/`pid:` pelo `community.js` 3 s depois da exclusão). Sem `projectId` não há `auth_time`, logo lápide vigente sempre bloqueia (`gateTombstone(env, saveId, 0)`).
- `authStatus(auth)` (desde `592e2c14`) — o status HTTP de uma recusa, num lugar só: `auth.status` se numérico; senão `account-deleted` → 410, `forbidden` → 403, resto 401. Usado por `save`, `community`, `billing`, `entitlements`, `generate-sprite`, `_aiGuard`, `subscribe`, `fcm-subscribe`.
- `normalizeEmail(email)` e `bearerToken(request)` (29/09/2026, exports NOVOS) — a normalização de e-mail (`trim` + minúsculas, nada mais: ponto e `+tag` contam) e a extração do `Authorization: Bearer`, num lugar só; `emailToSaveId`, `verifyIdToken` e `_admin.js` usam a mesma régua (footgun 9).
- `requireVerifiedOwner(request, env, saveId)` — fail-closed (503 sem `FIREBASE_PROJECT_ID`), comparação de `saveId` em tempo constante.
**Chamado por:** `billing.js`, `generate-sprite.js`, `_aiGuard.js`, `account.js`, `community.js`, `entitlements.js`, `save.js`, e desde `592e2c14` `subscribe.js`/`fcm-subscribe.js` (`saveIdAutorizado`).
**Régua:** `functions/api/_auth.test.js`, `saveId.parity.test.js`, `community.playerOracle.test.js`, `_accountTombstone.reabertura.qa2.test.js` (o 410 herdado).
**Avisos do arquivo:** `emailToSaveId` — o corte em 32 caracteres tem que bater EXATAMENTE com o cliente, senão todo usuário autenticado tomaria 403.

### `functions/api/_billing.js` (470 linhas — corrigido de "471" por doc-verificador, `wc -l`, 10/09/2026)
**Dono de:** verificação de compra por LOJA (a "caixa registradora" — `_entitlements.js` é a "carteira" única). Google Play (service account → token OAuth2 → API do Android Publisher) e Steam (autenticação de ticket de sessão + `InitTxn`/`FinalizeTxn`).
**Exports:**
- `PRODUCTS` — catálogo de SKU → `{grantTier, grantCredits, consumable}` (ids batendo com o Play Console).
- `STEAM_ITEMS` — itemid numérico da Steam → mesmo produto do catálogo.
- `_resetPlayTokenCache()` — só para teste.
- `verifyPlayPurchase(env, {productId, purchaseToken, saveId})` — confere existência/pagamento/posse na Google.
- `isPlayPurchaseBoundTo(purchase, saveId, env)` — a compra pertence a ESTA conta?
- `isPlayPurchaseVoided(env, {productId, purchaseToken})` — reembolsada/cancelada?
- `verifySteamOwnership(env, {ticket})` — posse do app na Steam = tier pago (a loja já cobrou pelo jogo).
- `verifySteamPurchase(env, {orderId, ticket})` — microtransação (pacote de créditos) já finalizada pelo cliente.
- `isSteamOwnershipVoided`/`isSteamPurchaseVoided(env, {orderId})` — reembolso, por origem.
**Chamado por:** `billing.js`, `entitlements.js`.
**Régua:** `functions/api/_billing.test.js`, `_billing.steamRefund.test.js`, `billing.play.test.js`.
**Avisos do arquivo:** sem credencial configurada (`GOOGLE_PLAY_SERVICE_ACCOUNT`/`STEAM_PUBLISHER_KEY`), a rota da loja em questão responde 503 e NUNCA concede nada.

**Exports adicionais (cobertura 09/12/2026):**
- `SUB_PLANS` (const) — SKU de assinatura → rótulo do plano: soulmon_member_1m/3m/6m/12m → 1m/3m/6m/12m.
- `MEMBER_SKUS` (const) — as chaves de `SUB_PLANS`.
- `SUB_ENTITLED_STATES` (const) — estados da Google que dão direito à vitrine (ACTIVE; CANCELED vale até `expiryTime`).
- `SUB_CHAIN_MAX_HOPS` (const) — 5: elos de `linkedPurchaseToken` seguidos até a raiz.
- `sha256Hex` (function) — SHA-256 hex; a chave da cadeia não guarda o token cru.
- `maskToken` (function) — token mascarado para log (nunca inteiro).
- `subscriptionOrderId` (function) — `play:sub:<sha256 da raiz>`, chave única em `order_claims`.
- `fetchSubscriptionV2` (function) — GET `purchases.subscriptionsv2/tokens/{token}`; {ok, sub} ou {ok:false, reason}.
- `resolveSubscriptionRoot` (function) — sobe a cadeia até a raiz (máx. `SUB_CHAIN_MAX_HOPS`); erro transitório aborta; 404/410 = aquele token é a raiz; devolve {rootToken, seen}.
- `outOfAppOwner` (function) — dono de assinatura recomprada fora do app, via `outOfAppPurchaseContext`; divergência = `null`.
- `interpretSubscription` (function) — pura: lê o recurso da Google e devolve entitled/state/until/produto; sem trial, produto desconhecido recusa.
- `verifyPlaySubscription` (function) — verifica assinatura vinda do app: vigente, do nosso SKU e desta conta.
- `acknowledgePlaySubscription` (function) — reconhece no servidor (Play estorna em 3 dias); só chama se PENDING; idempotente.

### `functions/api/_bond.js`
**Dono de:** a curva do Vínculo do lado do SERVIDOR — só o necessário para responder "esta conta já cruzou o limiar social?" (o servidor não concede XP nem recompensa).
**Exports:**
- `BOND_PVP_MIN_LEVEL = 5` — espelho de `src/utils/bond.ts`.
- `BOND_MAX_LEVEL = 1000` — teto de CPU: sem ele, `xpForLevel` sobre `totalXP` forjado (`1e10`) custava 183ms medidos.
- `xpForLevel(n)`, `bondLevelFor(totalXP)` — derivação O(nível), nunca persistida.
- `bondLevelOf(env, saveId)` — lê o save gravado na KV e deriva o nível a partir de `totalXP`; save ausente/ilegível/forjado responde `0`.
**Chamado por:** `community.js` (ação `profile`, gate de PvP).
**Régua:** `functions/api/bond.parity.test.js` — varre milhares de valores de `totalXP` e exige que este arquivo e `src/utils/bond.ts` respondam o MESMO nível (footgun 9: cópia deliberada, travada por paridade comportamental porque Pages Functions não importam de `src/`).
**Avisos do arquivo:** o que NÃO foi copiado, de propósito: tabela de XP por evento, tetos diários, escada de recompensas e títulos. Limite honesto: `bondLevelOf` barra quem forja só o `pvpEnabled`, não quem forja o `totalXP` do save inteiro.

### `functions/api/_soulXP.js`
**Dono de:** XP e level do Soulmon do lado do SERVIDOR (combate v3, PR2): recalcula de `evolutionStage` + `perfectDays`; o servidor nunca aceita level nem stats do cliente (S1).
**Exports:** `STAGE_LEVEL_CAPS`, `MAX_LEVEL`, `XP_PER_LEVEL`, `XP_FULL_DAY` (const); `stageIndexOf`, `levelCapFor`, `soulXP`, `levelFor`, `soulLevel`.
**Chamado por:** ninguém ainda (o clamp S1 do PvP e os gates entram nos PRs seguintes).
**Régua:** `functions/api/soulXP.parity.test.js` — deriva os tetos de `FORM_REQUIREMENTS` do app e exige o mesmo XP/level em 915 estados (cópia deliberada, footgun 9, travada por paridade).

### `functions/api/_simulados.js`

> ⚠️ **29/12/2026:** `SIM_FORMA_MAX` e `formaVista` não existem mais; `_simFormas.js` foi apagado.
**Dono de:** o motor dos 170 usuários simulados, com a evolução CONGELADA em `SIM_CONGELADO_DIA` (10/12/2026; nenhuma arte nova é gerada) e cota por placar (`PLACAR_SIMS_MAX`; REGISTRO §233), (BACKLOG-BETA3 M11; ligado por decisão do dono em 25/10/2026, `SIMULADOS_ON`). A flag `simulated` vive SÓ no servidor (`stripSimulated` a tira de toda resposta); simulado NUNCA leva prêmio. Execução PREGUIÇOSA em lotes pequenos (`CHUNK`, `OPS_BUDGET` p/ caber nos subrequests do plano free), via `agendarSimuladosDia` (`context.waitUntil`, fora do caminho síncrono), com trava `sim:dia:<dia>` por token. **Exports:** `CHUNK`, `OPS_BUDGET`, `custoEstimado`, `isSimuladoId`, `lockKeyDia`, `spriteKeyOf`, `prngOf`, `dayKeyOf`, `dayIndexOf`, `stageForLevel`, `estadoDoDia`, `saveDoSimulado`, `SIM_MAGIA_PCT`, `simulaMagia`, `jogaHoje`, `scoresDoDia`, `upsertSimulado`, `agendarSimuladosDia`, `ensureSimuladosDia`, `stripSimulated`. **Régua:** `functions/api/_simulados.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `SIM_ID_RE` (const) — `/^sim_\d{4}$/`, id de jogador simulado.
- `FAIXA_P` (const) — fração de tarefas por faixa fixa do perfil: A 1, B 0,7, C 0,33.
- `GAUGE_SIM` (const) — espelho de `FORM_REQUIREMENTS` do app: teto diário e meta de gauge por estágio (rookie 4/55, champion 5/135, ultimate 5/200, mega 6/270).
- `progressoDoDia(p, day)` (function) — level e estágio do simulado no dia: parte da âncora e avança pela faixa, nunca regride (pura).
- `SIM_CONGELADO_DIA` (const) — `2026-12-10`: último dia em que os simulados evoluíram (§SIM-CONGELADO).
- `escolaDoSimulado(id)` (function) — escola visual (`combate_fisico`, `longo_alcance`, `conjuracao`, `benca`) por hash do id; só visual.
- `eleitosDoJogo(game)` (function) — os simulados que pontuam no jogo (até `PLACAR_SIMS_MAX` = 15), sorteio fixo por hash(jogo+id).
- `spriteVivoDoSimulado(env, saveId)` (function) — lê `sim:sprite:<id>` direto do KV (sprite publicado no meio do dia); `null` se não é simulado ou falha.
- `petNameDoSimulado(p)` (function) — nome do pet vindo do dado estático `SIMULADOS` (renomear vale na hora), senão `p.petName`.
- `pontosBaseDaSeason(p, level, season)` (function) — pontos-base do rank: `level × 10` + desempate 0–4 por PRNG semeado.
- `inicioDoDia(day)` (const) — onde a lista começa no dia (rotação por hash), para os últimos perfis serem alcançados.

### `functions/api/_foeFamilies.js`
**Dono de:** a FAMÍLIA do especial dos simulados `sim_*` no duelo 1v1 (REGISTRO §290): espelho de `src/utils/combate/foeFamilies.ts` (mesmo sorteio FNV-1a; HoT vira `shield` porque o 1v1 não tem HoT). **Exports:** `FOE_MIX`, `foeHash`, `foeKindOf`, `foeFamilyOf`. **Chamado por:** `_simulados.js` (`saveDoSimulado`). **Régua:** `src/utils/combate/foeFamilies.test.ts` (paridade).

### `functions/api/_nomeProibido.js`
**Dono de:** a regra "nenhum nome criado por nós contém `bru`" (09/12/2026). **Exports:** `temNomeProibido`, `semNomeProibido`. **Chamado por:** `_simulados.js` (não preserva apelido vetado já gravado) e `src/utils/oracle/motor.ts` (gerador de nomes).

### `functions/api/_simulados.data.js`
**Dono de:** os 170 perfis simulados (dados versionados, sem lógica): `id` estável `sim_NNNN` (vira chave de save/perfil/ranking; nunca mude), apelido único, nome do Soulmon, linha, ritmo. **Exports:** `SIM_EPOCH`, `SIMULADOS`. **Chamado por:** `_simulados.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `ART_LINE_BY_ELEMENT` (const) — elemento → linha de arte de fallback, determinística.
- `SIM_ANCORA_DIA` (const) — `2026-11-05`; dia em que as âncoras valem (a curva por faixa corre daqui).
- `SIM_ELEMENTO_REVISADO` (const) — revisão de 09/11/2026: por id de simulado, `{de, para}` (elemento do prompt → o que a arte mostra); os testes exigem `element` = `para`.

### `functions/api/gm-rift-payout.js`
**Rota:** `/api/gm-rift-payout` · **Métodos:** `GET` (lista com a progressão de cada jogador, pendentes primeiro), `POST { month, saveId, action: 'approve' | 'reject' }`. **Dono de:** a REVISÃO do dono sobre os prêmios do Endless Rift (decisão 1 do QA 25/10/2026): o fechamento do mês grava o top 3 como PENDENTE e só a aprovação do GM credita (`approveRiftPrize`, idempotente; `_riftPayout.js`). Exige ID token Firebase de e-mail em `ADMIN_EMAILS`; qualquer outro caso é 403 `forbidden` idêntico.

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestGet` (function) — GM: lista prêmios pendentes do Endless Rift (`listRiftPrizes`).
- `onRequestPost` (const) — GM: `{ month, saveId, action: 'approve'|'reject' }` aprova ou recusa; embrulhado por `comEntitlementLegivel`.

### `functions/api/guild.js` (850 linhas — `wc -l`, 29/10/2026; 572 em 29/09/2026; novo em WPG-1/WPG-2, `PLANO-GUILDA.md`)
**Rota:** `/api/guild?action=…` · **Métodos:** `OPTIONS`, `GET`/`POST` por ação (`GUILD_ACTIONS` dá o método de cada uma).
**Dono de:** a RESPOSTA da Guilda (coop com teto 6). `vistaDaGuilda` é a ÚNICA montagem do que sai: nunca saveId, `hostSave` (só `isHost` de quem pergunta), estágio/HP de criatura alheia (LV-G10), contagem por pessoa (dias, fios, dano), quem faltou. **Ausência nunca é estado** (M-1): com ≤ `PRESENCA_NOMINAL_MAX` (4) `apareceuHoje`/`cameToday` só existem quando `true`; com 5+ só `threadedToday: true | null`. `progress`/`target` saíram (M-3). Cada membro sai com um id OPACO (`memberId`, 16 hex, `idOpacoDoMembro`), nunca o pid. Estado em `_coop.js` (chaves `coop*`, sem migrar para `guild:*`).
**Ações (`GUILD_ACTIONS`, 36 em 29/10/2026; as 5 `coop*` são aliases):** a Guilda abaixo e, desde 11/10/2026, `guildWar` (GET) e `guildWarSeek` (POST; `_guerra.js`) · `guildDonate` (doação à Casa: `{ accepted, guild }`, `400 invalid bits`, `429 daily limit`) · `guildShopBuy` (`_lojaCla.js`; `{ itemId, opId }` → `{ repeated, guild }`, `400 invalid item|invalid op`, `409 not enough bits|already owned|op reuse`) · `guildSlot` · os prédios `claPraca`/`claPracaSlot`/`claPresente`/`claPresenteClaim`, `claPlantio`/`claPlantar`/`claSortear`/`claRegar`/`claProteger`/`claColher`, `claMisterio`/`claMisterioEnviar`/`claMisterioTarefa`/`claMisterioClaim` (**lápide 14/11/2026, REGISTRO §374:** respondem `404 gone` sem tocar o KV — não 410, que o app lê como conta excluída; a recompensa pendente segue convertida por `guildRewards`) (limites no dia do SERVIDOR em UTC; `_claPraca.js`, `_claPlantio.js`, `_claMisterio.js`). **Ações originais:** `guild` (GET) · `guildCreate` · `guildJoin` · `guildCheckin` · `guildThread` (o fio; corpo `kind:'fio'` + `goal?:{done,heart,full}` que o servidor confere, `400 goal not met`) · `guildGesture` (`aceno`/`luz`/`descanso`, 1 por dia, `429 daily limit`) · `guildRaidHit` (a rodada da Feira, 1 por dia, `{ landed: true, guild }`, `409 raid closed`) · `guildRewards` (GET: `pending[]`, `scenes[]`, `trophyOwned`) · `guildClaim` (`{ week }` → `claimed { week, outcome, emblems, trophy, trophyId, receipt }`; `409 already claimed` **traz** o `claimed` e o `receipt`) · **A Feira do Chefe e o Desafio** (`_feira.js`, **LIGADA desde 29/10/2026** — `FEIRA_CHEFE_DESDE`; com a Feira desligada respondem `404 not available`): `guildFeira` (GET → `{ evento }`) · `guildFeiraAttack` (`{ landed, attack:{ dmg, seed, seconds, log[] }, boss:{ bossId, level, bossHpPct, max, dead }, evento }`; `429 daily limit`, `409 no boss`/`boss dead`) · `guildFeiraClaim` (`{ claimed:{ k, level, bossId, receipt, reward:{ emblems, bits, sap, trophyId, essences:[], element } } }`; `404 nothing to claim`, `409 already claimed` + `receipt`/`claimed`; o direito não exige estar no clã) · `guildFeiraTrailStart` (`{ trail:{ k, game, seed, puzzle }, evento }`) · `guildFeiraTrailDone` (`{ cleared, reward:{ emblems, sap }, receipt, evento }`; `400 wrong solution`/`too fast`, `409 not started`/`already cleared`, `429 daily limit`). `guildRaidHit` ganha `achado?` (`{ bits }`, só se nada mais abre) e `evento?` agora SEMPRE existe com a Feira ligada (o chefe, o Desafio do Mercador com `k` sintético ≥ 500000, ou ausente quando o encontro é o Mercador/achado; ver `_encontro.js`); `guildFeiraTrailStart/Done` aceitam `k` do desafio e `reward.clanBits`. Antes: `evento?` (aditivo, calculado DEPOIS da lógica de sempre dentro de try/catch; ausente com a Feira desligada) e a vista ganha `feira` (`state`, `level`, `bossId`, `bossHpPct` ou `marks`; só leitura, nada por pessoa). · `guildLeave` (sempre `{ ok: true }`, idempotente) · `guildRename`/`guildNewCode` (só o anfitrião, `403 not host`). O direito de colher NÃO exige estar na guilda (A-1). `handleGuild` também serve os aliases `coop*` (`COOP_ALIASES`). Exporta ainda `reciboDoResgate(save, week)` (SHA-256 determinístico), `GESTO_TIPO_MIN_MEMBROS` (3 — numa roda de 2 o tipo do gesto recebido NÃO sai, só `gestureReceived`) e `semanaAindaAberta(week, agora)` (golpe na semana já terminada só até segunda 12:00 UTC).
**Auth:** `authorizeSaveAccess` (dono do `id`). **Rate limit:** classe LEVE única, `GUILD_LIGHT` (60/min/IP, bucket `guild`) — nenhuma ação varre prefixo do KV. `dayKey` = dia do jogador aceito a ±1 do dia UTC (`diaDoJogador`; override de G6 em `PLANO-GUILDA.md` §0.1).
**Grava/lê:** `kv(env)` — as famílias `coop*` de `_coop.js` (ver 07 §Guilda). Segredo: `GUILD_MEMBER_SECRET` (wrangler secret, só o NOME aqui) entra no id opaco do membro; ausente, o id ainda funciona (sal vazio) mas é previsível — configurar em produção.
**Régua:** `guild.vista.test.js`, `guild.nome.test.js`, `guild.anfitriao.test.js`, `guild.invariantes.test.js`, `guild.thread.test.js`, `guild.gesture.test.js`, `guild.mare.test.js`, `guild.raid.test.js`, `guild.recompensa.test.js`, `guild.feira.chefe.test.js`, `guild.feira.trilha.test.js`, `guild.saida.test.js`, `guild.l2.test.js`, `guild.simParidade.test.js`, `guild.semPush.contract.test.js` (a Guilda nunca notifica), `guildReward.contract.test.js` (LV-G6: recompensa só Emblemas e cosmético).
**Avisos do arquivo:** o `stagePower` do dano vem do ESTÁGIO DECLARADO no perfil — um cliente adulterado consegue no máximo um golpe mais forte, e o resgate é só Emblemas + cosmético (LV-G6).

**Exports adicionais (cobertura 09/12/2026):**
- `GUILD_INVITE_LIMIT` (const) — 20 convites por hora por pessoa (`GUILD_INVITE_HOURLY` de `_conviteLimite.js`).
- `GUILD_REQUEST_LIMIT` (const) — `{limit: 10, windowMs: 3_600_000}`; pedidos de entrada por hora por pessoa.
- `limiteDaGuilda()` (const) — classe de rate limit de toda ação da rota: sempre a leve (`GUILD_LIGHT`).
- `onRequestOptions` (function) — preflight CORS.
- `onRequest` (function) — entrada única: aplica `takeToken('guild')` por cliente e despacha a `action` da guilda.

### `functions/api/_profile.js` (94 linhas — `wc -l`, 29/09/2026; novo em WPG-1)
**O que faz:** perfil público e pid, extraídos de `community.js` sem mudança de comportamento: `getProfile`/`putProfile`, `ensurePid` (migra pid legado — grava), `pidSoLeitura` (sem escrita, para perfis de TERCEIROS), `legacyPidFor`, `newPid`, `indexPublicId`, `stagePower`, `PID_PREFIX`. Usado por `community.js` e `guild.js`.
**Régua:** indireta, via `community*.test.js` e `guild.*.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `saveIdForPublicId(env, pid)` (async function) — resolve o id público (`PID_VALIDO`) em saveId via KV; inválido/ausente = `null`.
- `nickKey(name)` (function) — chave `nick:<apelido NFKC minúsculo, URL-encoded, ≤200>`.
- `claimNick(env, saveId, name)` (async function) — reivindica o apelido único; `true` se é seu (ou já era), `false` se outra conta o usa; "anônimo/anonymous" não é reservado.
- `NICK_FOLD_PREFIX` (const) — `nickf:`; prefixo do índice dobrado `nickf:<dobrado>:<saveId>` da busca de jogadores.
- `foldNome(raw)` (function) — nome para busca: sem diacrítico, NFKC, espaço colapsado, minúsculo; espelho de `foldPlayerName`.
- `nickFoldKey(name, saveId)` (function) — chave do índice dobrado; `null` com nome ou saveId vazio.
- `nickFoldPrefix(termo)` (function) — prefixo de `list` para o termo digitado (sem `:` final); `null` se vazio.
- `nickFoldKeyDaChave(chaveNick, saveId)` (function) — chave dobrada correspondente a uma chave `nick:`; `null` se não for `nick:`.
- `saveIdDaChaveDobrada(chave)` (const) — saveId dono: o trecho após o último `:`.

### `functions/api/_guildaNome.js` (13/11/2026, o clã embaixo do nome — REGISTRO §321)
**Dono de:** o nome do clã que as rotas públicas acrescentam ao lado do nome de OUTRA pessoa. `nomeDaGuildaDe(env, saveId, memo?)` lê o estado VIVO (`coopOf:<save>` → `coop:<gid>`), confere que a pessoa ainda é membro e saneia o nome de novo na saída (`sanitizarNomeDeGuilda`); nunca lança (falha = sem clã). `campoGuilda(nome)` devolve `{ guildName }` só quando há nome (ausente = sem clã, contrato aditivo). `comGuildas(env, linhas, saveIdDe)` enriquece uma lista em paralelo com um memo por resposta. **Usado por:** `community.js` (`players`, `player`, `opponents`, `sparOpponents`, `rank`/`seasonResult`, `friendsState.incoming`, `playerSearch`) e `_rankings.js` › `readBoard` (placares dos jogos). Custo: 1 `get` por pessoa + 1 por clã distinto.
**Novidades de 13/11/2026 em `community.js`, `_profile.js` e `guild.js` (REGISTRO §321):** `GET community?action=playerSearch&id=&q=` — busca por PREFIXO (sem acento/caixa) no índice dobrado `nickf:<dobrado>:<saveId>` (`_profile.js` › `foldNome`/`nickFoldKey`/`nickFoldPrefix`, gravado por `claimNick`, apagado ao renomear e na exclusão de conta em `account.js`); só o dono (`denyUnlessOwner`), teto POR CONTA `PLAYER_SEARCH_LIMIT` (30/min), mínimo `PLAYER_SEARCH_MIN` (2) → 400 `query too short`, no máximo `PLAYER_SEARCH_MAX` (10) e `PLAYER_SEARCH_SCAN` (30) chaves lidas; `publicHidden` e a própria conta ficam de fora; sai só `{ id: pid, name, guildName?, stage, spriteUrl?, artLine? }`. O marcador `nickfIx` no perfil reindexa preguiçosamente quem tinha só `nickIx`. `saveIdForPublicId` mudou de `community.js` para `_profile.js` (sem mudança de comportamento). `POST guild?action=guildInvite { id, dayKey, to: pid }` → `{ invited: true }`: qualquer membro convida; o convite é uma carta do Papus (`enqueueMail`, `mid` `ginv:<gid>:<dia>`) com o nome e o código do clã; 404 `player not found` (escondido/inexistente, igual), 409 `already member` / `guild full` / `already in a guild`, teto `GUILD_INVITE_LIMIT` (20/h por conta).

### `functions/api/_coop.js` (1149 linhas — `wc -l`, 29/10/2026; 1024 em 29/09/2026; 182 em 22/09/2026, novo em `592e2c14`)
**Dono de:** o ESTADO da Guilda (ex-grupo cooperativo) e as operações sobre ele — **e DONO ÚNICO das constantes** (§3.1 do plano; a simulação `docs/reviews/guilda/sim/guilda-sim.mjs` IMPORTA daqui e `guild.simParidade.test.js` trava). Extraído de `community.js` na QA Rodada 2 (a exclusão de conta precisava tirar o titular do grupo sem importar a rota inteira).
**Exports (grupos):**
- **Grupo e prazos:** `COOP_MAX_MEMBERS = GUILD_MAX_MEMBERS = 6` (era 12; antes, 4) · `COOP_MAX_LEGADO = 12` · `marcarTeto`/`tetoDoCla`/`ritmoDaSeiva` · `COOP_CHECKINS_POR_MEMBRO = 5` · `COOP_TTL = 86400 × 120` · `semanaDe`/`semanaDoDia`/`diaDoJogador` · `coopKey` `coop:<gid>` · `coopOfKey` · `coopCodeKey` · `coopCkKey` · `sortearCodigoLivre` · `lerGrupo`/`gravarGrupo` (**O(1) no caminho quente**; renovação conjunta só perto do prazo, A3) · `renovarPrazos` · `lerCheckins`/`gravarCheckins` · `rolarSemana` · `grupoDe` · `sanitizarNomeDeGuilda` · `idOpacoDoMembro(env, gid, save)` (SHA-256 de `soulmon-guild-member|<GUILD_MEMBER_SECRET>|gid|save`, 16 hex).
- **`coopLeave(env, saveId, { exclusao? })`** — sair sem penalidade nem confirmação; idempotente; apaga `coopOf`, `coopCk`, `coopFio`, `coopGest`, `coopMem` do titular e os `coopHit` das 4 últimas semanas em TODA saída (M5: o dano de quem saiu já não conta); **fora da exclusão**, antes de apagar, guarda o que é da pessoa em `coopPart` (participação na Feira) e `coopDias` (dias distintos de fio) — sair não custa nada já conquistado (A-1/M-2, LV-G5), e a exclusão de conta os apaga depois em `apagarClaims`; **o fio ainda não fechado do titular vira id OPACO em `g.fiosAvulsos[dia]`** (conjunto, não contador — A2: sair→voltar não soma a mesma pessoa duas vezes) para a obra do Bosque nunca regredir (LV-G3); o anfitrião que sai passa a vez ao membro mais antigo, em silêncio (G7); grupo vazio some (blob + código).
- **Bosque e fio:** `FIO_PER_MEMBER_DAY = 1` · `BOSQUE_THRESHOLDS = [2,10,25,50,90]` (dias-de-guilda) · `BOSQUE_STAGES` · `BOSQUE_PERTO_FRACAO = 0.2` · `STAGE_UNLOCK_DAYS = 7` (dias DISTINTOS, não seguidos — LV-G9) · `TRAVELER_AFTER_WEEKS = 4` · `FIO_DIAS_GUARDADOS = 60` · `META_DO_FIO = 'heart'` (G1, **adotado por padrão, aguarda o dono**) · `metaDoFioCumprida(goal)` · `normalizarFio`/`firmarFio`/`lerFio`/`gravarFio` · `bosqueStageFor` · `ehViajante`/`membrosAtivos` (viajante sai do denominador e continua na roda) · `fecharDiasDoBosque`/`atualizarBosque` (cada dia fechado soma `fios/ativos`, teto 1,0; **só soma**).
- **Marés e gestos:** `GUILD_TIDE_WEEKS = 6` · `mareDe(dia)` · `TIDE_BLOOM_TARGET = 12`/`TIDE_COROLLA_AT = 4`/`TIDE_SIZES` · `tamanhoDaFloracao` · `colherMare` (peça permanente em `g.ornaments`; maré sem crescimento não gera nada e nada é dito) · `GUILD_GESTURES` · `lerGestos`.
- **Feira:** `GUILD_MIN_RAID_MEMBERS = 3` · `RAID_HP_PER_MEMBER = 45` · `RAID_DMG_BASE = 10` · `RAID_DMG_PER_POWER = 2` · `RAID_DMG_JITTER = 0.2` · `RAID_ROUNDS_PER_DAY = 1` · `RAID_EMBLEMS = 4` · `RAID_EMBLEMS_FLOOR = 2` · `RAID_TROPHY_EVERY = 4` · `RAID_TROPHY_ID` · `RAID_PHENOMENA` · `raidHpFor` · `raidDamageFor(power, u)` (`crypto`, nunca `Math.random`) · `fenomenoDaSemana` · `resolverFeira` (resolvida NA LEITURA, sem cron; uma vez `coopRaidOk`, a semana fica vencida para sempre) · `lerGolpes`/`normalizarGolpes` · `lerRaidOk` · `semanaAnterior`/`ultimoDiaDaSemana`.
- **Recompensas e o que é do titular:** `GUILD_SCENE_PREFIX = 'bg-guild-'` · `COOP_HIT_TTL` (21 d) · `COOP_RAIDOK_TTL`/`COOP_CLAIM_TTL` (60 d) · `CLAIM_WEEKS_VIVAS = 9` · `cenariosAte` · `lerConjunto`/`unirConjunto` (união idempotente, sem TTL: é conquista) · `marcarParticipacao`/`lerParticipacao`/`guardarParticipacao` (`coopPart`: quem golpeou e saiu ainda colhe, A-1) · `lerDiasCarregados`/`guardarDiasDistintos`/`fioInicialHerdado` (`coopDias`: o relógio dos 7 dias não recomeça ao voltar, M-2) · `apagarClaims`.
- **Cartão do membro (A3):** `coopMemKey` · `lerCartoes`/`renovarCartao` e leitores `checkinsDoCartao`/`gestosDoCartao`/`fioDoCartao`/`golpesDoCartao`/`fiosDosCartoes` — `coopMem:<gid>:<save>` é um RESUMO DERIVADO reconstruído só pelo próprio membro a cada ação; a vista de 12 caiu de ~114 para ~16 leituras.
- **Feira do Chefe (chaves):** `feiraEvtKey`/`feiraDoneKey`/`feiraDeadKey`/`feiraHitKey`/`feiraTrailKey`/`feiraClaimKey`/`feiraPartKey`/`feiraGateKey`/`feiraRightKey`/`feiraTrofeusKey` · `FEIRA_TTL` (120 d) · `FEIRA_PESSOAL_TTL` (60 d) · `FEIRA_TRILHA_TTL` (30 d) · `FEIRA_JANELA_K = 4` · `normalizarFeiraHit`/`lerFeiraHit` · `somarFeiraLegado` · `recolherFeiraDeQuemSai` (na SAÍDA o dano no chefe vivo vira `g.feiraLegado` e a chave pessoal fica com `dmg: 0` e os dias; na EXCLUSÃO apaga tudo da pessoa) · `apagarFeiraDaPessoa` (chamado por `apagarClaims`) · `exportarFeiraDaPessoa` (só dias, resgates e troféus DA PESSOA, nunca o dano).
**Não faz:** montar resposta — é `vistaDaGuilda` (`guild.js`), única montagem do que sai.
**Chamado por:** `guild.js`, `community.js` (nome e aliases), `account.js` (`collect`, `handleDeleteConfirm`).
**Régua:** `guild.*.test.js` (ver `guild.js`), `community.coop.test.js`, `account.coopExport.qa2.test.js`, `account.guildBosque.test.js`, `account.guildFeira.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `PRESENCA_NOMINAL_MAX` (const) — 4; até esse nº de membros a presença sai nominal; acima só o agregado `threadedToday`.
- `NOME_MAX` (const) — 24; teto do nome da guilda e do apelido do perfil.
- `novoCodigo()` (function) — código de convite de 8 chars de `crypto`, alfabeto sem 0/O/1/I.
- `PRAZO_RENOVA_ANTES_MS` (const) — 30 dias; a gravação do grupo só renova o prazo conjunto (grupo + índices) quando falta menos que isto.
- `precisaRenovar(g, agora)` (function) — `true` se a próxima gravação do grupo faria a renovação conjunta de prazo.
- `numDia(day)`, `diaDeNum(n)` (function) — conversão entre "AAAA-MM-DD" e nº inteiro de dias desde a época (UTC).
- `coopFioKey`, `coopGestKey`, `coopHitKey`, `coopClaimKey`, `coopRaidOkKey`, `coopShellKey`, `coopScenesKey`, `coopPartKey`, `coopDiasKey`, `feiraCheerKey` (function) — fábricas de chave KV do Bosque/Feira: `coopFio:<gid>:<save>`, `coopGest:<gid>:<save>`, `coopHit:<gid>:<semana>:<save>`, `coopClaim:<save>:<semana>`, `coopRaidOk:<gid>:<semana>`, `coopShell:<save>` (Feiras dissipadas resgatadas), `coopScenes:<save>` (cenários `bg-guild-*` que ficam com quem sai), `coopPart:<save>:<semana>` (participação), `coopDias:<save>` (dias de fio de guildas anteriores, sem TTL), `feiraCheer:<gid>:<k>:<save>` (dia em que a pessoa torceu).
- `avulsosDoDia(v)` (function) — normaliza os fios avulsos de um dia (de quem saiu) para lista de ids opacos; número antigo vira `k` ids anônimos.
- `lerFiosDaRoda(env, g)` (function) — lê em paralelo o fio de cada membro; devolve `{save: fio}`.
- `semanasDeClaim(now)` (function) — as 9 semanas ISO recentes em que `coopClaim` ainda pode existir (`CLAIM_WEEKS_VIVAS`).
- `sorteio()` (function) — uniforme em [0,1) de `crypto.getRandomValues` (nunca `Math.random`: o dano não é do cliente).
- `semanasDoCartao(now)` (function) — semanas cujos golpes entram no cartão (offsets −8, −7, −6, −1, 0, +1 dias, sem repetir).
- `montarCartao(env, gid, save, now)` (function) — monta o cartão do jogador a partir das chaves de origem, sem gravar.

### `functions/api/_combate.js`
**Dono de:** o ESPELHO do núcleo de combate v3 no servidor (PR5, 06/10/2026). As Pages Functions não importam de `src/`, e o duelo PvP é decidido aqui: o precedente é `_soulXP.js` + `soulXP.parity.test.js`. Tipos em `_combate.d.ts`.
**Exports:** `fightSteps`/`fight` (o gerador e o driver), `combatantAt`/`distributePoints`/`autoHp`/`stageOfLevel`/`firstLevelOfStage`/`clampLevel`, `mulberry32`/`sideSeed`/`VARIANCE` (σ 8%), `hitsToKnockOut`/`attacksPerWindow`/`windowSeconds`/`hitUnit`, `combinedBonus`/`COMBAT_BONUS_CAP`, `SPECIAL_POWER`/`specialOf`/`ENERGY`/`ENERGY_TRIGGER`/`CHEER`/`cheerEvents`, `PVP_HP_SCALE` (1,7), `soulCombatant(save, { maxLevel, bonus })`. Os tetos de estágio e o level vêm de `_soulXP.js` (não se copia duas vezes). NÃO copiado: o grupo (`group.ts`, Arena), a régua pareada e as tabelas de PvE.
**Paridade do DoT com o escudo (29/10/2026, `063a692379`):** `hit(src, v, frac, kind, shieldCap = Infinity)` — o `dot` guarda o escudo que o alvo TINHA no instante do cast (`const cap = foe.shield`) e cada tick só pode ser absorvido até esse valor (`Math.min(v.shield, amt, shieldCap)`): um escudo levantado DEPOIS do especial não absorve o dano já lançado. É a mesma regra de `src/utils/combate/fight.ts` e `group.ts`; regressão do lado do app em `src/utils/combate/dotShield.regression.test.ts`. ⚰️ **Revisto em 13/11/2026 (§327):** o `shieldCap` saiu; o escudo absorve só METADE de cada tick de DoT (`SHIELD_DOT_TICK_ABSORB` = 0,5, arredonda para baixo; lançado antes ou depois dele — decisão do dono de 13/11, que trocou o "nenhum tick" do rascunho), só metade do especial direto (`SHIELD_DIRECT_SPECIAL_ABSORB`) e o básico inteiro (`shieldAbsorbPoints`, `specials.ts` / `_combate.js`). Régua: `combate/escudoAliado.test.ts`.
**Régua:** `functions/api/combate.parity.test.js` compara as constantes e o log de eventos inteiro + o vencedor de `fight()` dos DOIS módulos em 15 `RULER_LEVELS` × 4 builds × 7 famílias × 10 sementes, com e sem torcida (8400 lutas), mais `simulateDuel` × `simulatePvp`, `soulCombatant` do save × o do app, e prova por RED que divergir `VARIANCE.sigma` ou `CHEER.pvpEnergyPerDischarge` só no espelho derruba o encontro. Também trava que nenhum arquivo de produção de `src/` o importa (fora do bundle do app).

**Exports adicionais (cobertura 09/12/2026):**
- `PHASE_SALT` (const) — sal 0x51ed da fase do ruído (variância) do duelo.
- `CURVE_K`, `BASE_ATTACKS_PER_WINDOW` (const) — curva de golpes: K=8 em hits = HP*(1+DEF/K)/(1+ATK/K)/(1+bônus); 9 ataques base por janela.
- `MAX_SHARE`, `MIN_SHARE` (const) — fatia máxima (0,45) e mínima (0,15) de um atributo na distribuição de pontos.
- `HP_BASE`, `HP_LEVEL_DIVISOR`, `STAGE_FACTOR` (const) — HP base 10, divisor de level 10, fator de estágio 1,5 (usados por `autoHp` e `stageBase`).
- `REFERENCE_BUILDS` (const) — builds de referência atk/def/spd/balanced (1,0,0; 0,1,0; 0,0,1; 1/3 cada) para o balanço.
- `stageBase` (function) — base de atributo do estágio: ceil(STAGE_FACTOR ** estágio).
- `statMaxOfStage` (function) — maior valor de UM atributo no estágio (espelho do cliente).
- `sanitizeStatFloor` (function) — lê o piso de atributos gravado no save; lixo vira undefined e cada valor é limitado ao teto legítimo.
- `NO_ATTR_BONUS` (const) — bônus de PvP zerado {atk:0,def:0,spd:0}.
- `combinedAttrBonus` (function) — soma talento + equipamento + comércio + renascimento por canal ATK/DEF/SPD, com UM teto de 5% na soma.
- `toAttrBonus` (function) — normaliza número ou objeto em {atk,def,spd} não negativo.
- `SPECIAL_FAMILIES` (const) — famílias sorteáveis de especial: direct, dot, heal, shield, atkBuff, defDebuff, spdBuff.
- `CROWN_ONLY_FAMILIES` (const) — famílias que só existem via Coroa (Hexsmith H2): defBuff, atkDebuff, spdDebuff.
- `ALL_SPECIAL_FAMILIES` (const) — união das duas listas acima.
- `EFFECT_TUNE_PVP`, `FAMILY_TUNE` (const) — ajustes do PvP para efeitos (silêncio, lentidão, HoT) e famílias (guardCut 0,5; weakCut 0,57; dragStretch 1,75).
- `EFFECT_FAMILY` (const) — efeito para família-base: hot→shield, slow→defDebuff, silence→defDebuff.
- `MIRROR_SECONDS` (const) — 25: duração do espelho de luta em segundos.
- `HIT_UNIT_H0` (const) — 10: golpe normalizado (não reintroduzir dano cru por level).
- `HP_POINTS_PER_HP` (const) — 30: pontos de vida por coração.
- `hpPoints`, `damagePoints`, `startPoints` (function) — convertem HP/fração em pontos inteiros (mín. 1; dano 0 se fração ~0).
- `EPS`, `DRAW_EPS` (const) — tolerâncias numéricas 1e-9 e 1e-6 (empate).
- `DOT_TICKS` (const) — 3 ticks de DoT, em golpes do afetado.
- `soulWeights` (function) — pesos da distribuição a partir do save: Poder→ATK, Harmonia→SPD, Benevolência→DEF.
- `SPECIAL_BUDGET_HITS` (const) — 3: orçamento de golpes do especial (reexport de `_combateAux.js`).
- `SHIELD_ABSORB`, `CHEER_SCALE_MAX`, `START_ENERGY_MAX`, `DOT_RESIST_MAX` (const) — reexports de `_combateAux.js` (ver lá).
- `cleanStartEnergy`, `cleanDotResist`, `cleanCheerScale` (function) — reexports dos limpadores de `_combateAux.js`.
- `COMPANHEIRO_TURNOS`, `COMPANHEIRO_EFEITO_FATOR`, `COMPANHEIRO_ATAQUE_FATOR` (const) — reexports: 3 turnos, fator de efeito 0,8, fator de ataque 0,25.
- `especialInvoca`, `planoInvocacao` (function) — reexports: se o especial invoca companheiro e o plano dele.
- `STAGE_LEVEL_CAPS`, `MAX_LEVEL` (const) — reexports de `_soulXP.js`: tetos de level acumulados por estágio (6,13,21,30,40) e o máximo (40).
### `functions/api/_widgetFrames.js`
**Dono de:** a POSSE das molduras do widget V-Pet no servidor (04/11/2026, REGISTRO §224 e PR #566): o `widgetFramesOwned` do cliente nunca entra; vale o já gravado mais a moldura do elemento do pet para quem evoluiu. Compra vive só em `ent.frames`.
**Exports:** `SKINS_DE_WIDGET` (prêmios de `EA_MARCOS` com `campo === 'widgetFramesOwned'`: skins de concessão, só `_earlyAccess.js` concede) · `isWidgetFrameDoCatalogo(id)` (a moldura ESCOLHIDA pode ficar no save? elemento, skin de concessão ou moldura `free` do manifesto remoto `public/widget-frames/manifest.json`) · `onlyCatalogFrames(raw)`, `evolutionFrameOf(state)` (espelho de `grantFrameOnEvolution`), `enforceWidgetFramesOwned(state, gravado)`.
**Quem chama:** `save.js` (POST, depois de ler o save gravado).
**Régua:** `functions/api/save.frames.test.js`.

### `functions/api/_elementoBase.js`
**Dono de:** o ESPELHO no servidor da vantagem elemental (dono, 27-28/10/2026, REGISTRO §177 e §D110: todo PvP usa, com escala 0,09; `vantagemTipo` soma o tipo com escala 0,09): o anel `COUNTER_RING` de `src/utils/arena.ts`, a base dominante de cada par derivado (`BASE_DO_PAR`, sem pesos = 1º componente, como `baseDominanteDoElemento`) e a aplicação no duelo. Roda só no servidor; o cliente usa `duelElementAdvantage` (`src/utils/combate/duel.ts`).
**Exports:** `COUNTER_RING`, `BASE_DO_PAR`, `baseDominante(id)`, `vantagemElemental(atacante, defensor)` (+1 / -1 / 0; ausente ou lixo = 0), `aplicarElementosDuelo(me, opp, escala)` (devolve `{ meCombatant, oppCombatant }` com o `bonus` de dano ajustado em ±1 golpe exibido; HP/ATK/DEF/SPD e `COMBAT_BONUS_CAP` intactos).
**Quem chama:** `_duel.js › simulateDuel`, sempre (`elementScale` padrão 0,09).
**Régua:** `combate.parity.test.js` (todos os pares de ids de `ELEMENTOS_FICHA` e lutas inteiras com `fx.elBasica`).
### `functions/api/_duel.js`
**Dono de:** a REGRA do duelo fantasma do Torneio no servidor (reescrito no PR5; contexto §2.19). Roda só no servidor: o cliente anima com `src/utils/combate/duel.ts`. `_duel.d.ts` declara `DuelSide`, `DuelResult` e as assinaturas.
**Exports:** `DUEL_PENDING_MS` (5 min), `DUEL_TAPS_FULL` (24) / `DUEL_TAPS_CAP` (16 por balde), `DUEL_CHEER_BUCKETS` (20), `DUEL_DAY_MS`, `PVP_HP_SCALE` · `sanitizeTaps(raw)` (20 inteiros em [0, 16]) · `bucketTapTimes(counts)` / `duelCheerEvents(taps, side)` (a descarga de cada balde cai no FIM dele) · `maxLevelFor(firstSeen, now)` (teto S1: `1 + dias de servidor`; sem `f` = teto do estágio) · `duelSide(save, { maxLevel })` / `duelCombatant` (a ficha do SAVE: combatente, família do especial pela escola da skill especial e `fx` das escolas do golpe; só números e ids de lista fechada) · `fichaStageOf`, `ESCOLA_FAMILY` (espelho do `ESCOLA_FAMILY_PROVISORIO` de `arena.ts`, travado por teste) · `SPECIAL_FAMILY_IDS` (as 7 famílias válidas do save: direct, dot, heal, shield, atkBuff, defDebuff, spdBuff; as 3 só de Coroa — defBuff, atkDebuff, spdDebuff — vêm de `_hexsmith.js › hexOverrides`, nunca do save de família; o `fx` do lado ganha `efeito` (`hot`/`slow`/`silence`) quando a Coroa é de efeito) · `LEXICO_POR_FAMILIA` (8) / `lexOf(especial, basica, familia)` (índice do léxico do nome do especial, `null` se inválido; PR9) · `ELEMENTOS_FICHA` / `elementoDoBasico(skills)` (espelho de `fighterIdentity.ts`: o golpe básico usa o elemento PRINCIPAL; PR17) · `DUEL_SAVE_MAX_CHARS` (1 000 000, teto do save lido no duelo) · `simulateDuel({ me, opp, seed, taps })` → `{ events, winner: 'me'|'opp'|'draw', hpMe, hpOpp, timeMe, timeOpp }` · `duelSeed(...)` (FNV-1a, só testes). ⚰️ Saíram `duelStats`, `DUEL_MAX_TURNS`, `DUEL_ENERGY_*`, `DUEL_SPECIAL_MULT`, `DUEL_DMG_SPREAD`, `DUEL_HP_*`, `cheerDischarges`, `sanitizeCheers`, `cheerMultiplier`, `TIMING_CHEER_ENABLED`.
**Quem chama:** `community.js` (`opponents`, `duelStart`, `match`).
**Régua:** `functions/api/_duel.v3.test.js` (teto S1 com RED, ficha do save hostil, torcida por balde, empate, duração 35–42 s, o mais fraco, torcida no teto 55–70% com RED), `community.duel.v3.test.js` (semente, ficha congelada, S1 na rota, empate, erro sem gastar, desistência, cota) e `save.firstSeen.test.js` (`metadata.f`).
**Atualização 13/11/2026 (REGISTRO §332):** `duelSide(save).fx` publica dois campos novos, SÓ visuais (nenhum cálculo do duelo lê; o cliente antigo ignora): `orig = { familia, elBasica, elEspecial }` (os valores SEM Coroa/Amuleto/Garra, só quando algum deles está equipado) e `golpe` (o ataque das Luvas, só com elas). O cliente sorteia o tipo do básico do oponente pelo `orig`. Régua: `src/utils/fighterIdentity.pvpTipo.test.ts`. Desde 30/11/2026 também `golpeEsp` (o HEX Especial, mesma lista, só visual).

**Exports adicionais (cobertura 09/12/2026):**
- `STARTER_ELEMENT` (const) — espelho do elemento dos iniciais: industrial→terra, nascente→som, alento→ar, vida→vida, meteoro→fogo.
- `petElementDeSave` (function) — elemento do SPRITE do jogador derivado do save: elemento do estágio, poção, inicial (`demoCharacterId`) ou dominante do oráculo; corvo do admin é neutro; devolve {el, neutro, base?}.
### `functions/api/_entitlements.js` (891 linhas — `wc -l`, 29/10/2026; 704 em 22/09/2026 após `cf6315e1`; 620 em `592e2c14`, 598 em 21/09, 489 antes da cortesia)
**Dono de:** FONTE DA VERDADE de tudo que envolve dinheiro real — tier, créditos, uso de IA vitalício, resgate de comprovante de compra, auditoria de reembolso. O cliente NUNCA dita tier nem saldo.
**Exports:**
- `ENT_PREFIX='ent:'`, `ORDER_PREFIX='ord:'`, `VALID_ID` — namespace e validação de id.
- `RETENTION_TTL_SECONDS` — 5 anos, RENOVADO a cada escrita (decisão do dono, item 3.1 do `GUIA-DO-DONO.md`); é o que impede o teto vitalício de IA e o tier pago de expirarem para quem continua jogando.
- `requirePaidTier(env, saveId)` — fail-closed; portão de tier para rotas que gastam COGS caro (hoje só sprite).
- `AD_REWARD_CREDITS=5`, `AD_DAILY_CAP=3` — recompensa por anúncio.
- `readEntitlement`/`writeEntitlement(env, saveId, ent)` — leitura com merge de padrão (`emptyEntitlement`), escrita com TTL renovado.
- `publicView(ent)` — o que o cliente pode saber (`tier`, `credits`, `adsLeft` e, **só quando há tier pago**, `provider` — `play`/`steam`/`courtesy`, via `paidProviderOf`; conta demo continua `{ tier, credits, adsLeft }`).
- `paidProviderOf(ent)` (desde `42b07bec`) — o `provider` da compra mais recente de `orderDetails` que concedeu `paid` e não foi `voided`; `null` sem tier pago. Existe para a cortesia ser DISTINGUÍVEL de compra de verdade. Do mais recente ao mais antigo pulando o anulado: Play reembolsada não esconde a cortesia que ainda vale; Play válida DEPOIS da cortesia aparece como `play`; Play válida ANTES da cortesia continua reportando `courtesy` (ranquear provedores ninguém pediu — comentário do fonte, `a6c1cd8a`).
- `spendCredits(env, saveId, amount, opId)` — gasta crédito; idempotente por `opId` (WP5.3 — repetir o mesmo gesto devolve o mesmo resultado, nunca debita duas vezes).
- `grantAdReward(env, saveId)` — credita recompensa de anúncio, respeitando o teto diário.
- `claimOrder(env, saveId, orderId)` — amarra um comprovante a UMA conta globalmente; usa D1 atômico (`INSERT` com `order_id` PRIMARY KEY) quando `env.DB` existe, senão KV best-effort (janela de propagação de até ~60s). **Desde `592e2c14` o `catch` de `claimOrderAtomic` engole SÓ violação de chave** (`ehViolacaoDeChave(err)` — `/UNIQUE|PRIMARY KEY/i` na mensagem, o texto que o SQLite do D1 devolve; exportada): qualquer outro erro (D1 fora do ar, tabela ausente) SOBE e vira 500 honesto + retry, em vez de cair no `SELECT`, achar `null` e responder `order-in-use` acusando o comprador (`04-dados-r2` §5). ⚠️ O STATUS dizia "cai no caminho antigo (KV)" — era falso: sem tabela não há fallback, há 500. ⚰️ **A tabela ausente deixou de ser o estado de produção em 22/09/2026**: as migrações foram **aplicadas** (registro do dono **#65**; `PRAGMA table_info(order_claims)` → 4 colunas, `migrations list` → "No migrations to apply"), e a 1ª compra da Play não devolve mais 500 — ver [08 §2.8](../08-INTEGRACOES-E-DEPLOY.md) e `migrations/README.md`.
- `ORDER_HISTORY_MAX = 200` · **`podarOrderDetails(details, max?)`** (desde `592e2c14`, `00-skeptic-r2` #3) — poda `orderDetails` ao teto SEM nunca descartar um pedido pago VIVO (`grantTier === 'paid'` e não `voided`): ⚰️ o `slice(-200)` cego podava o pedido que sustenta o tier e, na conferência seguinte, `auditRefunds` derivava `tier` de `paidProviderOf` — que não achava mais nada — e REBAIXAVA uma conta paga para demo (raro: 200 pedidos de crédito depois da compra; mas é dinheiro real virando demo sem evento). Preserva a ordem cronológica; `consumedOrders` continua com `slice(-ORDER_HISTORY_MAX)`.
- `applyVerifiedPurchase(env, saveId, {...})` — aplica compra já verificada; ignora `orderId` já consumido; poda por `podarOrderDetails`.
- **Cortesia** (desde `42b07bec`, decisão #12 do QA GERAL): `COURTESY_PROVIDER = 'courtesy'`, `COURTESY_COUNT_KEY = 'courtesy:count'`, `COURTESY_DEFAULT_MAX = 25`, `courtesyOrderId(saveId)` → `courtesy:<saveId>`, `courtesyMaxFrom(env)` (lê `COURTESY_MAX_ACCOUNTS`; qualquer coisa que não seja inteiro ≥ 0 cai no padrão) e `grantCourtesy(env, saveId, max?)` → `{ ok: true, ent, duplicate, count, max }` ou `{ ok: false, reason: 'courtesy-cap', count, max }`. Passa por `applyVerifiedPurchase` (uma porta só de escrita do tier), `grantCredits: 0` sempre, idempotente por construção (o `orderId` deriva da conta; repetição devolve `duplicate: true` sem consumir vaga), contador global que **só sobe** (apagar a conta não devolve a vaga) e sobe ANTES da concessão (na dúvida, a vaga some; o tier não aparece).
- **`REBIRTH_SPRITE_RESET_FIELD = 'rebirthSpriteResetAt'`** e **`resetSpriteLifetimeOnRebirth(env, saveId)`** (desde `cf6315e1`, decisão do dono **#62**) — ⚰️ **desde a release/beta-1 (REGISTRO §34) NÃO zera mais** — só grava a marca; antes zerava `ent.aiLifetime.sprite` no RENASCIMENTO e devolve `{ ent, jaFeito, anterior }`. **Idempotente por construção**: o campo é gravado junto, e a 2ª chamada devolve `{ jaFeito: true }` sem escrever — o renascimento é um por save, o reset também; sem a marca, quem descobrisse a rota teria geração de sprite infinita (o teto vitalício era 26; hoje é 15). **Nunca zera**: `aiForms` (teto por FORMA — zerá-lo daria 3 gerações extras em cada forma já gerada, o abuso exato que ele existe para fechar), `aiLifetime.chat`/`.suggest` (não têm teto vitalício, e a decisão fala de sprite) e nada de dinheiro (`tier`, `credits`, `consumedOrders`).
- `AUDIT_INTERVAL_MS` — 24h entre conferências de reembolso da mesma conta.
- `auditRefunds(env, saveId, isVoided, now)` — desfaz compras reembolsadas, no máximo 1×/dia por conta, na leitura do saldo (sem cron); créditos já gastos nunca ficam negativos. **Desde `a6c1cd8a` o tier é DERIVADO, não decrementado:** `ent.tier = paidProviderOf(ent) ? 'paid' : 'demo'` no fim da auditoria — invariante "`paid` SE E SOMENTE SE existe pedido pago não desfeito". ⚰️ Era `if (order.grantTier === 'paid') ent.tier = 'demo'` por pedido desfeito, sem olhar se OUTRO pedido pago valia — inalcançável com um pedido por conta, mas a cortesia criou o segundo e com ele o estado `tier: 'demo'` com `paidProviderOf === 'courtesy'`, o mesmo arquivo dando duas respostas. **Consequência PROVISÓRIA (#40, `PERGUNTAS-DO-DONO.md`): a cortesia SOBREVIVE ao reembolso da Play** — se o dono decidir o contrário, o conserto é marcar o pedido `courtesy:*` como `voided` na auditoria; a derivação continua certa. Régua: `_entitlements.tierDerivado.qa.test.js` (4).
**Chamado por:** `billing.js`, `entitlements.js`, `save.js`, `account.js`, `_aiGuard.js`, `generate-sprite.js`; `VALID_ID` também por `subscribe.js` e `fcm-subscribe.js` (desde `42b07bec`).
**Régua:** `functions/api/_entitlements.test.js`, `.ttl.test.js`, `.d1Retencao.test.js`, `_entitlements.qa2.test.js` (6, desde `592e2c14` — poda nunca derruba o pago vivo; erro que não é violação de chave sobe; `ehViolacaoDeChave`); a cortesia é testada por `entitlements.test.js` (8 casos); o reset do renascimento, por `functions/api/entitlements.rebirthReset.qa2.test.js` (7, desde `cf6315e1`).
**Avisos do arquivo:** limitação conhecida — KV não tem transação; um read-modify-write concorrente pode perder escrita (aceitável na escala do app; D1 é a saída se virar problema).

**Exports adicionais (cobertura 09/12/2026):**
- `EntitlementIlegivelError` (class) — registro `ent:` existe mas não é legível; a leitura FALHA (status 503) em vez de devolver vazio e sobrescrever a conta.
- `respostaEntitlementIlegivel` (function) — transforma `EntitlementOcupadoError` (409 busy) ou `EntitlementIlegivelError` (503) em Response; `null` para outro erro.
- `comEntitlementLegivel` (function) — envolve um handler de rota: erro de ent ilegível vira 503, ocupado vira 409 busy; o resto relança.
- `ENT_LOCK_PREFIX` (const) — `entlock:`, prefixo da trava única do ent em `order_claims`.
- `ENT_LOCK_TTL_MS` (const) — 30 s: a trava vence sozinha.
- `ENT_LOCK_ESPERA_MS` (const) — 2 s: espera padrão por trava ocupada.
- `ENT_LOCK_ESPERA_LONGA_MS` (const) — TTL + 5 s: espera de compra, reembolso, prêmio e exclusão (não recusam por busy).
- `EntitlementOcupadoError` (class) — a trava não veio na espera (status 409).
- `tomarTravaDoEnt` (function) — pega a trava da conta com recuo exponencial e jitter até `esperaMs`; devolve {ok, release}; sem `env.DB` não há trava.
- `comTravaDoEnt` (function) — roda o ler-modificar-gravar sob a trava e solta no finally; lança `EntitlementOcupadoError`; não é reentrante.
- `subChains` (function) — todas as cadeias de assinatura da conta (registro antigo só tem `sub`).
- `isMemberActive` (function) — pura: há plano `soulmon_member_*` vigente (until > agora); abre a vitrine.
- `subscriptionRenews` (function) — pura: há plano vigente que ainda renova; impede excluir a conta.
- `SUB_STREAK_GAP_MS` (const) — 3 dias: folga entre períodos sem quebrar a sequência (`since`).
- `applySubscriptionState` (function) — grava o estado da assinatura reportado pela Google sob a trava; ignora avisos fora de ordem e nunca retira o já entregue; devolve {ent, changed}.
- `lookupOrderOwner` (function) — quem reivindicou o comprovante em `order_claims` (D1/KV); `null` se ninguém.
- `RTDN_DEDUPE_TTL_SECONDS` (const) — 8 dias de retenção da dedupe do Pub/Sub.
- `rtdnSeen` (function) — já processamos esta messageId?
- `rtdnMarkSeen` (function) — marca a mensagem processada (só depois do efeito); idempotente.
- `CLAIM_EXCLUIDA` (const) — `deleted`: dono sentinela de comprovante de conta excluída; nenhuma conta o iguala (`order-in-use`).
- `anonimizarClaims` (function) — na exclusão, aponta os claims para `CLAIM_EXCLUIDA`; devolve os pedidos que falharam.
- `canonicalSubHash` (function) — hash da raiz da assinatura (ou o próprio hash).
- `claimSubscriptionAliases` (function) — reivindica alias `play:sub:<hash>` por token da cadeia que não é a raiz; melhor esforço, ignora token de outra conta.
- `GIFT_PROVIDER` (const) — `gift`: provedor da carta-presente em Créditos.
- `COURTESY_COUNT_KEY` (const) — `courtesy:count`: chave do contador de cortesias.
- `grantRankPrize` (function) — credita Créditos como prêmio de ranking; idempotente pela marca em `ent.rankPrizes` na mesma escrita; conta apagada recusa (`deleted`/`invalid`).
- `grantConquista` (function) — Créditos por conquista, idempotente pela marca em `ent.conquistas`, com teto vitalício (`cap`); conta apagada não recebe.

### `functions/api/_branchLegacy.js`
**Dono de:** a compatibilidade de LEITURA das chaves KV gravadas com os ids de forma antigos (renomeio de 29/09/2026). O servidor só ACEITA e só ESCREVE ids novos (`VALID_FORM_ID`).
**Exports:**
- `legacyFormIdOf(formId)` — id novo → id antigo equivalente, ou `null`.
**Chamado por:** `generate-sprite.js` (cache `sprite:img:<saveId>:<formId>`: miss no novo tenta o antigo, para o sprite já pago não ser cobrado de novo) e `_aiGuard.js` (`formUsed` soma o contador vitalício `ent.aiForms` antigo; `foldLegacyForm` apaga a chave antiga ao gravar, para não contar duas vezes).
**Régua:** `branchLegacy.parity.test.js` (paridade com `src/utils/branchMigration.ts`), `_aiGuard.spriteCap.test.js`, `generate-sprite.dedupe.test.js`.

### `functions/api/_kv.js`
**Dono de:** o namespace KV dos saves, resolvido num lugar só — aceita `SOULMON_SAVES` (preferido) e `DIGIAPP_SAVES` (herdado), sem exigir sincronia entre "mergear código" e "clicar no painel do Cloudflare".
**Exports:**
- `kv(env)` — `env?.SOULMON_SAVES ?? env?.DIGIAPP_SAVES`; devolve `undefined` quando nenhum está ligado (uso na GUARDA de entrada de rota).
- `kvOrThrow(env)` — o mesmo namespace, já estreitado (lança `storage-not-bound` se ausente); uso em qualquer `.get/.put/.list/.delete`, depois que a rota já passou pela guarda `kv(env)`.
**Chamado por:** praticamente todo módulo de `functions/api/` que toca KV — `billing.js`, `_entitlements.js`, `generate-sprite.js`, `_aiGuard.js`, `sprite-image.js`, `account.js`, `community.js`, `entitlements.js`, `metrics.js`, `save.js`, `_bond.js`.
**Régua:** `functions/api/_kv.test.js`, `_kv.fiacao.test.js` (varre `functions/api/` para garantir que ninguém lê `env.*_SAVES` direto).
**Avisos do arquivo:** o `wrangler.jsonc` do repositório declara os dois bindings; o painel do Cloudflare Pages tem lista própria, e é ela que vale em produção.

### `functions/api/_pushArt.js`

Dono único de "qual imagem vai em qual notificação" (29/11/2026), decidida pela TAG. Cópias travadas por teste em `public/sw.js` e `PushArt.kt`.

- `PUSH_ART_PREFIXES` — pares `[prefixo da tag, tipo]`.
- `pushArtKind(tag)` — o tipo, ou `null`.
- `pushWebIcon(tag)` — o redondo do tipo em `public/push/`; sem tipo, a chama.
- `PUSH_DESTINATIONS` / `pushDestination(tag)` — a lista fechada de telas e o destino do toque (o FCM o manda em `data.dest`).
- `pushWideImage(tag)` — a faixa 2:1 que `workers/fcm.js` manda em `image` (precisa de `APP_URL`).

### `functions/api/_pushCopy.js`
**Dono de:** o TEXTO e o HORÁRIO das notificações agendadas — dono único das três árvores que entregam a mesma notificação (`NotificationManager.tsx`, `push-scheduler.js`, `wrangler.toml`).
**Exports:**
- `PUSH_HOURS_BRT = [10, 16, 22]` — 21h saiu de propósito (nada deve pedir uma quarta visita, e cobrar tarefa na hora de dormir é o oposto de um companheiro).
- `PUSH_HOURS_UTC` — derivado (`+3, %24`, ordenado).
- `hungerInviteCopy`, `energyFullCopy`, `poopPushCopy(name, lang, i)`, `progressCopy`, `EVENT_PUSH_TAGS` — os pushes de EVENTO (§113): só convite, nunca culpa nem medo; a fome só com comida na pastinha.
- `sleepReminderCopy(petName, language)` — o lembrete de deitar; nunca diz a hora, nunca fala de desempenho, nunca condiciona a meta cumprida.
- `diaAtipicoCopy(petName, language)` — dia atípico (SPEC-v5 §4.1, 07/12/2026): o MESMO lembrete de deitar trocado pela pergunta "Hoje foi um dia fora do comum?" quando nada foi marcado e resta uso na semana; quem chama manda silencioso. Hoje só o poll web do `NotificationManager` usa (o worker não sabe o que foi marcado).
- `eveningCopy(petName, language, hpBaixo)` — a copy das 20h (saiu do `NotificationManager.tsx` só em 06/09/2026 — sobreviveu inteira à unificação porque não existe hora 20 em `PUSH_HOURS_BRT` para o teste de paridade comparar); troca por acolhimento quando `hpBaixo`. **Textos trocados em `592e2c14`** (QA Rodada 2, `02-narrativa-r2` A5/A13 — BLOQUEANTE): ⚰️ "está te esperando" (espera + cobrança, à noite, condicionada a meta NÃO cumprida) → "`<nome>` ainda está acordado / Se fez algo hoje, marque. A comida vem daí."; ⚰️ "meio pra baixo" (humor da criatura atribuído ao HP) → "`<nome>` está quieto hoje"; na `pushCopy` das 16h ⚰️ "pensou em você"/"adora companhia" → "`<nome>` está por aí / Se sobrar um minuto, a janela está aberta." ⚠️ O `00-CONSOLIDADO.md` §3.3 diz que `src/narrativa.superficies.contract.test.ts` foi "estendido a `_pushCopy.js`/`account.js` + trava `partner`" — **não aterrissou**: em `592e2c14` a régua varre booklet, ficha, `public/*.html` e `android/**.kt` (`superficies()`), e `partner` só aparece no comentário do cabeçalho. As frases novas estão em `workers/pushCopy.parity.test.js`/`push-scheduler.qa2.test.js` por igualdade, não por veto de vocabulário.
- `pushCopy(brtHour, petName, language, ageDays)` — texto por hora do cron; dias 1/2 (`ageDays`) ganham copy própria só às 10h. **D0 devolve `null`** (desde `a6c1cd8a`, QA Rodada 1): idade 0 em QUALQUER hora é "não manda" — o `push-scheduler.js` trata `null` como `'skipped'`. ⚰️ Até `f4086ce0` o cabeçalho prometia "nunca no D0" e o código só desviava a copy de recém-nascido para a frase padrão das 10h/16h/22h — o push saía do mesmo jeito. Quem não sabe a idade (inscrição sem `bornAt`) não é D0 e recebe a copy de sempre; a trava só age com certeza.
**Chamado por:** `functions/api/subscribe.js`, `workers/push-scheduler.js`.
**Régua:** `workers/pushCopy.parity.test.js`.
**Avisos do arquivo:** (1) fica na `main` e sobe sozinho no push do Cloudflare Pages; (2)/(3) (`push-scheduler.js`, `wrangler.toml`) são deploy MANUAL — foi assim que o nudge das 21h ficou vivo no worker depois de removido do cliente.

**Exports adicionais (cobertura 09/12/2026):**
- `MEAL_INVITE_KINDS` (const) — `snack, poop, pet, tenSeconds` (`poop` só no cartão do app). `MEAL_PUSH_KINDS` (const) — `snack, pet, tenSeconds`: o que o push pode sortear sem olhar o save. `MEAL_PUSH_TAGS` (const) — `meal-breakfast`, `meal-lunch`, `meal-dinner`.
- `mealInviteCopy(meal, kind, petName, language)` (function) — título/corpo do convite da refeição. `mealPushKind(meal, dayKey)` (function) — sorteio determinístico do tipo por refeição/dia (varia de um dia ao outro).

### `functions/api/_pushIdentity.js`
**Dono de:** o que `subscribe.js` (Web Push) e `fcm-subscribe.js` (FCM) têm em comum — teto de apelido, idioma fechado, validação de idade/token, escrita-só-quando-muda e o teto compartilhado das duas rotas de inscrição.
**Exports:**
- `nomeDePet(v)` — corta em 24 chars (teto do campo do app), trim de espaço, padrão `'Soulmon'`.
- `idiomaDePush(v)` — só `'pt-BR'` ou `'en-US'`.
- `suprimidosDeInscricao(v)` / `CHAVES_SUPRIMIVEIS` — o `x = { d, k }` da inscrição (§113): o que o teto diário cortou HOJE (`breakfast`/`lunch`/`dinner`/`sleep`); lixo = nada cortado.
- `agendaCocoDeInscricao(v, agora)` / `POOP_AGENDA_MAX = 2` — o `poop = { d, tz, t: [[slot, instante]] }` da inscrição (§144): a AGENDA DE COCÔ DO DIA, só instantes (nenhum dado pessoal), no fuso do jogador; cada instante precisa cair no dia `d`, no máximo 2, slot 0..3 (= tag `poop-event-<slot>`); lixo descarta o campo inteiro. Gravado por `subscribe.js` e `fcm-subscribe.js` no mesmo registro (regravado inteiro: parar de mandar apaga).
- `dataDeNascimento(v)` — `YYYY-MM-DD` ou `undefined`; formato inválido é DESCARTADO, não corrigido.
- `ehTokenFcm(v)` — forma e teto (32–512 chars, alfabeto restrito), não validade — quem decide se presta é o FCM.
- `TTL_INSCRICAO` — 1 ano.
- `LIMITE_INSCRICAO = {limit:10, windowMs:60_000}` — o número das DUAS rotas, cada canal com balde próprio.
- `gravarSeMudou(kv, chave, registro)` — escreve só quando o conteúdo mudou OU o registro está velho (>30 dias, `REFRESCA_APOS_MS`) — troca escrita cara por leitura barata. Desde `a6c1cd8a`, se `registro.saveId` é string não vazia, chama `indexarInscricao` **mesmo quando não gravou** — é a migração sem script: inscrição gravada antes do índice existir se indexa na próxima abertura do app.
- **Índice inverso `pushidx:<saveId>`** (desde `a6c1cd8a`, QA Rodada 1 — `03-arquitetura-r1.md` §2): `PUSHIDX_PREFIX = 'pushidx:'`, `PUSHIDX_MAX = 16`, `chaveDoIndice(saveId)`, `lerIndice(kv, saveId)` → `{ existe, keys, updatedAt }` (ilegível ou fora da forma vira índice vazio; só entradas `push:`/`fcm:` sobrevivem à limpeza), `indexarInscricao(kv, saveId, chave)` (melhor-esforço, `true` se escreveu; escreve só se a chave falta ou o índice está mais velho que `REFRESCA_APOS_MS`; ao passar de 16 sai a mais VELHA — **e desde `592e2c14` a inscrição EXPULSA é apagada do KV junto** (`kv.delete`, melhor-esforço, nunca a chave que está entrando; `push-scheduler.js` continua sem tocar o índice). **INVARIANTE (`00-skeptic-r2` #2): toda inscrição viva com `saveId` está no índice.** Sem isto a 17ª reinstalação de PWA deixava a inscrição real fora do índice e a exclusão de conta não a alcançava — push continuando depois de "apaguei". Como só o dono provado indexa (`subscribe.js` › `saveIdAutorizado`), a expulsão é sempre de um aparelho da própria pessoa), `desindexarInscricao(kv, chave)` (lê o registro para achar a conta; apaga o índice quando esvazia). Forma: `{ v: 1, keys: { 'push:<hash>': <epoch ms>, ... }, updatedAt }`, TTL `TTL_INSCRICAO` renovado a cada escrita. Por que existe: a chave da inscrição é hash do endpoint/token, então "quais inscrições são desta conta?" só tinha resposta por varredura do namespace inteiro — `account.js` estourava o teto de subrequests em ~900 inscrições totais. Declarado no fonte: RMW sem CAS (dois aparelhos da mesma conta no mesmo minuto podem perder uma entrada — autocura na próxima abertura); o cron `push-scheduler.js` NÃO toca o índice (entrada morta é pulada na leitura); registros sem `saveId` (anteriores a 21/09/2026) não são indexáveis.
**Chamado por:** `subscribe.js`, `fcm-subscribe.js`; `lerIndice`/`chaveDoIndice` por `account.js` › `deletePushSubscriptions`.
**Régua:** `functions/api/_pushIdentity.pushidx.test.js` (14, desde `a6c1cd8a`); cobertura indireta via `subscribe.test.js`, `fcm-subscribe.test.js`.
**Avisos do arquivo:** até 09/09/2026 "Mirrors" era mentira — `fcm-subscribe.js` nasceu como cópia e ficou parada enquanto a irmã ganhava as cinco proteções listadas acima; hoje o que é comum mora aqui, um dono só.

**Exports adicionais (cobertura 09/12/2026):**
- `refeicoesDeInscricao(v)` (function) — valida a agenda de refeições da inscrição push; defeito descarta o campo (sem push de refeição, nunca em hora errada).
- `lembreteDeInscricao(v)` (function) — valida o lembrete de deitar (fuso múltiplo de 15, -12h..+14h); defeito descarta, ausente = desligado.

### `functions/api/_pushTargets.js`
**Dono de:** a allowlist de quem pode receber Web Push — só HTTPS e só os quatro hosts de serviço de push que existem de verdade.
**Exports:**
- `PUSH_HOST_SUFFIXES` — `fcm.googleapis.com` (não `googleapis.com`, que aceitaria outros serviços do Google como alvo do fetch do worker), `push.services.mozilla.com`, `notify.windows.com`, `push.apple.com`.
- `isAllowedPushEndpoint(endpoint)` — HTTPS + porta padrão + host casando por RÓTULO de domínio (nunca `endsWith` cru, que `evil-fcm.googleapis.com.attacker.net` passaria).
**Chamado por:** `subscribe.js`, `workers/push-scheduler.js` (linhas já gravadas antes da correção também precisam ser recusadas no envio).
**Régua:** `functions/api/_pushTargets.test.js`.
**Avisos do arquivo:** sem validar, o worker faria `fetch()` num endereço arbitrário 4×/dia por até um ano, com JWT VAPID de produção no cabeçalho.

### `functions/api/_rankAdmin.js`
**Dono de:** a exclusão de contas GM/admin de todo ranking do Torneio (§246, 06/11/2026). `adminSaveIds(env)` deriva do `ADMIN_EMAILS` (o saveId é o hash do e-mail) o conjunto de saveIds fora do ranking; `isAdminSaveId(env, id)`. Sem `ADMIN_EMAILS` o conjunto é vazio. O admin luta normalmente, mas não entra no índice, não aparece em `rank`/`seasonResult`/oponentes e não leva troféu nem Honra de colocação; nada é apagado do KV.
**Chamado por:** `community.js`, `_mensageiro.js`, `_seasonHist.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `adminSaveIdsSeguro(env)` (function) — como `adminSaveIds` mas NUNCA lança: erro ao ler a lista dá conjunto vazio (nunca esconde jogador comum); usada pelos rankings de minigames e prêmios mensais.

### `functions/api/_seasonHist.js`
**Dono de:** o histórico de temporadas do Torneio por jogador (§246): `seasonHist:<saveId>` = `{ s: {'YYYY-MM': {place, points}}, c: [temporadas já conferidas] }`. O `closeSeason` grava o pódio; `historicoDoJogador` (ação `seasonHistory`, só o dono) reconstrói das temporadas encerradas ainda no KV (`rankIndex:`/`rank:`, ~120 d) e grava. Posição = mesma régua do `myPlace` (simulados contam, GM/admin não). Admin recebe `excluded: true` e lista vazia. Janela de 120 dias (`dentroDaJanela`): o que sai dela é podado na leitura; TTL da chave 125 d.
**Chamado por:** `community.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `HIST_WINDOW_DAYS` (const) — 120: janela do histórico de temporadas (dono, 06/11/2026).
- `HIST_LOOKBACK` (const) — 5: temporadas passadas olhadas por chamada.
- `mesAnteriorA` (function) — mês UTC (YYYY-MM) n meses antes de `season`.
- `lerHist` (function) — lê o histórico da conta ({v:1, s:{}, c:[]}); vazio se ausente ou ilegível.
- `registrarColocacao` (function) — grava a colocação final e os pontos de uma temporada encerrada; melhor esforço.

### `functions/api/_rankIndex.js`
**Dono de:** o índice ordenável da season do Torneio (`rankIndex:<season>`, REGISTRO §23, 31/10/2026): candidatos `{saveId: pontos}` regravados em todo `putRank`, preenchidos por lote a partir de cursor; a verdade continua na linha `rank:`. O `closeSeason` usa o índice e, incompleto, cai nas 300 chaves com log `season.close.fallback`.

**Exports adicionais (cobertura 09/12/2026):**
- `RANK_INDEX_PREFIX` (const) — `rankIndex:`, índice de pontos por season (TTL 120 dias, morre com a season).
- `lerIndice(env, season)` (function) — lê o índice (ilegível = ausente). `indexarPontos(env, season, id, points)` (function) — atualiza/cria a entrada do jogador a cada `putRank`. `podarIndice(env, season, ids)` (function) — remove entradas sem linha `rank:`. `completarIndice(env, season, orcamento)` (function) — preenche o índice aos poucos (orçamento de 100 leituras); `{ p, done }`. `ordenar(p)` (function) — entradas por pontos, desempate por saveId.

### `functions/api/_rateLimit.js`

> ⚠️ **29/12/2026:** as rotas usam `takeTokenShared(env, bucket, key, rate)` (soma o Rate Limiting nativo `RL_<n>` do `wrangler.jsonc`; `8df8f1ea6`). A frase "nenhum provisionado" abaixo é anterior.
**Dono de:** o teto de requisição por IP, por CUSTO (não segurança) — um `Map` em memória do isolate, janela deslizante.
**Exports:**
- `clientKey(request)` — `CF-Connecting-IP` (reescrito pela Cloudflare, não forjável) ou `X-Forwarded-For`, ou `null`.
- `takeToken(bucket, key, {limit, windowMs}, now)` — consome um token; `{ok, remaining, retryAfter}`.
- `tooManyRequests(retryAfter, cors)` — resposta 429 padrão, sempre com `Retry-After`.
- `resetRateLimits()` — só para teste.
**Chamado por:** `fcm-subscribe.js`, `subscribe.js`, `community.js`, `transcribe.js`, `metrics.js`.
**Régua:** `functions/api/_rateLimit.test.js`, `costCeiling.test.js`.
**Avisos do arquivo:** teto real, no pior caso, é `limit × (isolates vivos)` — amortecedor de custo de máquina única, não controle exato contra distribuído (precisaria de Durable Object ou binding de Rate Limiting, nenhum provisionado).

### `functions/api/_redact.js`
**Dono de:** minimização de texto livre na fronteira com processador de IA externo (Groq, EUA) — tira identificador direto e limita tamanho antes do texto sair da borda.
**Exports:**
- `minimizeForAi(input, maxLength=500)` — aplica as regras (e-mail, URL, CPF, CNPJ, telefone com DDD, **CEP `12345-678` → `[cep]`, data `dd/mm/aaaa` → `[data]`, celular SEM DDD → `[telefone]`** — os três desde `a6c1cd8a`, QA Rodada 1 achado 06 §6.1; CEP e data vêm ANTES do celular curto para não serem mastigados pela metade), sequência longa de dígitos, @handle) em ordem (mais específico primeiro); devolve `{text, redactions, truncated}`. **Desde `592e2c14` cada regra pode ter `keep(match, ...groups)` → `true` = NÃO redigir** (`01-seguranca-r2` §7: as duas regras da R1 marcavam faixa de ano `2020-2024`, horário `1000-1200`, qualquer data recente e `20260921` como identificador — a meta chegava ao modelo mastigada): **data** só é redigida quando é ANTIGA (ano < corrente − `DATE_RECENT_YEARS` = 5 — nascimento, não "até 31/12/2026"); **telefone curto** exige SEPARADOR (4–5 dígitos, um de espaço/ponto/hífen, 4 dígitos) e é mantido quando as DUAS metades casam `YEAR_OR_HOUR` (`/^(?:[01]\d\d\d|2[0-3]\d\d)$/` — horário `0000`–`2359`, que também cobre anos `19xx`/`20xx`/`21xx`; fixo no Brasil começa em 2–5 e celular em 9). Preço declarado: 9 dígitos contíguos sem separador (`987654321`) passam — DDD e "sequência longa" continuam pegando o formato completo. ⚰️ "8 dígitos contíguos como `20260921` também caem em `[telefone]`" deixou de valer.
- `redactionCount(redactions)` — soma para métrica, sem expor conteúdo.
**Chamado por:** `chat.js`, `suggest-tasks.js`.
**Régua:** `functions/api/_redact.test.js`.
**Avisos do arquivo:** FAZ minimização (LGPD art. 6º, III); NÃO FAZ o conteúdo deixar de ser sensível ("Estou em depressão" continua saindo do país como dado de saúde — isso exige base legal e aviso, não regex). `soulGoal`/`soulStruggle` NÃO passam por rota de IA nenhuma (decisão D8).

---

## workers

Cloudflare Workers (`workers/`), deploy **manual** (`cd workers && ../node_modules/.bin/wrangler deploy --config ./wrangler.toml` — não é Pages Function, não builda no push da `main`).

### `workers/fcm.js`
**Dono de:** envio de push nativo via Firebase Cloud Messaging (HTTP v1), sem `firebase-admin` — WebCrypto puro.
**Exports:**
- `getFcmAccessToken(serviceAccount)` — troca a service account por um token OAuth2 de curta duração (JWT-bearer grant, RS256, cache em escopo de módulo, reaproveitado entre requisições do mesmo isolate quente).
- `sendFcmPush(token, notif, projectId, accessToken, appUrl)` — com `appUrl` manda `android.notification.image` (a faixa do tipo, `_pushArt.js`, desde 29/11/2026); envia uma notificação a um device token, com `android.notification.tag` (dedupe com o canal Web Push) e `android.notification.icon:'ic_notification'`/`color:'#0B6F68'` (ícone mono = a chama, pintada pelo Android no acento `primary-ink`; sem `image`, porque no FCM v1 não existe `largeIcon` — o largeIcon redondo é só do Web Push, em `public/sw.js`).
**Chamado por:** `workers/push-scheduler.js`.
**Régua:** cobertura indireta via `workers/push-scheduler.test.js`.

### `workers/push-scheduler.js`
**Dono de:** o cron (10h/16h/22h BRT) que drena as duas filas de inscrição (`push:*` via Web Push, `fcm:*` via FCM) do MESMO namespace KV e envia a notificação do horário.
**Exports:**
- `AGE_DAY_BASE_UTC = 'T03:00:00Z'` (desde `592e2c14`, `00-skeptic-r2` #11) — a BASE do dia é meia-noite em **BRT**, não UTC: o cron das 22h BRT é 01:00 UTC do dia seguinte, e com base UTC quem nasceu hoje já contava `dias = 1` às 22h e recebia push no D0 — o único dia em que ele não pode sair. `PUSH_HOURS_BRT` já assume o mesmo fuso.
- `ageDaysOf(sub, now)` — idade da criatura em dias a partir de `sub.bornAt` (dia do JOGADOR, `playerDayKey`) sobre `AGE_DAY_BASE_UTC`; `null` se ilegível ou se `bornAt` está além de um dia no futuro (relógio adulterado) — nunca interpretado como dia 0. **`-1 → 0`**: jogador até 14 h à frente do UTC (Tóquio, 00:30 do dia T = 15:30 UTC de T-1) sai `-1`, e isso é D0, não "idade desconhecida".
- `previousSeasonBrt(date)` — a season (YYYY-MM) anterior, em BRT — usado para fechar o Torneio no horário certo.
- `poopNotifFor(sub, date)` (§144) — o push de COCÔ com o app fechado: lê só `sub.poop` (agenda do dia que o cliente mandou; o worker não lê o save) e dispara na 1ª passada de 30 min em ou depois do instante; `null` fora do dia `d`, no D0, na janela de descanso (`meals.rest`; só com `sleep`, 10 h a partir do início) ou em inscrição antiga sem o campo. Tag `poop-event-<slot>` = a do alarme local do APK e do aviso de dentro do app. A passada de 30 min agora entrega LISTA (cocô + refeição/lembrete na mesma passada). **Exige redeploy do worker.**
- `default.scheduled(event, env)` — o handler de cron do Worker: para cada hora agendada, monta a copy (`pushCopy`/`_pushCopy.js`) e drena `push:`/`fcm:` chamando `sendWebPush`/`sendFcmPush`, removendo linha inválida/expirada (410).
**Chamado por:** disparado pelo próprio Cloudflare (cron trigger declarado em `workers/wrangler.toml`), não por outro módulo do código.
**Régua:** `workers/poopAgenda.parity.test.js` (§144), `workers/push-scheduler.test.js`, `workers/push-scheduler.qa2.test.js` (7, desde `592e2c14` — 22h BRT no D0 não sai, 16h BRT em Tóquio D0 não sai, `-1 → 0`, `bornAt` ilegível → copy de sempre, 401 do FCM não apaga a inscrição, OAuth fora não cala o erro). ⚠️ O `00-CONSOLIDADO.md` §3.1 lista "`drainPrefix` desindexa a entrada morta" — **não aterrissou** em `592e2c14` (`grep -n desindexar workers/push-scheduler.js` vazio); o cron continua sem tocar `pushidx:`, `workers/pushCopy.parity.test.js`, `workers/vapid.parity.test.js`.
**Avisos do arquivo:** o TEXTO e as HORAS não moram aqui — são de `_pushCopy.js`. O contato VAPID (`CONTACT`) é `mailto:` do dono, trocado em 07/09/2026 de um endereço `@digiapp.app` que não pertencia a este projeto.

**Exports adicionais (cobertura 09/12/2026):**
- `cedeAoRitmo` (function) — true quando o ritmo das refeições substitui o convite genérico das 10h e 16h, ou o lembrete de deitar substitui o boa-noite das 22h.
- `sleepNotifFor` (function) — lembrete de deitar da inscrição no passo do cron que contém `início − 30 min`; `null` sem `sleep` válido, fora do passo ou no D0.
- `suprimidoHoje` (function) — o teto diário (`PUSH_DAILY_CAP`) cortou esta chave hoje? Obedece `x = {d, k}` só no dia `d` do fuso da inscrição.
- `mealNotifFor` (function) — notificação de refeição da inscrição neste instante; `null` se ritmo desligado, fora de hora, na janela de descanso ou D0.

### `workers/webpush.js`
**Dono de:** o protocolo Web Push completo (RFC 8292 VAPID + RFC 8291 criptografia + RFC 8188 `aes128gcm`), em WebCrypto puro, sem biblioteca.
**Exports:**
- `sendWebPush(sub, payload, vapidJWK, vapidPublicKey, contact)` — monta o JWT VAPID (ES256), criptografa o payload (ECDH + HKDF + AES-GCM) e faz o POST ao endpoint da subscription, com `redirect:'manual'` (um 302 de host permitido não deve arrastar o JWT VAPID para fora da allowlist).
**Chamado por:** `workers/push-scheduler.js`.
**Régua:** `workers/vapid.parity.test.js`.

### `functions/api/_talents.js`

> ⚰️ **29/12/2026:** árvore refeita em `921d0abfc` (27/12/2026). o texto abaixo descreve a árvore antiga: no servidor `_talents.js` não exporta mais `talentBonus` nem `talentCheerScale` (`talentBonus` segue só no cliente, `src/utils/talents.ts`). Ver «Sincronização 29/12/2026».
**Dono de:** o ESPELHO de `src/utils/talents.ts` no servidor (PR7): valida `talentPicks` no `save.js` (contra o Vínculo do próprio save) e dá a parcela de talento do canal de bônus do duelo (`_duel.js`). Vetor inválido é descartado.
**Exports:** `TALENT_POINTS_MAX`, `PICKABLE`, `talentPointsFor`, `isValidPicks`, `sanitizeTalentPicks`, `talentBonus`, `talentAttrBonus` e `talentCheerScale` (PR7b: canal de PvP por atributo e rendimento da torcida do Duelo; `_duel.js › duelSide` os lê e devolve `cheerScale`).
**Régua:** `functions/api/talents.parity.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `PICKABLE` (const) — a árvore espelhada: id → grau máximo, `kind`, valor por grau e pré-requisitos (REGISTRO §TALENTOS-48).
- `talentValue(picks, bondLevel, kind)` (function) — valor do talento, igual ao do cliente.
- `talentOf(save, kind)` (function) — o mesmo, com o Vínculo saindo do `totalXP` do save.
- `talentAttrBonus` (function) — a parcela do talento em ATK/DEF/SPD.
- `talentoDe(env, saveId, kind)` (function) — lê o save do KV e devolve o talento; qualquer falha vale 0. Usado no presente (`community.js`) e na Seiva (`guild.js`).

### `functions/api/_fichaJornada.js`
**Dono de:** o ESPELHO no servidor da parte pura do registro `fichaJornada` (PR15c): sanea a forma, recalcula o `plano` dos `galhos` (o enviado é ignorado), faz cumprir a imutabilidade por estágio contra o save gravado e dá a família gravada que o duelo lê (`_duel.js › duelSide`: vale mais que o cache editável `soulmonSkills`, e só na lista fechada). Não recalcula a família (depende de seed e Oráculo fora do save — risco aceito, REGISTRO §2.33). Nunca rejeita o save.
**Exports:** `PESO_COMPORTAMENTO`, `MIN_AMOSTRA`, `GALHO_MAX`, `ESTAGIOS_COM_JANELA`, `FAMILIAS_VALIDAS`, `GALHO_PARA_ELEMENTO`, `cleanGalhos`, `cleanAt`, `planoDoComportamento`, `sanitizeFichaJornada`, `enforceImmutableFicha`, `fichaJornadaFamilia`.
**Régua:** `functions/api/fichaJornada.parity.test.js`.

### `functions/api/_avatares.js`
**Dono de:** a LISTA FECHADA de avatares de perfil (Tarefa C) — GERADO por `scripts/gerar-avatares.mjs` (não editar à mão). `AVATAR_IDS` (123 ids) e `avatarIdOrNull`: o servidor só guarda/devolve id desta lista (`save.js › avatarId`, `community.js › profile`, `publicProfile`, `match.opponent`, linhas de rank); o resto vira `null`.
**Exports:** `AVATAR_IDS`, `avatarIdOrNull`.
**Régua:** `src/utils/avatar.test.ts` (paridade com `catalogo.json`), `functions/api/avatarPerfil.save.test.js`.

### `functions/api/_frames.js`
**Dono de:** o espelho, no servidor, dos ids de moldura de `src/utils/frames.ts` (`FRAME_IDS`, `frameIdOrNull`): `equippedFrame` do save e `frameId` do perfil público só valem se o id estiver no catálogo.
**Exports:** `FRAME_IDS`, `frameIdOrNull`.
**Régua:** `src/utils/avatar.test.ts` (paridade com `FRAMES`), `functions/api/avatarPerfil.save.test.js`.

### `functions/api/_homeSkins.js`
**Dono de:** a conferência de FORMA das skins da Home no servidor (`HOME_SKIN_ID_RE`, `homeSkinIdOrNull`, `clampOwnedHomeSkins`, teto `HOME_SKINS_MAX`): `equippedHomeSkin` e `ownedHomeSkins` do save só valem no formato (cosmético, o servidor não concede nem fecha o catálogo; skin nova entra só em `src/utils/homeSkin.ts`).
**Exports:** `HOME_SKIN_ID_RE` · `HOME_SKINS_MAX` · `homeSkinIdOrNull` · `clampOwnedHomeSkins`.
**Régua:** `src/utils/homeSkin.test.ts` (todo id do catálogo passa no formato).

### `functions/api/_evoFeed.js`
**Dono de:** a faixa de evoluções no servidor (04/11/2026, dono): feed global curto, escrito pela ação `profile` de `community.js` quando o estágio confirmado pelo save passa do pico da conta (`evoPeakRank`, só sobe), com cooldown por conta (`evoFeedAt`) e 1 evento por conta. A leitura (`evoFeed`) refiltra pelo perfil atual: ausente, escondido ou sem PvP não sai; nome e criatura são os atuais. Sem controle/bidi, contato ou palavrão. A exclusão de conta limpa o blob. Interruptor: `EVO_FEED_DISABLED`. A resposta nunca leva saveId nem pid.
**Exports:** `EVO_FEED_KEY` · `EVO_FEED_MAX` · `EVO_FEED_TTL_MS` · `EVO_FEED_VIEW` · `EVO_FEED_BLOB_TTL_S` · `EVO_FEED_COOLDOWN_MS` · `parseStage` · `isEvolution` · `peakOf` · `decideEvo` · `feedText` · `buildEvent` · `readFeed` · `pushEvent` · `purgeFeedOf` · `liveFeed` · `publicEvent`.
**Régua:** `functions/api/community.evoFeed.test.js`.

### `functions/api/_equipment.js`
**Dono de:** o ESPELHO de `src/utils/equipment.ts` no servidor (PR8): sanea o campo `equipment` e o registro `bitsOrigin` do save (`save.js`) e dá a parcela de equipamento por atributo do canal de bônus do duelo (`_duel.js › duelSide`). Slot forjado é descartado; o teto de 5% limita um save forjado.
**Exports:** `EQUIP_SLOTS`, `SLOT_ATTR`, `TIER_PCT`, `FRAGMENTS_MAX`, `EQUIP`, `sanitizeEquipment`, `equipAttrBonus`, `sanitizeBitsOrigin`.
**Régua:** `functions/api/equipment.parity.test.js`.

### `functions/api/_honra.js`
**Dono de:** os pontos do Torneio por RANK (decisão do dono 11/11/2026): o ganho de uma vitória sobe contra oponente acima (até ~2×) e desce contra bem abaixo (piso 3), por diferença de pontos da season (`ganhoPorRank`), e cai com a N-ésima vitória do dia sobre o MESMO oponente. O corte por level (PR13, `ganhoDePontos`/`fatorPorLevel`) ficou só para a Honra (`honorFactor`). Nunca mexe no que se perde. Os pontos vêm congelados em `duelStart` (`pending.pts`).
**Exports:** `HONRA_PONTOS_VITORIA`, `HONRA_PONTOS_DEFESA`, `HONRA_LEVEL_CARENCIA`, `HONRA_LEVEL_QUEDA`, `HONRA_FATOR_POR_REPETICAO`, `fatorPorLevel`, `fatorPorRepeticao`, `ganhoDePontos`, `HONRA_TETO_DIA_POR_PAR`, `PONTOS_PISO_VITORIA`, `PONTOS_RANK_ESCALA`, `PONTOS_RANK_MULT_MAX`, `multPorRank`, `ganhoPorRank`.
**Chamado por:** `community.js › settleMatch` (devolve `gain`/`honorFactor`/`gainReason`/`lifetime` no `match`).
**Régua:** `functions/api/community.farm.test.js`.

### `functions/api/_guerra.js`
**Dono de:** a GUERRA DE GUILDA 4×4 no servidor (PR4): monta o esquadrão (quem pediu + os mais antigos, só com ficha de luta, até 4), PAREIA POR TAMANHO (fila `coopWarQ:<size>`), resolve cada confronto com o combate v3 (`simulateDuel`, semente do servidor, level mais alto contra level mais alto) e rega a casa das duas guildas (seiva `guerra`: 24/12/8). Uma guerra por guilda por dia do jogador. A resposta nunca traz saveId, estágio, HP nem dano — só desfecho por confronto e o nome da guilda rival.
**Rival semente (13/11/2026, REGISTRO §322):** sem rival REAL na fila do tamanho, `buscarGuerra` tenta uma guilda semente do registro `seedGuild:v1` (escrito só pelo script do dono `seed-guildas.mjs`; `{ v, tag, slots: { slot: { gid, code } } }`). Lê o registro UMA vez e só nesse caso (cache local da requisição); sem a chave, comportamento antigo (entra na fila). Nunca a própria guilda; só blob com `seed.tag === 'seed-guildas-v1'`; só os simulados de `seed.members` ainda na guilda (um real que tenha entrado não luta pelo lado semente); esquadrão do MESMO tamanho; reserva `coopWarSeed:<gid>` (24 h) gravada ANTES de resolver, então uma semente luta no máximo uma guerra por dia; tenta no máximo 2 sementes (`SEED_TENTATIVAS`), na ordem rodada por hash(gid real|dia). O lado semente não grava nada (sem `coopWarRes`, sem seiva, sem fila); o real recebe resultado e seiva de sempre, com `enemy` = nome da semente. Custo sobre "entrar na fila": +1 leitura do registro, +2 por semente tentada (reserva + blob), os saves do esquadrão semente (lidos em lote só até completar o tamanho); escritas: reserva + resultado (+ a seiva do lado real, como numa guerra real). KV sem CAS: duas buscas no mesmo instante podem, em tese, pegar a mesma semente (mesmo limite da fila).
**Exports:** `WAR_MIN`, `WAR_MAX`, `WAR_PTS`, `WAR_QUEUE_TTL`, `WAR_RES_TTL`, `coopWarQKey`, `coopWarWaitKey`, `coopWarResKey`, `coopWarSeedKey`, `SEED_REGISTRY_KEY`, `SEED_TAG`, `SEED_TENTATIVAS`, `SEED_RESERVA_TTL`, `gidsDoRegistro`, `ordemDasSementes`, `montarEsquadrao`, `resolverGuerra`, `estadoDaGuerra`, `buscarGuerra`.
**Chamado por:** `guild.js` (`guildWar`, `guildWarSeek`).
**Régua:** `functions/api/guild.guerra.test.js`, `functions/api/guild.guerra.semente.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `coopWarReplayKey(gid)` (const) — chave `coopWarReplay:<gid>` do replay da última guerra (TTL 3 dias).
- `replayDaGuerra(env, gid)` (async function) — replay gravado `{day, enemy, duels:[{seed, me, opp}]}` ou `null`.
- `registrarGuerra(env, lados, hoje, pares)` (async function) — grava o replay e entrega a carta `guild-war` (Vitória/Empate/Derrota) a cada membro dos clãs reais; nunca derruba a guerra (falha só é logada); sem push.

### `functions/api/_guerraPts.js`

**Dono de:** `WAR_PTS` (Seiva da casa por esquadrão e resultado: vitória, empate, derrota). Fica fora de `_guerra.js` porque um `.d.ts` parcial esconderia o resto do módulo e quebraria o build.

### `functions/api/_feira.js`
**Dono de:** A FEIRA: O CHEFE E O DESAFIO (`docs/PLANO-FEIRA-CHEFE.md`, 28/10/2026). Quando o Solmon volta da Missão o clã encontra um mistério: um **Chefe** de HP compartilhado (1 ataque por dia por pessoa, nunca regenera, nunca morre sozinho) ou uma **Trilha** de desafios pessoais. O servidor decide tudo: o dano nasce de uma re-simulação com semente do servidor (`fightSteps` de `_combate.js` sobre a ficha do SAVE, a mesma base de `_guerra.js`), o abate é uma chave constante e idempotente (`feiraDead`), o estado do clã é DERIVADO na leitura (`lerEstadoFeira`: `boss`/`trail`/`rest`) e nenhuma transição é agendada. **LIGADA desde 29/10/2026** (`7b5e8ca172`, decisão do dono em modal): a constante `FEIRA_CHEFE_DESDE` passou de `2099-12-31` para `2026-10-29`, e a variável de ambiente de mesmo nome, se for uma data válida, manda sobre ela (`feiraLigada`) — uma data no futuro DESLIGA sem deploy de código. Desligada, as ações `guildFeira*` respondem `404 not available`.
**Exports:** `FEIRA_CHEFE_DESDE`, `feiraLigada`, `DANO_MEDIO`, `COMPARECIMENTO`, `ATAQUE_TETO` (150), `NIVEL_MAX` (20), `TRAIL_PCT` (0 desde 07/12/2026, D-51: sem Trilha na Feira; era 30), `TRAIL_MAX_DAYS` (3), `SPAWN_GAP_DIAS` (2), `ARAUTO_NIVEL_MIN` (15), `FIGHT_SECONDS`, `DIAS_BASE` (1,5), `hash32`, `nivelDoMisterio`, `diasAlvo`, `bossHpFor` (piso `3 × ATAQUE_TETO`), `danoBaseFor`, `kindDoMisterio` (30% Trilha, mistério 0 sempre Chefe), `BOSS_ROSTER`/`ARAUTO`/`bossDoMisterio` (espelho de `src/data/bossRoster.ts`, travado por `feira.paridade.test.js`), `lerEstadoFeira`, `pctDoChefe`, `danoDoChefe`, `simularAtaque`, `fichaDoAtacante`, `sementeDoServidor`, `eventoDaFeira`, `resumoDaFeira`, `marcarFeira`, `gravarGolpe`, `reciboDaFeira`, `recompensaDoChefe`, `resgatarChefe`, `TRAIL_GAMES`, `jogoDaTrilha`, `seededRng`, `gerarZip`/`validarZip`, `gerarColcha`/`validarColcha`, `gerarPicross`/`validarPicross`, `gerarTroca`/`validarTroca`, `gerarInstancia`/`instanciaDaTrilha`/`solucaoDaTrilha`/`conferirTrilha`, `iniciarTrilha`, `entregarTrilha`.
**Regras que ficam:** calibração corrigida em 28/10/2026 (o plano dava 2,5 a 3,1 dias ao clã de 4 no nível 1; Monte Carlo no teste) — `diasAlvo(L) = min(7, 1,5 + 0,25·(L−1))`; HP = foto do dia em que o mistério surge; dano de um ataque = `70 + 10·stagePower` vezes o desempenho da ficha (razão contra a ficha de referência do mesmo level, `[0,7; 1,5]`), teto 150; a Trilha NÃO mexe na vida do chefe (só seiva da Casa, `+3`, e `+1` Emblema por recibo); `reward.essences` é só o gancho (sempre `[]`) e `reward.element` o elemento do chefe. A resposta nunca traz nada por pessoa (LV-G1).
**Chamado por:** `guild.js` (`guildFeira*`, `guildRaidHit.evento`, `vistaDaGuilda`).
**Régua:** `functions/api/_feira.test.js`, `guild.feira.chefe.test.js`, `guild.feira.trilha.test.js`, `feira.paridade.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `DESEMPENHO_MIN`, `DESEMPENHO_MAX` (const) — limites do fator de desempenho: 0,7 e 1,5.
- `FEIRA_MIN_MEMBROS` (const) — 3: piso de membros no cálculo do HP do chefe.
- `LOG_MAX` (const) — 160: tamanho máximo do log.
- `CHEFE_BITS_TETO`, `CHEFE_EMBLEMAS_TETO` (const) — tetos do resgate do chefe: 150 Bits e 10 Emblemas.
- `TRILHA_SEIVA`, `TRILHA_EMBLEMAS`, `TRILHA_TENTATIVAS_DIA` (const) — Desafio de trilha: 3 de seiva, 1 Emblema, 12 tentativas por dia.
- `torcidaDoDia` (function) — lê a torcida anônima pelos summons do clã hoje: `cheered` (eu) e `cheeredBy` (outro).
- `torcerPeloCla` (function) — grava a torcida de hoje, idempotente, só na chave do próprio membro.
- `essenceDoChefe` (function) — essências do chefe: 5 + floor(L/5).
- `TRAIL_GAMES_ACEITOS` (const) — jogos da trilha aceitos: `TRAIL_GAMES` + patches.
- `TRAIL_SELO_LEVEL` (const) — 3: level do Selo.
- `TRAIL_MIN_MS` (const) — tempo mínimo plausível start→done por jogo (picross 8000, zip 4000, patches 4000, selo 6000, troca 10000, eco 6000 ms).
- `TRAIL_PUZZLE_SIZE` (const) — 5: lado da grade de puzzle.
- `TROCA_CARTAS`, `TROCA_PAR` (const) — jogo Troca: 30 cartas, 24 pares.
- `REFLEXO_PAR` (const) — alvo modesto do jogo de reflexo/memória (eco: 5), nunca ranking.
- `gerarSelo` (function) — instância do Selo: 8 casas visíveis, 6 opções e `solution` (índice da certa, nunca enviado).
- `validarSelo` (function) — confere a escolha contra `solution`.

### `functions/api/_duelLoad.js`
**Dono de:** a ficha de luta derivada do SAVE no KV (`loadDuelSide`, teto S1, save gigante = "não luta"), compartilhada pelo duelo fantasma (`community.js`) e pela guerra (`_guerra.js`) — antes era um closure de `community.js`.
**Exports:** `loadDuelSide`.
**Chamado por:** `community.js`, `_guerra.js`.
**Régua:** `functions/api/community.duel.v3.test.js`, `guild.guerra.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `loadDuelSideWithSprite` (function) — carrega o lado do duelo de um save no KV junto de `spriteUrl` e `artLine`; id inválido ou save ausente devolve tudo `null`.

### `functions/api/_encontro.js`

**Dono de:** o ENCONTRO DA VOLTA (REGISTRO §294): `sortearEncontro(save, hoje, bonusPct)` (`mercador` ~8%/12%, `desafio` 25% do total, `chefe` o resto; determinístico), `resolverEncontro(sorteado, abre)` (cai Mercador → Desafio → Chefe; `achado` só se nada abre), `achadoDoDia`, `desafioK`/`DESAFIO_K0`=500000 (o `k` sintético do desafio pessoal), `eventoDoDesafio`, `estadoDoDesafio`, `lerEncontro`/`gravarEncontro` (`encontro:<save>:<dia>`, a verdade que os endpoints do desafio conferem). **Chamado por:** `guild.js` (`guildRaidHit`, `guildFeiraTrail*`). `_casa.js` ganha `somarBitsDesafio` (10 Bits/dia ao tesouro, campo `desafioBits`).

**Exports adicionais (cobertura 09/12/2026):**
- `DESAFIO_PCT` (const) — 25: chance do Desafio, em % das voltas.
- `ACHADO_BITS_MIN`, `ACHADO_BITS_MAX` (const) — Bits do achado: 10 a 20.
- `ehDesafioK` (function) — `k` inteiro ≥ `DESAFIO_K0` (500000) é o desafio pessoal do dia.
- `encontroKey` (function) — chave KV `encontro:<save>:<dia>` do encontro resolvido na volta.

### `functions/api/_casa.js`
**Dono de:** a CASA DA GUILDA no servidor (PR2): seiva por fonte (`doacao`/`missao`/`guerra`), doação de Bits com teto diário (`CASA_BITS_POR_DIA`), slot de item por membro e o estágio derivado na leitura (`casaStageFor`). Chave pessoal `coopCasa:<gid>:<save>`; os pontos de quem sai viram `casaLegado` (a casa nunca encolhe). A vista nunca devolve pontos nem limiares.
**Exports:** `CASA_*` (constantes), `pontosDeMissao` (seiva da missão: cresce com o level e com a roda ativa), `coopCasaKey`, `normalizarCasa`, `pontosDaCasa`, `lerCasa`, `casaStageFor`, `doarBits`, `somarPontos`, `definirSlot`, `bitsDaCasa` (total de Bits doados ao clã, W14b), `recolherCasaDetalhe`, `recolherCasaDeQuemSai`, `totalDaCasa`.
**Chamado por:** `guild.js` (`guildDonate`, `guildSlot`, vista), `_coop.js` (cartão e `coopLeave`).
**Régua:** `functions/api/guild.casa.test.js`, `src/utils/guildRules.parity.test.ts`.

**Exports adicionais (cobertura 09/12/2026):**
- `CASA_TTL` (const) — 120 dias.
- `CASA_BITS_POR_PONTO` (const) — 10; 1 ponto de seiva por 10 Bits doados.
- `CASA_DOACOES` (const) — `[50, 100]`; as únicas doações aceitas (UMA por pessoa por dia do jogador).
- `CASA_BITS_MIN` (const) — 50; menor doação aceita.
- `CASA_PTS_FONTE_DIA_MAX` (const) — 60; teto de pontos por fonte e dia para missão/guerra.
- `CASA_STAGES` (const) — estágios da árvore: fagulha, haste, latao, flores, cristais, aurora.
- `CASA_THRESHOLDS` (const) — seiva mínima de cada estágio: `[0, 40, 120, 280, 520, 900]`.
- `CASA_PERTO_FRACAO` (const) — 0,2; fração do trecho restante que acende o `perto` binário.
- `CASA_FONTES` (const) — fontes de seiva: doacao, missao, guerra.
- `CASA_ITEM_RE` (const) — regex do id de item de slot (`^[a-z0-9][a-z0-9_-]{1,39}$`).
- `DESAFIO_BITS_CLA` (const) — 10; Bits que cada Desafio cumprido põe no tesouro do clã.
- `somarBitsDesafio(env, gid, save, hoje)` (function) — põe `DESAFIO_BITS_CLA` no tesouro (não na seiva, não no bolso de ninguém); idempotente por dia do jogador; devolve os Bits que entraram agora (0 = já entrou hoje).

### `functions/api/_oponenteEstagio.js`
**Dono de:** a distribuição do estágio dos oponentes sorteados (10/11/2026, REGISTRO §282): `ESTAGIO_PESOS` (delta oponente−jogador: −2 3%, −1 25%, 0 40%, +1 25%, +2 7%; outro delta pesa `PESO_RESTO`) e o sorteio ponderado sem reposição usado por `pickSparOpponents` e `pickRankedOpponents`.
**Exports:** `ESTAGIO_PESOS`, `PESO_RESTO`, `stageRankOf`, `pesoDoDelta`, `ordenarPorEstagio`.
**Chamado por:** `_treino.js`, `_rankedPick.js`.
**Régua:** `functions/api/_oponenteEstagio.test.js`.

### `functions/api/_rankedPick.js`
**Dono de:** o SORTEIO RANQUEADO do Torneio (guilda-lancamento PR1, 11/10/2026): `opponents` devolve 3 oponentes aleatórios dentre os `RANKED_WINDOW` (6) mais próximos de `lifetimePoints` de quem pede — a mesma medida da faixa. O jogador não escolhe (isso é a Arena livre); o número nunca sai na resposta.
**Exports:** `RANKED_WINDOW`, `RANKED_PICKS`, `pickRankedOpponents`.
**Chamado por:** `community.js › opponents`.
**Régua:** `functions/api/rankedPick.test.js`.

### `functions/api/_treino.js`
**Dono de:** o TREINO ("Sparring"), a 2ª aba do Torneio (10/11/2026): sorteio de 5 oponentes por faixa de VÍNCULO (nunca por ranking; `SPAR_BOND_RANGE` ±3, ampliando de `SPAR_RANGE_STEP` enquanto houver menos de `SPAR_PICKS`) e a Honra da vitória (1 a 2, teto `SPAR_HONOR_DAILY_CAP` = 20 por dia do JOGADOR, contador `sparHonor:<id>:<dia>` no KV). Não toca `rank:*`, placar, faixa nem `lifetimePoints`.
**Exports:** `SPAR_NEAR_SHARE`, `sparLevelWindow`, `bondELevelOf` (Sparring por NÍVEL similar, REGISTRO §286: 75% da lista dentro de ±10%/±2 níveis do jogador, o resto pela faixa de Vínculo), `SPAR_PICKS`, `SPAR_BOND_RANGE`, `SPAR_RANGE_STEP`, `SPAR_SCAN_MAX`, `SPAR_HONOR_MIN`, `SPAR_HONOR_MAX`, `SPAR_HONOR_DAILY_CAP`, `SPAR_PENDING_TTL_S`, `pickSparOpponents`, `sparHonorRoll`, `grantSparHonor`, `sparHonorKey`, `sparPendingKey`, `sparDoneKey`; tickets (REGISTRO §280): `TREINO_TICKET_MATCHES` (20), `TREINO_EXTRA_TICKET_BITS` (30), `TREINO_EXTRA_TICKETS_MAX` (3), `sparTicketKey`, `sanitizeSparTicket`, `sparTicketStatus`, `readSparTicket`, `buySparTicket`, `spendSparMatch`, `readSparHonorUsed`. **Falha de leitura do KV PROPAGA** (Antislop P1, REGISTRO §374): ausente/ilegível = zerado, mas `get` que rejeita lança (o handler vira 500 da plataforma, que o app retenta); `grantSparHonor(…, usedLido?)` e `spendSparMatch(…, lido?)` aceitam o valor já lido para o `sparMatch` ler tudo antes de apagar o duelo aberto.
**Chamado por:** `community.js › sparOpponents / sparStart / sparMatch / sparBuyTicket`.
**Régua:** `functions/api/community.treino.test.js` (inclui a paridade das constantes com `src/utils/currencies.ts`); falha do KV: `functions/api/community.kvFalha.antislop.test.js` (e o lado do app, `src/utils/community.retry5xx.antislop.test.ts`).

**Exports adicionais (cobertura 09/12/2026):**
- `SPAR_RESERVE_TTL_S` (const) — 120 s da reserva do ticket extra. `sparReserveKey(id, day)` (const) — `sparReserve:<id>:<dia>`; `buySparTicket` usa para a compra em duas fases.
- `SPAR_TZ_LOCK_MS` (const) — 24 h: âncora de fuso do Treino fica travada (viagem real só troca depois). `SPAR_TZ_TTL_S` (const) — 60 dias de validade no KV. `SPAR_TZ_REFRESH_MS` (const) — 30 dias: idade a partir da qual é regravada. `sparTzKey(id)` (const) — `sparTz:<id>`.
- `fixarTzTreino(env, id, tz)` (function) — fixa/devolve a âncora de fuso para que Honra e tickets sigam UM dia por conta.

### `functions/api/_gates.js`
**Dono de:** o ESPELHO de `src/utils/gates.ts` (a tabela de portões do Vínculo); `community.js` e `_bond.js` leem daqui.
**Exports:** `GATES`, `BUILDING_GATES`, `MOVED_BUILDINGS`, `currentBuildingId`, `MASMORRA_ALTO_A_PARTIR_DO_ANDAR`, `gateFor`.
**Valores em 29/10/2026:** `GATES` — `pvp` 3 e `torneio` 3 (⚰️ 5; a Arena inteira abre no Vínculo 3, `c4f7078c04`, 28/10), `masmorraAlto` 8, `renascimento` 12. `BUILDING_GATES` — `hall.feira` 5 (fixa), `hall.guilda` e `hall.grove` 2 (⚰️ 4), `arena.guerra` 3 (⚰️ 5). **Ids da Forja (#187, 28/10/2026):** `forja.ferreiro`, `forja.refugio`, `forja.caderno`, `forja.oficina` (⚰️ `mercado.ferreiro`, `exploracao.refugio`, `exploracao.caderno`, `exploracao.oficina`) e `exploracao.fenda`/`exploracao.dungeon` (⚰️ `arena.fenda`, `jogos.dungeon`); `MOVED_BUILDINGS` redireciona os ids antigos na leitura do save.
**Régua:** `functions/api/gates.parity.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `buildingGateFor(id, bondLevel)` (function) — porta de um prédio: `{open, minBond, bondLevel}` (nível ≥ 1 inteiro; `open` quando ≥ `BUILDING_GATES[id].minBond`).

### `functions/api/_dailyMissions.js`
**Dono de:** o ESPELHO de `src/utils/dailyMissions.ts` que o servidor usa: sanear `dailyMissions` e `firstTimes` do save (listas fechadas de eventos e ids, contagem 0..99).
**Exports:** `DAILY_COUNT_CAP`, `DAILY_EVENTS`, `DAILY_MISSION_IDS`, `FIRST_TIME_IDS`, `sanitizeDailyMissions`, `sanitizeFirstTimes` (+ `sanitizeFeats`, `sanitizeMissionsClaimed`). Os `visit:` de `FIRST_TIME_IDS` seguem os ids da Forja de 28/10/2026 (`visit:forja.ferreiro`, `visit:forja.refugio`, `visit:forja.caderno`, `visit:forja.oficina`, `visit:exploracao.fenda`).
**Chamado por:** `functions/api/save.js`.
**Régua:** `functions/api/dailyMissions.parity.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `FEAT_CAP` (const) — 999999; teto dos contadores de feat.
- `FEAT_KEYS` (const) — 13 contadores aceitos: zipSolved, patchesSolved, rogueFloors, dinoDashSmashed, pptNormalWins, clanShopBuys, regens, focusPrepared, seloSolved, fairBuys, barrageBest, dinoNormalBest, rankTier.

### `functions/api/_missionEvents.js`
**Dono de:** o RAZÃO dos eventos que confirmam as missões `journal-days`, `focus-days`, `gift-sent` e `d-presente` (REGISTRO §309) e a conferência delas no POST do save. Razão por semana `mval:<saveId>:<semana ISO>:j|f|g` (dias do journal, dias do foco, presentes por dia), TTL 45 dias.
**Exports:** `WEEKLY_VALIDATED`, `DAILY_VALIDATED`, `LEGACY_WEEKLY`, `toIsoDay`, `isoWeekOf`, `recordMissionEvent(store, saveId, kind, dia, nowMs)` (idempotente por dia em `j`/`f`; soma 1 por dia em `g`; janela ±36 h, 8 dias para trás no journal), `recordJournalDays`, `enforceWeeklyMissions`, `enforceDailyMissions` (contagem = `max(gravado, min(recebido, confirmado))`; resgate novo só com contagem >= alvo; `friend-visit` só vale se já gravado).
**Chamado por:** `save.js` (POST, antes dos contadores diários monotônicos), `focus-journey.js` (conclusão com recibo), `community.js` (`action=gift` aceito).
**Régua:** `functions/api/missionEvents.test.js`, `missionEvents.gift.test.js`, `missionEvents.parity.test.js`, `focus-journey.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `DAILY_VALIDATED_EXTRA` (const) — missões de NPC que contam o mesmo evento `presente`: Zumi (alvo 2) e Papus (alvo 1); espelho de `npcMissions.ts`.

### `functions/api/_mealRhythm.js`
**Dono de:** a conta de horário do RITMO DAS REFEIÇÕES, nas três árvores (cliente, worker de push, rotas de inscrição) — ESM puro, sem dependência, com `_mealRhythm.d.ts`.
**Exports:** `MEAL_KEYS`, `MEAL_STEP_MIN` (30), `MEAL_WINDOW_MIN` (120), `MEAL_MIN_GAP_MIN` (180), `DEFAULT_MEAL_TIMES` (09:00 · 13:30 · 20:00), `MEAL_RANGE_MIN`, `PUSH_DAILY_CAP` (4), `MEAL_TICK_CRON` (`*/30 * * * *`); `parseHHMM`, `formatHHMM`, `normalizeMealTimes` (grade de 30 min, faixa, ordem, distância — senão o padrão), `mealMinutes`, `localMinutes`, `inRestArc`, `mealAtTick`, `openMealWindow`, `seededIndex`.
**Chamado por:** `workers/push-scheduler.js`, `functions/api/_pushCopy.js`, `functions/api/_pushIdentity.js`, `src/utils/mealRhythm.ts`.
**Régua:** `workers/mealRhythm.parity.test.js` (varre as 48 passadas do dia com o worker real e prova o teto).

**Exports adicionais (cobertura 09/12/2026):**
- `tickOf(localMin)` (function) — passo de 30 min do cron em que o minuto local cai (mesmo arredondamento de `mealAtTick`).

### `functions/api/_pushBudget.js`
**Dono de:** o TETO (`PUSH_DAILY_CAP`) e a PRIORIDADE dos pushes do dia (REGISTRO §113) — ESM puro, sem dependência (além de `_mealRhythm.js`), com `_pushBudget.d.ts`. Uma conta só, lida pelo planejador do cliente, pelo worker (via `x` da inscrição) e pelo teste dos 5 fusos.
**Exports:** `PUSH_KINDS_BY_PRIORITY` (cocô > fome > energia cheia > lembrete de deitar > refeição > hora fixa > progresso), `PROGRESS_PUSH_MAX_PER_DAY` (1), `pushPriority(kind)`, `capPushes(candidates, cap)` → `{ kept, dropped }` (`committed` nunca é cortado e conta).
**Chamado por:** `src/utils/petPushEvents.ts`.
**Régua:** `workers/pushBudget.parity.test.js` (worker real × 48 passadas × 5 fusos), `src/utils/petPushEvents.test.ts`.

### `functions/api/crash.js`
**Rota:** `/api/crash` · **Métodos:** `POST` (relatório de falha), `GET` (leitura do dono) — via `onRequest`/`onRequestGet`.
**Dono de:** o diagnóstico de falhas do beta, sem SDK de terceiro. `sanitizeReport` é allowlist (`kind`, `msg`, `stack`, `ver`, `route`, `plat`); campo extra derruba o relatório. O servidor re-limpa com `scrub` (não confia no cliente). Agrupa por assinatura (`signatureOf`: SHA-256 de kind+msg+primeiro frame).
**Auth:** `POST` anônimo (nada identificável é aceito nem gravado). `GET` exige `X-Metrics-Key` == `env.METRICS_ADMIN_KEY` (404 sem a variável; mesmo segredo de `metrics.js`).
**Rate limit:** `_rateLimit.js`, buckets `crash` (10/min/IP) e `crash-read`; teto de `MAX_SIGNATURES_PER_DAY` assinaturas novas por dia.
**Grava/lê:** `kv(env)`, chave `crash:<YYYY-MM-DD>:<assinatura>` = `{ kind, msg, stack, ver, route, plat, n, first, last, vers }`, com `expirationTtl` de 14 dias.
**Erros:** `400` corpo grande/inválido/fora da allowlist · `429` · `503` sem KV · `404`/`401` na leitura · `405`.
**Cliente:** `src/utils/crashReport.ts`. **Leitura:** `node scripts/crash-report.mjs`. **Data Safety:** `docs/PLAY-DATA-SAFETY.md` §2.7.

**Exports adicionais (cobertura 09/12/2026):**
- `FLUSH_EVERY_MS` (const) — 1 h; repetição da MESMA assinatura soma em memória do isolate e só vai à KV no máximo 1×/hora.
- `MAX_CRASH_WRITES_PER_DAY` (const) — 100; teto diário de escritas de crash por isolate; acima, relatório aceito e descartado (200 `sampled:false`).
- `resetCrashMemory()` (function) — só para teste: limpa a memória do isolate e o contador de escritas.
- `CRASH_PREFIX` (const) — `crash:`; prefixo das chaves KV.
- `CRASH_TTL_SECONDS` (const) — 14 dias.
- `MAX_BODY_BYTES` (const) — 4 KiB; corpo maior é recusado.
- `MAX_MSG`, `MAX_STACK`, `MAX_ROUTE` (const) — cortes de mensagem (200), stack (800) e rota (80 chars).
- `MAX_READ_DAYS` (const) — 14; janela máxima de dias na leitura (GET admin).
- `KINDS`, `PLATS` (const) — valores aceitos: kind `boundary`/`error`/`rejection`; plataforma `apk`/`web`.
- `scrubRoute(route)` (function) — tira query/hash e troca segmentos que parecem id.

### `functions/api/feedback.js`
**Rota:** `/api/feedback` · **Métodos:** `POST` (mensagem de feedback/sugestão/bug do modal da Home), `GET` (leitura do dono), `OPTIONS` — via `onRequest`.
**Dono de:** a entrega da mensagem à caixa de revisão (REGISTRO §223). `sanitizeFeedback` é allowlist (`type` feedback|suggestion|bug, `message` 1–2000, `ver`, `build`, `plat`, `lang`); campo extra (uid, e-mail, saveId) derruba o corpo. `cleanMessage` tira controle/direção. Grava na KV ANTES do e-mail; `sendEmail` usa Resend (texto puro) só com `env.RESEND_API_KEY`.
**Auth:** `POST` anônimo; token Firebase opcional só para o balde por conta. `GET` exige `X-Metrics-Key` == `env.METRICS_ADMIN_KEY` (404 sem a variável).
**Rate limit:** binding `FEEDBACK_RL` (acima) + `_rateLimit.js`, buckets `feedback` (5/10 min/IP), `feedback-acct` (5/10 min, hash do sub) e teto diário de gravações do isolate.
**Grava/lê:** `kv(env)`, chave `feedback:<YYYY-MM-DD>:<id>` = `{ type, message, ver, build, plat, lang, at, emailed }`, TTL **30 dias** (`FEEDBACK_TTL_SECONDS`; era 90 até 05/11/2026, PR #579).
**Env:** `RESEND_API_KEY` (secret), `FEEDBACK_FROM`, `FEEDBACK_TO`, `FEEDBACK_DISABLED` (kill-switch). **Binding:** `FEEDBACK_RL` (Workers Rate Limiting nativo, `ratelimits` em `wrangler.jsonc`, 5 por 60 s por hash de IP — vale entre isolates e em `workers.dev`; sem o binding só valem os amortecedores do isolate).
**Erros:** `400` corpo inválido/tipo/mensagem · `429` · `503` sem KV/desligado · `404`/`401` na leitura · `405`.
**Cliente:** `src/utils/feedbackClient.ts`. **Privacidade:** `public/privacidade.html` §6e, `docs/PLAY-DATA-SAFETY.md`.

**Exports adicionais (cobertura 09/12/2026):**
- `FEEDBACK_PREFIX` (const) — `feedback:`. `FEEDBACK_TO_DEFAULT` (const) — destinatário padrão do e-mail de feedback.
- `TYPES` (const) — `feedback|suggestion|bug`; `LANGS` — `pt-BR|en`; `PLATS` — `apk|web` (allowlists).
- `MAX_MESSAGE` (const) — 2000 caracteres. `MAX_BODY_BYTES` (const) — 8 KiB. `MAX_WRITES_PER_DAY`, `MAX_EMAILS_PER_DAY` (const) — 50 cada, tetos globais por dia (memória do isolate).
- `RATE_LIMIT_MESSAGE` (const) — texto PT devolvido no 429.
- `resetFeedbackMemory()` (function) — zera os contadores em memória (só para teste).
- `rateKey(ip)` (function) — balde do limitador: IPv6 vira o prefixo /64; IPv4 fica como veio.
- `emailSubject(r)` (function) — assunto numa linha, sem CR/LF. `emailText(r, receivedAt)` (function) — corpo do e-mail em texto puro.

### `functions/api/_categories.js`

Espelho servidor de `src/types/categories.ts`: `CATEGORIES`, `LEGACY_CATEGORY_MAP`, `normalizeCategory` (aceita id antigo ou novo, devolve o novo). Usado por `chat.js`, `suggest-tasks.js` e `_chatActions.js`.

### Chat agente (11/10/2026) — `functions/api/_chatActions.js`, `_chatKnowledge.js`, `_chatKnowledge.data.js`, `_llm.js`

**`functions/api/_chatIdiomas.js`** — idiomas extras da resposta da IA (`CHAT_IDIOMAS`, `idiomaExtra(locale)`): lista fechada es-419, ja-JP, ru, zh-Hans, zh-Hant com o nome do idioma para o prompt, exemplos de voz, frases fixas e o portão de ações no idioma. Código fora da lista = PT/EN.

**`functions/api/_chatActions.js`** — definição das ferramentas (`TOOLS`) e o schema fechado das ações (`validateToolCall`, `sanitizeToolCalls`, `MAX_ACTIONS`). O modelo só propõe; nada grava.
**`functions/api/_chatKnowledge.js`** — busca BM25 sobre a base curada (`searchKnowledge`, `knowledgeBlock`, `MIN_SCORE`).
**`functions/api/_chatKnowledge.data.js`** — GERADO por `scripts/gen-chat-knowledge.mjs` a partir de `docs/manual/` (`npm run gen:chat-kb`); não edite à mão.
**`functions/api/_llm.js`** — adaptador único Groq (principal, tool calling) com fallback Gemini (`callChatModel`, `chatModel`, `hasChatProvider`).
**Chamado por:** `functions/api/chat.js`.
**Régua:** `functions/api/chat.actions.test.js`, `functions/api/chatKnowledge.stale.test.js`, `functions/api/chatActions.parity.test.js`.
**Regra:** [`docs/CHAT-SOULMON.md`](../../CHAT-SOULMON.md).


### `functions/api/rtdn.js` (11/10/2026)

**Rota:** `POST /api/rtdn` — Pub/Sub push das notificações em tempo real da Google Play (RTDN). Autentica o JWT OIDC do Pub/Sub (`_pubsubAuth.js`); o payload nunca é confiado: só aponta um `purchaseToken`, e o servidor reconsulta `purchases.subscriptionsv2`, reconhece a assinatura e abre/fecha a vitrine (`ent.sub`). Idempotente por `messageId` (D1 `rtdn_messages` ou KV). Nunca escreve tier nem Créditos.
**Variáveis:** `RTDN_AUDIENCE`, `RTDN_PUSH_SA_EMAIL`, `ANDROID_PACKAGE_NAME`, `GOOGLE_PLAY_SERVICE_ACCOUNT`.
**Respostas:** 401 sem JWT válido · 503 sem configuração · 2xx tratada/nada a fazer · 5xx para o Pub/Sub tentar de novo.
**Régua:** `functions/api/rtdn.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestPost` (function) — webhook Pub/Sub (RTDN) da Google Play: 503 sem configuração, 401 sem push autenticado, mensagem malformada responde 2xx; deduplica por `messageId` e atualiza a assinatura em `ent:`.

### `functions/api/_pubsubAuth.js` (11/10/2026)

**Exports:** `verifyPubsubPush(request, env)` (RS256 contra o JWKS da Google; confere `iss`, `aud`, `email`, `email_verified`, `exp`/`iat`; nunca lança), `pubsubAuthConfigured(env)`, `_resetPubsubJwksCache()`.
**Chamado por:** `functions/api/rtdn.js`.
**Régua:** `functions/api/rtdn.test.js`.

### `functions/api/_killSwitch.js` (release/beta-1, 11/10/2026)
**Dono de:** os interruptores do beta — `flagOn`, `isBillingDisabled` (`env.BILLING_DISABLED`), `isChatDisabled` (`env.CHAT_DISABLED`), `BILLING_DISABLED_MESSAGE`, `CHAT_DISABLED_MESSAGE`. Valor que liga: `1`/`true`/`yes`/`on`/`sim`.
**Chamado por:** `functions/api/billing.js` (`recusaSeLojaFechada`: 503 `billing-disabled` para comprovante que ainda não é da conta, antes do claim e do acknowledge; restaurar passa), `functions/api/chat.js` (503 `chat-disabled` antes de provedor e cota), `functions/api/config.js` (`billingDisabled`, `chatDisabled`).
**Régua:** `functions/api/killSwitch.test.js`, `functions/api/config.test.js`. **Operação:** [`docs/BETA-CONTINGENCIA.md`](../../BETA-CONTINGENCIA.md) §0.

### `functions/api/_betaAccess.js` (release/beta-1, 11/10/2026)
**Dono de:** o acesso do beta fechado — `parseBetaEmails`, `betaRuleApplies`, `betaAllows`, `betaGate`, `BETA_CLOSED_MESSAGE`. `BETA_EMAILS` (secret, e-mails normalizados) e `BETA_CLOSED` (flag). Flag ligada: fora da lista não acessa save, IA nem compra (403 `beta-closed`); flag desligada: aberto a todos, IA inclusive (lançamento público 07/12/2026; a lista vale só p/ beta-full). Fail-closed sem e-mail verificado.
**Chamado por:** `_auth.js` › `authorizeSaveAccess` (TODA rota por saveId, gate S1), `_aiGuard.js` (IA), `save.js`, `billing.js`, `subscribe.js`/`fcm-subscribe.js` (`isBetaClosed`). Comparação por `canonBetaEmail` (Gmail sem ponto/+tag). **Régua:** `functions/api/betaAccess.test.js`, `functions/api/betaClosed.routes.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `OPEN_TEST_UNTIL` (const) — `2026-11-27T00:00:00-03:00`: fim da janela aberta de teste (qualquer conta com e-mail verificado conta como allowlist e licença).
- `openTestActive` (function) — a janela vale agora? Falso com `OPEN_TEST_OFF` ligado ou depois da data; `now` injetável.
- `normalizeEmail` (function) — trim + minúsculas (cópia local da régua de `_auth.js`; paridade em teste).

### `functions/api/_chroma.js` e `functions/api/_png.js` (14/10/2026, §48)
**Dono de:** o chroma-key do sprite por API — `chromaKeyPng` (PNG com fundo verde `#00FF00` -> PNG RGBA binário, despill, ilhas `<24 px` fora, recorte com margem), `keyRgba`, `BadChromaError` (`bad-chroma`); e o codec PNG mínimo em JS puro sobre `fflate` (`decodePng`, `encodePng`).
**Chamado por:** `generate-sprite.js` (`baixarEChavear`, `chaveioOpcional`). **Régua:** `functions/api/_chroma.test.js`, `functions/api/generate-sprite.chroma.test.js`. **Decisão:** `REGISTRO-DE-DECISOES.md` §48.

**Exports adicionais (cobertura 09/12/2026):**
- `chromaKeyOfPrompt(prompt)` (function) — cor do chroma pedida no prompt (`blue` se a paleta tem verde e magenta; `magenta` se a criatura tem verde; senão `green`).
- `NEAR_SUSPECT` (const) — 0,12; fração da criatura com matiz a ≤30° da chave acima da qual o recorte é suspeito.
- `HOLE_SUSPECT` (const) — 0,04; fração de buracos internos acima da qual o recorte é suspeito.
- `FLAG_RECORTE_SUSPEITO` (const) — `recorte-suspeito`; flag gravada no sprite (lida pelo fluxo "Revisar meu Soulmon").
- `avaliarRiscoRecorte(m)` (function) — de `{nearFraction, holeFraction}` devolve `{suspeito, motivos, nearFraction, holeFraction}` (motivos como `criatura-na-cor-da-chave`).
- `chromaKeyPngChecked(pngBytes, key)` (function) — recorte com verificação: tenta normal; se o risco passa do limiar refaz no modo `connectedOnly` e fica com o que preservou mais criatura; se persistir devolve `quality.flag = recorte-suspeito` (sem regenerar).
- `HOLE_REJECT_FRACTION` (const) — 0,015; poeira de furos pequenos acima disso reprova o recorte.
- `medirBuracosInternos(pngBytes)` (function) — mede furos internos pequenos (≤0,2% da silhueta cada) de um sprite RGBA recortado; devolve `{opaque, holes, holeFraction, components, reprovado}`. Determinístico.

### `functions/api/_poderVerde.js` (22/12/2026)

Acento do Poder no prompt de sprite: verde pantanoso só em detalhe mínimo (REGISTRO §PODER-VERDE). `PODER_ACENTO` e `PODER_DETALHE` (const) — o texto. `poderEmVerde(prompt)` (function) — atualiza prompt gravado antigo (vermelho) e troca o fundo verde por magenta/azul; idempotente.

**Chamado por:** `src/utils/oracle/motor.ts`, `generate-sprite.js`, `_spriteReview.js`. **Régua:** `functions/api/_poderVerde.test.js`.

### `functions/api/_chromaHue.js` (10/11/2026, PR #752)
**Dono de:** a escolha do fundo chroma por distância de matiz — `escolherChaveDeMatiz` (cores do texto PT/EN -> chave verde/magenta/azul de maior distância mínima, a 1ª cor citada pesa mais), `coresDoTexto`, `hueDist`, `semChaveSegura`, `COLOR_HUES`, `KEY_HUE`; `_chroma.js` ganhou `chromaKeyPngChecked`, `avaliarRiscoRecorte` e `medirBuracosInternos`.
**Chamado por:** `src/utils/elementoCombinado.ts` (`escolherChroma`), `src/utils/oracle/motor.ts` (`chromaFor`), `_spriteReview.js` (`escolherChroma`, medição de buracos antes do Claude, `EVAL_VERSION`). **Régua:** `functions/api/_chromaHue.test.js`, `_chroma.checked.test.js`, `review-soulmon.buracos.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `KEY_ORDER` (const) — desempate: green, magenta, blue.
- `SAFE_DISTANCE` (const) — 60°; a partir daqui a chave já é segura.
- `GREEN_KEEP_DISTANCE` (const) — 45°; a partir daqui o verde padrão é mantido.
- `distanciaMinimaDaChave(key, cores)` (function) — distância mínima em graus da chave às cores não-acento do texto (180 se não há cor).

**Bônus de assinante para o vitalício gravado (22/12/2026):** `_entitlements.js` › `isBetaLifetime` (pedido `beta-lifetime` vivo, conta não excluída) conta como membro em `isMemberActive`: pacote mensal, frasco do mês e Natal premium, um por período mesmo para quem também assina.

### `functions/api/_contaFull.js` (22/12/2026)

`requireFullAccount(env, request, saveId)`: fonte única de "conta full" (`ent.tier` gravado, admin ou vitalício do beta por allowlist). Só o 402 consulta o token; falha de leitura segue 503. Usado por `generate-sprite`, `free-rookie` e `entitlements` (`bb-generic`, `rebirth-reset`). Portão novo de conta full usa esta função, nunca só `ent.tier`.

### `functions/api/_betaFull.js` (18/10/2026, PR #397)
**Dono de:** o beta-full — e-mail da allowlist `BETA_EMAILS` entra como se já tivesse o plano pago, sem comprar. **Exports:** `verifiedBetaFull(env, request, saveId?)` → `{ betaFull }` (ID token Firebase verificado em `verifyIdToken`, com `email_verified === true`; e-mail na allowlist `BETA_EMAILS`; com `saveId`, o token tem de ser do dono daquele save; fail-closed em qualquer falha) · `betaFullPublicView(view)` (devolve `tier: 'paid'`, `provider` `'beta'` se vazio e `betaFull: true`) · `logBetaFull(route)` (log `beta_full_session` sem PII). **Derivado na leitura:** nunca gravado em `ent:<saveId>`; tirar o e-mail da lista revoga na leitura seguinte e uma compra real soma por cima sem conflito.
**Rota:** `GET /api/entitlements?action=beta-full` (antes do save existir; só o token decide) → `{ betaFull }`. **Chamado por:** `functions/api/entitlements.js` (admin vence: com `admin`, `betaFull` é falso). **Régua:** `functions/api/betaFull.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `BETA_MEMBER_UNTIL` (const) — `Date.UTC(2100,0,1)`: fim da assinatura vitalícia do beta-full (dono, 07/12/2026).

### `functions/api/_ipHash.js` (release/beta-1, 11/10/2026)
**Dono de:** antiabuso por HASH de IP — `ipHash` (HMAC-SHA256 com `IP_HASH_SALT`, 16 hex; o IP nunca é gravado), `takeIpQuota` (contadores `iph:<tipo>:<hash>:<dia>`, TTL 30 dias), `IP_LIMITS` (3 contas novas e 4 sprites por ip-hash/dia). Sem `IP_HASH_SALT`, nada é calculado.
**Chamado por:** `save.js` (1ª gravação), `generate-sprite.js`. **Régua:** `functions/api/betaAccess.test.js`. **Política:** `privacidade.html` §6d.

**Exports adicionais (cobertura 09/12/2026):**
- `IP_HASH_TTL_SECONDS` (const) — 30 dias de retenção do hash de IP.
- `clientIp` (function) — IP do cliente via `CF-Connecting-IP` (nunca X-Forwarded-For); vazio se ausente.

### `functions/api/_adminAlert.js` (release/beta-1, 11/10/2026)
**Dono de:** o alerta ao dono por push FCM — `alertAdmin` (1×/tipo/dia, chave `alert:<dia>:<tipo>`; `ADMIN_PUSH_TARGET` + `FIREBASE_SERVICE_ACCOUNT`, senão só log) e `cruzouLimiar` (80 %).
**Chamado por:** `_aiGuard.js` (teto global cruzando 80 %). **Régua:** `functions/api/betaAccess.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `ALERT_THRESHOLD` (const) — 0,8; fração do limite a partir da qual `cruzouLimiar` dispara o alerta.

### `functions/api/top-ai.js` (release/beta-1, 11/10/2026)
**Rota:** `GET /api/top-ai?day=AAAA-MM-DD`, com `X-Metrics-Key` = `METRICS_ADMIN_KEY` (404 sem a variável). Top 20 por bucket (`chat`, `sprite`, `transcribe`, `suggest`) com saveId truncado em 8 e marca de ≥ 80 % da cota. **Script:** `node scripts/top-consumidores.mjs`. **Régua:** `tests/topConsumidores.test.ts`.

**Exports adicionais (cobertura 09/12/2026):**
- `BUCKETS` (const) — `chat, sprite, transcribe, suggest`: contadores de IA lidos (`ai:<bucket>:<saveId>:<dia>`). `TOP_N` (const) — 20 por balde.
- `ranking(bucket, entradas, limites)` (function) — pura: ordena as entradas por uso e trunca em `TOP_N` com o limite do balde (`AI_LIMITS`).
- `onRequestGet` (function) — GET admin: exige `METRICS_ADMIN_KEY` no header (404 se não configurada, 401 se errada), rate limit 30/min, `?day=` opcional; devolve o ranking por balde.

### `functions/api/sprite-admin.js` (release/beta-1, gate adversarial C2)
**Rota:** `POST /api/sprite-admin?action=release-form`, com `X-Metrics-Key` = `METRICS_ADMIN_KEY` (404 sem a variável; `secretEquals`). Corpo `{ id, formId }`. Apaga a arte em cache daquela forma (inclusive no id antigo) e devolve 1 unidade de `aiForms[formId]`; o vitalício não volta. **Script:** `node scripts/liberar-forma.mjs`. **Régua:** `functions/api/spriteAdmin.test.js`, `tests/liberarForma.test.ts`.

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestPost` (function) — ações de admin de sprite, envolvida por `comEntitlementLegivel` (ent ilegível vira 503 com `Cache-Control: no-store`).

### `functions/api/_deltaCredito.js`
**Dono de:** D-35 (08/12/2026), o delta de crédito de `evolutionPoints` e `foodInventory` num POST /api/save: `deltaCredito(gravado, state)` mede o crescimento sobre o gravado e `aplicarTeto` (muta `state`) corta o que passa de `DELTA_OBS_EVOLUCAO`/`DELTA_OBS_COMIDA`; gravado sem `evolutionPoints` não corta (o restore de backup é isento no `save.js`).

### `functions/api/_dayPlan.js` (15/10/2026, REGISTRO §66)
**Dono de:** a forma segura do `dayPlan` do save (reafirmar o dia): `sanitizeDayPlan(raw)` — dia ISO `AAAA-MM-DD` obrigatório, `offered`/`picked` como listas de ids `[\w:.-]{1,120}` sem duplicata (teto `DAY_PLAN_MAX_IDS` = 200), `picked ⊆ offered`, `confirmed` booleano estrito; sem forma = ausente (nunca recusa o save). Chamado por `save.js` antes de gravar. **Régua:** `functions/api/dayPlan.parity.test.js` (paridade com `src/utils/dayPlan.ts`), `functions/api/save.dayPlan.test.js`.

### `functions/api/_dayCounters.js` (beta-2 6.1/4.1, 13/10/2026)
**Dono de:** a memória MONOTÔNICA dos contadores diários do save (`dungeonDaily` e `checkIns`): mesmo dia = máximo/união; dia anterior ao gravado = mantém o gravado; dia > dia do servidor + 1 = ignora; campo omitido = mantém. **Exports:** `enforceDungeonDaily`, `enforceCheckIns`, `sanitizeDungeonDaily`, `sanitizeCheckIns`, `maxAcceptableDay`, `isoDayUtc`. **Chamado por:** `functions/api/save.js` (POST). **Limite honesto:** o servidor não valida a descida (ADR-006 §D5); ele só lembra. **Régua:** `_dayCounters.test.js`, `dayCounters.parity.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `DUNGEON_MAX_LAYER` (const) — 999; teto de camada (espelho de `src/utils/dungeonIdle.ts`).
- `CHECKIN_SLOTS` (const) — janelas do check-in: morning, afternoon, night.
- `ARENA_REROLL_MAX_COUNT` (const) — 999; teto do contador de rerolls da Arena.
- `isoHourUtc(ms)` (function) — hora UTC "AAAA-MM-DDTHH" do instante (janela dos 3 giros grátis, 22/11/2026).
- `sanitizeArenaReroll(raw)` (function) — normaliza `{day, count, hour?, hcount?}` do reroll da Arena; forma inválida = `undefined`.
- `enforceArenaReroll(incoming, stored, nowMs)` (function) — mesmo dia = o MAIOR contador (apagar o save local não devolve rerolls grátis); a hora aceita não passa da do servidor +1.
- `ARENA_LADDER_MAX` (const) — 999; teto da escada da Arena.
- `sanitizeArenaLadder(raw)` (function) — inteiro 0..999; não-número = 0.
- `enforceArenaLadder(incoming, stored)` (function) — a escada só cresce: `max` dos dois.
- `sanitizeArenaSeason(raw)` (function) — aceita só "AAAA-MM" (mês válido); senão `undefined`.
- `enforceArenaSeason(incoming, stored, nowMs)` (function) — temporada mais NOVA (até o mês do servidor) vence e leva a escada, que pode voltar a 0; na mesma temporada a escada só cresce; velha ou futura é rejeitada.
- `riftLayersKey(month, saveId)` (function) — chave KV `riftlayers:<mês>:<saveId>` do lastro de camadas do Endless Rift.
- `RIFT_MAX_LAYERS_PER_DAY` (const) — 60; camadas COMEÇADAS por dia (do servidor) que o lastro aceita.
- `riftStartLayer(record)` (function) — camada em que a descida começa para um recorde (`1 + record`, limitado a 999); espelho de `startLayerFor`.
- `layersDelta(antes, depois)` (function) — camadas novas entre dois `dungeonDaily`: mesmo dia = diferença; dia novo = o contador inteiro; nunca negativo.
- `readRiftLastro(store, saveId, nowMs, month)` (function) — lê o lastro do mês `{n, base, rec, d, dn}` (JSON novo, número legado ou `null`).
- `readRiftLayers(store, saveId, nowMs)` (function) — maior score aceitável no ranking do mês: `base + n − 1` (0 sem camadas); a rota `rankings` devolve 409 se o score passa disso.
- `bumpRiftLayers(store, saveId, antes, depois, nowMs, ctx)` (function) — soma ao lastro do mês as camadas novas do save (taxa limitada por dia do servidor), ancorando `base`/`rec` com `recordAntes`/`recordDepois`; devolve o delta aplicado.
- `sanitizeEssenceAway`, `enforceEssenceAway` (const) — aliases de `sanitizeArenaReroll`/`enforceArenaReroll` para `essenceAway {day,count}`, o teto diário de essências da descida automática (§183).

### `functions/api/_claPraca.js`, `_claPlantio.js`, `_claMisterio.js` e `_claKv.testkit.js` (18/10/2026, prédios do clã)
**Dono de:** as regras de servidor dos três prédios do clã, em chaves KV próprias e aditivas. `functions/api/_claPraca.js` (`PRACA_SLOTS`, `PRESENTE_VALE_DIAS`, `pracaKey`): decoração e o presente diário por par. `functions/api/_claPlantio.js` (`PLANTIO_DIAS`, `ESTACOES`, `plantioKey`): o plantio coletivo. `functions/api/_claMisterio.js` (`MISTERIO_ALVO`, `MISTERIO_TETO_DIA`, `MISTERIO_PESOS`, `misKey`): o mistério diário — ENCERRADO (27/10 no app; rotas com lápide `404 gone` em 14/11, §374). Só `converterMisterio` é chamado em produção (`guildRewards`); `enviarMisterio`/`somarTarefa`/`resgatarMisterio`/`vistaDoMisterio` ficam como montagem de estado da régua da conversão. `functions/api/_claKv.testkit.js` (`fakeKV`, `seeded`): KV falso só para teste.
**Chamado por:** `functions/api/guild.js`. **Régua:** `functions/api/_claPraca.test.js`, `_claPlantio.test.js`, `_claMisterio.test.js`.
**Delta 08/12/2026 (D-53):** `plantar(env, g, save, hoje, escolha)` planta a espécie ESCOLHIDA no modal da Lilia (`claPlantar` aceita `species` no corpo; inválida/ausente = a da estação). A estação do ciclo segue a de `hoje` (uma planta por estação); nível/tier vêm das completas da espécie escolhida. A vista mostra sempre `species` da planta.

**Delta 08/12/2026 (D-53, follow-up):** `vistaDoPlantio` calcula `upgrade` ("Melhorar") pela espécie PLANTADA (sem planta, a da estação) e devolve `offer`: por espécie, `{ upgrade, level }` (`arvoreDe` no ano da estação), para o modal da Lilia. Desde 14/12/2026 (§FRUTO-ALIMENTO) a colheita não dá Bits (`frutoDe` manda `bits: 0` só para o cliente antigo).
**Delta 08/12/2026 (D-52):** `_claPlantio.js` ganha `estagioDe(c)` (o estágio 0..4 da vista, agora num lugar só) e `avisarCrescimento(env, g, planta, stage)`, chamado em `estado()`: quando a planta sobe para os estágios 1..4, a **Lilia** manda UMA carta (`kind: 'guild-grove'`, `npc: 'lilia'`, `mid` `grove:<gid>:<season>:<stage>`, sem prêmio) a TODOS os membros pelo `enqueueMail`. Chave `claPlantioAviso:<gid>` = último `<season>:<stage>` avisado (escritor único: `avisarCrescimento`); copy por estágio (brotou / ganhou galhos / quase pronta / amadureceu); a marca é gravada DEPOIS do envio e qualquer erro do aviso é engolido com `console.warn` (não derruba regar/proteger/vista). `_mensageiro.js` aceita o `kind` `guild-grove` e o NPC `lilia` (a carta pode ter NPC quando `kind` é `global` ou `guild-grove`).

**Exports adicionais (cobertura 09/12/2026):**
- `PRACA_TTL` (const) — 120 dias, TTL do registro da praça do clã. `PRESENTE_RESGATADOS_MAX` (const) — 60 recibos de presente resgatado guardados. `PRESENTE_SAIDA_DIAS` (const) — 8: dias que o remetente guarda o que enviou (para contar a semana do destinatário). `PRESENTE_RAROS_POR_SEMANA` (const) — 1 presente raro por destinatário por semana ISO.
- `ehRaro(item)` (function) — true para `chip` e `food`.
- `presOutKey(gid, from, to)`, `presInKey(gid, to)` (function) — chaves KV `claPresOut:` (enviados) e `claPresIn:` (caixa do destinatário).
- `PRESENTE_DECOR` (const) — 10 ids de decoração de loja que podem sair de presente (`furn-plant`, `furn-lamp`…). `PRESENTE_BITS_MIN`, `PRESENTE_BITS_MAX` (const) — 5 e 15 Bits. `PRESENTE_CHIPS` (const) — `chip-power`, `chip-harmony`, `chip-benevolence`.
- `PRESENTE_PESOS` (const) — pesos que somam 1000: decor 560, bits 390, chip 25, comida 25 (raros = 5%, teto G-01; teste reprova se chip+comida > 50).
- `rngSeguro()` (function) — RNG de produção (Web Crypto) em [0,1). `sortearPonderado(pesos, r)` (function) — escolhe chave de `{k: peso}` dado `r`, determinístico. `sortearPresente(rng)` (function) — sorteia UM presente `{kind:'decor'|'bits'|'chip'|'food', ...}`.
- `normalizarPresente(p)` (function) — item vindo do KV (não confiável) vira forma válida ou `null`. `presenteVale(day, hoje)` (function) — o presente do dia ainda vale (janela de `PRESENTE_VALE_DIAS` = 3).
- `normalizarPraca(r)` (function) — registro `{v:1, slots}` com os 4 slots saneados. `lerPraca(env, gid)` (function) — lê a praça do clã. `definirSlotPraca(env, gid, save, day, slot, item)` (function) — põe ou tira (`item=null`) o item do slot 0..3; `undefined` se slot/item inválidos.
- `idDoPresente(from, day)` (function) — `from|day`. `enviarPresente(env, gid, from, to, day, rng, members)` (function) — sorteia e grava o presente; `{ok:true}` ou `{ok:false, reason:'self'|'already-sent'}` (limite de 1 raro/semana aplicado).
- `enviadosHoje(env, gid, from, members, day)` (function) — quem eu já presenteei hoje. `presentesPendentes(env, gid, to, members, hoje)` (function) — presentes à espera de `to`, do mais antigo ao mais novo. `resgatarPresente(env, gid, to, members, from, day, hoje, ids)` (function) — resgata (cliente credita 1× por recibo; recibo sem saveId cru). `vistaDaPraca(env, gid, eu, members, ids, hoje)` (function) — vista pública: slots, pendentes com id opaco do remetente e `mine.sentToday`.

### `functions/api/_claDiretorio.js` (30/10/2026, procurar clã — REGISTRO §203)
**Dono de:** o diretório público de clãs com vaga e os pedidos de entrada aprovados pelo anfitrião. Chaves: `coopDir:<dirId>` (uma por clã com vaga; valor `{gid,n,s}` + metadata `{n,s}`; `dirId` opaco = hash do gid), `coopReq:<saveId>` (o pedido pendente de quem pede, um por vez, 7 d) e `coopReqIn:<gid>:<requestId>` (o mesmo pedido visto pelo clã; `requestId` = `idOpacoDoMembro`). Exports: `sincronizarDiretorio`/`assinaturaDoDiretorio` (chamados por `gravarGrupo`, escreve só quando nome/tamanho mudam ou o prazo renova), `tirarDoDiretorio`, `listarDiretorio`, `lerEntrada`, `lerPedido`, `lerPedidoNoCla`, `gravarPedido`, `apagarPedido`, `listarPedidos`, `PEDIDO_TTL`. **Clãs cheios (13/11/2026, REGISTRO §322):** o clã cheio fica LISTADO em prefixo próprio `coopDirFull:<dirId>` (mesmo valor/metadata), para nunca disputar a janela do `list` com os que têm vaga; a assinatura ganha `|cheia` e `tipoDaAssinatura` diz `aberta`/`cheia`; `sincronizarDiretorio(…, { antes })` grava no prefixo certo e só apaga o do outro prefixo quando a assinatura anterior diz que ele existia (sem `antes`, apaga os dois). `listarDiretorio` faz dois `list` e devolve JÁ ordenado: com vaga primeiro (até `DIRETORIO_MAX` = 30, mais cheios primeiro), depois os cheios (até `DIRETORIO_CHEIOS_MAX` = 12, por nome, `full: true`). `lerEntrada` cai para o prefixo dos cheios quando o aberto não existe (+1 leitura, devolve `full: true`), então `guildRequest` num cheio dá `409 guild full`. Novos exports: `DIR_FULL_PREFIX`, `coopDirFullKey`, `DIRETORIO_CHEIOS_MAX`, `tipoDaAssinatura`, `apagarEntrada`. **Chamado por:** `functions/api/_coop.js`, `guild.js` (`guildDirectory`, `guildRequest`, `guildRequestCancel`, `guildRequests`, `guildRequestDecide`) e `account.js` (exclusão apaga o pedido). **Régua:** `functions/api/guild.pedido.test.js`, `functions/api/guild.diretorio.cheios.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `DIR_PREFIX` (const) — `coopDir:` (clãs com vaga). `coopDirKey(dirId)` (const) — chave do diretório. `coopReqKey(save)` (const) — `coopReq:<save>` (pedido pendente de quem pede). `coopReqInPrefix(gid)`, `coopReqInKey(gid, rid)` (const) — prefixo e chave da fila de pedidos de um clã.
- `PEDIDOS_MAX` (const) — 30 pedidos mostrados ao anfitrião.
- `idOpacoValido(s)` (const) — 16 hex. `idDoDiretorio(env, gid)` (function) — id público opaco e estável do clã (não reabre `coop:<gid>` por fora).

### `functions/api/_buildingQuests.js`
**Dono de:** o ESPELHO de `src/utils/buildingQuests.ts` (missão por prédio + materiais, 07/10/2026) que o servidor usa: sanear o campo `buildingQuests` do save. **Exports:** `MATERIAL_CAP` (99), `MATERIAL_IDS` (16 materiais, lista fechada), `sanitizeBuildingQuests(raw)` — estoque inteiro em 0..`MATERIAL_CAP`, ids de prédio só no formato `<área>.<lote>` de `jogos|exploracao|forja|arena|laboratorio|hall` (a `forja` entrou em 28/10/2026), sem repetição, id antigo → novo por `currentBuildingId`. Limite honesto: o ESTOQUE é escrito pelo cliente (economia local-first, sem dinheiro real); o servidor garante a forma e o teto, não a procedência. **Chamado por:** `save.js`. **Régua:** `functions/api/buildingQuests.parity.test.js`.

### `functions/api/_focusLoot.js`
**Dono de:** a forma segura do ledger diário de recompensas da Oficina do Foco (espelho de `src/utils/focusExpedition.ts`). **Exports:** `FOCUS_LOOT_DAILY_CAP` (8), `sanitizeFocusLoot(raw)` → `{ day, items, claims }` ou `undefined` (dia ISO obrigatório, `items` 0..cap, `claims` ids `[\w:-]{1,120}` sem repetição). **Chamado por:** `save.js`. **Régua:** `functions/api/focusLoot.parity.test.js`, `save.focusLoot.test.js`.

### `functions/api/_forge.js`
**Dono de:** o ESPELHO de `src/utils/forge.ts` (O Soulsmith, 07/10/2026) que o servidor usa: sanear o campo `forge` do save (peça fora da lista, nível fora de 1..`FORGE_MAX_LEVEL`, escolha que não seja `'a'|'b'` são DESCARTADOS) e dar o bônus de UMA peça por atributo. **Exports:** `FORGE_MAX_LEVEL` (15), `FORGE_SCHEMA` (2 — registro sem `v` é o esquema antigo de 5 níveis, convertido na leitura por `OLD_LEVEL_TO_NEW`/`LEGACY_LEVEL`), `LEVEL_PCT`, `PIECE_MAX_PCT` (1,5 %), `PRIMARY_ATTR`/`ALT_ATTR`, `LEVEL_MIN_BOND`, `UPGRADE_COST`, `REDO_BITS`/`REDO_FRAGMENTS`, `FORGE_PIECES` (9 peças `eq-<slot>-t<1..3>`), `sanitizeForge`, `ownedPieceBonus`. O teto ÚNICO de 5 % do conjunto é de `_equipment.js`. **Chamado por:** `save.js`, `_equipment.js`/`_duel.js` (bônus de combate). **Régua:** `functions/api/forge.parity.test.js`.

### `functions/api/_buffsCla.js` (10/11/2026, REGISTRO §281)
**Dono de:** os BUFFS DO CLÃ (substituem a Loja): `BUFFS` (gauge, feira, drop, energia), `BUFF_PRECO` (= round(0,9 × `tetoDoCla` (`precoDoBuff`: 3780 ou 7560) × `CASA_BITS_POR_DIA` × 7); `BUFF_PRECO` = 3780), `BUFF_DIAS`=7, `comprarBuff` (idempotente por `opId`, estende se ativo), `vistaDosBuffs`, `tesouroDoCla` (= `bitsDaCasa` − gasto), `clanTemBuff` (a Feira lê). Chave `coopBuffs:<gid>`. Ação `guildBuffBuy` (só anfitrião: 403; 409 saldo/op; 400 inválido). `guildShopBuy` = 404 `gone` (lápide; §375). `_casa.js`: `doarBits` só aceita 50/100, uma por dia.

**Exports adicionais (cobertura 09/12/2026):**
- `BUFF_MS` (const) — duração do buff em ms (`BUFF_DIAS` = 7 dias).
- `BUFF_PRECO_FRACAO` (const) — 0,9: fração da doação semanal máxima de um clã cheio que custa um buff.
- `precoDoBuff` (function) — round(0,9 × teto × `CASA_BITS_POR_DIA` × 7); `teto` = doação máxima diária do clã.
- `BUFF_GAUGE_MULT` (const) — 1,05: buff de gauge (+5%).
- `BUFF_DROP_MULT` (const) — 1,1: drop ×1,10.
- `BUFF_ENERGIA_PCT` (const) — 10: energia +10%.
- `BUFF_OP_RE` (const) — formato do opId: 8 a 64 caracteres [A-Za-z0-9_-].
- `BUFF_OPS_MAX` (const) — 40: opIds guardados para idempotência.
- `buffsKey` (function) — chave KV `coopBuffs:<gid>`.
- `normalizarBuffs` (function) — saneia o registro de buffs do clã (um por tipo, com `ate`).
- `lerBuffs` (function) — lê e normaliza do KV; vazio se ausente ou ilegível.
- `buffAtivo` (function) — o buff do tipo, se `ate` > agora; senão `null`.

### `functions/api/_lojaCla.js` (REMOVIDO em 10/11/2026, commit `e91c1f8bd`, #779; texto histórico)
**Dono de:** a LOJA DO CLÃ (rodada 5, REGISTRO §175): cosméticos da Casa comprados com os Bits TOTAIS do clã (`bitsDaCasa`). O servidor decide tudo — o catálogo mora AQUI (`LOJA_CATALOGO`, 8 itens `loja-*` com preço fixo; ids estáveis), o cliente manda só `itemId` + `opId`. **Exports:** `LOJA_CATALOGO`, `LOJA_OP_RE`, `LOJA_OPS_MAX` (40 operações lembradas), `lojaKey` (`coopLoja:<gid>` = `{ v:1, gasto, itens, ops }`), `itemDaLoja`, `normalizarLoja`, `lerLoja`, `vistaDaLoja`, `comprarNaLoja(env, g, cartoes, itemId, opId)` → `{ ok, repeated }` ou `{ ok:false, reason: invalid-item|invalid-op|op-reuse|already-owned|insufficient }`. Regras: só cosmético; quem comprou NÃO é gravado (o registro é do clã); idempotente por `opId`; o saldo é `bitsTotal - gasto` e `bitsTotal` nunca encolhe. KV eventual: duas compras simultâneas de membros diferentes podem passar juntas (best-effort). **Chamado por:** `guild.js` (`guildShopBuy`). **Régua:** `functions/api/guild.loja.test.js`.

### `functions/api/_nightmares.js`
**Dono de:** a forma segura do estado dos PESADELOS no save (ciclo do Sonho Bom a cada 6 dias de pesadelo, 15/10/2026) — espelho de `sanitizeNightmareState` (`src/utils/nightmares.ts`). **Exports:** `MAX_FOUGHT_HISTORY` (30), `NIGHTMARE_CYCLE_DAYS` (6), `MAX_GOOD_DREAMS` (9999), `sanitizeNightmares(raw)` — nunca lança nem recusa o save: lixo vira o estado vazio. **Chamado por:** `save.js`. **Régua:** `functions/api/save.nightmares.test.js`.

### `functions/api/_spriteRegen.js`
**Dono de:** o "GERAR DE NOVO" pago (rodada 5, REGISTRO §34b): sorteio da imagem da forma ATUAL por **50 Créditos**, **1 por forma por mês**, só conta paga. "Cobra antes e aceita o sorteio": o débito sai do servidor ANTES de gerar, idempotente por `opId`; se a geração falha, o débito VOLTA, também idempotente — tudo no `ent:<saveId>`, em UMA escrita por transição. **Exports:** `SPRITE_REGEN` (`costCredits` 50, `perFormPerMonth` 1; espelho de `src/utils/spriteRegen.ts`), `REGEN_OP_RE`, `REGEN_STALE_MS` (5 min: um `debited` mais velho que isso, sem `done`, é Worker que caiu — a unidade é devolvida), `regenMonthOf`, `sanitizeRegenUsed`, `reserveRegen`, `completeRegen`, `refundRegen`. Campos novos do `ent:` (opcionais): `aiRegen { [formId]: 'AAAA-MM' }` (sobrevive à exclusão) e `regenOps { [opId]: { s, f, m, at } }`. **Chamado por:** `generate-sprite.js`, `save.js` (`sanitizeRegenUsed`). **Régua:** `functions/api/generate-sprite.regen.test.js`, `spriteRegen.parity.test.js`.

### `functions/gm/*` (páginas do GM)
> ⚠️ O delta `b0c1e59c..6b7773143` (como os anteriores) lista `functions/gm/*` como apagado; **continua falso positivo do glob** — `_gmPage.js`, `rift.js`, `soulmons.js`, `carta.js` e `reviews.js` (nova, 16/11/2026) existem no HEAD. Nenhum arquivo de `functions/gm/` foi apagado em 16/11/2026. Nota do delta anterior: O delta `5229b1be..62f204e1b` (como o anterior) lista `functions/gm/*` como apagado; **é falso positivo do glob**: `_gmPage.js`, `rift.js`, `soulmons.js` e `carta.js` (nova, §244) existem no HEAD. O que MUDOU em 09/11/2026 é outra coisa: `a4f90382b` ligou `run_worker_first` no `wrangler.jsonc` para essas páginas abrirem no navegador e `9454d68a8` o **reverteu** no mesmo dia, porque derrubou `/api/*` em produção (o `GET` devolvia o `index.html` do SPA). Hoje `"assets".not_found_handling` é `single-page-application` e **as páginas `/gm/*` não abrem no navegador** (o fallback do SPA responde antes da Function). Não reabilitar `run_worker_first` sem um desenho que preserve `/api/*`.
**Rotas:** `GET /gm/soulmons` (`soulmons.js`), `GET /gm/rift` (`rift.js`) e `GET /gm/carta` (`carta.js`, ver a entrada própria mais abaixo). Cascas HTML SEM dados e sem link na navegação do jogo: login Firebase (Google) no navegador com `FIREBASE_API_KEY`/`FIREBASE_AUTH_DOMAIN`/`FIREBASE_PROJECT_ID` (config web pública, no `vars` do `wrangler.jsonc`) e chamada a `/api/gm-soulmons` e `/api/gm-rift-payout`; quem decide é o servidor. **`_gmPage.js`:** `FIREBASE_VERSION` (10.12.2), `FIREBASE_SRI`, `firebaseScripts(nonce)`, `gmNonce`, `gmHeaders(nonce)` — as Pages Functions NÃO herdam `public/_headers`, então a própria resposta leva a CSP com `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `Cache-Control: no-store`, `X-Robots-Tag: noindex` e o SDK do Firebase com SRI (QA beta3 R8). **Régua:** `functions/api/gm-soulmons.test.js` e `functions/api/gm-rift-payout.test.js` (esta última também confere os cabeçalhos e o SRI de `_gmPage.js`).


### `functions/api/_rankings.js`
Ranking genérico (M8): um módulo para todos os jogos. Allowlist FECHADA `RANKED_GAMES` (dino, ppt, match3, eco, endless-rift, rogue-dungeon, soul-barrage, soul-barrage-2 — o modo Avançado da Chuva de Almas, recorde local em `BARRAGE_BEST_2`, dino-1, dino-2, zip, patches); períodos `weekly` (`YYYY-Www`, ISO, UTC) e `monthly` (`YYYY-MM`); faixas `TIER_IDS`/`TIER_CUTS` (madeira a diamante); `MAX_SCORE`, `TOP_DEFAULT`, `TOP_MAX`. Guarda o melhor score por período na KV. **Trava (01/12/2026):** `submitScore` não grava nada enquanto `rankedFechado(now)` (devolve `improved: false`).

**Exports adicionais (cobertura 09/12/2026):**
- `LOWER_IS_BETTER` (const) — `['zip','patches']`: jogos de tempo em que o MENOR score vence. `isLowerBetter(game)` (function) — pertence a essa lista.
- `PERIODS` (const) — `['weekly','monthly']`; `DEFAULT_PERIOD` (const) — `weekly`.
- `MAX_SCORE_BY_GAME` (const) — teto de sanidade por jogo (endless-rift 999, rogue-dungeon 33, dino* 100000, ppt 200, match3 100000, match3-pvp 10000, eco 100, soul-barrage* 50000).
- `RANK_FAKE_TETO` (const) — teto de EXIBIÇÃO dos simulados no Elemental Fusion (`match3` 660, `match3-pvp` 400). `FAKE_BRUTO_MAX_FATOR` (const) — `0,04 + 0,96 × 1,10`, máximo bruto de `scoresDoDia` em múltiplos do corte mais alto. `escalaFake(game, raw)` (function) — escala linear do placar de simulado para ficar abaixo do teto (sem teto = igual).
- `MENSAL_COM_LEGADO_SEMANAL` (const) — `{ match3: ['2026-11'] }`: meses cujo quadro mensal lê também as semanas ISO legadas. `semanasDoMes(pk)` (function) — semanas ISO cuja quinta-feira cai no mês `YYYY-MM`.
- `TIME_BOUNDS_MS` (const) — faixa plausível de tempo para `zip` e `patches`: 2 s a 30 min. `scoreIsPlausible(game, score)` (function) — dentro dessas faixas/tetos.
- `isRankedGame(game)`, `isPeriod(p)` (function) — validações contra `RANKED_GAMES` e `PERIODS`. `cleanScore(raw, game)` (function) — inteiro finito em [0, `MAX_SCORE`] e plausível, senão `null`.
- `isoWeekKey(now)` (function) — `YYYY-Www` (ISO 8601, UTC); `monthKey(now)` (function) — `YYYY-MM` UTC; `periodKey(period, now)` (function) — escolhe entre os dois.
- `tierFor(game, score)` (function) — id da faixa (`madeira`…`diamante`) segundo `TIER_CUTS`.
- `periodoGravado(game, pk)` (const) — período como é gravado: o do `endless-rift` recomeça no reset geral (`periodoDoRift`). `rkKeyFor(game, pk, score, saveId)` (const) — chave `rk:` do placar de um score (a exclusão de conta apaga a linha sem varrer o ranking).
- `readBoard(env, { game, period, saveId, top, now })` (function) — monta o quadro (top com `me`, `prizePlace`, nome e clã) e a posição do jogador.
- `payablePlacements(entries, n)` (function) — as `n` primeiras entradas pagáveis: simulados e admins aparecem mas nunca ocupam vaga paga.

### `functions/api/_riftPayout.js`
Fechamento mensal do Endless Rift (M6): Créditos 50/25/10 para o top 3, pagos SÓ pelo servidor (exceção "Crédito como prêmio", decisão do dono de 25/10/2026). Fechamento preguiçoso no primeiro acesso a um endpoint de ranking do mês seguinte (`closePreviousMonth`); idempotente por trava `rift-payout:<YYYY-MM>` e por usuário `rift-paid:<YYYY-MM>:<saveId>`, gravadas ANTES de pagar (melhor perder um pagamento que pagar duas vezes). Também `readMyPrize`.

**Exports adicionais (cobertura 09/12/2026):**
- `RIFT_GAME` (const) — `endless-rift`. `RIFT_PAYOUT` (const) — Créditos por colocação paga: 1º 50, 2º 25, 3º 10.
- `lockKey(pk)` (const) — `rift-payout:<mês>` (trava de fechamento). `pendingKey(pk, saveId)` (const) — `rift-pending:<mês>:<saveId>`; `PENDING_PREFIX` (const) — `rift-pending:`. `prizeMark(pk)` (const) — marca `rift:<mês>` em `ent.rankPrizes`.
- `prevMonthKey(now)` (function) — `YYYY-MM` do mês anterior (UTC).
- `approveRiftPrize(env, pk, saveId, now)` (function) — o dono aprova e credita; status `paid|already|not-found|refused|invalid|rejected`. `rejectRiftPrize(env, pk, saveId, now)` (function) — recusa (ex.: score forjado), não credita; prêmio pago não volta atrás. `listRiftPrizes(env)` (function) — lista de pendentes para o GM (base/camadas/recorde do servidor, 3 meses anteriores, apelido).
- `_resetClosedCache()` (function) — limpa o cache em memória de meses fechados (só teste).

### `functions/api/_arcadePrize.js`
Fliperama de Canto como prêmio do 1º lugar nos rankings MENSAIS de minigame (`match3`, `match3-pvp`; REGISTRO §482). Fechamento preguiçoso do mês anterior (chamado por `rankings.js`): trava por mês; o vencedor recebe uma CARTA do Papus (`_mensageiro.js`, PT/EN) com o item de ANEXO (`item`, lista `MAIL_ITEMS`); `mid` `arcade:<mês>:<jogo>` garante uma carta por vencedor; auditoria `arcade-prize:<mês>:<jogo>`; item único (quem já tem recebe a carta sem anexo, ou com `ARCADE_ALT_PRIZE`: 30 de Honra, ligado). Régua: `_arcadePrize.test.js`. Desde 01/12/2026: quem já tem o Fliperama recebe o fundo `bg-arcade`; com os dois, o alternativo.

**Exports adicionais (cobertura 09/12/2026):**
- `ARCADE_ITEM_ID` (const) — `furn-arcade-cab`, o Fliperama dado ao 1º lugar. `ARCADE_BG_ID` (const) — `bg-arcade`, fundo para quem já tem o Fliperama. `ARCADE_MONTHLY_GAMES` (const) — `match3`, `match3-pvp`: rankings mensais que premiam.
- `arcadeMark(pk, game)` (const) — marca `arcade:<mês>:<jogo>` de prêmio pago.
- `_resetArcadeCache()` (const) — limpa o Set de meses fechados (só teste). `prevMonth(now)` (const) — mês anterior em `YYYY-MM`.
- `cartaDoPremio(pk, game, anexo, alt)` (function) — carta do Papus com os parabéns; com `anexo` leva o item, sem ele só aplauso ou o prêmio alternativo (`ARCADE_ALT_PRIZE`).
- `closeArcadeMonth(env, now)` (function) — fecha o mês anterior e entrega por carta; status `closed|already|busy|skipped` e `results` por jogo.

### `functions/api/review-soulmon.js`
"Pedir revisão do meu Soulmon" (Ajuda; dono, 10/11/2026). O jogador toca UMA vez (`POST /api/review-soulmon { id, formId, spriteUrl, soulmonId?, stage?, element?, prompt? }`, ID token do próprio save); o pedido vira um report na KV (`review:<id>`, índice por conta `review-by:<saveId>:<id>`, 1 aberto por forma `review-open:`, cooldown `review-last:`, TTL 90 dias) e o servidor processa em segundo plano (`waitUntil`): **avalia** o sprite (`sprite:blob:<token>`, composto sobre cinza) com a **Claude Messages API** (`claude-sonnet-5-5`, visão, saída estruturada; chave no secret `ANTHROPIC_API_KEY`) e recebe `{ problema: recorte|estilo|nenhum, detalhe, acao: recortar|regenerar|nada, fundoResidual }`. **Estados:** `pendente → avaliando → (aguardando-regeneracao → regenerando →) consertado | sem-problema | falhou`; também `pendente-sem-chave` (sem `ANTHROPIC_API_KEY`: só registra), `limite-diario`, `precisa-manual` (regeneração sem prompt guardado nem do app). 24 h sem resolver = `falhou` e o botão volta. **Conserto automático:** `recortar` = chroma-key de novo sobre a fonte crua por forma (`sprite:raw:<saveId>:<formId>`, 30 dias, guardada por `generate-sprite.js` a partir de 10/11/2026) ou, sem ela, sobre o PNG já recortado; se comer mais de 20 % da criatura vira regenerar. `regenerar` = o MESMO pipeline do app (`generateWithProviders` + `republicar` de `generate-sprite.js`) com o prompt guardado no registro `sprite:img:` (ou o do app, para sprites antigos), trocando o fundo pela regra de hoje (`escolherChroma`: Sabá, verde + magenta, pede AZUL #0000FF). Não cobra Créditos. **Troca server-side e idempotente:** reescreve `sprite:img:<saveId>:<formId>` (guarda o anterior em `prev`) e `spriteLibrary.sprites[formId].url` do save gravado (revisão +1; só essa forma; URL igual = no-op); o app também aplica ao concluir (`GET ?id=` + `ack`). A regeneração longa roda numa requisição própria (`POST action: continue`, que também reabre o que esperava chave/limite) porque o `waitUntil` do Workers é cortado ~30 s depois da resposta. **Guardrails:** idempotência por report e por forma; 1 pedido por forma a cada 24 h; 3 pedidos/conta/dia; 1 regeneração/conta/dia; 150 avaliações e 25 regenerações/dia no servidor; `acao: nada` não gasta; timeout de 30 s no Claude; kill-switch `REVIEW_DISABLED`. **Fila do GM:** `GET /api/gm-reviews` (somente leitura, `ADMIN_EMAILS`) e a página `/gm/reviews` (`functions/gm/reviews.js`) com status, veredito e antes/depois. Cliente: `src/utils/reviewSoulmon.ts`, `src/hooks/useReviewWatcher.ts` (checagem a cada 2 min nos 10 primeiros minutos, depois a cada 10 min até 24 h, só com o app visível), `src/components/ReviewSoulmonRow.tsx`. **Régua:** `functions/api/review-soulmon.test.js`, `src/utils/reviewSoulmon.test.ts`, `src/hooks/useReviewWatcher.test.tsx`.

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestOptions()` (function) — preflight CORS (204).
- `onRequestGet` (function) — lista os últimos reports da conta autenticada (`userView`).
- `onRequestPost` (function) — cria o pedido de revisão de um sprite (`createReport`) e dispara a avaliação em segundo plano via `waitUntil`; corpo até 40 KiB.

### `functions/api/_spriteReview.js`
Lógica do "Pedir revisão do meu Soulmon" (descrita em `review-soulmon.js`, acima): fila na KV, veredito do Claude (`parseVerdict`, `callClaude`), recorte (`recutPng`), regeneração (`regenerateReport`), troca no save (`patchSaveSprite`), guardrails (`takeDaily`, 24 h) e `advanceReport`. **Revisão (#752, 10/11/2026):** sem cooldown — até 3 pedidos POR FORMA por dia (`review-form-limit`; teto anti-abuso de 30/conta); `medirBuracosInternos` roda antes do Claude e força `regenerar`; `EVAL_VERSION` marca o avaliador. Se o 1º pedido do dia da forma foi `sem-problema` (avaliador atual), o 2º/3º NÃO chamam a IA: vão por e-mail à equipe (`_reviewTeam.js › notificarEquipe`: Resend + `FEEDBACK_TO`, padrão soulmon.revisor@gmail.com; sem chave fica em `review-team:<dia>:<id>` na KV) com status `aguardando-equipe` (ativo até 24 h; a UI diz "Enviamos para a nossa equipe olhar"). O texto do Help deixou de prometer conserto automático.

**Exports adicionais (cobertura 09/12/2026):**
- `revisaoAutomatica` (const) — `env => flagOn(env.REVIEW_AUTO)`: a esteira automática de avaliação só roda com `REVIEW_AUTO=1`; por padrão (decisão do dono, 29/11/2026) todo pedido vai para `aguardando-equipe`.
- `REVIEW_PREFIX`, `REVIEW_BY_PREFIX` (const) — prefixos KV `review:` (report) e `review-by:` (índice por conta). `REVIEW_TTL_SECONDS` (const) — 90 dias.
- `CLAUDE_MODEL` (const) — `claude-sonnet-5-5`; `CLAUDE_URL` (const) — endpoint Messages da Anthropic; `CLAUDE_TIMEOUT_MS` (const) — 30 s.
- `REVIEW_LIMITS` (const) — tetos congelados por dia UTC: 3 pedidos por forma, 30 por conta, 1 regeneração automática por conta, 150 avaliações e 25 regenerações no servidor todo.
- `REGEN_RETOMADAS_MAX` (const) — 2: quantas vezes um report retoma regeneração cortada sem cobrar os tetos. `GIVE_UP_MS` (const) — 24 h: pedido sem resposta vira `falhou`. `STALE_MS` (const) — 10 min: `avaliando`/`regenerando` mais velho é Worker caído, o GM pode reprocessar.
- `STATUS` (const) — enum congelado dos estados do report (`pendente`, `pendente-sem-chave`, `avaliando`, `aguardando-regeneracao`, `regenerando`, `consertado`, `sem-problema`, `precisa-manual`, `falhou`, `limite-diario`, `aguardando-equipe`).
- `ATIVOS` (const) — Set dos estados em que o jogador ainda espera (botão inativo); `FINAIS` (const) — Set dos estados finais (app avisa uma vez e confirma com ack).
- `REPORT_ID_RE` (const) — regex de 32 hex do id do report. `MOTIVOS` (const) — `['estilo','recorte']`, motivo escolhido pelo jogador (campo aditivo).
- `cleanNote(text)` (function) — tira controle/direção e apara a nota do jogador (teto 300).
- `tokenOfSpriteUrl(url)` (function) — extrai o token de 32 hex de `/api/sprite-image?k=` (relativa ou absoluta); só isso é aceito, senão `null`.
- `sanitizeReportBody(body)` (function) — valida o corpo do pedido contra allowlist de chaves; devolve o registro saneado ou `{ error }`.
- `PROBLEMAS`, `ACOES`, `FUNDOS` (const) — enums do veredito do Claude: problema (`recorte|estilo|nenhum`), ação (`recortar|regenerar|nada`), fundo residual (`green|magenta|blue|none`). `VERDICT_SCHEMA` (const) — schema do `output_config.format` (saída estruturada) com esses campos.
- `buildClaudeRequest(imageBase64, report, intendedPrompt)` (function) — monta o corpo da Messages API; a nota do jogador entra como DADO em tag própria, nunca instrução.
- `escolherChroma(prompt)` (function) — fundo chroma a pedir: o de maior distância de matiz até as cores da criatura (fonte `_chromaHue.js`). `aplicarChroma(prompt, key)` (function) — troca o pedido de fundo do prompt pela cor dada.
- `chaveDaRegeneracao(report, basePrompt, promptOriginal)` (function) — decide a chave chroma da regeneração; reaproveita a gravada na geração salvo quando a antiga colide (<45 graus) com a paleta.
- `compositeOnChecker(pngBytes)` (function) — PNG com alfa sobre xadrez laranja/branco (24 px) para evidenciar buraco no corpo; `compositeOnGray(pngBytes)` (function) — sobre cinza chapado (o modelo vê transparente como preto).
- `RECUT_MAX_LOSS` (const) — 0,2: quanto da criatura um recorte pode comer antes de ser rejeitado (vira regeneração).
- `readReport(env, id, now)` / `saveReport(env, report, now)` (function) — lê/grava o report no KV (com TTL).
- `userView(r)` (function) — visão devolvida ao dono do sprite, sem nota crua de outros nem veredito interno além do estado.
- `deveEscalarParaEquipe(primeiro)` (function) — true quando o 1º pedido do dia da forma foi `sem-problema` do avaliador ATUAL (`EVAL_VERSION`): os seguintes vão para pessoas.
- `createReport(env, clean, now)` (function) — cria o report ou devolve o aberto da mesma forma (idempotente); respeita o teto por conta/dia; devolve `{ ok, report, created, equipe? }` ou `{ ok:false, status, error }`.
- `evaluateReport(env, reportId, deps)` (function) — fase 1: avalia com o Claude (medição de buracos antes), grava veredito e estado; `deps` injeta fetch/now/origin nos testes.
- `reopenReport(env, reportId, now)` (function) — reabre report parado/falho para o GM reprocessar (não zera os tetos do dia). `ackReport(env, saveId, reportId, now)` (function) — marca o conserto como aplicado no app (idempotente). `listByAccount(env, saveId, max)` (function) — últimos reports da conta, mais novo primeiro (padrão 5).
- `formaAnteriorDoSave(env, saveId, formId)` (function) — token do sprite da forma anterior equipada, lido do save; espelho de `urlDaFormaAnterior` do app. `referenciaDoReport(env, report)` (function) — token da referência que a regeneração usará, ou `null`.
- `DECISOES` (const) — `['previa','aplicar','sem-problema']`; `MAX_INSTRUCAO` (const) — 300, teto da correção escrita pelo dono. `decidirReport(env, reportId, decisao, deps)` (function) — decisão manual do dono no painel: gera prévia, aplica ou responde sem-problema (descarta a prévia).
- `BadChromaError` (class) — reexportada de `_chroma.js`; lançada quando a chave chroma não presta.

### `functions/api/_reviewTeam.js` (10/11/2026, PR #752)
**Dono de:** a escalada do "Pedir revisão do meu Soulmon" para pessoas — `teamEmail` (texto puro: conta resumida, forma, estágio, elemento, URL do sprite, nota e resultado da IA do 1º pedido) e `notificarEquipe` (guarda em `review-team:<dia>:<id>` e envia por Resend; sem `RESEND_API_KEY` ou com falha fica só na KV). **Chamado por:** `review-soulmon.js` (2º/3º pedido após `sem-problema`). **Régua:** `functions/api/review-soulmon.equipe.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `TEAM_PREFIX` (const) — `review-team:`; `TEAM_TTL_SECONDS` (const) — 30 dias; `TEAM_MAX_EMAILS_PER_DAY` (const) — 40: teto diário de e-mails da fila de revisão (além, só guarda no KV).

### `functions/api/gm-reviews.js`
**Revisão manual desde 29/11/2026:** `POST /api/gm-reviews { reportId, action: 'previa' | 'aplicar' | 'sem-problema', instrucao?, previewUrl? }` (mesmo admin) decide o pedido; `REVIEW_AUTO=1` religa a esteira automática. `GET /api/gm-reviews?cursor=` — fila de revisões de Soulmon para o GM (`ADMIN_EMAILS`, 403 idêntico para o resto); alimenta a página `/gm/reviews` com status, veredito e antes/depois.

**Exports adicionais (cobertura 09/12/2026):**
- `gmView` (function) — o que o GM vê de um report: preview, motivo, referência, id, prefixo do save (8), forma, estágio; a nota do jogador é texto livre.
- `onRequestGet` (function) — lista reports; rate limit 30/min; exige admin verificado (403 senão); 503 sem KV.
- `onRequestPost` (function) — decide report; rate limit 20/min; exige admin verificado; 503 sem KV.

### `functions/api/gm-soulmons.js`
`GET /api/gm-soulmons?cursor=` — lista de Soulmons gerados, só para o GM (M12). Exige Bearer ID token cujo e-mail verificado esteja em `ADMIN_EMAILS`; qualquer outro caso é 403 `forbidden` idêntico. Fonte: `sprite:img:<saveId>:<formId>`; nome do perfil público; paginação por cursor da KV, 24 por página.

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestGet` (function) — GM: lista de Soulmons; rate limit 30/min, exige admin verificado (403), 503 sem KV.

### `functions/api/rankings.js`
`/api/rankings` (M8): `POST { id, game, score, period? }` submete (melhor score do período) e `GET ?game=&period=&id=&top=` devolve o top N e a posição/faixa de `id`. As duas exigem ID token que derive o saveId (`authorizeSaveAccess`); rate limit por IP (`LIMIT_IP` 60/min) e por submissão (`LIMIT_SUBMIT` 20/min). Regras em `_rankings.js`. Até 02/12/2026 00:01 BRT o POST responde 403 `ranked closed` com `reopensAt` (`rankedFechado`).

**Exports adicionais (cobertura 09/12/2026):**
- `onRequestOptions` (function) — preflight CORS.
- `onRequest` (function) — GET/POST de placar: valida jogo e período (Rift sempre mensal), `id` e auth do save; fecha preguiçosamente o mês do Rift e do fliperama; POST checa `rankedFechado`, score plausível, lastro do Rift (409 `score-exceeds-recorded-layers`) e rate limit; GET devolve o quadro (e o prêmio do Rift).

### `functions/api/_essenceShop.js`
Dono do PREÇO das essências no Cambista (30/10/2026, REGISTRO §205): catálogo dos 210 ids (20 base + 190 pares, gerado de `DERIVED_ELEMENT_PAIRS`), `essenceUnitPrice` (base 1, par 2, 3+ bases 3) e `essencePackPrice` (pacotes 1 e 5; o de 5 = 10% off arredondado para baixo: 4/9/13). Usado por `entitlements.js` `?action=buy-essence` `{ id, element, qty, opId }`: `opId` obrigatório e idempotente (`essbuy:<saveId>:<opId>`, 24 h, + `spendCredits`), elemento desconhecido/qty inválida 400, trancado (fora do `defeatedElements` gravado) 403, teto `ESSENCE_MAX_PER_ELEMENT` 409, sem saldo 402; admin não debita; log `essence-buy`. A essência entra no save pelo cliente após o `ok` (limite honesto do save do cliente, ver `_essences.js`). Réguas: `essenceShop.test.js`, `essenceShop.parity.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `ESSENCE_PACK_SIZES` (const) — pacotes de essência: 1 e 5.
- `BASE_ELEMENTS` (const) — os 20 elementos base.
- `isKnownEssenceElement(id)` (const) — `true` se o id é um elemento (base ou composto) do catálogo.
- `essenceBaseCount(id)` (const) — nº de elementos base do id (0 se desconhecido).
- `essenceShopIds()` (const) — ids de todos os elementos vendáveis.

### `functions/api/_flaskShop.js`

Frasco de Alma (30/11/2026): preço (60 Créditos) e presente único (3, `ent.flaskGiftOp`) no servidor. Rotas `buy-flask` e `claim-flask-gift` de `entitlements.js`; o frasco mora no save.

**Exports adicionais (cobertura 09/12/2026):**
- `FLASK_PRICE` (const) — 60. `FLASK_GIFT` (const) — 3 frascos de presente.
- `claimFrascos(env, saveId, agora?, betaFull?)` (20/12/2026, rota `claim-frascos`) — frascos por Pontos de Conquista e o mensal do assinante: `{ok, novos, entregues}` em marcas de `grants`; repetível. `mesUtc`, `chaveFrascoPontos`, `chaveFrascoMes`, `FRASCO_PREFIXO`. `manterMarcasDeFrasco(gravado, novo)` é chamado pelo `save.js`; `frascosDaContaExcluida(ent)` pelo `account.js`.
- `claimFlaskGift(env, saveId, opId)` (function) — concede o presente uma vez por conta (outro `opId` depois é `already`); `{ ok, reason?, qty? }`.

### `functions/api/_recoveryShop.js`
Dono do PREÇO, do TETO SEMANAL e da idempotência de "Recuperar energia"/"Recuperar vida" no Exchanger (24/11/2026, dono; reverte a D7+D15 de 06/09/2026; REGISTRO §535, número a definir). `RECOVERY_ITEMS` = energia `{ credits: 150, weeklyCap: 5, restores: 5 }` e vida `{ credits: 150, weeklyCap: 1, restores: 1 }` (espelho de `src/utils/recoveryShop.ts`, paridade em `recoveryShop.parity.test.js`); `buyRecovery(env, saveId, kind, opId, { admin, nowMs })` usado por `entitlements.js` `?action=buy-recovery { kind, opId }`: pega a trava da conta (`tomarTravaDoEnt`, sem espera: duplo toque = `409 busy`), lê `ent`, devolve o replay do mesmo `opId` (`ent.recovOps`, até 20) sem cobrar, recusa `409 weekly-cap` quando o contador da SEMANA ISO (`semanaDe` de `_coop.js`, segunda a domingo em UTC) já bateu o teto, `402 insufficient` sem saldo, `400 unknown-item`/`bad-op`, e debita + conta (`ent.recov = { w, energy, life }`) na MESMA escrita (`writeEntitlement`). Admin não debita nem conta. "Cheio" (energia/coração no máximo) é checado só no CLIENTE; o servidor não lê o save por forma opaca. `recoveryBoughtThisWeek(ent, kind, nowMs)` lê o contador (semana diferente = 0).

**Exports adicionais (cobertura 09/12/2026):**
- `recoveryKind(kind)` (function) — valida o tipo: `energy` ou `life`; senão `null`.

### `functions/api/_essences.js`
Espelho de `sanitizeEssences` (`src/utils/essences.ts`) para o campo `essences` do save (28/10/2026, REGISTRO §183): chaves `[a-z_]{2,24}`, inteiros 1..1.000.000, até 211 chaves; `enforceEssences` torna o campo MONOTÔNICO por elemento (omitir, apagar o save local ou mandar menos não baixa o gravado). `essenceAway` usa `enforceEssenceAway` de `_dayCounters.js`. Régua: `essences.parity.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `ESSENCE_MAX_PER_ELEMENT` (const) — 1.000.000 por elemento. `ESSENCE_MAX_KEYS` (const) — 290 elementos no mapa. `ESSENCE_SPENT_MAX_PER_ELEMENT` (const) — 1.000.000.000 (teto do acumulado gasto).
- `sanitizeEssenceSpent(raw)` (function) — saneia `essenceSpent` (gasto acumulado por elemento), mesma forma de `sanitizeEssences` com teto próprio. `enforceEssenceSpent(incoming, stored)` (function) — o gasto é monotônico: fica o maior entre o que chegou e o gravado.

### `functions/api/_conquistas.js`
**3 níveis (30/11/2026):** também exporta `sanitizeConquistasNiveisPagas` (`id@2`/`id@3`, lista fechada), `sanitizeConquistaBase` (foto do reset geral) e `sanitizeConquistaContagem` (`{evolucoes, megas, elementos}`); o app importa os três daqui. A foto grava `campeoes` (1º lugares) no lugar de `trofeus`/`elementos`.
Espelho de `sanitizeConquistasPagas` (`src/utils/achievements.ts`) para o campo `conquistasPagas` do save (30/10/2026, prêmio em Bits das conquistas pago uma vez): lista fechada de ids de `ACHIEVEMENT_IDS`, sem repetir; sem forma de lista o campo é descartado. `save.js` o aplica; nunca recusa o save. Os Pontos de Conquista não são gravados (derivados). Régua: `conquistas.parity.test.js`.

**20/12/2026:** passa a ser a FONTE de `ACHIEVEMENT_POINTS`, `CONQUISTAS_EXTRAS` (13 ids novos), `PONTOS_POR_FRASCO` (100), `pontosPagos(save)` e `sanitizeConquistasExtrasPagas`.

### `functions/api/_elementDex.js`
Espelho de `sanitizeDefeatedElements` (`src/utils/elementDex.ts`) para o campo `defeatedElements` do save (dex de elementos, 27/10/2026): só a forma — strings `[a-z_]{2,24}`, sem repetir, teto 261 (01/11/2026: + 50 curados + neutro na Biblioteca); sem forma de lista o campo é descartado. `save.js` o aplica; nunca recusa o save. Régua: `elementDex.parity.test.js`, `save.elementDex.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `ELEMENT_DEX_MAX` (const) — 274: teto de elementos vencidos aceitos (cresce a cada lote novo de elementos).

### `functions/api/_freeGen.js`
**Dono de:** a geração grátis do rookie por e-mail (Onboarding Velado D6/D20; plano §5/§12), chave `freeGen:<saveId>` (`FREEGEN_PREFIX`, `freeGenKey`), **sem TTL e nunca apagada com a conta** (a exclusão não toca o prefixo: apagar e recriar devolve o MESMO sprite e não dá outra geração). **Export:** `freeRookie(env, saveId, generate)` (uma geração por conta: reserva `freegen:<saveId>` em `order_claims` (D1) ANTES do provedor, devolvida na falha, permanente no sucesso, vence em 10 min se órfã; sem D1 não gera) → `{ image, cached }` ou `{ image: null, fallback: true }`; idempotente (a 2ª chamada devolve a imagem gravada), registro corrompido regera, geração que falha/lança NÃO grava nada (o cliente usa o inicial pronto e tenta de novo depois). Sem imagem do BB como referência (D20). **Chamado por:** `free-rookie.js`. **Régua:** `functions/api/freeGen.test.js`.
**Sync 09/12/2026 (`3990a1eb3`):** `FREEGEN_LEASE_MS` (10 min), `FREEGEN_MAX_TENTATIVAS` (3) e `freeTryRow(chave, n)` (`freetry:<chave>:<n>`) são exportados. `freeRookie` reconhece a vaga de código de criador (`freeslot:<chave>` com `save_id` = `CRIADOR`) e gera fora do teto do brinde.

### `functions/api/_freeSlot.js`
**Dono de:** a vaga do rookie exclusivo grátis (REGISTRO §P-ONB-SOUL-LINK): limite só no secret `FREE_ROOKIE_SLOTS`, e-mail guardado só como HMAC (`FREE_ROOKIE_SECRET`) em `order_claims` (`freeslot:`/`freegen:`), fora da exclusão de conta. **Exports:** `SEM_CONTA`, `emailCanonico`, `emailHmac`, `vagaDe`, `reservarVaga`, `podeGanharVaga`, `DOMINIOS_COM_VAGA` (vaga nova só com login Google, lido do `sign_in_provider` do token, ou provedor de e-mail da lista; domínio próprio recebe `slot: false` sem gastar vaga nem cota de IP). Fail-closed sem secret, D1 ou e-mail verificado. **Chamado por:** `free-rookie.js`. **Régua:** `freeGen.test.js`. Delta 01/12/2026: no máximo 3 chamadas ao provedor por vaga (`freetry:<hmac>:<n>`); o grátis não grava `sprite:img:` nem conta no teto por forma (a imagem sobrevive à exclusão e a compra desenha o rookie de novo); conta recriada com o mesmo e-mail recebe o mesmo rookie.
**Sync 09/12/2026 (`3990a1eb3`):** `CRIADOR = 'criador'` — o `save_id` da vaga dada por código de criador (D-102), fora do teto; `limiteDeVagas(env)` (o `FREE_ROOKIE_SLOTS` como inteiro ≥ 0) e `inserirSeHaVaga(env, orderId, expiresAt, limite)` (INSERT condicional atômico: só entra se gerados + pendentes ainda couberem no limite) também são exportados.

### `functions/api/_mercMission.js`
**Dono de:** o espelho server-side de `sanitizeMercMission` (`src/utils/mercMission.ts`; Guilda dos Mercenários, plano do Velado §11) para o campo `mercMission` do save. **Exports:** `MERC_ORDENS` (`filtrador`, `tecelao`, `rompente`), `sanitizeMercMission(raw)` → `{ day, ordem, activityId, done }` ou `undefined` (`day` ≤ 40 chars, `activityId` ≤ 64, `ordem` da lista fechada, só `done === true` conta). Só a FORMA: o servidor não tem o catálogo e não concede nada (os pontos de tipo vivem no save do cliente). `save.js` aplica; nunca recusa o save. **Régua:** `mercMission.parity.test.js`. Desde o §245 exporta também `MERC_TAREFA_ORDEM` (id → Ordem das tarefas da Guilda) e descarta a proposta PENDENTE de id desconhecido ou de outra Ordem; a cumprida fica.

### `functions/api/_velado.js`
**Dono de:** o espelho MÍNIMO da forma BB no servidor (Onboarding Velado D3/D5; plano §4/§7; paridade com `src/utils/bbStage.ts` em `velado.parity.test.js`). **Interruptor `ONBOARDING_VELADO`** (var/secret lido por `flagOn` de `_killSwitch.js`): DESLIGADO por padrão — desligado, nada do que existia muda. **Exports:** `BB_STAGE` (`'bb'`), `isOnboardingVelado(env)`, `bbRefusal(env, evolutionStage)` → `'bb-locked'` só com o interruptor ligado E estágio BB, senão `null`; `BB_LOCKED_MESSAGE` (`pt`/`en`, voz sem culpa); `veladoTesterHash(email)` e `isVeladoTester(env, email)` (interruptor POR PESSOA: lista de testers por hash de e-mail). **Chamado por:** `community.js` (Duelo PvP, `bbLocked`), `guild.js` (`guildCreate`/`guildJoin` recusam BB com o motivo; o estágio vem do SAVE do servidor), `config.js` (`onboardingVelado`) e `velado-teste.js`. `_aiGuard.js` › `VALID_FORM_ID` passou a aceitar `bb` (D31: BB exclusivo do pagante que já entra pagando).

**Exports adicionais (cobertura 09/12/2026):**
- `recusaGeracaoBB(state, opts)` (function) — decide pelo save da nuvem se gerar `bb` ainda é o nascimento; devolve `'bb-birth-only'` com prova de que passou (regeneração pedida, arte de BB já no save, save já saiu do BB, save nasceu antes do BB) ou `null`. Espelho de `src/utils/inicioBB.ts`.
- `BB_BIRTH_ONLY_MESSAGE` (const) — corpo PT/EN do erro da recusa (aditivo; cliente antigo trata como falha e cai no pool).

### `functions/api/free-rookie.js`
**Dono de:** `POST /api/free-rookie { id, formId, prompt, promptFallback? }` — rookie grátis por e-mail (D6/D20). **Auth:** `authorizeSaveAccess` (400 `bad-request` sem `id`/`formId`/`prompt` string; 400 `invalid-form-id` se `formId` não for `rookie`). Reusa o `onRequestPost` de `generate-sprite.js` com um env montado AQUI (`__freeGen: true`, que o corpo do cliente não alcança e que só libera o portão de tier); `referenceImageUrls` e `regenerate` do cliente são DESCARTADOS. Resposta = `freeRookie` de `_freeGen.js` (`{ image, cached }` ou `{ image: null, fallback: true }`). **Régua:** `freeGen.test.js`.

### `functions/api/velado-teste.js`
**Dono de:** `GET /api/velado-teste` → `{ tester: boolean }`, "o usuário logado está no teste do Velado?" (plano §7). Só responde sobre o PRÓPRIO ID token (`verifyIdToken` + `isVeladoTester` de `_velado.js`); nunca devolve a lista; `Cache-Control: private, no-store`.


### `functions/api/_strays.js`
Regra dos DESGARRADOS DE JOGADORES (01/11/2026, REGISTRO §213): desgarrado = Soulmon de quem está há 90 dias (`STRAY_INACTIVE_DAYS`) sem entrar. Último acesso = maior de `profile.lastLoginAt` (tocado no GET do save por `touchLastLogin`, no máximo 1 escrita/dia, e no POST do perfil) e `profile.updatedAt`; sem data, escondido, simulado ou sem pid = nunca. Emenda 2: a marca `strayedAt` gruda (logar não recupera); `applyStrayRecovery`/`recoverStrayFromSave` (POST do save) limpam com 2 dias completos seguidos recalculados do save (`isDayCompleteInSave`); `action=strayStatus` dá o progresso ao dono. Régua extra: `strays.recuperacao.contract.test.js`. `strayView` devolve só `{sid, stage, spriteUrl?, element?}` (`sid` = SHA-256 do pid). Usado por `community.js` (`action=strays`) e `save.js`. Régua: `strays.contract.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `STRAY_INACTIVE_MS` (const) — 90 dias em ms (`STRAY_INACTIVE_DAYS`). `LAST_LOGIN_TOUCH_MS` (const) — 1 dia: no máximo uma escrita de `lastLoginAt` por conta por dia. `STRAY_POOL_MAX` (const) — 30, teto do pool de `action=strays`.
- `lastActiveAt(p)` (function) — último acesso conhecido em ms (0 se não há). `isInactive(p, now)` (function) — 90+ dias sem acesso. `isStrayProfile(p, now, saveId)` (function) — é desgarrado: tem a marca `strayedAt` (só a recuperação a tira) ou, sem marca, está inativo; simulados nunca. `markStrayIfInactive(p, now)` (function) — põe `strayedAt` se inativo e sem marca (mesmo objeto se nada muda). `strayFieldsOf(p)` (function) — só os campos da marca, para atravessar a regravação do perfil.
- `STRAY_RECOVERY_DAYS` (const) — 2 dias completos seguidos. `playerDayOf(ms, tz)` (function) — dia do jogador `AAAA-MM-DD` pela âncora `playerDayTz` (zona IANA > offset > UTC). `prevDay(d)` (const) — dia anterior. `strayRecoveryProgress(p, today)` (function) — progresso 0..2 (só vale se o último dia completo é hoje ou ontem). `strayIdOf(pid)` (function) — id público do desgarrado: 24 hex de SHA-256 do pid.

### `functions/api/_libraryAck.js`
Espelho de forma de dois campos do save da Biblioteca (01/11/2026): `libraryAck` (`{b,e,s}` inteiros 0..100000, contadores do aviso NEW, `src/utils/libraryNew.ts`) e `strayPlayersSeen` (desgarrados de jogadores vistos, `src/utils/strayPlayers.ts`; sid 24 hex, sem repetir, teto 200, sprite por `spriteUrlOrNull`). `save.js` aplica; nunca recusa o save. Régua: `strays.contract.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `LIBRARY_ACK_MAX` (const) — 100000; teto de cada contador de `libraryAck`.
- `sanitizeLibraryAck(raw)` (function) — aceita `{b, e, s}` inteiros 0..100000; forma errada = `undefined`.
- `STRAY_SEEN_MAX` (const) — 200; teto de `strayPlayersSeen`.
- `sanitizeStrayPlayersSeen(raw)` (function) — filtra a lista de desgarrados vistos (id de 24 hex, estágio válido, sprite por `spriteUrlOrNull`), no máximo 200; não-array = `undefined`.

### `functions/api/_libraryMemory.js`
Espelho de forma da memória da Biblioteca no save (10/11/2026): `sanitizeLibrarySeen` (ids vistos, ≤ 500) e `sanitizeLibraryForms` (formas por jogador, ≤ 500 × 8, sprite pela allowlist `spriteUrlOrNull`). Chamadas pelo `save.js`; paridade com `src/utils/librarySeen.ts`/`libraryForms.ts` travada em `libraryMemory.contract.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `SEEN_MAX` (const) — 500 ids de jogadores vistos (`librarySeen`).
- `FORMS_PLAYERS_MAX` (const) — 500 jogadores em `libraryForms`.
- `FORMS_PER_PLAYER_MAX` (const) — 8 formas por jogador.

### `functions/api/_hexsmith.js`
**Dono de:** o espelho no servidor de `src/utils/hexsmith.ts`: `sanitizeHexsmith` (chamado pelo `save.js` no campo `hexsmith`) e `hexOverrides` (lido pelo `_duel.js`: família do especial, `elBasica`, `elEspecial` e `elDefesa` da couraça). Paridade: `hexsmith.parity.test.js` (inclui `HEX_COSTS`/`hexCost`). **Forja no servidor** (§216): `forgeOnServer` (ação `POST /api/save?id=&action=hexForge { itemId }`: lê o save gravado, confere poções/fragmentos/Bits ganhos com `HEX_COSTS`, debita e entrega numa escrita só; já possuído = `already`, sem cobrar) e `enforceStoredHexOwned` (no POST normal do save, `owned` = o gravado; o cliente só troca o `equipped`). Régua: `save.hexForge.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `HEX_SLOTS` (const) — `coroa, amuleto, garra, couraca, luvas, especial`. `HEX_ELEMENT_SLOTS` (const) — os slots com elemento: `amuleto, garra, couraca`. `HEX_STRIKES` (const) — `magic, ranged-slash, melee-slash, melee-smash`.
- `migrateHexId(id)` (function) — converte golpes legados (`ranged`→`magic`, `melee`→`melee-slash`) no id.
- `HEX_CROWN_EFFECTS` (const) — `hot, slow, silence`; `HEX_CROWN_VARIANTS` (const) — família/efeito de cada coroa de efeito (espelho de `src/utils/hexsmith.ts`).
- `HEX_MAX_OWNED` (const) — teto de itens possuídos: `3×273 + 7` + coroas de efeito + coroas só-coroa + `2×` golpes.
- `parseHexItem(idRaw)` (function) — `{slot, value}` do id ou `undefined`.
- `hexCrownEquipped(raw)` (function) — há Coroa válida equipada no save (regra "Coroa ⇒ sem companheiro").

### Sincronização 01/11/2026 (delta `8649fa42..5229b1be`) — o que mudou nas rotas e módulos já descritos
- **`ent:` ilegível vira 503 (decisão do dono, 31/10/2026).** `_entitlements.js` › `readEntitlement` deixou de devolver registro VAZIO quando o `ent:<saveId>` existe mas não parseia (a próxima gravação sobrescrevia a conta: tier pago, Créditos e `consumedOrders` sumiam). Agora lança `EntitlementIlegivelError` (`status` 503, `code` `entitlement-unavailable`, `saveIdPrefix`; log `entitlement.unreadable`); o registro corrompido fica intacto. Novos exports: `respostaEntitlementIlegivel(err, headers)` e `comEntitlementLegivel(handler, headers)`. ⚠️ **Exports de rota que mudaram de forma:** `account.js` (`onRequest`), `billing.js` (`onRequestPost`), `entitlements.js` (`onRequestGet`/`onRequestPost`), `generate-sprite.js` (`onRequestPost`), `gm-rift-payout.js` (`onRequestPost`), `save.js` (`onRequest`) e `sprite-admin.js` (`onRequestPost`) deixaram de ser `export async function` e viraram `export const X = comEntitlementLegivel(XBruto, <cabeçalhos da rota>)`. Exceção em `account.js`: o `ent:` ilegível NÃO bloqueia exportar nem excluir (segue como "sem entitlement"; a exclusão não regrava o registro). Régua: `_entitlements.ilegivel.test.js`.
- **`_essences.js` — saldo que baixa.** Novos: `ESSENCE_SPENT_MAX_PER_ELEMENT` (1.000.000.000), `sanitizeEssenceSpent`, `enforceEssenceSpent` (gasto acumulado por elemento, monotônico). `enforceEssences(incoming, stored, incomingSpent, storedSpent)` ganhou 2 parâmetros: o saldo deixa de ser só-cresce e pode BAIXAR, mas só pelo quanto o gasto acumulado subiu em relação ao gravado (`max(inc, stored − Δgasto)`); rollback do cliente nunca devolve nem cria essência (Poção de Elemento, 30/10/2026). ⚰️ a regra anterior "monotônico puro".
- **`_claPlantio.js` — função do dia atribuída (01/11/2026).** Novo `funcaoAtribuida(g, save, hoje)`: determinística por (clã, dia do servidor), hash FNV-1a, exatamente 1 `'protect'` e os demais `'water'`; candidatos ao `protect` = quem já era membro antes de hoje (`g.desde`). ⚰️ `sortear(env, g, save, hoje, moeda)` perdeu o parâmetro `moeda` (a moeda por pessoa); a rega só vale com a função `'water'` do dia (senão `no-draw`). `guild.js` `claSortear` devolve a função atribuída (aditivo).
- **`_combate.js` — vida inteira (30/10/2026).** Novos: `HP_POINTS_PER_HP` (30), `hpPoints(hp)`, `damagePoints(frac, pts)`, `startPoints(frac, pts)` (espelho de `fight.ts`; declarados também em `_combate.d.ts`): HP e escudo contam em pontos inteiros, todo golpe que acerta tira ≥ 1 ponto, o evento leva os pontos que SAÍRAM da barra, e a cura/escudo arredondam em pontos. Também: os golpes de cada cast saem antes do próximo cast do mesmo instante (§196, só a ORDEM dos eventos).
- **`_duel.js` / `_elementoBase.js` / `_hexsmith.js`.** Novos `STARTER_ELEMENT` e `petElementDeSave(state)` (espelho de `petElementOf`): o elemento do SPRITE do jogador (inicial ou dominante do oráculo; corvo do administrador = neutro) vale para golpe básico E especial. `_hexsmith.js` › `hexOverrides` reescreve a família do especial, `elBasica`, `elEspecial` e `elDefesa`; `_elementoBase.js` usa `elDefesa ?? elBasica` da couraça na vantagem elemental.
- **`_feira.js` — torcida no chefe.** `simularAtaque(side, power, seed, taps)` ganhou `taps` (baldes de 3 s, higienizados como no Duelo via `duelCheerEvents`; entram só na janela de QUEM ataca; sem toques = o ataque de antes, bit a bit; `DESEMPENHO_MAX` limita o ganho).
- **`guild.js`.** Novo export `GUILD_REQUEST_LIMIT` (`{ limit: 10, windowMs: 3_600_000 }`, pedidos de entrada por hora por pessoa); ações do diretório/pedidos (`guildDirectory`, `guildRequest`, `guildRequestCancel`, `guildRequests`, `guildRequestsOpen`, `guildRequestDecide`) vivem no cabeçalho da rota e em `_claDiretorio.js`; `guildJoin` e a aprovação compartilham o mesmo corpo (relê, confere depois, tenta 1 vez a corrida da última vaga). `_coop.js` › `gravarGrupo` sincroniza o diretório (`dirSig`).
- **`community.js`.** `HEAVY_ACTIONS` e `CACHEABLE_ACTIONS` ganharam `strays`; `putRank` grava `metadata.pts`; orçamentos do índice da season (`RANK_INDEX_BUDGET`, `RANK_SCAN_MAX`, `CLOSE_INDEX_BUDGET`, `CLOSE_SCAN_MAX`); `rank` e `closeSeason` usam `_rankIndex.js` e podam linhas sem registro; rank ilegível não derruba o pódio; `action=forms` (amigo), `strays`/`strayStatus` e recusa `bbLocked` no perfil/duelo.
- **`rankings.js`:** o `GET` devolve o top com `TOP_MAX` (era `TOP_DEFAULT`) — lista única com pódio e top 50.
- **`save.js`.** `GET` toca`POST ?action=fundadorGrant` (concedente dev do Conjunto Fundador: só `ADMIN_EMAILS` deste save, 403 para os demais; `_fundador.js`: `fundadorPremios` em UNIÃO, `fundadorDias` só cresce; régua `save.fundador.test.js`); `GET` toca `lastLoginAt` (≤ 1 escrita/dia); `POST ?action=hexForge`; novos campos saneados: `libraryAck`, `strayPlayersSeen`, `conquistasPagas`, `mercMission`, `hexsmith` (posse só cresce pela ação `hexForge`; `enforceHexPayment` reverte HEX sem a queda correspondente de poções/fragmentos/Bits) e `essenceSpent`; recuperação de desgarrado recalculada do save.
- **`_dailyMissions.js` / `_gates.js`.** ⚰️ `brincar`/`d-brincar` saíram das missões diárias (`carinho` substitui; presente exige a meta do dia); entrou `visit:forja.hexsmith`; `_gates.js` ganhou `'forja.hexsmith': { minBond: 2 }`.
- **`_simulados.js` / `_simulados.data.js`:** elemento do simulado alinhado ao do sprite (teste `_simulados.elemento.test.js`; o detalhe dos dados não é reproduzido aqui). **`config.js`:** devolve `onboardingVelado`.
- **Workers.** `workers/fcm.js`: a troca OAuth em voo é dividida (uma promessa compartilhada — antes até 100 trocas por lote na passada `lazyFcm`) e o corpo da resposta é liberado; `workers/webpush.js`: corpo nunca lido é descartado (evita "stalled response" nos lotes de 100 envios); `workers/push-scheduler.js`: idade da criatura em dias (`bornAt`, `null` = copy de sempre) e `drainPrefix` documentado.

### `functions/api/_especialNomeRegra.js`
**Dono de:** a regra do nome PÚBLICO do especial (REGISTRO §222), pura e sem KV, usada pelo servidor (`community.js`, perfil) e pela Hexsmith (`utils/hexsmithRename.ts`): até 20 caracteres, letras/números/espaço, filtro de palavrão PT+EN+ES (palavra inteira; raízes longas também no texto colado, com exceção de Shiitake/Scunthorpe; normaliza acento, leet e repetição) e raízes ru/zh/ja no texto cru. **D-13 (07/12/2026):** `temPalavrao` também roda dentro de `sanitizarNomeDeGuilda` (`_coop.js`), então vale para apelido, nome de clã e nome do Soulmon no servidor (400 `nameRejected`); régua `_especialNomeRegra.nickGuilda.test.js`.
**Exports:** `ESPECIAL_NOME_MAX` · `ESPECIAL_NOME_COOLDOWN_MS` (7 dias) · `temPalavrao(texto)` · `nomeEspecialValido(raw)` (nome limpo ou `null`). O `community.js` ainda passa o nome pela régua de contato do apelido (`sanitizarNomeDeGuilda`) e decide a troca semanal.
**Chamado por:** `functions/api/community.js` (`profile` POST e `publicProfile`), `src/components/perfil/EspecialNomeLeitura.tsx` (só leitura).

**Exports adicionais (cobertura 09/12/2026):**
- `temContato(texto)` (function) — `true` se o texto parece contato (URL, e-mail, telefone, @usuário, "discord/insta fulano"); mesma dobra do palavrão (homóglifo, leet, largura total), mas os dígitos contam no texto original.

### `functions/api/_elementoJornada.js`

Espelho de `src/utils/elementoJornada.ts` (§232): forma do registro no save e imutabilidade da sorte e dos estágios gravados.

**Exports adicionais (cobertura 09/12/2026):**
- `sanitizeElementoJornada(raw)` (function) — saneia o campo da jornada do elemento (só ids de elemento de ficha válidos). `enforceImmutableElementoJornada(incoming, stored)` (function) — o campo é imutável depois de gravado: o gravado vence.

### `functions/api/_mensageiro.js`

Fila `mail:<saveId>`, carta e prêmio da temporada na 1ª leitura do mês; carta com ANEXO de item (`item`, §482); simulado nunca recebe. Caixa de cartas: leitura com varredura de expiração (3 dias, menos carta com item pendente), `markRead`, `claimMail` (resgate uma vez só, prêmio do registro do servidor), `deleteMail` (item pendente só com `force`). Ações `mail`, `mailRead`, `mailClaim`, `mailDelete`, `mailAck` (só o bundle anterior a 08/11, §246/#624: credita por `mailClaimed` e confirma; sem guarda de prêmio pendente de propósito), `mailSend` em `community.js`. **Falha de leitura do KV (Antislop P6, §378):** o `get` de `mail:<saveId>` propaga (5xx; nada é gravado por cima); só JSON ilegível é tolerado, com `console.warn`. Onde a carta é melhor esforço (convite de amizade, presente, entrada no clã, remoção de convites) a falha sai no log por `falhaDaCarta(onde, saveId)` e a ação principal segue; o presente cai na fila antiga `gifts:`; `guildInvite` (a carta É o convite) responde 503. **Régua:** `functions/api/mensageiro.kvFalha.antislop.test.js`. Decisão: REGISTRO §241 e §246. **Régua:** `functions/api/mensageiro.test.js`. Cartas especiais (§288): `kind` `gift` (presente), `friend-invite` (`fromPid`; `removerConvitesDe` ao responder/cancelar) e `global` (`tutorial`); `enqueueMail(..., { recusarSeCheia })`; `readMail` injeta as cartas de `functions/api/_cartasGlobais.js` uma vez por conta (`cartasGlobaisAtivas`). **Régua:** `functions/api/cartas.test.js`. Cartas de convite (§358): `kind` `guild-invite` (`guildCode`, o mesmo código que o corpo já mostra); `enqueueInvite(env, kv, id, carta, mesmoPar)` = UMA carta pendente por par (mesmo `fromPid` na amizade, mesmo clã `ginv:<gid>:` no clã) e no máximo `INVITE_PENDING_MAX` = 20 convites pendentes por pessoa (`'sent' | 'dup' | 'full' | 'skip'`; o convite em si segue valendo); `removerConvitesDeCla` tira todo convite de clã (inclusive o formato antigo sem `kind`) quando a pessoa entra num clã (`entrarNoGrupo` em `guild.js`: por código ou aprovação). **Régua:** `functions/api/cartas.convite.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `MAIL_TTL_MS` (const) — 3 dias; validade de uma carta.
- `MAIL_BITS_MAX`, `MAIL_EMBLEMS_MAX`, `MAIL_SPARKS_MAX` (const) — tetos de prêmio por carta: 5000 Bits, 500 Emblemas, 5 Faíscas de Alma.
- `MAIL_ITEMS` (const) — `Set` fechado de itens de anexo: `furn-arcade-cab`, `bg-arcade`, `🌀`, `🌟` (dado de fora nunca inventa item).
- `sanitizeMail(m)` (function) — normaliza uma carta (mid, textos, prêmios limitados); lixo vira `null`.
- `pendingReward(m)` (function) — `true` se a carta tem prêmio (Bits/Emblemas/Faíscas/Créditos/item/moldura) e `claimedAt` está vazio.
- `temItemNaCaixa(kv, id, item)` (function) — alguma carta da caixa leva esse item de anexo (resgatada ou não); falha do KV propaga.
- `seasonPrize(place)` (function) — Honra da temporada por colocação (1º 120, 2º 90, …, participação mínima).
- `seasonLetter(season, place, now)` (function) — monta a carta de fim de temporada (PT/EN) com a Honra de `seasonPrize`.
- `bitsResgatadosDesde(kv, id, desdeMs)` (function) — soma dos Bits das cartas já resgatadas desde `desdeMs`; leitor do orçamento de Bits (`_bitsOrcamento.js`).
- `isInviteLetter(m)` (function) — carta é convite (`friend-invite` ou convite de clã).
- `ackMail(kv, id, mids)` (function) — confirma cartas já creditadas pelo fluxo antigo (`mailAck`); idempotente, `mid` desconhecido não faz nada.

### `functions/api/_amigos.js`

Amizade por convite (§243): convites `freq:`, presentes do dia `gsent:`, histórico `gnote:`, lista mútua até 20, migração idempotente (`gmir:`). Ações `friends`, `friendAccept`, `friendsState`, `friendsSeen`, `friendsMigrate`, `gift` em `community.js`. **Régua:** `functions/api/community.amigos.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `MAX_FRIENDS` (const) — 20 amigos por conta; `ligarAmizade` recusa com `mine-full`/`theirs-full` acima disso.
- `MAX_OUT`, `MAX_IN` (const) — convites pendentes enviados (20) e guardados (30) por conta; `gravarConvites` corta com `slice(-MAX)`.
- `MAX_NOTES` (const) — 30; teto das notas de presente guardadas por conta (`anotarPresente`).
- `GIFT_BITS` (const) — 20; Bits de um presente de amigo (valor padrão de `anotarPresente`).
- `GIFT_DAILY_CAP` (const) — 100; teto de Bits que UMA conta recebe de presentes por dia do jogador dela; o excedente não credita (`reservarRecebimento`).
- `reqKey`, `sentKey`, `noteKey`, `tzKey`, `recvKey` (function) — chaves KV por conta: `freq:<id>` (convites), `gsent:<id>` (presentes mandados), `gnote:<id>` (notas), `gtz:<id>` (âncora de fuso), `grecv:<id>` (Bits recebidos no dia).
- `tzDe(zone, off)` (function) — monta a âncora de dia do jogador vinda do cliente (`zone` IANA ≤64 chars e/ou `off` em ms); inválida = UTC (objeto vazio).
- `diaDe(tz)` (function) — dia do jogador "AAAA-MM-DD" agora, pela âncora `tz` (`playerDayOf(Date.now(), tz)`).
- `lerConvites(env, id)` (function) — lê `{in, out}` filtrando entradas sem `from` string; vazio se ausente.
- `gravarConvites(env, id, v)` (function) — grava `{in, out}` cortando para os últimos `MAX_IN`/`MAX_OUT`.
- `presentesDeHoje(env, id, dia)` (function) — ids de amigos a quem `id` já mandou presente no `dia` (vazio na virada).
- `marcarPresenteDeHoje(env, id, friendSave, dia, diaNatal?)` (function) — põe o amigo na marca do dia em UMA escrita; com `diaNatal` (dia de Brasília do servidor) também conta 1 presente por amigo por dia para o evento de Natal.
- `presentesDeNatal(env, id)` (function) — presentes do Natal já contados para `id` (campo `natal` de `gsent:`).
- `reivindicarPresenteDoDia(env, id, friendSave, dia)` (function) — "1 por dia por amigo" atômico: com D1, vence quem faz o INSERT de `gift:<id>:<amigo>:<dia>` em `order_claims`; devolve `{ok, soltar()}` (`soltar` desfaz se a marca não gravou). Sem D1 sempre `ok`.
- `lembrarTz(env, id, tz)` (function) — guarda a âncora de dia da conta (o teto de recebimento é no dia de QUEM recebe); não regrava se igual.
- `lerTz(env, id)` (function) — lê a âncora guardada, normalizada por `tzDe`.
- `reservarRecebimento(env, id, bits)` (function) — reserva no teto diário do destinatário e devolve quantos Bits valem de fato (0..bits); chamar sob o lock do destinatário.
- `lerNotas(env, id)` (function) — lê `{items, seenAt}` das notas de presente recebidas (filtra malformadas).
- `anotarPresente(env, id, {name, bits, at})` (function) — acrescenta nota (nome ≤40 chars) mantendo as últimas `MAX_NOTES`.
- `marcarNotasVistas(env, id)` (function) — grava `seenAt = agora` sem mexer nas notas.
- `ligarAmizade(env, a, b)` (function) — liga os dois perfis; devolve `{ok}` ou `{erro}` (`not found` para perfil ausente/simulado, `mine-full`, `theirs-full`). Idempotente.
- `desfazerAmizade(env, a, b)` (function) — remove a amizade nos DOIS lados e cancela convites pendentes entre os dois. Idempotente.
- `espelharAmizades(env, saveId)` (function) — migração idempotente sem apagar nada: quem consta na lista de `saveId` passa a tê-lo na própria; cheios (20) e simulados são pulados. Devolve `{espelhados, pulados}`.

### `functions/api/_conviteLimite.js` (14/11/2026, §388)

Dono único dos limites de convite (amizade e clã): recusa bloqueia o par por `INVITE_DECLINE_BLOCK_MS` = 7 dias (`invblk:f:<de>:<para>` na amizade, `invblk:g:<clã>:<para>` no clã; a resposta ao bloqueado é a do sucesso), teto diário por remetente no KV (`invday:<tipo>:<id>:<dia UTC>`: `FRIEND_INVITE_DAILY_CAP` = 60, `GUILD_INVITE_DAILY_CAP` = 40) e os tetos por hora `FRIEND_INVITE_HOURLY` (30/h) e `GUILD_INVITE_HOURLY` (20/h, reexportado como `GUILD_INVITE_LIMIT` em `guild.js`). Chamado por `friends`/`friendAccept`/`mailDelete` (`community.js`) e `guildInvite` (`guild.js`). **Régua:** `functions/api/convites.limitePorPar.qa4.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `marcarRecusa(kv, tipo, de, para, nowMs)` (function) — destinatário recusou: o par fica bloqueado por 7 dias (`INVITE_DECLINE_BLOCK_MS`). `parBloqueado(kv, tipo, de, para, nowMs)` (function) — o par está bloqueado por recusa recente (confere o prazo também).
- `contarConviteDoDia(kv, tipo, de, nowMs)` (function) — conta 1 convite do remetente no dia UTC; `false` = teto diário atingido (60 amigos, 40 clã) e nada é contado.
- `segundosAteAmanhaUtc(nowMs)` (const) — segundos até a virada UTC (mínimo 1), usados no `Retry-After`.

### `functions/api/gm-carta-teste.js`

Carta de teste do Papus para a própria conta do GM; destino vem do token. Decisão: REGISTRO §244. **Régua:** `functions/api/gm-carta-teste.test.js`.

### `functions/gm/reviews.js`
Página `/gm/reviews` (16/11/2026), casca HTML SEM dados no mesmo molde de `soulmons.js` (`_gmPage.js`: `firebaseScripts`, `gmHeaders`, `gmNonce`): login Firebase (Google) no navegador e chamada somente leitura a `GET /api/gm-reviews`, com paginação por `cursor` ("Carregar mais"). Cada cartão mostra status (`consertado`, `sem-problema`, `falhou`, `precisa-manual`), antes/depois do sprite, soulmon/forma/estágio/elemento, prefixo da conta, nota do jogador, veredito do Claude (`problema → acao`, método e fundo chroma) e o estado do save. Os textos entram por `textContent`; a CSP leva o nonce. Mesma ressalva das outras páginas `/gm/*`: não abre no navegador enquanto o fallback do SPA responder antes da Function.
**Chamado por:** navegador do GM. **Par:** `functions/api/gm-reviews.js`, `review-soulmon.js`.

### `functions/gm/carta.js`

Página `/gm/carta`, casca do envio acima. Decisão: REGISTRO §244.

### `functions/api/_focusJourney.js`

Espelho no servidor da regra que paga a jornada do foco. Decisão: REGISTRO §247. **Régua:** `src/utils/focusJourney.parity.test.ts`.

**Exports adicionais (cobertura 09/12/2026):**
- `JOURNEY_KEYS` (const) — 6 chaves de jornada: bancada, relampago, quadrantes, brejo, elo, pena.
- `JOURNEY_MODES` (const) — `p25` (25 min de foco, 6 baús) e `p50` (50 min, 10 baús).
- `SPECIAL_CHANCE` (const) — 0,4; chance do baú especial.
- `JOURNEY_ITEMS_DAILY_CAP`, `JOURNEY_ESSENCES_DAILY_CAP` (const) — tetos diários de itens (28) e essências (24) da jornada.
- `JOURNEY_SESSION_ESSENCES_CAP`, `JOURNEY_SESSION_ITEMS_CAP` (const) — tetos por sessão: 8 essências; itens 6 (`p25`) ou 10 (`p50`).
- `ESSENCE_BY_ELEMENTS` (const) — por nº de elementos do ambiente (1..4): chance da essência comum (0,10/0,15/0,20/0,25) e quantidade da especial (1/1/2/2).
- `JOURNEY_COMPLETIONS_REWARDED` (const) — 4 conclusões de foco por dia pagam loot cheio.
- `JOURNEY_EXTRA_COMPLETIONS` (const) — 3 focos extras por dia (depois dos 4) ainda dão um item simples (§302).
- `JOURNEY_MAX_PAUSES`, `JOURNEY_MAX_PAUSED_MS` (const) — até 3 pausas e 30 min de pausa contados no foco (`focusElapsed`).
- `ENV_ELEMENTS` (const) — elementos base sorteáveis por ambiente (forest, shore, cavern, garden, workshop, observatory).
- `ESSENCE_SIZE_ODDS` (const) — `[0.6, 0.25, 0.1, 0.05]`; chance do tamanho da combinação da essência (espelho de `src/utils/focusJourney.ts`).
- `essenceCombos(base)` (function) — lista de combinações de um elemento base (`[base]` + compostos de `ESSENCE_COMBOS`).
- `pickEssence(env, rng)` (function) — sorteia a essência do ambiente (elemento base e tamanho da combinação) com o `rng` dado.
- `ENV_MATERIALS` (const) — materiais de cada ambiente (espelho de `FOCUS_ENVIRONMENTS[].materials`).
- `JOURNEY_FOODS` (const) — 8 emojis de comida (espelho de `FOOD_BY_CATEGORY`), usados no piso do baú.
- `mulberry(seed)` (function) — PRNG determinístico mulberry32; devolve `() => [0,1)`.
- `journeyChests(seed, mode)` (function) — gera a lista de baús `{k, at, type}` da sessão para o modo, determinística pela semente.
- `focusElapsed(c, now)` (function) — ms de foco efetivo: `now − startAt` menos a pausa acumulada (limitada a `JOURNEY_MAX_PAUSED_MS`, inclui pausa em curso).
- `journeyProgress(c, now)` (function) — fração 0..1 do foco cumprido (`focusElapsed / focusMin`).
- `ESSENCE_SECOND_CHANCE` (const) — 0,6; chance de segunda essência no baú.
- `chestLoot(seed, chest, keys, env, elems, extra)` (function) — loot determinístico de UM baú (materiais, essência, comida) conforme ambiente e nº de elementos.
- `completionLoot(seed, nth, env)` (function) — loot da n-ésima conclusão do dia: a 1ª usa um baú comum; até a 4ª (`JOURNEY_COMPLETIONS_REWARDED`) loot cheio; depois, item simples.
- `emptyLedger(day)` (function) — livro-caixa diário `{day, items:0, ess:0, done:0, claims:[]}`.
- `floorLoot(seed, k)` (function) — PISO do baú (dono, 02/12/2026): baú nunca vem vazio; 1 comida determinística FORA dos tetos.
- `capLoot(ledger, claimId, items, essRun)` (function) — aplica os tetos diários ao loot e registra o `claimId` (idempotente: repetido devolve `{granted: [], ledger}`); devolve o que foi concedido e o livro novo.

### `functions/api/_essenceCombos.js`

Tabela gerada do catálogo: por elemento base, as essências de 2, 3 e 4 elementos que o baú do Foco pode dar (`_focusJourney.pickEssence`). **Régua:** `src/utils/focusEssencia.test.ts`.

**Exports adicionais (cobertura 09/12/2026):**
- `ESSENCE_COMBOS` (const) — GERADO do catálogo de `essenceCombos` do cliente: por elemento base, as essências de 2, 3 e 4 elementos; paridade em teste, atualizar junto do catálogo.

### `functions/api/_genFail.js`
Allowlist (`sanitizeGenFail`), chave KV (`genFailKey`), união de registros e regra de alerta do protocolo de falha de geração; par de `gen-fail.js`. Funções puras, sem KV.

**Exports adicionais (cobertura 09/12/2026):**
- `GENFAIL_PREFIX` (const) — `genfail:`, prefixo da chave KV.
- `GENFAIL_TTL` (const) — 30 dias (segundos).
- `GENFAIL_WRITE_GAP_S` (const) — 540 s: mínimo entre escritas da mesma conta (cliente repete a cada 10 min).
- `ALERT_FAILS` (const) — 3 falhas disparam alerta.
- `ALERT_WAIT_MS` (const) — 1 h esperando dispara alerta.
- `ALERT_ACCOUNTS` (const) — 3 contas distintas com o mesmo tipo no dia = provedor fora.
- `MAX_BODY` (const) — 1024 bytes de corpo.
- `TIPOS` (const) — tipos de falha aceitos: form-cap, lifetime-cap, paid-required, daily-limit, budget, auth, identity, offline, error.
- `PLATAFORMAS` (const) — exe, android, pwa.
- `mergeGenFail` (function) — une o relato novo ao anterior: `primeiraEm` não muda, `falhas` não desce.
- `deveAlertarConta` (function) — merece push: falhas ≥ 3 ou 1 h de espera.
- `genFailView` (function) — visão do painel: só o prefixo (8) da conta, forma, estágio, tipo, falhas, espera, versão e plataforma.

### `functions/api/gen-fail.js`
Protocolo interno de falha de geração (06/12/2026, `docs/design/PROTOCOLO-FALHA-GERACAO.md`). `POST /api/gen-fail { id, forma, estagio, tipo, falhas, versaoApp, plataforma }` (dono do save, `authorizeSaveAccess`) grava `genfail:<id>:<forma>` (TTL 30 dias, 1 escrita/9 min/conta, allowlist em `_genFail.js`); `{ id, forma, ok: true }` apaga. `GET` (`ADMIN_EMAILS`) lista as contas esperando, mais antigas primeiro, para a página `/gm/falhas` (`functions/gm/falhas.js`). Alerta `alertAdmin` com 3+ falhas, 1 h esperando ou 3+ contas com o mesmo tipo. **Chamado por:** `src/utils/genFailReport.ts` (cristal, `App.tsx`). **Régua:** `gen-fail.test.js`, `genFailReport.test.ts`.

**Exports adicionais (cobertura 09/12/2026):**
- `onRequest` (function) — roteia por método: GET lista (admin), POST registra falha de geração; outro método = 405.

### `functions/api/wallpaper-return.js`

Volta da exploração do papel de parede vivo: recebe os ids das viagens, aplica o teto do dia e paga por carta. Decisão: REGISTRO §PAPEL-DE-PAREDE. **Régua:** `functions/api/wallpaper-return.test.js`.

- `RETURN_BITS` (5) e `RETURNS_PER_DAY` (2): os dois números da economia.
- `onRequest` (function): `POST /api/wallpaper-return?id=` `{ ids }` → `{ paid, left, handled }`; uma carta por pedido, e o aparelho apaga só `handled`; dono autenticado (`authorizeSaveAccess`), rate limit 20/min, até 20 ids. Cada id vale uma vez (`wallret:<id>`), e o `mid` por vaga do dia (`wall:<dia>:<n>`) impede pagar em dobro.

### `functions/api/focus-journey.js`

Rota da jornada do foco: começar, pausar, retomar, receber e encerrar, com o relógio do servidor e o razão do dia por recibo; a 1ª conclusão do dia devolve a chave da masmorra e grava o dia no razão da semanal `focus-days` (`_missionEvents.js`, §309). Decisão: REGISTRO §247. **Régua:** `functions/api/focus-journey.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `onRequest` (function) — `GET`/`POST /api/focus-journey?id=`: dono autenticado (`authorizeSaveAccess`), rate limit 60/min, `VALID_ID`; GET devolve registro ativo e razão do dia; POST `action` = start|pause|resume|claim|end. O servidor é relógio e caixa (`fj:<id>`, `fjd:<id>:<dia>`), pagamento idempotente por recibo.

### `functions/api/_bossShards.js`
**Dono de:** o espelho no servidor do Fragmento de Boss (03/11/2026, moeda nova do save, ainda sem uso; +1 por BOSS vencido no Elemental Fusion). **Exports:** `BOSS_SHARDS_MAX` (1 000 000) · `sanitizeBossShards(raw)` (inteiro 0..1 000 000, lixo = `undefined`). **Chamado por:** `save.js` (POST: só a FORMA; ausente/lixo apaga o campo; nunca recusa o save). **Régua:** `functions/api/bossShards.parity.test.js` (paridade com `src/utils/bossShards.ts`).

### Sincronização 09/11/2026 (delta `5229b1be..62f204e1b`) — o que mudou nas rotas e módulos já descritos
- **`save.js`.** Campos novos só com higiene de FORMA (nunca recusam o save): `journeyCredited` (§247, `{day, ids, older?}`, ids únicos ≤ 60 caracteres, até 80 por dia), `mailClaimed` (§241, até 100 ids ≤ 80), `bossShards`, `widgetFrame` (fora de `COUNTER_RING` vira `null`), `arenaLadder` (só cresce, `enforceArenaLadder`). Três campos têm trava de verdade: `widgetFramesOwned` (a posse vem do servidor, `_widgetFrames.js` — o que o cliente manda a mais é descartado), `dungeonKeyDay` (um dia NOVO só entra se o razão `fjd:<saveId>:<dia>` do servidor tem `done ≥ 1`; fecha a brecha do §239) e `elementoJornada` (sorte e estágios já gravados não mudam — `enforceImmutableElementoJornada`). Outros campos novos do cliente (`formasAlt`, `formaAltEquipada`, `formaSnapshots`, `dungeonPotions`, `funSession`, `restaurant`, `evoStatFloor`, …) trafegam no blob sem sanitizador próprio no servidor (ver [07 §2.12-G](../07-DADOS-E-SAVE.md)).
- **`_dayCounters.js`.** Novos `ARENA_LADDER_MAX` (999), `sanitizeArenaLadder` e `enforceArenaLadder(incoming, stored)` (= `max` dos dois: a escada da Arena só sobe; sem valor econômico). `riftStartLayer(record)` agora usa `RETURN_EVERY` = 2 (espelho de `DUNGEON_RETURN_EVERY` de `src/utils/dungeonIdle.ts`, REGISTRO §31, emenda de 09/11/2026; era o marco de 5): a camada em que o Rift do mês recomeça vem do recorde arredondado para baixo ao múltiplo de 2 mais 1.
- **`_combate.js`.** `combatantAt(level, weights, bonus, floor)` ganhou o 4º parâmetro (o piso do «Evoluir nunca reduz», §229: vale só no estágio certo e entra ANTES do bônus de PvP); novos `statMaxOfStage(s)` e `sanitizeStatFloor(v)` (espelhos de `combate/level.ts`; lixo = `undefined`, cada valor limitado ao teto legítimo do estágio anterior). O teto de level do duelo desliga o piso.
- **`_rankedPick.js`.** `RANKED_WINDOW` caiu de 6 para 4; `pickRankedOpponents(pool, me, rng, n, window)` agora aceita `me` como número (legado: compara `lifetime`) ou `{ score, lifetime }` (compara os pontos da SEASON — a posição que a tela mostra —, `lifetime` só desempata).
- **`_feira.js`.** A trilha da Feira trocou a Colcha pelo Selo Faltante NO MESMO ÍNDICE: `TRAIL_GAMES` = `picross, zip, selo, troca, eco`; `TRAIL_GAMES_ACEITOS` (os cinco mais `patches`, aceito só para a trilha já aberta não quebrar); `TRAIL_SELO_LEVEL` (3); `TRAIL_MIN_MS.selo` (6000); `gerarSelo(level, rng)` (espelho de `src/utils/mente/selo.ts`; o servidor guarda só a semente e regera).
- **`_dailyMissions.js`.** Entrou `selo` entre os jogos (`d-selo`) e `seloSolved` entre os contadores.
- **`_aiGuard.js`.** `VALID_FORM_ID` passa a aceitar o sufixo `@<elemento>` (`[a-z_]{2,24}`) nas formas `ultra` e `champion|ultimate|mega-<caminho>`: é a chave da FORMA ALTERNATIVA (05/11/2026, `src/utils/formasAlternativas.ts`); `bb` e `rookie` não têm variante.
- **`_billing.js` / `_entitlements.js` / `billing.js`.** Molduras do widget V-Pet: um produto PERMANENTE `moldura_<elemento>` por base de `COUNTER_RING` (`grantTier: null`, `grantCredits: 0`, `consumable: false`, `grantFrame`). `applyVerifiedPurchase` empurra o elemento em `ent.frames` (só quando há alguma; contas sem moldura mantêm o formato de sempre); `auditRefunds` tira a moldura do pedido reembolsado, a menos que outra compra viva do MESMO elemento a mantenha. Cosmético. Régua: `_billing.moldura.test.js` (o catálogo do servidor) e `src/utils/widgetFrames.test.ts` (os 20 ids contra `COUNTER_RING` e o `_billing.js`).
- **`_frames.js`.** `'basico'` entrou no catálogo de molduras de AVATAR (ao lado de `rank-*`; não confundir com as do widget).
- **`_rankings.js`.** `RANKED_GAMES` ganhou `soul-barrage-2` (modo Avançado da Chuva de Almas).
- **`_essences.js` / `_elementDex.js` / `_elementoBase.js` / `_essenceShop.js` / `_duel.js`.** O catálogo cresceu: `ESSENCE_MAX_KEYS` 290 (29/11/2026; era 271) e `ELEMENT_DEX_MAX` 270 em 09/11/2026 (274 em 09/12/2026; era 261; +6 do lote 4 e +3 promovidos, 05/11/2026); `_elementoBase.js` e `_duel.js` conhecem os curados novos como 1º componente da receita (emenda ao §232); `_essenceShop.js` ganhou a tabela dos curados (08/11/2026, 3–4 bases cada, preço 3 = o teto; a paridade com `ELEMENTOS_CURADOS` reprova divergência).
- **`_mercMission.js`.** Novo `MERC_TAREFA_ORDEM` (mapa id da tarefa → Ordem, espelho de `src/data/mercTarefas.ts`): a tarefa de UM dia pendente cuja `activityId` não está no mapa, ou é de outra Ordem, é descartada; a já cumprida fica (foi paga). Paridade: `mercMission.parity.test.js`.
- **`_simulados.js` / `_simulados.data.js`.** Os usuários simulados passaram de 50 para **170** (120 novos, semente `soulmon-sim120-v1`), com faixa FIXA por skill (`FAIXA_P`: A 100 %, B 70 %, C 33 %), âncora de evolução por perfil (`SIM_ANCORA_DIA`), `GAUGE_SIM`/`progressoDoDia` (a régua é o gauge real, `FORM_REQUIREMENTS`; o simulado nunca cai de estágio), (desde 10/12/2026 a evolução está congelada, §SIM-CONGELADO) e placares com parte fixa de simulados por jogo (`PLACAR_SIMS_MAX` = 15; o Torneio `rank:` mantém todos).
- **`_chatKnowledge.data.js`.** Só o `KNOWLEDGE_HASH` mudou (conteúdo regenerado; o hash prende o texto ao teste).
- **`community.js` / `account.js`.** A faixa de evoluções (`GET evoFeed`, `_evoFeed.js`); amizade por convite (`friends` ENVIA convite, `friendAccept`, `friendsState`, `friendsSeen`, `friendsMigrate`, `gift` — até 20 amigos, §243); backfill manual do índice de apelidos (`POST` com `SEASON_ADMIN_KEY`, idempotente, cursor até `done: true`); `account.js` exporta e apaga também a jornada do foco (registro ativo e razões de 3 dias), a faixa de evoluções (3c) e os dados de amizade.
- **`generate-sprite.js`.** `HF_API` e `HF_ROUTES` (`alpha` → `/marketing-studio/image`, `flare` → `/marketing-studio/image/flare`) passaram a `export` (testes). ⚠️ A arte de DESIGN nova (cenários, NPCs, molduras, decorações) deixou de ser gerada no Higgsfield por decisão do dono (09/11/2026): o caminho é o app ChatGPT desktop (`docs/ASSETS-A-GERAR.md` diz «pedir pelo ChatGPT desktop»; o veto ao Higgsfield não está escrito nesse arquivo, só no briefing da rodada). Isso é a produção de assets; a rota do sprite do jogador continua como descrita, atrás de `SPRITE_DISABLED`.
- **`public/sw.js`.** `CACHE_VERSION` andou (número não repetido aqui). Novo cache SEM versão no nome, `soulmon-assets-v1` (`ASSET_CACHE`, teto `ASSET_CACHE_MAX` = 6000 entradas, as mais antigas saem no `activate`): os arquivos de `/assets/` têm hash de conteúdo no nome (imutáveis) e passam a morar nele, então o bump de `CACHE_VERSION` não os apaga mais; `migrarParaAcervo` os move dos caches `soulmon-static-*` antes da limpeza e `podarAcervo` aplica o teto. Trocar o NOME do cache é o único jeito de esvaziá-lo. Régua: `src/deploy/swCache.contract.test.ts`.
- **`wrangler.jsonc`.** Binding `ratelimits`: `FEEDBACK_RL` (`namespace_id` 1001, 5 por 60 s) usado por `feedback.js`.

### `functions/api/_glitchtama.js` (10/11/2026 — REGISTRO §276)

`enforceGlitchtamaUsadoEm(incoming, stored, nowMs)` e `sanitizeGlitchtamaUsadoEm`, ligados no POST de `save.js`: o instante do último uso do 🌀 é monotônico (voltar o timestamp ou apagar o save local não reabre o uso semanal) e mais de 1 dia à frente do servidor é recusado. Janela de 7 dias travada contra `src/utils/glitchtamaBuff.ts` em `glitchtama.parity.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `GLITCHTAMA_JANELA_MS` (const) — 7 dias: janela do buff e cooldown do Glitchtama a partir de `glitchtamaUsadoEm` (timestamp monotônico; futuro > 1 dia do relógio do servidor é recusado).

### `functions/api/_funTickets.js` (09/11/2026 — REGISTRO §270)

`enforceFunTickets(incoming, stored, nowMs)` e `sanitizeFunTickets`, ligados no POST de `save.js`: gasto só desce, lote novo só com posse viva ≤2 e um por gravação, `at` dentro de ±1 dia do servidor, posse ≤5, lote com 24 h sai. Paridade com `src/utils/funTickets.ts` em `funTickets.parity.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `FUN_TICKET_BATCH` (const) — 3: tickets por lote.
- `FUN_TICKET_MAX` (const) — 5: posse viva máxima.
- `FUN_TICKET_BUY_AT_MOST` (const) — `FUN_TICKET_MAX` − `FUN_TICKET_BATCH` (2): só compra com posse ≤ 2.
- `FUN_TICKET_TTL_MS` (const) — 24 h: validade do lote.
- `FUN_TICKET_MAX_BATCHES` (const) — 4: lotes guardados.

### `functions/api/_usageRegistry.js` (09/11/2026 — docs/PLANO-METRICAS.md)

Registros de nomes (telas, features, minigames) e faixas de tempo usados por `applyAggregate` em `metrics.js` para os eventos `time_spent`, `minigame_*`, `task_*`, `day_close` e `session_end`. Espelho de `src/utils/usageTime.ts` (paridade em `usageTime.test.ts`); só se acrescenta no fim.

**Exports adicionais (cobertura 09/12/2026):**
- `TIME_KINDS` (const) — tipos de item de tempo de uso: screen, feature, minigame.
- `TIME_SCREENS` (const) — telas medidas (home, map, `area:*`, `page:settings`, `page:oracle`).
- `TIME_FEATURES` (const) — features medidas (`mercado.*`, `forja.*`, `jogos.*`, `arena.*`, …).
- `TIME_MINIGAMES` (const) — masmorra, dino, ppt, match3, barrage, eco, zip, selo, respiracao, bolhas-calmas, chama.
- `TIME_REGISTRY` (const) — `[TIME_SCREENS, TIME_FEATURES, TIME_MINIGAMES]`, indexado por kind; só se acrescenta no fim (o índice gravado não muda de sentido).
- `TIME_BAND_EDGES` (const) — limites das 12 faixas de segundos (5,10,20,30,60,120,180,300,600,1200,2400).
- `TIME_BAND_MID` (const) — ponto médio de cada faixa, para estimar a soma de segundos.

### `functions/api/_feiraLoja.js`
**Dono de:** a FEIRA DE VERDADE (`PLANO-FEIRA-CHEFE.md` §12, REGISTRO §279): oferta rara na volta da Missão, sorteada e GRAVADA pelo servidor por (conta, dia); vendedores em `FEIRA_LOJA_VENDEDORES`.
**Exports:** `FEIRA_LOJA_PCT` (8), `FEIRA_LOJA_CATALOGO`, `FEIRA_LOJA_VENDEDORES`, `haFeiraDeVerdade`, `sortearFeiraLoja`, `abrirFeiraLoja`, `feiraLojaDoDia`, `validarCompraFeiraLoja`, `marcarCompraFeiraLoja`, `feiraHexOnServer`, `diaDoJogadorValido`, `precoComDesconto`, `descontoDoItem`, `possuidosDoSave`.
**Chamado por:** `guild.js` (`guildFeiraLoja*`, `guildRaidHit.feiraLoja`), `save.js` (`action=hexFair`).

**Exports adicionais (cobertura 09/12/2026):**
- `FEIRA_LOJA_PCT_BUFF` (const) — 4 pontos somados à chance da Feira pelo buff do clã (8% → 12%).
- `DESCONTO_MIN`, `DESCONTO_MAX` (const) — desconto da oferta: 10% a 50%.
- `ITENS_MIN`, `ITENS_MAX` (const) — itens por oferta: 4 a 6.
- `FEIRA_LOJA_TTL` (const) — 3 dias (segundos) de vida da oferta no KV.
- `feiraLojaKey`, `feiraLojaCompraKey` (function) — chaves KV `feiraLoja:<save>:<dia>` e `feiraLojaCompra:<save>:<dia>`.
- `PRECO_MATERIAL`, `PRECO_POCAO` (const) — preços base por categoria: 15 e 60 Bits (decisão do dono, 10/11/2026).
- `HONRA_EM_BITS` (const) — 10: 1 Honra = 10 Bits para equipamentos de Honra.
- `FEIRA_LOJA_MATERIAIS` (const) — ids de material do jogo (espelho de `MATERIAL_IDS`).
- `FEIRA_LOJA_PRATOS` (const) — pratos prontos [id, Bits do Restaurante, efeito de combate?] (espelho de `DISHES`).
- `FEIRA_LOJA_HONRA` (const) — equipamentos de Honra [id, tipo, preço em Honra, ambiente] (espelho de `TOURNAMENT_ITEMS`).
- `lerSave` (function) — lê e parseia o save do KV; `null` se ausente, inválido ou erro.
- `comprados` (function) — ids já comprados hoje na Feira (lista de strings).

### `functions/api/_bitsPacks.js` (14/11/2026, §373)

**Dono de:** os PACOTES DE BITS pagos em Créditos (`BITS_PACKS`, `BITS_PACK_DAILY_CAP` = 1.000/dia do jogador, §386; sem âncora de fuso, UTC) e `buyBitsPack(env, saveId, pack, opId, { admin })`, chamado por `POST /api/entitlements?action=buy-bits { id, pack, opId }` (`entitlements.js`). Decide os Bits do pacote (ignora números do cliente), confere o teto (`ent.bitsBuy = { day, bits }`), debita e marca o pedido (`ent.bitsBuyOps`, últimos 20) numa escrita só do `ent:`; idempotente por `opId` (`replay: true`); trava D1 `entlock:<saveId>` em `order_claims` (a mesma de todo escritor de `ent:`, §381; era `bitslock:`) contra trocas simultâneas (`409 busy`); o `release` só apaga a PRÓPRIA posse (`claimed_at`/`expires_at`, Antislop P6, §378: worker lento não solta a trava do seguinte). Recusas: `bad-op`/`unknown-pack` 400, `insufficient` 402, `daily-cap` 409 (com `leftToday`). O GET de `entitlements.js` devolve `bitsPackLeft` só quando a conta já trocou hoje. `spend` com `reason:'exchange-bits'` (cliente antigo) responde 410 `exchange-moved` sem debitar. **Régua:** `bitsPacks.test.js`, `bitsPacks.trava.antislop.test.js`, `bitsPacks.parity.test.js` (paridade com `src/utils/currencies.ts`).

**Exports adicionais (cobertura 09/12/2026):**
- `OPS_MAX` (const) — 20: pedidos atendidos guardados para idempotência (15 compras cabem em 24 h; travado em teste).
- `isoDayUtc` (function) — dia UTC YYYY-MM-DD de um instante.
- `bitsPackById` (function) — acha o pacote em `BITS_PACKS` pelo id.
- `BITS_TZ_LOCK_MS` (const) — 24 h: prazo em que a âncora de fuso da conta não troca (igual ao `SPAR_TZ_LOCK_MS` do Treino).
- `ancoraDaCompra` (function) — âncora de dia que vale para uma compra e se deve ser gravada: sem âncora usa a do pedido (ou prende UTC); sem fuso no pedido usa a gravada; fuso novo só troca após o lock.
- `ancoraDeLeitura` (function) — âncora para LER sem gravar: a gravada, senão a do pedido validada, senão UTC.
- `bitsDayResetAt` (function) — instante exato (ms) do dia seguinte do jogador, quando o teto reabre (busca binária ≤ 27 h).
- `bitsBoughtToday` (function) — Bits comprados no dia do jogador; registro antigo (só `day` UTC) compara por texto.
- `bitsPackLeftToday` (function) — `BITS_PACK_DAILY_CAP` menos o já comprado hoje, mínimo 0.

### `functions/api/_bitsOrcamento.js` (15/11/2026, §387 emenda)

> ⚠️ **29/12/2026:** `BITS_ORCAMENTO_MODO` é `'cortar'` desde 22/12/2026 (`a0447893a`); o "modo observação" abaixo é texto histórico. Ver «Sincronização 29/12/2026».

**Dono de:** o ORÇAMENTO DE CRESCIMENTO DE BITS do save, em MODO OBSERVAÇÃO (`BITS_ORCAMENTO_MODO = 'observar'`: mede e registra, nunca altera o save; `'cortar'` previsto sem código). Token bucket no METADATA da chave do save (`ob` folga, `ot` instante, `g` saldo gravado): `BITS_ORCAMENTO_POR_DIA` = 1.500, `BITS_ORCAMENTO_DIAS` = 15 (`BITS_ORCAMENTO_TETO` = 22.500); conta sem estado começa cheia; queda nunca conta. **Exports:** `avaliarOrcamentoDeBits` (puro: `{ dentro, excedente, orcamentoNovo }`), `medirOrcamentoDeBits` (lê créditos do servidor — `ent.bitsBuy`, cartas resgatadas por `bitsResgatadosDesde` de `_mensageiro.js`, presentes de `gnote:` — e o admin só quando já há excedente), `registrarObservacao` (KV `bitsobs:<dia do jogador>:<8 do saveId>`, TTL `BITS_OBS_TTL_S` = 45 dias, uma por conta por dia com o maior excedente; o registro vai também no metadata da chave), `lerOrcamento`, `saldoGravado`, `metaDoOrcamentoGravada`, `metaDoSaldo`. **Chamado por:** `save.js` (POST, antes do `put`; falha da medida ou do registro = `console.warn`, o save segue; `hexForge`/`hexRename`/`hexFair` e a renovação do GET preservam `ob`/`ot`/`g`). **Ler os registros:** `npx wrangler kv key list --binding SOULMON_SAVES --remote --prefix "bitsobs:"`. **Régua:** `functions/api/_bitsOrcamento.test.js`, `functions/api/save.bitsOrcamento.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `CREDITO_FOLGA_MS` (const) — 1 dia: início da janela de créditos do servidor fica 1 dia antes da última folga gravada.
- `BITS_OBS_PREFIXO` (const) — `bitsobs:`, prefixo dos registros de observação (TTL 45 dias, `BITS_OBS_TTL_S`).
- `creditosDoServidorDesde(env, saveId, desdeMs)` (function) — soma o que o servidor creditou à conta desde `desdeMs` (cartas `mail:`, presentes `gnote:` etc.); falha de leitura propaga.

### `functions/api/_hexRename.js` (11/11/2026, §287)

**Dono de:** `renameOnServer` e `HEX_RENAME_COST` (200). Ação `POST /api/save?id=&action=hexRename { kind: 'pet'|'especial', nome, baseRevision? }` (`save.js`): valida o nome (`nomeEspecialValido` + `sanitizarNomeDeGuilda`), debita Bits ganhos e grava `soulmonMeta.petName` ou `especialNome`/`especialNomeAt` numa escrita (revisão +1); 400 nome recusado, 402 saldo, 409 revisão. Régua: `save.hexRename.test.js`, `hexsmithRename.parity.test.js`. `ESPECIAL_NOME_COOLDOWN_MS` = 0 (o limite é o preço).

**Exports adicionais (cobertura 09/12/2026):**
- `HEX_RENAME_KINDS` (const) — tipos renomeáveis: `pet`, `especial`.
- `HEX_PET_RENAME_DIAMONDS` (const) — 30 Diamantes por troca do nome do Soulmon da 2ª em diante (1ª grátis; restaurar é grátis); debitado por `save.js`.

### `functions/api/_companheiroInvocado.js` (16/11/2026, REGISTRO §449/§460)

**Dono de:** o ESPELHO no servidor de `src/utils/companheiroInvocado.ts`: quem invoca é decidido pelo SAVE que o servidor lê (cache `soulmonEvocacao` + sorteio `soulmonCompanheiro`) ou pela tabela dos simulados, nunca pelo cliente. **Exports:** `COMPANHEIRO_INVOCADO` (flag igual à do app), `CRIATURAS_COMPANHEIRO` (as 32), `simuladoEvocador(elemento, linha)`, `companheiroDoLado(state, saveId?, ligado?)` → `{ invoca: true, companheiro? }` ou `null` (flag desligada = `null` e nenhum campo novo na ficha). **Regra da Coroa:** `_hexsmith.js › hexCrownEquipped(state.hexsmith)` (save já saneado) ⇒ `null`: Coroa equipada, o companheiro descansa; desequipar volta. Chamado por `_duelLoad.js` (duelo, treino, torneio). **Régua:** `companheiroInvocado.parity.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `ARQUETIPOS_EVOCACAO` (const) — ids dos arquétipos de evocação (invocador, senhor_das_feras, xama_totemico, necromante, demonologista, verdejante, senhor_dos_mortos_vis, bokor, ...).
- `NOMES_ARQUETIPO_EVOCACAO` (const) — nome PT/EN normalizado → id do arquétipo (espelho do cliente).
- `tituloEEvocador` (function) — o título de classe do estágio é de arquétipo de evocação? `origem:'generico'` não; com `id` confere a lista, senão compara o nome normalizado.
### `functions/api/_combateAux.js` (16/11/2026)
**Dono de:** os auxiliares do espelho de combate extraídos de `_combate.js` para ele ficar abaixo de 500 linhas: `SPECIAL_BUDGET_HITS`, escudo (`SHIELD_ABSORB`, `shieldAbsorbPoints`), torcida (`CHEER`, `cheerEvents`, `cleanCheerScale`, `cleanStartEnergy`, `cleanDotResist`) e companheiro (`COMPANHEIRO_*`, `especialInvoca`, `planoInvocacao`). `_combate.js` os reexporta: nada muda para quem importa. Paridade travada por `combate.parity.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `SHIELD_DIRECT_SPECIAL_ABSORB`, `SHIELD_DOT_TICK_ABSORB` (const) — absorção do escudo por especial direto e por tick de DoT: 0,5 cada.
- `SHIELD_ABSORB` (const) — {basic:1, direct:0,5, tick:0,5}, congelado.
- `CHEER_SCALE_MAX` (const) — 1,15: teto da escala de torcida.
- `START_ENERGY_MAX` (const) — 9: teto de energia inicial.
- `DOT_RESIST_MAX` (const) — 0,18: teto de resistência a DoT.
- `COMPANHEIRO_TURNOS` (const) — 3 turnos do companheiro invocado.
- `COMPANHEIRO_EFEITO_FATOR` (const) — 0,8: fator do efeito do especial no companheiro.
- `COMPANHEIRO_ATAQUE_FATOR` (const) — 0,25: fator do ataque do companheiro.

### `functions/api/_duelInvites.js` (16/11/2026, REGISTRO §458)
**Dono de:** o convite de Duelo no servidor: `sanitizeDuelInvites` e `enforceDuelInvites` (o gasto só desce; recarga só pela troca com intervalo mínimo `DUEL_INVITE_MIN_GAP_MS`), com `DUEL_INVITE_MAX` e `DUEL_INVITE_INITIAL`. Espelho de `src/utils/duelInvites.ts`; paridade em `duelInvites.parity.test.js`.

### `functions/api/_cartasGlobais.js` (11/11/2026, REGISTRO §288)
**Dono de:** as CARTAS GLOBAIS — anúncio do app entregue pela caixa do Papus a toda conta, sem push e sem dado pessoal. O conteúdo é versionado no próprio arquivo (revisado em PR); cada carta tem `id` estável, `ativa` (`false` = pronta e não publicada) e janela `desde`/`ate` em UTC.
**Exports:**
- `CARTAS_GLOBAIS` — a lista; hoje `widget-area-de-trabalho-2026-11` (NPC `mensageiro`, `tutorial: 'widget'`) e `hexsmith-nomes-2026-11` (NPC `hexsmith`, troca de nome por 200 Bits), ambas `ativa: true` de 11/11/2026 a 11/01/2027, com título e corpo PT/EN.
- `cartasGlobaisAtivas(now = Date.now())` — filtra `ativa === true` e `desde <= now < ate`; devolve cada `carta` com `mid = global:<id>` e `kind = 'global'`.
**Entrega:** `_mensageiro.js` (`readMail`) a chama na leitura da caixa e põe a carta uma vez na fila `mail:<saveId>`; o `mid` entra em `done` quando a carta é apagada ou expira. Retirar = deixar `ate` no passado (quem já recebeu a mantém até expirar).
**Chamado por:** `_mensageiro.js`. **Régua:** `functions/api/cartas.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `PRAZO_PRESENTE_MS` (const) — 7 dias; prazo de resgate da carta de presente.
- `presenteDe(mid)` (function) — campanha global ativa com Créditos desta carta (`global:<id>`), ou `null`.
- `campanhaBetaDe(mid)` (function) — campanha ativa de beta tester desta carta, ou `null`.

### `functions/api/_betaTester.js` (29/11/2026, carta de pré-lançamento)
**Dono de:** os ids dos cosméticos de beta tester (skin de widget `beta_tester`, moldura `beta-tester-moldura`) e a elegibilidade: conta usada antes de 01/12/2026 00:00 BRT, provada só por dado gravado pelo servidor (metadata `f`/`t` do save, `createdAt`/`lastLoginAt` do perfil) ou pela própria leitura autenticada antes do corte.
**Exports:** `CORTE_DA_CONTA` · `BETA_WIDGET_FRAME` · `BETA_AVATAR_FRAME` · `contaDoBeta` · `garantirVitalicio` (acesso vitalício `tier: 'paid'` no login, sem Créditos; só a exclusão da conta tira).
**Chamado por:** `_mensageiro.js`, `save.js`, `community.js`, `entitlements.js`. **Régua:** `functions/api/cartas.betaTester.test.js`, `functions/api/betaVitalicio.test.js`.

### Sincronização 16/11/2026 (delta `b0c1e59c..6b7773143`)
- **Mortos:** `functions/api/_lojaCla.js` (apagado em `e91c1f8bd`; entrada histórica acima) e `functions/gm/*` (falso positivo do glob, ver a entrada `functions/gm/*`).
- **Novos com entrada própria acima:** `_appVersion`, `_bitsOrcamento`, `_bitsPacks`, `_buffsCla`, `_cartasGlobais`, `_categories`, `_chromaHue`, `_combateAux`, `_companheiroInvocado`, `_conviteLimite`, `_duelInvites`, `_encontro`, `_feiraLoja`, `_foeFamilies`, `_funTickets`, `_glitchtama`, `_guildaNome`, `_hexRename`, `_libraryMemory`, `_missionEvents`, `_oponenteEstagio`, `_rankAdmin`, `_reviewTeam`, `_seasonHist`, `_spriteReview`, `_treino`, `_usageRegistry`, `app-config.js`, `gm-reviews.js`, `review-soulmon.js` e `functions/gm/reviews.js`.
- **`.d.ts` (tipos dos espelhos):** `_categories.d.ts` (novo) declara `CATEGORIES`, `LEGACY_CATEGORY_MAP`, `normalizeCategory`; `_chromaHue.d.ts` (novo) declara `ChromaKeyName`, `KEY_HUE`, `KEY_ORDER`, `SAFE_DISTANCE`, `GREEN_KEEP_DISTANCE`, `COLOR_HUES`, `coresDoTexto`, `hueDist`, `distanciaMinimaDaChave`, `escolherChaveDeMatiz`, `semChaveSegura`. `_combate.d.ts` ganhou as famílias `defBuff`/`atkDebuff`/`spdDebuff`, `SpecialEffect` (`hot`/`slow`/`silence`), `EffectTune`, `Special.effect`/`tune`, `FightSide.invoca`, `DOT_TICKS`, `SHIELD_DIRECT_SPECIAL_ABSORB`/`SHIELD_DOT_TICK_ABSORB`/`SHIELD_ABSORB`/`shieldAbsorbPoints`, `CROWN_ONLY_FAMILIES`, `ALL_SPECIAL_FAMILIES`, `EFFECT_TUNE_PVP`, `FAMILY_TUNE`, `EFFECT_FAMILY`, `specialOf(family, effect?)`, `COMPANHEIRO_TURNOS`/`COMPANHEIRO_EFEITO_FATOR`/`COMPANHEIRO_ATAQUE_FATOR`, `especialInvoca`, `planoInvocacao`. `_duel.d.ts`: `DuelResult.fx` ganhou `orig` (família/elementos sem Coroa/Amuleto/Garra) e `golpe` (ataque das Luvas), só visuais (§332).
- **`admin.testkit.js`:** `envWith` passou a injetar `OPEN_TEST_OFF: '1'` — desliga o "teste aberto" de `_betaAccess.js` (`openTestActive`) para que os testes de admin não herdem a janela aberta.
- **`_chatActions.js` / `_chatKnowledge.data.js`:** sem export novo; a base de conhecimento é regerada por `npm run gen:chat-kb` (gate de 16/11/2026), não editar à mão.

## Sincronização 17/11/2026 (`6b7773143..65ba36dc7`)

`_companheiroInvocado.js`: novos `ARQUETIPOS_EVOCACAO`, `NOMES_ARQUETIPO_EVOCACAO` e `tituloEEvocador(t)`; o gatilho aceita o título de classe em `state.soulmonClassTitles[estágio]` quando falta o cache `soulmonEvocacao` (REGISTRO §468; paridade em `companheiroInvocado.parity.test.js`). `_chatKnowledge.data.js` regenerado (`KNOWLEDGE_HASH`).

### `functions/api/_areaIntros.js` (29/11/2026)
Forma segura de `areaIntrosSeen` no `save.js`: só os 7 ids de área, sem repetir. Espelho de `src/utils/areaIntro.ts` (paridade em `save.areaIntros.test.js`).

**Exports adicionais (cobertura 09/12/2026):**
- `AREA_IDS` (const) — mercado, jogos, arena, exploracao, forja, laboratorio, hall.
- `sanitizeAreaIntrosSeen(raw)` (function) — filtra a lista de áreas já introduzidas para ids de `AREA_IDS`.

### `functions/api/_coachSeen.js` (25/11/2026)

**Dono de:** a forma segura do `coachSeen` do save (tutoriais de apontar já vistos): chaves `[a-z0-9:_-]{1,60}` sem repetir, teto 50. Chamado por `save.js`. **Régua:** `functions/api/save.coachSeen.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `COACH_SEEN_MAX` (const) — 50 entradas. `sanitizeCoachSeen(raw)` (function) — espelho de `sanitizeCoachSeen` do app: lista de chaves `[a-z0-9:_-]{1,60}` sem repetição, até 50.

### `functions/api/_earlyAccess.js`

**Dono de:** a regra autoritativa dos prêmios do early access: conta dias (Brasília) no POST do save, concede, descarta posse forjada.
**Chamado por:** `save.js`, `_widgetFrames.js`. **Régua:** `functions/api/earlyAccess.test.js`, `functions/api/save.earlyAccess.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `EA_INICIO_MS`, `EA_FIM_MS` (const) — janela do Early Access: 01/12/2026 03:00 UTC a 01/01/2027 03:00 UTC (dezembro em Brasília).
- `EA_ATRASO_DIAS` (const) — 3; atraso máximo aceito para dia novo sincronizado depois.
- `EA_MARCOS` (const) — prêmios por dias ativos: 3 `ea-fundo`, 7 `ea-moldura`, 14 `ea_dezembro` (widgetFramesOwned), 21 `furn-ea-farol`.
- `EA_PREMIOS` (const) — ids dos prêmios (`EA_MARCOS.map(premio)`).
- `diaBrasilia(ms)` (const) — dia ISO em Brasília (UTC−3).
- `enforceEarlyAccess(state, gravado, agora)` (function) — muta o `state` a gravar: soma dias ativos válidos aos gravados, ignora `eaDias`/`eaPremios` do cliente, concede/retira prêmios e devolve `info` (`null` antes do evento sem nada gravado).

### `functions/api/_natal.js`

**Dono de:** a regra autoritativa do evento de Natal (15/12/2026 a 05/01/2027, Brasília, relógio do servidor): janela, 4 prêmios, descarte de posse forjada no POST do save. Roda depois de `enforceEarlyAccess` (une `eaDias` a `natalDias`). Presentes vêm do contador `natal` em `gsent:<saveId>` (`_amigos.js` › `marcarPresenteDeHoje`/`presentesDeNatal`).
**Chamado por:** `save.js`, `community.js` (`natalAtivo` na ação `gift`). **Régua:** `functions/api/natal.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `natalConcede(dayKey)` (const) — dia em que o save ainda concede o que foi cumprido no evento (janela + 7 dias, até 12/01/2027).
- `diasJogadosEmDezembro(dias)` (const) — nº de dias distintos de dezembro na lista.
- `fundoNatalLiberado(dias)` (const) — `true` com ≥10 dias jogados em dezembro.
- `NATAL_MARCOS` (const) — marcos do evento: `natal-fundo` (10 dias), `natal-moldura` (19–25/12), `furn-natal-caixa` (10 presentes), `furn-natal-caixas` (25), `furn-natal-guirlanda` (3 convidados), `furn-natal-arvore` e `furn-natal-pisca` (assinante), `natal-fundo-neve` (assinante/árvore + fundo).
- `assinaturaNoNatal(env, saveId, gravado, state, agora, betaFull)` (async function) — vê a assinatura para o Natal premium: `{membro, estornado}` (`membro` concede, `estornado` retira).
- `natalEstornado(ent)` (function) — `true` se um período estornado cruza o evento e nenhuma assinatura sem estorno o cobre.
- `NATAL_PREMIOS` (const) — ids dos prêmios (`NATAL_MARCOS.map(premio)`).
- `enforceNatal(state, gravado, agora, contados, flags, convidadosContados)` (function) — aplica a regra do Natal ao `state` a gravar (muta): concede/retira prêmios por marco; devolve `info` (ou `null` fora da janela sem prêmio).

### `functions/api/_natalConvite.js`

**Convite de amigo do Natal (§P3-NATAL-CONVITE, 02/12/2026).** Dono único do convite: `codigoDe` (8 caracteres sem 0/O/1/I/L, derivado do save), `convitePainel` (meu código e andamento; grava o índice `nconv:code:<código>`), `usarConvite` (o convidado usa o código, 1 vez por conta, só na janela; recusa a si mesmo, ciclo A↔B, simulado, admin, mesmo IP do convidador e convidador com 6 abertos), `avaliarConvidado` (chamada a cada POST de save do convidado: com 3 dias de `eaDias` desde o uso paga a carta de 100 Bits e 2 Faíscas, mid `natal-convite:<hash>`, e conta 1 válido ao convidador; convidado na mesma rede de outro válido não conta), `convidadosDeNatal` (lido no save de quem convida; 3 = `furn-natal-guirlanda` em `_natal.js`) e `apagarConviteDe` (exclusão de conta). Registros por hash do save: `nconv:in:<hash>`, `nconv:out:<hash>` (120 dias). Rotas em `community.js`: `natalConvite` (GET) e `natalConviteUsar` (POST). A carta usa o campo novo `sparks` (até 5) de `_mensageiro.js`. Régua: `natalConvite.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `CONVITE_META` (const) — 3: meta do convite natalino.
- `CONVITE_DIAS` (const) — 3: dias de validade.
- `CONVITE_MAX_ABERTOS` (const) — 6: convites abertos por conta.
- `CONVITE_BITS` (const) — 100: Bits do prêmio.
- `CONVITE_FAISCAS` (const) — 2: Faíscas do prêmio.
- `hashDe` (function) — hash de 16 hex do save (`natal-convite:<saveId>`), chave sem o id em claro.
- `normalizarCodigo` (function) — código em maiúsculas só com A-Z0-9; vazio se não for string.

### `functions/api/_indicacao.js`

**Indicar amigos (D-72, 08/12/2026).** `codigoIndicacao`, `painelIndicacao` (código + indicados + meta 5; índice `ind:code:<código>`), `usarCodigo` (amigo ou `SOULMON`; cartas `ind-convidado:`/`ind-promo:` com `item: '🌀'`, `ind-bits:` com 100 Bits, `ind-dourado:` com `item: '🌟'` no 5º; liga a amizade por `ligarAmizade`), `ligarAmizadePendente` (chamada no POST de save) e `apagarIndicacaoDe` (exclusão; `ind:in` fica para não liberar outro código). `MAIL_ITEMS` aceita `🌀`/`🌟`; `goldenConcedidos` soma `ent.indicacaoGolden`. Rotas em `community.js`: `indicacao` (GET) e `indicacaoUsar` (POST). Régua: `indicacao.test.js`, `src/utils/indicacao.test.ts`.
**Sync 09/12/2026 (`44cb2a720`, D-102, código de criador `SOULMON-<CANAL>`):** `CRIADOR_LIMITE = 30` usos e `CRIADOR_TENTATIVAS = 10` por IP/dia (contadas antes da busca; sem IP não há código de criador) · `ehCodigoCriador(c)` (`SOULMON` + 2 a 25 caracteres) · `criarCodigosCriador(env, lista, agora)` (admin: lote, nunca sobrescreve; devolve `criados`/`existentes`/`invalidos`/`limite`) · `relatorioCriador(env)` (`{codigo, usos, limite}` por código, usos contados em `order_claims` `criador:<HMAC do e-mail>`: uma pessoa, um código). Também exportados: `INDICA_BITS = 100`, `INDICA_META = 5`, `PROMO_CODIGO = 'SOULMON'`. `usarCodigo` ganha o parâmetro `conta` (e-mail e provedor do token verificado) e devolve `{ ok, promo: false, criador: true, nome }`; o prêmio é a vaga do Rookie grátis (`freeslot:<HMAC>` com `save_id` = `CRIADOR`) fora do teto `FREE_ROOKIE_SLOTS`; quem não aproveitaria (pagante, já tem vaga/rookie) é recusado SEM gastar uso. Admin em `community.js` (`criadorCriar`, `criadorRelatorio`) e `scripts/codigos-criador.mjs` (lote a partir da planilha, relatório). Régua: `functions/api/codigoCriador.test.js`, `tests/codigosCriador.test.ts`.

### `functions/api/_survey.js`

> ⚠️ **29/12/2026:** vale a rodada 2 (`SURVEY_VERSION` = 2, `survey2:`, `ent.survey2`, toda conta com `v=2`; `7139d04af`). O parágrafo abaixo descreve a rodada 1.

**Questionário da Vesca (01/12/2026).** Dono único no servidor: `SURVEY_QUESTIONS` (listas fechadas), `sanitizeAnswers` (texto até 500), `submitSurvey` (1x por conta em `ent.survey`, sob a trava do entitlement; exige save na nuvem e elemento base; reenvio devolve o gravado), `surveyStatus`, `ackSurvey` (poção entrou no save), `surveyKey` e `exportSurveys`. Respostas em `survey:<sha256(saveId)>` (1 ano; apagadas e exportadas por `account.js`). Rotas em `entitlements.js`: `survey`, `survey-submit`, `survey-ack`, `survey-export`.

**Leitura pelo dono** (repetir com `&cursor=` enquanto vier `cursor`; `totals` é por página de 500):

```bash
curl -H "Authorization: Bearer $ENTITLEMENTS_ADMIN_KEY" "https://soulmon.mateus-sprnd.workers.dev/api/entitlements?action=survey-export"
```

**Exports adicionais (cobertura 09/12/2026):**
- `SURVEY_VERSION` (const) — 2. `SURVEY_PREFIX` (const) — `survey2:`; `SURVEY_PREFIX_V1` — `survey:` (1ª rodada, só exportação e exclusão da conta). `SURVEY_TTL_SECONDS` (const) — 1 ano de retenção. `SURVEY_TEXT_MAX` (const) — 500 caracteres do texto livre.

### `functions/api/_conquistaCreditos.js` (06/12/2026, S45)
CRÉDITOS POR CONQUISTA, a única porta que concede Créditos de graça por jogar. `claimConquistaCreditos(env, saveId, key)` lê o `defeatedElements` do SAVE GRAVADO (nunca o corpo do pedido), confere o degrau do Drive aberto (`driveDegrausAbertos`) e chama `grantConquista` (em `_entitlements.js`: sob a trava do `ent`, idempotente por chave em `ent.conquistas = [{k,n,at}]`, teto vitalício `CONQUISTA_CREDITOS_TETO` = 25, conta apagada não recebe, fora de `orderDetails`, então reembolso e Play Billing nunca a enxergam). Tabela: `drive-1` (20 simples) = 10, `drive-2` (190 duplos) = 15; `drive-3` e `drive-4` pagam cosmético (outro PR). Rota: `POST /api/entitlements?action=claim-conquista {id, key}` (admin recusado). Teste: `conquistaCreditos.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `DRIVE_DEGRAUS` (const) — degraus do Drive: 1 (`drive-1`, 10 Créditos), 2 (`drive-2`, 15), 3 e 4 (0, pagam cosmético em outro PR).

### `functions/api/_driveElements.js` (06/12/2026, S45)
Ids dos elementos do Drive por degrau (`DRIVE_BASE` 20, `DRIVE_DUPLOS` 190, `DRIVE_TRIPLOS` 44, `DRIVE_QUADRUPLOS` 19), espelho gerado de `elementDex.ts`/`elementosCurados.ts`; paridade em `driveElements.parity.test.js`.

### `functions/api/_agenda.js` (06/12/2026, Planejar o dia F1)

**Dono de:** a higienização no servidor de `GameState.agenda`, espelho de `src/utils/agendaSave.ts` (teste de paridade).

**Exports adicionais (cobertura 09/12/2026):**
- `AGENDA_MAX_ITEMS` (const) — 100 itens na agenda.
- `AGENDA_MAX_SKIPS` (const) — 200 pulos.
- `AGENDA_MAX_NAME` (const) — 80 caracteres de nome.
- `AGENDA_MAX_DONE` (const) — 200 conclusões.
- `AGENDA_CATEGORIES` (const) — espelho de `LIFE_AREAS`: sono, corpo, mente, foco, aprendizado, relacoes, casa, financas, proposito, criatividade.
- `normalizeAgenda` (function) — forma segura da agenda do dia (espelho de `normalizeAgenda` do cliente; dado sensível): descarta itens inválidos e duplicados e aplica os tetos acima.

### `functions/api/_habitValores.js`
**Dono de:** o espelho no servidor de `sanitizeValores` (`src/utils/habitRhythm.ts`, SPEC-v5 §3b). `save.js` passa `habitRhythms` por `clampHabitValores(rhythms, nowMs)`: só `valores` de cada ritmo na forma (chave `toDateString` real e não futura, inteiro 0..`VALOR_MAX`, as últimas `VALORES_MAX`); nunca recusa o save. Paridade em `habitValores.parity.test.js`.

### `functions/api/_cuidado.js` (08/12/2026, D-101)
Espelho de `sanitizeCuidado` (`src/utils/cuidado.ts`) aplicado ao campo `cuidado` em `save.js`; só a forma, nunca recusa o save. O servidor não guarda nada de cuidado. Paridade: `cuidado.parity.test.js`.

**Exports adicionais (cobertura 09/12/2026):**
- `CUIDADO_KINDS` (const) — tipos de cuidado aceitos: amigo, familia, profissional, bemhoje.

### `functions/api/_diaAtipico.js`
**Dono de:** o espelho no servidor de `src/utils/diaAtipico.ts` (SPEC-v5 §4.4). `save.js` passa `state.diaAtipico` por `clampDiaAtipico(raw, nowMs)`: só a forma e os limites; nunca recusa o save. Exports: `DIA_ATIPICO_MAX`, `DIA_ATIPICO_POR_SEMANA`, `semanaDe`, `clampDiaAtipico`.


## Sincronização 09/12/2026 (lote 4, `34c8a1b0..8922e34a`)

> Fonte: `docs-delta` (111 arquivos de `functions/api`, `functions/gm`, `workers`, `wrangler.jsonc`, `public/`). Só o que faltava ao lote 1: exports lidos no arquivo, rotas e KV lidos no diff. Onde a entrada antiga dizia outro valor, vale este (código > doc).

### Arquivos apagados
- ⚰️ `functions/api/_lojaCla.js` — apagado em `e91c1f8bd` (#779, doação diária e Buffs do clã no lugar da Loja; ver `_buffsCla.js`). A entrada histórica acima fica só como memória.
- `functions/gm/*` — o delta volta a listar o glob como apagado; **continua falso positivo**: `_gmPage.js`, `carta.js`, `falhas.js` (nova), `reviews.js`, `rift.js`, `soulmons.js` existem no HEAD.
- Exports removidos ou trocados de assinatura no período (os símbolos continuam, com outra forma; não procure a antiga): `verifyPlaySubscription` (agora `{ purchaseToken, saveId, productId, lookup, rootOwner }`), `interpretSubscription` (`{ saveId, now, expiredOwner, productHint }`), `acknowledgePlaySubscription` (`{ purchaseToken, productId, ackPending }`), `resolveSubscriptionRoot`, `marcarPresenteDeHoje(env, id, friendSave, dia, diaNatal)`, `claimMail(kv, id, mids, now, db, env)`, `listarDiretorio(env, max, legado)`, `doarBits(..., ritmo)`, `renameOnServer(..., restore)`, `freeRookie(env, saveId, generate, hash)`, `plantar(env, g, save, hoje, escolha)`, `arvoreDe(completas, ano)`, `teamEmail(..., referenceKey)`, `gmView(r, referenceKey)`, `sendFcmPush(..., appUrl)`. Saíram de vez: `SUBSCRIPTION_SKU` e `isSubscriptionActive` (o trimestral cosmético foi removido; vale `isMemberActive`), `ENV_ELEMENT` (vira `ENV_ELEMENTS`, lista por ambiente), `riftLayersKey(month, saveId)` agora grava em `riftlayers:<periodoDoRift(mês)>:<saveId>` (dezembro vira `2026-12r`), `enforceArenaLadder` não é mais importado por `save.js` (vale `enforceArenaSeason`), `onRequestPost` de `gm-reviews.js` agora decide a fila.

### Constantes que mudaram de valor
`COOP_MAX_MEMBERS` 6 (era 12; `COOP_MAX_LEGADO` 12) · `ELEMENT_DEX_MAX` 274 · `ESSENCE_MAX_KEYS` 290 · `TRAIL_PCT` 0 · `IP_LIMITS` ganhou `freeSlot: 3` (`newAccount: 3`, `sprite: 4`) · `PLANTIO_HIST_MAX` 400 (era 120) · `JOURNEY_ITEMS_DAILY_CAP` 28 e `JOURNEY_ESSENCES_DAILY_CAP` 24 (eram 16 e 8) · `HEX_SLOTS` com o 6º `especial` · `KNOWLEDGE_HASH` `dd15f18174e657b2` · `pontosDaCasa` soma também `c.bonus`.

### Módulos novos e exports acrescentados (por arquivo)
- **`_agenda.js`** — `AGENDA_MAX_ITEMS` (100), `AGENDA_MAX_SKIPS` (200), `AGENDA_MAX_NAME` (80), `AGENDA_MAX_DONE` (200), `AGENDA_CATEGORIES` (as 10 áreas de vida, espelho de `LIFE_AREAS`) e `normalizeAgenda(raw)` (forma segura de `GameState.agenda`; `save.js` chama e ainda apaga `agendaSeeded` que não seja `true`).
- **`_aiGuard.js` (bebê exclusivo, `bb`)** — `BB_TRIES_DIA` (3 tentativas/dia UTC, em `ent.bbDia`), `BB_TRIES_RAPIDAS` (9; depois disso `bbRitmoLento(ent)` cai a 1/dia), `BB_ESCOLHA_MS` (180 s até abrir a escolha do genérico com o desenho em voo), `BB_ENTREGAS_MAX` (2), `BB_EM_VOO_MS` (5 min, `ent.bbEmVoo`), `escolherBBGenerico(env, saveId, { consultar })` (sob `comTravaDoEnt`: fecha o bb na conta e concede o Golden Glitchtama na mesma escrita; repetir devolve o mesmo `dourado`; `consultar` não grava), `marcarBBFalhou` (recusa sem gerar conta como falha e abre a escolha), `fecharBB(env, saveId, entregue, gerada, aoEntregar)` (fim do pedido; devolve `false` se a conta já ficou com o genérico).
- **`_arcadePrize.js`** — `ARCADE_ITEM_ID` (`furn-arcade-cab`), `ARCADE_BG_ID` (`bg-arcade`, para quem já tem o Fliperama), `ARCADE_MONTHLY_GAMES` (`match3`, `match3-pvp`), `arcadeMark(pk, game)` (`arcade:<pk>:<game>`), `prevMonth`, `cartaDoPremio(pk, game, anexo, alt)` (a carta do Papus; alternativo de 30 de Honra), `closeArcadeMonth(env, now)` (fecha o mês anterior no máximo uma vez, 1 `get`, nunca lança; devolve `closed|already|busy|skipped`), `_resetArcadeCache` (só teste). Chamado por `rankings.js`.
- **`_areaIntros.js`** — `AREA_IDS` (7 áreas) e `sanitizeAreaIntrosSeen`. **`_coachSeen.js`** — `COACH_SEEN_MAX` (50) e `sanitizeCoachSeen`. **`_cuidado.js`** — `CUIDADO_KINDS` (`amigo`, `familia`, `profissional`, `bemhoje`).
- **`_betaFull.js`** — `BETA_MEMBER_UNTIL` (01/01/2100): o beta-full conta como membro vitalício.
- **`_billing.js` (Membership)** — `SUB_PLANS` (SKU `soulmon_member_{1m,3m,6m,12m}` → rótulo), `MEMBER_SKUS`, `resolveSubscriptionRoot` (sobe `linkedPurchaseToken` até a raiz; erro transitório aborta; `lookup(orderId)` para no 1º elo já reivindicado; no teto vale o último elo), `outOfAppOwner(sub, lookup)` (dono de recompra feita na Play Store, via `outOfAppPurchaseContext`; divergência = `null`), `interpretSubscription` (pura, sem trial), `acknowledgePlaySubscription` (ack no servidor; falha não desfaz nada). `billing.js` loga `billing.refused`; `rtdn.js` reivindica o dono pelo claim da cadeia antes do ack e ignora conta excluída (`ignored-deleted`).
- **`_entitlements.js`** — `subChains(ent)`, `isMemberActive(ent, now)`, `subscriptionRenews(ent, now)` (impede excluir conta com plano que renova), `SUB_STREAK_GAP_MS` (3 dias), `canonicalSubHash`, `claimSubscriptionAliases` (melhor esforço), `GIFT_PROVIDER` (`gift`, carta-presente em Créditos).
- **`entitlements.js` (rota)** — ações novas em `POST ?action=`: `buy-flask`, `claim-flask-gift`, `claim-member-pack`, `claim-conquista`, `buy-recovery`, `bb-generic`, `survey-submit`, `survey-ack`; `GET ?action=survey` e `survey-export` (esta só com `ENTITLEMENTS_ADMIN_KEY`, via `ownerKeyRefusal`); `buy-essence` aceita `qty` inteiro ≥ 1. `garantirVitalicio` roda no login. `spendCredits` recusa `opId` que comece por `flask-`.
- **`_memberPack.js`** — `MEMBER_PACK_PERIOD_MS` (30 dias). **`_flaskShop.js`** — `FLASK_PRICE` (60 Créditos), `FLASK_GIFT` (3), `claimFlaskGift(env, saveId, opId)` (1 por conta, gravado no `ent:`). **`_recoveryShop.js`** — `recoveryKind(kind)` (`energy|life|null`). **`_conquistaCreditos.js`** — `DRIVE_DEGRAUS` (degraus 1 e 2 do Drive pagam 10 Créditos cada degrau).
- **`_cartasGlobais.js`** — `PRAZO_PRESENTE_MS` (7 dias), `presenteDe(mid)`, `campanhaBetaDe(mid)`; `ativa: false` desliga também o resgate.
- **`_claPlantio.js`** — `PLANTIO_HIST_MAX` (400, igual ao TTL em dias) e `avisoKey(gid)` (`claPlantioAviso:<gid>`, último estágio avisado). **`_coop.js`** — `feiraCheerKey(gid, k, save)` (`feiraCheer:…`). **`_feira.js`** — `torcidaDoDia` e `torcerPeloCla` (D-49: torcida anônima, 1 vez por dia, escrita só na chave do próprio membro; ação `guildFeiraCheer` em `guild.js`, 409 no boss). **`_feiraLoja.js`** — `lerSave(env, save)`.
- **`_dayCounters.js`** — `isoHourUtc(ms)`, `sanitizeArenaSeason`, `enforceArenaSeason(incoming, stored, nowMs)` (a temporada mensal mais nova vence e leva a escada, que pode voltar a 0; na mesma temporada só cresce), `riftLayersKey` (lastro do score do Endless Rift, ver `_resetGeral.js`).
- **`_earlyAccess.js`** — `EA_INICIO_MS`/`EA_FIM_MS` (01/12/2026 a 01/01/2027, Brasília), `EA_ATRASO_DIAS` (3), `EA_PREMIOS`, `diaBrasilia(ms)`. **`_fundador.js`** — `FUNDADOR_PREMIOS` (4 ids), `FUNDADOR_DIAS_MAX`, `enforceFundador(state, gravado)` (monotônico), `grantFundadorOnServer(stored)` (concedente dev, `save.js` `action=fundadorGrant`, só o e-mail do dono).
- **`functions/api/_manias.js`** / `_manias.d.ts` — `MANIAS` (manias e gostos do Soulmon por arquétipo, pt/en) e `maniaById`. Uma lista para o cliente (`soulmonCharacter.ts`, `petVoice.ts`) e o servidor (`chat.js`): o cliente manda só o id (`calmo.3`), nunca texto livre. O id é a posição: só acrescentar no fim. A `.d.ts` não importa de `src/` (o tsc do servidor puxaria o cliente).
- **`_natal.js`** — `natalConcede`, `diasJogadosEmDezembro`, `fundoNatalLiberado` (10 dias), `NATAL_MARCOS`, `NATAL_PREMIOS`, `assinaturaNoNatal`, `natalEstornado`, `enforceNatal(state, gravado, agora, contados, { membro, estornado }, convidadosContados)`. **`_natalConvite.js`** — `CONVITE_META` (3), `CONVITE_DIAS` (3), `CONVITE_MAX_ABERTOS` (6), `CONVITE_BITS` (100), `CONVITE_FAISCAS` (2), `hashDe(saveId)` (16 hex), `normalizarCodigo`. **`_mensageiro.js`** — `MAIL_SPARKS_MAX` (5), `pendingReward` (agora conta faíscas, Créditos, item e moldura), `temItemNaCaixa(kv, id, item)`.
- **`_essenceCombos.js`** — `ESSENCE_COMBOS` (gerado do catálogo `essenceCombos`). **`_focusJourney.js`** — `JOURNEY_SESSION_ESSENCES_CAP` (8), `JOURNEY_SESSION_ITEMS_CAP` (`p25: 6`, `p50: 10`), `ESSENCE_BY_ELEMENTS`, `ENV_ELEMENTS`, `ESSENCE_SIZE_ODDS`, `ESSENCE_SECOND_CHANCE` (0,6), `essenceCombos`, `chestLoot(seed, chest, keys, env, elems, extra)`, `floorLoot(seed, k)` (piso: baú nunca vazio, 1 comida fora dos tetos), `capLoot(ledger, claimId, items, essRun)`. `focus-journey.js` devolve também o dia anterior no `GET`.
- **`_genFail.js` / `_genFail.d.ts`** — `GENFAIL_PREFIX`, `GENFAIL_TTL` (30 dias), `GENFAIL_WRITE_GAP_S` (540), `ALERT_FAILS` (3), `ALERT_WAIT_MS` (1 h), `ALERT_ACCOUNTS` (3), `PLATAFORMAS`, `mergeGenFail`, `deveAlertarConta`, `genFailView` (a `.d.ts` declara só `mergeGenFail`, `deveAlertarConta`, `genFailView`).
- **`_guerra.js`** — `coopWarReplayKey(gid)`, `replayDaGuerra(env, gid)`, `registrarGuerra(env, lados, hoje, pares)` (grava o replay e entrega a carta `guild-war`; nunca derruba a guerra); ação `guildWarReplay` em `guild.js`. **`_guerraPts.js`** — `WAR_PTS` (vitória 24, empate 12, derrota 8).
- **`_hexRename.js`** — `HEX_PET_RENAME_DIAMONDS` (30; D-95: 1ª troca do nome do Soulmon grátis, da 2ª em diante 30 Diamantes via `spendCredits`, 402 sem saldo; `restore` é grátis). **`_hexsmith.js`** — `HEX_SLOTS` com `especial`, `HEX_MAX_OWNED`.
- **`_rankAdmin.js`** — `adminSaveIdsSeguro(env)` (nunca lança; erro = conjunto vazio). **`_rankings.js`** — `RANK_FAKE_TETO`, `FAKE_BRUTO_MAX_FATOR`, `escalaFake(game, raw)` (placar de exibição do simulado sempre abaixo do teto), `MENSAL_COM_LEGADO_SEMANAL` (`match3` em `2026-11` lê também as semanas ISO), `semanasDoMes`, `periodoGravado(game, pk)`, `rkKeyFor` (agora aplica `periodoGravado`).
- **`_resetGeral.js` / `.d.ts`** — `rankVale`, `carimbarRank` (`rg: 1`), `grantsDeQuemNasce`, `periodoDoRift(pk)` (dezembro do Endless Rift recomeça em `2026-12r`); `save.js` copia o save para `prereset:<saveId>` (90 dias) antes do reset.
- **`_saveGuard.js`** — `SAVEBAK_TTL_SECONDS` (30 dias), `SAVEBAK_MAX` (5), `REGRESSAO_FRACAO_XP` (0,5), `INTENCOES_REGRESSAO` (`restore|rebirth|reset`), `saveTemProgresso`, `detectarRegressao(gravado, novo)` (`null` ou `{ motivo }`), `intencaoDeRegressao(url)`, `guardarBackupAntesDeRegressao(store, saveId, raw, agora)` (idempotente por hash, poda a 5, nunca lança). `account.js` apaga os `savebak:` do titular.
- **`_spriteReview.js`** — `revisaoAutomatica(env)` (só com `REVIEW_AUTO=1`; o padrão é a fila manual), `formaAnteriorDoSave`, `referenciaDoReport`, `MAX_INSTRUCAO` (300), `decidirReport(env, reportId, action, deps)` (`previa`, `aplicar`, `sem-problema`; `gm-reviews.js` `POST { reportId, action }`). **`_survey.js`** — `SURVEY_VERSION` (1), `SURVEY_PREFIX` (`survey:`), `SURVEY_TTL_SECONDS` (1 ano), `SURVEY_TEXT_MAX` (500). **`_velado.js`** — `recusaGeracaoBB` e `BB_BIRTH_ONLY_MESSAGE` (409 `bb-birth-only`: o bb personalizado só vale no nascimento).
- **`_pushArt.js` / `_pushArt.d.ts`** — `PUSH_ART_PREFIXES`, `pushArtKind(tag)`, `pushWebIcon`, `pushWideImage`, `PUSH_DESTINATIONS`, `pushDestination`. `workers/fcm.js` `sendFcmPush(token, notif, projectId, accessToken, appUrl)` põe a faixa do tipo (`android.notification.image`, sem imagem se faltar `APP_URL`) e `data.dest`; `workers/push-scheduler.js` usa `diaAtipicoCopy` quando o dia é atípico, passa `env.APP_URL` e o contato VAPID é `soulmon.revisor@gmail.com`.
- **`.d.ts` novos ou mudados** — `_conquistas.d.ts` (`ACHIEVEMENT_IDS`, `sanitizeConquistasPagas`, `sanitizeConquistasNiveisPagas`, `sanitizeConquistaBase`, `sanitizeConquistaContagem`), `_guerraPts.d.ts`, `_homeSkins.d.ts` (`HOME_SKIN_ID_RE`, `HOME_SKINS_MAX`, `homeSkinIdOrNull`, `clampOwnedHomeSkins`), `_pushCopy.d.ts`, `_duel.d.ts`: só tipos dos módulos `.js` irmãos, sem lógica.

### Rotas e páginas (o que mudou)
- **`save.js`** — novo na higienização: `agenda`, `coachSeen`, `areaIntrosSeen`, `habitRhythms.valores`, `diaAtipico`, `cuidado`, `equippedHomeSkin`/`ownedHomeSkins`, formato `importa` do jornal, `journeyCredited.older`, `widgetFrame` do catálogo remoto ou a moldura de beta; `?action=fundadorGrant` (só o dono); nomear o Soulmon cobra Diamantes (D-95, 402/409; devolve `hexPetRenames` e `credits`); `garantirVitalicio` antes da renovação do prazo.
- **`account.js`** — a exportação lista e a exclusão apaga: questionário da Vesca (`survey:<hash>`), convite de Natal, indicação (D-72) e `savebak:`; `delete-request` usa inventário leve (sem varrer `rkme:`/`rift-*`); plano que ainda renova bloqueia a exclusão com o passo de cancelamento.
- **`generate-sprite.js`** — recusa `bb-birth-only` e `sprite-bb-generic` (409), `ai-quota-unavailable` (503); referência inválida é descartada (cai no text2image) e a URL da forma equipada é reescrita para a origem do pedido; poção após evoluir pede a alternativa (`corpo.pocao`); rookie grátis não ocupa o teto do `rookie`. **`free-rookie.js`** — `{ action: 'reserve' }` → `{ slot }`; só o `rookie` é aceito. **`sprite-admin.js`** — liberar forma desce o contador vitalício ao teto. **`review-soulmon.js`** — a avaliação é manual, sem imagem. **`community.js`** — leituras de KV em lotes paralelos; admin não aparece como oponente; ação `natalConvite` (GET); recusa BB motivada; renova o cartão do Bosque do sprite novo.
- **`guild.js`** — `claPlantar` aceita `species`; novas `guildFeiraCheer` e `guildWarReplay`; clã de teto 6 conta a roda e a seiva em dobro. **`rankings.js`** — o 1º lugar mensal de minigame ganha o Fliperama (`closeArcadeMonth`). **`metrics.js`/`config.js`/`feedback.js`** — só ajustes de constantes e comentários.
- **`public/_headers`/`public/sw.js`/`wrangler.jsonc`** — cabeçalhos de `/catalogo-remoto/*` (manifesto `no-cache`, imagens imutáveis) e `/prefetch-index.json` (`no-store`); CSP com cinco hashes `sha256-` (um `<script>` inline novo, a pele `data-ui`); `wrangler.jsonc` liga `observability`.

### `functions/gm/falhas.js`
`GET /gm/falhas` (novo, 06/12/2026): casca HTML sem dados no molde de `/gm/reviews` (`_gmPage.js`: `gmNonce`, `gmHeaders`, `firebaseScripts`), login Google e `fetch('/api/gen-fail')` com o ID token; tabela de contas esperando forma (conta, forma, tipo, falhas, espera, app). `functions/gm/reviews.js` ganhou a decisão da fila (`previa`/`aplicar`/`sem-problema`).

### `functions/api/_fundador.js`
Espelho de `src/utils/fundador.ts` (paridade em `fundador.parity.test.js`): `fundadorPremios` é união, `fundadorDias` nunca diminui, `fundadorUltimoDia` nunca recua; cosmético puro. Exports na lista acima.

**Exports adicionais (cobertura 09/12/2026):**
- `FUNDADOR_PREMIOS` (const) — os 4 prêmios do Conjunto Fundador: founder-fundo, founder-moldura, founder-retrato, furn-cristal-fundador.
- `FUNDADOR_DIAS_MAX` (const) — 100000: teto de `fundadorDias`.
- `enforceFundador` (function) — aplica ao state a regra monotônica contra o gravado: prêmios em união, dias nunca diminuem, último dia nunca recua; sem campo em nenhum lado devolve o save intacto.
- `grantFundadorOnServer` (function) — concedente de dev (só o dono, `save.js` › `fundadorGrant`): dá os 4 prêmios e a posse; idempotente (`already`).

### `functions/api/_markKitchen.js` (10/12/2026, D-115)
**Dono de:** o espelho do sanitizador de `markKitchen`, chamado por `save.js`. **Régua:** `functions/api/markKitchen.parity.test.js`.

## Sincronização 29/12/2026 (`c8c639d0..8aba8c29`)

> Fonte: diff de `functions/`, `wrangler.jsonc` e `public/` no intervalo, lido no código. Onde uma entrada acima disser outro valor, vale esta seção (código > doc). Estado: verificado em 29/12/2026 por doc-verificador (só as passagens do delta c8c639d0..8aba8c29).

### Arquivos apagados
- ⚰️ `functions/api/_simFormas.js` — apagado em `b1ee0d9f7` (10/12/2026, `§SIM-CONGELADO`), com o teste dele. Com ele saíram a var `SIMULADOS_FORMAS_ON` do `wrangler.jsonc` e a geração de arte dos simulados. As chaves `sim:form:*`, `sim:prompt:*`, `sim:gen:*` ficam no KV sem leitor.
- O delta automático também lista `functions/api/_lojaCla.js` (apagado antes, em `e91c1f8bd`) e `functions/gm/*` (falso positivo: os arquivos existem no HEAD). Nenhum dos dois é deste intervalo.

### Módulos novos

`_nomeProibido.js` e `_markKitchen.js` já têm entrada própria acima.

### `functions/api/_contaFull.js`
**Dono de:** a fonte única de "esta conta é FULL?": `ent.tier` pago, admin ou vitalício do beta (os dois últimos vêm do token verificado). `requireFullAccount(env, request, saveId)` → `{ ok: true }` ou `{ ok: false, status, reason }`; só o 402 de `requirePaidTier` consulta o token. **Chamado por:** `entitlements.js` (`bb-generic`, `rebirth-reset`), `free-rookie.js`, `generate-sprite.js`. **Régua:** `functions/api/contaFull.test.js`.

### `functions/api/_manias.js`
**Dono de:** manias e gostos do Soulmon por arquétipo (`MANIAS`, `maniaById`), lista única do cliente e do servidor; o cliente manda só o id e o id é a posição (só acrescentar no fim). **Chamado por:** `chat.js`.

### `functions/api/_poderVerde.js`
**Dono de:** atualizar prompt de sprite gravado que ainda pede vermelho no Poder (`poderEmVerde`, `PODER_DETALHE`, `PODER_ACENTO`; `§PODER-VERDE`, 22/12/2026). **Chamado por:** `generate-sprite.js`. **Régua:** `functions/api/_poderVerde.test.js`.

### Contratos de rota que mudaram
- **Limite de taxa** — `save`, `community`, `guild`, `rankings`, `metrics`, `entitlements` (grant/survey-export), `focus-journey`, `subscribe`, `fcm-subscribe`, `billing`, `rtdn` e o teto por minuto da IA passam por `takeTokenShared` (memória do isolate + binding `RL_4|6|10|20|30|60|120|600`; sem binding, só a memória). Novos: `billing` `BILLING_RATE` (60/min por IP) e `rtdn` `RTDN_RATE` (600/min; o 429 não é ack, o Pub/Sub reentrega). Régua: `_rateLimit.nativo.test.js`, `billingRtdn.rateLimit.test.js`.
- **`POST /api/save`** — (1) **Bits:** `_bitsOrcamento.js` em `'cortar'` grava `gamePoints` cortado na folga (admin isento; saldo ausente não apaga o gravado; `a0447893a`, `bceeea0e6`). `saldoGravadoDe(env, saveId)` é exportado. (2) **Crédito (D-35):** `aplicarTeto` corta crescimento grande de `evolutionPoints`/`foodInventory`, salvo restore de backup (`intencaoDeRegressao(url) === 'restore'`). (3) Campos novos saneados: `lista` (100 itens × 60 caracteres), `markKitchen`, `conquistasExtrasPagas`. (4) Marcas `frasco_*`/`pontos_bits_*` já gravadas em `grants` nunca somem (`manterMarcasDeFrasco`). Todos aditivos; o idempotente (`h`) é o do pedido. Régua: `save.tetoCredito.test.js`, `save.bitsOrcamento.test.js`.
- **`/api/entitlements`** — ação nova `POST claim-frascos { id }` (`{ ok, novos, entregues }`, 409 `no-save`; `_flaskShop.js` › `claimFrascos`: frascos por Pontos de Conquista e o mensal do assinante). `GET survey` só responde elegível com `&v=2`. `bb-generic` e `rebirth-reset` usam `requireFullAccount`. O vitalício gravado do beta (`isBetaLifetime`) passa a valer como membro em `publicView`/`isMemberActive`.
- **`/api/billing`** — `soulmon.unlock.full` estornado devolve `reason: 'refunded'` com `releaseToken` (o app pode consumir e recomprar), nunca para compra concedida a outra conta; o estorno sem remoção de acesso é lido no recurso `orders` da Play (qualquer dúvida = não estornado). Régua: `billing.estorno.test.js`.
- **`/api/generate-sprite`** — direito de gerar é `requireFullAccount`; `regenPaid` exige conta FULL e saldo; o `regenerate` do cliente só vale para forma que o servidor ainda não contou; `prompt`/`promptFallback` passam por `poderEmVerde`; `reserveRegen` recebe `full`.
- **`/api/chat`** — ferramenta nova `unusual_day` (portão `INTENT_UNUSUAL`; o cliente decide se abre o check-in do dia atípico); `nick: true` no corpo manda a IA escrever `{nick}`, que o app preenche; `aiSettings.character` aceita `nuance` e até 2 `manias` (ids); `mood`, `evolutionStage` e `dominantBranch` fora da lista fechada somem do prompt; o bloco de segurança lista mais frases de risco. Régua: `chat.actions.test.js`, `chat.personalidade.test.js`, `chat.promptInjection.test.js`.
- **`/api/community`** — reroll de oponentes até `MAX_REROLLS` = 3 por intervalo (responde `rerolled`, `rerollsLeft`; 429 `reroll used`; `exclude=` evita repetir); compra de ticket de treino confere o saldo **gravado** (409 `not enough bits`); presente soma o talento `giftBits` lido do save.
- **`/api/guild`** — `guildDonate` confere o saldo gravado (409 `not enough bits`); `claColher` aceita `species` (1 fruto por espécie completada por semana ISO; selo por pessoa `claColheitaS:<save>:<semana>:<especie>`, `seloKey`, `SELO_TTL` 28 dias, vale entre clãs); a chamada antiga, sem `species`, colhe a primeira disponível. A seiva de missão soma o talento `clanSap`.
- **`/api/metrics`** — `gate_login.outcome` até 15; `gate_login_vc` agrega por `build`.
- **`/api/account`** — exportação e exclusão alcançam `survey:` e `survey2:`; o resíduo do `ent` da conta excluída guarda os frascos já concedidos como gastos (`frascosDaContaExcluida`).
- **`/api/focus-journey`** — `JOURNEY_MODES` = `p15` (3 baús), `p25` (6), `p50` (10), `p90` (15); `JOURNEY_SESSION_ITEMS_CAP` = 3/6/10/15; modo validado com `Object.hasOwn`.
- **`functions/gm/rift.js`** — mostra camadas por dia e marca `SUSPEITO` (`riftSuspeito`, `RIFT_SUSPECT_DAYS` 3 em `RIFT_SUSPECT_WINDOW` 7; o teto não muda).

### Regras espelhadas que mudaram
- **Tipo no combate (D-110)** — `_elementoBase.js` › `vantagemTipo`; `_duel.js` soma tipo e elemento em 0,09 golpe cada no PvP; o corvo do admin é `sonho_sombrio`; golpe do companheiro invocado no turno de quem invocou (`_combate.js`).
- **Talentos** — `_talents.js` espelha a árvore de 48 pontos (`TALENT_POINTS_MAX` 48); exports `talentValue`, `talentOf`, `talentoDe`, `talentAttrBonus`. `_bond.js`: do nível 20 em diante o passo é `2500 + 100 × (n − 20)`.
- **Elementos** — os 16 promovidos: `ELEMENT_DEX_MAX` 290, `ESSENCE_MAX_KEYS` 306, `HEX_MAX_OWNED` acompanha (`73caf85aa`).
- **Conquistas** — `_conquistas.js`: `CONQUISTAS_EXTRAS`, `ACHIEVEMENT_POINTS`, `marcoDePontos`, `marcoDaFrasco`, `marcosAlcancados`, `pontosPagos`, `sanitizeConquistasExtrasPagas`.
- **Feira do clã** — `_feiraLoja.js`: 6 materiais, `PRECO_MATERIAL` 6, `FEIRA_LOJA_PRATELEIRA`.
- **Rankings** — teto de placar `match3` 2700 e `match3-pvp` 700 (`_rankings.js`).
- **Simulados** — evolução congelada em `SIM_CONGELADO_DIA`; apelido vetado não é preservado.
- **App** — `DEFAULT_RECOMMENDED_VERSION_CODE` = 39 (`_appVersion.js`; a mínima segue 0).

### `public/` e deploy
`public/_headers` ganhou o sexto hash `sha256-` de `<script>` inline; `public/sw.js` pede o asset de novo à rede (`cache: 'reload'`) quando vem HTML no lugar (`buscarAsset`); `wrangler.jsonc` declara os bindings `RL_*`.
