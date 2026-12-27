# Reauditoria do Oráculo (27/12) — PARCIAL (itens 1, 2, 4, 6)

Branch `feat/oraculo-desempate-ficha`, seed 27122026, nenhum arquivo de `src/`/`functions/` alterado, nada commitado.
**Itens 3 e 5 NÃO executados**: o hook de contexto (zona vermelha) mandou parar trabalho novo. Retomada em `D:/Orquestracao/handoff/reauditoria-oraculo-2026-12-27.md`.

Scripts: `E:/tmp/claude/s/406719803691/scratchpad/reaud/` (`a.test.ts`, `c.test.ts`, `a.json`, `b.json`, `c.json`).
Amostra: 20% sem hora, 30% só as 6 perguntas (independentes). N=20000 (leitura, personalidade), 4000 (fichas, bestiário).

## Meta x medido

| Item | Meta | Medido | Passou? |
|---|---|---|---|
| 20 elementos, geral (máx/mín) | <=1,25 | 1,13 (espaco 5,28% / industrial 4,66%) | sim |
| só 6 perguntas (n=5960) | <=1,4 | 1,24 | sim |
| com itens (n=14040) | <=1,4 | 1,14 | sim |
| com hora (n=15955) | <=1,4 | 1,22 | sim |
| **sem hora (n=4045)** | <=1,4 | **1,48** (terra 5,91 / som 3,98) | **não** |
| cruzado: 6 perguntas e sem hora (n=1208) | informativo | 1,74 | - |
| Fidelidade (top 10% do sinal) | >=3x | ver abaixo | sim, com ressalva |
| Grupo do bestiário, máx/mín nos 5 estágios | <=2 | 1,36 a 1,40 | sim |
| Continuidade de linhagem | 80–90% | 86,1% | sim |
| Criaturas inelegíveis (estágio inicial) | 0 | 0 de 7386 | sim |
| Vozes, máx/mín (4 combinações) | <=2,5 | 1,14 a 2,02 | sim |

## Topo da ficha por estágio (N=4000)

| Estágio | sem fichaVersao 2 | com fichaVersao 2 | perfis com empate no topo, v1 / v2 |
|---|---|---|---|
| rookie | 10,72 | **1,63** | 2735 / 0 |
| champion | 7,12 | 1,42 | 2290 / 0 |
| ultimate | 3,09 | 1,25 | 1440 / 0 |
| mega | 1,58 | 1,26 | 449 / 0 |
| ultra | 1,38 | 1,29 | 244 / 25 |

Se a meta de 1,25x vale também para a ficha, só o ultimate cumpre.

## Fidelidade (vezes a taxa base)

- 12 elementos ancorados em planeta: 6,8x a 8,5x.
- 8 do ritual, sinal = resposta do ritual: 3,9x a 8,3x. Somando mapa/teste + ritual: 6,0x a 8,8x (curto: 4,2x a 8,9x).
- Abaixo de 3x só com o sinal de mapa/teste sozinho: sombra 2,71 (geral), luz 1,73 (curto); planta 0,92 e industrial 0,99 no curto são esperados (esse sinal vem só do teste, que não existe no caminho curto). Nenhum virou sorteio quando se conta o ritual.
- "Sinal" é definição desta auditoria (fórmula de `axes.ts` antes da calibração; para os 12, o desvio do planeta).

## Bestiário: espécie dentro do grupo (probabilidade exata, estágio inicial)

Máx/média de 1,0 a 1,4 em todos os 23 grupos. Máx/mín <=3,1 (pior: humanoide). Distintas por estágio em 4000 perfis: 1991 a 2053.

## Personalidade (N=20000 testes, %)

| | complementar | similar | compl. com veto | similar com veto |
|---|---|---|---|---|
| acolhedor | 15,5 | 16,2 | 17,3 | 23,9 |
| brincalhão | 20,1 | 14,2 | 29,2 | 23,9 |
| calmo | 11,8 | 12,5 | 30,3 | 27,2 |
| curioso | 20,1 | 14,2 | 22,3 | 24,1 |
| animado | 10,3 | 14,8 | - | - |
| direto | 11,3 | 13,9 | - | - |
| mentor | 10,0 | 13,2 | - | - |
| neutro | 1,0 | 1,0 | 1,0 | 1,0 |
| voz máx/mín | 2,02 | 1,30 | 1,75 | 1,14 |

Nuance (compl. / similar / compl. veto / similar veto): acolhedor 20,4/8,1/20,2/10,7; calmo 19,1/21,4/22,1/26,5; direto 12,0/20,5; curioso 8,7/4,7/9,3/7,9; mentor 11,1/9,5; brincalhão 13,0/13,4/15,5/18,3; animado 9,9/13,0; sem 5,7/9,3/32,9/36,7.
Nuance máx/mín: 2,34 / **4,52** / 2,38 / **3,36** (sem meta definida; no similar passa de 2,5).

## Divergências em relação ao refino de 26/12 e PLANO §11

- Confirmados: 1,15x dos 20 (medido 1,13); continuidade 86%; grupo no ultra 1,56x (medido 1,39); "sem hora" 1,46x (medido 1,48, continua acima da meta).
- §11(a) "9,6x -> 1,8x" no rookie: medido 10,7x -> 1,63x. Mesma direção.

## Não verificado

- Item 3 (8 elementos, caminho, papel, reino contra o relatório anterior).
- Item 5 (leitura dos 40 perfis, lint e comprimento dos prompts). Visto só no código: `MAX_PROMPT_CHARS = 12000` em `functions/api/generate-sprite.js:543` (recusa prompt maior; o p95/máx não foi medido).
- Candidatos do item 5, lidos no código e **não conferidos em prompt gerado**:
  1. `TYPE_LOOK.benevolencia` 'a golden trim' (`oracle/motor.ts`): dourado fora do acento.
  2. `ALIGNMENT_DESIGNS.poder` 'broad armored frame': armadura.
  3. `motivoTempo.ts` 'clockwork dial' vai ao prompt: clockwork é proibido.
  4. `BESTIARY_GROUP_LOOK.elemental` 'no legs, only a tapering vortex below' e `cnidario` 'a floating pose with no visible feet' convivem com traços de patas (`TYPE_LOOK` 'sturdy clawed feet', `CLASS_ELEMENT_LOOK.fogo` 'sparks drifting from its paws').
  5. `CLASS_ELEMENT_LOOK.industrial` 'riveted plates like a shell': conferir contra a regra de arte.
