# S45 — Conquistas em níveis, mais conquistas e recompensas (SPEC, 06/12/2026)

> **20/12/2026:** parte disto já está no ar: 36 conquistas em 3 níveis (REGISTRO §ECONOMIA-FRASCOS). Diamantes e cosmético por nível seguem como proposta.

SPEC sem código; depende de aprovação do dono. Estado de hoje: `src/utils/achievements.ts`.

## 1. O que já existe (não refazer)
- **15 conquistas**, todas DERIVADAS do save (nível nunca persistido). Já têm **3 níveis**: meta × 1 / 3 / 6 (`NIVEL_MULTIPLOS`; nível inalcançável vira `null`). Bits pagos uma vez: nível 1 = `ACHIEVEMENT_BITS`, nível 2 = 2×, nível 3 = 3× (`achievementBitsOf`). Pagos ficam em `conquistasPagas` / `conquistasNiveisPagas` (`id@2`, `id@3`).
- **Conquistas do Drive** (a Biblioteca é o prédio "Drive", `buildingNames`; a aba Elemento é o dex de `defeatedElements`): `dex-base-all` (20 simples), `dex-fused-25/50/100/all` (190 compostos de 2), `dex-all` (210). **Triplos/quádruplos não contam hoje**: são os 63 elementos curados (44 trios + 19 quádruplos, `elementosCurados.ts`), fora de `ALL_ELEMENT_IDS`.
- Cosméticos por conquista já existentes (nível 1): skins `cobre` (habit-66), `pedra-runica` (dungeon-10), `cristal-neon` (tournament-champion), `palacio-celeste` (mega-form), `handheld-dmg` (dex-base-all); moldura `conquista-constancia`; 6 cenários `bg-mission-*` por missão.
- Contadores prontos para conquistas novas, sem instrumentar nada: `GameState.feats` (`zipSolved`, `patchesSolved`, `rogueFloors`, `dinoDashSmashed`, `pptNormalWins`, `clanShopBuys`, `regens`, `focusPrepared`, `seloSolved`, `fairBuys`, `barrageBest`, `dinoNormalBest`, `rankTier`), `dungeonDepthRecord`, `bestiary` (36 artes), sonhos (30), `unlockedEvolutions`, `trophies`.
- Regras que continuam: nenhuma conquista premia **contagem de tarefas** nem **streak que zera**; derivada na leitura; save/servidor aditivos (CLAUDE.md "Compatibilidade").

## 2. "Liberar no Drive" = o que eu entendi (confirmar em modal)
Vencer um inimigo de um elemento o **libera no Drive** (dex de elementos). Então a escada do dono vira uma família do Drive: **simples → duplos → triplos/quádruplos → todos**. Se o dono quis dizer outra coisa (ex.: liberar prédio/ícone), é a dúvida nº 1.

## 3. Catálogo proposto

### 3.1 Família Drive (a que o dono descreveu) — 1 conquista, 3 níveis
Hoje são conquistas separadas com multiplicadores; proposta: uma conquista **"Drive"** com 3 degraus nomeados (não multiplicadores):

| Nível | Meta | Contagem |
|---|---|---|
| 1 | todos os **20 elementos simples** | já existe (`dex-base-all`) |
| 2 | todos os **190 duplos** | já existe (`dex-fused-all`) |
| 3 | todos os **63 triplos e quádruplos** (curados) = o Drive completo (273 + neutro) | **novo** contador sobre `CURATED_ELEMENT_IDS` |

`dex-fused-25/50/100` ficam como degraus de caminho (continuam existindo, só Bits). `dex-all` fica como está (210, sem curados) ou é absorvido pelo nível 3 — decisão 3.

### 3.2 Conquistas novas (todas sobre contadores já existentes; nível 1 / 2 / 3)
| Id | Fonte | Metas N1 / N2 / N3 |
|---|---|---|
| `rift-depth` | `dungeonDepthRecord` | andar 50 / 150 / 500 |
| `bestiary` | `bestiary` (36 artes) | 12 / 24 / 36 |
| `dreams` | sonhos coletados (30) | 10 / 20 / 30 |
| `forms` | `unlockedEvolutions` | 3 / 6 / todas |
| `arena-champion` | `trophies` 1º lugar | 1 / 5 / 15 |
| `puzzles` | `zipSolved`+`patchesSolved`+`seloSolved` | 25 / 100 / 400 |
| `fair-regular` | `fairBuys` | 10 / 50 / 200 |
| `clan-shop` | `clanShopBuys` | 5 / 25 / 100 |
| `rank-climb` | `feats.rankTier` | prata / ouro / diamante |
| `focus-prep` | `focusPrepared` | 5 / 25 / 100 (preparar sessão de foco; **não** conta tarefa) |

As 15 de hoje seguem. Total ≈ 26 famílias × 3 níveis.

## 4. Recompensas por nível (pedido do dono)
- **Nível 1 = 10 diamantes · Nível 2 = 15 diamantes · Nível 3 = 1 cosmético.**
- **"Diamantes" não existe no jogo.** O ícone de diamante é dos **Créditos** (dinheiro real, no servidor, `ent:`). Pagar Créditos por conquista é perigoso: a conquista é derivada do save do cliente (editável), então daria moeda paga falsificável. Opções (dúvida nº 2):
  1. **Nova moeda gratuita "Diamantes", só cosmética, no save do cliente** (precedente exato: Emblemas, "tudo é cosmético e isso é regra"). Sumidouro: o cosmético nível 3 dos itens em loja e/ou uma aba nova. *Recomendada.*
  2. Pagar **Créditos** com validação no servidor (exige verificar a conquista no servidor; abre a regra "não existe farm de Créditos").
  3. Manter **Bits** (10 / 15) e chamar o nível 3 só de cosmético.
- Conquistas atuais: manter a tabela de Bits já paga (nunca retirar o que foi pago; `settleAchievements` é idempotente). Recompensa nova (10/15/cosmético) vale para **as novas e a família Drive**; as antigas migram só se o dono pedir (dúvida nº 3). Quem já abriu níveis antigos não recebe pagamento retroativo (semente, como em `settleAchievements`).

## 5. Cosméticos de nível 3 e arte
Regra do dono: **decorações ocupam espaços DIFERENTES** (para não se substituírem). Slots de decoração existentes (`petStage.ts`): `wall`, `rug`, `floor-left`, `floor-right`, `trophy` (5 slots; só 1 item por slot). Cada família de nível 3 recebe um cosmético de tipo/slot distinto; só 5 decorações cabem sem colisão, então as outras viram moldura de avatar, moldura de widget (`widgetFrames.ts`), skin da Home ou cenário.

| Família (N3) | Cosmético proposto | Slot/tipo | Arte nova |
|---|---|---|---|
| Drive completo | Vitrine do Drive (cristal com os elementos) | decor `trophy` | sprite 1 (vitrine) |
| `rift-depth` | Portal da Fenda (arco rachado) | decor `wall` | sprite 1 |
| `bestiary` | Tapete do bestiário | decor `rug` | sprite 1 |
| `dreams` | Lâmpada dos sonhos | decor `floor-left` | sprite 1 |
| `forms` | Pedestal de evolução | decor `floor-right` | sprite 1 |
| `arena-champion` | Moldura "Campeão da Arena" | avatar frame (`origin:'achievement'`) | só `look` (sem arte) ou anel |
| `puzzles` | Moldura de widget "Quebra-cabeça" | widget | 1 drawable |
| `fair-regular` | Fundo da Feira iluminada | cenário/bg | 1 fundo |
| `clan-shop` | Moldura "Do clã" | avatar frame | só `look` |
| `rank-climb` | Skin da Home "Placar" | home skin (flag hoje desligada) | 1 mockup + arte (**depende de reativar skins**) |
| `focus-prep` | Fundo "Oficina" | cenário/bg | 1 fundo |

Arte total nova: 5 sprites de decoração (identidade Soulmon: UI/prédio sim; ver `REGRA-IDENTIDADE-SOULMON.md`), 2 fundos, 1 drawable de widget, 1 skin. As 2 molduras de avatar não precisam de arte (só cor/linha). Tudo entra em `docs/ASSETS-A-GERAR.md` quando o dono aprovar. Cosmético vira item **ganho**, nunca comprável com dinheiro; some da loja de Bits.

## 6. Notas de implementação (para depois da aprovação)
- Nível por degrau nomeado exige trocar `achievementTargetAt` (hoje multiplicador) por tabela de metas por id; as 15 antigas continuam em ×1/3/6.
- Cosmético ganho por nível: campo derivado na leitura (como `homeSkinsDoJogador`), nunca gravado; servidor só valida id.
- Diamantes (opção 1): campo novo no save com leitura tolerante + espelho `functions/api/` + paridade; nunca converte para Bits/Créditos.
- Ordem: Drive (níveis + contador de curados) → Diamantes → 10 novas conquistas → arte → cosméticos.

## 7. Decisões para modal (≤4)
1. "Liberar no Drive" = liberar elemento no Drive (dex)? E a escada fica em **3 níveis** (simples → duplos → triplos+quádruplos) ou em **4 degraus** (simples, duplos, triplos, todos)?
2. Que são "diamantes": nova moeda cosmética gratuita (recomendada), Créditos validados no servidor, ou Bits?
3. 10 / 15 / cosmético vale só para as novas e o Drive (recomendada) ou também troca as 15 conquistas atuais (que hoje pagam Bits ×1/×2/×3)?
4. Lista das 10 conquistas novas e dos cosméticos: aprovar como está ou cortar para as primeiras 5 famílias (menos arte)?
