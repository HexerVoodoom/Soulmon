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
- **Tabuleiro:** malha hexagonal "odd-q" (topo plano) de **9 colunas × 9 linhas** (D-108: 6 prints do Dolly, ver análise abaixo; antes 9×13) (`REDIL_COLS`, `REDIL_ROWS`). O selvagem nasce no centro e a no mínimo 4 passos de qualquer borda (`REDIL_MIN_START_DIST`). Borda = linha 0, última linha, coluna 0 ou última coluna.
- **Quatro tipos de tile** (`RedilCell`):
  - **ativo** (`active`): o selvagem anda e o jogador pode desativá-lo;
  - **inativo** (`inactive`): o selvagem não anda (fixo, ou desativado pelo jogador em `blocks`);
  - **superativo** (`super`): o selvagem anda e o jogador NÃO pode desativá-lo (casa fixa; é o brilho do tabuleiro);
  - **buraco** (`hole`): o selvagem não anda; só no interior (nunca é borda) e não pode ser desativado.
- **Turno e IA:** o selvagem faz uma busca em largura até a borda alcançável mais próxima e dá o primeiro passo dessa rota; empate entre rotas é sorteado. É SEMPRE a melhor rota (sem aleatoriedade "nervosa").
- **Derrota (fuga):** o Soulmon que chega na borda foge e a sessão acaba. **Captura:** não existe mais caminho até a borda (mesmo com casas livres em volta).
- **Níveis** (`redilForLevel`, recalibrado no D-108): 15 a 17 obstáculos fixos em todo nível (`REDIL_OBSTACLES`); buracos = nível (teto 4); superativas 1 (níveis 1-3) ou 2; o resto inativas; a fração solta pelo campo todo sobe 25% por nível. O sorteio só aceita campos que um jogador-bot guloso consegue vencer (3 sementes no nível 1, 2 nos níveis 2-3, 1 nos 4-5, livre do 6 em diante) e com a distância inicial até a borda >= 4.
- **Tela final (D-108):** "Você capturou X de Y" (Y = campos jogados) e os Soulmons capturados da partida (sprites reais do roster; no máximo 14, ou o que fugiu se não capturou nenhum) saltam no campo, como a tela final do Dolly (print 6, de que o dono gosta). Sem movimento com a preferência reduzida.
- **Recompensa:** 2 Bits por captura, máx. 20 por sessão (`REDIL_BITS_PER_CAPTURE`, `REDIL_MAX_BITS`), pagos UMA vez pelo funil do App, dentro dos 75/dia da categoria jogos. Sem Honra, Créditos ou item. Nasce **mudo** (R-NOVA).
- **Catálogo:** card do Ateliê da Mente (`MenteGame` em `PlaySheets.tsx`, id `redil`, energia zero). Não entrou no `CHALLENGE_POOL.puzzle` do Calabouço.
- **Arte dos tiles:** `src/assets/soulmon/minigames/hunt/tile-<nome>.webp`, **200×128** (25:16), topo plano, fundo transparente. Nomes: `tile-ativo`, `tile-inativo`, `tile-bloqueio` (cabo de cobre por cima do inativo), `tile-superativo`, `tile-faltante`, `tile-destaque`, `tile-saida`. Basta soltar o arquivo na pasta (`huntTileArt.ts`); sem o arquivo, a tela desenha placeholders em SVG. **Estado em 09/12/2026: arte real instalada (plataformas turquesa levemente tecnológicas, ChatGPT, alfa real) para `tile-ativo` (versão LISA desde o D-108: face só com gradiente, sem a malha turquesa; processamento sem IA), `tile-inativo` (plataforma desligada), `tile-superativo`, `tile-bloqueio` (cruz de cabos de cobre sobre o inativo) e `tile-faltante`; `tile-destaque` e `tile-saida` seguem em SVG no código (contorno dourado da saída).**
- **Capa do card:** `src/assets/soulmon/cards/redil.webp`, **600×800** (3:4). **Arte real instalada em 09/12/2026.** Conceito em `docs/CARDS-JOGOS.md`.
- Identidade Soulmon: cabo de cobre e cristal turquesa só na capa e nos tiles, de forma discreta; o selvagem vem do roster e não leva nada.
- Fora do escopo: ranking, PvP, loja.

**Análise dos 6 prints do Dolly (BrainGymmer, D-108, 09/12/2026).** Prints do dono em `E:\Soulmon-assets\hunt-tiles\dolly-prints\` (720 px de largura = 360 CSS a 2x). Contagem feita à mão sobre as imagens, coordenadas convertidas em linha/coluna; distâncias hexagonais até o Soulmon central (linha 4, coluna 4).
- **Malha:** 9 linhas × 9 colunas (81 casas), linhas alternadas com meio passo de deslocamento. Casa ~37 CSS px de largura e ~35 de passo vertical (hexágono de topo plano, achatado). O tabuleiro ocupa ~333 de 360 px da largura. A ovelha nasce sempre na linha 4, coluna 4 e a distância até a borda mais próxima, sem nenhum toque, é **4 passos** nos 5 campos.
- **Vidas e placar:** 3 vidas, 12 ovelhas por partida; a tela final do print 6 mostra "capturou 9 de 12" com as 9 ovelhas capturadas saltando no campo.

| print | placar | pedras | troncos | cercas | água | total | até 2 passos | a 3 passos | a 4+ | na borda | por linha (0 a 8) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 6 | 5 | 4 | 0 | 15 | 8 | 6 | 1 | 1 | 0-0-3-1-2-3-5-1-0 |
| 2 | 868 | 4 | 8 | 1 | 2 | 15 | 5 | 3 | 7 | 1 | 0-3-2-0-2-1-1-5-1 |
| 3 | 1542 | 2 | 8 | 3 | 4 | 17 | 7 | 5 | 5 | 1 | 0-2-2-2-2-2-4-2-1 |
| 4 | 1874 | 1 | 8 | 3 | 4 | 16 | 5 | 7 | 4 | 0 | 0-3-1-3-0-5-2-2-0 |
| 5 | 2403 | 2 | 9 | 0 | 4 | 15 | 3 | 5 | 7 | 5 | 1-2-2-2-2-1-3-1-1 |

(Print 5: 2 pedras, 9 troncos, 0 cercas, 4 águas.) Distância média ao centro: 2,5 / 3,2 / 2,8 / 2,8 / 3,6.
- **Leitura:** (1) o total de obstáculos é **constante, 15 a 17 de 81 (~19%)**, em todos os campos: a dificuldade não vem de menos obstáculos. (2) A **composição** muda: água (nosso buraco) 0, 2, 4, 4, 4; pedra e cerca perdem espaço para tronco (5, 8, 8, 8, 9 troncos). (3) O **espalhamento** muda: no campo 1 todos os obstáculos ficam nas linhas 2 a 7 e a até 3 passos (paredes parciais que o jogador completa); nos tardios caem espalhados, até na linha 0 e na coluna da borda. (4) A fuga nunca é óbvia nem impossível: o jogador precisa de 4 a ~7 toques (um bot guloso nosso, adaptado a esta malha, gastou 4, 5 e 7 toques e perdeu nos prints 1 a 3; capturou nos prints 4 e 5 com 4 e 11 toques; o número ótimo de toques não foi calculado). Sem tocar, a ovelha chega à borda em 4 passos; cada toque que a desvia soma 1 passo.
- **Recalibração (D-108):** `redilForLevel` sorteia **15 a 17 obstáculos fixos por campo** (`REDIL_OBSTACLES`), com buracos = nível (teto 4), superativas 1 (níveis 1 a 3) ou 2, o resto inativas; a fração das inativas soltas pelo campo todo (borda incluída) sobe 25% por nível (0% no campo 1, 100% a partir do campo 5), o resto fica a até 3 passos do selvagem. Buracos e superativas só no interior. Continua exigindo que o bot guloso vença (3 execuções no nível 1, 2 nos 2-3, 1 nos 4-5): nos testes nenhuma semente caiu no campo vazio de reserva.


## 3. Decisões do dono (modal)
Já decididas em 02/12: (b) o dono descreverá as regras do Dolly — o Redil só começa depois; recompensa do minigame ≤ 20 Bits/sessão (2 por criatura), dentro dos 75/dia, só Bits.
**Pendentes para modal (item a, Calabouço):**
1. Chefe **no fim de cada andar (3 chefes)** ou **um só no fim do andar 3**? (recomendado: 3 chefes — um clímax por andar e muda menos)
2. Os passos 1–4 oferecem os **3 tipos não-combate** (puzzle/minigame/explore) no lugar do combate? (recomendado: sim, nada novo a construir)
3. Aceita recalibrar a rampa do chefe para manter 60–75% de conclusão (faixa atual)? (recomendado: sim)
