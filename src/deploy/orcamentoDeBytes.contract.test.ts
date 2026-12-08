import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';

// ===========================================================================
// GUARD — orçamento de performance em BYTES, lido do `dist/` commitado.
//
// Até 21/09/2026 não existia orçamento de performance declarado no repo
// (`06-perf-a11y.md` §6). Decisão do dono #31: os números propostos viram
// régua. A condição real é PWA + WebView Capacitor no pior aparelho, e o app
// abre toda vez que o jogador olha o celular — cada KB do caminho crítico se
// paga centenas de vezes por dia.
//
// O que este guard faz: mede o que `dist/` tem HOJE, compara com o teto, e
// aceita SÓ a dívida listada em `DIVIDA_ATUAL` (por nome, com o tamanho
// medido). Um arquivo NOVO acima do teto reprova; uma dívida que CRESCE
// reprova. Pagar dívida é apagar a linha — o guard confere que linha morta
// some junto.
//
// Como o nome do asset carrega hash de conteúdo (`index-BmQOgiTC.js`), a
// dívida é identificada pelo NOME SEM HASH (`index.js`), que é o que o
// próximo build preserva.
//
// Exige `npm run build` antes (o `swCache.contract.test.ts` já exige o mesmo).
// ===========================================================================

const KB = 1024;

/** Tetos (decisão #31, `06-perf-a11y.md` §6). */
const TETO_JS_DE_ENTRADA = 250 * KB;   // chunk `index-*.js` referenciado por dist/index.html
const TETO_CSS_DE_ENTRADA = 100 * KB;  // único CSS, sem split, render-blocking
const TETO_IMAGEM = 400 * KB;          // qualquer imagem em dist/assets (hoje tudo é WebP)
const TETO_VIDEO = 800 * KB;           // qualquer .mp4/.webm em dist/assets

/**
 * Folga para a dívida de JS/CSS: um ajuste de copy ou um `if` novo mudam o
 * chunk em poucos bytes, e o guard não pode ficar vermelho por isso. O que
 * ele reprova é CRESCIMENTO — acima da folga, ou se pagou (mede e atualiza a
 * linha para baixo), ou se justifica (mede e atualiza para cima, no PR, com
 * o motivo). Mídia não tem folga: um vídeo não muda "por acaso".
 */
const FOLGA_JS_CSS = 8 * KB;

/**
 * DÍVIDA ATUAL — medida em 21/09/2026 (`ls -l dist/assets`), nome sem hash →
 * bytes. Cada linha é um arquivo que HOJE estoura o teto. Apagar a linha
 * quando o arquivo couber no teto (o guard cobra).
 */
const DIVIDA_ATUAL: Record<string, number> = {
  // 637 KB — 2,5× o teto (`06-perf-a11y.md` correção #2). Re-medido em
  // 22/09/2026: 641_016 → 652_255 (+11,2 KB, acima da folga de 8 KB) pela
  // execução das respostas do dono — toast de desfazer (`UndoToast.tsx`,
  // `completionUndo.ts`: snapshot de 11 campos) e os 6 emissores de `BondEvent`
  // no `App.tsx`. Crescimento JUSTIFICADO, não perdoado: a dívida continua
  // sendo paga pela correção #2 (auditar o chunk de entrada).
  // Re-medido em 28/09/2026: 652_255 → 667_718 (+15,1 KB) pelas famílias
  // visuais do Oráculo (48 → 72, pedido do dono: subdividir artrópodes,
  // mortos-vivos, aves, peixes, elementais). Candidato óbvio para pagar:
  // `CREATURE_FAMILIES` só é usado na criação — mover para chunk preguiçoso.
  // PAGO na Fase 2 do Oráculo (28/09/2026): famílias em `oracle/familias.ts`
  // atrás de `generateOracleAsync` (chunk `familias-*.js`, 22_292 B).
  // Medido (`ls -l`, build limpo): 671_803 → 649_474 (−22,3 KB).
  // Re-medido em 30/09/2026 (decisão do dono: 're-medir e registrar o novo
  // teto'; corte real fica como tarefa própria): 649_474 → 718_798 (+67,7 KB)
  // JS e 142_696 → 153_795 (+10,8 KB) CSS. Crescimento JUSTIFICADO pelo lote de
  // 29/09/2026: a Guilda inteira (Bosque, Feira, resgate, gestos, cerimônia de
  // marco, `guildCopyCore`, `groveLocal`/`groveStage`), o cliente de administrador
  // (`adminFlag`, `useAdmin`), a resolução do corvinho (`spriteLineOf`, mapa de
  // sprites), a migração de ids de caminho (`branchMigration`) e o fundo/topo
  // das áreas em tela cheia. Já cortado do chunk de entrada: HelpModal (lazy),
  // `gmTools`, `GmPanel` e os nomes do corvo (`corvoAdocao-*.js`), e o dicionário
  // da Feira/Salão. Candidatos a pagar: a copy da Guilda para o chunk da folha
  // e `groveLocal`, hoje lidos pelo `App.tsx` (marco pendente).
  // Re-medido em 30/09/2026 (tarde): 718_798 → 728_687 (+9,7 KB). A `main` já
  // estava em 726_005 (outros merges do dia comeram a folga); o resto é o Passeio
  // + Travessias (decisão do dono, REGISTRO §5.6): normalização do save
  // (`travessiasSave.ts`), o assentamento da noite no `App.tsx`, o marcador do
  // palco e `adventureOfNight`. O CATÁLOGO das regiões (35 KB) e a folha ficam
  // FORA do chunk de entrada (`import()` só quando o save tocou no mapa).
  // Re-medido em 01/10/2026: 728_687 → 748_092 (+19,0 KB). Ajustes da
  // navegação do dono (`docs/AJUSTES-NAVEGACAO-2026-10-01.md`, 5 frentes):
  // onboarding com as 26 perguntas obrigatórias e retomada, personalidade
  // derivada (`personality.ts`), convite do descanso (`restSetup.ts`), dicas de
  // coração/energia, sonho que dá a decoração, `soulTestAnswers` no save.
  // Crescimento JUSTIFICADO, não perdoado — candidatos a pagar: `RestSetupModal`
  // e o passo do teste longo do onboarding como `import()`.
  // Re-medido em 03/10/2026: 748_092 → 759_120 (+10,8 KB). Rodada 5 dos ajustes
  // do dono: `BattleStage`/`combatFx` (cena de combate em tela cheia), `autoDefesa`,
  // `TypewriterText`/`NpcSpeech`, `BitsIcon`, convite do descanso com fallback.
  // Crescimento JUSTIFICADO, não perdoado — candidatos a pagar: `BattleStage` e
  // `ShopItemSheet` como `import()` (só carregam ao lutar/abrir a loja).
  // Re-medido em 04/10/2026: 759_120 → 893_158 (+134 KB). Rodada 6 dos ajustes do
  // dono: combate v2 (`BattleStage`, `PveMechanics`, `useGroupBattle`, `energia`,
  // `combatFx`, mascote), missões diárias + 21 historinhas (`travessiasViagens`),
  // varredura do "?" (~55 textos viraram `InfoTip` — o texto continua no bundle),
  // `NpcSpeech`/`ShopItemSheet`. Crescimento JUSTIFICADO, não perdoado — e GRANDE:
  // próxima tarefa é pagar com `import()` (`BattleStage`+`PveMechanics`+`useGroupBattle`
  // só ao lutar, `travessiasViagens` só ao abrir o relatório, `ShopItemSheet`).
  // PAGO EM PARTE em 04/10/2026 (rodada 6, perf — branch feat/r6-lazy): 893_158 → 540_385
  // (−352,8 KB, −39%). Saíram do chunk de entrada por import()/React.lazy: a luta do
  // pesadelo inteira (NightmareBattle → BattleStage, useGroupBattle, PveMechanics,
  // combatFx, attackFxArt ≈ 100 KB), o catálogo de atividades (31 KB, agora
  // `data/catalogoCarga.ts`), o motor do Oráculo (`oracle/motor.ts`, ~70 KB) e as
  // perguntas do ritual (`oracle.ts` ficou fora do caminho crítico: `oracle/base.ts`),
  // a ficha do class-system do Renascimento (`rebirthGate.ts`, ~28 KB) e 14 modais
  // condicionais do App. Quem impede a volta: `entradaEnxuta.contract.test.ts`.
  // Ainda 2,2× o teto: o resto é o próprio `App.tsx` (92 KB), sonner (34 KB), CompanionHUD,
  // i18n, shop, GameStateContext.
  // 04/10/2026 (rodada 7): 540_385 → 550_797 (+10 KB) — missões com relógio de 24 h, celebração, ícone/folha de Missões na Home e prefetch dos jogos.
  // 05/10/2026 (combate v3 PR1b): 550_797 → 559_001 (+23 B sobre a main) — `fighterStrikeForm`, nome da skill no selo e `stageSkillsFor`; a main já estava a 11 B da folga.
  // 05/10/2026 (ajustes): 559_001 → 559_558 (+557 B, soma ao PR1b) — card de missões na Home
  // (o card e a regra são `lazy`; fica no entrada só a fiação de navegação) e `MissionsSheet` passou a `lazy`.
  // 06/10/2026 (combate v3 PR7): 559_558 → 572_294 (+4,7 KB sobre a main, que já estava a 156 B da folga) — o que o
  // entrada precisa do Vínculo como level: `talents.ts` (validação do `talentPicks` na hidratação e o bônus de talento
  // das lutas), `gates.ts` (a tabela de portões e a frase do Renascimento). A tela da árvore, a arte e os TEXTOS dos
  // nós (`talentCopy.ts`) ficam FORA, atrás de `lazy`/`import()`.
  // 06/10/2026 (combate v3 PR18): 572_294 → 581_827 (+1,3 KB sobre a main, que já estava a 6 B da folga) — os 3 sons de
  // combate (`playAttack`/`playSpecial`/`playVictory`) em `sounds.ts` (dono único, não dá para `lazy`: o AC-4 lê esse
  // arquivo) e as 3 linhas da política em `loudness.ts`. A CENA do especial vive no chunk da luta (`lazy`), fora daqui.
  // 07/10/2026 (combate v3 PR15b/Tarefa A/Tarefa B): 581_827 → 590_424 (+8,6 KB; a main já estava a 587_822) — `fichaJornada`
  // e o refresh no `App`, a tabela de portões por prédio e o cadeado (Tarefa A) e, na Tarefa B, os efeitos dos oito nós de talento
  // (`talents.ts`, lidos pelas lutas) e o layout da árvore. A TELA da árvore e os textos dos nós ficam atrás de `lazy`.
  // 07/10/2026 (missão por prédio): 590_424 → 599_121 (+2,8 KB sobre a main, que estava a 596_281) — o núcleo `buildingQuests.ts`
  // (estado, resgate idempotente, marcas e a higienização do load, que não dá para `lazy`), a fiação mínima no `App`/`AreaView`
  // e o campo no `questMarks`. Nomes, ícones e textos dos 16 materiais (`buildingQuestsCopy.ts`) e a lista (`BuildingQuestList`)
  // ficam atrás de import dinâmico, fora da entrada.
  // 07/10/2026 (rodada de ajustes do dono): 599_121 → 607_559 (+8,2 KB) — a decisão pura de permissão de notificação e a fiação
  // da primeira abertura/toggle no `App` (`notificationPermission.ts`), o menu de missões em Hoje/Esta semana, o selo de nível e
  // o `CompanionHUD`/Mochila com materiais, o `pendingPoopEvent` e o glifo `backpack`. A luz da evolução (`EvolutionLight`,
  // canvas) e a tela do Soulsmith ficam atrás de `lazy`; o PNG do sun burst saiu.
  // 11/10/2026: 607_559 → 621_108 (+13,5 KB). A `main` já estava ACIMA da folga antes da descida idle da masmorra: o
  // `dist/` commitado da `main` (b9bd2b1e6 + 89e0e7b71) tem a entrada em 622_856 B. Veio da Oficina de foco e das
  // expedições (`focusExpedition.ts` — `sanitizeFocusLoot` é lido pelo `GameStateContext` na hidratação e `rollFocusLoot`/
  // `applyFocusLoot` pelo `App`, então não dá para `lazy` sem partir a hidratação), do campo `focusLoot`/materiais no save e
  // da fiação do `AreaView`. A descida idle da masmorra NÃO engordou a entrada de propósito: `DungeonGame`, `dungeonIdle`,
  // `dungeonFight`, `dungeonScenes`, `PlaySheets` e `OficinaSheet` são chunks próprios, e `hydrateSave` sanitiza o `dungeonHp`
  // inline. Crescimento JUSTIFICADO, não perdoado — medido com `ls -l dist/assets/index-*.js` em build limpo.
  // 11/10/2026 (onda de lançamento): 621_108 → 637_910 (+16,4 KB) — onboarding de 3 blocos, comida premium e subitens,
  // sessão de foco (App), Level Up (fila + som), ritmo das refeições e apresentação de prédio (outras sessões). Débito
  // REGISTRADO: a sessão `claude/velocidade-dev` tem a meta de baixar este número com lazy/manualChunks.
  // 11/10/2026 (Level Up + áudio): 637_910 → 650_631 (+12,4 KB) — fila do Level Up e `levelUp.ts`/`playLevelUp`, o diretor de
  // música (`musica.ts`), a serialização dos especiais e o gate do Duelo entram no App. Débito REGISTRADO (PR #294 tenta baixar).
  // PAGO EM PARTE em 11/10/2026 (velocidade-dev): 632_532 → 599_676 (−32,9 KB; a main
  // chegou a 621_108 e estourava a folga da linha acima). Saíram do chunk de entrada por
  // import()/React.lazy: o cliente de Torneio/Guilda (`utils/community`, ~8,5 KB — App,
  // GameStateContext e `useGroveWatch` o chamam só em efeito/`.then`), o terminal do chat
  // (`ChatBox`, ~10 KB) e a folha da Mochila (~8 KB, montada na 1ª abertura). Quem impede a
  // volta: as 3 sentinelas novas de `entradaEnxuta.contract.test.ts`. Medir: `npm run
  // analisar:entrada` (ver docs/manual/12-COMO-MANTER.md §4).
  // PAGO em 11/10/2026 (PR #294, sobre a main de 650_631): 650_631 → 616_035 (−34,6 KB) com os 3 cortes acima (a
  // medida do PR sozinho, sobre a main antiga, foi 632_532 → 599_676). Medido com `vite build` limpo da árvore mesclada.
  // 11/10/2026 (release/beta-1, PR #315): 616_035 → 639_560 (+23,5 KB; a `main` de origem já estava em 620_345).
  // Os 5 PRs do beta + controles: o cliente do chat agente que o `App` usa na hora (`chatActions` para criar
  // hábito/tarefa confirmados, `chatBehavior` — 5,3 KB), a assinatura cosmética (`subscription`, `subscriptionShop`,
  // `priceLabel`), o `crashReport` instalado antes do render (tem que estar na entrada para pegar o crash de boot),
  // a pose do sprite, o kill-switch de compra (`useStoreOpen`) e o portão do beta fechado (`betaClosed`;
  // a TELA já é `lazy`). Medido com `npm run analisar:entrada` em build limpo. Crescimento JUSTIFICADO, não
  // perdoado — candidatos a pagar: `chatActions`/`chatBehavior` atrás de `import()` no `handleChatCreate`.
  // 11/10/2026 (release/beta-1 + #316/#317): os merges levaram a entrada a 644_949 (masmorra idle: `dungeonIdle`,
  // `DungeonSign` na Home, `DungeonBusyModal`; ajustes de UI). PAGO em parte no mesmo dia: 644_949 → 638_386 (−6,6 KB)
  // tirando da entrada `chatActions`/`chatBehavior` (import() só ao confirmar um cartão do chat ou pedir feedback) e o
  // `DungeonBusyModal` (lazy, só quando aparece). O resto é da primeira pintura (a plaquinha da masmorra na Home, o
  // relógio da descida idle, o `crashReport` de boot) ou está preso ao `UnlockAccountModal` (o `UnlockNudge` mora no
  // mesmo arquivo e é inline na Home — separar os dois é o próximo corte, ~6 KB). Medido em `npm run build` limpo.
  // 14/10/2026 (fila central de modais, REGISTRO §42): 638_386 → 681_986 em build limpo. A soma das frentes do beta-2 já
  // estava no `main` sem re-medir (o `dist/` commitado media 644_409); a fila (`presentationQueue`, `NpcSequence`,
  // `PresentationSlot`, `UnlockToast`) é < 8 KB disso. Corte real segue como tarefa própria.
  // 14/10/2026 (CI do main vermelha, PR de conserto): 681_986 → 693_587 (+11,6 KB) em build limpo da `main` pós-#326–#343. É o
  // crescimento das frentes do beta-2 mergeadas em sequência (missões diárias §52, polimento do Hoje, compras, Level Up), sem
  // nenhuma única responsável; a fila de modais (§42) já estava contabilizada acima. Corte real segue como tarefa própria.
  // 15/10/2026 (formas altas dos novos Soulmon, §78): 693_587 -> 724_584 em build limpo. Build limpo da `main` (sem esta PR) já medido em
  // 720_533 (o `dist/` commitado da main estava defasado em 700_640); esta PR soma +4,0 KB: 51 URLs de sprite (ultimate/mega/ultra) e 51 nomes em
  // `novosSoulmon*.ts`. Os 240 PNGs do arquivo de ramos/combinados NÃO entram (sem import). Corte real segue como tarefa própria.
  // 15/10/2026 (CORTE DO index.js, REGISTRO §80, decisão do dono 'Sim, fazer o corte'): 724_584 -> 642_067 (-82,5 KB, -11,4%; gz 249,8 -> 223,6 KB).
  // `welcomeTourGate.ts` (regras de entrada sem a copy dos prédios) + `UnlockToast` lazy tiraram buildingIntroCopy/areaNpcVoice/guildCopy (~41 KB);
  // `sonner` (33,5 KB) e `@capacitor/core` (8,2 KB) viraram `vendor-sonner`/`vendor-capacitor`. Teto 250 KB NÃO atingido: `App.tsx` sozinho é ~270 KB
  // do que sobra (8,5 mil linhas, estado+handlers+JSX da Home). Próximo corte = partir o `App.tsx`, não mais import avulso.
  // 18/10/2026 (Frente S, sono/pesadelo D-23/24/26/37): main já em 647_663; esta PR soma +3,0 KB (noite armada, horário obrigatório,
  // bônus de energia da noite em `restWindow.ts`, usado no efeito do auto-sleep do App). 642_067 -> 650_626. Corte real segue = partir o `App.tsx`.
  // 19/10/2026 (missão especial diária, REGISTRO §106): main já em 656_940; esta PR soma +4,2 KB (`utils/specialMissions.ts`,
  // bônus no `computeDailyReset`, efeito único no App, meta de passos no `StepsCard`). 650_626 -> 661_170. Corte real segue = partir o `App.tsx`.
  // 19/10/2026 (re-medida pós refino W3+W4 e Frente IA, REGISTRO §124): a main já estava em 677_043 (inicio de dia, notificações, carta,
  // marcadores: o teste ficou vermelho ali, sem ninguém re-medir); a Frente IA (transcrição direta no Groq, chat sem IA ociosa, erros
  // distintos) REMOVE o caminho Supabase e fecha em 675_858 (-1,2 KB sobre a main). 661_170 -> 675_858. Corte real segue = partir o `App.tsx`.
  // 21/10/2026 (ADR-004 revisão + 409, REGISTRO §163): release já em 682_676 (lotes de cliente do QA, sem re-medir; a folga era de 1,3 KB);
  // esta PR soma +2,2 KB no chunk de entrada (revisão no `cloudSave`, fila de POSTs, casca da reconciliação no provider) DEPOIS de pagar
  // o corpo da reconciliação e a saída da carga degradada para `saveReconcileRun.ts` (`import()`). 675_858 -> 684_919. Proteção de save
  // de jogador real; corte real segue = partir o `App.tsx`.
  // 28/10/2026 (lote Biblioteca/elementos + tela de resultado padrão + Arena livre + Feira, REGISTRO §178–§180): 684_919 -> 742_662 (+57,7 KB),
  // medido no build limpo. Crescimento JUSTIFICADO pelo pedido do dono; corte real segue = partir o `App.tsx` e mandar Feira/Biblioteca para chunks.
  // 29/10/2026 (prévia de recompensa, tag de feito no rodapé, recap da evolução, pesadelo do sono automático e com app fechado, REGISTRO §188–§190):
  // 742_662 -> 779_790 (+37 KB), build limpo. Crescimento JUSTIFICADO pelo pedido do dono; corte real segue = partir o `App.tsx`.
  // 30/10/2026: 779_790 -> 799_708 (+19,9 KB), build limpo da v222. Pedidos do dono do dia: conquistas + Pontos de Conquista,
  // ganho das missões, balão de comer, ranking único, porta dos minijogos, revive/Faísca, HP inteiro. Corte real segue = partir o `App.tsx`.
  // 31/10/2026: 799_708 -> 822_311 (+22,6 KB), build limpo da v235. Onboarding do Velado (intro, BB, paywall de evolução, rookie grátis;
  // o pesado — sequência, mercenário, duelo — já foi para chunks em c9780c114/a60de382f) + tabelas dos 50 elementos curados novos.
  // Corte real segue = partir o `App.tsx`.
  // 31/10/2026 (noite): 822_311 -> 831_387 (+8.9 KB), build limpo da v237. Evolução em cristal (REGISTRO §208): botão Evoluir na Home,
  // estado de cristal no save, bloqueios e cerimônia nova (sem vídeo). Corte real segue = partir o `App.tsx`.
  // 01/11/2026: 831_387 -> 885_104 (+52.4 KB), build limpo da v242. Pool de 280 BBs (bbPool, PR #467) + desgarrado de jogador
  // nos encontros, recuperação em 2 dias e nomes dos 50 curados (REGISTRO §213). Corte real segue = partir o `App.tsx`.
  // 01/11/2026: 885_104 -> 895_367 (+10 KB), build limpo da v244. Oficina do Foco (salvar, hábitos, ✓ sincronizado com a origem),
  // âncora do pé na sombra (spriteFeetTable) e nome nas notificações. Corte real segue = partir o `App.tsx`.
  // 04/11/2026 (PAGO, branch fix/orcamento-index): build limpo da main medido em 943_826 (Vitra, Bond, chefões, Selo, Edit Home etc. mergeados
  // sem re-medir; 48 KB acima da linha anterior). Saíram da entrada por import()/React.lazy: o pool de 280 BBs (`data/bbPool.ts` + `bbPoolArt.ts`,
  // ~33 KB; o App pré-carrega o chunk só em save novo e `obterBBDoSorteio` devolve null — o fluxo sem pool — se ele não chegar) e a cinemática
  // de abertura (`IntroCinematica`, ~10 KB; as regras `deveTocarIntro` foram para `introGate.ts`, que fica na entrada). 943_826 -> 888_945 (−54,9 KB).
  // Quem impede a volta: 2 sentinelas novas em `entradaEnxuta.contract.test.ts`. Corte real segue = partir o `App.tsx`.
  // (CI lê o dist/ COMMITADO, defasado até o próximo release; a dívida fica em 895_367 para ele passar. Build limpo desta branch: 888_945.)
  // 05/11/2026: 895_367 -> 906_777 (+11 KB): a base limpa já estava em 903_361 (no teto + folga) antes desta mudança; +3,4 KB da
  // recuperação da forma atual sem arte (bug "evoluiu para a mesma forma") e das formas alternativas (sanitizadores do save, visor do acervo).
  // A tela delas e os nomes de elemento já ficaram fora da entrada (EvolutionPath lazy + import() no pedido do sprite).
  // 12/11/2026 (beta12): 906_777 -> 1_091_309 (+184,5 KB), build limpo da branch. NÃO é das 5 frentes da beta12: a `main` limpa (merge-base 8367d278e,
  // `vite build` sem dist commitado) já media 1_113_267 B — o `dist/` commitado era de 09/11 e escondia 7 dias de merges (elementoDescritores.data
  // 47 KB, shop 25 KB, cosmeticosNovos 17 KB, enemyRosterData 14 KB, derivedElements 13 KB...). Esta branch JÁ TIROU o catálogo de atividades
  // (31 KB+) da entrada (`catalogHabitMigrate` importava `activityCatalog` estático desde #821; agora usa `catalogoCarga`) e as frentes somam só
  // ~19 KB (petVoice, tarefaLink, balaoDourado, soulmonCharacter; ChatPanel/ChatBox/npcFichas ficam em chunk lazy). Corte real segue = partir o `App.tsx`
  // (169 KB do chunk) e mover `elementoDescritores.data` para `import()` (só `pistasVisuaisDoElemento`, 1 consumidor).
  // 13/11/2026 (release beta12-prod): 1_091_309 -> 1_115_569 (+24 KB) pelas frentes da beta12 (widgets, chat painel, balões, guilda, efeitos de combate).
  // 14/11/2026 (REGISTRO §380, fix/orcamento-bytes-js): 1_115_569 -> 1_125_769 (+10,0 KB), `npm run build` limpo de origin/main ec00287d. O `dist/`
  // commitado ainda é o da release (#897) e por isso o CI passa; quem builda localmente via 1_125_769 > 1_123_761 (dívida + folga). Build limpo da
  // própria release 8c7b4a80 já media 1_117_441 (+1,9 KB que o dist commitado escondia). O resto (+7,7 KB, `analisar:entrada` base × agora) são os
  // 48 commits de 14/11, sem nenhum único responsável: §373 câmbio/pacotes (`entitlements` +1,5 KB, `currencies`), #887 /embed (`telemetry` +1,5 KB,
  // `embedMode`, `embedGates`), #924 §378 (`pendingOpId` +0,9 KB, `entitlements`), `App.tsx` +0,8 KB (#922, #902, §371–§373), #902 cartas (`useMailbox`
  // +0,7 KB), #911 `ChevronAcao` +0,6 KB, #922 `catalogChoice` +0,5 KB, §372 `arenaClearBonus` +0,4 KB, §371 `dayPlan`/`habitRhythm` +0,6 KB.
  // GATILHO (§380): ao passar de 1_150_000 B (≈1,1 MB) o próximo PR que crescer a entrada PAGA antes de re-medir — começar por
  // `elementoDescritores.data` (47 KB, hoje lido no `useMemo` síncrono de `stagesComElemento`) e partir o `App.tsx` (173 KB).
  // 23/11/2026 (REGISTRO §498, perf/catalogos-lazy): 1_125_769 -> 1_095_753 (-30,7 KB): cosmeticosNovos e honraDecor viraram chunk lazy. Linha ABAIXADA, nunca elevada.
  // 23/11/2026 (REGISTRO §499, perf/app-split): 1_095_753 -> 1_062_299 (-33,5 KB): PostponeNudgeSheet, NotificationManager, ReviewResultModal e RewardPreview saíram do App.tsx para chunks lazy. Linha ABAIXADA.
  // 24/11/2026 (dist em lote, re-medição): 1_062_299 -> 1_072_142 (+9,6 KB), build limpo da main @ 8881642e7. Crescimento JUSTIFICADO pelos pedidos do dono do dia:
  // moldura cristal nova + quinas, título inline sem placa em ~22 modais, Fundador (modal por prêmio/aviso), popups do Passeio/NPC, Evolution Center e pílulas.
  // O corte real segue sendo code-split / partir o `App.tsx` (gatilho do §380 acima). Teto e folga inalterados.
  // 24/11/2026 (dist em lote 2, re-medição): 1_072_142 -> 1_085_676 (+13,2 KB), build limpo da main @ d876934a4. Crescimento JUSTIFICADO pelos pedidos do dono:
  // data-ui / duas interfaces (arte|minimal, fase 1) e os modais do dia. O corte real segue sendo code-split / partir o `App.tsx`. Teto e folga inalterados.
  // 29/11/2026 (dist em lote, re-medição): 1_085_676 -> 1_094_867 (+9,0 KB), build limpo da main @ ca0d8eb3c. Crescimento JUSTIFICADO pelos pedidos do dono:
  // intro por prédio, onboarding (textos, horário de dormir), mini-tutorial da Ambra, conquistas com '?', porte do sprite, Rift (#1289 #1296-#1306). Teto e folga inalterados.
  // 29/11/2026 (dist em lote do prazo 30/11, re-medição): 1_094_867 -> 1_105_265 (+10,2 KB), build limpo da main @ 9c723c49d. Crescimento JUSTIFICADO pelos pedidos do dono:
  // presente de Créditos pelo correio, card de uso de comida, aros do Centro de Evolução e cabeçalhos do Bosque (#1342-#1352). Teto e folga inalterados.
  // 29/11/2026 (dist do #1367, re-medição): 1_105_265 -> 1_114_218 (+8,7 KB), build limpo desta branch sobre a main @ a6cdade17. Crescimento JUSTIFICADO pelos pedidos do dono:
  // prêmios do early access (#1366), tela do mês e dicas nos loadings (#1368), Reportar bug (#1370) e a carta de pré-lançamento (#1367). Teto e folga inalterados.
  // 01/12/2026 (dist do lançamento, re-medição): 1_114_218 -> 1_140_050 (+25,2 KB), build limpo da main @ 1b94af5fe. Crescimento do lote desde o último dist (@ 4cfce3376),
  // pedidos do dono: reset geral/gauge/conquistas/frasco e poção (#1416), infra i18n (#1415, #1427) e demais PRs até o #1431. Teto e folga inalterados.
  // 01/12/2026 (dist do lote #1434-#1452, re-medição): 1_140_050 -> 1_167_247 (+26,6 KB), build limpo da main @ 4fe228afc. Crescimento do lote pedido pelo dono:
  // Questionário da Vesca (#1437, #1445), oferta do Soul Link/mergulho (#1422), bebê exclusivo (#1439-#1446), dano contínuo, loading e modais de NPC (#1448-#1451). Teto e folga inalterados.
  // ATENÇÃO: passou o gatilho do §380 (1_150_000): o próximo PR que crescer a entrada PAGA antes de re-medir.
  // 02/12/2026 (REGISTRO §P-CORTE-BYTES, corte-bytes): 1_191_725 -> 1_054_151 (-137,6 KB), build limpo da main @ 154fda181. PAGO: 13 módulos-folha de dados/arte
  // (i18n, NavGlyphs, petVoice, potionArt, derivedElements, sonsAssets, frames, overrides/novos/feetTable, npcMissions, 2 tabelas de assets) saíram da
  // entrada para o chunk `dados-entrada` (vite.config.ts, manualChunks; segue modulepreload, sem mudança de comportamento). Linha ABAIXADA, nunca elevada;
  // abaixo do gatilho do §380 (1_150_000) de novo.
  // 02/12/2026 (corte-dist, build real da main @ 378f72232 + corte-bytes): 1_054_151 -> 1_054_224 (+73 B, skins #1506); abaixo do gatilho §380 (1.150.000) e do valor anterior à regra (1_167_247); teto e folga intactos.
  // 07/12/2026 (bundle-enxuto, decisão do dono: enxugar, não subir): a main @ 06367e512 media 1_092_409 (+37,3 KB sobre a linha). PAGO: 1_092_409 -> 1_046_432
  // (-44,9 KB). `ValorFeitoModal`, `DiaAtipicoModal`, `SleepBusyPrompt` e `PlayReviewModal` viraram `lazy`; a arte dos ícones de elemento (`elementIconArt`,
  // `elementosCurados`, lotes 1-5) e `essenceLabels` foram para o `dados-entrada`. Linha ABAIXADA, nunca elevada.
  'index.js': 1_046_432,
  // 04/10/2026: 153_795 → 164_043 (+10 KB) — keyframes da cena de combate, sheets animados, mascote.
  // 11/10/2026 (onda de lançamento): 164_043 → 172_242 (+8 KB) — CSS das telas novas (Level Up, sessão de foco, premium,
  // música/arena, guilda, refeições). Re-medido em build limpo; débito para a sessão `velocidade-dev`.
  // 15/10/2026 (corte do index.js, §80): 172_242 -> 180_815 em build limpo pós-merge da `main` (selo Welcome da intro, §79, e as
  // frentes anteriores sem re-medir; o `dist/` commitado da main media 179_728). Esta PR não mexe em CSS.
  // 21/10/2026 (splash sem texto assado, REGISTRO §168, L11-08): 180_815 -> 190_071 em build limpo sobre a main (a main já media 188_832; esta
  // PR soma +1,2 KB: o texto/barra de carregamento da intro em DOM). O vídeo da intro caiu de 2,5 MB para 0,7 MB.
  // 01/11/2026: 190_071 -> 199_237 (+9 KB), build limpo da v244: selo NEW em imagem, aviso de recuperação do desgarrado e
  // estilos que entraram na main pelas outras frentes do dia.
  // 04/11/2026: 199_237 -> 208_770 (+9,5 KB), build limpo da main (estava 1,3 KB acima da folga, vermelho antes desta branch; o CSS é único e
  // sem split, então os estilos das frentes mergeadas desde 01/11 entram todos aqui). Re-medida com justificativa, NÃO é do corte do JS.
  // 22/11/2026 (REGISTRO §497, perf/dist-orcamento): 223_537 -> 206_369 (-17,2 KB). Um build limpo da main media 256_163 (estourava a folga em ~24 KB); a poda
  // das ~540 classes utilitárias do Tailwind que NENHUM arquivo do repo cita (e de sobras `sm2-*` mortas) levou a 206_369. Linha ABAIXADA, nunca elevada.
  // 24/11/2026 (dist em lote, re-medição): 206_369 -> 220_610 (+13,9 KB), build limpo da main @ 8881642e7. Crescimento JUSTIFICADO pelos pedidos do dono do dia:
  // moldura cristal nova + quinas, título inline sem placa em ~22 modais, Fundador, popups do Passeio/NPC, Evolution Center e pílulas. O CSS é único, sem split.
  // O corte real segue sendo code-split / partir o `App.tsx`. Teto e folga inalterados.
  // 24/11/2026 (dist em lote 2, re-medição): 220_610 -> 231_756 (+10,9 KB), build limpo da main @ d876934a4. Crescimento JUSTIFICADO pelos pedidos do dono:
  // data-ui / duas interfaces e os modais do dia. O CSS é único, sem split; o corte real segue sendo code-split / partir o `App.tsx`. Teto e folga inalterados.
  // 24/11/2026 (dist em lote 3, re-medição): 231_756 -> 241_020 (+9,3 KB), build limpo da main @ f00d16b57. Crescimento JUSTIFICADO pelos pedidos do dono:
  // escopo data-ui minimal (`html:not([data-ui="minimal"])`) e arte nos botões (#1264/#1266/#1268/#1273). Teto e folga inalterados.
  // 29/11/2026 (dist em lote, re-medição): 241_020 -> 251_657 (+10,4 KB), build limpo da main @ c9cbc821f. Crescimento JUSTIFICADO pelos pedidos do dono:
  // modal do correio com identidade própria (#1360), placa dourada nos CTAs (#1356) e as telas acumuladas desde 24/11. Teto e folga inalterados.
  // 30/11/2026 (dist em lote, re-medição): 251_657 -> 261_426 (+9,5 KB), build limpo da main @ e8525dbf2. Crescimento JUSTIFICADO pelos pedidos do dono:
  // Home nova do mockup (#1369), tela do mês e dicas no loading (#1368/#1372) e prêmios de acesso antecipado (#1364-#1374). Teto e folga inalterados.
  // 02/12/2026 (REGISTRO §P-CORTE-BYTES): 276_942 -> 258_811 (-18,1 KB). PAGO: ~260 regras que só componentes lazy usam (ChatBox, RankingPodium, CoachMark, LetterModal,
  // CardFrame, ElementBaseSlots, Plantio/Grove, Nightmare, Mailbox…) saíram do index.css para `src/styles/lazy/*.css`, importados pelo próprio componente (carregam com o chunk dele). Linha ABAIXADA.
  'index.css': 258_811,
  // ⚰️ 'intro-parede.mp4' (4,3 MB) saiu em 04/11/2026: a intro virou 9 painéis ilustrados animados em CSS (~2,1 MB em webp).
  // ⚰️ 'bg-forja.webp' saiu em 05/11/2026: o fundo novo da Forja (main) mede 398 KB, dentro do teto.
  // ⚰️ 'evolution-bg.mp4' (3,7 MB) saiu em 31/10/2026: a cerimônia da evolução foi refeita em CSS (o cristal, REGISTRO §208) e o vídeo foi apagado.
};

const RAIZ = resolve(__dirname, '../..');
const DIST = resolve(RAIZ, 'dist');
const ASSETS = join(DIST, 'assets');

/** `index-BmQOgiTC.js` → `index.js`; `evolution-bg-DM-tg_BX.mp4` → `evolution-bg.mp4`. */
const semHash = (nome: string) => nome.replace(/-[A-Za-z0-9_-]{8}(\.[a-z0-9]+)$/, '$1');
const tamanho = (p: string) => statSync(p).size;
const kb = (n: number) => `${(n / KB).toFixed(0)} KB`;

/**
 * Linhas de dívida que não valem mais (arquivo sumiu ou já cabe no teto), como
 * função pura sobre uma lista de nomes e um medidor — extraída (QA, rodada A,
 * 21/09/2026) para ser provada com fixture sintética, não só com o dist/ real.
 */
function dividasMortas(dividas: Record<string, number>, nomes: readonly string[], tamanhoDe: (nome: string) => number, tetoDe: (chave: string) => number): string[] {
  return Object.keys(dividas).filter(chave => {
    // Vários chunks podem compartilhar a chave sem hash (`index-*.js` é o de
    // entrada E chunks pequenos de mesmo nome, medido em 22/09/2026: 4
    // arquivos, de 438 B a 629 KB). A dívida é do MAIOR — `find` pegava o
    // primeiro da listagem e declarava a dívida paga com o chunk de 438 B.
    const reais = nomes.filter(f => semHash(f) === chave);
    if (reais.length === 0) return true;
    return Math.max(...reais.map(tamanhoDe)) <= tetoDe(chave);
  });
}
const tetoPorExtensao = (chave: string) =>
  chave.endsWith('.js') ? TETO_JS_DE_ENTRADA
  : chave.endsWith('.css') ? TETO_CSS_DE_ENTRADA
  : /\.(mp4|webm)$/.test(chave) ? TETO_VIDEO
  : TETO_IMAGEM;

const html = existsSync(join(DIST, 'index.html')) ? readFileSync(join(DIST, 'index.html'), 'utf8') : null;
const arquivos = existsSync(ASSETS) ? readdirSync(ASSETS) : [];

/**
 * Um arquivo acima do teto passa SÓ se está na dívida e não cresceu além da
 * folga. Devolve a mensagem do problema, ou `null`.
 */
function avaliar(nome: string, bytes: number, teto: number, folga: number): string | null {
  if (bytes <= teto) return null;
  const chave = semHash(nome);
  const divida = DIVIDA_ATUAL[chave];
  if (divida === undefined) {
    return `${nome}: ${kb(bytes)} > teto ${kb(teto)} e NÃO está em DIVIDA_ATUAL — arquivo novo acima do orçamento`;
  }
  if (bytes > divida + folga) {
    return `${nome}: ${kb(bytes)} cresceu além da dívida registrada (${kb(divida)} + folga ${kb(folga)}) — pague ou re-meça com justificativa`;
  }
  return null;
}

describe('orçamento de bytes (decisão #31) — lido do dist/', () => {
  it('rode `npm run build` antes: dist/index.html e dist/assets existem', () => {
    expect(html).not.toBeNull();
    expect(arquivos.length).toBeGreaterThan(0);
  });

  it('AUTOVERIFICAÇÃO: tira o hash do nome sem tirar o nome', () => {
    expect(semHash('index-BmQOgiTC.js')).toBe('index.js');
    expect(semHash('evolution-bg-DM-tg_BX.mp4')).toBe('evolution-bg.mp4');
    expect(semHash('bar-frame-96x8-C3_JefTS.webp')).toBe('bar-frame-96x8.webp');
    expect(avaliar('novo-Abcdefgh.webp', TETO_IMAGEM + 1, TETO_IMAGEM, 0)).toMatch(/arquivo novo/);
    expect(avaliar('index-Abcdefgh.js', DIVIDA_ATUAL['index.js'] + FOLGA_JS_CSS + 1, TETO_JS_DE_ENTRADA, FOLGA_JS_CSS)).toMatch(/cresceu/);
    expect(avaliar('index-Abcdefgh.js', DIVIDA_ATUAL['index.js'], TETO_JS_DE_ENTRADA, FOLGA_JS_CSS)).toBeNull();
  });

  it(`JS de entrada (index-*.js do dist/index.html) ≤ ${kb(TETO_JS_DE_ENTRADA)}, salvo dívida`, () => {
    const m = /src="\/assets\/(index-[A-Za-z0-9_-]+\.js)"/.exec(html!);
    expect(m, 'dist/index.html não referencia index-*.js').not.toBeNull();
    const nome = m![1];
    expect(avaliar(nome, tamanho(join(ASSETS, nome)), TETO_JS_DE_ENTRADA, FOLGA_JS_CSS)).toBeNull();
  });

  it(`CSS de entrada ≤ ${kb(TETO_CSS_DE_ENTRADA)}, salvo dívida`, () => {
    const m = /href="\/assets\/(index-[A-Za-z0-9_-]+\.css)"/.exec(html!);
    expect(m, 'dist/index.html não referencia index-*.css').not.toBeNull();
    const nome = m![1];
    expect(avaliar(nome, tamanho(join(ASSETS, nome)), TETO_CSS_DE_ENTRADA, FOLGA_JS_CSS)).toBeNull();
  });

  it(`toda imagem em dist/assets ≤ ${kb(TETO_IMAGEM)}, salvo dívida`, () => {
    const imagens = arquivos.filter(f => /\.(webp|png|jpe?g|gif|svg|avif)$/i.test(f));
    expect(imagens.length, 'AUTOVERIFICAÇÃO: há imagens em dist/assets').toBeGreaterThan(100);
    const problemas = imagens.map(f => avaliar(f, tamanho(join(ASSETS, f)), TETO_IMAGEM, 0)).filter(Boolean);
    expect(problemas).toEqual([]);
  });

  it(`todo vídeo em dist/assets ≤ ${kb(TETO_VIDEO)}, salvo dívida`, () => {
    const videos = arquivos.filter(f => /\.(mp4|webm)$/i.test(f));
    const problemas = videos.map(f => avaliar(f, tamanho(join(ASSETS, f)), TETO_VIDEO, 0)).filter(Boolean);
    expect(problemas).toEqual([]);
  });

  it('TESTE-DO-TESTE: arquivo grande FALSO reprova; dívida falsa sem arquivo é linha morta; nome sem hash não é mutilado', () => {
    // Imagem nova de 401 KB, sem linha de dívida → reprovada com o nome dela.
    const problema = avaliar('gigante-Abcdefgh.webp', TETO_IMAGEM + 1, TETO_IMAGEM, 0);
    expect(problema).toContain('gigante-Abcdefgh.webp');
    expect(problema).toMatch(/arquivo novo/);
    // Mídia em dívida que CRESCEU 1 byte (mídia não tem folga) → reprovada.
    expect(avaliar('index-Abcdefgh.css', DIVIDA_ATUAL['index.css'] + 1, 0, 0)).toMatch(/cresceu/); // sem mídia em dívida desde 05/11/2026: folga 0 = regra da mídia
    // Dívida registrada para arquivo que não existe → linha morta (o guard cobra a remoção).
    const medidor = (n: string) => (n === 'index-Abcdefgh.js' ? DIVIDA_ATUAL['index.js'] : 0);
    expect(dividasMortas({ 'index.js': 1, 'fantasma.webp': 999_999 }, ['index-Abcdefgh.js'], medidor, tetoPorExtensao)).toEqual(['fantasma.webp']);
    // Dívida cujo arquivo já cabe no teto → linha morta.
    expect(dividasMortas({ 'index.js': 999_999 }, ['index-Abcdefgh.js'], () => TETO_JS_DE_ENTRADA, tetoPorExtensao)).toEqual(['index.js']);
    // `semHash` não mutila nome sem hash nem hash de tamanho errado.
    expect(semHash('index.js')).toBe('index.js');
    expect(semHash('bar-frame-96x8.webp')).toBe('bar-frame-96x8.webp');
    expect(semHash('a-abc.js')).toBe('a-abc.js');
  });

  it('dívida registrada é a REAL — linha de arquivo que já cabe no teto (ou sumiu) sai da lista', () => {
    const mortas = dividasMortas(DIVIDA_ATUAL, arquivos, f => tamanho(join(ASSETS, f)), tetoPorExtensao);
    expect(mortas, 'dívida paga (ou arquivo apagado): tire a linha de DIVIDA_ATUAL').toEqual([]);
  });

  it('⚰️ #32 (21/09/2026): dist/assets não tem PNG — o build emite WebP e reescreve as referências', () => {
    // `scripts/convert-to-webp.mjs` converte, reescreve e apaga o PNG. Se um
    // PNG sobrou, ou a conversão falhou (o script sai com 1) ou alguém
    // reintroduziu o "alongside originals" — 100 MB de dist/ por build.
    expect(arquivos.filter(f => f.endsWith('.png'))).toEqual([]);
    const js = arquivos.filter(f => f.endsWith('.js')).map(f => readFileSync(join(ASSETS, f), 'utf8'));
    const refsPng = js.flatMap(c => c.match(/\/assets\/[A-Za-z0-9_-]+\.png/g) ?? []);
    expect(refsPng, 'bundle ainda pede .png de /assets/ — a primeira visita (sem SW) receberia 404').toEqual([]);
  });
});
