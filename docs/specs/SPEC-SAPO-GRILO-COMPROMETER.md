# SPEC: Sapo e Grilo no "Comprometer-se com o dia"

Status: rascunho para aprovação do dono, sem código. Data: 06/12/2026. Pedido repassado pela sessão MASTER.
Não confundir com "Planejar o dia" (a grade de horários, `docs/discovery/planejar-dia/`). São recursos separados.

## Decisões do dono (modal, 06/12/2026)
- **Quantidade:** 1 sapo e 1 grilo por dia, em tarefa ou hábito.
- **Chaves:** o prêmio aparece em animação ao soltar, mas só é creditado ao **salvar** o compromisso. Mover um ícone para outra tarefa e soltar de novo não credita outra vez. É 1 Chave do Brejo e 1 Chave Relâmpago por dia, no máximo.
- **Botões do início do dia:**
  - Na 1ª abertura do dia, "Começar o dia" (#1541) acorda o Soulmon e abre o modal "Comprometer-se com o dia".
  - Depois disso, o convite da lista Hoje troca "Montar o meu dia / Plan my day" por **"Comprometer-se com o dia / Commit to the day"**.
  - "Planejar o dia" (a grade) fica só como hábito e não tem botão aqui.
- **Tutorial:** aparece na 1ª vez em que o modal tem pelo menos 1 tarefa. Dá para pular. Some no 1º arraste ou ao tocar em "Pular" e nunca volta.

## Onde entra
- O modal é o `DayGoalsModal` com `fuse` (o "Hoje", que junta metas e compromisso). A bandeja com os 2 quadradinhos fica embaixo da lista. **Não** aparece no `mode: 'add'` (menu "+ > Comprometer-me").
- O sapo e o grilo aceitam **tarefas e hábitos** (o dono mudou isso em 06/12/2026). Atividade agendada e atividade da grade "Planejar o dia" não recebem marcador.
- As técnicas são as que já existem na Oficina: Chave do Brejo `brejo` = sapo, Chave Relâmpago `relampago` = dois minutos (`utils/focusBoard.ts`, `data/focoTecnicas.ts`, tags `frog`/`quick` em `OficinaTags.tsx`).

## Modelo de dados
- O campo vai no `GameState.dayPlan`, que já é por dia e já é higienizado no cliente (`utils/dayPlan.ts`) e no servidor (`functions/api/_dayPlan.js`):
  - `frogId?: string`
  - `cricketId?: string`
- **Clamp, igual no cliente e no servidor:**
  - o id precisa estar em `picked` do mesmo dia e ser uma tarefa ou um hábito;
  - no máximo 1 de cada;
  - sapo e grilo podem cair na mesma tarefa;
  - id que não existe mais é descartado.
  - Teste de paridade no padrão `_dayPlan`.
- Os marcadores valem só no dia. No dia seguinte o `dayPlan` vira e eles somem, sem herança.
- **Chaves:**
  - Ao confirmar, com marcador presente, chamar `applyJourneyGrants` com os ids `brejo`/`relampago`. O `journeyCredited` daquele dia já impede crédito duplicado.
  - A Oficina passa a considerar a chave ganha se `keyEarned` for verdadeiro OU se ela já foi creditada no dia. Isso evita ganhar duas vezes ao usar a mesma técnica na Oficina.
  - Ponto a confirmar no código: o crédito do jornal e o crédito da Oficina precisam usar a mesma chave de dia.
- Save antigo sem os campos fica igual a sem marcador. A migração é só aditiva.

## Interação
- A bandeja tem 2 quadrados de 56px: sapo e grilo, com rótulo curto embaixo.
- **Arrastar:**
  - feito com pointer events, com long-press de 150ms no toque para não brigar com a rolagem da lista;
  - quando o ícone passa por cima de uma tarefa válida, ela recebe o contorno turquesa;
  - ao soltar, o ícone pequeno (20px) fica na linha da tarefa;
  - arrastar de novo, a partir da bandeja ou da tarefa, move o ícone;
  - soltar fora da lista devolve o ícone à bandeja (= remover).
- **Alternativa sem arrastar (obrigatória, acessibilidade):**
  - tocar no quadrado deixa ele "segurado"; as tarefas válidas ficam marcadas e tocar numa delas aplica;
  - tocar no ícone que já está na tarefa remove;
  - leitor de tela: cada quadrado é um botão "Sapo: escolher tarefa"; as tarefas anunciam "Marcar como sapo".
- **Estados de cada quadrado:**
  - livre;
  - segurado/arrastando;
  - aplicado (fica esmaecido na bandeja, com um "1/1");
  - sem tarefas no modal: a bandeja não aparece.
- O ícone só é aplicado em tarefa ou hábito já marcado (picked). Se o item for desmarcado, o ícone sai dele.
- **Ao salvar:** a animação de chave é a que já existe ao ganhar chave na Oficina, se houver; senão, um toast "+1 Chave do Brejo".
- **360px:** a bandeja fica em uma linha e a lista rola por cima dela. Em 320px, os rótulos encolhem para só o ícone.

## Home
- A linha da tarefa ou do hábito na lista Hoje mostra o sapo ou o grilo com 16px, ao lado do nome. O mesmo ícone aparece com 20px no modal.
- O ícone tem `aria-label` ("Sapo: a mais difícil, faça primeiro" / "Grilo: leva 2 minutos").
- Concluir a tarefa não dá nada a mais, porque a chave já veio no compromisso.

## Tutorial visual reutilizável
- Componente `GestureCoach`, com estas props:
  - `from` (ref do alvo de origem);
  - `to` (ref do destino);
  - `gesture: 'drag' | 'tap'`;
  - `onDone`;
  - `storageFlag`.
- O véu é preto a 60%, com um "buraco" sobre a bandeja e sobre a 1ª tarefa (os dois continuam clicáveis).
- A mão com luva (asset) faz pressionar → arrastar → soltar em loop de 1,6s.
- Com `prefers-reduced-motion`, em vez da animação aparecem uma seta estática e um texto.
- Tem botão "Pular", e o tutorial termina no 1º gesto real. A flag fica nos grants do save (`grants['coach-sapo-grilo']`), para valer em todos os aparelhos.

## Copy (PT / EN)
- Convite: "Comprometer-se com o dia" / "Commit to the day".
- Bandeja: "Arraste para uma tarefa (opcional)" / "Drag onto a task (optional)".
- Sapo: "Sapo: a mais difícil, primeiro" / "Frog: hardest one first".
- Grilo: "Grilo: leva 2 minutos" / "Cricket: takes 2 minutes".
- Tutorial: "Arraste o sapo para a tarefa mais difícil do dia" / "Drag the frog onto today's hardest task" · "Pular" / "Skip".
- Ganho: "+1 Chave do Brejo" / "+1 Marsh Key" · "+1 Chave Relâmpago" / "+1 Lightning Key".

## Pedido de arte (P6)
- Sapo e grilo em 2 tamanhos: 56px (bandeja) e 16–20px (linha da tarefa). Fundo transparente real.
- Identidade discreta: categoria de ícone de item, então pode ter UM motivo discreto, por exemplo um pontinho de cristal turquesa. Nada de cano, circuito ou engrenagem. Estilo ícone da UI do jogo, levemente pixelado.
- A versão de 16px precisa ser legível só pela silhueta.
- Mão com luva (cursor de tutorial), pose de pinça, nas versões "pressionando" e "solto".
- Pela regra de assets, antes de gerar passa pela squad-design.

## Testes previstos
- Clamp e paridade cliente/servidor dos marcadores.
- Crédito único por dia, com mover e soltar e reabrir o modal.
- Arrastar e o fallback tocar-e-tocar com teclado e leitor.
- O tutorial aparece só 1 vez e só com tarefa.
- Home mostra o ícone certo.
- `mode: 'add'` sem bandeja.
- Captura em 360 e 320px, PT e EN.

## Dependências
- #1541 (Começar o dia), que está empilhado sobre o #1540, precisa entrar antes. O rótulo novo do convite mexe na mesma linha (`DailyRituals.tsx:405`).


## Revisão D-84 / D-39 (08/12/2026, dono)
- A chave NÃO é mais creditada ao salvar o compromisso: é pega no card da Oficina (Eat the frog / Dois minutos). Ao abrir o card, o item que já leva o sapo/grilo de hoje vem escolhido.
- Os dois cards são escolha única (radio), tarefa ou hábito; escolher não marca como feito. A escolha grava o marcador no item (`markInDayPlan`), que entra no plano do dia se faltava.
- Botões da folha do card: ação principal em cima, largura total; secundárias embaixo (D-87).
- D-39: o ícone na linha da Home passou de 16 para 32 px (a arte é 64 px, sem corte).
