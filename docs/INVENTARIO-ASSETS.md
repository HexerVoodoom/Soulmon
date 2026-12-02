# Inventário de assets — o que existe, onde vai, o que falta

> **Data:** 22/09/2026 (§0 recontado por comando e §2b — os 102 órfãos — pela QA Rodada 2, [`reviews/2026-09-22-qa-rodada-2/06-som-arte-design-marca-r2.md`](reviews/2026-09-22-qa-rodada-2/06-som-arte-design-marca-r2.md) §2; anterior: 15/09/2026) · **Escopo:** TODO asset visual disponível para o Soulmon — no repo,
> nas levas do Gemini (`D:\Soulmon\_gemini_out\`), no kit de UI gerado no Gemini
> (`E:\Soulmon-assets\`), no Class-System, e a marca. Medido por varredura de arquivo
> (dimensão, alfa, referência no código), não por memória.
> **Propósito:** ser o projeto de "onde vai cada coisa" ANTES de qualquer execução da
> Fase 2 (identidade). Nada aqui foi instalado, movido ou gerado.
> **Regra que governa tudo:** a tese "O Visor" (`manual/04-IDENTIDADE-VISUAL.md` §1) —
> pixel art **só dentro do visor**; tudo fora é SVG + Material Symbols. Cada asset abaixo
> recebe um veredito **dentro / fora / decisão do dono** por essa régua.


> **Nota 24/11/2026 — assets MOVIDOS:** os diretórios `E:\Soulmon-assets\{higgsfield-banco,out,entrada-dono}` foram movidos para `D:\Soulmon-assets-mov\<nome>\` (falta de espaço em `E:`), em vez de editar ~60 referências. Ao ler "E:\Soulmon-assets\higgsfield-banco|out|entrada-dono" neste e em outros docs, procure em `D:\Soulmon-assets-mov\`. Os demais subdiretórios de `E:\Soulmon-assets` não mudaram.

---

> **Atualização 15/09/2026 (fim da rodada da SQUAD-ARTE):** as levas `entrega2` (berço), `entrega4` (Dino + 7 anims),
> `entrega6` base (108), `branches/` (12 → linhas igni/nautilu/astrase), `Class-System/sigilos` (45) e as novas
> `cenarios-20260915` (25), `criaturas-20260915` (12), `sprites-20260915` (8 emblemas, 3 placeholders, 2 glifos,
> 3 HUD, 1 anim) e `marca-20260915` (kit E:/logo vetorizado) estão **instaladas**. A marca anterior foi para
> `D:\Soulmonrand-archiverand-anterior\`. Estado por peça em `ASSETS-A-GERAR.md` §11. Os §1–§4 abaixo
> descrevem o estado ANTES da rodada; re-varrer com `/squad-arte inventario`.

> **Atualização 19/10/2026 (W5 L6 — `feat/refino-w8b-instalar-l6`):** fonte `D:\Soulmon\_gemini_out\w5-arte-20261019\L6inal\` (alfa real). Substituídos no lugar (mesmos nomes): **5 iniciais** `soulmon/starters/{industrial,nascente,alento,vida,meteoro}.png` (512²; Crato/`industrial` tem alças curtas de couro com cristal — risco de leitura como arreio, a conferir), **5 humores** `icons/mood/mood-1…5` (128², pintados; `DailyReportModal` a 40 px, sem `pixelated`), `soulmon/fx/fx-sparkle.png` (128², `FX_ART['✨']` → `VisorFx`), **placa da Dungeon** `soulmon/icones-ui/placa-madeira.png` (480×280; `DungeonSign` mantém a caixa lógica 120×70, sem `pixelated`) e **6 FX do Mind Workshop** `soulmon/fx/{fx-bolha-sonho,fx-pop,fx-pedra-*}.png` (192², exibidos a 48 sem `pixelated` em `BolhasGame`/`EcoGame`). **Novos:** `soulmon/fx/spark-{g,m,p}.png` (96², `SPARK_ART` em `fxArt.ts` → `VisorSparks` na vitória do Pesadelo/Arena e no Bom Sonho).

> **Atualização 04/10/2026 (instalação da arte do dono — `feat/arte-marca`):** fonte `E:\Soulmon-assets\entrada-dono\<pasta>\`
> (arquivo canônico = sem `-vN`), alfa real binarizado, reduzido *nearest* ao tamanho de uso; pranchas de conferência em
> `E:\Soulmon-assets\out\instalacao-20261004\marca\`. Instalado: **wordmark** definitivo
> (`brand/final/logo-wordmark.png`, 480×357), **mascote** (`soulmon/mascot-raven.png`, 384²), **Bits**
> (`icons/bits.png`, 96², o `BitsIcon` detecta), **botão Evoluir** (`icons/evoluir-btn.png`, 468×137), **humor** definitivo
> (`icons/mood/mood-1…5`, 128², mesmos nomes do interino), **quest** "?" (`soulmon/icones-ui/quest.png` → `QUEST_ART`),
> **carga do especial** (`icons/especial-carga-0/1/2-*.png` → `TorcidaGauge`), **pedra/papel/tesoura**
> (`soulmon/icons/games/hand-*.png`, troca no lugar), **14 molduras** (`soulmon/molduras/<id>.png` → `FRAME_ART`,
> canvas 192² com a abertura de 96 centrada), **ícones de interação** (`soulmon/icones-ui/interacao/`, 39 peças;
> exceção à tese "O Visor" — `REGISTRO-DE-DECISOES.md` §24) e **20 ícones das Travessias** (`soulmon/travessias/trv-c-*.png`,
> SEM importador — slot é decisão do dono; `trv-c-gelo-2` reprovado: a folha repetiu o ícone de `cavernas-3`).
> Os derivados de marca (`marca-derivados.mjs`: favicon, launcher, splash) saem da tocha, não do wordmark — não mudaram.
>
> **Atualização 04/10/2026 (instalação das levas Higgsfield de 04/10 — `E:/Soulmon-assets/entrada-dono/`;
> pranchas em `E:/Soulmon-assets/out/instalacao-20261004/areas/`):**
> - **Instalados no bundle:** fundos novos do Hall e do Laboratório (760×1344, pós dos aprovados, lotes
>   reposicionados); prédio do Refúgio com água; prédios e bustos próprios da Oficina do Foco (Tique) e do
>   Caderno (Sépia); cena alta do Ateliê (`bg/visor-atelie.png`, 696×320); retratos dos 3 desafiantes do
>   Torneio (`soulmon/desafiantes/`, 192²); 6 cenários do palco à venda (`backgrounds/bg-{lakeside,
>   crystal-grove,ember-cavern,night-greenhouse,cozy-loft,cloud-terrace}` + thumbs); 16 andares de masmorra
>   (`bg/dungeon-<cenario>.png`, 608×1080, 10 áreas + 6 interiores).
> - **Fora do bundle (prontos, decisão do dono):** `E:/Soulmon-assets/instalados/predios-novos/` (20 prédios
>   300², `MANIFEST.md`), `npcs-novos/` (20 `npcb-*` + 29 `npcnew-*`, 768²), `npcs-alternativos/` (20
>   `npcalt-*` — 0 trocas, recomendações por lote no `MANIFEST.md`), `alternativas/` (as `-b` da Oficina e do
>   Caderno).
> - **Sem consumidor desde hoje:** `npc-f-ferreira`/`npc-f-lua` continuam em `EXTRA_NPC_ART` (só deixaram de
>   ser o placeholder da Oficina/Caderno); `lote-laboratorio-stats`/`lote-hall-biblioteca` seguem usados pelos
>   lotes de origem.

## 0. Números

| Origem | Arquivos de imagem | Estado |
|---|---|---|
| `repo/src/assets/` | **1.723** imagens/vídeos (`find src/assets -type f \| wc -l` → 1 726 = 1 723 + 2 `.md` + 1 `.ts`; por família: soulmon 1 618 · backgrounds 58 · decor 33 · brand 8 · icons 4 · raiz 3 · video 2; por extensão: png 1 716 · webp 3 · mp4 3 · svg 1; `du -sh src/assets` → **121 MB**, bg 43 M · backgrounds 36 M · fx-ataque 20 M; medido em 22/09/2026) — ⚰️ dizia **1.352** e "≈150 sem referência" (15/09): não contava os 371 que entraram depois (lines/icons 72, sigilos 45, elementos/fx-ataque…) e contava pastas já apagadas | instalado; **102 sem nenhum consumidor** (9,6 MB — §2b; nada disso entra em `dist/`) |
| `repo/public/` | 6 (3 favicons + 3 screenshots) | instalado |
| `repo/android/.../drawable-nodpi/` | 5 `sprite_starter_*` (256², derivados dos iniciais) + 11 `sprite_corvo_*` | instalado no widget (§138, 20/10/2026: a árvore genérica de 11 `sprite_*` foi removida) |
| `D:\Soulmon\_gemini_out\` | ~1.900 (contando `raw/` e derivados) | **5 levas não instaladas** (§3) |
| `E:\Soulmon-assets\out\` | 179 (kit de UI pixel: botões, nav, ícones, barras, nós, janelas, logo) | **nunca instalado; quase todo FORA do visor** (§4) |
| `D:\Soulmon\Class-System\assets\` | 137 elementos (já no repo) + **45 sigilos** (não instalados) | §5 |
| `C:\Users\spera\Desktop\icones\ui\` (memória de 27/08) | **pasta não existe mais** | a `image 1547` virou `src/assets/backgrounds/home-scene-1547.png` |

Varredura: `E:\tmp\claude\D--Soulmon\...\scratchpad\census.tsv` (caminho, dimensão, alfa, bytes).

---

## 1. O que está instalado E em uso — por família

Todos abaixo têm importador real no `src/`. Coluna "fluxo" usa os nomes dos 13 canvases da
Fase 1 (`design/INVENTARIO-WIREFRAMES.md`).

### 1.1 Criaturas (dentro do visor — sempre)

| Pasta | Qtd · formato | Mapa | Fluxo / artboard |
|---|---|---|---|
| `soulmon/lines/` | 36 · 256² alfa — 9 linhas × 4 estágios (ignar, lumel, serah, kaelen, orrin, thalindra + igni, nautilu, astrase desde 15/09) | `DUNGEON_LINE_SPRITES` (`utils/sprites.ts`) | Jogos (`MasmorraTurno`, `Arena`, `PesadeloIntro`), Onboarding-funil (`EscolherPersonagem`), Social (NPCs da Biblioteca), Home (modo demo) |
| `soulmon/novos/` | 85 · 256² RGBA — 17 criaturas × Rookie/Champion (34, alfa suave ≥250 normalizado, Lanczos) + × Ultimate/Mega/Ultra (51, pixelizadas, alfa binário, vizinho mais próximo; §78) (15/10/2026, §67) | `NOVOS_SOULMON` (`utils/novosSoulmon.ts`) | Jogos (`DungeonGame`/Pesadelo via `buildDungeonWave`, slots rookie/champion; `ArenaGame` desde 15/10/2026, §71). Champions finais escolhidos pelo dono em 15/10/2026 (marcial/arcano antigos) |
| `soulmon/novos-arquivo/` | 240 · 256² RGBA alfa binário (102 `ramos/<elemento>/<ramo>-<estagio>.png` + 138 `combinados/NNN-<id>.png`) + `manifest.json` + `README.md` bilíngue (15/10/2026, §78) | — (sem consumidor; fora do `dist`) | Arquivo aprovado pelo dono: o jogo usa 1 ramo por criatura e não tem combinados |
| `soulmon/novos-arquivo/` (lote 5, 23/11/2026) | 12 · 256² PNG com alfa: 4 rookies `combinados/268-fantasma`, `269-morto_vivo`, `270-sangue`, `271-furia` (RGBA, 45-83 KB, fora do `manifest.json`) + 8 formas `combinados-formas/<NNN>-<id>-{champion,ultimate}.png` (paleta de 256 cores + tRNS, 14-31 KB). Marketing Studio Image 2.0 Alpha, recorte pelo `_chroma.js` real; dono aprovou sprites e nomes (REGISTRO §510). Brutos em `D:/plan-soulmons/saida/` | `COMBINADOS_ART` e `FORMAS_ART` (`enemyRosterArt.ts`) | Rookies do lote 5 e as formas Spectrane/Spectrarch, Revenoxar/Revenolord, Hemocarax/Hemocolossa, Furiozar/Furiotitan (só saem com o elemento pedido) |
| `soulmon/lines/icons/` | 72 · 64² e 32² alfa — ícones-ficha das 9 linhas × 4 tiers, DERIVADOS do 256² (`scripts-arte/derivar-rodada2.mjs`, rodada 2 R2-2, 21/09/2026) | `lineIcon`/`lineIconForStage` (`utils/lineIcons.ts`) | Jogos (`TournamentPage` ranking 32 e oponente 64, `DinoGame` pet 64) |
| `soulmon/rookie.png` … `ultra.png` | 11 · 384² — árvore genérica do jogador (rookie, 3×champion, 3×ultimate, 3×mega, ultra) | `SOULMON_SPRITES` | Home (`PetDeckEstados`, `TrilhaEvolucao`), Pet (`FichaEstados`), Evolução (`EvoSpriteEstados`), Onboarding-oráculo (`Reveal`) |
| `soulmon/dungeon-spirit.png` | 1 · 128² | `DUNGEON_SPIRIT_SPRITE` | Jogos (`MasmorraLobby`) |
| `soulmon/mascot-raven.png` | 1 · 512² | IntroScreen | Onboarding-funil (`IntroEstados`) |
| `android/res/drawable-nodpi/sprite_starter_<id>.png` | 5 · 256² · gerados por `tools/gerar-sprites-widget.mjs` a partir de `soulmon/starters/<id>.png` (fonte canônica; ⚰️ a árvore genérica de 11 `sprite_*` saiu — §138) | `WidgetRenderer.kt` (`pet_line` = inicial do jogador; sem linha, hash do estágio) | Fora do app (`Tamanhos`, `Escada`) |

### 1.2 Cenários (dentro do visor)

| Pasta | Qtd · formato | Mapa | Fluxo |
|---|---|---|---|
| `soulmon/bg/dungeon-6..10`, `tournament-night`, `tournament-final`, `minigame-dino`, `minigame-rps` | 9 · **1080×1920** (formato certo) | `dungeonScenes.ts`, `RPSGame.tsx` | Jogos |
| `soulmon/bg/dungeon-classic-{retro,vhs,sol,crt,glitch}` | 5 · **1080×1920** RGB (rodada 3 extras v3, instaladas 30/09/2026) | `DUNGEON_SCENES` (`dungeonScenes.ts`) | Jogos (Masmorra) — substituem os 5 clássicos em gradiente CSS; fonte `E:/Soulmon-assets/out/rodada3/extras/final/` (`MANIFEST.md` com sha256) |
| `soulmon/bg/dungeon-1..5`, `tournament.png` | 6 · **960×540** (formato antigo, deitado) | `dungeonScenes.ts` | Jogos — ⚠️ **inconsistência**: 5 andares deitados + 5 em pé; `background-size: cover` corta ~70% dos deitados (achado §11 do `04`) |
| `backgrounds/bg-attic … bg-swamp` | 8 · **1200×648** (pet-box da loja, formato certo) | `PET_BACKGROUNDS` (`utils/backgrounds.ts`) | Loja (`CenariosMobilias`), Home (palco do pet) |
| `backgrounds/bg-guild-{clareira,ramagem,copa,mata,bosque-antigo}.webp` (+ `-portrait.webp` 608×1080) | 5 · **1200×648** WebP q85 (130–180 KB) pintados, não pixelados, noturnos, chão ~66% — **arte nova W5-L7 (D-27, 19/10/2026)**, gpt_image_2_5 flare, ref = a arte antiga (o PNG pixelado de 30/09 saiu; antes gradiente CSS); retratos refeitos junto; miniaturas 96×52 em `thumbs/`; originais 2688×1520 em `D:/Soulmon/_gemini_out/w5-arte-20261019/L7/raw/` | `PET_BACKGROUNDS` | Guilda (`GroveVisor`, cerimônia de marco, prateleira da Guilda) e palco da Home quando equipado — ganhos por conquista, nunca vendidos; fonte `E:/Soulmon-assets/out/rodada3/fundos-v2/final/` (`MANIFEST.md` com sha256) |
| `backgrounds/bg-campina`, `bg-cavernas` | 2 · **1200×648** RGB noturnos, chão 74% (fundos-v2, 30/09/2026) | `PET_BACKGROUNDS` + `REGIONS[].bgId` (`data/travessiasCatalog.ts`) | Exploração › Passeio (postal da região) — **não vendidos** (fora de `shop.ts`/`SHOP_BG_ACCENTS`) |
| `soulmon/areas/bg-hall`, `bg-laboratorio` | 2 · **760×1344** RGB — refeitos em 04/10/2026 (GPT Image 2, cover lanczos + grade-to-home, sem pixelizar, como Arena/Exploração/Mercado/Jogos; WebP ≈ 306/327 KB); os de 30/09 (fundos-v2, pixelizados 16 cores) saíram | `HALL_BG`/`LABORATORIO_BG` (`areas/index.ts` → `AreaView.tsx`) | Mapa › Hall e › Laboratório |
| `soulmon/bg/dungeon-<cenario>` (caverna-cristalina, cidade-em-ruinas, costa-vulcanica, floresta-de-outono, ilhas-do-ceu, jardim-lunar, oasis-deserto, penhasco-de-bambu, pico-nevado, recife-profundo, interior-{biblioteca,forja,taverna,laboratorio-estufa,templo,bazar}) | 16 · **608×1080** RGB (04/10/2026, reduzidos de 1520×2688) | `SPIRIT_BG_SCENES` (`dungeonScenes.ts`) | Jogos (Masmorra, sorteio dos andares) |
| `backgrounds/bg-{lakeside,crystal-grove,ember-cavern,night-greenhouse,cozy-loft,cloud-terrace}` | 6 · **1200×648** RGB, chão 74 % (Sótão 72 %), 04/10/2026; `bg-lakeside` refeito em 14/11/2026 com a identidade (§377) | `PET_BACKGROUNDS` + `shop.ts` (160–240 Bits) | Loja, palco da Home, sorteio da masmorra |
| `backgrounds/bg-matrix`, `bg-ocean` | 2 · **800×800** (formato antigo, `setting:'void'`) | idem | Loja — ⚠️ cortam nas laterais |
| `backgrounds/thumbs/` | 41 · **96×52** (+6 em 04/10/2026) — miniatura de cada cenário 1200×648, DERIVADA (lanczos3 + sharpen leve; rodada 2 R2-1, 21/09/2026); as 7 de fundos-v2 vieram prontas da leva. as 27 dos cenários retonados em 30/09 (tom da Home v2) foram rederivadas pelo mesmo método | `BG_THUMBS` (glob em `ShopModal.tsx`) | Loja (`CenariosMobilias`, mini-visor do card) |
| `backgrounds/home-scene-1547.png` | 1 · 1376×3058 | `CompanionHUD.tsx` | Home (fundo do palco) — é a "image 1547" da pasta do Desktop |
| `video/evolution-bg.mp4` + thumb | 1 | `EvolutionCeremony.tsx` | Evolução (`Cerimonia`) |
| `brand/intro.mp4` + `intro-poster.webp` | 1 · 720×1280 | `IntroScreen.tsx` | Onboarding-funil; Gemini 21/10/2026 sem texto e sem marca (REGISTRO §168); pôster = 1º quadro do vídeo |

### 1.3 Decoração, itens, sonhos, aventuras (dentro do visor)

| Pasta | Qtd | Mapa (chave) | Fluxo |
|---|---|---|---|
| `decor/` | 33 (14 delas refeitas em 08/09 — `decor-v2`) | `decorArt.ts` (id do item) | Loja (`CenariosMobilias`), Home (palco) |
| `backgrounds/founder-fundo.webp` (1200×648, ~15 KB) + `backgrounds/thumbs/founder-fundo.png` (96×52), `soulmon/molduras/founder-moldura.png` (192², abertura 96, alfa binário, ~10 KB) e `avatares/founder-retrato.webp` (128², ~2 KB) | 3 · Conjunto Fundador (23/11/2026, REGISTRO §509); fonte aprovada em `E:/Soulmon-assets/p6-premios-beta/` (`final-fundo-1024x2048` — recorte horizontal da faixa do chão/parede, escala 1200×648, chão ~74% —, `final-moldura-1024` — reescalada para a abertura de 96 px, alfa binarizado e miolo limpo —, `final-retrato-1024`) | `fundadorCatalogo.ts` (fundo, moldura), `catalogo.json` + `_avatares.js` (retrato, grupo `founder`) | Home (cenário), perfil (moldura e foto), só para quem ganhou |
| `decor/furn-cristal-fundador.png` + `decor-fx/furn-cristal-fundador-chama.png` | 2 · 168² (base acesa) e folha 5×168 (5 quadros, ~140 ms/quadro); fonte em `E:\Soulmon-assets\p6-premios-beta\` (`final-item-base-aceso-168`, `final-item-chama-folha-5x168`; as versões 512 não entram: o app desenha na caixa do slot) — arte final APROVADA pelo dono e instalada em 23/11/2026; chama realinhada ao centro por centro de massa em 24/11/2026 (fonte `E:\Soulmon-assets\p6-premios-beta\corrigido\`) | `cristalFundador.ts` → `decorArt.ts` (`DECOR_ART`, `DECOR_CHAMA`) | Home (palco), item de concessão (nunca à venda) |
| `soulmon/nest-base.png` (+cushion, basket) | 3 · 444×249 | `nestArt` / `PetStageDecor` | Home (palco) |
| `soulmon/items/` | 13 · 96² — 8 comidas + 3 chips + coração + glitchtama | `itemArt.ts` (**emoji**) | Home (`ItensPastinha`, `AlimentarFolha`, `ItensUsar`) |
| `soulmon/dreams/` | 30 · 96² | `dreamArt.ts` (`Dream.id`) | Rituais (`SonhoComCena`), Pet (`DexCompleto/Parcial`) |
| `soulmon/adventures/` | 72 · 96² — 24 achados da aventura + **48 postais das Travessias** (`adv-trv-*`, rodada 3, 30/09/2026) | `adventureArt.ts` (glob para os `trv-*`) | Rituais (`RelatorioNormal`, aventura da noite), Exploração (diário do Passeio) |
| `soulmon/arena/fair-fenomeno-<tipo>-<estado>` + `soulmon/fx/fx-fair-<tipo>` | 12 · 384² + 4 · 128² (rodada 3, 30/09/2026) | `fairArt.ts` (glob) | Arena (`FeiraVisor`) |
| `soulmon/icones-ui/{mochila,sol-acordar}` | 32² · 128² (rodada 3) | `UI_ICON_ART` | Home (`CompanionHUD`: mochila do passeio, botão Acordar) |
| `soulmon/icones-ui/insignia-faixa-*` | 5 · 64² (rodada 3) — **sem consumidor desde 04/10/2026 (rodada 7 / A1)**: as faixas viraram Madeira→Mestre e `TIER_INSIGNIA_ART` está vazio | `TIER_INSIGNIA_ART` (vazio) | Arena (`TournamentPage`, card "Sua faixa") |
| `soulmon/icones-ui/{pasta,pasta-aberta,display-luz-acesa,display-luz-apagada}` | 4 · 128² (ChatGPT `p1-09-glifo-*`, 28/10/2026; alfa binário em 128) | exports `pastaGlifo`, `pastaAbertaGlifo`, `displayLuzAcesa`, `displayLuzApagada` (`icones-ui/index.ts`) | ⚠️ **sem chamada** (só instalado e registrado) |
| `soulmon/icones-ui/{ceu-*,masmorra-*,moeda-*,atributo-*}` | 17 · 64²/96² (rodada 3) | `SKY_ART`, `DUNGEON_PROP_ART`, `CURRENCY_ART`, `ATTRIBUTE_ART` | ⚠️ **sem chamada** (o mapa é importado pelo `PixelIcon`, então entram no `dist/` — ~30 KB em WebP) |
| `soulmon/dino/dino-obstacle-{1..4}{,b,c}` + chão + parallax + `icone-corrida` | 12 · 128² + 384×48 + 512×128 + 128² (rodada 3; tema ossos/cristal) | `OBSTACLE_TIERS` (`DinoGame.tsx`) | Jogos (Corrida com obstáculos). `icone-corrida` ⚠️ **sem chamada** |
| `soulmon/dino/dino-obstacle-r4-{1..6}` + `dash-gem-{1..4}` + `dash-pickup{,-spent}` + `dash-spark` + `dash-plat-{curta,media,longa}` | 6 · 256² (pés na base, alfa binário) + 4 · 128² + 3 · 192² + 3 · 192² (R4-04 / R4-03 / P2-09, ChatGPT, 28/10/2026, folha 2 aprovada pelo dono) | `DinoGame.tsx`: obstáculos entram como variantes extras em `OBSTACLE_TIERS` (degrau 1: r4-4 sebe, r4-2 arco; 2: r4-1 cristais, r4-6 arco com tocha; 3: r4-3 coluna, r4-5 obeliscos), caixas = bbox do alfa medida (ver comentário no código); cargas `dash-gem-*` sorteadas no coletável do nível 2; `dash-pickup` no placar de Dash; `dash-pickup-spent` + `dash-spark` ao coletar; `dash-plat-media` (laje recortada) na plataforma | Jogos (Corrida com obstáculos, nível Normal). `dash-plat-curta` e `dash-plat-longa` **sem chamada** (a plataforma tem largura única de colisão; mudar isso muda o jogo) |
| `soulmon/dungeon-rogue/bonus-*` | 12 · 96² alfa binário (P2-02, ChatGPT, 28/10/2026, folha 5 aprovada pelo dono): ataque, aura-escudo, carga-especial, defesa, energia, loot, multiplicador, recurso, segunda-chance, sorte, velocidade, vida | `rogueBonusArt.ts` (glob eager) → `RogueDungeon.tsx` (`BonusIcon`): `power`→ataque, `vigor`→vida, `heal`→aura-escudo | Jogos (Calabouço diário: cartas de bônus e placar). Os outros 9 **sem chamada** (só existem 3 bônus) |
| `soulmon/fx/{fx-corrida-estilhaco-*,fx-corrida-faisca-*,cristal-moeda}` | 9 + 2 sheets (rodada 3) | — | ⚠️ **sem chamada** (a Corrida não tem FX de impacto nem moeda coletável hoje) |
| `soulmon/fx/` | 12 · 64²/128² — 6 partículas de cuidado + 6 FX de batalha | `fxArt.ts` (**emoji** do `Popup.icon`) | Home (`PetCarinho`, banho), Jogos (`MasmorraTurno`, `PesadeloFim`) |
| `soulmon/fx/anim-sleep-z-light.png` | 1 · 192×64 (3 quadros) — a folha `anim-sleep-z` recolorida em claro (`#E9F5F2`/`#5FF3E0`, alfa intacto; rodada 2 R2-4) | `ANIM_ART.sleepZLight` (`animArt.ts`) | Home (`CompanionHUD` dormindo sobre cenário escuro — `isDarkBackground`) |
| `soulmon/fx-ataque/fx-<el>-aura-96.png` | 154 · **96²** — aura por elemento (desde 04/10/2026, 153 refeitas da folha nova por nearest; `neutro` segue a de R2-3) | `auraForElement(el, 96)` (`attackFxArt.ts`) | Pet (`FichaEstados` — aura a 2× = o vidro 192 inteiro) |
| `soulmon/icons/games/hand-*` | 3 · 128² — trocadas em 28/10/2026 pela arte nova (ChatGPT `r4-05-ppt-*`; alfa binário em 128, RGB zerado, paleta 256; mesmos nomes) | `RPSGame.tsx` | Jogos (`PPT`) |
| `soulmon/icons/categories/icon-cat-*` | 12 · 128² (8 antigos + `casa`, `proposito`, `sono` novos; `criatividade` substituiu o herdado, §361) | `types/category-icons.ts` | Atividades (`LinhaHabitoEstados`, `CriarAtividade`) — ⚠️ **pixel FORA do visor** (lista de tarefas é aparelho). Divergência a registrar no canvas de Atividades, não a reproduzir |
| `soulmon/elementos/` | 154 · **96²** (17 base + 136 derivados, rodada 2 do Higgsfield, 04/10/2026; `el-neutro` 128² antigo) | `elementIconArt.ts` (glob) | Arena (`DueloSheet`, 32 px) |
| `soulmon/fx-ataque/` | 924 · 128² — 154 elementos (17 base + 136 derivados + neutro) × 6 estados; os 153 com folha nova trocados em 04/10/2026 (rodada 2 do Higgsfield, sem a franja branca) | `attackFxArt.ts` (glob, chunk preguiçoso da luta) via `combatFx.ts` | `BattleStage` (Arena, Duelo, Pesadelo, Masmorra) + aura da Ficha/Evolução | Fase 2 (27/10/2026): 48 desses elementos trocados pela arte nova (ChatGPT); os 106 restantes seguem na fila.
| `soulmon/pesadelo/` | 7 · 128² alfa — `el-pesadelo` + `fx-pesadelo-{cast,aura,slash,impact,defended,orb}`; **GERADO PROCEDURALMENTE** (15/10/2026, `scripts/gerar-pesadelo-arte.py`: Pillow/numpy/scipy, pixel art, paleta de pesadelo; parte das silhuetas de `dino-shadow-*`/`dungeon-spirit`) | `nightmareElement.ts` (glob) via `combatFx.ts` (`fxFrame('pesadelo', estado)`) | Jogos (`NightmareBattle`: o elemento dos golpes do pesadelo; `hasNightmareFx()` agora `true`). `el-pesadelo` ainda sem consumidor de UI |
| `soulmon/bg/pesadelo-{abismo-glitch,corredor-impossivel,quarto-sem-fim}` | 3 · 608×1080 opacos, **gerados proceduralmente** (mesmo script; grade 152×270 ×4 `nearest`) | `NIGHTMARE_SCENES` / `nightmareScene(dia)` (`dungeonScenes.ts`) | Jogos (`NightmareBattle`: um cenário por dia local, determinístico; fallback = a Forja das Almas, `NIGHTMARE_SCENE`) |
| `soulmon/combate/` | 17 `bg-<base>` (360×640, ampliados `pixelated`) · 17 `escudo-<base>` (128²) · `sombra-clara`/`sombra-escura` (256×96) — 04/10/2026 | `combatArt.ts` | `BattleStage`: cenário por elemento do INIMIGO (Arena, Duelo), escudo do defensor no bloqueio, plataforma sob os pés |
| `soulmon/combate/elemento/` | 244 cenários 9:16 dos elementos compostos: 93 `.png` 360×640 (30/10/2026) + 151 `.webp` 450×800 q82 (~7,4 MB, 11/11/2026, `tools/instalar-cenarios-masmorra-compostos.py`, fonte `E:/Soulmon-assets/masmorra-cenarios-v2/`) | `combatArt.ts` (glob `combate/elemento/*.{png,webp}`) | `BattleStage`/masmorra: o cenário próprio vence o do base; 5 sem arte (floresta_ancestral, corte_feerica, pestilencia, maldicao, cyber) caem no base |
| `soulmon/perfil-cards/` | 2 · 400×304 WebP (`card-home`, `card-widget`, ~20 KB; 11/11/2026) | `PerfilCardTile.tsx` (glob) | Fundo do palco dos cards Home e Widget do menu do Perfil |

### 1.4 Marca e PWA (fora do visor — vetor/imagem de marca, não pixel)

| Asset | Onde |
|---|---|
| `public/favicon.svg`, `favicon-192x192.png`, `favicon-512x512.png` | `index.html`, `manifest.json` |
| `android/res/mipmap-*/ic_launcher*.png`, `drawable/splash.png` | app Android |
| Splash `#splash` — chama em SVG inline (109 `<rect>`), wordmark Silkscreen | `index.html` (não é arquivo) |
| `src/assets/brand/final/logo.svg`, `icon-1024/512/192.png` | **sem importador** — fonte dos favicons; guardar como "master" da marca |

---

## 2. Instalado mas SEM uso (≈150 arquivos) — veredito um a um

> ⚰️ **Foto de 15/09/2026.** Em 22/09 (QA Rodada 2 `06` §2.1) **nenhuma destas pastas existe mais**:
> `soulmon/buttons/` (13), `soulmon/ui/` (3), `soulmon/evolution/node-*` (4), `brand/mascot-*` (42),
> `brand/logo-raw.svg` (`ls src/assets/soulmon/`, `ls src/assets/brand/`). A tabela fica como registro
> do veredito que valeu; **o que ainda está no disco e sem consumidor é a §2b**.

Varredura: basename de cada arquivo em `src/assets/` procurado em todo `src/**/*.{ts,tsx,css}` e `index.html`.

| Pasta | Qtd | O que é | Veredito |
|---|---|---|---|
| `soulmon/buttons/` | 13 · 878×252 etc. | botões pixel em 3 tamanhos × 4 estados | **FORA do visor → não usar.** Botão é `--sm2-*` + SVG (`04` §2.5). Candidatos a remoção do bundle |
| `soulmon/ui/btn-sm/md/lg.png` | 3 | idem (esses 3 ainda são importados em 1 lugar) | idem — achado a registrar no canvas Sistema |
| `soulmon/windows/window-inventory-frame.png` | 1 · 1100×821 | moldura de janela de inventário | **FORA** (folha/`ModalSheet` é vetor). Não usar |
| `soulmon/progress/` | 4 · ~900×254 | barras HP/XP pixel (segmentada ciano/vermelha, lisa) | **DENTRO** se a barra ficar no HUD do visor (`HomeHudEstados`); **FORA** se ficar no card de stats. **Decisão do dono** — o wireframe da Home põe o HUD onde? Se dentro: reescalar para 1× (hoje 900px é 3–4× o necessário) |
| `soulmon/icons/` (raiz) | 32 · 128² — home, profile, gear, bell, search, trash, lock, map, potion, skull, flame, bolt, sleep, bath, wake, evolution, activities, items, attr-poder/harmonia/benevolencia… | ícones pixel de SISTEMA | **FORA → não usar.** Todos têm equivalente Material Symbols (`Icon.tsx`). `A3` (atributos) e `A10` (banho/dormir) já marcados obsoletos no backlog |
| `soulmon/icons/games/icon-game-*` | 5 · 128² — dino, dungeon, rps, tournament, activities | ícones dos cards de jogo | **FORA** (o hub de Jogos é aparelho). Material. Não usar |
| `soulmon/evolution/node-*` | 4 · 128² — current/forecast/locked/reached | nós da árvore de evolução | **Decisão do dono**: `EvoArvore` é visor ou aparelho? O `04` §3.1 lista `EvolutionCeremony` como retrô mas não a árvore. Ver também os 8 nós do kit `E:` (§4) — dois conjuntos concorrentes |
| `soulmon/lines/full/` | 69 · 256² — kaelen/orrin/thalindra nas 11 formas + (01/10/2026, §8 I24) ignar/lumel/serah/igni em 3 estágios × 3 galhos + ultra | árvore completa das linhas curadas | **DENTRO.** Mapa `utils/lineFullArt.ts`; sem consumidor porque `DUNGEON_LINE_SPRITES` só usa 4 por linha. Uso possível: `EvoArvore` de demo, `Bestiario`, inimigos por galho. Guardar |
| `icons/icon-chip-*`, `icon-heart-item` | 4 · 128² | versão antiga dos itens (duplicada em `soulmon/items/`) | duplicata → remover |
| `brand/mascot-candidates/` (15), `mascot-branches/` (18), `mascot-*.png` (8), `mascot-ingame/idle.png` | 42 · 2048² | exploração de mascote (Higgsfield/Gemini, jul/2026) | **fora do app** — arquivo de processo. Tirar do `src/` (pesa no repo, não no bundle). Guardar em `D:\Soulmon\brand-archive\` |
| `brand/logo-raw.svg`, `logo-v1-raw.png`, `logo-preview.png` | 3 | rascunhos de logo | idem — arquivo |
| `src/assets/7e77…png`, `9087…png`, `90d2…png` | 3 · hash como nome | sobras de export | remover |

---

## 2b. Os 102 órfãos de 22/09/2026 — PEDIDO DE LIMPEZA (nada apagado ainda)

Método (QA Rodada 2 `06` §2.2, script `orfaos.mjs` da rodada): todo `'../…/*.png|webp|mp4|svg'` em
`src/**/*.{ts,tsx}` (sem `.test.`) + `figma:asset/` + os 6 diretórios de `import.meta.glob` + `url()`
do `index.css`; o que não é alcançado por nenhum é órfão. **Não é achado de bundle** — nada disso entra
em `dist/`; é peso de repo (9,6 MB; `git count-objects -vH` → size-pack 553 MiB) e inventário mentindo.
**Quem executa:** `arte-instalador`, com aval do dono para as linhas marcadas "decisão"; arquivo de
processo vai para `D:\Soulmonrand-archive\`, nunca para o lixo.

| Pasta / arquivo | Qtd | Veredito | Ação pedida |
|---|---|---|---|
| `soulmon/icons/` raiz + `categories/` + `games/` | 54 | pixel FORA do visor — `04` §1 e a §2 acima já vetam; continuam no repo | **apagar** |
| `soulmon/lines/full/` | 69 | "guardar" (§2) — 69 × 256²; mapa `utils/lineFullArt.ts` desde 01/10/2026 (glob eager, fora do bundle sem importador) | manter; sem consumidor |
| `brand/final/` | 7 | `icon-512.png` é **byte a byte igual** a `public/favicon-512x512.png` (`md5sum` = `f46ba897…`); `logo.svg` (1 230 `<rect>`) ≠ `public/favicon.svg` (637 `<rect>`) — **duas vetorizações da mesma chama**; `loading.mp4` 1,6 MB + `loading-thumb.webp` sem consumidor | **decisão do dono**: declarar `public/favicon.svg` como a única chama vetorial (D8 diz que a fonte é `E:/logo/`) e apagar a cópia; `loading.*` → arquivo |
| `backgrounds/home-scene-1547.png` | 1 · **4,2 MB** | a versão leve (`home-scene-texture.webp`, 32 KB) é a usada no CSS; o PNG é arquivo de processo | **arquivar** em `D:\Soulmonrand-archive\` |
| `soulmon/progress/` (4), `windows/` (1), `hud/glyph-*` (2), `soulmon/bg/tournament.png` (1), `icons/confetti-burst.png` (1), `7e77…png` (1) | 10 | `tournament.png` 960×540 é o formato antigo já substituído por `tournament-night/final`; hash-PNG = sobra de export; os outros são "decisão do dono" na §2 há 7 dias | `tournament.png` e `7e77…png` **apagar**; os 8 restantes: decisão do dono |
| **Total** | **102** | 9,6 MB | — |

Contraparte que a mesma rodada fechou: **zero consumidor sem asset e zero asset de mapa sem
consumidor** — `src/assets/artMaps.contract.test.ts` (novo, 14/14) cobre `emblemArt` (9/9),
`lineIcons` (72/72), `BG_THUMBS` (28/28), `ITEM_ART` (13/13), `DREAM_ART` (30/30), `ADVENTURE_ART`
(24/24), `DECOR_ART` (34/34) nas três direções. Tamanhos: 46 arquivos > 400 KB em `src/assets`
(43 PNG viram WebP no `dist/`, maior 212 KB; os 2 MP4 acima do teto seguem na `DIVIDA_ATUAL`).
**E1** (`dias-completos-30.png` ainda desenha 3 lajes ✓, e é renderizado) continua aberto —
`ASSETS-A-GERAR.md` §5.

---

## 3. Gerado e NÃO instalado (`_gemini_out/`) — por leva

| Leva | Qtd · formato | O que é | Visor? | Ponto de chamada hoje | Veredito |
|---|---|---|---|---|---|
| `E:\Soulmon-assets\instalados\criaturas\` (rodada 4 do Higgsfield, 04/10/2026) | 40 · 256² + 64² (alfa binário, nearest) | criaturas pequenas fofas, "NPC ajudante" no log | dentro | **nenhum** | **Decisão do dono (04/10): não entram agora** — processadas e guardadas com prancha + `MANIFEST.md`; `dragaozinho-casca` lembra franquia, revisar |
| `entrega2/` | 6 movimento 64² + 6 ganho 96² + `fx-heal` + `move-poof` + `nest-cradle-wide` 660×312 | poeira de passo, Z de sono, espreguiçar, selo de dia perfeito, level-up, baú, confete, burst de evolução, selo de foco; berço largo (`A12`) | dentro | **nenhum** para os 6 de movimento; ganho tem momento (`DailyReportModal`, masmorra, evolução); berço substitui `nest-base` | **instalar berço** (`nestArt`, `h:104`); ganho/movimento entram quando a animação for escrita (Home/Rituais/Evolução) |
| `entrega3/` | 8 · 1200×648 | os 8 cenários da loja em versão DIA (solar punk) | dentro | `PET_BACKGROUNDS` aceita | **Decisão do dono**: par dia/noite (pelo relógio do app?) ou descarte. O `HANDOFF-GERACAO` diz que o teste solar punk "não continua" |
| `entrega4/` | 7 spritesheets anim (células 64²) + **6 do Dino** (4 obstáculos 128², chão 384×48, parallax 512×128) | comer, coração, banho, sono, cocô, faísca, poeira — quadro a quadro; conjunto do Dino Runner | dentro | anim: nenhum (novo); **Dino: substitui silhuetas + linha de 1px em `DinoGame.tsx`** | **Dino = instalar já** (é o buraco mais visível; atenção à colisão do obstáculo 3). Anims: Home (`PetCarinho`, `PetDormindo`, banho) quando houver infra de spritesheet |
| `entrega5/` | `anim-spirit-float` 384×96 · `idle-ignar` 256×128 | espírito flutuando (lobby da masmorra), idle animado do Ignar | dentro | nenhum | protótipo de "pet animado" — decisão: vale animar as 6 linhas? (6 × N gerações) |
| `entrega6/` (raiz) | **102** · 128² — 17 elementos BASE × 6 estados | FX de ataque por elemento | dentro | nenhum (combate não tem elemento) | instalar junto com os 816 derivados quando o combate ganhar elemento; caminho barato: `fx-<el>-aura` na Evolução (galho já é elemental) |
| `backgrounds/evolution-ritual`, `evolution-ultra` | 2 · 1080×1920 | fundos estáticos da cerimônia | dentro | a cerimônia usa vídeo | guardados; entram só se a cerimônia ganhar variação por galho |
| `icones/tilesF/`, `aventura2/tilesD/` | 16 + 15 · 128²/96² | folhas fatiadas cruas (`F-00…`, `D-00…`) | — | — | intermediários de fatiamento; os finais já estão no repo (`elementos/`, `adventures/`). Ignorar |
| `branches/` | 12 · 2048² + refs 512² | Igni/Nautil/Astria (3 runs do oráculo, 4 formas cada) | dentro | nenhum — nunca viraram sprite (xadrez falso, precisam `dechecker`) | **Decisão**: são 3 linhas a mais (9 no total) ou foram substituídas por kaelen/orrin/thalindra? Se entram: recortar + 256² |
| `processed/` (30) e raiz (30 × 1024²) | kaelen/orrin/thalindra 11 formas | já instalados em `lines/full/` | — | — | fonte; ignorar |

- **W5-L7 (19/10/2026) — D-28:** `backgrounds/bg-gameboy.png` = "Retro LCD" refeito (decisão do dono: manter o LCD, paisagem em tons de oliva — colinas, nuvens, lua, pinheiros, chão em 74%, bisel de cobre nas laterais): **1800×972** PNG paletado (24 cores, ~158 KB), antes 1200×648 pixelado de 1,4 MB; miniatura `thumbs/bg-gameboy.png` refeita. Originais em `D:/Soulmon/_gemini_out/w5-arte-20261019/L7/raw/lcd-a.png` (variante `lcd-b` descartada: sem bisel).
**Rodada 3 (30/09/2026) — instaladas**: `fundos-v2/final/` (9 fundos + 7 miniaturas, `ASSETS-A-GERAR.md` §8 I10) e `_tom-home-v2/` (53 telas retonadas só em matiz + highlight, substituídas no mesmo caminho — `bg-gameboy` fora; §8 I11); `npcs-flare/final/` (16 bustos de NPC — 10 de lote em `LOT_NPC_ART`, 6 de função em `FUNCTION_NPC_ART` **sem chamada**; §8 I12; saíram `npc-placeholder-poring`/`-coruja-cervo`) e `lotes-v2/final/` (10 prédios de lote; §8 I13; `lote-exploracao-dino.png` ficou sem consumidor). `npc-arauto-do-fim` da mesma pasta não é NPC (criatura de chefe) e não foi instalado. **01/10/2026 — instaladas**: `poderosos/final/` (24 chefes 512² em `soulmon/bosses/`, `data/bossRoster.ts`, **sem chamada**; §8 I18 — inclui o `boss-arauto-do-fim`) e `npcs-femininas/final/` (12 bustos `npc-f-*` em `EXTRA_NPC_ART`, **sem chamada**; §8 I19).

**Rodada 3 — instalação final (01/10/2026), PR 1**: `hall-lab-v2/final/` (2 fundos + 6 lotes do Hall/Laboratório, substituem os de mesmo nome; §8 I20), `lotes-v2/final/lote-arena-feira.png` (§8 I21; `lote-loja-conquistas.png` sem consumidor) e `visores/final/` (5 cenas de mini-visor, ovo e 9 sprites 48², ligados a Troca/Eco/Revisão/Bolhas/Respiração/FeiraVisor/RebirthModal por `utils/visorScenes.ts`; §8 I22). Ficam no banco: `hall-lab-v2/final/lote-bonus-amigos-sorvete.png` (alternativa) e os `.webp` dos dois fundos.

**Rodada 3 — instalação final, PR 2 (01/10/2026)**: `arvore-generica/` (11 sprites 384² Noctyl em `soulmon/` + 11 de 256² em `drawable-nodpi/` — saiu o corvo repetido; §8 I23), `criaturas/final/` (40 PNG de ignar/lumel/serah/igni em `lines/full/`, mapa `lineFullArt.ts`, sem consumidor; nautilu/astrase pendentes; §8 I24), `extras/final/duelo-oponente-1..6` (`soulmon/duelo/` + `dueloArt.ts`, sem chamada; §8 I25) e `poderosos/final/boss-arauto-do-fim-full.png` (corpo inteiro do Arauto, `bossRoster.ts`; §8 I26).

**Rodada 3 — instalação final, PR 3 (01/10/2026)**: `gemini-recriados/` (67 PNG que substituem o de mesmo nome — 16 auras de ataque, `food-rice`, `fx-defeat`, `furn-crystal` e 48 `el-*`; §8 I27) e 3 NPCs extras do banco (`npc-f-lua` Selene, `npc-f-ferreiro` Mallo, `npc-f-ferreira` Kova; §8 I28, sem chamada). Com isto, **tudo o que a rodada 3 gerou e estava aprovado está no repo**; o que ainda não existe é arte pendente de geração (nautilu/astrase, 89 `el-*`) ou alternativa deixada de propósito no banco (`lote-bonus-amigos-sorvete`).

Levas já instaladas (conferido por nome): `backgrounds` (17/19), `decor` (21), `decor-v2` (14), `icons` (58/59 — falta só `poop.png`, que virou outro nome), `arcano` (14), `aventura` + `aventura2` (24), `entrega7/icones` (137), `berco` (1).

---

## 4. Kit de UI pixel — `E:\Soulmon-assets\out\` (179, nunca instalado)

Gerado no Gemini a partir do "UI Design Kit v1.2" (petróleo/turquesa/cobre), alfa real, fatiado.
**Problema estrutural: é um kit de UI em pixel art, e a tese do Visor põe a UI do lado vetor.**
A maior parte contradiz o `04` §1 e §5.4 ("ícone nunca em box") e o `README` do kit é anterior à tese.

| Pasta | Qtd | Veredito pela tese |
|---|---|---|
| `buttons/` 13, `controls/` 20 (nav, chips, checkbox, radio, toggle, avatar-frame, badge), `glyphs/` 14, `icons/` 45, `window/` 7, `panels/` 2 (`frame-9slice`, `panel-card`), `bars/` 6 | 107 | **FORA do visor → não instalar.** São o que os tokens `--sm2-*` + Material Symbols já resolvem. Servem só como **referência de linguagem** para o canvas Sistema (chanfro, cobre, ciano) |
| `nodes/` 8 (cristal/orbe/shard × locked/available/complete) | 8 | mesma decisão dos `soulmon/evolution/node-*` (§2): se `EvoArvore` for visor, escolher UM dos dois conjuntos |
| `evolution-fx/evolve-01..06` 192² | 6 | dentro (cerimônia) — mas a cerimônia é vídeo; concorre com `gain-evolution-burst` da entrega2. Guardar |
| `scenery/bg-circuit-tile` 256² (tileável), `balloon`, `tooltip` | 3 | tile = `A14` do backlog ("opcional, o CSS já cobre"); balão/tooltip são FORA. Só o tile tem chance, como textura do visor |
| `logo/` 8 (marca completa ×2, ícone de app ×2, chama, cristal) | 8 | **concorre com `brand/final/logo.svg`** já em uso nos favicons. Decisão do dono: qual é a marca canônica? Hoje o app usa a do repo |

---

## 5. Class-System — `D:\Soulmon\Class-System\assets\`

| Pasta | Qtd | Estado |
|---|---|---|
| `elementos/` | 137 · 128² | **já no repo** (`soulmon/elementos/`, idêntico) |
| `sigilos/` | 45 · 192² alfa — um por classe/elemento base (agua, ar, arcano, benca, combate_fisico…) | **não instalado, sem consumidor no app.** O Class-System ainda não está integrado ao Soulmon (é repo à parte). Uso futuro: Pet (`FichaEstados` — classe), Evolução (galho). Dentro do visor se acompanhar o sprite; fora se for chip de ficha (aí vira SVG). **Decisão de produto antes de arte** |

---

## 6. Mapa fluxo → assets (o "projeto de onde vai cada coisa")

Legenda: ✅ existe e está ligado · 📦 existe, falta instalar · ❓ decisão do dono · ✏️ falta criar (→ §7)

| Fluxo | Superfícies com arte bitmap (dentro do visor) | Estado |
|---|---|---|
| **Sistema** | nenhuma — tokens, tipografia, Material, SVG. Splash inline. Favicons/ícone de app | ✅ (marca) · ❓ marca canônica (repo × kit `E:`) |
| **Home** | sprite do pet (11 formas / 6 linhas) · palco: `home-scene-1547` + pet-box · berço · 33 decorações · partículas de cuidado · itens (13) · cocô · HUD (barras) | ✅ sprites/decor/itens/FX · 📦 berço largo, anims (comer/coração/banho/sono/passo) · ❓ barras pixel no HUD · ✏️ **sprite do jogador** (hoje placeholder SVG quando não é linha demo) |
| **Atividades** | nenhuma (é aparelho) — ícones de categoria hoje em pixel | ❓ registrar divergência; trocar por Material no canvas |
| **Rituais** | 30 sonhos · 24 aventuras · selos de ganho (dia perfeito, marco 21 dias) | ✅ sonhos/aventuras · 📦 `gain-perfect-day`, `gain-focus-seal` (só se o marco for desenhado no visor; o relatório é SVG — `A16` obsoleto) |
| **Pet** | sprite grande na ficha · 137 ícones de elemento · Dex (sonhos) · sigilos de classe | ✅ · ❓ sigilos |
| **Onboarding-funil** | `intro.mp4` · `mascot-raven` · 6 linhas (`EscolherPersonagem`) · splash | ✅ |
| **Onboarding-oráculo** | `Gerando` (loading) · `Reveal` (sprite gerado) · `RevealSemSprite` · `Nascimento` | ✏️ **placeholder de "ovo/silhueta"** para geração pendente ou falha · ✏️ animação de "gerando" no visor (hoje?) |
| **Evolução** | `EvoArvore` (nós) · `Cerimonia` (vídeo) · `EvoSpriteEstados` · `Renascimento` | ✅ vídeo · ❓ nós (2 conjuntos concorrentes) · 📦 `gain-evolution-burst` / `evolve-01..06` / `fx-<el>-aura` |
| **Jogos** | Masmorra (10 andares, inimigos, FX, espírito) · Dino (chão, obstáculos, parallax, cena) · PPT (mãos, altar) · Torneio (2 arenas) · Pesadelo | ✅ cenas 6–10, PPT, arenas, inimigos · ✏️ **regerar `dungeon-1..5` em 1080×1920** · 📦 conjunto do Dino · 📦 FX por elemento (102 + 816) quando o combate tiver elemento · ❓ Pesadelo usa qual cena? |
| **Loja** | 8 pet-box · 33 decorações · `TorneioSegmento` (emblemas de vitrine) | ✅ · ✏️ substituir/retirar `bg-gameboy/matrix/ocean` (800²) · ❓ versão dia (entrega3) · ✏️ **arte de Emblema** (slot `trophy` = "território de Emblemas", nenhum PNG existe) |
| **Estatísticas** | `Album`, `Bestiario` (criaturas do pool procedural) | ✏️ ❓ o bestiário mostra imagem? Hoje só texto; se sim, é geração em massa (decisão) |
| **Social** | sprite do outro jogador (`PerfilJogador`), NPCs | ✅ (linhas) · depende do "sprite do jogador" |
| **Conta** | nenhuma | — |
| **Fora do app** | widget Android (5 `sprite_starter_*` + 11 `sprite_corvo_*`, `partner_area`, `ui_t_bg_01`, barras/corações em XML) · overlay desktop (🫶 🫧 — `A21.1`) · pushes | ✅ sprites · ✏️ glifos do overlay (2) · ✏️ **ícone monocromático de notificação** (Android `small icon` — não existe) · ❓ `ui_t_bg_01`/`partner_area` são arte antiga: conferir origem |

---

## 7. Lista de assets A CRIAR

Ordenada por valor. Formato e regra de geração já resolvidos onde possível (ver `HANDOFF-GERACAO.md` §3 e `scripts-arte/GUIA-GEMINI.md`).

### P1 — buraco visível ou bloqueia fluxo

| # | Asset | Formato | Onde | Observação |
|---|---|---|---|---|
| C1 | **`dungeon-1..5` em pé** (regerar as 5 cenas antigas) | 1080×1920, chão contínuo nos 26% de baixo | Jogos › Masmorra | anexar a versão 960×540 como referência para manter a cena; mesma receita das 6–10 |
| C2 | **Placeholder de criatura "em gestação"** (ovo/silhueta/glitch) | 256² alfa, pixel | Onboarding-oráculo › `RevealSemSprite`, `Gerando`; Home quando o sprite do jogador ainda não existe | hoje cai em SVG genérico. É a peça que segura a experiência enquanto a via #1 (API) não tem crédito |
| C3 | **17 cenários pet-box que hoje são só gradiente CSS** — `bg-arena-champion`, `bg-arena-spotlight` (Torneio), `bg-room`, `bg-night`, `bg-desert`, `bg-forest`, `bg-snow`, `bg-lava`, `bg-sakura`, `bg-toytown`, `bg-synthwave`, `bg-mission-{filecity,infinity,coliseum,abyss,dinoland,aurora}` | 1200×648, chão em 74% | Loja › `CenariosMobilias`, `TorneioSegmento`; Home (palco) | corrigido: os 6 itens vendidos por Emblemas JÁ têm arte em `decorArt`; o buraco real é o catálogo de cenários — 28 vendidos, 11 com imagem (8 no formato certo). **Decisão prévia:** gerar os 17 ou podar o catálogo no canvas da Loja (vários são paleta antiga: synthwave, toytown, sakura) |
| C4 | **Ícone monocromático de notificação** | SVG/PNG 24dp branco sobre transparente (Android) | Fora do app › `Pushes` | é vetor (fora do visor) — derivar da chama do splash, não gerar |
| C5 | Os 2 glifos do overlay desktop (Carinho, banho) — `A21.1` | 128² alfa, pixel | Fora do app › `OverlayPrincipal` | dentro do visor do overlay |

### P2 — decisões do dono (respondidas em 15/09/2026)

| # | Decisão | Consequência para os assets |
|---|---|---|
| D1 | **Free escolhe de uma pré-seleção; pago recebe o rookie gerado e as formas seguintes são geradas conforme avança** | pré-seleção = as 6 linhas (+ `lines/full/` para as 3 do oráculo). Decidir se `branches/` (Igni/Nautil/Astria) entra na pré-seleção → recortar. **C2 (placeholder de forma ainda não gerada) vira obrigatório** para o pago. Seguir os wireframes (`EscolherPersonagem`, `Reveal`, `RevealSemSprite`) |
| D2 | **Fazer os 3 para escolher** | montar folha de contato da `EvoArvore` em 3 versões: SVG por token · `soulmon/evolution/` (4) · `E:/nodes/` (8). Checkpoint do dono antes do canvas de Evolução |
| D3 | **Pixel dentro do visor** | reescalar `progress/` (4) para 1×; `A5` (segmentada fina) e `A6` (moldura 9-slice) voltam ao backlog como P2 |
| D4 | **Descartar versão dia** | `entrega3/` arquivada; nenhuma cena dia será gerada |
| D5 | **Um sprite por pet; expressão por deformação (bounce/squash, como no andar e no carinho)** | NÃO gerar idle nem spritesheet de criatura (`entrega5` descartada). As 7 anims de `entrega4` são FX ao redor do pet (migalhas, coração, respingo, Z, cocô, faísca, poeira) — continuam válidas como efeito, não como sprite |
| D6 | **Sigilos entram na Ficha do Pet, dentro do visor** | instalar os 45 de `Class-System/assets/sigilos/` (192² → conferir escala no visor); exige definir de onde vem a classe do bicho (Class-System) |
| D7 | **Bestiário não tem superfície visual** | nada a gerar; `Estatísticas › Bestiario` sai do inventário de arte |
| D8 | **Marca canônica = kit `E:/logo/` (chama + cristal)** | trocar favicons, `manifest.json`, `ic_launcher`, `drawable/splash.png` e a chama do `#splash`. ⚠️ Os PNGs do kit têm ~250–480px — insuficiente para ícone 1024². Precisa **vetorizar** (ou regerar em alta) antes. Arquivar `brand/final/` |
| D9 | **Elemento vem do galho; só na Evolução por agora** | instalar `entrega6/` base (102) junto dos 816 e unificar em `attackFxArt.ts`; estrear `fx-<el>-aura` em Evolução/Ficha. Combate segue genérico |
| Limpeza | **Aprovada** | feita em 15/09: mascotes (42), rascunhos de logo (3), sobras com hash (3) e `icons/` duplicada (4) movidos para `D:\Soulmon\brand-archive\` (124 MB). `assets.contract.test.ts` passou (25/26). **Não movidos:** `buttons/`, `ui/`, `windows/`, `progress/`, `icons/` raiz — `PixelKit.tsx` (componente em uso) importa `ui/btn-*.png` e o teste de contrato os mede; é divergência a registrar no canvas Sistema, não um `mv` |
| Emblemas | **Aprovados os 8** (§7.1) | gerar — `arte-emblema` |
| C3 | **Gerar os 17** | `arte-cenario` |
| `branches/` | **Entra na pré-seleção** | recortar as 12 (B1) — 9 linhas |

### 7.1 Proposta de 8 Emblemas (a aprovar) — só se o slot `trophy` ganhar conquistas, não moeda

Hoje Emblema é **moeda** (`currencies.ts`: "ganhe vencendo no Torneio", também por missão semanal) e os itens da vitrine já têm arte. Se a ideia é conquista exibível no visor, proposta pelo que o jogo já mede:

| # | Emblema | Gatilho já existente |
|---|---|---|
| 1 | Primeiro Dia Perfeito | `report.wasPerfect` |
| 2 | 7 dias seguidos | streak (`habitRhythm`) |
| 3 | Marco de 21 dias | `A21.2` / cerimônia de marco |
| 4 | Primeira Evolução | `EvolutionCeremony` |
| 5 | Forma Mega | estágio `mega` |
| 6 | Andar 10 da Masmorra | `dungeon-10` |
| 7 | Campeão do Torneio | `closeSeason` / ranking 1º |
| 8 | 100 tarefas concluídas | contador de tarefas |

Formato: 64² alfa, pixel, paleta do kit, sem texto. Aguarda "sim" do dono e a decisão moeda × conquista.

### P3 — melhora, não destrava (backlog antigo ainda válido)

| # | Asset | Ref |
|---|---|---|
| E1 | `A13` splash/loading como conteúdo de visor (hoje é SVG inline e funciona) | `BACKLOG-ARTE-GERAR.md` |
| E2 | `A5` barra segmentada fina, `A6` moldura cano+vinha 9-slice — **D3 disse "dentro": válidos** | idem |
| E3 | `A14` textura de circuito tileável — já existe em `E:/scenery/bg-circuit-tile.png` (256²); é instalar, não gerar | idem |
| E4 | Variação de decoração para cenários claros — só se D4 aprovar o dia | `HANDOFF-GERACAO` §5 |

### O que NÃO criar (já decidido)

`A3` ícones de atributo, `A10` banho/dormir, `A15` traços, `A16` relatório, qualquer botão/ícone/moldura/janela pixel para fora do visor, ícone de Bits, arte de terceiro. Fundo da página do Torneio (removido de propósito).

---

## 8. Limpeza recomendada (antes de executar, para o inventário parar de mentir)

1. Tirar do `src/assets/` o que é arquivo de processo: `brand/mascot-*` (42), rascunhos de logo (3), os 3 PNGs com hash — mover para `D:\Soulmon\brand-archive\` (fora do repo ou em `docs/`). ~90 MB de repo.
2. Remover duplicata `src/assets/icons/` (4) — os mesmos itens vivem em `soulmon/items/`.
3. Marcar como "não usar" (ou remover) `soulmon/buttons/`, `soulmon/ui/`, `soulmon/windows/`, `soulmon/icons/` raiz e `icons/games/icon-game-*` — pixel fora do visor. Antes, conferir o único importador de `ui/btn-*.png` e registrar a divergência.
4. Atualizar a memória: a pasta `Desktop\icones\ui\` não existe mais; `image 1547` já está instalada.
5. Fechar no `BACKLOG-ARTE-GERAR.md`: `A12` (berço) e `A20` (aventura) estão gerados; `A21.1` pendente; acrescentar C1–C5.

---

## 9. Execução

Fila com uso/formato/prompt: `docs/ASSETS-A-GERAR.md`. Squad: `/squad-arte` (8 agentes `arte-*`).

### 9.1 Ordem

1. Limpeza (§8) → o `src/assets/` passa a conter só o que o app usa ou vai usar.
2. Instalar o que já existe e tem ponto de chamada: **Dino** (entrega4), **berço largo** (entrega2), `bg-circuit-tile` (se D3/E3).
3. Gerar C1–C5.
4. Só então `/squad-design identidade sistema` — o canvas Sistema nasce sabendo que não há bitmap fora do visor e o canvas de cada fluxo referencia esta tabela (§6) como lista fechada de arte.

## Corvinho (11 formas) - derivado do mascote

`soulmon/corvo/corvo-<id>.png` (512, RGBA) e `corvo-<id>-256.png`, 11 ids da arvore (rookie = mascote original). Recolor programatico de `mascot-raven.png` por `scripts/gen-corvo-forms.py`; conferencia `scripts/check-corvo-forms.py`. Ainda sem consumidor (integracao e de outra fatia). Notas: `docs/reviews/admin-corvo/arte-notas.md`.

`soulmon/corvo-neutro/corvo-neutro.png` (256, RGBA, alfa real): arte final de 31/10/2026 (origem `gerados-2026-10-31/corvo-neutro/corvo-1.png`), substitui o provisorio; usado por `enemyRoster`/`novosSoulmon`.

## Lote P2 (14/10/2026, Higgsfield gpt_image_2_5, alfa real)

| Arquivo | Pasta | Tamanho | Uso |
|---|---|---|---|
| `perfil-forca`, `perfil-resistencia`, `perfil-agilidade`, `perfil-ataque-corpo`, `perfil-ataque-distancia` | `soulmon/icones-ui/` | 64² | `SoulmonPerfil` (atributo e ataque), export em `icones-ui/index.ts` |
| `st-buff-atk`, `st-buff-spd`, `st-hot` | `soulmon/combate-v3/status/` | 64² | substituem as anteriores (selos de status do `BattleStage`) |
| `soul-lv-badge`, `vinculo-badge`, `talent-respec` | `soulmon/combate-v3/hud/` | 64² / 128² / 64² | substituem as anteriores (`talentArt`) |
| `fx-target-down-1..6`, `fx-target-down-sheet` | `soulmon/combate-v3/fx/` | 128² / 384×256 | alvo derrotado; sem consumidor ainda |

### P2b (14/10/2026)

| Arquivo | Pasta | Tamanho | Uso |
|---|---|---|---|
| `lote-laboratorio-perfil.png` | `soulmon/areas/` | 300² | prédio do Perfil (`LABORATORIO_LOT_ART.perfil`), no lugar de `lote-jogos-mente-akasha` |
| `perfil-ataque-distancia.png`, `vinculo-badge.png`, `fx-target-down-*` | idem P2 | idem | regerados |

### Corvo HD no Perfil (15/10/2026)

| Arquivo | Pasta | Tamanho | Uso |
|---|---|---|---|
| `npc-perfil-corvo.png` | `soulmon/npcs/` | 768² (RGBA, alfa real) | busto do NPC do Perfil (`LOT_NPC_ART['laboratorio:perfil']`); `mascot-raven.png` (384²) segue como mascote nos outros lugares |
| `npc-mercado-restaurante.png` | `soulmon/npcs/` | 768² (RGBA, alfa real) | busto do NPC do Restaurante em obra, Brickle (`LOT_NPC_ART['mercado:restaurante']`); arte do dono, vem de `dominios/industrial/npcs/npc-industrial-caranguejo-argila-pedreiro.png` (512², Lanczos para 768², alfa ≥250 → 255); a original em `dominios/` segue intacta |

> **15/10/2026:** `fx/gain-levelup.png` redesenhado (chevron sem franja clara, `tools/gerar-gain-levelup.py`) e `gain-chest/confetti/focus-seal/perfect-day` defringeados (`tools/defringe-gain.py`); mesmo nome e 96². Guard: `src/assets/gainFringe.contract.test.ts`. REGISTRO §77.

### W5 — arte regenerada instalada (19/10/2026)

Fonte: `D:/Soulmon/_gemini_out/w5-arte-20261019/<lote>/{raw,final}` (Higgsfield `gpt_image_2_5` flare, alfa real). Prédios: alfa binarizado em 200, recorte da bbox, 512² com ~4% de margem (Lanczos); fundos nas dimensões do pacote. As caixas opacas em `areaLotGeometry.ts` foram remedidas. Os arquivos antigos de mesmo nome foram substituídos (histórico no git). Escolhas do dono: L3/L4. Escolhas PADRÃO (reversíveis trocando o arquivo): L1 prédio `arena-guerra-a`, cenário `arena-guerra-cenario-a`, fundos Lab/Hall variante `e`, L5 `expl-jornal-a`/`expl-foco-a`.

| Arquivo | Pasta | Tamanho | Uso (origem) |
|---|---|---|---|
| `lote-arena-guerra.png` | `soulmon/areas/` | 512² | prédio da Guerra (`ARENA_LOT_ART.guerra`) — `L1 arena-guerra-a` (sai o grifo/serpente de ossos) |
| `lote-laboratorio-stats.png` | idem | 512² | Santuário do Vínculo — `L3 lab-bond-a` |
| `lote-laboratorio-pet.png` | idem | 512² | Arquivo — `L3 lab-arquivo-b` |
| `lote-laboratorio-evolucao.png` | idem | 512² | Centro de Evolução — `L3 lab-evolucao-c` |
| `lote-hall-amigos-terra.png` | idem | 512² | Círculo de Amigos (`LABORATORIO_LOT_ART.amigos`) — `L3 lab-amigos-b` |
| `lote-hall-guilda-luz.png` | idem | 512² | Clan Hall — `L4 hall-clan-b` |
| `lote-arena-feira.png` | idem | 512² | Feira (`HALL_LOT_ART.feira`) — `L4 hall-feira-b` |
| `lote-hall-grove.png` | idem | 512² | **novo**: Grove (`HALL_LOT_ART.grove`), pavilhão de cristal — `L4 hall-grove-b`; o chalé `lote-hall-amigos-campina.png` ficou em disco sem import |
| `lote-exploracao-caderno-v3.png`, `lote-exploracao-oficina-v3.png` | idem | 512² | Jornal e Focus Workshop (sem vegetação) — `L5 expl-jornal-a`, `expl-foco-a` |
| `bg-laboratorio.png`, `bg-hall.png` | idem | 760×1344 | fundos novos — `L2 lab-bg-e`, `hall-bg-e`; `LABORATORIO_LOTS`/`HALL_LOTS` remedidos nas plataformas reais |
| `bg-arena-guerra.png` | `backgrounds/` | 1200×648 | **novo**: cenário do `GuerraVisor` (chão 74%, cristais vermelhos) — `L1 arena-guerra-cenario-a`; NÃO está em `PET_BACKGROUNDS`/loja (o `bg-arena-spotlight` vendido não mudou) |
| `bg-laboratorio.png`, `bg-hall.png` (ajuste de tom W8a, 19/10/2026) | `soulmon/areas/` | 760×1344 | pedido do dono (fundos misturavam com os prédios): pós determinístico `tools/ajuste-tom-fundos.py` (dessatura 0,85/0,75, contraste local 0,8/0,9, ganho de L 0,72/0,70, vinheta, poça de sombra 0,62 no Lab); fonte = original em `_gemini_out/w5-arte-20261019/originais/`, idempotente; dE prédio×fundo 9–35 → 17–46; WebP q85 203/223 KB |

- **W12 (20/10/2026) — REGISTRO §135:** `bg-laboratorio.png` e `bg-hall.png` (`soulmon/areas/`, 760×1344, WebP q85 ≈ 374/361 KB) SUBSTITUÍDOS pelos fundos novos do dono, SEM o ajuste de tom da W8-A (`tools/ajuste-tom-fundos.py aplicar` desativado); `lote-arena-guerra.png` = prédio do banco isométrico `hf_20260923_193918_c287e46f…` (512², pós dos prédios); `tools/instalar-w12.py` é idempotente (originais em `D:/Soulmon/_gemini_out/w5-arte-20261019/originais/*-w12.png`); lotes de Arena/Lab/Hall/Jogos/Exploração/Mercado reencaixados nas plataformas medidas por `tools/w12-mapas.py`; prévias `w12-<mapa>[-diag].png` em `_gemini_out/w5-arte-20261019/previas/`.

- **W13 (20/10/2026) — REGISTRO §142:** `icons/mood/mood-{1-rough..5-great}.png` (`src/assets/icons/mood/`, 128², alfa real) RECOLORIDOS por `tools/mood-tint.py` (fonte: originais em `_gemini_out/w5-arte-20261019/L6/final/`; só matiz/saturação/brilho do preenchimento; contorno e alfa intactos); prévias `previas/w13-humor.png` e `w13-laboratorio*.png`.

- 20/10/2026 (humor): os 5 icones de humor (`src/assets/icons/mood/mood-N-*.png`, 128 px, alfa real) sao a ARTE ENVIADA PELO DONO (gotas em pixel art), fatiada por `tools/mood-dono.py` (idempotente; original em D:/Soulmon/_gemini_out/w13-humor-dono/emotions-original.png). Substitui o tingimento da W13 (`tools/mood-tint.py`, desativado) e a arte L6 de humor.


## Soulmons PRÓPRIOS dos desafiantes NPC do Torneio (26/10/2026)

12 PNG 256² com alfa real em `src/assets/soulmon/desafiantes/soulmon-<espina|quartzo|mare>-<rookie|champion|ultimate|mega>.png`. Gerados pelo caminho real do app: prompt do `composeSpritePromptVPet` via `generateOracleWithFamilies` (+ linha final "Important: use the exact same style as the references."), POST `api.higgsfield.ai/marketing-studio/image` (alpha; quality low, 1k, 1:1, moderation auto, enhance_prompt false; sem imagem de referência anexada), chroma do prompt (magenta Espina, verde os outros) recortado pelo `functions/api/_chroma.js`, 256² (maior lado: rookie 150, champion 190, perfeito/ultimate 215, mega 240). Custo: US$ 0,024 por imagem (saldo da conta de API em open.higgsfield.ai ~US$ 29,7 → ver STATUS). `tournamentNpcSprite(npc, estágio)` liga cartão e luta ao mesmo PNG; forma sem arte cai no `starter` da demo. Orientação: arte olha para a DIREITA (fora de `LEFT_FACING_LINES`), o `BattleStage` espelha o oponente. Prompts: `E:/Soulmon-assets/beta3-geradas/torneio-npcs/out/prompts.txt`.

## Beta3 — prédios e pódio (28/10/2026, aprovados pelo dono nas folhas 3 e 4)
Fonte: `E:\Soulmon-assets\beta3-geradas\chatgpt\` (ChatGPT, alfa real; reduzidos com LANCZOS, alfa binário em 128, RGB zerado onde alfa 0, PNG otimizado). Cada linha: arquivo instalado ← fonte.
- `areas/lote-exploracao-endless-rift.png` (300²) ← `p2-01-endless-rift` (512²), prédio do Endless Rift na Arena (`ARENA_LOT_ART.fenda`; encolhido 1% para a caixa não encostar no lote da Guerra). Caixa `arena:fenda` remedida em `areaLotGeometry.ts`. `lote-exploracao-masmorra.png` ficou em disco, SEM import.
- `areas/lote-jogos-dungeon-cripta.png` (300²) ← `r4-02d-calabouco-cripta-cristal` (512²), prédio do Dungeon em Jogos (`JOGOS_LOT_ART.dungeon`), opção d escolhida pelo dono em 26/10 (`BACKLOG-BETA3.md`). `lote-jogos-dungeon.png` (provisório antigo) ficou em disco, SEM import. Opções a/b/c e `p1-02-dungeon-pedregulho` ficam só em `E:` (não instaladas).
- `areas/ranking-podium.png` (512×405) ← `p2-07-ranking-podium`; exportado como `RANKING_PODIUM_ART`. SEM CHAMADA: não existe lote/tela de ranking no mapa.
- `npcs/npc-ranking-arauto.png` (768²) ← `p2-08-npc-arauto-ranking`; `EXTRA_NPC_ART.arauto` + `EXTRA_NPC_VOICE.arauto` (Tilin, coruja-cervo arauto do ranking; EN primeiro). SEM CHAMADA, como os outros extras.
- `npcs/npc-n-alquimistaLimoCostas.png` (602×1100, alfa binário) ← `E:/novos npcs/hf_20261014_163057_e93a4201-…png` (28/10); `NOVO_NPC_ART.alquimistaLimoCostas` + `NOVO_NPC_VOICE.alquimistaLimoCostas` (Lodi de costas, variante da `alquimistaLimo`). SEM CHAMADA. A sereia-pintora (`…162920_19e8f11a-…png`) NÃO foi instalada: fundo em degradê sem recorte limpo; fila em `ASSETS-A-GERAR.md` (pendência 28/10).

- `npcs/npc-forja-caderno.png` e `npc-forja-refugio.png` (512², alfa binário) ← `E:/Soulmon-assets/gerados-2026-10-29/NPC-fantasma-maquinista.png` e `NPC-refugio-macaco.png` (1254² RGBA; recorte pelo alfa ≥128, encaixe em 500 px, centrado) (29/10); `LOT_NPC_ART['forja:caderno']` = Trilho e `['forja:refugio']` = Yuzu (§181). `npc-akasha-exploracao-caderno.png` e `npc-oceano-jogos-refugio.png` ficaram sem uso.

> **05/11/2026:** `levelup/bond-up-<en|pt>-<entrada|laco|fixo>.webp` (342×256; 15 quadros de entrada, laço de 8, fixo) substituem `levelup-banner.png` e `levelup-banner-pt.png`. Fonte: folhas do dono em `E:/Soulmon-assets/bond-up/dono/`, recorte por projeção e registro pelo trilho da placa (`recorte.py`).

> **Atualização 09/11/2026 (Vileza/Poder):** `soulmon/novos/vileza-{ultimate,mega,ultra}.png` (256², alfa real binário) substituídos por versões geradas via **API Higgsfield (regra: sprite só via API)**; Mega com 3 caudas de escorpião; fontes em `E:\Soulmon-assets\vileza-v2\`. `vileza-champion` e `vileza-rookie` inalterados. Ver `REGISTRO-DE-DECISOES.md` §272.

> **09/11/2026 (Ticket dos minijogos, REGISTRO §270):** `soulmon/hud/ticket-minigame.png` (512×308, alfa real) — ticket turquesa com cogumelo (inspirado no prédio dos minijogos), **ChatGPT, UI, aprovado provisório pelo dono em 09/11/2026** (trocou o amarelo com controle; o bruto veio sem alfa; alfa por recorte de borda feito na origem). Original 1586×992 e prompt/tags em `E:/Soulmon-assets/gerar-chatgpt/ui-2026-11-09/ticket-inspirado-predio-cogumelo.{png,meta.json}`. Usado em `components/play/TicketFan.tsx`.

> **Atualização 09/11/2026 (rookies escolhidos):** `novos-arquivo/combinados/262-clareira.png` e `264-bencao_feerica.png` = API Higgsfield (v5a; bênção sem franja verde); `263-alto_forno.png` = EXCEÇÃO aprovada pelo dono (pintura do ChatGPT, recorte rembg, sem fumaça). Ver `REGISTRO-DE-DECISOES.md` §273.

## Selvagens da API — cadeias Krowlix e Mantralun (09/11/2026)

6 PNG 256² (alfa real) em `src/assets/soulmon/inimigos-api/`: `krowlix-{rookie,champion,ultimate}.png`, `mantralun-{rookie,champion,ultimate}.png`. Origem: Higgsfield API pelo processo real do Oráculo (`E:\Soulmon-assets\playstore\duo\`, com `-1024.png` e `.meta.json`). Roster: `INIMIGOS_DUO_DATA` (REGISTRO §274).

## Selvagens do elenco do Oráculo — Mareoror e Salsolura (10/11/2026)

22 PNG 256² (alfa binário, 40 cores, caixa visível normalizada a 240 px) em `src/assets/soulmon/inimigos-api/`: `<espécie>-rookie`, `<espécie>-{poder,harmonia,benevolencia}-{champion,ultimate,mega}`, `<espécie>-ultra` (ultra só instalada, fora do roster). Origem: sprites da demo do Oráculo (`E:\Soulmon-assets\demo-oraculo\{a,b}\`, formas de poção excluídas). O rookie de Mareoror (A) é visivelmente mais pixelado que o de Salsolura (B): candidato a regerar. Roster: `ELENCO_ORACULO_DATA` (REGISTRO §275).

## Cosméticos de tema e de elemento (11/11/2026)

Instalados a partir de `E:/Soulmon-assets/cosmeticos/` por `scripts/instalar-cosmeticos.mjs` (idempotente; fonte = arquivo canônico da pasta): **32 cenários** (`src/assets/backgrounds/<id>.webp` 1200×648 + miniatura `thumbs/<id>.png` 96×52), **32 molduras** (`src/assets/soulmon/molduras/<id>.png`, 192², alfa binário, miolo 64² vazio) e **24 decorações** (`src/assets/decor/<id>.webp`, caixa do slot × 3; tapete × 2). Peso somado ≈ 4,5 MB (WebP/PNG pequeno, medido pelo próprio script). Catálogo e nomes: `src/utils/cosmeticosNovos.ts`. Faltam 20 decorações (Ruínas × 4 e `furn-el-*` × 16) — ver `ASSETS-A-GERAR.md`. O registro do banco (`_banco/registro.jsonl`) segue `uso: pendente-instalar` nessas 88 linhas: o arquivo tem linhas corrompidas e reescrever não é seguro; a verdade de instalação é esta seção. **14/11/2026 (REGISTRO §377):** os 32 cenários (e o `bg-lakeside.png`, item 04/10) foram TROCADOS pela arte refeita com a identidade (cristal com chama turquesa, canos de cobre, plantas, malha digital discreta; levemente pixelado), mesmo id/arquivo: fonte `E:/Soulmon-assets/_lote-14-11/fundos-home/<id>/bg-<id>-v3-1200x648.png` (v2 do ChatGPT + malha determinística `E:/tmp/malha/malha.py`), instalada por `scripts/instalar-cosmeticos.mjs E:/tmp/malha/inst`; WebP q78 de 2948 → 3399 KB somados (média 106 KB, maior 162 KB; teto 400 KB), `baseColor` regravado. `bg-lakeside.png` pela réplica do `fin-petbox.mjs` (chão 73,7 %, `baseColor` `#0e2724`, WebP no `dist/` 149 KB). ⚠️ `bg-cerejeira-bosque-de-cerejeiras` é cena de lava/vulcão desde 04/11 (o dono precisa confirmar).

## Botão especial CTA (12/11/2026)

`src/assets/soulmon/ui/btn-cta.webp`, `btn-cta-hover.webp`, `btn-cta-press.webp`, `btn-cta-off.webp` (551x180 cada, 10-16 KB): cópia byte a byte de `site-beta/public/dono/botao{,-hover,-press,-off}.webp` (branch `site-beta`, o CTA `.botao.primario` do soulmon.pages.dev/beta; fatia `62 74 fill`), um arquivo por estado; usado como `border-image` 9-slice em `.sm2-cta` (`index.css`) pelo componente `components/ui/CtaButton.tsx` (REGISTRO §316).

## FX de status sem identidade: 13 folhas em loop + 13 glifos (13/11/2026, REGISTRO §336)

**Origem e processo**
- Gerados no app ChatGPT, uma conversa por imagem, com alfa real (sem chroma).
- O piloto de veneno, aprovado pelo dono, foi o anexo de estilo das demais.
- Montagem por `E:/Soulmon-assets/_fx-status/montar_folha.py`: corte por projeção, escala única, âncora embaixo no centro, alfa binário.
- Fonte, `meta.json` com o prompt e as tags de cada peça, e GIFs de prévia em `E:/Soulmon-assets/_fx-status/novo/`. Linhas no `_banco/registro.jsonl`.
- Prompts completos em `docs/FX-STATUS-PROMPTS.md`.
- A arte anterior, com canos, folhas e cristal (lote de 09/11, §264), fica guardada em `E:/Soulmon-assets/_fx-status/atual/`.

| Arquivo | Pasta | Tamanho | Uso |
|---|---|---|---|
| `fx-veneno-loop-sheet`, `fx-queimadura-loop-sheet`, `fx-dot-loop-sheet`, `fx-maldicao-loop-sheet`, `fx-silencio-loop-sheet`, `fx-debuff-loop-sheet`, `fx-buff-loop-sheet`, `fx-regen-loop-sheet` | `soulmon/combate-v3/fx/` | 384×256 (3×2 de 128) | substituem as anteriores, mesmo nome; marcador animado do canto (`statusLoopId`) |
| `fx-lento-loop-sheet`, `fx-debuff-def-loop-sheet`, `fx-buff-atk-loop-sheet`, `fx-buff-spd-loop-sheet`, `fx-cura-loop-sheet` | `soulmon/combate-v3/fx/` | 384×256 | NOVAS: lento, defesa em baixa, ataque em alta (e físico/mágico), velocidade em alta (e aceleração), cura. Antes emprestavam a folha genérica ou não tinham folha |
| `st-veneno`, `st-queimadura`, `st-dot`, `st-maldicao`, `st-retardo`, `st-silencio`, `st-debuff-def`, `st-seta-desce`, `st-seta-sobe`, `st-buff-atk`, `st-buff-spd`, `st-hot`, `st-cura` | `soulmon/combate-v3/status/` | 64² | substituem as anteriores, mesmo nome (`statusGlyphId`; fora da cena de combate desde §331) |
| removidos: `fx-buff-loop-1..6`, `fx-debuff-loop-1..6`, `fx-dot-loop-1..6`, `fx-maldicao-loop-1..6` | `soulmon/combate-v3/fx/` | 128² | quadros soltos antigos, sem consumidor; a folha nova os substitui |

**Correções**
- `fx-debuff-def` e `fx-cura` tiveram o salto do quadro 6 → 1 corrigido por edição de pixel, com `_fx-status/fix/corrigir_saltos.py`.
- Os originais ficam em `novo/_backup-pre-fix/`.

**Fora do escopo (pendentes com o dono)**
- Os outros glifos-medalhão do mesmo molde antigo: `st-distorcao`, `st-ofuscado`, `st-curto-circuito`, `st-atordoado`, `st-po-de-fada`, `st-folego`. (`st-peso`, `st-ferrugem`, `st-seiva` e `st-selado` foram refeitos em 13/11/2026, §361: sem medalhão/cobre/cano/folha, 64², alfa binário.)
- ~~Os glifos-medalhão restantes~~ **refeitos em 14/11/2026 (§363)**: os 17 `st-atordoado`, `st-ofuscado`, `st-distorcao`, `st-curto-circuito`, `st-po-de-fada`, `st-folego`, `st-aceleracao`, `st-atk-fisico`, `st-atk-magico`, `st-blindagem`, `st-carga`, `st-def-agua`, `st-def-terra`, `st-escudo-peso`, `st-furia`, `st-postura`, `st-velocidade` (64², alfa binário, 3-8 KB, mesmo processo do §361). **Sem chamada hoje:** nenhuma tela consome `statusGlyphId`; os marcadores de cena usam as folhas `fx-*-loop-sheet`. Ficam instalados para uso futuro (lista de efeitos ativos / toque no marcador).

| `soulmon/icons/materiais/<id>.webp` (15: spark, moss, pebble, ore, ink, gear, fang, laurel, ribbon, essence, down, cipher, page, keepsake, crest) | `soulmon/icons/materiais/` | 128² RGBA, WebP sem perda, alfa real | NOVOS (§361): slot de `src/utils/materialIcons.ts`, antes só emoji; fonte `_lote-12-11/icones-material` (cipher = `mat-cipher-b`). `soulmon/materiais/mat-*.png` (64², §88) segue com o consumidor `MaterialIcon.tsx` |
| `soulmon/jornada/oasis-{shore,cavern,observatory}.webp` | `soulmon/jornada/` | 1024×2048 opaco, WebP q85 | NOVOS (§361): salas de descanso (slot de `journeyArt.ts`); instalador `tools/instalar-oasis-jornada.py`; fontes 887×1774 do `_lote-13-11`, ampliadas por cover+LANCZOS ao padrão dos irmãos (270–311 KB, abaixo do teto de 400 KB) |
| `soulmon/jornada/oasis-{forest,garden,workshop}.webp` | `soulmon/jornada/` | 1024×2048 opaco, WebP (forest e workshop q85; garden q80 para caber no teto) | NOVOS (§362): as 3 salas de descanso que faltavam (completam as 6 do `journeyArt.ts`); fontes 887×1774 do `_lote-13-11` (forest, workshop) e `_lote-12-11/oasis/garden-2.png`; `tools/instalar-oasis-jornada.py` (cover+LANCZOS; agora desce a qualidade até q70 se passar de 400 KB); 287–368 KB |
| `soulmon/ui/moldura-cristal/popup-cristal-1024.webp` + `placa-titulo-{esq,meio,dir}.webp` | `soulmon/ui/moldura-cristal/` | 1024² e 110×354/8×354/110×354, alfa real, WebP | NOVOS (23/11/2026, P6, aprovados pelo dono): moldura de POPUP central (`ModalFrame variante="cristal"`, `.sm2-moldura-modal--cristal`). 9-slice `border-image` slice 225 (22%), canto renderizado `clamp(52px, 17,5u, 120px)`; cristais só em topo-esq e baixo-dir; placa de bronze como peça separada (3 partes, meio esticável). Fontes: `E:\Soulmon-assets\p6-popup-cristal\final\` (`CORTES.json`) |
| `soulmon/ui/moldura/npc-{topo,base,lado-e,lado-d}.webp` | `soulmon/ui/moldura/` | topo 720×262, base 720×279, lados 20×48 (repeat-y), alfa real, WebP lossless | NOVOS (24/11/2026, P6, moldura FINAL aprovada pelo dono): madeira com cipós e gemas, medalhão ✕ à esquerda, (i) à direita, placa teal; `AreaSheet` padrão (`.sm2-moldura-modal--dono`), medidas em `--u`. Fonte: `E:\Soulmon-assets\p6-moldura-npc\dono-molduraatiado\` |


## Estado das artes da P6 em 24/11/2026 (consolidação dos relatórios)

Pastas de trabalho em `E:\Soulmon-assets\p6-*`. Estados: **instalado** (no repo), **em PR** (instalação aberta), **gerado, aguardando OK** (existe no disco, o dono ainda não aprovou a instalação), **pendente** (não gerado). Nada abaixo foi reconferido por abrir os arquivos; vem do relato da P6.

| Peça | Estado |
|---|---|
| 10 ícones de categoria (#1108) | instalado |
| Popup cristal + placa de bronze (`soulmon/ui/moldura-cristal/`, #1136) | instalado |
| Sprites dos 12 Soulmons do lote 5 (Spectrel, Revenox, Hemolisk, Furiosk, 3 estágios; #1158) | instalado (aprovados) |
| Cristal Fundador animado (cristal-base 256² + chama 5 frames 1280x256) e prints do site beta (home, mapa, combate em 240/480/720, webp + avif) | instalado no site beta (no ar) |
| Bits 200/500/1000 (#1146) | em PR (aberto) |
| Botões do Rift: 6 peças + cortes (#1148; guard corrigido em `20eaf01f0`) | em PR (aberto); a branch `feat/p3-rift-botoes` usa webps placeholder |
| Selo FLED (`p6-selo-fled\fled-512.png`, só EN) | gerado, aguardando OK (hoje é texto) |
| 4 elementos novos em `p6-elementos-novos`: FX v3 (7 peças), ícones 96², poções 128², chips Hexsmith 128², cenários 360×640, folhas `CONTATO-COMPARA-*` | gerado, aguardando OK |
| Botões `sm2`: 9 + 12 peças (`p6-botoes-sm2`) | gerado, aguardando OK (pastas e cortes 9-slice por definir) |
| Cenas do Focus 4 de 6 (`p6-focus-cenas\bloco-{floresta,costa,caverna,jardim}-orig.png`, ~887×1774) | gerado, aguardando OK (instalar como `soulmon/jornada/bloco-<cena>.webp` 1024×2048 é pergunta aberta) |
| Prêmios beta cristal + chama (`p6-premios-beta`) | site no ar |
| Ícone de sangue (`el-sangue`, chip, poção, FX defended/impact) | corrigido em 23/11 (branco opaco removido) |
| v1/v2 lisas e cenários do Gemini | descartado |
| Cenas do Focus oficina, observatório e A7; slots do Evolution Center; Habit×Task + Focus&Work; Power Reducer; Draw again; Rift camada/portal; luvas da Hacksmith (4); restante do INVENTARIO-BOTOES; BL2b lanterna/fogueira/cogumelo; moldura de modal nova (aguarda print do dono) | pendente |
| 10 ícones facetados de categoria (incl. Foco e Trabalho), quadrados do seletor de dias ×2 estados + Marcar todos + Uma vez, moldura da caixa de energias (spec da P2 enviada à P6; o código tem slots com fallback) | pendente |
| Botão de aço (opcional), arte da árvore da Casa do Clã | pendente / não existe |

Notas: a cota do ChatGPT foi atingida em 23/11 (retoma ao liberar); arquivo novo em `ui/` exige exceção no guard ZERO PNG (`assets.contract.test.ts`); o corvo ROXO do site não existe no repo.

## P6 — cenários de combate dos 4 elementos novos + botões sm2 (24/11/2026)
- `combate/elemento/{fantasma,morto_vivo,sangue,furia}.png` (360×640, pixelado a partir de ChatGPT com refs carniceiro/abismo/ácido; 1–2 cristais turquesa discretos; carregados pelo glob de `combatArt.ts`). Aprovados pelo dono em 24/11. Originais: `E:\Soulmon-assets\p6-elementos-novos\cenario-<id>-orig.png`.
- `ui/sm2/sm2-{primary,outline,danger}-{normal,pressed,disabled}.webp` (9, 703×169, alfa) e peças `sm2-{voltar,fechar,voltar-press,equipado,dia,dia-sel,dia-press,dia-off,chip,chip-sel,energias-vazio,energias-cheio}.webp` (12). Consumo (P7, 24/11): os 9 botões entram via `.sm2-btn-arte` (`index.css`, `border-image`) no `CreateModal` (Criar/Cancelar) e `sm2-fechar` no ✕ de remover passo; as outras 11 peças (voltar, equipado, dia*, chip*, energias*) seguem sem consumidor. Guard ZERO PNG ganhou a exceção `ui/sm2/` (§316c revogado). Originais: `E:\Soulmon-assets\p6-botoes-sm2\`.
## P6 — botões do Rift (23/11/2026, aprovados pelo dono)

`src/assets/soulmon/ui/btn-rift{,-press,-off}.webp` (Enter the Rift, primário) e `btn-rift-sec{,-press,-off}.webp` (See the map, secundário). 1080×232, WebP, alfa real, sem texto na arte. Mesma família do `btn-ranking` (pedra facetada teal, filete de bronze), mas sem medalhão dourado: Enter tem um cristal turquesa em cada ponta; Map tem pontas lisas. 9-slice só na horizontal: pontas 200 px (Enter) e 150 px (Map); altura em CSS 72–84, mínimo 48. Cortes e regras de contraste em `btn-rift.cortes.json`. Implementação: `BotaoEspecial variant='rift'` (P3). Originais, prompt e tags em `E:/Soulmon-assets/p6-rift-botoes/`.

## P6 — moldura cristal: borda A (24/11/2026)
`ui/moldura-cristal/popup-cristal-1024.webp` substituída (mesmas dimensões 1024², `border-image-slice` 225): as 4 quinas ficam idênticas e os lados longos viram a faixa turquesa lisa fina (20 px nativos), sem fio de bronze (escolha do dono, 24/11). A tubulação de cobre das quinas esmaece organicamente depois do colar. Original/guarda: `E:\Soulmon-assets\p6-popup-cristal\final\popup-cristal-1024.png`; nova: `...\propostas-v2\popup-cristal-A-final-1024.png`.

## P6 — fundo do Fundador refeito (24/11/2026)
`backgrounds/founder-fundo.webp` (mesma chave/nome, 1200×648, 76 KB) substituído pelo fundo novo B do dono (parede de pedra rachada, tubos de cobre, frisos, circuitos turquesa acesos e cristais; inspirado nos painéis da intro): recorte PAISAGEM da arte vertical aprovada, com o topo do chão a ~74% da caixa (GROUND_Y) — o consumidor (`fundadorCatalogo.ts` cenário `center bottom / cover` e o thumbnail 200×120 do `FundadorAvisoModal`) fica igual. Versão VERTICAL 720×1440 e a variante A (sem luz) alinhada ficam em `E:\Soulmon-assets\p6-founder-bg\` (sem consumidor ainda).

## P6 — moldura cristal com as quinas geradas (24/11/2026)
`ui/moldura-cristal/popup-cristal-1024.webp` substituída (1024², `border-image-slice` 225, sem mudança de CSS): quinas de cobre + gema turquesa + vinha redesenhadas no ChatGPT pelo dono (alfa real) com a faixa turquesa lisa contínua entrando nelas, sem fio de bronze. Faixa um pouco mais grossa (~36 px nativos) que a anterior (20 px): o P7 confere o respiro. Originais: `E:\Soulmon-assets\p6-popup-cristal\quinas-v2\` (dono-transparente.png, popup-cristal-novo-1024.png).

## P6 — lote 2 de arte aprovada (24/11/2026)
- **4 elementos do lote 5 (fantasma, morto_vivo, sangue, furia)**: FX de ataque `fx-ataque/fx-<id>-{orb,slash,impact,cast,aura,aura-96,defended}.png` (128², aura-96 96²; refeitos com as FX reais como âncora, sem a pós-pixelação), ícone `elementos/el-<id>.png` (96²), poção `items/pocao-<id>.png` (128²), chip da Hexsmith `hex/chip-<id>.png` (128²). Testes ajustados: `attackFxArt` 1716→1740 / aura 286→290, `potionArt` (63 compostos, dívida do lote 5 zerada), `elementosLote5` (ícone próprio). Cenários de combate já entraram no #1188. Originais: `E:\Soulmon-assets\p6-elementos-novos\`.
- **Luvas da Hexsmith** `hex/luva-{magia,ranged-slash,melee-smash,melee-slash}.png` (128², alfa real, sem consumidor: P5 liga).
- **HEX Especial (30/11/2026)** `hex/especial-{magia,ranged-slash,melee-slash,melee-smash}.png` (128²) e `hex/mapa-portas.png` com 6 portas (640×680); origem `E:/Soulmon-assets/p6-lote10/`. Instalados.
- **Cenas da jornada do Focus (top-down, aprovadas)** `jornada/bloco-{floresta,caverna,jardim,oficina,observatorio}.webp` (1024×2048). A COSTA (sem a ponte, aprovada em 24/11) também entra: `jornada/bloco-costa.webp`. Sem consumidor ainda. Originais: `E:\Soulmon-assets\p6-focus-cenas\`.
- **Ícones dos 7 hábitos de Criatividade** `icones-ui/interacao/ativ-criatividade-{caminhar-sem-fone,escrita-livre,tempo-ocioso,anotar-tres-ideias,mudar-de-ambiente,oficio-manual,usos-alternativos}.png` (96², alfa real; entram sozinhos pelo glob `ativ-*` de `interacao.ts`; a P2 liga no catálogo). Aprovados pelo dono em 24/11. Originais: `E:\Soulmon-assets\p6-criatividade-icones\`.
- **Ícones do escolhedor Hábito/Tarefa** `icones-ui/interacao/icon-escolher-{tarefa,habito,compromisso}.png` (96², alfa real, estilo `ativ-*`; NÃO entram por glob: a P2 troca os imports do mapa `ESCOLHEDOR_ICON_ART`). Originais: `E:\Soulmon-assets\p6-escolhedor-icones\`.
- **Ícone de Honra (medalha militar, dono escolheu a B compacta em 24/11)** `icones-ui/icone-honra-B-compacta-{64,44,22}.png` (alfa real; a P2 troca o glifo `military_tech`). **Aperto de mãos** = ícone de PRESENTE (20 bits) na lista de Amigos: `interacao/icon-presente-amigos.png`; **bandeira** = DUELO AMISTOSO: `interacao/icon-duelo-amistoso.png` (96², alfa real; sem consumidor). Comprometer segue em redesenho (pergaminho de contrato). Originais: `E:\Soulmon-assets\p6-honra-barrinha\`, `p6-escolhedor-icones\`.
- **Selo FLED (fuga; só EN, aprovado em 24/11)** `banners/fled.png` (512×143, alfa real; mesma família do `draw.png`, azul-gelo/prata). Sem consumidor: a P3 liga no resultado do combate no lugar de DRAW quando o inimigo errante foge (`RESULT_BANNER.fled`). Original: `E:\Soulmon-assets\p6-selo-fled\`.
- **Palco do Soulsmith 3:4 (aprovado 24/11)** `vitra/vitra-palco-3x4.webp` (1024×1365, opaco). Anéis de chakra medidos por pixel: centro x=50%; y≈28,8% / 39,0% / 48,9% da altura; diâmetro ≈9% da largura (o de baixo ≈9,8%). A P5 liga no `VitraMap` no lugar de `vitra-mapa.png`. Original 1086×1448: `E:\Soulmon-assets\p6-vitra-palco\`.

## P6 — estados do disco FECHAR (24/11/2026)
`ui/sm2/sm2-fechar-press.webp` (245×239; mesma transformação de cor medida entre `sm2-voltar` e `sm2-voltar-press`) e `sm2-fechar-disabled.webp` (dessaturado/escurecido, sem brilho). Mostrados a 44×44 px (P7). Entram no mesmo diretório `ui/sm2/` já liberado no guard ZERO PNG.

## P6 — lote 3 (24/11/2026, aprovado pelo dono)
- **Decoração apagada (6)** `src/assets/decor-apagadas/{lamp,lantern,campfire,cerejeira-lanterna-de-petalas,lava-altar-de-magma,lava-flor-de-brasa}-apagada.png` (pasta própria: o guard de `decor/` reprova PNG sem item): mesma moldura/pé da peça acesa, sem luz (substituem o filtro de `decorLuz.ts`; sem consumidor ainda).
- **Chips redutores** `items/item-chip-reduce-{power,harmony,benevolence}-a.png` (96², alfa real): em uso na loja, folha do item e Mochila desde 29/11/2026 (variação A; o "−6" é desenhado por cima). Variação `-b` (sinal embaixo) sem consumidor.
- **Sortear de novo** `icones-ui/interacao/icon-sortear-de-novo.png` (96², sem consumidor; `DueloSheet` hoje só texto).
- **Rift** `rift/rift-camada.png` (165×192, caixa da camada atual na folha) e `rift/rift-portal.png` (331×420, emoldura os nós de portal no mapa; cinza quando trancado) — em uso desde 29/11/2026.
- Originais e folhas de contato: `E:\Soulmon-assets\p6-novos-lote3\`.

## P6 — botões sm2 sem as gemas das pontas (24/11/2026, dono)
`ui/sm2/sm2-{primary,outline,danger}-{normal,pressed,disabled}.webp` refeitos por edição de pixel (gema e engaste removidos, ponta fechada com cobre/borda; 703×169, alfa real, mesmos nomes). Cortes novos: `esq`/`dir` 62 px (o CSS ainda usa `0 75` em `border-image`; a P5 troca). Originais e JSON: `E:\Soulmon-assets\p6-sm2-sem-gema\`.

## P6 — discos voltar/fechar sem os cristais laterais (24/11/2026, dono)
`ui/sm2/sm2-{voltar,voltar-press,fechar,fechar-press,fechar-disabled}.webp` refeitos por edição de pixel (cristais laterais removidos, aro de cobre liso; mesmos nomes e tamanhos 244/245×239, alfa real, seta/✕ intactos). Originais: `E:\Soulmon-assets\p6-sm2-sem-gema\disco\`.

## Botão EVOLVE v2 (29/11/2026, P6)

- `src/assets/icons/evoluir-btn.png`: arte nova sem cristais nas pontas, 468×137, alfa real, sem texto (substitui a de 04/10).
- `src/assets/icons/evoluir-btn-press.png`: estado pressionado, mesma geometria; sem consumidor ainda (P7 liga por CSS).
- Original e script: `E:\Soulmon-assets\p6-lote4\`.

## P6, 29/11/2026: Feira, brasões e luva (aprovados pelo dono)

- `backgrounds/bg-mission-feira.png` (1200×648) + miniatura 96×52: fundo próprio da conquista da Feira, ligado.
- `soulmon/ranks/rank-mestre.png` (166×160) e `rank-grao-mestre.png` (185×160): falta ligar em `TIER_INSIGNIA_ART`.
- `soulmon/coach/luva-{apontar,tocar,arrastar}.png` (192², dedo para cima): falta ligar no `CoachMark` (hoje SVG `LuvaApontando`).

## P6, 29/11/2026: cards dos jogos v2

- `soulmon/cards/<id>.webp` (10, 600×800): refeitos com cor própria por jogo e identidade Soulmon (spec §8). Aprovados pelo dono.

## P6, 29/11/2026: ícones de tipo Hábito e Tarefa

- `soulmon/tipos/icon-tipo-habito.png` e `icon-tipo-tarefa.png` (128×128, alfa): spec §3.4, aprovados pelo dono; ligados nos modais de criar/editar e nas linhas do `View all` (`TipoIcon`).

## P6, 29/11/2026: cards do Bosque e slots do Evolution Center

- `soulmon/grove-cards/grove-card-{plantio,arvore,mural}.webp` (960×320): spec §13, aprovados pelo dono; ligados em `GuildSheet` (29/11/2026).
- `soulmon/evo/slot-evo-{1..5}.png` (192×192, miolo transparente; 1 = primeiro estágio, 5 = ápice): spec §25.1, aprovados; ligados no `SoulNode` (29/11/2026, `nodeArt.medidasDoSlot`). Nos anéis 3 a 5 a crista deixa o furo abaixo do centro da tela.

## P6, 29/11/2026: EVOLVE em placa dourada

- `icons/evoluir-btn.png` e `evoluir-btn-press.png` (633×146): substituem a arte pixelada; modelo do botão especial, exclusivo da evolução. Aprovados pelo dono. Desabilitado fica em `E:\Soulmon-assets\p6-lote8` (o botão não tem esse estado).

## P6, 29/11/2026: loading de Natal (dezembro)

- `brand/sazonal/loading-12.webp` e `loading-dicas-12.webp` (720x1280): abertura temática de dezembro e fundo das telas de dicas (centro vazio, 22% a 70% da altura). Aprovados pelo dono; falta o código de troca por mês (o vídeo da intro hoje cobre a tela). **Retirados do repo em 30/11/2026** (dono: não usar agora); guardados em `E:\Soulmon-assets
atal-guardado\`.

## P6, 30/11/2026: arte final do early access (widget e farol)

- `public/widget-frames/ea_dezembro.*.png` + prévia `widget-molduras/ea_dezembro.webp` (576x384) e `decor/furn-ea-farol.png` + `decor-fx/furn-ea-farol-chama.png` (168² e 5 quadros): kit holograma aprovado pelo dono; o farol é derivado da decoração aprovada. Fundo `ea-fundo` instalado no #1374 (recorte em paisagem da arte vertical).

## P6, 30/11/2026: fundo early deitado 

- `backgrounds/ea-fundo.webp` + miniatura e `vpet_bg_ea_fundo.webp`. Aprovado pelo dono.

## P6, 30/11/2026: arte final de beta tester

- `soulmon/molduras/beta-tester-moldura.png` (192², furo útil 104 px) e skin `beta_tester` (576x384, manifesto + prévia): arte aprovada pelo dono (moldura circuito cristal, widget geodo).

## P6, 30/11/2026: artes de loading dos combates

- `brand/combate/loading-{fenda,barrage,fusion,guerra,bosque}.webp` (720x1280, texto nos 35% de baixo) (uma por situação, via `loading/EntradaCombate`) e `popup-pesadelo-v3.webp` (alfa 742x915, exibida a 742x1010: moldura do convite e do fim de luta em `NightmareBattle`; não é loading). Aprovadas pelo dono.

## Abertura "Prelúdio" (01/12/2026)

`src/assets/brand/temporada/preludio-{pt,en}.webp` (941×1672, 9:16, webp q78, ~155 KB cada; originais `E:\Soulmon-assets\abertura-porta\porta-D-dono-pt.png` e `porta-D-en.png`): "Prelúdio"/"Prelude", aprovada pelo dono. Arte única (sem vídeo) que substitui a splash e a intro até 31/12/2026 (UTC, `utils/aberturaTemporada.ts`); depois volta a abertura de sempre. Só a URL entra no bundle de entrada. ⚰️ O título "Epílogo"/"Monumento" (`monumento-{pt,en}.webp`, 30/11) saiu do repo.

## Loading do Pesadelo (01/12/2026)

`src/assets/brand/combate/loading-pesadelo.webp` = `E:\Soulmon-assets\p6-lote11\pesadelo\loading-pesadelo-v3.webp` (aprovada pelo dono): a v1 roxa sobre a v2 azul (ChatGPT), a 30% e deslocada. Entra por `loading/EntradaCombate` (`tela="pesadelo"`).

## Telas de loading: onde está cada arte (01/12/2026)

Toda tela de loading usa o `ui/Loader` (texto pixel + barra segmentada) na mesma posição; só o fundo muda. Artes em `src/assets/brand/`: abertura = `temporada/preludio-{pt,en}.webp` (até 31/12) e o vídeo `intro.mp4` + `intro-poster.webp` (fora da temporada); combates = `combate/loading-{arena,masmorra,fenda,barrage,fusion,guerra,bosque,pesadelo}.webp`; dicas do mês = `sazonal/loading-dicas-12.webp` (retirada do repo em 30/11, guardada fora). Fundo claro da Home: sem arte, é a cor `--sm2-home-marfim` (#EDEBE4); a textura `home-scene-texture.webp` só vale no tema escuro.

## Dano contínuo: sangramento (01/12/2026)

Os 4 visuais do dano contínuo usam arte que já existia: queimadura (`st-queimadura`, `fx-queimadura-loop-sheet`), veneno (`st-veneno`, `fx-veneno-loop-sheet`), maldição (`st-maldicao`, `fx-maldicao-loop-sheet`) e sangramento, que reusa `st-dot` e `fx-dot-loop-sheet` (corte vermelho com gota). Não há peça própria de sangramento; se o dono quiser, entra em `docs/ASSETS-A-GERAR.md`.

## P6, 01/12/2026: arte do Natal grátis (dezembro)

- `backgrounds/natal-fundo.webp` (+ miniatura e widget Android), `decor/furn-natal-caixa.png`, `decor/furn-natal-caixas.png` e `soulmon/molduras/natal-moldura.png` (+ `molduras-redondas/natal-moldura.png`, alfa binário): arte final aprovada pelo dono, de `E:\Soulmon-assets
atalinal(-leve)\`. Tabela de nomes e origens em `docs/design/ARTE-NATAL.md` (§P3-NATAL). Prêmios do evento, nunca à venda.
