# Parecer do alpha-skeptic (06/12/2026)

Elo mais fraco: o pacote não tem como medir se a feature funcionou. O D-08 tira o "feito", a segurança veta telemetria da agenda e o H1 depende de um vínculo bloco↔task que o modelo de dados não guarda.

| Dimensão | Classe | Objeção |
|---|---|---|
| Problema | Fixável | "Não sei quando fazer" é hipótese do dono, sem conduta observada → Fase 0 |
| Mensurabilidade | Fatal para o gate | H1/H2/H3 não têm consulta possível → contadores agregados sem conteúdo |
| Viabilidade | Fixável | CalendarContract lê tudo e a Play cobra justificativa; aviso só no Android → medir a parcela Android |
| Privacidade | Fixável | D-10 ("lê ao começar a planejar") contradiz o opt-in por botão |
| Retenção | Fatal se "confirmar todo dia" | Recria o ritual dos check-ins desligados em 14/10 |
| Escopo | Fixável | F1 com esforço G antes de provar a premissa; fases divergem entre os docs |
| Recompensa | Fixável | Confirmar sem editar vira botão de moeda |
| Padrão para todos | Fixável | Semear em conta existente gera remoção irritada = sinal falso |

MVP defensável: Fase 0 → grade local + recorrência por dias da semana, que aparece pronta sem confirmar → hábito marca ao criar/editar bloco (1x/dia, com teto) → ícone no hábito abre a grade → padrão só para conta nova, convite único para as existentes → contadores agregados.
Cortar do MVP: notificação, agenda externa, categoria, overrides, confirmedDay, reação da criatura, bônus.
Limite: não leu código; a parcela Android do público não foi verificada.
