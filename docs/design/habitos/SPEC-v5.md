# SPEC v5 - Hábitos com meta, valor feito e dia atípico (reconstrução)

STATUS: **RECONSTRUÍDA em 09/12/2026 a partir do código, dos testes e dos PRs; o dono deve conferir.** Não é a spec original (ela nunca foi escrita em arquivo). Continuação da `SPEC-v4.md`: onde as duas divergem, vale a v5 (que é o que o código faz). Os números de seção são os que o código já cita (`SPEC-v5 §N`). Onde não achei fonte clara, está escrito "a confirmar com o dono". Precedência: código > teste > este doc.

Fontes: PRs #1580 (PR2), #1596 (PR3), #1599 (PR6), #1602 (PR3b), #1606 (PR5), #1615 (PR4), #1673 (D-33), #1718; `docs/REGISTRO-DE-DECISOES.md` (§HAB-PR2-CONVITE, §HAB-PR4-JORNAL); `docs/handoff/P2-home.md`.

## 1. Jornal: campos do nível obrigatórios (PR4, #1615)

Substitui a v4 §6 ("só o 1º campo é obrigatório").
- Hábito de jornal (`mente-gratidao`, `proposito-refletir-valores`, `criatividade-escrita-livre`), aberto só por "Ir lá": LV1/LV2/LV3 = 1/2/3 campos (é o `levels[n].meta` de tipo `campos`).
- [Guardar] fica `aria-disabled` até TODOS os campos estarem preenchidos; o motivo vai em `aria-describedby`: "Preencha os {n} campos para guardar.". Uma entrada com `\n`; gratidão guarda o prefixo em cada linha.
- Marcar o hábito (o check) continua livre; só guardar o jornal exige os campos.
- NÃO faz: guardar os N campos não grava `HabitRhythm.valores` (jornal segue "marcar cumpre"). O aviso/CVV 188 específico do LV3 ficou de fora (o Caderno mantém a linha de apoio que já existia, por sinal de sofrimento). Decisão do dono: "se não tiver o CVV 188, vai sem mesmo".

## 2. Meta por nível e `stepGoal` (PR3, #1596)

- `CatalogLevelSpec.meta?: MetaNivel = { tipo: 'passos' | 'min' | 'qtd' | 'campos', valor, unidade? }`. Só existe onde o nível sobe um número; sem ela o nível muda só a frequência (`defaultSchedule`).
- 14 itens do catálogo estático têm meta, nos 3 níveis, do mesmo tipo e sem descer (`valor` não decresce de LV1 a LV3); tipo `qtd` exige `unidade` (PT/EN). Caminhar = 3.000 / 5.000 / 7.000 passos. Teste: `src/data/activityCatalog.meta.contract.test.ts`.
- Texto da linha do nível (`textoMetaNivel`): "LV2 · 5.000 passos" (PT) / "LV2 · 5,000 steps" (EN); "LV3 · 6 copos"; sem meta, só "LV2". Unidades: passos/steps, min, campos/fields, ou a `unidade` do item.
- `stepGoal`: aceitar o convite de SUBIR para um nível cuja meta é de passos PROPÕE o `stepGoal` do jogador (o aceite do convite é o aceite). Nunca baixa uma meta maior que a da pessoa; o valor passa por `sanitizeStepGoal` (1.000 a 30.000). Descer de nível não mexe no `stepGoal`.
- NÃO faz: meta não vira cobrança nem muda a recompensa (a v4 §0 segue: recompensa igual em todos os níveis).

## 3. Convite de nível: subir e leveza (PR2, #1580)

Continua a v4 §3/§4, com duas mudanças.
- Convite = pop-up CENTRAL (título inline, foco no título, sem fechar no fundo). Subir: hábito do catálogo = 1 toque ("Subir para LVn"); hábito criado pela pessoa = 2º passo "Escolha N coisa(s) para manter", com o primário `aria-disabled` até marcar.
- Subir segue como na v4: constância >= 0,8 em 21 dias e >= 21 dias no nível; "Agora não" grava `nivelAdiadoAte` (10 dias, `REPERGUNTAR_DIAS`).
- **Descer ("leve") mudou**: passa a valer após `LEVEL_DOWN_MISSED_DAYS` = 3 dias DEVIDOS seguidos sem cumprir (`diasSeguidosAbaixoDaMeta`), não mais constância < 0,4 em 14 dias. Dois botões de mesmo peso; toast ao aceitar; cooldown de 14 dias após recusar (`LEVEL_DOWN_COOLDOWN_DAYS`, inalterado).
- "Cumprir" = marcou (sem meta numérica). Dia perdoado não conta nem quebra a sequência: dia protegido por escudo (`shielded`, inclui o dia atípico, §4.3) e dia sem registro.
- Sem campo novo no save. Rollback = reverter o PR.

## 3b. "Quanto você fez?" e valor feito (PR3b, #1602)

- O check do hábito com meta numérica (`min`, `qtd`, `passos`) grava o **valor feito** do dia em `HabitRhythm.valores[dayKey]`: a meta do nível; em `passos`, com permissão (`stepsConsent === 'granted'`) e leitura do contador > 0, o contador de hoje. Vale também para o auto-check de `tarefaLink`. Jornal (`campos`) e hábito sem meta: não gravam valor (`valorDoCheck` devolve `undefined`).
- O toast do check diz o que foi registrado ("LV2 · 5.000 passos registrados") com a ação **Ajustar**, só quando há valor e meta e o check é por toque (não automático) e novo no dia.
- **Ajustar** abre `ValorFeitoModal` ("Quanto você fez?"), pop-up CENTRAL, sem fechar no fundo: campo numérico já na meta, - e + (passo de 500 em passos, 1 nos demais), [Salvar] e [Manter a meta] (fecha sem mudar). Item `valorFeito` da fila de apresentação, só por toque.
- Textos: "Pode ser menos ou mais que a meta. O dia conta do mesmo jeito."; "Digite um número." (campo inválido, [Salvar] `aria-disabled`); "Esse número parece alto. Confira." quando > 5x a meta; "Sem leitura de passos agora. Digite o que fez." quando o valor de passos é a própria meta. Toast "Salvo".
- Limites: inteiro 0 a `VALOR_MAX` = 99.999; guarda os `VALORES_MAX` = 60 dias mais recentes; dia válido e não futuro (1 dia de folga). `done` sem valor (legado) = meta atingida. Espelho no servidor: `_habitValores.js` (`clampHabitValores`), só a forma, nunca recusa o save.
- O valor só alimenta a oferta de LEVEZA (§3): dia `done` com valor < meta conta como abaixo da meta; com valor >= meta, ou sem valor, interrompe a sequência. Nunca dá pontos nem cobra (autodeclarado).

## 4. Dia atípico (PR5 #1606, PR6 #1599, D-33 #1673, #1718)

Duas vezes por semana a pessoa pode dizer que o dia foi atípico. A resposta protege os hábitos da virada e rende pontos de medidor. Dono no cliente: `src/utils/diaAtipico.ts`.

### 4.1 O lembrete de dormir vira a pergunta (push)
- Quando nada foi marcado no dia, não há resposta de hoje e resta uso na semana, o MESMO lembrete de dormir (30 min antes da janela de sono, `SLEEP_REMINDER_LEAD_MIN`; no servidor sai de 0 a 29 min antes) troca o texto por "Seu soulmon vai dormir. Hoje foi um dia fora do comum?" (`diaAtipicoCopy`, mesma tag `pet-sleep-reminder`). Não é horário novo nem segundo push.
- No aparelho a notificação sai silenciosa (sem som nem vibração). O servidor decide pelo dia local que o app manda na inscrição (`sleep.a`), via `serverSleep` e `sleepNotifFor`.

### 4.2 O pop-up "Foi um dia atípico?"
- Abre na Home, fora da demo e da intro, quando `deveOferecerDiaAtipico`: nada marcado hoje (nenhum hábito nem passo feito, nenhuma tarefa concluída), sem resposta de hoje, com uso na semana (menos de 2 de seg a dom), **a partir de 2 h antes do início da janela de sono** (`DIA_ATIPICO_ANTECEDENCIA_MIN` = 120) e **com piso de 12:00** (janela que começaria antes das 14:00 ainda abre ao meio-dia; antes disso não). **Nunca depois da meia-noite** (o dia julgado já é outro) e janela que começa de madrugada não oferece. Sem janela de sono configurada, não abre.
- Item `diaAtipico` da fila de apresentação (11c): fora do teto do início de dia; "Agora não" adia sem gastar.
- Fluxo (pop-up central, sem fechar no fundo): 1) "Foi um dia atípico?" com Sim e Não de mesmo peso e [Agora não]; 2) "Como você se sente com o dia de hoje?" com a escala de 3 níveis (`radiogroup`): Nada satisfeito (0), Mais ou menos satisfeito (1), Muito satisfeito (2), e [Responder] desabilitado até escolher; 3) a frase final e [OK].
- [Agora não], Esc e voltar adiam nesta abertura e não gastam uso; o uso conta só ao responder.
- `poupou`: "Mais ou menos" com algum escudo em algum hábito e o mês civil ainda livre.

### 4.3 O que a virada faz (`dailyReset.ts`)
- `protecaoDoDia`: **ileso** (Muito satisfeito) protege TODO hábito devido sem gastar escudo; **poupou** protege sem gastar só quem TEM escudo; Nada satisfeito e "Mais ou menos" sem poupar: consequência normal (`applyMissedDay`). A proteção usa `protectDaySemGastar` (o dia entra em `shielded`).
- Pontos: Sim = 2, Não = 1 (`pts`; a escala não muda pontos). Entram no medidor de evolução como uma tarefa, sob o mesmo teto diário.
- D-33: o dia atípico respondido rende +1 comida neutra (Pão simples, `NEUTRAL_FOOD_EMOJI` `🥖`), uma vez; sem categoria nem atributo, sobe só a fome.
- NÃO faz: não apaga falta já registrada, não vale para dia futuro, não gasta escudo ao proteger, não dá Bits.

### 4.4 Dados e servidor (PR6)
- Lista `diaAtipico` do save: `{ day, sim, esc: 0|1|2, poupou?, pts: 1|2 }`. Contadores são DERIVADOS da lista, nunca guardados.
- Limites (`sanitizeDiaAtipico`, espelho `clampDiaAtipico` em `save.js`): dia real e não futuro (1 dia de folga), sem repetir dia, no máximo `DIA_ATIPICO_POR_SEMANA` = 2 por semana de seg a dom (descarta os mais recentes), 1 `poupou` por mês civil, `pts` coerente com `sim`, e só as últimas `DIA_ATIPICO_MAX` = 16. Só a forma; nunca recusa o save.
- Dia da resposta = dia LOCAL do aparelho (sem âncora de fuso), a mesma chave que a virada lê.

## 5. Configurações

- Linha em Configurações: "Dia atípico: {n} de 2 nesta semana." (n = usos que restam); com 0: "Você já usou os 2 desta semana.". Prop `diaAtipicoRestam`; ausente = linha escondida.
- Textos da resposta do pop-up (§4.2, frase final): "Muito satisfeito": "Tudo bem, imprevistos acontecem. Parece que seu dia foi bom apesar disso, então seu soulmon passará ileso."; demais: "Isso acontece, não se preocupe. Amanhã é um novo dia."; se `poupou`: "Como você tem tido um bom progresso, sua proteção não vai ser gasta hoje.".
- Mais nada em Configurações (sem botão para desligar o dia atípico): **a confirmar com o dono** se deve existir.

## 8. Textos (copy)

A copy do dia atípico, do valor feito e da linha de meta está nos componentes (`DiaAtipicoModal.tsx`, `ValorFeitoModal.tsx`), em `functions/api/_pushCopy.js` (`diaAtipicoCopy`) e em `textoMetaNivel`, todos PT/EN, e foi descrita nas seções acima. Texto do pop-up de abertura: "Às vezes a rotina não cabe no dia. Tudo bem.". `nivel.meta` (§2/§8) é o campo `levels[n].meta`.
- **A confirmar com o dono:** se havia uma tabela de copy própria (a `COPY-v2.md` cobre só a v4) e se os textos acima são os aprovados; o `SPEC-v5 §8` do código só cita "copy" sem mais detalhe.

## Seções citadas sem fonte clara

- **§6 e §7** (não são citadas no código; a v4 tem as suas): **a confirmar com o dono** se a v5 deveria ter métricas e riscos próprios. Aqui valem os da v4 §8/§9 como [hipótese].
- Numeração: a ordem §1 (jornal), §2, §3, §3b, §4, §5, §8 foi deduzida das citações. **A confirmar com o dono** se o §1 era mesmo o jornal e se o §5 incluía algo além de Configurações.
