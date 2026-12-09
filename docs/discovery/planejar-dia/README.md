# Planejar o dia: discovery consolidado (06/12/2026)

Arquivos: 00 demanda · 01 discovery · 02 benchmark · 03 comportamento · 04 arquitetura · 05 segurança · 06 skeptic.

## Convergências
- Problema: o jogador tem "o quê" sem "quando". Ainda é hipótese; não há dado de uso.
- Diferencial: grade + plano que se remonta sozinho + sem punição + ligado ao jogo. A agenda sozinha é paridade de mercado.
- Atividades da grade nunca são marcadas. Só o hábito "Planejar o dia" fica feito e mostra o ícone de calendário (resolve D-08 x D-11).
- Recompensa igual a uma task, 1x/dia, pelo ato de planejar e nunca por bloco.
- Notificação opt-in, por atividade, com teto. Usa o alarme nativo que já existe (`SoulmonAlarm`); na web não há aviso.
- O campo novo no save se chama `agenda` (`dayPlan` já é o "Reafirmar o dia").
- Dado da agenda: nunca vai para IA, chat, telemetria ou guilda; token só no aparelho.

## Conflitos para o dono
1. Agenda externa: agenda do aparelho (CalendarContract, sem OAuth, só Android, lê tudo) x OAuth `calendar.app.created` + `freebusy` (agenda "Soulmon" separada, mais restrito, pode exigir verificação) x adiar.
2. Escopo do 1º lançamento: o pedido completo em fases x o MVP enxuto do skeptic (sem notificação e sem agenda).
3. Padrão para todos: conta existente já adotada x convite único.
4. Confirmação diária do plano recorrente (risco de repetir os check-ins).

## Fases propostas
F0 dados existentes + consulta das hipóteses → F1 grade + recorrência (G) → F2 ícone + visão do dia (P) → F3 avisos (P/M) → F4 agenda externa (M) → depois: Caderno→atividade, Oficina de Foco, bônus.

## Decisões do dono (06/12/2026, modal)
- Escopo: pedido completo em fases (F1 grade + recorrência → F2 ícone + visão do dia → F3 notificação → F4 agenda), medindo entre elas.
- Agenda: conta Google com agenda "Soulmon" separada (`calendar.app.created`) para escrever + `freebusy` para ler ocupado/livre, sem títulos.
- Padrão: conta nova e existente já vêm com o hábito adotado, aviso único, remover com 1 toque, removido nunca volta. Notificação e agenda desligadas até o jogador ligar.
- Recorrência aparece pronta, sem confirmação obrigatória. O hábito conta como feito quando o jogador abre o plano do dia e confirma ("Plano ok"), 1x/dia; criar ou apagar compromisso não marca (PD-9, 08/12/2026).
- Medição: contadores agregados sem conteúdo (n.º de blocos, dias com plano, task feita dentro de uma faixa) liberados.
- Bônus: nenhum por enquanto.
- PR #1563 (3 prioridades no Caderno): mantido junto com a grade.
- F1 liberada.
- Esclarecimento (06/12/2026): atividades da grade são separadas de hábitos e tasks. Hábitos/tasks são o que o jogador desenvolve e pontuam; a grade é só "o que fazer em cada horário" (ex.: arrumar a casa, ir pra escola), sem check, sem ponto, sem vínculo com task. Cai o contador "task feita dentro de uma faixa".
- Após a F1 (06/12/2026): contadores de uso ficam para a F2, com métrica agregada nova e revisada. Conta existente com cota de hábitos cheia: não insistir; o hábito fica marcado como oferecido e pode ser adotado pelo catálogo.
