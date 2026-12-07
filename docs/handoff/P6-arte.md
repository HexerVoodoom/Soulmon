# Handoff P6: arte (cenas de sonho, ícones, Redil) — 07/12/2026

Briefing para uma sessão nova que continue a arte gerada no ChatGPT.

## Estado
- No ar: #1572 (12 cenas). #1587 (19 cenas e 19 cards; CI verde, merge com o MASTER). #1588 (ícones do sapo, do grilo e da mão no `markArt.tsx` e no `GestureCoach`; o CI não foi conferido).
- Tiles do Redil v6c aprovados pelo dono, em `E:\Soulmon-assets\redil-v4\`. Gerados por código (`v6.mjs`) e entregues à P3.

## Contrato no código
- Cena: `src/assets/dream/cena-dream-<id>.webp`, 1774x887 (2:1), webp q88, opaca.
- Card: `src/assets/soulmon/dreams/dream-<id>.png`, 96x96 RGBA com alfa real. É um recorte da cena com cantos arredondados e borda `#3FF2D0`, feito por `card.mjs`.
- Cada id precisa existir no `DREAM_CATALOG` (`src/utils/restWindow.ts`). Um card sem catálogo quebra `artMaps.contract`.
- Trocar card muda a medição do `spriteFeet.contract`. Depois de trocar, rode `node scripts/sprite-feet.mjs` e comite `src/utils/spriteFeetTable.ts`.

## Estilo das cenas
- Fundo de side-scroller. Chão plano e horizontal entre 74% e 88% da altura. Vagas livres em 25% e 75% da largura. Topo 25% calmo. Absurdos entre 28% e 55% da altura.
- Cada cena tem paleta própria, sob uma névoa turquesa leve. Cristais turquesa com chama (2 ou 3), cano de cobre com pátina, malha de circuito só no chão, 1 ou 2 ilhas flutuantes.
- Prompt-base com lista de proibidos explícita: `E:\Soulmon-assets\sonho\v5\gen.mjs` e `prompt5-*.txt`. O bloco antigo listava escada, porta e relógio como exemplos e causou as violações. Não reusar o bloco v4.
- Proibidos: engrenagem, steampunk, vapor, escada, degrau, porta, relógio, ampulheta, lua gigante, ovo, balão, espelho, olho, livro voando, xícara, flamingo, pato de borracha, texto, UI, criatura viva, boneco, referência a Dalí.

## Matriz anti-repetição
- Fonte: `E:\Soulmon-assets\sonho\AUDITORIA-ABSURDOS-E-LISTA-23.md` e `PLANO-CENARIOS-31.md`. Antes de gerar, busque no texto dos prompts se o absurdo já foi usado.
- Os exemplos do dono valem uma vez só: escada de cabeça para baixo (pillow-cloud e rainy-window, mais nenhuma), árvore de pipoca e cachoeira que sobe (flower-field), crochê (warm-blanket), gosma (campfire), doces (window-sun), prédios com árvores de rosto (old-couch).
- Já tomados: zíper (between-stars), estrela de vidro (tide-pool), dobra de papel (lantern-river), cabide, tear, maçaneta, fita métrica, cômoda, escova de dente, fita cassete, cabo de elevador, varal de brasas, carretel de linha, contas de vidro, rolo de arco-íris, raio de arame, palha de aço, botão de metal, diapasão, mala de geleira, grampo, régua, rabisco de carvão, estante-raiz, pirulito, biscoito-sol.

## Decisões do dono
- old-couch: árvores com rosto de olhos fechados ficam (07/12).
- silver-tree-blood-lake: aprovada antes, com portas de prata. Fica.
- Identidade Soulmon nas cenas só como acento. Nunca em criaturas, efeitos ou ícones de elemento.

## O que falta
- 7 sonhos sem cena: dew-sprout, paper-kite, mossy-stone, quilt-fort, firefly-jar (sazonais) e planetarium, snowglobe. As âncoras e os absurdos sugeridos estão na tabela B da auditoria. Gerar mantendo a matriz.
- whale-sky fica na v3, com baleia (dono, 07/12: baleia e peixe saíram dos proibidos). Lanterna é tolerada fora da lantern-river quando é o tema da cena (ex.: firefly-jar).
- O critic deixou itens fixáveis: topo de comet-tail, treetop-nest e window-sun pouco calmo; ponte de corda repetida em 3 cenas; paper-umbrella e storm-lantern com o absurdo fraco.
- Cards de verdade, desenhados com alfa, se o dono quiser trocar o recorte da cena.
- Ordem do plano: comuns, depois lendários, raros e sazonais.

## Onde ficam os assets
- Cenas: `E:\Soulmon-assets\sonho\` (`cena-*-v5.webp`, prévias `previa-v5-*.png`); cards em `cards-v5\`; scripts `cena.mjs`, `card.mjs` e `mont.mjs`; referências de estilo em `refs\`.
- Ícones: `E:\Soulmon-assets\sapo-grilo\` (512px mais 56, 20 e 16px). `mao-solta.png` não está em uso.
- Redil: `E:\Soulmon-assets\redil-v4\`.

## Fluxo ChatGPT + critic
1. Um chat novo por imagem. Anexe as 3 imagens de `refs\` pelo "+", depois "Add photos". Feche o aviso de armazenamento cheio.
2. Cole o prompt pela área de transferência e envie. Dá para rodar 5 chats em paralelo.
3. Baixe pelo visualizador e salve em `raw\cena-<id>-<tag>-bruto.png`. Com A/B, escolha uma das imagens antes. Depois rode `node cena.mjs <id>-<tag>` e `node card.mjs`.
4. Monte a prévia (`mont.mjs`) e rode o `alpha-design-critic` com as regras acima. Fatais bloqueiam o merge.
5. Abra um PR a partir da main. Apague os chats que você criou; nunca os do dono ("Criar imagem pixel art", "Descrever estilo e prompt").
6. Ícone com alfa só sai na 1ª imagem de um chat novo, sem anexos.
7. Mantenha o E: limpo: apague os brutos depois de converter.
