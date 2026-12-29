# Interação com o Soulmon: pesquisa e proposta

> **Estado:** caminho decidido pelo dono em 28/12/2026 (seção 0). Implementação em pacotes (seção 7); cada merge pede novo sim.
> **Pedido do dono:** comandos pela conversa, personalidade perceptível, e um chat que entenda o que o jogador faz.
> **Contrato vigente das ações:** `CHAT-SOULMON.md`. Este documento propõe o que vem depois dele.
> **Limites que não mudam:** o Soulmon não é tratamento, não avalia risco e não faz triagem. A cláusula SAFETY e o bloco NEVER de `functions/api/chat.js` valem para tudo abaixo, inclusive para o motor por regras. O modelo nunca escreve no save.

## 0. Decisões do dono (28/12/2026, em modal)

1. **Caminho:** regras + IA como voz. Custo zero.
2. **Reserva de IA:** trocar o Gemini gratuito pela IA gratuita da Cloudflare, sem gasto, depois de um teste de 50 conversas em português.
3. **Comandos:** os quatro grupos aprovados (aparência, idioma e som, jogos, lugares e telas). Conta, compras, notificações e privacidade ficam fora.
4. **Hábito parado:** o Soulmon pode citar pelo nome o hábito quieto e convidar a uma versão mais leve, quando perguntado **e também por conta própria**, no máximo uma vez por dia e nunca em dia ruim. O nome não sai do aparelho; nunca conta falha nem cobra.

## Resumo em seis linhas

1. Nenhuma IA gratuita aguenta o app crescendo. A melhor camada grátis cobre cerca de 220 jogadores ativos; mil jogadores ativos custam de 15 a 25 dólares por mês na opção mais barata.
2. Por isso a base passa a ser um **motor por regras dentro do app**: grátis, funciona sem internet, nunca "cansa", e é o único jeito de usar o nome dos hábitos sem mandar nada para fora.
3. A IA vira **a voz**, não o cérebro: quando há cota, ela reescreve com mais naturalidade o que as regras decidiram dizer e cuida da conversa livre.
4. Os **comandos** ("interface minimalista", "muda pra inglês", "quero jogar Elemental Fusion") são reconhecidos no aparelho, sem gastar IA. Lista na seção 4.
5. A **personalidade** hoje só existe dentro do prompt da IA. Sem IA o Soulmon responde igual para todo mundo, embora o app já tenha 610 falas por arquétipo que o chat não usa.
6. Gasto proposto agora: **zero**. A única troca de provedor sugerida (reserva Gemini grátis por Workers AI grátis) é por privacidade, não por custo.

## 1. Retrato do chat hoje (lido no código, `origin/main` em 28/12/2026)

| Peça | Como está |
|---|---|
| Provedor | Groq `openai/gpt-oss-120b` com reserva Gemini `gemini-3.5-flash-lite` (`functions/api/_llm.js`). Não é um modelo pequeno, como se supunha. |
| Teto de uso | 20 mensagens por dia no grátis, 100 no pago, **250 por dia somando todos os jogadores** (`AI_LIMITS.chat`, `_aiGuard.js:102`). Com 13 jogadores no teto do grátis o chat inteligente acaba para todos. |
| Ações | 5 ferramentas: `create_task`, `create_habit` (cartão de confirmação), `flip_soulmon`, `fly`, `land` (aplica com "Desfazer"). Validação no servidor, portão de intenção e segunda validação no cliente. Nenhuma ação de configuração ou navegação. |
| Comportamento | `chatBehavior.ts` monta um resumo de 7 dias só com contagens. Só sai quando a pessoa pergunta "como estou indo" (`FEEDBACK_ASK`). Fora disso o chat não sabe nada do que ela fez, além de vida, energia, vínculo e humor do dia. |
| Comentário do dia | Código existe (`feedbackProativo`), mas `chatSettingsFor` (`personality.ts:219`) descarta `proactiveFeedback`. **Nunca dispara.** |
| Personalidade | `soulmonCharacterFor` deriva arquétipo, traços, nuance e manias do Big Five; vão como uma linha do prompt (`characterBlock`). |
| Sem IA | `getPetResponse` (`ChatBox.tsx:236`): 17 categorias por palavra-chave, cerca de 99 frases por idioma, **iguais para todos os arquétipos**. Não lê comportamento, não executa ação. |
| Segurança | `chatSafetyDecision` roda no aparelho antes de tudo; fala de crise recebe texto fixo e não sai do aparelho. Fica como está e continua sendo o primeiro passo. |
| Achados soltos | `useAI` não é gravado (volta ligado a cada abertura); `AISettingsModal` não é renderizado por ninguém; o cliente ignora o campo `limited` do servidor. |

Diagnóstico: as três queixas do dono têm causa única. Tudo que é "inteligente" depende de uma chamada de IA com teto global de 250 por dia, e o caminho sem IA é um banco de frases genéricas.

## 2. Opções de IA

Volume usado na conta: mil jogadores ativos, 150 mensagens por mês cada, 1.200 tokens de entrada e 120 de saída por mensagem (180 M de entrada e 18 M de saída por mês; cerca de 5.000 mensagens por dia). Páginas oficiais lidas em 28/12/2026. Preço e limite mudam: conferir de novo antes de qualquer gasto.

### 2.1 Camadas gratuitas

| Opção | Mensagens por dia antes de parar | Observação |
|---|---|---|
| Groq grátis (o de hoje) | cerca de 100 por modelo | A tabela de `console.groq.com/docs/rate-limits` mostra 100 pedidos por dia para `gpt-oss-120b`; o `CHAT-SOULMON.md` registra 1.000 (lido em 11/10/2026). **O dono precisa conferir em console.groq.com/settings/limits.** Sem retenção por padrão. |
| Gemini grátis (a reserva de hoje) | não publicado | Os termos do plano grátis dizem que as mensagens são usadas para melhorar produtos, podem ser lidas por revisores humanos, e que não se deve enviar dado pessoal. Não pode ser oferecido a usuários da Europa. **Problema de privacidade para um chat íntimo.** |
| Cloudflare Workers AI grátis | cerca de 1.095 (`llama-3.1-8b-fast`), 705 (`gemma-4-26b`), 3.257 (`granite-4.0-h-micro`) | 10.000 neurônios por dia. No plano Workers Free para com erro ao chegar no limite, então não gera cobrança. Não treina com o conteúdo e não guarda. Já é a plataforma do app. |
| Cerebras teste grátis | cerca de 757 | A página de preços traz nota de "não destinado a produção". |
| OpenRouter grátis | 50 (1.000 depois de comprar 10 dólares uma vez) | |
| Mistral grátis, GitHub Models | 0 | Sem API grátis; GitHub Models foi aposentado. |

Nenhuma cobre 5.000 por dia. A melhor (Workers AI com modelo de 8B) atende cerca de 220 jogadores ativos.

### 2.2 Pago, por mil jogadores ativos por mês

| Opção | Dólares por mês |
|---|---|
| Workers AI `granite-4.0-h-micro` | 5 |
| Workers AI `llama-3.1-8b-fast` ou `qwen3-30b` | 15 |
| Workers AI `gemma-4-26b` (chamada de ferramenta confirmada na página do modelo) | 23 |
| Gemini 2.5 Flash-Lite pago | 25 |
| OpenAI `gpt-6-luna`, Claude Haiku 5.5 | 27 a 35 |
| Groq `gpt-oss-20b` | 37 |
| Groq `gpt-oss-120b` (o modelo de hoje) | 72 |

Fórmula: 180 × preço de entrada + 18 × preço de saída. Fontes: developers.cloudflare.com/workers-ai/platform/pricing, console.groq.com/docs/models, aistudio.google.com/docs/pricing, developers.openai.com/api/docs/pricing, platform.claude.com/docs/en/about-claude/pricing.

### 2.3 IA no aparelho

Descartada por ora. A API do Chrome não funciona no Android nem lista português; o Gemini Nano do Android só existe em aparelhos topo de linha e por API nativa; os modelos que cabem num celular simples (1B ou menos) não seguram persona em português com ferramentas. Fontes: developer.chrome.com/docs/ai/prompt-api, developers.google.com/ml-kit/genai.

### 2.4 Não verificado

Se a tabela de 100 por dia do Groq é mesmo a do plano grátis; os limites do Gemini grátis; a taxa base do Workers Paid; suporte a ferramenta nos modelos Workers AI de 8B; qualidade medida de chamada de ferramenta em português para modelos pequenos (não achamos benchmark: testar com 50 casos antes de trocar de modelo).

## 3. O que outros fazem e o que a literatura diz

- **Apps parecidos:** Woebot era todo roteirizado e fechou o app em 2025 (STAT, 02/07/2025). Wysa combina regras com IA e filtro determinístico de risco. Duolingo usa falas roteirizadas para os personagens e só põe IA no plano mais caro. Finch (pet de autocuidado) não mostra sinal de usar IA. Replika e Character.AI são IA pura, e é neles que estão os casos de dano e os processos.
- **O que funciona:** plano "se X, então Y" (d = 0,65 em 94 estudos); apoio à autonomia (perguntar antes de sugerir); autocompaixão depois de uma falha, que reduz o efeito "já que errei, larguei"; retorno sobre os dados da própria pessoa. Um estudo de 2024 (arXiv 2411.06723) mostrou que IA guiada por roteiro supera tanto a regra pura quanto a IA solta.
- **O que causa dano:** concordar com tudo (a pessoa confia mais e melhora menos); uso pesado ligado a solidão e dependência (OpenAI e MIT, 2025); culpa na despedida, usada por 5 de 6 apps de companhia (Harvard, 2025); sequência e "você deixou o bichinho triste"; IA que não percebe fala de crise (Stanford, 2025); robô roteirizado que foi trocado por IA sem teste e deu conselho de dieta (NEDA, 2023).
- **Personalidade combinada com o Big Five do jogador:** evidência fraca e misturada. Persona consistente é consenso de design. Ou seja: vale investir em o Soulmon ser sempre ele mesmo, não em refinar a combinação.
- **Leis novas a observar (parecer jurídico é do dono):** Nova York (05/11/2025) e Califórnia (01/01/2026) exigem aviso de que é IA e protocolo para fala de autolesão em "companheiros de IA"; a definição pode alcançar um pet que conversa. Illinois proíbe IA como terapia. O app já não se apresenta como terapia; falta um aviso visível de que o Soulmon é um personagem.

Cerca de metade dessas afirmações veio de resumos de busca, não do texto integral. Lista de fontes na seção 8.

## 4. Comandos pela conversa (proposta)

Padrão mantido: ação fechada, validada, com teto por resposta. Reversível aplica direto com "Desfazer". O que grava dado pede confirmação. O que mexe em conta, compra ou privacidade nunca é executado pelo chat: o Soulmon abre a tela certa.

**Novidade de desenho:** os comandos são reconhecidos **no aparelho**, logo depois da checagem de segurança e antes de qualquer IA (`src/utils/chatCommands.ts`, novo). Não gastam cota, funcionam com a IA desligada e sem internet. O reconhecimento é estrito (verbo + alvo, PT e EN); o que não casar segue para a conversa normal. Numa etapa posterior, opcional, as mesmas ações viram ferramentas da IA para pegar frases mais soltas.

### 4.1 Aplica direto, com "Desfazer"

| Comando | Exemplo | Função que a tela já usa |
|---|---|---|
| Interface minimalista ou com arte | "quero a interface minimalista" | `useUiSkin().setSkin('minimal' \| 'arte')` |
| Tema claro ou escuro | "deixa escuro" | `useTheme().setMode` |
| Idioma português ou inglês | "muda pra inglês", "speak Portuguese" | `setLanguage` + `writeLocal` (limpa idioma extra antes) |
| Visual da casa: Soul Flame ou Cotton Candy | "quero o Cotton Candy" | `handleSaveHomeDecor` (o desfazer restaura visual, fundo, tema e interface) |
| Efeitos sonoros e música | "desliga a música" | `handleToggleSound`, `ligarMusica` / `desligarMusica` |
| Tela anos 90 | "liga a tela antiga" | `ligarFundoCrt` |
| Jeito de falar: parecido comigo ou complementar | "fala mais do meu jeito" | `soulmonVoiceMode` |
| Virar, voar, pousar | (já existe) | `applySpritePose` |

### 4.2 Leva a um lugar (só navega)

| Comando | Destino |
|---|---|
| "quero jogar Match 3 / Elemental Fusion", corrida, pedra-papel-tesoura, Chuva de Almas | abre o jogo (pelo mesmo caminho do atalho da Home, que cobra energia ao começar a rodada) |
| Eco, Trilha, Selo, Hunt | abre o salão da Mente |
| "quero respirar", "me acalma" | abre o Refúgio |
| loja, conquistas, torneio, duelo, passeio, fenda, calabouço, ferreiro, oficina de foco, evolução, vínculo, perfil, biblioteca, feira, guilda, amigos | `requestGoToBuilding('area.lote')` |
| mapa, configurações, missões, correio, agenda, mochila, guia | abridores do `App.tsx` por um evento novo |

As recusas que já existem (demo, forma bebê, dormindo, sem energia) continuam sendo da tela de destino; o Soulmon só avisa, sem culpa.

### 4.3 Pede confirmação

`create_task`, `create_habit` (já existem); `unusual_day` (em andamento na branch `feat/chat-dia-atipico`, não duplicar).

### 4.4 Fora do chat (o Soulmon abre Configurações e diz onde fica)

Notificações (depende de permissão do sistema), horários de sono e refeição, meta de passos, telemetria, lista pública do torneio, ligar ou desligar a própria IA, trocar nome, apagar ou restaurar conta, login, compras.

## 5. Personalidade: avaliação e melhoria

**Hoje funciona pouco, por três motivos.**

1. **Só existe com IA.** Sem cota, as respostas locais são as mesmas para os 7 arquétipos. E o app já tem `petVoiceLines.ts` com 610 falas por arquétipo, usadas na Home e nunca no chat.
2. **No prompt, o caráter é uma linha entre cinco fontes de estilo que disputam** (galho, humor, tom, motivação, caráter). O galho "power" pede fala explosiva enquanto o arquétipo "calmo" pede frases curtas; o modelo tira a média e sai genérico.
3. **Os testes provam que o bloco entra no prompt, não que a fala muda** (`chat.personalidade.test.js`).

**Proposta.**

- Banco de respostas do chat por arquétipo (as 17 categorias de hoje × 7 vozes + neutro), no mesmo formato e com a mesma régua de palavras proibidas de `petVoice.test.ts`. As manias entram de vez em quando.
- No prompt: o caráter passa a ser a fonte principal de estilo, com duas falas de exemplo tiradas do banco; galho e humor viram tempero e perdem quando contradizem.
- Teste de distinção: para a mesma situação, cada arquétipo tem que produzir fala diferente, e nenhuma fala pode cair na lista proibida. Para a IA, um roteiro manual de 20 mensagens × 7 arquétipos lido por pessoa antes de cada troca de prompt ou modelo.
- Não investir em refinar a combinação com o Big Five (evidência fraca). Investir em consistência.

## 6. O motor: regras decidem, IA dá a voz

```
mensagem
  └─ 1. segurança (chatSafety, já existe) ── fala de crise → texto fixo, fim
  └─ 2. comando (chatCommands) ───────────── aplica ou navega, fala curta do arquétipo, fim
  └─ 3. cena (motor por regras) ──────────── escolhe O QUE dizer a partir do que a pessoa fez
        └─ 4a. com IA e cota: manda a cena (id fechado + contagens) e a IA escreve na voz dele
        └─ 4b. sem IA: fala pronta da cena no arquétipo, com o nome do hábito preenchido no aparelho
```

**Cenas.** Cada cena é uma regra: condições sobre o estado, prioridade, e um conjunto de falas por arquétipo em PT e EN. A mais específica que casar vence; as genéricas são a rede (modelo do diálogo dinâmico da Valve, GDC 2012). Cada fala tem descanso para não repetir. Exemplos de cenas iniciais, todas tiradas de dados que o app já tem:

| Cena | Condição | O que o Soulmon faz |
|---|---|---|
| Voltou | `daysAway ≥ 1` | fica contente, não cita o tempo nem o que ficou para trás |
| Dia difícil | humor do dia baixo ou dia atípico | fica junto, não propõe nada |
| Fechou tudo | devidos de hoje todos feitos | nomeia o ato e o efeito, sem "parabéns" |
| Melhor horário | maioria das conclusões numa parte do dia | comenta o padrão ("de manhã as coisas andam") |
| Área forte | uma categoria concentra as conclusões | comenta a área |
| Hábito quieto | um hábito sem registro há 2 dias ou mais | quando perguntado, ou por conta própria no máximo 1 vez por dia e nunca em dia difícil (decisão 4): cita o hábito e convida a uma versão mais leve ou a um plano "depois de X, eu faço Y" |
| Descansou | usou escudo de descanso | trata como cuidado |
| Muita coisa aberta | muitas tarefas abertas | pergunta qual é a única de hoje; não conta as outras |
| Pergunta "como estou indo" / "onde tenho dificuldade" | `FEEDBACK_ASK` ampliado | junta até dois fatos acima |

**Regras de tom, iguais para regra e IA.** Nunca culpar, nunca contar o que não foi feito, nunca citar sequência ou prazo, nunca empurrar tarefa em dia ruim, nunca se colocar como motivo, nunca citar telefone ou serviço. Sugestão sempre como convite e no máximo uma. Não concordar com tudo: nomear fatos. Em conversa longa, apontar para pessoas de verdade em vez de prender. Um teste varre todas as falas das cenas atrás das palavras proibidas, como já se faz em `petVoice.test.ts`.

**Privacidade.** O motor roda no aparelho e pode ler nome de hábito, porque nada sai. Para a IA vai só o id da cena (lista fechada) e as contagens que já são permitidas hoje. A fala volta com um marcador que o aparelho troca pelo nome do hábito. O teste `ia.camposEnviados.contract.test.ts` ganha o campo novo e continua barrando texto.

**Provedor.** Recomendação: manter o Groq grátis como principal enquanto houver cota e trocar a reserva Gemini grátis por Workers AI grátis (não treina, não guarda, sem chave nova, para sozinho no limite). Só mexer depois de um teste de 50 casos em português. Qualquer plano pago fica para quando o número de jogadores pedir, com nova decisão do dono.

## 7. Plano em pacotes pequenos

Cada pacote: teste, `tsc`, vitest e build verdes, PR próprio, merge só com o sim do dono. Os pacotes que tocam `chat.js`, `_chatActions.js`, `chatActions.ts`, `ChatBox.tsx`, `CompanionHUD.tsx` ou `App.tsx` partem da `main` depois que `feat/chat-dia-atipico` entrar.

| # | Pacote | Entrega | Toca arquivo travado? |
|---|---|---|---|
| 1 | Reconhecedor de comandos | `chatCommands.ts` puro + testes PT/EN (o que casa e, principalmente, o que não pode casar) | não |
| 2 | Comandos de aparência | liga o pacote 1 ao chat: interface, tema, idioma, visual, som, com "Desfazer" | sim |
| 3 | Comandos de navegação | jogos, prédios, telas | sim |
| 4 | Voz por arquétipo sem IA | banco de respostas por arquétipo + teste de distinção e de palavras proibidas | banco não; ligação sim |
| 5 | Motor de cenas | `chatScenes.ts` puro + falas + testes; depois a ligação | motor não; ligação sim |
| 6 | Prompt de personalidade | caráter como fonte principal, exemplos, roteiro manual de avaliação | sim |
| 7 | Voz por IA sobre a cena | campo `scene` fechado no servidor, marcador de nome, contrato de campos enviados | sim |
| 8 | Reserva Workers AI | só depois do teste de 50 casos e do sim do dono | sim |

Os pacotes 1, 4 (banco) e 5 (motor) podem começar já, porque são arquivos novos.

**Pendências achadas no caminho, fora deste escopo:** gravar a escolha de IA ligada ou desligada; decidir se o "Comentário do dia" volta ou sai (hoje é código morto); remover `AISettingsModal` e `LanguageContext` sem uso; aviso visível de que o Soulmon é um personagem e não um profissional; conferir o limite real do Groq no painel.

**Pacote 1, medido em 29/12/2026:** 0 engano em 750 frases comuns, 0 comando trocado em 400 pedidos. Em 100 pedidos inéditos (medidos antes de qualquer ajuste com eles) reconheceu 90; 15 a 20 deles eram parecidos com frases já vistas. Num conjunto anterior mais rebuscado, também inédito, foram 63. As frases são sintéticas, escritas por IA, não de jogadores.

## 8. Fontes (todas lidas em 28/12/2026)

Preços e limites: console.groq.com/docs/rate-limits · console.groq.com/docs/models · console.groq.com/docs/your-data · developers.cloudflare.com/workers-ai/platform/pricing · developers.cloudflare.com/workers-ai/platform/data-usage · developers.cloudflare.com/workers-ai/features/function-calling · aistudio.google.com/docs/pricing · aistudio.google.com/docs/terms · openrouter.ai/docs/api-reference/limits · docs.mistral.ai/inference/pricing · inference-docs.cerebras.ai/support/rate-limits · developer.chrome.com/docs/ai/prompt-api · developers.google.com/ml-kit/genai.

Produtos: statnews.com/2025/07/02 (Woebot fecha) · spectrum.ieee.org/woebot (26/05/2024) · mobihealthnews.com (Wysa, 2023) · techcrunch.com/2023/03/14 (Duolingo Max) · mozillafoundation.org/privacynotincluded/finch-self-care-pet (04/2023) · techcrunch.com/2025/10/29 (Character.AI e menores).

Evidência: nature.com/articles/s41746-023-00979-5 (Li et al., 2023) · jmir.org/2023/1/e43862 (He et al., 2023) · mental.jmir.org/2017/2/e19 (Fitzpatrick, 2017) · technologyreview.com/2025/03/28 (Therabot) · Gollwitzer e Sheeran 2006 (planos se-então) · pubmed.ncbi.nlm.nih.gov/37619622 (autocompaixão e recaída) · arxiv.org/abs/2411.06723 (IA guiada por roteiro) · arxiv.org/pdf/2401.00609 (personalidade de agentes).

Dano e lei: arxiv.org/abs/2510.01395 (bajulação) · openai.com/index/affective-use-study (21/03/2025) · library.hbs.edu/working-knowledge (culpa na despedida, 06/10/2025) · hai.stanford.edu (11/06/2025) · npr.org/2023/06/08 (NEDA Tessa) · ftc.gov (inquérito 6(b), 11/09/2025) · mofo.com (leis de NY e CA, 20/11/2025) · idfpr.illinois.gov (04/08/2025) · apa.org (aviso de 13/11/2025).

Motores por regras: emshort.blog/2012/03/16 (palestra da Valve, GDC 2012) · emshort.blog/2019/03/05.
