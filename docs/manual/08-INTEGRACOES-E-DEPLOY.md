# Integrações e deploy

> **Dono:** doc-redator-arquitetura · **Data:** 29/12/2026 (delta `c8c639d0..8aba8c29`); anterior: 09/12/2026 (lote 4: delta `34c8a1b0..HEAD` ao fim: `observability`, versão do Android, `gen-fail`, membership e RTDN, reset geral, guarda de regressão do save, sw/prefetch) · anterior: 09/11/2026 (delta `5229b1be..62f204e1b`: §0.1 `FEEDBACK_*`/`RESEND_API_KEY` e o binding `FEEDBACK_RL`; §1 27 rotas (`feedback`, `focus-journey`, `gm-carta-teste`) e `/gm/carta`; §2.8 molduras do widget como produto permanente; §2.15 `/gm/*` e o aviso do `run_worker_first`; §3.2 `wrangler.jsonc` (`ratelimits`, `SIMULADOS_FORMAS_ON`); §3.4 `1.3.0-beta6` / `versionCode` 26, AAB sem assinatura, widgets novos; §3.6 acervo de assets; §5 `PRIVACY_VERSION` `2026-11-09` e a política de passos pelo Health Connect); anterior: 02/11/2026 (delta `8649fa426..5229b1be`: §0.1 `ONBOARDING_VELADO*`; §1 24 rotas (`free-rookie`, `velado-teste`) e os módulos `_velado`/`_strays`/`_hexsmith`/`_essenceShop`/`_conquistas`/`_mercMission`/`_libraryAck`/`_freeGen`/`_formHistory`/`_claDiretorio`/`_rankIndex`, `EntitlementIlegivelError`; §2.3-A NOVA; §2.10 `buy-essence`; §2.11 desgarrados/forms/índice de rank; §2.11-B NOVA); anterior: 29/10/2026 (delta `f3acead1..b93f75e93`, 1092 commits — `git rev-list --count f3acead1..HEAD`: §0 `wrangler.jsonc` ganhou `vars` e a §0.1 NOVA lista os interruptores/listas por nome; §1 as rotas passam de 15 para 22 mais as páginas `/gm/*`; §2.2 reserva Gemma no Workers AI e as cotas de IA; §2.3 `Gerar de novo` paga, chroma-key e `ip-hash`; §2.7 o cron `*/30` e a agenda de cocô; §2.8 assinatura cosmética e o kill-switch de compras; §2.10 beta-full; §2.11 duelo v3 por `taps`, reroll e apelido; §2.11-A Feira do Chefe LIGADA em 29/10/2026 e os prédios do clã; §2.13 a exclusão anonimiza o vínculo da compra; §2.14 NOVA `/api/rtdn`; §2.15 NOVA rotas do GM e do beta; §3.3 o CI em jobs paralelos e o Actions de volta; §3.4 pacote `com.soulmon`, `versionCode` 22 e a Play; §5 re-aceite); anterior: 11/10/2026 (delta `e71061b8..f3acead1`: `/api/transcribe` exige ID token Firebase (fail-closed, 503 sem `FIREBASE_PROJECT_ID`); `workers/push-scheduler.js` com ritmo das refeições (deploy manual); Capacitor 8.4.3 pede APK novo); anterior: 30/09/2026 (delta `3532ccf5..bcfe7ca6`: §5 Termos §8 — Travessias opcionais, `TERMS_VERSION` `2026-09-30`); anterior: 30/09/2026 (sincronização `ae366480..5edfcfba`: §2.3 `subscribeAuthState`; §2.10 log `admin_denied` e a re-consulta do papel de admin; §2.11 o **duelo fantasma** (`duelStart`, `match` com `forfeit`/`cheers`, módulo `_duel.js`); §2.13 textos de `NOT_INCLUDED` em inglês; §3.3 e §4 o Actions segue parado, `npm run portoes` e o handoff local; §3.4 `strings.xml` inglês primeiro); anterior: 29/09/2026 (sincronização da Guilda, delta `38c3ccb5..b657a340`: §1 15ª rota `/api/guild`; §2.11 as ações `coop*` viram aliases; §2.11-A NOVO — a Guilda (rota, segredo `GUILD_MEMBER_SECRET`, famílias de chave e TTL, exclusão e exportação); §2.12 seis eventos `guild_*`; módulos `_coop.js`/`_profile.js`); anterior: 22/09/2026 (3ª sincronização do dia, delta `cd66940f..cf6315e1`: §2.8 **as migrações D1 foram APLICADAS em produção** (#65, com a nota do `0002` marcado porque a coluna já existia) e a 1ª compra da Play não dá mais 500; §2.10 a rota `action=rebirth-reset` (#62); §4 as linhas de secret atualizadas com o que o dono respondeu (#66, #67, #63b) e a do D1 riscada; anterior: 2ª sincronização do dia, delta `a6c1cd8a..592e2c14`, QA Rodada 2: §1.1 lápide em `_auth.js` + `_coop.js`, §2.5/§2.6 `Authorization` e `saveIdAutorizado`, §2.7 `AGE_DAY_BASE_UTC` e as copies trocadas, §2.8 ack pelo JS após o verify + D1 sem fallback, §2.10/§2.11 410, §2.13 reabertura/coop/export por pid, §3.5 e §4 secrets MEDIDOS no ar em 22/09) · **Estado:** verificado em 02/11/2026 por doc-verificador (sincronizado até 5229b1be); anterior: verificado em 29/10/2026 por doc-verificador (delta `f3acead1..b93f75e93` — cada afirmação nova relida no fonte: `functions/api/*.js`, `functions/gm/*.js`, `workers/push-scheduler.js`, `wrangler.jsonc`, `android/app/build.gradle`, `AndroidManifest.xml`, `.github/workflows/ci.yml`, `migrations/0003_rtdn_messages.sql`; Actions re-medido por `gh run list`); anterior: verificado em 01/10/2026 por doc-verificador (delta `bcfe7ca6..e3d55bb8` — §3.6 relido contra `git diff bcfe7ca6..e3d55bb8 -- public/sw.js`: só a linha `CACHE_VERSION` andou; o §3.6 não repete o número de propósito, nenhuma linha mudou); anterior: verificado em 27/09/2026 por doc-verificador (delta `78ef5367..c510c7e4` — §3.6 os dois bumps do delta conferidos com `git log -p 78ef5367..c510c7e4 -- public/sw.js`: `CACHE_VERSION` v167 → v169, um por commit, só a linha do bump — §3.6 não repete o número de propósito, então nada mudou no corpo); anterior: verificado em 24/09/2026 por doc-verificador (delta `c7bca6d0..78ef5367` — §3.6 os sete bumps conferidos com `git log -p c7bca6d0..78ef5367 -- public/sw.js`: `CACHE_VERSION` v160 → v167 em 7 commits, só a linha do bump); anterior: verificado em 22/09/2026 por doc-verificador (delta `cd66940f..cf6315e1` — `migrations/README.md`, `functions/api/entitlements.js` (ramo `rebirth-reset` + 409 `rebirth-not-found`), `_entitlements.js` › `resetSpriteLifetimeOnRebirth` e as respostas #63b/#65/#66/#67 de `PERGUNTAS-DO-DONO.md` conferidos); anterior: verificado em 22/09/2026 por doc-verificador (delta `a6c1cd8a..592e2c14` — as seções acima conferidas contra `_auth.js`, `_accountTombstone.js`, `_coop.js`, `subscribe.js`, `fcm-subscribe.js`, `push-scheduler.js`, `BillingPlugin.kt`, `playBilling.ts`, `_entitlements.js`, `account.js` e `05-operador-governanca-r2.md` §1; anterior no mesmo dia: delta `f4086ce0..a6c1cd8a`, QA Rodada 1 — §2.5/§2.6 (`pushidx`, `res.ok`), §2.7 (D0 `null`), §2.8 (`billing-ktx` 8.3.0), §2.10 (404, tier derivado), §2.12 (`invite`, `active_days`, `notes`), §2.13 (410, ordem, sprites), §3.3 (Actions parado — fato datado), §3.4 (`__APP_VERSION__`, alarme exato), §3.6 e §4 conferidos símbolo a símbolo contra `build.gradle`, `BillingPlugin.kt`, `SoulmonAlarmPlugin.kt`, `AndroidManifest.xml`, `functions/api/*.js`, `public/sw.js`; anterior: delta `f02a3166..4a8b8049`, execução das respostas #11–#39 — §0, §1, §2.5, §2.6, §2.10, §2.12, §2.13, §3.3, §3.4 e §4 conferidos símbolo a símbolo; anterior: delta `9f4e5a7a..f9faf7a7`, QA geral — só as passagens que o diff tocou, conferidas por grep; anterior: §3.6, delta `5ac3d351..8d318529`, som/S16 — os quatro bumps do dia conferidos com `git log --format=%h 5ac3d351..73be1a2f -- public/sw.js`; `980bc84c` deu o quinto, v155; o resto: sincronizado com `dc72579e..9875477b` em 21/09/2026 por doc-redator-arquitetura; conferido em `5ac3d351`)
> **Estado:** verificado em 29/12/2026 por doc-verificador (só as passagens do delta c8c639d0..8aba8c29); anterior: escrito em 09/12/2026 por doc-redator-arquitetura, verificado em 09/12/2026 por doc-verificador (lote 4); anterior: verificado em 09/12/2026 por doc-verificador (lote 1: delta 34c8a1b0..3990a1eb3, áreas Hunt/DreamScene/Hoje/dia atípico/codigos de criador/Strolls/widgets/voz; demais áreas do delta pendentes); anterior: verificado em 16/11/2026 por doc-verificador (delta `b0c1e59c..6b7773143`, só o Delta de 16/11/2026 ao fim, conferido símbolo a símbolo contra o fonte); anterior: verificado em 09/11/2026 por doc-verificador (delta `5229b1be..62f204e1b` conferido símbolo a símbolo contra o fonte; só o que o diff tocou); anterior: verificado em 30/09/2026 por doc-mantenedor (delta `3532ccf5..bcfe7ca6`, só a linha Termos do §5, conferida contra `public/termos.html` §8 e `consent.ts` › `TERMS_VERSION`; sem verificador independente — subagentes `doc-*` não registrados); anterior: verificado em 30/09/2026 por doc-verificador (delta ae366480..5edfcfba — 18 ações e 771 linhas de `community.js`, `duelStart`/`match`, `_duel.js`/`_duel.d.ts`, `admin_denied`/`logAdminDenied` e motivos, `NOT_INCLUDED`/`plan()` de `account.js`, `subscribeAuthState`, `scripts/portoes.mjs`, claim do CI re-medido por `gh run list`); anterior: verificado em 29/09/2026 por doc-mantenedor (sem a ferramenta Agent nesta sessão: verificação própria, símbolo a símbolo por `grep` contra o fonte — exports de `_coop.js`/`guild.js`/`_profile.js`, módulos novos de `src/`, constantes e chaves de KV; delta `38c3ccb5..b657a340`, só as seções tocadas; `docsManual`/`docsSemMentira` verdes)
> **Sincronização:** 09/12/2026, delta `34c8a1b0..3990a1eb3` (lote 1: moldura remota do widget, imagem do push FCM, códigos de criador D-102), só o Delta de 09/12/2026 ao fim; doc-redator-arquitetura; Estado recarimbado pelo `doc-verificador` (lote 1).
> **Verificação:** `npx vitest run src/deploy src/security functions/api workers` — em especial `src/deploy/appUrl.contract.test.ts` (as quatro fontes da URL), `src/deploy/firebaseNoBuild.contract.test.ts` (o `.env.production` versionado), `src/deploy/swCache.contract.test.ts`, `src/security/csp.test.ts`, `src/security/transcribe.contract.test.ts`, `workers/pushCopy.parity.test.js` e `workers/vapid.parity.test.js`.
> **Não cobre:** o esquema do save e as chaves de storage (→ [07-DADOS-E-SAVE.md](07-DADOS-E-SAVE.md)), a arquitetura e os portões (→ [05-ARQUITETURA.md](05-ARQUITETURA.md)), as regras do jogo (→ `02-REGRAS-DE-NEGOCIO.md`), função por função (→ `06-REFERENCIA/`).
> **Precedência:** código > teste > `CLAUDE.md` > este documento. Onde discordarem, o código está certo e este doc tem defeito.

---

## 0. Regra deste documento: nenhum VALOR de credencial

Abaixo aparecem **só o NOME da variável e ONDE ela mora**. Nenhum valor, nem
"parcial", nem "só o começo". Os três lugares onde credencial mora neste
projeto:

| Lugar | O que vai lá | Como se define |
|---|---|---|
| **`wrangler secret`** (Cloudflare Pages → Settings → Environment variables) | Tudo que é segredo de servidor. | `wrangler secret put <NOME>` — ou o painel. |
| **`wrangler.jsonc` → `vars`** | Variável de runtime **pública** (em 29/10/2026: `FIREBASE_PROJECT_ID`, `FIREBASE_API_KEY` e `FIREBASE_AUTH_DOMAIN` — a config WEB do Firebase, pública por desenho e igual à de `.env.production`, lida só pelas páginas `/gm/*` — e `SIMULADOS_ON` = `"1"`; em 10/09/2026 era só `FIREBASE_PROJECT_ID`). Mora no arquivo, e não no painel, porque **variável comum é substituída pelo conteúdo do arquivo a cada `wrangler deploy`** — posta só no painel, o próximo deploy a apagaria e o servidor voltaria ao modo aberto em silêncio. |
| **`.env.production`** (COMMITADO) | As quatro `VITE_FIREBASE_*`, que são **públicas por design**: o Vite as inlina no bundle que todo visitante baixa. |

⚠️ **Produção é um WORKER, não Pages** (achado do `soulmon-operador` na etapa 6 do QA geral, 21/09/2026 — [`PLAY-LANCAMENTO.md`](../PLAY-LANCAMENTO.md) §E): o `wrangler.jsonc` da raiz chama-se `soulmon` e a URL é `soulmon.mateus-sprnd.workers.dev`. O caminho no painel é **Workers & Pages → soulmon → Settings → Variables and Secrets** (ou `npx wrangler secret put <NOME>` na raiz), e uma **variável comum posta no painel some a cada `wrangler deploy`** — por isso o checklist manda **tudo como secret**: `ENTITLEMENTS_ADMIN_KEY`, `COURTESY_MAX_ACCOUNTS`, `METRICS_ADMIN_KEY`, `SEASON_ADMIN_KEY`, as da Play e `GROQ_API_KEY`. "Pages" nas linhas abaixo é herança de texto, não o painel de hoje.

⚠️ **Por que `.env.production` é commitado** (`.gitignore` tem `!.env.production`):
as `VITE_*` são inlinadas em **BUILD**, não lidas em runtime. Como o CI builda de
novo a cada push sem o `.env` da máquina do dono, um deploy manual correto era
desfeito ~1 min depois pelo build do CI, e **o login morria em produção a cada
push** — medido em 07/09/2026: deploy 19:51:16, build do CI 19:52:19, login
quebrado. Régua: `src/deploy/firebaseNoBuild.contract.test.ts`, que exige que o
arquivo esteja versionado, traga as QUATRO variáveis com valor, **não** carregue
nada de servidor, e que os quatro nomes batam com o que `src/utils/auth.ts` lê.

### 0.1 Interruptores, listas e ajustes — só o NOME (29/10/2026)

Tudo abaixo é lido de `env.<NOME>` no servidor; nenhum valor entra neste documento (§0). Os que
"ligam" aceitam `1`/`true`/`yes`/`on`/`sim` (`_killSwitch.js` › `flagOn`); qualquer outro valor é desligado.
O runbook de operação é [`BETA-CONTINGENCIA.md`](../BETA-CONTINGENCIA.md) §0 — lá eles são `wrangler secret`.

| Nome | O que faz | Quem lê |
|---|---|---|
| `BETA_CLOSED` + `BETA_EMAILS` | Beta fechado: com `BETA_CLOSED` ligado, e-mail fora de `BETA_EMAILS` recebe **403 `beta-closed`** em save, IA, compra e inscrição de push; desligado (estado desde o lançamento público de 07/12/2026), ninguém é trancado, IA inclusive. A mesma lista dá o **beta-full**: o e-mail listado enxerga o plano pago sem comprar (derivado na leitura, nunca gravado em `ent:`). | `_betaAccess.js`, `_betaFull.js`, `_auth.js` › `authorizeSaveAccess`, `_aiGuard.js` |
| `OPEN_TEST_UNTIL` (constante em `_betaAccess.js`) · `OPEN_TEST_OFF` (var) | Janela aberta de teste (§317): até 27/11/2026 00:00 -03:00 qualquer e-mail verificado passa do portão do beta e vira beta-full; `OPEN_TEST_OFF=1` encerra antes, sem deploy de código. Nenhuma KV nova, nenhuma escrita extra. | `_betaAccess.js`, `_betaFull.js` |
| `BILLING_DISABLED` | Loja fechada: comprovante novo ou de outra conta → **503 `billing-disabled`**; restaurar o que a conta já tem passa. | `billing.js` › `recusaSeLojaFechada` |
| `CHAT_DISABLED` | `/api/chat` → **503 `chat-disabled`** antes de gastar cota. `GET /api/config` expõe `billingDisabled`/`chatDisabled` para a UI esconder os botões. | `chat.js`, `config.js` |
| `SPRITE_DISABLED` · `SPRITE_REGEN_DISABLED` | `/api/generate-sprite` → **503 `sprite-disabled`**; o segundo desliga só o "Gerar de novo" pago (**503 `sprite-regen-disabled`**), antes de qualquer débito. | `generate-sprite.js` |
| `CRASH_DISABLED` | `/api/crash` responde **202 `{ ok, disabled: true }`** sem gravar. | `crash.js` |
| `IP_HASH_SALT` | Sal do hash de IP do antiabuso (o IP nunca é gravado): `IP_LIMITS` = 3 contas novas e 4 sprites por ip-hash/dia, **429** acima. Sem o sal nada é calculado. | `_ipHash.js` › `takeIpQuota`, `save.js`, `generate-sprite.js` |
| `ADMIN_PUSH_TARGET` | Para onde vai o alerta FCM ao dono quando o teto global de IA cruza 80 % (1×/tipo/dia); exige também `FIREBASE_SERVICE_ACCOUNT`, senão só log. | `_adminAlert.js` |
| `CHAT_MODEL` · `GEMINI_CHAT_MODEL` | Troca de modelo do chat sem deploy (padrão Groq `GROQ_MODEL_DEFAULT` = `openai/gpt-oss-120b`; reserva Gemini `GEMINI_MODEL` = `gemini-3.5-flash-lite`). | `_llm.js` |
| `SPRITE_MODEL` · `SPRITE_QUALITY` · `SPRITE_GEMINI_IMAGE` | Modelo do sprite (`alpha` padrão · `flare` · `soul`), qualidade (padrão `low`) e a chave do Gemini de IMAGEM, que só liga com `SPRITE_GEMINI_IMAGE` **e** `GEMINI_API_KEY` (chave de outro projeto). | `generate-sprite.js` › `spriteModel`/`spriteQuality` |
| `RTDN_AUDIENCE` · `RTDN_PUSH_SA_EMAIL` | Audience e service account do Pub/Sub push das notificações da Play (§2.14). | `_pubsubAuth.js`, `rtdn.js` |
| `FEIRA_CHEFE_DESDE` | Data `AAAA-MM-DD` (UTC) em que o Chefe e o Desafio da Feira existem. **Se for uma data válida, manda sobre a constante** `FEIRA_CHEFE_DESDE` de `_feira.js` (hoje `2026-10-29`, ligada); uma data no futuro desliga sem deploy de código (`feiraLigada`). | `_feira.js`, `guild.js` |
| `ONBOARDING_VELADO` · `ONBOARDING_VELADO_TESTERS` (01/11/2026) | Interruptor do Onboarding Velado (forma BB), **desligado por padrão**: ligado, `bbRefusal` recusa o BB no Duelo PvP e na Guilda (**`bb-locked`**) e `GET /api/config` expõe `onboardingVelado`. A lista é de **HASHES** (sha256 de `velado-tester:<e-mail normalizado>`), nunca e-mail; o cliente soma global OU tester. | `_velado.js`, `config.js`, `velado-teste.js` |
| `SIMULADOS_ON` | Liga os usuários simulados (no `vars` do `wrangler.jsonc`, valor `"1"`). | `_simulados.js` |
| `RESEND_API_KEY` (secret) · `FEEDBACK_FROM` · `FEEDBACK_TO` · `FEEDBACK_DISABLED` | O e-mail do modal de feedback da Home (04/11/2026): sem a chave, ou se o envio falhar, a mensagem JÁ está guardada na KV e a resposta continua `ok` (`delivered: 'stored'`); `FEEDBACK_FROM` precisa ser remetente de domínio verificado no Resend; `FEEDBACK_TO` troca a caixa de revisão (padrão `soulmon.revisor@gmail.com`); `FEEDBACK_DISABLED` é o kill-switch. | `feedback.js` |
| `FEEDBACK_RL` (BINDING, não variável) | Workers Rate Limiting nativo, declarado em `ratelimits` no `wrangler.jsonc` (`namespace_id` `1001`, 5 por 60 s; `period` só aceita 10 ou 60): limite por hash de IP que vale ENTRE isolates — a regra WAF do painel não vale em `workers.dev`. Sem o binding (dev/teste) só valem os amortecedores do isolate (`_rateLimit.js`). | `feedback.js` |
| `RL_4`, `RL_6`, `RL_10`, `RL_20`, `RL_30`, `RL_60`, `RL_120`, `RL_600` (BINDINGS) | O mesmo binding nativo, um por teto em 60 s (`namespace_id` `1002`–`1009`), somado ao teto por isolate por `takeTokenShared`. Janelas maiores que 60 s (convites, pedidos de clã, `review-post`, `feedback`) seguem como antes. | `_rateLimit.js` |

---

## 1. As rotas `/api` (Cloudflare Pages Functions)

São **27** rotas de `functions/api/` (`grep -lE "export (async function|const|function) onRequest" functions/api/*.js`; eram 15 em 29/09/2026; 22 em 29/10/2026; 24 em 01/11/2026 com `free-rookie` e `velado-teste`; desde 04/11/2026 +`feedback`, +`focus-journey` e +`gm-carta-teste`), mais três PÁGINAS GM em `functions/gm/` (`soulmons`, `rift` e `carta`) e o `assetlinks`. Os arquivos `_*.js` são módulos internos, sem rota.

| Rota | Métodos | Arquivo |
|---|---|---|
| `/api/account` | `OPTIONS`, `ANY` (`?action=export` · `POST ?action=delete-request` · `POST ?action=delete-confirm`) | `account.js` |
| `/api/billing` | `OPTIONS`, `POST` (`?action=verify[&provider=play\|steam]`) | `billing.js` |
| `/api/chat` | `OPTIONS`, `POST` | `chat.js` |
| `/api/community` | `OPTIONS`, `ANY` (desde 01/11/2026 +`strays`, `strayStatus` e `forms`; antes 21 ações, 5 delas aliases `coop*`) | `community.js` |
| `/api/config` | `OPTIONS`, `GET` | `config.js` |
| `/api/crash` (NOVA) | `POST` (relatório anônimo), `GET` (dono, `X-Metrics-Key`) | `crash.js` |
| `/api/entitlements` | `OPTIONS`, `GET`, `POST` (`?action=spend` · `?action=ad` · `?action=grant` — cortesia do dono, desde `42b07bec` · `?action=rebirth-reset` · `GET ?action=beta-full`) | `entitlements.js` |
| `/api/fcm-subscribe` | `OPTIONS`, `POST`, `DELETE` | `fcm-subscribe.js` |
| `/api/feedback` (NOVA, 04/11/2026) | `OPTIONS`, `POST` (anônimo: mensagem de feedback/sugestão/bug do modal da Home; limite `FEEDBACK_RL`), `GET ?day=AAAA-MM-DD` (dono, `X-Metrics-Key` = `METRICS_ADMIN_KEY`) | `feedback.js` |
| `/api/focus-journey` (NOVA, 05/11/2026, §247) | `GET ?id=` (registro ativo + razão do dia), `POST ?id=` `{ action: start\|pause\|resume\|claim\|end, … }` — o servidor é o relógio e o caixa da jornada do foco | `focus-journey.js` |
| `/api/wallpaper-return` (NOVA, 31/12/2026, §PAPEL-DE-PAREDE) | `POST ?id=` `{ ids }`: as voltas da exploração do papel de parede vivo; o servidor aplica o teto do dia e paga por carta | `wallpaper-return.js` |
| `/api/free-rookie` (NOVA, 01/11/2026) | `POST` `{ id, formId, prompt, promptFallback? }` — o rookie GRÁTIS por e-mail ([§2.3-A](#23-a-rookie-grátis-e-o-velado-0111-2026)) | `free-rookie.js` |
| `/api/generate-sprite` | `OPTIONS`, `POST` | `generate-sprite.js` |
| `/api/gm-carta-teste` (NOVA, 06/11/2026, §244) | `POST` (só GM: ID token de e-mail em `ADMIN_EMAILS`; destino = a PRÓPRIA conta do token; sem prêmio; 1 por dia) | `gm-carta-teste.js` |
| `/api/gm-rift-payout` (NOVA) | `GET`, `POST` (só GM: ID token de e-mail em `ADMIN_EMAILS`) | `gm-rift-payout.js` |
| `/api/gm-soulmons` (NOVA) | `GET` (só GM) | `gm-soulmons.js` |
| `/api/guild` | `OPTIONS`, `ANY` (`GUILD_ACTIONS`: 42 ações, +6 em 31/10/2026 — `claSortear` e o diretório de clãs `guildDirectory`/`guildRequest`/`guildRequestCancel`/`guildRequests`/`guildRequestDecide`/`guildRequestsOpen`, [§2.11-B](#211-b-diretório-de-clãs-e-pedidos-de-entrada-31102026); antes 36 — a Guilda, a Guerra `guildWar*`, a Casa/Loja `guildDonate`/`guildShopBuy`/`guildSlot`, os prédios `cla*` e a Feira `guildFeira*`; mais 5 aliases `coop*`) | `guild.js` |
| `/api/metrics` | `OPTIONS`, `GET`, `ANY` | `metrics.js` |
| `/api/rankings` (NOVA) | `OPTIONS`, `ANY` (`POST` envia o score, `GET` lê o top) | `rankings.js` |
| `/api/rtdn` (NOVA) | `POST` (Pub/Sub push da Play, [§2.14](#214-apirtdn--notificações-da-play-em-tempo-real)) | `rtdn.js` |
| `/api/save` | `OPTIONS`, `ANY` (`GET`/`POST`) | `save.js` |
| `/api/sprite-admin` (NOVA) | `POST ?action=release-form` (`X-Metrics-Key`) | `sprite-admin.js` |
| `/api/sprite-image` | `GET` | `sprite-image.js` |
| `/api/subscribe` | `OPTIONS`, `POST`, `DELETE` | `subscribe.js` |
| `/api/suggest-tasks` | `OPTIONS`, `POST` | `suggest-tasks.js` |
| `/api/velado-teste` (NOVA, 01/11/2026) | `GET` — `{ tester }` do PRÓPRIO ID token (`Cache-Control: private, no-store`); nunca devolve a lista | `velado-teste.js` |
| `/api/top-ai` (NOVA) | `GET ?day=` (`X-Metrics-Key`) | `top-ai.js` |
| `/api/transcribe` | `OPTIONS`, `POST` | `transcribe.js` |
| `/gm/soulmons`, `/gm/rift`, `/gm/carta` (páginas) | `GET` (HTML sem dados; login Firebase no navegador). Desde 10/11/2026 são ARQUIVOS ESTÁTICOS `dist/gm/*.html` (gerados por `scripts/build-gm-pages.mjs` a partir das Functions), servidos antes do fallback SPA (§2.15) | `functions/gm/soulmons.js`, `functions/gm/rift.js`, `functions/gm/carta.js` |
| `/.well-known/assetlinks.json` | `ANY` (lista vazia sem `ASSETLINKS_SHA256`; pacote padrão `com.soulmon`) | `functions/.well-known/assetlinks.json.js` |

### 1.1 Os módulos internos que quase toda rota atravessa

| Módulo | Papel |
|---|---|
| `_kv.js` | `kv(env)` (guarda) e `kvOrThrow(env)` (uso). **Nunca leia `env.*_SAVES` direto** — guard em `_kv.fiacao.test.js`. |
| `_auth.js` | `verifyIdToken` (verifica o JWT do Firebase à mão, contra o JWK do Google, porque `firebase-admin` não roda em Workers; devolve `{ email, authTime }` — o claim `auth_time`, desde `592e2c14`), `emailToSaveId`, `authorizeSaveAccess` (**fail-open** sem `FIREBASE_PROJECT_ID`; **desde `592e2c14` confere a lápide de conta apagada DEPOIS da autorização** — `gateTombstone` de `_accountTombstone.js` — e por isso TODA rota que autoriza em nome de um `saveId` responde **410 `account-deleted`** + `deletedAt`: `save`, `community`, `generate-sprite`, `entitlements`, `billing`, `chat`/`suggest-tasks` via `_aiGuard`, `subscribe`/`fcm-subscribe` com `saveId`; login com `auth_time` posterior à exclusão REABRE), `authStatus(auth)` (401/403/410 num lugar só) e `requireVerifiedOwner` (**fail-closed**, 503 sem a variável). |
| `_accountTombstone.js` | A lápide `del:done:<saveId>` (30 d): `writeTombstone`/`clearTombstone`/`readTombstone` e o portão `gateTombstone(env, saveId, authTime)` — `{ deleted, reopened, at? }`. |
| `_coop.js` (desde `592e2c14`; 1024 linhas desde a Guilda) | O ESTADO da Guilda (ex-grupo cooperativo): chaves `coop*` (11 famílias, [07 §8.1](07-DADOS-E-SAVE.md)), `COOP_*`, dono único das constantes do Bosque/fio/marés/Feira, `gravarGrupo` renovando os índices, `grupoDe`, o cartão do membro e `coopLeave` — usado por `guild.js`, `community.js` (aliases) E pela exclusão de conta. |
| `_profile.js` (desde 29/09/2026, WPG-1) | Perfil público e pid (`getProfile`, `ensurePid`, `pidSoLeitura`, `stagePower`, …), extraídos de `community.js` — usado por ele e por `guild.js`. |
| `_entitlements.js` | A fonte da verdade de dinheiro. `requirePaidTier` é **fail-closed**. Desde 31/10/2026 `ent:` EXISTENTE mas ilegível lança `EntitlementIlegivelError` (antes devolvia registro vazio e a gravação seguinte apagava tier e Créditos); toda rota que lê entitlement exporta o handler embrulhado em `comEntitlementLegivel` e responde **503 `entitlement-unavailable`**; exportar/excluir conta seguem sem o registro. |
| `_billing.js` | `verifyPlayPurchase`, `verifySteamOwnership`, `verifySteamPurchase`, `isPlayPurchaseVoided`, `isSteamPurchaseVoided`, `isSteamOwnershipVoided`, e os catálogos `PRODUCTS`/`STEAM_ITEMS`. |
| `_aiGuard.js` | O portão das rotas que gastam dinheiro em API de terceiro: **três** travas — cota por conta e por DIA (`ai:<bucket>:<saveId>:<dia>`), teto **VITALÍCIO** por conta (`ent:<saveId>.aiLifetime.<bucket>`) e teto por **FORMA** (`aiForms`, dicionário fechado nas 11 formas, validado por `VALID_FORM_ID`). ⚠️ Desde 14/12/2026 os três tetos POR CONTA do `sprite` são `Infinity` (os contadores seguem gravando); valem os tetos globais e o por ip-hash (§2.3). |
| `_rateLimit.js` | `clientKey`/`takeToken`/`takeTokenShared`/`tooManyRequests`. ⚠️ **É AMORTECEDOR DE CUSTO, não controle de segurança**: `takeToken` conta na memória do isolate (`Map`); desde 29/12/2026 `takeTokenShared` soma o binding nativo `RL_<limite>` (`wrangler.jsonc` › `ratelimits`, §0.1), que vale entre isolates, por colo e só para janela de 60 s; sem binding ou com falha, vale só o isolate. O IP vem de `CF-Connecting-IP`. |
| `_redact.js` | `minimizeForAi` / `redactionCount` — corta e remove e-mail, telefone, CPF, link e @perfil antes de o texto ir para o modelo. |
| `_pushIdentity.js` | O que os DOIS canais de push compartilham: `nomeDePet` (teto de 24), `idiomaDePush`, `dataDeNascimento`, `ehTokenFcm`, `gravarSeMudou`, `LIMITE_INSCRICAO`. |
| `_pushTargets.js` | `isAllowedPushEndpoint` — a allowlist de serviços de push. |
| `_pushCopy.js` | **Dono único** do texto e das HORAS do push, para as três árvores (cliente, worker, cron): `PUSH_HOURS_BRT`, `PUSH_HOURS_UTC`, `pushCopy`, `eveningCopy`. |
| `_bond.js` | `bondLevelOf` e `BOND_PVP_MIN_LEVEL` — a MESMA derivação do cliente, e é o servidor que decide. |
| `_killSwitch.js` · `_betaAccess.js` · `_betaFull.js` · `_ipHash.js` · `_adminAlert.js` (desde a `release/beta-1`) | Os interruptores, a lista do beta, o beta-full, o antiabuso por hash de IP e o alerta ao dono — todos por NOME em [§0.1](#01-interruptores-listas-e-ajustes--só-o-nome-29102026). |
| `_velado.js` (01/11/2026) | Espelho MÍNIMO da forma BB no servidor: `BB_STAGE`, `isOnboardingVelado(env)`, `bbRefusal(env, stage)` (→ `'bb-locked'` ou `null`), `BB_LOCKED_MESSAGE` (pt/en), `veladoTesterHash`/`isVeladoTester`. Paridade com `src/utils/bbStage.ts` em `velado.parity.test.js`. |
| `_strays.js` (01/11/2026, §213) | Desgarrados de JOGADORES: `STRAY_INACTIVE_DAYS` = 90, `isStrayProfile`, `markStrayIfInactive`, `touchLastLogin` (1 escrita/dia/conta; `profile.lastLoginAt`), a recuperação `applyStrayRecovery`/`recoverStrayFromSave` (2 dias completos seguidos, `STRAY_RECOVERY_DAYS`), `strayView` anônimo (`sid` = hash do pid; `STRAY_POOL_MAX` = 30). Ver [07 §8.1](07-DADOS-E-SAVE.md). |
| `_hexsmith.js` (01/11/2026, §216) | A Hexsmith no servidor: `sanitizeHexsmith`, `parseHexItem`, `hexOverrides` (o que o equipado reescreve; lido pelo duelo), `hexCost`, `forgeOnServer` (confere poções/fragmentos/Bits GANHOS, debita e entrega) e `enforceStoredHexOwned` (a POSSE só vem do save gravado). Espelho de `src/utils/hexsmith.ts` (`hexsmith.parity.test.js`). |
| `_essenceShop.js` (30/10/2026, §205) | Dono único do PREÇO da essência no Cambista: 1 base = 1 Crédito, par = 2, 3+ = 3; pacote de 5 = −10 % arredondado para baixo; `ESSENCE_MAX_PER_ELEMENT` = 1 000 000. Usado por `entitlements.js › buy-essence`. Espelho de `src/utils/essenceShop.ts`. |
| `_conquistas.js` · `_mercMission.js` · `_libraryAck.js` (30/10 a 01/11/2026) | Sanitizadores de FORMA de campos do save, nunca recusam o save: `sanitizeConquistasPagas` (`ACHIEVEMENT_IDS`, 15 ids), `sanitizeMercMission` (`MERC_ORDENS`: filtrador/tecelão/rompente), `sanitizeLibraryAck` e `sanitizeStrayPlayersSeen` (`STRAY_SEEN_MAX` = 200). Chamados por `save.js`. |
| `_freeGen.js` (01/11/2026) | `freeRookie(store, saveId, generate)`: o rookie grátis, idempotente, chave `freeGen:<saveId>` **sem TTL e fora da exclusão** ([§2.3-A](#23-a-rookie-grátis-e-o-velado-0111-2026)). |
| `_formHistory.js` (31/10/2026) | `formsFromSaveState`: as formas passadas de um Soulmon, DERIVADAS de `spriteLibrary.sprites` do save (sem campo novo); só `{stage, formId, spriteUrl, element, date}`, ≤ `MAX_FORMAS` = 8; URL passa por `spriteUrlOrNull`. Serve `community.js?action=forms`. |
| `_claDiretorio.js` (30/10/2026, §203) | O diretório de clãs com vaga e os pedidos de entrada ([§2.11-B](#211-b-diretório-de-clãs-e-pedidos-de-entrada-31102026)). |
| `_rankIndex.js` (31/10/2026, §23) | O índice ORDENÁVEL da season do Torneio (`rankIndex:<season>`): `lerIndice`, `indexarPontos`, `podarIndice`, `completarIndice`, `ordenar`. Antes `rank`/`closeSeason` liam até 300 chaves em ordem de saveId, e o pódio podia sair sem o campeão. Ver [07 §8.1](07-DADOS-E-SAVE.md). |
| `_llm.js` | O adaptador único do chat: Groq principal (com ferramentas) e Gemini de reserva ([§2.2](#22-groq--chat-do-pet-e-sugestão-de-tarefas)). |

---

## 2. Integração por integração

### 2.1 Firebase Auth — projeto `soulmon-app`

| | |
|---|---|
| **Para quê** | Provar posse do e-mail. O `saveId` é o hash do e-mail: sem prova, quem conhece o e-mail lê e sobrescreve o save alheio. |
| **Cliente** | `src/utils/auth.ts` — `isAuthConfigured`, `entrarComSenha`, `criarContaComSenha`, `entrarComGoogle`, `sendLoginLink`/`completeLoginFromLink`, `mandarResetDeSenha`, `getIdToken`, `subscribeAuthState` (desde 30/09/2026 — avisa quando o USUÁRIO do Firebase muda; ignora o disparo inicial do SDK; sem Firebase configurado é no-op; quem a usa é o efeito de entitlement do `App.tsx`), `authHeaders`, `signOut`, `startDesktopAuthBridge`. |
| **Servidor** | `functions/api/_auth.js` — `verifyIdToken` valida `alg=RS256`, `aud`, `iss`, `exp`, `iat` (tolera 5 min de relógio adiantado), exige `email_verified === true`, e só então confere a assinatura contra o JWK do Google (cache respeitando o `max-age` da resposta). |
| **Credencial** | **Cliente (públicas, de BUILD, inlinadas no bundle):** `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` — em `.env.production` (versionado) e no `.env` local, que tem precedência no desenvolvimento. **Servidor:** `FIREBASE_PROJECT_ID` em `wrangler.jsonc` → `vars`. |
| **Sem ela** | Sem as `VITE_*`, `isAuthConfigured()` é `false` e o app roda **sem login**. Sem `FIREBASE_PROJECT_ID`, `authorizeSaveAccess` entra em **modo aberto** e aceita qualquer chamada — e `requireVerifiedOwner` (exportar/excluir conta) responde **503 `auth-unavailable`**, ficando indisponível. ⚠️ **Ordem obrigatória**: `FIREBASE_PROJECT_ID` só pode ser ligada DEPOIS de um bundle que carregue as `VITE_*`; ligar antes derruba o login de todos, porque o servidor passa a exigir token e o cliente não sabe emitir nenhum. |
| **Régua** | `src/deploy/firebaseNoBuild.contract.test.ts`, `functions/api/_auth.test.js`, `functions/api/saveId.parity.test.js`. |

⚠️ **`https://apis.google.com` na CSP não é opcional.** O `signInWithPopup`
carrega `https://apis.google.com/js/api.js` para orquestrar o popup; sem o
domínio em `script-src` **e** `frame-src` (junto de `accounts.google.com`), o
login com Google falha com `auth/internal-error`, que **não menciona CSP em
lugar nenhum**. Medido em 07/09/2026.

### 2.2 Groq — chat do pet e sugestão de tarefas

| | |
|---|---|
| **Para quê** | As falas do pet (`openai/gpt-oss-120b`, com reserva Gemma no Workers AI da Cloudflare (`RESERVA_MODEL`, teto diário `RESERVA_TETO_DIA`); ver `functions/api/_llm.js`) e o pool de tarefas sugeridas do segundo onboarding. |
| **Cliente** | `src/utils/aiClient.ts` → `aiFetch` — **único** caminho do cliente para as rotas de IA. Ele acrescenta `id: <saveId>` e o `Authorization` automaticamente, para nenhuma chamada nova esquecer a identificação. A fala espontânea (a cada 3 min) e o toque no pet usam só frases locais, sem `/api/chat`. |
| **Servidor** | `functions/api/chat.js` e `functions/api/suggest-tasks.js`, os dois atrás de `guardAiRequest` (`_aiGuard.js`) e de `minimizeForAi` (`_redact.js`). |
| **Credencial** | `GROQ_API_KEY` — `wrangler secret`; o binding `AI` do `wrangler.jsonc` é a reserva do chat (basta UM dos dois: `hasChatProvider`). |
| **Sem ela** | Sem nenhum dos dois, **500 `AI not configured`** e o pet fica sem fala gerada. Groq no limite e reserva no teto do dia → **429 `ai-busy`** com a frase cansada do Soulmon, não erro; 4xx do provedor → **502 `ai-upstream`**. `CHAT_DISABLED` → 503 (§0.1). |
| **Cotas** (`AI_LIMITS`, `_aiGuard.js`, lido em 29/12/2026) | `chat`: `perAccount` 15 (`perAccountByTier`: demo 20 · paid 100), `global` 250/dia, `perMinute` 4 · `transcribe`: 10/dia, `global` 100, `perMinute` 4 · `suggest`: 30/dia, `global` 3000. O plano de IA é **custo zero** (gratuito do Groq + Gemini; REGISTRO §32). |
| **Chat agente** (11/10/2026) | Só o chat aberto (`actions: true`) recebe ferramentas (`_chatActions.js`: o modelo PROPÕE, `sanitizeToolCalls` valida e o portão de intenção descarta o que a última mensagem não pede; o cliente ainda confirma) e a base de conhecimento (`_chatKnowledge.js`, BM25; o `.data.js` é GERADO do manual por `npm run gen:chat-kb`). Nada grava no servidor. Regra: [`CHAT-SOULMON.md`](../CHAT-SOULMON.md). Desde 29/12/2026: ferramenta `unusual_day` (portão `INTENT_UNUSUAL`); `mood`, `evolutionStage` e `dominantBranch` fora da lista fechada saem do prompt; o caráter aceita `nuance` e até 2 manias por id (`_manias.js`); com `nick: true` o modelo escreve `{nick}` e o app preenche. |
| **Régua** | `chat.promptInjection.test.js`, `chat.memoria.test.js`, `suggest-tasks.contract.test.js`, `aiRoutes.release.test.js`, `costCeiling.test.js`. |

**A camada anti-injeção do `customKeywords`** (o campo em que a pessoa
personaliza a voz do pet) está em `functions/api/chat.js`: o texto entra num
bloco delimitado por `<<<USER_STYLE>>>`/`<<<END_USER_STYLE>>>`, com os
delimitadores, as quebras de linha e os marcadores de papel (`<|im_start|>`,
`[INST]`, `<<SYS>>`) removidos da entrada. **O que isso NÃO garante, e está
escrito lá:** nada impede o modelo de obedecer a um texto persuasivo escrito
DENTRO do bloco. Não existe defesa completa contra prompt injection. O que
existe é redução de superfície — o atacante perde a capacidade de se passar por
sistema. A vítima do campo é o próprio jogador (o chat é individual, um pedido,
uma resposta); o motivo de haver conserto é que **a `GROQ_API_KEY` é do dono e é
ÚNICA para todos**, e uma persona forçada a violar a política do provedor derruba
a conta de API de todo mundo.

**A cláusula SAFETY do system prompt (21/09/2026, `01b649ce`)** fecha o prompt de
`functions/api/chat.js` (`buildSystemPrompt`) e **sobrepõe tudo** — o bloco NEVER, o
estilo do usuário e o personagem: diante de fala de ideação sobre a própria
pessoa, o pet sai da voz (sem emoji, sem apelido), responde em três frases —
reconhecer → declarar a própria limitação → pedir que procure hoje uma pessoa
real —, e **nunca** se oferece como razão para ficar, pede detalhes, cita
telefone/serviço/site ou minimiza; figura de linguagem ("tô morrendo de sono")
fica em personagem. O motivo, escrito no próprio arquivo: a persona é definida
como alguém que sofre quando não é cuidada, e um 8B sem trava produz "e eu?" —
culpa como dissuasor. **Alcance honesto:** instrução de prompt é probabilística;
o caminho determinístico (casar no servidor antes do Groq) está recomendado,
não implementado. **Régua: nenhuma** — nenhum teste em `functions/api/` varre a
cláusula (`grep -l SAFETY functions/api/*.test.js` → vazio, 21/09/2026). No
mesmo commit, `contextBlock` **parou de entregar tempo ao modelo**: ⚰️ as linhas
`'You two have been together for a long time.'` (`ctx.bond >= 10`) e `'They were
away for a while and just came back …'` saíram — o `daysAway` só dispara `'They just came back after
not opening the app … You have no idea how long it was'`. É a mesma trava de
`welcomeBack.ts` levada ao prompt — nenhuma frase encena duração ou espera
(⚠️ divergência: o comentário em `contextBlock` diz "frase idêntica no 2º e no
40º dia", mas `welcomeBackLine` continua escolhendo POR FAIXA de `absenceBucket`,
decisão 14.3 do `REGISTRO-DE-DECISOES.md`; o que é idêntico é a ausência de
contagem, não a frase): a
criatura não tem órgão que leia tempo (`docs/NARRATIVA-E-UNIVERSO.md` §5.10).
`bond` continua aceito em `CONTEXT_SCHEMA`, mas nenhuma linha do bloco o lê. A
superfície de suporte que a cláusula pressupõe está na tela do chat
(`src/components/ChatBox.tsx`, `sm2-chat-support`, `6ad2e629`) — lista curada e
estática, nunca do modelo.

**A ponte de ajuda** (`src/utils/chatSafety.ts`) roda **antes de a mensagem sair
do aparelho**: reconhece um punhado de frases de sofrimento agudo e devolve uma
resposta local, fixa, na voz do pet, com o CVV 188 em português e, em inglês,
**findahelpline.com** (desde `a6c1cd8a` — ⚰️ "a crisis line" sem apontar
nenhuma). Não diagnostica, não classifica risco e não guarda histórico. Desde
`a6c1cd8a` (skeptic #11, QA Rodada 1) o texto E os padrões passam por
`normalizarParaLexico` (NFD sem marcas + minúsculo): "nao quero mais viver" sem
acento passa a casar, e o léxico EN ganhou o coloquial de chat (`wanna die`,
`kms`, `kill myself`, `end it all`, `no reason to live`).

### 2.3 Higgsfield (e Gemini de reserva) — geração de sprite

> **Atenção (09/11/2026):** esta integração é a do SPRITE do jogador (servidor, `generate-sprite.js`). A arte de DESIGN nova (cenários, NPCs, molduras, decorações, ícones) deixou de ser gerada no Higgsfield por decisão do dono (09/11/2026): o caminho é o app ChatGPT desktop (`docs/ASSETS-A-GERAR.md`: «pedir pelo ChatGPT desktop»; o veto ao Higgsfield ainda não está escrito nesse arquivo).

| | |
|---|---|
| **Para quê** | O sprite próprio de cada uma das 11 formas. É a rota mais cara do app. |
| **Cliente** | `src/utils/spriteGen.ts` (`requestSprite`, `pixelizeDataUrl`, `generateAllSprites`, `SpriteGenError`), `src/utils/spriteLibrary.ts` (o acervo), `src/utils/spriteRunner.ts` (execução) e `src/hooks/useSpriteGeneration.ts` (a janela). |
| **Servidor** | `functions/api/generate-sprite.js` → `POST` com `{ prompt, promptFallback?, referenceImageUrls?, id, formId? }`. Quando o provedor devolve `data:`, o binário é republicado por `functions/api/sprite-image.js` (`GET ?k=<32 hex>`). |
| **Revisar meu Soulmon** | Secret `ANTHROPIC_API_KEY` (`wrangler secret put ANTHROPIC_API_KEY`; ausente = pedidos ficam `pendente-sem-chave`, nada quebra) e, opcional, `REVIEW_DISABLED=1` (kill-switch). Custo e fluxo em `06-REFERENCIA/api-workers.md` (`review-soulmon.js`). |
| **Credencial** | Primário (14/10/2026): `HF_CREDENTIALS` = `keyId:keySecret` (GPT Image 2.5 flare, `marketing-studio/image/flare`; `SPRITE_MODEL` opcional; cadastrar via dashboard do Cloudflare, ausente cai no Soul). Legado: `HF_API_KEY` **+** `HF_SECRET` (`wrangler secret`; a rota monta `Key <HF_API_KEY>:<HF_SECRET>`). Reserva: `GEMINI_API_KEY` (`wrangler secret`). |
| **Sem ela** | Sem nenhum dos dois pares a rota lança `image generation not configured`. O app **nunca fica sem arte**: acervo vazio é a arte de RESERVA, que por invariante nunca é erro. |
| **Régua** | `generate-sprite.cap.test.js`, `.dedupe.test.js`, `.release.test.js`, `.tier.test.js`, `_aiGuard.spriteCap.test.js`, `sprite-image.headers.test.js`. |

**O que mudou de 14/10 a 26/10/2026** (`functions/api/generate-sprite.js`, 865 linhas — `wc -l`, 29/10/2026):

- **Chroma-key no servidor** (`_chroma.js` + `_png.js`, §48): o prompt pede fundo VERDE `#00FF00`; `chromaKeyPng` devolve o PNG RGBA (despill, ilhas < 24 px fora, recorte com margem); `BadChromaError` (`bad-chroma`) é falha honesta. `SPRITE_MODEL` escolhe `alpha` (padrão) · `flare` · `soul` e `SPRITE_QUALITY` a qualidade (§0.1). O Gemini de IMAGEM só liga com `SPRITE_GEMINI_IMAGE` e uma chave de OUTRO projeto.
- **Chave de fundo por matiz e recorte verificado** (#749, 10/11/2026): `_chromaHue.js` é a fonte única (cliente e servidor) da escolha do fundo: cada palavra de cor do prompt (PT/EN) vira um matiz e vence a chave (verde/magenta/azul) de MAIOR distância mínima até a criatura, a 1ª cor citada pesando mais (roxo/violeta ⇒ VERDE). `chromaKeyPngChecked` recorta e mede o risco (fração da criatura na cor da chave; buracos); se alto, refaz em modo `connectedOnly` (só é fundo o que toca a borda) e, persistindo, grava `recorteSuspeito` no registro. `medirBuracosInternos` (fecho morfológico + flood-fill) roda ANTES do Claude no "Revisar meu Soulmon" e força `regenerar`; `EVAL_VERSION` libera o cooldown de quem ficou `sem-problema`/`falhou` com avaliador antigo. Limite: criatura multicolor que cobre o círculo cromático não tem chave segura (`semChaveSegura`).
- **Tetos** (`AI_LIMITS.sprite`, lido em 29/12/2026): `perAccount`, `perAccountLifetime` e `perFormLifetime` = `Infinity` (dono, 14/12/2026); `globalMonth` 800, `globalDay` 100. Redesenhar forma já desenhada segue exigindo recurso (`generate-sprite.js`). ⚰️ 6 / 15 / 1 por conta (30/11 a 14/12/2026) e 60 / 500 / 20 (testes de 21/10/2026).
- **"Gerar de novo" paga** (`_spriteRegen.js`, REGISTRO §34b, 26/10/2026): corpo com `regenPaid: true` + `opId` — **50 Créditos**, **1 por forma por mês** (`SPRITE_REGEN`), só conta paga de verdade (402 `paid-tier-required` senão). O débito sai ANTES de gerar, idempotente por `opId` (`reserveRegen`); se a imagem não chega, o débito VOLTA (`refundRegen`, idempotente; um `debited` com mais de `REGEN_STALE_MS` = 5 min é devolvido); repetir o `opId` → 409 `regen-duplicate` (ou a resposta já entregue). `aiRegen` e `regenOps` moram no `ent:` e `aiRegen` sobrevive à exclusão. `SPRITE_REGEN_DISABLED` desliga só este gesto. Existe ainda `regenerate: true` (o "Gerar Soulmon" do teste fechado, 23/10/2026), que só pula o cache; lock, teto vitalício e teto por forma seguem valendo.
- **Antiabuso**: `takeIpQuota(env, request, 'sprite')` (4 por ip-hash/dia, `_ipHash.js`), `SPRITE_DISABLED` e a lista do beta (§0.1).
- **E-mail do titular no registro** (`sprite:img:<saveId>:<formId>`): `GRAVAR_EMAIL_DO_SPRITE = true` desde 26/10/2026 — só a página GM lê; a política (`privacidade.html` §6d) foi republicada e a exclusão apaga o e-mail junto com o sprite (§2.13).
- **Entrega ao jogador**: a imagem continua SEMPRE republicada em `/api/sprite-image?k=…`; `generate-sprite.chroma.test.js`, `.regen.test.js`, `.qa.test.js` e `.qa2.test.js` são as réguas novas.

**Duas variantes de prompt, e a régua**: `composeSpritePrompts` em
`src/utils/oracle.ts` produz `imagePrompt` (que **cita** as referências de gênero
porque o resultado sai melhor) e `imagePromptFallback` (o mesmo pedido sem citar
ninguém). Toda criação começa pelo primeiro; se o provedor recusar por política
de conteúdo (`isRefusal`), a mesma requisição refaz sozinha com o fallback. Erro
que não é recusa **não** refaz, para não dobrar o custo. As duas variantes
mantêm "Do not copy any existing franchise character".

**O contrato de status** está escrito no cabeçalho de `generate-sprite.js`:
`200 { image, provider?, cached? }` · `202 { pending: true, retryAfter: 20 }`
(**não é erro** — o cliente fica na reserva e repergunta) · `400` bug de cliente
· `402` teto vitalício · `409` teto da forma.

**A guarda de esquema da URL é UMA função, usada em quatro pontos de produção**
(`grep -rn "isSafeSpriteUrl" src --include=*.ts \| grep -v test`, 10/09/2026: três
chamadas dentro de `src/utils/spriteLibrary.ts` e uma em `src/utils/spriteGen.ts`,
que a IMPORTA em vez de reescrever o dicionário de esquema):
`isSafeSpriteUrl` (`src/utils/spriteLibrary.ts`). Ela fecha `javascript:`
(inclusive `JaVaScRiPt:` e com TAB/LF no meio, porque o parser de URL ignora
esses caracteres dentro do esquema), `data:` não-imagem, `http:`, `file:`,
`blob:` e `//host` (relativo a esquema, que herda `https` e vaza igual), e
responde `false` para não-string. ⚠️ **O que ela NÃO fecha** é o beacon
`https://atacante.example/x.png`: para isso é preciso fixar o **HOST** do
provedor, e o host do CDN do Higgsfield não está confirmado — pendência do dono.

**A chave do sprite republicado é um TOKEN aleatório de 128 bits, não o
`saveId`.** `sprite-image.js` não pode exigir `Authorization` (quem busca é um
`<img src>`, que não manda header), então a autorização é a própria URL — e o
token nunca aparece em log. O regex `/^[0-9a-f]{32}$/` recusa o resto, o que
impede a rota de virar caminho de leitura livre no mesmo namespace onde moram os
SAVES.

### 2.3-A O rookie grátis e o Velado (01/11/2026)

`POST /api/free-rookie { id, formId, prompt, promptFallback? }` (Onboarding Velado D6/D20) dá UMA geração gratuita do rookie por e-mail. Autoriza por `authorizeSaveAccess` e delega ao **mesmo** `generate-sprite` (cotas, teto, lock, chroma), montando um env com `__freeGen: true` — só esta rota monta esse env, o corpo do cliente não o alcança — que libera apenas o portão de tier de `generate-sprite`. As referências de imagem do cliente são descartadas (sem a imagem do BB) e não há `regenerate`. Só `formId: "rookie"` é aceito, e cada conta faz uma geração por vez, reservada no D1 (`freegen:<saveId>`) antes do provedor (30/11/2026). `_freeGen.js › freeRookie` grava `freeGen:<saveId>` **sem TTL e fora da exclusão de conta**: apagar e recriar devolve o MESMO sprite, não outra geração. Idempotente (2ª chamada: `{ image, cached: true }`); falha devolve `{ image: null, fallback: true }` e nada é gravado — o cliente usa o sprite inicial pronto (`src/utils/freeRookie.ts`). `GET /api/velado-teste` responde `{ tester }` sobre o próprio token, para ligar o Velado por pessoa (`src/utils/veladoTester.ts`); o interruptor global e a lista estão em [§0.1](#01-interruptores-listas-e-ajustes--só-o-nome-29102026). Desligado, nada do que existia muda.

### 2.4 Groq (Whisper) — transcrição de voz

| | |
|---|---|
| **Para quê** | A voz do jogador virar texto no chat. |
| **Cliente** | `src/components/ChatBox.tsx` chama `/api/transcribe` (**mesma origem**). O botão de microfone só é desenhado quando `/api/config` responde `transcribeAvailable: true` — ver `src/utils/serverConfig.ts` (`fetchServerConfig`). |
| **Servidor** | `functions/api/transcribe.js` (`POST`), atrás de `_rateLimit` com `LIMITE = { limit: 6, windowMs: 60_000 }` — mais apertado que o das outras rotas, porque é a mais cara por chamada e o corpo é grande. O Worker envia o áudio DIRETO ao Groq (`whisper-large-v3`), sem Supabase. Limite de gravação: 60 s (cliente e servidor). |
| **Credencial** | `GROQ_API_KEY` — `wrangler secret`. Nunca chega ao navegador. |
| **Sem ela** | A rota responde **503 `transcribe-not-configured`**, `/api/config` diz `transcribeAvailable: false`, e o **botão de microfone não é desenhado**. Botão que existe e falha é pior que botão que não existe. |
| **Régua** | `src/security/transcribe.contract.test.ts` — peças que andam juntas: (1) Worker→Groq, sem Supabase, e a CSP não abre `connect-src` para o provedor; (2) a política declara o microfone nos dois idiomas; (3) a ficha da Play declara gravação de voz e a permissão; (4) o manifesto Android declara `RECORD_AUDIO`; (5) a rota não grava. Mais: `functions/api/transcribe.test.js`. |

⚰️ **Histórico: até 09/09/2026 o `ChatBox` gravava áudio e mandava `POST` DIRETO** para
`https://<projectId>.supabase.co/…`, com o JWT anônimo commitado em
`src/utils/supabase/info.tsx`. Nunca funcionou em produção (a CSP não tem
`*.supabase.co` em `connect-src`), e a saída óbvia — liberar a CSP — era a pior:
abriria `connect-src` para QUALQUER projeto Supabase, e um XSS passaria a poder
exfiltrar para o projeto do atacante.

**O áudio é REPASSADO, nunca gravado**: não há `put` de KV nem de R2 em lugar
nenhum de `transcribe.js`, e não pode haver.

### 2.5 Web Push (VAPID)

| | |
|---|---|
| **Para quê** | Notificação em navegador e PWA instalada — e também dentro do WebView do Capacitor, onde `PushManager` é suportado. |
| **Cliente** | `src/utils/notifications.ts` → `subscribeToPush` / `unsubscribeFromPush`; o `push`/`notificationclick` é tratado em `public/sw.js`. **Ícones (20/09/2026, `3e758a81`, canvas Fora do app — `docs/design/DECISOES-WIREFRAME.md` §30, D-F14/D-F15):** `icon` = `/push-large-192.png` (`PUSH_ICON` no `sw.js`; mini-visor REDONDO `#071413` com a chama de `src/brand/flame.ts` a 1× — o Android 12+ recorta o `largeIcon` em círculo, então o PNG já nasce círculo) e `badge` = `/badge-96.png` (`PUSH_BADGE`; ALFA-ONLY, chama branca em transparente — a barra de status descarta cor). Os mesmos dois caminhos estão em `showNotification` de `notifications.ts` e no `PRECACHE_URLS`. ⚰️ Até então os dois eram `/favicon-192x192.png`, e o favicon (quadrado escuro cheio) virava um BLOCO PRETO na barra de status — inclusive no WebView do APK, onde o Web Push também roda. |
| **Servidor** | `functions/api/subscribe.js` (`POST` grava, `DELETE` remove) → chaves `push:<hash do endpoint>` em `PUSH_SUBSCRIPTIONS`; desde `42b07bec` (decisão #23) o registro leva `saveId` opcional, e desde `a6c1cd8a` (QA Rodada 1) `gravarSeMudou` também o indexa em **`pushidx:<saveId>`** (`_pushIdentity.js`; teto 16, TTL 1 ano; indexa mesmo quando o registro não mudou — inscrição antiga se indexa na próxima abertura) — **e desde `592e2c14` o `saveId` só é LIGADO ao registro com prova de posse** (`saveIdAutorizado` → `authorizeSaveAccess`; o cliente manda `Authorization: Bearer` via `authHeaders()`, e o CORS anuncia o header; sem prova o registro é gravado SEM `saveId`; lápide → 410; a inscrição expulsa do índice pelo teto é apagada junto) — é por esse índice, não por varredura, que a exclusão de conta (`account.js` › `deletePushSubscriptions`) acha as inscrições; o `DELETE` chama `desindexarInscricao` antes de apagar. O envio é `workers/webpush.js` (RFC 8292 VAPID + RFC 8291 + RFC 8188 aes128gcm, tudo em WebCrypto). |
| **Credencial** | `VAPID_JWK` — **`wrangler secret put VAPID_JWK` dentro de `workers/`** (a chave privada ECDSA P-256 como JSON). A chave PÚBLICA correspondente é `VAPID_PUBLIC_KEY`, que vai em `[vars]` do `workers/wrangler.toml` (é pública por definição). O endereço de contato do VAPID (RFC 8292 `sub`) é uma constante no `workers/push-scheduler.js`: é para onde o SERVIÇO de push escreve em caso de falha de entrega e **nunca aparece para o usuário**. |
| **Sem ela** | O cron não consegue assinar e nenhum push web sai. |
| **Régua** | `functions/api/subscribe.test.js`, `workers/vapid.parity.test.js`, `functions/api/_pushTargets.test.js`. |

### 2.6 FCM — push nativo do Android

| | |
|---|---|
| **Para quê** | Canal NATIVO extra, só no app Android. FCM tem tratamento mais confiável contra Doze e otimização de bateria em ROMs de fabricante (MIUI, EMUI) do que uma subscription de Web Push crua, e dá visibilidade de entrega pelo Firebase Console. |
| **Cliente** | `src/utils/notifications.ts` → `registerForPushNotifications` / `unregisterFromPushNotifications`, via `@capacitor/push-notifications`. O token fica em `FCM_TOKEN` (`localStorage`) — e desde `a6c1cd8a` (skeptic #2, QA Rodada 1) **só sai do aparelho depois de `res.ok`** do `DELETE`; falha lança e o token fica para a próxima tentativa (⚰️ era apagado ANTES do `fetch`: um DELETE que falhava não podia ser repetido e o servidor seguia mandando push a uma conta que a pessoa mandou apagar). |
| **Servidor** | `functions/api/fcm-subscribe.js` (`POST`/`DELETE`) → chaves `fcm:*` no MESMO namespace `PUSH_SUBSCRIPTIONS` (com `saveId` opcional desde `42b07bec`, como em `subscribe.js`; índice `pushidx:` e `desindexarInscricao` no `DELETE` desde `a6c1cd8a`, como em §2.5). O envio é `workers/fcm.js` (HTTP v1, JWT assinado em WebCrypto — sem `firebase-admin`). Desde 20/09/2026 (`3e758a81`) o payload `android.notification` leva `icon: 'ic_notification'` (a chama de `android/.../drawable/ic_notification.xml`, silhueta que o Android pinta no acento) e `color: '#0B6F68'` (`primary-ink` claro, 6,02:1 sobre a bandeja clara) — **sem `image`**: no FCM v1 não existe `largeIcon`, e `image` vira BigPictureStyle. O mini-visor redondo fica só no Web Push e no alarme local. ⚠️ **Isso está no worker, que NÃO foi deployado** (§3.5): em produção o FCM continua mandando o payload anterior até alguém rodar `cd workers && ../node_modules/.bin/wrangler deploy --config ./wrangler.toml`. |
| **Credencial** | `FIREBASE_SERVICE_ACCOUNT` — **`wrangler secret put` dentro de `workers/`**, com o JSON COMPLETO baixado em Firebase Console → Configurações do projeto → Contas de serviço → Gerar nova chave privada. Exige também `android/app/google-services.json` — ⚰️ **fora do git desde `f2977302e9` (18/10/2026)**: o arquivo vem do Firebase Console, tem de conter um `client` para o `applicationId` (`com.soulmon`) e fica só na máquina de build; `android/app/build.gradle` valida o CONTEÚDO e, sem ele, NÃO aplica o plugin (só avisa) — o build passa, mas FCM e o login Google nativo não funcionam e o canal `soulmon_push` criado em `MainActivity.java`. O `AndroidManifest.xml` aponta `com.google.firebase.messaging.default_notification_icon` para `@drawable/ic_notification` (⚰️ era `@mipmap/ic_launcher` até 15/09/2026, `005a2941`). |
| **Sem ela** | O cron pula o canal FCM; o Web Push continua funcionando. |
| **Régua** | `functions/api/fcm-subscribe.test.js`. |

⚠️ **Os dois canais compartilham a TAG da copy, e é ela que impede a duplicata**
(06/09/2026): `AlarmReceiver.kt` notificava por `id.hashCode()` e `workers/fcm.js`
por `android.notification.tag` — tag ≠ id, então o Android tratava as duas como
notificações diferentes e o mesmo aviso chegava DUAS vezes no mesmo aparelho, às
10h, 16h e 22h. Hoje o receiver usa `notify(tag, 0, …)` com a tag vinda do `id`
que o cliente passa (que É a tag da copy). O dedupe do WP3.4
(`isNativePlatform()` antes do poll web) matou a TERCEIRA cópia.

**O alarme local (`AlarmReceiver.kt`) usa a mesma identidade visual** (20/09/2026,
`3e758a81`): `setSmallIcon(R.drawable.ic_notification)`, `setColor(0xFF0B6F68)` e
`setLargeIcon` com `R.drawable.push_large` (`res/drawable-nodpi/push_large.png`,
o MESMO PNG de `public/push-large-192.png`). ⚰️ O ícone pequeno era
`R.mipmap.ic_launcher`. No mesmo delta sincronizado, mas em 15/09/2026
(`005a2941`), `values/ic_launcher_background.xml` passou de `#0d9488` para
`#071413` (o vidro). Estas três mudanças moram em
`android/`, logo **só chegam ao aparelho com APK novo** (§3.4).

**Histórico:** o FCM já foi implementado e revertido uma vez (commit `056a6b06`),
com a tese de que o Web Push sozinho basta porque o WebView delega ao FCM por
baixo. Foi reintroduzido de propósito para o lançamento na Play. Os dois convivem.

### 2.7 O agendador de push (`workers/push-scheduler.js`)

| | |
|---|---|
| **Para quê** | Disparar os pushes do dia para os DOIS canais numa única passada de cron. |
| **Onde a copy mora** | `functions/api/_pushCopy.js` — **dono único** das três árvores. `PUSH_HOURS_BRT = [10, 16, 22]`; `PUSH_HOURS_UTC` é **derivado** (`(h + 3) % 24`, ordenado). O `workers/wrangler.toml` declara `crons = ["0 1 * * *", "0 13 * * *", "0 19 * * *", "*/30 * * * *"]` (o último é a passada de 30 min do ritmo das refeições, `MEAL_TICK_CRON`), e `workers/pushCopy.parity.test.js` trava essa lista contra o módulo — foi assim que o cron das 21h saiu junto com o nudge das 21h, que a auditoria de tom já tinha removido do cliente. |
| **D0 = nulo** | Desde `a6c1cd8a` (QA Rodada 1; provisório de #50-b): `pushCopy(hora, nome, idioma, ageDays)` devolve **`null` quando `ageDays === 0`**, em QUALQUER hora, e o scheduler trata `null` como `'skipped'` — o dia do nascimento é o dia em que a pessoa está dentro do app. **E a base do dia é meia-noite em BRT** (`AGE_DAY_BASE_UTC = 'T03:00:00Z'`, desde `592e2c14`, `00-skeptic-r2` #11): o cron das 22h BRT é 01:00 UTC do dia seguinte e, com base UTC, quem nasceu hoje já era D1 às 22h — o push saía no D0. `ageDaysOf` devolve `-1 → 0` (jogador até 14 h à frente do UTC) e `null` só para `bornAt` além de um dia no futuro. **Copies trocadas em `592e2c14`** (`02-narrativa-r2` A5/A13): ⚰️ "está te esperando" (20h) → "ainda está acordado / Se fez algo hoje, marque. A comida vem daí."; ⚰️ "meio pra baixo" → "está quieto hoje"; 16h ⚰️ "pensou em você" → "está por aí / a janela está aberta". ⚰️ Até `f4086ce0` o cabeçalho prometia "nunca no D0" e o código só desviava a copy de recém-nascido para a frase padrão: o push saía do mesmo jeito. Inscrição sem `bornAt` não é D0 e recebe a copy de sempre. |
| **A copy das 20h** | `eveningCopy`, no MESMO `_pushCopy.js`. Ela era inline no `NotificationManager.tsx` e por isso sobreviveu ao WP3.4 — o teste de paridade compara as horas de `PUSH_HOURS_BRT`, e não existe hora 20 para comparar. Só o TEXTO veio; a **CONDIÇÃO continua no cliente**, porque o worker não sabe se a meta do dia foi cumprida (a assinatura guarda só endpoint, chaves, nome e idioma). Ela **cede a vez quando há janela de descanso**: com a janela padrão (23:00) a noite mandava três pushes em 2h30. |
| **O lembrete de deitar** | O ÚNICO push da Janela de Descanso, e a hora dele não é fixa: sai de `sleepReminderAt` (`src/utils/restWindow.ts`), `SLEEP_REMINDER_LEAD_MIN` (30) minutos antes do início da janela que a PESSOA escolheu. Por isso não entra em `pushCopy(hora)`. Ele **não diz a hora** — "São 22h30" é um relógio cobrando. Desde a Frente P (18/10/2026) ele também sai **pelo worker**, com o app fechado: o cliente grava `sleep: {s, tz}` na inscrição (`s` = início da janela em minutos locais; ausente = switch `SLEEP_REMINDER_ENABLED` desligado ou sem janela = não envia), `lembreteDeInscricao` (`_pushIdentity.js`) valida, e `sleepNotifFor` na passada de 30 min envia no tick `floor((s−30)/30)×30` (0–29 min antes do alvo do cliente, nunca depois), com a MESMA tag `pet-sleep-reminder` do local (dedupe). D0 não recebe; às 22h BRT o boa-noite cede a quem tem `sleep`. O servidor não sabe se o pet já dorme. D-34 (08/12/2026): com o dia atípico disponível, o cliente põe `a: 'YYYY-MM-DD'` (dia local) em `sleep`; nesse dia o worker manda `diaAtipicoCopy` no lugar do lembrete (sem o `silent` do local, que o push não carrega). |
| **Fechamento de season** | O cron das 10h BRT do dia 1 chama `POST /api/community?action=closeSeason` da season anterior, e entrega os troféus 🥇🥈🥉. |
| **Credencial** | `VAPID_JWK` e `FIREBASE_SERVICE_ACCOUNT` (secrets do worker) + `SEASON_ADMIN_KEY` (secret do worker, com o **MESMO** valor que está no Pages). `APP_URL` e `VAPID_PUBLIC_KEY` já vão em `[vars]` do `workers/wrangler.toml`. |
| **Sem `SEASON_ADMIN_KEY`** | O fechamento é **pulado com log**, nunca tentado às cegas. |
| **Régua** | `workers/push-scheduler.test.js`, `workers/push-scheduler.qa2.test.js` (desde `592e2c14`), `workers/pushCopy.parity.test.js`. |

**A passada de 30 min (`*/30`, REGISTRO §113 e §144):** além dos três horários fixos, o worker roda o `meal tick` — convite de refeição, lembrete de deitar e o **push de cocô com o app fechado**. A inscrição (`subscribe.js`/`fcm-subscribe.js`) passou a aceitar `sleep`, `skip` (gravado como `x`: o que o teto diário `PUSH_DAILY_CAP` = 4 cortou HOJE, só obedecido no dia `d`) e `poop` (`{ d, tz, t: [[slot, instante]] }`, no máximo `POOP_AGENDA_MAX` = 2): `poopNotifFor` dispara na 1ª passada em ou depois do instante, nunca no D0 nem na janela de descanso, e nunca é cortado pelo `x` (cocô é a maior prioridade, `_pushBudget.js`). A passada entrega uma LISTA (cocô + refeição na mesma passada). Detalhe por função: [06 `api-workers.md`](06-REFERENCIA/api-workers.md) (`workers/push-scheduler.js`, `_pushBudget.js`, `_mealRhythm.js`). **Exige redeploy do worker** (§3.5) — o git não é o ar.

⚠️ **Este worker NÃO é uma Pages Function e NÃO builda no push da `main`.**
Deploy manual: `cd workers && ../node_modules/.bin/wrangler deploy --config ./wrangler.toml`. Foi assim que o nudge
das 21h ficou vivo aqui depois de ter sido removido do cliente.

### 2.8 Google Play Billing

| | |
|---|---|
| **Para quê** | A compra de conteúdo digital dentro do app Android. É obrigatória pela Play — não dá para usar Stripe/Pix ali. |
| **Cliente** | `src/utils/playBilling.ts` (`purchase`, `restorePurchases`, `getLocalizedPrice`, `isBillingAvailable`) sobre o plugin nativo `plugins/BillingPlugin.kt` (`com.android.billingclient:billing-ktx:8.3.0` desde `a6c1cd8a` — ⚰️ `6.2.1`: **a Play recusa PBL < 8** em app novo/update desde 31/08/2026 (v6 desde 31/08/2025; `deprecation-faq`, lido em 21/09/2026); o plugin passou à API da 8.x: `enablePendingPurchases(PendingPurchasesParams…enableOneTimeProducts())`, `enableAutoServiceReconnection()`, `queryProductDetailsAsync` lendo `QueryProductDetailsResult.productDetailsList`; guard textual PL-8 `src/plugins/billingPbl8.contract.test.ts` — o compile só o CI prova (ativo em 29/12/2026, §3.3; ⚰️ "o CI está parado")); depois `src/utils/entitlements.ts` → `verifyPurchase`. **Estorno do desbloqueio (29/12/2026):** `_billing.js` › `verifyPlayPurchase` devolve `refunded` para `soulmon.unlock.full` (compra cancelada ou pedido `REFUNDED` na API `orders`), e `billing.js` manda `releaseToken` para o app consumir quando a compra não está concedida. `/api/billing` ganhou rate limit por IP (`BILLING_RATE`, 60/min). |
| **Servidor** | `functions/api/billing.js` → `POST ?action=verify[&provider=play]` com `{ id, productId, purchaseToken }`, que chama `verifyPlayPurchase` (`_billing.js`) e, só se a **própria loja** confirmar, `claimOrder` + `applyVerifiedPurchase` (`_entitlements.js`). Conta com lápide → 410 (via `authStatus`, desde `592e2c14`). |
| **Reconhecimento (ack) — desde `592e2c14`** | A compra não consumível é **reconhecida na Play SÓ depois do `/api/billing` ok**: `playBilling.ts` › `fecharNaPlay` chama `plugin.acknowledge({ purchaseToken })` (método novo do `BillingPlugin.kt`, que confere por `queryPurchasesAsync` que o token é da conta) ou `consume` quando há `consumeToken`. ⚰️ O `BillingPlugin.kt` reconhecia no próprio `purchasesUpdatedListener`/`getPurchases` (`acknowledgeIfNeeded`) — fechava a compra na Play ANTES de o servidor conceder o tier: verify recusado deixava a pessoa sem benefício e sem o estorno automático de 3 dias. `restorePurchases` reconhece cada compra que o verify aprovar. Régua: `src/utils/playBilling.ackAposVerify.test.ts` (9, três deles leem o `.kt`). |
| **Catálogo** | `PRODUCTS` em `_billing.js` — além da ASSINATURA cosmética trimestral (`SUBSCRIPTION_SKU` = `soulmon_cosmetic_quarterly`, `kind: 'subscription'`, sem tier e sem Créditos; abaixo): `soulmon.unlock.full` (`grantTier: 'paid'`, NÃO consumível) e `soulmon.credits.60` / `.150` / `.400` (consumíveis). **Desde 04/11/2026 há também as MOLDURAS DO WIDGET V-Pet: um produto PERMANENTE (não consumível) `moldura_<elemento>` por base de `COUNTER_RING` (20), com `grantTier: null`, `grantCredits: 0` e `grantFrame`** — compra verificada empurra o elemento em `ent.frames` (`applyVerifiedPurchase`), reembolso o tira (`auditRefunds`, a menos que outra compra viva do MESMO elemento o mantenha); cosmético puro, nada de tier, Créditos ou vantagem, e a posse efetiva no save é a união com a que a evolução liberou ([07 §2.12-G](07-DADOS-E-SAVE.md)). ⚠️ Hoje há **0 de 20** `moldura_vpet_<elemento>` em `drawable-nodpi` (só o casco padrão `vpet_moldura.png`): o `CHECKLIST-DONO.md` manda deixar os SKUs `moldura_*` INATIVOS no Play Console até a arte estar no APK (item do dono); o Kotlin cai no casco padrão (`pickCasing`) enquanto o drawable não existe. Produto consumível devolve `consumeToken`, e o app precisa chamar `consumeAsync()` depois — senão o jogador não consegue recomprar o mesmo pacote. |
| **Credencial** | `GOOGLE_PLAY_SERVICE_ACCOUNT` e `ANDROID_PACKAGE_NAME` — `wrangler secret`. Mais a variável de política `PLAY_REQUIRE_ACCOUNT_BINDING`. |
| **Sem elas** | A rota da Play responde **503 e NUNCA concede nada**. |
| **Régua** | `functions/api/billing.play.test.js`, `billing.test.js`, `_billing.test.js`, `_entitlements.test.js`, `_entitlements.ttl.test.js`, `_entitlements.d1Retencao.test.js`. |

**Assinatura cosmética (`docs/ASSINATURA-SPEC.md`, beta-play-01, 11/10/2026):** `POST /api/billing?action=verify&provider=play` com um `productId` de `kind: 'subscription'` vai para `handleSubscription` — `verifyPlaySubscription` consulta `purchases.subscriptionsv2` NA GOOGLE, `claimOrder` trava a cadeia (`play:sub:<sha256 da raiz do linkedPurchaseToken>`), `applySubscriptionState` grava SÓ o estado (`ent.sub`: `rootHash`, `until`, `state`, `entitled`, `test`) e o servidor reconhece a assinatura (`acknowledgePlaySubscription`). Nada além do `purchaseToken` do corpo é lido: vigência forjada pelo cliente é ignorada. O cliente: `purchaseSubscription`/`reconcileSubscription`/`getSubscriptionOffer` em `playBilling.ts`, sobre o `BillingPlugin.kt` (`productType: "subs"`). As renovações e cancelamentos chegam pelo RTDN ([§2.14](#214-apirtdn--notificações-da-play-em-tempo-real)).

**Mais três travas em `billing.js` (11/10 a 21/10/2026):** `recusaSeLojaFechada` (`BILLING_DISABLED` → 503 `billing-disabled`, ANTES do claim e do ack — a Play estorna o não reconhecido em 3 dias); **409 `already-consumed`** (consumível que já foi consumido na Play e não está nos `consumedOrders` da conta); e o portão do beta (**403 `beta-closed`**). A resposta de compra/restauração passa por `entView`: quem está no beta-full continua `paid` no espelho.

**Migração `0003_rtdn_messages.sql`** (NOVA no repositório, `CREATE TABLE IF NOT EXISTS rtdn_messages` — `message_id` PK, `received_at`, `expires_at`; idempotência do RTDN, sem cron: `rtdnMarkSeen` apaga o vencido). Sem o binding `DB` o RTDN usa o KV. ⚠️ **Estado do ar não medido nesta sincronização** — a medição de 22/09 acima cobre só `0001` e `0002`; a prova é `npx wrangler d1 migrations list soulmon-billing --remote`.

⚠️ **`isPlayPurchaseBoundTo` lê `env.PLAY_REQUIRE_ACCOUNT_BINDING !== 'true'`** —
ou seja, **sem a variável, a compra sem vínculo é ACEITA**. Ligá-la exige antes
publicar um APK que mande `setObfuscatedAccountId(saveId)`; ligar antes disso
recusaria toda compra. Ver [../STATUS.md](../STATUS.md) §3.2.

**`claimOrder` é a trava "um recibo, uma conta"** e ela só é **atômica** com o
binding D1 (`env.DB`). O `wrangler.jsonc` declara `d1_databases` com o banco
`soulmon-billing`; o schema está em `migrations/` (ver
[07-DADOS-E-SAVE.md](07-DADOS-E-SAVE.md) §8.3). Sem o binding `DB` o caminho cai no KV, que é
eventualmente consistente (~60 s) e deixa o mesmo comprovante valer para N contas.
⚠️ **Com o binding e SEM a tabela não há fallback — há 500.**
✅ **As migrações foram APLICADAS EM PRODUÇÃO em 22/09/2026** (decisão/registro do
dono **#65**), e por isso **a 1ª compra da Play não responde mais 500**:

| Prova | Resultado em 22/09/2026 |
|---|---|
| `0001_order_claims.sql` | ✅ aplicada |
| `0002_order_claims_expires_at.sql` | ✅ **marcada** como aplicada (ver a nota abaixo) |
| `wrangler d1 execute soulmon-billing --remote --command "PRAGMA table_info(order_claims)"` | ✅ **4 colunas**, com `expires_at` |
| `wrangler d1 migrations list soulmon-billing --remote` | ✅ **"No migrations to apply"** |

⚠️ **A nota do `0002`:** ele **falhou** com `duplicate column name: expires_at` — a
tabela já existia **com** a coluna, criada pelo caminho `d1 execute --remote
--file` que o `migrations/README.md` mandava usar até aquela manhã, e **sem
registro nenhum em `d1_migrations`**. O erro foi a **prova de que já estava
aplicado**, e a migração foi marcada como aplicada (`wrangler d1 migrations` não
tem "mark applied"; o jeito é `INSERT` manual em `d1_migrations`, com aval do
dono). ⚰️ O `execute --file` virou **lápide** no `migrations/README.md`: ele muda
o banco sem deixar rastro no próprio banco, então "está aplicado?" deixa de ser
respondível por comando. Continua valendo para **consulta** (`--command "PRAGMA
…"`), que é leitura. ⚰️ Até a manhã de 22/09/2026 este parágrafo dizia que as
duas estavam "to be applied" e que a tabela **não existia** em produção
(`05-operador-governanca-r2.md` §1) — medição correta para o `d1_migrations`, e
enganosa sobre a tabela, que existia por fora dele. Desde `592e2c14`
o `catch` de `claimOrderAtomic` engole SÓ violação de chave (`ehViolacaoDeChave`) e relança o
resto — erro honesto com retry, em vez de acusar o comprador com `order-in-use`. ⚰️ O STATUS
dizia "sem a tabela, a query falha e o resgate cai no caminho antigo" — falso.

**A defesa REAL não é `claimOrder`, é o vínculo na origem**:
`obfuscatedExternalAccountId` na Play e o session ticket na Steam. Lá a própria
loja diz de quem é a compra, e recibo alheio não vale em conta nenhuma.

### 2.9 Steam

| | |
|---|---|
| **Para quê** | Vender o overlay desktop e as microtransações de Créditos. A carteira é **UMA SÓ por conta**: Crédito comprado na Play vale na Steam e vice-versa. ⚠️ Desde 27/12/2026 a casca padrão do `desktop/` é o mapa 3D; o overlay é a interface clássica ([05 §1.2](05-ARQUITETURA.md)). |
| **Cliente** | `desktop/` (o overlay). O empacotamento é `npm run dist:steam` (`electron-builder --win --dir --publish never`, com `steamBuild=true`). |
| **Servidor** | `functions/api/billing.js` → `POST ?action=verify&provider=steam`: `{ id, orderId }` concede Créditos (microtransação, `verifySteamPurchase`); `{ id, ticket }` concede o tier pago (posse do app, `verifySteamOwnership`). `STEAM_ITEMS` liga o `itemid` NUMÉRICO da Steam aos mesmos produtos do catálogo — o desbloqueio completo **não** está ali de propósito: na Steam ele vem da posse do app. |
| **Credencial** | `STEAM_PUBLISHER_KEY` e `STEAM_APP_ID` — `wrangler secret`. |
| **Sem elas** | A rota da Steam responde 503 e não concede nada. |
| **Régua** | `functions/api/_billing.steamRefund.test.js` — nasceu de uma varredura de mutação: `isSteamPurchaseVoided` não tinha teste nenhum, e trocar `status === 'Succeeded'` por `!==` deixava a suíte verde, fazendo quem pagou perder os Créditos e quem estornou ficar com eles. |
| **Guia operacional** | [../../desktop/STEAM.md](../../desktop/STEAM.md) e `docs/PLANO-DESKTOP-STEAM.md`. |

### 2.10 Entitlements — `/api/entitlements`

| | |
|---|---|
| **Para quê** | Ler o tier/saldo e gastar Créditos. |
| **Cliente** | `src/utils/entitlements.ts` — `fetchEntitlement`, `spendCredits`, `claimAdReward`, `verifyPurchase`. |
| **Servidor** | `GET ?id=<saveId>` → `{ tier, credits, adsLeft }` (`publicView`; `+ provider` só com tier pago — `play`/`steam`/`courtesy`); `POST ?action=spend` `{ id, amount, reason }` — **idempotente por `opId`**, porque guarda de cliente não protege dinheiro (o cliente é editável e a rede repete sozinha); `POST ?action=ad` `{ id }`; **`POST ?action=grant` `{ saveId }`** (desde `42b07bec`, decisão #12) — cortesia: tier pago sem loja, `provider: 'courtesy'`, zero crédito, idempotente por conta, teto global (`courtesy:count`). `Authorization: Bearer <ENTITLEMENTS_ADMIN_KEY>`; sem a variável a rota responde **404** (fail-closed, como `metrics.js`); teto por IP 10/min. **`POST ?action=rebirth-reset` `{ id }`** (desde 22/09/2026, decisão do dono **#62**) — zera `ent:<saveId>.aiLifetime.sprite` no RENASCIMENTO. Existe como rota porque o rebirth é **de cliente** (`src/utils/rebirth.ts`) e o contador vitalício é **de servidor**: o cliente avisa, o servidor confere. Três travas — `authorizeSaveAccess` (só o dono do save), **prova no save** (lê `<saveId>` na KV e exige `state.rebirth` com `at`/`fromStage`, senão **409 `rebirth-not-found`**) e **uma vez por conta** (`rebirthSpriteResetAt`; a 2ª chamada devolve `200 { jaFeito: true }` sem escrever). `aiForms` **não** é zerado. Ligada no cliente por `src/utils/entitlements.ts` › `resetSpriteLifetimeAfterRebirth`, chamada com `void` no `handleRebirth` do `App.tsx`: **falhar não pode bloquear o renascimento**, que é uma vez só na vida do save. Detalhe em [`06-REFERENCIA/api-workers.md`](06-REFERENCIA/api-workers.md). |
| **Credencial** | `ADMOB_SSV_ENABLED` — variável de servidor. `ENTITLEMENTS_ADMIN_KEY` (secret — a chave da cortesia; sem ela a rota não existe) e `COURTESY_MAX_ACCOUNTS` (secret, inteiro ≥ 0; ausente ou inválida → `COURTESY_DEFAULT_MAX = 25`). Nomes só, nunca valores (§0). |
| **Admin/GM do dono** (29/09/2026) | `ADMIN_EMAILS` — **secret** do Worker, lista de e-mails separada por vírgula/espaço, normalizada como no `emailToSaveId` (`trim` + minúsculas; ponto e `+tag` contam). Criar: `npx wrangler secret put ADMIN_EMAILS` na raiz (ou painel **Workers & Pages → soulmon → Settings → Variables and Secrets**, como *secret*). **Sem ela (ou vazia) ninguém é admin — fail-closed**; e sem `FIREBASE_PROJECT_ID` também ninguém é, mesmo com o saveId do dono (o saveId é calculável a partir do e-mail, não é prova). Quem decide é `functions/api/_admin.js` › `verifiedAdmin`, só a partir de ID token Firebase verificado (`verifyIdToken`: assinatura, `aud`, `iss`, `exp`, `email_verified === true`) **do próprio save**. Efeitos, todos derivados na LEITURA e **nunca gravados em `ent:`**: `GET` devolve `admin: true`, `tier: 'paid'` e `credits: ADMIN_CREDITS_DISPLAY` (exibição, não dinheiro); `spend` responde ok sem debitar; `save.js` serve `accountTier: 'paid'`; `generate-sprite` passa do `requirePaidTier`; tetos POR CONTA de sprite × `ADMIN_AI_CAP_MULTIPLIER` (3) **e** sub-teto mensal próprio `ADMIN_SPRITE_MONTHLY_CAP` (40, contador KV `ai:sprite:@admin:<mês UTC>`, sem PII; estouro = 503 `ai-monthly-budget-reached` igual ao global), **teto global mensal intacto** — pior caso de custo do admin ~40 x R$ 0,101 = ~R$ 4/mês; chat do admin na cota paga. Sem rota que leia/escreva outro saveId; comunidade/guilda tratam o admin como jogador comum. Auditoria: log `admin_session` sem e-mail nem saveId. **Desde 30/09/2026** `verifiedAdmin` também registra `admin_denied` (`logAdminDenied`) com um `reason` curto — `no-allowlist` (falta `ADMIN_EMAILS`), `not-listed` ou `saveid-mismatch` — **só para token VERIFICADO** (sem token ou com lixo, silêncio: é o tráfego comum); nunca e-mail nem saveId. É a forma de o dono ver no log do Cloudflare que o secret não foi criado. Como o cliente agora refaz a consulta do entitlement (login sem troca de `saveId`, volta ao primeiro plano — [05 §2.2](05-ARQUITETURA.md)), o papel de admin deixa de depender de a PRIMEIRA resposta chegar com token. Régua: `functions/api/admin.denied.test.js`. Contrato: [`../reviews/admin-corvo/impl-notas-backend.md`](../reviews/admin-corvo/impl-notas-backend.md). Régua: `functions/api/admin*.test.js`. |
| **Sem ela** | ⚠️ **O anúncio recompensado fica DESLIGADO por padrão**, e o GET devolve `adsEnabled: false` para a UI esconder a opção. Um endpoint aberto que dá crédito só porque o cliente pediu é farmável com um `curl`. Ligar de verdade exige Server-Side Verification do AdMob (o próprio Google chamando uma URL nossa assinada). |
| **Régua** | `functions/api/entitlements.test.js`, `entitlements.grant.qa.test.js` e `_entitlements.tierDerivado.qa.test.js` (os dois desde `a6c1cd8a`), `_entitlements.qa2.test.js` (desde `592e2c14` — `podarOrderDetails` nunca poda o pedido pago vivo que sustenta o tier; `ORDER_HISTORY_MAX = 200`). Conta com lápide → 410 no GET e no POST (desde `592e2c14`). |

Desde `a6c1cd8a` (QA Rodada 1): (1) `handleGrant` exige `typeof saveId === 'string'` ANTES do regex (`RegExp.test` coage array/número) e a **ação desconhecida responde 404 `Not found`**, o mesmo corpo do `grant` sem chave — ⚰️ `400 Unknown action` deixava uma sonda sem chave distinguir `?action=grant` (404) de `?action=x` (400), e o 404 que existia para esconder a rota passava a confirmá-la (achado B1); (2) **o tier é DERIVADO na auditoria de reembolso**: `auditRefunds` termina com `ent.tier = paidProviderOf(ent) ? 'paid' : 'demo'` — ⚰️ rebaixava para `demo` por pedido desfeito sem olhar os outros, e com a cortesia isso deixava `tier: 'demo'` com `provider: 'courtesy'`. **Consequência provisória (#40): a cortesia SOBREVIVE ao reembolso da Play**; se o dono decidir o contrário, marca-se o pedido `courtesy:*` como `voided` ali.

**Beta-full (18/10/2026, PR #397):** `GET /api/entitlements?action=beta-full` (antes de o save existir; só o ID token decide) devolve `{ betaFull }`; o GET/POST normal, quando o e-mail verificado está em `BETA_EMAILS`, devolve `tier: 'paid'`, `provider: 'beta'` e `betaFull: true` — **derivado na leitura, nunca gravado** em `ent:` (tirar o e-mail da lista revoga na leitura seguinte; uma compra real soma por cima). O admin vence: com `admin`, `betaFull` é falso. Guard: `functions/api/betaFull.test.js`.

**`POST ?action=buy-essence { id, element, qty: 1|5, opId }`** (Cambista, 30/10/2026, REGISTRO §205): essência por Créditos. O PREÇO sai do servidor (`_essenceShop.js › essencePackPrice`), nunca do corpo; `opId` é obrigatório (8–64 caracteres `[A-Za-z0-9_-]`, senão **400 `bad-op`**); a repetição do mesmo `opId` devolve a resposta gravada (`essbuy:<saveId>:<opId>`, 24 h, `replay: true`) sem cobrar. Recusas: `unknown-element` e `bad-qty` (400), `locked` (403: elemento fora de `defeatedElements` do save GRAVADO), `cap` (409: passaria de `ESSENCE_MAX_PER_ELEMENT`), `insufficient` (402, via `spendCredits`). O admin não paga (`logAdminSession('buy-essence')`). Log `essence-buy`. Toda a rota passou a sair embrulhada em `comEntitlementLegivel` (503 `entitlement-unavailable`, [§1.1](#11-os-módulos-internos-que-quase-toda-rota-atravessa)); o mesmo vale para `account`, `billing`, `generate-sprite`, `gm-rift-payout`, `sprite-admin` e `save`.

### 2.11 Comunidade e cooperativo — `/api/community`

| | |
|---|---|
| **Para quê** | Perfis públicos, diretório, Torneio (PvP assíncrono), amigos, presentes e seasons. O modo cooperativo saiu para `/api/guild` ([§2.11-A](#211-a-a-guilda--apiguild)). |
| **Cliente** | `src/utils/community.ts` — `pushProfile` e as leituras. **O `pushProfile` só é chamado com `gameState.pvpEnabled` verdadeiro**: sem esse portão, quem nunca ativou o PvP tinha nome, pet e atributos publicados assim mesmo. |
| **Servidor** | 21 ações em `functions/api/community.js` (1166 linhas — `wc -l`, 29/10/2026): `profile`, `nickname` (reserva do apelido único, `409 name taken`), `names` (sugestões por prefixo ≥ 2 letras, só do diretório público), `players`, `player`, `opponents` (`?reroll=1`: UM sorteio novo por intervalo entre combates, `429 reroll used`), `duelStart`, `match`, `rank`, `seasonResult`, `closeSeason`, `trophies`, `friends`, `gift`, `gifts` (`&ack=1` entrega sem apagar), `giftsAck` (POST, até 50 `gids`) e os aliases `coop`, `coopCreate`, `coopJoin`, `coopCheckin`, `coopLeave` (⚠️ só ALIASES de `guild.js`, envelope antigo `{ group }` — nenhum cliente os chama). Desde `592e2c14` o estado do coop mora em `_coop.js`, `closed:<season>` tem TTL de 400 d (`CLOSED_SEASON_TTL`) e toda ação com `id` = ator responde **410** para conta com lápide. **Mudanças de 20 a 28/10/2026:** o perfil público ganhou `artLine`, `spriteUrl` (só `/api/sprite-image?k=…` ou a allowlist do CDN) e `element` (`_artLine.js`); o **apelido é único** (`claimNick`/`nickKey` em `_profile.js`, sem diferenciar maiúsculas; `nameTaken` na resposta de `profile`); o **resgate de presentes é por `ack`** (L03-01, 21/10: cada presente tem `gid`, o D1 trava a entrega por `gift:<saveId>:<gid>` e `GIFT_ACK_LEASE_MS` = 10 min devolve a trava se o ack se perder); `closeSeason` compara a chave por `secretEquals` e **simulado nunca leva prêmio** (o troféu desce ao próximo jogador real). |
| **Duelo fantasma** (combate v3, PR5, 06/10/2026; reescrito sobre a antiga contabilidade de 30/09) | O Torneio é decidido NO SERVIDOR e os pets lutam sozinhos; o dono só torce. Regra em **`functions/api/_duel.js`** (+ `_duel.d.ts`), sobre o espelho do núcleo `_combate.js` (`fightSteps`). Fluxo: `GET opponents` devolve cada oponente com `duel: { level }` e `me.duel`, **sem semente e sem a ficha** (a ficha vem do SAVE, `loadDuelSide`, com o teto S1 `maxLevelFor`); `POST duelStart { id, opponentId }` carrega as duas fichas, faz `forfeitPending` de duelo anterior, recusa `429 daily limit` (`MATCHES_PER_DAY` = 5), sorteia a semente (`crypto.getRandomValues`), grava `rank:<season>:<saveId>.pending` com as fichas CONGELADAS e responde `{ seed, me, opp, matchesLeft }`; `POST match { id, opponentId, taps?, forfeit? }` usa a semente e a ficha do SERVIDOR (`taps` = 20 inteiros em [0,16], `sanitizeTaps`; `cheers` ainda é aceito como apelido antigo), roda `simulateDuel` e fecha em `settleMatch` (dono único dos pontos). **Desistência = derrota**; `forfeit` sem duelo aberto → 409 `no open duel`. **Idempotência (QA-4/QA-5, 26/10/2026):** o reenvio do MESMO `match` (resposta perdida na rede) devolve o resultado já liquidado com `replayed: true`, sem gastar partida; oponente que sumiu no meio (perfil apagado, PvP desligado, oculto) CANCELA sem custo — `404 opponent unavailable` com `cancelled: true`, a partida volta (`refundOpenDuel`) e ninguém pontua. Vantagem elemental: o Torneio segue NEUTRO (`elementScale` 0); só a Guerra de Guildas usa 0,5 (`_elementoBase.js`). Régua: `_duel.v3.test.js`, `community.duel.v3.test.js`, `combate.parity.test.js`. |
| **Identidade** | O `id` de ENTRADA é sempre o `saveId` do PRÓPRIO dono (autenticado). Alvos de outra pessoa (`friendId`, `opponentId`, o `?id=` do `player`) chegam como **pid público** e são resolvidos pelo índice `pid:<pid>`. **Nenhuma resposta pública devolve `saveId`** — há teste travando. |
| **Credencial** | `SEASON_ADMIN_KEY` — `wrangler secret` (e o MESMO valor no worker de push). |
| **Sem ela** | `closeSeason` não pode ser chamada e os troféus não são entregues. |
| **Régua** | `community.test.js`, `community.coop.test.js`, `community.pvpGate.test.js`, `community.directoryConsent.test.js`, `community.playerOracle.test.js`, `community.duel.v3.test.js`, `bond.parity.test.js`. |

**O gate de PvP** (`BOND_PVP_MIN_LEVEL`) é decidido pelo SERVIDOR
(`functions/api/_bond.js`, ação `profile`), porque o cliente é editável. A recusa
volta como `pvpBlocked: true` **com os números** (`minBondLevel`, `bondLevel`), e
o cliente exibe esses, nunca uma constante própria.

**Acrescentos de 30/10 a 01/11/2026 em `community.js`.** (1) `?action=strays` (GET, entra em `HEAVY_ACTIONS`/`CACHEABLE_ACTIONS`) devolve o pool ANÔNIMO de desgarrados de jogadores e `?action=strayStatus` o estado/progresso de recuperação do próprio titular (`_strays.js`, §213, REGISTRO); o `lastLoginAt` do perfil é tocado no GET do save e no POST do perfil. (2) `?action=forms` (GET) lê as formas passadas de um perfil público (`_formHistory.js`). (3) `rank` e `closeSeason` leem o índice `rankIndex:<season>` (`_rankIndex.js`): só leitura AUTENTICADA preenche ou poda o índice, e se ele ainda não está completo (`done: false`) vale o caminho antigo, com o evento `season.close.fallback`; o `closeSeason` reconfere com a linha `rank:` os primeiros antes de premiar. (4) `guildCreate`/`guildJoin` e o duelo recusam jogador em BB (`bb-locked`, `_velado.js`) quando `ONBOARDING_VELADO` está ligado.

**Teto por IP em dois baldes (§346, 13/11/2026).** Toda chamada de `/api/community` gasta do balde `community` (`LIGHT_LIMIT`, 120/min/IP); só a varredura que chega ao KV (`HEAVY_ACTIONS`, sem acerto de cache) gasta TAMBÉM do balde `community-heavy` (`HEAVY_LIMIT`, 20/min/IP). Antes era um balde só medido com limites diferentes: a varredura conferia "20 chamadas de qualquer tipo no minuto", e abrir a aba Amigos já passava disso — a busca por apelido do "Convidar" respondia 429 e a tela mostrava a mensagem genérica. `names` (sugestões de apelido, 1 `list` de 8 chaves) saiu de `HEAVY_ACTIONS`. O cliente traduz cada erro do convite (`src/utils/amizadeErro.ts`); "não existe" e "escondido" seguem iguais (`friend not found`). Régua: `functions/api/community.amigoPorNome429.test.js`.

**Busca do "Convidar amigo" sem gate de PvP (§351, 13/11/2026, decisão do dono).** `GET ?action=players&search=<termo>&lookup=friend&id=<saveId>` (cliente: `listPlayers(termo, { friendOf: saveId })`, usado só por `addByName`) acha qualquer jogador visível (não `publicHidden`), com PvP ligado ou desligado, menos a própria conta — a mesma régua das sugestões `names`. Exige o dono do `id` (`denyUnlessOwner`), termo não vazio (senão 400), não entra no cache de borda e devolve só `{ id: pid, name, stage, spriteUrl? }`; perfil com PvP desligado tem o pid só lido (`pidSoLeitura`), nunca emitido. O diretório (`players` sem `lookup`), `opponents` e `sparOpponents` continuam exigindo `pvpEnabled`. Régua: `functions/api/community.amigoPvpOff.test.js`.

### 2.11-A A Guilda — `/api/guild`

| | |
|---|---|
| **Para quê** | A roda de até 6: Bosque, fio, marés, gestos, Feira, resgate, a Guerra de Guildas 4×4, a Casa/Loja e os três prédios do clã ([02 §56-A](02-REGRAS-DE-NEGOCIO.md#guilda)). O estado continua nas chaves `coop*` (sem migrar para `guild:*`). |
| **Cliente** | `src/utils/community.ts` (bloco da Guilda: `getGuild`, `createGuild`, `joinGuild`, `guildThread`, `guildGesture`, `hitGuildRaid`, `getGuildRewards`, `claimGuildReward`, `leaveGuild`, …). Toda chamada leva `Authorization` e o `dayKey` do JOGADOR. |
| **Servidor** | `functions/api/guild.js` (a resposta, `vistaDaGuilda`) + `functions/api/_coop.js` (estado e constantes) + `functions/api/_profile.js`. Classe de rate limit ÚNICA e leve: `GUILD_LIGHT` (60/min/IP, bucket `guild`) — nenhuma ação varre prefixo. |
| **Credencial** | `GUILD_MEMBER_SECRET` — `wrangler secret put GUILD_MEMBER_SECRET` (só o NOME aqui, nunca o valor). Entra no id opaco do membro (`idOpacoDoMembro`, SHA-256 de `soulmon-guild-member|<segredo>|gid|save`, 16 hex). |
| **Sem ela** | A rota funciona (o sal é vazio) mas o `memberId` fica **previsível** para quem conhece guilda + save — o segredo existe para que ele seja opaco de verdade. ⚠️ **Depende do dono**: criar o segredo em produção (item no STATUS). |
| **Ações novas desde 11/10/2026** (`GUILD_ACTIONS`, 36 no total) | `guildWar` (GET) e `guildWarSeek` (POST — o servidor monta os esquadrões a partir dos SAVES, pareia por tamanho e resolve com o combate v3; uma guerra por guilda por dia do jogador; vantagem elemental a meio efeito) · `guildDonate` (doação de Bits à Casa; o servidor devolve `accepted` e o cliente só desconta isso; `429 daily limit`) · `guildShopBuy` (Loja do clã, `_lojaCla.js`: o cliente manda só `itemId` + `opId`, preço e saldo são do servidor, idempotente por `opId`, `409 already owned`/`not enough bits`/`op reuse`; catálogo `LOJA_CATALOGO`, só cosmético da Casa, nada por pessoa) · `guildSlot` (peça no slot da Casa) · os prédios do clã `claPraca`/`claPracaSlot`/`claPresente`/`claPresenteClaim`, `claPlantio`/`claPlantar`/`claSortear`/`claRegar`/`claProteger`/`claColher`, `claMisterio`/`claMisterioEnviar`/`claMisterioTarefa`/`claMisterioClaim` (`_claPraca.js`, `_claPlantio.js`, `_claMisterio.js`; limites no dia do SERVIDOR em UTC; as 4 do Mistério têm lápide `404 gone` desde 14/11/2026, REGISTRO §374). |
| **A Feira do Chefe e o Desafio — LIGADA em 29/10/2026** | `guildFeira` · `guildFeiraAttack` · `guildFeiraClaim` · `guildFeiraTrailStart` · `guildFeiraTrailDone` (`_feira.js`). A constante `FEIRA_CHEFE_DESDE` passou de `2099-12-31` (desligada) para **`2026-10-29`** em `7b5e8ca172` (decisão do dono em modal); a variável de ambiente de mesmo nome, se for uma data válida, manda sobre ela (§0.1). Com a Feira desligada as ações respondem **404 `not available`**. Portões do Vínculo (`_gates.js` › `BUILDING_GATES`): `hall.feira` 5, `hall.guilda`/`hall.grove` 2, `arena.guerra` 3. Referência: [06 `api-workers.md`](06-REFERENCIA/api-workers.md) (`_feira.js`). |
| **Famílias de chave e TTL** | `coop:<gid>`, `coopOf:<save>`, `coopCode:<code>`, `coopFio:<gid>:<save>` — 120 d, **sem TTL com Bosque plantado** · `coopCk` 120 d · `coopMem` 120 d · `coopGest` 3 d · `coopHit` 21 d · `coopRaidOk`, `coopClaim`, `coopPart` 60 d · `coopDias`, `coopShell`, `coopScenes` sem TTL (progresso/conquista do titular). Detalhe: [07 §8.1](07-DADOS-E-SAVE.md). |
| **Exclusão e exportação** | `account.js`: a exclusão chama `coopLeave(…, { exclusao: true })` + `apagarClaims`; a exportação traz só o que é do titular (o fio próprio, a participação, resgates e cenários) — nunca outro membro, nunca dano. O inventário da exclusão diz o que expira por TTL (`coopHit`, até 21 dias). |
| **Telemetria** | seis eventos `guild_*` ([§2.12](#212-telemetria--apimetrics)), sem id de guilda nem pid. |
| **Push / widget** | **Nenhum**: `guild.semPush.contract.test.js` trava que a Guilda nunca notifica; o widget não tem superfície própria da Guilda (WPG-14); desde 29/09/2026 o widget A mostra só o NOME do estágio do Bosque (chave `grove_stage`, da memória local `groveLocal`, sem número nem membros — `widgetSemCobranca.contract.test.ts`). |
| **Régua** | `functions/api/guild.*.test.js`, `guildReward.contract.test.js`, `account.guildBosque.test.js`, `account.guildFeira.test.js`, `community.coop.test.js` (aliases), `src/utils/guildRules.parity.test.ts`. |

### 2.11-B Diretório de clãs e pedidos de entrada (31/10/2026)

REGISTRO §203, pedido do dono de 30/10/2026. Quem NÃO tem clã vê os clãs com vaga (`GET guildDirectory`) e pede para entrar (`POST guildRequest`; `guildRequestCancel` desfaz); o ANFITRIÃO (`hostSave`) lista (`GET guildRequests`), aprova ou recusa (`POST guildRequestDecide`) e pode fechar a fila (`POST guildRequestsOpen { open }` → `dirClosed` no blob do clã; pedido com a fila fechada = **409 `requests closed`**). Entrar por código segue valendo; a aprovação do anfitrião é o consentimento. O módulo `_claDiretorio.js` é o dono das chaves `coopDir:<dirId>` (UMA por clã com vaga; `dirId` OPACO), `coopReq:<saveId>` (o pedido pendente de quem pede, 7 d) e `coopReqIn:<gid>:<requestId>` (o mesmo, visto pelo clã, 7 d) — ver [07 §8.1](07-DADOS-E-SAVE.md). Tetos: `DIRETORIO_MAX` e `PEDIDOS_MAX` = 30, `PEDIDO_TTL` = 7 d. O `list` do KV é eventualmente consistente (~60 s): a vaga é CONFERIDA de novo no pedido e na aprovação. A exclusão de conta apaga o pedido (`apagarPedido`). Também em 31/10: `POST claSortear { id, dayKey }` atribui a função do dia no plantio do clã (`'water'` ou `'protect'`, 1 `protect` por clã/dia; `_claPlantio.js › funcaoDeHoje`) — a rega só vale com a função `water` (`no-draw`).

### 2.12 Telemetria — `/api/metrics`

| | |
|---|---|
| **Para quê** | Medir produto sem medir pessoa. |
| **Cliente** | `src/utils/telemetry.ts` — `track`, `flush`, `installTelemetryAutoFlush`, `isTelemetryEnabled`/`setTelemetryEnabled`, `telemetryConsentCopy`. `ENDPOINT = '/api/metrics'`, `MAX_QUEUE = 200`, `MAX_BATCH = 100`. Todo evento tem esquema declarado em `EVENT_SCHEMA` e passa por `sanitizeEvent`. `TELEMETRY_UNLOCK_REASON` ganhou `revealDemo: 4` em 20/09/2026 (`a1181a5b`, REGISTRO 13.19 — o convite do reveal demo), e `unlock_view`/`unlock_dismiss` aceitam `reason` 0–4 (era 0–3); `unlockReasonCode` traduz `'reveal-demo'`. O 4 de `TELEMETRY_PURCHASE_REASON` continua `onboarding` de propósito — a compra que sai do reveal demo É a compra do onboarding, e o balde tem de ser um só. |
| **Guilda (29/09/2026)** | Seis eventos, espelhados em `EVENT_SCHEMA` nos dois lados: `guild_create` (sem prop), `guild_join` (`size` 2–12), `guild_leave` (`size` 0–11, `weeks` faixa 0–3), `guild_thread` (`kind` 0–1; 1 reservado à semente, G3), `guild_raid` (`outcome` 0 rodada · 1 dissipada vista · 2 recuou vista), `guild_stage` (`level` 1–5). O servidor conta `<evento>.<prop>_<valor>` iterando o SCHEMA (nunca as props recebidas) e confere a allowlist com `hasOwnProperty`. **Nunca** id de guilda, pid, nome ou contagem por pessoa. ⚠️ O convite da Guilda para quem não tem conta reusa o motivo `shop` do `unlock_view` (não há motivo próprio — depende do dono/servidor). |
| **Servidor** | `functions/api/metrics.js`. Escrita: agrega em **uma chave por DIA** (`m:YYYY-MM-DD`) com contadores somados de todo mundo. Leitura: `GET`, janela FECHADA lida chave a chave (nada de `list()` por prefixo), com teto `MAX_READ_DAYS`. Espelha o cliente: `EVENT_SCHEMA` com `reason` 0–4 em `unlock_view`/`unlock_dismiss` e `REASON_LABEL` com o 5º rótulo `reveal_demo` (20/09/2026); `PURCHASE_REASON_LABEL` = os 4 primeiros + `onboarding` (`REASON_LABEL.slice(0, 4)`), para o 4 da compra não virar `reveal_demo`. A régua da paridade cliente↔servidor é `src/utils/telemetry.test.ts`. |
| **Credencial** | `METRICS_ADMIN_KEY` — `wrangler secret`, enviada num header próprio (`METRICS_KEY_HEADER`), comparada por `secretEquals`. |
| **Sem ela** | ⚠️ **A rota de leitura responde 404, não 401**, de propósito: um 401 confirmaria que o endpoint existe. Ou seja, a métrica está instrumentada e agregada e **ninguém consegue ler nada** até o segredo existir. |
| **Leitura fora do app** | `tools/metrics-read.mjs` (transporte, janela livre) + `tools/metricsReport.mjs` (regras puras, testadas em `tests/metricsReport.test.ts`). `METRICS_ADMIN_KEY=… node tools/metrics-read.mjs --from … --to …`, ou `--file resposta.json` offline. **O funil da semana** (desde `42b07bec`, decisão #18): `METRICS_ADMIN_KEY=… node scripts/metrics-report.mjs [--url $APP_URL] [--to AAAA-MM-DD] [--days 7] [--full]` — últimos 7 dias, tabela install → onboarding_step → first_task_done → day_active → week_active → retained d1/d7/d30 com `n` e "% do topo" (rotulada APROXIMADA: o agregado é por dia de evento, sem coorte); `--full` anexa o relatório de `tools/metricsReport.mjs`. Saídas: 0 ok · **2 sem chave** · 3 chave recusada (404/401) · 4 outro HTTP · 1 erro. |
| **Régua** | `functions/api/metrics.test.js`, `tests/metricsReport.test.ts`. |

Três princípios que são responsabilidade do arquivo de servidor: **agregados,
nunca conteúdo** (não há chave por usuário nem lista de eventos — não é política
de retenção que alguém precisa lembrar de aplicar, é a **forma do dado**);
**pseudônimo, nunca identidade** (`batch.id` é validado e DESCARTADO; o `saveId`
não aparece em lugar nenhum do arquivo); e **sem PII derivável** (a maior
resolução é o DIA, e dia fora de `MAX_DAY_SKEW_DAYS` é descartado).

⚠️ **O que este agregado não consegue responder, e não é bug**: **retenção por
COORTE de instalação** e conversão em N dias. A chave é o dia do EVENTO; não
existe dia de instalação em lugar nenhum, logo não existe coorte. O que existe
é `retained.d1/d7/d30` — o maior marco cruzado por pessoa, contado no aparelho
e emitido 1× por marco (`d7` = "voltou em algum dia de D7–D29"). ⚰️ Até
`f4086ce0` este parágrafo e o `notes.unreadable` do próprio GET diziam "retenção
D1/D7/D30" ilegível, contradizendo o `retained.d7` do mesmo JSON (review 07, QA
Rodada 1); desde `a6c1cd8a` a resposta traz `notes.retained` com a definição.

**Mais três mudanças de `a6c1cd8a`** (review 07): `app_open.source` aceita **4 =
`invite`** (`?src=convite`, o link do E0; `TELEMETRY_OPEN_SOURCE.invite` no
cliente, `OPEN_SOURCE_LABEL` no servidor e em `tools/metricsReport.mjs`;
`limparOrigemDaUrl()` apaga o `?src=` da URL depois do `track` do boot, senão um
favorito reemitia `invite` toda semana) · `applyAggregate` soma
**`week_active.active_days.<n>`** (⚰️ o campo saía do aparelho, passava pelo
schema e morria no servidor — custo de privacidade sem retorno; é a leitura da
hipótese de hábito do E0) · no cliente, evento gerado com a **aba oculta** vai
para a fila `soulmon-telemetry-hidden` e é reprocessado quando a aba volta
(⚰️ era descartado — o `day_active` da virada à meia-noite morria com o PWA em
segundo plano; ver `07-DADOS-E-SAVE.md` §4.1).

### 2.13 `/api/config` e `/api/account`

| Rota | Para quê | Credencial |
|---|---|---|
| `GET /api/config` | Configuração **pública**: `authRequired` (= `!!FIREBASE_PROJECT_ID`) e `transcribeAvailable` (= `GROQ_API_KEY` presente, porque a rota exige a chave). Existe por causa do overlay, que precisa saber se deve **exigir login** ou ainda aceitar e-mail digitado. `Cache-Control: public, max-age=300`. Desde 11/10/2026 também `billingDisabled` e `chatDisabled` (os interruptores de [§0.1](#01-interruptores-listas-e-ajustes--só-o-nome-29102026)). Cliente: `src/utils/serverConfig.ts`; no desktop, `isAuthRequired` em `desktop/renderer/src/cloudSync.ts` (que em caso de dúvida responde `true`). | nenhuma própria |
| `/api/account` | **Exportação** (`?action=export`) e **exclusão** (`POST ?action=delete-request` → `delete-confirm`) do que o servidor guarda. Cliente: `src/utils/accountData.ts`, `src/components/AccountDataSection.tsx`. | `FIREBASE_PROJECT_ID` (via `requireVerifiedOwner`) |

⚠️ **`/api/account` é FAIL-CLOSED**, ao contrário do resto do app. O `saveId` é
SHA-256 do e-mail por algoritmo público: com fail-open, `delete-confirm` seria
"apague a conta de qualquer um cujo e-mail eu conheça" e `export` seria "baixe a
vida de quem eu souber o e-mail". Enquanto `FIREBASE_PROJECT_ID` estiver
desligado, as duas respondem **503 `auth-unavailable`** — **indisponível é melhor
que perigosa**.

O que a exclusão faz, declarado no cabeçalho de `account.js`: **APAGA** o save,
`profile:`, `pid:`, `rank:` (todas as seasons), `gifts:`, a menção do usuário na
lista de amigos de terceiros, desde `42b07bec` (decisão #23) as inscrições
`push:*`/`fcm:*` de `PUSH_SUBSCRIPTIONS` da conta — desde `a6c1cd8a` pelo
**índice inverso `pushidx:<saveId>`** (custo fixo, sem `list`; ⚰️ a varredura por
prefixo com teto `MAX_SCAN_PAGES = 20` ficou como fallback só para conta sem
índice, porque estourava o teto de subrequests com ~900 inscrições; registro sem
`saveId` fica fora do alcance, e o cliente chama os `DELETE` dos dois canais
**antes** do `delete-confirm`: `revokePushBeforeDelete` em
`src/utils/accountData.ts`, agora com teto de 8 s por canal) e, desde `a6c1cd8a`,
os **sprites de IA** (`sprite:img:`/`sprite:lock:` por prefixo com o saveId e o
`sprite:blob:` que cada cache aponta; blob órfão declarado em `NOT_INCLUDED`);
**GRAVA** a lápide `del:done:<saveId>` (30 dias, `_accountTombstone.js`) ANTES da
primeira destruição — desde `592e2c14` **toda rota autorizada** responde **410
`account-deleted`** (+ `deletedAt`) enquanto ela viver (⚰️ só `save.js`), e o cliente
(`cloudSave.ts` › `reagirContaExcluida`) guarda o local em `CONFLICT_BACKUP`, limpa o
aparelho e desloga; **um login posterior à exclusão REABRE** (`auth_time` > `at`,
`gateTombstone` — ⚰️ a R1 bloqueava o próprio titular por 30 d, em loop; provisório #56),
e o login confere a lápide ANTES do onboarding (`checarContaExcluidaNoLogin`);
**SAI do grupo cooperativo** (`_coop.js` › `coopLeave`, passo 3b, desde `592e2c14` —
⚰️ o membro apagado ficava fantasma por 120 d e a meta nunca mais fechava);
**MINIMIZA** `ent:<saveId>` (some o que é USO —
`aiLifetime`, `adDate`, `adCount` — e ficam os campos de DINHEIRO); e
**ANONIMIZA** o vínculo `ord:<orderId>` (no D1, `order_claims.save_id`) — **REGISTRO §49, decisão do dono de 14/10/2026: excluiu a conta, paga de novo, mesmo voltando com o mesmo e-mail**. No passo 5c, `anonimizarClaims` reescreve o dono do vínculo para a SENTINELA `deleted` (`CLAIM_EXCLUIDA`): a trava "um comprovante, uma conta" continua de pé, sem nenhum saveId ou e-mail, e o `ent:` minimizado vira `tier: 'demo'` e `credits: 0` (só a CORTESIA do dono segue `paid`); ⚰️ o texto antigo dizia que o direito pago "sobrevive" à exclusão. O `ent:` minimizado ainda guarda `aiLifetime.sprite`, `aiForms` e `aiRegen`, para excluir e relogar não devolver gerações. Desde 25/10/2026 a exclusão também **APAGA** o ranking (`rkme:` e a linha `rk:*`), o lastro do Endless Rift (`riftlayers:`), os prêmios do Rift pendentes/pagos (`rift-pending:`/`rift-paid:`), o apelido reservado (`nick:`/`nickof:`) e o **e-mail do titular gravado em `sprite:img:*`**; a exportação mostra esse e-mail. A **exportação** (`action=export`) devolve `friends[]`
como **pid público** (`pidDeAmigo`, desde `592e2c14` — ⚰️ era a única rota que
entregava saveId de terceiro) e declara em `naoIncluido` a lápide (30 d). Desde 30/09/2026 o campo `what` de cada item de `NOT_INCLUDED` e as linhas de `apaga`/`minimiza` montadas em `plan()` de `account.js` estão em **inglês** (base do produto; o par `pt-BR`/`en` do texto longo já existia) — `what` é rótulo estável para quem lê o JSON, então quem o compara por texto precisa reler. ⚰️ O
vínculo Steam (`ord:steam:own:*`) também era declarado ali como retido por 5 anos;
desde **22/09/2026** ele é **APAGADO na exclusão** (decisão do dono **#54** — o
SteamID64 é identificador de terceiro e a justificativa fiscal não cobre licença
de posse), no passo **5b**, por chave **derivada** de `consumedOrders`
(`steamLicenseKeysOf`) e não por varredura.

**A ordem do `delete-confirm` mudou em `a6c1cd8a`** ("o que pode falhar vai
primeiro", `03-arquitetura-r1.md` §2.4): token → inventário → lápide → varredura
de amigos (a única que ainda pode estourar; se estourar, a lápide é desfeita e
sobe 500 — retry com o mesmo token em 15 min) → **daqui nada lança** (cada passo
em `try/catch`, o que falhou vai em `executado.falhou`) → 3b `coopLeave` (desde
`592e2c14`) → push por índice (`via: 'index+scan'` se o índice estiver cheio) →
sprites → minimizar `ent:` → `rank:`/`gifts:`/`pid:`/`profile:` → **o save por
último** → o token só sai se nada falhou. ⚰️ O save era o PRIMEIRO delete: o retry
encontrava 404 com o token ainda válido e nada mais para apagar. A resposta traz
`executado.inscricoesDePushApagadas`, `spritesApagados` e `falhou`.

### 2.14 `/api/rtdn` — notificações da Play em tempo real

| | |
|---|---|
| **Para quê** | A Google avisa (Pub/Sub **push**) que uma assinatura mudou — renovou, cancelou, expirou — para a vitrine abrir e fechar no tempo certo, sem esperar o jogador reabrir o app. |
| **Servidor** | `functions/api/rtdn.js` (`POST`) + `functions/api/_pubsubAuth.js`. **Autentica o JWT OIDC do Pub/Sub** (`verifyPubsubPush`: RS256 contra o JWKS da Google; confere `iss`, `aud`, `email`, `email_verified`, `exp`/`iat`; nunca lança) — sem ele, **401**. **O payload nunca é confiado:** só aponta um `purchaseToken`; a verdade vem de um novo GET em `purchases.subscriptionsv2` (`fetchSubscriptionV2`, `interpretSubscription`, `resolveSubscriptionRoot`). Só o ESTADO da assinatura é escrito (`ent.sub`, via `applySubscriptionState`); **nunca** tier, Créditos ou item entregue — fechar a vitrine não retira o que a pessoa já tem. |
| **Idempotência** | Por `messageId` (D1 `rtdn_messages`, `migrations/0003_rtdn_messages.sql`; sem `DB` cai no KV): o Pub/Sub entrega "pelo menos uma vez" e reentrega por até 7 dias; a linha vence em 8 dias. |
| **Respostas** | 401 sem JWT válido · 503 sem configuração (`pubsubAuthConfigured`) · 2xx quando tratada OU quando não há nada a fazer · 5xx quando a Google ou o armazenamento falhou, para o Pub/Sub tentar de novo com recuo. Log estruturado, token sempre mascarado (`maskToken`). |
| **Credencial** | `RTDN_AUDIENCE` (a URL exata do endpoint configurada como audience na assinatura push), `RTDN_PUSH_SA_EMAIL` (a service account de push), mais `ANDROID_PACKAGE_NAME` e `GOOGLE_PLAY_SERVICE_ACCOUNT` (as de sempre) — nomes só, §0. |
| **Régua** | `functions/api/rtdn.test.js`. |

### 2.15 Rotas do GM e do beta (11/10 a 28/10/2026)

> ✅ **`/gm/*` abre no navegador (10/11/2026).** Causa: `assets.not_found_handling = "single-page-application"` responde o `index.html` a toda NAVEGAÇÃO antes do Worker, então `functions/gm/*.js` só era alcançada por `curl`. O conserto óbvio, `assets.run_worker_first` (`a4f90382b`), foi revertido (`9454d68a8`) porque derrubou `/api/*`. **Solução adotada, sem tocar em `assets`:** `scripts/build-gm-pages.mjs` (passo do `npm run build`) executa o `onRequestGet` de cada página (`soulmons`, `rift`, `carta`, `reviews`) e grava `dist/gm/<nome>.html` — arquivo existente é servido ANTES do fallback SPA. Sem nonce por requisição, os `<script>` inline são liberados por HASH sha256 na CSP, escrita por página no bloco `# >>> gm-pages` do `dist/_headers` (`!` destaca os cabeçalhos globais). `dist/` é commitado: rodar `node scripts/build-gm-pages.mjs` depois de mudar `functions/gm/*` (o teste `src/deploy/gmPaginasEstaticas.contract.test.ts` falha se estiver defasado e se `run_worker_first` reaparecer). **Não habilitar `run_worker_first`.** As rotas de dados (`/api/gm-*`) seguem pelo Worker com o ID token do GM.

As rotas de ADMIN (`GET /api/crash`, `top-ai`, `sprite-admin`, `gm-*`) respondem **404 sem a variável** (`METRICS_ADMIN_KEY`) ou **403 `forbidden` idêntico** a quem não é GM — nenhuma confirma que existe.

| Rota | Para quê | Quem entra |
|---|---|---|
| `GET /api/crash` · `POST /api/crash` | Diagnóstico de falhas do beta sem SDK de terceiro: `sanitizeReport` é allowlist, o servidor re-limpa (`scrub`) e agrupa por assinatura (`crash:<dia>:<assinatura>`, TTL 14 d). Cliente: `src/utils/crashReport.ts`; leitura: `node scripts/crash-report.mjs`. `CRASH_DISABLED` → 202 sem gravar. | `POST` anônimo (10/min/IP); `GET` com `X-Metrics-Key` = `METRICS_ADMIN_KEY` |
| `GET /api/top-ai?day=` | Top 20 consumidores de IA por bucket (`chat`, `sprite`, `transcribe`, `suggest`), `saveId` truncado em 8. `node scripts/top-consumidores.mjs`. | `X-Metrics-Key` |
| `POST /api/sprite-admin?action=release-form` | Apaga a arte em cache de UMA forma e devolve 1 unidade de `aiForms[formId]` (o vitalício não volta). `node scripts/liberar-forma.mjs`. | `X-Metrics-Key` |
| `GET`/`POST /api/rankings` | Placar genérico por jogo e período (`_rankings.js`: `RANKED_GAMES`, semana ISO ou mês UTC, faixas de madeira a diamante); `POST { id, game, score, period? }` guarda o MELHOR score. | ID token do dono do `id` (`authorizeSaveAccess`); 60/min/IP |
| `GET`/`POST /api/gm-rift-payout` | Revisão dos prêmios mensais do Endless Rift: o fechamento só GRAVA o top 3; os Créditos (50/25/10) saem quando o GM aprova (`approveRiftPrize`, idempotente; `rejectRiftPrize`). Lastro do mês e histórico por jogador à vista. | ID token de e-mail em `ADMIN_EMAILS` |
| `GET /api/gm-soulmons` | Lista paginada dos Soulmons gerados (24 por página; imagem, formId, nome do perfil público, e-mail do titular, quando gravado). | ID token de e-mail em `ADMIN_EMAILS` |
| `GET /gm/soulmons` · `GET /gm/rift` | Cascas HTML sem dados e sem link no jogo; login Firebase (Google) no navegador usando `FIREBASE_API_KEY`/`FIREBASE_AUTH_DOMAIN` do `vars`. Como as Pages Functions não herdam `public/_headers`, a resposta leva `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `noindex` e o SDK do Firebase com SRI (`functions/gm/_gmPage.js`, versão fixa `FIREBASE_VERSION`). | quem abrir; os dados só vêm com o ID token do GM |


---

## 3. Deploy

### 3.1 A URL de produção, e as fontes que têm de concordar

**`https://soulmon.mateus-sprnd.workers.dev`**

| Fonte | Símbolo |
|---|---|
| `capacitor.config.json` | chave `server.url` |
| `desktop/renderer/src/config.ts` | `APP_URL` |
| `desktop/electron/main.js` | `FULL_APP_URL` (com override por `process.env.SOULMON_APP_URL`) |
| `workers/wrangler.toml` | `[vars] APP_URL` |

**Quem obriga as fontes a concordarem é `src/deploy/appUrl.contract.test.ts`** —
essa é a régua viva, não esta lista. Ele tem quatro casos: todas as fontes
declaram uma URL (o extrator não pode falhar em silêncio), nenhuma casca aponta
para endereço de outro produto, as quatro concordam, e o artefato do `cap sync`
não é versionado (senão vira uma quinta fonte da verdade).

⚰️ Até 26/08/2026 o `CLAUDE.md` afirmava que a URL ainda era a do fork
(`digiapp-a5e.pages.dev`) e **mandava não trocar**. Era falso — a migração já
tinha acontecido —, e um agente que lesse aquilo decidiria errado sobre deploy.
O guard nasceu de um estrago real: o primeiro APK do CI abriu o outro app com o
nome e o ícone do Soulmon.

### 3.2 Web — Cloudflare Workers Builds (⚰️ Cloudflare Pages)

- **`main` é a branch de produção.** O push publica sozinho pelo **Workers Builds** da Cloudflare (o commit `8aba8c290` traz o check `Workers Builds: soulmon` = `success`, `gh api repos/HexerVoodoom/Soulmon/commits/8aba8c290/check-runs`, 29/12/2026), fora do GitHub Actions. O comando de build configurado no painel não está no repositório e não foi conferido. `npm run homolog` (`package.json`) sobe o mesmo Worker local na porta 8788, com D1 local.
- **`dist/` é COMMITADO** (`git ls-files dist | wc -l` = 7466 em 29/12/2026; ⚰️ 481 em 09/09/2026). O CF também
  builda, mas o commit é o que garante o conteúdo.
- `wrangler.jsonc` declara: `main` = `./dist/_worker.js/index.js`, `assets` =
  `./dist` com `not_found_handling: "single-page-application"`, os três KV
  (`SOULMON_SAVES`, `DIGIAPP_SAVES`, `PUSH_SUBSCRIPTIONS`), o D1 (`DB` →
  `soulmon-billing`) e `vars` (`FIREBASE_PROJECT_ID`, `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `SIMULADOS_ON` — §0), e, desde 05/11/2026, `ratelimits` (`FEEDBACK_RL` e, desde 29/12/2026, `RL_4` a `RL_600`, §0.1); ⚰️ a var `SIMULADOS_FORMAS_ON` existiu no `vars` e saiu junto com `_simFormas.js` (apagado). ⚠️ **`assets.run_worker_first` NÃO está habilitado e não deve ser** (as páginas `/gm/*` são estáticas, §2.15): foi ligado e desligado em 09/11/2026 porque quebrava `/api/*` (§2.15). ⚠️ **Desde 20/10/2026 há saves reais** (teste fechado na Play, `126a7d5148`): trocar o `id` do binding `SOULMON_SAVES` ou apagar o `DIGIAPP_SAVES` exige backup e conferência antes (comentário do próprio `wrangler.jsonc`; `scripts/backup-saves.mjs`) — a "separação sem migrar" de 07/09/2026 não se repete.
- **Fluxo**: desenvolva na branch de trabalho → commit → push → merge **ff-only**
  em `main` → push da `main` → volte para a branch.

### 3.3 CI — os seis workflows

| Workflow | Dispara em | `permissions` | O que faz |
|---|---|---|---|
| `ci.yml` — *CI (typecheck + testes)* | `pull_request`, `push: [main]`, `workflow_dispatch` | `contents: read` | **Quatro jobs em paralelo desde 11/10/2026** (`76107cf15a`; era um job em série): `vendor` (integridade do `vendor/`, sha256 do blob × `_provenance.json`, 10 min) · `tipos` (matriz de 3 `tsc` — app `npx tsc --noEmit`, overlay `npx tsc -p desktop/tsconfig.json --noEmit`, servidor `npx tsc -p tsconfig.server.json --noEmit`; 15 min) · `testes` (`npx vitest run --shard=N/4`, 4 runners; 20 min) · `gate`, o AGREGADOR que mantém o nome antigo *tsc + vitest* (`needs` + `if: always()` + conferência explícita do resultado de cada um: só passa se TODOS passarem, para a proteção de branch continuar valendo). Node 22, `npm ci`. `concurrency` cancela o run anterior **exceto** na `main` (vermelho na main tem que aparecer). |
| `android-build.yml` — *Android APK Build* | `push: [main]` (⚰️ `version-b`, branch do DigiApp, saiu em `f9faf7a7`), `workflow_dispatch` | `contents: read` | Job `build`: `npm ci` → `npm run build` → Java 21 → SDK Android → `npx cap sync android` → `./gradlew assembleDebug`, artefato `soulmon-debug-<sha>` (⚰️ `digiapp-debug-<sha>` até `4a8b8049`), artefato `digiapp-debug-<sha>`. Se os secrets de keystore existirem, também restaura o keystore, builda o **bundle assinado** (`.aab`, artefato `soulmon-release-<sha>`) e **apaga o keystore do runner** com `if: always()`. Job `smoke`: baixa o APK, liga KVM e roda um smoke em emulador (`reactivecircus/android-emulator-runner`), com evidência em artefato. |
| `docs-sync.yml` — *docs-sync* | `push: [main]` (ignora `docs/manual/**` e `dist/**`), `workflow_dispatch` | `contents: read` | Mede o delta entre `docs/manual/.sincronizado.json` e o HEAD e roda o guard do manual; o 2º job (o `doc-mantenedor`) só roda com delta E com o segredo `ANTHROPIC_API_KEY` — sem ele é PULADO, não falha. |
| `desktop-build.yml` — *Desktop Windows Build* | `push: [main]` com filtro de caminhos (`desktop/**`, `src/utils/sprites.ts`, `src/assets/**`, o próprio arquivo), `workflow_dispatch` | **`contents: read`** | **SÓ BUILDA. NÃO PUBLICA NADA.** Produz artefato de Actions (retido 30 dias, que ninguém instala sozinho). |
| `desktop-release.yml` — *Desktop Windows Release* | **só `push: tags: 'v[0-9]+.[0-9]+.[0-9]+'`**; **sem `workflow_dispatch`** | **`contents: write`** | O **ÚNICO** caminho de publicação do desktop: `electron-builder --publish always` cria/atualiza um GitHub Release. |
| `sync-irmaos.yml` — *Sync repos irmãos* | `schedule: '17 6 * * 1'` (segunda, 06:17 UTC), `workflow_dispatch` | `contents: write` + `pull-requests: write` | Roda `npm run vendor:class-system` **e** `npm run sync:oracle-data` sobre o MESMO clone, na MESMA execução, e verifica que `vendor/class-system/_provenance.json:sha` bate com o `_provenance.sha` do `classSystem.data.json`. **NUNCA empurra para a `main`** — abre PR. |

**Por que `desktop-build` e `desktop-release` são dois ARQUIVOS e não dois jobs:**
o poder de publicar acompanha o `permissions:` do arquivo. Enquanto isso morava
junto e disparava em `push` de branch de rascunho, um `git push` publicava um
GitHub Release — que é a **fonte do auto-update** do `electron-updater`
(`autoDownload` + `autoInstallOnAppQuit` em `desktop/electron/main.js`) — e
instalava sozinho um `.exe` **sem assinatura Authenticode**
(`CSC_IDENTITY_AUTO_DISCOVERY: 'false'`) na máquina de quem tem o desktop.
**Publicar não pode ser efeito colateral de commitar.** Um arquivo que nunca
dispara em branch não tem como publicar por acidente.

**O padrão da tag é RESTRITO de propósito**: `v*` casaria com `vamos`,
`v2-teste`, `vai-que-cola`. O glob exige três números — `v1.2.3` entra; `v1.2`,
`v1.2.3-beta` e `vqualquercoisa` não.

**Todas as actions estão presas por SHA** (S-6 da auditoria de suprimentos), com
o comentário da versão ao lado **obrigatório** — sem ele o arquivo vira 40
caracteres opacos que ninguém ousa atualizar. Tag móvel (`@v4`) é reapontável
pelo dono da action; o SHA não.

⚰️ **O GitHub Actions ficou PARADO POR COBRANÇA de 16/09/2026 até o início de outubro** (achado da QA Rodada 1, #48: 339 runs em `failure` em segundos, *"recent account payments have failed…"*; re-medido em 30/09/2026, `{"n":294,"success":0}`). **Voltou:** em 29/10/2026 `gh run list --workflow ci.yml` mostra `success` entre 11/10 e 21/10/2026, o `android-build.yml` fecha `success` (incluindo o run de 29/10/2026) e o `docs-sync` também; o `ci.yml` mais recente (29/10/2026) rodou 9 min 33 s e terminou em `failure` — a suíte, não a cobrança (`gh run list --workflow ci.yml --limit 5`). A primeira linha do runbook do `soulmon-operador` continua sendo `gh run list --limit 5`: o CI pode falhar sem que a produção caia, porque o Cloudflare deploya sozinho no push da `main`, sem passar pelo Actions. **Medido em 29/12/2026:** `ci.yml`, `android-build.yml` e `docs-sync` terminam em `success` no push de `8aba8c290`. `npm run portoes` segue como atalho local dos mesmos passos.

**Secrets do CI**: `ANDROID_DEBUG_KEYSTORE_BASE64` (a chave de DEBUG fixa do dono, 07/10/2026: sem ela cada build gera um `debug.keystore` novo no runner, o SHA-1 muda e o Firebase recusa o login Google; só vale para o APK debug), `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`,
`ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` (assinatura do bundle),
`SIBLING_REPOS_TOKEN` e `SYNC_PR_TOKEN` (do `sync-irmaos.yml`), mais o
`GITHUB_TOKEN` automático. ⚠️ `secrets` **não pode ser lido num `if:` de passo** —
por isso o `android-build.yml` decide com um step que grava `outputs.ready`.

### 3.4 APK

O **APK carrega a URL de produção** (`server.url` em `capacitor.config.json`),
então **mudança web NÃO precisa de APK novo**. Só mudança em `android/` precisa.
(Ex.: 29/09/2026 — os 11 `drawable-nodpi/sprite_corvo_*.png`, a linha
`widget_grove` e as chaves `pet_line`/`grove_stage` do `SoulmonWidgetPlugin.kt`
só chegam ao widget com APK novo, buildado pelo `android-build.yml`; idem em 04/11/2026 para os providers `SoulmonWidgetAdaptiveProvider`, `SoulmonWidgetClearProvider` e `SoulmonWidgetVpetProvider`, os layouts/`xml` novos, as chaves `hungry_at`/`next_task`/`day_ends_at`/`vpet_frame` do plugin e a permissão `MODIFY_AUDIO_SETTINGS` do microfone — tudo isso é NATIVO e só chega num AAB novo (a trilha de `versionCode` está acima), não pelo `server.url`.) ⚰️ O APK/AAB também se gera na máquina do dono (`npm run build` → `npx cap sync android` → `.gradlew assembleDebug` / `bundleRelease`, JDK 21 — `docs/HANDOFF-LOCAL-SEM-ACTIONS.md` §2) — o caminho que valeu enquanto o Actions esteve parado (§3.3); com o Actions de volta, o `android-build.yml` também o produz. ⚠️ `android/capacitor.settings.gradle` é GERADO por `npx cap sync` e foi commitado com caminhos ABSOLUTOS da máquina do dono (`D:/Soulmon/repo/node_modules/...`): num runner o `cap sync` do workflow o reescreve. Texto de interface nativo é **inglês primeiro** (30/09/2026): `res/values/strings.xml` é o inglês e `res/values-pt/strings.xml` o PT-BR (`widget_description`).
O artefato fica em `github.com/HexerVoodoom/Soulmon/actions/runs/<id>`, com o nome
`soulmon-debug-<sha>` (desde `4a8b8049`).

**Versão do APK em 29/12/2026:** `versionCode` **39** / `versionName` **1.4.0-ea7** (`android/app/build.gradle`; `package.json` igual). Trilha: 35/`ea3` (10/12, saiu sem `google-services.json`), 36/`ea4` (11/12), 38/`ea6` (13/12), 39/`ea7` (21/12). `bundleRelease` falha sem `google-services.json` com o client `com.soulmon` e um `oauth_client` web (secret `GOOGLE_SERVICES_JSON` do `android-build.yml`). `DEFAULT_RECOMMENDED_VERSION_CODE` = 39 (`_appVersion.js`). Os números 26 e 22 abaixo são históricos.

**Pacote e versão na Play (29/10/2026):** o `applicationId`/`namespace` e o `package` do `AndroidManifest.xml` são **`com.soulmon`** (`610a6728c0`, 18/10/2026 — ⚰️ `com.hexervoodoom.soulmon`; os fontes Kotlin/Java moram em `android/app/src/main/java/com/soulmon/`, e o `assetlinks.json.js` declara `com.soulmon` por padrão); `capacitor.config.json` › `appId` também. ⚰️ `versionCode` **26** / `versionName` **1.3.0-beta6** (`android/app/build.gradle`, 08/11/2026 — AAB **SEM assinatura** para o dono assinar e subir; trilha: 24 / beta4 em 05/11 [o 23 ficou reservado à rodada5-passos], 25 / beta5 em 06/11, 26 / beta6 em 08/11; ⚰️ **22** / **1.3.0-beta2** (`android/app/build.gradle`, `432ccfe13e`, 21/10/2026 — o primeiro AAB com `screenOrientation="portrait"` no `MainActivity` e os drawables `sprite_starter_*` do widget; o resto do beta 2 vai pelo Worker via `server.url`; ⚰️ 21 / 1.3.0-beta1 em `7f1fd8a93c` (20/10, já com `google-services.json` e o login Google nativo) e 15 / 1.1.4 em `4a8b8049`). **O app está em TESTE FECHADO na Google Play desde 20/10/2026** (`126a7d5148`; o próximo passo é produção) e a Play recusa `versionCode` repetido — bump manual, sem automação, a cada upload. Histórico do preparo (etapa 6 do QA geral, `4a8b8049`, decisão #16): `setObfuscatedAccountId`, preço localizado e o widget novo; `compileSdkVersion` /
`targetSdkVersion` **36** (`android/variables.gradle`, eram 35 —
`android-build.yml` fecha `success` com o SDK 36 — `gh run list --workflow android-build.yml`, 29/10/2026); ⚰️ "`billing-ktx` fica em
6.2.1 porque `BillingPlugin.kt` chama `enablePendingPurchases()` sem argumento" valeu só
de `4a8b8049` a `a6c1cd8a` — a Play RECUSA PBL < 8 (§2.8), então em `a6c1cd8a` o plugin
foi portado para a **8.3.0** (guard `billingPbl8.contract.test.ts`; compile provado pelo
`android-build.yml`, §3.3; ⚰️ "sem prova enquanto o CI estiver parado"). A ficha pronta para colar está em
[`PLAY-FICHA.md`](../PLAY-FICHA.md) e o passo a passo do console em
[`PLAY-LANCAMENTO.md`](../PLAY-LANCAMENTO.md) (§A–§I, etiquetas `[dono digita segredo]` /
`[submissão: confirmar]` / `[squad pode dirigir o Chrome]`; §A.0 Actions e §G Billing 8
desde `a6c1cd8a`).

**Versão única (`a6c1cd8a`, design-critic B1):** `versionName` ⚰️ **1.3.0-beta6** (09/11/2026; era 1.3.0-beta2 em 29/10 e 1.1.4 antes) é o mesmo
`version` do `package.json` (⚰️ `0.1.0`), e é dele que o Vite injeta
`__APP_VERSION__` (`define` em `vite.config.ts`; `vitest.config.ts` repassa) para
`FeedbackLink.tsx` › `APP_VERSION` (⚰️ literal `'1.0.2'` — três versões no
repositório). Régua: `src/deploy/versaoUnica.contract.test.ts`. Bump de versão =
`package.json` **e** `versionName`/`versionCode` no Gradle, no mesmo commit.

**Alarme (PL-9, revisto em beta-play-01 e de novo no beta12):** ⚠️ o manifesto voltou a declarar `SCHEDULE_EXACT_ALARM` (beta12, item I: só o aviso de fim do Pomodoro do Foco pede o minuto exato, via `scheduleExactAlarm`; sem a permissão cai no inexato; a Play exige declarar o uso). O texto abaixo descreve o estado do beta-play-01 e vale para os lembretes comuns, que seguem inexatos: o app NÃO declarava `SCHEDULE_EXACT_ALARM`
(permissão restrita da Play; lembrete tolera minutos de janela). `SoulmonAlarmPlugin.kt`
agenda só com `setAndAllowWhileIdle` (inexato, acorda em Doze); saíram o gate
`canScheduleExactAlarms()`, o reagendamento por `SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED`
e `canScheduleExact()`/`openExactAlarmSettings()` do JS (nunca tiveram chamador na UI).
⚰️ Antes: Android 14+ com target ≥ 33 não pré-concede a permissão, o `setExact*` lançava
`SecurityException` e o JS engolia — nenhum lembrete tocava no APK. Régua:
`src/plugins/billingPbl8.contract.test.ts`. Como tudo em `android/`, só chega com APK novo. **O manifesto também travou a orientação em retrato** (`android:screenOrientation="portrait"` na `MainActivity`, QA L06-13) e removeu o receiver de `SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED`.

**Passos pelo Health Connect (REGISTRO §283, 10/11/2026; entra no AAB beta11).** Plugin nativo próprio `SoulmonSteps` (`plugins/SoulmonStepsPlugin.kt`, `androidx.health.connect:connect-client:1.1.0`) registrado na `MainActivity`; o manifesto ganha `android.permission.health.READ_STEPS` (a ÚNICA permissão de saúde: nada de escrita, de segundo plano ou de histórico), `<queries>` do provedor `com.google.android.apps.healthdata` e a ponte de racional `HealthRationaleActivity` (+ alias `ViewPermissionUsageActivity`), que só abre a política de privacidade. **Feature detect:** o APK antigo não tem o plugin; `utils/steps.ts` confere `Capacitor.isPluginAvailable('SoulmonSteps')` e cai no contador do aparelho. **Ação do dono no Play Console:** declaração de permissões do Health Connect + atualização da declaração de Apps de saúde e do Data Safety (roteiro em `docs/PASSOS-HEALTH-CONNECT-LANCAMENTO.md`). Régua: `src/plugins/passosHealthConnect.contract.test.ts`. O compile do Kotlin só o `android-build.yml` prova.

Guia operacional: [../APK-BUILD-INFO.md](../APK-BUILD-INFO.md).
⚠️ **Aquele arquivo é da era do fork** (cabeçalho: "última atualização declarada:
23/12/2024) e não descreve o build de 10/09/2026, que é o descrito em §3.3.
⚰️ Ele **trazia** o JWT anônimo de um projeto Supabase do fork em texto plano; o
valor foi **redigido** em 09/09/2026 no commit `571a8b4f`, que também estendeu
`src/security/transcribe.contract.test.ts` (ex-`supabase.contract.test.ts`) a varrer o repositório inteiro (antes só
`src/`). O que sobrou ali são placeholders truncados. Revogar a chave no painel
continua com o dono — o histórico do git ainda a carrega.

### 3.5 Worker de push

**Não builda no push da `main`.** Deploy manual:

```
cd workers && ../node_modules/.bin/wrangler deploy --config ./wrangler.toml
```

Binário da raiz com `--config` explícito de propósito: `npx wrangler deploy` dentro de `workers/` resolve a config da RAIZ (`wrangler.jsonc`) e publica o app `soulmon`, não o worker (achado em 19/10/2026; o 1º deploy errado publicou o app a partir da `main` `5976acb85`, sem mudança de assets). Deployado de verdade em 19/10/2026: versão `a454018e`, 4 crons ok; falta o teste em aparelho com o app fechado.

Os secrets (`VAPID_JWK`, `FIREBASE_SERVICE_ACCOUNT`, `SEASON_ADMIN_KEY`) também
se definem **dentro de `workers/`**, com `wrangler secret put`.

**Medido no ar em 22/09/2026** (`05-operador-governanca-r2.md` §1, `npx wrangler
deployments list --name digiapp-push-scheduler` e `secret list`): o worker **está
deployado** (21/09 12:57Z, posterior ao último commit de `workers/`, `3e758a81`) com
`SEASON_ADMIN_KEY` e `VAPID_JWK` definidos — e **`FIREBASE_SERVICE_ACCOUNT` ausente**:
o FCM (APK Android) nunca envia; só o Web Push (PWA) funciona. Três rodadas
perguntaram "está no ar?" e nenhuma "tem os secrets?" — a régua do operador é
`secret list`, não `deployments list`. ⚠️ `AGE_DAY_BASE_UTC` (§2.7) está no git em
`592e2c14`, **não no ar** até o próximo `cd workers && ../node_modules/.bin/wrangler deploy --config ./wrangler.toml`.

### 3.5b Catálogo remoto: skin da Home, cenário e moldura do widget sem APK (D-48)

Código: `src/utils/catalogoRemoto.ts` (teste `catalogoRemoto.test.ts`). Duas fontes estáticas no Worker, sem rota nova nem mudança no `wrangler.jsonc`:
`public/catalogo-remoto/manifest.json` (skins da Home e cenários) e `public/widget-frames/manifest.json` (molduras; o app usa as `acquire.type: free`
que não conhece). O remoto só ACRESCENTA id novo; id que já existe fica com o embutido. Só dados: nomes, cores `#rrggbb`, preço (cenário) e nome
de arquivo `<nome>.<sha8>.<webp|png>`; o CSS da skin é montado no app. Host fora da allowlist (produção, prévia `<versão>-soulmon...`, localhost)
= só o embutido. Offline = o último manifesto válido do aparelho. Skin remota é só GRÁTIS (venda exige guardar posse fora do catálogo antes).

Publicar: `node scripts/catalogo-remoto-asset.mjs <arte.webp> [nome]` (copia com hash e imprime o nome) → entrada em `homeSkins`
(`id`, `name{pt-BR,en}`, `origin:"free"`, `accent`, `bg`, `tintas{ink,muted,line,surface,scrim[,accent,destaque,aba-ink]}`, `arte{fundo,...peças de
scripts/gerar-skins-home.mjs}`, `thumb`) ou `backgrounds` (`id` `bg-*`, `name`, `price`, `baseColor`, `arte`) → **subir `version`** (rollback e
`enabled:false` também sobem: versão menor é ignorada) → `npx vitest run src/utils/catalogoRemoto.test.ts` → `npm run build` → PR. Moldura: `scripts/widget-frames-publish.mjs add ... --acquire free`.
O merge na main publica. Aparece no app na próxima abertura (e já na sessão, para quem abrir a loja depois do download).

### 3.6 `CACHE_VERSION`

Desde 29/12/2026, asset que volta como HTML é pedido de novo à rede com `cache: 'reload'` antes do 404 (`public/sw.js` › `buscarAsset`).

Ao mudar assets estáticos ou HTML de forma incompatível, **bump `CACHE_VERSION`**
em `public/sw.js` — senão usuários ficam presos em cache velho.

⚠️ **O NÚMERO NÃO É REPETIDO EM DOCUMENTAÇÃO NENHUMA, de propósito.** Ele já
apodreceu três vezes no `CLAUDE.md`, e a mentira é **perigosa**, não só feia:
quem lê um número atrasado e soma 1 anda para TRÁS, e o cache velho volta para
todo mundo. **O valor vive num lugar só: as primeiras linhas de `public/sw.js`.
Abra o arquivo e some 1.** Régua: `src/deploy/swCache.contract.test.ts` (§7 de
[05-ARQUITETURA.md](05-ARQUITETURA.md)).

**O acervo de assets NÃO é varrido pelo bump (05/11/2026).** Os arquivos de `/assets/*` têm hash de conteúdo no nome e moram no cache `soulmon-assets-v1` (`ASSET_CACHE`, sem versão no nome, teto 12000 entradas desde 30/11/2026 (era 6000), os mais antigos FORA do índice do deploy saem no `activate`); o bump de `CACHE_VERSION` só apaga os caches `soulmon-static-<v>`/`soulmon-runtime-<v>` (o `activate` migra antes os `/assets/` com hash para o acervo). Efeito prático: quem tem internet ruim não rebaixa ~100 MB de cenário a cada deploy. Para esvaziar o acervo de propósito troque o NOME do cache em `public/sw.js` (`v1` → `v2`). Régua: `swCache.contract.test.ts` (bloco 8). Detalhe em [05 §7](05-ARQUITETURA.md).

**Exemplo do ritmo, sem o número** (21/09/2026, S16): o `CACHE_VERSION` andou
**quatro vezes num só dia**, uma por commit que tocou `public/sounds/` —
`ee79fd44` (os assets entram), `8a930657` (segunda camada da trilha),
`c703c8bc` (`evolve.webm` sai) e `73be1a2f` (`evolve.webm` volta):
`git log --format=%h 5ac3d351..73be1a2f -- public/sw.js`. Os `.webm` **não**
estão em `PRECACHE_URLS` (S6, `src/utils/sonsAssets.contract.test.ts`) e são
servidos network-first com cópia em `RUNTIME_CACHE`; o bump existe porque um
arquivo de **mesmo nome e conteúdo diferente** (o `evolve.webm` que saiu e
voltou) ficaria na cópia offline de quem já o tinha tocado. Quem precisar do
valor de hoje abre `public/sw.js`, não este parágrafo. Em `42b07bec` ele andou
de novo (uma unidade, sem o número aqui — hash novo do aviso de WebView na CSP), e em `4a8b8049`
`cacheavel(res)` passou a exigir `status === 200` em vez de `res.ok`: um **206**
(range request do `<video>` `.mp4`) é `ok` e o `Cache.put` lançava "Partial
response (status code 206) is unsupported" — visto no console na etapa 4 do QA geral.
Em `a6c1cd8a` andou de novo (uma unidade — hash novo do gate de WebView na CSP de
`public/_headers`, `index.html` e `manifest.json` reescritos), e `cacheavel` ganhou
teste direto: `tests/swCacheavel.test.ts`.
Na minimal-ui (F1–F6, Home + Mapa + 6 áreas, a barra inferior sai) andou **sete
vezes**, uma por fase que trocou asset/tela — sem o número aqui; a lista sai de
`git log --format=%h c7bca6d0..78ef5367 -- public/sw.js`. Nenhuma mudança de
estratégia de cache: só o bump.

---

## 4. O que depende do dono

Esta lista **não é mantida aqui**. As duas fontes vivas são:

- [../STATUS.md](../STATUS.md) **§3 "Depende de você"** — organizada em §3.1
  segurança e direitos, §3.2 lançamento, §3.3 Steam, §3.4 a ordem que evita ficar
  fora do ar.
- [../DEPENDE-DE-VOCE.md](../DEPENDE-DE-VOCE.md) — a mesma matéria por urgência
  (🔴 urgente · 🟠 antes de qualquer coisa com dinheiro · 🟡 decisões de produto ·
  🔵 lançamento · 🟢 ambiente), com o que já foi resolvido riscado no fim.

Os itens em aberto que tocam ESTE documento, em 09/09/2026 (linha do Actions acrescentada em 22/09/2026; **estado do ar medido por `wrangler secret list`/`d1 migrations list` em 22/09/2026, `05-operador-governanca-r2.md` §1** — as linhas riscadas abaixo são as que a medição fechou):

| Item | Consequência enquanto não for feito |
|---|---|
| ~~**Aplicar as migrações D1** (#65)~~ — ✅ **FEITO em 22/09/2026**: `0001` aplicada, `0002` marcada (a coluna já existia, vinda do `execute --file` do README antigo); `PRAGMA table_info` → 4 colunas, `migrations list` → "No migrations to apply" | ⚰️ "a 1ª compra Play responde 500" — **não responde mais** (§2.8). |
| **`FIREBASE_SERVICE_ACCOUNT` no worker de push** (`cd workers && npx wrangler secret put FIREBASE_SERVICE_ACCOUNT`) — **segue com o dono** (#66, resposta de 22/09/2026: *"o dono cola o JSON"*) | O FCM do APK nunca envia (§3.5); o worker em si está deployado desde 21/09. **O E0 roda com Web Push (PWA)** e a superfície de cada convidado é anotada, senão "não voltou" se confunde com "não foi lembrado" (#50). |
| Redeploy do worker de push (`cd workers && ../node_modules/.bin/wrangler deploy --config ./wrangler.toml`) depois de `592e2c14` | `AGE_DAY_BASE_UTC` fica só no git: o push das 22h BRT ainda sai no D0 para quem nasceu hoje. |

| Item | Consequência enquanto não for feito |
|---|---|
| ⚰️ **Regularizar a cobrança do GitHub** (#48, #68) | Não depende mais: medido em 29/12/2026, os workflows de §3.3 rodam com `success` (`gh run list --limit 5`). |
| ~~Deploy do worker de push (`cd workers && ../node_modules/.bin/wrangler deploy --config ./wrangler.toml`, #50-a)~~ — **medido em 22/09/2026: deployado em 21/09 12:57Z** (`wrangler deployments list --name digiapp-push-scheduler`) | ⚰️ A pergunta #50-a era repetição da #5; o que faltava era o secret (linha acima), não o deploy. |
| `GOOGLE_PLAY_SERVICE_ACCOUNT` + `ANDROID_PACKAGE_NAME` | A rota da Play responde 503 e nenhuma compra é concedida. |
| `PLAY_REQUIRE_ACCOUNT_BINDING = true` (só **depois** de publicar o APK que manda `setObfuscatedAccountId`) | Compra **sem vínculo de conta é aceita** — um recibo pode virar N contas pagas. |
| ~~`METRICS_ADMIN_KEY` (secret do Worker — ver §0)~~ — **medido em 22/09/2026: DEFINIDA** (`GET /api/metrics` → 401, que só sai com a chave presente; `wrangler secret list` a lista) | ⚰️ "responde 404, ninguém lê nada" — o STATUS §3.2 e a R1 estavam velhos; `scripts/metrics-report.mjs` funciona com a chave em mãos. |
| `ENTITLEMENTS_ADMIN_KEY` e `COURTESY_MAX_ACCOUNTS` (secrets do Worker, desde `42b07bec`, #12/#18) — **medido em 22/09/2026: AUSENTES**; **segue com o dono** (#67, resposta de 22/09/2026: *"o dono faz depois"*, com `COURTESY_MAX_ACCOUNTS=10`) | Sem a chave, `POST /api/entitlements?action=grant` responde 404 e o E0 não recebe grant de cortesia; sem o teto, vale `COURTESY_DEFAULT_MAX = 25` (ok). Prova depois de definir: grant com chave errada → 401. |
| `GEMINI_API_KEY` (secret do Worker) — **medido em 22/09/2026: AUSENTE**; **o E0 roda com Higgsfield Starter** (#63b, resposta do dono: não contratar Gemini agora) | Sem o fallback do sprite (`generate-sprite.js` › `if (env.GEMINI_API_KEY)`), Higgsfield fora = geração morre em vez de cair no Gemini (§2.3). |
| ~~`SEASON_ADMIN_KEY` como secret do worker (com o MESMO valor do Pages)~~ — **medido em 22/09/2026: DEFINIDA nos dois lados** | ⚰️ fechamento pulado — a season fecha. |
| `ASSETLINKS_SHA256` (o certificado do Play App Signing; `ASSETLINKS_PACKAGE_NAME` só para um pacote diferente do padrão `com.soulmon`) | Os Digital Asset Links respondem lista VAZIA — os links não abrem direto no app. |
| Os interruptores e listas de [§0.1](#01-interruptores-listas-e-ajustes--só-o-nome-29102026) (`BETA_EMAILS`/`BETA_CLOSED`, `IP_HASH_SALT`, `ADMIN_EMAILS`, `RTDN_AUDIENCE`/`RTDN_PUSH_SA_EMAIL`, `FEIRA_CHEFE_DESDE`) e a migração `0003_rtdn_messages.sql` | Estado do ar NÃO medido nesta sincronização; a fonte viva é [../DEPENDE-DE-VOCE.md](../DEPENDE-DE-VOCE.md) e [../BETA-CONTINGENCIA.md](../BETA-CONTINGENCIA.md). Sem as `RTDN_*`, `/api/rtdn` responde 503 e a vitrine da assinatura só muda quando o jogador reabre o app. |
| Manter o `google-services.json` do pacote `com.soulmon` na máquina de build (fora do git desde 18/10/2026) | Sem um `client` para `com.soulmon`, o `build.gradle` NÃO aplica o plugin (só avisa; ⚰️ antes o build falhava com `No matching client found for package name`): o APK sai, mas **sem FCM e sem o login Google nativo** — ver [../BILLING-SETUP.md](../BILLING-SETUP.md). Um runner do Actions também não tem o arquivo. |
| Host do CDN do Higgsfield | `isSafeSpriteUrl` fecha esquema, mas não fecha o beacon `https://atacante.example/x.png` (§2.3). |
| Conta Steamworks, App ID e Depot ID | O cliente Steam não sai do lugar. |

⚠️ **A ordem que evita ficar fora do ar** (`STATUS.md` §3.4): projeto Pages novo +
KV novo + variáveis → conferir pela URL `*.pages.dev` → publicar o domínio
próprio → **só então** atualizar `capacitor.config.json`, gerar APK e publicar →
por último, aposentar o Pages antigo. Fazer na ordem inversa (mexer no
`server.url` antes de o destino existir) quebra o app de quem já tem o APK.

---

## 5. Privacidade e ficha da loja

| Peça | Onde | Observação |
|---|---|---|
| Política de privacidade | `public/privacidade.html` | Publicada em `https://soulmon.mateus-sprnd.workers.dev/privacidade` (desde 26/10/2026 a §6d declara o **e-mail guardado com cada imagem gerada por IA**, só para auditoria do GM); a âncora `#exclusao` é a URL de exclusão de conta que a Play exige desde 2024. É a **fonte viva** — quando a transcrição ou a telemetria mudarem, ela muda junto. Desde 30/09/2026 é **inglês primeiro** (EN no topo, PT-BR em `#pt`), como os Termos — inglês é a língua principal (`REGISTRO-DE-DECISOES.md` §14.6). |
| Termos | `public/termos.html` | §5 foi reescrita nos dois idiomas quando o reroll deixou de ser sorteio e virou a Nova Leitura determinística (`src/utils/newReading.ts`), o que o tira do enquadramento de loot box da Lei 15.211/2025. §8 ganhou em `bcfe7ca6` o parágrafo "Crossings are optional / As Travessias são opcionais" (MIS-15), com `TERMS_VERSION` = `2026-09-30` na época. **Em 29/10/2026** `TERMS_VERSION` = `2026-10-26` (§5: o "Gerar de novo" a aparência é um sorteio PAGO) e `PRIVACY_VERSION` = `2026-10-28` (`src/utils/consent.ts`; a voz vai direto ao Groq e o Gemini é reserva do chat — REGISTRO §185). **Em 09/11/2026 `TERMS_VERSION` segue `2026-10-26` e `PRIVACY_VERSION` = `2026-11-09`** (`0e6b7e726`; passou por `2026-10-30`, D28, e por uma alta de 04/11 que cobriu a faixa de evoluções §5 — apelido, criatura, forma, alinhamento e hora, 24 h, visível a qualquer pessoa — e o feedback §6/§6e): a política passou a declarar a contagem de passos pelo **Health Connect** (`READ_STEPS`, só o TOTAL do dia, só com opt-in; âncoras `#steps`/`#passos`; no aparelho sem Health Connect o contador do próprio aparelho, `ACTIVITY_RECOGNITION`; passos nunca valem placar) **antes** de o recurso chegar ao app (`AndroidManifest.xml` ainda NÃO declara `READ_STEPS`) — o texto foi publicado antes para o formulário de permissões do Google. §6e (feedback): texto + tipo + versão/build/plataforma/idioma, sem identidade, **30 dias** (era 90 até 05/11), encaminhado por e-mail (Resend + Gmail). **O que o bump faz:** `isConsentCurrent` (`consent.ts`) agora compara as datas `AAAA-MM-DD` por ORDEM (`versionCovers`: aceite de versão IGUAL OU MAIS NOVA vale; formato desconhecido nunca cobre, só `===`) — antes era `===`, e um app ou servidor revertido tratava o aceite mais novo como vencido. Subir `PRIVACY_VERSION` ou `TERMS_VERSION` faz todo mundo cujo aceite é MAIS VELHO ver o `ConsentGate` de novo (re-aceite). Bump só quando o texto muda de verdade para o usuário; o comentário ao lado da constante conta o motivo. ⚰️ O aviso informativo "sem re-aceite" (decisão #24) saiu em 28/10/2026 (`a660c41bef`, QA-13): quem não tem o consentimento da versão ATUAL vê o `ConsentGate` (`src/components/ConsentGate.tsx`), uma tela BLOQUEANTE que exige marcar a caixa e confirmar; o App grava `buildConsentRecord()`. |
| Formulário de Segurança de Dados | [../PLAY-DATA-SAFETY.md](../PLAY-DATA-SAFETY.md) | Atualizado em 08/09/2026; em 04/11/2026 ganhou a linha de «outro conteúdo gerado pelo usuário» do feedback (`POST /api/feedback`) — ⚠️ o texto dela ainda diz 90 dias de retenção; o código e a política dizem 30 (o `CHECKLIST-DONO.md` lista a atualização como pendente do dono) (`FEEDBACK_TTL_SECONDS`, #579). Traz cada resposta já mapeada para as categorias do Google, com o ponteiro para o código que a sustenta. **Regra de ouro**: declarar MENOS do que o app coleta é motivo de rejeição e, se passar, de remoção depois. |
| Atribuições de arte | [../Attributions.md](../Attributions.md) | O que saiu do repositório e por quê. |
| Herança do fork | [../SEPARACAO-DIGIAPP.md](../SEPARACAO-DIGIAPP.md) | O inventário e o que ainda depende do painel. |

**Widget V-Pet: Z de sono e fundo (10/11/2026).** Chaves novas do bridge `petSleeping` (→ `pet_sleeping`; Z aceso = dormindo, apagado = acordado, desenhado no bitmap) e `vpetBg` (→ `vpet_bg`; cenário equipado, miniatura `vpet_bg_<id>` em `drawable-nodpi`, 55 WebP = 796 KB; ausente = LCD liso). Só num AAB novo. Viabilidade e números: `docs/WIDGET-VPET-FUNDO-VIABILIDADE.md`; guard `src/plugins/widgetVpetSonoFundo.contract.test.ts`.

## Delta de 16/11/2026 (`b0c1e59c..6b7773143`): rotas novas, travas, páginas do GM estáticas, Health Connect/Play e CI

> Estado: verificado em 16/11/2026 por doc-verificador. Medido em `functions/api/*.js`, `functions/gm/*`, `scripts/build-gm-pages.mjs`, `.github/workflows/android-build.yml`, `public/_headers`, `AndroidManifest.xml`, `build.gradle`. Nenhum VALOR de credencial aparece (regra do §0).

**Contagem de rotas.** `grep -lE "export (async function|const|function) onRequest" functions/api/*.js | wc -l` = **30** em 16/11/2026 (§1 acima diz 27; as três novas estão abaixo).

| Rota | Métodos | Arquivo | Para quê |
|---|---|---|---|
| `/api/app-config` (NOVA) | `OPTIONS`, `GET` (público, `Cache-Control: public, max-age=300`) | `app-config.js` + `_appVersion.js` | Versão mínima e recomendada do APP NATIVO (`versionCode`). O cliente (`utils/appUpdate.ts`, `AppUpdateGate`) decide; erro ou sem rede = nunca bloquear. Valores: `APP_MIN_VERSION_CODE`/`APP_RECOMMENDED_VERSION_CODE` (var do Worker, vence a constante, vale sem deploy) ou as constantes `DEFAULT_MIN_VERSION_CODE` (0 = ninguém é forçado) e a recomendada (39 = novidades do widget, §WIDGET-39) com deploy do Worker. Mudar isto NÃO exige APK novo. |
| `/api/review-soulmon` (NOVA, 10/11/2026) | `OPTIONS`, `GET`, `POST` (rota do JOGADOR; Ajuda > Revisar meu Soulmon) | `review-soulmon.js` + `_spriteReview.js` + `_reviewTeam.js` | O pedido vira um REPORT na KV e o servidor avalia o sprite com visão (Claude Messages API, secret `ANTHROPIC_API_KEY`; ausente = report `pendente-sem-chave`, nunca quebra; kill-switch `REVIEW_DISABLED`) e conserta sozinho: `recortar` (re-passa o chroma-key no PNG guardado) ou `regenerar` (mesmo pipeline de `generate-sprite.js`, sem cobrar Créditos, com tetos próprios por conta/dia e globais; roda em OUTRA requisição por causa do corte de ~30 s do `waitUntil`). O 2o e o 3o pedido do dia da MESMA forma, quando a IA disse `sem-problema`, vão por e-mail à equipe (Resend + `FEEDBACK_TO`; sem `RESEND_API_KEY` ficam em `review-team:<dia>:<reportId>`, TTL 30 dias) e entram na fila como `aguardando-equipe`. É o ÚNICO caminho de conserto: não há rota de admin que corrija sprite. |
| `/api/gm-reviews` (NOVA) | `GET ?cursor=` somente leitura | `gm-reviews.js` | Fila do painel `/gm/reviews`: status, veredito e antes/depois. Só lê; `Authorization: Bearer <ID token Firebase>` com e-mail VERIFICADO em `ADMIN_EMAILS`, senão 403. |

**Páginas do GM agora são ARQUIVOS ESTÁTICOS.** `functions/gm/` (`_gmPage.js`, `carta.js`, `rift.js`, `soulmons.js` e o novo `reviews.js`) continua sendo a FONTE do HTML (`onRequestGet`), mas `npm run build` roda `scripts/build-gm-pages.mjs`, que gera `dist/gm/{soulmons,rift,carta,reviews}.html`. Motivo: `assets.not_found_handling = "single-page-application"` servia o `index.html` a toda navegação antes do Worker, e a Function nunca era alcançada pelo navegador (só por `curl`); `run_worker_first` derrubou `/api/*` em 09/11/2026 e foi revertido. Como página estática não tem nonce por requisição, os `<script>` inline passam a ser autorizados por HASH sha256 na CSP, escrita em `dist/_headers` num bloco `/gm/*` marcado `# >>> gm-pages (gerado ...; não editar)` (`!` destaca a CSP global). Consequência: mexer em script inline de página do GM muda o hash; rode o build. As três chaves PÚBLICAS do Firebase vêm do `vars` do `wrangler.jsonc`. (O delta marca `functions/gm/*` como "apagado" por ser um curinga de caminho; o diretório existe e ganhou `reviews.js`. Desde 10/11/2026 o §1 já descreve as páginas como arquivo estático; o que muda agora é a lista, que passa a ter 4 páginas.)

**Módulos internos novos (`functions/api/_*.js`)** — todos espelham regra do cliente e têm teste de paridade (`*.parity.test.js`), porque Pages Functions não importam de `src/`:
`_bitsPacks` (pacotes de Bits pagos em Créditos, §373), `_bitsOrcamento` (orçamento de crescimento de Bits, §387, modo observação; ver `07`), `_feiraLoja` (a Feira de verdade: 4 a 6 itens com 10% a 50% de desconto, só Bits), `_encontro` (toda volta da Missão traz sempre um encontro: Mercador ~8%, Desafio ~25%...), `_buffsCla` (buffs do clã comprados com o tesouro, válidos para o clã inteiro por 7 dias), `_guildaNome` (campo aditivo `guildName` embaixo do nome do jogador), `_conviteLimite` (§388: recusa bloqueia o PAR por 7 dias), `_duelInvites`, `_funTickets`, `_glitchtama`, `_hexRename`, `_libraryMemory`, `_missionEvents` (§309: razão `mval:<id>:<semana>:<tipo>` de eventos que o servidor presenciou), `_treino` (Sparring do Torneio: PvP que não ranqueia, 1 a 2 de Honra por vitória, teto 20/dia do jogador), `_seasonHist` (histórico de temporadas por jogador), `_rankAdmin` (contas GM fora dos rankings), `_oponenteEstagio` (estágio do oponente próximo e variado), `_foeFamilies`, `_companheiroInvocado` (PR 2 do companheiro invocado), `_cartasGlobais` (§288: anúncio do app entregue pela caixa do Papus a TODA conta, versionado em código), `_categories` (espelho de `src/types/categories.ts`), `_chromaHue` (escolha do fundo chroma por distância de matiz: VERDE sempre que a distância até a criatura for >= 45 graus; senão a chave de maior distância), `_combateAux` (extraído de `_combate.js`), `_usageRegistry` (nomes do tempo de uso, `docs/PLANO-METRICAS.md`; só se ACRESCENTA no fim), `_appVersion`.
⚰️ **`_lojaCla.js`** (Loja do clã, rodada 5/§175) foi APOSENTADA em 10/11/2026 (removida em `e91c1f8bd`, #779): `guild.js` responde `guildShopBuy` com `404 gone` e o clã compra BUFFS (`guildBuffBuy`, `_buffsCla.js`). Também saiu `guild.loja.test.js`.

**Ações novas em rotas existentes:**
- `community.js` (+~490 linhas): `playerSearch` (GET, busca de jogadores; a chave de nome DOBRADA entra na exclusão de conta), `sparOpponents`, `sparStart`, `sparBuyTicket`, `sparMatch` (Treino, sob `withDuelLock`), `seasonHistory` (GET). Contas admin saem dos rankings.
- `guild.js`: `guildInvite` (carta de convite de clã, §358), `guildBuffBuy`, `guildFeiraLoja` e `guildFeiraLojaBuy` (a Feira de verdade), `guildFeiraTrailStart/Done` com desafio.
- `save.js`: `hexRename`, `hexFair` e conferências novas (ver `07 §Delta 16/11/2026`).
- `entitlements.js`: `POST ?action=buy-bits { id, pack, opId, replayOnly?, zone?, off? }` — a troca livre "X Créditos por 10X Bits" ACABOU; o servidor decide quais pacotes existem, o câmbio e o teto de **1.000 Bits por dia DO JOGADOR** (§386; âncora `zone`/`off` validada a ±1 dia do UTC e presa na conta por `BITS_TZ_LOCK_MS`); o contador mora no próprio `ent:<saveId>` (`bitsBuy`) e é gravado na MESMA escrita do débito; idempotência por `opId` obrigatório (`bitsBuyOps`; `replay: true`); `replayOnly: true` só reenvia pedido já atendido (desconhecido = 409 `no-op`). Cliente: `buyBitsPack`, `recoverPendingBitsBuys` em `utils/entitlements.ts`; o `opId` do gesto pendente mora em `PENDING_OP_IDS`.
- `chat.js`: 20 mensagens/dia no plano grátis (era 15 na demo); passado o limite o servidor responde uma fala padrão do Soulmon, não erro; o dia da cota é o DIA LOCAL do jogador (`X-Player-Day`, AAAA-MM-DD, validado: só vale se algum fuso UTC-12..UTC+14 faz `now` cair nele); o teto global (250) não muda.
- `generate-sprite.js`: guarda a FONTE CRUA do provedor (`sprite:raw:<saveId>:<formId>`, TTL 30 dias; nunca vai ao cliente) e o prompt/referências no registro, para o "Revisar meu Soulmon" re-recortar ou regerar sem nova cota; `chromaKeyPngChecked` devolve qualidade; janela `JANELA_FORMA_BASE_MS` = 20 min trata `forma@elemento` logo após `forma` como a MESMA evolução (cliente anterior ao §404; devolve a imagem pronta, zero IA).
- `account.js`: a exclusão de conta apaga também a chave de nome dobrada e regrava o resíduo do `ent:` SOB A TRAVA da conta.

**A trava do `ent:<saveId>` (§381, `_entitlements.js`).** O KV não tem transação: dois ler-modificar-gravar simultâneos perdiam uma escrita. Com o D1 ligado (`env.DB`, produção) TODO escritor de `ent:<saveId>` passa por `comTravaDoEnt`: uma linha `entlock:<saveId>` em `order_claims` (PRIMARY KEY, sem schema novo, o mesmo truque do `grant:`) serializa a conta; vence sozinha em `ENT_LOCK_TTL_MS` (worker morto não prende a conta) e só é solta por quem a pegou. Espera padrão com recuo exponencial e jitter; compra verificada, reembolso, prêmio e exclusão esperam mais que o TTL (`ENT_LOCK_ESPERA_LONGA_MS`). Trava que não vem = `409 { ok:false, reason:'busy' }` (`comEntitlementLegivel`) e o cliente reenvia o MESMO `opId`. Sem `env.DB` (dev/teste) não há trava. Os últimos gestos de gasto também ficam no próprio `ent` (`spendOps`), na mesma escrita do débito; a chave `spend:` segue gravada (worker anterior só conhece ela). Limite honesto: o KV segue eventualmente consistente ENTRE colos; a trava fecha a corrida do mesmo ponto de presença.

**Variáveis de ambiente novas ou usadas por código novo (nomes, nunca valores):** `APP_MIN_VERSION_CODE`, `APP_RECOMMENDED_VERSION_CODE` (var do Worker, vence a constante), `ANTHROPIC_API_KEY` (secret; Revisar meu Soulmon), `REVIEW_DISABLED` (kill-switch), `RESEND_API_KEY`/`FEEDBACK_TO`/`FEEDBACK_FROM` (e-mail da equipe), `ADMIN_EMAILS`, `BETA_EMAILS`, `OPEN_TEST_OFF`, `ADMOB_SSV_ENABLED`, as três `FIREBASE_*` públicas, e `QA458_NOW` (só teste). `wrangler.jsonc`, `workers/wrangler.toml` e `migrations/` NÃO mudaram neste delta.

**Cabeçalhos (`public/_headers`).** Novo bloco do widget: `/widget-frames/manifest.json` -> `Cache-Control: no-cache` (sempre revalida; o ETag do edge permite 304); `/widget-frames/*.png` -> `public, max-age=31536000, immutable` (o hash vai no nome). Regras disjuntas de propósito (o Cloudflare SOMA cabeçalhos de regras que casam). O service worker subiu para `CACHE_VERSION` `v262`.

**Android / Play.**
- `versionCode` **32**, `versionName` `1.3.0-beta12`. Em 30/11/2026: **33** / `1.4.0-ea1` (Teste aberto; notas em `docs/lancamento/NOTAS-1.4.0-ea1.md`). Em 10/12/2026: **35** / `1.4.0-ea3` (saiu sem `google-services.json`: não usar). Em 11/12/2026: **36** / `1.4.0-ea4`. Em 07/12/2026: **34** / `1.4.0-ea2` (teste interno dos widgets D-47/D-56/D-48).
- Dependências novas: `com.google.android.play:review:2.0.2` (avaliação in-app) e `androidx.health.connect:connect-client:1.1.0-alpha07` (a 1.1.0 final exige AGP 8.9.1+ por causa de `checkReleaseAarMetadata`; o projeto está no AGP 8.2.1, e a alpha07 é a última compatível com a API de Steps usada).
- Permissões: **`SCHEDULE_EXACT_ALARM`** (beta12 I, só o aviso do fim do Pomodoro; na Play: declarar o uso na ficha de alarme, timer/pomodoro) e **`android.permission.health.READ_STEPS`** (SÓ leitura de passos; sem escrita, sem segundo plano, sem histórico; EXIGE o formulário de permissões de saúde no Play Console e a política de privacidade §2/§6 dizendo isso; opcional: o app roda inteiro sem ela). `<queries>` para `com.google.android.apps.healthdata` (Android 13 e antes).
- ⚠️ **Divergência com texto anterior:** o bloco "Alarme (PL-9)" em §2 deste documento, `docs/PLAY-DATA-SAFETY.md` (§ permissões) e `docs/PLAY-LANCAMENTO.md` dizem que `SCHEDULE_EXACT_ALARM` foi REMOVIDA e que não se declara alarme exato. O manifesto atual a declara de novo; o código é a fonte e esses textos precisam do dono (decisão e ficha da Play).
- Fila para o dono: preencher o formulário de saúde (Health Connect) e a declaração de alarme exato no Play Console antes de subir a beta12; sem isso a revisão pode recusar.

**CI (`.github/workflows/android-build.yml`).** Novo passo "Write google-services.json from secret": o `google-services.json` do `com.soulmon` (login com Google + FCM) NUNCA vai ao git; chega como secret `GOOGLE_SERVICES_JSON` (conteúdo cru), é escrito só dentro do runner, sem ecoar no log. Sem o secret o build segue como antes (o `build.gradle` não aplica o plugin `google-services` e o login Google falha no APK); com o secret sem client `com.soulmon` o passo emite um `::warning::` e o plugin não é aplicado (o `build.gradle` valida o conteúdo). O passo de limpeza no fim agora remove também `android/app/google-services.json` junto do keystore temporário. **Depende do dono:** cadastrar o secret `GOOGLE_SERVICES_JSON` no repositório.

**Não coberto neste delta:** o corpo de cada ação de `community.js`/`guild.js` (regras de jogo ficam no `02`); `workers/*` (não mudaram); `metrics.js` (+52 linhas, só o registro de nomes de uso `_usageRegistry.js`); os testes `*.test.js` novos (listados só pelo padrão); a tabela de rotas de §1 não foi reescrita linha a linha.

## Delta de 17/11/2026 (`6b7773143..65ba36dc7`)

Sem rota nem binding novo. `functions/api/_companheiroInvocado.js` passa a aceitar o título de classe do save (`soulmonClassTitles`) quando falta o cache `soulmonEvocacao` (`tituloEEvocador`, `ARQUETIPOS_EVOCACAO`, `NOMES_ARQUETIPO_EVOCACAO`; REGISTRO §468) com paridade em `companheiroInvocado.parity.test.js`; `_chatKnowledge.data.js` é regenerado a cada mudança de `02`/`11` (`KNOWLEDGE_HASH`).

## Delta de 09/12/2026 (`34c8a1b0..3990a1eb3`): moldura remota do widget, push com imagem e códigos de criador (lote 1)

**Catálogo remoto de moldura do widget sem APK (D-48, #1627): o que mudou no código além do §3.5b.** `functions/api/_widgetFrames.js` passa a importar `public/widget-frames/manifest.json` e aceita no save a moldura escolhida se for do catálogo: `isWidgetFrameDoCatalogo` (anel de contador, `SKINS_DE_WIDGET` ou moldura `acquire.type: free` do manifesto, que sobe no mesmo deploy do Worker). `SKINS_DE_WIDGET` são as skins de CONCESSÃO tiradas de `EA_MARCOS` (`campo === 'widgetFramesOwned'`, `functions/api/_earlyAccess.js`); a posse delas fica no save e só o early access concede. Cliente (`src/utils/widgetFrames.ts`): `WIDGET_SKIN_NAMES` (`beta_tester`, `ea_dezembro`), `BETA_WIDGET_FRAME_ID` (espelho de `BETA_WIDGET_FRAME` em `functions/api/_betaTester.js`: a posse do `beta_tester` vem SÓ do entitlement, nunca do save) e `injetarMoldurasWidgetGratis` (as grátis remotas entram para todos, sem posse gravada). Arte nova: `public/widget-frames/beta_tester.fdfacfed.png` e `ea_dezembro.f9799bbb.png`; `public/catalogo-remoto/manifest.json` ganhou entradas. Publicar continua pelo §3.5b (subir `version`).

**Push do worker: dia atípico (#1646, D-34) e imagem.** O texto do dia atípico no lembrete de deitar já está na linha "O lembrete de deitar" de §3. Em código: o campo `a` de `sleep` é validado em `lembreteDeInscricao` (`functions/api/_pushIdentity.js`) e comparado com o dia local em `workers/push-scheduler.js` (`diaAtipicoCopy` no lugar de `sleepReminderCopy`). Novo: `sendFcmPush` (`workers/fcm.js`) recebe `appUrl` (`env.APP_URL`; sem ela a mensagem vai sem imagem) e manda `image` = a faixa 2:1 do tipo (`pushWideImage`) e `data.dest` = `pushDestination(tag)` (`functions/api/_pushArt.js`; o app lê no toque em `src/hooks/useDestinoDaNotificacao.ts`). Do lado nativo: `android/app/src/main/java/com/soulmon/notifications/PushArt.kt` e os `push_*.png` de `res/drawable-nodpi/`. O deploy do worker continua MANUAL: nada disto vale sem `wrangler deploy` em `workers/`.

**Códigos de criador (D-102, #1709).** Cada criador recebe um código `SOULMON-<CANAL>` que dá um Rookie grátis para até 30 pessoas.
- **Servidor** (`functions/api/_indicacao.js`): `usarCodigo` desvia para `usarCriador` quando `ehCodigoCriador` (`SOULMON` + 2 a 25 caracteres, normalizado sem hífen). Limite `CRIADOR_LIMITE` (30) contado no D1 (`order_claims`: `criador:<HMAC do e-mail>` com `save_id` `criador:<CÓDIGO>`; a chave primária por e-mail faz "uma pessoa, um código", mesmo recriando a conta). Prêmio: vaga do Rookie grátis (`freeslot:<HMAC>` com `save_id` `CRIADOR`, de `_freeSlot.js`) FORA do teto `FREE_ROOKIE_SLOTS`; `_freeGen.js` reconhece essa vaga ao gerar. Uso e vaga saem num só `db.batch`. Quem não aproveitaria (pagante, já tem vaga ou rookie grátis) é recusado SEM gastar uso (`not-eligible`, 409). Outros erros: `invalid-code` 404, `exhausted` 409, `already-used` 409, `ip-limit` 429, `no-network-id` e `not-allowed` 403. Força bruta: `CRIADOR_TENTATIVAS` (10) por IP por dia, contadas na KV ANTES da busca (`ind:ctry:<ip>:<dia>`; get+put não é atômico, o teto real é o do D1). Sem `env.DB` o código é recusado (`not-allowed`).
- **Admin** (`functions/api/community.js`, `POST ?action=criadorCriar` e `criadorRelatorio`, com `SEASON_ADMIN_KEY` no corpo, comparada por `secretEquals`; no máximo 200 códigos por chamada): `criarCodigosCriador` (nunca sobrescreve; devolve `criados`, `existentes`, `invalidos`) e `relatorioCriador` (usos por código). KV: `criador:code:<CÓDIGO>`. Script: `scripts/codigos-criador.mjs` (`criar <planilha>` e `relatorio`; `SOULMON_API` muda o alvo).
- **Cliente:** `src/components/SoulmonOnboarding.tsx` aceita o código longo no campo do D-72 e mostra o prêmio ou o motivo. Réguas: `functions/api/codigoCriador.test.js`, `src/components/SoulmonOnboarding.codigoCriador.render.test.tsx`, `tests/codigosCriador.test.ts`.
- **Variável (nome, nunca valor):** `SEASON_ADMIN_KEY`, secret do Worker que já existia.

**Não coberto neste delta:** `_aiGuard.js`, `_billing.js`, `_claPlantio.js` e os demais módulos de `functions/api/` do diff (lotes seguintes); `versionCode`/`versionName` e `wrangler.jsonc`, `workers/wrangler.toml`, `migrations/` não foram relidos.

## Delta de 09/12/2026 (lote 4, `34c8a1b0..HEAD`): versão, `wrangler.jsonc`, migrations, rotas e deploy

> Estado: escrito em 09/12/2026 por doc-redator-arquitetura, verificado em 09/12/2026 por doc-verificador (lote 4). Medido em `android/app/build.gradle`, `package.json`, `wrangler.jsonc`, `workers/wrangler.toml`, `migrations/`, `functions/api/{gen-fail,rtdn,billing,account,config,entitlements,free-rookie,save,generate-sprite}.js`, `functions/gm/falhas.js`, `workers/{fcm,push-scheduler}.js`, `public/{sw.js,_headers}`. Nenhum VALOR de credencial aparece (regra do §0). Não repete o que o lote 1 já escreveu acima.

**Android: versão em 09/12/2026** (⚰️ vigente é a 39, §3.4). `versionCode` **34**, `versionName` `1.4.0-ea2` (`android/app/build.gradle`; o `package.json` acompanha: `version` `1.4.0-ea2`). Trilha: 32/`1.3.0-beta12` → 33/`1.4.0-ea1` em 30/11/2026 (Teste aberto: toque na notificação abre a tela, widget grande vertical, check de hábito no widget) → 34/`1.4.0-ea2` em 07/12/2026 (teste interno dos widgets D-47, D-56 e D-48). Quem lê o versionCode no servidor é `/api/app-config` (§Delta de 16/11/2026): a recomendada ainda é a constante do arquivo ou a var do Worker.

**Android: o que mudou no projeto nativo.**
- **Dois plugins Capacitor novos:** `@capacitor/filesystem` (`^8.1.6`) e `@capacitor/share` (`^8.0.3`) em `package.json`, com `:capacitor-filesystem` e `:capacitor-share` em `android/capacitor.settings.gradle` e `capacitor.build.gradle`. O `capacitor.settings.gradle` agora usa caminho RELATIVO (`../node_modules/...`) em vez de `D:/Soulmon/repo/node_modules/...` absoluto: o mesmo arquivo serve a worktree e o runner do CI.
- **Pinos no `android/build.gradle`** (comentados lá como "Fix 4"): `androidx.core:core` e `core-ktx` forçados em `1.13.1` (o filesystem 8.1.6 puxaria o `core` 1.16, que exige AGP 8.6+; o projeto está no AGP 8.2.1, o pino sai quando o AGP subir) e `kotlinOptions.jvmTarget = '17'` em todo `KotlinCompile` (o filesystem declara `jvmToolchain(21)`).
- **Manifesto (`AndroidManifest.xml`):** o `<receiver>` `.widget.SoulmonWidgetHomeProvider` (widget grande da Home, `@xml/soulmon_widget_home_info`) e o `<service>` `.widget.WidgetHomeTasksService` (`BIND_REMOTEVIEWS`, não exportado: a lista de tarefas do widget); um `intent-filter` VIEW em `soulmon://planejar-dia` na `MainActivity` (agenda vazia do widget abre o Planejar o dia); os `android:label` dos widgets passam de texto fixo para `@string/widget_*_label` (`values/` e `values-pt/`). O check do widget só grava na fila nativa (`WidgetEventQueue.kt`, `PendingIntent` explícito); o app paga ao abrir.
- **Notificação local com toque:** `AlarmReceiver.kt` ganhou o `contentIntent` (sem ele o toque não fazia nada, defeito de 29/11/2026) e `PushArt.kt` (ícone grande por tipo e o destino); ver `06-REFERENCIA/plugins-constants.md`, `notificationDestination`.
- Permissões e `<queries>` do manifesto: sem mudança além do já descrito no §Delta de 16/11/2026.

**`wrangler.jsonc`: só uma linha nova.** `"observability": { "enabled": true }` (logs do Worker no painel da Cloudflare; é o que torna úteis os `console.log(JSON.stringify({ event: ... }))` das rotas, como `billing.refused`). `compatibility_date`, `main`, `assets` (`not_found_handling: "single-page-application"`, SEM `run_worker_first`, §2.15), `kv_namespaces` (`SOULMON_SAVES`, `DIGIAPP_SAVES`, `PUSH_SUBSCRIPTIONS`), `vars` (`FIREBASE_PROJECT_ID`, `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `SIMULADOS_ON`, `SIMULADOS_FORMAS_ON`), `ratelimits` (`FEEDBACK_RL`, 5 por 60 s) e `d1_databases` (`DB`, `soulmon-billing`) NÃO mudaram. **Sem cron no `wrangler.jsonc`**: os crons moram no `workers/wrangler.toml` (também inalterado: `0 1 * * *`, `0 13 * * *`, `0 19 * * *`, `*/30 * * * *`).

**Migrations (`migrations/`): nenhuma nova.** Seguem três arquivos, em ordem, todos do banco D1 `soulmon-billing` (binding `DB`):
- `0001_order_claims.sql` — a tabela `order_claims` (um recibo, uma conta; `IF NOT EXISTS`, porque resgata um schema que já existia em produção sem versão). É também o depósito das travas e vagas do servidor (`entlock:`, `grant:`, `freeslot:`, `criador:`), que usam a mesma tabela sem schema novo.
- `0002_order_claims_expires_at.sql` — a coluna `expires_at` (retenção de 5 anos do `ent:`/`ord:`; `claimOrderAtomic` apaga o que venceu ao passar).
- `0003_rtdn_messages.sql` — `rtdn_messages` (idempotência das notificações da Play: `messageId` é PRIMARY KEY).
Aplicar: `npx wrangler d1 migrations apply soulmon-billing --remote`. As novas travas desta fase (`criador:`, `freeslot:...CRIADOR`) reaproveitam `order_claims`, por isso o diff não traz `.sql`.

**Rotas novas e ações novas.** `grep -lE "export (async function|const|function) onRequest" functions/api/*.js | wc -l` passa a contar também `gen-fail.js`; e há uma página nova do GM.
| Rota | Métodos | Arquivo | Para quê |
|---|---|---|---|
| `/api/gen-fail` (NOVA, 06/12/2026) | `POST` (dono do save), `GET` (admin) | `gen-fail.js` + `_genFail.js` | Protocolo de falha de geração (`docs/design/PROTOCOLO-FALHA-GERACAO.md`): o app avisa que a forma do cristal está demorando. `POST { id, forma, estagio, tipo, falhas, versaoApp, plataforma }` grava `genfail:<conta>:<forma>` no KV (TTL 30 dias, allowlist de campos em `sanitizeGenFail`, corpo até 1024 bytes, no máximo 1 escrita a cada 9 min por conta) e `POST { id, forma, ok: true }` apaga. Exige `requireVerifiedOwner` (fail-closed: sem `FIREBASE_PROJECT_ID` o relato é perdido, nunca aceito anônimo). Só metadado: sem e-mail, prompt, imagem ou IP. Alerta ao admin (`alertAdmin`) com 3+ falhas ou 1 h esperando, e outro quando 3+ contas falham pelo mesmo tipo em 24 h (provedor fora). Nunca cobra nem bloqueia. `GET` (só `ADMIN_EMAILS` verificado) lista até 200, mais antigo primeiro, com só o prefixo de 8 caracteres da conta. |
| `/gm/falhas` (NOVA) | `GET` | `functions/gm/falhas.js` | Página estática do GM que consome o `GET /api/gen-fail`; mesmo molde de `/gm/reviews` (casca HTML sem dados, login Google, nonce/hash na CSP). Entra no `build-gm-pages.mjs` como as outras. |

Ações novas em rotas existentes (o corpo de regra de jogo fica no `02`):
- `entitlements.js`: `buy-flask` (Frasco de Alma, 1 por 60 Créditos) e `claim-flask-gift` (3 frascos, 1x por conta; `_flaskShop.js`); `buy-recovery` (`kind` `energy` ou `life`, 150 Créditos cada, 1 de cada por semana ISO, no servidor; `_recoveryShop.js`); `bb-generic` (conta completa fica com o bebê genérico; `_aiGuard.js`); `survey` / `survey-submit` / `survey-ack` (questionário da Vesca, 1x por conta por rodada; `_survey.js`, `SURVEY_VERSION` 2: chave `survey2:`, marca `ent.survey2`, `eligible` = o app pede `&v=2`; ⚰️ só beta) e `survey-export` (só o dono, `Authorization: Bearer` com `ENTITLEMENTS_ADMIN_KEY`). O login (GET do save e do entitlement) chama `garantirVitalicio` (`_betaTester.js`): quem usou a conta antes de 01/12/2026 00:00 BRT ganha `tier: 'paid'` vitalício, sem Créditos, pelo pedido `gift:beta-lifetime:<saveId>`; só a exclusão da conta tira. Gasto avulso com `opId` que começa por `flask-` é recusado (`bad-op`). Desde 20/12/2026 há `claim-frascos` (frascos por Pontos de Conquista e o mensal do assinante; `_flaskShop.js` › `claimFrascos`). Desde 22/12/2026 o vitalício do beta conta como membro (`_entitlements.js` › `isBetaLifetime`) e `_contaFull.js` › `requireFullAccount` é o portão único de "conta completa" (pago, admin ou beta-full).
- `free-rookie.js`: `{ id, action: 'reserve' }` reserva a vaga (`{ slot: boolean }`, nunca diz quantas há; pagante e beta-full não ocupam vaga); a geração só vale para `formId: 'rookie'` e só para quem tem vaga (`_freeSlot.js`); a falha do provedor (500/502) gasta a tentativa, o resto não.
- `focus-journey.js`: `GET` devolve também `previous` (razão do dia anterior, para o `claim` perdido de uma jornada que atravessou a meia-noite) e o teto de Essência por sessão (`essenciaDaJornada`, `capLoot`, `floorLoot`).
- `account.js`: a exclusão de conta é BLOQUEADA (409 `subscription-active`) enquanto a assinatura ainda renova na Google (`recusaSeAssinaturaRenova`; apagar a conta não cancela a cobrança, dono 02/12/2026); o inventário do `delete-request` é LEVE (`collect(env, saveId, { leve: true })`, sem as varreduras globais de `rank:`/`rkme:`/`rift-*`, que estouravam em 503; o `delete-confirm` faz a completa); apaga também o questionário da Vesca (`survey:<hash>`) e o convite de Natal e a indicação da conta (`_natalConvite.js`, `_indicacao.js`); a chave do Endless Rift de dezembro (`riftlayers:2026-12r:<id>`) entra na exclusão.
- `config.js`: `membershipSaleOpen` (var `MEMBERSHIP_SALE_OPEN`, FECHADA por padrão: a tela de assinatura some para quem nunca assinou; quem já assina continua vendo e gerenciando).
- `community.js`: `natalConvite`/`natalConviteUsar`, `indicacao`/`indicacaoUsar`, `friendSide`, `criadorCriar`/`criadorRelatorio` (lote 1); `guild.js`: `guildFeiraCheer` (torcida anônima do clã na Feira, 409 no boss) e `guildWarReplay` (GET).
- `generate-sprite.js`: o BB (bebê) personalizado só no nascimento (REGISTRO §472, `_velado.js`): reroll nunca; geração nova só enquanto o save da nuvem não prova que o nascimento passou; save maior que 2.000.000 de caracteres é recusado sem parsear (`409 bb-birth-only`); conta que ficou com o genérico recebe `409 sprite-bb-generic`. Referência de imagem inválida é DESCARTADA (cai no text2image) e a URL do nosso blob é reescrita para a origem do pedido; o host do cliente nunca é usado.

**Compra e RTDN (`billing.js`, `rtdn.js`, `_entitlements.js`).** `POST /api/billing?action=verify` com `productId` `soulmon_member_{1m,3m,6m,12m}` verifica em `purchases.subscriptionsv2` (vale o produto que a Google devolve), cria o vínculo de conta pela RAIZ estável da cadeia (`canonicalSubHash`, pedido `play:sub:<hash da raiz>`; `claimSubscriptionAliases` registra os tokens ligados), reconhece no servidor e responde `{ ok, tier, credits, adsLeft, subActive, subUntil, subPlan, subSince, memberActive }`. Recusa agora deixa um log `billing.refused` (provedor, prefixo da conta, motivo; sem token). O `/api/rtdn` passa a: tratar o tipo 12 como `SUBSCRIPTION_REVOKED` (reembolso, `voided`); casar a RECOMPRA feita direto pela Play Store depois de expirar (chega sem id de conta: `outOfAppOwner` acha o dono pelo contexto da assinatura expirada e o claim e a vigência vêm ANTES do ack); responder `ignored-deleted` para conta excluída (`CLAIM_EXCLUIDA`, `readTombstone`); não reconhecer com a loja fechada (`isBillingDisabled`, como o `/api/billing`: a Play estorna o que ninguém reconheceu); e tentar o outro produto no ack quando a troca de plano adiada traz dois. A tabela `rtdn_messages` continua só para idempotência.

**Reset geral de 01/12/2026 e guarda de regressão do save (`save.js`).** `_resetGeral.js` aplica no 1º acesso depois de 01/12/2026 00:00 BRT, uma vez por conta (flag `grants.reset_geral_2026_12`): zera estágio (volta ao BB), gauge, Mega guardada, Vínculo e talentos, e mantém formas, artes, hábitos, Bits, itens, essências e compras; antes de gravar o resetado o servidor copia o raw para `prereset:<saveId>` (90 dias) e sobe a revisão em 1, para o aparelho antigo levar 409 e adotar a nuvem; falha da cópia ABORTA (sem cópia não se reseta). Também fecha a Ranqueada do Torneio até 02/12 00:01 BRT (`rankedFechado`) e move o Endless Rift de dezembro para a chave `2026-12r`. `_saveGuard.js` (incidente de 17/11/2026) recusa, sem intenção explícita (`?allowRegression=restore|rebirth|reset`), trocar um save COM progresso por um SEM progresso ou com `totalXP` abaixo de 50% do gravado, e antes de qualquer regressão guarda o raw anterior em `savebak:<saveId>:<ts>` (TTL 30 dias, no máximo 5). Os campos novos do save que o servidor valida estão no `07`.

**Service worker e cabeçalhos.**
- `public/sw.js`: o `CACHE_VERSION` subiu (o número vive só no arquivo, §3.6). `ASSET_CACHE_MAX` 6000 → **12000** (folga sobre o índice do pré-download; `prefetchIndex.contract.test.ts` impede o índice de encostar) e a limpeza do acervo passou a poupar tudo o que está no `/prefetch-index.json` do deploy atual (sem índice, offline ou erro, não apaga nada). Cache novo `soulmon-sounds-v1` (`SOUND_CACHE`) para `/sounds/*`: o índice pede `?h=<hash do conteúdo>`, só esse pedido grava, e troca a versão anterior do mesmo arquivo; pedido `Range` sobre a cópia inteira vira 206 (`fatiar`) para o `<audio>` offline.
- `npm run build` ganhou o passo `node scripts/gerar-prefetch-index.mjs` (depois do `build-gm-pages.mjs`): gera `dist/prefetch-index.json` do que EXISTE em `dist/assets` e `dist/sounds` (`essencial` = código + artes de prédio/NPC/moldura/UI/fundo; `resto` = o demais, só no Wi-Fi). Não é lista à mão: arte nova entra sozinha. Novo script `i18n:validar` (`scripts/i18n-validar.mjs`).
- `public/_headers`: `/prefetch-index.json` -> `no-cache, no-store, must-revalidate` (sempre o do deploy atual); `/catalogo-remoto/manifest.json` -> `no-cache` e `/catalogo-remoto/*.webp|png` -> `public, max-age=31536000, immutable` (D-48, mesma regra das molduras). A CSP lista SEIS `<script>` inline do `index.html` por hash (⚰️ CINCO; o sexto hash entrou até 29/12/2026) (entra a pele da interface `data-ui`, 24/11/2026); mexer em script inline exige recalcular os hashes nas duas CSPs (§3.2, `src/security/csp.test.ts`).

**Worker de push (§3.5).** `workers/push-scheduler.js`: no lembrete de deitar, `diaAtipicoCopy` no lugar de `sleepReminderCopy` quando o dia é atípico (já no lote 1); passa `env.APP_URL` ao `sendFcmPush`; o contato do VAPID (`CONTACT`) passou a ser o e-mail da equipe de revisão. `workers/fcm.js` e a imagem do push estão no lote 1. O worker continua com deploy MANUAL (`workers/wrangler.toml`), então este diff só vale no ar depois de `wrangler deploy` dele. Nenhum cron novo.

**CI.** `.github/workflows/` não mudou neste intervalo (seguem os seis workflows do §3.3).

**Variáveis (nomes, nunca valores).** Novas ou usadas por código novo: `MEMBERSHIP_SALE_OPEN` (flag; venda de assinatura), `ENTITLEMENTS_ADMIN_KEY` (Bearer das rotas do dono: cortesia e `survey-export`), `REVIEW_AUTO` (`=1` liga a esteira automática do "Revisar meu Soulmon"; sem ela o report fica `aguardando-equipe` e só o dono decide), `FREE_ROOKIE_SLOTS` e `FREE_ROOKIE_SECRET` (teto e HMAC das vagas do rookie grátis), `SEASON_ADMIN_KEY` (códigos de criador), `APP_URL` (origem pública para a imagem do push) e `GEMINI_API_KEY` (reserva de geração, §2.3).

**Não coberto neste delta:** o corpo de cada módulo novo de `functions/api/` que só espelha regra do cliente (`_agenda`, `_arcadePrize`, `_areaIntros`, `_coachSeen`, `_conquistaCreditos`, `_cuidado`, `_deltaCredito`, `_diaAtipico`, `_driveElements`, `_essenceCombos`, `_fundador`, `_guerraPts`, `_habitValores`, `_homeSkins`, `_memberPack`, `_natal`, `_natalConvite`; cada um tem teste de paridade e a regra mora no `02`); as colunas novas do save (no `07`); `functions/gm/reviews.js` e `gm-reviews.js` (ajustes de painel); a política de privacidade e a ficha da Play (§5) NÃO foram relidas para as novas ações do questionário e do Frasco, que continuam dependendo do dono.
