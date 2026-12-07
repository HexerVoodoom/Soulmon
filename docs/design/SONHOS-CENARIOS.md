# Cenários dos 30 sonhos (S47), lista para a P6 gerar

Pedido do dono (06/12/2026): cada sonho do Dex tem o SEU cenário. Fonte dos dados: `DREAM_CATALOG` em `src/utils/restWindow.ts` (30 sonhos: 8 comuns, 6 raros, 4 lendários, 12 sazonais). Cada sonho tem só TÍTULO (PT/EN), emoji, raridade e uma arte de card em `src/assets/soulmon/dreams/<id>.png`; **não há texto de história no código**, então a "história" abaixo é uma cena de uma linha, a validar com o dono.

## Formato (igual ao das cenas A/B já entregues)
Panorama em PAISAGEM, 1774x887 (2:1) ou mais largo, webp opaco, chão em ~80% da altura, duas vagas vazias em 25% (Soulmon) e 75% (item), sem personagens e sem objetos no chão nas vagas, estilo de sonho calmo, pixel suave. Identidade Soulmon só como acento mínimo (REGRA-IDENTIDADE): sem cano de cobre, circuito ou folha turquesa, a menos que o tema peça. Nome do arquivo: `cena-<id do sonho>.webp`, instalado em `src/assets/dream/`.

## Orientação: PAISAGEM (dono, 06/12/2026)
A cena do sonho é em PAISAGEM e o Soulmon se desloca na horizontal. Arte: panorama largo deitado (2:1 ou mais largo; 16:9 serve), chão em ~80% da altura, vagas em 25% e 75%.
- **Tela deitada (largura > altura, ex. 800x360, web/desktop/tablet):** o panorama ocupa a ALTURA toda e desliza na horizontal se for mais largo que a tela. É o visual pleno.
- **Celular em retrato (o app é travado em retrato no Android):** o panorama cabe na LARGURA como uma faixa deitada no meio da tela, com barras escuras em cima e embaixo; o Soulmon anda dentro da faixa, sem deslize de câmera. Funciona sem APK novo, mas a faixa é pequena (~360x180).
- **Paisagem de verdade no celular** exige liberar a rotação só nesta cena (plugin de orientação do Capacitor), e isso muda `android/`: precisa de AAB novo e de feature detect para o APK antigo. NÃO feito; decisão do dono: manter a faixa em retrato ou pedir o AAB.
- Capturas: `E:Soulmon-assetscapturas-p2sonho-*-paisagem.png` (800x360) e `sonho-*-retrato.png` (360x800).

## Proposta técnica
Campo `scene` por sonho NÃO entra no `DREAM_CATALOG` (módulo puro e sem bundler, ver cabeçalho de `utils/dreamArt.ts`). Segue o molde do `dreamArt.ts`: `utils/dreamScene.ts` acha `src/assets/dream/cena-<id>.webp` pelo id do sonho da noite; sem o arquivo, cai nas cenas A/B atuais por semente. Assim as 30 cenas entram uma a uma, sem quebrar nada. O ITEM passa a ser a arte do card do sonho (`dreamArt.ts`) no lugar do emoji, que fica de reserva.

## Lista (id, nome PT / EN, item = arte do card + emoji, cena)

### Comuns
| id | Nome | Item | Cena |
|---|---|---|---|
| dream-pillow-cloud | Cochilando numa nuvem / Napping on a cloud | ☁️ | soft pink-white cloud bank at golden-hour sky, a fluffy cloud pillow-shaped platform as the ground |
| dream-flower-field | Enroscado num campo de flores / Curled in a flower field | 🌼 | wide meadow of daisies and wildflowers, warm afternoon haze, gentle hills |
| dream-rainy-window | Dormindo sob a chuva / Sleeping under the rain | 🌧️ | cozy porch roof edge with soft rain curtain, puddles reflecting lamp light, dusk blues |
| dream-warm-blanket | Enterrado nos cobertores / Buried in blankets | 🛏️ | giant patchwork quilt landscape of rolling folds, warm lamplight, wool textures |
| dream-campfire | Cochilando na fogueira / Dozing by the campfire | 🔥 | forest clearing at night, glowing campfire embers off to the side, logs, stars through the canopy |
| dream-window-sun | No quadrado de sol do chão / Sunbeam on the floor | 🌤️ | wooden floor of a quiet room, a bright square of sunlight with floating dust motes, curtain edge |
| dream-old-couch | Esparramado no sofá / Sprawled on the couch | 🛋️ | cozy living room, worn couch in the background, rug as the ground, evening lamp glow |
| dream-quiet-library | Dormindo numa biblioteca / Asleep in a library | 📚 | tall shelves, reading lamps, a floating book or two, stone floor, hushed amber light |

### Raros
| id | Nome | Item | Cena |
|---|---|---|---|
| dream-little-boat | À deriva num barquinho / Adrift on a little boat | ⛵ | calm lake at dusk, wooden dock planks as the ground, mist, far shore lights |
| dream-lantern-river | Entre lanternas flutuantes / Among floating lanterns | 🏮 | night river bank with hundreds of paper lanterns floating on water and in the air |
| dream-snow-hollow | Aninhado numa toca de neve / Snug in a snow hollow | ❄️ | soft snow drifts, a cozy hollow in a bank, pale blue twilight, gentle snowfall |
| dream-treetop-nest | Num ninho na copa da árvore / Nested in a treetop | 🌳 | broad branch platform high in a giant tree canopy, leaves, distant misty valley |
| dream-tide-pool | Ao lado de uma poça de maré / Beside a tide pool | 🐚 | rocky shore at low tide, shallow clear pool with shells and tiny starfish, sunset sea |
| dream-night-train | No trem noturno / On the night train | 🚃 | quiet train platform or carriage window at night, passing starry countryside, warm interior light |

### Lendários
| id | Nome | Item | Cena |
|---|---|---|---|
| dream-on-the-moon | Dormindo numa lua / Sleeping on the moon | 🌙 | pale lunar plain, huge earth-like planet rising, craters, soft silver glow (the A/B cenas já se aproximam) |
| dream-between-stars | Boiando entre estrelas / Drifting between stars | ✨ | deep violet space, drifting starlight, a faint glowing path as the ground |
| dream-aurora | Sob a aurora / Under the aurora | 🌌 | frozen plain at night, vast green-violet aurora curtains, snow ground |
| dream-whale-sky | Montado numa baleia do céu / Riding a sky whale | 🐋 | cloud sea at dawn with a giant whale back as the ground, pastel sky |

### Sazonais (um de cada raridade por estação)
| id | Nome | Item | Cena |
|---|---|---|---|
| dream-dew-sprout | Abrigado debaixo de um broto / Tucked under a sprout | 🌱 | huge young sprout leaf canopy over damp soil, dew drops, spring morning green |
| dream-paper-kite | Enroscado na linha da pipa / Tangled in a kite string | 🪁 | windy spring hill, colorful paper kites in the sky, string lines, bright clouds |
| dream-mossy-stone | Dormindo numa pedra de musgo / Asleep on a mossy stone | 🍃 | ancient mossy standing stones in a spring forest, soft light shafts |
| dream-quilt-fort | Dentro de um forte de cobertor / Inside a blanket fort | 🧶 | interior of a blanket fort, fairy lights, cushions, warm winter glow |
| dream-ember-circle | Quentinho na roda de brasa / Warm in the ember circle | 🪵 | circle of glowing embers on dark ground, orange sparks rising, cool night around |
| dream-firefly-jar | À luz de um pote de vaga-lumes / Lit by a jar of fireflies | 🪔 | summer night field, large glass jar of fireflies, fireflies drifting everywhere |
| dream-paper-umbrella | Sob um guarda-chuva de papel / Under a paper umbrella | ☂️ | oiled-paper umbrella canopy over a wet cobbled lane, soft autumn rain, lantern |
| dream-sea-glass | Contando vidrinhos do mar / Counting sea glass | 🫧 | pebble beach strewn with colored sea glass, gentle waves, hazy autumn light |
| dream-storm-lantern | Embalado pela lanterna da tempestade / Lulled by the storm lantern | 🌊 | rocky coast at night, a storm lantern glowing as the only light, distant waves, no violence |
| dream-comet-tail | Enroscado na cauda de um cometa / Curled in a comet tail | ☄️ | night sky, a comet's glittering tail forming the ground, frosty stars |
| dream-planetarium | Cochilando num planetário / Dozing in a planetarium | 🔭 | dome interior projecting constellations, brass telescope silhouette, soft blue dark |
| dream-snowglobe | Sonhando dentro de um globo de neve / Dreaming inside a snow globe | 🔮 | tiny snowy village scene seen as if inside a glass globe, falling snow, glass curvature at the edges |

## Decisões abertas (para o dono, via master)
1. A "história" de cada sonho é só a linha de cena acima? Se quiser texto narrativo por sonho, vira campo novo (PT/EN) e entra na spec.
2. Item = arte do card do sonho (hoje `src/assets/soulmon/dreams/`) em vez do emoji: recomendado, sem arte nova.
3. Ordem de geração sugerida: os 4 lendários e os 8 comuns primeiro (mais prováveis na semana), sazonais por estação do mês.
