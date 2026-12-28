# Arquitetura

> **Dono:** doc-redator-arquitetura · **Data:** 09/12/2026 (lote 4, delta `34c8a1b0..8922e34a`: §1.1/§1.3 `1.4.0-ea2` (`versionCode` 34), `@capacitor/filesystem` e `@capacitor/share`, caminhos relativos em `capacitor.settings.gradle`; §1.2 modo app e login Google do desktop; §2.1/§2.2 scripts novos, `src/skins/home/` e `src/styles/lazy/`, contagens re-medidas; §3 o boot de `main.tsx` espera catálogos e idioma; §3.2 hooks novos; §7 acervo de 12000, `SOUND_CACHE`, `/prefetch-index.json` e CSP com CINCO hashes); anterior: 09/11/2026 (delta `5229b1be..62f204e1b`: §1.1/§1.3 `1.3.0-beta6` (`versionCode` 26, AAB sem assinatura); §1.3/§2.1/§4 os widgets Android novos (Adaptive, Clear, V-Pet; só Clear e V-Pet no seletor); §2.2/§3.2 18 hooks (`useLongPress`, `useMailbox`); §7 acervo de assets do `sw.js`; §9 orçamento de bytes re-medido e `entradaEnxuta`); anterior: 02/11/2026 (delta `8649fa426..5229b1be`: §2.2 16 hooks; §3.2 `useHexOverrides`, `useGroundDrop`, reavaliação do lote de sprite, `chaveDoItem`, BB sem cocô; `App.tsx` ganha o Onboarding Velado, a Guilda dos Mercenários e a Poção de Elemento, lazy-loaded); anterior: 29/10/2026 (delta `f3acead1..e9fe5ef3d`: §1.1 versão `1.3.0-beta2` e `fflate`; §1.3 `versionCode` 22 e `google-services.json` fora do git; §2.1 as 22 rotas e os scripts novos; §2.2 `App.tsx` 9259 linhas e 15 hooks; §3 `installGlobalCrashHandlers`/`BetaClosedGate` e os 8 hooks novos; §4 a ADR-004 ADOTADA e implementada (`revision`/409); §9 CI em jobs paralelos, `npm run gates`, orçamento de bytes `index.js` 779 790 B; §10 `maxWorkers`); anterior: 11/10/2026 (delta `e71061b8..f3acead1`: `@capacitor/*` 8.4.3, heap do Gradle 3 GB, APK de debug com chave fixa (`-PDEBUG_STORE_FILE`), permissão de notificação nativa (`notificationPermission.ts`)); anterior: 30/09/2026 (delta `cfe27cc7..3532ccf5`: §2.2 a linha do `App.tsx` (`wc -l` 7076; o assentamento da noite do Passeio e o `import()` do catálogo das regiões)); anterior: 30/09/2026 (sincronização `ae366480..5edfcfba`: §2.2 a linha do `App.tsx` (`wc -l` 7008; consulta de entitlement refeita por `createEntitlementSync` + `subscribeAuthState`; convite ao Refúgio) e a do `android/` (`strings.xml` inglês primeiro); §9 `npm run portoes` e o CI parado re-medido); anterior: 29/09/2026 (sincronização da Guilda, delta `38c3ccb5..b657a340`: §2.2/§3.2 `useGroveWatch` (7º hook), §5 a Guilda; o `HelpModal` passa a `lazy`); anterior: 27/09/2026 (sincronização do delta `78ef5367..c510c7e4`, correções pós-F3 da minimal-ui: §1.1 `@capacitor/app` `^8.1.1` entra em `dependencies` (o plugin deixou de ser procurado em tempo de execução) e §2.2 a linha do `App.tsx` — `wc -l` 6659 → **6646**, voltar do Android agora em `utils/androidBack.ts`; anterior: 22/09/2026 (3ª sincronização do dia, delta `cd66940f..cf6315e1`: §2.1 `scripts/booklet-pdf.mjs`; §4 a **ADR-006 passou a ACEITA** (#52) com o plano em `PLANO-SAVE-SCHEMA.md` e 004/005 reavaliadas depois do E0; §9 a dívida do JS de entrada RE-MEDIDA com justificativa (641 016 → **652 255 B**); §2.2 os symlinks `higgsfield-*` fora já entraram em `cf6315e1`; anterior: 2ª sincronização do dia, delta `a6c1cd8a..592e2c14`, QA Rodada 2: §1.1 `@capacitor/cli` para `devDependencies`, §4 a lápide agora em `_auth.js` e a reabertura, §7 terceiro hash mudou de novo + CSP por igualdade, §9 os guards novos e a régua `SO_DEV`; anterior no mesmo dia: §9 ganha os 3 portões da QA Rodada 2 — mutação, orçamento de tempo, git × ar)) · **Estado:** verificado em 01/10/2026 por doc-verificador (delta `bcfe7ca6..e3d55bb8` — `wc -l src/App.tsx` → 7076 (o diff do `App.tsx` é só uma frase de ajuda; nenhuma linha do doc mudou)); anterior: verificado em 27/09/2026 por doc-verificador (delta `78ef5367..c510c7e4` — §1.1 contra `package.json` e §2.2 contra `wc -l src/App.tsx` → 6646 e o `import { registerAndroidBack }`); anterior: verificado em 24/09/2026 por doc-verificador (delta `c7bca6d0..78ef5367`, minimal-ui F1–F6 — §2.2 linha `src/App.tsx`: `wc -l` → 6659, `useState<ViewType>('home')`, `paneFor`, `viewBack`/`goTo`/`goBack`, `popstate` e `Capacitor.Plugins.App` › `backButton` em tempo de execução, `@capacitor/app` ausente do `package.json`, `AreaView` por `lazy`, zero uso de `BottomNav`/`ItemsWindow`/`QuickAddBar`/`ActivitiesPage`/`TournamentPage`/`ShopModal`, `ShopModal` ainda no `CLAUDE.md`, e o relógio + efeito `incubationFor` conferidos); anterior: verificado em 22/09/2026 por doc-verificador (delta `cd66940f..cf6315e1` — `DIVIDA_ATUAL` de `src/deploy/orcamentoDeBytes.contract.test.ts`, o cabeçalho de `docs/adr/ADR-006-*.md`, `ls docs/PLANO-SAVE-SCHEMA.md`, `grep -rn schemaVersion src functions` → 0 e `grep booklet:pdf package.json` conferidos); anterior: verificado em 22/09/2026 por doc-verificador (delta `a6c1cd8a..592e2c14` — `package.json`, `_auth.js`, `public/_headers`, `ls src/*.contract.test.ts src/assets/*.test.ts src/utils/regrasDeJogo*` conferidos; anterior no mesmo dia: delta `f4086ce0..a6c1cd8a`, QA Rodada 1 — §1.1 `version` 1.1.4, §1.3 `billing-ktx` 8.3.0, §4 ADR-004..006 em Proposta, §7 hash novo, §9 guards novos conferidos contra `package.json`, `build.gradle`, `ls docs/adr`, `ls src/deploy src/plugins src/*.contract.test.ts`; anterior: delta `f02a3166..4a8b8049`, execução das respostas #11–#39 — §1.1, §1.3, §2.1 `scripts/`, §2.2 `src/deploy/`, §3, §7 `cacheavel` e §9 conferidos símbolo a símbolo; anterior: linhas de áudio da §2.1, §2.2, §5 e §7, delta `5ac3d351..8d318529`, som/S16; o resto: sincronizado com `dc72579e..9875477b` em 21/09/2026 por doc-redator-arquitetura; conferido em `5ac3d351`)
> **Estado:** escrito em 09/12/2026 por doc-redator-arquitetura, verificado em 09/12/2026 por doc-verificador (lote 4: delta `34c8a1b0..8922e34a`; os pontos acima, só o que o diff muda); anterior: verificado em 09/12/2026 por doc-verificador (lote 1: delta 34c8a1b0..3990a1eb3, áreas Hunt/DreamScene/Hoje/dia atípico/codigos de criador/Strolls/widgets/voz; demais áreas do delta pendentes); anterior: verificado em 16/11/2026 por doc-verificador (delta `b0c1e59c..6b7773143`, só o Delta de 16/11/2026 ao fim, conferido símbolo a símbolo contra o fonte); anterior: verificado em 09/11/2026 por doc-verificador (delta `5229b1be..62f204e1b` conferido símbolo a símbolo contra o fonte; só o que o diff tocou); anterior: verificado em 02/11/2026 por doc-verificador (sincronizado até 5229b1be); anterior: verificado em 29/10/2026 por doc-verificador (delta `f3acead1..e9fe5ef3d`, só as passagens tocadas, conferidas contra `package.json`, `android/app/build.gradle`, `android/variables.gradle`, `vite.config.ts`, `vitest.config.ts`, `.github/workflows/ci.yml`, `src/main.tsx`, `functions/api/save.js`, `src/utils/cloudSave.ts`, `src/deploy/orcamentoDeBytes.contract.test.ts`, `scripts/gates.mjs` e `docs-inventario` em `e9fe5ef3d`; `wc -l src/App.tsx` → 9259); anterior: verificado em 30/09/2026 por doc-mantenedor (delta `cfe27cc7..3532ccf5`, só as passagens tocadas, conferidas símbolo a símbolo contra o fonte em `3532ccf5` — `utils/travessias.ts`, `utils/travessiasSave.ts`, `types/travessias.ts`, `PasseioSheet.tsx`, `adventure.ts` › `adventureOfNight`, `playAreaLots.ts`, `CompanionHUD` › `walkingTo`, `GameStateContext` › `crossings`; sem verificador independente — subagentes `doc-*` não registrados); anterior: verificado em 30/09/2026 por doc-verificador (delta ae366480..5edfcfba — `wc -l src/App.tsx` → 7008, `createEntitlementSync`/`subscribeAuthState`/`ENTITLEMENT_*` e `handleRefuge*` contra o fonte, `scripts/portoes.mjs` lido contra o `ci.yml`, `strings.xml` values/ × values-pt/, claim do CI re-medido por `gh run list`); anterior: verificado em 29/09/2026 por doc-mantenedor (sem a ferramenta Agent nesta sessão: verificação própria, símbolo a símbolo por `grep` contra o fonte — exports de `_coop.js`/`guild.js`/`_profile.js`, módulos novos de `src/`, constantes e chaves de KV; delta `38c3ccb5..b657a340`, só as seções tocadas; `docsManual`/`docsSemMentira` verdes)
> **Sincronização:** 09/12/2026, delta `34c8a1b0..8922e34a` (lote 4), seções 1–3 e 7 e o Delta de 09/12/2026 (lote 4) ao fim; doc-redator-arquitetura. Antes: delta `34c8a1b0..3990a1eb3` (lote 1: widgets Android), só o Delta de 09/12/2026 (lote 1).
> **Verificação:** `npx tsc --noEmit` · `npx tsc -p tsconfig.server.json --noEmit` · `npx tsc -p desktop/tsconfig.json --noEmit` · `npx vitest run` · `npm run build`; os contratos de fronteira são `src/deploy/appUrl.contract.test.ts`, `src/deploy/firebaseNoBuild.contract.test.ts`, `src/deploy/swCache.contract.test.ts`, `src/security/csp.test.ts`
> **Não cobre:** as regras do jogo (→ `02-REGRAS-DE-NEGOCIO.md`), as telas (→ `03-FLUXO-DE-TELAS.md`), tokens e estilo (→ `04-IDENTIDADE-VISUAL.md`), função por função (→ `06-REFERENCIA/`), o esquema do save e as chaves de storage (→ `07-DADOS-E-SAVE.md`), credenciais e deploy (→ `08-INTEGRACOES-E-DEPLOY.md`).
> **Precedência:** código > teste > `CLAUDE.md` > este documento. Onde discordarem, o código está certo e este doc tem defeito.

---

## 1. Stack, com versões copiadas do `package.json`

Todas as linhas abaixo são cópia literal do campo `dependencies`/`devDependencies`
do arquivo indicado, lidas em 09/09/2026 no commit `4e77a08a`.

### 1.1 App web (`package.json`, `"name": "soulmon"`, `"version": "1.4.0-ea2"` (era `1.3.0-beta12` até 30/11/2026, `1.3.0-beta6` em 08/11/2026, `1.3.0-beta2` até 05/11/2026 e `1.1.4` até 21/10/2026) — desde `a6c1cd8a` é a FONTE ÚNICA da versão: `vite.config.ts` injeta `__APP_VERSION__` dela e `src/deploy/versaoUnica.contract.test.ts` prende o `versionName` do Gradle ao mesmo número; ⚰️ `"0.1.0"`, enquanto a tela dizia "1.0.2" e o Gradle 1.1.4)

| Peça | Pacote | Versão declarada |
|---|---|---|
| UI | `react` · `react-dom` | `^18.3.1` |
| Build | `vite` | `6.3.5` (pino exato, sem `^`) |
| Plugin de build | `@vitejs/plugin-react-swc` | `^3.10.2` |
| Linguagem | `typescript` | `^6.0.3` |
| Testes | `vitest` · `@vitest/ui` · `@vitest/coverage-v8` | `^4.1.9` |
| DOM de teste | `jsdom` | `^29.1.1` · `@testing-library/react` `^16.3.2` · `@testing-library/jest-dom` `^7.0.1` |
| Casca nativa | `@capacitor/core` · `@capacitor/android` (`dependencies`; `^8.4.3` desde 11/10/2026, por GHSA-rvm3-566m-v7fv — só vale com APK novo) · `@capacitor/cli` (**`devDependencies` desde `592e2c14`** — é o binário `cap` do CI, e puxava `tar` vulnerável para o `npm audit --omit=dev`, hoje 0; `android-build.yml` o instala por `npm install -g`; régua `SO_DEV` em `depsVivas.contract.test.ts`. Pendência da R1 que "em correção" não tinha aterrissado) | `^8.4.0` |
| Push nativo | `@capacitor/push-notifications` | `^8.1.1` |
| Arquivo e compartilhar (09/12/2026) | `@capacitor/filesystem` · `@capacitor/share` | `^8.1.6` · `^8.0.3` (o único consumidor em `src/` é `components/IndicacaoCodigo.tsx`; entram em `capacitor.settings.gradle` e `capacitor.build.gradle`, então exigem AAB novo) |
| Ciclo de vida nativo (botão físico de VOLTAR) | `@capacitor/app` — entrou em `7b4819e6` (24/09/2026). Até então o plugin era procurado em tempo de execução em `window.Capacitor.Plugins.App` justamente porque o pacote **não** estava instalado; hoje o import é estático e fica atrás de `Capacitor.isNativePlatform()` (dono: `src/utils/androidBack.ts`). | `^8.1.1` |
| Passos | `@capgo/capacitor-pedometer` (reserva) | `^8.0.38` |
| Passos (Health Connect, REGISTRO §283) | plugin nativo próprio `SoulmonSteps` sobre `androidx.health.connect:connect-client` | `1.1.0` |
| Login | `firebase` | `^12.16.0` |
| Efemérides do Oráculo | `astronomy-engine` | `^2.1.19` |
| Compressão | `fflate` | `^0.8.3` (entrou depois de 11/10/2026 em `dependencies`; régua `depsVivas.contract.test.ts` exige um import vivo) |
| Login nativo | `@capacitor-firebase/authentication` | `^8.5.2` |
| Fonte de display | `@fontsource/silkscreen` | `^5.3.0` |
| Toasts | `sonner` | `^2.0.3` |
| ⚰️ Gráficos · primitivos de UI · scaffold shadcn | `recharts`, `@radix-ui/react-*` (26 pacotes), `vaul`, `cmdk`, `hono`, `clsx`, `tailwind-merge`, `class-variance-authority`, `embla-carousel-react`, `input-otp`, `next-themes`, `react-day-picker`, `react-hook-form`, `react-resizable-panels`, `@jsr/supabase__supabase-js` | **saíram em `4a8b8049`** (decisão #33): 40 pacotes de `dependencies` sem um único import (`git diff f02a3166..4a8b8049 -- package.json \| grep -c '^-    "'` → 41, menos `sonner`, que só mudou de linha). Sobram **11** (`sed -n '/"dependencies"/,/}/p' package.json \| grep -c '"\^'` → 11). Régua: `src/deploy/depsVivas.contract.test.ts` — todo pacote de `dependencies` precisa de um import em `src`/`functions`/`workers`/`desktop`/`scripts`/`public`/`index.html`/`vite.config.ts`, salvo a allowlist com motivo (`@capacitor/android` entra pelo Gradle; `@capacitor/cli` é o binário `cap` do CI). |
| Cloudflare | `wrangler` | `^4.114.0` |
| Conversão de imagem no build | `sharp` | `^0.35.1` |
| Tipos | `@types/node` `^20.19.43` · `@types/react` `^19.2.17` · `@types/react-dom` `^19.2.3` | — |

⚠️ **Não existe plugin do Tailwind no Vite.** `src/index.css` é o único CSS
empacotado, com o Tailwind v4 já pré-compilado dentro dele — é o footgun 1 do
`CLAUDE.md` (§7 aqui).

### 1.2 Overlay Electron (`desktop/package.json`, `"name": "soulmon-desktop"`)

| Peça | Pacote | Versão declarada |
|---|---|---|
| Runtime | `electron` | `^33.2.0` |
| Empacotador | `electron-builder` | `^25.1.8` |
| Auto-update | `electron-updater` | `^6.3.9` |
| Build do renderer | `vite` | `6.3.5` |
| Linguagem | `typescript` | `^5.6.3` (⚠️ **diferente** da raiz, que está em `^6.0.3`) |

`build.appId` = `com.soulmon.desktop`; alvo `nsis` x64; `publish`
aponta para o GitHub `HexerVoodoom/Soulmon`.

**Casca padrão: o mapa 3D flutuante (27/12/2026, REGISTRO §DESKTOP-MAPA-3D).** O `main.js` abre `renderer/map.html` numa janela transparente (`createMapWindow`); a faixa e o modo app descritos abaixo viraram a interface **clássica**, por alternância (`switchUi`; a escolha fica em `desktop-prefs.json`, lida por `resolveUiMode`). O mapa é WebGL2 sem biblioteca, em blocos provisórios até os modelos 3D (`desktop/renderer/src/map/`). O clique num prédio vira um pedido `area/predio` guardado pelo processo principal (`sanitizeDestino`), que o app web busca pela ponte `soulmonDesktopNav` (`src/utils/desktopNav.ts` → `src/hooks/useDesktopNav.ts`).

**Dois modos de casca (prova de conceito da versão Steam).** `desktop/electron/modePolicy.js` (`isAppMode`) decide: o padrão é o **overlay** da barra de tarefas; com `extraMetadata.appMode=true` (script novo `dist:steam-app` em `desktop/package.json`) ou `SOULMON_DESKTOP_MODE=app` o `main.js` abre o app completo numa janela com moldura de celular (390×844 encolhido, `frame.html`; o conteúdo web é um `WebContentsView`), `STRIP_HEIGHT` sobe de 72 para 360 e o Soulmon pode "passear" pela tela (`pet-set-out`, aceito só do app confiável). Sem rede, `offline.html` com "tentar de novo". **Login com Google** (`desktop/electron/googleLogin.js`, `criarLoginGoogle`): o Google recusa janela embutida, então o `main.js` abre `/desktop-login` do app web no navegador do SISTEMA e recebe o `idToken` numa porta local em `127.0.0.1` (RFC 8252: `state` de uso único, `Host`/`Origin` conferidos, 3 min de prazo, um login por vez); a rota `/desktop-login` é a única que o `src/main.tsx` monta sem o jogo (§3). ⚰️ `desktop/electron/jwtExp.js` foi apagado.

### 1.3 Android (`android/build.gradle`, `android/app/build.gradle`, `android/variables.gradle`)

| Peça | Valor |
|---|---|
| Android Gradle Plugin | `com.android.tools.build:gradle:8.2.1` |
| Kotlin Gradle Plugin | `1.8.22` |
| `google-services` | `4.4.1` |
| JDK no CI | `21` (`actions/setup-java` em `.github/workflows/android-build.yml`) |
| `sourceCompatibility`/`targetCompatibility` | `JavaVersion.VERSION_17` |
| `kotlinOptions.jvmTarget` | `'17'` |
| `minSdkVersion` | `26` |
| `compileSdkVersion` / `targetSdkVersion` | `36` (desde `4a8b8049`, etapa 6 do QA geral — a Play pede target 36 para atualizações; eram 35; `[verificar no android-build.yml do CI após o merge]`) |
| `applicationId` / `namespace` | `com.soulmon` |
| `versionCode` / `versionName` | `34` / `1.4.0-ea2` (desde 07/12/2026, teste interno dos widgets D-47, D-56 e D-48; antes `33` / `1.4.0-ea1` em 30/11/2026 — Teste aberto: toque na notificação abre a tela, widget grande vertical, check de hábito no widget — e `32` / `1.3.0-beta12`; a `26` / `1.3.0-beta6` era de 08/11/2026, AAB sem assinatura para o dono assinar; trilha: 22 / beta2 em 21/10 → 24 / beta4 em 05/11 [o 23 ficou reservado à rodada5-passos] → 25 / beta5 em 06/11 → 26 / beta6 em 08/11; eram 21 / 1.3.0-beta1, e `15` / `1.1.4` desde `4a8b8049`). A Play recusa `versionCode` repetido — cada upload sobe +1. ⚰️ `22` / `1.3.0-beta2`, `15` / `1.1.4` |
| `google-services.json` | `android/app/google-services.json` **saiu do git** (`D` no delta `f3acead1..e9fe5ef3d`) — o build de release EXIGE o arquivo local (Firebase `soulmon-app` › `com.soulmon`); `build.gradle` só aplica o plugin `google-services` se o JSON existir E tiver client para o `applicationId`, senão avisa e o FCM/login Google não funcionam. ⚰️ O texto de 06/09/2026 que o chamava de "commitado" |
| Billing | `com.android.billingclient:billing-ktx:8.3.0` (desde `a6c1cd8a`, PL-8 — a Play RECUSA PBL < 8 em app novo/update desde 31/08/2026; `BillingPlugin.kt` portado: `enablePendingPurchases(PendingPurchasesParams…)`, `enableAutoServiceReconnection()`, `QueryProductDetailsResult`; guard textual `src/plugins/billingPbl8.contract.test.ts`; **o compile só o CI prova, e o CI está parado por cobrança desde 16/09 — [08 §3.3](08-INTEGRACOES-E-DEPLOY.md)**). ⚰️ "fica em 6.2.1 de propósito porque `enablePendingPurchases()` sem argumento não compila na 7.x" valeu de `4a8b8049` a `a6c1cd8a` — o motivo era verdadeiro, a conclusão não: a resposta era portar o Kotlin, não segurar a versão (`[a confirmar no Play Console]`) |
| Resolução forçada (09/12/2026) | `android/build.gradle` força `androidx.core:core` e `core-ktx` em `1.13.1` (o `@capacitor/filesystem` 8.1.6 puxa o 1.16, que exige AGP 8.6+; sai ao subir o AGP) e alinha o `jvmTarget` do Kotlin dos subprojetos em `'17'` (o filesystem usa `jvmToolchain(21)`) |
| Caminhos dos plugins | `android/capacitor.settings.gradle` usa caminho RELATIVO (`../node_modules/@capacitor/…`); até 09/12/2026 ele saía com `D:/Soulmon/repo/node_modules` do `cap sync` e só compilava nessa máquina. Plugins novos: `capacitor-filesystem`, `capacitor-share` |
| FCM | `firebaseMessagingVersion = '24.1.0'` |
| WorkManager | `androidx.work:work-runtime-ktx:2.9.0` |

O re-pin do Java 17 acontece **duas vezes** em `android/app/build.gradle`: uma
no bloco `android {}` normal e outra num segundo bloco `android {}` **depois**
do `apply from: 'capacitor.build.gradle'`, porque o arquivo regenerado pelo
`cap sync` força Java 21 e o Kotlin 1.8.22 não aceita alvo 21. É o footgun 3.

---

## 2. Mapa de pastas

### 2.1 Raiz

| Pasta | O que mora |
|---|---|
| `src/` | O app web inteiro (React + TS). Detalhado em §2.2. |
| `functions/api/` | As **Pages Functions** do Cloudflare — **22 rotas** `/api/*` (`ls functions/api \| grep -v test \| grep -v '^_' \| wc -l` → 22, em 29/10/2026; entre elas, novas desde 11/10/2026: `crash`, `gm-rift-payout`, `gm-soulmons`, `rankings`, `rtdn`, `sprite-admin`, `top-ai`) mais os módulos internos `_*.js` (auth, KV, entitlements, billing, rate limit, guarda de IA, copy de push). Dinheiro, save e autorização vivem aqui. |
| `workers/` | O **worker de push** (`push-scheduler.js` + `webpush.js` + `fcm.js` + `wrangler.toml`). NÃO é Pages Function: deploy manual. Desde 29/11/2026 o `fcm.js` manda também `data.dest` (destino da tela, `pushDestination`) e `image` (faixa do tipo, `pushWideImage`), ambos de `functions/api/_pushArt.js`. |
| `desktop/` | O overlay Electron (e, desde 09/12/2026, o modo app, §1.2): `electron/` (processo principal, preloads, políticas de navegação, update, `modePolicy.js`, `googleLogin.js`) e `renderer/src/` (a faixa do pet e o menu). |
| `android/` | O projeto Capacitor: `app/src/main/java/com/soulmon/` com `MainActivity.java`, `plugins/` (widget, alarme, billing), `widget/` (10 providers — A `SoulmonWidgetProvider`, `Chat`, `Pet`, `Screen`, `Vertical`, desde 04/11/2026 `Adaptive` (escondido do seletor), `Clear` e `Vpet`, e depois `Companion` e `Home` (`ls android/app/src/main/java/com/soulmon/widget/*Provider.kt \| wc -l` → 10, em 09/12/2026) — + `WidgetRenderer.kt`, `WidgetAdaptive.kt`, `WidgetVpet.kt` e `WidgetRefreshWorker.kt`) e `notifications/` (`AlarmReceiver.kt`, `BootReceiver.kt`, `PushArt.kt`). Texto de interface nativo é **inglês primeiro** (decisão do dono de 30/09/2026): `res/values/strings.xml` é o inglês (base) e `res/values-pt/strings.xml` a localização PT-BR — `widget_description` foi o último que ainda estava em português no `values/`. Em `res/`, desde 20/09/2026 (`6affd501`): `drawable-nodpi/` (os `sprite_starter_*.png` 256² dos 5 iniciais e os `sprite_corvo_*`, gerados por `tools/gerar-sprites-widget.mjs` — a árvore genérica `sprite_*` de 384² saiu em 20/10/2026, §138; `push_large.png`, `fx_poop.png` — sem bucket de densidade, decodificados crus pelo renderer), `drawable-v31/widget_bg.xml` (o mesmo anel de `drawable/widget_bg.xml`, com o raio do sistema) e `drawable/ic_notification.xml` (a chama, ícone mono do push). |
| `public/` | O que é servido cru: `sw.js` (service worker), `_headers` (CSP e cache), `manifest.json`, `privacidade.html`, `termos.html`, `fonts/`, `screenshots/` e, desde `ee79fd44` (21/09/2026, S16), `sounds/` — os cinco `.webm` gerados por IA (3 SFX + 2 camadas da trilha — ⚰️ 20/10/2026 (§136): as 2 camadas removidas), listados com hash em `src/utils/sonsAssets.ts` e em `docs/Attributions.md`; **nunca importados** por `src/` e **fora de `PRECACHE_URLS`** (régua: `src/utils/sonsAssets.contract.test.ts`). |
| `dist/` | O build publicado — **é commitado** (481 arquivos rastreados, `git ls-files dist \| wc -l`, 09/09/2026). |
| `scripts/` | Ferramentas de build e de manutenção (`convert-to-webp.mjs` — desde `4a8b8049` reescreve `.png` → `.webp` em `dist/` e só então apaga os PNG —, `docs-inventario.mjs`, `docs-delta.mjs`, `sync-oracle-data.mjs`, `vendor-class-system.mjs`, `orcamento-de-tempo.mjs`, `gerar-prefetch-index.mjs` (último passo antes do `wrangler pages functions build` no `npm run build`, §7), `gerar-skins-home.mjs` (gera `src/skins/home/*.css`, §2.2), `catalogo-remoto-asset.mjs` (põe uma arte em `public/catalogo-remoto/` com hash no nome), `i18n-validar.mjs` (`npm run i18n:validar`: valida `src/locales/*.json`; chave = texto em inglês), `codigos-criador.mjs` (códigos de criador `SOULMON-<CANAL>`, precisa de `SEASON_ADMIN_KEY`), `gen-push-art.mjs` (as imagens de notificação por tipo), `gates.mjs` (`npm run gates`: os 3 `tsc` em paralelo + `vitest --changed origin/main`, o laço rápido; não substitui `portoes`), `gate-fuso.mjs`, `backup-saves.mjs` (`npm run backup:saves`), `backup-sprites.mjs`, `analisar-entrada.mjs` (mede o chunk de entrada), `gen-chat-knowledge.mjs` (`npm run gen:chat-kb`), `booklet-pdf.mjs` — o gerador do PDF do livrinho, atrás de `npm run booklet:pdf`; o `docs/BOOKLET-UNIVERSO.pdf` é **gerado, nunca editado à mão**, e quem mexe no `.md` roda o comando e commita os dois juntos (página 390×844, imagens reamostradas por `sharp` com kernel *nearest*) —, geradores de arte) e, desde `42b07bec` (decisão #18), **`metrics-report.mjs`** — o funil da semana lido de `GET /api/metrics` com `METRICS_ADMIN_KEY` (sai com código 2 sem a chave; sem shebang, porque `tests/metricsReportFunil.test.ts` o importa — regra da memória; detalhe em [08 §2.12](08-INTEGRACOES-E-DEPLOY.md)). |
| `tools/` | Leitura das métricas fora do app: `metrics-read.mjs` (transporte) + `metricsReport.mjs` (regras puras, testadas). |
| `tests/` | Testes do código que não mora em nenhum bundle — em 10/09/2026, `swOrigemDaResposta.test.ts` (o `public/sw.js`) e `metricsReport.test.ts` (`ls tests`). |
| `migrations/` | O schema do D1 versionado: `0001_order_claims.sql`, `0002_order_claims_expires_at.sql` e o `README.md` com as regras de aplicação. |
| `vendor/class-system/` | Snapshot COMMITADO do motor do class-system (`index.js`, `types/`, `_provenance.json` com o SHA de origem). O CI confere o sha256 do blob contra o `_provenance.json`. |
| `product/soulmon-01/` | Material de produto da squad (`balance/`, `sweeper/`, `ui/`) — decisões e medições, não código. |
| `docs/` | Documentação do projeto, incluindo este manual (`docs/manual/`). |
| `.claude/` | Configuração de agentes (`agents/`), comandos (`commands/`) e skills (`skills/`) do Claude Code. |
| `.github/` | 5 workflows (`workflows/`) + `scripts/`. Detalhados em [08-INTEGRACOES-E-DEPLOY.md](08-INTEGRACOES-E-DEPLOY.md). |
| `.agents/` | `skills/` — cópia vendorizada das 3 skills `higgsfield-*` externas, travada por `skills-lock.json` (nome, origem `higgsfield-ai/skills`, sha256 do `SKILL.md`). ⚰️ **Os ponteiros `.claude/skills/higgsfield-*` que apontavam para cá foram apagados em 22/09/2026** (decisão do dono **#53**): eram symlinks git (`mode 120000`) e o Windows, com `core.symlinks=false`, os materializa como arquivo de texto de ~40 bytes — o Claude Code não lista arquivo como skill, então a cópia do repo **nunca carregou**, enquanto a global carregava e divergia. **A skill vive na conta** (`~/.claude/skills/higgsfield-*`); `som-produtor-assets` e `arte-gerador` apontam para ela e para a CLI `higgsfield`. O que fica aqui é só material de **referência legível** (`references/*.md`), não skill carregável — e aí a cópia da CONTA é que vale. **Não recriar os ponteiros**: o próximo `git checkout` no Windows os quebra de novo. |
| `types/` | `cloudflare-workers.d.ts`, os tipos globais que `tsconfig.server.json` inclui. |
| `assets/` | ⚰️ **Não existe mais.** Era um build antigo restaurado na raiz (14 arquivos com nome já hasheado, entrada de nada em `src/`); a pasta foi **removida em 09/09/2026** no commit `571a8b4f`, porque um dos arquivos carregava o JWT anônimo do Supabase da era do fork. Conferido em 10/09/2026 com `git ls-files \| grep -c '^assets/'` → `0`. |
| `brand/`, `memory/`, `screenshots/` | Material de marca, contexto de produto e capturas da ficha da loja. Sem código. |

### 2.2 `src/`

| Pasta / arquivo | O que mora |
|---|---|
| `src/main.tsx` | O ponto de entrada. Migra as chaves legadas, instala os ouvintes globais de falha (`installGlobalCrashHandlers`, `utils/crashReport.ts` → `/api/crash`) e o de chunk velho (`installChunkReloadHandlers`, `utils/recargaPorChunk.ts`), ESPERA a carga dos catálogos lazy e do idioma extra, e monta os providers e o `BetaClosedGate` (§3). A rota `/desktop-login` monta só `DesktopGoogleLogin`, sem o jogo. |
| `src/App.tsx` | O orquestrador. **Meça antes de abrir**: `wc -l src/App.tsx` → **11549** linhas em 09/12/2026 (9259 em 29/10/2026; 7076 em 30/09/2026; 7008 em `cfe27cc7`; eram 6646 em 24/09/2026 e 6659 antes de o voltar do Android sair para `utils/androidBack.ts`; 6139 em 21/09/2026, 6100 em 20/09/2026 e 6245 em 09/09/2026). Desde a minimal-ui (F1–F6) a navegação é Home ↔ Mapa → 6 áreas: `currentView` é `ViewType` de `src/navigation.ts` (começa em `'home'`) e o `<main>` desenha um `Pane` derivado (`paneFor`); `goTo`/`goBack` seguem UM grafo (`viewBack`) para o voltar da tela, o `popstate` e o botão físico do Android (⚰️ o plugin era procurado em tempo de execução porque `@capacitor/app` não estava instalado; desde `7b4819e6` o pacote é dependência e a fiação saiu do `App.tsx` para `src/utils/androidBack.ts`, que na Home **minimiza** em vez de fechar); a pilha do `history` acompanha a profundidade (área→área substitui). As áreas entram por `lazy` (`AreaView`). ⚰️ `BottomNav`, `ItemsWindow`, `QuickAddBar`, `ActivitiesPage`, `TournamentPage` e `ShopModal` saíram do `App.tsx` (loja → Mercado; Torneio → Arena, dentro do `AreaView`). ⚠️ O `CLAUDE.md` ainda descreve a Loja "na página Atividades (`ShopModal`)" — o código não tem mais nem a página nem o modal. A incubação (WP4.29) é fiada aqui em duas peças finas — um relógio de minuto que só tica enquanto há forma incubando e um efeito que escreve `incubation` quando o jogador fica apto — com a regra inteira em `src/utils/spriteTrigger.ts`. **Desde 30/09/2026** a consulta do entitlement (e do papel de admin) deixou de ser "uma vez por `saveId`": o efeito monta `createEntitlementSync` (`src/utils/entitlementSync.ts`) e a refaz quando o usuário do Firebase muda (`subscribeAuthState`, `src/utils/auth.ts`), quando o app volta ao primeiro plano (no máximo uma por `ENTITLEMENT_VISIBLE_MIN_GAP_MS`) e UMA vez depois de `ENTITLEMENT_RETRY_MS` se a primeira vier `null` — sem timer recorrente; e o convite ao Refúgio (`handleRefugeShown`/`handleRefugeDismiss`/`handleRefugeAccept`) só grava `refugeInvite` e abre a área Jogos na respiração, com a regra em `src/utils/refugio/convite.ts`. **Desde `3532ccf5`** o `App` assenta a noite do Passeio no MESMO updater que guarda o achado ao abrir o relatório (`settleNight` + `passeioFindOfDay` + `collectAdventure`, puro sobre `prev`), grava `crossings` pelo único caminho `handleCrossings` (função pura de `utils/travessias`) e carrega `utils/travessias` + o catálogo das regiões por `import()` só quando `crossingsTouchMap` diz que o save já mexeu no mapa — sem isso usa `adventureOfNight`, e o catálogo fica fora do chunk de entrada (`index.js` re-medido para 728_687 em `src/deploy/orcamentoDeBytes.contract.test.ts`). |
| `vite.config.ts` › `manualChunks` | Chunks de vendor fora do `index.js` (15/10/2026, REGISTRO §80): `vendor-sonner` (`sonner`) e `vendor-capacitor` (`@capacitor/core`) — mudam raramente, então um ajuste de copy não invalida ~88 KB de cache do retorno; NÃO reduz o 1º load (são `modulepreload` do mesmo HTML). **Desde 02/12/2026 (§P-CORTE-BYTES) há também o chunk `dados-entrada`**: módulos-folha só de dados e arte (sem import de outro módulo do app) lidos no 1º render — `NavGlyphs`, `i18n`, `petVoice`, `potionArt`, `sonsAssets`, `frames`, `spriteFeetTable`, `npcMissions` e outros (`derivedElements`, `soulmonOverrides.data`, `novosSoulmonData`, `icones-ui/interacao`, `moldura/fundos`), e (07/12/2026, bundle-enxuto) `elementIconArt`, `elementosCurados`, `elementosLote1..5.data`, `essenceLabels`. Saem do `index-*.js` que o guard de bytes mede, mas seguem `modulepreload`: o que cai é só o que um ajuste de código re-baixa, não o 1º load. |
| `src/index.css` | O ÚNICO CSS empacotado. `wc -l src/index.css` → **8399** linhas em 09/12/2026 (7481 em 20/09/2026; 7678 em 09/09/2026). **Desde 02/12/2026 (§P-CORTE-BYTES) o que só uma tela usa sai dele** e vira CSS lazy: `src/styles/lazy/*.css` (15 arquivos: cada componente o importa por `import '../styles/lazy/<Nome>.css'`, e o Vite o põe no chunk lazy do componente — `ChatBox`, `CoachMark`, `ForgeCard`, `GroveFolha`, `MailboxSheet`, `RankingPodium`…) e `src/skins/home/<id>.css` (19 skins da Home, uma por arquivo, GERADAS por `scripts/gerar-skins-home.mjs` a partir de `src/assets/skins-home/`; só variáveis `--hs-*` sob `:root[data-home-skin="<id>"]`). O footgun 1 continua valendo para o `index.css`; CSS novo de tela inteira vai a `styles/lazy/`. `src/utils/homeSkinCarga.ts` carrega a skin ativa sob demanda (`import.meta.glob` preguiçoso) e, se a rede falhar, NÃO liga `data-home-skin`; skin do catálogo remoto (D-48) é MONTADA em `<style>` por `registrarSkinRemota`, nunca baixada. |
| `src/utils/` | **644 módulos** (`node scripts/docs-inventario.mjs`, 09/12/2026; 390 em 29/10/2026; eram 120 em 09/09/2026) — as regras puras: cuidado, virada do dia, hábito, tarefa, descanso, oráculo, loja, masmorra, som, telemetria, save na nuvem. |
| `src/utils/soulProfile/` | O motor pesado do Oráculo: `astrology/`, `bestiary/`, `ficha/`, `axes.ts`, `pipeline.ts`. Entra por import DINÂMICO. |
| `src/components/` | **440 módulos** (`docs-inventario`, 09/12/2026; 253 em 29/10/2026; eram 91 em 09/09/2026) — telas, modais, HUD, minijogos. `src/components/ui/` é o scaffold shadcn importado do Figma. |
| `src/hooks/` | **31 módulos** (`docs-inventario`, 09/12/2026; 18 desde 04/11/2026, +`useLongPress` e `useMailbox`; 16 em 01/11/2026, +`useHexOverrides`; eram 15 em 29/10/2026) (`docs-inventario`, 29/10/2026): os 7 antigos (`useDailyReset`, `useCareSystem`, `useProgressTracking`, `useSpriteGeneration`, `useDialogA11y`, `useItemForm`, `useGroveWatch`) e os acrescentados depois — `useDeferredFlush`, `useDungeonReturn`, `useEnergyStatus`, `useOrdemCongelada`, `usePetScale`, `usePresentationQueue`, `useRegenAparencia`, `useRewardReveal` (§3.2), e, desde 04/11/2026, `useLongPress` e `useMailbox`, e os 13 de §3.2 acrescentados até 09/12/2026. |
| `src/contexts/` | **5 módulos** (09/12/2026): `GameStateContext.tsx`, `ThemeContext.tsx`, `LanguageContext.tsx` (⚠️ ver §6), `UiSkinContext.tsx` (a pele `arte`/`minimal` da interface: atributo `data-ui` no `<html>`, chave `STORAGE_KEYS.UI_SKIN`) e `useTalentBonus.ts`. |
| `src/types/` | `progression.ts` (a árvore de formas, HP e requisitos), `taskModel.ts` (dono único das constantes do motor de tarefas), `attributes.ts`, `category-icons.ts`. |
| `src/plugins/` | As pontes com o Android (`registerPlugin` do Capacitor), **5 módulos** em 09/12/2026: `SoulmonWidgetPlugin.ts`, `SoulmonAlarmPlugin.ts` (desde 29/11/2026 também entrega o toque numa notificação local: `handleOnNewIntent` → destino, lido por `hooks/useDestinoDaNotificacao`), `SoulmonStepsPlugin.ts`, `SoulmonReviewPlugin.ts` e `KeepAwakePlugin.ts`. |
| `src/security/` | Só testes: `csp.test.ts`, `oldWebview.test.ts`, `transcribe.contract.test.ts`. |
| `src/deploy/` | Só testes: `appUrl.contract.test.ts`, `firebaseNoBuild.contract.test.ts`, `swCache.contract.test.ts` e, desde `4a8b8049`, `depsVivas.contract.test.ts` (#33) e `orcamentoDeBytes.contract.test.ts` (#31) — os dois em §9. |
| `src/styles/` | `tokens.md` e cinco guards de estilo (contraste, escala de ícone, rótulo da nav, inventário de ícones, suporte a emoji). |
| `src/constants/` | `labels.ts` — 1 módulo. |
| `src/assets/` | A arte: `soulmon/` (as linhas próprias), `backgrounds/`, `decor/`, `icons/`, `brand/`, `video/`, mais **dois** PNGs com nome de hash (alvos do alias `figma:asset/*`; `git ls-tree dc72579e src/assets/ \| grep -c png` → 2, em 20/09/2026). ⚰️ Eram três até 16/09/2026: o alias `figma:asset/9087038914….png` e o arquivo saíram em `f5ead7c0` (canvas Home, `vite.config.ts`). |
| `src/brand/` | A chama da marca como DADO: `flame.ts` (a grade de pixels, fonte única), `BrandFlame.tsx` (o componente) e `brandFlame.parity.test.ts`. Nasceu em 20/09/2026 (`fd9ec04d`); é daqui que saem `public/push-large-192.png`, `public/badge-96.png` e o desenho de `android/.../drawable/ic_notification.xml` (§7 e [08-INTEGRACOES-E-DEPLOY.md](08-INTEGRACOES-E-DEPLOY.md) §2.6). |
| `src/translations/` | `en.ts` e `pt.ts` (⚠️ ver §6). |
| `src/test/` | Infra de teste: `renderEnv.tsx` (ambiente de render) e `tsAst.ts` (compilador de TS fora do orçamento). |
| `src/supabase/functions/server/` | ⚰️ Removida: a transcrição vai do Worker direto ao Groq, sem Supabase (ver 08 §2.4). |

---

## 3. Ciclo de vida do app web

```
index.html (5 <script> inline: tema antes do paint · pele da interface `data-ui` (24/11/2026) · texto da splash · aviso de
             WebView antigo (desde `42b07bec`, #19, exige também
             `CSS.supports('selector(&)')` — aninhamento CSS, Chromium ≥ 112;
             antes só oklch/color-mix, Chromium 111) · registro do SW — e são os MESMOS 5 hashes
             `sha256-` do `script-src` em `public/_headers`, §7)
  └─ src/main.tsx
       1. migrateLegacyStorageKeys()      ← ANTES de qualquer provider
       1a. installChunkReloadHandlers()   ← chunk velho depois de deploy: UM reload, com guarda anti-laço em sessionStorage (`utils/recargaPorChunk.ts`, chave `soulmon-chunk-reload`)
       1b. installGlobalCrashHandlers()   ← `error` + `unhandledrejection` → /api/crash (sem SDK de terceiro, sem conteúdo do usuário)
       2. se a rota é `/desktop-login`: monta só `DesktopGoogleLogin` (lazy) e para aqui.
          Senão ESPERA `Promise.all([carregarCatalogosNovos(), carregarIdiomaExtra(), esperar(resto do mínimo de loading)])`
          — os catálogos grandes de cosméticos vêm de um chunk lazy (REGISTRO §498) e o idioma extra de `src/locales/<idioma>.json`
          — e então `aplicarCatalogoDoCache()` (catálogo remoto D-48; o da rede, `atualizarCatalogoRemoto()`, corre em paralelo e nunca no `/embed`)
       3. createRoot(...).render(
            <ErrorBoundary>
              <ThemeProvider>            (src/contexts/ThemeContext.tsx)
                <UiSkinProvider>         (src/contexts/UiSkinContext.tsx — `data-ui`, pele `arte`/`minimal`)
                  <GameStateProvider>    (src/contexts/GameStateContext.tsx)
                    <BetaClosedGate>     (src/components/BetaClosedGate.tsx — 403 `beta-closed` troca o app pela tela própria)
                      <App />            (src/App.tsx)
                      <DesktopSoundModal />
       4. `sairDaSplash()` e `baixarAcervo()`, DEPOIS do 1º render: a splash (o mesmo pôster da intro, sem barra própria, §P-ABERTURA-UNICA)
          espera 2× requestAnimationFrame (teto 1200 ms), a decodificação das imagens da 1ª tela (`preloadDaTela`, com teto) e ao menos
          `MINIMO_LOADING_MS` (`utils/loadingMinimo.ts`), e some em fade curto (REGISTRO §50); com a abertura da temporada
          (`aberturaDaTemporada`, Prelúdio até 31/12/2026) a arte cobre a splash inteira. 5 s depois, o pré-download do acervo
          (`utils/prefetchOnboarding.ts`, §7); nunca no `/embed`.
```

**Por que a migração vem antes dos providers**: `GameStateProvider` lê o save no
**inicializador do próprio `useState`**, então uma migração agendada depois
chegaria tarde. `migrateLegacyStorageKeys` (`src/utils/storageKeys.ts`) copia as
chaves `digiapp-*` para os nomes `soulmon-*`, nunca sobrescreve e nunca apaga —
detalhe em [07-DADOS-E-SAVE.md](07-DADOS-E-SAVE.md).

**Por que o `setTimeout` da splash é agendado fora do `rAF`**: `requestAnimationFrame`
não dispara em aba de segundo plano. Enquanto a rede de segurança vivia dentro
do duplo `rAF`, ela nunca rodava e a splash ficava para sempre por cima de um app
já carregado (corrigido em 27/08/2026, comentário no próprio `src/main.tsx`).

### 3.1 Os providers

| Provider | Arquivo | O que guarda | Chave de storage |
|---|---|---|---|
| `ErrorBoundary` | `src/components/ErrorBoundary.tsx` | Rede contra tela branca por exceção de render. | — |
| `ThemeProvider` | `src/contexts/ThemeContext.tsx` | `mode` (`light`/`dark`/`system`) e o `resolvedTheme`; escreve `data-theme` no `<html>` e, no APK, pinta a barra de status do sistema com o tema (`applyStatusBarTheme`, `utils/statusBar.ts` — `theme-color` dinâmico + `SystemBars`). Sem preferência salva o padrão é **escuro** (`resolveSystemPreference` devolve `'dark'` fixo — o kit visual só existe pensado para o escuro). | `THEME` |
| `UiSkinProvider` | `src/contexts/UiSkinContext.tsx` | A pele da interface (`arte`, padrão, ou `minimal`): `skin` e `setSkin`, escreve `data-ui` no `<html>`; o valor inicial já vem do 2º `<script>` inline do `index.html`, antes da 1ª pintura, então não há flash. | `UI_SKIN` |
| `GameStateProvider` | `src/contexts/GameStateContext.tsx` | O `GameState` inteiro + persistência local + agendamento do cloud save. | `GAME_STATE`, `SAVE_ID` |

### 3.2 Os hooks que o `App.tsx` liga

| Hook | Dono da regra | O que ele agenda |
|---|---|---|
| `useDailyReset` | `src/utils/dailyReset.ts` → `computeDailyReset` (função PURA, e é a MESMA que o teste importa) | Um check de virada a cada **30 s**. Devolve `rolloverPending`, que o `App.tsx` usa como `busy` do lote de sprite. ⚠️ Não reintroduzir ticker de 1 s. |
| `useCareSystem` | `src/utils/poopDrain.ts` (`applyPoopDrain`) e `src/utils/passives.ts` (`earliestPoopHour`) | Agendamento do cocô e polling de **10 s**. Nunca aparece dormindo. Desde 01/11/2026: forma BB (`isBBStage`) não agenda cocô; o agendamento só grava se o estado AINDA está sem agenda (StrictMode ou adoção da nuvem não trocam a hora) e `poopEventsShown` não repete índice. |
| `useProgressTracking` | `src/utils/dailyReset.ts` (`dailyGoalFor`, `activitiesForWeekDay`, `tasksCompletedOn`) + `src/types/taskModel.ts` (`HABIT_WEIGHT`, `normalizeEffort`) | Nada — é derivação (`useMemo`) de `dailyTotal`, `dailyDone`, `progress`. É a fonte ÚNICA da barra e dos dois números do dia. |
| `useSpriteGeneration` | `src/utils/spriteTrigger.ts` (gatilho), `spriteLibrary.ts` (acervo), `spriteRunner.ts` (execução) | O lote de geração de sprite (desde 31/10/2026 reavalia o próximo lote ao terminar: na hora se limpo, após `SPRITE_REEVALUATE_AFTER_FAILURE_MS` = 5 min se houve falha), sempre **depois do primeiro paint**, em **ocioso** (`whenIdle`: `requestIdleCallback` com `timeout: 5000`, senão `setTimeout(2000)`), **nunca** durante virada/relatório/cerimônia/animação de cuidado, e **um lote por vez**. |
| `useDialogA11y` | o próprio hook | Foco e `aria` dos modais. |
| `useGroveWatch` | `src/utils/groveLocal.ts` (`observeGuildView`, memória do aparelho) | O App olha o Bosque: uma consulta a `getGuild` ao montar e ao voltar ao app (`visibilitychange`), **sem timer**, só para quem já tem roda neste aparelho, e quieta com a folha da Guilda aberta. Alimenta o intersticiais `groveMilestone` e o aviso `marcoBosque`; entrega cenários ao save só com a confirmação do servidor. |
| `useItemForm` | o próprio hook | Estado dos formulários de criar/editar item. Recarrega só ao abrir ou ao trocar de item (`chaveDoItem`, pelo `id`): reconstruir o objeto do estado (virada do dia, adoção da nuvem) não apaga mais o que a pessoa digitava. |
| `usePresentationQueue` | `src/utils/presentationQueue.ts` (`PRESENTATION_ORDER`, `DAY_START_IDS`) | Liga a fila central de modais ao React; o `App.tsx` o chama UMA vez. `current` é derivado a cada render; o "visto" é gravado AO MOSTRAR. Inclui `evoRecap` (REGISTRO §190): a barra da evolução enchendo, 2ª página do resumo da manhã, na MESMA vaga do teto de modais (`'dailyReport'` no mapa de vaga) e só com `gaugeGain > 0`; o "visto" é `STORAGE_KEYS.EVO_RECAP_SNAPSHOT` (`soulmon-evo-recap-v1`, dono `utils/evoRecap.ts`). Doc de apoio: `docs/FILA-DE-MODAIS.md`. |
| `useEnergyStatus` | `src/utils/hunger.ts` (`energyStatus`) | Recalcula energia/fome para a Home a cada 15 s e quando o estado muda; não guarda contador — o número sai do relógio gravado no save (`energyClock`/`hunger`). |
| `useDungeonReturn` | `src/utils/dungeonAway.ts` | O instante de retorno do Soulmon que está na masmorra (plaquinha "In Dungeon" da Home), função do estado persistido (`dungeonAway`). |
| `useOrdemCongelada` | o próprio hook (QA L06-07) | A ordem da lista da Home não salta sob o dedo: itens recém-concluídos ficam "congelados" na posição por 2 s antes de descer. |
| `useRewardReveal` | `src/utils/rewardReveal.ts` | Executa o cronograma da revelação de prêmios (quem estourou, quem pousou, sons, "toque para pular"); único chamador de `playRewardPop`/`playCoinRoll`/`playCoinLand`. |
| `usePetScale` | `src/utils/spriteScale.ts` | Fator de escala do bicho do jogador na tela (mede a caixa visível do sprite uma vez, com cache). Desde 01/11/2026 exporta também `useGroundDrop(url, scale, size)`: quanto descer o sprite para o pé visível pousar na linha do chão/sombra (`groundDropPx`). |
| `useHexOverrides` (01/11/2026) | `src/utils/hexsmith.ts` (`hexOverrides`) | Nada — derivação (`useMemo`) do que os itens da Hexsmith equipados reescrevem no Soulmon (`gameState.hexsmith`); sem provider (demo, testes) = nada. |
| `useLongPress` (04/11/2026) | o próprio hook (`LONG_PRESS_MS` 500, `MOVE_TOL_PX` 10) | O gesto «tocar e segurar» das linhas da lista do dia: segurar NÃO dispara o toque curto (o `click` seguinte é engolido na captura), mexer o dedo mais que a tolerância (ou o navegador assumir a rolagem → `pointercancel`) cancela, e o menu de contexto (botão direito, tecla Menu, Shift+F10, toque longo nativo do Android) dispara a mesma ação. Um timer de ~500 ms por pressão, limpo ao desmontar. |
| `useMailbox` (04/11/2026, §246) | `src/utils/mensageiro.ts` (`applyGrants`, `unclaimedInSave`) e `functions/api/_mensageiro.js` (a lista e as decisões moram no servidor) | A CAIXA DE CARTAS no cliente: espelho local da fila `mail:<saveId>`, releitura ao montar, ao voltar à aba e **a cada 5 min** (sem ler com a aba oculta; demo não lê), e o crédito no save idempotente por `mailClaimed` (se o app fechou entre o resgate no servidor e o crédito, credita na próxima leitura). Nada é creditado sem o servidor ter entregue o prêmio. |
| `useBBExclusivo` (01/12/2026) | `src/utils/inicioBB.ts` (`bbExclusivoPendente`), `src/utils/bbNascimento.ts` (`gerarBBPeloPipeline`) | Quem entrega a arte do BB (nascimento e troca do veterano): free confirmado pelo servidor, ou sem identidade, recebe o BB do pool no cristal; conta completa gera o BB exclusivo, e a falha tenta de novo em intervalo crescente (teto do dia = amanhã). Com 1 falha ou 180 s no cristal, avisa "está demorando" (`BBDemorando`); só por ESCOLHA a conta completa fica com o do pool (`state.bbGenerico`). A trava de uma imagem por conta é do servidor (`_aiGuard.js`, forma `bb`). |
| `useDestinoDaNotificacao` (29/11/2026) | `src/utils/notificationRoute.ts` (`sanitizeDestination`, `DESTINATION_LOT`) | Leva à tela da notificação tocada. Cinco fontes: `?dest=` na URL (web, app fechado), mensagem `NOTIFICATION_DEST` do service worker (web, app aberto), `NOTIFICATION_DEST_EVENT` da página, `SoulmonAlarm` `notificationDestination` (APK, alarme local) e `pushNotificationActionPerformed` (APK, FCM `data.dest`); APK antigo sem o evento só abre o app. Espera `pronto` e nenhum modal, e quem está numa área de atividade (`ATIVIDADE_AREAS`) não é arrancado; passado `VALIDADE_MS` (120 s) o pedido caduca. |
| `useSwipeNav` (24/11/2026) | o próprio hook (`SWIPE_MIN_PX` 40, `SWIPE_RATIO` 1,5; `decideSwipe` é pura) | Gesto de arrastar na horizontal para trocar de item (`BestiaryCollection`, `ElementModal`, `PetStageDecor`): só vale se o deslocamento horizontal passa de 40 px e é 1,5× maior que o vertical, senão é rolagem; ignora o toque que nasce em controle interativo. |
| `useVescaSurveyAuto` (01/12/2026) | `utils/entitlements.ts` (`surveyCall`) | Pergunta ao servidor UMA vez por abertura, só enquanto `active`, se há pesquisa da Vesca a abrir (`eligible`, não `done`); quem decide a hora é a fila (`vescaSurvey` em `usePresentationQueue`), e a marca de "já abriu" é do App, ao MOSTRAR. |
| `useWindChime` (REGISTRO §480) | `utils/sonsRecompensa.ts` (`SINO_VARIACOES`) | O sino de vento da decoração: badaladas em loop espaçado e aleatório (`SINO_MIN_MS` 14 s a `SINO_MAX_MS` 38 s) enquanto `ativo`; só com aba visível e áudio já liberado por gesto (D11); movimento reduzido = sem sino. |
| `useRegenAparencia` | `functions/api/_spriteRegen.js` (cota/tier/dinheiro, no servidor) | A fiação do "Gerar de novo" a aparência (Laboratório › Perfil): só o gesto mora no cliente. Desde 09/12/2026 recebe a `linhagem` e manda a arte da forma anterior (`urlDaFormaAnterior`, `utils/referenciaVisual.ts`) como `referenceImageUrls` do redesenho. |
| `useDeferredFlush` | o próprio hook | `defer(fn)` roda `fn` depois de `delayMs` **ou na hora** se a aba for escondida / a página descarregada / o dono desmontar — para a conclusão de tarefa avulsa (3 s) não perder o pagamento se o app fechar no intervalo. |

---

## 4. As quatro superfícies, e como cada uma chega ao mesmo save

O save canônico é **um só**: a chave `<saveId>` no namespace KV resolvido por
`kv(env)` em `functions/api/_kv.js`, escrita e lida por `functions/api/save.js`.
O `saveId` é `SHA-256("soulmon:" + e-mail normalizado)` cortado em 32 hex — três
implementações, um teste de paridade. Detalhe em
[07-DADOS-E-SAVE.md](07-DADOS-E-SAVE.md).

| Superfície | O que roda | Como chega ao save |
|---|---|---|
| **Web / PWA** | O bundle do Vite servido pelo Cloudflare, com `public/sw.js` cacheando a casca. | Direto: `GameStateProvider` grava no `localStorage` a cada `setGameState` e agenda `POST /api/save` com debounce (`cloudSaveComRetry`, `src/utils/cloudSave.ts`). É a superfície que ESCREVE o save. |
| **APK (Capacitor)** | Uma casca nativa que **carrega a URL de produção** — `capacitor.config.json`, chave `server.url` = `https://soulmon.mateus-sprnd.workers.dev`, `cleartext: false`. | Pelo mesmo caminho do web: dentro do WebView é o mesmo app. **Consequência de deploy**: mudança web NÃO precisa de APK novo; só mudança em `android/` precisa. |
| **Overlay Electron** | Um app separado (`desktop/`), build próprio (`npx vite build -c desktop/vite.config.ts`), que **não entra no bundle web**. | É um **controle remoto**: `desktop/renderer/src/cloudSync.ts` deriva o mesmo `saveId` e fala `/api/save` por HTTP, lendo (`fetchRemoteSnapshot`) e escrevendo de volta (`pushCareAction`) carinho, comida, marcar tarefa, banho e dormir. Autentica pela janela do app web (`desktop/electron/auth-preload.js`). As regras de cuidado são **importadas** de `src/utils/` pelo adaptador `desktop/renderer/src/care.ts` — não são cópia. **Geometria (20/09/2026, `e2e196b2`, canvas Fora do app — `docs/design/DECISOES-WIREFRAME.md` §30, D-F7…D-F13):** a faixa tem `STRIP_HEIGHT` = 72 com a criatura a `PET_SIZE` = 64 (384 ÷ 6, escala inteira; a constante existe em `desktop/electron/main.js` E em `desktop/renderer/src/main.ts`, espelhadas) e o balão AO LADO dela — ⚰️ eram 180 e 96 até então; o menu é `MENU_CARD` 340×520 + `MENU_SHADOW` 12 por lado, logo a janela `MENU_SIZE` é 364×544 (o CARD é o que o canvas mede; o `body` de `menu.css` tem o mesmo padding — mudam juntos). **Tokens:** `desktop/renderer/src/tokens.css` é cópia DECLARADA do bloco `--sm2-*` de `src/index.css` (o renderer não carrega o CSS do app), escuro canônico no `:root` e claro por `prefers-color-scheme`, com as três famílias de `public/fonts/` (cinco `.woff2`: `ls public/fonts \| wc -l` → 5, em 21/09/2026) referenciadas por `url()` e empacotadas pelo build do renderer; a cópia é footgun 9 e a régua é `src/styles/overlayTokens.parity.test.ts` (paridade hex token a token nos dois temas). ⚰️ A paleta roxa do DigiApp saiu de `style.css` no mesmo commit. **Glifos dos efeitos (21/09/2026, `02d483af`, R2-5 da SQUAD-ARTE):** `EFFECT_ART` em `desktop/renderer/src/main.ts` mapeia os cinco emoji de efeito para arte pixel 32 — carinho e banho vêm do HUD do app (`src/assets/soulmon/hud/glyph-affection.png`/`glyph-bath.png`), comida e sono são **só do desktop**, em `desktop/renderer/assets/glyph-food-32.png`/`glyph-sleep-32.png` (`ls desktop/renderer/assets` → 2 arquivos, 21/09/2026); o ícone Material `favorite` fica como reserva para emoji sem arte. ⚰️ `EFFECT_ICON` (`restaurant`/`bedtime`) não existe mais. Régua: nenhuma. |
| **Widgets Android** | 10 `AppWidgetProvider` em Kotlin (eram 8 até 18/11/2026: entraram `Companion` e `Home`; a lista do seletor hoje está no Delta de 09/12/2026 ao fim) (`android/.../widget/`), desenhados por `WidgetRenderer.kt`, atualizados por `WidgetRefreshWorker.kt`. **Desde 04/11/2026 o seletor do Android oferece só DOIS** (PRs #542, #546, #548, #552): o `SoulmonWidgetClearProvider` («Soulmon», transparente) e o `SoulmonWidgetVpetProvider` («Soulmon V-Pet», casco com tela LCD, moldura por elemento base — cosmética, a posse é decidida no servidor, [07 §9.2](07-DADOS-E-SAVE.md)). Os seis anteriores — A–E e o redimensionável `SoulmonWidgetAdaptiveProvider` (widget F: quadrado, horizontal ou vertical; no Android 12+ o sistema troca o `RemoteViews` por tamanho sem acordar o app; REGISTRO §221), que nasceu no #542 e foi escondido no #548 — seguem REGISTRADOS no `AndroidManifest.xml` com `widgetFeatures="hide_from_picker"` (só `clear` e `vpet` não o têm): tirar um `receiver` apagaria o widget já colocado. A frase do widget novo sai por prioridade (fome → cocô → tarefa que falta → dia fechado → frase gentil; lógica pura em `WidgetAdaptive.kt`/`WidgetVpet.kt`, com JUnit em `android/app/src/test/`). | **Não fala com o servidor.** Lê `SharedPreferences` (`WidgetRenderer.PREFS_NAME`), gravadas pelo app pela ponte `SoulmonWidget` (`src/plugins/SoulmonWidgetPlugin.ts` → `plugins/SoulmonWidgetPlugin.kt`). O widget é sempre um espelho **de leitura**, e ele **não cobra** — guard em `src/plugins/widgetSemCobranca.contract.test.ts` (desde 20/09/2026 trava também `"0/"`, o traço e a frase de presença). **O widget É o visor (20/09/2026, `6affd501`, §30 D-F1…D-F6):** fundo `drawable/widget_bg.xml` = `<shape>` vidro `#071413` + anel `stroke` 3dp `#C68642`, raio 12dp em API 26–30 e `@android:dimen/system_app_widget_background_radius` em `drawable-v31/` (o launcher do Android 12+ recorta com ele); hex literais de propósito — RemoteViews não lê token e o widget NÃO tem tema. A criatura entra por `setImageViewBitmap` (`WidgetRenderer.setSprite`/`spriteBitmap`: decode cru com `inScaled = false` dos `sprite_*` em `drawable-nodpi/` e UMA reescala para `sizeDp × density`; 64dp nos widgets A/E, 48 no B, 32 nos C/D; cai em `setImageViewResource` se a decodificação falhar). Corações = `VectorDrawable` do `favorite` (`heart_full.xml` `#E9F5F2`, `heart_empty.xml` contorno `#AAB6B4` — nunca vermelho), energia `bar_on.xml` `#5FF3E0` / `bar_off.xml` vidro com contorno 1dp; texto `sans-serif-medium` 13sp/12sp `tnum` sem sombra; contador `taskCounter` só com ≥ 1 feita (`GONE` no zero — REGISTRO 13.16), B sem frase e D sem contador (exceções (b) do §30); escada de frases só em inglês e sem emoji (13.18). ⚰️ `pet_grid.xml`, `partner_area.png` e `ui_t_bg_01.png` **não existem mais**; ⚰️ "Don't forget about me today!" saiu do pool do widget D. |

Concorrência de escrita (dois aparelhos escrevendo em paralelo): **a [`ADR-004`](../adr/ADR-004-concorrencia-do-save.md) foi ADOTADA e implementada em 21/10/2026** (REGISTRO §163; antes era "Proposta, reavaliar depois do E0"). O contrato é ADITIVO: `save.js` guarda a revisão no METADATA da chave KV (`{ t, f, r, h }`; o valor segue sendo o state cru, então o rollback é inofensivo), devolve `revision` no GET e no POST, e um POST com `baseRevision` desatualizado recebe **409** `{error:'conflict', revision}`; POST sem `baseRevision` (cliente em cache) grava como antes e só loga. No cliente `src/utils/cloudSave.ts` envia `baseRevision` a partir de `lerRevisao(saveId)` (`src/utils/saveRevision.ts`, chave `soulmon-save-revision-v1`), **serializa os POSTs por `saveId`** (`filaDePosts`; sem isso o POST2 saía com a base velha e tomava 409 contra a escrita do PRÓPRIO aparelho) e trata o "envio em dúvida" (falha de rede com a base conhecida: um 409 `base+1` é lido como escrita própria e reenvia UMA vez). O 409 é reconciliado pelo cliente (`saveReconcileRun.ts`, carregado por `import()` fora do chunk de entrada): a nuvem vence, o local recusado vai ANTES para o anel `soulmon-backup-ring-v1` (`backupRing.ts`) e a pessoa vê um aviso calmo que aponta Configurações › Seus dados (tela "Restaurar backup"). Detalhe e réguas: [07 §3.3-A](07-DADOS-E-SAVE.md). **Não entrou:** o 412 para escrita sem base continua desligado, e o overlay desktop grava sem `baseRevision` (o celular reconcilia). Junto vieram, em 20/10/2026, a quarentena do save ilegível (`saveQuarantine.ts`), a carga degradada que não posta antes de ler a nuvem e o fim de sessão em dono único (`sessionReset.ts › encerrarSessao`, que `deleteAccount` também chama) — ver [07 §3](07-DADOS-E-SAVE.md).

A **[`ADR-006`](../adr/ADR-006-versionamento-do-esquema-do-save.md)** (número de versão no envelope do save, migrações nomeadas, fixture por versão) segue ACEITA desde 22/09/2026 (decisão do dono **#52**) e **não implementada** — plano em [`docs/PLANO-SAVE-SCHEMA.md`](../PLANO-SAVE-SCHEMA.md); a **[`ADR-005`](../adr/ADR-005-namespace-kv-unico.md)** (um namespace KV: manter como cache/estado, tirar o DINHEIRO para o D1) está no cabeçalho de cada ADR — o estado vive lá, não aqui. Em vez do envelope, o save evolui por **campo opcional + sanitizador + régua** (`saveCompat.contract.test.ts`, [07 §5.7](07-DADOS-E-SAVE.md)). Da mesma família: a lápide `del:done:` + 410 para conta apagada (`a6c1cd8a`, [07 §8.1](07-DADOS-E-SAVE.md)), cujo portão mora em **`_auth.js` › `authorizeSaveAccess`** (`gateTombstone`) desde `592e2c14` (login posterior à exclusão reabre: `auth_time` > `at`).

---

## 5. Onde vive cada regra

Este documento **não** repete as regras. A tabela abaixo diz só qual símbolo
decide, para que a leitura do doc de regras chegue ao código em um salto. As
regras em si estão em `02-REGRAS-DE-NEGOCIO.md`.

| Assunto | Dono (símbolo) | Arquivo |
|---|---|---|
| Virada do dia (corações, dia completo, folga da semana) | `computeDailyReset`, `dailyGoalFor`, `registeredForDay` | `src/utils/dailyReset.ts` |
| Cuidado (alimentar, carinho, concluir) | `careRules` (funções puras) + `careUpdaters` | `src/utils/careRules.ts`, `src/utils/careUpdaters.ts` |
| Onde os tetos de cuidado MORAM | `mergeCareCaps`, `feedTimesFor`, `rubHealFor` | `src/utils/careCaps.ts` |
| Dia do jogador (fuso fixo) | `playerDayKey`, `resolvePlayerDayAnchor` | `src/utils/playerDay.ts` |
| Dreno de cocô | `applyPoopDrain` | `src/utils/poopDrain.ts` |
| Item especial (coraçãozinho, Glitchtama) | `specialRefusal`, `applySpecialItem` | `src/utils/specialItemUse.ts` |
| Constância, escudos, marcos | `constancy`, `applyMissedDay`, `earnShield`, `habitTier` | `src/utils/habitRhythm.ts` |
| Triagem e execução de tarefa | `triageQueue`, `postpone`, `shrink`, `setFocus` | `src/utils/taskTriage.ts` |
| Tipos e TODAS as constantes do motor de tarefas | `HABIT_WEIGHT`, `HABIT_MILESTONES`, `MAX_DAILY_FOCUS`, `OVERCOMMIT_EFFORT`, … | `src/types/taskModel.ts` |
| Janela de Descanso e Sonhos | `recordNight`, `restConstancy`, `rollDream`, `DREAM_CATALOG` | `src/utils/restWindow.ts` |
| Rituais (check-in, semanal, recomeço) | `checkInPlan`, `weeklyReport`, `applyFreshStart` | `src/utils/rituals.ts` |
| Árvore de formas, HP máximo, requisitos | `FORM_REQUIREMENTS`, `MAX_HP_BY_FORM`, `getStageLevel` | `src/types/progression.ts` |
| Renascimento | `applyRebirth`, `rebirthRefusal` | `src/utils/rebirth.ts` |
| A Guilda (Bosque, fio, marés, Feira, resgate) | `BOSQUE_THRESHOLDS`, `raidHpFor`, `vistaDaGuilda`; no cliente `groveStageAt`, `observeGrove` | `functions/api/_coop.js` (constantes e estado), `functions/api/guild.js` (a resposta), `src/utils/guildRules.ts` (espelho), `src/utils/groveLocal.ts`; **nada vai ao `GameState`** |
| Masmorra | `buildDungeonWave`, `setDungeonDifficultyAtLeast`, `rollDungeonHeartDrop` | `src/utils/dungeon.ts` |
| Loja, missões, missões semanais | `ALL_SHOP_ITEMS`, `missions`, `forWeek` | `src/utils/shop.ts`, `missions.ts`, `weeklyMissions.ts` |
| Moedas (fronteira visual) | `bitsStyle`, `bitsStyleLight` | `src/utils/currencies.ts` |
| Vínculo (nível é DERIVADO, nunca salvo) | `bondLevelFor`, `meetsPvpBond`, `BOND_PVP_MIN_LEVEL` | `src/utils/bond.ts` |
| Palco do pet | `GROUND_Y`, `SlotId` | `src/utils/petStage.ts` |
| Oráculo (leitura + criação) | `generateOracle`, `composeSpritePrompts` | `src/utils/oracle.ts`, `src/utils/soulProfile/` |
| Áudio (sons · barramento · política) | `sounds`, `tocarNa`, `loudness` | `src/utils/sounds.ts`, `audioBus.ts`, `loudness.ts` |
| Áudio — assets de IA e trilha (desde `ee79fd44`, 21/09/2026, S16) | `ASSETS_DE_SOM`, `CAMADAS_DA_TRILHA`, `carregarAsset`, `playComAsset`, `ligarTrilha`, `pausarTrilha` | `src/utils/sonsAssets.ts` (manifesto + carga preguiçosa, só depois do gesto), `src/utils/trilha.ts` (liga/desliga/pausa; E0), `src/utils/sounds.ts` (`playComAsset`: asset se decodificado, senão procedural). Os ganchos de E0 no `App.tsx` são `handleSleep` (`pausarTrilha`/`retomarTrilha` conforme `isSleeping`) e `handleToggleSound` (único desde `980bc84c`; passado como `onToggleSound` à `SettingsPage`, grupo "Som", e ao `SettingsModal`). Regra em [02-REGRAS-DE-NEGOCIO.md](02-REGRAS-DE-NEGOCIO.md) §58-A. |

---

## 6. Idioma

**Inglês é a base; PT-BR é localização.** O par vem sempre pelo padrão
`language === 'pt-BR' ? … : …` escrito no ponto de uso, e o ponto único que
decide o idioma é `resolveLanguage` em `src/utils/i18n.ts`:

```ts
export function resolveLanguage(stored: string | null): Language {
  if (stored === 'pt-BR' || stored === 'en-US') return stored;
  const nav = typeof navigator !== 'undefined' ? (navigator.language || '') : '';
  return nav.toLowerCase().startsWith('pt') ? 'pt-BR' : 'en-US';
}
```

O valor persistido é a chave `LANGUAGE` (`soulmon-language`). O guard que impede
string só em português é `src/i18nSemPtSozinho.contract.test.ts`.

⚠️ **`src/translations/` e `src/contexts/LanguageContext.tsx` estão MORTOS.**
`LanguageContext.tsx` é o único importador de `translations/en.ts` e
`translations/pt.ts`, e **nenhum arquivo de produção importa
`LanguageContext`** — medido em 09/09/2026 com
`grep -rn "LanguageContext" src/ --include=*.ts --include=*.tsx`, cuja única
ocorrência fora do próprio arquivo é um comentário de teste
(`src/components/p5DiaCompleto.contract.test.ts`). Nenhum `LanguageProvider` é
montado em `src/main.tsx`. O dicionário de 157 linhas de cada lado não alimenta
nenhuma tela; quem escreve texto usa o ternário no ponto de uso. **Não escreva
texto novo nesses arquivos achando que ele aparece em algum lugar.**

---

## 7. Service worker, cache e CSP

| Peça | Onde | Regra |
|---|---|---|
| Service worker | `public/sw.js` | `CACHE_VERSION` mora nas **primeiras linhas** do arquivo e é a origem dos nomes `soulmon-static-<v>` e `soulmon-runtime-<v>`. **Desde 05/11/2026 há um terceiro cache, SEM versão no nome: o acervo de assets (`ASSET_CACHE` = `soulmon-assets-v1`, teto `ASSET_CACHE_MAX` **12000** entradas desde 30/11/2026, folga sobre o índice do pré-download; `prefetchIndex.contract.test.ts` impede o índice de encostar nele).** Todo `/assets/*` com HASH de conteúdo no nome (imutável; `temHash`) mora nele, então o bump de `CACHE_VERSION` não joga mais fora cenários, sprites e chunks que não mudaram (a internet ruim baixava ~100 MB de novo a cada bump); `activate` migra os `/assets/` com hash dos caches `soulmon-static-*` antes de apagá-los (`migrarParaAcervo`), poda os mais antigos acima do teto (`podarAcervo`; desde 30/11/2026 a poda só apaga o que NÃO está no `/prefetch-index.json` do deploy atual, e sem índice não apaga nada) e não apaga o `ASSET_CACHE`. **Quarto cache, de sons (`SOUND_CACHE` = `soulmon-sounds-v1`):** `/sounds/*` não tem hash no nome, então o índice pede `?h=<sha256 curto do conteúdo>`; só esse pedido grava (`guardarSom`, e troca a versão anterior do mesmo arquivo), `Range` offline é respondido por `fatiar` (o 206 que o `<audio>` espera) e o tema e as músicas em streaming (`/sounds/tema-*`, `/sounds/musica-*`) sem `?h=` passam direto à rede. **Asset ausente:** o Worker responde 200 `text/html` (fallback SPA) para `/assets/*` de deploy antigo; `semHtmlFalso` o troca por 404 de verdade e nunca o grava, para o import dinâmico falhar de forma reconhecível e `installChunkReloadHandlers` (§3) recarregar uma vez. Trocar o NOME dele (`v1` → `v2`) é o único jeito de esvaziá-lo de propósito. Ao mudar asset estático/HTML de forma incompatível, **abra o arquivo e some 1** — o número NÃO é repetido em documentação nenhuma, de propósito (já apodreceu três vezes). |
| Navegação | `public/sw.js` | **Network-first**: busca a rede primeiro e só cai no cache no `.catch`. É o que impede o bundle novo de ficar inalcançável. |
| O que pode entrar no cache | `public/sw.js`, `cacheavel` | Só resposta **`status === 200`** (desde `4a8b8049`: ⚰️ `res.ok` deixava passar um 206 de range request do `<video>` `.mp4` e o `Cache.put` lançava "Partial response … unsupported") **e** `type === 'basic'` **e** `!redirected` — as três fecham caminhos distintos de servir conteúdo de outra origem sob a nossa chave. |
| Precache do install | `public/sw.js`, `PRECACHE_URLS` | Só `/`, `/index.html`, `/manifest.json`, `/favicon-192x192.png` e, desde 20/09/2026 (`3e758a81`), os dois ícones do push `/push-large-192.png` e `/badge-96.png` (`PUSH_ICON`/`PUSH_BADGE`, usados nos handlers `message` e `push` — detalhe em [08-INTEGRACOES-E-DEPLOY.md](08-INTEGRACOES-E-DEPLOY.md) §2.6). **Nenhum JS/CSS**, para o install não conseguir fixar um bundle. **Nenhum `/sounds/*.webm`** (S6; `src/utils/sonsAssets.contract.test.ts` varre a lista): os áudios entram pelo ramo "outros recursos da mesma origem" — network-first, cópia em `RUNTIME_CACHE` — e só depois do primeiro `play*`. |
| Pré-download do acervo | `scripts/gerar-prefetch-index.mjs`, `src/utils/prefetchOnboarding.ts` | O passo `node scripts/gerar-prefetch-index.mjs` do `npm run build` grava `dist/prefetch-index.json` (`{v, built, essencial, resto}`) do que EXISTE em `dist/assets` com hash no nome (nunca lista à mão): `essencial` = todo o código (js/css/fontes) + arte de prédio/NPC/moldura/UI/fundo (por prefixo, `PREFIXOS_ESSENCIAIS`); `resto` = o demais e os sons de `dist/sounds`; chunk de dicionário de idioma (`ehDicionario`) fica de fora. O app o lê 5 s depois do 1º render (§3): Wi-Fi/ethernet = tudo, outra rede ou economia de dados = só o essencial (preferência: `PREFETCH_MODO`), 1–2 pedidos por vez com o navegador ocioso, até `FRACAO_QUOTA` (0,5) da quota de armazenamento. O módulo NÃO escreve cache: só provoca os pedidos, e o `sw.js` guarda. `public/_headers` serve `/prefetch-index.json` com `no-cache, no-store`, e `/catalogo-remoto/*` (D-48, skins e cenários sem APK) `no-cache` no manifesto e `immutable` nas artes. |
| Toque na notificação | `public/sw.js`, `PUSH_ART_PREFIXES` | Desde 29/11/2026 o ícone grande e o destino saem da TAG (`tipoDaTag`: `poop-`, `pet-pantry`, `meal-`, `foco-`, `task-`, `feira-`…; espelho de `functions/api/_pushArt.js`, travado por `tests/swNotificacao.test.ts`). O clique abre `/?src=push&dest=<tela>` (lista fechada `PUSH_DESTINATIONS`; o payload não escolhe URL) ou, com o app aberto, foca SÓ a janela do app (`/` ou `/index.html`; uma aba de privacidade ou termos não conta) e manda `NOTIFICATION_DEST` — quem recebe é `useDestinoDaNotificacao` (§3.2). |
| Assunção imediata | `public/sw.js` | `skipWaiting()` no install e `clients.claim()` no activate: o SW novo assume na PRIMEIRA carga. |
| Cabeçalhos HTTP | `public/_headers` | `/assets/*` `immutable` por 1 ano (o nome tem hash); `/index.html` e `/sw.js` `no-cache, no-store, must-revalidate`. |
| CSP | `public/_headers`, diretiva `Content-Security-Policy` | `script-src 'self' https://apis.google.com` + **cinco hashes `sha256-`** dos scripts inline do `index.html` (o 2º, a pele `data-ui`, é de 24/11/2026). Sem `unsafe-inline` e sem `unsafe-eval`. `style-src` precisa de `'unsafe-inline'` (o app usa `style={{}}` por causa do footgun 1). ⚠️ `https://apis.google.com` em `script-src` e `frame-src` **não é opcional**: sem ele o login com Google falha com `auth/internal-error`, sem mencionar CSP. |

**Réguas executáveis**: `src/deploy/swCache.contract.test.ts` (8 blocos: nome com
hash · precache sem bundle · navegação network-first · limpeza dos caches
antigos · `skipWaiting`/`claim` · cabeçalhos · o que o `CACHE_VERSION` ainda protege · o acervo de assets sobrevive ao bump) e `src/security/csp.test.ts`
(recalcula os hashes a partir do HTML da fonte **e** do `dist` servido e falha se
alguém editar um script inline sem atualizar a política — e, desde `592e2c14`,
exige **igualdade** do conjunto de hashes fonte ∪ `dist`, não só inclusão; o
comentário do `_headers` lista os CINCO na ordem). O terceiro hash mudou
em `a6c1cd8a` (gate de WebView com ramo Android × não-Android — [03 §2.1](03-FLUXO-DE-TELAS.md))
e de novo em `592e2c14` (o ramo Android exige `; wv)` no UA);
o `cacheavel` do SW ganhou teste direto, `tests/swCacheavel.test.ts`, e o
`manifest.json` ganhou régua contra o `index.html` (`src/deploy/manifest.contract.test.ts`).

---

## 8. Os footguns do `CLAUDE.md`

Estão escritos por extenso, com o dano medido de cada um, em
[../../CLAUDE.md](../../CLAUDE.md) §"Footguns (aprendidos a dor)". Aqui só a
lista, para você saber que existe o que procurar:

1. **`src/index.css` é o único CSS empacotado** — classe utilitária que não está lá não aplica nada.
2. **RemoteViews (widgets Android)** só suporta um punhado de views; `<View>` quebra o widget. ⚠️ O `CLAUDE.md` diz "`setImageViewResource` é confiável"; desde 20/09/2026 (`6affd501`) a criatura entra por `setImageViewBitmap` (bitmap já no tamanho em dp: 64dp a xxxhdpi = 256² × 4 B = 256 KB, conta do comentário de `spriteBitmap`), e `setImageViewResource` é só o fallback (§4).
3. **Build Android**: JDK 21 no CI, Kotlin `jvmTarget` 17, `compileOptions` re-pinados DEPOIS do `capacitor.build.gradle`.
4. **PNGs de 0 byte** no histórico do git. ⚠️ O `CLAUDE.md` ainda diz "o fundo do widget é vetor `pet_grid.xml`" — ⚰️ `pet_grid.xml` **não existe mais** desde 20/09/2026 (`6affd501`); o fundo é `widget_bg.xml` (§4).
5. **`useCallback` com deps certas** — lambda inline anula o `memo()` do `CompanionHUD`.
6. **Nada de side effect dentro de updater do `setGameState`** (StrictMode invoca 2×).
7. **O sandbox de dev não acessa a URL de produção** — teste local com `vite preview` + Playwright, semeando o `localStorage` por `addInitScript`.
8. **Sprites entram pelo alias `figma:asset/<hash>.png`** (mapa em `vite.config.ts`), com `assetsInlineLimit: 0`. ⚰️ Os 37 aliases `pkg@versão → pkg` do scaffold shadcn saíram do mesmo mapa em `4a8b8049` (#33; `git diff f02a3166..4a8b8049 -- vite.config.ts \| grep -c "^-      '"` → 37 — ⚠️ o comentário deixado no arquivo diz "38"); ficaram `class-system`, `sonner@2.0.3`, `lucide-react@0.487.0`, os dois `figma:asset` e `@`.
9. **Regra copiada = regra que diverge em silêncio** — o item mais longo, com o inventário datado do que ainda é cópia (em 10/09/2026: a derivação do `saveId`, em três árvores) e do que deixou de ser.
10. **Dois sistemas de tema no mesmo CSS** — `[data-theme]` (o do app) e o scaffold shadcn (`--foreground`/`--background`, preso no valor claro).

---

## 9. Os portões, e o que cada um pega

Rodar **antes de todo commit**:

| Comando | Escopo | O que ele pega — e o que ele NÃO pega |
|---|---|---|
| `npx tsc --noEmit` | `include: ["src", "tests"]`, `strict: true` (`tsconfig.json`) | Tipos do app e dos testes de raiz. **Não olha** `functions/`, `workers/`, `desktop/` nem `src/supabase/functions` (excluída). |
| `npx tsc -p tsconfig.server.json --noEmit` | `functions/**/*.js`, `workers/**/*.js`, `types/**/*.d.ts` | O código de **dinheiro, conta e save**, via `allowJs` + `checkJs` sobre o JSDoc que o servidor já escrevia. `strict: true` de propósito (sem `strictNullChecks` o TS não estreita união discriminada por `ok: true`). **Fora**: `**/*.test.js`, `scripts/`, `desktop/`. |
| `npm run portoes` (`scripts/portoes.mjs`, desde 30/09/2026) | os passos do `ci.yml` na MESMA ordem — integridade do `vendor/` (sha256 × `_provenance.json`), os três `tsc`, `vitest run` inteiro — mais o guard do manual (`docsManual` + `docsSemMentira`); `npm run portoes -- --build` acrescenta `npm run build`. Para no primeiro vermelho. | Substitui o CI enquanto o Actions está parado (abaixo). **Se o `ci.yml` mudar, mude o script junto** — não há teste que prenda os dois. Mesmo pré-requisito de máquina do `vitest`: `tests/convertToWebp.test.ts` ("arquivo somente-leitura") falha como root/administrador, porque root ignora `chmod` (`docs/HANDOFF-LOCAL-SEM-ACTIONS.md` §1). |
| `npx tsc -p desktop/tsconfig.json --noEmit` | `renderer/src/**/*.ts` | O overlay. `allowJs: true` + `checkJs: false` — o teste de contrato importa `functions/api/save.js` e sem isso o gate ficava vermelho por `TS7016`. |
| `npx vitest run` | ver §10 | Toda a suíte, incluindo os guards de fiação por AST, os contratos de deploy e de segurança, e os testes de paridade do desktop. Dois portões novos em `4a8b8049`: **`src/deploy/depsVivas.contract.test.ts`** (#33 — pacote de `dependencies` sem import reprova; allowlist com motivo obrigatório) e **`src/deploy/orcamentoDeBytes.contract.test.ts`** (#31 — lê `dist/` depois do `npm run build`: JS de entrada ≤ 250 KB, CSS ≤ 100 KB, imagem ≤ 400 KB, vídeo ≤ 800 KB, 0 `.png` em `dist/assets`; a dívida atual é NOMEADA em `DIVIDA_ATUAL` — `index.js` **906 777 B** (re-medido em 05/11/2026: 895 367 → 906 777, +11 KB, pelas formas alternativas e pela recuperação da forma atual sem arte; antes, em 04/11/2026, `entradaEnxuta.contract.test.ts` ganhou 2 sentinelas porque o pool de 280 BBs (`data/bbPool.ts`) e a cinemática de abertura (`IntroCinematica`) saíram da entrada por `import()`/`React.lazy`, 943 826 → 888 945 B no build limpo; o corte real segue sendo partir o `App.tsx`), `index.css` **208 770 B** (re-medido em 04/11/2026, +9,5 KB, o CSS é único e sem split) — ⚰️ `bg-forja.webp` saiu da dívida em 05/11/2026 (o fundo novo da Forja cabe no teto) e `intro-parede.mp4` saiu em 04/11/2026 (a intro virou 9 painéis em CSS); valores de 29/10/2026 abaixo: `index.js` **779 790 B** (re-medido em 29/10/2026, build limpo: 742 662 → 779 790, +37 KB, pelo lote da prévia de recompensa, tag de feito no rodapé, recap da evolução e pesadelo do sono automático — REGISTRO §188–§190; crescimento **justificado, não perdoado**, o corte real segue sendo partir o `App.tsx` e mandar Feira/Biblioteca para chunks; `index.css` **190 071 B**; `bg-forja.webp` 424 334 B entrou como dívida por ser pixel art denso) — ⚰️ valores anteriores: 652 255 B (⚰️ 641 016 até 22/09/2026: **re-medida com justificativa**, +11,2 KB acima da folga de 8 KB, pela execução das respostas do dono — o toast de desfazer (`UndoToast.tsx` + `completionUndo.ts`, snapshot de 11 campos) e os 6 emissores de `BondEvent` do `App.tsx`; crescimento **justificado, não perdoado**: a correção #2 continua sendo auditar o chunk de entrada), `index.css` 142 696 B, `evolution-bg.mp4`, `intro.mp4` — e o teste reprova arquivo novo acima do teto ou dívida que cresce mais que `FOLGA_JS_CSS = 8 KB`; desde `a6c1cd8a` a dívida de uma chave sem hash é do MAIOR arquivo com aquele nome — ⚰️ `find` pegava o primeiro `index-*.js`, de 438 B, e declarava a dívida paga). **Portões novos em `a6c1cd8a` (QA Rodada 1):** `src/deploy/versaoUnica.contract.test.ts` (uma versão só — `package.json` = `versionName` = `__APP_VERSION__`), `src/deploy/manifest.contract.test.ts` (`manifest.json` = `index.html`/tokens), `src/plugins/billingPbl8.contract.test.ts` (PL-8 Billing ≥ 8 e PL-9 alarme exato, lendo o fonte Kotlin/Gradle), `src/plugins/widgetNome.contract.test.ts` (o widget chama o pet pelo nome da Home), `src/ia.camposEnviados.contract.test.ts` (o DONO da fronteira "o que o cliente manda para a IA": lista fechada de chaves por rota e por arquivo chamador de `aiFetch`), `src/copy.semFomo.contract.test.ts` (proibição #15 por teste), `tests/indexHtmlGateWebView.test.ts`, `tests/swCacheavel.test.ts`, `tests/convertToWebp.test.ts` (o script de build ganhou `.d.mts`) — todos descritos em [`06-REFERENCIA/plugins-constants.md`](06-REFERENCIA/plugins-constants.md) › Guards. |
| `npm run build` | `vite build && node scripts/convert-to-webp.mjs && npx wrangler pages functions build --outdir=./dist/_worker.js/` | Compila o bundle, converte PNG→WebP **e reescreve as referências `nome-HASH.png` → `.webp` em todo JS/CSS/HTML de `dist/` antes de apagar os PNG** (desde 21/09/2026, decisão #32: `dist/` caiu de 123 MB para 24 MB; qualquer referência sobrando aborta com `exit 1` e o PNG fica — régua `src/deploy/orcamentoDeBytes.contract.test.ts`, que também trava 0 `.png` em `dist/assets`), e **compila as Pages Functions para dentro de `dist/`**. ⚠️ O `CLAUDE.md` descreve este comando só como "vite build + conversão PNG→WebP" — o terceiro passo está no `package.json` e não está lá. |

Guards novos em `592e2c14` (QA Rodada 2, todos em `npx vitest run`): `src/assets/artMaps.contract.test.ts` (id do domínio ↔ PNG nos mapas `*Art.ts`), `src/narrativa.superficies.contract.test.ts` (booklet, ficha, `public/*.html`, `android/**.kt`), `src/utils/regrasDeJogo.qaRodada2.test.ts` (o que a simulação contradisse, com os `it.todo` do dono #57–#62), e os guards da R1 fechados por mutação — `ia.camposEnviados` reprova `fetch` cru a rota de IA; `copy.semFomo` varre `src/utils/**`; `csp.test.ts` por igualdade; `depsVivas` com `SO_DEV`. Ver `06-REFERENCIA/plugins-constants.md`.

Desde 11/10/2026 o `ci.yml` roda os mesmos portões em **jobs paralelos** — `tipos` (os 3 `tsc`, um job cada), `vendor` (integridade do `vendor/class-system`), `testes` (`vitest run --shard=N/4`, 4 runners) — e um agregador `gate` que mantém o NOME antigo "tsc + vitest" (`needs` + `if: always()` + conferência de cada resultado), para a proteção de branch continuar valendo; nenhum gate foi afrouxado, e o `npm run build` não roda ali (o `android-build.yml` o roda na `main`). O laço interno rápido é `npm run gates` (`scripts/gates.mjs`: os 3 `tsc` em paralelo + `vitest run --changed origin/main`), e `npm run test:fast` / `test:shard` expõem as partes. O job `gate` **deveria** rodar os quatro primeiros na ordem
typecheck do app → do overlay → do servidor → `vitest`, mais um step de
integridade do `vendor/` (sha256 do blob contra `_provenance.json`). ⚠️ **Fato
datado: o Actions ficou parado por cobrança de 16/09 a pelo menos 22/09/2026**
(#48) — nesse período os portões só rodaram na máquina local. ⚠️ **Re-medido em 30/09/2026 (`docs/HANDOFF-LOCAL-SEM-ACTIONS.md` §1): segue parado** — nenhum run do `ci.yml` criado desde 16/09 teve `success` (`gh run list --workflow ci.yml --limit 1000 --json conclusion,createdAt -q '[.[]|select(.createdAt>="2026-09-16")]|{n:length,success:([.[]|select(.conclusion=="success")]|length)}'` → `{"n":294,"success":0}` em 30/09/2026; antes de 16/09 houve `success` — 158 no histórico do `ci.yml`); o último `success` do repositório foi o `docs-sync` de 15/09 (`gh run list --limit 1000 --json conclusion,workflowName,createdAt`, o primeiro `success` da lista). Desde então o portão de fato é **`npm run portoes`** (linha da tabela acima), e o merge sem CI está descrito no mesmo handoff (§3). ⚠️ O `CLAUDE.md` ainda escreve "roda no CI" (seção dos portões) e manda esperar o CI antes de mergear: sem runner, o `portoes` verde é essa espera. (O `docs/STATUS.md` de 30/09/2026 registra "Actions voltou? NÃO"; o repositório foi tornado público em 21/10/2026 e o Actions deveria ter voltado — `[a confirmar: gh run list --workflow ci.yml --limit 5]`, nada neste delta prova.) É por isso que
`gh run list --limit 5` virou a primeira linha do runbook do operador
([08 §3.3](08-INTEGRACOES-E-DEPLOY.md), [12 §7](12-COMO-MANTER.md)).

**Três portões que a QA Rodada 2 (22/09/2026) acrescentou ao método, fora do `npm test`:**

| Portão | Comando | O que pega |
|---|---|---|
| **Prova de vermelho por mutação** | mutar o alvo do guard (`sed` na constante/versão/símbolo) → `npx vitest run <guard>` → reverter (formato em `reviews/2026-09-22-qa-rodada-2/05-operador-governanca-r2.md` §2.2, `mutation.log` da rodada: `depsVivas`, `versaoUnica`, `manifest` — 3/3 ficaram vermelhos) | guard **tautológico** (verde por vazio, grep de texto que não lê o alvo) — a classe que a R1 achou em `billingPbl8` (prova que o texto mudou, não que compila) e `orcamentoDeBytes` (a dívida era parâmetro do teste). Toda régua nova nasce com a prova colada no PR |
| **Orçamento de tempo** | `node scripts/orcamento-de-tempo.mjs --rodadas 2` em máquina ociosa; baseline e dívida nomeada em [`docs/orcamento-de-tempo.md`](../orcamento-de-tempo.md) | teste que passa gastando > 25 % do `TEST_TIMEOUT_MS` (§10.2) — em 22/09: **4 casos de `src/components/ShopModal.canvas.render.test.tsx`** (29,7–33,5 %), 7 em atenção, 0 críticos. Não entra no gate de propósito (contenção mede a máquina) |
| **Git × ar** | o runbook do `soulmon-operador` (`curl` do `sw.js`, `index.html` e rotas admin; `wrangler deployments list`, `secret list`, `d1 migrations list`) | o que o repo **não prova**: secret ausente, migração não aplicada, worker não deployado. Em 22/09 achou as migrações D1 pendentes (1ª compra = 500) e dois secrets faltando — 3 rodadas antes tinham perguntado sem medir |

---

## 10. `vitest.config.ts` e o orçamento

### 10.1 O que a suíte inclui

```
src/**/*.test.ts · src/**/*.test.tsx
functions/**/*.test.js · workers/**/*.test.js
desktop/renderer/**/*.test.ts     ← os testes de PARIDADE do overlay
tests/**/*.test.ts                ← o que não mora em bundle nenhum (public/sw.js)
```

- **Ambiente padrão `node`.** Teste de render pede `jsdom` **por arquivo**, com o
  docblock `// @vitest-environment jsdom` na primeira linha.
- `environmentOptions.jsdom.url = 'http://localhost:3000/'` — sem isso a origem é
  opaca e `window.localStorage.getItem` fica `undefined`.
- O config **reusa os aliases do `vite.config.ts`** em vez de copiar a tabela
  (footgun 9): sem eles, todo componente com `figma:asset` morria em "Failed to
  resolve import".
- Ele também injeta `--no-experimental-webstorage` em `NODE_OPTIONS` antes de os
  workers nascerem: no Node ≥ 25 o `localStorage` global do Node **sombreia** o do
  jsdom e 28 testes ficaram vermelhos sem ninguém ter mexido no código.
- **Cobertura** (`--coverage`) inclui `functions/**/*.js` e `workers/**/*.js` de
  propósito: o código de dinheiro ficava fora do medidor.

`vitest.config.ts` (desde 09/12/2026, `setupFiles` = `vitest.setup.rateLimits.ts`, `vitest.setup.descritores.ts` e `vitest.setup.catalogos.ts`: os dois novos injetam nos testes, de forma síncrona, a tabela de descritores de elemento e os catálogos novos de cosméticos que o app carrega por `import()` antes do 1º render, §3); `vitest.config.ts` (11/10/2026): `maxWorkers` = todos os núcleos (`availableParallelism()`, ou `VITEST_MAX_WORKERS` para máquina compartilhada) — medido em 4 CPUs, 8m56 → 6m54 de parede; `isolate: false` NÃO ligar (479 testes vermelhos: estado vaza entre arquivos jsdom); `hookTimeout` = `TEST_TIMEOUT_MS` e `setupFiles: ['./vitest.setup.rateLimits.ts']`.

### 10.2 O orçamento (`vitest.budget.mjs`)

Dono ÚNICO do número, porque ele tem **dois leitores**: o runner (que o aplica) e
`scripts/orcamento-de-tempo.mjs` (que afere quem está perto dele). É `.mjs` para
os dois consumirem sem passo de compilação.

| Símbolo | Valor | Significado |
|---|---|---|
| `TEST_TIMEOUT_MS` | `15_000` | Piso de robustez, não conserto de lentidão. ~3× o pior caso pré-conserto observado. |
| `LIMIARES.atencao` | `0.10` | Quem paga custo de ambiente; só se observa. |
| `LIMIARES.divida` | `0.25` | Dívida NOMEADA — sem folga para o fator de contenção de 4,4× medido. |
| `LIMIARES.critico` | `0.50` | Conserto na ORIGEM, nunca subindo o teto. |

Passe de medição: `npm run orcamento`.

### 10.3 A infra de teste

| Arquivo | Para quê |
|---|---|
| `src/test/renderEnv.tsx` | Monta o componente **com o `index.css` real** e mede o estilo COMPUTADO — é a única forma de ver a fronteira JSX↔CSS do footgun 1. Duas limitações declaradas: jsdom ignora `@layer` (o helper **desembrulha** os blocos, o que muda a precedência), e não há layout (alvo de toque é medido pelo `width`/`height` computado). Autoverificação em `src/test/renderEnv.selfcheck.test.tsx`. |
| `src/test/tsAst.ts` | Carrega o compilador de TypeScript **fora** do orçamento de cada teste. **Sete** guards leem código de produção como AST — `playerDay.contract`, `spriteBirth.contract`, `spriteTuneUnseen`, `useDailyReset.rollover`, `assets.contract`, `x6Updaters.contract` e `activityCreate.contract` (`grep -rl "tsAst" src \| wc -l` → 7, em 10/09/2026); com o `import('typescript')` dentro do caso, ~490 ms do primeiro carregamento contavam contra o `testTimeout`. |

## Delta de 16/11/2026 (`b0c1e59c..6b7773143`): beta12 no APK, plugins e widgets Android, hooks novos e o portão antislop

> Estado: verificado em 16/11/2026 por doc-verificador. Fonte: `package.json`, `android/app/build.gradle`, `AndroidManifest.xml`, `android/app/src/main/java/com/soulmon/**`, `src/hooks/*`, `src/main.tsx`, `public/sw.js`.

**Versões.** `package.json`: `1.3.0-beta6` -> **`1.3.0-beta12`**. `build.gradle`: `versionCode 26` -> **`32`**, `versionName "1.3.0-beta12"` (12/11/2026: molduras remotas, widget sem moldura vertical, widget Companheiro, KeepAwake, alarme exato do foco). `public/sw.js` `CACHE_VERSION` = **`v262`** (era `v261`). Os números de §1.1/§1.3 acima (beta6, 26) são do delta anterior.

**Scripts de `package.json`.** `build` agora é `vite build && node scripts/convert-to-webp.mjs && node scripts/build-gm-pages.mjs && npx wrangler pages functions build ...`: o passo novo gera as páginas do GM como ARQUIVOS ESTÁTICOS (ver `08 §3`). Novo `antislop:check` = `bash scripts/antislop-check.sh`: a **catraca anti-slop** (compara o `slop-scan` da skill squad-antislop com `.antislop/baseline.txt`; só pode DESCER; `-- --write` regrava para baixo depois de uma limpeza; exit 1 se algum sinal subir).

**Plugins nativos novos** (registrados em `MainActivity.java` por `registerPlugin(...)`; lado JS em `src/plugins/*.ts`, todos com detecção de feature para APK antigo):

| Plugin Kotlin | Nome no Capacitor | O que faz |
|---|---|---|
| `SoulmonStepsPlugin` | `SoulmonSteps` | Passos de HOJE pelo Health Connect (REGISTRO §283): uma permissão só, `READ_STEPS`; agregado `COUNT_TOTAL` de 00:00 até agora; sem escrita, sem segundo plano, sem histórico. Nunca rejeita: falha vira `available=false`/`granted=false` e a camada de cima cai no contador do aparelho (`utils/steps.ts`). |
| `HealthRationaleActivity` | (activity, não plugin) | A tela de "por que pedimos" que o Health Connect exige (`ACTION_SHOW_PERMISSIONS_RATIONALE`, Android 13 e antes) e o alias `ViewPermissionUsageActivity` (Android 14+); só abre a política de privacidade e fecha. |
| `SoulmonReviewPlugin` | `SoulmonReview` | Avaliação na Play (Play In-App Review, dependência `com.google.android.play:review:2.0.2`). A API não diz se o painel apareceu: quem chama mede o tempo e cai em `openStore`. Nunca rejeita. Pedido controlado por `utils/playReview.ts` (chave `PLAY_REVIEW`). |
| `KeepAwakePlugin` | `KeepAwake` | Tela acordada durante a sessão do Foco (beta12, H): liga/desliga `FLAG_KEEP_SCREEN_ON`; mesma forma de `@capacitor-community/keep-awake`, sem dependência nova (`utils/keepAwake.ts`). |
| `SoulmonAlarmPlugin` (alterado) | `SoulmonAlarm` | Ganha `scheduleExactAlarm({id,title,body,atMs})` (resolve `{exact}`) e `canScheduleExactAlarms()`; só o aviso do fim do Pomodoro (beta12, I) pede o minuto exato com o app fechado (`setExactAndAllowWhileIdle`); sem a permissão "Alarmes e lembretes" cai no inexato. Lembrete comum continua inexato. |

⚠️ **Divergência registrada.** O manifesto voltou a declarar **`SCHEDULE_EXACT_ALARM`** (beta12, item I) e a permissão **`android.permission.health.READ_STEPS`**, mais `<queries>` para `com.google.android.apps.healthdata`. O `08 §2` (bloco "Alarme (PL-9)") e `docs/PLAY-DATA-SAFETY.md` ainda dizem que `SCHEDULE_EXACT_ALARM` foi REMOVIDA; o código manda e esses textos estão defasados. O próprio manifesto registra: declarar o uso na ficha de permissões de alarme da Play (timer/pomodoro) e preencher o formulário próprio de permissões de saúde. Quem decide a política é o dono (fila de decisões).

**Widgets Android (V-Pet e Clear) — novidades.**
- **Widget "Companheiro"** (beta12 A3): `SoulmonWidgetCompanionProvider` + `widget_soulmon_companion.xml` + `soulmon_widget_companion_info.xml`; o conteúdo do Cage com a criatura grande (`WidgetRenderer.renderCompanion`).
- **Widget Clear em dois layouts novos**: `widget_soulmon_clear_compact.xml` e `widget_soulmon_clear_vertical.xml` (vertical: texto abaixo, sem moldura).
- **Molduras remotas** (A1; plano em `docs/design/PLANO-WIDGET-MOLDURAS-REMOTAS.md`): `WidgetFrameStore` (parte pura `Policy` + disco `Disk`), `WidgetFramesSync` (baixa o manifesto e as imagens que faltam; só promove depois de host/esquema, teto de bytes, `sha256` e dimensão exata 576x384; escrita atômica `.tmp` + rename; GET sem cookie nem identidade) e `WidgetFramesSyncWorker` (sync diário, só com rede, até 3 tentativas). Ordem de resolução no render: cache válido -> drawable embutido (as 20 do APK) -> casco padrão; o renderer SÓ LÊ do disco. A lista fechada de ids saiu: o id só precisa ter a FORMA de um id (`Policy.isValidId`); posse/preço continuam no app e no servidor.
- **Sprite próprio no widget**: `WidgetOwnSprite` guarda uma cópia 256x256 em `filesDir` do sprite que o app mostra (URL mandada por `widgetOwnSpriteUrl`); sem arquivo cai no inicial. O bridge ganha também `widgetBgId` (cenário do V-Pet).
- Testes JVM novos/ampliados: `WidgetFrameStoreTest`, `WidgetAdaptiveTest`, `WidgetVpetTest`. `AlarmReceiver` trata `feira-missao-volta` como alarme de UMA vez (`ONE_SHOT_PREFIXES`; `utils/feiraNotificacao.ts`).

**Hooks novos em `src/hooks/`** (era 52 arquivos em 16/11/2026, `ls src/hooks | wc -l`): `useBalaoDica` (§333, agenda dos balões de dica; registro por aparelho em `BALAO_DICAS_VISTAS`), `useBalaoDouradoIgnorado` (§383, "ignorar 2x ou 5 s dispensa"), `useGroveAtaque` (o Bosque está sob ataque: `underAttack` do `claPlantio`; balão dourado do Bosque), `useLibraryMemory` (porta única dos "já vistos" e formas vistas; com provider lê/escreve o `GameState`, sem provider cai na chave local), `useOcioso` (gate "não está numa atividade", `utils/atividadeEmCurso.ts`), `useOfertaPendente` (a oferta da fila só entra na tela com o ócio e fica até ser dispensada), `usePlayerSearch` (§321, busca enquanto digita: debounce, cancela a anterior, cache por termo na sessão), `useReviewWatcher` ("Revisar meu Soulmon": 1 GET ao abrir e ao voltar; checagem a cada 2 min nos primeiros 10 min e a cada 10 min até 24 h). Alterados: `useDialogA11y` (modal com `data-dialog-top`, como a retrospectiva semanal, não é inertizado por aviso que monta depois), `useItemForm` (categorias vêm de `ACTIVITY_CATEGORIES` em `types/categories`), `useMailbox` (cartas de convite de amizade e de clã, §288/§358: `answerInvite`, `GuildLetterResult`), `useRegenAparencia`, `useSpriteGeneration`.

**Ciclo de vida.** `main.tsx` chama `installEmbedNetworkGuard()` (`utils/embedMode.ts`) ANTES de qualquer provider ou handler de crash: no `/embed` (demo do portfólio, sem termo) corta `/api/*` e beacon; fora do embed é no-op. `App.tsx` passa a montar `AppUpdateGate` (modal de atualização do app nativo, alimentado por `/api/app-config`), `PlayReviewModal`, `ReviewResultModal`, `StepGoalModal`/`StrollNowScene` (lazy; passos) e `watchModalLayer` (`utils/modalLayer`).

**Não coberto neste delta:** o resto do `App.tsx` (o diff é só de imports e ligações; o fluxo está no `03`); a árvore de pastas de §2 não foi recontada; `src/plugins/*.contract.test.ts` novos (`widgetBeta12`, `passosHealthConnect`...) estão listados só pelo nome.

## Delta de 17/11/2026 (`6b7773143..65ba36dc7`)

Sem módulo, rota nem dependência nova. `src/App.tsx` passa a importar `VESCA_OFFER_ELEMENT_IDS` (fila da Vesca só com elemento base, §468); `components/NeutroPotionPanel.tsx` foi apagado; `components/arena/conviteDueloArt.ts` ganha `conviteDueloFan` (reusa `play/TicketFan`, §470); `DungeonGame` recebe a prop `autoStart` (§470). O índice do chat (`functions/api/_chatKnowledge.data.js`) é gerado de `02`/`11` (`npm run gen:chat-kb`).

## Delta de 18/11/2026: widget grande da Home (REGISTRO §478)

**Widget "Soulmon: hoje"** (`SoulmonWidgetHomeProvider`, `res/xml/soulmon_widget_home_info.xml`, layouts `widget_soulmon_home*.xml`): vertical, alvo 4x5, redimensiona de 2x3 a 8x10. Topo = bitmap do V-Pet com o casco padrão (`WidgetRenderer.renderHome` → `vpetBitmap(..., defaultCasing = true)`); embaixo a lista de tarefas de hoje por `WidgetHomeTasksService` (`RemoteViewsService`, minSdk 26, um caminho só). O check é ImageView + fill-in em broadcast explícito; o provider aceita só id da lista de hoje ainda aberta e grava em `WidgetEventQueue` (SharedPreferences `soulmon_widget_events`). Decisões puras com JUnit: `WidgetHomeLayout.kt`, `WidgetHomeTasks.kt`, `WidgetEventQueue.kt`. **Continua sem falar com o servidor e sem regra de jogo no nativo:** o app drena a fila (`peekWidgetEvents`/`ackWidgetEvents` no plugin, `src/utils/widgetEvents.ts`) e paga pela regra do toque na Home (`src/utils/taskCompletionPay.ts`). Dados novos da ponte: `tasksJson` → `tasks_json` (`widgetTaskList`). Guards: `src/plugins/widgetHomeFila.contract.test.ts`, `src/plugins/widgetHomeGrande.contract.test.ts`.

**Adendo (hábitos, mesmo §478):** `tasks_json` traz `kind` (`task`/`habit`) e `lock` (hábito com etapas); a fila aceita `habit_done`; a drenagem paga hábito por `src/utils/habitCompletionPay.ts` (`applyHabitCompletion`, o mesmo updater do toque na Home) e descarta check de outro dia. Item da lista é identificado por `tipo:id` (`WidgetHomeTasks.Item.key`).

## Delta de 09/12/2026 (`34c8a1b0..3990a1eb3`): widgets Android (lote 1)

Continua valendo o desenho do delta de 18/11/2026: o widget **não fala com o servidor** e **não tem regra de jogo no nativo** (footgun 9). O que mudou desde então:

- **Home com duas abas (W-1 a W-3, 08/12/2026).** `SoulmonWidgetHomeProvider` ganha `ACTION_TAB` (além de `ACTION_CHECK`; extra `EXTRA_TAB`); a aba escolhida mora por widget em `SharedPreferences` (`home_tab_<id>`, `WidgetRenderer.homeTab`/`setHomeTab`, `WidgetAgenda.normalizeTab`: o que não é `agenda` é `todo`). **To Do** = `WidgetAgenda.todoRows` (Tasks e Habits em seções, seção vazia some); **Agenda** = `WidgetAgenda.agendaRows` ("Antes" e "Próximos"; abre no primeiro próximo por `firstNextIndex`; `allPast` mostra o rodapé "Nada mais hoje"). `WidgetHomeTasksService` desenha as duas listas.
- **Agenda e voz na ponte.** Chaves novas de `SoulmonWidget` (`src/plugins/SoulmonWidgetPlugin.ts`): `agendaJson` (→ `agenda_json`, de `widgetAgendaList`), `agendaDay` (→ `agenda_day`, o `playerDayIso` do app; `WidgetAgenda.isDay`) e `voiceJson` (→ `voice_json`, de `widgetVoiceJson`). Todas NOVAS: APK antigo ignora; ausente ou inválida = o plugin remove a chave. Agenda vazia ou encerrada abre o Planejar o dia pelo `intent-filter` `soulmon://planejar-dia` do `AndroidManifest.xml`.
- **Fila ganha compromisso, drenagem idempotente.** `WidgetEventQueue` aceita `KIND_APPT_DONE`/`KIND_APPT_UNDONE` (`appt_done`/`appt_undone`): o último toque do mesmo item substitui o anterior (pôr/tirar); teto `MAX_EVENTS`. No app, `applyWidgetEvents` (`src/utils/widgetEvents.ts`) é pura: ordena por `ts`, descarta `eid` já visto (`WIDGET_APPLIED_CAP`; registro em `STORAGE_KEYS.WIDGET_EVENTS_APPLIED`) e devolve `handled` (o que vai no `ackWidgetEvents`). `appt_*` só mexe no check do dia (`toggleDone`, não paga nada); `habit_done` de outro dia é ignorado. Quem chama é `drenarWidget` em `src/App.tsx`, trancado por `drenandoWidget`/`widgetAckPendente` (uma drenagem por vez: `peekWidgetEvents` → aplica → grava → `ackWidgetEvents`).
- **Falas pela personalidade (D-57).** `WidgetVoice` valida `voice_json`: só `pt`/`en`, só as chaves de `WidgetVoice.KEYS`, só string, com teto de itens e de tamanho; `pending` exige exatamente um `%s`. O que falhar cai no `string-array` do `strings.xml`.
- **Widget de lista desacoplado (D-56, #1626).** `WidgetRenderer.renderHome`: V-Pet em cima com a moldura e o fundo escolhidos (o mesmo bitmap do Cage) e as tarefas num card escuro separado (`drawable/widget_home_panel.xml`). `WidgetHomeLayout` decide só o que cabe: abaixo de `PET_MIN_HEIGHT_DP` o V-Pet sai e o layout vira `widget_soulmon_home_compact.xml`; `textSpec` escolhe o corpo do texto pela largura; a API 31+ recebe o mapa `SIZE_KEYS`.
- **Summon animado em todo widget (D-47, #1625).** V-Pet, Companheiro e o topo da Home usam o `ViewFlipper` de 2 quadros dos pequenos; o quadro 2 é o Soulmon respirando (`WidgetVpet.creatureBox`, `WidgetVpet.BREATH`). Régua: `src/plugins/widgetSummonAnimado.contract.test.ts`.
- **Widget só com o pet (D-99, #1703).** `SoulmonWidgetPetProvider` sai do `hide_from_picker`: sem fundo, o sprite preenche o widget (de 1x1 à tela toda) e cresce junto; idle de 2 quadros com afundamento proporcional à altura (`WidgetRenderer.renderPet`); o seletor mostra o próprio layout (`previewLayout` em `res/xml/soulmon_widget_pet_info.xml`). ⚠️ Divergência com o delta de 04/11/2026 acima: ele diz que o seletor oferece só DOIS (`Clear` e `Vpet`); hoje `hide_from_picker` está só em `adaptive`, `chat`, `soulmon_widget_info` (A), `screen` e `vertical` (`grep -l hide_from_picker android/app/src/main/res/xml/*`), então o seletor mostra também `Companion`, `Home` e `Pet`. O código é a fonte.
- **Rótulos e textos.** Os `android:label` dos receivers saem de `strings.xml` (`widget_*_label`) e as falas dos widgets são PT+EN (D-57), em `res/values/` (inglês, base) e `res/values-pt/`.
- **Testes JVM novos:** `WidgetAgendaTest`, `WidgetEventQueueTest`, `WidgetHomeLayoutTest`. Contratos de TS: `src/plugins/widgetHomeFila.contract.test.ts`, `widgetHomeGrande.contract.test.ts`, `widgetSummonAnimado.contract.test.ts`, `widgetVozDoJogo.contract.test.ts`, `widgetPtD57.contract.test.ts`.
- **Só `android/` exige APK novo:** os providers e as chaves acima não chegam por deploy web. A versão do APK está em [08](08-INTEGRACOES-E-DEPLOY.md).

**Não coberto neste delta:** os demais arquivos de `android/` e de `src/utils/` do diff (som, sprites, assinatura etc.); a tabela de pastas de §2 não foi recontada.

## Delta de 09/12/2026 (`34c8a1b0..8922e34a`): lote 4, arquitetura

Aplicado nas seções 1, 2, 3 e 7 acima; aqui o que tem de ficar junto para quem lê só o fim.

- **Versão e Android.** `package.json` `1.3.0-beta12` -> **`1.4.0-ea2`**; `android/app/build.gradle` `versionCode 32` -> **`34`**, `versionName "1.4.0-ea2"` (passou por `33` / `1.4.0-ea1` em 30/11/2026). `public/sw.js` `CACHE_VERSION` subiu seis versões no período (o número NÃO é repetido aqui, de propósito; abra o arquivo, §7). Dependências novas: `@capacitor/filesystem` e `@capacitor/share` (consumidas por `components/IndicacaoCodigo.tsx`); `android/build.gradle` força `androidx.core` 1.13.1 e `jvmTarget` 17 nos subprojetos; `capacitor.settings.gradle` passou a caminhos relativos. Tudo isso é `android/` ou plugin nativo: exige AAB novo.
- **Boot.** `src/main.tsx` não renderiza mais de imediato: espera catálogos lazy (`carregarCatalogosNovos`) e idioma extra (`carregarIdiomaExtra`), aplica o catálogo remoto do cache e só então monta `UiSkinProvider`/`GameStateProvider`; a splash sai depois do 1º render (§3). Motivo: o `GameStateProvider` lê o save no inicializador do estado, então tudo que o save pressupõe tem de existir antes (mesma razão da migração das chaves).
- **Bundle de entrada.** O `build` ganhou `node scripts/gerar-prefetch-index.mjs`; `vite.config.ts` ganhou o chunk `dados-entrada`; CSS de tela inteira saiu do `index.css` para `src/styles/lazy/` e `src/skins/home/` (§2.2). Contagens re-medidas em 09/12/2026: `src/utils/` 644, `src/components/` 440, `src/hooks/` 31, `src/contexts/` 5, `src/plugins/` 5, `functions/api/` 172 módulos, `workers/` 3, `desktop/electron/` 7, `desktop/renderer/src/` 8; `src/App.tsx` 11549 linhas; `src/index.css` 8399 linhas.
- **Service worker (`public/sw.js`).** Acervo de assets com teto 12000 e poda guiada pelo índice; cache de sons com `?h=` e resposta a `Range` offline; 404 verdadeiro no lugar do HTML falso de asset ausente; ícone, imagem e destino da notificação pela TAG (§7).
- **Desktop.** Modo app (moldura de celular, `dist:steam-app`) e login Google pelo navegador do sistema (§1.2). `desktop/renderer/src/care.ts` e `menu.ts` mudaram só em pontos finos (adaptador de cuidado; a regra continua em `src/utils/`).
- **Hooks.** Novos: `useBBExclusivo`, `useDestinoDaNotificacao`, `useSwipeNav`, `useVescaSurveyAuto`, `useWindChime` (§3.2). Alterados: `useDialogA11y` (o ✕ do medalhão e o encaixe do "i" da moldura seguem vivos sob um `inert` de tela interna), `useItemForm` (criação nasce SEM dia marcado; edição lê o item), `useMailbox` (cartas locais de compra, `pendentesViramCartas`; releitura do saldo e da skin de widget de beta depois do resgate), `usePresentationQueue` (`skip`: pula o item só nesta abertura, sem `onDismiss`, e o evento volta na próxima), `useSpriteGeneration` (cristal da evolução: `onCrystalFailure`, `formas`), `useRegenAparencia` (arte da forma anterior como referência).
- **Fora de meu escopo neste lote:** `functions/api/*` (rotas e módulos `_*.js`, que são do `08`), o esquema do save (`07`), e o diff de `src/components/` e `src/utils/` (função por função, `06`); os widgets Android estão no Delta de 09/12/2026 (lote 1) acima.
