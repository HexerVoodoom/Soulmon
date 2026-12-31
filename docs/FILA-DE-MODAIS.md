# Fila de modais — quem dispara o quê, e em que ordem (14/10/2026; ordem reconferida com o código em 09/12/2026)

> **Pedido do dono (voz, 14/10/2026), bug real do beta-2:** "Tá dando bugs com esses modais novos, quando sobe de nível ou
> quando começa um dia novo. Às vezes sobrepõe um modal com o outro, trava e o fluxo todo quebra. Exemplo: começou um dia
> novo, subiu de nível, apareceu um modal de um mapa e o de se comprometer com as três tarefas, e quebrou tudo. Fechei o
> jogo, abri de novo, veio um modal, depois outro modal do mapa. Tem que ter uma ordem de prioridade para não haver
> sobreposição."
>
> Decisão: `REGISTRO-DE-DECISOES.md` §42. Código: `src/utils/presentationQueue.ts` (regra pura),
> `src/hooks/usePresentationQueue.ts` (liga ao React), `src/components/PresentationSlot.tsx` (moldura segura). Régua:
> `presentationQueue.test.ts`, `usePresentationQueue.test.tsx` (inclui o cenário exato do dono),
> `filaDeAvisos.contract.test.ts`.

## 1. A regra, em quatro linhas

1. **UM item visível por vez.** `pickPresentation(ready, current, failed)` devolve um id; o resto espera.
2. **Prioridade explícita** (`PRESENTATION_ORDER`, abaixo). Quando o atual fecha, entra o mais prioritário dos que esperam.
3. **Quem está na tela NÃO é expulso.** Antes, a cadeia `interstitial` era recalculada a cada render e um item mais
   prioritário que ficava pronto DEPOIS desmontava o que a pessoa lia (o resumo do dia perdia a página, o check-in perdia o
   que ela marcou). Agora o atual fica até fechar. Única exceção: o ocioso (`welcome`).
4. **Nada trava a fila.** Erro de render, chunk que não carrega (8 s) e fechamento que lança viram `fail(id)`: o item é
   pulado até a próxima abertura do app e o próximo entra. O voltar do Android fecha o item da tela pelo caminho "pular" do
   dono dele.

## 2. A ordem (do mais urgente ao mais leve)

> **Atualizada em 19/10/2026 (dono; REGISTRO §110/§111; D-64).** A tabela abaixo é a ordem VIGENTE; o §2b explica o início de dia (acordar, teto de 3, o que sai).

| # | id | O que é | Dono do "visto" (gravado AO MOSTRAR) | Fecha por |
|---|---|---|---|---|
| 1 | `welcomeTour` | **DESLIGADO pelo dono em 17/11/2026 (nunca abre sozinho; replay manual em Configurações > Ajuda)** — tour do corvo (primeiro uso) | `STORAGE_KEYS.WELCOME_TOUR_SHOWN`, ao fechar (uma vez por aparelho; só quem nunca concluiu nada) | "Let's go" / Skip / Esc / voltar |
| 1b | `homeCoach` | mini-tutorial da Home com a Ambra (25/11/2026; `utils/homeCoach.ts` + `components/coach`): só no dia do onboarding e sem nada concluído; véu + luva; cada passo avança pelo gesto real; segura a fila até acabar | `coachSeen` (`home:ambra`) no save, ao mostrar | último passo / Pular / Esc / voltar |
| 1c | `skinCoach` | tutorial de trocar a skin da Home (`components/coach/SkinCoach`): UMA vez na vida, só fora do dia do onboarding, com a skin `rosa` na mão e não equipada | `coachSeen` (`home:skin`), ao MOSTRAR | `onFim` / voltar |
| 2 | `triage` | "Arrumar a pilha" — a ÚNICA aberta por toque | nada (o gesto é o pedido) | resolver / fechar / voltar |
| 2a | `valorFeito` | "Quanto você fez?" (SPEC-v5 §3b): só por toque, no "Ajustar" do toast do check de hábito com meta | nada (o gesto é o pedido) | Salvar / Manter a meta / voltar |
| 2b | `dungeonReturn` | beta3 A2: o Soulmon VOLTOU SOZINHO da masmorra (energia/HP acabou) — modal CENTRALIZADO com o que rendeu; aviso de gesto, sem classe de início de dia | nada (a conta já foi acertada em `dungeonAway` ao voltar) | Ótimo / voltar |
| 2c | `feiraEvento` | Feira do Chefe (28/10/2026, `docs/PLANO-FEIRA-CHEFE.md`): a VOLTA da Missão encontrou um mistério (chefe com "Atacar", desafio do dia ou dia calmo com agradecimento a colher) — `FeiraEventoSheet` centralizado; aviso de gesto, sem classe de início de dia; INERTE com a Feira desligada (servidor sem `evento`) | `STORAGE_KEYS.FEIRA_EVENTO_VISTO` (`<k>:<kind>:<dia>`), gravado ao MOSTRAR; a sala da Feira reabre à mão | Fechar / voltar |
| 2d | `evoStats` | `EvolutionStatsModal` (05/11/2026, dono): depois da cerimônia de evolução PARA CIMA, "antes → depois (+N)" de Vida, Ataque, Defesa e Velocidade (`utils/evolutionStatsDelta.ts`, a derivação do combate); delta 0 = "+0"; nunca há "−N" (evoluir nunca reduz, REGISTRO §229). Aviso de gesto, fora do teto; antes do `evolveTask`; não dispara em queda nem em "Trocar forma" | nada (instantâneo efêmero escrito pelo `handleEvolve`, não vai para o save) | Ótimo / fora / voltar |
| 2e' | `habitLevelUp` | `HabitLevelUpCelebration` (23/12/2026, dono; folha em `E:\Soulmon-assets\habito-lvup-2026-12-23`): tela cheia de um hábito que ACABOU de subir de nível — raios, arte do nível novo (`utils/habitoNivelArte.ts`, igual para todos; nível sem arte usa a mais alta), nome, LV, meta nova (dado real do hábito; sem meta = sem caixa), "Keep going" e o Soulmon atual com um pulinho; som `playLevelUp`. Nasce do gesto de aceitar o `catalogLevelInvite` e só se o nível sobe de fato (LV3 já no teto: nada). Aviso de gesto, fora do teto, entra no lugar do convite que fechou | nada (instantâneo efêmero do App, não vai para o save; o nível já está no save) | Keep going / Esc / voltar |
| 2e | `elementoNovo` | `ElementosNovosModal` (15/11/2026, dono; REGISTRO §396 e §401): a CARTA preta grande (igual para todos): ícone, nome e, nos compostos, a fileira dos componentes; SEM frase de poção. Um elemento = OK habilitado, sem setas; vários = UM modal em carrossel (setas 44 px, deslizar, pontinhos, "1 de N") com o OK DESATIVADO até ver todas as cartas; X no topo sempre. Dispara quando `defeatedElements` cresce (evolução, luta, Feira). Só no FIM da atividade: nunca dentro de Arena/Exploração/Jogos; o que veio de luta espera Home/Mapa/menu. Última peça da evolução: espera cerimônia, `evoStats`, `evoRecap` e `evolveTask`. Retroativo (idempotente). Aviso de gesto, fora do teto, logo depois de `evoStats` | efêmero (`elemVistosRef` no App), gravado AO MOSTRAR para todos do lote (fechar cedo nunca reabre); a Biblioteca guarda o "NEW" | X / OK / Esc / voltar |
| 2f | `bbDemora` | aviso "está demorando" do bebê exclusivo (01/12/2026): só na Home, sem cerimônia aberta; nunca por cima de outra folha | ver notas abaixo | OK / voltar ("vou esperar") |
| 3 | `nightmare` | pesadelo do dia (jogável) — a PRIMEIRA coisa depois de acordar o Soulmon, a qualquer hora (§149; só com noite registrada; espera a masmorra/missão; se acordou por conclusão, entra depois da celebração); NUNCA junto do sonho. **O sonho usa ESTE mesmo id (20/12/2026, REGISTRO §SONHO-UNICO):** sorteio `dream` ou noite avulsa de manhã → aviso "Seu Soulmon está sonhando" (`DreamInvite`) → tela cheia (`DreamScene`) onde ele acha o item | `markNightmareFought` (a noite lutada); no sonho, a Honra por `claimGoodDreamNow` e a cena vista em `STORAGE_KEYS.MORNING_DREAM_SHOWN` | "Bom dia" / voltar; no aviso do sonho, "Agora não"/voltar adia sem gastar |
| 4 | ~~`dream`~~ | ⚰️ **acabou em 20/12/2026** (dono: sonho é sempre tela cheia). O modal "Bom dia!" saiu; o item do sonho é coletado em silêncio (uma vez, por `lastDream` do save) e revelado na cena do slot 3 | — | — |
| 5 | `dailyReport` | resumo do dia: modal CENTRALIZADO "como foi ontem" + corações **+ o humor (5 carinhas, UMA vez, na mesma tela)**; depois a aventura ("From Yesterday's Adventure", com o NPC do scroll; o conteúdo é o `StrollFind`, a mesma peça da folha do Passeio, ligada ao scroll escolhido ontem — §66); depois "hoje" (só convite/memórias, quando houver) | `STORAGE_KEYS.DAILY_REPORT_SHOWN = report.date`, no `onShow`; `lastDayReport.heartsAnimSeen` marca a animação do coração | "Começar o dia" / ✕ / Esc / voltar |
| 5b | `evoRecap` | barra da evolução enchendo (REGISTRO §190): 2ª página do resumo, MESMA vaga do teto; só com progresso | `lastDayReport` (animação vista) | fecha com o resumo / voltar |
| 6 | `areaIntro` | **DESLIGADO pelo dono em 17/11/2026 (não abre mais na 1ª visita)** — NPC apresenta o prédio SÓ na PRIMEIRA ENTRADA nele (`visitarPredio`): tela cheia, `NpcSequence`. Nunca no level-up nem ao abrir o Mapa | `areaIntrosSeen` (id do prédio), gravado na hora em que a intro abre; save antigo é semeado com os prédios já abertos (não reapresenta) | toque na última fala / Pular / Esc / voltar |
| 6b | `mapTutorial` | **DESLIGADO pelo dono em 17/11/2026 (nunca abre sozinho)** — tutorial do mapa (`MapTutorial`, na `NpcSequence`): o corvo abre e cada área é uma fala do NPC dela, listando os prédios. SÓ na 1ª abertura do Mapa, depois do tour | `mapTutorialSeen` no SAVE, gravado ao MOSTRAR (REGISTRO §51; save antigo com progresso é semeado como visto) | toque na última fala / Pular / Esc / voltar |
| 7 | `catalogOnboarding` | "Add tasks to list" — escolher as primeiras metas (modal CENTRALIZADO; as sugestões nascem DESMARCADAS, §66) | `markCatalogOnboardingSeen`, ao confirmar (ritual com RESPOSTA) | confirmar (sem "pular", decisão C11) |
| 8 | `dayGoals` | **"HOJE" (REGISTRO §111): metas + compromisso num modal só.** Caixas desmarcadas com os hábitos/tarefas JÁ cadastrados que caem hoje; as TAREFAS marcadas viram o foco (até 3, ontem primeiro); a oferta reduzida de 5 minutos continua | `dayPlan` (save) e `lastCheckInDate`, gravados AO MOSTRAR (`{ day, offered, picked: [], confirmed: false }`) | Confirmar / "Hoje não, obrigado" / ✕ / Esc / voltar (sem confirmar = lista vazia + convite, não reabre no dia) |
| 8b | `checkIn` | `MorningCheckIn` — o compromisso SOZINHO, só quando não há "Hoje" (plano do dia já confirmado, save migrado): é UM modal com o 8, nunca os dois | `lastCheckInDate`, ao mostrar (ritual com RESPOSTA) | Definir / Pular / voltar |
| 8c | `fundador` | Aviso do Conjunto Fundador (24/11/2026, REGISTRO §523): popup central do prêmio ganho; **item da fila, nunca por cima de outro modal** (antes ia ao `<body>` por cima e ficava inerte sob o focus-trap do modal de baixo: ✕ e Fechar não respondiam). Só na Home, sem a retrospectiva nem o intro de bônus na frente. Fora do teto de 3 | `fundadorAvisados` (save, aditivo), gravado ao FECHAR só o que estava na tela | Equipar / Fechar / ✕ / voltar |
| 8d | `earlyAccess` | Prêmio do early access (29/11/2026): popup central do prêmio ganho por dias ativos de dezembro, confirmado pelo servidor; um por prêmio, só na Home, logo depois do Fundador. Fora do teto de 3 | `eaAvisados` (save, aditivo), gravado ao FECHAR | Equipar / ✕ / voltar |
| 9 | `levelUp` | `LevelUpOverlay` (+ "Now Open") — **celebração: DEPOIS do início de dia, só se sobrar vaga no teto de 3** | `lastCelebratedLevel` via `applyLevelUpCelebrated`, no `onShow` (restaura energia/HP 1×) | toque / voltar |
| 10 | `evolveTask` | `EvolveTaskModal` — "crie mais atividades" depois de evoluir (celebração, mesmo teto) | nada (derivado da evolução) | criar / fechar / voltar |
| 11 | `groveMilestone` | marco do Bosque da Guilda (celebração, mesmo teto) | `acknowledgeGroveMilestone` | toque / voltar |
| 11a | `messenger` | aviso "chegou carta" do Papus (`MessengerSequence`, celebração). **Desde 14/11/2026 (dono, REGISTRO §390): só na 1ª carta da VIDA da conta**; da 2ª em diante nenhum pop-up, só a bolinha vermelha do ícone da caixa (`mailPopupToShow`, `utils/mensageiro.ts`) | `areaIntrosSeen` ganha `npc.mensageiro` ao MOSTRAR (save: vale em qualquer aparelho); conta como visto também o anúncio antigo do aparelho (`MAIL_ANNOUNCED`) ou carta já lida na caixa | toque na última fala / Pular / voltar |
| 11a' | `formaCoach` | tutorial de troca de forma com a Vesca (26/12/2026; `utils/vescaCoach.ts` + `components/coach/VescaCoach`): Home livre, UMA vez, quando há outra forma no MESMO nível (galho liberado ou 2+ elementos em `formasAlt`), inclusive em save antigo; um tutorial por abertura; fora do teto; o Soulmon dormindo o segura | `coachSeen` (`forma:vesca`), ao MOSTRAR | último passo / Pular / Esc / voltar |
| 11a'' | `pocaoCoach` | tutorial da primeira poção elemental com a Vesca (26/12/2026; mesmos arquivos do `formaCoach`): Home livre, UMA vez, com uma poção que criaria uma forma nova AGORA (`planPotionForm` aceita e a arte não existe) e conta paga; BB, Rookie e cristal esperam sem gastar o "visto" | `coachSeen` (`pocao:vesca`), ao MOSTRAR | "Dar a poção" / Pular / Esc / voltar |
| 11b | `vescaSurvey` | pesquisa da Vesca abrindo sozinha UMA vez por rodada (toda conta com save na nuvem; 2ª rodada, 27/12/2026): fora do teto; só o Soulmon dormindo a segura | `grants.pesquisaVescaAuto2_2026_12`, ao MOSTRAR | ver notas abaixo |
| 11c | `diaAtipico` | "Foi um dia atípico?" (SPEC-v5 §4.2): à noite (a partir de 2 h antes do início da janela de sono) ou com o Soulmon dormindo, sem nada marcado no dia e com uso na semana (2, seg-dom); NÃO é segurado pelo Soulmon dormindo | a própria lista `diaAtipico` (respondido = não volta) | Sim/Não + escala / Agora não (adia, não gasta) / voltar |
| 12 | `catalogLevelInvite` | convite de subir/descer o nível de um hábito — **FORA do início de dia** | `lastCatalogLevelInviteDayKey` | aceitar / recusar / voltar (= recusar) |
| 13b | `stepsInvite` | convite curto da contagem de passos (§283): pronto só com contador no aparelho, `stepsConsent` ausente e onboarding concluído — **na primeira entrada, mesmo com início de dia** (entra depois dele; spec 29/11/2026). "Agora não" leva ao cartão dos passos nas Configurações | `handleStepsInviteAccept` / `handleStepsDecline` | só os dois botões (mesmo peso) — voltar não fecha |
| 13b' | `visitaLugar` | convite de um lugar de Além dos Portões (`utils/lugares.ts`, REGISTRO §ALEM-DOS-PORTOES): Home, onboarding feito, fora da demo, lugar aberto por data, sem visita. Um lugar por abertura do app. Aceitar abre a visita em tela cheia na MESMA vaga. Mesma classe do `weekendInvite` | `grants['lugar-<id>']`, ao MOSTRAR | Visitar / Agora não / voltar (= Agora não). A porta permanente é a aba Evento das Missões (gesto, fora da fila) |
| 13c | `weekendInvite` | convite do 1º sábado (06/12/2026): sábado do dia do jogador, Home, onboarding feito, fora da demo, sem `grants['weekend-invite']` (gravado ao MOSTRAR; uma vez na vida). Mesma classe do `stepsInvite` (depois do início de dia, fora do teto; Soulmon dormindo segura). Aceitar abre o criar-tarefa com sábado e domingo marcados; ao salvar uma, o MESMO id reabre em `mode="more"` ("Criar outra?") pela fila, nunca solto | `WeekendInviteModal` (aceitar/recusar) | só os dois botões; voltar do Android = "Agora não" |
| 13d | `groveColheita` | a Lilia convida a colher o fruto do Grove (D-137): Home, onboarding feito, fora da demo, `useGroveEstado().colhivel` (QUALQUER árvore completada do clã com fruto por colher: `trees[].canHarvest`, a corrente ou de estação passada, 1 fruto por árvore por semana; some só quando as colhi todas; servidor antigo: a planta corrente madura). No máx. 1×/dia por jogador (`soulmon-grove-colheita-convite`, `<saveId>|<dia>`, gravado ao MOSTRAR). Mesma classe do `weekendInvite` (fora do teto; Soulmon dormindo segura). "Colher" abre o Grove (`requestGoToBuilding('hall.grove')`) | chave local acima | "Colher" / "Agora não" (só texto) / voltar (= "Agora não") |
| 14 | `unlockToast` | BALÃO não bloqueante "<Prédio> desbloqueado em <local>" (vários do mesmo level-up num só), PT/EN; NÃO é sticky: qualquer modal pronto o substitui | o level-up (`lastCelebratedLevel`): os ids vêm de `buildingsUnlockedBetween(from, to)` do evento | toque / 6 s |
| 14b | `noticeToast` | BALÃO não bloqueante de aviso acionável (refeição, Refúgio, termos, triagem, recomeço; toque abre a folha de Avisos), PT/EN, 1× por dia cada, NÃO sticky | `soulmon-notice-toast-seen` (`<dia>|<chaves>`), gravado ao MOSTRAR | toque / 6 s |
| 15 | `welcome` | OCIOSO: instalar a PWA / pedir notificação; decide sozinho se tem algo a dizer; **não aparece no início de dia** (nem o priming de push do slot de avisos) | flags próprias | — |

### 2b. O INÍCIO DE DIA (19/10/2026, dono — REGISTRO §110 e §111; D-64/D-66/D-67/D-68)

1. **(0) Acordar o Soulmon — gesto, NÃO modal.** Na 1ª abertura de CADA dia, para todos, o pet aparece dormindo na Home e o botão "Acordar" do deck (1 toque, mudo) o acorda. É estado de APRESENTAÇÃO (`utils/dayWake.ts`, marca local `DAY_WOKE`): o sono real (`isSleeping`: dreno de coração, cocô, janela de descanso) NÃO muda, e "noite sem registro é neutra" continua. Até acordar, só as ações do PET e dos JOGOS param (aviso curto + atalho "Acordar"); concluir tarefa/hábito SEMPRE funciona (app, widget, desktop) e acorda sozinho.
2. Enquanto dorme à espera, a fila segura (`holdDayStart`) o início de dia, as celebrações e os convites; o que nasce de gesto (triagem, intro de prédio, mapa) e o onboarding passam.
3. **Acordou → (1) pesadelo OU sonho (nunca os dois) → (2) resumo de ontem COM o humor → (3) "Hoje" (`dayGoals` + `checkIn` fundidos).** TETO de 3 modais por abertura.
3b. **Pesadelo, regra de 20/10/2026 (§149, `utils/nightmareWake.ts`).** É a primeira coisa do dia do jogador, a QUALQUER hora (sem portão de relógio), e só com noite registrada no horário. Se o Soulmon acordou sozinho por concluir tarefa/hábito, o pesadelo entra DEPOIS da celebração, na próxima vez que a Home ficar livre (5 s depois, estando na Home): a conclusão nunca é interrompida. Soulmon na Masmorra ou em missão da guilda: o pesadelo espera ele voltar no mesmo dia; virou o dia, expira sem custo. Pode pular sem custo (HP, Bits e energia iguais). Dia 1, demo e onboarding incompleto: sem pesadelo. Dia de sonho bom usa o mesmo slot.
4. **Celebrações** (`levelUp`, `evolveTask`, `groveMilestone`) entram DEPOIS e só se sobrar vaga no teto; senão ficam para a próxima abertura (nada é perdido: cada uma só marca "visto" ao ser MOSTRADA). **Exceção (D-125):** o level-up nascido de GESTO depois da abertura (XP ganho na sessão) fica fora do teto (`ctx.live`); e um level-up que chega com o display aberto é encadeado ao fechar (`levelUpToChain`).
5. **Convites e configuração** (`catalogLevelInvite`, o priming de push, o `welcome` ocioso; o horário de dormir virou passo do onboarding) SAEM do início de dia: só numa abertura em que nada do início de dia/celebração foi mostrado nem está pronto.

Dependências por ordem: a escolha de metas espera o resumo do dia; o "Hoje" (`dayGoals`) espera o resumo e o mapa (só abre depois de o resumo ter sido visto: `DAILY_REPORT_SHOWN`) e já inclui o compromisso; o modal "crie mais atividades" só depois da cerimônia de evolução
(`evolutionCeremony === null` está no "pronto" dele). As regras do início de dia (acordar, teto, pesadelo × sonho, "Hoje" único, convites fora) são PURAS em `utils/presentationQueue.ts` e testadas em `presentationQueue.test.ts`.

> **Onboarding (§81, 15/10/2026):** a fila é INERTE enquanto `!hasCompletedOnboarding` (`readyFor(demo || !hasCompletedOnboarding, ...)` em `App.tsx`). A Ambra, o ovo, o modal de compra e a confirmação da demo são do `SoulmonOnboarding` (nascem de gesto ou de passo do ritual), e a fila não grava "visto" nem toma o voltar por item que não aparece.

## 3. Persistência (o bug "abri de novo e vieram dois modais do mapa")

* **Regra:** o evento é marcado como VISTO **ao ser mostrado** (`onShow` da fila, uma vez por entrada na tela), não ao
  fechar. Fechar o app no meio não faz o mesmo evento voltar.
* **Antes:** `areaIntrosSeen` só era gravado em "Depois"/"Ir lá"; `DAILY_REPORT_SHOWN` só em `handleCloseDailyReport`;
  `lastCelebratedLevel` só no toque do overlay. Fechar o jogo com o relatório ou o mapa abertos devolvia tudo na abertura
  seguinte — e com vários prédios pendentes vinham um modal por prédio.
* **O que foi mostrado mora num instantâneo** (`levelUpShown`, `introShown`, `unlockToastIds`): a marca de "visto" faz o evento de origem
  sumir, e o item que está na tela não pode sumir junto.
* **Evento que NÃO chegou à tela** fica pendente e volta uma única vez — quando for mostrado, ganha a marca.
* **Rituais com RESPOSTA** (`catalogOnboarding`, `checkIn`) seguem pendentes até a resposta: não são "avisos", são o
  compromisso em si (o check-in é no máximo 1×/dia por `lastCheckInDate`, gravada ao MOSTRAR). O item `checkIn` só depende de `MORNING_COMMITMENT_ENABLED` (§53), não de `CHECKINS_ENABLED`.
* **Campo novo no save desde o §66:** `dayPlan` (o contador do `fuzz2` foi a 134); antes disso a fila não persistia nada. A fila em si não persiste nada.
* **Custo aceito:** o app morto no instante em que o item entrou na tela perde aquele item (era a troca pedida: nunca
  repetir). O resumo do dia não se perde de verdade: os números ficam em `lastDayReport` e na tela de Evolução.

## 4. O que NÃO está na fila, e por quê

| Superfície | Quem dispara | Por que fica de fora |
|---|---|---|
| `EvolutionCeremony` (z 500) | `setEvolutionCeremony` (gesto de evoluir) | acompanha o gesto do usuário; nada mais está aberto quando ele evolui |
| `MilestoneCeremony` (z 300, marco de hábito) | conclusão de um hábito | idem; "comemorar depois não é comemorar" |
| `ProtectProgressModal` | `protectPrompt` | já espera a fila esvaziar (`interstitial === 'welcome'`), reativo |
| `AgendaSheet` ("Planejar o dia", grade do dia) | toque do usuário (hábito "Planejar o dia") | nasceu de um gesto; o toque não passa por baixo de um modal aberto. Sem "visto", sem prioridade |
| `UnlockAccountModal`, `RebirthModal`, `PostponeNudgeSheet`, `CheckInSheet`, `MissionsSheet`, `AvisosSheet`, `DungeonBusyModal` | toque do usuário | nasceram de um gesto; o usuário não consegue tocar sob um modal aberto |
| Drops da masmorra, cartão "enquanto você esteve fora" (`dungeonAway`) | dentro da tela da Masmorra | vivem NA tela dela (`DungeonGame`), nunca por cima da Home |
| `XpGainDisplay`, `Toaster`, `Celebration` (dia completo) | evento | não são diálogos: não pegam foco nem bloqueiam |
| Slot de avisos da Home (`avisos[]`: HP, incubação, semanal, triagem, termos…) | efeito | é a "fila 2" do manual 03 §3.2, que mostra só `avisos[0]` e não é modal |

## 5. Como acrescentar um item novo

1. Acrescente o id em `PRESENTATION_ORDER` na posição que a prioridade pede (e em `filaDeAvisos.contract.test.ts`).
2. No `App.tsx`: uma chave em `ready` do `usePresentationQueue`; o ramo de `onShow` (grave o "visto" aqui) e de `onDismiss`
   (o caminho de "voltar/pular"); o ponto de render `{interstitial === '<id>' && <PresentationSlot …>}`.
3. Declare a CLASSE dele em `utils/presentationQueue.ts` (REGISTRO §111): início de dia (`DAY_START_IDS`: entra depois de acordar e nunca é adiado pelo teto), celebração (`CELEBRATION_IDS`: só se sobrar vaga no teto de 3) ou convite/config (`INVITE_IDS`: fora do início de dia). Sem classe, ele vale como aviso de gesto (sempre elegível). Atualize `presentationQueue.test.ts`.
4. Nunca monte um modal da Home fora disso sem a justificativa da tabela da §4.

## 6. Intro de NPC / mapa (`NpcSequence`)

Componente genérico (`src/components/NpcSequence.tsx`): recebe `lines: {speaker, art, text}[]` e devolve `'done' | 'skip'`.
Dispara só na primeira entrada em cada prédio/NPC. Tela cheia, NPC grande (`min(135vw, 82dvh)`), janela de texto embaixo, SEM "continuar"/"depois"; toque em qualquer lugar
avança, na última fala o toque fecha, "Pular/Skip" no canto superior ESQUERDO (≥ 44 px, safe-area) encerra tudo; Enter/Espaço
avançam, Esc e o voltar do Android pulam. O `AreaIntro` o usa; o tutorial do mapa (outra sessão,
`feat/dungeon-nv1-tutorial-mapa`) deve usá-lo também em vez de criar outro.

## 7. Nota: missão especial diária

O cartão "Especial do dia" (`SpecialMissionCard`) é inline na folha Missões, aba Diárias. Não é modal e não é item da fila. Sem "!", sem som, sem resgate (REGISTRO §106).

> **Feira de verdade (10/11/2026):** usa a MESMA vaga `feiraEvento` (2c): quando a volta traz `feiraLoja`, ela é o que abre (`FeiraLojaSheet`), no lugar do mistério; "visto" ao MOSTRAR em `FEIRA_EVENTO_VISTO` (`loja:<dia>`). Nunca os dois juntos.

**17/11/2026 (dono):** no PRIMEIRO dia (cartão `firstDay` de pé) `catalogOnboarding`, `dayGoals` e `checkIn` ficam fora da fila (`primeiroDiaAtivo` em `App.tsx`); o Stroll não é oferecido no 1º dia (linha do menu de Missões e marca "!" omitidas).

- `vescaSurvey` (01/12/2026): pesquisa da Vesca, toda conta com save na nuvem, uma vez por rodada (`grants.pesquisaVescaAuto2_2026_12`, gravada ao mostrar); depois de `messenger`, antes de `catalogLevelInvite`; segurada pelo Soulmon dormindo, pela abertura e pelo cristal.
- `bbDemora` (01/12/2026): aviso "está demorando" do bebê exclusivo; depois de `elementoNovo`; só na Home, sem cerimônia aberta; voltar = "vou esperar".
