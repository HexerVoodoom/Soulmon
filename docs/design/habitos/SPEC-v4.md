# SPEC v4 - Tarefas e hábitos com nível (pop-up central)

STATUS: DECIDIDA pelo dono. Parte da SPEC-v3.1. Copy: `COPY-v2.md`. Sem dados de funil: previsões de comportamento são [hipótese]. Não rodei app nem testes.

## 0. Decisões do dono (modal) e o que mudou da v3.1

1. Recompensa IGUAL em todos os níveis (por esforço, em Bits). Reconhecimento não monetário: selo "LV2", linha do pet, toast. Nada no jornal.
2. NÃO existe troca manual de nível. O nível só muda pelo convite (subir) ou pela oferta de leveza (descer), como no código atual, com "Agora não" de mesmo peso. Saíram: seletor do Wireframe C, tabela 4.2, testes de pulo de nível, `adiarConvite(now, dias?)`, mudança em `catalogLevelSignal.ts:183`, chaves `manual.*`, e a pergunta ao dono.
3. Campos do jornal TODOS VISÍVEIS (LV1 = 1, LV2 = 2, LV3 = 3). Só o 1º obrigatório. Saíram "+ outra coisa", botões de expandir e "Um já basta.". Texto-guia DENTRO do campo.
4. CVV 188 / caminho de saída em LV3 introspectivo = BLOQUEIO do PR3 (compliance), não pergunta ao dono.
5. PRs simplificados: PR1 center, PR2 convite/leve, PR3 campos do jornal.

Mantido: check livre; `dismissOnBackdrop:false`; uma entrada com `\n`; sem `RewardPill` no Caderno; foco do convite; re-pergunta só `nivelAdiadoAte` + `REPERGUNTAR_DIAS` (10), sem contador e sem campo novo no save; convite perde `moldura:'dono'` (`CatalogLevelInviteModal:44`).

## 1. Fluxo atual (resumo)

`CreateModal` em bottom (`moldura="dono" fundoVazio`, `dismissOnBackdrop={false}`); `TaskEditModal` é casca dele; nível na edição por `edicao.nivel` (`NivelNoEditar`, só LV2/LV3). Convite: `CatalogLevelInviteModal` em bottom com `moldura:'dono'`, 2 passos. Jornal: "Ir lá" (`DailyRituals:518`) abre a folha do prédio (`AreaView:779`) com o `CadernoSheet`. Só `BonusTaskIntroModal` já é center no domínio.

## 2. Escopo em center

Center: `CreateModal` (criar/editar), `TaskEditModal`, `NivelNoEditar` (dentro do pop-up), `CatalogLevelInviteModal`. `CatalogBrowserModal` e `CatalogMindNotice` entram no PR1 (1 dia a mais, secção 9). Fora: `FirstTaskCompletedPopup`, `HabitOverRecommendedPopup`, `BonusTaskIntroModal`, `LevelUpOverlay`, `CatalogOnboardingFlow`. Teste de grep: nenhum `ModalSheet` sem `placement="center"` nesses arquivos.
Padrão: `placement="center" titulo="inline" fundoVazio maxWidth={420}`; `dismissOnBackdrop:false` em criar, editar e convite. Entrada = fade; reduce-motion = aparição direta.

## 3. Fluxo e wireframes

1. "+" -> escolhedor de tipo -> "Nova tarefa" ou "Novo hábito".
2. Nome na captura rápida. Hábito nasce em LV1, sem pergunta de nível.
3. Check do hábito é LIVRE, sempre. Os campos do jornal só abrem por "Ir lá".
4. Constância cumprida -> convite (subir). Carga alta -> oferta de leveza.

### Wireframe A - Novo hábito
```
+----------------------------------------+
| (x) Novo hábito                        |
| [ Captura rápida: Ex.: ler 10 min   ]  |
| (chips do que foi entendido, dica)     |
| [ Mente  v ]   categoria (dropdown)    |
| Quando: [D][S][T][Q][Q][S][S] Marcar   |
|   todos                                |
| Âncora: Depois de [..............]     |
| Frequência/horário [ --:-- ]           |
| LV1 · 1 passo pequeno                  |
| Fortalece: Harmonia                    |
| ---- rodapé fixo ----                  |
| [ Criar hábito ]  [ Cancelar ]         |
+----------------------------------------+
```
Tarefa: sem linha LV; com "Uma vez", esforço, "Quando pretendo fazer", prazo. Tarefa não tem nível.

### Wireframe C - Editar hábito LV2 (sem seletor de nível)
```
+----------------------------------------+
| (x) Editar hábito                      |
| [ nome........................... ]    |
| Passo atual  LV2 · 1 coisa boa     ✎   |  edicao.nivel; só mostra e edita o passo
| [ Mente v ] Quando / Âncora / horário  |
| Fortalece: Harmonia                    |
| Excluir hábito                         |  link
| ---- rodapé fixo ----                  |
| [ Salvar ]  [ Cancelar ]               |
+----------------------------------------+
```
Um estado aberto por vez na caixa (o último aberto vence e fecha o outro):
- "✎" troca a caixa por lista (limite 1 ou 2) + observação + [Salvar passo] [Cancelar]. Rodapé do pop-up fica `aria-disabled` com motivo enquanto o passo está aberto. Isto edita o passo do nível ATUAL; não muda o nível.
- "Excluir hábito" vira, no mesmo lugar, a caixa: "Excluir este hábito? O histórico dele some." + [Excluir] [Manter] (mesmo peso, alvo >= 44 px). Abrir "Excluir?" descarta o rascunho do passo sem salvar; abrir "✎" fecha o "Excluir?". Foco vai ao título da caixa aberta (`tabIndex=-1`). Esc/✕ fecham o estado aberto primeiro, o pop-up depois.

### Wireframe B1 - Convite subir, hábito do catálogo (1 toque)
```
+----------------------------------------+
| Pronto para o próximo passo?           |
| 📓 Diário de gratidão                  |
| Você tem vindo com constância.         |
| Quer um passo a mais?                  |
| Hoje  LV1  1 coisa boa                 |
| Novo  LV2  2 coisas boas               |
| [ Subir para LV2 ]                     |  mesmo tamanho, contraste e alvo
| [ Agora não ]                          |
+----------------------------------------+
```
### B2 - Hábito CRIADO pela pessoa (2 passos, mesmo pop-up)
Passo 1 = convite como B1 (sem alvo do catálogo). Passo 2 = "Escolha {n} coisa(s) para manter" + observação (opcional) + [Subir para LV{n}] + [Agora não].
- "Agora não" no passo 2, ✕ e Esc = ADIAR (`nivelAdiadoAte` = agora + 10 dias), igual ao passo 1. Sem "Cancelar" e sem confirmação.
- Itens e observação do passo 2 não são guardados ao sair; ao reaparecer o convite volta ao passo 1.
- "Salvar passo"/"Cancelar" são do editar (Wireframe C), outro fluxo.

## 4. Regras de nível (sem punir)

- Sobe só por convite aceito. Critérios (código atual, não mudam): constância >= 0,8 em 21 dias e >= 21 dias no nível.
- "Agora não": mesmo peso visual do primário; grava `nivelAdiadoAte` (10 dias, `REPERGUNTAR_DIAS`). Sem contador, sem `nivelRecusas`, sem campo novo, sem regra de 30 dias. (Reabrir só se o funil mostrar irritação [hipótese].)
- Descer só pela oferta de leveza (14 dias seguidos < 0,4; dias perdoados não contam; cooldown 14 dias via `catalogLevelDeclinedAt`, inalterado). Copy de carga ("Quer um passo mais leve?"), dois botões iguais, sem "descer" nem "Nível 1"; nunca retira recompensa; preserva observação.
- Recompensa igual em LV1/2/3; o convite nunca mostra valor. LV é "passo atual", sem comparação. Tarefa não tem LV.
- `leve.*` TROCA textos existentes de `catalogLevelDownCopy` (`catalogLevel.ts:131`, hoje "Quer deixar este mais leve por um tempo?"). Testes afetados: `catalogLevel.test.ts`, `CatalogLevelInviteModal.render.test.tsx`, e qualquer leitura do texto em `petVoice.ts`/`presentationQueue.ts`/`GameStateContext.tsx` (confirmar por grep no PR2).

## 5. Estados e foco

| Estado | Criar/Editar | Convite |
|---|---|---|
| Inicial | foco na captura (criar) ou nome (editar) | foco no TÍTULO |
| Vazio | primário `aria-disabled` + "Dê um nome para começar." | n/a |
| Parcial | chips do parser; `quandoHint` sem dia | passo 2: primário `aria-disabled` até marcar |
| Salvando | primário em loading; 2º toque ignorado | idem |
| Erro de validação | mensagem sob o campo, foco nele | n/a |
| Erro ao salvar | pop-up aberto, texto preservado, "Tentar de novo" | idem; "Agora não" livre |
| Offline | comportamento real do save (nuvem); falha = "Erro ao salvar"; sem "salvo no aparelho" | idem |
| Limite grátis | pop-up de limite existente | n/a |
| Concluído | fecha + toast "Salvo" | fecha + toast "LV{n}" |

- Rodapé desabilitado: `aria-disabled="true"` (focável) com o MOTIVO ligado por `aria-describedby`; toque não faz nada e leva o foco ao motivo.
- `caderno.apoio` aparece no Caderno com sinal de sofrimento em QUALQUER campo (`data-caderno-apoio` + `SupportNote` existentes); texto final e CVV 188 = compliance (bloqueio do PR3).
- Foco do convite: título com `tabIndex={-1}` e `id`; diálogo com `aria-labelledby` nele; foco inicial no título (Enter acidental não aceita). Convite -> passo 2: remontar o corpo (`key` por passo) e focar o título do passo 2. Ao fechar, foco volta ao elemento que abriu (`useDialogA11y`); se sumiu, vai ao `main` (`tabIndex=-1`), nunca ao `body`. Esc/✕ no convite = "Agora não".
- Alvo >= 44 px; contraste >= 4,5:1; "LV2" com `aria-label="Nível 2"`; "x2" sempre com texto.

## 6. Hábitos de jornal: campos visíveis por nível

Inventário: `mente-gratidao` (`gratidao`), `proposito-refletir-valores` (`importa`), `criatividade-escrita-livre` (`livre`). Só abre por "Ir lá".

Regras:
- LV1 = 1 campo, LV2 = 2, LV3 = 3, TODOS VISÍVEIS desde a abertura. Só o 1º é obrigatório: [Guardar] habilita com 1 campo preenchido.
- Sem contador, sem selo "completo", sem barra, sem botão de expandir, sem "Um já basta.", sem recompensa por número de campos. Privado, sem lembrete de revisão.
- Texto-guia DENTRO do campo (prefixo na mesma caixa, ou placeholder), nunca rótulo acima.
- Campo composto prefixo + textarea: `<span>` do prefixo na MESMA caixa, antes do texto, uma borda só; o `<span>` é `aria-hidden` e o texto vai no `aria-label` do textarea ("Eu sou grato por, campo 1"), lido UMA vez; prefixo fora do `maxLength` (`MAX_CHARS - prefixo.length - 1`). Ordem de foco: campo 1 -> 2 -> 3 -> [Guardar].
- Aceite (PR3): 320 px, teclado virtual aberto, LV3 com 3 campos: o campo focado e [Guardar] ficam alcançáveis por rolagem do corpo; nada coberto; foco visível.

| Hábito | Campo 1 | Campo 2 | Campo 3 |
|---|---|---|---|
| Gratidão | "Eu sou grato por" / "I'm grateful for" | idem | idem |
| Refletir valores (`GUIA_IMPORTA`, literal) | "O que pede minha atenção hoje?" / "What asks for my attention today?" | "Que valor eu quero honrar hoje?" / "Which value do I want to honor today?" | "Que pequeno passo me aproxima disso?" / "What small step brings me closer to it?" |
| Escrita livre | "Escreva sem parar, sem corrigir…" / "Write without stopping or fixing…" | "Uma ideia que quero guardar…" / "One idea I want to keep…" | "Um próximo passo para ela…" / "A next step for it…" |

O EN do campo 3 de valores segue o código ("it"). Gratidão por elaboração/"porquê" fora: não provada no catálogo (Emmons & McCullough 2003 sustenta gratidão semanal) [hipótese].

### Wireframe D - Gratidão LV2 (folha do prédio, "Ir lá")
```
 Escrever hoje                         (i)
 [ Eu sou grato por | café quente de manhã ]   <- prefixo DENTRO do campo
 [ Eu sou grato por |                      ]   <- 2º campo visível
 [ Guardar ]   (habilita com 1 campo)
```

## 7. Contrato de dados e migração

- Campos preenchidos de uma abertura = UMA entrada, linhas unidas por `\n`. `CadernoEntry {id, day, formato, text, at}` inalterado; `addEntry/removeEntry` não mudam; `gratidao` guarda o prefixo em cada linha. Campo vazio não gera linha.
- Sem campo novo no save. `journalFields` (quantos campos e textos-guia) no catálogo ESTÁTICO. Hábito legado sem `level` = LV1 = 1 campo. Hábito criado sem catálogo: sem campos por nível.
- Testes: `catalogResources.contract.test.ts` exige `journalFields` coerentes (1/2/3, PT e EN) nos 3 ids; hábito sem `level` -> 1 campo; LV2/LV3 com só o 1º preenchido guarda 1 linha.

## 8. Métricas (todas [hipótese] até haver baseline)

Criação concluída/iniciada (medir baseline); convite: aceite, abandono 14 dias após "Sim" vs após "Agora não", constância 21 dias pós-subida (guarda principal); jornal: conclusão por LV, % que preenche além do 1º, % de abandono do hábito de jornal por LV; teste de percepção com 5-8 pessoas ("o que é obrigatório?"); erro ao salvar < 1%.

## 9. Riscos

1. Center em 320x568 com teclado (critério de aceite do PR1).
2. Campos 2 e 3 vazios e visíveis podem soar como lição de casa (parecer: efeito de campo vazio, evidência fraca [hipótese]). Decisão do dono; mitigação: sem contador/selo/recompensa, só o 1º habilita [Guardar], teste de percepção. Reabrir se o funil mostrar abandono maior em LV2/LV3.
3. Campo composto é reescrita do `CadernoSheet` (M-L).
4. Center altera testes de render (`CreateModal`, convite, `ModalSheet`).
5. LV3 introspectivo (escrita livre e valores): ver BLOQUEIO do PR3.

## 10. Código e estimativa (3 PRs, 7-10 dias)

| PR | Escopo | Arquivos | Dias |
|---|---|---|---|
| 1. Center | `CreateModal`/`TaskEditModal`/`NivelNoEditar` em center; Wireframes A e C; Excluir inline; rodapé fixo e `aria-disabled`; foco; `CatalogBrowserModal` e `CatalogMindNotice` em center | `CreateModal.tsx`, `TaskEditModal.tsx`, `NivelNoEditar.tsx`, `CatalogBrowserModal.tsx`, `CatalogMindNotice.tsx`, testes de render | 4-5 |
| 2. Convite / leve | `CatalogLevelInviteModal` em center (perde `moldura:'dono'`, l.44; `dismissOnBackdrop:false`); B1 e B2; foco do título; recompensa igual + reconhecimento (selo, pet, toast); troca de textos de `catalogLevelDownCopy` (`leve.*`) | `CatalogLevelInviteModal.tsx`, `catalogLevel.ts`, `App.tsx`, `CatalogLevelInviteModal.render.test.tsx`, `catalogLevel.test.ts` | 1,5-2 |
| 3. Campos do jornal | campo composto, `journalFields`, 1/2/3 campos visíveis, contrato e migração. BLOQUEIO: decisão de compliance sobre CVV 188/caminho de saída em LV3 de escrita livre e valores | `CadernoSheet.tsx`, `activityCatalog.ts`, `catalogResources.ts`, contract tests | 3-4 |

Critério de aceite do PR1 (320x568, teclado aberto): o card center respeita `maxHeight: 88dvh` e `minHeight: min(70u, 80dvh)` (FormKit:536); altura útil do corpo medida com teclado (~568 - ~250 = ~318 px): título e rodapé fixos visíveis, só o corpo rola, campo focado nunca coberto. Docs: `REGISTRO-DE-DECISOES.md`, `manual/03-FLUXO-DE-TELAS.md`, `manual/06-REFERENCIA/components.md`.

## Perguntas abertas ao dono

Nenhuma. Tudo o que dependia dele foi decidido. Pendência externa: compliance decide o aviso/CVV 188 antes de fechar o PR3.
