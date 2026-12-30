# Soulmon — Guia para agentes

> **REGRA FUNDAMENTAL (dono, 18/11/2026) — DÚVIDA SEMPRE EM MODAL:** toda dúvida, pergunta ou confirmação ao dono vai SOMENTE por modal (`AskUserQuestion`, ≤4 por chamada, opção recomendada primeiro, cada pergunta autocontida), nunca em texto corrido. Agentes/sessões que não abrem modal devolvem a dúvida à sessão principal, que pergunta em modal; enquanto isso, decidem pela opção mais segura e registram. Ao briefar qualquer agente, repetir esta regra. `docs/PERGUNTAS-DO-DONO.md` é só registro, nunca canal de pergunta.


> **REGRA DE IDENTIDADE (dono, revista em 09/11/2026):** os motivos Soulmon (turquesa ESCURO, cristais da alma com chama, canos de cobre, circuitos, folhinhas, tudo por cabo; nunca engrenagem) valem SÓ para UI (molduras, botões, HUD, painéis), prédios/NPCs/mapas/hub e site/marketing; em cenário de combate, só como acento sutil (1–2 cristais discretos); em itens, poções, chips e ícones de atributo, no máximo UM motivo discreto. NUNCA em criaturas/sprites, FX de ataque e status e ícones de elemento, nem em asset cujo tema não comporte — ali o elemento e a espécie mandam e o prompt traz "no copper pipes, no circuit lines, no leaves, no turquoise crystals unless the element itself calls for it". Texto canônico: `docs/REGRA-IDENTIDADE-SOULMON.md`.
> **Checklist de revisão de arte:** conferir pela CATEGORIA do asset, conforme `docs/REGRA-IDENTIDADE-SOULMON.md` (versão de 09/11/2026). Criatura/sprite, FX e ícone de elemento NÃO são reprovados por faltar turquesa, cristal, cobre ou circuito: ali o elemento e a espécie mandam.

> ## 🟢 LEIA PRIMEIRO — O SOULMON ESTÁ EM PRODUÇÃO (desde 20/10/2026)
>
> - **Google Play:** app `com.soulmon` (conta Mojoceramon) em **produção**, público na loja (178 países,
>   11/12/2026); `versionCode 39` (1.4.0-ea7) desde 21/12/2026. ⚰️ Teste interno e teste fechado ficaram para
>   trás. Lançamento oficial divulgado: 01/01/2027. Ficha no ar em inglês, português e espanhol
>   (`docs/PLAY-FICHA.md` §0a), categoria Jogo › Simulação. Vídeos publicados: `docs/DIVULGACAO.md`.
> - **Servidor:** `https://soulmon.mateus-sprnd.workers.dev` é PRODUÇÃO com usuários reais. O APK
>   carrega essa URL (`server.url`): **todo push na `main` vai direto para quem está usando.**
> - **Regra de branches a partir de agora** (decisão do dono, 20/10/2026): desenvolvimento novo vai numa
>   **branch paralela de versão** e só entra na `main` depois de testado. Nada de commit direto na `main`
>   sem passar pelos portões (`npm run portoes`). *Transição:* o estado de 20/10 ficou como está; a regra
>   vale para o próximo trabalho.
> - **Release Android:** `E:\soulmon-apk\build-release.ps1` (senha da keystore digitada pelo dono). O build
>   **exige `android/app/google-services.json`** (fora do git; baixar do Firebase `soulmon-app` › `com.soulmon`) —
>   sem ele o Firebase não inicia, o app fecha e o login com Google falha (achado de 20/10, versão 20). Cada
>   upload sobe o `versionCode` +1.
> - **APK baixado do Play Console não abre por fora da loja** (proteção automática de integridade). Para teste
>   por cabo use o APK *debug* (a chave debug está no Firebase).
> - **Chat de IA:** Groq `openai/gpt-oss-120b` + reserva Gemini `gemini-3.5-flash-lite` (`functions/api/_llm.js`).
>   `cleanKey()` remove caractere invisível da chave (a `GROQ_API_KEY` do painel foi colada com `\u0016`).
> - **Pendências do dono:** verificar o depósito da conta bancária (perfil de pagamentos), lista de testadores,
>   trocar a chave do Groq, Pub/Sub/RTDN da assinatura. Detalhe em `docs/DEPENDE-DE-VOCE.md`.

App de produtividade gamificado (bichinho virtual, gênero v-pet).
React 18 + TypeScript + Vite 6 (web), Capacitor 8.4.3 (APK Android; subiu de 8.4.0 em 11/10/2026 por GHSA-rvm3-566m-v7fv, só vale com APK novo) e um overlay
Electron separado (`desktop/`). UI/textos do app em PT-BR e EN (sempre os dois,
via `language === 'pt-BR'`).

> O Soulmon nasceu de um **fork do DigiApp**, e a limpeza da herança foi feita
> em 07/09/2026 — chaves de localStorage, binding KV, canal de push, campo do
> bridge, classes e rótulos dos widgets, Digital Asset Links e toda a
> arte/nomes de franquia. O inventário e o que sobra estão em
> `docs/SEPARACAO-DIGIAPP.md`.
> ⚠️ **Voz (recado falado)**: hoje o Worker `/api/transcribe` envia o áudio
> DIRETO ao Groq (Whisper), sem Supabase (o caminho antigo foi removido), com
> limite de 60 s e nada gravado. Exige o ID token Firebase (fail-closed). Fica
> desligada sem `GROQ_API_KEY`; o botão de microfone só é desenhado com
> `transcribeAvailable`: com o campo vazio o botão é o microfone (invisível e fora do toque sem transcrição);
> com texto, é "enviar". Guard: `src/security/transcribe.contract.test.ts`.
> **O que resta depende do painel, não do código**: o namespace KV ainda é o
> mesmo fisicamente — só o dono separa.
> **O Firebase JÁ FOI separado (07/09/2026)**: o Soulmon tem projeto próprio
> `soulmon-app`, com Google e e-mail/senha habilitados e os domínios de
> produção autorizados. Se algum doc ainda disser "compartilhado com o
> DigiApp", ele está velho — a régua viva é
> `src/deploy/firebaseNoBuild.contract.test.ts`.

> **`docs/PLANO-EVOLUCAO.md`** traz o benchmark de agosto/2026 (Habitica, Finch,
> Catzy, Forest, V-Pet/Vital Bracelet, Pokémon Sleep/GO, Palworld + psicologia do
> engajamento) e o plano em fases que saiu dele. A **essência declarada** está lá e
> rege as decisões de regra: o Soulmon é um avatar que evolui COM o usuário e o
> encoraja — nunca um cobrador.
>
> **Cobrança leve é permitida (regra de 08/12/2026, `docs/REGISTRO-DE-DECISOES.md` §D-COBRANCA-LEVE):** lembrete ou convite sutil ("Tô com fome", "Me ajuda?", "Volta amanhã?") e promessa pequena e honesta PASSAM. Continua **proibido:** cobrança agressiva, insistência/repetição, culpa, ameaça de perda, contador de dívida, promessa exagerada ou falsa. Guardas e críticos não vetam o que é sutil.

> **`docs/REGISTRO-DE-DECISOES.md`** consolida, por tema, cada escolha de produto
> ao lado da evidência que a sustentou, da alternativa que perdeu e do gatilho
> para rever. **Antes de propor mudar uma regra de jogo, procure a linha dela
> lá**: se a mudança for a alternativa que já perdeu, a pergunta não é "por que
> não fazemos X?", é "o que mudou desde que X perdeu?".

> **`docs/SOM.md`** é o guia do eixo sonoro: onde cada regra mora, quem é o dono,
> que gate roda e o que ele reprova. **Leia antes de mexer em qualquer som** —
> `src/utils/sounds.ts`, `audioBus.ts` ou `loudness.ts`. As decisões canônicas são
> **S1..S16** no `REGISTRO-DE-DECISOES.md` §6.1 (não existe S14); o `SOM.md` orienta, não decide.
> Duas regras que já custaram caro e estão explicadas lá: **a categoria de um som
> vem do EVENTO, nunca do nível medido do arquivo**, e **o alvo de loudness nunca
> se escreve à mão no código** (há guard que reprova). O runbook completo vive em
> `squad-alpha-runs/som-01/maintainer/`, que **não vai para o git**.

> **`docs/NARRATIVA-E-UNIVERSO.md`** é a bíblia do universo (21/09/2026): o que
> cada mecânica SIGNIFICA no mundo, as doze leis de escrita (L1..L12), o
> vocabulário canônico PT+EN e a tabela "mecânica → significado → a frase que
> NUNCA pode ser dita". **Leia antes de escrever qualquer texto que o jogador
> vai ler** — fala do pet, modal, push, guia, glossário. Ela **não decide regra
> nenhuma**: a precedência é código > teste > este arquivo > manual > bíblia, e
> o que exigiria mecânica nova está isolado na §14 (Propostas — depende do
> dono). A régua viva é `src/narrativa.contract.test.ts`, que trava o
> vocabulário vetado em fonte (com a tabela `EXCECOES` do que ficou no app por
> decisão — ⚰️ 21/09/2026: chamava-se `DÍVIDA`, e não é mais dívida a quitar) e exige que todo caminho de código citado na bíblia exista.
> A squad é `/squad-narrativa`.
> ✅ **Os achados de PI dela foram DECIDIDOS pelo dono em 21/09/2026, e a
> decisão foi manter tudo**: a marca `Soulmon` ("o nome é do nosso app e
> personagens próprios") e os nomes `Serah`/`Pyraka`/`Zeed`. **Não reabra como
> novidade** — o registro, com a medição que existia na hora de decidir e o
> gatilho de revisão, é o `REGISTRO-DE-DECISOES.md` §14.
> ⚰️ **Os rótulos dos caminhos NÃO ficaram**: em 29/09/2026 o dono reverteu a
> parte deles (§14.5) — "remova toda menção a virus, data e vacina e substitua
> por poder, harmonia e benevolência". Hoje os caminhos são **Poder / Harmonia /
> Benevolência** (EN Power / Harmony / Benevolence), ids `power`/`harmony`/
> `benevolence` (formas `champion-power` etc.), campos `powerPoints`/
> `harmonyPoints`/`benevolencePoints`. O save antigo é migrado por
> `src/utils/branchMigration.ts` (dono único) e a régua
> `src/utils/branchRename.contract.test.ts` reprova id/rótulo/emoji antigo fora
> dela. Consequência prática: `Ruptura/Trama/Guarda` continuam vocabulário de
> MUNDO (para lore; Ruptura=Poder, Trama=Harmonia, Guarda=Benevolência), não
> rótulo de interface; e a régua
> trava os termos que NUNCA foram aceitos (`tamer`, `domador`, `treinador`,
> `digievolução`, `mundo digital`) mais o espalhamento de um termo aceito para
> arquivo NOVO.

> **`docs/STATUS.md` é o registro vivo do projeto**: achados de segurança em
> aberto, o que já foi corrigido e a lista do que depende do dono. Leia no
> começo da sessão e **atualize ao terminar qualquer coisa relevante**.

> **`docs/FILA-DE-MODAIS.md`** (14/10/2026, REGISTRO §42) é o inventário da **fila central de modais**: todo intersticial da
> Home/App (tour, pesadelo/sonho, resumo do dia, intro de NPC/mapa, metas, "Hoje", celebrações, avisos leves) passa por
> `src/utils/presentationQueue.ts` + `src/hooks/usePresentationQueue.ts` — UM por vez, na ordem de `PRESENTATION_ORDER`, quem
> está na tela NÃO é expulso, e o "visto" é gravado **AO MOSTRAR** (não ao fechar). **Modal novo da Home entra na fila**
> (receita na §5 do doc); a intro de NPC reutiliza `components/NpcSequence.tsx`, não cria outra. **Início de dia (19/10/2026, REGISTRO §110–§112):** o
> Soulmon dorme na 1ª abertura de cada dia e é acordado com 1 toque (`utils/dayWake.ts`: só pet e jogos param; tarefa/hábito nunca; o sono
> real, o dreno e o cocô não mudam) → pesadelo OU sonho → resumo com humor → "Hoje" (metas + check-in fundidos), TETO de 3 modais por abertura;
> celebrações só se sobrar vaga, convites/config/priming de push ficam para outra abertura. **Pesadelo (20/10/2026, REGISTRO §149):** é a primeira
> coisa do dia a QUALQUER hora (só com noite registrada; espera Masmorra/missão; depois da celebração se acordou por conclusão; `utils/nightmareWake.ts`); o sonho avulso (noite sem convite) só 4h–12h. **Sonho único (20/12/2026, REGISTRO §SONHO-UNICO):** não há mais modal de sonho nem intersticial `dream`: aviso `DreamInvite` → tela cheia `DreamScene` (no slot `nightmare`), onde o item é achado. **Dano do Pesadelo −25% (15/11/2026, REGISTRO §392):** `NIGHTMARE_FOE_DAMAGE_FACTOR` = 0,75 em `utils/dungeonFight.ts` (só `nightmareFight`; Masmorra/Arena não mudam).

> **`docs/manual/00-MAPA.md`** é a porta de entrada do **manual completo** do
> Soulmon (18 documentos em `docs/manual/` — `find docs/manual -name '*.md' | wc -l`, 21/09/2026; escritos em 09–10/09/2026): visão e
> linhas vermelhas, as regras de negócio sistema por sistema, fluxo de telas,
> identidade visual e sonora, arquitetura, referência módulo a módulo, dados e
> save, integrações e deploy, histórico, índice das discussões, glossário e o
> método de manutenção. O MAPA em si não contém regra nenhuma — ele **aponta**:
> tem o protocolo de leitura para IA, o índice por assunto, o índice por
> pergunta ("vou mexer em X → leia Y, dono Z, régua W"), o índice por arquivo de
> código e a etiqueta de todo `.md` de `docs/` (vivo / registro / pesquisa /
> plano). **Sessão nova lê o MAPA inteiro antes de trabalhar num assunto** — e é
> lá que está escrito o que NÃO ler primeiro. Este arquivo continua tendo
> precedência sobre o manual (código > teste > `CLAUDE.md` > manual); quem
> guarda o índice é `src/docsManual.contract.test.ts`.
> **Desde 10/09/2026 isto roda sozinho**: o hook `.claude/hooks/session-start.sh`
> abre toda sessão com o briefing (git, delta do manual, guard, o que depende
> do dono) e a ordem de invocar **`/soulmon start`** — o `soulmon-coordenador`,
> que roteia qualquer pedido para o orquestrador dono e, ao fechar, cobra
> portões, STATUS, PR + merge e a sincronização do manual pelo
> **`doc-mantenedor`** (`/manter-docs`, também disparado a cada push na `main`
> por `.github/workflows/docs-sync.yml`).

> ## ⚰️ (vencida em 20/10/2026) "Ninguém nunca usou o app em produção" (07/09/2026)
>
> **Desde 20/10/2026 o app está em TESTE FECHADO na Google Play, com usuários reais; a regra viva é a seção "Compatibilidade — há usuários reais desde 20/10/2026" logo abaixo.** O bloco a seguir fica como histórico: era a premissa de 07/09/2026 e já não vale.
>
> *(Histórico de 07/09/2026.)* **Leia isto antes de aceitar qualquer justificativa deste arquivo que comece
> com "quebraria o save de quem já joga" ou "os APKs já instalados".** São 44
> pontos entre código e docs, e todos decidem sobre uma premissa falsa: o
> namespace KV `DIGIAPP_SAVES`, as chaves `digiapp_*`, o `digimonName` do
> bridge, o `legacySpriteForStage`, o chat aceitando dois nomes de campo, e
> principalmente `LEGACY_FORM_TIERS` — **57 nomes de personagem registrado da
> Bandai que estão no bundle de produção agora**, quando `docs/Attributions.md`
> declara que "saiu tudo" (a arte saiu; os nomes não).
>
> Isso **não autoriza apagar nada por conta própria**: o dono pode ter o save
> dele num aparelho, e "ninguém em produção" ≠ "nenhum save existe". O que
> autoriza é **parar de tratar essas justificativas como intocáveis** e levar a
> decisão ao dono com a conta na mão, em vez de repetir a frase.
>
> Consequência de prioridade, em 07/09/2026: sem usuários não havia telemetria para ler, e a
> curva de retenção D1/D7/D30 e o desenho D30–D90 são **hipótese não
> confrontada**. O gargalo do projeto hoje é distribuição, não produto.

> ## Compatibilidade — há usuários reais desde 20/10/2026
>
> Em 20/10/2026 o app entrou em teste fechado na Play e o dono começou a divulgar para recrutar testadores; o próximo passo do roteiro é produção. Todo save, chave e contrato passa a ter dono real. Regras:
>
> 1. **Campo/chave/regra nova no save** = leitura tolerante (`??` / sanitizador em `hydrateSave`) + migração IDEMPOTENTE (rodar duas vezes = no-op) + espelho no servidor (`functions/api/_*.js`/`save.js`) com teste de paridade.
> 2. **Nunca renomear/apagar chave de save/localStorage/KV** sem migração de leitura que aceite o nome antigo (o "visto" gravado em localStorage por aparelho conta).
> 3. **Contrato de servidor é aditivo e retrocompatível** com cliente em cache (PWA/service worker velho, WebView do APK).
> 4. **Mudança incompatível de asset/HTML** = bump de `CACHE_VERSION` em `public/sw.js` (o valor vive no arquivo; não copie o número para o doc).
> 5. **Mudança só web não exige APK**; mudança em `android/` exige AAB novo e precisa funcionar com o APK antigo instalado (feature detect).
> 6. **Reconsentimento** só via bump de `PRIVACY_VERSION`/`TERMS_VERSION` (`src/utils/consent.ts`) e só se a mudança for material.
> 7. **PR que toca save/regra/contrato** diz o plano de rollback (reverter não pode corromper save já migrado).
> 8. **Migração de dados reais (KV/D1)** só com backup/cópia antes.
>
> Régua automática: `src/contexts/saveCompat.contract.test.ts` (todo campo de `GameState` tem linha própria em `hydrateSave` e nenhuma só repassa o valor cru sem `??`/sanitizador; campo sanitizado pelo servidor existe no cliente e tem teste, e `save.js` não lê o save por forma opaca; toda chave de `STORAGE_KEYS` está congelada e nenhuma congelada some). **O que a régua NÃO cobre:** campo novo do cliente que o servidor não sanitiza (o inverso da paridade) — isso é revisão de PR, junto com o plano de rollback. + `GameStateContext.hydrate.fuzz2.qa.test.tsx` (conta os campos e fuzza valores hostis). Decisão: `docs/REGISTRO-DE-DECISOES.md` §148.

## Comandos (rode ANTES de todo commit)

```bash
npx tsc --noEmit     # typecheck — deve sair limpo (exit 0)
npx tsc -p tsconfig.server.json --noEmit  # functions/ e workers/ (dinheiro, conta, save); roda no CI e já voltou vermelho por ficar de fora daqui
npx tsc -p desktop/tsconfig.json --noEmit   # o overlay; roda em PR desde 3795020b
npx vitest run       # testes — todos devem passar
npm run build        # vite build + conversão PNG→WebP (dist/ é commitado!)
```

**Catraca anti-slop** (§379): `npm run antislop:check` compara o `slop-scan` (skill `squad-antislop`) com `.antislop/baseline.txt` e sai com 1 se algum sinal SUBIU. O baseline só desce (regrave com `npm run antislop:check -- --write` depois de limpar); subir exige decisão do dono em modal. Convenções aceitas em `.antislop/ignorar`. Não está ligada a CI nem a hook.

## Deploy

Repositório: `HexerVoodoom/Soulmon`.

- **Fluxo**: desenvolva na branch de trabalho combinada na sessão → commit →
  push → merge **ff-only** em `main` → push da `main` → volte para a branch de
  trabalho. (Não existem `version-b` nem `claude/digiapp-code-improvements-*`
  aqui — eram do DigiApp.)
- **Regra de autonomia — vale para toda sessão, sem exceção**: quando o
  trabalho estiver pronto (`tsc`/`vitest`/`build` limpos), abra o PR e **faça
  o merge na hora**, sem perguntar e sem esperar aprovação do dono. Não crie
  loop de "check-in" (`send_later`/trigger reagendando de hora em hora só pra
  reverificar CI/mergeabilidade) — isso já aconteceu antes e virou dezenas de
  agendamentos que nunca mergeavam nada sozinhos. Se o CI ainda estiver
  rodando, espere UMA vez o resultado e mergeie; não fique num loop
  observando. A única exceção legítima para NÃO mergear é um bloqueio real e
  documentado (algo que só o dono pode decidir/fazer, tipo os itens
  "depende do dono" do `docs/STATUS.md`) — nesse caso avise o dono **uma
  única vez** em vez de ficar reagendando checagens silenciosas.
- `main` é a branch de produção do **Cloudflare Workers** (Workers Builds, check "Workers Builds: soulmon"); o push publica sozinho
  em ~2 min. `dist/` **é commitado** (o CF também builda, mas o commit é o que
  garante o conteúdo).
  Em PRs, `dist/` **NÃO entra por padrão**; um PR `chore(dist): rebuild` por lote,
  sob o lock `D:\locks\heavy`; exceção para PRs de bytes/performance; nunca
  resolver conflito de `dist/` na mão (reconstruir). Ver REGISTRO §506.
- **Worktrees** só em `E:\Soulmon-wt` (junction de `node_modules` para `D:\nm-cache`),
  criados sob o lock `D:\locks\wt-add`; nunca `npm ci`/`npm install` em worktree com
  junction e `rmdir` da junction antes do `git worktree remove`. Ver REGISTRO §516.
  **Nada de `git stash` em worktree** (lista compartilhada entre sessões) e solte a junction com
  `[System.IO.Directory]::Delete` e CONFIRME antes do `worktree remove`. Ver REGISTRO §533.
  ⚠️ **Por isso `.env.production` é COMMITADO** (`.gitignore` tem `!.env.production`).
  As `VITE_*` são inlinadas em BUILD, não lidas em runtime; como o CI builda de
  novo a cada push sem o `.env` da máquina do dono, um deploy manual correto era
  desfeito ~1 min depois pelo build do CI e **o login morria em produção a cada
  push** (medido em 07/09/2026: deploy 19:51:16, build do CI 19:52:19, login
  quebrado). Ali só entram as quatro `VITE_FIREBASE_*`, que são públicas por
  design (vão no bundle de qualquer jeito); segredo de servidor continua em
  `wrangler secret put`. Quem guarda a regra:
  `src/deploy/firebaseNoBuild.contract.test.ts`.
- **site-beta** (`/beta/`): só vai ao ar com deploy manual (`wrangler --branch main`); merge no GitHub não publica.
- A URL de produção é **`soulmon.mateus-sprnd.workers.dev`**, e as três fontes
  já concordam: `capacitor.config.json` (chave `url`),
  `desktop/renderer/src/config.ts` (`APP_URL`) e
  `desktop/electron/main.js` (`FULL_APP_URL`).
  ⚠️ **Esta linha citava `config.ts:6` e `main.js:26` — e em 27/08/2026 as duas
  estavam erradas** (21 e 37). A do `main.js` já estava errada antes de alguém
  mexer; a do `config.ts` escorregou no mesmo dia, ao ganhar um comentário
  acima. **É a regra deste arquivo sendo violada por este arquivo**: a
  referência canônica é `arquivo` + SÍMBOLO, e o motivo está escrito na tabela
  de regras — o endereço apodrece mais rápido que o número, e um `grep` pelo
  símbolo reencontra o alvo enquanto um número escorregado aponta para código
  não relacionado. Quem obriga as fontes a concordarem é
  `src/deploy/appUrl.contract.test.ts` — **essa** é a régua viva, não esta lista.
  ⚠️ **Até 26/08/2026 este arquivo afirmava que a URL ainda era a do DigiApp
  (`digiapp-a5e.pages.dev`) e mandava não trocar.** Era falso — a migração já
  tinha acontecido, e a mesma mentira estava no `docs/PLANO-DESKTOP-STEAM.md`
  (item 15). Um agente que lesse isto decidiria errado sobre deploy. Verificado
  nas três fontes antes de corrigir.
  O KV ainda aponta para o namespace herdado, mas o NOME do binding deixou de
  ser uma trava: `functions/api/_kv.js` aceita `SOULMON_SAVES` e `DIGIAPP_SAVES`
  (07/09/2026). Separar os DADOS continua sendo decisão do dono — ver
  `docs/SEPARACAO-DIGIAPP.md`, passo 2.
- O **APK carrega a URL de produção**, então mudança web NÃO precisa de APK
  novo. Só mudanças em `android/` precisam — o GitHub Actions
  (`android-build.yml`) builda no push e o artefato fica em
  `github.com/HexerVoodoom/Soulmon/actions/runs/<id>`.
  ⚠️ **O app Electron tem DOIS workflows desde 26/08/2026, e esta linha citava
  só um.** `desktop-build.yml` builda em push da `main` com `--publish never` e
  só sobe artefato (`permissions: contents: read`); `desktop-release.yml` é o
  **único** caminho de publicação e dispara **só em tag `v[0-9]+.[0-9]+.[0-9]+`**
  (`permissions: contents: write`). A separação é em dois ARQUIVOS porque o poder
  de publicar acompanha o `permissions:` do arquivo — antes, um push de branch de
  rascunho criava um GitHub Release, que é a fonte do auto-update do
  `electron-updater`, e instalava um `.exe` sem assinatura na máquina do jogador.
  **Publicar não pode ser efeito colateral de commitar.** Ver `desktop/README.md`.
- O worker de push (`workers/`) **não** é uma Pages Function: não builda no
  push da `main`. Deploy manual com `cd workers && ../node_modules/.bin/wrangler deploy --config ./wrangler.toml`.
- Ao mudar assets estáticos/HTML de forma incompatível, **bump `CACHE_VERSION`**
  em `public/sw.js` — senão usuários ficam presos em cache velho.
  ⚠️ **O NÚMERO SAIU DAQUI DE PROPÓSITO, na terceira vez que ele apodreceu.**
  Este arquivo dizia "v24" até 26/08/2026 (69 versões atrás) e "v101" até
  09/09/2026, quando o `sw.js` já estava em v108 — sete atrás. E a mentira aqui
  é PERIGOSA, não só feia: quem lê "v101 atual" e bumpa para v102 anda para
  TRÁS, e o cache velho volta para todo mundo. O valor vive num lugar só —
  `public/sw.js`, primeiras linhas. Abra o arquivo e some 1.

## Regras do jogo (fonte da verdade — NÃO reinventar)

| Sistema | Regra |
|---|---|
| ❤️ Corações (HP) | Perde na virada do dia: `min(floor((1 − feitas/**metaDeCoração**) × maxHP), MAX_HEARTS_LOST_PER_DAY)`. ⚠️ **DUAS RÉGUAS desde 07/09/2026 (P1)**: a meta que PROTEGE O CORAÇÃO é `heartGoalFor` = `max(1, ceil(dailyGoalFor × HEART_GOAL_RATIO))`, com `HEART_GOAL_RATIO = 0,6` — enquanto a meta do **dia completo** (⭐ abaixo) continua sendo `dailyGoalFor` INTEIRA. Em número: mega precisava de 5 de 6 para não perder coração e passa a precisar de 4; rookie continua em 3. A excelência não foi afrouxada (princípio #3): quem quer evoluir continua tendo que fazer tudo. `dailyGoalFor` = `min(PESO cadastrado no dia, requisito do estágio)`. **"Feitas" e "cadastradas" são PESO DE ESFORÇO, não contagem de itens** (hábito = `HABIT_WEIGHT` = 1; tarefa = seu `effort` 1–3; `someday`/`dropped` não entram). Os dois lados da razão usam a MESMA unidade — se o feito contasse itens e a meta contasse esforço, uma tarefa de projeto pediria 3 e entregaria 1, cobrando coração de quem fez 100%. Cumpriu o requisito (ou fez tudo que cadastrou) = não perde. **Teto de 1 coração por dia** — um dia ruim é um sinal, não uma sentença. **Ausência ≥2 dias não cobra nada** (`ABSENCE_FORGIVENESS_DAYS`): quem volta encontra saudade, não fatura. **Segunda-feira devolve 0.5** (`WEEKLY_RELIEF_HEARTS`) — o teto do estrago é 7 dias. **UM DIA DE FOLGA POR SEMANA, grátis e automático** (`REST_DAYS_PER_WEEK = 1`, P2): a primeira perda de coração da semana é absorvida sozinha, na virada, sobre um dia que já terminou — quem precisou de folga não abriu o app, então declará-la de antemão seria mais um item de planejamento. Sem acúmulo, recarrega na segunda (`restWeekKeyFor`), **não vira dia completo** e o relatório do dia CONTA que ela foi usada (`lastDayReport.restDayUsed`) — perdão que a pessoa não soube que recebeu faz a cobrança da semana seguinte parecer arbitrária. Não confundir com os escudos de `habitRhythm.ts`, que protegem o RITMO de um hábito e nunca tocaram em HP. HP aceita frações de 0.5. HP 0 → degeneração. |
| 🫶 Carinho | Cura principal de HP. Esfregar o pet (pointer drag): ~2s = +0.5 coração, **máx. 1 coração/dia** (`careCaps.rubHeal` **no save**, ver 🧮 abaixo). Animação (explosão de corações) sempre toca. Alternativa: item **Coraçãozinho** (`💗`, só dropado na masmorra — ⚰️ 06/09/2026, D7+D15: saiu da loja, lápide em `src/utils/shop.ts` acima de `SPECIAL_ITEMS`) cura +1 coração ao ser usado na pastinha. **Dono único do USO de item especial: `src/utils/specialItemUse.ts`** (`specialRefusal`/`applySpecialItem`) — não é o `careUpdaters.ts`, porque aquele arquivo existe para guardar o TETO e item especial não tem teto. ⚠️ Até `dcbeb42d` a regra vivia em três updaters inline do `handleFeed`, e carregava a família de bug do X-6: a recusa de vida cheia era lida do `gameState` de FORA do updater, então **dois toques no mesmo lote do React** liam o mesmo estado, passavam a recusa duas vezes e a segunda passada decrementava o inventário para curar ZERO — 150 Bits queimados em silêncio. `applySpecialItem` reconfere a recusa sobre o `prev`. **Não reintroduza regra dentro de updater inline.** |
| 🍎 Comida | Máx. **`MAX_STAGE_REQUIREMENT` por hora** (hoje **6**; janela deslizante, `careCaps.feedTimes` **no save**, ver 🧮 abaixo). O teto é **derivado** do maior requisito diário da escada (`FORM_REQUIREMENTS`), nunca um literal: era 5 contra um mega que precisa de 6 barras, e quem fechava as 6 tarefas numa sessão só não conseguia dar a 6ª comida — dia perfeito negado a quem fez 100%. Enche a **FOME** (+`HUNGER_PER_FOOD` = 50, 03/11/2026) + dá pontos de atributo (poder/harmonia/benevolência → galho de evolução). NÃO cura HP e ⚠️ **NÃO dá energia desde 13/10/2026** (REGISTRO §40: comida sobe a fome; a energia regenera com o tempo, na velocidade que a fome permite). Recusa = pet fala que está cheio (sem toast). Ganha-se comida completando atividades. Chips/coraçõezinhos NÃO contam nesse limite, **nem a comida premium ★** (`🍎★`, ≥ 3 subitens concluídos; dono `src/utils/premiumFood.ts`: enche a fome (+100; era +5 de energia), drop 1/dia e 3/semana, uso 1/dia, recusa com fome ≥ 80; estado `premiumFood` no save). |
| 🧮 Onde os tetos moram | **No SAVE (`careCaps`), nunca no localStorage** — dono: `src/utils/careCaps.ts`. Enquanto os dois contadores moravam no aparelho, o mesmo jogador com PWA **e** APK tinha DOIS tetos: **2 corações/dia e 12 comidas/hora** em vez de 1 e 6. O teto existe como regra de CUIDADO, e um teto furável trocando de aparelho desfaz a regra. As REGRAS seguem em `careRules.ts` e não mudaram — mudou só de onde o estado vem; `careCaps.ts` não redeclara nenhuma constante de teto (há teste travando). Campos novos do save (11/10/2026): `evolutionPoints`, `premiumFood`, `dungeonHp`, `buildingQuests`, `buildingIntrosSeen`, `lastCelebratedLevel`, `focusLoot`, `guildDonatedItem`, `guildMission`, `mealRhythm`/`mealRitual`, `forge`, `demoCharacterId`/`demoLocal` (ver `docs/manual/07-DADOS-E-SAVE.md` §2.12-B); e, do beta-2 (13/10/2026, REGISTRO §40): `hunger`, `energyClock`, `dungeonDaily`, `checkIns`. A migração das chaves antigas é **idempotente** (união de `feedTimes`, `max` de `rubHeal.healed`), porque roda no save local **e** de novo quando a nuvem é adotada. ⚠️ **Isto fecha o furo só enquanto os aparelhos estiverem no MESMO save.** Dois aparelhos escrevendo em paralelo ainda dependem de save na nuvem confiável (fatia 1) — o último a gravar vence, e **quem vence não está decidido**. Ver `squad-alpha-runs/soulmon-02/builder/tetos-cuidado-no-save.md`. **O DIA de todo registro diário que mora no save é o DIA DO JOGADOR** (`src/utils/playerDay.ts`), em fuso FIXO gravado no save (`playerDayTz`) — nunca `new Date().toDateString()`, que é o dia do APARELHO e fazia dois celulares em fusos diferentes discordarem do nome do dia todo dia. Consumidores (verificados no código em 26/08/2026 — eram 4, hoje são **7 famílias**; a lista do cabeçalho de `src/utils/playerDay.ts` **foi atualizada em `d1bbf0ff`** e hoje cita as sete, então as duas fontes concordam — a régua VIVA continua sendo `playerDay.contract.test.ts`). ⚠️ **As referências abaixo citam SÍMBOLO, não linha**, de propósito: elas já escorregaram três vezes num único dia — o endereço apodrece mais rápido que o número, e um `grep` pelo símbolo reencontra o alvo enquanto um número escorregado aponta para código não relacionado. **carinho** `careCaps.rubHeal` (→ `rubDecision` de `utils/careUpdaters`, chamado no `App.tsx`) · **check-in** `lastCheckInDate` (escrita e trava de sessão no `App.tsx`; leitura em `needsCheckIn`, `utils/rituals.ts`) · **humor** `moodLog[].date` (`recordMood`/`moodFor`) · **cocô** `poopDrainCharge.day` (`applyPoopDrain`/`cleanPoop`, `utils/poopDrain.ts`) · **brincar** `playLog` (`utils/petNeeds.ts` + a IIFE do `PlayCard` no `App.tsx`) · **a manhã** `RestNight.date` / `restConstancy` (`recordNight`, `utils/restWindow.ts`) · **o pesadelo** `nightmares.fought` (`utils/nightmares.ts`). Todas as sete passam por `playerDayKey(now, playerDayTz)` — é esse o `grep` que acha a família inteira. **A comida NÃO entra**: o teto dela é por HORA e por janela deslizante (`FOOD_LIMIT_PER_HOUR`, `careRules.ts`), não por dia — `careCaps.feedTimes` são timestamps, e timestamp não tem nome de dia para discordar. ⚠️ **`dayKeyOf` (`habitRhythm.ts`) NÃO é isso e não pode virar isso** — é a chave do motor de hábitos, de `perfectDays`, da streak e do gatilho de virada; redefini-la dispararia virada espúria em todo save existente. Há guard de fiação no AST (`playerDay.contract.test.ts`). |
| ⚡ Energia | ⚠️ **Desde 13/10/2026 (REGISTRO §40, backlog beta-2 3.4/3.5) SOBE COM O TEMPO** — 1 unidade a cada `ENERGY_REGEN_MINUTES` (**80 min desde 16/11/2026, REGISTRO §451**; era 60 desde 26/10 §176 e 120 antes) a 100% — e a velocidade é decidida pela **FOME** (dono único `src/utils/hunger.ts`): bem alimentado (fome ≥ 60) 100% · mediano (≥ 20) 50% · faminto 0% (interrompida). **💤 Dormindo (`isSleeping` real) a velocidade é ×`SLEEP_ENERGY_REGEN_BONUS` (1,5; REGISTRO §283; estado em `energyClock.sleep` via `setSleeping`, faminto segue 0%).** Comer sobe a fome, NUNCA a energia. O progresso até a próxima unidade mora no save (`energyClock`), então fechar o app/navegar não reinicia o timer; gastar/ganhar energia fora da regeneração passa SEMPRE por `setEnergy`. Fome NÃO tira Bits nem bloqueia nada além da regeneração; **única cobrança (REGISTRO §45, dono 14/10/2026): faminto por 12 h CONTÍNUAS = −0,5 coração** (`utils/hungerPenalty.ts`: âncora no registro `hunger`, `hungerPenalty.paid` anti-dupla, máx. 2 perdas por retorno, mínimo do dreno de cocô (piso 1 só na raiz; fora dela pode zerar), comer zera). Zera todo dia (a energia; o relógio e a fome não). **Barras de energia = requisito do estágio × `ENERGY_HEADROOM` (2)** (`getMaxEnergyForStage`: 8/10/10/12/12; ⚠️ eram = `required` até 11/10/2026 — `required` segue sendo a meta diária e o teto do gauge). ⚠️ Desde 11/10/2026 a energia **saiu da condição do dia completo** (abaixo). **Condição do dia perfeito: energia ≥ META DO DIA** (`dailyGoalFor`, hoje ponderada por esforço), e não ≥ requisito cru — comida vem de concluir tarefa, então num dia de meta 2 a energia máxima ALCANÇÁVEL é 2; cobrar 6 ali negava o dia perfeito a quem fez 100% da própria meta. As barras exibidas continuam sendo o requisito do estágio. ⚠️ **Desde 16/11/2026 (REGISTRO §458)** o Duelo da Arena gasta **1 convite por run** (estoque 0–7, inicial 7; `utils/duelInvites.ts`); **1 energia = 3 convites para TODOS** (decisão do dono, 22/11/2026: revoga o 5/7 da conta paga; o Draw again da Arena dá 3 giros grátis por HORA UTC, depois Bits 15/30/45; o contador `arenaReroll` guarda dia + hora). |
| 🍽️ Fome | `hunger {v, at}` no save, 0–100, **cai de 100 a 0 em 14 h** por timestamp (app aberto ou fechado), **sobe só comendo** (+50 por comida, +100 premium). Faixas e velocidade da energia acima. Indicador na Home (`HungerIndicator`) e timer da energia (`EnergyTimer`) lêem `energyStatus` — nunca um contador de tela; o timer projeta a queda de faixa. **Defaults propostos, o dono decide** (REGISTRO §40.2; régua `hunger.balanco.test.ts`). |
| 🚧 Rift sem limite diário | ⚠️ **REGISTRO §451 (16/11/2026) REVOGOU o limite diário do §441**: o Rift é INFINITO (sem teto de profundidade por Lv/Vínculo e SEM limite por dia; só o fim da escada, camada 999) e quem freia é a **ENERGIA** (`DUNGEON_ENERGY_PER_LAYER` = 1 por andar): o Rift é o sumidouro de energia. Porta ÚNICA `spendLayer`/`layerRefusal` (só `'no-energy'`), usada pela tela, pela conta de quem ficou fora (`dungeonAway`, fins `hp`/`energy`/`deep`/`retired`) e pela descida de foco (`focusDescentRefusal`). O contador `dungeonDaily {day, layers}` fica no save como ESTATÍSTICA sem teto (leitura tolerante; o lobby mostra "hoje: N andares"). Energia esgotada = frase calma, nunca custa coração. |
| 🔑 Prepare to Focus → Focus Workshop (beta3 F1) | O planejamento da sessão (`OficinaPlano`) saiu da Oficina e mora no prédio novo **Prepare to Focus** (`exploracao.preparar`, lote `preparar`, arte/NPC provisórios reusados). Salvar a sessão dá a **chave do dia** (`focusKeyDay` no save, `utils/focusKey.ts`, leitura tolerante, vale no dia do jogador) que libera a Oficina; sem ela a Oficina mostra o aviso de trancada. Com o timer de foco rodando, a masmorra desce em background (`utils/focusDescent.ts` abre `dungeonAway`; jogador sem bônus de talento, família `direct`) com aviso visível; o retorno é o de sempre (A2: volta sozinho, modal `dungeonReturn`). **Calabouço roguelike (a incursão que a chave abre; REGISTRO §457, 16/11/2026): 3 andares × 5 desafios = 15 passos (era 3×8 = 24), combate obrigatório no 3º e no 5º do andar, 3 caminhos nos demais. Prêmio por incursão IGUAL ao de antes: cada vitória vale 24/15 (`rogueWinValue`: 15 vitórias = 24 Bits e score 33), bônus de escolha ×1,6 (`POWER_STEP` 0,096, `VIGOR_STEP` 0,16), rampa do inimigo `ROGUE_FOE_RAMP` {1,75; 2}. Tudo em `utils/rogueDungeonSave.ts`; save sem `v` = 3×8, convertido proporcionalmente na leitura (`sanitizeRogueRun`). O Rift/Masmorra idle não mudam.** |
| ✨ Traço de nascimento | `utils/passives.ts`: todo pet nasce com UM traço sorteado (`petPassive` no GameState), visível em Estatísticas. **Todos são positivos** — traço negativo puniria por um dado que o jogador não jogou; a variedade é em ESPÉCIE, não em força (há teste travando). Guloso (+1 atributo/comida) · Carinhoso (carinho cura até 1,5/dia) · Teimoso (perde só 0,5 coração no dia ruim) · Sortudo (+5pp de coraçãozinho na masmorra) · Madrugador (cocô só a partir das 10h). Os efeitos são lidos **do estado**, nunca por parâmetro novo — é o que faz o desktop herdar sem uma segunda implementação. |
| 🧭 O "porquê" do usuário | `soulGoal` e `soulStruggle`: duas perguntas abertas no onboarding, **antes de qualquer mecânica de jogo** (passos `GOAL_STEP`/`STRUGGLE_STEP`, ids negativos como `DEMO_PICK`, para não renumerar o ritual). ⚠️ Eram puláveis; desde o onboarding de 3 blocos (B3, 11/10/2026) as perguntas são OBJETIVAS (opções do catálogo, até 3) e **obrigatórias** (o "prefiro não responder" saiu). O `DailyReportModal` devolve o objetivo em dias perfeitos e no retorno. A página de Evolução mostra o **galho previsto** e, no empate, que é o ritmo que decide. |
| ⭐ Dia completo (ex-"dia perfeito") | ⚠️ **Desde 11/10/2026 é SELO cosmético (Bits/XP/missões) e NÃO é mais o critério de evolução, nem exige energia**: o critério é o **gauge** (`evolutionPoints`, dono `src/utils/evolutionGauge.ts` — peso de esforço creditado só na VIRADA, teto diário = `FORM_REQUIREMENTS[…].required`, nunca decresce, zera ao evoluir; metas 30/45/60/60 em `FORM_REQUIREMENTS[…].gauge`; save antigo migra de `perfectDays`; ⚠️ **desde 16/11/2026 (REGISTRO §461) o Ultra só abre com as TRÊS megas liberadas e a barra do mega é a do Ultra — `ULTRA_PATIENCE_POINTS` = 45 dias de teto — e SÓ acumula depois delas; o atalho de vários dias só com 1 mega acabou**). O selo é `peso feito ≥ dailyGoalFor && ≥1 cadastrada` — a meta INTEIRA, não a de coração (P1) (texto antigo: "&& energia ≥ dailyGoalFor, a MESMA meta nos dois eixos"). ⚠️ **O NOME mudou em 07/09/2026 (P5), o mecanismo não**: os textos PT/EN dizem "dia completo"/"complete day", e `perfectDays`/`wasPerfect`/`dayWasPerfect` continuam com o nome que têm no código. O motivo é de tom, e está em `product/soulmon-01/balance/carga-diaria.md` (P5): como o contador nunca decresce, o NOME era pior que o mecanismo — "perfeito" é a palavra que transforma um dia bom em fracasso para quem tem traço perfeccionista, e a meta é **ponderada por esforço** (ver ❤️ acima): hábito pesa 1, tarefa pesa o próprio `effort` 1–3 → +1 ponto de evolução (perfectDays). Mesma meta da regra de HP. Retrocompatível por construção: `normalizeEffort` devolve 1 para item sem o campo, então em save antigo peso == contagem. Item **🌀 Glitchtama** (recompensa por concluir os 5 andares da masmorra) **não dá dia perfeito nem enche a barra**: ao ser usado na pastinha liga um buff de **+10% na progressão por 7 dias**, **1 por semana** (`glitchtamaUsadoEm` no save, dono `src/utils/glitchtamaBuff.ts` + `specialItemUse.ts`; decisão do dono 16/11/2026, antes era +1 perfectDay e um dia de teto, 1 por dia — revogado). ⚠️ O teto semanal é a espinha da progressão: rookie→mega custa 14 dias perfeitos, o Ultra mais 45 = **59**, e a masmorra não tem limite diário, então sem cooldown 59 runs comprariam a escada num fim de semana. A recusa (`'weekly-cap'`) acontece **antes** do decremento: o item volta para a pastinha e vale quando o buff acabar. |
| 🥚 Renascimento (Rebirth) | Dono único: **`src/utils/rebirth.ts`**. Só depois do **ultra**, só para `accountTier:'paid'`, e **UMA VEZ SÓ**. ⚠️ **A recusa é MOTIVADA e a tela usa o motivo** (06/09/2026): `rebirthRefusal` distingue `not-paid` / `not-ultra` / `already-used` porque cada um tem saída diferente, e o `App.tsx` só chamava `canRebirth` — um jogador `demo` no ultra via NADA enquanto o `GuideModal` prometia o recurso a todos. Hoje `not-paid` na página de Evolução renderiza o `UnlockNudge` (motivo de telemetria `evolution`, que é onde o card está); `not-ultra` não vira convite (a própria página já conta a escada) e `already-used` é registro, nunca oferta repetida — o registro `rebirth` no save é o que impede a segunda vez, então ele nunca é apagado. Volta a **rookie com CERIMÔNIA de ovo**: não existe estágio `egg` e ele **não** foi reintroduzido (reabri-lo custaria sprite, HP máximo, requisito diário e masmorra); o ovo é a TELA. **Perde-se o estágio e os três atributos, e SÓ** — Bits, Emblemas, Créditos, decoração, cenários, sonhos, marcos/constância, tarefas, `perfectDays`, `evolutionPoints`, `totalPerfectDays` e `unlockedEvolutions` passam intactos (há teste listando campo por campo). Não é castigo, é TROCA declarada: em troca o jogador escolhe **criatura** (campo aberto, higienizado e entre aspas no prompt — delimitar é o que impede injeção), **escola** (as 6 do class-system) e **elemento** (base ou par de 2º nível), e o orçamento da ficha inteira é multiplicado por `REBIRTH_BUDGET_MULTIPLIER` (1.5, nunca 2 — dobrar destrava geração adiantada e faz o rookie renascido ler como mega). As escolhas entram no prompt das **11 formas**, nas duas variantes (há teste), e a cláusula "Do not copy any existing franchise character" continua nas duas. `applyRebirth` é PURA e **idempotente**: a 2ª chamada devolve a MESMA referência (footgun 6). ⚠️ **`perfectDays` NÃO zera, de propósito** — quem renasce reescala rápido; o preço é abrir mão da forma, não meses de castigo. |
| 🔒 Cadeado de evolução | Na página de Evolução, tocar na criatura ATUAL alterna `evolutionLocked`. **Travado: a cerimônia não abre** — `handleEvolve` devolve o mesmo estado e `canEvolve` é `false`; o gauge (`evolutionPoints`) e os `perfectDays` seguem acumulando e a degeneração por HP 0 continua valendo. **Destravado: o JOGADOR dispara**, tocando na criatura com o gauge cheio (`gaugeFull`). ⚠️ Esta linha dizia "Destravado: evolui na próxima virada (o critério já cumprido dispara)" — descrição do comportamento de ANTES de `MANUAL_EVOLUTION = true`, e o ramo que fazia isso (`utils/dailyReset.ts`, atrás de `!MANUAL_EVOLUTION`) está morto. A mesma mentira estava em TRÊS textos de interface do `EvolutionPath.tsx`, dois deles com os estados travado/destravado invertidos — quem enchia a barra e esperava a virada não via nada acontecer, com a barra cheia na tela, o que lê como defeito. Corrigido em 09/09/2026; a régua viva é `src/components/evolucaoManual.contract.test.ts`. |
| 💩 Cocô | **2×/dia GARANTIDO, sempre com o pet ACORDADO** (§114): os DOIS agendados juntos no começo do dia (`planDailyPoops` em `mealRhythm.ts`) — 1º 07–15h, 2º de preferência 8–10h depois mas SEMPRE ≥45 min antes do sono (nunca cai na janela de descanso). Nunca aparece dormindo. Não limpo = **−1 coração a cada 6h** (`poopPenaltyClockAt`; pausa dormindo; banho zera), **mas o dreno obedece ao MESMO teto diário da virada** — `MAX_HEARTS_LOST_PER_DAY`, o traço **Teimoso** (`heartLossCap`) e o perdão por ausência (`ABSENCE_FORGIVENESS_DAYS`). Dono único da regra: **`src/utils/poopDrain.ts`** (`applyPoopDrain`), função PURA; `App.tsx` só delega. O teto é **diário e persistido** (`poopDrainCharge {day,hearts}` no save), **nunca por tick** — senão quatro ticks de 6h custariam 4 corações, cada um "dentro do teto". Auditoria de 25/08/2026: `App.tsx` subtraía `periods` cru e drenava **o HP inteiro do pet**, escapando das três travas; contrato travado em `src/utils/poopDrain.regression.test.ts`. **Não reintroduza aritmética de HP no `App.tsx`** (footgun 9). Notificação ~30min antes do tick, e só se o tick for cobrar. ⚠️ Até 26/08/2026 esta linha dizia "Ovo/baby-i isentos": **é resíduo e não existe mais** — a árvore nasce em rookie (`types/progression.ts` › `FORM_REQUIREMENTS`, sem `egg`/`baby`) e `useCareSystem.ts` não tem isenção por estágio nenhuma. Nada a consertar; só não reintroduza a isenção achando que ela já existia. |
| 🚿 Banho | Sempre disponível. Limpa o cocô (para o dreno). |
| 💤 Dormir | Toggle manual (persistido) + sono automático opcional (janela nas Configurações; age só nas transições). Dormindo: sem cocô, dreno pausado. |
| 📊 Relatório diário | Escrito no reset (`lastDayReport` no GameState), mostrado 1×/dia (`DAILY_REPORT_SHOWN`). |
| 💠 Bits (moeda) | Moeda dos minijogos = `gamePoints` no GameState (nome do campo mantido). Exibida **com ícone** (`BitsAmount`: moeda `BitsIcon` + número em **fonte de calculadora**; o nome "Bits" só para leitor de tela) — revoga a D-L11 "sem ícone" (REGISTRO §105, 19/10/2026); Bits, Honra e Créditos continuam sem se misturar (ícone e tinta próprios) (`utils/currencies.ts` → `bitsStyle`; `bitsStyleLight` é hoje idêntico — Bits em `--sm2-primary-ink` nos dois temas). Ganhos: Dino floor(score/100) · PPT 5/vitória (Avançado ×1,5 por `bitsForLevel` desde 14/11/2026; era ×2) · Masmorra (Bits/inimigo + bônus de andar **escalado**, ambos × `DUNGEON_BITS_FACTOR` 0,2 desde 14/11/2026, REGISTRO §372: bônus 2/3/4/5/6; era 0,4 desde 30/09/2026; ver `docs/BALANCO-MINIJOGOS.md` §6). Arena: 50/run vencida + 1 Presa 1×/dia (fora do teto). Gasta na loja comum. ⚠️ **Desde 14/11/2026 (REGISTRO §373) o Bit que veio de Créditos paga TUDO** (Soulsmith, Hexsmith, Feira, ticket do Treino, doação do clã), igual ao ganho: `bitsOrigin.paidLeft` continua sendo ESCRITO (compat/telemetria, todo gasto consome o pago primeiro) mas não gateia mais nada; não reintroduza `earnedBits`. ⚠️ **Desde 16/11/2026 (REGISTRO §456)** os Bits de atividade têm também **teto de 75/dia por categoria** (minijogos · explorar · arena; `BITS_PER_CATEGORY_PER_DAY`, `minigameBits.cat`), além dos 150 gerais; excedente só corta o Bits, nunca a atividade. |
| 😊 Check-in de humor | `utils/mood.ts`: 5 carinhas dentro do relatório diário (que já aparece 1×/dia, então não custa uma abertura a mais do app). **Opcional, e NUNCA alimenta pontuação** — não entra em dia perfeito, HP nem evolução; há teste rodando a virada com e sem humor ruim e exigindo resultado idêntico. Se virasse insumo de score, a pessoa responderia o que rende ponto em vez do que sente. O app **devolve** um resumo dos últimos dias — coletar e não devolver é extração. |
| 🌿 Ritmo de cuidado | `utils/carePattern.ts`: lê o histórico de conclusões (tarefas avulsas em `completedTasks` **+ atividades recorrentes em `activityLog`**, teto de 90 — sem o log, o ritmo ficava cego justamente para o mecanismo principal de hábito) e classifica em Constante / Explosivo / Equilibrado. Entra como **critério de desempate** do galho na evolução manual — os atributos (que vêm da categoria da tarefa) continuam mandando; o ritmo só decide no empate, que antes caía numa ordem fixa sem significado. É a ideia dos *care mistakes* do v-pet de 97: o jeito como você cuidou define quem seu bicho vira, e **nenhum ritmo é melhor que outro** (teste exige que os três puxem galhos distintos). Com pouco histórico a leitura se declara não-confiável e não desempata. |
| 🎪 Rodada do Torneio | `utils/tournamentSeason.ts`: sexta a domingo, toda semana. É **ritual, não tranca** — fora da janela o Torneio segue inteiro disponível. Janela de DIAS, nunca de horas (evento de 3h exclui quem trabalha). Faixas em `utils/tournamentTiers.ts` (Semente→Broto→Guardião→Ancião→Lendário) aparecem **antes** do ranking global: posição absoluta é a leitura associada a comparação tóxica, e a faixa mede o jogador contra ele mesmo — teste garante que acumular pontos nunca rebaixa. ⚠️ **TORNEIO × ARENA (11/10/2026, ditado do dono):** o **Torneio é o RANQUEADO** — o servidor sorteia 3 oponentes dentre os 6 mais próximos da faixa de quem pede (`functions/api/_rankedPick.js`, medida `lifetimePoints`), o jogador NÃO escolhe e nenhum número de ranking sai na resposta. A **Arena livre** (lote `duelo`, `ArenaGame`) é onde o jogador **ESCOLHE** 1 de `ARENA_CHOICES` desafios (4 desde 14/11/2026, §370) de poder parecido (todo inimigo da Arena é relativo ao level — `arenaFoe`); a semente do card é a da run. ⚠️ **Aba Treino / Sparring (10/11/2026, REGISTRO §279):** o Torneio tem 2 abas, Ranqueada e Treino; o Treino é PvP que NÃO ranqueia (nada de `rank:*`, placar, faixa, `lifetimePoints`, cota de partidas), com 5 oponentes por faixa de **Vínculo** (`functions/api/_treino.js`), refresh ilimitado e **1–2 de Honra por vitória, teto 20/dia do jogador**, decidido no servidor. **🎫 Tickets (REGISTRO §280):** 1 ticket grátis por dia do jogador = 20 partidas COM Honra; ticket extra = 30 Bits ganhos = +20 partidas SEM Honra, máx. 3/dia (`TREINO_*` em `_treino.js` e `src/utils/treinoTickets.ts`); contador no servidor (`sparTicket:<id>:<dia>`). |
| 🫂 Guilda: Casa · Missão · Guerra (11/10/2026) | ⚠️ Sobre o `docs/PLANO-GUILDA.md` (Bosque e fios seguem como estão), o ditado do dono de 11/10/2026 acrescentou três coisas, todas com **o servidor decidindo** e **sem vantagem paga**. **🏡 Casa** (`functions/api/_casa.js`, `CasaVisor`): árvore mecânica com cristal central que cresce (Fagulha → Haste → Folhas de latão → Flores → Cristais → Aurora) por **seiva** de três fontes — doação de Bits (10 Bits = 1 ponto; **desde 10/11/2026 UMA doação por dia do jogador, 50 ou 100 Bits, Bits GANHOS ou vindos de Crédito (§373, sem gate por origem), ícone `BitsAmount`**; o servidor devolve `accepted` e o app desconta só isso; **💠 Buffs do clã, §281, substituem a Loja do clã**: o tesouro (Bits doados − gasto) compra, pelo anfitrião, um buff por tipo para o clã inteiro por 7 dias — gauge +5% ≤ teto diário, Feira de verdade 8→12%, drop ×1,10, energia +10% —, preço `BUFF_PRECO` = 90% da doação semanal de um clã cheio = 7560; `functions/api/_buffsCla.js`, espelho `src/utils/guildBuffs.ts`; a seiva vem da mesma doação e nunca encolhe), missão e guerra. Cada membro põe **UM item** de decoração num slot próprio (`guildSlot`); item na casa NÃO vale no cenário pessoal (`utils/guildHouse.ts`, campo `guildDonatedItem`). **A vista NUNCA devolve doação por pessoa** — só o nível, um `perto` binário, os itens e, desde 30/11/2026, o progresso AGREGADO do clã até o próximo estágio (`casa.progresso`, barra no Grove) — porque doar é contribuição por pessoa e a linha vermelha do plano segue valendo para a TELA; a casa **nunca encolhe** (os pontos de quem sai viram `casaLegado`). **🔎 Missão** (a antiga **Feira/circo**, agora lote `feira` do **Hall**, id de prédio `hall.feira`): o jogador MANDA o Solmon, ele some da Home por 30 min (`GameState.guildMission`, `utils/guildMission.ts`, `missionAway` no `CompanionHUD`) e a volta (`guildRaidHit`, 1/dia, o servidor sorteia o valor) soma ao fenômeno da roda **e** rega a casa (`pontosDeMissao`: cresce com o level do Solmon e com a roda ativa); sem rede o pet volta para casa do mesmo jeito e o registro espera. **⚔️ Guerra 4×4** (`functions/api/_guerra.js`, ⚰️ revoga a decisão **D-G4** do plano — "sem confronto guilda × guilda"): você + até 3 aliados contra o esquadrão de outra guilda, **pareada por TAMANHO** (2 com 2, 3 com 3, 4 com 4; 5+ escala 4) por fila no servidor; cada confronto roda o combate v3 (`simulateDuel`) sobre as fichas dos SAVES (`_duelLoad.js`), uma guerra por guilda por dia, resultado só rega a casa (24/12/8 — perder nunca rende zero); os rivais aparecem só como silhueta (nunca estágio, linha nem nome de pessoa de outra guilda). **🎪 Feira: Chefe e Desafio na volta da Missão** (28/10/2026, §179, `docs/PLANO-FEIRA-CHEFE.md`; **entrega DESLIGADA** — `FEIRA_CHEFE_DESDE` em `functions/api/_feira.js`, ou a variável de ambiente de mesmo nome): a Missão não muda; quando o Soulmon VOLTA o clã encontra um **Chefe** (70%, HP compartilhado que nunca regenera, 1 ataque/dia/pessoa re-simulado no servidor, nível ≤ 20, Arauto do Fim a partir do 15, abate → 1 dia de descanso) ou um **Desafio** (30%, só seiva da Casa + 1 Emblema, porta individual que nunca trava a Missão). Cliente: `utils/feira.ts`, wrappers em `community.ts`, `components/guild/FeiraEventoSheet` + item `feiraEvento` na fila (`docs/FILA-DE-MODAIS.md` §2c); crédito UMA vez por recibo (`feiraCredit.ts`); sem campo novo no save; só agregado do clã na sala. |
| 🌑 Sombras do Pesadelo (11/10/2026) | No Pesadelo da Corrida com obstáculos os obstáculos são **sombras de Solmons específicos** (silhueta preta, só os olhos de luz): `utils/nightmareShadows.ts` (12 slots, `SHADOW_ART` vazio até a arte de `docs/ASSETS-A-GERAR.md` §17 entrar; placeholder = sprite da linha pintado de preto, preso à caixa de colisão). **Só visual — colisão, placar e recompensas não mudam.** |
| 🎖️ Emblemas | Moeda do **Torneio** = `emblems` no GameState. Ganha por partida: 3 vitória / 1 derrota (`EMBLEMS_PER_WIN`/`_LOSS`). Compra **só** os itens de `TOURNAMENT_ITEMS`, na aba Torneio da loja — hoje 8, escada 8/12/15/20/25/40/55/70 (≈3 a 23 vitórias): Caixote 📦, Prateleira Simples 🗄️, Estandarte 🎌, Mural de Medalhas 🏅, Estante de Troféus 🏆, Arena dos Campeões (cenário), Pódio 🥇, Arena sob Holofotes (cenário). As quatro vitrines ocupam o espaço `trophy` do palco e **exibem os troféus de season realmente ganhos** (🥇🥈🥉). Dourado, fonte com serifa — não pode ser confundida com as outras. **Tudo na aba é COSMÉTICO (`bg`/`furniture`) e isso é regra**: Emblemas ficam no save do cliente (farmáveis por quem editar o localStorage), o que só é aceitável enquanto não comprarem vantagem — se um dia comprarem, têm que ir pro servidor junto dos Créditos. Há teste travando. |
| 💎 Créditos | Comprados com **DINHEIRO REAL**; vivem no servidor (`ent:<saveId>`), nunca no save do cliente. Gastam em reroll (`REROLL_COST_CREDITS` = 50) e **pacotes de Bits no Cambista** (⚰️ 06/09/2026, D7+D15: a cura instantânea `HEART_COST_CREDITS` = 10 saiu; lápide em `src/utils/monetization.ts`). ⚠️ **Desde 14/11/2026 (REGISTRO §373)**: três pacotes `BITS_PACKS` (`src/utils/currencies.ts`, espelho `functions/api/_bitsPacks.js` + `bitsPacks.parity.test.js`) — 200 Bits/200 Créditos, 500/460 (~8% off), 1.000/800 (~20% off) — com teto de `BITS_PACK_DAILY_CAP` = 1.000 Bits por **dia do JOGADOR** (§386: vira à meia-noite dele; o cliente manda `zone`/`off` de `playerDayTz`, o servidor valida ±1 dia do UTC e prende a âncora em `ent.bitsTz` por 24 h; cliente sem fuso = UTC) **contado no servidor** (`POST /api/entitlements?action=buy-bits {pack, opId, zone?, off?, replayOnly?}`, resposta com `bitsLeftToday`/`bitsResetAt`; opId pendente é reenviado com `replayOnly` ao reabrir e só fecha depois de os Bits entrarem no estado; contador e idempotência dentro do próprio `ent:`; trava D1 `bitslock:` por conta). O cliente só credita os `bits` que o servidor confirmou. ⚰️ A troca livre 1 Crédito = 10 Bits (`CREDIT_TO_BITS`/`BITS_EXCHANGE`, teto de 25% do ganho grátis no cliente) saiu; `spend` com `reason:'exchange-bits'` (cliente em cache) responde 410 `exchange-moved` sem debitar. São a **ÚNICA** moeda que libera gerar o pet próprio (via `accountTier:'paid'`, que só uma compra verificada concede). **Não existe Bits→Créditos** — permitir farmar créditos anularia a exclusividade do dinheiro real. |
| 🔨 Soulsmith: Bits do aprimoramento | **(10/11/2026, REGISTRO §281)** subir uma peça custa, além dos materiais, `upgradeBitsCost(nível atual) = round(20 × 1,25^(nível−1))` Bits (`UPGRADE_BITS_BASE`/`_FACTOR` em `src/utils/forge.ts`; 20, 49 no nível 5, 149 no 10, 364 no 14): ponto único `upgradeRefusal`/`applyUpgrade` em `forgeActions.ts`, recusa suave sem consumir, Bit de Crédito também paga desde §373 (gasto primeiro), preço no botão. |
| ⚔️ Masmorra | ⚠️ **Também desde 11/10/2026 (REGISTRO §36): a descida CONTINUA SOZINHA fora da tela** (campo `dungeonAway` no save, conta pura `utils/dungeonAway.ts`, teto 8 h, o Soulmon fica OCUPADO — evoluir/renascer/missão/duelo/torneio/passeio fecham com o aviso "Retirar da masmorra" — e a Home mostra a plaquinha no lugar do pet), com **avanço rápido 1× e 3×** (o 2× saiu em 14/10/2026; o ícone do MAPA no lugar do X sai direto ao mapa, sem confirmação, sem abandonar — REGISTRO §45), **especial automático** (nota por sorteio com semente na habilidade `media`, sem anel nem esquiva) e HUD "Camada N · luta k de 6" (o 6 é a escada de criaturas, não as camadas). ⚠️ **Desde 11/10/2026 a Masmorra é uma DESCIDA IDLE GASTA ENERGIA DA HOME** (dono `src/utils/dungeonIdle.ts`; REGISTRO §5.6 e §31): auto-luta a cada `DUNGEON_AUTO_FIGHT_MS` (4 s), 6 lutas por andar, **1 andar = 1 energia** (a mesma energia da Home, ⚡), **andares até 999 SEM teto por nível nem Vínculo** (`dungeonLayerCap` saiu em 16/11/2026, §441; a profundidade só escala a dificuldade; o que limita é SÓ a energia: o limite diário de 30 lutas do §441 foi revogado no §451, linha 🚧), HP persistente no save (`dungeonHp {frac, at}`, regen por TIMESTAMP em 4 h, piso de 25% para entrar), recorde `dungeonDepthRecord`, e **Level Up** (`applyLevelUpCelebrated`) enche energia (até o máximo do estágio) e o HP da masmorra. Sem energia a descida termina calma — nunca custa coração. Marcos de profundidade (5/10/25/50/100/250/500/999) pagam fragmentos do Soulsmith UMA vez na vida; o Glitchtama é 1 por descida (no primeiro múltiplo de 5 limpo) e 1 uso/dia. Bits seguem o teto diário (`MINIGAME_BITS_PER_DAY`) e são calculados pela dificuldade efetiva. O botão pago "Go deeper" e a base semanal saíram. O texto abaixo sobre "run = 5 andares" é o desenho ANTERIOR (combate v3, escada de 6 inimigos, bestiário e cenários continuam valendo): onde discordar, vale o código. Uma **run = 5 andares** (`MAX_FLOORS`, que mora em `components/DungeonGame.tsx` — este arquivo o atribuía a `utils/dungeon.ts`, onde ele nunca esteve; achado na auditoria de 09/09/2026); cada andar = escada de **6 inimigos aleatórios** subindo os tiers em ordem (baby-i→baby-ii→rookie→champion→ultimate→mega, via `LADDER_TIERS`; roster = as **9 linhas próprias** de `DUNGEON_LINE_SPRITES` (eram 6 até 15/09/2026) (`utils/sprites.ts`), sorteadas por tier; `getDungeonEnemySprite(tier, petStage)` tira do sorteio a linha que o jogador está usando, pra ninguém encarar um espelho de si mesmo). Dificuldade do andar F = **base + (F−1)** (`buildDungeonWave(level, petStage, rng, playerLevel)`). **Combate v3 (PR4, 06/10/2026): o inimigo é RELATIVO ao level do jogador** (`dungeonFoe` em `utils/dungeon.ts`: o espelho balanceado do level, vida × `DUNGEON_SLOTS[slot].hp` e força × `.power`, e cada andar soma golpes — `DUNGEON_FLOOR_GROWTH`), então a parede é a MESMA para todo level (andar 5 ~35%, andar 6 ~0%); a luta é o núcleo (`utils/combate/`, 1v1 em sequência com HP e energia carregados, `utils/dungeonFight.ts` é a regra de UMA luta, a que a simulação do balanço também joga) e o ofício entra por `jeitoParaPve` (`utils/profissaoMasmorra.ts`). O Pesadelo usa o mesmo caminho, sempre no andar 1. Cada andar tem **cenário retrô** (`utils/dungeonScenes.ts`: Tamagotchi/VHS/Sol Neon/CRT/Glitch + overlay VHS `dungeon-vhs`). HP do jogador carrega entre andares (+25% de cura ao limpar). **Concluir os 5 andares** sobe a base (`setDungeonDifficultyAtLeast(base+1)`); base **persiste e reseta toda SEMANA** (`DUNGEON_DIFFICULTY` = `{week,level}`). **Sem gate de entrada** (⚠️ o limite diário de 10 camadas entrou em 13/10/2026 e SAIU em 25/10/2026 — ver a linha 🚧): perder **não custa coração nenhum** — o que está em jogo é a run (bônus de andar, Glitchtama, placar). O jogo NUNCA cobra da barra que representa o cuidado que o usuário teve consigo mesmo; antes cobrava, e isso trancava fora do conteúdo justamente quem tinha tido uma semana ruim. Se farmar Bits virar problema, a alavanca é custo de ENTRADA em Bits, nunca o retorno do custo em corações. **Bestiário** (`bestiary` no save, chave `linha-tier` de `enemyKey`): as **36** artes possíveis (9 linhas × 4 tiers de arte — baby-i/ii reusam o rookie; eram 24 com 6 linhas até 15/09/2026), na aba Estatísticas, com **silhueta** para o que ainda não apareceu e contagem de COLEÇÃO (nunca percentual, nunca "faltam N"). ⚠️ O campo era gravado no save de TODO jogador desde 06/09/2026 e **lido por ninguém** — a terceira repetição do padrão dos WP4.15/4.16. A seção tem condição PRÓPRIA e **não é aninhada no álbum de formas**: o álbum depende de `soulmonStages`, que o jogador grátis não tem, e ele é justamente quem mais roda masmorra. **Ranking** = melhor placar (`DUNGEON_BEST`). Drop de **coraçãozinho** MUITO raro (`💗`, 5%/inimigo, máx. 2/dia, `DUNGEON_HEART_DROPS`) — **NÃO dropa comida**. Concluir os 5 andares também dá **🌀 Glitchtama** (ao usar: buff de +10% na progressão por 7 dias, **1 por semana**, decisão do dono 16/11/2026; ver ⭐). Cenário de cada andar é sorteado por run (`buildRunScenes`: 5 clássicos CSS (`DUNGEON_SCENES`) + **13** cenas pintadas (`SPIRIT_BG_SCENES` — as 5 grutas originais, **6** novas e as 2 arenas do Torneio; dizia 12/5 até 26/08/2026) ; ⚰️ os 16 bgs da loja (`SHOP_BG_ACCENTS`) SAÍRAM do sorteio em 19/10/2026 (D-79: a masmorra só tem cena VERTICAL; régua `dungeonScenes.verticais.test.ts`), tudo em `utils/dungeonScenes.ts`). O jogador é o `soulCombatant` do level (a tabela `PLAYER_STATS` saiu no PR4). | **Conjuntos do Rift (16/11/2026, REGISTRO §445, `utils/riftSets.ts`):** cada elemento ocupa 2 camadas (20 base → 190 pares → 40 trios → 19 quádruplos, depois dá a volta); estágio dos inimigos pelo nº de elementos (1: Rookie, mini-boss Champion · 2: Champion/Ultimate · 3: Ultimate/Mega · 4: Mega/Mega, gancho do Ultra); mini-boss = 6ª luta da 2ª camada do conjunto (+1 camada de crescimento); substitui, SÓ no Rift/Masmorra idle, os degraus 60/200/500 da §437; soft lock é aceito de propósito. **Agulha de bússola (`tal-pve-04`, 15/11/2026, REGISTRO §393):** +10/grau no TETO diário de Bits da Fenda/Masmorra/Arena (`minigameBitsCap`, `utils/currencies.ts`), não mais +3% no ganho; o campo `rb` do `dungeonAway` virou `rc`.
| 🛒 Loja | Nas lojinhas do Mercado (`components/mercado/MercadoSheets.tsx`: Itens, Decoração e Background; a de Background tem os segmentos Backgrounds / Frames, e cada lojinha tem abas por moeda; o `ShopModal` não existe mais), estética 8-bit. Catálogo em `utils/shop.ts` (preços em 🪙 Bits): **chips** de atributo (360; Chips Maiores +6 a 840; **Chips Redutores** (−6 em UM tipo desde 22/11/2026 (REGISTRO §492; era −3), 360, clamp em 0, chave = emoji do chip comum + `➖`, Mochila desenha o "−"; limite PRÓPRIO de 3 por estágio em `chipsReduceStage`, separado dos que somam: 3 + 3 — dono, 04/11/2026, REGISTRO §219; o **Chip Triplo** 💠 saiu da loja nesse dia, quem o tem segue usando) — D-94..D-97, 19/10/2026, REGISTRO §121: preços +100%, o Chip Prisma 🔷 saiu da loja mas quem o tem na pastinha segue usando, e **no máximo 3 chips que somam por estágio de evolução** somando todos os tipos — `chipsStage` no save, `utils/specialItemUse.ts`, zera ao evoluir/renascer; o 4º é recusado e não é consumido) — NÃO aplicam na hora, vão pra **pastinha de itens** (`foodInventory`, emoji 👊/🎶/🤲 — eram 🦠/💾/💉 até 29/09/2026, migrados no load); ao USAR dão **só pontos de tipo** (Poder/Harmonia/Benevolência: inclinam a evolução; sem efeito direto em combate, ⚰️ o +3 saiu no combate v3 PR6, 06/10/2026; save antigo com +3 fica como está) e **nada mais** (sem energia) · ⚰️ **coraçãozinho** (`💗`, 150) saiu da loja em 06/09/2026 (D7+D15) — só existe em `SPECIAL_ITEMS` (catálogo de USO), vem da masmorra · **decoração** (100–140, 27 à venda em Bits) que ocupa espaços do palco (ver `docs/PALCO-E-DECORACAO.md`) — chão (grama/areia/ladrilho/tábuas/circuito, e note que os dois primeiros são de EXTERIOR: o espaço `rug` tinha um único item e ele era `indoor`, deixando sem chão justamente quem joga em cenário aberto), interiores, exteriores e peças que servem em qualquer cenário · cenários (300–720 em Bits, faixas ×2/×3/×5 de 04/11/2026 — REGISTRO §218; à venda — `utils/backgrounds.ts`; os 8 mais novos são arte PINTADA em vez de gradiente). **Lojinhas do Mercado** (uma por tipo: Itens, Decoração, Background; segmentos tonais só onde a lojinha vende duas coisas, como Backgrounds | Frames; moeda em abas/pílulas: Bits ou Honra). Itens podem ter `unlock` (`utils/shop.ts`): aparecem escurecidos com 🔒 e toque mostra a dica de desbloqueio (`mission`). **Glitchtama NUNCA é vendido** (só na masmorra). **Missões** (`utils/missions.ts`, aba na loja): 6 objetivos permanentes (evoluir a champion/mega via `unlockedEvolutions`, 100 kills/3 runs na masmorra, 1000 no Dino, 30 dias perfeitos TOTAIS) → LIBERAM A COMPRA dos 6 cenários exclusivos `bg-mission-*` (1500 cada desde §218; fora do sorteio da masmorra); contadores lifetime no GameState (`dungeonKills`, `dungeonRunsCompleted`, `dinoBest`, `totalPerfectDays`). Consumíveis especiais em `SPECIAL_ITEMS` (distinguidos no `handleFeed`). Efeitos em `handleShopBuy`. **Missões SEMANAIS** (`utils/weeklyMissions.ts`): 3 sorteadas por semana ISO de um pool de 12, DETERMINÍSTICO por `weekKey` (lista que muda a cada abertura ensina a reabrir o app até cair uma fácil), pagas em **Emblemas**. ⚠️ **Desde 19/10/2026 (D-58, dono) moram no TOPO da aba Honra das lojinhas do Mercado** (Background e Decoração; `MercadoStallSheet` › `weekly`), onde a moeda é gasta — o Torneio é SÓ de lutas (sem loja de Emblemas e sem o botão Train); a lista também segue na aba Semanal do menu de Missões. Dentro de cada prateleira o **"For sale" vem ANTES do "Already yours"** (D-29) e a lojinha de Background tem as abas **Backgrounds | Frames** nessa ordem (D-24); a moldura NÃO se compra no Editar perfil (a de loja trancada leva ao Mercado › Frames, D-16). ⚠️ **Nenhuma premia CONTAGEM DE TAREFAS** (proibição escrita; o pool é de cuidado e presença, há teste varrendo). Contadas por **um ponto único** no `App.tsx` (`contarMissao`), porque `forWeek` tem de virar a semana no MESMO updater que soma. Até 06/09/2026 o módulo tinha **zero consumidores** — e era o único sumidouro dos Emblemas, que sem ele param de comprar qualquer coisa depois de ~82 vitórias. Guard de fiação: `weeklyMissions.fiacao.test.ts` exige gatilho para TODA missão do pool. |
| 🍲 Restaurante, missão do prato e elemento novo (15/11/2026, REGISTRO §396) | O busto e a fala da folha do Restaurante são os do chef DO DIA do jogador (`chefsOn`/`restaurantNpcVoice`); domingo = os dois lado a lado (`AreaSheet › npcArt2`). Semanal `cook-dish` ("Cozinhe um prato", 3 Emblemas, fim do pool) conta em `applyCook`; a Feira não conta. Evoluir desbloqueia o elemento da forma nova (`utils/elementUnlockOnEvolve.ts` → `applyElementsDefeated`, composto libera só o composto) e todo crescimento de `defeatedElements` abre o modal `elementoNovo` (sem brilho; carrossel se vários) na fila central. | **16/11/2026 (§455): cozinhar NÃO serve na hora** — o prato vira `dish:<id>` na pastinha (`utils/dishItems.ts`, kind `dish`), abre o modal `PratoFeito` (molde `PocaoCriada`) e só ao USAR (`applySpecialItem` → `serveDish`) enche a fome e dá o efeito; **a Feira também guarda** (16/11/2026, §465: `applyFeiraDish` põe `dish:<id>` em Files e abre o MESMO `PratoFeito`, variante "Comprado!/Bought!"). **A pasta de itens (antiga Mochila; arquivo `Mochila.tsx` mantido) aparece ao jogador como "Files"/"Arquivos"; comidas, pratos e chips (aba "Comida e chips") são listados como `<nome>.exe` por `ItemsWindow.tsx › getFileName` (só apresentação; ids/chaves de save intactos); os ESPECIAIS (coraçãozinho, Glitchtama, Faísca, poções) NÃO levam `.exe`.**

### Motor de tarefas (docs/PLANO-TAREFAS.md — Fases 1 a 3)

Dois contratos, e eles não se misturam: **hábito = CONSTÂNCIA** (o valor está em
repetir) · **tarefa = EXECUÇÃO** (o valor está em terminar e sair da cabeça).

| Sistema | Regra |
|---|---|
| ⚖️ Meta ponderada | `dailyGoalFor` soma **PESO DE ESFORÇO**, nunca itens: hábito = `HABIT_WEIGHT` (1), tarefa = seu `effort` (1 rápida / 2 média / 3 projeto), **limitado pelo número de subitens** (`effortWithSteps`/`taskEffort` em `types/taskModel.ts`, 11/10/2026 — também retroativo). Tarefas `someday`/`dropped` **não entram**. Enquanto tudo valia 1, a estratégia ótima era cadastrar cinco triviais em vez de encarar a difícil — o defeito documentado do Karma do Todoist. Dono: `types/taskModel.ts` (constantes) + `utils/dailyReset.ts` (`registeredForDay`/`dailyGoalFor`). **NÃO reescreva `Math.min(…, FORM_REQUIREMENTS[…].required)` em lugar nenhum** — há guard (`dailyGoal.contract.test.ts`). |
| 🔁 Recorrência | `Schedule` = `weekdays` (o antigo, ainda padrão de saves velhos) · `timesPerWeek` (perdão embutido: a pessoa escolhe os dias; quem julga é `weeklyProgress`, nunca o calendário) · `everyNDays` com `from: 'schedule' \| 'completion'`. **`from:'completion'` é o `every!` do Todoist e o item mais importante**: contando da CONCLUSÃO é estruturalmente impossível acumular atrasadas — sumir um mês devolve UMA ocorrência, não trinta. `normalizeSchedule` lê `weekDays[]` antigo como `{kind:'weekdays'}`; o campo antigo continua escrito porque widget Android e desktop leem ele direto. |
| 📈 Constância | **"N das últimas 7"** (`CONSTANCY_WINDOW_DAYS`), nunca streak que zera — uma falha custa ~14%, não 100%. Denominador = só os dias em que o hábito ERA DEVIDO (senão um 3x/semana apareceria como 43%). Dia protegido por escudo conta como FEITO. Hábito novo devolve ratio 1 (*progresso dotado*, Nunes & Drèze — ninguém começa em 0%). **Se alguém acrescentar um `streak` que zera, desfez a tese do produto** — há teste travando. Dono: `utils/habitRhythm.ts`. |
| 🌱 Hábito criado hoje | Aparece e conta hoje, mesmo antes da reafirmação do dia (REGISTRO §371): `bornTodayIds` (`src/utils/dayPlan.ts`) o deixa escapar do `hideAll` de `dayPlanView`. Não grave isso dentro do `dayPlan`. |
| 🧱 Teto de hábitos no catálogo | O teto de hábitos de todo dia (`activityCapFor`) também vale para o catálogo (REGISTRO §376): com a cota cheia o catálogo avisa (`catalogHabitCapNotice`) e o botão vira "Limite", nunca fecha calado. |
| 🛡️ Escudos de descanso | 1 a cada `REST_SHIELD_EARN_EVERY_DAYS` (7) dias de boa constância (`GOOD_CONSTANCY_RATIO` = 5/7), teto `REST_SHIELD_MAX` (3). **Consumidos AUTOMATICAMENTE** em `applyMissedDay` — proteção que exige lembrar de ativar antes de falhar não protege ninguém (é o defeito da Pousada do Habitica; o Streak Freeze só funcionou quando veio equipado por padrão). Idempotente por dayKey: a virada pode rodar 2× e não gasta dois escudos. Conclusão tardia NÃO devolve escudo já gasto. |
| 🚫 Never miss twice | A **primeira falha não gera nada visível**. `needsIntervention` só em `MISS_INTERVENTION_AT` (2) faltas seguidas, e aí o pet oferece uma **versão reduzida** ("hoje, só 5 minutos?") — aceitar conta como feito. Modelo do Finch; oposto exato do dano de HP do Habitica. |
| 🌳 Marcos de hábito | A cerimônia **espera o gesto** (`MilestoneCeremony`): botão com saída relacional + a DATA, z-index **300**. Sem timer de fechamento: o que faz a pessoa REGISTRAR o marco é a saída pertencer a ela. **Movimento reduzido reduz o MOVIMENTO, nunca a pausa** (a cerimônia continua esperando o gesto). `HABIT_MILESTONES` = **7 / 21 / 66** dias efetivos (Lally et al. 2010, mediana real 66 — os "21 dias" são de Maxwell Maltz/1960, sobre cirurgia plástica, e não têm a ver com hábito). Tiers seed→sprout→sapling→tree, ícone evolui na lista, e `HABIT_TIER_BONUS` dá **+0/10/20/30%** de rendimento de atributo. Multiplicador **sempre ≥ 1**: esforço antigo vale MAIS, nunca menos. `milestoneReached` existe para a celebração tocar UMA vez (nada de estado de UI no save). |
| 👻 Assombrada | Tarefa ativa vencida OU parada há `HAUNTED_AFTER_DAYS` (7) dias. Esmaece + partícula escura; **o pet OLHA** (`hauntedWatching` → classe `sm-pet-haunted`, WP3.2, 06/09/2026 — até então esta linha prometia o olhar e não havia UMA ocorrência de `haunted` no `CompanionHUD.tsx`; é gesto, sem texto junto, e há teste exigindo que nenhuma palavra de cobrança acompanhe); **concluir dá bônus de alívio** (comemoração maior). É a peça mais Soulmon do plano: a pilha de culpa vira loop de jogo com recompensa, em vez de vermelho de cobrança. `someday`/`dropped` **nunca** assombram. Sem `lastTouchedAt`/`createdAt` a idade é **0** — nunca assombrar em massa o backlog de quem só atualizou o app. |
| 🕒 Adiamentos | Contador visível (Sunsama, "movida 7 vezes"). `POSTPONE_NUDGE_AT` = 3 → o pet oferece **decompor / encolher / deixar pra lá**. `shrink` rebaixa o effort em 1 (piso 1) e **ZERA o contador** (a tarefa mudou; carregar a marca puniria a decisão certa). |
| 💤 Algum dia / 🌙 Deixar pra lá | `TaskStatus` = `open \| someday \| dropped`. **`someday`** é o Someday do Things 3: deliberadamente INERTE — fora da meta, não envelhece, não assombra (permissão formal para não fazer). **`dropped`** é o Won't Do do TickTick: terminal COM volta atrás (`restore`) — não é deletar (perde contexto) nem concluir (é mentira). É essa saída que quebra o ciclo de **falência periódica** (apagar tudo e recomeçar), o padrão de uso dominante do mercado. |
| 🎯 Foco do dia | `MAX_DAILY_FOCUS` = **3**, e o número é a mecânica (Sunsama sem os 20 min). Escolhidos no check-in; as 3 completas = selo do dia. `focusComplete` também olha `completedTasks` (porque `completeTask` remove a tarefa de `tasks`). Sem foco escolhido → `false`: não existe selo por omissão. |
| ⚠️ Carga do dia | `plannedEffort` (ponderado) vs `OVERCOMMIT_EFFORT` (7) → `isOvercommitted`. **É AVISO, NUNCA BLOQUEIO** — não impede marcar foco, não recusa criar tarefa, não reagenda nada. O Motion é odiado por decidir no lugar do usuário. Se alguém quiser barrar uma ação com isso, o certo é mudar o TEXTO, não a permissão. |
| 🧹 Arrumar a pilha | `triageQueue`: tudo atrasado/assombrado, ordenado (vencidas primeiro, mais antiga antes; depois as paradas, da mais parada; desempate por `id` para a fila não trocar de ordem entre renders). UI = fila de cartas com 4 ações grandes (hoje / esta semana / algum dia / deixar pra lá). Terminar rende recompensa: planejar é o que alivia (Masicampo & Baumeister), mais que concluir. |
| 🛏️ Janela de Descanso | O usuário escolhe a PRÓPRIA janela (`DEFAULT_REST_WINDOW` 23:00–07:00, tolerância `REST_WINDOW_GRACE_MIN` = 45 min no INÍCIO). **Premia o COMPORTAMENTO (deitar no horário), nunca o RESULTADO (dormir bem)** — premiar resultado é a definição operacional de como se fabrica ortossonia (3–14% da população; ~23% dos usuários de 18–35 anos relatam estresse com apps de sono). Média móvel de `REST_WINDOW_DAYS` (7); **noite sem registro é NEUTRA**, sai do denominador (mata o exploit de forjar sono do Pokémon Sleep). **Sem score de sono, sem punição, nenhuma função devolve número que diminui** (há teste). Feedback só de MANHÃ; o único push possível é o de DEITAR (`sleepReminderAt`, 30 min antes). `hideMetrics` esconde números e **preserva as recompensas**. **Sem sensor nenhum** — roda igual na PWA e no APK. |
| 🌠 Sonhos | **31** no `DREAM_CATALOG` (dados em `utils/dreamCatalog.data.ts` — 12 common / 10 rare / 9 legendary, conferido em 29/12/2026; dizia "18" até 26/08/2026), o Sleep Style Dex do Soulmon: cada noite na janela rende uma cena colecionável do pet. **Raridade vem da REGULARIDADE, nunca da duração**; piso `common` — pouca regularidade rende menos prêmio, jamais castigo. `rollDream` é determinístico por seed e prefere sonho ainda não coletado. `dexProgress` só cresce: barra de coleção, não de desempenho. |
| ☀️🌆📅 Rituais | **Check-in** (`needsCheckIn`, 1×/dia civil, sem janela de horário — "matinal" é convite, não tranca): hábitos do dia + até 3 focos + humor, com as **pendências de ontem primeiro** (Shutdown do Sunsama invertido: a dívida nunca fica invisível). **Check-ins do dia** (13/10/2026, REGISTRO §40.4, dono `src/utils/checkIns.ts`): manhã/tarde/noite sobre as janelas do ritmo das refeições (§28), UMA recompensa por janela por dia do jogador (fome +30 · 10 Bits · 10 XP de Vínculo), disponível até a próxima janela, sem penalidade nem leitura de desempenho. **Relatório semanal** (domingo, checado por SEMANA e não por dia): constância por hábito, melhor hábito, categoria dominante, `effortDone` (esforço, não contagem), sonhos + `stackingSuggestion` — que devolve **`null` sem dados suficientes**, e esse silêncio é a metade importante (conselho desacreditado não volta a ser acreditado). Tudo DESCRIÇÃO, nunca veredito. |
| 🌱 Fresh start | Toda **segunda ou dia 1** (Dai, Milkman & Riis). **NUNCA apaga progresso**: evolução, `perfectDays`, `habitRhythms`/`totalDone` (os marcos) e `rest.dreams` ficam 100% intactos — `applyFreshStart` sequer toca neles, e há teste travando. Limpa só a COBRANÇA: zera `postponedCount` das ativas. Recomeço não é amnésia, é perdão — e a regra geral vale: perda só sobre item recuperável (moedas, escudos), **nunca** sobre identidade ou progresso acumulado. |

**Nunca**, nesta área: Google Fit (continua proibido: as APIs morrem no fim de 2026; a intenção mais ampla da regra, "nenhum dado de saúde de fora", foi **REVOGADA em parte pelo dono em 20/10/2026**: o **Health Connect** é permitido, SÓ com opt-in explícito, SÓ leitura (`READ_STEPS`), SÓ o total de passos do dia, e passos continuam sem pontuar sozinhos e sem cobrança; REGISTRO §283); punição por sono ruim; score de sono na home;
streak que zera; recompensa por contagem de tarefas.

Estágios/HP máx: rookie/champion/ultimate=3 · mega=4 · ultra=5. (A árvore **nasce direto em rookie** — não existem mais ovo/baby; ver `src/types/progression.ts`. ⚠️ **Exceção única, 30/10/2026 (REGISTRO §204, Onboarding Velado D3–D5): a forma `bb`**, ANTES do rookie, HP **1** (dono, 25/11/2026; era 6), atrás do interruptor `ONBOARDING_VELADO` (desligado por padrão): sem requisito diário, sem gauge, sem perda de coração, sem dreno de fome/cocô, sem folga; evolui para rookie com Vínculo ≥ 2; Torneio, Duelo PvP e Guilda a recusam com motivo. Dono único: `src/utils/bbStage.ts` (espelho mínimo no servidor: `functions/api/_velado.js`, paridade em `velado.parity.test.js`). `bb` **não** entra em `FORM_REQUIREMENTS`: não recrie ovo/baby nem dê escada própria ao BB.) A evolução é **MANUAL** (`MANUAL_EVOLUTION = true`): a virada do dia nunca evolui sozinha, quem dispara é o jogador na cerimônia. `perfectDays` **só acumulam** — dia não-perfeito não tira nada.

> **As três moedas nunca se misturam visualmente.** Bits e Créditos já
> apareceram com o mesmo ícone 💎 e o jogador não tinha como saber que os
> créditos que pagou não compram nada na loja. Modelo e estilos em
> `src/utils/currencies.ts`; há testes travando as fronteiras.


## Arquitetura

- `src/App.tsx` (**meça: `wc -l src/App.tsx`** — o número SAIU deste arquivo em
  09/09/2026, na quinta vez que apodreceu: dizia "~1500", "~4700", "4489",
  "5772" e "5991", e no dia em que a auditoria mediu estava em **6212**. Ele
  importa porque quem lê "1500" acha que o arquivo cabe num contexto e o lê
  inteiro à toa — e é a mesma família de dano da referência `arquivo:linha`:
  envelhece sem nunca ficar vermelho. Um comando que mede não apodrece) —
  orquestra tudo: handlers (feed/pet/shower/sleep),
  efeitos de jogo (dreno de cocô, sono automático, relatório), navegação de páginas.
- `src/contexts/GameStateContext.tsx` — `GameState` + persistência: todo setGameState
  grava no localStorage (`soulmon_state_v1` — era `digiapp_state_v3` até
  07/09/2026) e agenda cloud save (3s debounce).
  **Cuidado**: qualquer efeito que grave estado em timer vira spam de cloud save —
  throttle (ex.: relógio do cocô dormindo só grava a cada ≥5min).
- Cloud save: `src/utils/cloudSave.ts` → `functions/api/save.js`. **O namespace
  KV é resolvido em UM lugar: `functions/api/_kv.js` (`kv(env)`)**, que prefere
  `SOULMON_SAVES` e cai em `DIGIAPP_SAVES`. ⚠️ O `SEPARACAO-DIGIAPP.md` dizia
  que renomear o binding "exigiria alterar todos os arquivos em `functions/api/`
  **e** acertar o Cloudflare no mesmo instante — qualquer descompasso derruba
  save, créditos e compras ao mesmo tempo". O risco era real; a conclusão de que
  não dava para trocar, não. Com o acessor aceitando os dois nomes, a ordem
  entre mergear e clicar no painel deixa de importar e não há janela de queda.
  **Nunca leia `env.*_SAVES` direto** — há teste varrendo `functions/api/`.
  saveId = SHA-256 do e-mail (mesmo e-mail = mesmo save).
  Campos novos sincronizam sozinhos; no load use fallback `?? padrão` SEMPRE.
- `src/hooks/useDailyReset.ts` — só agenda o check da virada (a cada 30s). NÃO reintroduzir
  ticker de 1s (re-renderizava o app inteiro). **A regra em si vive em
  `src/utils/dailyReset.ts` → `computeDailyReset()`, função PURA que o hook chama
  E o teste importa.** Era duplicada no teste (`simulateReset`), que por isso
  passava afirmando uma evolução automática que `MANUAL_EVOLUTION` impede — o
  footgun de "regra copiada" do item 9, dentro do próprio teste. Não recrie a cópia.
- `src/hooks/useCareSystem.ts` — agendamento/polling do cocô (10s).
- `src/components/CompanionHUD.tsx` — área do pet: sprites, gesto de esfregar,
  falas (idle a cada 3min chama `/api/chat` — Groq; TEM guard de `document.hidden`).
- `src/utils/storageKeys.ts` — TODAS as chaves de localStorage passam por aqui.
  ⚠️ **O prefixo é `soulmon-` desde 07/09/2026** (era `digiapp-`, e este arquivo
  dizia que era mantido de propósito "porque renomear faria os usuários atuais
  perderem o progresso local" — não havia usuários atuais). `migrateLegacyStorageKeys`
  roda no `main.tsx` ANTES dos providers, porque o `GameStateProvider` lê o save
  no inicializador do próprio estado: ela **copia** (não move), **nunca
  sobrescreve** a chave nova e passa por `safeStorage`. Existe só pelo save do
  DONO, e pode ser apagada quando ele confirmar que abriu o app depois desta
  versão. O `sw.js` continua varrendo os DOIS prefixos na limpeza de cache —
  tirar o antigo deixaria lixo permanente na origem.
- Áudio — cinco arquivos, cada um com um dono, e a referência é sempre por **símbolo** (endereço
  `arquivo:linha` apodrece mais rápido que o número): `src/utils/sounds.ts` são os **13 sons**
  (`play*` exportados; eram 8 até 11/10/2026)
  sintetizados — ⚠️ **"zero byte de asset" ficou falso em 21/09/2026 (S16)**: três eventos longos
  (`playEvolve`, `playDegenerate`, `playTaskComplete`) preferem um asset de IA em `public/sounds/`
  e caem no procedural se ele não chegou; os cinco curtos seguem procedurais. O manifesto (hash
  S9, bytes S6 — 5 arquivos, `ls -l public/sounds` é a medida) e a carga preguiçosa (só depois do
  primeiro gesto, nunca no bundle inicial) vivem em `src/utils/sonsAssets.ts`; a **trilha** (duas
  camadas em fase, loop de 12 compassos, nasce desligada, liga por gesto no grupo "Som" das
  Configurações — `SettingsPage`, não o `SettingsModal`, que está sem gatilho vivo) em
  `src/utils/trilha.ts` (a trilha continua nascendo DESLIGADA); a **música-tema** "Stone Hall Decay" (S17, nasce ligada mas só
  começa no 1º gesto) em `src/utils/tema.ts`, e `src/utils/musica.ts` é o diretor que alterna tema/trilha por superfície com
  crossfade — ⚠️ **S17 emendada em 11/10/2026**: as duas preferências convivem, nunca soam juntas; régua `src/utils/sonsAssets.contract.test.ts` + `settingsSom.render.test.tsx`.
  O **`AudioContext`-por-chamada não existe mais**, ele
  morreu na Fase 2 do run `som-01`; `src/utils/audioBus.ts` é o **barramento único** (sub-mix por
  categoria, limitador, ducking) e é onde a **R-EX** vive, no despacho de `tocarNa` — um gesto,
  uma fonte, janela `JANELA_DE_COINCIDENCIA_MS`, a perdedora é descartada e **nunca**
  enfileirada; `src/utils/loudness.ts` é a **política, com dono único** — **alvo de loudness
  nunca se escreve à mão** em outro arquivo, há guard que reprova a cópia. ⚠️ A **D11** (som só
  por gesto) vale nos **chamadores**, não no módulo: `sounds.ts` não tem uma única checagem de
  `document.hidden` em código (só a prosa do cabeçalho) — o precedente de teste que prova a D11
  no call-site é `src/components/sintonia-chiado.render.test.tsx`. Leia **`docs/SOM.md`** antes
  de mexer em qualquer som; as decisões canônicas são **S1..S16** no `REGISTRO-DE-DECISOES.md`
  §6.1, e três delas mordem em código: **R-CAT** (categoria vem do EVENTO, nunca do nível medido
  do arquivo), **R-EX** e **R-NOVA** (**toda superfície nova nasce muda** — `ArenaGame.tsx`
  reintroduziu dois sons cortados com 3.974 testes verdes; a régua que faltava hoje é
  `src/utils/cortes.contract.test.ts`).
- IA: `functions/api/chat.js` (Groq `openai/gpt-oss-120b`, reserva Gemma no Workers AI da Cloudflare com teto diário, personalidade via aiSettings; ver `functions/api/_llm.js`).
- Push de EVENTO e TETO (§113, 19/10/2026): notificações **vêm ligadas por padrão**
  (save novo, com a permissão do SO pedida 1×). Além das refeições/lembrete de deitar,
  o app agenda push de **fome** (cruza 60, só com comida na pastinha, copy de convite),
  **energia cheia** (1×/dia), **cocô** (a agenda `poopEventsScheduled`) e **progresso**
  (≤1×/dia, só no fechamento). O planejador `src/utils/petPushEvents.ts` soma TUDO sob
  `PUSH_DAILY_CAP = 4` (dono do teto/prioridade: `functions/api/_pushBudget.js`):
  cocô > fome > energia cheia > lembrete de deitar > refeição > hora fixa >
  progresso. O que o teto corta de refeição/lembrete vai ao worker em `x` na inscrição
  (`{d, k}`), e o worker só obedece no dia `d`. Eventos: alarme local no APK, timer na
  PWA aberta; **PWA fechada não recebe evento** (o worker não lê o save). (A carta de NPC e o
  slot dela saíram em 19/10/2026, REGISTRO §122.)
  Copy de evento = só convite (`hungerInviteCopy`, `energyFullCopy`, `poopPushCopy`,
  `progressCopy` em `_pushCopy.js`), nunca culpa nem medo.
- Push: **dois canais**, mesma KV (`PUSH_SUBSCRIPTIONS`), mesmo cron
  (`workers/push-scheduler.js`, deploy manual via `cd workers && ../node_modules/.bin/wrangler deploy --config ./wrangler.toml` — NÃO é uma Pages Function, não builda sozinho no push do main).
  **Web Push VAPID** (browser/PWA instalado, e também funciona dentro do
  WebView do Capacitor — `PushManager` é suportado): `functions/api/subscribe.js`
  + `public/sw.js` + `workers/webpush.js` (chaves `push:*`). **FCM** (canal
  nativo extra, só no app Android): `functions/api/fcm-subscribe.js` +
  `src/utils/notifications.ts` (`registerForPushNotifications`, via
  `@capacitor/push-notifications`) + `workers/fcm.js` (chaves `fcm:*`,
  autentica com `FIREBASE_SERVICE_ACCOUNT` — secret do wrangler, baixe em
  Firebase Console → Configurações do projeto → Contas de serviço). Exige
  `android/app/google-services.json` (commitado; API key restrita por pacote,
  não é segredo) e canal `soulmon_push` criado em `MainActivity.java` (⚰️ era `digiapp_push` até o rename de 07/09/2026).
  ⚠️ **Os dois canais compartilham a TAG da copy, e é ela que impede a
  duplicata** (06/09/2026): o `AlarmReceiver.kt` notificava por
  `id.hashCode()` e o `workers/fcm.js` por `android.notification.tag` — tag ≠
  id, então o Android tratava as duas como notificações diferentes e o mesmo
  aviso chegava DUAS vezes no mesmo aparelho, às 10h, 16h e 22h. Hoje o
  receiver usa `notify(tag, 0, …)` com a tag vinda do `id` que o cliente passa
  (que É a tag da copy), casando com o padrão do FCM: a segunda a chegar
  substitui a primeira. O dedupe do WP3.4 (`isNativePlatform()` antes do poll
  web) matou a TERCEIRA cópia; esta era a segunda.
  ⚠️ **A copy das 20h mora em `_pushCopy.js`** (`eveningCopy`), não no
  `NotificationManager.tsx`. Ela era inline no componente e por isso sobreviveu
  inteira ao WP3.4 — o teste de paridade compara as horas de `PUSH_HOURS_BRT`
  e não existe hora 20 para comparar. Só o TEXTO veio; a CONDIÇÃO continua no
  cliente, porque o worker não sabe se a meta do dia foi cumprida. **E ela cede
  a vez quando há janela de descanso**: com a janela padrão (23:00) a noite
  mandava três pushes em 2h30 — 20h pedindo execução, 22h "boa noite" e 22h30
  o lembrete de deitar —, e o das 22h afirmava que o pet já tinha dormido meia
  hora ANTES do lembrete. O título das 22h também parou de alegar horário.
  **Histórico:** o FCM já foi implementado e depois revertido uma vez (commit
  `056a6b06`) com a tese de que o Web Push sozinho já é entregue de forma
  confiável mesmo com o app fechado (o WebView delega ao FCM por baixo dos
  panos, de forma transparente). Foi reintroduzido de propósito para o
  lançamento na Play Store — FCM nativo tem tratamento mais confiável contra
  Doze/otimização de bateria em ROMs de fabricante (MIUI, EMUI etc.) do que uma
  subscription de Web Push crua, e dá visibilidade de entrega pelo Firebase
  Console. Web Push continua ativo (cobre PWA/desktop); os dois convivem.
- **Molduras do widget V-Pet (04/11/2026, dono):** UMA por elemento BASE (20), dono `src/utils/widgetFrames.ts`. Posse = união de `GameState.widgetFramesOwned` (liberada na EVOLUÇÃO para um Soulmon daquele elemento, efeito em `App.tsx`) e `ent.frames` no SERVIDOR (compra com dinheiro real, produto permanente `moldura_<elemento>` pelo mesmo `/api/billing?action=verify`; `PRODUCTS[..].grantFrame`; reembolso tira). Escolha em `widgetFrame`; o widget recebe `vpetFrame` (`''` = casco padrão) e o Kotlin procura o drawable `moldura_vpet_<elemento>` — **arquivo ausente = casco padrão**, nunca quebra. Seletor `components/WidgetFramePicker.tsx` (aba Widget da lojinha de Background e linha em Configurações). Cosmético puro. Produtos a criar na Play: `docs/PERGUNTAS-DO-DONO.md` (04/11/2026).
- Widgets Android: `android/.../widget/WidgetRenderer.kt` + layouts. Dados via
  `SoulmonWidgetPlugin` (SharedPreferences; ⚰️ era `DigiWidgetPlugin` até 07/09/2026). Testes: `npx vitest run` cobre lógica de reset.
  ⚠️ **O widget NÃO COBRA, e agora há régua** (`src/plugins/widgetSemCobranca.contract.test.ts`,
  06/09/2026). Ele mantinha `"📋 $completed de $total feitas"`, `"⚠️ Cuide de
  mim!"` e `"N task(s) left, let's go!"` — as três que a spec do dossiê mandou
  **remover**. O caso do placar é o mais instrutivo: ele só aparecia com a razão
  BAIXA, ou seja, **para quem estava perdendo o dia**. É a superfície mais
  exposta do telefone, vista dezenas de vezes sem que ninguém decida abri-la.
  O bridge também gravava `constancy_pct` e `shields`, as duas chaves **vetadas**
  (percentual cru é linha vermelha; escudo exposto vira placar da proteção que só
  funciona sendo silenciosa), além de `bond_level` — e as três eram escritas e
  **nunca lidas**. Hoje vai uma FAIXA (`habit_steady`, chave NOVA — as do bridge
  são congeladas, só se acrescenta) e o plugin **remove** as antigas, porque
  parar de escrever não apaga o que já está no aparelho. Nenhum teste em `node`
  alcança Kotlin: por isso o guard lê o FONTE.
- **Desktop (`desktop/`)**: app Electron separado — desde 27/12/2026 abre por padrão o
  **mapa 3D flutuante** (`desktop/renderer/src/map/`); a faixa transparente com o pet na barra
  de tarefas do Windows virou a **interface clássica**, com alternância. Build próprio
  (`npx vite build -c desktop/vite.config.ts`), `package.json` próprio, NÃO
  entra no bundle do app web. É um **controle remoto** do app: lê e escreve o
  save por `/api/save` (carinho, comida, marcar tarefa, **banho e dormir**) e se
  autentica pela janela do app web (`auth-preload.js`). Criar/editar tarefa e
  todo o resto é só no app.
  ⚠️ Até 26/08/2026 esta linha dizia que **banho e dormir não escreviam no save**.
  Era verdade, e o dano era medível: `applyPoopDrain` tira 1 coração a cada 6h de
  cocô não limpo, e o 🚿 é o único jeito de parar esse relógio — o jogador via o
  pet perder coração apertando o botão que existe para impedir isso. Consertado
  em `86341fcb`.
  As regras de cuidado do overlay **não são mais cópia**: `care.ts` importa
  `careUpdaters`, `careCaps`, `playerDay`, `restWindow` e `poopDrain` de
  `src/utils/`. O que ainda é cópia, e por quê, está no footgun 9. A fronteira de cuidado é `desktop/renderer/src/care.ts`,
  não o `menu.ts`: este toca o DOM no topo e por isso **nenhum teste em `node`
  consegue importá-lo** — foi assim que o teto de carinho ficou por aparelho sem
  ninguém ver. Ver `desktop/README.md` e `docs/PLANO-DESKTOP-STEAM.md`.
- **Motor de tarefas (`docs/PLANO-TAREFAS.md`)** — cinco módulos novos, todos de
  funções **PURAS** (sem React, sem localStorage, `now: Date`/`dayKey` SEMPRE por
  parâmetro) e **um dono por regra**. Quem escreve regra nova encaixa no dono
  certo; regra copiada é regra que diverge em silêncio (footgun 9):
  - `src/types/taskModel.ts` — **dono único dos tipos e de TODAS as constantes**
    (`Schedule`, `Effort`, `TaskStatus`, `HABIT_WEIGHT`, `HABIT_MILESTONES`,
    `CONSTANCY_WINDOW_DAYS`, `REST_SHIELD_*`, `MISS_INTERVENTION_AT`,
    `MAX_DAILY_FOCUS`, `OVERCOMMIT_EFFORT`, `POSTPONE_NUDGE_AT`,
    `HAUNTED_AFTER_DAYS`, `DEFAULT_REST_WINDOW`, `REST_WINDOW_*`) + as
    normalizações que impedem save antigo de quebrar (`normalizeSchedule`,
    `normalizeEffort`, `weekDaysForSchedule`). **Nenhum outro arquivo inventa
    número** — os módulos abaixo e os modais só aplicam.
  - `src/utils/habitRhythm.ts` — **constância**: `HabitRhythm` (histórico podado
    em `HISTORY_CAP` 120; `totalDone` existe para a poda não roubar marco),
    `isDueOn`, `constancy`, `earnShield`, `applyMissedDay` (escudo automático),
    `consecutiveMisses`/`needsIntervention`, `habitTier`/`attributeMultiplier`.
  - `src/utils/taskTriage.ts` — **execução**: `effortOf`/`weightOf`, `isHaunted`,
    `postpone`/`shrink`, `drop`/`restore`/`toSomeday`/`toOpen`, `setFocus`/
    `focusComplete`, `plannedEffort`/`isOvercommitted`, `triageQueue`. Genérico
    em `<T extends TriageTask>`: quem chama passa a `Task` inteira e recebe ela
    de volta, sem perder campo.
  - `src/utils/restWindow.ts` — **Janela de Descanso + Sonhos**: `isWithinWindow`,
    `recordNight`, `restConstancy`, `DREAM_CATALOG`/`dreamRarity`/`rollDream`/
    `dexProgress`, `sleepReminderAt`. **Não lê sensor nenhum** (ver a regra na
    tabela) — a única entrada é o gesto de pôr o pet para dormir que já existe.
  - `src/utils/rituals.ts` — **rituais**: `checkInPlan`/`completeCheckIn`,
    `isFreshStartDay`/`freshStartOffer`/
    `applyFreshStart`. **Não reimplementa** foco nem triagem: chama `setFocus`,
    `triageQueue`, `constancy`.
  - A **meta ponderada** continua sendo de `src/utils/dailyReset.ts`
    (`registeredForDay`/`dailyGoalFor`) — o motor novo só fornece o peso.
- **`src/utils/careRules.ts`**: regras de cuidado (alimentar, carinho, concluir
  tarefa) como funções PURAS, usadas pelo `App.tsx` **e** pelo desktop. Ao mudar
  uma dessas regras, mude AQUI — não dentro do handler do App, senão os dois
  apps divergem.
- **`src/utils/careCaps.ts`**: **onde o estado dos tetos mora** — e SÓ isso. Não
  decide nada de regra (não tem constante de teto, não reimplementa a janela de
  1h; há teste travando). Guarda `careCaps` no GameState, higieniza o que vem da
  nuvem e faz a migração idempotente das chaves antigas
  (`soulmon-food-feed-times`/`soulmon-rub-heal-day`), que são apagadas no load.
  Ver a linha 🧮 da tabela de regras.
- **Dinheiro** (`functions/api/_entitlements.js` + `_billing.js`): o cliente
  nunca decide tier/créditos, e **um comprovante de compra vale para uma conta
  só** (`claimOrder`). As duas regras têm testes; se algum cair, alguém ganha
  benefício sem pagar. Ver `docs/BILLING-SETUP.md`.
  **Assinatura** (D10 + Membership, `docs/ASSINATURA-SPEC.md`; SKUs `soulmon_member_1m`/`3m`/`6m`/`12m`, compra escondida até a tela Membership): a vigência (`ent.sub.until`)
  vem SÓ da Google (`subscriptionsv2`) e **só destrava a vitrine da assinatura** (`bg`/`furniture`, `unlock.kind:'subscription'`,
  fora de `SHOP_ITEMS`); regra de jogo nunca a lê (guard `src/security/subscriptionBoundary.contract.test.ts`, com allowlist).
  Sem trial, sem Créditos, sem cuidado; item resgatado nunca é retirado. RTDN em `functions/api/rtdn.js`.
- **Palco do pet** (`src/utils/petStage.ts` + `docs/PALCO-E-DECORACAO.md`): o box
  do pet é uma COMPOSIÇÃO, não um canto onde jogar ícones. Linha do chão única
  (`GROUND_Y` = 74%, exatamente onde os pés do sprite caem) e 5 espaços de
  tamanho FIXO em px (`rug`/`floor-left`/`trophy`/`floor-right`/`wall`) — a arte
  é desenhada PARA a caixa. Cada cenário declara `setting`
  (indoor/outdoor/**void** = sem decoração) + `slots` + `horizonY` (≤ GROUND_Y);
  cada decoração declara `slot` + `fits`. Espaço vazio é VAZIO (sem contorno,
  sem "+"). Item equipado que não combina com o cenário não é desenhado, mas a
  loja explica em vez de sumir em silêncio. Estado: `equippedDecor`
  (um item por espaço), migrado do antigo `equippedFurniture` no load.
- **Oráculo** (`src/utils/oracle.ts` + `src/utils/soulProfile/` +
  `docs/ORACULO.md`): tem DUAS metades. A **leitura** (soulProfile/) transforma
  quem a pessoa é em 4 eixos — elemento/papel/alinhamento/reino; a **criação**
  (oracle.ts) transforma esses eixos na criatura — arquétipo, família, fusão,
  as 11 formas, prompts de sprite. Só a leitura foi trocada: hoje ela é 20
  itens psicométricos (Big Five + Honestidade-Humildade + eixos junguianos),
  mapa astral REAL (efemérides, casas Placidus, fuso IANA com horário de verão
  histórico) e numerologia completa, no lugar do signo por faixa de datas, do
  ascendente chutado de 2 em 2 horas e das 6 perguntas do quiz antigo.
  **O ritual continua sendo as 6 perguntas** (`ORACLE_QUESTIONS`); os 20 itens
  são uma bifurcação oferecida depois delas e **antes do reveal**, declarada na
  tela como decisão SEM VOLTA (não existe caminho para responder o teste
  depois). As 6 respostas entram na leitura nos DOIS caminhos — para quem não
  faz o teste longo elas são o único sinal de personalidade que existe. O
  jogador vê só nome e descrição: pontuação de eixo e prompt de sprite vivem na
  `OraclePage`, que é ferramenta de criação e não tem entrada na navegação.
  `OracleInput.soulProfile` é opcional: sem ele o caminho legado roda inteiro,
  que é o que mantém o reroll de quem jogou antes da troca. O motor é **pesado**
  (astronomy-engine) e só entra por import DINÂMICO — o `oracle.ts` importa dele
  só tipos, e é isso que o mantém fora do bundle inicial. Os coeficientes de
  `soulProfile/axes.ts` foram calibrados por simulação para que nenhum
  elemento/papel/reino tenha vantagem estrutural: **mexer num deles sem refazer
  a simulação reabre o buraco que ele fechou**. A leitura também alimenta o
  PIPELINE COMPLETO (`soulProfile/pipeline.ts`): ficha do class-system nos 5
  estágios + companheiro capturável + criatura-inspiração do bestiário → só
  então a criatura é gerada. Dados dos outros repos entram por SNAPSHOT com
  procedência (`npm run sync:oracle-data`, clones irmãos) — nunca cópia à mão.
  Cobertura travada por simulação: 17/17 elementos, 65/65 talentos, 11/11
  profissões, 32/32 criaturas do class-system, pool inteiro do bestiário. O
  ⚠️ **O nome da criatura-inspiração PASSOU a entrar no prompt em 27/09/2026
  (D-B1, decisão do dono).** Esta linha dizia "NUNCA entra em prompt", e era
  verdade até então — `pipeline.ts` cortava o nome e havia teste travando a
  ausência dele nos 11 prompts. O dono decidiu o contrário **sabendo do risco
  de direito autoral**, com o desenho que o app já usa para as referências de
  gênero: o nome entra **só em `imagePrompt`** (1ª tentativa) e o
  `imagePromptFallback` segue limpo, então uma recusa do provedor
  (`isRefusal`, em `functions/api/generate-sprite.js`) degrada para a variante
  sem nome em vez de falhar. **Quem decide o limite é o provedor, não uma
  lista nossa.** Duas coisas NÃO mudaram e não podem cair junto: a cláusula
  `Do not copy any existing franchise character` continua nas duas variantes,
  e o nome continua **fora do que o jogador lê** — nome, bio e descrição por
  forma seguem sem ele; o jogador vê só a linha de essência no reveal. A régua
  viva é `pipeline.test.ts` (o caso mudou de nome junto com a regra).
- **Desbloqueio no meio do jogo** (`src/components/UnlockAccountModal.tsx`): a
  compra também existe DENTRO do app, não só na tela inicial (que o usuário vê
  uma vez). `UnlockNudge` nunca abre sozinho e mora em
  **oito** pontos (14/11/2026) — `grep -rn "<UnlockNudge" src | grep -v '\.test\.' | wc -l`
  é a medida, não este parágrafo: `App.tsx` (×3, página de Evolução: demo com
  personagem de demonstração, conta grátis `'evolve-free'` e conta grátis diante do
  Renascimento),
  `CreateModal` e `CatalogBrowserModal` (limite de criação do modo grátis, motivo
  `'task-limit'`; o do catálogo desde §385), `DailyReportModal`, `GuildSheet` e
  `MercadoSheets` (as duas últimas, motivo `'shop'`). O `EditModal` só edita. Largura do
  convite: **280** (`maxWidth` no `UnlockNudge.tsx`).
  Depois da compra confirmada pelo
  servidor, `SoulmonOnboarding mode='upgrade'` roda o MESMO ritual do oráculo
  (sem intro/cadastro) e `handleUpgradeRevealed` troca **só a criatura**:
  estágio, atividades, Bits e histórico continuam. Se o usuário sair do ritual
  pela metade, a página de Evolução mostra o convite na variante `reveal`.

## Arte e nomes: nada de terceiro entra no bundle

O app já embarcou 74 sprites da Bandai (25 `*_dmc.png` + 49 `figma:asset/*` das
linhas Tapirmon/Veemon/Salamon) e vendia formas de evolução com nome de
personagem registrado. **Saiu tudo** — ver `docs/Attributions.md`. As regras que
ficam valendo:

- **Assets-fonte fora do repo:** `E:\Soulmon-assets\{higgsfield-banco,out,entrada-dono}` foram MOVIDOS em 24/11/2026 para `D:\Soulmon-assets-mov\<nome>\` (ver `docs/INVENTARIO-ASSETS.md`).
- **Toda arte vem de `src/assets/soulmon/`.** `getSpriteForStage` responde
  sempre com arte nossa; save antigo com id de espécie legada cai em
  `legacySpriteForStage`, que escolhe uma das nossas linhas por hash do id
  (determinístico: o mesmo save renderiza sempre a mesma criatura).
- ⚠️ **`LEGACY_FORM_TIERS` NÃO EXISTE MAIS** (07/09/2026). Eram 57 ids de
  espécie da Bandai no bundle de produção, e a única justificativa era compat
  de save — para jogadores que nunca existiram. Um id fora do esquema da árvore
  cai em `'rookie'` e o sprite cai em `fallbackSpriteForStage`, que responde com
  arte NOSSA por hash. **Não recrie a tabela.**
- ⚠️ **O APK também embarcava a arte, e o `Attributions.md` dizia que não.**
  `android/res/drawable` tinha **40 sprites** da Bandai, e `resolveSprite` caía
  em `triceramon_dot` **para todo usuário, sempre** — nenhum drawable casava com
  os estágios reais (`rookie`, `champion-power`…). Os 11 estágios ganharam a
  arte de `src/assets/soulmon/`; desde 20/10/2026 (§138) o widget usa os 5 INICIAIS
  (`sprite_starter_*`, `pet_line` = inicial do jogador; sem linha, hash do estágio).
- ⚠️ **O pool do bestiário tinha 242 criaturas de franquia protegida** com a
  descrição oficial copiada (Pokémon, D&D, Warcraft, Digimon, Ragnarok, FF,
  Warhammer, LotR), num JSON de 947 KB que entra no bundle. O filtro de origem
  está em `scripts/sync-oracle-data.mjs` — na FONTE, senão volta no próximo
  sync. Só ficam procedural, fauna/flora real e mitologia.
- **A régua é EXECUTÁVEL, e olha o BUNDLE**: `sprites.dungeonRoster.test.ts`
  varre `dist/assets/*.js` e `android/res/drawable`; `pipeline.test.ts` varre o
  pool. O fonte não é varrido de propósito — comentário some no build, e os
  comentários-lápide citam os nomes para registrar o que não pode voltar.
- **Prompt do gerador tem DUAS variantes** (`utils/oracle.ts`, `composeSpritePrompts`):
  `imagePrompt` **cita** as referências de gênero (Digimon/Pokémon/Palworld/…)
  porque o resultado sai visivelmente melhor, e `imagePromptFallback` é o mesmo
  pedido sem citar ninguém. **Toda criação começa pela variante com referências**;
  se o provedor recusar por política de conteúdo, `functions/api/generate-sprite.js`
  refaz sozinho com o fallback (`isRefusal` decide; erro que não é recusa não
  refaz, pra não dobrar custo à toa). As duas variantes mantêm
  "Do not copy any existing franchise character" — citar inspiração não é licença
  pra devolver personagem registrado, e o sprite vai pro app de um usuário real.
  Há teste travando os dois lados (referências presentes na 1ª, ausentes no fallback).
- **Rookie/champion/ultimate/mega ficam**: vocabulário genérico do gênero.
- **Nenhum nome de criatura leva sufixo fixo tipo "-mon"** (`rookieName` etc.
  em `oracle.ts`). Prefixo de linha + sufixo mecânico é o que soletrava nomes
  reais de outra franquia (`War` + `_mon` = WarGreymon; `Omni` + `_mon` =
  Omnimon, a própria fusão dos 3 Megas — exatamente o conceito do Ultra
  aqui). Prefixos sozinhos (War/Chaos/Omega…) são genéricos e ficam; o que
  NÃO pode voltar é o sufixo fixo somado a eles.
  ⚠️ **A regra vale para os nomes CURADOS também, e até 08/09/2026 não valia
  na prática**: os três personagens prontos se chamavam Pyrakamon, Akashaoimon
  e Nimbratamon, e este arquivo os proibia sem nunca ter sido aplicado a eles.
  A sessão de QA achou a contradição e o dono decidiu pela regra — hoje são
  **Pyraka, Akashai e Nimbrata** — e desde 15/09/2026 (`c11dc49d`, D1 da
  squad-arte) eram seis, e desde 07/10/2026 são **cinco** (os iniciais do modo demo,
  nomes em `STARTER_NAMES`); `PREMADE_CHARACTERS` em `utils/monetization.ts` é a
  medida. O `id` da linha (`kaelen`, `orrin`,
  `thalindra`) NÃO mudou: é ele que resolve o sprite, vai para o save
  (`demoCharacterId`) e nomeia os arquivos de arte.
  **O dono do nome é `DUNGEON_LINE_NAMES` (`utils/sprites.ts`), e só ele** —
  os três estavam escritos à mão em TRÊS arquivos (ali, no `PREMADE_CHARACTERS`
  e no `petName` dos NPCs da Biblioteca), então renomear num lugar deixaria o
  inimigo da masmorra e o NPC chamando a mesma criatura por outro nome, em
  silêncio. A régua viva é `src/utils/sprites.dungeonRoster.test.ts`, que
  reprova o sufixo E a volta da string duplicada — não este parágrafo.
- ⚠️ **`digimonName` NÃO EXISTE MAIS** (07/09/2026). Em 07/09/2026, quando ainda
  não havia usuários, este item dizia que ele e
  as chaves `digiapp_*` ficavam "porque renomear quebraria o widget/save de quem
  já joga", e que o servidor aceitava DOIS nomes de campo "por causa dos APKs já
  instalados". Naquela data não havia APK instalado nem save de terceiro (⚰️ vencido em 20/10/2026: agora há teste fechado na Play; qualquer rename futuro exige migração de leitura, ver Compatibilidade acima). Hoje o campo é
  `petName` em todo lugar — cliente, bridge (`pet_name` no Kotlin), chat e push
  —, e o servidor conhece **um** nome: campo com dois nomes é campo que diverge,
  e o segundo é sempre o que alguém esquece de atualizar.
- ⚠️ **O manifesto Android anunciava os widgets como "DigiApp"** —
  `android:label`, que é o texto que a pessoa lê na LISTA DE WIDGETS do
  celular. Cinco rótulos, todos visíveis ao usuário, todos com o nome do outro
  app. Junto foram as classes (`SoulmonWidget*Provider`), os layouts
  (`widget_soulmon*`), o canal de push (`soulmon_push`) e o de alarme
  (`soulmon_alarms`). Os plugins do Capacitor viraram `SoulmonWidget` /
  `SoulmonAlarm` — o nome é string casada nos dois lados, então mudou nos dois
  no mesmo commit.

## UI: regras visuais do dono (não regredir)

- **Ícone de estágio SEMPRE colorido** (15/11/2026, REGISTRO §394): cor do caminho (`CAMINHO_COR`) ou, sem caminho, o creme `CAMINHO_SEM_COR`, dono único em `types/attributes.ts`; só `EstagioIcone` renderiza o PNG de estágio (guard `EstagioIcone.guard.test.ts`). O ícone de tipo (elemento) tem cor própria e NUNCA recebe a de caminho.
- **Ícone NUNCA dentro de box** — vale no app inteiro (18/ago/2026). Nada de
  moldura, placa, chanfro ou fundo em volta de um ícone: o ícone aparece
  GRANDE e pelado (nav inferior **32px**, ações do pet 24px, chat 32px —
  números da escala viva `src/styles/tokens.md` §6.1, travada por
  `iconScale.contract.test.ts`; dizia 36/42/30 até 16/09/2026 e o código
  vence, decisão P3 do canvas Sistema). Seleção
  na nav = sublinhado ciano (uma barra não é uma caixa), nunca a placa
  preenchida antiga. Peças com moldura continuam existindo para PAINÉIS e
  BOTÕES DE TEXTO — a regra é sobre ícones.
- **A área do pet não rola para fora da tela** — `.sm-pet-sticky` (rodada 4);
  o scroll acontece só na lista de atividades abaixo dela.
- **DUAS FILAS, e nada monta fora delas** (`src/components/filaDeAvisos.contract.test.ts`).
  Os **intersticiais** (`const interstitial` no `App.tsx`) montam UM por vez,
  em ordem declarada; o **slot de avisos da Home** renderiza só o PRIMEIRO e
  colapsa o resto em "+N" (ordem: primeiro dia → HP → semanal → triagem →
  priming → recomeço — o semanal vem antes da triagem porque é raro e a
  triagem aparece todo dia). ⚠️ A auditoria de 06/09/2026 achou quatro
  superfícies FORA das filas, e é ali que empilhava: o
  `ProtectProgressModal` montava em z-120 sob os intersticiais (z-200) com um
  `setTimeout(15s)` no lugar de um gate — contra um check-in de ~20s por
  design; a cerimônia de marco vivia em **z-60**, sob o check-in (hoje 300);
  evoluir abria a cerimônia (z-500) **e** o `EvolveTaskModal` por baixo, que
  reaparecia cobrando "crie mais atividades" quando ela fechava; e
  `FirstDayCard` + priming de push eram dois `&&` soltos logo acima do
  comentário que manda entrar na fila. **Superfície nova entra numa das duas,
  com posição declarada.**

## Idioma: inglês é a base, PT-BR é localização

⚠️ **Decisão do dono (30/09/2026): inglês é a língua PRINCIPAL do produto inteiro
— UI, nomes (inclusive de personagens), push, servidor, páginas legais, manifesto,
Android — e o produto é pensado para público GLOBAL. PT-BR é localização,
segunda.** Tudo novo nasce primeiro em inglês, natural para quem lê inglês (não
calco do português), e o par PT-BR vem depois. Onde se escreve um par, o inglês
vai primeiro; o padrão/fallback é sempre `en-US`. Nome próprio (criatura, NPC,
item) tem que funcionar para quem fala inglês; o par PT só existe quando há razão.
O texto do produto é o das duas línguas; **este guia e os docs internos seguem em
PT-BR** por serem do time.

Todo texto de UI nasce **em inglês**; o par PT-BR vem junto pelo padrão
`language === 'pt-BR' ? … : …`. O que **não** pode acontecer é string só em
português — já aconteceu em `aria-label`s de checkbox/editar e no título do push
das 22h, que chegava em PT para quem tinha escolhido inglês. `resolveLanguage`
(`utils/i18n.ts`) é o ponto único: PT só quando o aparelho é PT.

## Footguns (aprendidos a dor — não repita)

1. **`src/index.css` é o ÚNICO CSS empacotado** (Tailwind v4 pré-compilado; NÃO há
   plugin do Tailwind no Vite). Keyframes/estilos novos vão NELE (no fim).
   Não existe geração de classes: **classe utilitária que não está no index.css
   não aplica nada** (foi o bug do `bottom-2`). Para posicionamento/layout crítico,
   prefira `style={{}}` inline.
2. **RemoteViews (widgets Android)** só suporta: ImageView, TextView, ProgressBar,
   Linear/Relative/FrameLayout, ViewFlipper. `<View>` quebra o widget ("não foi
   possível carregar"). `setImageViewResource` é confiável; `setInt(…background…)` não.
   Desde 20/09/2026 (`6affd501`, canvas Fora do app) o sprite do widget vai por
   `setImageViewBitmap` (`spriteBitmap` decodifica de `drawable-nodpi/` com
   `inScaled=false` e reescala uma vez para `dp × density`, dentro do teto do
   RemoteViews); `setImageViewResource` ficou como fallback.
3. **Build Android**: JDK 21 no CI, Kotlin jvmTarget **17**, compileOptions do app
   re-pinados para 17 DEPOIS do `apply from: 'capacitor.build.gradle'`.
4. Vários PNGs antigos em git são **0 bytes** (ex.: `partner_area.png` original era
   quebrado — o fundo do widget era o vetor `pet_grid.xml`, ⚰️ apagado em
   `6affd501`; hoje é `widget_bg.xml` (`<shape>`, `#071413` + borda de cobre,
   raio do sistema em `drawable-v31/`).
5. `handleX = useCallback` com deps certas — CompanionHUD é `memo()`; lambda inline
   nas props dele anula o memo.
6. Side effects NUNCA dentro de updater do setGameState (StrictMode invoca 2×).
7. O sandbox de dev **não acessa** a URL de produção (proxy 403) — teste local
   com `npx vite preview` + Playwright (`/opt/pw-browsers/chromium`, import
   `/opt/node22/lib/node_modules/playwright/index.js`, com interop CJS:
   `import pkg from …; const { chromium } = pkg;`). Dois detalhes que custam
   tempo: (a) `vite.config.ts` tem `open: true`, e sem navegador o preview
   **morre** com `spawn xdg-open ENOENT` — ponha um `xdg-open` falso no PATH;
   (b) semeie o `localStorage` com `page.addInitScript` e **não** com
   `page.evaluate` + `reload`: o app já rodou na primeira carga e sobrescreve
   o que você acabou de gravar (foi assim que um teste "passou" lendo um
   estado que não era o semeado).
8. Sprites: importados via alias `figma:asset/<hash>.png` (mapa no `vite.config.ts`)
   → arquivos reais em `src/assets/`. `assetsInlineLimit: 0` (nunca inline base64).
9. **Regra copiada = regra que diverge em silêncio.** Estado em 26/08/2026, na
   consolidação final do dia — **o que ainda é cópia mudou QUATRO vezes hoje**
   (dizia "três" e ficou desatualizado no mesmo dia), **então leia a data**:
   - **Sobrou a derivação do `saveId`, e ela tem TRÊS implementações**, em três
     árvores com três ciclos de deploy: `emailToSaveId` em
     `src/utils/cloudSave.ts` (app), em `desktop/renderer/src/cloudSync.ts`
     (overlay) e a do servidor em `functions/api/_auth.js`. Regra:
     `SHA-256("soulmon:" + e-mail normalizado)`, corte em 32 hex. Divergir não
     dá erro nenhum — o overlay lê um save inexistente e mostra um bicho
     genérico, e a do servidor devolve **403 para todo usuário autenticado**.
     Já aconteceu: o código do desktop veio do DigiApp com o salt `digiapp:`.
     Encontro travado, e **comportamental**, em
     `functions/api/saveId.parity.test.js` (as três) e
     `desktop/renderer/src/cloudSync.test.ts` (duas).
   - ⚠️ **As tabelas de HP/energia NÃO são mais cópia** (`d56bba7a`). Este item
     citava `MAX_HP_BY_LEVEL` / `ENERGY_BY_LEVEL` / uma `stageLevel` própria em
     `cloudSync.ts`; as três foram apagadas e hoje o arquivo **importa**
     `MAX_HP_BY_FORM`/`getStageLevel`/`getMaxEnergyForStage` de
     `src/types/progression.ts`. A justificativa escrita da cópia ("importar
     `types/progression` arrasta o roster legado da masmorra") era **falsa** —
     aquele arquivo não importa nada. E a cópia custou comportamento: a
     `stageLevel` do desktop lia só o prefixo do id e não caía em
     `LEGACY_FORM_TIERS`, então um save antigo em `gaioumon` (mega) era
     **rebaixado a rookie** no overlay — 3 corações em vez de 4 — e o
     `maxHealthPoints` errado **voltava para o SAVE** em `normalizeForRules`,
     fazendo `applyRub` cortar a cura do mega no teto de um rookie. Não
     reintroduza a tabela.
   - **As regras de CUIDADO deixaram de ser cópia** (`f6fb5f30`): o desktop
     importa `careRules`/`careUpdaters`/`careCaps`/`playerDay`/`restWindow`/
     `poopDrain` do app pelo adaptador `desktop/renderer/src/care.ts`, que não
     decide nada. O motivo é o custo medido: o desktop estava atrasado em
     **SEIS** consertos da família de cuidado (D-33, X-4, X-5, X-6, dia do
     jogador em fuso fixo, janela de comida vinda do `prev`) — cópia de regra
     não diverge um pouco, diverge em tudo.
   - **A energia da comida também saiu** (`f6716ec5`): `menu.ts` recalculava
     `Math.min(maxEnergy, energy + 1)` **depois** de `feedFood` já ter aplicado
     o teto. E a cópia não era redundância inofensiva — ela mantinha
     **invisível** um `as unknown as` que rodava sobre `undefined`
     (`DesktopState` não tem `evolutionStage`, `energyPoints`, `powerPoints`
     nem `totalXP`), devolvendo energia errada e atributos `NaN`. O `menu.ts`
     jogava tudo fora e recalculava a energia à mão, então nada aparecia.
     **Cópia pode estar encobrindo defeito, não só duplicando.**
   - 🆕 **A 4ª mudança do dia é a que quase virou cópia e não virou** (`6dde6750`
     / `94d45e62`): a allowlist de **esquema** da URL de sprite. Ela tinha dois
     candidatos a dono — o acervo (`isSafeSpriteUrl` em
     `src/utils/spriteLibrary.ts`) e o pixelizador (`pixelizeDataUrl` em
     `src/utils/spriteGen.ts`, que passa a URL para um `<img>`) —, e os dois
     componentes que liam do diretório público precisavam da mesma resposta.
     **Escreveu-se UMA função e ela é importada nos quatro pontos.** Dois
     dicionários de esquema divergiriam exatamente onde dói: um fecharia
     `javascript:` e o outro não, e nada ficaria vermelho. O que a guarda fecha:
     `javascript:` (inclusive `JaVaScRiPt:` e com TAB/LF no meio), `data:`
     não-imagem, `http:`, `file:`, `blob:` e `//host` (relativo a esquema, que
     herda `https` e vaza igual). ⚠️ **O que ela NÃO fecha** é o beacon
     `https://atacante.example/x.png` — para isso é preciso fixar o **HOST** do
     provedor, e o host do CDN do Higgsfield não está confirmado (é pendência do
     dono). Guarda reutilizável, não um `if` inline: `isSafeSpriteUrl` responde
     `false` para não-string também.
   - **O nível do Vínculo NUNCA vai para o save** (`src/utils/bond.ts`) — é
     sempre `bondLevelFor(totalXP)`, derivado na leitura. Guardar `bondLevel`
     persistido seria este footgun na sua forma mais cara: duas fontes para o
     mesmo número, uma delas gravada no aparelho de quem já joga. O gate de PvP
     (`BOND_PVP_MIN_LEVEL` = 1, vem de `GATES.pvp.minBond`; o 5 é só da Ranqueada, `BOND_RANKED_MIN_LEVEL`) usa a MESMA derivação nos dois lados — cliente
     (`meetsPvpBond`, `src/utils/bond.ts`) e servidor (`community.js`, ação `profile`) — e é o servidor que
     decide, porque o cliente é editável.
   - **Combate v3 (06/10/2026, run `combate-v3-01`; REGISTRO §24.6, manual 02 §55-B):**
     o Vínculo é também o level do usuário (1 ponto de talento por Vínculo,
     portões em `src/utils/gates.ts`) — ⚰️ "recompensa do Vínculo só cosmética"
     e "escada de gates é grind" foram REVOGADAS; o catálogo `BOND_REWARDS` segue
     cosmético e nenhum caminho pago alcança talento, ponto ou portão.
     **Footguns do combate:** (a) o golpe é NORMALIZADO (`HIT_UNIT_H0` = 10): não
     reintroduza dano cru por level nem σ 15%; (b) há **UM teto de 5%**
     (`COMBAT_BONUS_CAP`, `combate/bonus.ts`) na SOMA dos canais ATK/DEF/SPD de
     TODAS as fontes (talento, equipamento): fonte nova entra pelo
     `combinedAttrBonus`, nunca por multiplicador próprio; desde §373 (14/11/2026)
     Bits vindos de Créditos podem pagar equipamento/HEX, e é ESTE teto que limita
     a vantagem paga — não o afrouxe; (c) o motor tem espelho no servidor —
     `functions/api/_combate.js`, `_gates.js`, `_talents.js` e `_equipment.js`,
     cada um com `*.parity.test.js` (os ramos `tar-*` e `sor-*` da árvore de 48 pontos, REGISTRO §TALENTOS-48, nunca dão % de combate): mudou constante ou fórmula de um lado, mude
     os dois; (d) equipamento SEM sorteio — nada de `Math.random`/odds/pity
     (um teste lê a fonte); ⚰️ "só Bits GANHOS" saiu em §373 (o Bit de Crédito paga;
     `bitsOrigin.paidLeft` segue escrito, não gateia); (e) torcida só na Arena
     (`CHEER.energyPerDischarge` = 9) e no Duelo (`pvpEnergyPerDischarge` = 2,5);
     Masmorra e Pesadelo NÃO têm; a Masmorra lê o equipamento por atributo (`useDungeonBonus`, DEF e SPD valem), Arena e Pesadelo só pela soma; (f) o sorteio do inimigo da Arena é
     estratificado por elemento (`pickEnemyCreature`): não volte ao uniforme sobre
     o pool, que desequilibra o anel com o corpus de 7.386 criaturas; hoje a Arena
     sorteia as 20 criaturas novas por elemento da run (`buildArenaRound`) e o nº de
     elementos do Ultimate sai da tabela `ARENA_COMPONENT_WEIGHTS`
     (`utils/arenaComponentes.ts`, §403/§553): ajuste os pesos lá, não no `buildArenaRound`;
     FASE (§553) = vitórias do mês + 1, SEM TETO; a forma segue o estágio do
     jogador (`arenaLadderStage`, nunca acima dele) e cada Fase endurece uma
     rodada (`arenaRoundStrength`); os gates de equilíbrio medem na régua do
     chefe antigo (`CHEFE_DO_JOGO` em `arena.v3.test.ts`); (g) o bônus de
     vencer a Arena é o ÚLTIMO adversário dropar 2× a essência (§384,
     `utils/arenaUltimoAdversario.ts`, o MESMO vetor vai ao updater e ao "Ganhou");
     ⚰️ "+1 Presa 1×/dia" (§372) saiu — não reintroduza contador diário próprio.
   - Os testes de paridade que sobraram: `cloudSync.test.ts`,
     `sprites.parity.test.ts`, `care.parity.test.ts`,
     `care.feed.parity.test.ts`, `care.banhoSono.parity.test.ts`. Se copiar
     alguma regra pra lá, adicione o teste de paridade junto — mas prefira
     **importar**, que é o precedente que passou a valer.
10. **Dois sistemas de tema no mesmo CSS.** O app real alterna
    `[data-theme="light"|"dark"]` no `<html>` e define `--sm-*` para os dois. O
    `index.css` TAMBÉM carrega o scaffold shadcn importado do Figma
    (`--background`/`--foreground`/`.dark`), que só muda de valor sob a classe
    `.dark` — nunca aplicada por este app. Texto sem `color` próprio herda
    `body { color: var(--foreground) }`, que fica PRESO no valor claro
    (`oklch(.145 0 0)`, quase preto) mesmo com `[data-theme="dark"]` ativo —
    achado assim na página do Pet (nome/descrição/skill quase pretos sobre
    card verde-escuro). `body` foi trocado para `--sm-bg`/`--sm-ink` (que
    respondem ao tema de verdade); NÃO reintroduza `var(--foreground)` /
    `var(--background)` em texto novo — são só para os componentes de
    `components/ui/` que os usam explicitamente via `.text-foreground` /
    `.bg-background`. Para checar contraste de verdade, não confie só no
    screenshot pequeno (o cinza quase-preto sobre fundo bem escuro ainda
    "parece" legível): amostre o PIXEL renderizado (ex.: `PIL`/`Pillow` lendo
    o PNG do Playwright) ou leia `getComputedStyle(el).color` — ambos batem.

## Convenções

- Commits em PT-BR, `tipo(escopo): resumo` (feat/fix/refactor/style/chore).
- Textos de UI sempre PT-BR + EN. Falas do pet: curtas, fofas, sem emoji nas
  frases faladas (o `speak()` remove emojis; `speakRaw()` preserva).
- Ao mudar regra de jogo: atualizar `GuideModal.tsx` (guia, PT/EN — os números
  saem das CONSTANTES, não de texto à mão) E `HelpModal.tsx` (glossário PT/EN)
  E os testes em `src/hooks/useDailyReset.test.ts`.
- Verificação visual: screenshot via Playwright antes de declarar UI pronta.
