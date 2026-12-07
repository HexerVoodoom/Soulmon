# Handoff: Planejar o dia (06/12/2026)

## Estado
- **#1563 (mergeado):** formato `plano` no Caderno, com 3 prioridades (o quê, quando, onde). Continua acessível pelo Caderno.
- **#1566 (F1):** grade do dia.
  - Dados em `GameState.agenda`: `src/utils/agendaSave.ts`, mais `functions/api/_agenda.js` com teste de paridade.
  - Tela: `src/components/AgendaSheet.tsx`.
  - O hábito `proposito-planejar-dia` abre a grade e conta 1x/dia ao tocar em "Plano ok" ou ao ajustar algo.
  - Adoção única via `agendaSeeded`. Removido não volta; com a cota cheia, não insiste.
  - Atividades da grade são separadas de hábitos e tasks: sem check, sem pontos, sem vínculo.
- **Discovery:** `docs/discovery/planejar-dia/` (00–06 + README com todas as decisões do dono).
- **Sapo/grilo:** spec em `docs/specs/SPEC-SAPO-GRILO-COMPROMETER.md`, sem código. Decisões já tomadas:
  - 1 de cada por dia;
  - vale em tarefa e em hábito;
  - chaves creditadas ao salvar;
  - fluxo "Começar o dia" → "Comprometer-se com o dia";
  - tutorial na 1ª vez, pulável.

## Próximos passos
1. **F2:** ícone de calendário no hábito feito, mais o modal do dia (passado e o que vem). Contadores agregados de uso (métrica nova revisada; o dono adiou para cá).
2. **F3:** notificação opt-in por atividade, via `SoulmonAlarm` existente. Teto ~5/dia; após 3 descartes, pergunta se quer desligar. Na web, sem aviso.
3. **F4:** Google Agenda. Escrita em agenda "Soulmon" separada (`calendar.app.created`); leitura só de livre/ocupado (`freebusy`). Integração desligada por padrão. Confirmar a classificação dos escopos no console do Google Cloud.
4. **Sapo/grilo:** implementar após o OK do dono na spec. Depende do #1541 e do #1540. Pedido de arte à P6 (sapo, grilo e mão com luva).

## Pendências conhecidas
- Visual da grade não conferido em aparelho.
- Seed sem teste de render no App; só a função pura está testada.
- Faixa 23h–24h grava 23:59.
- Save local velho, antes do sync, pode semear de novo (mesmo risco do `dayPlan`).
