# Planejar o dia como agenda diária: discovery

Data: 06/12/2026. Base: `00-demanda.md` (D-01..D-12). Autor: alpha-discovery. Status: para revisão do `alpha-skeptic` antes de roadmap.

Rótulos: **[fato]** = visto no código; **[suposição]** = sem evidência, a validar. Contexto do Core (`contextos/soulmon/contexto.md`) ainda tem métrica-norte e usuário como "[a definir]". Eu adoto a métrica do pedido (retenção diária / hábitos cumpridos) como **[suposição] até o dono confirmar** (ver Dúvidas).

## 1. O que o código já diz [fato]

- `proposito-planejar-dia` existe no catálogo, `kind: 'especifica'`, ligado ao Caderno (`building:forja.caderno`), agenda `x3` (3x/semana, 2 min). Base científica citada: implementation intentions (Gollwitzer & Sheeran 2006).
- Formato `plano` do Caderno = até 3 prioridades em texto livre ("treinar às 7h na academia"). **Texto livre: o horário não é dado, é frase.** Nada de grade, hora estruturada ou recorrência.
- Check-ins do dia (`checkIns.ts`) e Compromisso da Manhã estão **desligados por decisão do dono em 14/10/2026** ("ficou horrível, oculta, depois eu melhoro"). Lição direta: ritual de horário que parece obrigação já foi rejeitado uma vez.
- Dependências do `package.json`: só `@capacitor/push-notifications`. **Não há `local-notifications` nem plugin de calendário.** Notificação no horário por atividade e agenda nativa são trabalho novo de plataforma.
- Há OAuth Google em `utils/auth.ts` (login). Escopo de Calendar não existe. **[suposição]** que adicionar escopo exija verificação do app pelo Google (escopos sensíveis) e atualização de política de privacidade; confirmar antes de prometer.

## 2. Enquadramento do problema (não a solução)

Pedido veio como solução ("grade de horários + Google Agenda"). Recuando:

- **Sintoma:** o jogador abre o app, vê hábitos e tasks, e não sabe *quando* fazer cada um. A lista é "o quê" sem "quando".
- **Causa provável [hipótese]:** falta de gatilho temporal/contextual. Intenção sem "quando/onde" não vira ação (a própria evidência do catálogo). Segunda causa: o plano do dia vive fora do app (agenda, cabeça), então o app não enxerga o dia real do jogador e compete com ele em vez de caber nele.
- **JTBD:** quando começo o dia (ou na véspera) com muita coisa na cabeça, quero ancorar o que importa em horários reais do meu dia, para fazer em vez de adiar, sem refazer o plano todo dia.
- **Dor mensurável (a medir):** % de hábitos/tasks do dia que ficam sem execução até o fim do dia; hora do dia em que as conclusões ocorrem hoje (se concentram à noite = sem âncora).

**Quem é afetado.** Perfil de contexto §3 ainda não definido. **[suposição]** três grupos: (a) quem tem rotina fixa e quer automatizar (maior ganho com recorrência, D-06/D-07); (b) quem tem dia caótico e quer foco em 3 coisas (o formato `plano` atual já serve); (c) quem já vive no Google Agenda e não vai duplicar. Tamanho de cada grupo: **sem dado**. Ação: cruzar eventos de conclusão de task por hora do dia e uso atual do formato `plano` (análise de dado existente, custo zero).

## 3. Ligação com a métrica-norte

Mecanismo plausível: âncora de horário -> menos decisão no momento -> mais conclusões do dia -> mais dias com meta cumprida -> retorno no dia seguinte. A recorrência (D-07) é o que toca retenção: o plano "já montado" no dia seguinte dá motivo para abrir o app.

Mecanismo contrário (risco real): agendar vira o fim em si, o jogador fica "organizando" e não fazendo, e o jogo vira agenda. Se o efeito em conclusões for nulo, a feature **não move a métrica-norte** e deve cair de prioridade (pergunta ao dono: ver Dúvidas).

Baseline e alvo: **sem baseline hoje [suposição]**. Definir na Fase 0: conclusões/dia por jogador ativo e D1/D7 de retorno. Alvo proposto (a calibrar com o baseline, não inventar agora): coorte que cria >=1 atividade agendada tem conclusões/dia maiores que o controle por margem a fixar após a Fase 0.

## 4. Hipóteses testáveis

| # | Hipótese (causa/solução) | Mecanismo | Falseada se |
|---|---|---|---|
| H1 | Quem ancora uma tarefa em faixa de horário a conclui mais que a mesma tarefa sem horário | Implementation intention: o horário vira gatilho | Taxa de conclusão da tarefa com horário não supera a sem horário numa coorte comparável (mesmo jogador, antes/depois, ou A/B), após >=2 semanas |
| H2 | Recorrência persistente (D-07) reduz o custo diário de planejar e sustenta o uso | Plano montado no dia seguinte elimina a configuração repetida | Jogadores que criaram recorrência não abrem o plano em mais dias que os que não criaram; ou mais de ~metade desfaz a recorrência em 14 dias |
| H3 | Configuração no 1º dia é o gargalo: com 1 toque (sugestão pronta de 3 faixas) a adoção sobe; com grade vazia, cai | Menos esforço inicial -> mais primeira criação | % que cria a 1ª atividade em até 5 min na grade vazia >= % com sugestões prontas |

Alvos numéricos de cada H ficam para a Fase 0 (sem baseline não invento número).

## 5. Premissa mais arriscada

**"O jogador quer organizar o dia DENTRO do Soulmon."** Quem já usa agenda pode achar redundante; quem não usa pode não querer começar. O pedido do dono é a única evidência hoje. O que falsearia: pouca adoção após D-01 (sugerido a todos) e baixa recorrência de uso do plano na semana 2 (ver critérios de saída).

## 6. Riscos

| Risco | Gravidade | Mitigação |
|---|---|---|
| Virar app de agenda e diluir o jogo | Alta | Plano é camada leve do dia, não rival do Google Agenda; recompensa só via mecânica do jogo; sem visões semana/mês, sem convites |
| Carga de configuração no 1º dia | Alta | Sugerido por padrão mas **vazio e opcional**; 3 faixas sugeridas de 1 toque; criação em <=3 campos (D-03) |
| Agendar sem cumprir (culpa, "streak de planos quebrados") | Alta | D-08 já evita marcar feito/não feito; atividade não cumprida **não penaliza**; sem texto de falha |
| Repetir o erro dos check-ins (obrigação "horrível") | Alta | Nada bloqueia o fluxo; notificação opt-in por atividade (D-05 já é liga/desliga); sem onboarding forçado |
| Fadiga de notificação e permissão negada | Média | Pedir permissão só ao ligar a 1ª notificação, com contexto; sem permissão = o plano segue funcionando |
| Duplicar/confundir com tasks e hábitos (D-08) | Média | Rótulo e ícone distintos; atividade agendada nunca entra na contagem de hábitos cumpridos |
| Google Agenda: escopo sensível, verificação, privacidade, cota | Alta | Fatiar para a Fase 3; começar por exportar arquivo `.ics`/intent nativo (sem OAuth) |
| Plano local vs. save sincronizado (conflito entre aparelhos) | Média | Modelar como lista com `updatedAt`; last-write-wins por item; **[suposição]** a validar com a arquitetura de save |
| Escopo: D-01..D-12 juntos é grande para um PR | Alta | Fases abaixo |
| Cuidado com "saúde/ansiedade": agenda cheia pode estressar | Média | Sem contagem de "horas planejadas" em destaque; tom calmo (vibe da marca) |

## 7. Caminhos alternativos (obrigatório)

- **Estado vazio:** dia sem atividade: grade visível com convite curto e 3 sugestões; sem erro.
- **Primeira vez:** sem permissão de notificação pedida antes da hora; sem agenda conectada por padrão.
- **Permissão de notificação negada ou revogada depois:** atividade guarda "aviso ligado" mas mostra aviso discreto "avisos desligados no aparelho"; nada quebra.
- **Permissão de agenda negada / token expirado / offline:** leitura falha em silêncio com opção de tentar de novo; o plano local funciona sozinho; criar atividade nunca depende da rede.
- **Dado parcial:** agenda retorna evento sem fim/dia inteiro/sem título: mostrar como faixa genérica ou ocultar; fuso diferente do `playerDayTz`.
- **Sobreposição (D-04):** ambas visíveis lado a lado ou empilhadas; nunca bloquear; limite visual para 3+ simultâneas ("+2").
- **Virada de dia, fuso e horário de verão:** dia do jogador segue `playerDayTz` (já existe em check-ins); recorrência por dia da semana no fuso do jogador.
- **Excluir recorrente:** perguntar "só hoje" ou "todas as próximas".
- **Editar uma ocorrência de recorrente:** exceção local sem mexer na série.
- **Atividade que cruza meia-noite (22h-1h):** definir limite no MVP: **[suposição]** proibir e cortar às 23h59.
- **Jogador remove o "Planejar o dia" (D-01):** dados ficam guardados, não somem; ao readotar, volta montado.
- **Conta existente (D-01):** adoção automática sem criar atividades fantasmas nem mexer em save de quem não abriu.
- **Notificação disparada depois do fim da faixa / app fechado:** agendar no sistema (local), não depender do app aberto.
- **Mudar horário depois de criada a notificação:** reagendar; cancelar ao excluir.

## 8. Benchmark rápido (a verificar pelo `alpha-benchmark`; **[suposição]** de memória, não pesquisado nesta rodada)

- Sunsama / Structured / Google Agenda: grade de tempo e arrastar. Lição: o valor vem do ritual diário de planejamento, e o custo é manter. O Structured funciona com timeline visual simples. Soulmon não deve competir em recursos, e sim em **ligação com o jogo**.
- Habitica/Finch: tarefas e hábitos gamificados; poucos ancoram em horário. Possível diferencial, ou sinal de que o público não quer.
- Recomendo pedir ao `alpha-benchmark` uma varredura rápida antes da Fase 2.

## 9. Brainstorm de integrações com o jogo

| # | Ideia | Prós | Contras | Veredito |
|---|---|---|---|---|
| I1 | **Oficina de Foco**: tocar numa atividade da grade inicia a sessão de foco com o nome dela | Liga "quando" a "fazer"; reuso de mecânica existente; reforça H1 | Acopla duas telas; foco de 25 min nem sempre cabe numa faixa de 1h | Boa; Fase 2 |
| I2 | **Bônus de recompensa por cumprir dentro da faixa** (D-09 manda ficar sem bônus por ora) | Reforça âncora de horário | Incentiva "agendar para ganhar"; difícil de verificar sem marcar feito (D-08); risco de abuso | Só proposta; não construir antes de medir H1 |
| I3 | **Masmorra**: faixa "expedição" reserva um horário para jogar | Une vida real e jogo; ancora o retorno | Mistura meta de vida com jogo; masmorra tem seu próprio ritmo; foge do propósito | Opcional, baixa prioridade |
| I4 | **Caderno**: o formato `plano` (3 prioridades) vira a *fonte* da grade: cada prioridade pode ganhar hora | Aproveita PR #1563; migração suave; 3 itens limita a carga | Hoje é texto livre, extrair hora do texto é frágil | Forte: converter prioridade em atividade com um toque, sem parsing automático |
| I5 | **Check-ins do dia**: a agenda substitui as janelas fixas manhã/tarde/noite | Check-ins deixam de ser arbitrários | Check-ins estão desligados por decisão do dono; religá-los reabre um tema rejeitado | Não tocar; sinalizar como opção futura |
| I6 | **Criatura reage ao plano** (acorda, boceja, "tem foco às 15h") | Dá alma à feature, cria retorno emocional | Arte/animação nova; regras de criatura mudam; risco de culpa se a criatura "fica triste" | Só reações **positivas** e raras, texto/estado, sem arte nova; Fase 3 |
| I7 | **Motor de tarefas** (`DailyRituals`): atividade do plano aparece na lista do dia em ordem de horário | Integra sem tela nova; ordenação é útil | Mistura com tasks/hábitos (D-08); mexer em arquivo central e de alto risco | Mostrar como seção própria, não como linha comum |
| I8 | **Resumo da noite** ("o que fez do plano") | Fecha o ciclo; alimenta o modal de D-11 | Vira pressão; precisa de dado de conclusão que D-08 não coleta | Só leitura, sem pontuação |
| I9 | **Recompensa igual a task** (D-09) para atividades que o jogador converte em task | Simples, já definido | Duplicidade se também for task | Seguir D-09; sem bônus |

## 10. Menor experimento e fatiamento

Ordem de custo: dado existente -> protótipo -> fake door -> construir. **Construir não é o menor experimento.**

**Fase 0 (sem código novo, dias):** analisar dado existente: (a) uso do formato `plano` e do hábito `proposito-planejar-dia` (quantos criam, quantos repetem); (b) conclusões por hora do dia; (c) retenção D1/D7 de quem usa o Caderno. Responde: existe demanda e baseline? **Não responde:** se uma grade mudaria o comportamento.

**Fase 1 (MVP, local-first, sem rede, sem notificação):** D-01, D-02, D-03, D-04, D-08 + D-06 só "hoje" e "repete por dias da semana" + D-07 (plano montado). Tudo no save, sem plugin novo. Grade + criação + sobreposição + recorrência. Mede H1/H2/H3. **Não responde:** valor da notificação nem da agenda externa.
- Pode ser precedida de **fake door** barato: botão "Ver minha agenda do dia" na tela do Caderno que registra o toque e mostra "em breve" (responde interesse; não responde uso real).

**Fase 2 (notificação + Caderno + Foco):** D-05 (local notifications, novo plugin Capacitor, permissão contextual), I4 (prioridade vira atividade), I1 (iniciar foco). Mede o efeito do aviso em H1.

**Fase 3 (agenda externa + modal do dia):** D-10 (começar por exportação `.ics`/intent; depois leitura do Google, escopo sensível) e D-11 (ícone de calendário + modal do dia: passado e futuro). I6 só se a Fase 2 provar efeito.

**Critérios de saída (falseáveis; alvos a fixar após Fase 0):**
- Libera Fase 2 se, em >=2 semanas de coorte: (a) % que cria >=1 atividade (alvo a definir) e (b) H1 mostra conclusão maior com horário que sem.
- **Encerra/Pivota** se: adoção na semana 2 cai para perto de zero, ou >50% apaga a recorrência em 14 dias, ou conclusão com horário não supera a sem horário.
- Libera Fase 3 (Google) só se >=X% (a definir) pedirem agenda no fake door/feedback.

## 11. Status por item da demanda

| Item | Fase | Nota |
|---|---|---|
| D-01 | 1 | Cuidado com conta existente: não criar dados em quem não abriu |
| D-02..D-04 | 1 | Núcleo |
| D-05 | 2 | Exige plugin novo (não existe no `package.json`) |
| D-06, D-07 | 1 | Recorrência por dias da semana; exceções locais |
| D-08 | 1 | Contrato: sem feito/não feito; fora da contagem de hábitos |
| D-09 | 1 | Igual a task; bônus = proposta I2 |
| D-10 | 3 | Maior risco técnico e de política (escopo sensível) |
| D-11 | 3 | Depende de haver histórico do dia |
| D-12 | este doc | Falta revisão `alpha-skeptic` e benchmark |

Contradição a resolver: **D-08 ("não se marca feito/não feito") x D-11 ("tarefa feita mostra ícone de calendário")**. D-11 fala em "feita": feita por quê, se a atividade não tem estado? Ver Dúvidas.

## 12. Próximos passos e handoffs

- `alpha-skeptic`: gate antes de roadmap (premissa da seção 5, risco de diluição).
- `alpha-benchmark`: varredura rápida (seção 8).
- `alpha-analista-comportamento`: Fase 0 (seção 10).
- `alpha-product-manager`: PRD só da Fase 1 depois das respostas abaixo.
- `alpha-requisitos`: classificar D-01..D-12 em fases.

## Dúvidas para o dono

Perguntas fechadas, recomendada primeiro. A sessão principal leva em modal.

1. **Qual é a métrica-norte do Soulmon para esta feature?**
   - (a) Retenção diária (D1/D7) **[recomendada]**
   - (b) Hábitos/tasks cumpridos por dia
   - (c) Ambas, com retenção como principal
   - (d) Nenhuma: é um recurso de qualidade de vida e não precisa mover métrica

2. **Como resolver D-08 x D-11 (atividade sem "feito", mas a tarefa feita ganha ícone de calendário)?**
   - (a) O ícone aparece em tasks/hábitos que o jogador **vinculou a uma faixa do plano**; a atividade agendada em si segue sem estado **[recomendada]**
   - (b) A atividade agendada ganha estado "feita" opcional (quebra D-08)
   - (c) O ícone aparece em toda atividade cuja hora já passou (sem noção de feito)

3. **Escopo do primeiro lançamento?**
   - (a) Fase 1 só (grade local, recorrência, sem notificação nem agenda externa) para medir antes de seguir **[recomendada]**
   - (b) Fase 1 + notificação (D-05)
   - (c) Tudo D-01..D-11 de uma vez

4. **"Sugerido por padrão a todo jogador" (D-01): em que grau?**
   - (a) Hábito aparece adotado em conta nova e existente, vazio, sem aviso nem tela forçada **[recomendada]**
   - (b) Adotado e com cartão de apresentação uma vez na Home
   - (c) Só sugestão no catálogo, jogador adota (contraria D-01)

5. **Google Agenda (D-10): qual primeiro passo?**
   - (a) Só exportar para a agenda do aparelho (`.ics`/intent), sem OAuth, na Fase 3 **[recomendada]**
   - (b) Leitura e escrita via Google Calendar API (escopo sensível, verificação do app, política de privacidade)
   - (c) Adiar a integração e decidir depois da Fase 2

6. **Cuidado com a identidade do jogo: a criatura pode reagir ao plano?**
   - (a) Apenas reações positivas, raras, sem arte nova, após a Fase 2 **[recomendada]**
   - (b) Nunca: o plano fica separado do estado da criatura
   - (c) Reações completas (inclui estado "preocupado" se o plano é ignorado)

7. **Posso pedir ao `alpha-benchmark` e ao analista de comportamento a Fase 0 agora (análise de dados do save, sem código)?**
   - (a) Sim, antes de construir **[recomendada]**
   - (b) Não, seguir direto para a Fase 1
