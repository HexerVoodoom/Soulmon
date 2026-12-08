# Handoff P2 (Home e produtividade: hábitos, Stroll, sono/sonhos) — 07/12/2026

**Objetivo da área:** a Home como lista do dia. Hábitos e tarefas com nível de catálogo, o Passeio (Stroll) como tarefa da Home, as sugestões de fim de semana e o sono com o sonho da noite.

## Estado (na main; #1606 com auto-merge)
| PR | O que entrou |
|---|---|
| #1573 | hábitos PR1 (pop-ups centrais, Excluir com confirmação), Começar o dia, Stroll como tarefa one-shot na Home |
| #1579 | follow-up do antislop do #1573 (estado do convite de fim de semana, `weekendInvite` na fila central, teste de roteamento `isStrollTaskId`) |
| #1580 | hábitos PR2: convite de nível (subir/deixar mais leve), `catalogLevelSignal` |
| #1581 | sonho lendário no `DREAM_CATALOG` (31 cenas) |
| #1582 | S48: resultado do sono |
| #1585 | DreamScene: sonho em tela cheia (S47), com × e Escape, no mesmo slot `nightmare` do Pesadelo |
| #1586 | docs `SKINS-HOME.md`: obtenção decidida e expiração |
| #1596 | hábitos PR3: `levels[n].meta`, linha "LV2 · 5.000 passos", `stepGoal` só sobe |
| #1599 | PR6 servidor do dia atípico: `_diaAtipico.js`, `clampDiaAtipico` no `save.js`, paridade com `src/utils/diaAtipico.ts`. NO AR em 07/12 (`diaAtipico` no bundle de produção) |
| #1602 | PR3b valor feito: `HabitRhythm.valores`, `ValorFeitoModal` (fila `valorFeito`), `clampHabitValores` + paridade, `diasSeguidosAbaixoDaMeta(meta)` |
| #1606 | PR5 dia atípico no cliente: `DiaAtipicoModal` (fila `diaAtipico`), proteção na virada (ileso e `poupou` sem gastar escudo, `protectDaySemGastar`), `pts` no medidor sob o teto, lembrete de dormir web trocado pela pergunta (silencioso, `diaAtipicoCopy`), usos em Configurações |

## Pendências reais
- **PR5b, comida neutra do dia atípico (BACKLOG, 07/12):** item novo sem categoria e sem atributo (SPEC-v5 §4.3) = arte (fila `docs/ASSETS-A-GERAR.md`), nome, inventário e chave aceita pelo servidor. **Feito em 08/12 (D-33):** `🫓` Pão simples, +1 por dia atípico respondido.
- **Push do dia atípico no worker/alarme nativo:** hoje só o poll web troca o lembrete pela pergunta; o worker não sabe o que foi marcado e é deploy manual.
- **Delta de crédito:** o servidor não limita `evolutionPoints`/`foodInventory` em nenhum caminho (pendência de economia, corpo do #1599).
- Desmarcar com valor 0 não existe. `hydrateRhythm` descarta `lastShieldAt` (pré-existente).
- **PR4, jornal LV3:** FEITO sem o CVV 188 (dono, 07/12: "se não tiver o CVV 188, vai sem mesmo"; REGISTRO §HAB-PR4-JORNAL). Pendente: guardar os N campos gravar `HabitRhythm.valores` (jornal ainda "marcar cumpre").
- **Sugestões de fim de semana:** o dono ainda não aprovou as 8 sugestões, nem o mapeamento de categoria por chip, nem o toast "Agora você está no LV{n}." (que está fora do COPY-v2).
- **"Criar outra?":** depois de salvar, o convite de fim de semana reabre em `mode="more"` com o mesmo id `weekendInvite` (`docs/FILA-DE-MODAIS.md`). Falta validar o fluxo no aparelho e a copy com o dono.

## Regras que não se revertem
- Toda nova tela modal entra pela fila central (`utils/presentationQueue.ts`, `docs/FILA-DE-MODAIS.md`). O Pesadelo e o DreamScene dividem o slot `nightmare` (contrato `qa2.nightmareLose`).
- Textos: só `tx('pt','en')` com literais (contrato `i18nKeys`). Campo de catálogo PT/EN usa `pick(item, 'campo')`. Nos testes, `setTxLanguage(language)` antes de renderizar.
- CSS só em `src/index.css`, e tamanho de fonte nunca inline (`ds.regua`).
- Tarefa derivada do Stroll: id com prefixo `stroll:`. Concluir passa por `concluirPasseio`, nunca por `setHoldDone`.
- Dia atípico: o pop-up abre SÓ do lembrete de dormir até 23:59 (dia LOCAL, `playerDayIso(d, undefined)`, a mesma chave da virada); de madrugada ou na manhã seguinte não abre. Decisão do DONO, 07/12/2026.
- Dia atípico: "ileso" NÃO zera perda de corações (linha vermelha #17 da virada: nenhum perdão novo sem a decisão D4); só protege os hábitos.
- Convite de nível: no máximo 1 por dia, com janela de 21 dias para subir e de 7 dias para descer. Dia perdoado (escudo ou ausência) não conta.
- Sem force-push: cada rebase vira uma branch nova e um PR novo. Conflito no REGISTRO: manter as duas entradas. Ao editar arquivo por script no Windows, manter LF (CRLF quebra contratos que leem a fonte).

## Capturas e worktrees
Capturas 360x800 e 320/360 em PT/EN ficam em `E:\Soulmon-assets\capturas-p2\`. Faltam as do DreamScene e as do convite de nível do PR2.
Worktrees em `E:\Soulmon-wt\p2-*`. Para remover, apagar antes o link `node_modules` (junction para `D:\nm-cache\node_modules`).
