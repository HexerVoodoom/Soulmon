# Crítica R2 da SPEC-v1 (alpha-design-critic; gravada pela orquestradora)

Limite: o crítico não rodou git, leu INVENTARIO-WIREFRAMES e 03-FLUXO por busca, não leu o corpo do CreateModal/NivelNoEditar nem os testes de render.

## FATAL
- F1. `moldura="dono"` não faz nada em `placement="center"` (FormKit.tsx:495 exige `!centered`; comentário l.424: "só na folha de BAIXO"). Todos os wireframes desenham chrome que não existe no center. Correção: padrão `center + titulo="inline" + fundoVazio` (DungeonBusy, EarlyAccessAviso, ForgeResult, CatalogOnboardingFlow). Moldura dono no center = trabalho novo no FormKit, não "nenhum componente novo".
- F2. Wireframe A contradiz a decisão do dono de 29/11 (03-FLUXO ~l.1047): tipo vem do escolhedor do "+", seletor Tipo saiu; "Quando" = 7 quadrados + "Marcar todos", não dropdown; box Poder/Harmonia/Benevolência é o último bloco. Refazer A e C a partir do CreateModal real.
- F3. CadernoSheet não é sheet: é o corpo da folha do prédio (AreaView:779), aberto por "Ir lá" (DailyRituals:518). Concluir hábito e escrever são ações independentes. A spec faz o check abrir tela de escrita (obriga escrever = punição). Correção: check livre; pop-up de campos só por "Ir lá".
- F4. Wireframe D põe RewardPill junto da escrita, mas o (i) do Caderno promete "Nada aqui conta nem pontua" (CadernoSheet:101-104). Tirar a pílula do pop-up de escrita.

## FIXÁVEL
- X1. Convite já é `dismissOnBackdrop:false` (CatalogLevelInviteModal:44); a spec manda dispensar pelo véu: regressão (toque acidental vira "Agora não" e agenda 10 dias). Manter false.
- X2. Moeda é Bits (`rewardIcon('bits')`), não 🪙; recompensa por esforço 1/2/3, "+10/+12" não existe; RewardPill sem aria (RewardChip tem).
- X3. Prefixo real "Eu sou grato por" fica num span ACIMA do textarea (o dono quer DENTRO). `tres-coisas` não é usado por hábito do catálogo; `importa` hoje é lista de 3 perguntas-guia = campos 1 a 3 (não inventar "O que me atrapalha"). "Aproveitar o Caderno" é reescrita (M-L).
- X4. Falta contrato de dados dos campos 2 e 3: uma entrada com `\n` ou várias (várias quebram histórico e apagar por entrada).
- X5. Migração: declarar "sem campo novo no save; `nivelDe()` lê legado como LV1; `journalFields` no catálogo estático"; cobrir com teste de contrato do catalogResources.
- X6. Foco/teclado: trocar corpo convite→plano sem remontar deixa foco em botão que sumiu; "Excluir em pop-up próprio" contradiz "sem empilhar" (usar confirmação inline ou `sobreTelas` + `dismissOnBackdrop={false}` como MailboxSheet:198); foco inicial no primário do convite aceita Enter acidental; em 320x568 o center ocupa 80dvh (FormKit:536): rodapé fixo, corpo rola.
- X7. Copy: "Salvo no aparelho" afirma fila offline que talvez não exista (save é na nuvem); manter copy vigente do convite.
- X8. Estimativa: 8-12 dias ou 3 PRs (center, recompensa, campos de jornal), não 4-6.
- X9. "Zero bottom-sheet no domínio" inverificável: CatalogBrowserModal e CatalogMindNotice ficaram fora do §3.

## RUÍDO
Mover RewardPill para ui/; TaskEditModal XS; reduce-motion (center já é fade); (i) do título.

## Acertos
Subir/descer sem punir, só o 1º campo obrigatório, convite do catálogo em 1 passo, tarefa sem LV, PT+EN.
