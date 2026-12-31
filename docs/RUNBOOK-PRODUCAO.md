# Runbook de produção — o que está no ar (01/12/2026)

> **Dono:** sessão `[soulmon] 20-11` (deploys e dist). **Data:** 01/12/2026, conferido às 17:50 BRT com `wrangler` (só leitura), `gh` e `curl`.
> **Regra:** este arquivo nunca leva VALOR de segredo, chave, token ou e-mail de conta. Só NOMES. Valor só o dono tem.

## 1. O que serve o jogo

| Peça | O que é | Como publica |
|---|---|---|
| Worker `soulmon` | App + API (`functions/`) em `https://soulmon.mateus-sprnd.workers.dev` | **Workers Builds** (integração com o GitHub): cada merge na `main` vira um deployment 100%. |
| `dist/` commitado | Cópia de build do app | **Não é o que serve.** O Workers Builds compila a `main` sozinho (o nome do arquivo de entrada no ar difere do commitado; o tamanho é igual). O PR `chore(dist): rebuild` existe para o guard de bytes e para o APK. |
| Worker `digiapp-push-scheduler` | Notificações push e fechamento de temporada (crons `0 1`, `0 13`, `0 19` e `*/30 * * * *`) | `workers/wrangler.toml`; **deploy manual** (não sai com a `main`). |
| Site | Projeto Pages `soulmon`, `https://soulmon.pages.dev/` | Desde 01/12 **o site mora na raiz**; `/beta/*` redireciona. Passo a passo em `docs/site-beta/DEPLOY.md` (onde ele citar `/beta`, leia a raiz). |
| Bancos | KV `SOULMON_SAVES`, `DIGIAPP_SAVES`, `PUSH_SUBSCRIPTIONS`; D1 `soulmon-billing` (migração `0003` aplicada) | `wrangler.jsonc` |

Conferir o que está no ar (só leitura):

```powershell
npx wrangler deployments status --name soulmon
npx wrangler versions list --name soulmon
```

A versão ativa tem de ser o build da `main` (o check "Workers Builds: soulmon" do commit mostra o id).

## 2. Versões de prévia e o bloqueio da troca de segredo (incidente de 01/12)

Cada branch/PR que recebe push sobe uma **versão de prévia** (`version_upload`, com o rótulo `workers/alias`). Ela **não** vai ao ar sozinha.

**Mas trocar um segredo (painel ou `wrangler secret put`) cria uma versão nova a partir da última versão ENVIADA, mesmo que seja prévia, e a põe em 100%.** Foi o que aconteceu em 01/12 das 00:16 às ~00:45 BRT: a produção serviu o código de um PR não mergeado até um deploy da `main`. Nenhum dado se perdeu, mas a API rodou código sem revisão.

Antes de trocar qualquer segredo:

1. Ninguém empurra branch (todas as sessões paradas, inclusive PR de dist).
2. `npx wrangler versions list --name soulmon`: a versão **mais nova** tem de ser a da `main` (sem `workers/alias`) e igual à de `deployments status`.
3. Troque o segredo.
4. Confira de novo: a versão ativa nova tem `workers/triggered_by = secret` e veio da `main`.

Se uma prévia ficou por cima: dê merge/deploy da `main` e confirme; não "reverta" mexendo em segredo de novo.

## 3. Segredos existentes, por NOME (conferido com `wrangler secret list`)

**Worker `soulmon`:** `ADMIN_EMAILS`, `ANDROID_PACKAGE_NAME`, `ANTHROPIC_API_KEY`, `BETA_EMAILS`, `ENTITLEMENTS_ADMIN_KEY`, `FREE_ROOKIE_SECRET`, `FREE_ROOKIE_SLOTS`, `GEMINI_API_KEY`, `GOOGLE_PLAY_SERVICE_ACCOUNT`, `GROQ_API_KEY`, `HF_API_KEY`, `HF_CREDENTIALS`, `HF_SECRET`, `IP_HASH_SALT`, `METRICS_ADMIN_KEY`, `RESEND_API_KEY`, `SEASON_ADMIN_KEY`.

**Worker `digiapp-push-scheduler`:** `FIREBASE_SERVICE_ACCOUNT`, `SEASON_ADMIN_KEY`, `VAPID_JWK`.

Não aparecem como segredo (podem ser variáveis do painel; **não conferido**): `RTDN_AUDIENCE`, `RTDN_PUSH_SA_EMAIL`.

### Troca da `SEASON_ADMIN_KEY` (feita em 01/12 ~13:57 BRT)

- O MESMO valor precisa estar nos dois workers (`soulmon` e `digiapp-push-scheduler`): o agendador manda a chave no fechamento de temporada e o servidor compara.
- Sem a chave o fechamento é **pulado com log**, nunca tentado às cegas (`workers/push-scheduler.js`).
- Conferido depois da troca: versão ativa do `soulmon` veio da `main`, home e API respondem; o cron das 14:00 do agendador rodou `ok`.
- **Não testado:** se as duas chaves batem de fato. Só aparece no próximo fechamento de temporada. Para checar antes, peça ao dono um fechamento de teste ou leia o log (`wrangler tail digiapp-push-scheduler`) no dia do fechamento.

## 4. Assinatura (RTDN) — pendente

Código e migração `0003` (D1) prontos e aplicados. **Faltam, e só o dono faz** (passo a passo em `docs/BILLING-SETUP.md` §8 e `docs/ASSINATURA-SPEC.md` § Estado):

- criar os produtos de assinatura na Play Console (mensal, 3, 6 e 12 meses, sem teste grátis; preços na descrição do PR da P5);
- criar a assinatura Pub/Sub push das notificações em tempo real (`play-rtdn-push`) e definir `RTDN_AUDIENCE` e `RTDN_PUSH_SA_EMAIL`;
- aprovar os textos jurídicos antes de mergear o PR de assinatura.

Teste do endpoint: `POST /api/rtdn` sem JWT deve dar **401** (`docs/BETA-CONTINGENCIA.md` §4).

## 5. Tamanho do JS de entrada (§380)

- Em 02/12 (corte-bytes, §P-CORTE-BYTES) o JS de entrada mede **1.054.224 B (re-medido no dist real)** e o CSS **258.811 B**. `DIVIDA_ATUAL` = esses valores + folga 8.192 B.
- O gatilho de corte do §380 é **1.150.000 B**: ficou ~96 KB abaixo; se voltar a cruzar, o próximo PR que crescer a entrada **paga antes de re-medir** (partir o `App.tsx`, `CompanionHUD`).
- Nunca subir teto nem folga. Re-medir só com comentário datado + nota no REGISTRO.

## 6. Publicar o dist (um PR por lote)

1. Worktree em `D:\Soulmon-wt-dist` a partir da `origin/main`; lock `D:\locks\heavy` (pasta com `owner.txt`; só quem criou remove).
2. `node_modules` da worktree = junction para `D:\nm-cache\node_modules`. **Nunca** `npm ci`/`install` nela.
3. Build, CSP (`dist/_headers` tem o hash de cada script inline do `index.html`), 3 `tsc`, testes de `src/deploy`.
4. PR `chore(dist): rebuild do lote …` com `gh pr merge N --auto --squash`.
5. No ar (só leitura): `sw.js`, assets do index 200, `deployments status` = build do commit.
6. Limpeza: soltar a junction com `[System.IO.Directory]::Delete`, conferir 81 itens em `D:\nm-cache\node_modules\.bin`, `git worktree remove` **sem** `--force`, soltar o lock.

Discos: `E:` e `D:` ficam quase cheios; temporários em `D:`.

## 7. Outras armadilhas de 01/12

- **Teste que depende da data:** o early access abriu em 01/12 00:00 BRT e o POST do save passou a devolver `earlyAccess`; testes com relógio real quebraram. Fixe a data (`vi.useFakeTimers`) em teste de contrato do save.
- **Reset geral de 01/12:** a cópia de cada save fica em `prereset:<saveId>` por 90 dias. Backup do KV feito às 20:35 de 30/11 (`D:\soulmon-backups`): 203 saves; **não** inclui as chaves `sprite:*` (binárias; backup próprio) nem os metadados (data de criação e revisão).
- **`ArenaGame.torcida.render.test.tsx` é instável** no CI; repita uma vez se só ele cair.
- Cartas manuais: use a mesma `enqueueMail` do servidor e confira a caixa depois de ~1 min (o KV demora a propagar leitura).
