# S38b — Calabouço roguelike: combate só nos boss + minigame de planejamento (inspirado no "Dolly")

> Status: **REVISADO em 02/12/2026 (correção do dono)**. ⚠️ **"Dungeon" = o CALABOUÇO roguelike diário** (`RogueDungeon.tsx`, `utils/rogueDungeon.ts`, `rogueDungeonSave.ts`; 3 andares × 5 desafios, caminhos `combat`/`puzzle`/`minigame`/`explore`), **NÃO a Fenda Sem Fim** (`DungeonGame.tsx`, descida automática — fica como está; um PR que a mexeu, #1515, foi fechado por engano de alvo). A spec 9.2 "Dungeon adiada" é superada pelo pedido de 26/11. Sem código.

## 0. Aviso honesto sobre o Dolly

Link do dono: `braingymmer.com/en/brain-games/dolly/play/` ("Catch as many sheep as possible!", treino de **planejamento e tomada de decisão**).
Abri o jogo no navegador embutido **sem aceitar o banner de cookies** (só há "Ok", que aceita rastreio). A tela de instruções ficou **vazia** (o motor do jogo vem de um CDN que não carregou sem o consentimento) e o HTML não traz as regras. Então **não vi as regras reais**. O que está confirmado: pastoreio de ovelhas num cenário de campo, objetivo "pegar o máximo de ovelhas", categoria planejamento.
Por isso a §2 **não copia regra**: propõe uma mecânica própria dentro do mesmo gênero (planejar antes de agir). Se o dono quiser algo mais fiel, ele descreve as regras em 2 frases (ou aceita os cookies ele mesmo e me conta).

## 1. Item (a) — Calabouço: combate só nos boss (menor entrega)

**Hoje** (`rogueDungeon.ts`): 15 passos (3 andares × 5). Em cada passo o jogador escolhe 1 de 3 caminhos sorteados entre `combat`/`puzzle`/`minigame`/`explore` (`pathsFor`); o combate é **obrigatório no 3º e no 5º passo do andar** (`isForcedCombat`), e o 5º é o inimigo mais forte (`foeRefFor`, slot +2). Não existe tipo "boss" no código (confirmado em `docs/PROMPTS-CARDS-DUNGEON-2026-10-29.md`). Os desafios não-combate já existem (`CHALLENGE_POOL`: Zip/Selo, Elemental Fusion/Obstacle Run/PPT/Soul Barrage, Eco) e o HP só muda em combate.

**Proposta (menor):**
- **Passos 1–4 de cada andar: sem combate.** `pathsFor` sorteia os 3 caminhos entre `puzzle`/`minigame`/`explore` (são exatamente 3, então os 3 cards são sempre esses). Nada de combate opcional.
- **Passo 5 de cada andar = BOSS**: um único card "Chefe / Boss" (sem escolha), o combate que já existe hoje no 5º passo (slot +2 de `foeRefFor`); o boss do andar 3 é o final da incursão. Reaproveita `RogueFight` e a arte do card de combate; sem tipo novo no save (`PathKind` continua com `combat`).
- **3 chefes por incursão** (1 por andar) em vez de 6 combates. Se o dono preferir **um só chefe, no fim do andar 3**, os andares 1–2 ficam 100% sem combate (decisão 1 abaixo).
- **O que substitui os combates comuns:** os desafios não-combate que já existem (nenhum minigame novo é necessário); o "Redil" (§2) entra depois em `CHALLENGE_POOL.puzzle`.
- **Bônus** (`power`/`vigor`/`heal`) continuam depois de cada vitória e passam a valer só para os chefes.
- **Recompensa dentro dos tetos:** nenhum Bit/Honra novo. Cada desafio vencido segue valendo `rogueWinValue` (1,6) e o andar concluído `ROGUE_FLOOR_BONUS` (3); o score máximo continua **33** (`ROGUE_MAX_SCORE`, espelho do servidor `functions/api/_rankings.js`); Bits seguem sob `BITS_PER_CATEGORY_PER_DAY` (75/dia) e o teto geral de 150. Sem mudança de servidor.
- **Balanço (obrigatório no PR):** com menos combates a incursão fica mais fácil (hoje ~66,5% completam, faixa do dono 60–75%, `ROGUE_FOE_RAMP`); recalibrar a rampa do chefe (`stepsPerFloor`/`flat`) e a utilidade do HP/bônus pela simulação de balanço existente, mirando a mesma faixa. É a parte arriscada.
- **Compat:** sem campo novo no save (a regra vive em `pathsFor`/`isForcedCombat`); uma incursão salva no meio do dia só muda a partir do próximo passo (sorteio por dia+passo). Rollback = reverter o PR.
- Tamanho: 1 PR pequeno em `rogueDungeon.ts` + `RogueDungeon.tsx` (rótulo "Chefe/Boss"), testes `rogueDungeon*`/`qa.masmorraFoco` atualizados e a recalibração. Aceite: passos 1–4 sem combate; 5º passo = boss; score máx 33; taxa de conclusão simulada 60–75%.

## 2. Item (b) — minigame de planejamento (proposta, nome provisório "Redil" / *Fold*)

**Ideia (própria):** num campo em grade pequena (6×6), 4–6 criaturinhas Soulmon "errantes" (as de `DUNGEON_LINE_SPRITES`, nunca o pet do jogador) andam por regras **visíveis e previsíveis** (ex.: cada uma segue uma rota circular ou foge 1 casa da cerca mais próxima). O jogador, **antes de começar o relógio**, posiciona um número limitado de **cercas/cabos** e escolhe a ordem em que fecha as pontas; depois assiste à rodada e vê quantas criaturas ficaram presas no redil. Várias rodadas, dificuldade crescente (mais criaturas, menos cercas). O mérito é **planejar a ordem e a posição**, não reflexo.
- Identidade Soulmon: cercas são cabos de cobre com cristal turquesa discreto (UI/jogo = categoria "USAR" da regra de identidade); as criaturas mantêm o elemento delas, sem motivo de identidade nelas. Sem ovelha, sem cenário nem arte do BrainGymmer: nada de arte/marca de terceiro.
- Sessão: 3 min, 5 rodadas, sem pressão de tempo por ação (alinha com o produto: não cobra).
- **Recompensa dentro dos tetos:** só Bits, na categoria "jogos" (`BITS_PER_CATEGORY_PER_DAY` = 75, e o teto geral `MINIGAME_BITS_PER_DAY` = 150): ex. 2 Bits por criatura presa, máx. 20 por sessão, excedente só corta o Bits (REGISTRO §456). Sem Honra, sem Créditos, sem item. Nada novo de Bits fora dos tetos.
- Catálogo: entra como desafio do Calabouço em `CHALLENGE_POOL.puzzle` (ao lado de Zip/Selo) e, se o dono quiser, também como card do hub de jogos; id novo `redil`; nasce **mudo** (R-NOVA, sons só por gesto); entrada por energia **zero** (como os outros minijogos), diário contado em `minigameBits.cat`.
- Escopo técnico: componente novo + função pura de simulação (determinística por semente, para teste), sem save novo (melhor pontuação pode reaproveitar o contador de recordes dos jogos). PT+EN.
- Fora do escopo: ranking, PvP, loja, arte nova de criatura.

## 3. Decisões do dono (modal)
Já decididas em 02/12: (b) o dono descreverá as regras do Dolly — o Redil só começa depois; recompensa do minigame ≤ 20 Bits/sessão (2 por criatura), dentro dos 75/dia, só Bits.
**Pendentes para modal (item a, Calabouço):**
1. Chefe **no fim de cada andar (3 chefes)** ou **um só no fim do andar 3**? (recomendado: 3 chefes — um clímax por andar e muda menos)
2. Os passos 1–4 oferecem os **3 tipos não-combate** (puzzle/minigame/explore) no lugar do combate? (recomendado: sim, nada novo a construir)
3. Aceita recalibrar a rampa do chefe para manter 60–75% de conclusão (faixa atual)? (recomendado: sim)
