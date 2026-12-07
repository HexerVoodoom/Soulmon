# Parecer comportamental R2 - SPEC-v1 (hábitos LV1/2/3, pop-up, jornal)

Status: sem dados de funil. Tudo abaixo é HIPÓTESE ou PREVISÃO, não medição. Evidências do repo (`docs/CATALOGO-EVIDENCIAS.md`) usadas primeiro; fora dele só o que está marcado [fora do catálogo, verificar].

## 0. Mecanismo do desenho e fricção por nível

Conduta observada: nenhuma (sem funil). O desenho assume que o hábito morre por tamanho e por culpa, não por falta de motivação [hipótese].

Mecanismos nomeados:
- Começar pequeno e automaticidade: Lally et al. 2010 (catálogo, nível B; mediana 66 dias até automatizar). Sustenta LV1 mínimo.
- Progressão gradual (shaping): sobe só com constância >= 0,8 em 21 dias. Alinha com Fabulous/Headspace/Duolingo do benchmark do catálogo (referência de produto, não de eficácia).
- Intenção de implementação: Gollwitzer & Sheeran 2006 (catálogo, A). Vale para o campo "Quando:" na criação.
- Automonitoramento: Michie et al. 2013, BCT 2.3 (catálogo, A). O jornal é registro, não prova.
- Overload gera abandono: contraexemplo Habitica (catálogo, citado em PLANO-TAREFAS). Anecdótico, nível de evidência baixo.
- Efeito de elaboração em gratidão: Emmons & McCullough 2003 (catálogo, A) sustenta gratidão semanal. NÃO sustenta "3 campos" nem "porquê"; a SPEC §7 diz "respaldo na literatura" para o LV3 do porquê. Isso excede o que o catálogo prova. Corrigir o texto para "plausível [hipótese]". Obs.: o próprio estudo original usava listar até 5 itens por semana, não diário; frequência diária pode ter efeito menor [fora do catálogo, verificar: Lyubomirsky et al. 2005 sugere que 1x/semana pode superar 3x/semana].
- Escrita livre e valores: catálogo dá nível C e B; copy não pode prometer efeito.

Fricção por nível (previsão qualitativa):
- LV1: baixa. 1 campo, 1 passo. Fricção principal é a criação (nome + quando).
- LV2: média. Passo aumentado em 1 item + 2º campo opcional. Nova fricção = tempo de escrita (+30-60 s [hipótese]) e decisão "preencho o 2º?".
- LV3: alta. Até 2 itens + 3º campo opcional. Aqui aparece a fricção de elaboração ("porquê", "o que me atrapalha"), que é a mais emocionalmente carregada (introspecção sobre obstáculo).
- Subir de nível = ponto de maior risco de abandono: a pessoa estava constante (>= 80%) e a próxima conclusão custa mais. Explicação concorrente: o abandono pós-convite não é peso do nível, é perda da rotina por qualquer mudança (viés do status quo; Samuelson & Zeckhauser 1988 [fora do catálogo, verificar]). Dado que separa: abandono em 14 dias após "Sim" vs. após "Agora não" vs. hábitos que nunca foram convidados com mesma constância.

## (a) Recompensa muda por nível?

Opções:
1. Igual em todo nível. Prós: sem inflação, sem mensagem "LV1 vale menos", sem risco de recompensa extrínseca corroer motivação. Contra: nível vira só narrativa; o convite perde "o que ganho".
2. Maior por nível (SPEC: base, +pequeno, +maior). Risco: efeito de sobrejustificação (Deci, Koestner & Ryan 1999, meta-análise [fora do catálogo, verificar]): recompensa tangível contingente à tarefa tende a reduzir motivação intrínseca em tarefa já interessante. Risco extra: quem desce de nível lê como perda (aversão à perda; Kahneman & Tversky 1979 [fora do catálogo]) mesmo com a regra "nunca retira". Risco econômico: inflação (SPEC §9.3).
3. Valor igual + bônus de consistência (ex.: marco de constância, fora do nível). Premia o comportamento desejado (regularidade), não o esforço do passo; quem desce não perde nada porque o bônus é de constância.
4. Reconhecimento não monetário (pet reage, marca visual do nível, entrada no jornal). Custo zero de economia; alinha com Finch no benchmark do catálogo ("reforço emocional, nunca cobrador").

Recomendação [hipótese]: opção 1 + 4 como base; adicionar 3 só se funil mostrar plateau. Não pagar mais por LV2/LV3. Mostrar `RewardPill` com valor igual, e fazer o convite vender o que a pessoa ganha sem moeda (o pet, o passo, a marca). Se o dono quiser a opção 2, limitar a acréscimo pequeno (<= 20% do base, como o +10/+12 do wireframe) e nunca exibir o valor do LV acima como isca no convite de descer.
Medida: A/B (igual vs +20%): aceite do convite, constância 21 dias após subir, taxa de conclusão em LV2. Meta de decisão: se +20% não elevar constância pós-subida acima de ruído, manter igual. Efeito esperado, previsão: pequeno (ordem de poucos pontos percentuais).

## (b) Convite: 1 toque vs duas etapas

- 1 toque para hábito do catálogo: remove fricção (ordem de preferência: remover fricção primeiro). Plano já está no corpo do convite. Concordo com a SPEC.
- Risco: aceite impulsivo sem ver o novo alvo. Mitigação: o convite mostra "Hoje LV1 / Novo LV2" lado a lado (já no wireframe B) e a ação é reversível (descer sem culpa). Reversibilidade torna o 1 toque ético.
- Hábito criado pela pessoa: manter 2º passo, porque ela precisa escolher o item a aumentar (decisão real, não confirmação).
- Alternativa concorrente: manter 2 etapas "confirma" reduz arrependimento. Dado que separa: taxa de "Sim" seguido de reverter/descer em 7 dias; se > ~20% [hipótese, sem base], reconsiderar.
- Guarda: aceite 40-60% da SPEC é intervalo arbitrário; "acima disso pode estar cedo" é só hipótese. Melhor guarda é a constância pós-subida, não o aceite.
- Ético: "Agora não" com peso visual igual ao primário. Hoje o wireframe tem primário/secundário; garantir contraste e alvo equivalentes (não esconder o "não" como link cinza).

## (c) Jornal: 1 campo obrigatório, 2 e 3 opcionais

Concordo com o princípio da SPEC (o que cresce é elaboração, não obrigação), mas o risco de virar lição de casa é real:
- Efeito de campo vazio visível: campos em branco criam sensação de tarefa incompleta (efeito Zeigarnik/lacuna visível; evidência de replicação fraca [fora do catálogo, tratar como hipótese]).
- Conflito de mensagem: o título do pop-up "LV2" e 2 campos sugerem que o esperado é preencher os dois, mesmo com "libera com 1".
Como evitar:
1. Mostrar campos 2 e 3 recolhidos ("+ Acrescentar outra coisa", opcional) em vez de caixas vazias. Hipótese: reduz percepção de obrigação. Teste: A/B com campos visíveis vs recolhidos, medir conclusão e % que preenche extra.
2. Nenhum contador, barra "1 de 2", ou selo "completo". A SPEC já diz que fração completa não é meta; também não exibir ao usuário.
3. Nunca condicionar recompensa ao número de campos. Recompensa igual com 1 campo. Se paga mais por completo, o opcional vira obrigatório disfarçado.
4. Hint "Pode concluir só com um" fica; copy sem "só" culposo: "Um já basta."
5. LV3 "O que me atrapalha" em Valores é introspecção sobre obstáculo; pode disparar ruminação em estado vulnerável. Manter opcional, sem pontuação e sem lembrete de "faltou". Reforço: o catálogo exige aviso de CVV 188 em categorias de exposição; avaliar se esta categoria de jornal precisa de caminho de saída se o texto sugerir sofrimento [hipótese, escalar a compliance].
6. Pergunta aberta: o texto vai a um Caderno privado? Se algo lembra "revisar o que escreveu", virou cobrança. Manter privado.
Medida: % de conclusões com 1 campo (alvo >= 90% da SPEC está bem), % de usuários LV2/3 que reduzem para 1 campo após semanas (sinal saudável, não falha), taxa de abandono do hábito de jornal por LV.

## (d) Subir e descer sem punir

Estado da SPEC: sobe só por convite aceito; descer só por oferta; recompensa já ganha preservada; cooldown 14 d. Boa base. Pontos de atenção:
- Linguagem: "descer" proibido, boa. Evitar também "LV" caindo numa tela de perfil visível como retrocesso; mostrar nível como "passo atual", sem comparação com outros.
- Perda silenciosa: a SPEC diz que ausência >= 2 dias não conta contra. Manter. Mas "14 dias seguidos < 40%" pode disparar a oferta de descer num momento de culpa; texto da oferta deve ser sobre carga ("quer um passo mais leve?"), não sobre falha.
- "Agora não" sem registro: bom (nada de contador de recusas). Mas a re-pergunta em 10 dias tem custo de irritação se recorrente; limitar a no máximo 2 re-perguntas seguidas, depois esperar 30 dias [hipótese].
- Efeito do streak: o app NÃO tem streak punitivo visível na SPEC; não introduzir. Referência: Duolingo com proteção de streak (benchmark do catálogo, é desenho de produto, não evidência de efeito).
- Autonomia de entrada: oferecer "mudar de nível quando eu quiser" nas Configurações do hábito (voltar e subir manualmente). Hoje só há o convite. Dá controle (autodeterminação; Ryan & Deci 2000 [fora do catálogo, verificar]) e reduz a sensação de ser conduzido.
- Regra de entrada ao descer: preserva observação (bom).

## Filtro ético

Nada manipulativo encontrado no desenho central: sem urgência artificial, sem escassez, sem custo oculto, saída livre. Riscos sinalizados:
1. Recompensa maior por nível + convite exibindo "+12" pode funcionar como isca; mitigado por recomendação (a).
2. Primário forte vs "Agora não" fraco (dark pattern de assimetria): exigir paridade visual no convite de subir (hoje só o de descer tem paridade garantida).
3. LV3 introspectivo em estado vulnerável (item c.5).
4. "Salvo no aparelho" offline: ok, honesto.
Caminho honesto equivalente: já descrito nos itens acima.

## O que medir antes de decidir (encaminhar ao alpha-gestor-pesquisa)

Sem funil hoje; instrumentar:
1. Criação concluída / iniciada (meta da SPEC 85% é chute; medir baseline antes).
2. Aceite do convite, abandono em 14 d após Sim e após Agora não, constância 21 d pós-subida.
3. Conclusão de jornal por LV, % com campos extras, % que regride para 1 campo.
4. Teste de percepção com 5-8 pessoas (usabilidade moderada): "o que você acha que é obrigatório?" nos campos opcionais, e "o que significa Agora não?". Percepção prevista não é percepção medida.
5. A/B de recompensa (igual vs +20%), se o dono insistir no valor por nível.

## Resposta às perguntas abertas da SPEC (hipóteses)
1. Recompensa: igual + reconhecimento não monetário.
2. Convite: 1 toque para catálogo; 2º passo só para hábito criado.
3. Jornal: só o 1º obrigatório, extras recolhidos, sem contador.
4. Pop-up na própria tela: ok, com "Ir ao Caderno" secundário.
5. Textos de campo 2/3: alinhar com redator UX; retirar a frase "respaldo na literatura" para o porquê (não provado no catálogo).

Limites: não li o código nem rodei nada; li apenas a SPEC e o catálogo. Fontes marcadas [fora do catálogo, verificar] vêm de memória, não foram checadas nesta sessão.
