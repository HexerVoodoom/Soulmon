# Handoff P4: combate, Pesadelo, Arena, Torneio, Guerra de Clãs (06/12/2026)

Briefing para uma sessão nova. Nada aberto do lado do P4: todos os PRs dele estão mergeados (#1424, #1447, #1448, #1481, #1500). O único PR vivo que toca a área é o #1533 (sorteio sonho/pesadelo, dono P2).

## Objetivo da área
Combate em grupo (Pesadelo, Arena, Guerra de Clãs), Torneio e rankings. Regra de jogo e decisões ficam em `docs/REGISTRO-DE-DECISOES.md`; regras de negócio em `docs/manual/02-REGRAS-DE-NEGOCIO.md`.

## Arquivos-chave
- Pesadelo: `src/components/NightmareBattle.tsx`, `NightmareBattleHost.tsx`, `ritual/RitualKit.tsx` (prop `semMoldura`), `loading/EntradaCombate.tsx`, `src/utils/nightmares.ts` (`hasPendingNightmare`, `markFought`), `src/utils/nightmareWake.ts`, essência em `functions/api/_essences.js` (monotônica).
- Dano contínuo (DoT): `src/utils/combate/elementEffects.ts` (`DOT_POR_ELEMENTO`), `src/utils/combatFx.ts`, `src/components/games/useGroupBattle.ts`.
- Trava da ranqueada: `functions/api/_resetGeral.js` (`rankedFechado`, `RANKED_REABRE_MS`, `setTravaRanked`), `community.js`, `_rankings.js`, `rankings.js`, `TournamentPage.tsx`, `RankingPanel.tsx`.

## Estado
- Pesadelo: o convite abre direto, sem loading. O loading do Pesadelo roda UMA vez, dentro do `NightmareBattle`, só depois do "Encarar o pesadelo" (§P-PESADELO-LOADING-UMA-VEZ). A arte do Pesadelo mora nos modais de convite e pós-combate, não no loading (§P-PESADELO-ARTE). A vitória mostra a Essência de Pesadelo (`data-nightmare-essence`).
- DoT: 4 visuais por elemento (queimar, veneno, sangramento, maldição); mecânica e chances inalteradas (§P-DOT-4-VISUAIS).
- Torneio: cartões só com Honra; ranqueada reabriu em 02/12 00:01 BRT (§P-TORNEIO-TRAVA). A trava continua no código e é inócua depois da data.
- Guerra de Clãs: resultado em duas linhas (§P-GUERRA-RESULTADO).
- S48 (#1533, P2): `sleepOutcome(seed, fração)` decide sonho ou pesadelo ao abrir de manhã, uma vez por noite, gravado em `NightmareState.outcomes` (`"<dia>|dream"` ou `"<dia>|nightmare"`, máx 14). Substitui o ciclo de 6. O Pesadelo só lê o resultado: 'nightmare' abre o convite como hoje, 'dream' abre o sonho. Revisado do lado do Pesadelo sem conflito; o bug do regex de `outcomes` foi corrigido pela P2 em 80a5a4021.

## Regras que não podem ser revertidas
- Uma luta de Pesadelo por noite (`fought`); `markFought(..., false)` marca a noite sem contar ciclo.
- Essência só sobe (servidor monotônico); recompensas e lockouts não mudam com o sorteio.
- Identidade Soulmon NÃO entra em FX de ataque/status nem ícones de elemento (`docs/REGRA-IDENTIDADE-SOULMON.md`).
- Criatura só pelo Oráculo real; arte nova pelo ChatGPT/pipeline, nunca prompt à mão.
- Doc de módulo novo precisa entrar em `docs/manual/06-REFERENCIA/*` (testes `docsManual`/`docsSemMentira`); sem `arquivo:linha`.

## Cuidados
- Testes de render do Pesadelo mockam `./loading/EntradaCombate` (4 arquivos); o teste do loading usa timers falsos e `Image` stubada (`NightmareBattle.loadingUmaVez.render.test.tsx`).
- Worktree: `node_modules` é junction para `D:\nm-cache\node_modules`; dar `rmdir` na junction antes de remover o worktree.
