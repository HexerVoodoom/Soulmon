# Handoff P2 (Home e produtividade: hábitos, Stroll, sono/sonhos) — 07/12/2026

**Objetivo da área:** a Home como lista do dia. Hábitos e tarefas com nível de catálogo, o Passeio (Stroll) como tarefa da Home, as sugestões de fim de semana e o sono com o sonho da noite.

## Estado (tudo na main, nenhum PR aberto)
| PR | O que entrou |
|---|---|
| #1573 | hábitos PR1 (pop-ups centrais, Excluir com confirmação), Começar o dia, Stroll como tarefa one-shot na Home |
| #1579 | follow-up do antislop do #1573 (estado do convite de fim de semana, `weekendInvite` na fila central, teste de roteamento `isStrollTaskId`) |
| #1580 | hábitos PR2: convite de nível (subir/deixar mais leve), `catalogLevelSignal` |
| #1581 | sonho lendário no `DREAM_CATALOG` (31 cenas) |
| #1582 | S48: resultado do sono |
| #1585 | DreamScene: sonho em tela cheia (S47), com × e Escape, no mesmo slot `nightmare` do Pesadelo |
| #1586 | docs `SKINS-HOME.md`: obtenção decidida e expiração |

## Pendências reais (nada iniciado)
- **PR3, meta por nível:** `levels[n].meta` no catálogo estático (tabela da `docs/design/habitos/SPEC-v5` §2), linha "LV2 · 5.000 passos" e a proposta de `stepGoal`.
- **PR3b, valor feito no check:** `HabitRhythm.valores`, `ValorFeitoModal`, clamp no servidor com teste de paridade. Coordenar com o auto-check de `tarefaLink.ts` (`steps.today`).
- **PR6, servidor (dia atípico):** `_diaAtipico.js`, `clampDiaAtipico`, teste de paridade e checagem de delta em evolutionPoints/foodInventory. **Tem que estar em produção antes do PR5.**
- **PR5, cliente:** depende do PR6 no ar.
- **PR4, jornal LV3:** BLOQUEADO pela compliance (CVV 188). Só com o OK do dono e o parecer.
- **Sugestões de fim de semana:** o dono ainda não aprovou as 8 sugestões, nem o mapeamento de categoria por chip, nem o toast "Agora você está no LV{n}." (que está fora do COPY-v2).
- **"Criar outra?":** depois de salvar, o convite de fim de semana reabre em `mode="more"` com o mesmo id `weekendInvite` (`docs/FILA-DE-MODAIS.md`). Falta validar o fluxo no aparelho e a copy com o dono.

## Regras que não se revertem
- Toda nova tela modal entra pela fila central (`utils/presentationQueue.ts`, `docs/FILA-DE-MODAIS.md`). O Pesadelo e o DreamScene dividem o slot `nightmare` (contrato `qa2.nightmareLose`).
- Textos: só `tx('pt','en')` com literais (contrato `i18nKeys`). Campo de catálogo PT/EN usa `pick(item, 'campo')`. Nos testes, `setTxLanguage(language)` antes de renderizar.
- CSS só em `src/index.css`, e tamanho de fonte nunca inline (`ds.regua`).
- Tarefa derivada do Stroll: id com prefixo `stroll:`. Concluir passa por `concluirPasseio`, nunca por `setHoldDone`.
- Convite de nível: no máximo 1 por dia, com janela de 21 dias para subir e de 7 dias para descer. Dia perdoado (escudo ou ausência) não conta.
- Sem force-push: cada rebase vira uma branch nova e um PR novo. Conflito no REGISTRO: manter as duas entradas. Ao editar arquivo por script no Windows, manter LF (CRLF quebra contratos que leem a fonte).

## Capturas e worktrees
Capturas 360x800 e 320/360 em PT/EN ficam em `E:\Soulmon-assets\capturas-p2\`. Faltam as do DreamScene e as do convite de nível do PR2.
Worktrees em `E:\Soulmon-wt\p2-*`. Para remover, apagar antes o link `node_modules` (junction para `D:\nm-cache\node_modules`).
