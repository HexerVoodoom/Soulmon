# COPY v2 - Tarefas e hábitos com nível (PT-BR / EN)

Voz: curta, calorosa, sem culpa, sem pressão, sem urgência, sem emoji, sem promessa de saúde, sem diagnóstico. Limite = caracteres, para caber em 320 px (corpo ~280 px útil; título ~28, botão ~24, linha de corpo ~38 por linha).
Glossário: "nível" (LV1/LV2/LV3) = "passo atual"; "Bits" = recompensa; "Caderno" = jornal; "hábito" / "tarefa". Nunca "descer", "Nível 1", "falhou", "faltou", "revisar", "só".

## 1. Rótulos de nível

| chave | PT | EN | obs |
|---|---|---|---|
| nivel.lv1 | LV1 | LV1 | aria-label "Nível 1" / "Level 1" |
| nivel.lv2 | LV2 | LV2 | aria "Nível 2" / "Level 2" |
| nivel.lv3 | LV3 | LV3 | aria "Nível 3" / "Level 3" |
| nivel.passoAtual | Passo atual | Current step | rótulo da linha LV; <= 14 |
| nivel.linhaCriacao | LV1 · 1 passo pequeno | LV1 · 1 small step | hábito criado pela pessoa; <= 30 |
| nivel.tipLv | Seu passo atual neste hábito. | Your current step on this habit. | tooltip do selo LV; <= 40 |
| nivel.tipEditar | Mudar o passo | Change the step | tooltip/aria do lápis; <= 20 |
| nivel.reconhece | Seu passo cresceu. | Your step grew. | linha do pet e toast; sem festa; <= 24 |

## 2. Convite para subir (hábito do catálogo)

| chave | PT | EN | obs |
|---|---|---|---|
| convite.titulo | Pronto para o próximo passo? | Ready for the next step? | <= 30 |
| convite.corpo | Você tem vindo com constância. Quer um passo a mais? | You have been showing up. Want one more step? | <= 56; sem valor de recompensa |
| convite.hoje | Hoje | Today | <= 8 |
| convite.novo | Novo | New | <= 8 |
| convite.subir | Subir para LV{n} | Move up to LV{n} | primário; <= 20 |
| convite.agoraNao | Agora não | Not now | MESMO tamanho, contraste e alvo (>= 44 px) do primário |
| convite.toast | LV{n} | LV{n} | toast, sem festa |
| convite.criado.passo | Escolha {n} coisa(s) para manter | Pick {n} thing(s) to keep | 2º passo (hábito criado); LV2 n=1, LV3 n=2; <= 34 |
| convite.criado.obs | Observação (opcional) | Note (optional) | <= 24 |
| convite.criado.confirmar | Subir para LV{n} | Move up to LV{n} | primário do passo 2; <= 20 (alinhado à SPEC v3.1) |
| convite.criado.agoraNao | Agora não | Not now | passo 2; adia (mesmo efeito do passo 1); ✕/Esc = idem; SEM "Cancelar" |
| editar.passo.salvar | Salvar passo | Save step | OUTRO fluxo: editar do hábito (Wireframe C, lápis); <= 16 |
| editar.passo.cancelar | Cancelar | Cancel | idem; não adia nada |

## 3. Aviso de passo mais leve (descer; copy de carga)

Nota v3.1: estas linhas TROCAM os textos existentes de `catalogLevelDownCopy` (hoje "Quer deixar este mais leve por um tempo?"); testes afetados na SPEC-v3, secção 5.

| chave | PT | EN | obs |
|---|---|---|---|
| leve.titulo | Quer um passo mais leve? | Want a lighter step? | <= 28 |
| leve.corpo | Dá para deixar este hábito mais leve por um tempo. O que você escreveu fica guardado. | You can make this habit lighter for a while. What you wrote stays saved. | <= 90; sem "descer", sem número de dias, sem "porque" de falha |
| leve.aceitar | Deixar mais leve | Make it lighter | primário; <= 20 |
| leve.manter | Manter como está | Keep it as is | MESMO peso do primário; <= 20 |
| leve.toast | Passo ajustado. | Step adjusted. | <= 20 |

## 4. (removida) Mudança manual de nível

Decisão do dono: não existe troca manual de nível; chaves `manual.*` removidas. O nível só muda pelo convite ou pela oferta de leveza. Recompensa igual em todo nível.

## 5. Pop-up do Caderno (campos por nível)

| chave | PT | EN | obs |
|---|---|---|---|
| caderno.titulo | Escrever hoje | Write today | <= 20 |
| caderno.info | Aqui nada conta nem pontua. Só você lê. | Nothing here counts or scores. Only you read it. | texto do (i); mantém promessa vigente; <= 48 |
| caderno.guardar | Guardar | Save | desabilitado até 1 campo |
| caderno.gratidao.c1 | Eu sou grato por | I'm grateful for | prefixo DENTRO do campo, não editável, turquesa; não conta no maxLength; pt feminino: ver nota 1 |
| caderno.gratidao.c2 | Eu sou grato por | I'm grateful for | idem |
| caderno.gratidao.c3 | Eu sou grato por | I'm grateful for | idem |
| caderno.valores.c1 | (1ª pergunta-guia atual de GUIA_IMPORTA, sem mudança) | (idem, EN atual) | placeholder; não reescrito, ver nota 2 |
| caderno.valores.c2 | (2ª pergunta-guia atual) | (idem) | placeholder |
| caderno.valores.c3 | Que pequeno passo me aproxima disso? | What small step brings me closer to this? | já existe; confirmar EN no código |
| caderno.livre.c1 | Escreva sem parar, sem corrigir… | Write without stopping or fixing… | placeholder; <= 34 |
| caderno.livre.c2 | Uma ideia que quero guardar… | One idea I want to keep… | placeholder; <= 30 |
| caderno.livre.c3 | Um próximo passo para ela… | A next step for it… | placeholder; <= 28 |
| caderno.apoio | Se hoje está pesado, você não está sozinho. | If today feels heavy, you are not alone. | SupportNote existente; ver nota 3 (compliance) |

## 6. Estados: vazio, erro, offline, limite

| chave | PT | EN | obs |
|---|---|---|---|
| criar.tituloTarefa | Nova tarefa | New task | <= 14 |
| criar.tituloHabito | Novo hábito | New habit | <= 14 |
| editar.tituloHabito | Editar hábito | Edit habit | |
| editar.tituloTarefa | Editar tarefa | Edit task | |
| criar.botaoTarefa | Criar tarefa | Create task | primário |
| criar.botaoHabito | Criar hábito | Create habit | primário |
| editar.salvar | Salvar | Save | |
| comum.cancelar | Cancelar | Cancel | |
| vazio.nome | Dê um nome para começar. | Give it a name to start. | hint com primário desabilitado; <= 28 |
| vazio.captura | Ex.: ler 10 min | E.g.: read 10 min | placeholder da captura rápida |
| vazio.quando | Marque ao menos um dia. | Pick at least one day. | quandoHint; sob o campo; <= 26 |
| vazio.caderno | Nada escrito hoje. Quando quiser, é aqui. | Nothing written today. Whenever you like, it's here. | estado vazio do histórico; <= 44 |
| erro.salvar | Não salvou. Seu texto continua aqui. Tentar de novo? | Didn't save. Your text is still here. Try again? | pop-up aberto, texto preservado; <= 54 |
| erro.salvar.botao | Tentar de novo | Try again | <= 16 |
| erro.gravarCaderno | Não guardou. Seu texto continua aqui. | Didn't save. Your text is still here. | <= 40 |
| erro.nomeCurto | Esse nome ficou vazio. | That name is empty. | foco no campo |
| offline.aviso | Sem conexão agora. Tente de novo quando voltar. | No connection right now. Try again when it's back. | só se o save real (nuvem) falhar; SEM "salvo no aparelho"; <= 50 |
| limite.titulo | Chegou ao limite do modo grátis | You reached the free mode limit | <= 32 |
| limite.corpo | Dá para criar mais quando você liberar mais espaço. | You can create more once you free up some space. | revisar com o texto vigente do pop-up de limite; ver nota 4; <= 52 |
| limite.ok | Entendi | Got it | única ação neutra; <= 10 |

## 7. Excluir (inline, botões iguais)

| chave | PT | EN | obs |
|---|---|---|---|
| excluir.link | Excluir hábito | Delete habit | link no corpo |
| excluir.pergunta | Excluir este hábito? O histórico dele some. | Delete this habit? Its history is removed. | nomeia a consequência; confirmar com o comportamento real do código; <= 44 |
| excluir.confirmar | Excluir | Delete | peso igual a Manter |
| excluir.manter | Manter | Keep | |

## Notas para o dono / compliance

1. Gratidão em PT: "Eu sou grato por" vem da SPEC e do pedido; concorda no masculino. Alternativa neutra para validar: "Sou grato(a) por" não recomendada (parênteses); "Sou grata/grato" duplica. Sugestão: manter o texto do dono.
2. As perguntas-guia de `GUIA_IMPORTA` (posições 1-2) não foram lidas literal; o redator não reescreve o que já está no código. Se o dono quiser revisar, enviar o texto atual.
3. `caderno.apoio` e qualquer caminho de saída (CVV 188) em LV3 de valores/escrita livre: texto é implicação legal/saúde. Marcado para `alpha-compliance`; não redigido como exigência normativa. Se já existir copy no `SupportNote`, usar a existente.
4. `limite.*` e `excluir.pergunta`: confirmar o texto vigente no código antes de substituir.
5. Nenhuma linha promete recompensa extra, efeito de saúde ou prazo.
