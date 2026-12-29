# Como manter o manual

> **Dono:** doc-bibliotecario · **Data:** 29/12/2026 (delta `c8c639d0..8aba8c29`); anterior: 09/12/2026 (delta `34c8a1b0..cde933cf`: §4 o `npm run i18n:validar` e o passo `gerar-prefetch-index.mjs` do `npm run build`; a skill `squad-docs` ganhou a regra fundamental "dúvida sempre em modal"; `scripts/docs-*`, `.github/workflows` e `manter-docs` não mudaram); anterior: 30/09/2026 (sincronização `ae366480..5edfcfba`: §4 o portão local `npm run portoes`; §7 a situação da `squad-benchmark`; §10 o portão local no lugar do CI parado); anterior: 22/09/2026 (2ª sincronização do dia, delta `a6c1cd8a..592e2c14`, QA Rodada 2: §9 o runbook do operador passou a MEDIR o ar e `design-critic`/`staff-frontend` carregam o `04` em vez de `brand/design-system.md`) · **Estado:** verificado em 29/12/2026 por doc-verificador (só as linhas mudadas no delta c8c639d0..8aba8c29; o restante não foi relido); anterior: verificado em 09/12/2026 por doc-verificador; anterior: verificado em 30/09/2026 por doc-mantenedor (sem doc-verificador registrado nesta sessão: verificação própria por `grep`/`ls` contra o fonte — `scripts/portoes.mjs` e `package.json`, `.claude/commands/squad-benchmark.md`, skill e agentes `benchmark-*`, contagem do `ci.yml` por `gh run list`; delta `ae366480..5edfcfba`, só as seções tocadas; `docsManual`/`docsSemMentira` verdes); anterior: verificado em 22/09/2026 por doc-verificador (delta `a6c1cd8a..592e2c14` — `.claude/agents/soulmon-operador.md`, `design-critic.md`, `staff-frontend.md` conferidos; anterior no mesmo dia: delta `f4086ce0..a6c1cd8a`, QA Rodada 1 — §7 linha do `/implementar-wp` (`.claude/commands/implementar-wp.md`, passo 5 com `npm run build`) e §9 linha do operador (`gh run list` como primeira medição, `.claude/agents/soulmon-operador.md`) conferidas por grep; §10 checklist com a linha do CI; anterior: delta `f02a3166..4a8b8049`, execução das respostas #11–#39 — §3 passo Medir, §7 (agentes/squads) e §9 donos conferidos contra `ls .claude/agents` (37) e `CONTRACT.md`; anterior: delta `9f4e5a7a..f9faf7a7`, QA geral — só as passagens que o diff tocou, conferidas por grep; anterior: sincronização pós-merge `dc72579e..9875477b`, conferida em `5ac3d351`)
> **Verificação:** `npx vitest run src/docsManual.contract.test.ts src/docsSemMentira.contract.test.ts` (as duas travas descritas aqui) + `node scripts/docs-inventario.mjs` (a medição que alimenta o ciclo)
> **Não cobre:** o CONTEÚDO de nenhum doc (cada um tem dono declarado no próprio cabeçalho) e as regras do jogo ([02-REGRAS-DE-NEGOCIO.md](02-REGRAS-DE-NEGOCIO.md)). Aqui só se responde "como se escreve, verifica e trava documentação neste repositório".
> **Precedência:** código > teste > `CLAUDE.md` > este documento. Onde discordarem, o código está certo e este doc tem defeito.

---

Este documento é a versão **operacional** do método. A fonte canônica das dez regras é
[`.claude/skills/squad-docs/METODO.md`](../../.claude/skills/squad-docs/METODO.md), e o
roster e o contrato de despacho estão em
[`CONTRACT.md`](../../.claude/skills/squad-docs/CONTRACT.md). Este arquivo existe para
**qualquer sessão** — com ou sem a squad aberta — poder tocar em `docs/manual/` sem
apodrecer nada.

O método nasceu de uma medição, não de preferência: em 09/09/2026 o `CLAUDE.md` carregava
cinco referências `arquivo:linha` apodrecidas, quatro contagens erradas (o `src/App.tsx`
"de 1500 linhas" tinha 6212, medido com `wc -l`) e um número de `CACHE_VERSION` que, lido e
obedecido, andaria o cache para TRÁS. **Doc que mente é pior que doc que falta — quem lê
acredita.**

---

## 1. As dez regras, uma linha cada

| # | Regra |
|---|---|
| **R1** | Referência de código é `caminho` + **SÍMBOLO** em crases, nunca `arquivo` com número de linha — a linha escorrega no primeiro commit, o símbolo se reencontra com `grep`. |
| **R2** | Toda regra de negócio tem três âncoras: **dono** (o símbolo que decide), **régua** (o teste que trava) e **decisão** (a linha do registro de decisões ou o bloco datado do STATUS) — sem régua, escreve-se `régua: nenhuma`, explícito. |
| **R3** | Número vem com nome: valor copiado do código cita a CONSTANTE, contagem cita o COMANDO que mediu, com data — nunca "cerca de", nunca "~". |
| **R4** | Nada morto sem lápide: regra que não existe mais só entra com ⚰️ / "não existe mais" / "era …" na mesma linha; doc inteiro de registro leva `<!-- doc-historico -->` no cabeçalho. |
| **R5** | Um dono por documento e um assunto por documento — onde outro doc já é dono, **aponte, não copie** (é o footgun 9 aplicado a prosa). |
| **R6** | Cabeçalho obrigatório em todo doc do manual: dono · data · como verificar · o que NÃO cobre · precedência. |
| **R7** | Datas absolutas (dd/mm/aaaa) — proibido "hoje", "atual", "recente", "novo", "antigo" sem data ao lado. |
| **R8** | Todo doc é alcançável a partir de [00-MAPA.md](00-MAPA.md) em um salto, e todo link relativo resolve. |
| **R9** | Cobertura de referência é executável: todo módulo não-teste das árvores medidas tem entrada em `06-REFERENCIA/`. |
| **R10** | Nada é VERIFICADO por quem escreveu — o carimbo é de outra pessoa/agente, que confere símbolo por símbolo e roda os comandos. |

## 2. O cabeçalho obrigatório (R6)

Cole isto no topo de qualquer doc novo do manual. O guard lê as **40 primeiras linhas** e
exige `Dono:` e `Verificação:`.

```
# <Título>

> **Dono:** <agente ou pessoa> · **Data:** dd/mm/aaaa · **Estado:** rascunho
> **Verificação:** <o comando ou os testes que provam este doc>
> **Não cobre:** <o que fica para outro doc, com o nome do doc>
> **Precedência:** código > teste > `CLAUDE.md` > este documento. Onde discordarem, o código está certo e este doc tem defeito.
```

## 3. O ciclo: medir → redigir → verificar → indexar → travar

| Passo | O que acontece | Quem |
|---|---|---|
| **Medir** | `node scripts/docs-inventario.mjs > <scratchpad>/inventario.md`. O inventário é a ÚNICA lista de módulos, exports, campos, chaves e rotas que os redatores recebem. **Ninguém lista de memória.** | o orquestrador da squad-docs, como PASSO do `METODO.md` (⚰️ `doc-cartografo`, agente, saiu em `42b07bec`, decisão #28 — a medição é um comando, não uma pessoa) |
| **Redigir** | Cada redator escreve **um** doc, lendo o CÓDIGO (não o `CLAUDE.md`), com as âncoras da R2 e o cabeçalho da R6. | os `doc-redator-*` e `doc-historiador` |
| **Verificar** | Adversarial, doc por doc, com a pergunta "o que aqui é falso?". Devolve `caminho — afirmação — evidência — veredito`. Corrige o trivial; devolve ao redator o que muda sentido. **É bloqueante.** | `doc-verificador` |
| **Indexar** | [00-MAPA.md](00-MAPA.md) ganha o doc novo nos três índices (assunto, pergunta, arquivo); [11-GLOSSARIO.md](11-GLOSSARIO.md) ganha os termos novos. | `doc-bibliotecario` |
| **Travar** | Guard verde, e só então commit. | quem estiver conduzindo |

## 4. Os comandos

```bash
node scripts/docs-inventario.mjs            # a medição (aceita --json)
npx vitest run src/docsManual.contract.test.ts src/docsSemMentira.contract.test.ts
```

E, antes de qualquer commit que toque em `src/` (portões do `CLAUDE.md`):

```bash
npx tsc --noEmit
npx vitest run
npm run build
```

**O GitHub Actions está ativo** (29/12/2026: `ci.yml`, `android-build` e `docs-sync` com `success` no push de `8aba8c290`). ⚰️ Entre 30/09/2026 e a volta ele esteve parado por cobrança (medido em 30/09/2026: nenhum run do `ci.yml` criado desde 16/09 teve `success`,
`gh run list --workflow ci.yml --limit 1000 --json createdAt,conclusion` → 294 runs, 0 `success`, 158 antes de 16/09;
ver [`HANDOFF-LOCAL-SEM-ACTIONS.md`](../HANDOFF-LOCAL-SEM-ACTIONS.md) §1), então o portão era só o local, que segue valendo para conferir antes do push:

```bash
npm run portoes              # scripts/portoes.mjs: os passos do ci.yml, na mesma ordem, + o guard do manual
npm run portoes -- --build   # e ainda `npm run build` (dist/ é commitado)
```

Desde 09/12/2026 o `npm run build` tem mais um passo (`node scripts/gerar-prefetch-index.mjs`, depois de `build-gm-pages.mjs` e antes do `wrangler`) e existe `npm run i18n:validar` (`scripts/i18n-validar.mjs`, valida `src/locales/*.json`; o teste `src/i18nValidar.contract.test.ts` reusa as mesmas funções; ver [13-IDIOMAS.md](13-IDIOMAS.md)). Medido em `package.json` em 09/12/2026.

O `portoes` para no primeiro vermelho. Se um passo do `.github/workflows/ci.yml` mudar,
muda-se também o `scripts/portoes.mjs` (o cabeçalho do script diz isso) — o manual não
copia a lista de passos, aponta.

### O laço rápido: `npm run gates` (11/10/2026)

A suíte inteira leva ~9 min em 4 CPUs (637 arquivos, ~8000 testes — medido em 11/10/2026),
então ela é o portão de FECHAMENTO, não o de cada edição. Para o laço interno:

```bash
npm run gates                  # scripts/gates.mjs: os 3 tsc EM PARALELO + só os testes alterados desde origin/main
npm run gates -- --so-tipos    # só os 3 tsc
npm run gates -- --base=HEAD~1 # outra base para o "alterado"
npm run test:fast              # só `vitest run --changed origin/main`
npm run test:shard -- 2/4      # a fatia 2 de 4 da suíte (é o que o CI roda, em 4 jobs)
npm run analisar:entrada       # bytes do chunk de entrada por fonte (exige `vite build --sourcemap --outDir <tmp>`)
```

`--changed` segue o grafo de imports: um teste que só LÊ um `.md` ou o `dist/` não entra
quando o `.md`/`dist/` muda — para isso existe o `npm run portoes`. O `gates` não substitui
nem o `portoes` nem o CI; ele troca minutos por segundos na pergunta "quebrei o que toquei?".

No CI (`.github/workflows/ci.yml`) os mesmos gates rodam em jobs paralelos — `vendor`, `tipos`
(3 `tsc`) e `testes` (4 shards) — e o job agregador `tsc + vitest` mantém o NOME do check
antigo. Os motivos de cada gate continuam no histórico do arquivo; nada foi removido.

O que foi MEDIDO e NÃO ajudou (não repita): `--no-isolate` (24m57 de parede contra 8m56 e 479
testes vermelhos — estado vaza entre arquivos jsdom) e `experimental.fsModuleCache` (sem ganho:
o custo dos testes de render está na renderização, não na transformação).

## 5. O guard ficou vermelho — o que cada item quer

`src/docsManual.contract.test.ts` tem cinco travas. O que segue descreve **o que o teste
faz de fato**, não o que seria bom que ele fizesse.

### (a) todo doc de `docs/` é citado no [00-MAPA.md](00-MAPA.md)

Varre todo `.md` dentro de `docs/` e subpastas — **exceto `docs/historico-digiapp/`**, que
tem guard próprio — e reprova qualquer caminho relativo (ex.: `SOM.md`,
`plano-melhorias/LEDGER.md`) que não apareça como texto dentro do [00-MAPA.md](00-MAPA.md). Docs do
manual também contam pelo nome sem o prefixo `manual/`.

**Conserto:** acrescente a linha do doc no [00-MAPA.md](00-MAPA.md), na seção "os outros documentos",
com a etiqueta certa (vivo · registro · pesquisa · plano) e uma frase do que é. Nunca
deixe um doc de fora "porque é antigo" — doc que o índice não alcança é doc que uma sessão
nova nunca lê. Este item é do **bibliotecário**.

### (b) todo link relativo do manual resolve

Varre os links markdown de todos os docs do manual e confere no disco o arquivo apontado.
Âncoras (`#secao`) **não** são conferidas, e links `http:`/`mailto:` são ignorados.

**Conserto:** corrija o caminho (lembre que os links são relativos a `docs/manual/`:
`../STATUS.md` para o STATUS, `../../CLAUDE.md` para o `CLAUDE.md`). Se o doc de destino
ainda não existe, há duas saídas legítimas e a escolha é de PRAZO: numa rodada em que os
redatores estão escrevendo em paralelo, **linke assim mesmo** e conte com o item (b) ficando
vermelho até o último doc nascer — foi o que esta rodada fez em 09/09/2026, e é por isso que
o guard só precisa estar verde no momento do commit, não a cada arquivo salvo. Se o doc de
destino **não vai nascer tão cedo**, cite o nome do arquivo em crases, sem link, e converta
quando ele existir — link permanentemente quebrado ensina o leitor a ignorar o item (b).

### (c) todo módulo das árvores medidas tem entrada em `06-REFERENCIA/`

Para cada árvore de `ARVORES` (`src/utils`, `src/hooks`, `src/contexts`, `src/types`,
`src/plugins`, `src/components`, `src/security`, `src/deploy`, `src/constants`,
`functions/api`, `workers`, `desktop/renderer/src`, `desktop/electron`), cada módulo
não-teste tem de aparecer, em crases, dentro de algum arquivo de `06-REFERENCIA/`. Testes,
`.d.ts` e as pastas `node_modules`/`assets` ficam de fora.

**Conserto:** acrescente a entrada `### \`caminho/do/modulo.ts\`` no arquivo de referência
da árvore correspondente, com o que o módulo faz e seus exports. Este item é do
**redator de referência** — é ele que impede a referência de virar foto de setembro/2026.

### (d) nenhum doc do manual cita código por `arquivo:linha`

Reprova qualquer linha em que uma extensão de código (`.ts`, `.tsx`, `.js`, `.mjs`,
`.css`, `.kt`, `.java`, `.json`, `.yml`) apareça dentro de crases seguida de `:` e
dígitos. O erro aponta o doc e a linha do DOC (não do código).

**Conserto:** troque o número pelo SÍMBOLO. `src/utils/dailyReset.ts` mais
`HEART_GOAL_RATIO` sobrevive a refatoração; `src/utils/dailyReset.ts` mais um número
aponta, depois do próximo commit, para código não relacionado — e continua parecendo
correto.

### (e) todo doc do manual declara `Dono` e `Verificação`

Lê as 40 primeiras linhas de cada doc do manual e exige as duas palavras.

**Conserto:** cole o cabeçalho da seção 2. Doc sem dono é doc que ninguém atualiza.

### O guard irmão: `src/docsSemMentira.contract.test.ts`

Varre **só os `.md` do primeiro nível de `docs/`** (não entra em `docs/manual/`) e reprova
uma linha que afirme uma regra morta sem lápide — hoje: os estágios que não existem mais e
o nome da chave de save antiga. Um documento inteiro pode se isentar declarando
`<!-- doc-historico -->` no cabeçalho. A marca é **literal** de propósito: a primeira
versão reconhecia a isenção por vocabulário e acusou o próprio aviso escrito minutos antes.

## 6. Carimbar e desatualizar

O campo `Estado:` do cabeçalho tem exatamente três valores, nesta ordem de vida:

```
rascunho  →  verificado em dd/mm/aaaa por doc-verificador  →  desatualizado desde <commit>
```

- **Carimbar**: só depois de conferir símbolo por símbolo (`grep`), caminho por caminho
  (`ls`) e número por número (rodando o comando). Quem escreveu **não** carimba (R10) —
  autor lê o que quis escrever, verificador lê o que está escrito.
- **Desatualizar**: quando uma sessão descobre divergência e não pode consertar na hora,
  troque o carimbo por `desatualizado desde <hash curto>` **com o motivo em uma linha**.
  Pegue o hash com `git rev-parse --short HEAD`. **Nunca apague o carimbo em silêncio** — um
  doc sem carimbo lê como "ainda não verificado", e não como "sabidamente errado".

## 7. Quando abrir a squad, quando editar à mão

| Situação | O que fazer |
|---|---|
| O manual não existe, ou uma rodada completa de revisão | `/squad-docs start` (ou `/documentar start`) |
| Um módulo, tela ou regra mudou e o doc dono precisa acompanhar | `/squad-docs atualizar <assunto ou caminho>` — despacha só o redator dono |
| Suspeita de que a documentação apodreceu | `/squad-docs verificar [doc]` — devolve a lista `afirmação — evidência — veredito` |
| Um doc nasceu à mão fora da squad e o guard ficou vermelho no item (a) | `/squad-docs indice` |
| Um WP do ledger vai ser implementado (`/implementar-wp`, `.claude/commands/implementar-wp.md`) | Desde `a6c1cd8a` (QA Rodada 1, `08` §1.3) o passo 5 do command exige **`npm run build`** sempre que o WP tocou `src/`, `public/` ou `index.html` — `dist/` é COMMITADO e o `ci.yml` não builda em PR; quem seguia o command sem o build entregava código sem o `dist/` correspondente. O doc-mantenedor entra depois, no fechamento (§11). |
| Nasceu ou morreu um agente ou uma skill em `.claude/` (ex.: os 8 `arte-*` de 15/09/2026 — ⚰️ reduzidos a `arte-gerador` + `arte-conferente` + `arte-instalador` em `42b07bec` —, e o roster 64 → 37 do QA geral, decisão #28: `ls .claude/agents/*.md \| wc -l` → 37 em 21/09/2026, com dois novos — **`soulmon-operador`** (git × ar: worker de push, D1, secrets, `CACHE_VERSION`, incidentes) e **`soulmon-guarda-plataforma`** (paridade web/APK/overlay, EN, a11y; ledger `plataforma.md`); ⚰️ `/revisao-soulmon`, `prod-squad` do repo, 4 skills higgsfield) | **O guard não vê `.claude/`** — o item (a) só varre `docs/`, então nada fica vermelho. O `doc-bibliotecario` acrescenta a linha em [00-MAPA.md](00-MAPA.md) §6.1 (contagem de `ls .claude/agents/*.md \| wc -l` com data) e, se a squad tem comando próprio, a situação que o aciona entra nesta tabela. |
| Vai escrever ou revisar TEXTO que o jogador lê (fala do pet, modal, push, guia, glossário), ou dar significado de universo a uma mecânica | **Não é da squad de docs.** `/squad-narrativa [lore <assunto> \| copy <superficie> \| criticar <arquivo\|texto> \| verificar]` (desde 21/09/2026: 3 agentes `soulmon-loremaster`/`soulmon-copy-redator`/`soulmon-narrative-critic`, régua `src/narrativa.contract.test.ts`). A bíblia é [`NARRATIVA-E-UNIVERSO.md`](../NARRATIVA-E-UNIVERSO.md), a copy é [`NARRATIVA-COPY.md`](../NARRATIVA-COPY.md); nenhuma das duas decide regra — o manual continua descrevendo o que o código faz, e a precedência é código > teste > `CLAUDE.md` > manual > bíblia. |
| Nasceu ou morreu um ASSET, ou um mapa `src/utils/*Art.ts` ganhou/perdeu entrada | `/squad-arte inventario` re-varre; o manual só descreve o resultado ([04-IDENTIDADE-VISUAL.md](04-IDENTIDADE-VISUAL.md) §8 e a entrada do mapa em `06-REFERENCIA/utils.md`) — a fila e o inventário vivem em [`ASSETS-A-GERAR.md`](../ASSETS-A-GERAR.md) e [`INVENTARIO-ASSETS.md`](../INVENTARIO-ASSETS.md), fora do manual. |
| Uma pergunta de benchmarking ("quem mais faz isso?", "onde já estudamos o app X?") ou um `docs/BENCHMARK-<TEMA>.md` novo ou a conferir | **Não é da squad de docs.** `/squad-benchmark [status \| novo <pergunta> \| atualizar <doc> \| conferir <doc> \| referencia <nome>]` (desde 30/09/2026, `.claude/commands/squad-benchmark.md`; skill `.claude/skills/squad-benchmark/SKILL.md`; agentes `benchmark-curador` — dono do hub [`BENCHMARK-E-REFERENCIAS.md`](../BENCHMARK-E-REFERENCIAS.md) — e `benchmark-pesquisador`). Toda saída é `pesquisa`: informa, o dono decide. Benchmark novo entra no [00-MAPA.md](00-MAPA.md) §6.2 com a etiqueta `pesquisa` (o guard, item (a), cobra a citação). |
| Só quer saber o estado (dono, carimbo, data, guard) | `/squad-docs status` — não escreve nada |
| Uma frase errada, um símbolo renomeado, um link quebrado | **Edite o doc à mão.** Corrija, ajuste a data do cabeçalho, rode o guard, commit. Abrir a squad para trocar uma palavra é overhead, não rigor. |
| Vai mudar uma REGRA DE PRODUTO | **A squad não decide isso.** Ela DESCREVE o que o código faz e registra onde a decisão vive; quem decide é o dono, no [`REGISTRO-DE-DECISOES.md`](../REGISTRO-DE-DECISOES.md). |
| Vai escrever no `CLAUDE.md` | **Não.** Ele é do dono; o manual só aponta para ele. |

O comando `/documentar` é um atalho para a mesma skill — com argumento vazio ele assume
`status` e, havendo doc sem carimbo ou guard vermelho, `verificar`.

## 8. Precedência, e o que fazer ao achar divergência

**código > teste > `CLAUDE.md` > manual.**

Ao encontrar uma afirmação do `CLAUDE.md` (ou de qualquer doc) que o código contradiz:

1. **O manual descreve o CÓDIGO.** Escreva o que o código faz, com o símbolo.
2. Marque a linha com **⚠️ divergência**, dizendo qual é a outra afirmação e o comando que
   mediu a diferença.
3. Abra um bloco datado no [`STATUS.md`](../STATUS.md) com o achado.
4. **Não "corrija" o `CLAUDE.md` por conta própria** — ele é do dono. Levar o achado com a
   conta na mão é o gesto certo; reescrever o arquivo de outra pessoa não é.

Exemplo real desta rodada, em 09/09/2026: o `CLAUDE.md` chama o gate de PvP do cliente de
`canPvp`; o símbolo não existe em lugar nenhum (`grep -rn "canPvp" src/ functions/
desktop/` não devolve nada) — o que existe é `meetsPvpBond` em `src/utils/bond.ts`. O
glossário registra o símbolo real e marca a divergência; o `CLAUDE.md` fica como está.

## 9. Os donos

| Doc | Dono |
|---|---|
| [00-MAPA.md](00-MAPA.md) · [11-GLOSSARIO.md](11-GLOSSARIO.md) · [12-COMO-MANTER.md](12-COMO-MANTER.md) | `doc-bibliotecario` |
| [01-VISAO.md](01-VISAO.md) · [02-REGRAS-DE-NEGOCIO.md](02-REGRAS-DE-NEGOCIO.md) | `doc-redator-regras` |
| [03-FLUXO-DE-TELAS.md](03-FLUXO-DE-TELAS.md) | `doc-redator-telas` |
| [04-IDENTIDADE-VISUAL.md](04-IDENTIDADE-VISUAL.md) | `doc-redator-identidade` |
| [05-ARQUITETURA.md](05-ARQUITETURA.md) · [07-DADOS-E-SAVE.md](07-DADOS-E-SAVE.md) · [08-INTEGRACOES-E-DEPLOY.md](08-INTEGRACOES-E-DEPLOY.md) | `doc-redator-arquitetura` |
| `06-REFERENCIA/` (utils · components · hooks-contexts-types · plugins-constants · api-workers · desktop) | `doc-redator-referencia` |
| [09-HISTORICO.md](09-HISTORICO.md) · [10-DISCUSSOES-E-DECISOES.md](10-DISCUSSOES-E-DECISOES.md) | `doc-historiador` |
| a MEDIÇÃO (`scripts/docs-inventario.mjs`) | o orquestrador da squad-docs, passo Medir (⚰️ `doc-cartografo`, 21/09/2026) |
| o carimbo `verificado` — **bloqueante** | `doc-verificador` |
| o que está NO AR × o que está no git (deploy do worker, D1, secrets, `CACHE_VERSION`) — e, desde `a6c1cd8a`, **se o GitHub Actions está VIVO**: `gh run list --limit 5 --json name,conclusion,createdAt,url` é a PRIMEIRA linha do runbook, porque o CI ficou parado por cobrança de 16 a 21/09/2026 (339 runs vermelhos em segundos) sem ninguém ver — a produção não caiu, o Cloudflare deploya sozinho; a linha "CI" do runbook também foi corrigida (o `ci.yml` **não** builda). **Desde `592e2c14` (QA Rodada 2, `05-operador-governanca-r2.md` §1) o runbook MEDE em vez de registrar "não medido — exige login"**: `npx wrangler whoami` antes de declarar que exige login (a máquina estava logada e três rodadas não tentaram); `deployments list`/`secret list` nos DOIS workers (`--name digiapp-push-scheduler` da raiz), `d1 migrations list --remote`, `curl` das rotas admin como prova sem login (`/api/metrics` 401 = chave definida; `?action=grant` 404 = chave ausente), `/api/config`, a data da página legal com `-L` (307 sem ele), bundle no ar × `dist/` com `tr -d '\r'` (o `md5sum` cru difere por CRLF no Windows) e a CSP efetiva 4/4; a linha D1 corrigida (sem tabela = 500, não fallback) e os secrets medidos em 22/09 estão escritos no próprio runbook. Não é doc do manual, mas é quem o `08` cita como fonte da nota "produção é Worker" e das medições de §3.5/§4 | `soulmon-operador` (desde `42b07bec`) |
| paridade web/APK/overlay/EN/a11y — dono do ledger [`plataforma.md`](../plano-melhorias/ledger/plataforma.md); o manual só descreve | `soulmon-guarda-plataforma` (desde `42b07bec`) |
| `src/docsManual.contract.test.ts` (o guard) | `doc-bibliotecario` |
| a linha do manual no [`STATUS.md`](../STATUS.md) | quem conduz a rodada |

Dois redatores **nunca** escrevem no mesmo arquivo na mesma rodada.

## 10. Checklist de fim de sessão

Antes de fechar qualquer sessão que tenha tocado em código ou em documentação:

- [ ] **O doc dono do assunto foi atualizado** — mudou uma regra, mudou o doc que a
      descreve; mudou um módulo, mudou a entrada dele em `06-REFERENCIA/`.
- [ ] **Data do cabeçalho ajustada** no doc tocado, e o `Estado:` coerente (rascunho se
      não foi verificado nesta rodada).
- [ ] **Divergências foram para o [`STATUS.md`](../STATUS.md)** em bloco datado, e nenhuma
      virou edição no `CLAUDE.md`.
- [ ] **Guard verde:**
      `npx vitest run src/docsManual.contract.test.ts src/docsSemMentira.contract.test.ts`
- [ ] **Portões, se `src/` mudou:** `npx tsc --noEmit`, `npx vitest run`, `npm run build` — ou, tudo de uma vez (§4), `npm run portoes -- --build`, colando a última linha dele no PR.
- [ ] **O CI rodou de verdade?** `gh run list --limit 5` — `failure` em 2–6 s com "recent
      account payments have failed" é o Actions parado por cobrança (aconteceu de 16 a
      21/09/2026 e ninguém viu); nesse estado nada do que "o CI prova" está provado, e
      o STATUS tem que dizer isso com data em vez de "CI verde".
- [ ] **Commit** em PT-BR, no formato `docs(manual): <resumo>` — e, pela regra de
      autonomia do [`CLAUDE.md`](../../CLAUDE.md), PR e merge ff-only na hora, sem loop de
      check-in.

## 11. A sincronização automática pós-merge (desde 10/09/2026)

O manual não espera uma rodada da squad para acompanhar o código. Três gatilhos
levantam o **`doc-mantenedor`** (`.claude/agents/doc-mantenedor.md`, skill
[`manter-docs`](../../.claude/skills/manter-docs/SKILL.md), comando `/manter-docs`):

1. **O hook de início de sessão** (`.claude/hooks/session-start.sh`) imprime
   `node scripts/docs-delta.mjs --resumo`, o resultado do guard e a fila do dono
   (contagem de perguntas e última seção de `docs/PERGUNTAS-DO-DONO.md` — ⚰️ até
   `f9faf7a7` lia um bloco fixo de 09/09 do `STATUS.md` e toda sessão abria com
   pendências velhas; achado do QA geral de 21/09/2026). Se disser
   `docs: DEFASADO`, o `soulmon-coordenador` (`/soulmon start`) despacha
   `/manter-docs auto` antes do trabalho novo. **O resultado do guard são DUAS
   linhas do vitest — `Test Files` e `Tests`** (desde `708893c0`, 14/09/2026).
   ⚰️ Era só `Tests`, e isso deixava verde uma suíte que falha ao PARSEAR: em
   13/09/2026 um shebang num módulo importado pelo vitest
   (`scripts/docs-inventario.mjs`, consertado em `95e60ff9`) derrubou o arquivo
   `src/docsManual.contract.test.ts` inteiro (0 testes; o `docsSemMentira`, que não importa
   o módulo, seguiu passando) — a falha aparece em `Test Files` (`1 failed | 1 passed`), não em `Tests`. Se o briefing mostrar `Test Files` com `failed`,
   o guard **não rodou**: trate como vermelho, mesmo que `Tests` não acuse nada.
2. **O fechamento de sessão** (`/soulmon fechar`), logo depois do merge.
3. **O workflow `.github/workflows/docs-sync.yml`**, a cada push na `main` — o
   job `delta` mede sempre; o job `mantenedor` só roda com delta e com o segredo
   `ANTHROPIC_API_KEY` no repositório (sem ele, fica para o gatilho 1).

O que ele faz, na ordem: `docs-delta.mjs --json` (base = `docs/manual/.sincronizado.json`)
→ um redator dono por doc afetado, com o diff → `doc-verificador` nas seções tocadas,
recarimbo com a data → `doc-bibliotecario` se nasceu doc/módulo/skill/agente → guard →
grava `.sincronizado.json` (`sha` = HEAD sincronizado) + bloco no `STATUS.md` → commit
`docs(manual): sincronização pós-merge <sha>` → PR → merge ff-only.

Regras: o commit de sincronização só toca `docs/manual/` e `docs/STATUS.md`; sem delta
não há commit; sem verificação não há carimbo; código errado vira `⚠️ divergência` no
doc e item no STATUS, nunca conserto de código. **Nunca edite `.sincronizado.json` à
mão** — é o que faz o próximo delta começar de onde o anterior parou.

## 12. Compatibilidade com usuários reais (desde 20/10/2026)

Desde 20/10/2026 o app está em teste fechado na Google Play, com usuários reais. A regra viva (os 8 pontos) mora em [`CLAUDE.md` › Compatibilidade — há usuários reais desde 20/10/2026](../../CLAUDE.md) e **não é copiada aqui** (R5). Resumo: save, chave e contrato só mudam de forma aditiva, com leitura tolerante e migração idempotente; reverter não pode corromper save já migrado; dado real só migra com backup antes.

Doc do manual que descreve save, contrato de servidor ou chave de storage **precisa citar a migração e o rollback** da mudança que descreve. A régua automática é `src/contexts/saveCompat.contract.test.ts`; decisão em `docs/REGISTRO-DE-DECISOES.md` §148.


## 13. Testar o Conjunto Fundador na conta do dono (concedente dev, REGISTRO §509)

Só a conta do e-mail em `ADMIN_EMAILS` (a mesma do Painel de GM) concede o conjunto a si mesma; qualquer outro jogador recebe 403 e nada é gravado.

- **Pelo app (mais simples):** Configurações › Painel de GM › **Conjunto Fundador › Conceder os 4 prêmios**. Concede Fundo, Moldura, Retrato e Cristal Fundador na hora (idempotente) e o save sobe pelo caminho normal.
- **Pela rota:** `POST /api/save?id=<seu saveId>&action=fundadorGrant` com `Authorization: Bearer <ID token do Firebase do dono>` e corpo `{}`. Devolve 200 `{ ok, already, revision, fundadorPremios, ... }` (já concedido = `already: true`, sem gravar). O servidor confere o token verificado e que ele é DESTE save e está em `ADMIN_EMAILS`; falhou qualquer uma = 403 `forbidden`. Nenhum segredo, e-mail ou saveId completo vai ao log.
- **Testar a progressão real em outra conta:** abra uma conta nova e conclua tarefas em dias diferentes (1 dia = Fundo, 2 = Moldura, 3 = Retrato, 5 = Cristal); para repetir o teste, use uma conta nova (o concedente não zera nada).
- **Onde cada prêmio aparece:** Fundo no seletor de cenários da Home; Moldura no seletor de molduras do perfil; Retrato na grade de fotos do Editar perfil (grupo "Fundador", só para quem ganhou); Cristal em Decoração (`floor-right`).
