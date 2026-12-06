# Handoff P3 (Mercado / minijogos) — 06/12/2026

**Objetivo:** fechar Redil, Combina 3 PvE mais curto, Calabouço só-chefe; Dolly não começou.

## Estado
- **Redil #1522** (`feat/p3-redil`, worktree `E:\Soulmon-wt\p3-redil`): código v8 pronto e testado, mas o dono NÃO aprovou: "blocos muito poluídos". Aguarda arte nova dos 7 tiles (P6, ChatGPT) conforme `E:\Soulmon-assets\capturas-p3\BRIEF-TILES-REDIL-v2.md`; entrega em `E:\Soulmon-assets\redil-v2\`, integrar em `src/assets/redil/` (webp 128x120) e recapturar 360x800 (`redil-v8-*` são as atuais). Não iterar o código antes da arte.
- **Combina 3 #1532** (`feat/p3-match3-facil`, worktree `p3-m3`): HP inimigo ×0,5 + HP jogador PvE 359; Aventura 24→14 jogadas, vitória ~55%; PvP intacto; sem espelho de servidor. Conflito de main resolvido (9457054d3). REGISTRO §S41b. Pendente: CI/merge pela orquestradora; sem captura do fim de partida.
- **Calabouço #1565** (`feat/p3-calabouco-so-boss`, worktree `p3-boss`): 3 chefes, passos 1-4 sem combate, `ROGUE_FOE_RAMP` {stepsPerFloor 1, flat 2} = 68,5% de conclusão. REGISTRO §S38b. Pendente: CI/QA; sem auto-merge.
- **Corrida/Dino #1535**: mergeado (fundo rupestre + sem faixa de caverna).
- **Dolly (minigame)**: não iniciado; regras em `D:\Orquestracao\DOLLY-REGRAS.md`; o Redil é a implementação.

## Regras
- Dúvidas ao dono só por modal (via MASTER); PRs sem auto-merge; capturas 360x800 ao dono antes de merge visual.
- Worktrees em `E:\Soulmon-wt` com junction `node_modules` → `D:\nm-cache\node_modules`; remover o link (`rm node_modules`, sem -r) antes de `git worktree remove`; sem `git stash`, sem `npm ci`.
- Comandos: `node node_modules/typescript/bin/tsc --noEmit`; `node node_modules/vitest/vitest.mjs run <caminhos>`.
- Worktrees p3-dino2 e p3-redil seguem em disco (limpar após merges).
