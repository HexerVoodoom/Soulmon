# Catálogo dos Soulmon — quem existe no jogo, em que forma, com que arte

> **Dono:** P5 (sessão de assinatura, Natal premium e formas) · **Data:** 01/12/2026 · **Estado:** rascunho, a verificar por outra pessoa (R10 de [`manual/12-COMO-MANTER.md`](manual/12-COMO-MANTER.md))
> **Verificação:** os números abaixo foram medidos em 01/12/2026 em `origin/main` (`87f01f114`) pelos comandos da seção 9; símbolos conferidos por `grep`. Rodar `npx vitest run src/docsManual.contract.test.ts` depois de editar.
> **Não cobre:** a arte de UI, prédios, NPCs e cenários ([`INVENTARIO-ASSETS.md`](INVENTARIO-ASSETS.md)); as regras de combate e evolução ([`manual/02-REGRAS-DE-NEGOCIO.md`](manual/02-REGRAS-DE-NEGOCIO.md)); os nomes de estágio para o jogador ([`NOMENCLATURA-ESTAGIOS.md`](NOMENCLATURA-ESTAGIOS.md)).
> **Precedência:** código > teste > `CLAUDE.md` > este documento. Onde discordarem, o código está certo e este doc tem defeito.

Referência de código é `caminho` + `SÍMBOLO`, nunca linha. Número vem com o comando que o mediu (seção 9).

---

## 1. Como um Soulmon existe no jogo (visão de uma página)

Há **quatro origens** de criatura que o jogador vê como "o seu Soulmon":

| Origem | Quem recebe | Arte | Evolui? |
|---|---|---|---|
| **Bebê do pool** (genérico) | conta gratuita que nasce, e conta completa que escolhe ficar com o genérico | pronta no repositório: 1 PNG por entrada do pool | BB → rookie grátis; rookie → champion pede conta completa (`evolutionPaywalled`, `evolucaoPaga`) |
| **Bebê exclusivo** | conta completa (a que comprou o Soul Link, ou beta) | **gerada** para a conta pelo pipeline de sprite (`gerarBBPeloPipeline`, forma `bb`) | idem |
| **Inicial pronto** (5) | conta gratuita depois do bebê; demo | pronta no repositório, **um sprite só em todos os estágios** | **não evolui** (`inicialNaoEvolui`), exceto o BB que vira o inicial |
| **Criatura do Oráculo** | conta completa, depois do ritual de revelação | **gerada** por forma (uma imagem por forma do jogador) | sim, árvore completa (seção 3) |

Casos laterais: o **corvo** (criatura do administrador, neutra, com arte própria em todas as formas), as **linhas antigas** de personagem pronto (só chegam por save antigo) e os **companheiros invocados** (criaturas de combate, não são o Soulmon do jogador).

"Soul Link" é o nome de produto do desbloqueio completo (SKU `FULL_UNLOCK_SKU` em `src/utils/monetization.ts`): quem o compra deixa de usar bebê do pool e inicial pronto e passa a ter criatura gerada. O preço mostrado vem da Google Play, na moeda do país (decisão de 01/12/2026, seção 8); o rótulo de reserva do app é `FULL_UNLOCK_PRICE_LABEL`.

---

## 2. Os estágios e as formas

Id interno → nome que o jogador vê (`STAGE_NAMES` em `src/utils/oracle/base.ts`; tabela completa e ícones em [`NOMENCLATURA-ESTAGIOS.md`](NOMENCLATURA-ESTAGIOS.md)):

| Id | PT | EN |
|---|---|---|
| `bb` (bebê) | Bebê | Baby |
| `rookie` | Desperto | Awakened |
| `champion` | Ascendente | Ascendant |
| `perfeito` (o `ultimate` do dono) | Transcendente | Transcendent |
| `mega` | Apoteose | Apotheosis |
| `ultra` | Zênite | Zenith |

O bebê não está em `STAGE_NAMES`: ele vem de `src/utils/bbStage.ts` (`BB_STAGE`, `BB_MAX_HP`; HP máximo 1, nada o tira) e evolui quando o Vínculo chega ao nível `BB_EVOLVE_MIN_BOND` (`bbEvolveReady`).

**Formas (ids de arte)** — o servidor só aceita estes ids (`VALID_FORM_ID` em `functions/api/_aiGuard.js`):
`bb`, `rookie`, `ultra`, e `champion-`/`ultimate-`/`mega-` × `power`/`harmony`/`benevolence`. São **12 formas** por jogador (1 + 1 + 9 + 1). Rookie é o tronco único; os três galhos (Poder, Harmonia, Benevolência) convergem no Ultra.

Qualquer id acima, **menos `bb` e `rookie`**, aceita o sufixo `@<elemento>`: é a **forma alternativa** (seção 5).

---

## 3. A criatura do Oráculo (conta completa)

- A espécie, o nome e o desenho são **da conta**: nada disso mora no repositório. O Oráculo (`src/utils/oracle/`, documento [`ORACULO.md`](ORACULO.md)) monta uma ficha por forma; a imagem de cada forma é pedida ao pipeline `generate-sprite` só quando a forma é alcançada (formas futuras aparecem como "???", prévia só para admin).
- Tetos do servidor por conta (constante `AI_LIMITS.sprite` em `functions/api/_aiGuard.js`): `perAccount`, `perAccountLifetime`, `perFormLifetime` (valores lidos pelo comando da seção 9, item 6). O bebê tem teto próprio por dia (`BB_ENTREGAS_MAX` e as tentativas do `bb`, REGISTRO §P5-BB-DEMORA).
- Fundo de criação: a imagem sai com fundo de chave (verde, magenta ou azul conforme a paleta) e o servidor recorta (`chromaKeyPngChecked` em `functions/api/_chroma.js`). Correção de 01/12/2026: vão interno na cor do fundo é recortado (REGISTRO §P5-CHROMA-1).
- Elemento da forma: o registro do nível (`elementoJornada`) e, se houver, o da poção equipada (`potionElement`). O elemento muda a arte, o ataque e o especial da forma (`formaSnapshot.ts`).

---

## 4. Elementos

Medidos por teste temporário que importou os módulos (seção 9, item 4):

| Conjunto | Quantos | Símbolo |
|---|---|---|
| Base | 20 | `BASE_ELEMENT_IDS` (`src/utils/elementDex.ts`) |
| Derivados (pares) | 190 | `DERIVED_ELEMENT_IDS` |
| Dex (base + derivados) | 210 | `ALL_ELEMENT_IDS` |
| Curados (inclui `neutro`) | 64 | `CURATED_ELEMENT_IDS` (`src/utils/elementosCurados.ts`) |
| Essências (poção/forja) | 273 | `ESSENCE_ELEMENT_IDS` |
| Biblioteca | 274 | `LIBRARY_ELEMENT_IDS` (= `ELEMENT_DEX_MAX`) |

Base: fogo, agua, terra, ar, eletricidade, arcano, sombra, luz, vileza, morte, vida, vigor, marcial, tempo, som, gravidade, espaco, fada, industrial, planta.

Arte de elemento: ícone por elemento em `src/assets/soulmon/elementos/el-*.png` (290 arquivos, seção 9, item 5; o número **não** é 1:1 com a biblioteca de 274: há ícones de grupo e variantes). Identidade Soulmon (cristal, cobre, folhas) **não** entra em ícone de elemento: o elemento manda (`docs/REGRA-IDENTIDADE-SOULMON.md`).

---

## 5. Formas alternativas e poção

- Regra: `src/utils/formasAlternativas.ts` (`formaTemAlternativas`, `registrarFormaAoEvoluir`, `equiparFormaAlt`, `ocultasDaForma`) e `src/utils/potionForm.ts` (`planPotionForm`, `applyPotionForm`).
- A **poção elemental** cria na hora uma forma alternativa do **estágio atual** com aquele elemento e a equipa; o progresso não muda. Só é gasta se a arte existe ou sai. Recusas: `PotionFormRefusal` (`no-stock`, `no-stage`, `crystal`, `no-own-art`, `same-form`, `capped`).
- A original é a **1ª da lista** daquele estágio (`formasAlt[forma][0]`); cada alternativa tem a chave de arte `forma@elemento`.
- **Trocar** é livre **no mesmo nível** (forma atual e galhos irmãos já desbloqueados, `canSwitchLaterally`); voltar a um nível abaixo pede degenerar (a poção equipada se perde: a queda volta à forma original, `aoDescerDeForma`); níveis acima são só leitura. Texto único da poção: `TEXTO_POCAO` em `formasAlternativas.ts`.
- **Bebê e Rookie** não têm forma alternativa: tocar neles abre só a imagem grande no Centro de Evolução (exceção: Rookie abaixo da forma atual abre "Degenerar para…").
- Frasco de Alma (`FLASK_KEY`): toda poção gasta 1 (REGISTRO §P5-FORMAS-1 e `ElementPotionSheet.tsx`).

---

## 6. Bebê: pool, genérico e exclusivo

| Conceito | Regra | Dono (símbolo) |
|---|---|---|
| **Pool** | 280 bebês prontos, **um por entrada**, 256×256 com alfa, em `src/assets/soulmon/bb/` (280 PNGs, seção 9, item 3). Cada entrada tem um elemento distinto; 17 desses elementos não estão em `ESSENCE_ELEMENT_IDS` | `BB_POOL` (`src/data/bbPool.ts`), arte em `BB_POOL_ART` (`bbPoolArt.ts`) |
| **Genérico** | o bebê do pool que fica com a pessoa. A conta completa que espera demais pode **escolher ficar com o genérico**; nesse caso recebe 1 Golden Glitchtama (uma vez por conta, o servidor concede) | `aplicarBBGenerico` (`src/utils/inicioBB.ts`) |
| **Exclusivo** | bebê **gerado** para a conta completa; se falhar, o cristal espera e tenta de novo; conta completa com bebê do pool pode trocá-lo uma vez | `deveGerarBBExclusivo`, `gerarBBExclusivo` (`src/utils/bbNascimento.ts`), `bbExclusivoPendente` |
| **Início BB** | todo save novo nasce BB, com ou sem o interruptor `ONBOARDING_VELADO` | `initialStageForNewSave`, `bbNoNascimento` |

A arte do bebê do pool entra no acervo da conta só na forma `bb` e sem o prefixo `/assets/` (REGISTRO §P5-BB-POOL). O bebê não é "forma alternativa" e não pede poção.

---

## 7. Itens ligados ao Soulmon

- **🌀 Glitchtama:** +`GLITCHTAMA_BUFF_PCT` % (10) nos pontos de evolução por `GLITCHTAMA_JANELA_MS` (7 dias); cai no marco da Masmorra com `GLITCHTAMA_DROP_CHANCE` (1%), no máximo `GLITCHTAMA_DROPS_PER_WEEK` (1) por semana (`src/utils/glitchtamaBuff.ts`, `glitchtamaDrop.ts`).
- **🌟 Golden Glitchtama:** +`GOLDEN_GLITCHTAMA_BUFF_PCT` % (5) por `GOLDEN_GLITCHTAMA_JANELA_MS` (30 dias); **acumula** com o comum; com a janela ativa o próximo espera (`golden-active`). Origens hoje: compensação do bebê genérico (1 por conta) e o pacote mensal da assinatura (1 por 30 dias ativos). O servidor limita o estoque do save a concedidos menos usados (`goldenConcedidos` em `functions/api/_memberPack.js`). Arquivo: `src/utils/goldenGlitchtama.ts`.
- **Poção de elemento:** seção 5. **Soul Link:** seção 1.

---

## 8. Cosméticos do Soulmon e da Home de 01/12/2026

Natal 2026 (15/12 a 05/01, dia de Brasília; carência até 12/01): ids em `src/utils/natal.ts`.

| Id | Tipo | Quem ganha | Dono |
|---|---|---|---|
| `natal-fundo` | fundo | 10 dias jogados em dezembro | evento grátis (`_natal.js`) |
| `natal-moldura` | moldura | login entre 19 e 25/12 | idem |
| `furn-natal-caixa`, `furn-natal-caixas` | decoração | 10 e 25 presentes a amigos | idem |
| `furn-natal-arvore` | decoração | assinante num dia do evento | premium |
| `furn-natal-pisca` | decoração (parede) | idem; acende com a luz apagada | premium |
| `natal-fundo-neve` | fundo com neve animada | quem tem a árvore + 10 dias em dezembro | premium |

Premium: permanente, concedido pelo servidor a quem tem assinatura ativa em um dia do evento (qualquer plano, inclusive comprada antes); **reembolso remove** os três quando o período estornado cruza o evento e nenhuma outra assinatura paga o cobre (`natalEstornado`). Luzes alternadas e neve respeitam "reduzir movimento".

---

## 9. Como estes números foram medidos (reproduzir antes de confiar)

Na raiz do repositório, em `origin/main`:

1. Formas: `grep -n "VALID_FORM_ID" functions/api/_aiGuard.js` (a regex lista as 12 + alternativas).
2. Iniciais e linhas antigas: `grep -n "STARTER_IDS\|LEGACY_PREMADE_IDS\|RETIRED_LINE_IDS" src/utils/sprites.ts`.
3. Pool de bebês: `ls src/assets/soulmon/bb | wc -l` (280) e `BB_POOL` (280 entradas, 280 elementos distintos, medido por teste temporário).
4. Elementos: teste temporário (apagado depois) que importou `elementDex.ts` e `elementosCurados.ts` e imprimiu os comprimentos da tabela da seção 4.
5. Ícones de elemento: `ls src/assets/soulmon/elementos/*.png | wc -l` (290).
6. Tetos: `grep -n "sprite: {" functions/api/_aiGuard.js` (linha de `AI_LIMITS`).
7. Arte por criatura: `ls src/assets/soulmon/lines/*.png | wc -l` (16), `ls src/assets/soulmon/corvo/*.png | wc -l` (22 = 11 formas × 2 tamanhos), `ls src/assets/soulmon/companheiros/*.png | wc -l` (32).

---

## 10. Os inventários de criatura, um por um

### 10.1 Iniciais prontos (5; `STARTER_IDS`, nomes em `STARTER_NAMES`, elemento em `STARTER_ELEMENT`, divisão em `STARTER_ALIGNMENT`)

| id | Nome | Elemento | Divisão |
|---|---|---|---|
| `industrial` | Crato | terra | benevolência |
| `nascente` | Brooka | som | harmonia |
| `alento` | Zefi | ar | benevolência |
| `vida` | Oaken | vida | benevolência |
| `meteoro` | Bolid | fogo | poder |

Um sprite por criatura, o mesmo em todos os estágios; o id (`demoCharacterId`) vai para o save e **não se renomeia**. Sem criatura própria, o "piso" de arte é um destes cinco por hash estável (`fallbackStarterFor`).

### 10.2 Linhas antigas (só por save antigo)

- Ainda resolvem sprite (`LEGACY_PREMADE_IDS`): `kaelen`, `orrin`, `thalindra`, `igni`, `nautilu`, `astrase`. Não são mais oferecidas.
- Linhas com arte de 4 estágios no repositório (`src/assets/soulmon/lines/`): igni, astrase, kaelen, thalindra (4 PNGs cada). Na masmorra, os nomes são `DUNGEON_LINE_NAMES`: Cinderhorn (`kaelen`), Corallume (`thalindra`), Obsidarch (`igni`), Glimmerswarm (`astrase`), um sprite por linha.
- **Aposentadas** (`RETIRED_LINE_IDS`: `orrin`, `serah`, `nautilu`, `ignar`, `lumel`): o id segue válido no save, mas a arte cai num inicial (`RETIRED_LINE_STAND_IN`). Nunca devolver ao roster.

### 10.3 Corvo (`src/assets/soulmon/corvo/`, `CORVO_SPRITES`)

Criatura neutra do administrador, com arte própria em 11 formas (`rookie`, três `champion-*`, três `ultimate-*`, três `mega-*`, `ultra`), cada uma em dois tamanhos (22 PNGs). Elemento `neutro`, o único que `fighterIdentity` lê como "a ficha não decide".

### 10.4 Companheiros invocados (32 criaturas)

Criaturas de combate (`src/assets/soulmon/companheiros/`, `COMPANHEIROS_POR_COMBATENTE`, `companheiroCriatura.ts`): 32 sprites fixos, escolhidos por hash entre os de afinidade com o elemento; invocam só evocadores (simulados por escola e três desafiantes nomeados do Torneio). Não são o Soulmon do jogador.

---

## 11. O que este catálogo ainda não sabe

- Quais das 12 formas de cada **conta** têm arte: isso mora no save da conta (`spriteLibrary`), não no repositório. O painel do GM e o backup (`scripts/backup-sprites.mjs`) são o caminho para contar.
- Se todos os 280 bebês do pool passaram pelo crivo de estilo atual (a aprovação do pool é de 01/12/2026, REGISTRO §P5-BB-POOL; a conferência bebê a bebê não foi feita aqui).
- Divergência numérica entre o limite por forma do servidor (`perFormLifetime`) e as "3 tentativas" que a interface descreve (`isFormCapped`): nesta passagem os dois símbolos foram só citados, não reconciliados.
