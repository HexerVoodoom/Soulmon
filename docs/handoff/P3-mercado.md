# Handoff P3 (Mercado / minijogos), 06/12/2026

**Objetivo:** fechar Redil, Combina 3 PvE mais curto e Calabouço só-chefe. Dolly (S38b) = Redil, no ar.

## Estado
- **Redil (#1522 + #1593):** código v8 no ar; #1593 troca os 5 tiles pela arte v6c aprovada pelo dono (`E:\Soulmon-assets\redil-v4\`, gerada por `v6.mjs`, webp lossless 128x120). `fundo.webp` mantido.
- **Combina 3 (#1532, `feat/p3-match3-facil`):** HP inimigo ×0,5 e HP do jogador PvE 359; Aventura ~24→14 jogadas, vitória ~55%; PvP intacto. Bits/min compensado em `M3_POINTS_PER_BIT` (160); ranking do servidor (`TIER_CUTS.match3`, `RANK_FAKE_TETO`) reescalado ×0,6. REGISTRO §S41b.
- **Calabouço (#1565, `feat/p3-calabouco-so-boss`):** 3 chefes, passos 1-4 sem combate, `ROGUE_FOE_RAMP` {1, 2} = 68,5% de conclusão simulada. REGISTRO §S38b. Pendente: playtest antes de nova calibração.
- **Corrida/Dino (#1535):** mergeado.
- **Dolly (S38b):** é o Redil; nada separado a fazer.

## Regras
- Dúvidas ao dono só por modal (via orquestradora); PRs sem auto-merge; capturas 360x800 antes de merge visual.
- Worktrees em `E:\Soulmon-wt` com junction `node_modules`; sem `git stash`, sem `npm ci`.
- Verificação: `node node_modules/typescript/bin/tsc --noEmit` e `node node_modules/vitest/vitest.mjs run <caminhos>`.
