# Planejar o dia: segurança e privacidade (D-10)

Autor: alpha-security · 06/12/2026 · Escopo: integração com Google Agenda (ler compromissos, escrever atividades, notificar).
Status das fontes: as URLs abaixo foram consultadas em 06/12/2026. A página de escopos da Calendar API **não traz a classificação sensível/restrita**; essa classificação vem do console do Google Cloud (tela de "Acesso a dados") e precisa ser conferida lá antes de decidir. Onde está "a confirmar no console", não é afirmação.

## 1. Classificação dos dados

| Dado | Sensibilidade | Por quê | Onde pode viver | Retenção |
|---|---|---|---|---|
| Título/descrição do compromisso | **Alta** (mesmo nível do Caderno) | Revela saúde ("psiquiatra"), religião, vida íntima, trabalho | Só memória do app durante a tela; **não persistir** | Sessão da tela |
| Horário início/fim | Média | Rotina e ausência de casa | Memória; opcional cache do dia em `GameState` só como faixa ocupada sem título | Dia corrente |
| Convidados (e-mails, nomes) | **Alta, de terceiros** | Dado de quem não consentiu | **Não coletar** (pedir `fields` sem `attendees`) | Nunca |
| Local, link de reunião, anexos | Alta | Endereço, links com token | **Não coletar** | Nunca |
| Atividade criada pelo jogador | Alta (é o `plano` do Caderno) | Mesma regra do `cadernoSave.ts` | Save do titular + evento na agenda dele | Até o jogador apagar |
| ID do evento escrito pelo app | Baixa | Necessário para editar/apagar depois | Save do titular | Enquanto a atividade existir |
| Token OAuth (access/refresh) | **Crítica** | Dá acesso à agenda inteira | Ver §4 | Até desconectar |

Regra: **dado que não é coletado não vaza.** Pedir à API só `items(id,summary,start,end,status,transparency)`; sem `attendees`, `location`, `description`, `conferenceData`, `attachments`.

## 2. Fronteiras de confiança

1. Google → app (leitura): resposta da API é entrada não confiável (título pode ter HTML/script). Renderizar como texto, nunca `innerHTML`.
2. App → Google (escrita): só eventos criados pelo app; marcar com `extendedProperties.private.soulmon=1` e só editar/apagar eventos com essa marca **e** cujo ID está no save.
3. App → nosso backend (save na nuvem, worker): títulos da agenda **não cruzam**. Se o token tiver de cruzar (opção servidor), ver §4.
4. App → IA/chat/telemetria/guilda/perfil público: **fronteira fechada** (§5).

## 3. Threat model curto (STRIDE)

| Ameaça | Ator/vetor | Impacto | Prob. | Controle | Verificação (alpha-qa) |
|---|---|---|---|---|---|
| Vazamento de título para IA/telemetria | Dev futuro inclui `GameState` ou estado da tela no payload | Alto | Média | Lista de bloqueio no contrato de payload, como o Caderno | Estender `cadernoSensivel.contract.test.ts` (ou novo `agendaSensivel.contract.test.ts`) com campos/tipos da agenda; teste falha se aparecerem em payload de chat, analytics, log |
| Roubo de refresh token | Malware/backup do aparelho, log, XSS na web | Acesso à agenda inteira | Média | Token só no armazenamento seguro (§4); nunca em `localStorage`, save, log ou URL; CSP já existente | Grep no build por `refresh_token`; teste que o save serializado não contém chave de token |
| Adulteração/apagar evento do jogador | Bug ou save adulterado aponta ID de evento alheio | Perda de dado do titular | Média | Só PATCH/DELETE em evento com marca privada do app; com `calendar.app.created` o próprio Google impede | Teste unitário: delete recusado sem marca; teste manual em conta de teste |
| Elevação de escopo | Pedir `calendar` amplo "para garantir" | Superfície e verificação maiores | Média | Escopos do §6, pedido incremental | Revisão do código do pedido de consentimento: lista exata de escopos |
| Injeção via título | Convite malicioso de terceiro com HTML | XSS na web | Baixa | Render só como texto (React já escapa; vetar `dangerouslySetInnerHTML`) | Teste render com título `<img onerror>` |
| Notificação expõe título na tela bloqueada | Terceiro olha o celular | Médio | Alta | Notificação local com visibilidade privada; texto padrão "Atividade agendada" se o jogador não liberar | Teste manual em Android com tela bloqueada |
| Negação de serviço/cota | Polling da API | Cota estourada, bateria | Baixa | Ler só ao abrir a tela; sem sync em background | Revisão: nenhum job periódico |
| Repúdio | Jogador diz que o app apagou evento | Confiança | Baixa | Log local (sem título) de ID+ação | Teste do formato do log |

## 4. Onde o token pode morar

- **Recomendado: no aparelho, sem refresh token no servidor.** Android: login Google nativo (o projeto já usa `@capacitor-firebase/authentication`) pedindo os escopos de agenda; access token curto em memória; renovação pelo Google Play Services. Nada no save, nada no worker.
- Web: fluxo de token do Google Identity Services (token curto em memória, sem refresh token); reconectar quando expirar. Nunca `localStorage`.
- **Evitar:** refresh token no backend (worker/KV). Se um dia for preciso (ex.: escrever na agenda sem o app aberto), exige cifra em repouso com chave fora do KV, escopo mínimo e passa a ser dado do servidor, o que muda Data Safety e aumenta a revisão. Não modelado aqui.
- Segredo do cliente OAuth (client secret, se houver): só em secret do worker/CI, nunca no repo (o repo é público).

## 5. O que NUNCA pode sair do aparelho/save do titular

Título, descrição, horário, local, convidados, IDs de evento e o token **não vão para**: payload de IA ou chat (ChatBox, Oráculo, qualquer LLM), telemetria/analytics/crash report, logs de console em produção, métricas, perfil público, guilda, ranking, recomendações. Também vale para a política do Google: a seção Limited Use proíbe usar dado da API para treinar modelo de IA e transferir a terceiros fora do serviço ao usuário. Se no futuro alguém quiser "IA sugere o dia a partir da agenda", isso é **nova decisão do dono + nova revisão**, com consentimento explícito à parte.

## 6. Escopos OAuth mínimos

| Escopo | Dá | Classificação (a confirmar no console) | Uso |
|---|---|---|---|
| `calendar.app.created` | Criar agenda secundária e ler/editar/apagar **só eventos nela** | Esperado: **não sensível** | **Escrita** (D-10 "volta pra agenda") |
| `calendar.events.readonly` | Ler eventos de todas as agendas | Sensível | Leitura dos compromissos |
| `calendar.events.owned.readonly` | Ler eventos só de agendas que o jogador possui | Sensível (provável) | Alternativa de leitura mais estreita |
| `calendar.freebusy` / `calendar.events.freebusy` | Só blocos ocupado/livre, **sem título** | Esperado: não sensível | Leitura mínima possível |
| `calendar.readonly` | Ler tudo, incluindo configurações e lista de agendas | Sensível | **Não usar**, mais amplo que o preciso |
| `calendar.events` | Ler e editar **todos** os eventos | Sensível | **Não usar**: escrita ampla dispensável |

**`calendar.app.created` resolve a escrita sem leitura ampla? Sim.** O app cria uma agenda "Soulmon" na conta do jogador e escreve lá; ela aparece no Google Agenda dele junto com as outras. Não dá leitura dos compromissos dele, e o Google bloqueia tocar em eventos fora dessa agenda (controle de adulteração de graça). Custo: as atividades ficam numa agenda separada (cor própria), não na principal.

Para **ler**, há duas opções:
- **A (recomendada): `calendar.freebusy`** — a grade mostra "Ocupado 9h–10h" sem título. Sem dado sensível no app, provavelmente sem verificação de escopo sensível. Perde o nome do compromisso.
- **B: `calendar.events.readonly`** (ou `events.owned.readonly`) — mostra títulos. Escopo sensível: verificação do Google (§7) e Data Safety declarando "eventos de calendário".

Pedido **incremental**: escopos só quando o jogador toca "Conectar agenda", nunca no login.

## 7. Exigências externas (fontes consultadas em 06/12/2026)

- Escopos da Calendar API: https://developers.google.com/workspace/calendar/api/auth (diz que apps públicos com certos escopos passam por verificação e pede "o escopo mais estreito possível"; não lista sensibilidade).
- Verificação de escopo sensível: https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification e https://support.google.com/cloud/answer/13463073 — em geral: domínio verificado, página inicial e política de privacidade no mesmo domínio, justificativa por escopo, **vídeo demonstrando o uso**, app em "produção". Escopos **restritos** (não é o caso da agenda) exigem auditoria de segurança anual; a agenda, até onde consta, não é restrita: confirmar no console.
- Política de dados do usuário das APIs do Google (Limited Use): https://developers.google.com/terms/api-services-user-data-policy — uso só para a função visível ao usuário, sem venda, sem anúncios, sem leitura humana salvo exceções, sem treino de IA generalista; política de privacidade tem de declarar o uso.
- Play, Data Safety: https://support.google.com/googleplay/android-developer/answer/10787469 — "Eventos do calendário" é tipo de dado próprio (em "Calendário"). Se os dados **não saem do aparelho** (opção recomendada) a Play não conta como "coletado", mas a política de privacidade ainda deve citar. Se forem para o servidor, declarar coleta, finalidade e se é opcional.
- Play, Política de Dados do Usuário: https://support.google.com/googleplay/android-developer/answer/10144311 — divulgação proeminente no app **antes** do pedido de permissão quando o uso não é óbvio, consentimento afirmativo, link para política de privacidade.
- Base legal (LGPD etc.): **não afirmada aqui**; não há §6 de conformidade documentado para este recurso. Escalar ao `alpha-compliance`/dono jurídico.

## 8. Consentimento e desconexão

- Desligado por padrão, mesmo com "Planejar o dia" adotado por padrão (D-01): adotar o hábito **não** conecta a agenda.
- Tela própria antes do consentimento do Google: o que lê (títulos ou só ocupado, conforme §6), o que escreve (agenda "Soulmon"), que nada vai para IA/servidor, como desligar. Botão afirmativo "Conectar".
- Recusa ou cancelamento: o recurso segue funcionando sem agenda.
- Desconectar em Configurações: revogar o token no Google (`https://oauth2.googleapis.com/revoke`), apagar estado local; perguntar se apaga também a agenda "Soulmon" (padrão: manter, é do jogador).
- Excluir conta do Soulmon: revoga o token; não apaga a agenda do jogador sem pedir.
- Token revogado pelo lado do Google (myaccount): o app detecta 401 e volta ao estado "não conectado" sem erro em loop.
- Notificações: permissão `POST_NOTIFICATIONS` (Android 13+) só ao ligar a primeira notificação de atividade; alarme exato só se necessário (Play restringe `USE_EXACT_ALARM`; preferir `SCHEDULE_EXACT_ALARM` ou janela inexata, decisão do architect).

## 9. Se usar o provedor local do Android (CalendarContract)

- Permissões `READ_CALENDAR`/`WRITE_CALENDAR` são **permissões perigosas de runtime**; não existe "só os eventos do app": `WRITE_CALENDAR` escreve em qualquer agenda e `READ_CALENDAR` lê **tudo**, incluindo convidados. Mais amplo que `app.created` + `freebusy`.
- Sem OAuth, sem verificação do Google Cloud, sem token para guardar (some o maior ativo crítico). Funciona com qualquer conta sincronizada (Samsung, Outlook) e offline.
- Data Safety: declarar "Eventos do calendário" se sair do aparelho; se ficar local, divulgação e política de privacidade continuam valendo; revisor da Play vê a permissão e cobra justificativa.
- Só Android: a web e a futura versão Steam ficam sem agenda.
- Escrita: criar uma agenda local própria (`ACCOUNT_TYPE_LOCAL`) não sincroniza para o Google; para "voltar pra agenda dele" precisa escrever numa agenda existente do usuário, o que exige `WRITE_CALENDAR` amplo. Controle compensatório: só editar/apagar eventos cujo ID está no save.
- Precisaria de plugin Capacitor novo (dependência ou código nativo).

## 10. Fora de escopo (risco aceito, não inexistente)

Sync em background/servidor; agendas compartilhadas de terceiros; Outlook/iCloud por API; contas Workspace com política de admin; uso dos dados para IA; base legal e DPIA; ameaças ao próprio Google.

## Dúvidas para o dono

1. Leitura da agenda: (a) **só ocupado/livre, sem título (`freebusy`) — recomendada**; (b) com títulos (`events.readonly`, exige verificação do Google com vídeo); (c) não ler, só escrever.
2. Escrita: (a) **agenda separada "Soulmon" (`calendar.app.created`) — recomendada**; (b) na agenda principal (`calendar.events`, escopo amplo); (c) não escrever.
3. Caminho técnico: (a) **API do Google, token só no aparelho — recomendada**; (b) CalendarContract local no Android (sem web); (c) os dois.
4. Ao desconectar: (a) **manter a agenda "Soulmon" e perguntar se quer apagar — recomendada**; (b) apagar sempre; (c) nunca apagar.
5. Texto da notificação na tela bloqueada: (a) **genérico "Atividade agendada" por padrão, jogador pode liberar o nome — recomendada**; (b) sempre o nome.
