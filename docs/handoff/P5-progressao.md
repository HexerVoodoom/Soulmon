# Handoff P5 (progressão, poção, cristal, conquistas, energia) — 06/12/2026

**Objetivo da área:** o que o jogador ganha e como evolui: poção elemental, cristal de evolução, conquistas em níveis, energia.

## Estado por PR (todos sem auto-merge, dono autoriza)
| PR | O que é | Estado |
|---|---|---|
| #1554 `p5/cristal-travado` | cristal sem arte de reserva: tentativa 7 min, 2 falhas avisam, retry a cada 10 min persistido (`fails`/`next`) | CI verde, falta OK do dono; exe só pela sessão Steam |
| #1557 `p5/gen-fail` | protocolo de falha: `POST/GET /api/gen-fail`, KV `genfail:`, `/gm/falhas`, alerta push | empilhado no #1554 (retargetar p/ main depois); aprovado 06/12 |
| #1553 `p5/pocao-cena` | poção elemental como cena de cristal (mecânica intacta) | visual: capturas 360 refeitas pendentes; copy do critic em decisão do dono |
| #1531 `p5/conquistas-novas` | 7 conquistas novas + mega-form/torneio | rebaseado em main 06/12; emblemas de arte NÃO integrados (só com OK do dono) |
| #1534 `p5/conquistas-noites` | rest-nights + 5 decorações nível 3 | empilhado no #1531; retargetar p/ main quando o #1531 entrar |
| #1523 `p5/energia-minigame-1` | Cenário B da S46: minigame gasta 1 energia, tickets ocultos (`FUN_TICKETS_ATIVAS=false`) | rebaseado; falta captura do Salão (visual) |

## Regras que não se revertem
- Poção: cosmética, mesmo estágio/progresso, forma `<estágio>@<elemento>`, cancelar não consome. Não repete sozinha (dono 06/12).
- Cristal: NÃO existe arte de reserva; nunca "seguir sozinho". Timeout 7 min / retry 10 min / aviso na 2ª falha, sem culpa.
- Servidor de falha só guarda metadado (sem e-mail/prompt/imagem).

## Abertos
- Copy do critic na poção (popup nomeando o elemento, card final, texto de falha sem "arte", Cancelar volta à mochila, volta ao app durante a espera): decisão do dono.
- Causa real no servidor do travamento do exe: hipótese (sem log). Ver `[sprite] sem resposta` / `[cristal] geração falhou` no console do exe e `/gm/falhas`.
- Vitral/Noite estrelada para `isPlano12Meses`; PR3b (fundos Feira/Oficina, moldura quebra-cabeça).

## Docs
`docs/design/POCAO-ELEMENTAL-CENA.md`, `docs/design/PROTOCOLO-FALHA-GERACAO.md`, `docs/SPEC-S46-ENERGIA-SOBRANDO.md`, REGISTRO §P5-POCAO-CENA / §P5-CRISTAL-TRAVADO / §P5-GEN-FAIL.
Worktrees em `E:\Soulmon-wt\p5-*` (remover link `node_modules` antes). Lock `D:\locks\wt-add` obsoleto: o dono decide.
