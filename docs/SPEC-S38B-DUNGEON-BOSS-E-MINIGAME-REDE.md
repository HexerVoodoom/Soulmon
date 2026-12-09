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

## 2. Item (b) — minigame Hunt (id `redil`) — ATUALIZADO em 09/12/2026

> A proposta original desta seção (Redil 6×6, várias criaturas errantes, cercas posicionadas antes do relógio) **não foi o que se construiu**: o código seguiu as regras que o dono ditou depois (inspiradas no Dolly) e foi revisado no PR #1719 (revisão em `D:\Orquestracao\HUNT-REVISAO.md`). Esta seção descreve o jogo ATUAL. Fonte da verdade: `src/utils/mente/redil.ts` (regra pura), `src/components/mente/RedilGame.tsx` (tela), `src/components/mente/huntTileArt.ts` (arte). O nome na tela é "Hunt"; o id interno segue `redil`.

**Jogo:** um Soulmon SELVAGEM (sorteado do mesmo roster dos inimigos da Arena, nunca o pet do jogador) anda num tabuleiro hexagonal. A cada turno o jogador bloqueia UMA casa; depois o selvagem anda 1 casa. Vence quem fechar todos os caminhos até a borda antes de ele chegar nela.
- **Tabuleiro:** malha hexagonal "odd-q" (topo plano) de **9 colunas × 13 linhas** (`REDIL_COLS`, `REDIL_ROWS`). O selvagem nasce no centro e a no mínimo 4 passos de qualquer borda (`REDIL_MIN_START_DIST`). Borda = linha 0, última linha, coluna 0 ou última coluna.
- **Quatro tipos de tile** (`RedilCell`):
  - **ativo** (`active`): o selvagem anda e o jogador pode desativá-lo;
  - **inativo** (`inactive`): o selvagem não anda (fixo, ou desativado pelo jogador em `blocks`);
  - **superativo** (`super`): o selvagem anda e o jogador NÃO pode desativá-lo (casa fixa; é o brilho do tabuleiro);
  - **buraco** (`hole`): o selvagem não anda; só no interior (nunca é borda) e não pode ser desativado.
- **Turno e IA:** o selvagem faz uma busca em largura até a borda alcançável mais próxima e dá o primeiro passo dessa rota; empate entre rotas é sorteado. É SEMPRE a melhor rota (sem aleatoriedade "nervosa").
- **Derrota (fuga):** o Soulmon que chega na borda foge e a sessão acaba. **Captura:** não existe mais caminho até a borda (mesmo com casas livres em volta).
- **Níveis** (`redilForLevel`): o nível 1 tem 10 a 14 inativos, 3 a 5 buracos e 1 a 2 superativos; cada nível seguinte tira 1 inativo, até o piso de 6 (`REDIL_INACTIVE_FLOOR`). O sorteio só aceita campos que um jogador-bot guloso consegue vencer (3 sementes no nível 1, 2 nos níveis 2-3, 1 nos 4-5, livre do 6 em diante) e com a distância inicial até a borda >= 4.
- **Recompensa:** 2 Bits por captura, máx. 20 por sessão (`REDIL_BITS_PER_CAPTURE`, `REDIL_MAX_BITS`), pagos UMA vez pelo funil do App, dentro dos 75/dia da categoria jogos. Sem Honra, Créditos ou item. Nasce **mudo** (R-NOVA).
- **Catálogo:** card do Ateliê da Mente (`MenteGame` em `PlaySheets.tsx`, id `redil`, energia zero). Não entrou no `CHALLENGE_POOL.puzzle` do Calabouço.
- **Arte dos tiles:** `src/assets/soulmon/minigames/hunt/tile-<nome>.webp`, **200×128** (25:16), topo plano, fundo transparente. Nomes: `tile-ativo`, `tile-inativo`, `tile-bloqueio` (cabo de cobre por cima do inativo), `tile-superativo`, `tile-faltante`, `tile-destaque`, `tile-saida`. Basta soltar o arquivo na pasta (`huntTileArt.ts`); sem o arquivo, a tela desenha placeholders em SVG. **Estado em 09/12/2026: arte real instalada (plataformas turquesa levemente tecnológicas, ChatGPT, alfa real) para `tile-ativo`, `tile-inativo` (plataforma desligada), `tile-superativo`, `tile-bloqueio` (cruz de cabos de cobre sobre o inativo) e `tile-faltante`; `tile-destaque` e `tile-saida` seguem em SVG no código (contorno dourado da saída).**
- **Capa do card:** `src/assets/soulmon/cards/redil.webp`, **600×800** (3:4). **Arte real instalada em 09/12/2026.** Conceito em `docs/CARDS-JOGOS.md`.
- Identidade Soulmon: cabo de cobre e cristal turquesa só na capa e nos tiles, de forma discreta; o selvagem vem do roster e não leva nada.
- Fora do escopo: ranking, PvP, loja.

## 3. Decisões do dono (modal)
Já decididas em 02/12: (b) o dono descreverá as regras do Dolly — o Redil só começa depois; recompensa do minigame ≤ 20 Bits/sessão (2 por criatura), dentro dos 75/dia, só Bits.
**Pendentes para modal (item a, Calabouço):**
1. Chefe **no fim de cada andar (3 chefes)** ou **um só no fim do andar 3**? (recomendado: 3 chefes — um clímax por andar e muda menos)
2. Os passos 1–4 oferecem os **3 tipos não-combate** (puzzle/minigame/explore) no lugar do combate? (recomendado: sim, nada novo a construir)
3. Aceita recalibrar a rampa do chefe para manter 60–75% de conclusão (faixa atual)? (recomendado: sim)
