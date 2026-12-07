# Handoff P3 (Mercado / minijogos), 06/12/2026

**Objetivo:** fechar Redil, Combina 3 PvE mais curto e Calabouço só-chefe; Dolly não começou.

## Estado
- **Redil (#1522, `feat/p3-redil`):** código v8 pronto e testado, mas o dono NÃO aprovou ("blocos muito poluídos"). Aguarda arte nova dos 7 tiles conforme o brief de arte (tiles do Redil v2, fora do repo, nas capturas da P3). Quando a arte chegar: integrar em `src/assets/redil/` (webp 128x120) e recapturar 360x800. Não iterar o código antes da arte.
- **Combina 3 (#1532, `feat/p3-match3-facil`):** HP inimigo ×0,5 e HP do jogador PvE 359; Aventura ~24→14 jogadas, vitória ~55%; PvP intacto. Bits/min compensado em `M3_POINTS_PER_BIT` (160); ranking do servidor (`TIER_CUTS.match3`, `RANK_FAKE_TETO`) reescalado ×0,6. REGISTRO §S41b.
- **Calabouço (#1565, `feat/p3-calabouco-so-boss`):** 3 chefes, passos 1-4 sem combate, `ROGUE_FOE_RAMP` {1, 2} = 68,5% de conclusão simulada. REGISTRO §S38b. Pendente: playtest antes de nova calibração.
- **Corrida/Dino (#1535):** mergeado.
- **Dolly:** não iniciado; o Redil é a implementação das regras do dono.

## Regras
- Dúvidas ao dono só por modal (via orquestradora); PRs sem auto-merge; capturas 360x800 antes de merge visual.
- Worktrees em `E:\Soulmon-wt` com junction `node_modules`; sem `git stash`, sem `npm ci`.
- Verificação: `node node_modules/typescript/bin/tsc --noEmit` e `node node_modules/vitest/vitest.mjs run <caminhos>`.
