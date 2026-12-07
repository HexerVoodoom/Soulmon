# Planejar o dia: benchmark

Data da coleta: 06/12/2026. Demanda: `00-demanda.md` (D-01 a D-12). Método: busca web + leitura de página oficial quando abriu. Nada foi instalado nem testado no aparelho: tudo é leitura de documentação, loja de apps e imprensa.

Credibilidade: oficial/primária 0.8-0.9 · imprensa especializada ~0.6 · blog/fórum/review de usuário/blog de concorrente ≤0.4. Afirmação só com fonte <0.6 está marcada `[indício]`.

## 1. Escopo

- Capacidade comparada: planejar o dia em grade de horário (criar bloco, recorrência, "plano de ontem vira hoje", notificação, agenda externa, onboarding, fadiga de configuração, gamificação).
- Concorrentes: 10 pedidos. De fora do setor "agenda", mas com o mesmo job de "dia planejado + gamificação": Habitica, Finch, Fabulous, Routinery.
- Critério: o que o jogador do Soulmon percebe, não lista de feature.

## 2. Registro por produto

Convenção: **Fonte** [score]. "Não achei" = busquei e não encontrei.

### Structured
- Criar bloco: linha do tempo visual do dia, arrastar e soltar; cor e ícone; subtarefas. Linguagem natural em beta (detecta data, hora, duração, repetição em EN/DE/FR/ES). Fonte: [App Store, Structured](https://apps.apple.com/app/structured-daily-planner/id1499198946) [0.8], 06/12/2026.
- Recorrência: tarefas e rotinas recorrentes só no Pro. Mesma fonte.
- "Ontem vira hoje": "Replan" reagenda tarefas perdidas, só Pro. Mesma fonte. Existe também Inbox para capturar e agendar depois.
- Notificações: custom só Pro; lembrete de planejamento da manhã separado do lembrete de atraso. Mesma fonte.
- Agenda: conectar calendários e Lembretes é Pro. Google Calendar: não confirmado; um review pede a integração [indício]. Direção (leitura/escrita): não achei.
- Onboarding/fadiga: não achei fonte. Lado positivo: Inbox + Replan tiram a obrigação de reorganizar à mão.
- Gamificação: nenhuma descrita (sem pontos, selos, streak). Só som de check em reviews [0.4].
- Leitura: o que é "plano persistente" (recorrência + replan) fica atrás de paywall. Preço de lista: lifetime US$ 99,99, mensal US$ 2,99 a 7,99 (loja; varia por região).

### Tiimo
- Criar bloco: planner visual colorido, arrastar e soltar. Fonte: [App Store, Tiimo](https://apps.apple.com/app/1480220328) [0.8], 06/12/2026.
- Agenda: FAQ diz que dá para "importar" calendários Google, iCloud e Outlook; não diz se é uma via ou duas. Fonte: [FAQ Tiimo](https://tiimoapp.com/faq) [0.8]. Reviews pedem sync de duas vias e exportar tarefa para a agenda externa, ou seja, hoje parece importação [indício, 0.4].
- Notificações: o FAQ linka um guia sobre lembretes "sem fadiga de alerta" (o guia em si não abriu). Reviews: bugs de notificação no relógio e eventos do Google não aparecendo [0.4].
- Recorrência, "ontem vira hoje", onboarding, gamificação: não achei (a FAQ não cobre).
- Plano grátis: "seleção de ferramentas"; trial de 7 dias só no anual. Mesma FAQ.

### Sunsama
- Criar bloco: "timeboxing" cria evento no Google, Outlook ou Apple Calendar conectado; estimar o tempo antes dá a duração ao evento. Fonte: [Sunsama, timeboxing](https://help.sunsama.com/docs/getting-started/basics/timeboxing-the-basics) [0.9], 06/12/2026.
- Agenda: sync de duas vias com o Google Calendar. Fonte: [Sunsama, integração](https://www.sunsama.com/integrations/google-calendar) [0.9]. Não copia entre agendas externas (roadmap) [0.9].
- "Ontem vira hoje": tarefa não concluída rola para o dia seguinte à meia-noite; dá para marcar como feita arrastando para a coluna de ontem. Fonte: [FAQ de timeboxing](https://help.sunsama.com/docs/usage-guides/timeboxing/timeboxing-faqs) [0.9]. Ritual de fim de dia (revisar o que fez e adiar) vem de [review de terceiro, dupple](https://dupple.com/reviews/sunsama) [0.4] `[indício]`.
- Recorrência: existe página própria de tarefas recorrentes no manual (não li o conteúdo). Fonte: [manual](https://help.sunsama.com/docs) [0.9].
- Notificações, onboarding, gamificação: não achei.

### Google Calendar (visão do dia)
- Criar bloco: desde nov/2025 dá para "reservar tempo" para uma tarefa escolhendo um slot vazio; a tarefa continua na lista e lembra até concluir. Fonte: [Workspace Updates, nov/2025](https://workspaceupdates.googleblog.com/2025/11/block-time-for-tasks-google-calendar.html?m=1) [0.9]; confirmação em [TechRepublic](https://www.techrepublic.com/article/news-google-calendar-update-built-in-task-scheduling/) [0.6].
- Recorrência: tarefas repetem por dia/semana/mês/ano; só um número limitado de próximas ocorrências aparece na grade; tarefa compartilhada e subtarefa não repetem. Fonte: [Ajuda Google](https://support.google.com/tasks/answer/12132599?hl=en) [0.9].
- Tarefa sem hora fica na barra "o dia todo"; com hora entra na grade. Notificação de prazo: 9h locais. Fonte: [Ajuda Google, tarefas](https://support.google.com/calendar/answer/9901136?hl=en-uk) [0.9].
- Gamificação, onboarding: não se aplica / não achei.
- Leitura: é a fonte de verdade da agenda do jogador. O Soulmon precisa conviver com ela, não substituí-la.

### Todoist
- Criar bloco: arrastar tarefa sem hora para o calendário dá data, hora e 30 min por padrão; Quick Add aceita linguagem natural. Fonte: [Todoist, time blocking](https://todoist.com/help/articles/time-blocking-in-todoist-d6Pf1uTpc) [0.9] e [integração com calendário](https://todoist.com/help/articles/use-calendar-with-todoist-rCqwLCt3G) [0.9]; resumo via busca, não li o artigo inteiro.
- Agenda: duas vias com Google Calendar, rotulada "Experimental" pela própria Todoist. Limites: mudar "só este evento" de uma série não volta para a tarefa; reagendar uma ocorrência de tarefa recorrente não atualiza o evento recorrente. Mesmas fontes.
- Recorrência, notificação, gamificação: existem no produto, mas não verifiquei nesta rodada; não achei fonte aqui.

### TickTick
- Agenda: assinatura de calendário (URL iCal) que mostra tarefas no Google Calendar, essencialmente uma via; trazer eventos do Google para dentro do TickTick é recurso Pro. Não achei sync nativo de duas vias; as saídas são scripts, Zapier, IFTTT. Fonte: [blog TickTick](https://blog.ticktick.com/2013/11/12/subscribe-ticktick-tasks-in-your-calendar-app/) [0.7, 2013, datada] e [Zapier](https://zapier.com/apps/google-calendar/integrations/ticktick) [0.4]. Precisa rechecar no app.
- Resto: não achei.

### Habitica
- Recorrência: "Daily" repete a cada X dias/semanas/meses/anos ou em dias da semana escolhidos. Fonte: [Habitica Wiki](https://habitica.fandom.com/wiki/FAQ) [0.4] `[indício]`.
- "Ontem vira hoje": o dia vira à meia-noite local por padrão (existe início de dia customizado; não achei doc oficial). Daily não feita causa dano ao personagem e ao grupo; o dano cresce se a tarefa estava em sequência; Pousada (Inn) pausa o dano. Fonte: [Habitica Wiki, Auto Cron](https://habitica.fandom.com/wiki/Auto_Cron) [0.4] `[indício]`.
- Agenda e horário: o Daily não tem hora nem grade; não achei integração de agenda.
- Leitura: gamificação punitiva sobre recorrência. É o oposto do D-08 (aqui não existe "não feito").

### Finch
- Streaks, lembretes gentis e mini-metas são parte do desenho. Fonte: [Finch, Our Approach](https://help.finchcare.com/hc/en-us/articles/37935669335309-Our-Approach-to-Self-Care) [0.8], 06/12/2026.
- Metas por período do dia (manhã/tarde/noite) [0.6, imprensa: Engadget/Android Authority]. Tom "sem vergonha" também por imprensa [0.6]: [Engadget](https://www.engadget.com/apps/this-self-care-virtual-pet-is-helping-me-get-my-act-together-160027169.html).
- Fadiga de configuração: um revisor se disse exausto da personalização e outro pede que metas se repitam sozinhas [0.4] `[indício]`.
- Agenda externa, grade de horário: não achei.

### Fabulous
- Onboarding: curto, baseado em compromisso (marcar que vai fazer as 3 metas da rotina da manhã). Crítica de que o fluxo viola regras de design comportamental. Fonte: [The Behavioral Scientist](https://www.thebehavioralscientist.com/articles/fabulous-app-product-critique-onboarding) [0.4, análise de blog] `[indício]`.
- Notificação: alerta antes de cada hábito no horário que o usuário define. Diário organizado em manhã/tarde/noite. Fonte: [App Store, Fabulous](https://apps.apple.com/US/app/id1203637303) [0.8]; [Google Design](https://design.google/library/engagement-is-fabulous-health-app) [0.7] (não li o texto).
- Estrutura: "jornadas" que adicionam um passo por dia, que é uma forma de evitar montar a rotina inteira de uma vez.
- Agenda externa: não achei.

### Routinery
- Timer de rotina iniciado a partir da lista; aviso por vibração, som ou voz (TTS) e push; permite pausar, pular, ajustar tempo e incluir tarefa na hora. Fonte: [App Store, Routinery](https://apps.apple.com/us/app/routine-planner-habit-tracker/id1450486923) [0.8], 06/12/2026.
- Reviews: parou de notificar no Apple Watch; não avança sozinho para o próximo hábito [0.4] `[indício]`.
- Agenda externa, recorrência, gamificação: não achei. (Atenção: a busca por "Routine" trouxe outro app, routine.co, que não é o pedido. Não usei.)

### Akiflow
- Criar bloco: arrastar e soltar no calendário. Sync de duas vias em tempo real com Google Calendar, multi-calendário. Fonte: [Akiflow, Help](https://product.akiflow.com/articles/2191179-google-calendar) [0.8]; vendor escrevendo sobre si no blog [0.4]. Sync de duas vias é afirmação do próprio fornecedor.
- Recorrência e rollover: não achei fonte clara.

### Amie
- Agenda: sync de duas vias em tempo real com Google Calendar (eventos; apagar num lado apaga no outro). Fonte: [Amie, doc](https://amie.so/documentation/google-calendar-integration) [0.8].
- To-dos ao lado dos eventos, arrastados para virar bloco; IA agenda to-dos soltos nos buracos. Se o bloco de to-do volta ao Google: não confirmado. Fonte: [amie.so](https://amie.so/best/calendar-apps) [0.8, marketing]. Changelog (fev/2026): sync de duas vias de to-dos com Apple Reminders; não achei equivalente para Google Tasks.
- Tom "joyful"/social: [TechCrunch 2022](https://techcrunch.com/2022/03/17/amie-is-a-new-calendar-app-with-a-social-twist) [0.6]. Gamificação por pontos: não achei.

## 3. Quadro-resumo

| Produto | Bloco na grade | Recorrência | Ontem vira hoje | Agenda Google | Gamificação |
|---|---|---|---|---|---|
| Structured | arrastar | Pro | Replan (Pro) | conectar (Pro); direção não achei | nenhuma achada |
| Tiimo | arrastar | não achei | não achei | importa; escrita `[indício]` não | não achei |
| Sunsama | timebox = evento | manual tem | rola à meia-noite | duas vias | não achei |
| Google Calendar | slot vazio vira bloco | sim, limite de próximas ocorrências | n/a | é a própria | n/a |
| Todoist | arrastar, 30 min | não verificado | não verificado | duas vias (experimental) | não verificado |
| TickTick | não verificado | não verificado | não verificado | assinatura, uma via | não verificado |
| Habitica | sem hora | dias da semana | dano à meia-noite | não achei | punitiva |
| Finch | por período do dia | pedido de usuário | não achei | não achei | pet + streak gentil |
| Fabulous | por período do dia | rotina diária | não achei | não achei | jornadas |
| Routinery | timer de rotina | não achei | não achei | não achei | não achei |
| Akiflow | arrastar | não achei | não achei | duas vias | não achei |
| Amie | arrastar to-do | não achei | não achei | duas vias (eventos) | não achei |

## 4. Paridade de mercado (todos ou quase todos têm; ausência custa caro)

1. Criar bloco tocando/arrastando na grade do dia, com cor ou ícone (Structured, Tiimo, Todoist, Akiflow, Amie, Google).
2. Mostrar eventos da agenda do usuário no mesmo dia (Structured, Tiimo, Sunsama, Akiflow, Amie, Todoist).
3. Recorrência por dia da semana (Google, Habitica, Structured; as outras não verifiquei, mas é item básico `[suposição]`).
4. Lembrete no horário (Fabulous, Routinery, Structured, Google).
5. Duração padrão curta ao criar (Todoist 30 min; Sunsama pede estimativa) e sobreposição visível em agenda (Google Calendar mostra eventos sobrepostos lado a lado `[suposição: conhecimento geral, sem fonte]`).

Tudo isto cobre D-02, D-03, D-04, D-05, D-06 e D-10 (parte de leitura). Não é diferencial.

## 5. Diferencial possível (só um tem, ou ninguém tem, e o jogador percebe)

| Diferencial | Quem tem hoje | Observação |
|---|---|---|
| Plano recorrente montado de manhã, jogador só confirma ou ajusta (D-07) | Structured tem em Pro com Replan; Sunsama rola tarefa | O padrão existe. O ineditismo está em ser grátis e em estar dentro de um jogo. |
| Grade do dia dentro de app de criaturas, sem checklist (D-08) | ninguém achado | Dos 12, os com grade (Structured, Tiimo, Sunsama) não têm mundo de jogo; os de jogo (Habitica, Finch) não têm grade com horário. |
| Dia visto como "o que passou e o que vem" no momento da conquista (D-11) | não achei equivalente | Ver gap abaixo. |
| Sem punição por dia vazio ou plano ignorado | Finch (tom gentil) | Habitica faz o contrário. O Soulmon já decidiu não marcar feito (D-08). |

## 6. Gaps e o teste do não-problema

| Gap | Por que está aberto (hipótese) | Veredito |
|---|---|---|
| Nenhum concorrente com grade de horário + mundo/criatura/gamificação | Gamificação (Habitica/Finch) é de hábito, e planner (Structured/Tiimo) é de produtividade; público e monetização separados. É de nicho, não é proibido nem caro. | Gap real, mas também pode ser "não importa" para quem quer só agenda. Hipótese a validar com o dono (ver dúvida 4). |
| Escrever na agenda externa a partir de app com gamificação | Caro: exige escopo OAuth sensível do Google e manutenção de sync (Todoist chama a própria de "experimental"; Routine.co tem issues públicos de sync parado). Também é risco de produto. | Gap por ser caro, não por ser desimportante. Cuidado. |
| Recorrência com ontem→hoje sem ritual de revisão | Sunsama e Structured exigem ritual ou Pro. Falta de oferta grátis é decisão de monetização. | Não é impedimento técnico. |
| Plano visto num modal "antes e depois" | Ninguém achado. `[suposição]` não existe porque produtividade quer "hoje", não histórico. | Gap provável de "não importa". Testar com usuário antes de investir. |

## 7. Tese de diferenciação (1 linha)

"No Soulmon o plano do dia é a rotina que já se monta sozinha ao amanhecer, sem checklist, sem punição, ligado à agenda que o jogador já usa, e o que ele faz vira a história da criatura."

Teste da cópia em 3 meses: Structured, Tiimo ou Sunsama copiam grade, recorrência e Google em 3 meses; não copiam o vínculo com o progresso do jogo (criaturas, loja, Oficina de Foco). Ou seja, a defesa não está na agenda, está em ligar a agenda ao jogo. Se a tese depender só da grade, **não sobrevive**: paridade.

## 8. Armadilhas observadas

1. Paywall no que é "persistência": recorrência e Replan são Pro no Structured. Se o Soulmon quiser "adotado por todos" (D-01), isso precisa ser grátis.
2. Dano por dia perdido (Habitica): punição à meia-noite cria o oposto de "sem marcar feito". Evitar qualquer mecânica de falha derivada do plano.
3. Sync de duas vias frágil: Todoist rotula experimental e lista limites com séries recorrentes (editar "só este evento" não volta); Routine.co tem relatos de calendário secundário e conta secundária que não sincronizam [0.4]; Tiimo é cobrado por usuários por não ter escrita [0.4].
4. Série recorrente no Google: a grade só mostra número limitado de próximas ocorrências de tarefa recorrente; exceções por ocorrência complicam espelhar o plano do Soulmon como evento recorrente. Preferir criar evento recorrente com RRULE e tratar exceção como caso à parte `[suposição técnica, sem fonte nesta rodada]`.
5. Rollover silencioso (Sunsama à meia-noite): o plano de ontem pode virar lixo acumulado. Structured separa lembrete de planejar de lembrete de atraso, o que reduz ruído.
6. Fadiga de configuração: usuários do Finch se dizem exaustos da personalização; Fabulous evita pedindo uma meta por vez. Começar com a rotina vazia pedindo uma atividade só.
7. Notificação por atividade em volume: Routinery e Tiimo têm relatos de notificação falhando ou de excesso [0.4]; falha de entrega no horário é o maior risco de confiança.
8. Duas fontes de verdade: duplicar evento (Soulmon e Google) sem chave de correspondência causa evento fantasma. Precisa de um id externo por atividade `[suposição técnica]`.

## 9. Impacto por item da demanda

| Item | Leitura do benchmark |
|---|---|
| D-02 a D-06 | Paridade. Padrão consolidado: copiar (Todoist: 30 min de duração padrão; Structured: cor/ícone). |
| D-07 | Padrão existe (Structured Replan, Sunsama rollover). Seguir a linha "montado e o jogador confirma", não "rola sozinho". |
| D-08 | Em linha com a ideia de bloco de agenda; contraria o padrão de Habitica. |
| D-09 | Nenhum concorrente achado recompensa por bloco de agenda. Sem referência de mercado. |
| D-10 | Leitura é paridade; escrita é diferencial caro (ver gap). Duas vias só Sunsama, Akiflow, Amie, Todoist (exp.). Sugestão de fatia: leitura primeiro, escrita depois. |
| D-11 | Sem padrão achado. Pedir validação do dono. |

## 10. Limitações

- Nada testado em aparelho; tudo leitura de página. Nenhuma tela foi capturada (sem print).
- Estados que podem ter mudado: preços Structured (varia por região), integrações de Tiimo e TickTick, notificações.
- Itens não achados e não preenchidos: onboarding de quase todos; recorrência de Tiimo, Akiflow, Amie, Routinery; rollover de Tiimo, Akiflow, Amie, Finch, Fabulous, Routinery; integração de agenda de Finch, Fabulous, Habitica, Routinery.
- Todoist: li só resumo da busca, não o artigo inteiro.
- TickTick: fonte oficial datada de 2013; precisa recheca.
- Habitica: fontes só de wiki de fãs [0.4]; falta doc oficial. Início de dia customizado não confirmado.
- Finch/Fabulous: afirmações de onboarding e fadiga rebaixadas a `[indício]`.
- Os requisitos de escopo/verificação OAuth do Google Calendar para o Soulmon não foram pesquisados aqui. É assunto do `alpha-engenheiro`/segurança.
- Amie, Akiflow: fonte do próprio fornecedor (marketing).

## 11. Dúvidas para o dono

(Fechadas. A recomendada vem primeiro.)

1. **Escrita na agenda (D-10) na primeira versão?**
   a) (Recomendada) Só leitura na v1; escrita numa fatia seguinte. Motivo: escrita é a parte cara e frágil (armadilha 3).
   b) Leitura e escrita juntas.
   c) Só escrita, sem ler.
2. **O plano recorrente (D-07) fica grátis?**
   a) (Recomendada) Sim, grátis para todos, coerente com D-01.
   b) Parte atrás da assinatura Membership.
3. **O que o ícone de calendário de D-11 mostra "quando feito"?** Como D-08 diz que a atividade não é marcada, o termo "feito" está ambíguo.
   a) (Recomendada) O ícone aparece em qualquer task/hábito que tenha vindo de uma atividade do plano; "feito" refere-se à task do Caderno, não à atividade.
   b) O ícone aparece em toda atividade cujo horário passou.
   c) O ícone aparece só na task feita dentro da faixa de horário planejada.
4. **A tese de diferenciação é "plano ligado ao jogo" ou "plano que atende quem só quer agenda"?**
   a) (Recomendada) Ligado ao jogo: a agenda é meio, não produto.
   b) Agenda competitiva por si só (concorrer com Structured/Tiimo).
5. **Ao amanhecer, o que fazer com atividade de ontem que não foi confirmada?**
   a) (Recomendada) Não rolar; só as recorrentes reaparecem, e o resto some do plano (histórico fica no modal).
   b) Rolar tudo para hoje, como Sunsama.
   c) Perguntar atividade por atividade, como Structured Replan.
