# S38b — Dungeon: combate só nos boss + minigame de planejamento (inspirado no "Dolly")

> Status: **DECIDIDO pelo dono em modal (02/12/2026)** — ver §3. (a) aprovado; (b) aguarda as regras do Dolly. Origem: pedido do dono de 26/11 (BACKLOG-PRODUTO S38b).

## 0. Aviso honesto sobre o Dolly

Link do dono: `braingymmer.com/en/brain-games/dolly/play/` ("Catch as many sheep as possible!", treino de **planejamento e tomada de decisão**).
Abri o jogo no navegador embutido **sem aceitar o banner de cookies** (só há "Ok", que aceita rastreio). A tela de instruções ficou **vazia** (o motor do jogo vem de um CDN que não carregou sem o consentimento) e o HTML não traz as regras. Então **não vi as regras reais**. O que está confirmado: pastoreio de ovelhas num cenário de campo, objetivo "pegar o máximo de ovelhas", categoria planejamento.
Por isso a §2 **não copia regra**: propõe uma mecânica própria dentro do mesmo gênero (planejar antes de agir). Se o dono quiser algo mais fiel, ele descreve as regras em 2 frases (ou aceita os cookies ele mesmo e me conta).

## 1. Item (a) — combate só nos boss (menor entrega)

Hoje a descida (`utils/dungeonIdle.ts`) tem 6 lutas por andar a cada 4 s, e o Rift tem mini-boss na 6ª luta da 2ª camada de cada conjunto (`utils/riftSets.ts`, REGISTRO §445).

**Menor entrega:** nos andares comuns as lutas 1–5 deixam de ser *mostradas como combate*: são resolvidas em lote pela mesma função pura (`dungeonFight`, mesmo resultado, mesmos Bits/essência/HP) e a tela mostra uma linha de progresso ("andar 7 · 5/6"). Só a 6ª luta (e o mini-boss do conjunto) abre o combate completo na tela.
- Regra de jogo **não muda** (HP, energia, Bits, tetos, essências): muda só a apresentação. Sem campo novo no save, sem espelho de servidor, sem migração.
- Onde: `DungeonGame.tsx` (render) e o ritmo de `dungeonIdle.ts` (o auto-fight já existe; a conta de `dungeonAway` já é pura e não muda).
- Riscos: o jogador perder a sensação de "descer"; mitigar com a linha de progresso e o resumo do andar. Teste: paridade — mesma semente, mesmo resultado com e sem animação.
- Tamanho: pequeno (1 PR de UI + 1 teste de paridade). Aceite: andares comuns sem tela de combate; boss com combate completo; saldos idênticos.

## 2. Item (b) — minigame de planejamento (proposta, nome provisório "Redil" / *Fold*)

**Ideia (própria):** num campo em grade pequena (6×6), 4–6 criaturinhas Soulmon "errantes" (as de `DUNGEON_LINE_SPRITES`, nunca o pet do jogador) andam por regras **visíveis e previsíveis** (ex.: cada uma segue uma rota circular ou foge 1 casa da cerca mais próxima). O jogador, **antes de começar o relógio**, posiciona um número limitado de **cercas/cabos** e escolhe a ordem em que fecha as pontas; depois assiste à rodada e vê quantas criaturas ficaram presas no redil. Várias rodadas, dificuldade crescente (mais criaturas, menos cercas). O mérito é **planejar a ordem e a posição**, não reflexo.
- Identidade Soulmon: cercas são cabos de cobre com cristal turquesa discreto (UI/jogo = categoria "USAR" da regra de identidade); as criaturas mantêm o elemento delas, sem motivo de identidade nelas. Sem ovelha, sem cenário nem arte do BrainGymmer: nada de arte/marca de terceiro.
- Sessão: 3 min, 5 rodadas, sem pressão de tempo por ação (alinha com o produto: não cobra).
- **Recompensa dentro dos tetos:** só Bits, na categoria "jogos" (`BITS_PER_CATEGORY_PER_DAY` = 75, e o teto geral `MINIGAME_BITS_PER_DAY` = 150): ex. 2 Bits por criatura presa, máx. 20 por sessão, excedente só corta o Bits (REGISTRO §456). Sem Honra, sem Créditos, sem item. Nada novo de Bits fora dos tetos.
- Catálogo: terceiro/quarto card da seção MINIGAMES do hub de jogos (ao lado de Dungeon, Dino Runner, PPT, Combina 3); id novo `redil`; nasce **mudo** (R-NOVA, sons só por gesto); entrada por energia **zero** (como os outros minijogos), diário contado em `minigameBits.cat`.
- Escopo técnico: componente novo + função pura de simulação (determinística por semente, para teste), sem save novo (melhor pontuação pode reaproveitar o contador de recordes dos jogos). PT+EN.
- Fora do escopo: ranking, PvP, loja, arte nova de criatura.

## 3. Decisões do dono (modal, 02/12/2026)
1. **(a) FAZER**: lutas 1–5 do andar em lote, só a 6ª/mini-boss com combate na tela, linha de progresso, teste de paridade. PR próprio, captura antes do merge, sem auto-merge.
2. **(b) NÃO construir o Redil ainda**: o dono vai descrever as regras do Dolly; a §2 vira rascunho até elas chegarem.
3. **Recompensa OK**: 2 Bits por criatura presa, máx. 20 Bits/sessão, dentro dos 75/dia da categoria, só Bits.
