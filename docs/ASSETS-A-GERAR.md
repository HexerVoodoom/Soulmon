# Assets a gerar — lista completa, por família, com uso, formato e prompt

## ENTREGUE — pratos do sapo e do grilo (10/12/2026, D-115)
`pratos/prato-sapo-assado.png` e `pratos/prato-espetinho-de-grilo.png` instalados (128×128, alfa; fonte em `E:/Soulmon-assets/pratos/`). Ingredientes: ícones `day-marks/sapo.png` e `grilo.png`.

## ESTADO 24/11/2026 — feito x falta (REGISTRO §524, §525, §528, §531)
**Instalado (mergeado):** borda A do popup cristal e quinas geradas pelo dono (`popup-cristal-1024`, #1201 e #1208); fundo B do Fundador (#1207) e chama centrada (#1195); moldura do dono nos modais de NPC e prédio (`ui/moldura/npc-*.webp`, #1209); backgrounds, cenários de combate e cenários de caminho dos 4 elementos e botões `sm2` 9+12 peças (#1188). Os 7 ícones de criatividade e as cenas do Focus estão no #1215 (ABERTO em 24/11; só contam como instalados depois do merge).
**Falta:** (1) topo sem placa para as folhas de baixo (`AreaSheet`/`SheetFrame`), que seguem com a placa desenhada na arte; (2) cenas do Focus refeitas em vista de cima (top-down) com mais tecnologia Soulmon (6 cenas); (3) FX de combate dos 4 elementos: o dono achou pixelado, a P6 confere peça a peça contra os do jogo e regenera só o pior; (4) ícones de hábitos (35 só emoji). Não confundir: os 12 sprites de Soulmon estão aprovados (#1158).

## FEITO — botões PvE e PvP do ranking (18/11/2026, pedido do dono)
**Modal e botão do ranking (18/11/2026, mesma sessão):** `ui/btn-ranking{,-press,-off}.webp` (580×151) e `ui/ranking/ranking-{topo,base,lado-e,lado-d}.webp` (moldura em fatias de 720; topo 720×252, base 720×100, laterais 40×80). Uso: `RankingModal` + `BotaoEspecial variant="ranking"`. `ranking-botao-redondo.webp` NÃO é usado (decisão do dono). Fonte: `E:/Soulmon-assets/gerar-chatgpt/ranking/lote3/`.
`ui/btn-pve{,-press,-off}.webp` (pedra com musgo, folhinha, diamante da alma) e `ui/btn-pvp{,-press,-off}.webp` (faixa vermelha, ouro envelhecido com espinhos), 580×~145, alfa real, ChatGPT (referência: `btn-especial*`). Uso: `BotaoEspecial variant="pve"|"pvp"`. Fonte/prompt/tags em `E:/Soulmon-assets/gerar-chatgpt/ranking/`.

## FEITO — arte do modal FILES (18/11/2026, pedido do dono; só a arte)
`ui/files/` (11 peças WebP alfa real, ChatGPT, ref3 cristal-chama): moldura em fatias (topo/base/laterais), cristal separado, abas normal/ativa, slot vazio/selecionado e disquete 3.5" normal/selecionado para comidas (rótulo creme liso para a arte da comida). Medidas e uso em `ui/files/LEIA-ME.md`. Falta o código do modal montar a moldura (outro agente).

## FEITO — ícone dos Créditos: diamante turquesa (18/11/2026, pedido do dono; aguarda aprovação visual)
`icones-ui/moeda-creditos.png` (256², alfa real, legível a 20 px) trocou o glifo `diamond` em todos os pontos de Créditos via `CreditIcon` (AccountSection, CreditsModal, Cambista/ShopShelf, MercadoSheets). Moeda premium = Créditos (comprada com dinheiro de verdade, vira Bits no Cambista). Fonte/prompt/tags em `E:/Soulmon-assets/elementos-faltantes/`.

## FEITO — título BOSS BATTLE e ícone do Fragmento de Boss (18/11/2026)
`ui/boss-battle-title.png` (1024×275) e `ui/boss-battle-title-pt.png` "BATALHA DE BOSS" (1024×248): lettering de cristal vermelho/ferro no estilo do WIN, alfa real, ChatGPT. `items/boss-shard.png` (256², legível a 24 px), ligado em `itemArt.ts` (`BOSS_SHARD_KEY`, `BOSS_SHARD_ART`) para o `icon` da linha "Boss Shard ×1" do resultado do Match-3. Falta só o código do Match-3 consumir os arquivos. Fonte/prompt/tags em `E:/Soulmon-assets/elementos-faltantes/`.

## FEITO — botão ESPECIAL de compra (18/11/2026, pedido do dono)
Placa dourada em pedra turquesa escura, 3 estados (`ui/btn-especial{,-press,-off}.webp`, 580×146, alfa real, sem texto), pintada no ChatGPT com a moldura de card e a placa de nome como referência. Fonte/prompt/tags em `E:/Soulmon-assets/elementos-faltantes/` (`botao-folha-2.png`, `prompts/botao-especial.txt`, `registro.jsonl`). Usada por `BotaoEspecial` em "Comprar 3 tickets" (Salão) e "Comprar convites" (Arena).

## FEITO — fundos da Home refeitos com a identidade (14/11/2026, REGISTRO §377)

Os 33 cenários do palco (32 `bg-{cerejeira,el,jardim,lava,mar-profundo,neve,ruinas}-*` + `bg-lakeside`) foram refeitos no ChatGPT (original como âncora de composição, chão igual, levemente pixelado) e ganharam malha digital discreta por pós-processo determinístico; aprovados pelo dono em 14/11/2026. Fontes e folhas de contato: `E:/Soulmon-assets/_lote-14-11/fundos-home/` (`contato-*.png`, `contato-malha.png`, `_malha-v3.json`). Fica laranja de propósito: chamas de forja/braseiro em `bg-el-industrial` e `bg-el-fogo` (só o cristal da alma é turquesa). Pendente do dono: `bg-cerejeira-bosque-de-cerejeiras` mostra lava/vulcão, não cerejeiras (nada renomeado).

## PRIORIDADE ALTA — Pódio do ranking (pedido do dono, 13/11/2026: "o pódio do rank está muito feio", REGISTRO §326)

O pódio dos placares dos jogos (`RankingPodium`) já tem a hierarquia nova em CSS e recebe a arte por **slots com troca automática**: basta cair o PNG com o nome exato em `src/assets/soulmon/ranking/` (resolvido por `import.meta.glob` em `index.ts`, `resolvePodiumArt`); sem arquivo, cada peça segue em CSS. Nenhum código a mexer. Gerar no ChatGPT, **uma peça por conversa**, alfa real na 1ª imagem (`gpt_image_2 --background transparent`, nunca chroma; no máximo 3 imagens por conversa). Categoria UI: identidade Soulmon **sutil** (um fio de cobre, circuito turquesa fino, UM cristal turquesa), **sem engrenagem e sem folhas/vinhas**. Pixel art igual aos ícones de item do app. Prompts completos (EN), anexos e passo de redução: `E:\Soulmon-assets\_podio\PROMPTS-CHATGPT.md`; anexos copiados em `E:\Soulmon-assets\_podio\referencias\`. O lugar vazio reaproveita o pedestal apagado em CSS (sem asset próprio).

| id | arquivo | uso | gerar → final | anexos | prompt (resumo; o completo está no PROMPTS-CHATGPT.md) |
|---|---|---|---|---|---|
| `podio-1` | `src/assets/soulmon/ranking/podio-1.png` | pedestal do 1º (centro, o mais alto) | 1536×1024 → **360×240**, alfa | UI kit v1.2-b, `icon-trophy-gold`, `icon-attr-poder`, print do depois | `Podium pedestal block for FIRST PLACE, polished gold, darker gold plinth, thin copper pipe trim on the top edge, fine turquoise circuit lines converging to ONE small turquoise crystal on the front face, crisp pixel art like the attached trophy icons, flat empty top, full width on the bottom edge, no numbers/text, no gears, no leaves/vines, transparent, 3:2` |
| `podio-2` | `.../ranking/podio-2.png` | pedestal do 2º (esquerda) | 1536×1024 → **288×180**, alfa | `podio-1` aprovado, `icon-trophy-silver` | `Same as the attached gold pedestal, in polished silver, lower (about 60% as tall as wide), same identity accents, no numbers/text, no gears, no leaves, transparent, 3:2` |
| `podio-3` | `.../ranking/podio-3.png` | pedestal do 3º (direita, o mais baixo) | 1536×1024 → **288×144**, alfa | `podio-1` aprovado, `icon-trophy-bronze` | `Same as the attached gold pedestal, in reddish bronze, lowest (about half as tall as wide), same identity accents, no numbers/text, no gears, no leaves, transparent, 3:2` |
| `medalha-1` | `.../ranking/medalha-1.png` | medalha do 1º (44 px na tela), com o numeral | 1024² → **128×128**, alfa | `icon-trophy-gold`, `icon-coin`, UI kit v1.2-b | `Round gold rank medal, big bold pixel numeral "1" (55% of the disc), copper rim with fine turquoise circuit ticks, ONE tiny turquoise crystal on top of the rim, pixel art like the trophy icons, no ribbon, no other text, no gears, no leaves, transparent, square 1:1` |
| `medalha-2` | `.../ranking/medalha-2.png` | medalha do 2º (32 px) | 1024² → **128×128**, alfa | `medalha-1` aprovada, `icon-trophy-silver` | `Same as the attached medal in silver with numeral "2"` |
| `medalha-3` | `.../ranking/medalha-3.png` | medalha do 3º (32 px) | 1024² → **128×128**, alfa | `medalha-1` aprovada, `icon-trophy-bronze` | `Same as the attached medal in reddish bronze with numeral "3"` |
| `coroa-1` | `.../ranking/coroa-1.png` | coroa sobre o 1º (40×30 na tela; hoje é o glifo `emoji_events`) | 1024² → **128×96**, alfa | `icon-trophy-gold`, `medalha-1` | `Small gold crown, three rounded points, ONE turquoise crystal on the tall middle point, copper base band with fine turquoise circuit lines, pixel art like the gold trophy icon, no text, no gears, no leaves/laurel, transparent, square 1:1` |

---

## PRIORIDADE ALTA — ícones das categorias unificadas (pedido do dono, 11/11/2026, item F)

As categorias de tarefa e de hábito agora são UMA lista de 10 (`src/types/categories.ts`). Só 7 delas herdam arte antiga (os `icon-cat-*.png` das 8 categorias de antes, desenhados para os significados de antes); **sono, casa e propósito não têm arte** e **criatividade** (que tem a arte herdada) entra aqui por pedido do dono, para ganhar a versão nova. A arte entra por **slots com troca automática**: basta cair `icon-cat-<id>.png` em `src/assets/soulmon/icons/categories/` (resolvido por `import.meta.glob` em `index.ts`; sem arquivo, vale a arte herdada e, sem ela, o glifo Material de `CATEGORY_ICON_NAME`). Nenhum código a mexer. Tamanho: **128×128**, RGBA, alfa real, igual aos ícones existentes. Gerar no ChatGPT (cota volta às 18:13): `gpt_image_2 --background transparent`, nunca chroma. Anexar como referência de estilo um dos `icon-cat-*.png` atuais. Categoria UI/ícone: identidade Soulmon só como UM motivo discreto (um cristal turquesa pequeno OU um fio de cobre), nunca entupir, sem engrenagem.

| id | arquivo (slot) | uso | prompt (EN) |
|---|---|---|---|
| ✅ 13/11 `cat-sono` | `src/assets/soulmon/icons/categories/icon-cat-sono.png` | chip de categoria (Sono), Santuário do Vínculo, listas de atividades | `A single game-UI category icon in the same style, line weight and palette as the existing category icons: a crescent moon with two small stars, soft dark-teal and cream colors, one tiny turquoise crystal as the only accent, pixel-crisp clean edges, transparent background, centered, no text, no gear, square 1:1, 128x128` |
| ✅ 13/11 `cat-casa` | `.../icon-cat-casa.png` | idem (Casa) | `A single game-UI category icon in the same style, line weight and palette as the existing category icons: a small cozy house with a round door and a chimney, warm cream walls and a muted teal roof, one thin copper pipe along the chimney as the only accent, pixel-crisp clean edges, transparent background, centered, no text, no gear, square 1:1, 128x128` |
| ✅ 13/11 `cat-proposito` | `.../icon-cat-proposito.png` | idem (Propósito) | `A single game-UI category icon in the same style, line weight and palette as the existing category icons: a compass rose with a bright guiding star on the north point, cream and dark-teal tones, one tiny turquoise crystal at the center as the only accent, pixel-crisp clean edges, transparent background, centered, no text, no gear, square 1:1, 128x128` |
| ✅ 13/11 `cat-criatividade` | `.../icon-cat-criatividade.png` | idem (Criatividade) — substitui a arte herdada | `A single game-UI category icon in the same style, line weight and palette as the existing category icons: a paint palette with a small lightbulb-shaped spark rising from it, warm cream palette with a few muted color dabs, one small turquoise crystal as the only accent, pixel-crisp clean edges, transparent background, centered, no text, no gear, square 1:1, 128x128` |

Opcional (sem urgência): refazer `corpo`, `mente`, `foco`, `aprendizado`, `relacoes` e `financas`, que hoje usam a arte de Fitness, Wellness, Discipline, Study, Social e Work. Mesmo formato e mesmo slot (`icon-cat-<id>.png`).
## PRIORIDADE ALTA — salas de descanso (oásis), uma por cenário do Foco (pedido do dono, 12/11/2026)

Ao atravessar a porta no fim do mapa, o Soulmon chega à sala de descanso do cenário (`RestRoom`, REGISTRO §301). A arte entra por **slots com troca automática**: basta cair `oasis-<cenário>.(webp|png)` em `src/assets/soulmon/jornada/` (resolvido por `import.meta.glob` em `src/components/play/journeyArt.ts`; sem arquivo, vale o fundo gerado em código com gradiente e lagoa). Tamanho do fundo da jornada: **1024×2048 (1:2), opaco**, a luz e o chão pensados para o Soulmon e o baú aparecerem por cima no meio/baixo da tela e o card do relógio no topo. Categoria CENÁRIO: identidade Soulmon só como acento sutil (1–2 cristais turquesa discretos), sem engrenagem. Gerar no ChatGPT; anexar como referência de estilo um dos blocos de cenário da jornada (`src/assets/focus-jornada/cenario-*.webp`).

| id | arquivo | cenário | prompt (EN) |
|---|---|---|---|
| ✅ 13/11 `oasis-forest` | `src/assets/soulmon/jornada/oasis-forest.webp` | Floresta | `Vertical painted game background, a tranquil rest-room oasis: a calm forest clearing with a still spring-fed pond, soft mossy banks, ferns, a few glowing mushrooms, dappled green light through tall trees, fireflies. Painterly hand-painted style matching the Soulmon journey scene blocks, calm and gentle mood, empty open space in the middle-lower area for a creature to rest, no creatures, no characters, no text, no UI, no cog or gear. Scenery only: at most ONE or TWO small discreet turquoise crystal accents, no copper pipes or circuit lines. Opaque, full-bleed vertical composition, 1:2 aspect ratio (1024x2048).` |
| ✅ 13/11 `oasis-shore` | `src/assets/soulmon/jornada/oasis-shore.webp` | Costa | `Vertical painted game background, a tranquil rest-room oasis: a sheltered tide-pool lagoon on a quiet shore, smooth warm rocks, shallow turquoise water, a few shells, a soft pastel sky at dusk. Painterly hand-painted style matching the Soulmon journey scene blocks, calm and gentle mood, empty open space in the middle-lower area for a creature to rest, no creatures, no characters, no text, no UI, no cog or gear. Scenery only: at most ONE or TWO small discreet turquoise crystal accents, no copper pipes or circuit lines. Opaque, full-bleed vertical composition, 1:2 aspect ratio (1024x2048).` |
| ✅ 13/11 `oasis-cavern` | `src/assets/soulmon/jornada/oasis-cavern.webp` | Caverna | `Vertical painted game background, a tranquil rest-room oasis: a peaceful cave grotto with crystal-clear water in a still pool, smooth stone ledges, a few soft glowing crystals, gentle light rays falling from a skylight in the ceiling, cozy and calm. Painterly hand-painted style matching the Soulmon journey scene blocks, calm and gentle mood, empty open space in the middle-lower area for a creature to rest, no creatures, no characters, no text, no UI, no cog or gear. Scenery only: at most ONE or TWO small discreet turquoise crystal accents, no copper pipes or circuit lines. Opaque, full-bleed vertical composition, 1:2 aspect ratio (1024x2048).` |
| ✅ 13/11 `oasis-garden` | `src/assets/soulmon/jornada/oasis-garden.webp` | Jardim | `Vertical painted game background, a tranquil rest-room oasis: a small hidden garden pond with water lilies, stepping stones, flowering shrubs, warm golden light, butterflies, a little wooden bench. Painterly hand-painted style matching the Soulmon journey scene blocks, calm and gentle mood, empty open space in the middle-lower area for a creature to rest, no creatures, no characters, no text, no UI, no cog or gear. Scenery only: at most ONE or TWO small discreet turquoise crystal accents, no copper pipes or circuit lines. Opaque, full-bleed vertical composition, 1:2 aspect ratio (1024x2048).` |
| ✅ 13/11 `oasis-workshop` | `src/assets/soulmon/jornada/oasis-workshop.webp` | Oficina | `Vertical painted game background, a tranquil rest-room oasis: a quiet cozy workshop courtyard with a calm reflecting basin, warm hanging lanterns, shelves of tools put away for the night, a sleepy cat bed, soft amber light. Painterly hand-painted style matching the Soulmon journey scene blocks, calm and gentle mood, empty open space in the middle-lower area for a creature to rest, no creatures, no characters, no text, no UI, no cog or gear. Scenery only: at most ONE or TWO small discreet turquoise crystal accents, no copper pipes or circuit lines. Opaque, full-bleed vertical composition, 1:2 aspect ratio (1024x2048).` |
| ✅ 13/11 `oasis-observatory` | `src/assets/soulmon/jornada/oasis-observatory.webp` | Observatório | `Vertical painted game background, a tranquil rest-room oasis: a serene observatory terrace with a mirror-still pool reflecting a starry sky, a small open dome in the background, soft blue and violet light. Painterly hand-painted style matching the Soulmon journey scene blocks, calm and gentle mood, empty open space in the middle-lower area for a creature to rest, no creatures, no characters, no text, no UI, no cog or gear. Scenery only: at most ONE or TWO small discreet turquoise crystal accents, no copper pipes or circuit lines. Opaque, full-bleed vertical composition, 1:2 aspect ratio (1024x2048).` |

---

## PRIORIDADE ALTA — ícones de MATERIAL em imagem (pedido do dono, 12/11/2026)

O baú da sessão de foco (`FocusBag`, com tooltip e animação de itens) mostra hoje o **emoji** de cada material. A arte entra por **slots com troca automática**: basta cair `<id>.(webp|png)` em `src/assets/soulmon/icons/materiais/` (resolvido por `import.meta.glob` em `src/utils/materialIcons.ts`; sem arquivo, vale o emoji). Um por material existente (16, ids de `MATERIAL_BUILDING`). **128×128, alfa real, fundo transparente** (`gpt_image_2 --background transparent`, nunca chroma). Gerar no ChatGPT, categoria ITEM: no máximo UM motivo discreto de identidade Soulmon (`docs/REGRA-IDENTIDADE-SOULMON.md`). Anexar um ícone de item existente (ex.: um chip) como referência de estilo.

| id | arquivo | nome | prompt (EN) |
|---|---|---|---|
| ✅ 13/11 `spark` | `src/assets/soulmon/icons/materiais/spark.webp` | Faísca | `Game item icon, a small bright four-point spark of electric yellow light, centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |
| ✅ 13/11 `moss` | `src/assets/soulmon/icons/materiais/moss.webp` | Musgo | `Game item icon, a tuft of soft green moss with tiny curled fronds, centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |
| ✅ 15/11 `prism` refeito e instalado (REGISTRO §406; 13/11: o antigo era um pilar de cristal com tampas de cobre, não um prisma) | `src/assets/soulmon/icons/materiais/prism.webp` | Prisma | `Game item icon, a faceted triangular prism crystal catching a rainbow edge of light, centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |
| ✅ 13/11 `pebble` | `src/assets/soulmon/icons/materiais/pebble.webp` | Seixo | `Game item icon, a smooth rounded river pebble, grey-blue with a pale vein, centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |
| ✅ 13/11 `ore` | `src/assets/soulmon/icons/materiais/ore.webp` | Minério | `Game item icon, a rough chunk of ore rock with a seam of teal metal, centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |
| ✅ 13/11 `ink` | `src/assets/soulmon/icons/materiais/ink.webp` | Tinta | `Game item icon, a small glass inkwell with a dark blue ink drop and a quill tip, centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |
| ✅ 13/11 `gear` | `src/assets/soulmon/icons/materiais/gear.webp` | Engrenagem | `Game item icon, a small worn brass cog wheel (this is the ONE place a cog is allowed: it is the item itself), centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |
| ✅ 13/11 `fang` | `src/assets/soulmon/icons/materiais/fang.webp` | Presa | `Game item icon, a single curved cream-colored fang with a worn tip, centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |
| ✅ 13/11 `laurel` | `src/assets/soulmon/icons/materiais/laurel.webp` | Louro | `Game item icon, a small laurel leaf sprig, two green leaves on a thin stem, centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |
| ✅ 13/11 `ribbon` | `src/assets/soulmon/icons/materiais/ribbon.webp` | Fita | `Game item icon, a short knotted ribbon in warm coral red with a tail, centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |
| ✅ 13/11 `essence` | `src/assets/soulmon/icons/materiais/essence.webp` | Essência | `Game item icon, a tiny glass vial of swirling pale teal essence, centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |
| ✅ 13/11 `down` | `src/assets/soulmon/icons/materiais/down.webp` | Penugem | `Game item icon, a soft fluffy white feather tuft, centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |
| ✅ 13/11 `cipher` | `src/assets/soulmon/icons/materiais/cipher.webp` | Cifra | `Game item icon, a small stone tablet engraved with three abstract glyphs, centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |
| ✅ 13/11 `page` | `src/assets/soulmon/icons/materiais/page.webp` | Página | `Game item icon, a single parchment page with a curled corner and faint lines, centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |
| ✅ 13/11 `keepsake` | `src/assets/soulmon/icons/materiais/keepsake.webp` | Lembrança | `Game item icon, a small gift-wrapped keepsake, kraft box tied with twine, centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |
| ✅ 13/11 `crest` | `src/assets/soulmon/icons/materiais/crest.webp` | Brasão | `Game item icon, a small shield crest with a simple bird silhouette, centered on a transparent background, soft dark outline, subtle highlights, hand-painted pixel-friendly style matching the other item icons of the game, at most one small discreet motif of a turquoise crystal or copper wire, no text, no decorative cog, square 1:1` |

---


## PRIORIDADE MÁXIMA — botões de renomear da Hexsmith (pedido do dono, 11/11/2026)

Hoje a tela usa hexágonos GENERATIVOS em código (`src/components/hex/HexRenameButton.tsx`). A arte final entra por **slots com troca automática**: basta cair `btn-lapis.(webp|png)` e `btn-chama.(webp|png)` em `src/assets/soulmon/hexsmith/` (resolvido por `import.meta.glob` em `index.ts`; sem arquivo, vale o hexágono generativo). Gerar no ChatGPT (cota volta às 18h) e instalar por PR. Categoria UI: pode levar a identidade Soulmon; sem engrenagem.

| id | arquivo | uso | formato | prompt (EN) |
|---|---|---|---|---|
| ✅ 11/11 `hexsmith-btn-lapis` | `src/assets/soulmon/hexsmith/btn-lapis.webp` | botão da Hexsmith: trocar o NOME do Soulmon (à direita da Coroa) | 256×256, alfa real, fundo transparente, mesmo tamanho dos 5 hexágonos | `A single hexagonal game-UI button, same style, colors, frame thickness and glow as the five port hexagons of the Hexsmith screen (dark teal inner hex, thick colored metallic rim in magenta-pink, small cyan diamond studs at the top and bottom vertices), a clean pencil icon inside (diagonal pencil with eraser, slightly worn silver and cream), pixel-crisp, transparent background, centered, no text, no gear, square 1:1` |
| ✅ 11/11 `hexsmith-btn-chama` | `src/assets/soulmon/hexsmith/btn-chama.webp` | botão da Hexsmith: trocar o NOME do ESPECIAL | 256×256, alfa real, fundo transparente, mesmo tamanho dos 5 hexágonos | `A single hexagonal game-UI button, same style, colors, frame thickness and glow as the five port hexagons of the Hexsmith screen (dark teal inner hex, thick colored metallic rim in warm orange, small cyan diamond studs at the top and bottom vertices), a small flame icon inside (RECOLORIDA em 12/11/2026 para fogo TURQUESA: núcleo #7ff7ee, bordas #1fb5ad; a laranja ficou em E:Soulmon-assetshexsmith-btnsbtn-chama-laranja.png), pixel-crisp, transparent background, centered, no text, no gear, square 1:1` |

Anexar como referência de estilo o print da tela da Hexsmith (os 5 hexágonos). Transparência real: `gpt_image_2 --background transparent`, nunca chroma.

---

> **REGRA DE IDENTIDADE (dono, revista em 09/11/2026):** os motivos Soulmon (turquesa ESCURO, cristais da alma com chama, canos de cobre, circuitos, folhinhas, tudo por cabo; nunca engrenagem) valem SÓ para UI (molduras, botões, HUD, painéis), prédios/NPCs/mapas/hub e site/marketing; em cenário de combate, só como acento sutil (1–2 cristais discretos); em itens, poções, chips e ícones de atributo, no máximo UM motivo discreto. NUNCA em criaturas/sprites, FX de ataque e status e ícones de elemento, nem em asset cujo tema não comporte — ali o elemento e a espécie mandam e o prompt traz "no copper pipes, no circuit lines, no leaves, no turquoise crystals unless the element itself calls for it". Texto canônico: `docs/REGRA-IDENTIDADE-SOULMON.md`.
> **Checklist de revisão de arte:** conferir pela CATEGORIA do asset, conforme `docs/REGRA-IDENTIDADE-SOULMON.md` (versão de 09/11/2026). Criatura/sprite, FX e ícone de elemento NÃO são reprovados por faltar turquesa, cristal, cobre ou circuito: ali o elemento e a espécie mandam.

> **Data:** 15/09/2026 · **Base:** `INVENTARIO-ASSETS.md` (o que existe, medido) + as decisões do
> dono D1–D9 (15/09). Este documento é a **fila de trabalho**: cada linha "falta" tem uso,
> tela, formato, destino no repo, mapa que registra e o prompt pronto.
> **Quem executa:** a SQUAD-ARTE (`.claude/skills/squad-arte/`), um agente por família (§0).
> **Regra:** pixel art só dentro do visor (`manual/04-IDENTIDADE-VISUAL.md` §1). Nada aqui
> desenha botão, ícone de sistema, moldura ou janela — isso é `--sm2-*` + Material.

---

## 0. Famílias e agentes

| Família | Agente | O que cobre |
|---|---|---|
| Cenários | `arte-cenario` | cenas 1080×1920 (masmorra, arenas, minijogos) e pet-box 1200×648 (loja/palco) |
| Criaturas | `arte-criatura` | sprites das linhas, placeholder de forma pendente, recorte de `branches/` |
| FX e animação | `arte-fx` | partículas, spritesheets, FX de elemento, ganho/movimento |
| Emblemas | `arte-emblema` | as 8 conquistas exibíveis no visor |
| Marca | `arte-marca` | logo canônico (kit E:), favicons, manifest, launcher, splash, ícone de notificação |
| HUD do visor | `arte-hud-visor` | barras HP/XP, moldura 9-slice, sigilos, nós da EvoArvore, glifos do overlay |
| **Loja (material da Play)** | `arte-gerador familia=loja` (desde 21/09/2026) | 8 screenshots ×2 idiomas (captura + legenda, não geração), feature graphic 1024×500 ×2 e o recorte `og:image` 1200×630 — §14 |
| Instalação | `arte-instalador` | copia para o repo, registra nos mapas, bump de cache, testes |
| Conferência | `arte-conferente` | alfa real, xadrez, paleta, tamanho, chão 74%, costura, folha de contato |

Fluxo: `arte-<família>` gera → `arte-conferente` aprova → `arte-instalador` instala → `/soulmon fechar`.

---

## 1. Blocos de estilo (colar no início de todo prompt)

**[CENA]** — cena cheia 1080×1920
```
Retro pixel art background, 16-bit era, TALL VERTICAL PORTRAIT composition, 9:16 aspect ratio, much taller than wide. Dark fantasy meets ancient technology. Palette: deep petrol teal and near-black green as the base, glowing turquoise cyan as the only strong light source, aged copper and gold as accents. Recurring motifs: carved ancient stone, creeping vines and leaves over metal, faint circuit-board traces etched into surfaces, floating turquoise crystals. Mostly dark values with a few bright cyan light points. Flat colors, chunky visible pixels. No characters, no creatures, no text, no logos, no UI, no frame or border. Keep the middle of the image visually calm so sprites stay readable. CRITICAL — THE BOTTOM OF THE IMAGE: the lower 26 percent must be CONTINUOUS floor a character can stand on; do NOT put a black band or any letterboxing.
```

**[PET-BOX]** — faixa da loja / palco 1200×648
```
Retro pixel art background, 16-bit era, WIDE HORIZONTAL BANNER composition, about 1.85:1, wider than tall. Dark fantasy meets ancient technology. Palette: deep petrol teal and near-black green as the base, glowing turquoise cyan as the only strong light source, aged copper and gold as accents. Recurring motifs: carved ancient stone, creeping vines and leaves over metal, faint circuit-board traces etched into surfaces, floating turquoise crystals. Mostly dark values with a few bright cyan light points. Flat colors, chunky visible pixels. No characters, no creatures, no text, no logos, no UI, no frame or border. The floor line sits at exactly 74% of the image height, with clean empty floor below it for a character to stand on.
```

**[SPRITE]** — peça recortada (ícone, emblema, FX, placeholder), gerada em FOLHA sobre branco
> Paleta teal/cobre abaixo só para peça de UI e emblema da marca (`docs/REGRA-IDENTIDADE-SOULMON.md`). Criatura, FX de ataque/status, ícone de elemento e placeholder de criatura usam a cor do ELEMENTO/espécie e levam "no copper pipes, no circuit lines, no leaves, no turquoise crystals unless the element itself calls for it". Item/poção/chip: no máximo UM motivo discreto.
```
Pixel-art game sprite in the "SOUL MON" style: 16-bit dark fantasy tech-dungeon. Palette (UI/brand pieces only; for creatures, FX and element icons use the ELEMENT colors instead and add: no copper pipes, no circuit lines, no leaves, no turquoise crystals unless the element itself calls for it): deep teal #0E2E2E / #123232, neon cyan #6EFFFB, copper-bronze #C98B4B with darker #8A5A2B shading, electric blue #3E9EFF, near-black outline #061414. Chunky readable pixels, HARD aliased edges, 1px dark outline around every shape. STRICT: NO blur, NO soft glow, NO drop shadow, NO gradients, NO translucent aura, NO semi-transparent pixels. PURE SOLID WHITE BACKGROUND (#FFFFFF), nothing else behind the sprites. Each item is a CUT-OUT object floating alone on the white — no sky, no ground, no square tile, no frame. No watermark, no text, no letters, no numbers. Lay the items out in a neat grid with generous empty white gaps between them so they can be cut apart.
```
Recorte depois com `scripts-arte/_fatiar.mjs` (projeção de pixels; aborta se a contagem não bater).
Para peça única que precise de alfa limpo, trocar o fundo por **verde chapado `#00FF00`** e
recortar por chroma-key (`chroma-key.mjs`) — nunca pedir "transparent PNG".

**Blocos do padrão de 23/09/2026** (`GUIA-CONSISTENCIA-2026-09-23.md`; prompts completos em `PROMPTS-HIGGSFIELD-2026-09-23.md`). Gerados no Higgsfield (`gpt_image_2`, 2k, high), com **uma** imagem de referência do próprio projeto; fundo `transparent` salvo mapa/cena.

**[PRÉDIO]** — 1:1 (avulso) ou 3:2 (folha de 3 ou 6, `3 columns x 2 rows grid with wide empty gaps`)
```
A single isometric pixel-art building, centered, fully isolated on a fully transparent background, no ground tile, no text, no letters, no glow haze, no drop shadow outside its base. Detailed crisp 16-bit pixel art matching the attached reference exactly: dark deep-teal stone and metal (#071413, #0F2A29, #163735), copper/bronze trim (#C68642), small green vines, circuit-line engravings, arcane-tech ancient ruins mood. Signature details: faceted glowing turquoise SOUL CRYSTALS (#5FF3E0) with a tiny flame inside and TURQUOISE FLAMES burning in small braziers. True isometric 2:1 angle, light from top-left, same scale for every piece of the batch. Built from its OWN MATERIAL with its own small accent color: <PRÉDIO — material — acento>.
```

**[PRÉDIO-VIVO]** — igual ao [PRÉDIO], trocando a última frase
```
… The structure is CLEARLY A CREATURE, like the Trent of Legend of Mana: the whole building IS the being, with an unmistakable expressive face sculpted into its body (big eyes with brows and lids, a nose or snout, a real mouth with lips or teeth, cheeks, wrinkles), a personality and a pose. Never humanoid: no human body, no arms, no legs, it stays rooted like a building. COLOR: the body uses the natural rich colors of its own material (not all teal) - teal is reserved for the soul crystals and flames; keep values dark and moody, saturated but not candy.
```

**[MAPA-ISO]** — 3:4 (ou 9:16), opaco
```
Isometric pixel-art game map background, top-down 2:1 isometric view, EXACTLY the same art style and palette as the attached reference (dark deep-teal stone #071413/#0F2A29, copper/bronze accents #C68642, glowing cyan crystals and circuit-line runes #5FF3E0, mossy green vines, arcane-tech ancient ruins). NO buildings, NO characters, NO text, NO UI. Crisp 16-bit pixel art, dark moody edges fading into a #08191A void so the map floats. A single floating island plateau with 6 empty flat square plots in a regular grid of 2 columns by 3 rows, connected by glowing circuit-line stone paths, a central plaza with a cyan crystal obelisk, scattered crystals, ruin fragments and vines.
```

**[UI-KIT]** — 4:3 / 3:2 / 1:1, `transparent`; só vale DENTRO do visor (fora dele é `--sm2-*` + Material)
```
Match EXACTLY the attached reference UI kit style (SOUL MON UI DESIGN KIT v1.2): flat front-facing pixel-art UI, dark deep-teal panels (#0F2A29), thin copper pipe borders with small rivets, glowing turquoise neon (#5FF3E0) for active states, restrained and clean, straight edges suitable for 9-slice. Every piece fully isolated on a fully transparent background with wide empty gaps. NO text, NO letters, NO numbers on any piece. Icons: bold simple shapes readable at 24px, max 5 colors, no box behind them.
```

**[NPC-BUSTO]** — 1:1, 2k, high, `transparent`, **sem imagem de referência** (molde canônico do dono; ver também memória `npc-molde-e-gpt-image-2-5-flare`)
```
Generate an original creature NPC for a monster-raising RPG inspired by Digimon, Pokémon, Monster Rancher, Yu-Gi-Oh, Warhammer, Palworld, Legend of Mana, Final Fantasy, Hello Kitty, Tamagotchi, Ragnarok Online and World of Warcraft. Do not copy any existing franchise character. Detailed pixel-art CHARACTER PORTRAIT, BUST ONLY: head, shoulders and upper chest, cropped at mid-torso, three-quarter view facing slightly toward the viewer, centered, fully isolated on a fully transparent background, no frame, no text. Clean bold BLACK OUTLINES around every shape, 32-bit era pixel art with noticeably more detail than a tiny sprite, cel shading with 2 to 3 tones per color, crisp pixels, no blur. The creature is NOT human; it is an expressive monster NPC with a strong readable silhouette. CREATURE: <espécie + elemento + essências>. PROFESSION: <função> — make the profession unmistakable through its outfit and props: <adereços>. It belongs to a place that is <local>, so its body materials echo that place. COLORS: <cores>, plus small glowing turquoise soul-crystal accents (#5FF3E0) as the shared signature of the world. Do not tint the whole creature in a single hue — use clearly distinct colors.
```
⚠️ Decisão do dono de 14/10/2026: em NPC, sem cartola/goggles/arreio/cinto/penca de bolsinhas, cobre só como detalhe, expressão calma; a regra de "uma cor dominante por criatura" foi **revogada**; sem pós-processo de pixel.

**[ELEMENTO]** — quando o matiz precisar sair do kit (fogo, gelo…): manter a **linguagem** do
[SPRITE] (pixel chapado, contorno quase-preto, sem halo) e liberar só a cor dominante.

---

## 2. Cenários — `arte-cenario`

### Tem
- 9 cenas 1080×1920: `dungeon-6..10`, `tournament-night`, `tournament-final`, `minigame-dino`, `minigame-rps` (`src/assets/soulmon/bg/`, `dungeonScenes.ts`).
- 5 cenas 1080×1920 `dungeon-classic-{retro,vhs,sol,crt,glitch}` — os andares clássicos de `DUNGEON_SCENES`, que eram gradiente CSS (rodada 3 extras v3, instaladas 30/09/2026, §8 I9).
- 8 pet-box 1200×648: attic, arcade, library, shrine, rooftop, cloudsea, observatory, swamp (`src/assets/backgrounds/`, `PET_BACKGROUNDS`).
- 7 pet-box 1200×648 noturnos (fundos-v2, instalados 30/09/2026, §8 I10): os 5 estágios do Bosque `bg-guild-{clareira,ramagem,copa,mata,bosque-antigo}` (chão 66%, eram gradiente CSS) e os postais do Passeio `bg-campina`/`bg-cavernas` (chão 74%, não vendidos).
- 2 fundos de área 760×1344: `bg-hall`, `bg-laboratorio` (`src/assets/soulmon/areas/`, `HALL_BG`/`LABORATORIO_BG`; §8 I10) — o Hall e o Laboratório deixaram de cair no degradê do `AreaScene`.
- 1 fundo da Home: `home-scene-1547.png`.
- Guardados (não instalar): `evolution-ritual`, `evolution-ultra` (cerimônia é vídeo); `entrega3/` (dia — descartado, D4).

### Falta — C1: regerar os 5 andares antigos em pé (1080×1920)

Uso: `DungeonGame` (`Jogos › MasmorraTurno/MasmorraAndar`), andares 1–5. Hoje 960×540 com `cover` cortando ~70%. Destino `src/assets/soulmon/bg/dungeon-N.png` (substitui). Mapa: já importado em `dungeonScenes.ts`; atualizar `accent` onde a paleta muda.
Método: **anexar a versão 960×540 atual como referência** e pedir "same scene, redrawn as tall portrait". **Exceção de paleta aberta pelo dono (15/09):** `dungeon-4` mantém o violeta e `dungeon-5` o rosa — nomes e `accent` ficam; o resto da cena segue o kit.

| id | nome (hoje) | prompt (depois de [CENA]) |
|---|---|---|
| `dungeon-1` | Gruta Azul | `SCENE: a flooded blue grotto, wet stone walls with dripping stalactites, a still pool reflecting a few turquoise crystals, copper pipes half-buried in the rock, faint circuit traces under the water. Recreate the attached reference scene faithfully as a tall portrait.` |
| `dungeon-2` | Caverna Verde | `SCENE: a mossy green cavern, roots and vines hanging from the ceiling, bioluminescent fungi in muted cyan, an old copper doorway overgrown at the far end, circuit traces on the doorway lintel.` |
| `dungeon-3` | Salão Dourado | `SCENE: a ruined golden hall, tall copper-gold columns, a cracked ceremonial floor, hanging chains, dim gold light with one turquoise brazier, vines climbing the columns.` |
| `dungeon-4` | Abismo Violeta (exceção: violeta permitido) | `SCENE: a bottomless abyss seen from a narrow stone bridge, copper scaffolding and chains vanishing into darkness below, a muted violet glow rising from far below as this scene's accent, floating crystals. Keep the violet desaturated and deep; everything else stays dark teal and copper.` |
| `dungeon-5` | Fenda Rósea (exceção: rosa permitido) | `SCENE: a narrow crystal rift, jagged crystal walls glowing a muted dusty rose as this scene's accent, a thin path of carved stone, copper anchors bolted into the rock, a few turquoise crystals. Keep the rose desaturated; everything else stays dark teal and copper.` |

### Falta — C3: 17 pet-box que hoje são gradiente CSS (1200×648)

Uso: `Loja › CenariosMobilias` (catálogo) e o palco da Home (`CompanionHUD`). Destino `src/assets/backgrounds/<id>.png`. Mapa: `PET_BACKGROUNDS[id]` ganha `image:`, `baseColor` reamostrado da faixa inferior, `slots`/`horizonY` mantidos; conferir chão em 74% (senão `setting:'void'`). Os 2 de arena se vendem por Emblemas (`TorneioSegmento`).

| id | nome | prompt (depois de [PET-BOX]) |
|---|---|---|
| `bg-arena-champion` | Arena dos Campeões | `SCENE: the floor of an ancient stone arena at night, tiered empty stands as dark silhouettes, copper-gold banners hanging on the far wall, one champion's laurel carved in stone above a gate, turquoise braziers at both sides, circuit traces in the arena floor.` |
| `bg-arena-spotlight` | Arena sob Holofotes | `SCENE: a dark arena floor lit by a single cone of turquoise spotlight from above, copper rigging and cables in the rafters, the crowd only as a dark mass, a chalk circle on the stone floor.` |
| `bg-room` | Quarto | `SCENE: a cozy small bedroom at night, a round window with stars, a wooden desk with a small turquoise screen glowing, a copper reading lamp, a rug, vines on the windowsill, circuit traces on the wall panel.` |
| `bg-night` | Céu Noturno | `SCENE: an open hilltop under a vast night sky, deep teal sky with pinpoint stars and a thin crescent, a single ancient copper obelisk with circuit traces, floating turquoise crystals near the horizon, low grass floor.` |
| `bg-desert` | Deserto Pixel | `SCENE: a dark desert at night, dunes as layered silhouettes, a half-buried copper machine ruin with cyan lights still blinking, a distant carved stone gate, cool teal sand instead of yellow.` |
| `bg-forest` | Floresta Nativa | `SCENE: a dense night forest, tall dark trunks, hanging vines and leaves, fireflies and small turquoise crystals as the only light, an ancient copper marker stone with circuit traces on the path.` |
| `bg-snow` | Terra Gelada | `SCENE: a frozen plain at night, ice-blue snow with a teal cast, a frozen copper pipeline crossing the scene, ice crystals glowing turquoise, aurora as faint cyan bands in the sky.` |
| `bg-lava` | Montanha de Lava | `SCENE: a volcanic slope at night, black rock, lava only as thin copper-orange cracks (muted, not red), a stone forge doorway with circuit traces, heat shimmer drawn as pixel stripes. Copper-orange is the accent, cyan stays as crystal light.` |
| `bg-sakura` | Cerejeira | `SCENE: a night garden with one large tree whose blossoms are pale turquoise-white instead of pink, petals drifting, a carved stone lantern glowing cyan, a copper footbridge over a still pond. NO pink, NO magenta.` |
| `bg-toytown` | Cidade dos Brinquedos | `SCENE: a whimsical miniature town of block-like houses with copper roofs and round cyan windows, toy-like proportions, a small wind-up mechanism visible on one house, circuit traces as the streets.` |
| `bg-synthwave` | Synthwave → **repaletizar** | `SCENE: a retro grid horizon at night, the grid drawn as turquoise circuit traces on dark teal ground, a huge dark sun disc with copper stripes on the horizon, distant mountain silhouettes. NO magenta, NO purple, NO pink — cyan and copper only.` |
| `bg-mission-filecity` | Cidade do Arquivo | `SCENE: a city of towering filing cabinets and stacked drawers as skyscrapers, copper handles and labels, cyan lit slots like windows, a narrow street floor of dark stone with circuit traces.` |
| `bg-mission-infinity` | Monte Infinito | `SCENE: a mountain path climbing into clouds, carved stone steps, prayer-like copper plates hung on a rope, turquoise crystals marking the way up, a summit lost in cyan mist.` |
| `bg-mission-coliseum` | Coliseu Digital | `SCENE: a colosseum whose arches are made of glowing circuit traces, stone and copper structure, holographic-looking cyan pillars, sand floor drawn in dark teal.` |
| `bg-mission-abyss` | Abismo da Masmorra | `SCENE: the mouth of a deep dungeon pit, stone ledge in front, chains and copper cages hanging over the void, faint cyan glow rising from below, vines on the ledge.` |
| `bg-mission-dinoland` | Vale dos Dinos | `SCENE: a prehistoric valley at night, giant fern silhouettes, a huge fossil skeleton half-buried with copper bolts holding it, turquoise crystals growing from the bones, dark grass floor.` |
| `bg-mission-aurora` | Aurora Digital | `SCENE: a snowy ridge under a digital aurora drawn as bands of cyan pixel stripes, an old copper antenna array pointing at the sky, circuit traces glowing in the snow.` |

**Regerar** (decisão 15/09) `bg-gameboy`, `bg-matrix`, `bg-ocean` em 1200×648, anexando o 800² atual como referência:

| id | nome | prompt (depois de [PET-BOX]) |
|---|---|---|
| `bg-gameboy` | LCD Retrô | ✅ 21/09 (R2-6). **Sem o bloco [PET-BOX]** — com ele o gerador devolve masmorra com chão oliva (t1 reprovada). Prompt que obedeceu, com referência sintética (campo `#8BAC0F`/`#9BBC0F`, grade 1px `#7A9A0A` a cada 6px, bisel cobre 24px, 2 px ciano): `Retro pixel art, 16-bit era, WIDE HORIZONTAL BANNER 16:9. The ENTIRE image is the flat LCD screen of an old handheld console seen perfectly straight on, filling the frame edge to edge: a uniform olive-green LCD field (#8BAC0F and #9BBC0F) with a visible fine pixel grid of slightly darker olive lines (#7A9A0A), matte and flat. The only decoration: a thin aged-copper bezel strip (#C68642) along the far LEFT and far RIGHT edges, about 2 percent of the width each, and two tiny cyan (#5FF3E0) status pixels in the top-right corner. The lower 26 percent of the screen is a slightly darker olive band of the same LCD, with a clean horizontal floor line at exactly 74 percent of the image height. No architecture, no stone, no columns, no vines, no crystals, no circuit traces, no characters, no creatures, no text, no logos, no UI, no device body, no hands, no reflections, no gradients, no vignette. Recreate the attached reference faithfully at full resolution; this is a faithful reproduction of an approved design, not a new interpretation. Wide 16:9.` |
| `bg-matrix` | Matriz Verde | `SCENE: a dark void with columns of falling glyph-like pixels in muted green-cyan, denser at the sides and calm in the middle, a flat dark floor of circuit traces. Recreate the attached reference faithfully as a wide banner.` |
| `bg-ocean` | Fundo do Mar | `SCENE: the sea floor at night, dark teal water, a sunken copper machine with cyan lights, kelp silhouettes at the sides, rising bubbles, sand floor. Recreate the attached reference faithfully as a wide banner.` |

---

## 3. Criaturas — `arte-criatura`

### Tem
- 6 linhas × 4 estágios (`lines/`, 256²) + as 11 formas completas de kaelen/orrin/thalindra (`lines/full/`).
- Árvore genérica de 11 formas (`rookie.png`…`ultra.png`, 384²).
- `dungeon-spirit`, `mascot-raven`.
- `branches/` (Igni/Nautil/Astria, 4 formas cada, 2048² com xadrez falso) — **entra na pré-seleção do free (D1)**.

### Falta — B1: recortar `branches/` (12) para sprite
Uso: pré-seleção do free (`Onboarding-funil › EscolherPersonagem`) — passa de 6 para 9 linhas. Formato 256² alfa. Pipeline: `scripts/dechecker.mjs` → recorte da bounding box → `finalize-oracle-sprites.sh` (sharp, nearest). Destino `src/assets/soulmon/lines/{igni,nautilu,astrase}-{rookie,champion,ultimate,mega}.png`; mapa `DUNGEON_LINE_SPRITES` + `DUNGEON_LINE_NAMES` (nomes sem `-mon`; o guard `sprites.dungeonRoster.test.ts` exige 6 linhas — **precisa subir para 9 no teste**). Sem geração nova.

### Falta — C2: placeholder de forma pendente (3 estados)
Uso (D1): o pago recebe o rookie gerado; as formas seguintes só são geradas quando ele chega lá. Enquanto isso, `Home › PetDeckEstados`, `Evolução › EvoSpriteEstados/EvoArvore`, `Onboarding-oráculo › Gerando/RevealSemSprite` mostram um placeholder **dentro do visor**. Formato 256² alfa, 3 peças, gerar em folha 3×1 sobre branco.
Destino `src/assets/soulmon/placeholder/`; mapa novo `placeholderArt.ts` (`'egg' | 'cocoon' | 'glitch'`), consumido por `getSpriteForStage` quando `stage.spriteUrl` estiver vazio.

```
[SPRITE] Three creature placeholders for a virtual-pet screen, left to right: (1) EGG — a rounded egg with a faint turquoise crack pattern like circuit traces, resting, no face; (2) COCOON — a dark teal cocoon wrapped in copper bands with one cyan glow slit, a silhouette of "something forming" inside; (3) GLITCH — the same egg but drawn as broken pixel blocks shifting sideways, a few blocks displaced, meaning "generation failed". Same size, same ground line. Square 1:1 full-bleed composition.
```

### Não gerar
Idle animado / spritesheet de criatura (D5: um sprite por pet, expressão por deformação em CSS). `entrega5/` arquivada.

---

## 4. FX e animação — `arte-fx`

### Tem (instalado)
- `fx/` 12: care-drop/heart-pair/heart-shine/heart-solid/hug/shower + fx-attack/defeat/dizzy/hit/shield/sparkle (`fxArt.ts`, chave = emoji).
- `fx-ataque/` 816 derivados (`derivedAttackFxArt.ts`).

### Tem (gerado, instalar) — F1..F4
| Leva | Peças | Uso | Destino / mapa |
|---|---|---|---|
| F1 `entrega4/` anims | 7 spritesheets 64² (eat-crumbs 4, heart-burst 4, shower-splash 4, sleep-z 3, poop-plop 3, sparkle-pop 4, dust-step 3) | `Home › PetCarinho` (heart-burst substitui os 3 corações estáticos), banho, `PetDormindo` (sleep-z — hoje sem sinal de sono), cocô ao aparecer, dia perfeito/compra (sparkle), passo (`walkPx`) | `soulmon/fx/anim-*.png`; infra: `background-position` em `steps(N)`, `prefers-reduced-motion` → último quadro |
| F2 `entrega2/` ganho | 6 × 96²: perfect-day, levelup, chest, confetti, evolution-burst, focus-seal | `DailyReportModal` (dia perfeito — só se desenhado no visor), masmorra (andar), evolução | `soulmon/fx/`, `fxArt.ts` |
| F3 `entrega2/` movimento | 6 × 64² + `fx-heal`, `move-poof` | passo, salto/queda do Dino, sono/acordar | idem; sem chamada hoje — instalar junto com a animação |
| F4 `entrega6/` base | 102 × 128² (17 elementos × aura/cast/defended/impact/orb/slash) | D9: `fx-<el>-aura` na Evolução/Ficha pelo galho | `soulmon/fx-ataque/`, unificar `attackFxArt.ts` |
| F5 `entrega4/` Dino | 4 obstáculos 128², chão 384×48, parallax 512×128 | `DinoGame` — substitui silhuetas e a linha de 1px | `soulmon/dino/`; atenção à colisão do obstáculo 3 (largura real) |

### Falta — F6: `anim-hunger-drop` (a única peça da entrega4 que falhou)
Uso: sinal de fome no visor (`HomeHudEstados`), 3 quadros. Falhou 2× por sair branca; trocar o SUJEITO:
```
[SPRITE] A 3-frame horizontal strip, cells 64x64, of a small DARK teal seed-bead falling: frame 1 high and small, frame 2 mid-fall and stretched, frame 3 landed and flattened with two tiny dust pixels. Body is deep petrol teal #123232 with a thick near-black outline; a single cyan highlight pixel. Do NOT draw water, do NOT draw it pale or white.
```

### Não gerar
`fx-hunger` como gota d'água; qualquer FX fora do visor (toast, confete de UI).

---

## 5. Emblemas — `arte-gerador familia=emblema` (9 conquistas — `ACHIEVEMENT_IDS`)

> ⚰️ 21/09/2026 (QA Rodada 1, `06-guardas-squads-r1.md` §11): esta seção dizia **8** conquistas e usava os ids `streak-7`, `milestone-21` e `tasks-100`, que **não existem** em `src/utils/achievements.ts` — os reais são `habit-7`/`habit-21`/`habit-66` (marcos de hábito, Lally 2010) e `dias-completos-30` (decisão #30; ⚰️ `tasks-100`, vetada pela #16). "streak" como id é ainda pior: é a proibição #1 no nome. A régua é o array, não este doc: `node -e "import('./src/utils/achievements.ts')"` não roda em Node puro; use `grep -c "^  '" src/utils/achievements.ts` (→ 9) ou `ls src/assets/soulmon/emblems/ | wc -l` (→ 9).

Uso: conquistas exibíveis no slot `trophy` do palco (`Home`), na `Pet › FichaEstados` e na `Loja › TorneioSegmento` (ao lado da moeda Emblema, que continua sendo número). Formato 64² alfa, pixel, sem texto. Destino `src/assets/soulmon/emblems/<id>.png`; mapa `src/utils/emblemArt.ts` (chave = id da conquista). Nenhuma conquista pode ser comprada.

### Tem (instalado, 9/9 arquivos)

`perfect-day` · `habit-7` · `habit-21` · `habit-66` · `first-evolution` · `mega-form` · `dungeon-10` · `tournament-champion` · `dias-completos-30` — todos em `src/assets/soulmon/emblems/`, mesma folha (aro de cobre, face petróleo, símbolo ciano).

### Falta — E1: rearte de `dias-completos-30` (a arte ainda desenha "100")

`dias-completos-30.png` é o **antigo `tasks-100.png` renomeado** (cabeçalho de `emblemArt.ts`: "três lajes marcadas, cem tarefas") — o símbolo é de pilha de tarefas, exatamente a contagem que a #16 veta. Gerar **uma** peça, mesma folha das outras 8 (anexar `perfect-day.png` + `habit-66.png` como âncora de estilo):

```
[SPRITE] One achievement badge for a virtual-pet game, same small round-ish medal with a copper rim and a dark teal face as the reference badges, the symbol in neon cyan: a small sun with a ring of thirty tiny notches around it — thirty complete days, a cycle closed, NOT a pile of tasks, NOT a checklist, NOT a calendar grid. No digits, no letters. Same size, same rim as the references. Solid white background. Square 1:1 full-bleed composition.
```

Aceite: `arte-conferente` confere aro/face/paleta contra as 8 irmãs a 32px; `arte-instalador` substitui o arquivo **com o mesmo nome** (o mapa não muda) e sobe `CACHE_VERSION`. Conferir também `habit-66` (o prompt antigo só tinha "21 days"; o 66 nasceu depois — se a arte for a de 21 reaproveitada, entra no mesmo pedido).

### Prompt da folha original (registro — não regerar as 8 que já existem)

```
[SPRITE] Eight achievement badges for a virtual-pet game, 4 columns by 2 rows, each a small round-ish medal with a copper rim and a dark teal face, the symbol in neon cyan: (1) a single perfect star; (2) a seven-notch ring like a week wheel; (3) a sprouting seed inside a ring, "21 days"; (4) an upward chevron with a spark, first evolution; (5) a crown-like crest, mega form; (6) a stone gate with the number of steps hinted as 10 notches, dungeon floor 10; (7) a laurel wreath, tournament champion; (8) a stack of three checked slabs, one hundred tasks. No digits, no letters. Same size, same rim. Square 1:1 full-bleed composition.
```

---

## 6. Marca — `arte-marca` (D8: kit `E:/logo/` é o canônico)

### Tem
- `E:\Soulmon-assets\out\logo\`: `app-mark-full` (292×481), `app-mark-alt`, `app-icon` (243×328), `app-icon-tile`, `soul-flame-solo`, `soul-flame-alt`, `soul-crystal-solo`, `soul-crystal-alt` — PNG alfa, **baixa resolução**.
- Em uso hoje (a arquivar depois da troca): `public/favicon*.png/svg`, `brand/final/*`, `android/mipmap-*/ic_launcher*`, `drawable/splash.png`, a chama SVG inline do `#splash`.

### Falta — M1: versão em alta / vetor do kit
Uso: favicon 192/512, ícone 1024 (loja), `ic_launcher` (foreground + background adaptativo), `splash.png`, chama do `#splash`. Dois caminhos, na ordem:
1. **Vetorizar** o PNG (pixel art → um `<rect>` por pixel, como a chama atual do splash; `scripts-arte/_montar-frames.mjs` tem a base de leitura de pixels) — sem geração, fiel ao aprovado.
2. Se precisar de bitmap maior: **reprodução fiel** com a imagem anexada:
```
Recreate this exact pixel-art logo in full resolution, preserving precisely every pixel, colour and proportion — this is a faithful reproduction of an already-approved design, not a new interpretation. Pure solid white background. No text added, no glow, no gradient. Square 1:1 full-bleed composition.
```
Destinos: `public/favicon-192x192.png`, `favicon-512x512.png`, `favicon.svg`; `src/assets/brand/final/icon-1024.png`; `android/.../mipmap-*/ic_launcher*.png` + `ic_launcher_foreground`; `drawable/splash.png`; `index.html` (`#splash`, `<meta theme-color>` → `--sm2-viewport-bg`); `manifest.json` (`theme_color`/`background_color` para o escuro canônico).

### Falta — C4: ícone monocromático de notificação (Android)
Uso: `Fora do app › Pushes`. Hoje o Firebase usa `@mipmap/ic_launcher` (colorido — o Android pinta de branco e vira quadrado). Formato: vetor `drawable/ic_notification.xml` (24dp, branco sobre transparente), derivado da **chama** do kit. Sem geração — é SVG por mão. Registrar em `AndroidManifest.xml` `default_notification_icon`.

---

## 7. HUD do visor — `arte-hud-visor`

### Tem
- `progress/` 4 barras (899×254, ~4× o necessário) — D3: pixel dentro do visor → **reescalar para 1×** (nearest) e ligar no HUD (`HomeHudEstados`).
- `soulmon/evolution/` 4 nós; `E:/nodes/` 8 nós.
- `Class-System/assets/sigilos/` 45 × 192² — D6: entram na `Pet › FichaEstados`, dentro do visor. Instalar em `soulmon/sigilos/`, mapa `sigilArt.ts` (glob), reescalar para 64² ou 96² conforme o slot da ficha.

### Falta — H1: as 3 versões da EvoArvore (D2: dono escolhe)
Uso: `Evolução › EvoArvore`, os nós em 4 estados (current, forecast, locked, reached). Entregar **uma folha de contato** com a mesma árvore em: (a) SVG por token `--sm2-*`; (b) `soulmon/evolution/` 4 nós; (c) `E:/nodes/` cristal/orbe/shard. Sem geração; montagem por script (`_montar-frames.mjs`) ou HTML. Checkpoint do dono antes do canvas de Evolução.

### Falta — H2: barra segmentada fina (`A5`)
Uso: HP/XP compactos no HUD do visor. Formato: moldura 96×8 + preenchimento 1 segmento 6×6 (repetível), alfa. Verde `#00FF00` de fundo para chroma.
```
[SPRITE, background solid green #00FF00 instead of white] A thin segmented pixel bar for a virtual-pet HUD: an empty copper frame 96 pixels wide and 8 tall with a dark teal inner track, and beside it one separate cyan fill segment 6x6 that will be repeated inside the track. Hard edges, 1px near-black outline. No green in the pieces.
```

### Falta — H3: moldura de cano + vinha 9-slice (`A6`)
Uso: borda do visor / folhas dentro do visor. Formato 96×96 com cantos de 24px, centro vazio, alfa.
```
[SPRITE, background solid green #00FF00] A square 9-slice frame 96x96 for a pixel-art device screen: copper pipes as the border with rivets at the four corners, a thin vine with two leaves crossing the top edge, a small turquoise crystal set in the top-left corner, the inside completely empty (green). Border thickness 24 pixels, straight repeatable middles. No green in the frame itself.
```

### Falta — C5: os 2 glifos do overlay de desktop (`A21.1`)
Uso: `Fora do app › OverlayPrincipal` — rótulo do botão Carinho (hoje 🫶) e o efeito de banho (🫧), dentro do visor do overlay. Formato 32² alfa, folha 2×1.
```
[SPRITE] Two tiny 32x32 icons side by side: (1) two small open hands cupped together with a cyan heart-spark above, "affection"; (2) a cluster of three soap bubbles with cyan highlights, "bath". Chunky pixels, hard edges.
```

---

## 8. Instalação — `arte-instalador` (o que já está gerado e só falta entrar)

| # | Leva | Destino | Mapa | Observação |
|---|---|---|---|---|
| I1 | `entrega4/` Dino (6) | `soulmon/dino/` | `DinoGame.tsx` (`OBSTACLE_TIERS`, chão, parallax) | ✅ 15/09 (`dd214688`) — colisão por largura opaca |
| I2 | `entrega2/nest-cradle-wide.png` | `soulmon/` | `nestArt` (`h:104`, não 70) | ✅ 15/09 (`dd214688`) |
| I3 | `Class-System/sigilos/` (45) | `soulmon/sigilos/` | `sigilArt.ts` (glob) | ✅ 15/09 (`ddd87def`), sem consumidor |
| I4 | `entrega6/` base (108, incl. neutro) | `soulmon/fx-ataque/` | `attackFxArt.ts` | ✅ 15/09 (`ddd87def`) — aura ligada em Evolução/Ficha |
| I5 | `entrega4/` anims (7) + F6 | `soulmon/fx/` | `animArt.ts` + `SpriteAnim` | ✅ 15/09 (`55f332ad`) — ligados coração/banho/sono/migalhas/cocô; `entrega2/` (ganho/movimento) ainda não |
| I6 | `progress/` reescalado | `soulmon/progress/` (1×) | HUD | ⏳ com o canvas Sistema (A5/A6 já entregues em `hudArt.ts`) |
| I7 | `branches/` recortado (12) | `soulmon/lines/` | `DUNGEON_LINE_SPRITES` (9 linhas) | ✅ 15/09 (`c11dc49d`) |
| I8 | `E:/scenery/bg-circuit-tile.png` | `soulmon/` | textura do visor (`A14`) | ⏳ opcional |
| I9 | `E:/Soulmon-assets/out/rodada3/extras/final/dungeon-classic-{retro,vhs,sol,crt,glitch}.png` (5 · 1080×1920 RGB, v3; sha256 conferido contra `extras/MANIFEST.md`) | `soulmon/bg/` | `DUNGEON_SCENES` (`dungeonScenes.ts`) — substitui os 5 clássicos em gradiente CSS (dois magenta). Nomes EN/PT: Floating Garden/Jardim Flutuante, Terrace of Two Suns/Terraço dos Dois Sóis, Broken Observatory/Observatório Partido, Mirror Lake/Lago-Espelho, Fractured Archipelago/Arquipélago Fraturado; `accent` teal/cobre; `bg` = `url(...) center/cover <cor média>` | ✅ 30/09 (branch `feat/arte-masmorras-classicas`) — cenas não são persistidas (sem id no save); WebP 77–96 KB no `dist/` |

| I10 | `E:/Soulmon-assets/out/rodada3/fundos-v2/final/` (9 fundos noturnos + 7 miniaturas 96×52; sha256 conferido contra `fundos-v2/MANIFEST.md` antes e depois da cópia) | `soulmon/areas/` (`bg-hall`, `bg-laboratorio`, 760×1344) · `backgrounds/` + `backgrounds/thumbs/` (7 pet-box 1200×648) | `HALL_BG`/`LABORATORIO_BG` (`areas/index.ts` → `AreaView.tsx`); `PET_BACKGROUNDS` (`bg-guild-*` trocam o gradiente por `url()` + `baseColor` amostrada da faixa inferior, `horizonY` 66; `bg-campina`/`bg-cavernas` novos, `horizonY` 74, **fora da loja**); `REGIONS[campina/cavernas].bgId` (`travessiasCatalog.ts`) | ✅ 30/09 (branch `feat/arte-fundos-v2-tom`). Lotes reposicionados pelas clareiras medidas: Laboratório `evolucao`/`pet` 42→50%→54% (centraliza no hexágono), Hall `guilda` 72→78% (`areaSheetCopy.ts`). O WebP da leva não entra no repo: o build converte o PNG. `GroveVisor`/`GroveMilestoneCeremony`/`GuildOwnedShelf` ganharam `center bottom / auto 100%` (ou `cover` na miniatura) — pintavam o `css` cru, que com `url()` ladrilharia |
| I11 | `E:/Soulmon-assets/out/rodada3/_tom-home-v2/<pasta>/` (53 telas — só matiz + highlight; `RELATORIO.md`) | mesmo nome e caminho: `soulmon/areas/` (4), `backgrounds/` (27), `soulmon/bg/` (15), `soulmon/mapa/` (7) — nada de mapa de código muda | — | ✅ 30/09 (mesma branch). Os 54 originais de `_tom-home/_orig/` bateram byte a byte (sha256) com o repo antes da troca; `bg-gameboy` ficou de fora (matiz global mudaria 11°). Fora do tom por escopo: os 9 da I10 e os 5 `dungeon-classic-*`. As 27 miniaturas `backgrounds/thumbs/` correspondentes foram rederivadas do PNG retonado no PR seguinte (método R2-1 de `scripts-arte/derivar-rodada2.mjs`: lanczos3 + unsharp σ0,6; o método reproduz byte a byte as miniaturas antigas a partir dos originais, 27/27) |
| I12 | `E:/Soulmon-assets/out/rodada3/npcs-flare/final/` (16 bustos 768², alfa binário; sha256 conferido contra `npcs-flare/ROSTER.md` antes e depois — ROSTER `225e1ce3…` inalterado) | `soulmon/npcs/` | 10 de lote → `LOT_NPC_ART` (`npcs/index.ts`) + `LOT_NPC_VOICE` (`utils/areaNpcVoice.ts`, falas do ROSTER; Feira/Salão seguem em `guildCopy.ts`): Tuska, Fanfare, Tessela, Bobbi, **Medra** (voz própria, antes herdava o Grom), Nino, Marla, **Bento** (ex-nome de terceiro), Quill, **Brume** (Passeio; antes Zeph). 6 de função → `FUNCTION_NPC_ART` + `FUNCTION_NPC_VOICE` (Ambra, Iris, Faro, Sona, Nuri, Tobi) — **sem chamada** (onde entram: `PERGUNTAS-DO-DONO.md`, NPC-1). `npc-arauto-do-fim` NÃO instalado (criatura de chefe) | ✅ 30/09 (branch `feat/arte-npcs-bustos`). Saíram do bundle `npc-placeholder-poring` e `npc-placeholder-coruja-cervo` e o símbolo `PLACEHOLDER_NPC_ART` (bíblia das áreas §1.3 A3/A4) |
| I13 | `E:/Soulmon-assets/out/rodada3/lotes-v2/final/` (10 lotes 300², versão LIMPA — não `final-pix/`; sha256 conferido contra `lotes-v2/MANIFEST.md` antes e depois — MANIFEST `1d315dec…` inalterado) | `soulmon/areas/lote-<área>-<lote>.png` | `JOGOS_LOT_ART.mente/refugio`, `EXPLORACAO_LOT_ART.passeio`, `LABORATORIO_LOT_ART.*`, `HALL_LOT_ART.*`, `MERCADO_LOT_ART.conquistas` (`areas/index.ts`) | ✅ 30/09 (mesma branch). `lote-loja-conquistas` segue só como placeholder da Feira (`ARENA_LOT_ART.feira`, fora desta leva). **`lote-exploracao-dino.png` ficou sem consumidor** (emprestava ao Ateliê): arquivo em disco, sem import |
| I14 | `E:/Soulmon-assets/out/rodada3/fx-itens/final/` (20; sha256 conferido contra `fx-itens/MANIFEST.md` antes e depois da cópia) | `decor/trophy-concha-mare` · `soulmon/icones-ui/{mochila,sol-acordar}` · `soulmon/emblems/dias-completos-30` (substitui) · `soulmon/arena/fair-fenomeno-<tipo>-<estado>` (12) · `soulmon/fx/fx-fair-<tipo>` (4) | `DECOR_ART` (sai o `CONCHA_PLACEHOLDER` em SVG) · `UI_ICON_ART.mochila/acordar` (`CompanionHUD`: mochila do passeio no lugar do 🎒, sol de "Acordar" no lugar do `wb_sunny`) · `emblemArt` (glob) · `FAIR_ART` (glob; a chave do `FeiraVisor` passou a ser **tipo × estado** via `fairFenomenoId`, SVG de lajes como fallback) | ✅ 30/09 (branch `feat/arte-rodada3-levas`) |
| I15 | `E:/Soulmon-assets/out/rodada3/extras/final/` (22 ícones; sha256 idem) | `soulmon/icones-ui/` | `TIER_INSIGNIA_ART` → card "Sua faixa" do `TournamentPage` (glifo Material como fallback; faixa futura dessaturada por filtro). **Sem chamada**: `SKY_ART` (sol + 5 luas — nenhum visor desenha céu), `DUNGEON_PROP_ART` (porta/baús/escada — a `DungeonGame` não os desenha), `CURRENCY_ART` (Bits sem ícone por regra; Honra/Créditos em UI de sistema vetorial), `ATTRIBUTE_ART` (medalhão; se virar ícone solto, recortar só o símbolo — "ícone nunca em box") | ✅ 30/09 (mesma branch). Rótulo da moeda do Torneio: **Honra / Honor** (ids e save seguem `emblems`) |
| I16 | `E:/Soulmon-assets/out/rodada3/corrida/final/` (25; sha256 idem) | `soulmon/dino/` (chão, parallax, obstáculos 1–4 substituem; variantes `b`/`c` e `icone-corrida` novos) · `soulmon/fx/` (`fx-corrida-estilhaco-*`, `fx-corrida-faisca-*`, sheets, `cristal-moeda`) | `OBSTACLE_TIERS` com **3 variantes por tier**, sorteadas no spawn, cada uma com `hit` e `top` medidos (bbox do alfa) — `size` 38/44/50/56 intocado. **Sem chamada**: FX de estilhaço/faísca, `cristal-moeda`, `icone-corrida` | ✅ 30/09 (mesma branch). Jogo renomeado na UI: **Corrida com obstáculos / Obstacle Run** (ids `dino`, `dinoBest`, `DINO_BEST`, `mission-dino-1000`, `bg-mission-dinoland` intactos) |
| I17 | `E:/Soulmon-assets/out/rodada3/postais/final/` (48 · 96²; sha256 idem) | `soulmon/adventures/adv-trv-<regiao>-<nome>.png` | `ADVENTURE_ART` (glob `adv-trv-*` → chave `trv-<regiao>-<nome>`), lido pelo `AdventureDiary` e pelo `DailyReportModal` | ✅ 30/09 (mesma branch) |
| I18 | `E:/Soulmon-assets/out/rodada3/poderosos/final/` (24 · 512², alfa binário; sha256 conferido contra `poderosos/MANIFEST.md` antes e depois) | `soulmon/bosses/boss-<id>.png` | `src/data/bossRoster.ts` (`BOSS_ROSTER`: id, nome PT/EN, guardião/chefe, função + papel, elementos do class-system, lore PT/EN; `BOSS_ART` por glob). EN de essência novo em `essenceLabels.ts` › `COMBO_EN` (Symphony, Hurricane, Jungle, Core, Last Judgment). **Sem chamada** (masmorra/arena intocadas; `PERGUNTAS-DO-DONO.md` BOSS-1) — por isso ainda fora do `dist/` (tree-shaking) | ✅ 01/10 (branch `feat/arte-chefes-npcs-f`) |
| I19 | `E:/Soulmon-assets/out/rodada3/npcs-femininas/final/` (12 · 768²; sha256 idem) | `soulmon/npcs/npc-f-<id>.png` (`npc-f-domadora` → **`npc-f-feras`**: termo vetado pela `narrativa.contract`) | `EXTRA_NPC_ART` (`npcs/index.ts`) + `EXTRA_NPC_VOICE` (`utils/areaNpcVoice.ts`, nome/ofício/fala PT+EN do ROSTER; fala da Datura sem "darling/querido"). **Sem chamada** (NPC-1). WebP no dist: 12 arquivos, 1,37 MB, maior 142 KB | ✅ 01/10 (mesma branch) |
| I20 | `E:/Soulmon-assets/out/rodada3/hall-lab-v2/final/` (2 fundos 760×1344 + 6 lotes 300², alfa binário; sha256 conferido contra `hall-lab-v2/MANIFEST.md` antes e depois — MANIFEST `0245eda8…` inalterado) | `soulmon/areas/bg-hall.png`, `bg-laboratorio.png` (PNG, o build converte; os `.webp` do banco NÃO entram) e `lote-{hall-biblioteca,hall-amigos,hall-guilda,laboratorio-evolucao,laboratorio-pet,laboratorio-stats}.png` — **substituem** os de mesmo nome | `HALL_BG`/`LABORATORIO_BG`, `HALL_LOT_ART`, `LABORATORIO_LOT_ART` (`areas/index.ts`, imports inalterados). Clareiras: `areaSheetCopy.ts` já está no alvo do MANIFEST (Hall 27/42, 72/42, 50/78; Lab 27/54, 72/54, 50/72) — conferido no preview 390×844, sem ajuste. `lote-bonus-amigos-sorvete` (alternativa) NÃO instalado, fica no banco | ✅ 01/10 (branch `feat/arte-rodada3-instalacao-1`) |
| I21 | `E:/Soulmon-assets/beta3-geradas/chatgpt/` `r4-03-dash-charge-1..4`, `p2-09-prop-*` (6), `r4-04-obst-01..06` (alfa binário em 128, RGB zerado onde alfa 0; obstáculos deslocados para os pés tocarem a base, sem reamostrar) | `soulmon/dino/dash-gem-*`, `dash-pickup*`, `dash-spark`, `dash-plat-*`, `dino-obstacle-r4-*` | `OBSTACLE_TIERS` + coletável/plataforma do nível 2 (`DinoGame.tsx`); prints em `product/arte-instalada/prints/` | ✅ 28/10 (branch `arte-instalar-2`) |
| I22 | `E:/Soulmon-assets/beta3-geradas/chatgpt/p2-02-bonus-*.png` (12, 96², alfa binário) | `soulmon/dungeon-rogue/bonus-*.png` | `utils/rogueBonusArt.ts` (glob) + bloco novo em `artMaps.contract.test.ts`; 3 usados (`RogueDungeon.tsx`), 9 em estoque | ✅ 28/10 (branch `arte-instalar-2`) |
| I21 | `E:/Soulmon-assets/out/rodada3/lotes-v2/final/lote-arena-feira.png` (versão LIMPA, sha256 `573b3704…` conferido) | `soulmon/areas/lote-arena-feira.png` | `ARENA_LOT_ART.feira` (antes `lote-loja-conquistas`). **`lote-loja-conquistas.png` ficou sem consumidor**: arquivo em disco, sem import (mesmo padrão do `lote-exploracao-dino`) | ✅ 01/10 (mesma branch) |
| I22 | `E:/Soulmon-assets/out/rodada3/visores/final/` (5 cenas + ovo 256² + 9 sprites 48²; sha256[:16] conferido contra `visores/MANIFEST.md`) | `soulmon/bg/{mente-troca-ceu,mente-troca-gruta,visor-atelie,visor-refugio,visor-feira}.png`; `soulmon/fx/{ovo-renascimento,fx-pedra-*,fx-bolha-sonho,fx-bolha-respiro,fx-fiapo,fx-pop,fx-fumaca}.png` | **Ligados** via `utils/visorScenes.ts` (dono único da receita da faixa e do mapa `MINI_FX`): `TrocaGame` (céu/gruta), `EcoGame` (cena do Ateliê + as 4 pedras trocam o CSS pelo sprite, mesmo `data-eco-shape`), `RevisaoGame` (cena do Ateliê), `BolhasGame` (cena do Refúgio + bolha-sonho, fiapo, pop e fumaça no lugar do CSS) e `RespiracaoGame` (cena do Refúgio + bolha-respiro), `FeiraVisor` (fundo `visor-feira` sob o fenômeno), `RebirthModal` (ovo 128 sobre o texto). A faixa 696×160 entra em tamanho nativo ancorada embaixo (a 348 de largura mostra o miolo — `cover` borraria a 0,9×/1,5×); no Bolhas (240) o que sobra em cima é um degradê que parte da cor do topo da arte | ✅ 01/10 (mesma branch) |
| I23 | `E:/Soulmon-assets/out/rodada3/arvore-generica/final/` (11 · 384²) e `final256-android/` (11 · 256²); sha256[:16] conferido contra `arvore-generica/MANIFEST.md` antes e depois — MANIFEST `53704d50…` inalterado | `soulmon/{rookie,champion-*,ultimate-*,mega-*,ultra}.png` e `android/app/src/main/res/drawable-nodpi/sprite_<estágio>.png` — **substituem** os 11 + 11 que eram o corvo repetido (11 arquivos, o mesmo sha) | `SOULMON_SPRITES` (`utils/sprites.ts`) e `WidgetRenderer.kt` — imports/mapas inalterados. **Noctyl** (coruja + lince + mariposa): power obsidiana/âmbar, harmony cristal/turquesa, benevolence sálvia/osso. O corvo (`corvo/`, `sprite_corvo_*`, `mascot-raven.png`) e seu mapa NÃO mudam. Guard de franquia/`-mon` (`sprites.dungeonRoster.test.ts`, varre o `dist/`) e `assets.contract`/`orcamentoDeBytes` passam sem ajuste; nenhum teste de hash travava o corvo duplicado | ✅ 01/10 (branch `feat/arte-rodada3-instalacao-2`) |
| I24 | `E:/Soulmon-assets/out/rodada3/criaturas/final/` (40 · 256²: ignar, lumel, serah, igni × champion/ultimate/mega × 3 galhos + ultra; sha256 inteiro conferido contra `criaturas/MANIFEST.md`; MANIFEST `e28f0c24…` inalterado) | `soulmon/lines/full/<linha>-<estágio>[-<galho>].png` (agora 69 arquivos; `igni-*-power` é cópia dos sprites que a linha já tinha, a mesma forma do oráculo) | **Sem consumidor** (hoje `DUNGEON_LINE_SPRITES` usa 4 por linha). Mapa novo `utils/lineFullArt.ts` (glob eager, `lineFullSprite(linha, estágio, galho?)`, `undefined` sem arte) + 3 testes em `artMaps.contract.test.ts`; fora do bundle até alguém importá-lo. **nautilu e astrase NÃO instalados** (pendentes, sem créditos). `serah-mega-power` e `lumel-ultimate-*` entram como estão | ✅ 01/10 (mesma branch) |
| I25 | `E:/Soulmon-assets/out/rodada3/extras/final/duelo-oponente-{1..6}.png` (6 · 128², alfa binário; sha256 conferido contra `extras/MANIFEST.md`; MANIFEST `e4613cb2…` inalterado) | `soulmon/duelo/duelo-oponente-<n>.png` | Mapa `utils/dueloArt.ts` (`DUELO_OPONENTE_ART`, `dueloOponenteArt(chave)` estável). **Sem chamada**: o oponente do Torneio é um amigo real, desenhado no estágio REAL dele (`getSpriteForStage(opp.stage)`); trocar por retrato genérico apagaria essa informação e não existe oponente sem sprite (`PERGUNTAS-DO-DONO.md`, DUELO-1) | ✅ 01/10 (mesma branch) |
| I26 | `E:/Soulmon-assets/out/rodada3/poderosos/final/boss-arauto-do-fim-full.png` (512², sha256 `8e3429ab…` conferido contra `poderosos/MANIFEST.md`; MANIFEST `62eb7faa…` inalterado) | `soulmon/bosses/boss-arauto-do-fim-full.png` | `bossRoster.ts`: campo `formas` (`BossForm`: `busto`/`corpo-inteiro`) — só o Arauto declara os dois; `BOSS_FULL_ART` + `bossArt(id, forma)`. O busto aprovado (`boss-arauto-do-fim.png`) segue intacto e é o padrão. `bossRoster.test.ts` ganhou o caso do corpo inteiro. **Sem chamada** (BOSS-1); MANIFEST marca o corpo inteiro como "pendente do dono" | ✅ 01/10 (mesma branch) |
| I27 | `E:/Soulmon-assets/out/rodada3/gemini-recriados/` (67 PNG, mesmo tamanho e modo dos originais; sha256 inteiro conferido contra `gemini-recriados/MANIFEST.md` e `_work/metrics.json`; MANIFEST `afbd599e…` inalterado). **Antes**: cada original do repo foi medido (`_tools/furos.py`: furos, área, fragmentos) e bateu com o "antes" do MANIFEST nos 67 — nenhum pulado | **substituem** o arquivo de mesmo nome: `soulmon/fx-ataque/fx-{aco,agua,ar,fogo,luz,sombra,terra,vida}-aura.png` (128²) e `-aura-96.png` (16), `soulmon/items/food-rice.png`, `soulmon/fx/fx-defeat.png`, `decor/furn-crystal.png`, e 48 ícones `soulmon/elementos/el-*.png` — abismo, acido, agua_viva, alento, areia, aurora, chama_azul, chama_solar, correnteza, cristal, enxofre, eter, fenix, fervor, flora, fluxo, fogo_feiticeiro, fogo_infernal, fogo_negro, fulgor, galvanismo, gelo, impeto, incendio, lava, magnetismo, mare, miasma, murmurio, nascente, obsidiana, ocultismo, ossuario, ouro_vivo, pacto, pantano, plasma, prisma, reflexo, runa, sinapse, solo_profano, tempestade, tita, tormento, trovao_negro, vapor, veneno | mapas inalterados (`attackFxArt.ts`, `itemArt.ts`, `fxArt.ts`, `decorArt.ts`, `elementIconArt.ts`): só o conteúdo muda. Os outros 89 `el-*` do MANIFEST (folhas 4–9) **não foram gerados** (bloqueio de créditos) e ficam como estão | ✅ 01/10 (branch `feat/arte-rodada3-instalacao-3`) |
| I28 | `E:/Soulmon-assets/out/rodada3/npc-lua/raw/npc-rainha-busto.png` e `npc-martelo/raw/npc-ferreiro-martelo.png` + `npc-ferreira-fit.png` (1024², alfa real) | finalizados com o mesmo pós das 12 extras (768² lanczos3 + alfa nearest + `limpar-alfa` binário + matiz 270–340° travado, preservando o vinho; 0 semitransparente, 0% roxo) em `E:/Soulmon-assets/out/rodada3/{npc-lua,npc-martelo}/final/` e instalados como `soulmon/npcs/npc-f-{lua,ferreiro,ferreira}.png` | `EXTRA_NPC_ART` + `EXTRA_NPC_VOICE` (`ExtraNpcId` ganha `lua`, `ferreiro`, `ferreira`): **Selene** (rainha arlequina da lua — função futura: deusa da lua, sombras, morte, mistérios e pântano), **Mallo** (ferreiro e forjador de martelos), **Kova** (ferreira); falas PT+EN sem cobrança nem flerte. **Sem chamada** — NPC-1. `bossRoster.test.ts` passou de 12 para 15 extras | ✅ 01/10 (mesma branch) |
| I29 | `E:/novos npcs/` (17 PNG Higgsfield, 15–16/10; 768×1296, 1024², 2048²) | 15 instalados como `soulmon/npcs/npc-n-<id>.png` (bbox, 768² centrado / corpo inteiro 1100 de altura, alfa binarizado em 128; enfermeira e alquimista: fundo xadrez/preto recortado por flood-fill). 1 pendente (sereia: fundo em degradê, ver pendência 28/10 no fim deste arquivo); 28/10: alquimista de costas instalada como `npc-n-alquimistaLimoCostas.png` (id `alquimistaLimoCostas`, sem chamada) | `NOVO_NPC_ART` (`npcs/index.ts`) + `NOVO_NPC_VOICE` (`utils/areaNpcVoice.ts`, com `category`). **Sem chamada** — NPC-1. `bossRoster.test.ts` ganhou o bloco dos 15 novos. Detalhe em `docs/NPCS-NOVOS.md` | ✅ 15/10 |

Regras do instalador: fonte = arquivo canônico atual (nunca backup); `CACHE_VERSION` em `public/sw.js`; `npx vitest run` (conferir `Test Files`, não só `Tests`); commit por caminho; `docs/Attributions.md` intocado (arte própria).

---

## 9. Descartado (não gerar, não instalar)

`entrega3/` (dia), `entrega5/` (idle), `evolution-ritual/ultra` (guardar), fundo do Torneio (removido de propósito), `A3/A10/A15/A16`, qualquer botão/ícone/janela pixel para fora do visor, ícone de Bits, bestiário com imagem (D7), arte de terceiro.

---

## 10. Execução — decisões de 15/09/2026

- **Canal:** CLI `higgsfield` (conta pro, 567,95 cr em 15/09). Estimar com `higgsfield generate cost` antes de cada lote; lotes ≤4 jobs concorrentes. Teto desta rodada: **150 cr**.
- **Autonomia:** até o fim; parar só em H1 (EvoArvore — dono escolhe) e em falha. Relatório final com todas as folhas de contato.
- **Sigilos:** instalar arte + `sigilArt.ts`; ligar na Ficha quando o Class-System entrar.
- **Anims:** escrever a infra de spritesheet e ligar heart-burst, shower-splash, sleep-z, eat-crumbs, poop-plop, sparkle-pop; movimento do Dino junto com o conjunto do Dino.
- **Linhas novas:** `igni`, `nautilu`, `astrase` (ids e nomes).
- **Git:** commit por caminho na `main` + push ao fim de cada leva; `dist/` rebuildado; testes colados.

## 11. Estado em 15/09/2026 (fim da rodada)

| # | Peça | Estado |
|---|---|---|
| C1 | dungeon-1..5 em pé | ✅ gerado e instalado (`559222ed`) |
| C2 | placeholder dormant/forming/glitch (v4: cristal da Home com o ser dentro + vinhas e brotos) | ✅ gerado e LIGADO: nós da EvoArvore (pago, D1) e casulo do reveal |
| C3 | 17 pet-box + 3 regerados | ✅ gerado e instalado (`559222ed`) |
| C4 | ícone de notificação | ✅ `drawable/ic_notification.xml` (`005a2941`) |
| C5 | glifos do overlay | ✅ ligados (`55f332ad`) |
| Emblemas | 8 | ✅ arte + `achievements.ts` + faixa na Ficha do Pet (visor estreito) |
| F6 | anim-hunger-drop | ✅ gerado, sem chamada |
| M1 | marca vetorizada + derivados | ✅ (`005a2941`) |
| H1 | EvoArvore 3 versões | ✅ dono escolheu **(a) SVG por token** (16/09) — `soulmon/evolution/` (4) e `E:/nodes/` (8) descartados; o canvas de Evolução desenha os nós em vetor |
| H2/H3 | barra + moldura | ✅ barra LIGADA: `VisorBar` (HP + energia) dentro do palco (D3, 16/09); moldura 9-slice em `hudArt.ts` para o canvas Sistema |

Créditos Higgsfield: 567,95 → ver `account status` (≈ 52 cenários + 12 remover-fundo + ~8 folhas ≈ 75 cr).

## 12. Contagem (planejada)

| | Tem | Instalar | Gerar |
|---|---|---|---|
| Cenários | 18 | 0 | **25** (5 + 17 + 3) |
| Criaturas | 66 | 12 (recorte) | **3** (placeholder) |
| FX | 828 | 134 | **1** |
| Emblemas | 0 | 0 | **8** |
| Marca | 8 (baixa) | — | **1 vetorização + 1 ícone SVG** |
| HUD | 57 | 49 | **3** (+ 3 versões da árvore, sem geração) |

Gerações novas: ~38 imagens (as folhas reduzem: emblemas 1, placeholder 1, glifos 1, barra 1, moldura 1, hunger 1, cenários 22 individuais).

## 13. Rodada 2 — decisão do dono em 21/09/2026 ("Gerar")

Regra desta rodada: **derivar do que existe sempre que a peça for redução da arte já aprovada** (zero crédito, determinístico, fiel por construção); gerar só o que não existe em nenhuma escala. Teto: 30 cr. Créditos em 21/09: 487,95.

| # | Peça | Uso (artboard) | Formato / destino | Método |
|---|---|---|---|---|
| R2-1 ✅ `118131f4`/`66e32d43` | Miniaturas dos cenários da loja — 28 geradas (só `home-scene-1547` fica fora: 1376×3058) | `Loja.dc.html` card (D-L3) | 96×52 PNG por cenário, `src/assets/backgrounds/thumbs/<id>.png`; `ShopModal` troca o `1200×648` reduzido por CSS | derivar: `sharp` lanczos3 1200×648 → 96×52, leve unsharp; script `scripts-arte/derivar-rodada2.mjs` |
| R2-2 ✅ `118131f4`/`66e32d43` | Ícones-ficha 64² e 32² das 9 linhas × 4 tiers — 72 gerados, `utils/lineIcons.ts` | `Jogos` ranking (D-J13, mini-visor 32) e Dino/oponentes (64) | `src/assets/soulmon/lines/icons/<linha>-<tier>-64.png` e `-32.png`, alfa real | derivar do sprite 256²: bbox → 64 lanczos; 32 = recorte da cabeça (45% superior da bbox) → 32. Um sprite por criatura (D5) continua valendo — ícone é redução, não pose |
| R2-3 ✅ `118131f4`/`66e32d43` | Aura 96² por elemento — 154 geradas, `auraForElement(el, 96)`; `PetPage` aura = vidro inteiro | `Pet.dc.html` vidro 192 (D-P?) | `src/assets/soulmon/fx-ataque/fx-<el>-aura-96.png` (só para os elementos com `-aura.png`) | derivar 128² → 96² nearest-ish (lanczos + threshold de alfa); `auraForElement` ganha variante `size: 96` |
| R2-4 ✅ `118131f4`/`66e32d43` | `anim-sleep-z` em tom claro — `ANIM_ART.sleepZLight`, `CompanionHUD` escolhe por `isDarkBackground` (luminância da `baseColor` < 0,5; hoje os 28 cenários são escuros → a clara sempre) | Home dormindo sobre cenário escuro (D-H?) | `src/assets/soulmon/fx/anim-sleep-z-light.png` (mesma grade 3 quadros) | derivar: recolor da folha atual para `#E9F5F2`/`#5FF3E0`, alfa intacto; `animArt.sleepZLight` |
| R2-5 | Glifos pixel comida/sono do overlay | `ForaDoApp.dc.html` overlay (D-F10) | folha 1×, 2 glifos 32² alfa real → `desktop/renderer/assets/glyph-food-32.png`, `glyph-sleep-32.png`; `EFFECT_ICON` do `main.ts` passa a usar PNG | gerar 1 folha `gpt_image_2 --quality medium --background transparent`, fatiar `fatiar-alfa.mjs`  ✅ 21/09 — 1 cr; folha 3:2 (`2:1` não existe no modelo), alfa binarizado a 128 antes de fatiar; sha256 food `1d284628…3b61`, sleep `d6e81945…c39b`; `EFFECT_ART` mapeia 🍎/🍖/💤, `EFFECT_ICON` removido. Leva `_gemini_out/rodada2-20260921/` |
| R2-6 | `bg-gameboy` regerado | Loja/cenário equipado | 1200×648 → `src/assets/backgrounds/bg-gameboy.png` (substitui) | gerar `nano_banana_pro` 2k 16:9 com referência NOVA: recorte real de LCD de console (verde-oliva, grade de pixel visível), prompt do §4 + "the whole image IS the LCD surface, no device, no hands"; `hf-finalize-bg.mjs`  ✅ 21/09 — 6 cr (3 gerações: t0 perdida numa corrida de jobs, t1 reprovada por virar masmorra, t2 aprovada com prompt sem [PET-BOX], ver §2); chão 73,8 % medido à mão (`findFloor` do `hf-finalize-bg.mjs` pegou a vinheta em 60,5 %); sha256 `378b9f43…64d10`; thumb 96×52 sha256 `d08d8015…0b93`. **`dist/` ainda não rebuildado** |

---

## 14. Material de loja — `arte-gerador familia=loja` (pedido de 21/09/2026)

> Origem: `docs/PLAY-FICHA.md` §6 pedia 8 screenshots ×2 idiomas + feature graphic ×2 + ícone 512 e
> **nenhuma família do `arte-gerador` fazia isso** — pedido sem executor (QA Rodada 1,
> `06-guardas-squads-r1.md` §11, `08-governanca-docs-marca-r1.md` §3.4). A spec (formatos, roteiro
> das 8 telas, legendas PT/EN já passadas pela bíblia §13, composição da feature graphic) **mora na
> ficha, não aqui** — esta seção só dá o id, o destino e o método. Trocar uma legenda = passar pelo
> `soulmon-narrative-critic`.

| # | Peça | Formato / destino | Método |
|---|---|---|---|
| L1 | 8 screenshots PT + 8 EN (roteiro em `PLAY-FICHA.md` §6.2) | 1080×1920 PNG, `docs/loja/play/<pt|en>/0<n>-<slug>.png` | **captura**, não geração: PWA em viewport 360×780 (Browser pane) ou APK no emulador, tema escuro, uma das 6 criaturas de demonstração; legenda em faixa superior composta por script (Rubik, `--sm2-*`), nunca desenhada pelo gerador |
| L2 | Feature graphic PT + EN | 1024×500 sem alfa, margem segura 15 % por lado, `docs/loja/play/<pt|en>/feature-1024x500.png` | **composição**: wordmark (`familia=marca`, vetor) à esquerda + visor da identidade com uma criatura demo dentro à direita + tagline de `PLAY-FICHA.md` §6.3 em Rubik; nada em pixel fora do visor |
| L3 | `og:image` 1200×630 | `public/og-1200x630.png` + `index.html` `og:image` (hoje aponta para `favicon-512x512.png` — funciona como ícone, não como key visual, `manual/04` §10.0) | **recorte/reenquadre de L2**, nunca um terceiro asset — é o mesmo pedido em dois lugares (`04` §10.0 e `PLAY-FICHA` §6.3) com um id só |
| L4 | Ícone 512 sem alfa | `docs/loja/play/icon-512.png` | derivar de `public/favicon-512x512.png` (a marca canônica desde `005a2941`, chama + cristal) sobre fundo sólido — `familia=marca` |

Aceite do `arte-conferente` para esta família: legenda sem cobrança (grep das `PROIBIDAS_PT/EN` de `petVoice.ts` + o `copy.semFomo` sobre o texto da faixa), criatura de demonstração (nunca sprite derivado), nenhum vocabulário Bandai no briefing nem na legenda ("primeira/última forma", não "rookie/mega"), paleta do rebrand (nunca `#2bff95`). O `arte-instalador` só toca `public/`/`index.html` (L3) — `docs/loja/` é entrega, não asset do bundle.

### 14.1 Briefs L2 e L3 — o corpo (QA Rodada 2, 22/09/2026, `reviews/2026-09-22-qa-rodada-2/06-som-arte-design-marca-r2.md` §4.4)

Estado em 22/09: **não gerados** (a rodada proibia gerar); `og:image` continua = `favicon-512x512.png`
e `twitter:card` = `summary`. Os dois briefs abaixo estão no padrão do `arte-gerador.md`; a família
`loja` é **composição** (script Pillow/sharp), não geração — o bloco de geração só entra na única peça
gerada, o fundo do vidro, e só se o dono quiser fundo pintado. A tagline usada é a provisória de #70
("Ela cresce com o seu dia." / "It grows with your day."); se o `narrative-critic` a trocar, troca aqui
— **nunca é desenhada pelo gerador**.

#### BRIEF L2 — Feature graphic 1024×500 (PT e EN)

```
familia=loja  id=L2  método=COMPOSIÇÃO (script Pillow/sharp), saída sem alfa
saída: docs/loja/play/pt/feature-1024x500.png · docs/loja/play/en/feature-1024x500.png
grade: 1024×500 · margem segura 154 px por lado (15 %) e 75 px em cima/embaixo · tudo que
       importa dentro de 716×350 central
fundo: --sm2-bg escuro #08191A sólido (nada em pixel fora do visor; sem gradiente, sem textura)
esquerda (x 154→470): wordmark "Soulmon" Fredoka 600, 64 px, --sm2-ink #E9F5F2, caixa alta como
       .sm2-hud-wordmark; abaixo, 20 px de vão, tagline Rubik 400 28 px, --sm2-muted #9DBCB4:
       PT "Ela cresce com o seu dia."  ·  EN "It grows with your day."
       (uma linha; se o narrative-critic trocar a frase, troca aqui — nunca desenhada pelo gerador)
direita (x 560→870, centrado em y): o VISOR do sistema — o mesmo `Viewport` da Home:
       vidro 256×256 com anel de cobre (--sm2-gold-ink #EBBE84 sobre #8A5A2B), fundo do vidro
       --sm2-viewport-bg #071413; DENTRO, uma criatura de demonstração (PREMADE_CHARACTERS —
       sugerido `kaelen`/Pyraka rookie, `soulmon/lines/kaelen-rookie.png` 256² a 0,5× = 128,
       nearest — escala inteira, como o `BirthCard` §27) centrada no chão do vidro (GROUND_Y 74 %)
chama: BrandFlame scale 2 (38×60) no canto superior direito do vidro, dentro do anel — a marca
       aparece 2× (palavra + símbolo), é o que o teste de troca de logo pede
proibido: dígitos, "rookie/mega", emoji, #2bff95, magenta/roxo, texto pequeno, qualquer pixel
       fora do vidro, sprite derivado (só demo)
aceite (arte-conferente): copy.semFomo sobre a tagline; PROIBIDAS_PT/EN; formato exato;
       amostra de pixel: fundo == #08191A em (10,10) e (1014,490); nada com alfa
```

Se o dono quiser um **fundo pintado** dentro do vidro (em vez de vidro liso), a única geração é uma
cena `[PET-BOX]` (bloco §1, 1200×648) reduzida para 256² **dentro** do vidro, acrescentando no fim do
prompt: *"Keep the composition simple and readable at 256 pixels wide: one stone floor, two
vine-covered pillars at the edges, one floating turquoise crystal top-right, the centre empty for a
creature."*

#### BRIEF L3 — `og:image` 1200×630

```
familia=loja  id=L3  método=RECORTE/REENQUADRE de L2 (nunca um terceiro asset)
saída: public/og-1200x630.png (+ index.html › og:image absoluto; twitter:card → summary_large_image)
como: renderizar a MESMA composição de L2 numa grade 1200×630 (1,905:1 vs 2,048:1 — não esticar):
      fundo #08191A, wordmark+tagline à esquerda (x 120→560), visor à direita (x 720→1080),
      margem segura 60 px; a versão PT (og:locale pt_BR) — uma só, o crawler não troca idioma
peso: ≤ 300 KB PNG (crawler do WhatsApp corta acima de ~600 KB); sem alfa
instala: arte-instalador, depois do arte-conferente; CACHE_VERSION sobe (public/ muda)
aceite: og:image resolve 200 com `curl -sI`; Facebook Sharing Debugger / opengraph.xyz mostra o
      visor e a palavra inteiros no corte 1,91:1 e no corte quadrado (WhatsApp 1:1 → o visor tem
      de caber sozinho no centro: por isso ele fica em x 720→1080 e não no canto)
```

Comando: `/squad-arte gerar loja L2 L3` → `arte-conferente` → `arte-instalador` (L3 toca `public/` e
`index.html`, então `CACHE_VERSION` sobe).

## 15. Prédios de Jogos — pedido do dono em 30/09/2026

A área Jogos passou a ter três construções (`src/utils/playAreaLots.ts`). Duas
ainda usam arte emprestada (`src/assets/soulmon/areas/index.ts` › `JOGOS_LOT_ART`):

| id | construção | hoje (placeholder) | pedido |
|---|---|---|---|
| `lote-jogos-mente` | **Ateliê da Mente** — jogos de memória, lógica e revisão | `lote-exploracao-dino.png` | isométrica 300² com alfa real, no estilo dos lotes F5: uma oficina/biblioteca pequena com pedras elementais e um quadro de pixels na fachada |
| `lote-jogos-refugio` | **Refúgio** — respiração e bolhas calmas | `lote-loja-decoracao.png` | isométrica 300² com alfa real: um abrigo pequeno e quieto (copa de árvore, lanterna, bolhas subindo), paleta fria e sem vermelho |

O Salão de Jogos usa `lote-jogos-ppt.png`, que já era dele.
✅ **30/09/2026**: os dois prédios e os NPCs (`jogos:mente` Tessela, `jogos:refugio` Bobbi) foram
instalados (§8 I12/I13).

## 16. Prédio do Caderno (Journal) — pedido de 11/10/2026

O dono achou o prédio do Caderno "massa, mas muito misturado com o background" (santuário do Pântano, verde-escuro sobre a clareira verde-escura da Exploração). **Troca provisória** com arte que já existia: o chalé `lote-exploracao-caderno-campina.png` (amarelo-quente). Higgsfield não esteve disponível nesta sessão.

Se o dono quiser arte própria, o pedido de geração (lote `arte-gerador familia=cenario`, destino `src/assets/soulmon/areas/lote-exploracao-caderno.png`):

- **Prédio isométrico 300², alfa real**, no mesmo pós dos `lotes-v2`: um estúdio de escrita (casinha-tinteiro com pena / escrivaninha à janela / pergaminhos), **telhado e paredes em tons QUENTES** (ocre, âmbar, madeira clara, marfim) com detalhe turquesa pequeno para manter a paleta do Soulmon.
- **Contraste é o critério:** a clareira de baixo da Exploração é verde-teal escura (`bg-exploracao.png`); o prédio não pode ter verde/teal dominante nem valor escuro. Conferir sobre o fundo (folha de contato) antes de instalar.
- Sem texto, sem personagem, base assentada em chão de terra batida (sem tablado), chão a 74%.

## 17. Sombras do Pesadelo — Solmons como obstáculos (pedido do dono, 11/10/2026)

No **Pesadelo** da Corrida com obstáculos (`DinoGame.tsx`, modo "Nightmare: shadow"), os obstáculos viram **sombras de Solmons específicos: silhueta preta, só os olhos de luz**. Visual apenas — física, caixa de colisão (`OBSTACLE_TIERS` › `hit`/`top`), placar e recompensas não mudam. Higgsfield/CLI de arte **não estava disponível** nesta sessão: hoje roda um **placeholder** (o sprite da própria linha pintado de preto em tempo de desenho + dois olhos acesos — `src/utils/nightmareShadows.ts`). Este é o **pedido de geração** para a `squad-arte` (`arte-gerador familia=criatura`, 12 ativos × ~3 seeds ≈ 36 imagens, estimativa).

### 17.1 Entrega (drop-in)

| | |
|---|---|
| Destino | `src/assets/soulmon/dino/dino-shadow-<id>.png` (ids abaixo) + registrar em `SHADOW_ART` (`src/utils/nightmareShadows.ts`) — **o placeholder some sozinho** quando o id aparece ali |
| Formato | PNG **128×128**, **alfa real** (sem xadrez assado), alfa binário (pixel art), mesma célula e mesmas proporções de `dino-obstacle-*` |
| Caixa opaca | **igual à do obstáculo que a sombra substitui** (coluna `hit`/`top` da tabela): a forma tem de caber nela — o que se vê é o que acerta. Conferir sobre a folha de contato com a caixa desenhada |
| Orientação | a criatura **encara a ESQUERDA** (o obstáculo vem da direita, de frente para o pet) — o placeholder espelha em código; a arte real já sai virada |

### 17.2 Regras de cor (a parte que torna a arte "sombra")

- **Corpo: preto quase puro** `#05080C`, **sem nenhum detalhe interno claro** (sem boca, sem dentes, sem marcas). Contorno externo de **1 px** em roxo-azulado escuro `#3B2A7A` só para separar do fundo escuro do Pesadelo (é o mesmo halo `#763bff` que o pet-sombra usa).
- **Os ÚNICOS pixels claros são os olhos**: dois blocos de 2–3 px em turquesa-claro `#A9FBFF` com 1 px de brilho `#5EE7FF` ao redor. **Nada além dos olhos acende.** Sem magenta, sem rosa, sem vermelho, sem roxo claro.
- A silhueta mantém o **gesto reconhecível da criatura** (orelhas, cauda, asas, chifres) — é "a sombra DESTE Solmon", não um blob.

### 17.3 Os 12 slots (um Solmon por slot)

| id | substitui | criatura (linha · estágio) | pose / forma pedida | `hit` · `top` (frações de 128) |
|---|---|---|---|---|
| `dino-shadow-1` | `dino-obstacle-1` | Lumel · rookie | agachada, orelhas baixas, corpo largo | [4,124] · 1 |
| `dino-shadow-1b` | `dino-obstacle-1b` | Serah · rookie | **só a metade de baixo** da célula: rastejando rente ao chão | [1,127] · 65 |
| `dino-shadow-1c` | `dino-obstacle-1c` | Igni · rookie | sentada, cauda enrolada à frente | [6,122] · 1 |
| `dino-shadow-2` | `dino-obstacle-2` | Ignar · champion | em quatro apoios, ombros altos | [6,121] · 1 |
| `dino-shadow-2b` | `dino-obstacle-2b` | Pyraka (`kaelen`) · champion | baixa e comprida (corpo alongado) | [1,127] · 15 |
| `dino-shadow-2c` | `dino-obstacle-2c` | Nautil (`nautilu`) · champion | casca/concha arredondada, tentáculos curtos | [1,127] · 4 |
| `dino-shadow-3` | `dino-obstacle-3` | Akashai (`orrin`) · ultimate | **coluna alta e estreita** (de pé, esguia) | [40,88] · 1 |
| `dino-shadow-3b` | `dino-obstacle-3b` | Nimbrata (`thalindra`) · ultimate | coluna alta, capa/cauda caindo reta | [38,89] · 1 |
| `dino-shadow-3c` | `dino-obstacle-3c` | Astria (`astrase`) · ultimate | coluna alta, halo reduzido a contorno | [41,86] · 1 |
| `dino-shadow-4` | `dino-obstacle-4` | Lumel · mega | **voadora**, asas abertas, na metade de cima | [1,127] · 38 |
| `dino-shadow-4b` | `dino-obstacle-4b` | Serah · mega | voadora baixa (metade de baixo da célula) | [1,127] · 66 |
| `dino-shadow-4c` | `dino-obstacle-4c` | Astria · mega | voadora média, asas em arco | [1,127] · 45 |

### 17.4 Prompts (consistência com o estilo)

**Regra do projeto (não violar):** o **corpo da criatura vem do oráculo** — gerar com `generateOracleWithFamilies` → `composeSpritePrompts` (forma e linha da tabela acima, semente fixa por slot), **nas duas variantes** (`imagePrompt` e `imagePromptFallback`, a recusa do provedor degrada sozinha) e **mantendo a cláusula `Do not copy any existing franchise character`**. Escrever o prompt de criatura à mão está proibido. O que o **pacote** acrescenta é o **sufixo de sombra**, igual para os 12 (cole depois do prompt do oráculo):

```
SHADOW TREATMENT (override all colors above): render ONLY the creature's silhouette as a flat solid near-black fill #05080C,
with absolutely no interior detail, no highlights, no shading, no mouth, no teeth, no markings. A 1-pixel dark
blue-violet outline #3B2A7A around the outside edge only. The ONLY light pixels in the whole image are the two eyes:
two small 2-3 pixel blocks of pale cyan #A9FBFF, each with a 1-pixel cyan glow #5EE7FF around it. Nothing else glows.
Pixel art, crisp hard edges, no anti-aliasing, no gradients, no blur, no text, transparent background,
128x128, the creature faces LEFT, feet/ground contact at the bottom edge unless it is a flying pose.
No magenta, pink, red or light purple anywhere.
```

Sufixo de pose por linha da tabela: `POSE: <pose / forma pedida>; keep the silhouette inside the box: <hit> of 128 horizontally, top margin <top>/128.`

**Negative (todos):** `interior detail, shading, highlights, colored body, glowing body, glowing mouth, extra glowing parts, red, magenta, pink, light purple, text, watermark, border, frame, checkerboard, photographic`.

### 17.5 Conferência (`arte-conferente`, bloqueante)

1. Alfa real, 128², alfa binário. 2. **Único pixel claro = os olhos** (varredura: nenhum pixel com luminância > limiar fora das duas caixas dos olhos). 3. Silhueta **dentro da caixa de colisão** da tabela (sobrepor `hit`/`top`). 4. Sobre o fundo do Pesadelo (`minigame-dino`) a forma **lê** com o halo. 5. Legível a **44–56 px** de lado (o tamanho em jogo). 6. Sem magenta/rosa/vermelho/roxo claro. 7. Folha de contato para o checkpoint do dono.

### 17.6 Depois de instalar

Acrescentar os 12 ids em `SHADOW_ART` e **bump `CACHE_VERSION`** em `public/sw.js` (abrir o arquivo e somar 1). O teste `nightmareShadows.test.ts` hoje exige `SHADOW_ART` vazio ("até a leva entrar") — trocar por "todo id declarado tem PNG" junto da instalação.
## 16. Level up do Vínculo — pedido do dono em 11/10/2026

O display de LEVEL UP (`src/components/LevelUpOverlay.tsx`) funciona **hoje sem arte nova**: a palavra
é texto na voz do aparelho (Silkscreen), a luz é o canvas da cerimônia de evolução, e o chevron triplo
`fx/gain-levelup.png` (96², F2, **já instalado** — gate "Existe?": não regerar) ao lado do número. Os
**três slots abaixo são opcionais**: instalar o PNG em `src/assets/soulmon/levelup/` liga o slot sozinho
(`utils/levelUpArt.ts`, glob eager) — nenhuma linha de código muda; o arquivo ausente ou que falha ao
carregar cai no procedural. Tudo mora **DENTRO do vidro** do visor (regra-mãe; artboard = o vidro 340×340
do overlay, `data-lvup-glass`), nunca solto sobre o véu escuro. **Bloqueio: crédito/assinatura do
Higgsfield (do dono)** — não há CLI nem credencial neste ambiente; pacote pronto para o `arte-gerador`
(`familia=fx`, lote de 3 peças) rodar quando houver crédito. Pasta de entrega: `_gemini_out/fx-<AAAAMMDD>-levelup/`.
Instalação, destino e conferência: `src/assets/soulmon/levelup/INSTALAR.md`.

| id | peça | arquivo final | nativo (exibido) | fundo / alfa | uso |
|---|---|---|---|---|---|
| LU1 | palavra **LEVEL UP** | `levelup-banner.png` | 512×128 (exibido a 256 = 0,5×) | alfa real (gerar sobre `#00FF00`, recortar por chroma-key) | topo do vidro, acima do pet |
| LU2 | burst de raios | `levelup-burst.png` | 680×680 (exibido a 340 = 0,5×) | alfa real (idem) | atrás de tudo no vidro; gira devagar (24 s) — tem de ser simétrico por rotação, SEM texto |
| LU3 | moldura do número | `levelup-frame.png` | 320×128 (exibido ~160×64 = 0,5×, esticado `fill`) | alfa real (idem) | atrás do "LV 12"; miolo vazio e liso (o número em cima é texto); bordas simples e **repetíveis** (a peça é esticada) |

**Regras que o conferente reprova:** paleta do app — petróleo `#0E2E2E`/`#123232`, ciano `#6EFFFB`,
tinta `#E9F5F2`, cobre `#C98B4B`/`#8A5A2B`, ouro `#D9A05B`, contorno quase-preto `#061414`;
**nenhum magenta, roxo, violeta nem rosa** (`r > g+40 && b > g+40` = 0); pixel chapado com borda
aliased, **sem blur, sem brilho suave, sem sombra projetada, sem gradiente, sem pixel semitransparente**
(o brilho é feito de pixels duros); sem chão (não é cenário, não há linha de 74%); sem criatura, sem
personagem de terceiro, sem marca de franquia.

**Blocos de estilo** — colar o [SPRITE] da §1 e acrescentar a linha da peça. Peça única: fundo
**verde chapado `#00FF00`** (nunca pedir "transparent PNG"); recortar com `chroma-key.mjs` e conferir o
alfa real (sem xadrez assado).

**LU1 — banner (texto é o ASSUNTO; é a ÚNICA peça do pacote em que "no text" não vale):**
```
[SPRITE] A single horizontal pixel-art title banner, canvas 512x128, reading exactly the two words "LEVEL UP" in chunky 16-bit block letters (every letter clearly legible, evenly spaced, no extra characters, no other words). Letters in aged gold #D9A05B with a lighter top edge #F0C987 and copper-bronze #8A5A2B underside shading, each letter outlined 2px near-black #061414; a thin carved copper rule above and below the word, with tiny circuit-trace notches at both ends. Flat colors, hard aliased edges. Background SOLID PURE GREEN #00FF00 only, nothing else behind it. NO glow, NO gradient, NO drop shadow, NO purple, NO pink, NO magenta.
```
**LU2 — burst:**
```
[SPRITE] A single radial burst of light rays, canvas 680x680, perfectly symmetrical around the exact center, 12 long tapering pixel-art rays alternating neon cyan #6EFFFB and pale ink #E9F5F2, with 12 shorter rays of aged gold #D9A05B between them; the center is empty (a clean 140px circle left EMPTY for a creature to sit on) and the ray tips fade by breaking into a few separated single pixels, never by transparency. Hard aliased edges, 1px near-black #061414 outline only on the longest rays. No text, no letters, no creature, no ground. Background SOLID PURE GREEN #00FF00 only. NO soft glow, NO gradient, NO blur, NO purple, NO pink, NO magenta.
```
**LU3 — moldura do número:**
```
[SPRITE] A single horizontal pixel-art plaque frame, canvas 320x128, an EMPTY rounded-rectangle frame made of carved teal stone #123232 with an aged copper-bronze #C98B4B border 6px thick, small cyan #6EFFFB circuit-trace notches at the four corners and two tiny leaf tips curling over the top edge; the INSIDE is a flat empty dark teal #0E2E2E rectangle with no content (numbers are drawn later). Hard aliased edges, 1px near-black #061414 outline. No text, no numbers, no creature. Background SOLID PURE GREEN #00FF00 only. NO glow, NO gradient, NO drop shadow, NO purple, NO pink, NO magenta.
```
**Aceite (arte-conferente):** alfa real; palavra legível e grafada `LEVEL UP` (LU1 — IA erra letra:
reprovou, regera; o procedural cobre o intervalo); LU2 simétrico por rotação de 30° e miolo vazio;
LU3 com miolo liso; folha de contato no vidro de 340² com o sprite do pet a 128 no centro; dono vê o
recorte antes de instalar. **Decisão do dono em aberto:** o banner é em inglês ("LEVEL UP") nos dois
idiomas — termo universal de jogo, mas a regra do idioma pede o par PT; se quiser "NOVO NÍVEL" no PT,
é uma 4ª peça (LU1-PT) e uma linha em `LevelUpOverlay`.

## Guerra de Clãs / Praça / Plantio — arte instalada (18/10/2026, SQUAD-ARTE)
Higgsfield CLI `gpt_image_2_5` flare, `--background transparent`, `@char_sprite-style`/`@char_npcs`, saldo 182,25 → 176,25 cr. Instalados: `npcs/npc-arena-guerra.png` (Mirevesper, 768²), `areas/lote-arena-guerra.png` (300², caixa em `areaLotGeometry.ts`), `items/item-chip-big-{power,harmony,benevolence}.png` + `item-chip-prism.png` (ligados em `itemArt.ts`), `items/item-gift.png` (PracaVisor), `plantio/fruit-{girassol,melancia,abobora,pinheiro}.png` (PlantioVisor, fruto maduro). Sobra: `plantio/fruit-broto.png` (broto, sem slot) e os estágios 0–3 da planta, que seguem SVG procedural; cenário/canteiro das três salas continuam SVG.

## 18. Elementos base novos — Fada, Industrial e Planta (pedido do dono, 25/10/2026)

O class-system passou de 17 para **20 bases** (Class-System `56546d9`, branch
`feat/elementos-fada-industrial-planta`): +54 pares e 3 triplas curadas novas
(**Pestilência** = planta+morte+vileza · **Maldição** = fada+sombra+vileza ·

> **Atualização 10/11/2026 (regra de identidade v2):** FX de ataque (6 estados + aura-96) de `maldicao`, `fada`, `industrial` e `planta` e o ícone `el-maldicao` foram **refeitos e instalados** (arte em `E:Soulmon-assetsidentidade-refazer`). `el-industrial` também refeito e instalado (10/11/2026, fundo removido pelo editor do ChatGPT; alfa real verificado).
**Cyber** = industrial+eletricidade+arcano). Nada abaixo foi gerado: **fila para quando
houver créditos Higgsfield**. Regras de prompt: `PROMPTS-BETA3.md` §1 (receita de 23/09,
transparência real, nada de steampunk — Industrial é *fábrica arcana*: pedra, cobre e
cristal turquesa, **sem engrenagem/vapor/couro**).

Vibe de cada base (para o bloco COLORS do prompt):
- **Fada** — rosa, arco-íris, corações, glitter; asas translúcidas, brilho de purpurina; nada de verde puro.
- **Industrial** — metal fundido, cobre, chaminé de pedra, faíscas turquesa; corpo blindado e sólido.
- **Planta** — folha, raiz, espinho, flor e semente; verde de folha (não `#00FF00`).

| ID | Peça | Qtde | Formato / destino | Referência a anexar |
|---|---|---|---|---|
| EL1 | Linha de Soulmon `fada` (rookie→ultra) | 5 | 1:1 transparente → `src/assets/soulmon/novos/fada-{rookie,champion,ultimate,mega,ultra}.png` + entrada em `novosSoulmonData.ts` (nome EN + par PT) | `novos/luz-*` e `novos/vida-*` (irmãos aprovados) |
| EL2 | Linha de Soulmon `industrial` | 5 | idem → `novos/industrial-*.png` | `novos-arquivo/combinados/138-industrial.png` + `novos/terra-*` |
| EL3 | Linha de Soulmon `planta` | 5 | idem → `novos/planta-*.png` | `novos-arquivo/combinados/137-planta.png` + `novos/vida-*` |
| EL4 | Inimigos dos 54 pares novos | 54 | 1:1 transparente → `novos-arquivo/combinados/139-…192-<id>.png` (ordem = `elementos.ts` do Class-System: fada+X, industrial+X, planta+X) + linhas em `enemyRosterData.ts` | o combinado de cada componente; gerar em **folha** 3×3 por família |
| EL5 | Inimigos das triplas Pestilência, Maldição, Cyber | 3 | 1:1 transparente → `combinados/193-pestilencia.png`, `194-maldicao.png`, `195-cyber.png` | os pares-filhos (espinheiro/murcha · pesadelo_doce/encanto_traicoeiro · usina/artificio) |
| EL6 | Sigilos das 3 bases no simulador do Class-System | 3 | gerado por `npm run sigilos` (procedural) — só conferir; sem crédito | — |
| EL7 | Pixel-art dos 57 derivados novos no simulador | 57 | folha de ícones 32px → `Class-System/assets/icones-elementos/` + `npm run icones` | folha atual do simulador |
| EL8 | FX de ataque por elemento (4 famílias) para fada/industrial/planta | 3×4 | mesmo formato das famílias de FX por elemento (`PROMPTS-BETA3.md` §2) | FX de `luz`, `terra`, `vida` | **refeito pela regra v2 e instalado (10/11/2026)** |
| EL9 | Pet-box/cenário temático (opcional) | 3 | 1200×648 opaco, bloco **[PET-BOX]** §1 | pet-box atuais |

**Prédios e NPCs:** esta mudança não cria nenhum. Regra do dono (25/10/2026): todo Soulmon,
prédio ou NPC novo entra **nesta fila** com prompt e destino antes de ir para o código.

> Atualização 26/10/2026: os 76 elementos novos (ícone + FX) dos ELEMENTOS compostos/especiais foram INSTALADOS (arte em `elementos/` e `fx-ataque/`); fada/industrial/planta continuam fora de `VISUAL_ELEMENTS` (faltam escudo e cenário).

## 19. Arena: cenários por elemento (pedido do dono, 27/10/2026) — RETIRADA em 28/10/2026

> **RETIRADA (dono, 28/10/2026, REGISTRO §180):** a Arena livre deixou de usar cenário por elemento; usa as duas arenas do Torneio. NENHUM dos itens AC1–AC12 deve ser gerado. Texto abaixo mantido só como histórico.

A Arena agora pinta o cenário do **domínio do elemento do jogador** (`utils/arenaTema.ts`; arte reduzida em
`src/assets/soulmon/combate/dominio/<dominio>-<1..3>.png`, 360×640, a partir de `dominios/<dominio>/masmorra/`).
Os 17 domínios = 8 elementos do Oráculo + 9 reinos. **Os 8 do Oráculo têm domínio próprio** (agua, fogo, terra, ar,
sombra, luz, planta, industrial). Os outros **12 elementos-base NÃO têm cenário próprio** e usam o domínio mais
próximo (nada foi inventado). Fila para quando houver créditos: 1 cenário 9:16 opaco por elemento, no padrão dos
`dominios/*/masmorra` (pintura 608×1080, terço inferior livre para os lutadores, paleta petróleo/turquesa/cobre da
casa, sem personagem, sem texto, sem steampunk). Destino: `src/assets/dominios/<id>/masmorra/bg-<id>-masmorra-{1,2,3}.png`
+ trocar a linha em `DOMINIO_DO_ELEMENTO_BASE` (`proprio: true`) e rodar o redutor (360×640, paleta 64).

| ID | Elemento | Domínio usado hoje (mais próximo) | Prompt sugerido (bloco CENA) |
|---|---|---|---|
| AC1 | eletricidade | picos | storm-struck mountain ridge at dusk, forked lightning arcing between crystal pylons, turquoise sparks, wet dark rock; open lower third |
| AC2 | arcano | akasha | floating library-observatory of runes, drifting glyph rings, violet-and-gold twilight, starlit stone floor; open lower third |
| AC3 | tempo | akasha | ruined clockwork-free sundial plaza, hourglass sand rivers frozen mid-air, amber dusk haze; open lower third |
| AC4 | espaco | akasha | stone platform at the edge of a nebula rift, floating islets, soft starfield, deep indigo and turquoise; open lower third |
| AC5 | gravidade | cavernas | cavern where boulders hover in a slow orbit around a dark core, pale dust trails, heavy cold light; open lower third |
| AC6 | som | cavernas | resonant crystal amphitheatre cave, visible concentric sound ripples on a still pool, warm copper and turquoise glow; open lower third |
| AC7 | vileza | pantano | sour green-brown bog at night, twisted dead roots, pale toxic mist, leering lantern glow far away; open lower third |
| AC8 | morte | pantano | misty bone-and-lantern marsh graveyard, pale grey-blue light, still black water, wilted reeds; calm, not gory; open lower third |
| AC9 | vida | floresta | sunlit ancient grove, huge living trunks, glowing seedlings and moss, warm green-gold light; open lower third |
| AC10 | fada | campina | pink-lilac twilight meadow, glitter motes, tiny floating lanterns, rainbow haze at the horizon; open lower third |
| AC11 | vigor | campina | open training meadow with worn stone circle, banners in wind, bright morning, strong warm light; open lower third |
| AC12 | marcial | deserto | sandstone dojo courtyard in the desert, rope-and-wood posts, long shadows, copper dusk; open lower third |

Pares derivados: usam o domínio do 1º componente, exceto `gelo`→gelo, `areia`→deserto, `pantano`→pantano,
`mare`/`abismo`/`correnteza`→oceano. Se quiser cenário exato para mais pares, é uma linha em `DOMINIO_DO_PAR`.

**Limite de pool, para decidir depois:** há exatamente **1 criatura por elemento-base** (`NOVOS_DATA`), então
no tema a Arena mostra a MESMA espécie em Rookie/Champion/Ultra (e repete na rodada 4). Mais variedade pede mais
linhas de Soulmon por elemento (nova fila, não incluída aqui).

## 20. Selo "novo recorde" do ResultScreen (pedido do dono, 28/10/2026)

**Status:** PAUSADO a pedido do dono (ele está usando o PC; avisa quando liberar). Gerar pelo app ChatGPT desktop (ver `docs/` e a memória `chatgpt-preferido-sobre-gemini`), com alfa real.

| Peça | Qtd | Destino | Formato | Referência a anexar |
|---|---|---|---|---|
| Selo/medalha "novo recorde" | 1 | `src/assets/soulmon/icons/icon-record-seal.png` | PNG RGBA 1024x1024 (reduzir com *nearest* se preciso), fundo transparente | `items/item-heart.png`, `icons/icon-trophy-gold.png` (estilo) |

Prompt (EN): "Create a single pixel-art game icon: a round 'NEW RECORD' medal seal. Gold-and-copper circular medal with a small teal crystal gem in the center, two tiny leaf laurels hugging the lower half, a short ribbon with two tails below, a couple of small cyan sparkle stars around it. 16-bit pixel art, crisp hard pixel edges, flat shading with 3 tones per material, dark navy 1px outline, Soulmon identity (dark deep-teal base in the Home tone, soul crystal with a flame inside, small copper pipes, circuit lines and tiny leafy branches joined by cable; calm, NOT steampunk, no gears), handheld creature-collector UI icon look. Centered, ~80% of the square canvas. TRANSPARENT background with real alpha (no drawn checkerboard, no shadow, no glow halo). No text, letters or numbers."

Conferência: Pillow (`python -I`), prévia em #08191A (nunca magenta/verde). Enquanto não existe, o ResultScreen usa o troféu dourado (`icons/icon-trophy-gold.png`) como selo provisório.

## Instalados do lote beta3 (28/10/2026)

- ✅ 28/10 — 3 mãos do PPT (`r4-05-ppt-{pedra,papel,tesoura}`) → `soulmon/icons/games/hand-{rock,paper,scissors}.png` (troca no lugar; `RPSGame.tsx` já usava).
- ✅ 28/10 — 4 glifos `p1-09-glifo-*` → `soulmon/icones-ui/{pasta,pasta-aberta,display-luz-acesa,display-luz-apagada}.png`, exportados em `icones-ui/index.ts`; sem consumidor.

**Beta3 (28/10/2026) — INSTALADOS**: `p2-01-endless-rift` (prédio do Endless Rift), `r4-02d` (prédio do Dungeon, opção d do dono), `p2-07` (pódio, sem chamada) e `p2-08` (NPC Arauto/Tilin, sem chamada). Detalhe em `INVENTARIO-ASSETS.md` (seção "Beta3 — prédios e pódio"). Não instalados: `r4-02a/b/c`, `p1-02-dungeon-pedregulho`.


## Pendência 28/10/2026 — sereia-pintora (NPC novo)

| Item | Fonte | Motivo | O que fazer |
|---|---|---|---|
| NPC-N sereia-pintora (corpo inteiro, 768×1296) | `E:/novos npcs/hf_20261014_162920_19e8f11a-4fe0-40c3-b9af-89b15cff7639.png` (cópia em `E:/Soulmon-assets/higgsfield-banco/novos-npcs/`) | Fundo é degradê colorido com vinheta e brilho, sem alfa. Flood-fill (tol. 6 e 14) tira só o fundo externo; sobram bolsões marrom/oliva entre cabelo, asas e cauda, e o azul-escuro do vestido e o marrom da bolsa têm o tom do fundo (remoção global comeria a personagem). Não instalada, para não entrar recorte sujo. | Regerar sereia-pintora com fundo transparente real (`gpt_image_2_5` flare, `--background transparent`; molde NPC-BUSTO/corpo inteiro). Precisa do PC livre / ChatGPT. Depois: `npc-n-sereiaPintora.png` + entrada em `NOVO_NPC_VOICE`/`NOVO_NPC_ART`. |

## 21. A Forja e a nova divisão das áreas (pedido do dono, 28/10/2026, REGISTRO #187)

**Como funciona:** a arte final tem **nome-alvo fixo** na pasta de cada família. Enquanto o arquivo NÃO existe, vale a arte provisória (reaproveitada); no dia em que ele cair na pasta com o nome certo, assume SOZINHO (resolvedores `resolveArt` em `src/assets/soulmon/areas/index.ts` e `resolveMapaZona` em `src/assets/soulmon/mapa/zonas.ts`; sem editar código). Todos com **alfa real** (regra `assets-transparencia-real`), pelo ChatGPT desktop, receita `GUIA-CONSISTENCIA-2026-09-23.md` (`[PRÉDIO]`/`[MAPA-ISO]`/`[NPC-BUSTO]`). Depois de instalar um prédio novo, **remedir** `LOT_ART_BOUNDS` (`utils/areaLotGeometry.ts`; o contrato `areaLotGeometry.contract.test.ts` diz os números) e conferir `left/top/width` em 5 viewports.

| Arquivo-alvo (pasta `src/assets/soulmon/…`) | Tamanho / proporção | O que mostra | Posição hoje (% da cena) | Provisório | NPC dono |
|---|---|---|---|---|---|
| `mapa/zona-forja.png` | 512×512, 1:1, alfa | a construção da Forja no Mapa geral: oficina industrial (forno, chaminé de cobre/pedra petróleo, bigorna) no kit do Mapa | `AREA_POS.forja` = 19% / 74,5% (centro da base), largura 34% | `zona-exploracao.png` | — |
| `mapa/bg-mapa.png` (opcional) | 800×1415 | o fundo do Mapa ganha a plataforma da Forja embaixo à esquerda (hoje já existe uma plataforma de portal livre ali, centro ~19/73 do fundo) | — | o atual | — |
| `areas/bg-forja.png` | 760×1344, 9:16 | o fundo da área A Forja: industrial, com 4 plataformas/tablados: cima-esq (Soulsmith), meio-dir (Oficina do Foco), esq-meio-baixo (Caderno), baixo-dir (Refúgio) | tablados nos mesmos pontos do `bg-exploracao.png`: Soulsmith 22,6/21 · Oficina 80,1/34,4 · Caderno 28/64 · Refúgio 72/86 | `bg-exploracao.png` | — |
| `areas/lote-forja-ferreiro.png` | 512×512, 1:1, alfa | o Soulsmith (forja de equipamentos): fornalha de lava/vidro, bigorna | 22,6% / 21%, largura 44% | `lote-mercado-ferreiro.png` | Vitra (espírito-do-forno vidraceiro) |
| `areas/lote-forja-oficina.png` | 512×512, alfa | a Oficina do Foco: ampulhetas/timers de cristal, ritmo | 80,1% / 34,4%, largura 66% | `lote-exploracao-oficina-v3.png` | Lume (vagalume do coro) |
| `areas/lote-forja-caderno.png` | 512×512, alfa | o Caderno (journaling): scriptorium com livro aberto e pena | 28% / 64%, largura 47% | `lote-exploracao-caderno-v3.png` | Opala (geleia-fantasma arquivista) |
| `areas/lote-forja-refugio.png` | 512×512, alfa | o Refúgio (momentos difíceis): casa-gruta calma; NÃO pode parecer industrial agressivo | 72% / 86%, largura 40% | `lote-jogos-refugio.png` | Marim |
| `areas/lote-lab-biblioteca-v2.png` | 512×512, alfa | Biblioteca nova (prédio de arte nova do Laboratório) | 16,2% / 44,4%, largura 32% | `lote-hall-biblioteca.png` | Lumi |
| `areas/lote-lab-vinculo-v2.png` | 512×512, alfa | Santuário do Vínculo novo (o grande do alto) | 50% / 38,2%, largura 64% | `lote-laboratorio-stats.png` | Sumi |
| `areas/lote-lab-evolucao-v2.png` | 512×512, alfa | Centro de Evolução novo | 26,7% / 68,6%, largura 40% | `lote-laboratorio-evolucao.png` | Vesca |

**Também sem arte (decisões do dono pendentes):** (a) anfitriã própria da Forja (hoje a Vitra faz a voz da área; `AREA_NPC_ART.forja`); (b) **fundo novo da Exploração** — a área ficou com o Passeio + Fenda Sem Fim + Calabouço sobre o `bg-exploracao.png` (as posições da Fenda e do Calabouço são as das antigas Oficina e Caderno, provisórias); o canto de baixo à direita está LIVRE para a terceira masmorra; (c) o Mercado ficou sem prédio embaixo à esquerda (onde estava o Soulsmith, 26/81) e o Laboratório sem os prédios de baixo à direita (Arquivo) e do flanco direito (Amigos), e Jogos sem o lobo de baixo (Calabouço): as plataformas ficam vazias até a arte pedir outra coisa; (d) o Arquivo e o Círculo de Amigos perderam o lote (viraram seções do Perfil e do Salão do Clã); os bustos da Tinta e da Zumi seguem só na apresentação do prédio.

## Faísca de Alma / Soul Spark (30/10/2026, REGISTRO §191)

Item `✨` (`SPARK_ITEM_EMOJI`): hoje reusa `icones-ui/energia.png` (`itemArt.ts`). Falta arte própria: ícone 512×512 com alfa real, faísca/chama azul-turquesa (cor de energia do Soulmon), mesmo traço dos itens `item-heart.png` e `item-glitchtama.png`, sem moldura. Trocar é UMA linha em `src/utils/itemArt.ts`.

## Quadro da tabela de ranking (pergunta do Pipo, 30/10/2026)

A tabela de ranking agora aparece direto no topo do portão de cada minijogo (`MinigameModeGate`). Hoje o quadro é CSS (borda `--sm2-gold-fill`, fundo `--sm2-surface`, raio `--sm2-radius-sm`). Para ficar lapidado, falta UMA arte (não gerada; pedir pelo ChatGPT desktop):

| Arquivo-alvo | Tamanho | Alfa | O que mostra |
|---|---|---|---|
| `src/assets/soulmon/icones-ui/quadro-ranking.png` | 9-slice 96×96 (borda de ~24 px, miolo transparente/liso para esticar) | alfa real | moldura de placar pixel-art no estilo Arcano: cobre/latão com cantos de cristal turquesa, sem texto, sem fundo no miolo; mesma paleta e traço de `item-heart.png`. Esticável em largura (cabe de 280 a 420 px) |

Quando existir: trocar o `border`/`boxShadow` de `[data-minigame-gate-ranking]` por `border-image` (9-slice) em `MinigameModeGate.tsx`.

## 22. O Drive — prédio e anfitriã de dados (pedido do dono, 01/11/2026)

**Contexto:** a Biblioteca virou **Drive** (só texto visível). O dono quer o prédio e a NPC **digitais e imateriais: feitos de dados/informação**, não de pedra e estante. Os dois assumem sozinhos ao cair com o nome-alvo (ver §21). Alfa real, ChatGPT desktop ou `gpt_image_2_5 --variant flare --background transparent` (ver `assets-transparencia-real`).

| Arquivo-alvo (`src/assets/soulmon/…`) | Tamanho | O que mostra | Posição | Provisório |
|---|---|---|---|---|
| `areas/lote-lab-biblioteca-v2.png` | 512×512, alfa | o prédio do Drive: estrutura de luz e informação | 16,2% / 44,4%, largura 32% | `lote-hall-biblioteca.png` |
| `npcs/<nome-da-NPC>.png` (busto) | molde de NPC do dono | a anfitriã do Drive | — (`AREA_NPC_ART`) | Lumi |

Depois de instalar o prédio, remedir `LOT_ART_BOUNDS` (`utils/areaLotGeometry.ts`).

**Prédio — prompt** (colar depois do bloco `[PRÉDIO]`):
```
A small isometric pixel-art landmark for a monster-raising RPG, entirely made of DATA and INFORMATION rather than matter: an immaterial archive tower that exists as light. A vertical stack of translucent turquoise (#5FF3E0) data panes and floating file-folder silhouettes orbiting a central core of falling glyph streams, hairline circuit traces and tiny pixel-grid fragments that dissolve into particles at the edges, as if the building is still being downloaded. Soft scan-line shimmer, a few drifting bits (squares of light), no solid walls, no bricks, no bookshelves, no gears. Base: a faint holographic glyph disc, not stone. COLORS: do NOT make it monochrome. Turquoise (#5FF3E0) only for the central glyph core and a few accents; folders in warm amber and golden yellow; data panes in violet, magenta-pink and soft sky blue; drifting bits in coral orange, lime green and white; base disc in deep indigo with pink and gold runes; near-black navy shadows; one small aged-copper clasp. Chunky visible pixels, flat colors, cel shading 2 to 3 tones. Transparent background, no text, no logos, no frame.
```

**NPC — prompt** (molde do dono; sem imagem de referência):
```
Generate an original creature NPC for a monster-raising RPG inspired by Digimon, Pokémon, Monster Rancher, Yu-Gi-Oh, Warhammer, Palworld, Legend of Mana, Final Fantasy, Hello Kitty, Tamagotchi, Ragnarok Online and World of Warcraft. Do not copy any existing franchise character. Detailed pixel-art CHARACTER PORTRAIT, BUST ONLY, 32-bit era, cel shading 2 to 3 tones, transparent background.
CREATURE: a spirit-of-information, half moth, half living cursor: a pale translucent body whose edges break into drifting pixels and falling glyphs, moth-like wings made of two thin data-panes, a soft ghostly face with calm open eyes (no big smile), antennae ending in tiny blinking cursor-lights. Elements: aurora and spirit with a hint of circuit.
PROFESSION: archivist and host of the Drive. Makes it unmistakable: a floating file-folder held open at its chest, a halo ring of orbiting index cards, a small copper tag-clasp at the neck.
It belongs to a place that is made of light and stored memory: translucent panes, scan lines, data rain.
COLORS: ONE dominant color: pale iridescent white-cyan body, with violet-pink aurora gradients on the wings, plus small glowing turquoise soul-crystal accents (#5FF3E0) as the shared signature of the world. No steampunk, no gears, no leather, no top hat.
```
**Gerado no ChatGPT em 01/11/2026** (prédio v2 colorido aprovado em visual pelo dono após a v1 monocromática; NPC v1). Ainda NÃO baixado/instalado: conferir alfa real (o xadrez pode estar assado) antes de instalar.

Nome da anfitriã: **a definir pelo dono** (hoje `{name}` = Lumi).

**Propostas extras de anfitriã do Drive (01/11/2026, pedido do dono — gerado no ChatGPT, não baixado):**
- **Restinho** (nome provisório; inspirada no Cubone): órfão de dados com pelo lavanda, usando como capacete a casca-crânio rachada de um ícone de arquivo deletado, segurando um osso que é cabo de dados partido; guardiã dos arquivos perdidos/deletados, cesta de lixeira com disquete. Triste e calma. Cores: lavanda, branco-osso, âmbar, coral, turquesa.
- **Guarda-Fogo** (nome provisório; inspirado em Grobyc/Gobryc de Chrono Cross, que se escreve "Grobyc"): ciborgue estoico, metade fera-lobo de pelo verde-acinzentado, metade hardware (antebraço de rack de servidor, rabo de cabo, olho-viseira azul); vigia do firewall com escudo de cadeado e crachá. Cores: verde-acinzentado, âmbar, azul-aço, sinais vermelho/laranja, turquesa.
Ambas pelo molde do dono, sem referência, alfa a conferir. O dono escolhe quem fica como anfitriã (ou se viram NPCs de outros prédios).

**Rodada Cubone+Digimon (01/11/2026, ChatGPT, não baixada):** a 1ª rodada (CRT, 404, CD-ROM, headphone, nuvem) foi reprovada pelo dono: "nada parece Cubone". Regra: manter a **silhueta** (lagarto-dino em pé, barrigudo, braços curtos, cauda grossa, crânio branco de verdade na cabeça, osso de verdade na mão) e só acrescentar o traço Digimon (marcas de circuito, cauda com ponta de pixels, olhos grandes). 5 versões, corpo inteiro: marrom/ciano (arquivos deletados), laranja-areia/verde (arquivos antigos), verde-musgo/magenta (corrompidos), castanho/azul (senhas), lavanda/dourado (fotos). Crânio-objeto (CRT, nuvem…) NÃO funciona; tem de ser crânio.

## Hexsmith (01/11/2026)

NPC e prédio novos da Forja: a Hexsmith reescreve o "código hex" do Soulmon (elementos de ataque/defesa/especial) com chips de essência.

**Feito (arte + registro):**
- Busto `src/assets/soulmon/npcs/npc-forja-hexsmith.png` — 768² RGBA alfa real, RECORTADO (cabeça + ombros) do #561 do banco (`higgsfield-banco/npcs-criaturas-evolucoes/personagens-femininas/2026-10-09_gpt_image_2_5_026a3d39.png`); não havia recorte pronto em `E:\Soulmon-assets`, `_gemini_out` nem `npcs/`.
- Prédio `src/assets/soulmon/areas/lote-forja-hexsmith.png` — 512² alfa real (cantos 0), gerado no app ChatGPT (oficina de cristal hexagonal, bancada de chips de essência coloridos, runas flutuando, bigorna de cristal). Original 1254² em `E:\Soulmon-assets\out\forja-hexsmith\hexsmith-chatgpt-1.png`. Caixa opaca (alfa > 20) `[0.111, 0.037, 0.889, 0.965]`.
- Lote `hexsmith` da Forja no tablado de CIMA À DIREITA (o único livre; espelho do Soulsmith), `left 76% / top 29.5% / width 46%`, miolo de toque na base para não roubar o Refúgio. Registro: `LOT_NPC_ART`/`LOT_NPC_VOICE` (`forja:hexsmith`), `BUILDING_INTRO_COPY['forja.hexsmith']`, `BuildingId` + `BUILDING_GATES` (Vínculo 2, espelho em `functions/api/_gates.js`), fora de `QUEST_BUILDINGS` (sem missão, como o Soulsmith).

**Falta (outro agente):** ícones dos itens/chips do hex e a tela da Hexsmith (`src/components/hex*`, `src/utils/hex*`) — ponto de encaixe marcado `TODO hexsmith-ui` em `AreaView.tsx`; hoje o lote abre o `ForgeCard` (Soulsmith) provisório.
**Pendente do dono:** Vínculo mínimo da Hexsmith (default 2) e aprovar a arte do prédio/busto.

**Hexsmith — arte da UI e dos itens (01/11/2026, falta):** ícone por tipo de slot (coroa, amuleto, garra, couraça, luvas) e textura de circuito hex. Entram em `src/assets/soulmon/hex/index.ts` (`HEX_ART`, hoje vazio, cai nos glifos SVG de `components/hex/HexSlotGlyph.tsx`). Alfa real, colorido, sem moldura em volta do ícone (regra "ícone nunca dentro de box").

**Hexsmith — nomes e assets da tela (01/11/2026, dono):** os itens se chamam **HEXes** ("HEX de Água"); os encaixes, **Portas** (EN: Ports). Fundo do mapa = **placa de circuito hex**.
| Arquivo-alvo (`src/assets/soulmon/hex/`) | O que é |
|---|---|
| `mapa-portas.png` | placa de circuito hex, alfa real: hexágono central vazio para o Soulmon + 5 portas vazias (cima, meio-esq, meio-dir, baixo-esq, baixo-dir) ligadas por trilhas turquesa; cada porta com cor própria |
| `slot-coroa.png` … `slot-luvas.png` | ícone de cada tipo de HEX (coroa de shards, amuleto hex, garra com circuito, couraça com runa, manoplas), pixel art com contorno escuro, sem box |
| `forjar.png` | martelo de cristal batendo num chip hex com faíscas |
Prompts completos no transcrito da sessão de 01/11; o ChatGPT desktop já tem uma folha de 6 ícones gerada (conversa mais recente), falta baixar e fatiar por alfa.

**Feira — cenário PRÓPRIO da luta (04/11/2026, dono: "o combate da feira precisa do seu próprio mapa"):** falta a arte.
| Arquivo-alvo | O que é |
|---|---|
| `src/assets/soulmon/bg/feira-batalha.png` | fundo VERTICAL 9:16 (360×640 ou múltiplo) da luta contra o chefe da Feira: chão de praça da feira à noite, tendas e bandeirolas ao fundo, lanternas, névoa turquesa do mistério; topo livre para a barra do chefe, centro-baixo livre para o Soulmon; sem plataforma, sem personagem, sem texto (regra dos cenários de combate) |
O slot já está ligado (`FEIRA_SCENE` em `src/utils/dungeonScenes.ts`, glob opcional): basta salvar o arquivo com esse nome. Até lá usa `bg/visor-feira.png` (horizontal, recortado em `cover`).


**Cosméticos novos: temas e elementos (04/11/2026, dono: "mais variedade de cor, não tudo turquesa"):** 108 peças a gerar no ChatGPT (32 cenários, 32 molduras, 44 decorações). **Instalado em 11/11/2026: 32 cenários, 32 molduras e 24 decorações (88 de 108)** — `scripts/instalar-cosmeticos.mjs` converte de `E:/Soulmon-assets/cosmeticos/` e o catálogo `src/utils/cosmeticosNovos.ts` liga a peça sozinho quando o arquivo existe. **(18/11/2026: as 20 decorações já foram instaladas em `src/assets/decor/*.webp`, PR #950, §406; ficam só pendentes as linhas em `FEIRA_LOJA_CATALOGO` se a paridade pedir)** Eram as 20 que faltavam (as 4 do tema Ruínas e as 16 `furn-el-*` de eletricidade, arcano, sombra, luz, vileza, morte, vida, vigor, marcial, tempo, som, gravidade, espaço, fada, industrial e planta): gerar, salvar em `cosmeticos/decoracoes/`, rodar o script — e copiar as linhas novas (sem elemento) para `FEIRA_LOJA_CATALOGO` em `functions/api/_feiraLoja.js` (a paridade `feiraLoja.paridade.test.js` mostra quais). Slot: todas têm; nenhuma ficou 'gerada, aguardando slot'. Para revisão do dono (peças EDGE, tocam a borda/mancha ou o miolo da moldura foi aparado): molduras arcano, sombra, luz, vida, vigor, espaço, industrial, planta; decorações `furn-mar-profundo-concha-perolada`, `furn-mar-profundo-agua-viva-pendente`, `furn-jardim-vaso-suspenso`.
- **Padrão:** o de 23/09 (`GUIA-CONSISTENCIA-2026-09-23.md`), arcano, natureza + magia, sem engrenagem/cartola/goggles/arreio (nada de steampunk), sem personagem. **Variedade de cor pedida pelo dono, dentro da regra máxima:** a paleta de cada linha pinta o assunto e suas luzes; turquesa escuro fica em sombra, pedra e cristal; a chama do cristal pode levar a cor do tema; cobre, circuito, cabo e folhinhas entram em pouca quantidade em toda peça.
- **Transparência:** molduras e decorações com alfa real, nunca chroma. Cenário não tem alfa.
- **Tamanho:** é a caixa-contrato de arte; o palco desenha a decoração maior (`DECOR_RENDER_SCALE`, `utils/petStage.ts`).
- **Instalar:** decoração em `src/assets/decor/<id>.png` + item em `utils/shop.ts`; moldura em `assets/soulmon/molduras/<id>.png` + `FRAMES`; cenário em `utils/backgrounds.ts` + item `bg`. Coluna "Exclusivo" = preencher `element` no item (`utils/elementExclusive.ts`). Preço: faixas de `utils/decorPrices.ts`.

| id | Tipo | Tema / elemento | Prompt visual | Alvo | Exclusivo |
|---|---|---|---|---|---|
| `bg-lava-caldeira-viva` | bg | Lava / vulcão | volcanic caldera at night, rivers of glowing lava between basalt columns, ash drifting, arcane runes smouldering on the rock; palette: ember orange, molten red and charcoal | 1200×648 (1,85:1), [PET-BOX] | não |
| `bg-lava-jardim-de-cinzas` | bg | Lava / vulcão | black-ash garden, ember-petal flowers growing from cooled lava, distant erupting peak, warm orange glow; palette: ember orange, molten red and charcoal | 1200×648 (1,85:1), [PET-BOX] | não |
| `frame-lava-basalto-rachado` | frame | Lava / vulcão | ring of cracked basalt with molten seams glowing through; palette: ember orange, molten red and charcoal | 192×192 (1:1), abertura central 96 px vazia, alfa real | não |
| `frame-lava-coroa-de-brasas` | frame | Lava / vulcão | ring of curling ember vines with small sparks; palette: ember orange, molten red and charcoal | 192×192 (1:1), abertura central 96 px vazia, alfa real | não |
| `furn-lava-altar-de-magma` | furniture | Lava / vulcão | small basalt altar with a calm pool of magma and a floating rune; palette: ember orange, molten red and charcoal | 56×56 (1:1), `ground`, slot `floor-left` | não |
| `furn-lava-flor-de-brasa` | furniture | Lava / vulcão | ember-petal flower in a charred stone pot; palette: ember orange, molten red and charcoal | 48×52 (~1:1), `ground`, slot `floor-right` | não |
| `furn-lava-chao-de-basalto` | furniture | Lava / vulcão | hexagonal basalt floor patch with faint lava seams, shallow perspective; palette: ember orange, molten red and charcoal | 104×16 (6,5:1), `ground-flat`, slot `rug` | não |
| `furn-lava-estandarte-de-cinza` | furniture | Lava / vulcão | tattered ash-grey banner with a glowing flame sigil; palette: ember orange, molten red and charcoal | 56×40 (1,4:1), `hang`, slot `wall` | não |
| `bg-cerejeira-bosque-de-cerejeiras` | bg | Cerejeira | cherry blossom grove at dusk, petals drifting, mossy stone path, small glowing spirit lanterns; palette: soft pink, blossom white and warm wood brown | 1200×648 (1,85:1), [PET-BOX] | não |
| `bg-cerejeira-templo-das-petalas` | bg | Cerejeira | quiet mountain shrine under huge sakura, petal-covered steps, pale pink moon; palette: soft pink, blossom white and warm wood brown | 1200×648 (1,85:1), [PET-BOX] | não |
| `frame-cerejeira-galhos-em-flor` | frame | Cerejeira | ring of cherry branches in full bloom; palette: soft pink, blossom white and warm wood brown | 192×192 (1:1), abertura central 96 px vazia, alfa real | não |
| `frame-cerejeira-petalas-em-espiral` | frame | Cerejeira | spiral of falling pink petals with a thin wooden hoop; palette: soft pink, blossom white and warm wood brown | 192×192 (1:1), abertura central 96 px vazia, alfa real | não |
| `furn-cerejeira-cerejeira-ana` | furniture | Cerejeira | tiny bonsai cherry tree with arcane pink glow on a stone base; palette: soft pink, blossom white and warm wood brown | 56×56 (1:1), `ground`, slot `floor-left` | não |
| `furn-cerejeira-lanterna-de-petalas` | furniture | Cerejeira | stone lantern with blossoms and soft pink light; palette: soft pink, blossom white and warm wood brown | 48×52 (~1:1), `ground`, slot `floor-right` | não |
| `furn-cerejeira-tapete-de-petalas` | furniture | Cerejeira | scattered pink petals over moss, shallow perspective; palette: soft pink, blossom white and warm wood brown | 104×16 (6,5:1), `ground-flat`, slot `rug` | não |
| `furn-cerejeira-galho-pendente` | furniture | Cerejeira | hanging blossom branch with a small paper charm; palette: soft pink, blossom white and warm wood brown | 56×40 (1,4:1), `hang`, slot `wall` | não |
| `bg-mar-profundo-fossa-abissal` | bg | Mar profundo | abyssal trench with bioluminescent coral, whale silhouette far away, drifting motes; palette: deep indigo, abyssal violet-blue and bioluminescent magenta-green | 1200×648 (1,85:1), [PET-BOX] | não |
| `bg-mar-profundo-recife-de-luz` | bg | Mar profundo | coral reef cathedral lit by glowing anemones, sunbeams fading from above; palette: deep indigo, abyssal violet-blue and bioluminescent magenta-green | 1200×648 (1,85:1), [PET-BOX] | não |
| `frame-mar-profundo-coral-e-concha` | frame | Mar profundo | ring of coral branches and pearly shells; palette: deep indigo, abyssal violet-blue and bioluminescent magenta-green | 192×192 (1:1), abertura central 96 px vazia, alfa real | não |
| `frame-mar-profundo-tentaculos-de-luz` | frame | Mar profundo | ring of soft bioluminescent kelp and jellyfish tendrils; palette: deep indigo, abyssal violet-blue and bioluminescent magenta-green | 192×192 (1:1), abertura central 96 px vazia, alfa real | não |
| `furn-mar-profundo-anemona-gigante` | furniture | Mar profundo | giant glowing anemone on a rock; palette: deep indigo, abyssal violet-blue and bioluminescent magenta-green | 56×56 (1:1), `ground`, slot `floor-left` | não |
| `furn-mar-profundo-concha-perolada` | furniture | Mar profundo | open shell holding a glowing pearl; palette: deep indigo, abyssal violet-blue and bioluminescent magenta-green | 48×52 (~1:1), `ground`, slot `floor-right` | não |
| `furn-mar-profundo-areia-abissal` | furniture | Mar profundo | dark seabed sand with tiny glowing specks, shallow perspective; palette: deep indigo, abyssal violet-blue and bioluminescent magenta-green | 104×16 (6,5:1), `ground-flat`, slot `rug` | não |
| `furn-mar-profundo-agua-viva-pendente` | furniture | Mar profundo | floating lantern jellyfish, tendrils hanging down; palette: deep indigo, abyssal violet-blue and bioluminescent magenta-green | 56×40 (1,4:1), `hang`, slot `wall` | não |
| `bg-neve-tundra-aurora` | bg | Neve | snowy tundra under a green-violet aurora, frozen pines, quiet stars; palette: ice white, pale periwinkle blue and silver | 1200×648 (1,85:1), [PET-BOX] | não |
| `bg-neve-lago-congelado` | bg | Neve | frozen lake ringed by snow-laden firs, ice crystals rising, pale moon; palette: ice white, pale periwinkle blue and silver | 1200×648 (1,85:1), [PET-BOX] | não |
| `frame-neve-geada-cristalina` | frame | Neve | ring of frost ferns and ice crystals; palette: ice white, pale periwinkle blue and silver | 192×192 (1:1), abertura central 96 px vazia, alfa real | não |
| `frame-neve-coroa-de-pinheiro` | frame | Neve | ring of snowy pine sprigs and silver berries; palette: ice white, pale periwinkle blue and silver | 192×192 (1:1), abertura central 96 px vazia, alfa real | não |
| `furn-neve-pinheiro-nevado` | furniture | Neve | small snow-covered pine with faint arcane lights; palette: ice white, pale periwinkle blue and silver | 56×56 (1:1), `ground`, slot `floor-left` | não |
| `furn-neve-boneco-de-gelo` | furniture | Neve | little ice golem statue with calm eyes; palette: ice white, pale periwinkle blue and silver | 48×52 (~1:1), `ground`, slot `floor-right` | não |
| `furn-neve-neve-fofa` | furniture | Neve | soft snow patch with faint footprints, shallow perspective; palette: ice white, pale periwinkle blue and silver | 104×16 (6,5:1), `ground-flat`, slot `rug` | não |
| `furn-neve-pingentes-de-gelo` | furniture | Neve | row of hanging icicles with a glowing rune; palette: ice white, pale periwinkle blue and silver | 56×40 (1,4:1), `hang`, slot `wall` | não |
| `bg-jardim-campina-em-flor` | bg | Jardim florido | endless flower meadow at golden hour, butterflies of light, floating seeds; palette: saturated meadow green, sunny yellow, poppy red and violet | 1200×648 (1,85:1), [PET-BOX] | não |
| `bg-jardim-jardim-suspenso` | bg | Jardim florido | floating garden islands with waterfalls and overflowing flowers, soft pastel sky; palette: saturated meadow green, sunny yellow, poppy red and violet | 1200×648 (1,85:1), [PET-BOX] | não |
| `frame-jardim-guirlanda-silvestre` | frame | Jardim florido | ring of mixed wildflowers and leaves; palette: saturated meadow green, sunny yellow, poppy red and violet | 192×192 (1:1), abertura central 96 px vazia, alfa real | não |
| `frame-jardim-hera-e-margaridas` | frame | Jardim florido | ring of ivy with daisies and tiny bees; palette: saturated meadow green, sunny yellow, poppy red and violet | 192×192 (1:1), abertura central 96 px vazia, alfa real | não |
| `furn-jardim-arco-de-flores` | furniture | Jardim florido | small rustic arch covered in climbing flowers; palette: saturated meadow green, sunny yellow, poppy red and violet | 56×56 (1:1), `ground`, slot `floor-left` | não |
| `furn-jardim-regador-encantado` | furniture | Jardim florido | mossy watering can overflowing with blossoms; palette: saturated meadow green, sunny yellow, poppy red and violet | 48×52 (~1:1), `ground`, slot `floor-right` | não |
| `furn-jardim-canteiro-redondo` | furniture | Jardim florido | round flowerbed patch, shallow perspective; palette: saturated meadow green, sunny yellow, poppy red and violet | 104×16 (6,5:1), `ground-flat`, slot `rug` | não |
| `furn-jardim-vaso-suspenso` | furniture | Jardim florido | hanging basket spilling colourful flowers; palette: saturated meadow green, sunny yellow, poppy red and violet | 56×40 (1,4:1), `hang`, slot `wall` | não |
| `bg-ruinas-cidade-engolida` | bg | Ruínas pós-apocalípticas | overgrown ruined city, collapsed towers wrapped in vines, hazy amber sky, nature reclaiming everything; palette: rust orange, faded olive, dust beige and toxic lime accent | 1200×648 (1,85:1), [PET-BOX] | não |
| `bg-ruinas-metro-esquecido` | bg | Ruínas pós-apocalípticas | abandoned subway hall flooded and full of moss and glowing fungi, light through a broken ceiling; palette: rust orange, faded olive, dust beige and toxic lime accent | 1200×648 (1,85:1), [PET-BOX] | não |
| `frame-ruinas-concreto-e-vergalhao` | frame | Ruínas pós-apocalípticas | ring of broken concrete and rusted rebar with moss; palette: rust orange, faded olive, dust beige and toxic lime accent | 192×192 (1:1), abertura central 96 px vazia, alfa real | não |
| `frame-ruinas-sucata-florida` | frame | Ruínas pós-apocalípticas | ring of rusted scrap reclaimed by small flowers; palette: rust orange, faded olive, dust beige and toxic lime accent | 192×192 (1:1), abertura central 96 px vazia, alfa real | não |
| ✅ 15/11 `furn-ruinas-carro-engolido` | furniture | Ruínas pós-apocalípticas | rusted small car overtaken by moss and flowers; palette: rust orange, faded olive, dust beige and toxic lime accent | 56×56 (1:1), `ground`, slot `floor-left` | não |
| ✅ 15/11 `furn-ruinas-placa-torta` | furniture | Ruínas pós-apocalípticas | bent faded road sign with vines (no readable text); palette: rust orange, faded olive, dust beige and toxic lime accent | 48×52 (~1:1), `ground`, slot `floor-right` | não |
| ✅ 15/11 `furn-ruinas-asfalto-rachado` | furniture | Ruínas pós-apocalípticas | cracked asphalt patch with grass in the cracks, shallow perspective; palette: rust orange, faded olive, dust beige and toxic lime accent | 104×16 (6,5:1), `ground-flat`, slot `rug` | não |
| ✅ 15/11 `furn-ruinas-fiacao-com-musgo` | furniture | Ruínas pós-apocalípticas | hanging old cables draped with moss and small glowing fungi; palette: rust orange, faded olive, dust beige and toxic lime accent | 56×40 (1,4:1), `hang`, slot `wall` | não |
| `bg-el-fogo` | bg | Elemento Fogo | forge of living flame in a stone hollow; palette: flame orange-red | 1200×648 (1,85:1), [PET-BOX] | **sim** (`fogo`) |
| `frame-el-fogo` | frame | Elemento Fogo | ring of licking flames; palette: flame orange-red | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`fogo`) |
| `furn-el-fogo` | furniture | Elemento Fogo | small eternal-flame brazier of carved stone; palette: flame orange-red | 56×56 (1:1), `ground`, slot `floor-left` | **sim** (`fogo`) |
| `bg-el-agua` | bg | Elemento Água | waterfall grotto with rippling light; palette: clear aqua-blue | 1200×648 (1,85:1), [PET-BOX] | **sim** (`agua`) |
| `frame-el-agua` | frame | Elemento Água | ring of flowing water drops; palette: clear aqua-blue | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`agua`) |
| `furn-el-agua` | furniture | Elemento Água | stone basin with a floating water orb; palette: clear aqua-blue | 48×52 (~1:1), `ground`, slot `floor-right` | **sim** (`agua`) |
| `bg-el-terra` | bg | Elemento Terra | canyon of layered stone and giant roots; palette: ochre and earthy brown | 1200×648 (1,85:1), [PET-BOX] | **sim** (`terra`) |
| `frame-el-terra` | frame | Elemento Terra | ring of rough stone and clay; palette: ochre and earthy brown | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`terra`) |
| `furn-el-terra` | furniture | Elemento Terra | stack of balanced rune stones; palette: ochre and earthy brown | 56×56 (1:1), `ground`, slot `floor-left` | **sim** (`terra`) |
| `bg-el-ar` | bg | Elemento Ar | peaks above the clouds with wind ribbons; palette: pale sky blue and white | 1200×648 (1,85:1), [PET-BOX] | **sim** (`ar`) |
| `frame-el-ar` | frame | Elemento Ar | ring of swirling wind ribbons and feathers; palette: pale sky blue and white | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`ar`) |
| `furn-el-ar` | furniture | Elemento Ar | small pinwheel of feathers on a stone post; palette: pale sky blue and white | 48×52 (~1:1), `ground`, slot `floor-right` | **sim** (`ar`) |
| `bg-el-eletricidade` | bg | Elemento Eletricidade | storm plateau with lightning between crystal spires; palette: vivid yellow and white-violet | 1200×648 (1,85:1), [PET-BOX] | **sim** (`eletricidade`) |
| `frame-el-eletricidade` | frame | Elemento Eletricidade | ring of crackling yellow arcs; palette: vivid yellow and white-violet | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`eletricidade`) |
| ✅ 15/11 `furn-el-eletricidade` | furniture | Elemento Eletricidade | crystal rod catching a tiny lightning bolt; palette: vivid yellow and white-violet | 56×56 (1:1), `ground`, slot `floor-left` | **sim** (`eletricidade`) |
| `bg-el-arcano` | bg | Elemento Arcano | floating library of runes and orbiting glyphs; palette: royal violet and gold | 1200×648 (1,85:1), [PET-BOX] | **sim** (`arcano`) |
| `frame-el-arcano` | frame | Elemento Arcano | ring of orbiting violet glyphs; palette: royal violet and gold | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`arcano`) |
| ✅ 15/11 `furn-el-arcano` | furniture | Elemento Arcano | floating open grimoire with violet runes; palette: royal violet and gold | 48×52 (~1:1), `ground`, slot `floor-right` | **sim** (`arcano`) |
| `bg-el-sombra` | bg | Elemento Sombra | moonless forest of black trees with drifting shadow wisps; palette: ink black and cold grey-blue | 1200×648 (1,85:1), [PET-BOX] | **sim** (`sombra`) |
| `frame-el-sombra` | frame | Elemento Sombra | ring of curling black smoke; palette: ink black and cold grey-blue | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`sombra`) |
| ✅ 15/11 `furn-el-sombra` | furniture | Elemento Sombra | dark mirror on a stand, faint wisps; palette: ink black and cold grey-blue | 56×56 (1:1), `ground`, slot `floor-left` | **sim** (`sombra`) |
| `bg-el-luz` | bg | Elemento Luz | sunlit marble sanctuary with shafts of golden light; palette: warm white-gold | 1200×648 (1,85:1), [PET-BOX] | **sim** (`luz`) |
| `frame-el-luz` | frame | Elemento Luz | ring of golden rays; palette: warm white-gold | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`luz`) |
| ✅ 15/11 `furn-el-luz` | furniture | Elemento Luz | small sun-orb on a marble pedestal; palette: warm white-gold | 48×52 (~1:1), `ground`, slot `floor-right` | **sim** (`luz`) |
| `bg-el-vileza` | bg | Elemento Vileza | poisoned marsh with thorny idols, no gore; palette: sickly green and dark magenta | 1200×648 (1,85:1), [PET-BOX] | **sim** (`vileza`) |
| `frame-el-vileza` | frame | Elemento Vileza | ring of barbed thorns dripping venom; palette: sickly green and dark magenta | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`vileza`) |
| ✅ 15/11 `furn-el-vileza` | furniture | Elemento Vileza | cracked goblet with bubbling green venom; palette: sickly green and dark magenta | 56×56 (1:1), `ground`, slot `floor-left` | **sim** (`vileza`) |
| `bg-el-morte` | bg | Elemento Morte | quiet ossuary garden with pale flowers among old stones, no gore; palette: bone white and pale teal | 1200×648 (1,85:1), [PET-BOX] | **sim** (`morte`) |
| `frame-el-morte` | frame | Elemento Morte | ring of bleached branches and pale moths; palette: bone white and pale teal | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`morte`) |
| ✅ 15/11 `furn-el-morte` | furniture | Elemento Morte | weathered gravestone with a pale flower; palette: bone white and pale teal | 48×52 (~1:1), `ground`, slot `floor-right` | **sim** (`morte`) |
| `bg-el-vida` | bg | Elemento Vida | sacred spring where a great tree blooms; palette: fresh spring green and rose | 1200×648 (1,85:1), [PET-BOX] | **sim** (`vida`) |
| `frame-el-vida` | frame | Elemento Vida | ring of budding leaves and small hearts of light; palette: fresh spring green and rose | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`vida`) |
| ✅ 15/11 `furn-el-vida` | furniture | Elemento Vida | sprouting seed in a glowing cradle of roots; palette: fresh spring green and rose | 56×56 (1:1), `ground`, slot `floor-left` | **sim** (`vida`) |
| `bg-el-vigor` | bg | Elemento Vigor | sunrise training ground on a mountain terrace; palette: crimson red and warm amber | 1200×648 (1,85:1), [PET-BOX] | **sim** (`vigor`) |
| `frame-el-vigor` | frame | Elemento Vigor | ring of braided red cords and amber beads; palette: crimson red and warm amber | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`vigor`) |
| ✅ 15/11 `furn-el-vigor` | furniture | Elemento Vigor | heavy stone training weight wrapped in red cord; palette: crimson red and warm amber | 48×52 (~1:1), `ground`, slot `floor-right` | **sim** (`vigor`) |
| `bg-el-marcial` | bg | Elemento Marcial | old dojo courtyard with weapon racks and fallen leaves; palette: steel grey and deep red | 1200×648 (1,85:1), [PET-BOX] | **sim** (`marcial`) |
| `frame-el-marcial` | frame | Elemento Marcial | ring of crossed blades and cord; palette: steel grey and deep red | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`marcial`) |
| ✅ 15/11 `furn-el-marcial` | furniture | Elemento Marcial | wooden training dummy with worn wraps; palette: steel grey and deep red | 56×56 (1:1), `ground`, slot `floor-left` | **sim** (`marcial`) |
| `bg-el-tempo` | bg | Elemento Tempo | desert of floating sand and frozen moments under twin moons; palette: sand gold and midnight blue | 1200×648 (1,85:1), [PET-BOX] | **sim** (`tempo`) |
| `frame-el-tempo` | frame | Elemento Tempo | ring of drifting sand and arcane sundial marks (no gears); palette: sand gold and midnight blue | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`tempo`) |
| ✅ 15/11 `furn-el-tempo` | furniture | Elemento Tempo | small sundial of stone with flowing sand; palette: sand gold and midnight blue | 48×52 (~1:1), `ground`, slot `floor-right` | **sim** (`tempo`) |
| `bg-el-som` | bg | Elemento Som | valley of giant resonating crystal pipes and visible sound waves; palette: coral pink and teal | 1200×648 (1,85:1), [PET-BOX] | **sim** (`som`) |
| `frame-el-som` | frame | Elemento Som | ring of concentric sound waves and notes; palette: coral pink and teal | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`som`) |
| ✅ 15/11 `furn-el-som` | furniture | Elemento Som | crystal tuning bell on a stand; palette: coral pink and teal | 56×56 (1:1), `ground`, slot `floor-left` | **sim** (`som`) |
| `bg-el-gravidade` | bg | Elemento Gravidade | field of levitating boulders bending around a dark sphere; palette: deep purple and graphite | 1200×648 (1,85:1), [PET-BOX] | **sim** (`gravidade`) |
| `frame-el-gravidade` | frame | Elemento Gravidade | ring of orbiting tiny stones; palette: deep purple and graphite | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`gravidade`) |
| ✅ 15/11 `furn-el-gravidade` | furniture | Elemento Gravidade | small floating boulder over a dark orb; palette: deep purple and graphite | 48×52 (~1:1), `ground`, slot `floor-right` | **sim** (`gravidade`) |
| `bg-el-espaco` | bg | Elemento Espaço | cosmic platform among nebulae and planets; palette: cosmic navy and nebula pink | 1200×648 (1,85:1), [PET-BOX] | **sim** (`espaco`) |
| `frame-el-espaco` | frame | Elemento Espaço | ring of stars and thin orbit lines; palette: cosmic navy and nebula pink | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`espaco`) |
| ✅ 15/11 `furn-el-espaco` | furniture | Elemento Espaço | miniature planet with a ring on a pedestal; palette: cosmic navy and nebula pink | 56×56 (1:1), `ground`, slot `floor-left` | **sim** (`espaco`) |
| `bg-el-fada` | bg | Elemento Fada | fairy circle of glowing mushrooms in a twilight glade; palette: lilac, pink and sparkle silver | 1200×648 (1,85:1), [PET-BOX] | **sim** (`fada`) |
| `frame-el-fada` | frame | Elemento Fada | ring of tiny wings, sparkles and flowers; palette: lilac, pink and sparkle silver | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`fada`) |
| ✅ 15/11 `furn-el-fada` | furniture | Elemento Fada | little mushroom house with glowing window; palette: lilac, pink and sparkle silver | 48×52 (~1:1), `ground`, slot `floor-right` | **sim** (`fada`) |
| `bg-el-industrial` | bg | Elemento Industrial | ancient mossy foundry of copper conduits and crystal, nature growing back, no Victorian steampunk; palette: copper, soot grey and warm furnace orange | 1200×648 (1,85:1), [PET-BOX] | **sim** (`industrial`) |
| `frame-el-industrial` | frame | Elemento Industrial | ring of aged copper plates with moss; palette: copper, soot grey and warm furnace orange | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`industrial`) |
| ✅ 15/11 `furn-el-industrial` | furniture | Elemento Industrial | old copper automaton head overgrown with moss; palette: copper, soot grey and warm furnace orange | 56×56 (1:1), `ground`, slot `floor-left` | **sim** (`industrial`) |
| `bg-el-planta` | bg | Elemento Planta | jungle canopy with giant leaves and shafts of green light; palette: leaf green and sap yellow | 1200×648 (1,85:1), [PET-BOX] | **sim** (`planta`) |
| `frame-el-planta` | frame | Elemento Planta | ring of broad leaves and vines; palette: leaf green and sap yellow | 192×192 (1:1), abertura central 96 px vazia, alfa real | **sim** (`planta`) |
| ✅ 15/11 `furn-el-planta` | furniture | Elemento Planta | calm carnivorous plant in a clay pot; palette: leaf green and sap yellow | 48×52 (~1:1), `ground`, slot `floor-right` | **sim** (`planta`) |

## Barra do Especial da Chuva de Almas (pedido do dono, 04/11/2026)

Slot opcional já ligado: `src/assets/soulmon/barrage/barra-especial.png` (resolvido por `import.meta.glob` em `assets/soulmon/barrage/index.ts`). Sem o arquivo, o botão Especial segue com a barra atual (gradiente CSS); com ele, a arte vira o fundo do botão por cima do preenchimento de carga.

| Alvo | Tamanho | Alfa | Prompt |
|---|---|---|---|
| `src/assets/soulmon/barrage/barra-especial.png` | 192×96 (2:1), uma peça só; interior da barra vazado (translúcido) para o preenchimento de carga aparecer por baixo | real (`gpt_image_2 --background transparent`, nunca chroma) | `Pixel-art horizontal special-charge bar frame for a mobile shoot-em-up, 2:1. A slim dark-turquoise capsule with a hollow translucent inside; an ornate soul crystal with a small flame at the right end, thin copper rim and copper pipes along the top and bottom edges, fine circuit traces in turquoise glow, a few tiny leaves curling from the corners, everything joined by cables. No gears, no text, no background, no drop shadow. Real transparent alpha. Dark turquoise tone matching the app Home.` |

Identidade: `docs/REGRA-IDENTIDADE-SOULMON.md` (turquesa escuro, cristal da alma com chama, cobre, circuito, folhinhas, sem engrenagem).

## Soulsmith (Vitra) — mapa de chakras (04/11/2026, dono)

A tela do Soulsmith virou um mapa no esquema da Hexsmith (`components/forge/VitraMap.tsx`). Ocupa a tela cheia, de borda a borda (sem fallback em SVG); a arte entra sozinha por glob.

| Arquivo-alvo (`src/assets/soulmon/vitra/`) | Formato | O que é |
|---|---|---|
| `vitra-mapa.png` | 852×1846 (proporção de celular, 852/1846), fundo OPACO (sem alfa), PNG indexado ≤ 400 KB | placa do mapa em TELA CHEIA: figura HUMANOIDE de vidro quente sendo soprado, ainda pastosa, no centro; PRETO no miolo, ganhando luz e cor para as bordas. Três anéis de chakra vazios na VERTICAL do eixo (medidos, 05/11): x 50%; y 29,25%, 41,5% e 53,5% da altura; diâmetro 18% da largura. Em telas de outra proporção a arte COBRE (corte centrado) e os chakras acompanham o recorte. Instalada (rodada v2, 05/11) |

Os ícones dos equipamentos já existem (`equipArt`); o chakra só os emoldura em CSS.

**Prompt completo (ChatGPT, anexar a arte da Home e `lote-forja-ferreiro.png` como referência):**
`Portrait phone-proportion full-bleed illustration, 852x1846 (9:19.5), opaque background, painterly pixel-friendly fantasy game art in the Soulmon style. A humanoid figure made of HOT MOLTEN GLASS being blown, still pasty and soft, standing centered, arms slightly out from the body and legs apart, a thin copper blowpipe leaving its mouth and going up out of frame. The figure is BLACK at its centre (heart and torso almost pure black) and gains light and colour toward its edges: deep teal glow, then amber and ember orange rims, with a few tiny cyan bubbles trapped in the glass. The background is a dark closed turquoise-teal (the same tone as the app Home), fading from black behind the figure to a faint warm ember rim at the corners. Soul crystals with a small flame inside float in small quantity around the figure. Always present but sparse: copper pipes and tubing, thin digital circuit traces glowing faintly, and small branches of tiny leaves, everything connected by cables as if the plant were integrated with the machine. Leave three empty chakra rings stacked on the vertical centre axis (x 50%; y 29.25%, 41.5%, 53.5% of the height; ring diameter 18% of the width) with no objects on them. No gears, no steampunk, no text, no letters, no watermark, no frame, no extra characters.`

**Checklist de identidade (`docs/REGRA-IDENTIDADE-SOULMON.md`, categoria "usar": mapa/hub) antes de instalar:** base turquesa escuro como a Home; cristais da alma com chama; canos de cobre, circuitos e folhinhas em pouca quantidade, tudo ligado por cabo; SEM engrenagem/steampunk; figura preta no centro e colorida nas bordas; três anéis na vertical, nas posições acima (50%; 29,25%, 41,5%, 53,5%). Sem esses elementos, REJEITAR e voltar ao gerador. Instalar: salvar como `vitra-mapa.png` e conferir os 3 chakras sobre os pontos livres (a tela usa o arquivo sozinha).

---

## Efeitos de combate por elemento (04/11/2026, REGISTRO §228)

Hoje o selo usa marcador provisório (forma + texto, loop emprestado de `fx-dot-loop-sheet`). Destino: `src/assets/soulmon/combate-v3/status/` (glifo 64×64, exibido a 22 px) e `fx/` (folha 3×2, 128 px por quadro, 384×256). Identidade obrigatória: `docs/REGRA-IDENTIDADE-SOULMON.md`. Prompts prontos: `D:\Soulmon\planos\efeitos-combate.md` §4.3. Transparência real, nunca chroma.

| Arquivo | O que mostra | Uso | Situação |
|---|---|---|---|
| `st-queimadura.png` | chama no medalhão de cristal | DoT de fogo | falta (provisório: `♨`) |
| `st-veneno.png` | gota tóxica | DoT de vileza | falta (provisório: `☣`) |
| `st-maldicao.png` | caveira sombria, refazer no molde | maldição | refeito pela regra v2 (10/11/2026), instalado |
| `st-velocidade.png` | botinha com asa | `spdBuff` de ar e lentidão | falta |
| `st-silencio.png` | nota musical riscada | silêncio | falta |
| `st-def-terra.png`, `st-def-agua.png` | escudo de pedra, escudo de água | defesa | falta (provisório: `st-escudo`) |
| `st-atk-fisico.png`, `st-atk-magico.png` | punho de pedra, orbe de água | ataque | falta (provisório: `st-buff-atk`) |
| `st-seta-sobe.png`, `st-seta-desce.png` | setas, camada animada em CSS | buff e debuff | falta |
| `fx-queimadura-loop-sheet.png` | chama que sobe e queima, toca a cada golpe de quem queima | queimadura | falta |
| `fx-veneno-loop-sheet.png` | gotas pingando | veneno | falta |
| `fx-maldicao-loop-sheet.png` | caveira e névoa, refazer | maldição | refeito pela regra v2 (10/11/2026), instalado (loop-1..6 + sheet) |
| `fx-silencio-loop-sheet.png` | anéis de som se desfazendo | silêncio | falta |
| `fx-regen-loop-sheet.png` | folhas e faíscas subindo | cura contínua | falta |
| `st-peso`, `st-retardo`, `st-ferrugem`, `st-distorcao` (.png) | glifos de lentidão de Gravidade, Tempo, Industrial, Espaço | §236 | `st-peso` e `st-ferrugem` refeitos e instalados (13/11, §361); `st-retardo` ok (§331); `st-distorcao` segue no molde medalhão antigo (falta versão nova) |
| `st-ofuscado`, `st-curto-circuito`, `st-atordoado`, `st-selado` (.png) | glifos de silêncio de Luz, Eletricidade, Marcial, Arcano | §236 | `st-selado` refeito e instalado (13/11, §361); os outros 3 seguem no molde medalhão antigo (falta versão nova) |
| `st-seiva`, `st-po-de-fada`, `st-folego` (.png) | glifos de cura contínua de Planta, Fada, Vigor | §236 | `st-seiva` refeito e instalado (13/11, §361); `st-po-de-fada` e `st-folego` seguem no molde medalhão antigo (falta versão nova) |
| `st-escudo-peso`, `st-blindagem`, `st-furia`, `st-postura`, `st-aceleracao`, `st-carga` (.png) | glifos de buff de família | §236 | falta (provisório: forma + texto) |

## 23. Pratos do Restaurante — 12 desenhos (pedido do dono, 06/11/2026)

**Status: INSTALADO em 09/11/2026 (§265), 128², alfa real.**

Hoje os 12 pratos (`DISHES` em `src/utils/restaurant.ts`) aparecem como **emoji** (`Dish.icon`). A tela (`RestauranteSheet`) já lê `src/utils/dishArt.ts`, que descobre sozinho os PNG em `src/assets/soulmon/pratos/prato-<dishId>.png`: o arquivo caiu na pasta com o nome certo, assume sem editar código; sem arquivo, segue o emoji. Cardápio e regra: `docs/RESTAURANTE.md`.

- **Destino:** `src/assets/soulmon/pratos/prato-<dishId>.png` (o `dishId` é o de `restaurant.ts`, sem acento).
- **Tamanho:** gerar 1024×1024 com **alfa real** (ChatGPT desktop, molde NPC/item; `gpt_image_2_5 --variant flare --background transparent` se falhar; nunca chroma verde), instalar em **128×128** (exibido a 52 px no celular; pixel art, `imageRendering: pixelated`).
- **Referência a anexar (obrigatória):** `src/assets/soulmon/items/food-salad.png` + `item-heart.png` (traço de item), e `src/assets/soulmon/npcs/npc-mercado-restaurante.png` (a Snapjaw). Sem referência o gerador inventa estilo.
- **Identidade (`docs/REGRA-IDENTIDADE-SOULMON.md`, revista em 09/11/2026):** prato é item, então no máximo UM motivo discreto (uma gema OU um fio de cobre), nunca cano + folha + cristal juntos; sem engrenagem/steampunk. Prato de Snapjaw puxa para o bosque (vinhas, folhas); prato do Caldo puxa para a panela de cobre e circuito.
- **Conferência (`arte-conferente`):** alfa real (sem xadrez), prato legível a 52 px, centrado, sem texto, sem moldura/botão, cristal com chama visível.

**Bloco de estilo (colar no início de cada prompt):**
```
Retro pixel art game item icon, 16-bit era, single dish centered, three-quarter top-down view, chunky visible pixels, flat colors with 3-step shading, clean dark outline. Palette: deep petrol turquoise base, aged copper accents, warm food colors only on the food itself. Soulmon identity: one small glowing soul-crystal with a flame inside, a few copper pipes or thin circuit traces, tiny leaf sprigs, everything connected by a thin cable, plant integrated with machine. No gears, no steampunk, no text, no frame, no border, no UI, no shadow plate. TRANSPARENT background with real alpha, square 1:1 composition, subject fills 80 percent of the canvas.
```

**Prompt de cada prato** = bloco de estilo + `The dish: <descrição>.`

| Arquivo | Prato (chef) | Descrição para o prompt |
|---|---|---|
| `prato-salada-viva.png` | Salada Viva (Snapjaw) | a shallow turquoise-glazed bowl of crisp living leaves and curled vine tendrils, a tiny teal crystal with a soft flame inside nestled among the greens |
| `prato-cha-de-orvalho.png` | Chá de Orvalho (Snapjaw) | a small round teapot-cup of dark teal ceramic with a dewdrop-shaped lid, a thin copper pipe curling off the spout, one glowing droplet crystal floating above the steam |
| `prato-tigela-do-bosque.png` | Tigela do Bosque (Snapjaw) | a deep wooden-and-teal bowl of steaming rice and a red apple slice, a green sprout growing from the rim, a crystal with flame glowing at the bottom of the bowl |
| `prato-espetinho-de-vinha.png` | Espetinho de Vinha (Snapjaw) | a skewer made of a twisted green vine threaded with seared meat chunks and leaves, a small turquoise crystal with flame as the top bead, a copper band at the handle |
| `prato-sopa-de-raiz.png` | Sopa de Raiz (Snapjaw) | a rounded dark-teal bowl of root stew with visible roots, rice and meat, a thin copper pipe along the rim, one crystal with flame floating above the steam |
| `prato-mordida-da-flor.png` | Mordida da Flor (Snapjaw) | a candy-and-fruit pastry shaped like a half-bitten blooming flower, petals in warm coral, leaf sprigs on the side, a tiny crystal with flame at the center of the bloom |
| `prato-pao-de-faisca.png` | Pão de Faísca (Caldo) | a round golden loaf with a scored top on a small teal board, faint circuit traces glowing on the crust, a bright cyan spark and a small crystal with flame resting beside it |
| `prato-ensopado-do-caldeirao.png` | Ensopado do Caldeirão (Caldo) | a small squat copper-rimmed cauldron of bubbling stew in dark teal, a coiled cable feeding it, a crystal with flame glowing under the surface, a leaf sprig on the lid |
| `prato-torta-de-mel-lunar.png` | Torta de Mel Lunar (Caldo) | a round pie with a lattice crust and golden honey glaze shaped like a crescent moon, one slice cut out, a pale crystal with flame glowing in the cut, a leaf sprig on top |
| `prato-caldo-de-brasa.png` | Caldo de Brasa (Caldo) | a ramen-style bowl of dark teal ceramic with glowing ember-orange broth, meat slices and rice, a copper chopstick rest with circuit etching, a crystal with flame beside the bowl |
| `prato-pizza-de-ferro.png` | Pizza Casca de Ferro (Caldo) | a round pizza with a thick dark metallic-teal crust studded with ore flecks, melted toppings, one slice lifted with a copper-wire cheese string, a small crystal with flame set in the center |
| `prato-pudim-de-nevoa.png` | Pudim de Névoa (Caldo) | a pale wobbling pudding with caramel drizzle on a teal plate, soft white mist curling around it like down feathers, a tiny crystal with flame inside the pudding glowing through |

**Depois de instalar:** `dishArt.ts` assume sozinho; rodar `restaurant.test.ts` e conferir a tela a 360 px.

## 24. Curados novos: Planta, Industrial e Fada (05/11/2026, `D:/Soulmon/planos/curados-novos.md`, emenda ao REGISTRO §232)

Código pronto (nº 262-267, `elementosLote4.data.ts`), **sem arte**. Ícone e FX entram sozinhos por glob (`elementos/el-<id>.png`, `fx-ataque/fx-<id>-{orb,slash,impact,cast,aura,aura-96,defended}.png`); enquanto não existem, ícone e FX caem nos do 1º componente (`elementIcon`, `fxElementId`). O sprite do Soulmon cai no rookie da criatura base do elemento dominante (regra de criatura dos lotes 1-3). Prompts prontos no plano; a outra frente gera em `E:/Soulmon-assets/curados-novos/` (`el-<id>.png`, `fx-<id>-folha.png`, recorte da folha em 7 peças). Transparência com alfa real, nunca chroma. Depois de instalar: `node scripts/element-visual.py`, `node scripts/fx-facing.mjs` e `tools/instalar-cenarios-elemento.py` regeneram as tabelas `elementVisual.data.ts`, `fxFacingTable.ts` e `combatArtElementoMedias.data.ts`.

| Id | Elemento | Soulmon | Ícone (96x96, 1:1) | FX (folha 3x2 → 7 peças) | Sprite rookie `novos-arquivo/combinados/` | Cenário `combate/elemento/<id>.png` | Formas `combinados-formas/` |
|---|---|---|---|---|---|---|---|
| `clareira` | Clareira Sagrada (planta, luz, vida) | Glaedryn | falta | falta | `262-clareira.png` feito | falta | falta (champion, ultimate, mega) |
| `alto_forno` | Alto-Forno (industrial, fogo, terra) | Furnarok | falta | falta | `263-alto_forno.png` feito | falta | falta |
| `bencao_feerica` | Bênção Feérica (fada, luz, vida) | Blessylle | falta | falta | `264-bencao_feerica.png` feito | falta | falta |
| `floresta_ancestral` | Floresta Ancestral (planta, terra, tempo, arcano) | Eldrowan | falta | falta | `265-floresta_ancestral.png` feito | falta | falta |
| `colosso_blindado` | Colosso Blindado (industrial, eletricidade, vigor, marcial) | Colossarm | falta | falta | `266-colosso_blindado.png` feito | falta | falta |
| `corte_feerica` | Corte Feérica (fada, arcano, luz, som) | Faecourt | falta | falta | `267-corte_feerica.png` feito | falta | falta |

Total pedido agora: 6 ícones + 6 folhas de FX. Fora deste pedido: 6 sprites rookie, 6 cenários e 18 formas dos novos, e formas e cenário dos 3 promovidos (Pestilência, Maldição, Cyber).

**Promovidos (nº 205-207):** entram no catálogo curado, com arte já existente. **Refazer ícone e FX deles: decisão do dono, aprovada (05/11/2026)** (reprovações em `manifesto.csv` e regra de identidade de 04/11); paletas de Cyber e Maldição precisam mudar. Pendente de geração. Correção do §18: o EL5 acima saiu como `205-pestilencia.png`, `206-maldicao.png`, `207-cyber.png` (não 193 a 195).

## 25. Cenas do Passeio — 8 panoramas horizontais (pedido do dono, 05/11/2026)

**Status: INSTALADO em 09/11/2026 (§265), 8 WebP 1774×887.**

**Contexto:** quando o jogador fez um Passeio, o resumo do dia abre uma CENA EM TELA CHEIA (`components/StrollScene.tsx`): o Soulmon dele no cenário da região visitada, um cartãozinho no topo com o que foi, "Espera… tem alguma coisa ali." → a câmera DESLIZA para o lado e mostra o Soulmon descoberto (um que ele nunca viu; entra no Drive) → OK → volta. Para deslizar, o cenário é um **PANORAMA horizontal**: o Soulmon do jogador na ESQUERDA, o descoberto na DIREITA, os dois pisando na mesma linha de chão. **Código pronto** (`utils/strollScene.ts`, `utils/strollDiscovery.ts`); **sem arte** — hoje a cena usa o postal da região espelhado lado a lado (piso, nunca quebra). Quando o arquivo cai com o nome-alvo, ele assume sozinho (glob).

| Arquivo-alvo (`src/assets/soulmon/passeio-cenas/`) | Região | Postal de reserva hoje | Estado |
|---|---|---|---|
| `cena-campina.webp` | Campina (casa) | `bg-campina` | instalada (§265) |
| `cena-floresta.webp` | Floresta | `bg-forest` | instalada (§265) |
| `cena-oceano.webp` | Oceano | `bg-ocean` | instalada (§265) |
| `cena-deserto.webp` | Deserto | `bg-desert` | instalada (§265) |
| `cena-picos.webp` | Picos | `bg-cloudsea` | instalada (§265) |
| `cena-pantano.webp` | Pântano | `bg-swamp` | instalada (§265) |
| `cena-cavernas.webp` | Cavernas | `bg-cavernas` | instalada (§265) |
| `cena-gelo.webp` | Gelo | `bg-snow` | instalada (§265) |

- **Formato:** HORIZONTAL, proporção **2:1** (largura ÷ altura = `SCENE_RATIO` em `utils/strollScene.ts`). Gerar a **1792×896** (ou o maior 2:1 que a ferramenta der); instalar em **WebP**, ≤ 400 KB cada (o orçamento de bytes olha o `dist/`). Pode ser `.png` (o glob aceita os dois); sem alfa (é fundo cheio).
- **Composição (o que a cena precisa, em % do panorama):** **linha de chão em 80% da altura** (`SCENE_GROUND_Y`) — os pés dos dois Soulmons caem ali; **espaço livre e plano** ao redor de **x = 25%** (jogador) e **x = 75%** (descoberto), ~30% de largura cada, sem rocha/árvore/objeto grande na frente deles; o **meio (45–55%)** é só passagem (pode ter o detalhe mais marcante da região). Céu/topo mais calmo: o cartãozinho de texto cobre os ~35% de cima à esquerda/direita na tela cheia. Sem texto, sem moldura, sem personagem.
- **Pano de fundo contínuo:** a arte é uma cena só (não duas metades coladas); as bordas esquerda e direita não precisam emendar.
- **Identidade (`docs/REGRA-IDENTIDADE-SOULMON.md`, categoria "usar": cenas do Passeio/mapa; só vale para esta fila de cenas, não para criatura/FX/item):** turquesa ESCURO fechado como tom dominante, **cristais da alma com chama dentro** (quase sempre o elemento principal da região, 1 ou 2 grandes), e — em pouca quantidade — canos de cobre, circuitos digitais e ramos de folhinhas, tudo ligado por cabo, planta integrada à máquina. **Cada região é um ecossistema diferente, o core fica.** Sem engrenagem/steampunk. "Arcano, natureza + magia" sozinho não basta no prompt.
- **Estilo (`docs/GUIA-CONSISTENCIA-2026-09-23.md`):** pixel art 16-bit nítido, sem pós-processo de pixelização (revogado), sombreado em 3 tons, contorno escuro limpo — o mesmo traço dos postais atuais (`src/assets/backgrounds/bg-*.png`); **anexar o postal da própria região como referência** para casar paleta e linguagem, pedindo "a wide panoramic continuation of this place".
- **Bloco de estilo (colar no início de cada prompt):**
```
Wide horizontal 2:1 panoramic game background, detailed crisp 16-bit pixel art, crisp pixel edges with no anti-aliased blur, 3-step shading, clean dark outline. Palette: deep petrol turquoise as the dominant tone. A flat open ground line sits at exactly 80% of the image height with clear empty walkable space around 25% and 75% of the width (no large objects there). One or two large glowing soul crystals with a flame inside as the focal landmark, a little copper piping, faint digital circuit traces and small leaf sprigs, everything connected by cables, plant integrated with machine. No characters, no text, no frame, no gears, no steampunk.
```
- **Prompt de cada região** = bloco de estilo + `The place: <descrição>.`

| Região | Descrição para o prompt |
|---|---|
| Campina | a low-grass open meadow under a wide sky, scattered wildflowers growing along copper cables, a soul crystal with flame half-grown from the soil in the middle distance, distant soft hills |
| Floresta | a dense dark forest clearing, huge trunks wrapped in cables with leaf sprigs, glowing turquoise crystals with flame among the roots, a copper pipe snaking between trees, hanging vines |
| Oceano | a calm shoreline at dusk, wet sand ground line, a crystal with flame rising from tide pools, copper pipes half-buried in the sand, soft turquoise waves and a far horizon |
| Deserto | wide dunes under a big pale sky, crystals with flame jutting from the sand, buried copper pipes and cables crossing the ground, sparse leaf sprigs on a single hardy plant |
| Picos | high rocky peaks above a sea of cloud, crystals with flame embedded in the cliff faces, copper cable bridges and pipes along the ledges, thin alpine leaf sprigs |
| Pântano | a misty swamp of dark water and roots, crystals with flame glowing in the mud, copper pipes bubbling softly, cables draped over twisted trees, floating leaf sprigs |
| Cavernas | a wide cave hall with a ceiling of crystals with flame, copper pipes along the walls, circuit traces glowing in the stone, small ferns near the floor |
| Gelo | a frozen plain of ice and snow, huge ice-blue crystals with flame inside, frosted copper pipes and cables, tiny hardy leaf sprigs poking through the snow |

- **Conferência (`arte-conferente`):** proporção 2:1 exata; chão em 80% (±2%) com espaço livre em 25% e 75%; sem alfa/xadrez assado; sem personagem nem texto; cristal com chama visível; turquesa escuro dominante; legível com o cartão de texto por cima.
- **Geração:** ChatGPT primeiro (Higgsfield `gpt_image_2` é a reserva), uma imagem por região. Se a ferramenta não entregar 2:1, gerar o mais largo possível e recortar o centro para 2:1 mantendo o chão em 80%; nunca esticar. A cena usa `cover`.
- **Revisão pelo método da squad de design (05/11/2026):** identidade, guia de 23/09, composição e legibilidade conferidas pela sessão do §242, sem despachar agentes de crítica. O prompt trocou "pixels grossos" pelo termo do guia. A crítica de cada peça gerada continua com `arte-conferente` e `design-critic`.
- **Depois de instalar:** nenhuma linha de código muda (o glob `passeio-cenas/cena-*` assume). Conferir a cena numa tela de 390×844 e num celular deitado, subir `CACHE_VERSION` em `public/sw.js` e rodar `strollScene.test.ts`.

## 26. Ícone da caixa de cartas na Home (pedido do dono, 06/11/2026, REGISTRO §246)

**Status:** a gerar. O app já está pronto e usa o glifo `chat_bubble` (sem arte) até o arquivo existir.

| Peça | Qtd | Destino | Formato | Referência a anexar |
|---|---|---|---|---|
| Ícone "carta" (caixa de cartas do Papus) | 1 | `src/assets/soulmon/icones-ui/carta-correio.png` | PNG RGBA, gerar em 1024x1024 e reduzir para **96x96** com *nearest* (o mesmo tamanho de `quest.png` / `quest-exclamacao.png`, os vizinhos do canto; exibido a 32 CSS px), fundo transparente | `icones-ui/mapa.png`, `icones-ui/quest-exclamacao.png` (linha, contorno e escala) |

**Como liga:** `src/assets/soulmon/icones-ui/carta.ts` lê `./carta-correio.{png,webp}` por glob; soltar o arquivo na pasta basta (nenhuma linha de código muda). A bolinha vermelha de "carta nova" é desenhada pelo código, NUNCA na arte.

Prompt (EN): "Create a single pixel-art game UI icon: a small sealed letter, an envelope seen from the front, slightly tilted, with the flap closed. Warm cream envelope body with a thin copper edge trim, and a round wax seal at the flap point shaped as a tiny teal soul crystal with a small flame inside. One short thin cyan circuit trace runs along the flap line and ends at the seal, and one tiny two-leaf sprig is tucked at a corner, joined to the seal by a hair-thin cable. Very simple readable silhouette that still reads clearly when shown at 32 pixels. 16-bit pixel art, crisp hard pixel edges with no anti-aliased blur, 3-step shading per material, clean dark deep-teal 1px outline, same line weight and scale as a handheld creature-collector UI icon set. Soulmon identity: dark deep-teal petrol base tone of the Home, soul crystal with a flame inside, a little copper, circuit line and leaf sprig, all joined by cable, calm look, NOT steampunk, no gears. Centered, about 80% of the square canvas. TRANSPARENT background with real alpha (no drawn checkerboard, no shadow, no glow halo). No text, letters, numbers or red dot."

- **Revisão pelo método da squad de design (06/11/2026):** conferido contra `docs/REGRA-IDENTIDADE-SOULMON.md` (turquesa escuro, cristal com chama, cobre, circuito, folhinha, tudo por cabo, sem engrenagem), contra o guia de 23/09 (pixel art nítida, 3 tons) e contra o ícone vizinho: silhueta única e simples para sobreviver a 32 px, sem ponto vermelho na arte (o selo de "nova" é código), mesma escala e contorno de `quest-exclamacao.png`. Sem texto na arte. A crítica da peça gerada continua com `arte-conferente` e `design-critic`.
- **Geração:** ChatGPT primeiro (Higgsfield `gpt_image_2 --background transparent` é a reserva); alfa REAL, nunca chroma nem xadrez assado. Conferir com Pillow (`python -I`), prévia em #08191A (nunca magenta/verde), e olhar a 32 px sobre a cena da Home antes de instalar.
- **Depois de instalar:** subir `CACHE_VERSION` em `public/sw.js` e rodar `src/assets/assets.contract.test.ts` e `src/components/nav/nav.render.test.tsx`.

## 27. Jornada do foco: cenários, baús e chaves (pedido do dono, 08/11/2026, REGISTRO §247)

> **Gate 08/11:** revisão formal em `docs/reviews/2026-11-08-arte-jornada.md`: 18 ajustar, 3 reprovar. Correções aplicadas nos prompts v2 (`D:/Soulmon/planos/focus-jornada.md` §6.5), que também incluem o baú abrindo, o brilho e a cena de chegada. Estilo: arte pintada (decisão do dono, 08/11). A geração aguarda o limite do ChatGPT.

> **Não gerar antes da revisão formal da squad de design** (`.claude/skills/squad-design/`). Os prompts completos, com o prefixo de identidade, a regra de emenda vertical e o prefixo de objeto, estão em `D:/Soulmon/planos/focus-jornada.md` §6.3 e §6.4. Hoje o jogo usa arte provisória em SVG (`src/components/play/JourneyScreen.tsx`); trocar não muda regra.

| # | Asset | Formato | Qtd | Destino | Estado |
|---|---|---|---|---|---|
| 27.1 | Bloco de cenário vertical (Floresta, Costa, Caverna, Jardim, Oficina, Observatório) | 1024×2048, opaco, emenda de 128 px em cima e embaixo | 6 | `src/assets/soulmon/jornada/bloco-<cena>.webp` | falta |
| 27.2 | Baú comum + baú aberto (estado e 4 quadros de abertura) | 256×256, alfa real (`gpt_image_2 --background transparent`) | 2 | `src/assets/soulmon/jornada/` | falta |
| 27.3 | Baú especial por chave (Bancada, Relâmpago, Quadrantes, Brejo, Elo, Pena) | 256×256, alfa real | 6 | idem | falta |
| 27.4 | Chave por tipo | 128×128, alfa real | 6 | idem | falta |
| 27.5 | Cena de chegada do fim do foco | 1024×1024 | 1 | idem | falta |
| 27.6 | Miniaturas de cenário | recorte dos blocos 27.1 | 6 | idem | sem geração |

Antes de gerar 27.3 e 27.4: definir os tokens `--sm2-key-*` com contraste AA nos dois temas (hoje são cores provisórias no componente).
- **Lâmina própria para o ranged de CORTE** (combate): hoje o corte à distância reaproveita o `slash` do melee, escalado (nasce a 0,2× e cresce até o tamanho do corte). Se o dono quiser, gerar uma lâmina de projétil dedicada por elemento (mesma identidade Soulmon).

## 28. Cenários próprios dos elementos compostos da masmorra (pedido do dono, 08/11/2026, REGISTRO §249)

A masmorra agora é temática: cada elemento ocupa 2 camadas (base → 2 → 3 → 4 componentes, depois volta ao começo) e o cenário da camada é o do elemento (`combatSceneBg`). Os **20 elementos base** têm cenário próprio (`combate/bg-<id>.png`). **Instalado em 10/11/2026:** os 20 `bg-<id>.png` foram substituídos pelos cenários aprovados pelo dono em `E:/Soulmon-assets/masmorra-cenarios-v2/<id>.png` (450×800, `tools/instalar-cenarios-masmorra-base.py`; registro.jsonl `M-<id>` = `uso:em-uso`); **Compostos instalados em 11/11/2026:** 151 cenários da mesma rodada (ChatGPT, 450×800 WebP q82, ~7,4 MB, `tools/instalar-cenarios-masmorra-compostos.py` → `combate/elemento/<id>.webp` + `combatArtElementoMedias2.data.ts`). Dos **249 compostos**, **244 têm** arte própria (93 antigos `.png` + 151 novos `.webp`) e **5 NÃO têm**: esses mostram, até a arte existir, o cenário do elemento base dominante (nada fica sem cenário). Nenhuma arte foi gerada neste PR. Fila (360×640, 9:16, câmera baixa GBA, sem plataforma, identidade Soulmon — cristais turquesa de chama de alma, circuito/fiação, plantas; ver `docs/PROMPTS-CENARIOS-COMBATE-2026-10-29.md`), destino `combate/elemento/<id>.png` (o redutor é `tools/instalar-cenarios-elemento.py`):

- **Sem cenário próprio (5 ids; 11/11/2026):** floresta_ancestral, corte_feerica, pestilencia, maldicao, cyber (trios promovidos/lote 4; ainda no cenário do base dominante). Os outros 151 compostos foram INSTALADOS em 11/11/2026 (abaixo).

## 29. Embaha (Chama Azul): rookie de verdade ainda pendente (bug do dono, 09/11/2026, REGISTRO §255 e §258)

**Feito (09/11/2026, §258):** o PNG marrom de `combinados/009-chama_azul.png` foi SUBSTITUÍDO pela forma Champion azul de `paralelos/parchamaazul-champion.png` (256², alfa real). Chama Azul nunca mais mostra o urso de Vigor; o teste `dungeonElementos.arte.test.ts` guarda o hash do PNG antigo.
**Feito (09/11/2026, REGISTRO §269):** rookie de verdade instalado em `009-chama_azul.png` e os 6 rookies do lote 4 (`262` a `267`) instalados; dívida do `dungeonElementos.arte.test.ts` zerada.
~~**Falta:** um **rookie** de verdade para a Embaha (fogo+morte), mesma identidade Soulmon e chama azul (turquesa escuro/azulada), tamanho de rookie (menor e mais simples que o Champion), 256×256, alfa real (`gpt_image_2 --background transparent`), destino `src/assets/soulmon/novos-arquivo/combinados/009-chama_azul.png` (hoje esse slot usa a arte do Champion como quebra-galho: no rookie ela aparece "grande demais" para o estágio). Mesma dívida, sem urgência: 6 elementos do lote 4 sem PNG próprio (`clareira`, `floresta_ancestral`, `alto_forno`, `colosso_blindado`, `bencao_feerica`, `corte_feerica`) mostram o rookie do base (lista em `dungeonElementos.arte.test.ts`).~~

## 30. Formas paralelas de Champion/Ultimate (09/11/2026, §258)

**Feito:** 10 sprites 256² (5 elementos × Champion/Ultimate, derivados do lagarto-dragão de fogo) em `src/assets/soulmon/novos-arquivo/paralelos/`: `agua` (Aquarisk/Marevorn), `industrial` (Rivetisk/Ferrovorn), `chama_azul` (Cyanolisk/Azurvorn), `brinquedo` (Clockolisk/Springvorn), `raiz_profunda` (Rootolisk/Rhizovorn). Matrizes de ~905–970 px ficam em `E:/Soulmon-assets/site-formas/`.
**Falta (opcional):** Mega dessas linhas; um Rookie próprio de `chama_azul`, `brinquedo` e `raiz_profunda` não é necessário (`brinquedo`/`raiz_profunda` já têm rookie combinado próprio; `chama_azul` está no §29).

## Instalado em 09/11/2026 (REGISTRO §264)
- Efeitos de combate por elemento (§228/§236): os 29 `st-*` e os 5 `fx-*-loop-sheet` da tabela acima estão instalados (a coluna "Situação" dessas linhas vale como **feito**). `st-seta-sobe/desce` e `stat-*` ficam na pasta sem ponto de chamada (camada CSS).
- Curados novos: `el-<id>` e FX de ataque de clareira, alto_forno, bencao_feerica, floresta_ancestral, colosso_blindado, corte_feerica (novos) e pestilencia, maldicao, cyber (trocados) instalados.

## Poções e chips de essência por elemento base (09/11/2026) — ✅ instalado
Pintados (padrão 23/09), alfa real, 256² em `E:/Soulmon-assets/pocoes-chips/{pocoes,chips}/`; instalados em 128². `items/pocao-<id>.png` (20) → Mochila/Cambista (`itemArt.ts`), oferta da Vesca, Laboratório; `hex/chip-<id>.png` (20) → Portas de elemento da Hexsmith. **Compostos curados (18/11/2026): ✅ instalado** — as 59 poções (`items/pocao-<id>.png`) e os 59 chips (`hex/chip-<id>.png`) dos curados (REGISTRO: `CURATED_ELEMENT_IDS` menos `neutro`), pintados no ChatGPT em folhas 5×4 (alfa real, 1ª imagem de cada conversa, ref = folhas das 20 bases), fatiadas por projeção, 256² origem em `E:/Soulmon-assets/pocoes-chips/{pocoes,chips}/` e 128² instalados; fonte, prompts e registro (`registro.jsonl` + `.meta.json`) em `E:/Soulmon-assets/elementos-faltantes/`. Decisão de identidade: mantida só a chama turquesa (rolha/canto) como UM motivo; saíram a folha e as vinhas de cobre das 20 bases. Sobra: poções/chips dos 190 derivados não curados (seguem com o ícone do elemento).

## 31. Ticket dos minijogos do Salão (pedido do dono, 09/11/2026, REGISTRO §270) — ✅ feito (arte PROVISÓRIA)

**Instalado em 09/11/2026:** ticket turquesa com cogumelo vermelho (inspirado no prédio dos minijogos; ChatGPT, UI, **aprovado provisório pelo dono em 09/11/2026**, troca o ticket amarelo com controle do #700, que fica arquivado). Original 1586×992 em `E:/Soulmon-assets/gerar-chatgpt/ui-2026-11-09/ticket-inspirado-predio-cogumelo.png` (+ `.meta.json`). O bruto veio RGB com fundo preto; a operacional corrigiu na origem (RGBA, alfa por preenchimento de borda; bruto em `...-bruto-preto.png`). No jogo `src/assets/soulmon/hud/ticket-minigame.png` (512×308, alfa, legível a 28 px). **Dívida:** o alfa é recorte, não geração transparente: regerar com fundo transparente de verdade (ChatGPT) quando a arte deixar de ser provisória. Usado por `components/play/TicketFan.tsx`.

## 32. Molduras do widget V-Pet por elemento (20 casos, pedido do dono, 09/11/2026)

**Situação (corrigida em 18/11/2026): ✅ as 20 artes já estão instaladas em `drawable-nodpi/` (PR #780, versionCode 31); falta só ativar os SKUs `moldura_*` no Play com o APK novo (dono).** Texto antigo: falta toda a arte (0 de 20). A lógica está pronta e testada ponta a ponta: posse por evolução (`grantFrameOnEvolution`) ou compra (`moldura_<elemento>`, `_billing.js`) → `vpetFrame` em `SoulmonWidget.updateWidgetData` → pref `vpet_frame` → `WidgetRenderer.vpetCasingRes` procura o drawable `moldura_vpet_<elemento>` e, ausente, cai no casco padrão `vpet_moldura.png` (`WidgetVpet.pickCasing`). Hoje só existe o casco padrão, então a moldura comprada/liberada **não muda nada** na borda do widget. O `CHECKLIST-DONO.md` já manda deixar os SKUs `moldura_*` INATIVOS no Play Console até a arte entrar no APK.

- **Arquivos (20):** `android/app/src/main/res/drawable-nodpi/moldura_vpet_<id>.png`, com `<id>` em: fogo, agua, terra, ar, eletricidade, arcano, sombra, luz, vileza, morte, vida, vigor, marcial, tempo, som, gravidade, espaco, fada, industrial, planta.
- **Spec:** 576×384, alfa real (ChatGPT/`gpt_image_2` com fundo transparente, nunca chroma, nunca Higgsfield), **a MESMA abertura do visor LCD de `vpet_moldura.png`** (o sprite é desenhado por baixo/dentro dela; usar o casco padrão como referência anexa e pedir reprodução fiel da forma, trocando só material, cor e ornamento da borda ao tema do elemento). Pintado no padrão de 23/09. Identidade Soulmon só como acento discreto na borda (UI: pode ter um motivo, não entupir); sem engrenagem.
- **Ordem sugerida:** primeiro um piloto (fogo) para o dono aprovar a linguagem, depois os 19 em lote; os 8 elementos mais comuns primeiro (fogo, agua, terra, ar, vida, luz, sombra, eletricidade).
- **Prompt-base:** `Recreate this exact pixel-art handheld virtual-pet casing at 576x384, keeping the screen opening (the empty rectangular LCD window) pixel-for-pixel identical, but restyle only the shell material, colour and border ornaments for the element <ELEMENTO>: <motivo do elemento>. Real transparent background, no text, no gears.`
- **Instalação:** copiar para `drawable-nodpi`, rodar a régua do widget (`widgetFrames.test.ts`), gerar APK novo e só então ativar os SKUs no Play Console. Tags no registro: `tipo:ui`, `origem:chatgpt`, `uso:widget-moldura`, `peca:moldura_vpet_<id>`.

## Feira de verdade (10/11/2026): vendedores
Nenhuma arte nova: todos reusam NPCs existentes. A `vitra` (#381) é a Vitra, a Soulsmith (`npc-industrial-espirito-forno-vidraceiro.png`). Pendente: nomes finais dos vendedores (hoje genéricos em `feiraLoja.ts`, exceto a Vitra).

## 33. Cards do menu da Home: Home e Widget (pedido do dono, 11/11/2026) — INSTALADOS (2 de 2, 11/11/2026)

> **Instalado:** `src/assets/soulmon/perfil-cards/card-home.webp` e `card-widget.webp` (400×304, WebP q88, ~20 KB cada; fonte `E:/Soulmon-assets/perfil-cards/`). O `card-widget` saiu como moldura decorativa com centro vazio (cristais/cobre/folhas nos cantos); usado assim.

O código já tem o SLOT (`components/perfil/PerfilCardTile.tsx`): basta soltar o arquivo em `src/assets/soulmon/perfil-cards/` (`card-home.webp|png`, `card-widget.webp|png`); sem ele o card mostra o visual atual (sprite / prévia da moldura). Uso: fundo do palco do card, que fica ~100x76 px na tela, atrás do sprite ou da moldura do widget. UI: identidade Soulmon liberada (turquesa escuro, cristal com chama, cobre); sem engrenagem. Alfa real, nunca chroma, nunca Higgsfield (ChatGPT). Tags: `tipo:ui`, `origem:chatgpt`, `uso:card-perfil`.

- **card-home** — 400x304 (proporção 100:76), fundo opaco. Prompt: `Painted 16-bit style card background, wide landscape 100:76. The cosy interior of a small turquoise-teal room seen straight on: a soft glowing dark-teal crystal with a small flame on a shelf, a copper pipe along the wall, a few small leaves and a cable running to a window, warm lamp light in the centre-bottom. Calm, uncluttered, mostly dark teal values with one warm glow. The centre must stay empty so a creature sprite can stand on it. No characters, no creatures, no text, no gears, no border.`
- **card-widget** — 400x304 (proporção 100:76), fundo opaco. Prompt: `Painted 16-bit style card background, wide landscape 100:76. A dark teal tech-workshop bench top-down-ish: soft turquoise crystal glow, aged copper traces and thin circuit lines like cables running to the edges, tiny leaves, a faint rectangular glow in the middle as if a small handheld screen were resting there. Calm, uncluttered, dark teal and copper. The centre must stay quiet so a handheld frame image can sit on it. No characters, no creatures, no text, no gears, no border.`

## Beta12 (frente A, widgets)

- **Prévia do widget Companheiro** (`android/app/src/main/res/drawable-nodpi/widget_preview_companion.png`, hoje o `soulmon_widget_companion_info.xml` reusa `widget_preview_vpet` como placeholder): captura do widget 2x2 com a criatura grande em pé na frente da moldura. Sem rosto de pessoa; criatura: o que a regra de categoria mandar (sprite do jogador/inicial). Gerar pelo ChatGPT, nunca Higgsfield. Tags: `tipo:ui`, `origem:chatgpt`, `uso:widget-preview`.
## Coroas da Hexsmith por família (pedido do dono, 13/11/2026, REGISTRO §323) — FEITO (7 de 7, instaladas em 13/11/2026, §359)

**O que é:** um MODELO de coroa por família de especial (silhueta e material diferentes, não troca de cor), e a coroa sugere o efeito do especial. Hoje todas as famílias usam a coroa única `src/assets/soulmon/hex/slot-coroa.png` (96×96, RGBA, ouro com gemas turquesa e lascas flutuando).
**Slot já ligado:** `resolveHexCrownArt` em `src/assets/soulmon/hex/index.ts` (glob `coroa-*.png`). Basta soltar `src/assets/soulmon/hex/coroa-<familia>.png` (ids de `SPECIAL_FAMILIES`); sem o arquivo, cai na `slot-coroa.png`. Nenhum código muda.
**Spec comum:** pixel art no estilo da `slot-coroa.png` (anexar como referência de estilo em TODA conversa), vista 3/4 de frente um pouco de cima, mesma escala (a coroa ocupa ~85% do quadro), contorno escuro, luz de cima à esquerda, sem box/placa/fundo, **alfa real** (pedido no 1º prompt de cada conversa; ChatGPT só garante alfa na 1ª imagem — se a 2ª/3ª vier sem alfa, regerar essa coroa numa conversa NOVA, nunca chroma nem magenta). Final 96×96 (gerar 1024², recortar a bounding box, reescala *nearest*). Identidade (regra de ícone de item): no máximo UM motivo discreto (uma gema turquesa OU um detalhe de cobre); nunca engrenagem, nunca muitas folhas. Sem nome de personagem/franquia no prompt.
**Conversas (máx. 3 imagens cada):** C1 = direct, atkBuff, spdBuff · C2 = heal, shield, defDebuff · C3 = dot.
**Registro:** `registro.jsonl` + `meta.json` por imagem; tags `tipo:item`, `uso:hexsmith-coroa`, `familia:<id>`, `origem:chatgpt`.

| Arquivo | Família (EN / PT) | Conceito (silhueta · material · dica do efeito) | Motivo Soulmon |
|---|---|---|---|
| `coroa-direct.png` | Direct strike / Golpe direto | coroa de guerra enxuta, pontas retas como lâminas, a do meio mais alta em ponta de lança · aço polido com filete dourado · faísca de impacto na ponta central | 1 gema turquesa na testa |
| `coroa-dot.png` | Lingering damage / Dano contínuo | coroa de ferro negro cheia de espinhos tortos e farpas de alturas desiguais, ameaçadora, de rei-espectro · ferro forjado enferrujado · fios de veneno roxo-esverdeado escorrendo devagar das farpas e brasa fraca nas rachaduras | nenhum (o tema não comporta) |
| `coroa-heal.png` | Healing / Cura | coroa macia e acolchoada, pontas arredondadas e fofas como almofada, costuras de estofado, pompons nas pontas · tecido creme e verde-menta · brilho verde suave e um pontinho de luz em forma de coração bordado | 1 botão-gema turquesa redondo |
| `coroa-shield.png` | Shield / Escudo | coroa-muralha: ameias quadradas grossas como torre de castelo, faixa baixa e larga · placas de cobre e bronze rebitadas · pequeno brasão de escudo na frente e um arco hexagonal translúcido de barreira por cima | o cobre das placas |
| `coroa-atkBuff.png` | Attack boost / Reforço de ataque | coroa em chamas para cima, pontas curvas como labaredas subindo · ouro avermelhado · rubi em forma de seta para cima no centro e fagulhas subindo | nenhum |
| `coroa-defDebuff.png` | Armor break / Quebra de defesa | coroa pesada RACHADA de alto a baixo, uma ponta quebrada, lascas soltando · pedra-aço cinza · a rachadura brilha e as lascas caem para baixo | 1 gema turquesa rachada |
| `coroa-spdBuff.png` | Speed boost / Reforço de velocidade | diadema leve e aerodinâmico com asas de pena-lâmina varridas para trás, sem pontas altas · prata e azul-céu · linhas de vento e rastro de movimento atrás | 1 gema turquesa pequena |

**Prompt-base (colar no início de cada prompt):** `Pixel-art game item icon, in exactly the same pixel-art style, scale, outline weight, palette depth and 3/4 front view slightly from above as the attached crown icon (use it only as the STYLE reference, not as the design). Chunky crisp pixels, dark 1-2 pixel outline, soft light from the top left, the crown centered and filling about 85% of the frame, no text, no letters, no box, no frame, no panel, no ground shadow, no gears. Transparent background with real alpha (PNG with a true alpha channel, not a checkerboard, not a solid colour). Square 1:1.`

**Prompts por coroa (cada um = prompt-base + este trecho):**
- **direct (C1, 1ª):** `A lean war crown with straight blade-like points; the central point is taller and shaped like a spear tip, with a small white-yellow impact spark at its tip. Polished steel with a thin gold trim. One small turquoise gem on the front band, nothing else in turquoise. No copper pipes, no circuit lines, no leaves.`
- **atkBuff (C1, 2ª):** `A crown whose points curve upward like rising flames, reddish gold metal, a ruby cut in the shape of an upward arrow in the centre of the band, a few small embers floating upward above it. No turquoise, no copper pipes, no circuit lines, no leaves.`
- **spdBuff (C1, 3ª):** `A light, sleek, aerodynamic circlet with no tall points: two wings made of blade-like feathers swept backward from the sides, silver and sky blue, three thin wind streak lines trailing behind it to show speed. One small turquoise gem on the front. No copper pipes, no circuit lines, no leaves.`
- **heal (C2, 1ª):** `A soft, padded, cushioned crown: plush quilted fabric band with visible upholstery stitches, rounded puffy points like little pillows, each topped with a small pompom, cream and mint green fabric, a gentle soft green glow and a tiny embroidered heart of light on the front. One round turquoise gem button in the centre. No metal spikes, no copper pipes, no circuit lines, no leaves.`
- **shield (C2, 2ª):** `A crown shaped like a fortress wall: a low, wide band with thick square battlements like a castle tower, made of riveted copper and bronze plates, a small heater-shield crest on the front, and a faint translucent hexagonal barrier arc floating just above it. No turquoise, no circuit lines, no leaves, no gears.`
- **defDebuff (C2, 3ª):** `A heavy grey stone-and-steel crown cracked from top to bottom, one point snapped off, small shards breaking away and falling downward, the crack glowing faintly. One small turquoise gem on the front, split in two by the crack. No copper pipes, no circuit lines, no leaves.`
- **dot (C3, 1ª):** `A menacing dark wrought-iron crown covered in many crooked thorns, barbs and jagged spikes of uneven heights, like the crown of a sinister wraith king, rusted black iron with faint dull-red embers in the cracks, thin wisps of violet-green poison slowly dripping from the barbs. No turquoise, no copper pipes, no circuit lines, no leaves, no skulls.`

**Instalação:** salvar em `E:/Soulmon-assets/hexsmith-coroas/` (original 1024²), conferir alfa real (`getextrema` do canal A com 0) e hash diferente entre as 3 da conversa, recortar e reduzir para 96×96 *nearest*, copiar para `src/assets/soulmon/hex/coroa-<familia>.png` e rodar `npx vitest run src/components/hex`.

## Arena: Ultimate de 2 componentes (REGISTRO §403, 15/11/2026)

Para o Ultimate da Arena chegar perto de 55% em elemento de 2 componentes falta sprite Ultimate de 2 componentes para os elementos de run: agua, ar, arcano, eletricidade, espaco, gravidade, luz, marcial, som, sombra, tempo, vida, vigor, vileza (14 de 20; fogo, morte, fada, industrial, planta e terra já têm 1). Mínimo: 1 por elemento, como `kind: 'forma'`/`'paralelo'` no roster; o sorteio já os usa sozinho quando entrarem.

**Entregue em 15/11/2026 (REGISTRO §405):** os 14 sprites (um por elemento de run, par escolhido: agua=gelo, ar=tempestade, eletricidade=plasma, arcano=cristal, espaco=constelacao, gravidade=magnetar, luz=aurora, marcial=forja, som=trovao, sombra=crepusculo, tempo=cronomancia, vida=fenix, vigor=maestria, vileza=heresia) estão em `src/assets/soulmon/novos-arquivo/paralelos/par<par>-ultimate.png` e no roster como só-Ultimate (`utils/enemyRosterUltimates.ts`). Nomes EN de `nomes-propostos.md` aprovados pelo dono em 15/11/2026 (Rimeveil, Galemantle, Ionwyrm, Prismoth, Astracoil, Orbitrix, Auraveil, Anvilhorn, Resonyx, Vesperwing, Chronomane, Emberbloom, Acornarch, Heretorn); sem campo PT na tabela.

## Honra: arte própria no lugar dos emojis (pedido do dono, 16/11/2026)

Prioridade **baixa**. Os enfeites da Honra (`honraDecor`) mantêm por enquanto os emojis ⚒️ e 🔮; 🪓 e 🪄 não renderizam em Androids antigos (teste `emojiSuportado`), por isso não foram usados.

- [ ] Gerar arte própria da Honra (machado) para substituir o emoji ⚒️ em `honraDecor`.
- [ ] Gerar arte própria da Honra (cajado) para substituir o emoji 🔮 em `honraDecor`.

- [ ] Versão APAGADA (autoral, ChatGPT, reprodução fiel) de lamp, lantern, campfire, lanterna de pétalas, altar de magma, flor de brasa; hoje o apagado é filtro CSS (§480). Fogueira: feito em §481 (sem fogo + fogo pixelfx). Cogumelos: arte atual = aceso; gerar versão apagada.
- [ ] Quadros de animação da Ampulheta (areia caindo, grãos turquesa).

## Linha Lightning: Transcendent (e talvez Apotheosis) novos (12/11/2026)
O dono reprovou a linha `eletricidade-*` como exemplo: o meio da linha é uma cobra que não combina com o resto.
- Gerar novo `eletricidade-ultimate.png` (Transcendent) e, se ainda destoar, novo `eletricidade-mega.png` (Apotheosis), coerentes com o `rookie`, o `champion` e o `ultra`.
- Pipeline: sprites só pela API (Higgsfield alpha), nunca pelo ChatGPT. Passar antes pela squad de design. Sem cristal, cano ou folha da marca: o elemento manda.
- Depois de aprovado: rodar `E:\Soulmon-marketing\instagram-posts\_make_posts_2.py` de novo (post `12-evolution-electric`, 22/11).

## 34. Curados novos: lote 5, Fantasma, Morto-Vivo, Sangue e Fúria (23/11/2026, P5, REGISTRO §500)

Código pronto (nº 268-271, `elementosLote5.data.ts`). **FEITOS (dono aprovou em 23/11/2026): os 4 sprites rookie e as 8 formas champion/ultimate, com os 8 nomes (REGISTRO §510).** Falta só ícone, FX, poção/chip e cenário (P6). Para o que ainda falta, hoje: ícone = o do 1º componente, sprite = rookie da criatura base do dominante, FX e cenário caem no dominante. Entram sozinhos por glob (`elementos/el-<id>.png`, `fx-ataque/fx-<id>-{orb,slash,impact,cast,aura,aura-96,defended}.png`, `novos-arquivo/combinados/<nº>-<id>.png`). Nomes aprovados: Spectrel→Spectrane→Spectrarch; Revenox→Revenoxar→Revenolord; Hemolisk→Hemocarax→Hemocolossa; Furiosk→Furiozar→Furiotitan. Regra de identidade: para estes 4 NÃO usar cristal turquesa, cano de cobre, circuito nem folha de identidade; o ELEMENTO manda. Sem engrenagem.

| Id | Elemento | Soulmon (provisório) | Ícone (96x96, 1:1) | FX (folha 3x2 → 7 peças) | Sprite rookie `novos-arquivo/combinados/` | Poção e chip de essência | Cenário `combate/elemento/<id>.png` | Formas `combinados-formas/` |
|---|---|---|---|---|---|---|---|---|
| `fantasma` | Fantasma/Ghost (morte, vida, tempo) | Spectrel | falta | falta | `268-fantasma.png` FEITO | falta | falta | FEITO (champion, ultimate) |
| `morto_vivo` | Morto-Vivo/Undead (morte, vida, vileza) | Revenox | falta | falta | `269-morto_vivo.png` FEITO | falta | falta | FEITO (champion, ultimate) |
| `sangue` | Sangue/Blood (vida, vileza, água) | Hemolisk | falta | falta | `270-sangue.png` FEITO | falta | falta | FEITO (champion, ultimate) |
| `furia` | Fúria/Fury (fogo, vigor, vileza) | Furiosk | falta | falta | `271-furia.png` FEITO | falta | falta | FEITO (champion, ultimate) |

Total que falta: 4 ícones, 4 folhas de FX, 4 poções + 4 chips e 4 cenários (os 4 sprites rookie e as 8 formas já estão no repo). Ao instalar cada peça, tire o id da dívida declarada nos testes (`SEM_POCAO_AINDA` em `potionArt.test.ts`; `SEM_ARTE_PROPRIA` e `SEM_FORMA_AINDA` já saíram com a arte dos sprites) e rode `scripts/element-visual.py`, `element-paleta.py`, `element-silhueta.py`, `element-dominante.py` e `scripts/fx-facing.mjs` (os dados gerados `elementVisual/Paleta/Silhueta/Dominante.data.ts` e `fxFacingTable.ts` só ganham os 4 quando o ícone e o FX existirem).


## 35. Estado consolidado em 24/11/2026 (relatórios das sessões)

Legenda: **instalado**, **aprovado, não instalado**, **gerado, aguardando OK**, **pendente**. O inventário com caminhos e dimensões está em `INVENTARIO-ASSETS.md` (seção do estado da P6). Nada aqui foi reconferido abrindo os arquivos.

- **Do §34 (lote 5):** os 12 sprites de Soulmon estão instalados e aprovados. Dos 4 elementos novos, ícones 96², FX v3 (7 peças), poções 128², chips Hexsmith 128² e cenários 360×640 estão **gerados, aguardando OK** em `E:\Soulmon-assets\p6-elementos-novos`; a linha "falta" da tabela do §34 vale só até o dono aprovar a instalação. Combate: refs REAIS do jogo como âncora; cenário com acento turquesa sutil (REGISTRO §519).
- **Gerado, aguardando OK:** selo FLED (só EN; hoje é texto), botões `sm2` (9 + 12 peças), cenas do Focus floresta, costa, caverna e jardim, prêmios beta (site no ar).
- **Em PR:** Bits 200/500/1000 (#1146) e botões do Rift (#1148).
- **Pendente (nada gerado):** cenas do Focus oficina, observatório e A7; slots do Evolution Center; Habit×Task + Focus&Work; Power Reducer; Draw again; Rift camada/portal; luvas da Hacksmith (4); BL2b lanterna/fogueira/cogumelo; moldura de modal nova (aguarda print do dono); 10 ícones facetados de categoria com Foco e Trabalho; quadrados do seletor de dias ×2 estados + "Marcar todos" + "Uma vez"; moldura da caixa de energias; botão de aço (opcional); arte da árvore da Casa do Clã (hoje só texto, `GroveCasaArvore`); corvo ROXO do site.
- **Nenhum asset novo** foi criado pelas sessões P3, P4, P5 e P2; o Grove reaproveita as gotas do banho (`FX_ART` 💧, `@keyframes shower-drop`).

## Fundo da conquista da Feira `bg-mission-feira` (29/11/2026) — instalado

Arte própria declarada em `PET_BACKGROUNDS`. Spec usada:
- Arquivo `src/assets/backgrounds/bg-mission-feira.png` (PNG opaco, 1200x648) e miniatura `src/assets/backgrounds/thumbs/bg-mission-feira.png` (mesma proporção das outras).
- Cena: "Feira de Lanternas" / "Lantern Fair": tendas de feira à noite sob fios de lanternas, uma banca de mercador com mercadorias, caminho livre no centro; sem personagens, sem texto.
- Câmera e linguagem iguais às dos outros `bg-mission-*`; chão livre com horizonte em 74%; base escura (amostrar `baseColor` nos 5% de baixo).
- Identidade: acento turquesa discreto (1 ou 2 cristais/lanternas), cobre e folhas leves; sem engrenagem.

## Ícones dos 10 Strolls novos (D-86, 08/12/2026)

Hoje caem no glifo da área (`TravessiaIcon`). Mesmo padrão dos 14 do PR #1648 (ChatGPT, alfa real, 96²), nome = id em `src/assets/soulmon/travessias/`. Ao instalar, tirar o id de `SEM_ARTE` em `travessias.art.test.ts`.

- `trv-c-floresta-6` Café da Manhã na Janta
- `trv-c-oceano-6` Foto de uma Coisa Comum
- `trv-c-deserto-6` O Caminho Mais Longo
- `trv-c-deserto-7` A Prateleira da Biblioteca
- `trv-c-picos-6` Almoço em Outro Lugar
- `trv-c-pantano-6` A Dica de Alguém Conhecido
- `trv-c-pantano-7` Uma Música em Outra Língua
- `trv-c-cavernas-6` A Outra Mão
- `trv-c-gelo-6` Um Elogio em Voz Alta
- `trv-c-gelo-7` Só pra Você

## Comidas de Finanças e Propósito (D-119, 09/12/2026) — placeholder instalado

`src/assets/soulmon/items/food-nuts.png` e `food-honey.png` são placeholders. Gerar 96×96, alfa real, pixel art no mesmo traço das outras comidas (`food-rice.png`). Opcional: 3 estágios de mordida em `items/eat/nuts-1|2|3.png` e `honey-1|2|3.png` (sem eles a bolha mostra o coração).

- `food-nuts.png`: "pixel art game item icon, a small handful of mixed nuts (almond, hazelnut, walnut), warm browns, 1px dark outline, transparent background, no text, no gears; at most one tiny discreet Soulmon touch (a small turquoise glint)".
- `food-honey.png`: "pixel art game item icon, a small glass jar of golden honey with a cork lid, 1px dark outline, transparent background, no text, no gears; at most one tiny discreet Soulmon touch (a copper string around the neck)".
