// Entitlements — endpoint público de leitura/gasto de créditos.
// A lógica e as regras de confiança estão em _entitlements.js (leia o cabeçalho
// de lá antes de mexer aqui). Este arquivo só expõe as operações.
//
// Rotas (query ?action=):
//   GET  /api/entitlements?id=<saveId>          → { tier, credits, adsLeft }
//   POST /api/entitlements?action=spend         { id, amount, reason }
//   POST /api/entitlements?action=ad            { id }
//   POST /api/entitlements?action=buy-essence   { id, element, qty: inteiro ≥1, opId }  ← CAMBISTA (§205, qty livre e sem limite por compra §479)
//   POST /api/entitlements?action=buy-flask        { id, opId }   ← FRASCO DE ALMA (30/11/2026; 1 por 60 Créditos)
//   GET  /api/entitlements?action=survey&id=<saveId>   ← QUESTIONÁRIO DA VESCA (`_survey.js`, só beta): { eligible, done, element, delivered }
//   POST /api/entitlements?action=survey-submit    { id, answers, element, lang }  ← 1x por conta
//   POST /api/entitlements?action=survey-ack       { id }
//   GET  /api/entitlements?action=survey-export[&cursor=]  ← só o dono (Bearer ENTITLEMENTS_ADMIN_KEY)
//   POST /api/entitlements?action=bb-generic    { id }  ← fica com o bebê genérico (conta completa; Golden 1x)
//   POST /api/entitlements?action=claim-flask-gift { id, opId }   ← 3 frascos, 1x por conta
//   POST /api/entitlements?action=buy-recovery  { id, kind: "energy"|"life", opId }  ← EXCHANGER (24/11/2026; 150 Créditos cada, 1 de cada por semana ISO, no servidor)
//   POST /api/entitlements?action=buy-bits      { id, pack, opId, replayOnly?, zone?, off? }  ← PACOTES DE BITS (§373; `_bitsPacks.js`)
//        `replayOnly: true` (§386): só o replay de um pedido já atendido; desconhecido = 409 `no-op`, nada comprado
//   POST /api/entitlements?action=grant         { saveId }   ← CORTESIA (admin)
//   POST /api/entitlements?action=rebirth-reset { id }       ← RENASCIMENTO (#62)
//
// SOBRE A CORTESIA (action=grant): é a única rota que concede tier pago sem
// loja, e por isso não usa `authorizeSaveAccess` (que autentica o DONO DO
// SAVE — e o dono do save é justamente quem não pode se dar o tier). Ela exige
// `Authorization: Bearer <ENTITLEMENTS_ADMIN_KEY>`, e é FAIL-CLOSED no mesmo
// padrão de `METRICS_ADMIN_KEY` em `metrics.js`: sem a variável, a rota NÃO
// EXISTE (404, não 401 — 401 confirma o endpoint a quem sonda; e a ação
// DESCONHECIDA também responde 404, senão a diferença 404/400 a confirmaria
// do mesmo jeito). O teto, a
// idempotência e o "nunca crédito" moram em `_entitlements.js:grantCourtesy`.
//
// SOBRE O ANÚNCIO RECOMPENSADO (action=ad): um endpoint aberto que dá crédito
// só porque o cliente pediu é farmável com um `curl` — o jogador ganharia a
// moeda sem gerar receita de anúncio, que é justamente o que deveria pagar a
// conta. Por isso ele fica DESLIGADO por padrão e só responde quando
// ADMOB_SSV_ENABLED === 'true'.
//
// Para ligar de verdade é preciso Server-Side Verification do AdMob: o próprio
// Google chama uma URL nossa assinada quando o anúncio termina, e só essa
// chamada (verificada por assinatura) pode conceder crédito. Enquanto isso não
// existir, a UI esconde a opção (o GET devolve `adsEnabled: false`) em vez de
// mostrar um botão que não deveria funcionar.

// SOBRE O RENASCIMENTO (action=rebirth-reset, decisão do dono **#62**,
// 22/09/2026): o renascimento zera `aiLifetime.sprite`. O rebirth em si é
// **de cliente** — mora no save (`src/utils/rebirth.ts`, `GameState.rebirth`)
// e o servidor nunca o grava. Mas o contador vitalício de sprite mora em
// `ent:<saveId>`, que **só o servidor escreve** (é o único limite de IA que o
// cliente não alcança). Daí esta rota: o cliente AVISA que renasceu, e o
// servidor CONFERE antes de zerar. Três travas, porque um reset de teto
// vitalício é dinheiro (26 gerações × ~R$ 0,10):
//   1. `authorizeSaveAccess` — só o dono do save, como `spend`;
//   2. **prova no save**: o servidor lê `<saveId>` na KV e exige
//      `state.rebirth` com `at`/`fromStage`. Sem isso a rota seria um botão de
//      "zere meu teto" para qualquer dono de conta;
//   3. **uma vez só**: `rebirthSpriteResetAt` no próprio entitlement
//      (`resetSpriteLifetimeOnRebirth`) — o renascimento é um por save.
// A 2ª trava é falsificável por um cliente adulterado (ele escreve o próprio
// save), e isso é ACEITO: o dano máximo é **um** reset por conta, que é
// exatamente o que a decisão concede. O que ela fecha é o caminho de `curl`
// sem save renascido, e o acidente de um cliente chamar na hora errada.

import {
  VALID_ID, publicView, spendCredits, grantAdReward, auditRefunds,
  grantCourtesy, COURTESY_PROVIDER, resetSpriteLifetimeOnRebirth, readEntitlement, comEntitlementLegivel } from './_entitlements.js';
import { claimConquistaCreditos } from './_conquistaCreditos.js';
import { claimCuidado } from './_cuidado.js';
import { garantirVitalicio } from './_betaTester.js';
import { authorizeSaveAccess, authStatus } from './_auth.js';
import { isPlayPurchaseVoided, isSteamPurchaseVoided, isSteamOwnershipVoided } from './_billing.js';
import { clientKey, takeToken, tooManyRequests } from './_rateLimit.js';
import { kv } from './_kv.js';
import { FLASK_PRICE, claimFlaskGift } from './_flaskShop.js';
import { claimMemberPack } from './_memberPack.js';
import { escolherBBGenerico } from './_aiGuard.js';
import { surveyStatus, submitSurvey, ackSurvey, exportSurveys } from './_survey.js';
import { isKnownEssenceElement, essencePackPrice, ESSENCE_MAX_PER_ELEMENT } from './_essenceShop.js';
import { buyRecovery } from './_recoveryShop.js';
import { bondLevelFor } from './_bond.js';
import { gateFor } from './_gates.js';
import { verifiedAdmin, adminPublicView, logAdminSession } from './_admin.js';
import { verifiedBetaFull, betaFullPublicView } from './_betaFull.js';
import { buyBitsPack, bitsBoughtToday, bitsPackLeftToday, ancoraDeLeitura, bitsDayResetAt } from './_bitsPacks.js';
import { tzDe } from './_amigos.js';

/**
 * Teto por IP na cortesia. Amortecedor contra sonda de chave (ver
 * `_rateLimit.js` para o que isto NÃO é) — o dono roda isso 10 vezes numa
 * tarde, não 60 por minuto.
 */
const GRANT_RATE = { limit: 10, windowMs: 60_000 };

/**
 * Compara em tempo (aproximadamente) constante. Cópia consciente de
 * `metrics.js:secretEquals` — a função não é exportada de lá, e importar um
 * handler de rota só para comparar string arrastaria a allowlist de eventos
 * para dentro desta rota. Se virar uma terceira, vai para `_auth.js`.
 */
function secretEquals(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Log estruturado. NUNCA o saveId inteiro (deriva do e-mail) nem a chave. */
function log(event, saveId, extra = {}) {
  console.log(JSON.stringify({ event, saveIdPrefix: String(saveId).slice(0, 8), ...extra }));
}

/**
 * Porta das rotas do dono (cortesia, leitura do questionário): `null` = pode seguir. Ordem das checagens é a do fail-closed: existe a rota? → taxa →
 * chave → corpo. O saveId só é lido DEPOIS da chave, para que uma chamada sem
 * chave não descubra nem se o id é válido.
 */
function ownerKeyRefusal(request, env) {
  if (!env?.ENTITLEMENTS_ADMIN_KEY) return json({ error: 'Not found' }, 404);

  const gate = takeToken('entitlements-grant', clientKey(request), GRANT_RATE);
  if (!gate.ok) return tooManyRequests(gate.retryAfter, CORS);

  const header = request.headers.get('Authorization') ?? '';
  const given = header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
  if (!secretEquals(given, env.ENTITLEMENTS_ADMIN_KEY)) return json({ error: 'Unauthorized' }, 401);

  if (!kv(env)) return json({ error: 'Storage not bound' }, 500);
  return null;
}

async function handleGrant(request, env) {
  const refusal = ownerKeyRefusal(request, env);
  if (refusal) return refusal;
  const body = await request.json().catch(() => null);
  const saveId = body?.saveId;
  // `typeof` antes do regex: `RegExp.test` coage o argumento, então `[id]` e
  // `12345678` (array/número) passavam e viravam chave de KV por `String()`.
  // Achado do QA (rodada A, 21/09/2026) — id é string, ou não é id.
  if (typeof saveId !== 'string' || !VALID_ID.test(saveId)) return json({ error: 'Invalid save ID' }, 400);

  const r = await grantCourtesy(env, saveId);
  if (!r.ok) {
    log('entitlements.courtesy.refused', saveId, { reason: r.reason, count: r.count, max: r.max });
    return json({ ok: false, reason: r.reason, count: r.count, max: r.max }, 429);
  }
  log('entitlements.courtesy.granted', saveId, { duplicate: r.duplicate, count: r.count, max: r.max });
  return json({ ok: true, duplicate: r.duplicate, count: r.count, max: r.max, ...publicView(r.ent) });
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  // `Authorization` é obrigatório aqui (authorizeSaveAccess). Sem anunciá-lo, o
  // preflight de qualquer chamada cross-origin (overlay Electron em `file://`)
  // é bloqueado pelo navegador e a falha aparece como erro de rede.
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

const json = (obj, status = 200) => Response.json(obj, { status, headers: CORS });

export async function onRequestOptions() {
  return new Response(null, { headers: CORS });
}

async function onRequestGetBruto({ request, env }) {
  const url = new URL(request.url);
  // BETA-FULL antes do save existir (tela do ovo, saveId ainda aleatório): só o TOKEN decide.
  if (url.searchParams.get('action') === 'beta-full') {
    return json({ betaFull: (await verifiedBetaFull(env, request)).betaFull }, 200);
  }
  if (url.searchParams.get('action') === 'survey-export') {
    return ownerKeyRefusal(request, env) ?? json(await exportSurveys(env, url.searchParams.get('cursor')));
  }
  const saveId = url.searchParams.get('id');
  if (!saveId || !VALID_ID.test(saveId)) return json({ error: 'Invalid save ID' }, 400);
  if (!kv(env)) return json({ error: 'Storage not bound' }, 500);

  const auth = await authorizeSaveAccess(request, env, saveId);
  if (!auth.ok) return json({ error: auth.reason }, authStatus(auth));
  if (url.searchParams.get('action') === 'survey') {
    return json(await surveyStatus(env, saveId, (await verifiedBetaFull(env, request, saveId)).betaFull));
  }

  // Vitalício do beta tester: concedido no login, antes de montar a visão.
  await garantirVitalicio(env, saveId);

  // Conferência de reembolso, no máximo 1×/dia por conta (auditRefunds decide).
  // Fica aqui, e não num cron, porque é o único ponto por onde toda conta ativa
  // passa — e é justamente quem usa o app que precisa perder o benefício
  // reembolsado. Se a loja não responder, o benefício é MANTIDO.
  const { ent } = await auditRefunds(env, saveId, order => {
    // Cortesia não tem loja para perguntar; `false` = válida, mantém. Sem esta
    // linha ela cairia no ramo da Play com `purchaseToken: null`, e a resposta
    // dependeria de como `_billing.js` trata um token que nunca existiu.
    if (order.provider === COURTESY_PROVIDER) return Promise.resolve(false);
    if (order.provider !== 'steam') {
      return isPlayPurchaseVoided(env, { productId: order.productId, purchaseToken: order.purchaseToken });
    }
    // Na Steam há duas origens de benefício, com conferências diferentes:
    // posse do app (tier pago) e microtransação (créditos).
    return String(order.orderId).startsWith('steam:own:')
      ? isSteamOwnershipVoided(env, { orderId: order.orderId })
      : isSteamPurchaseVoided(env, { orderId: order.orderId });
  });

  // ADMIN (`_admin.js`): derivado na LEITURA, nunca gravado em `ent:`.
  const { admin } = await verifiedAdmin(env, request, saveId);
  if (admin) logAdminSession('entitlements');
  // BETA-FULL (`_betaFull.js`): idem admin, derivado do TOKEN e nunca gravado em `ent:`.
  const { betaFull } = admin ? { betaFull: false } : await verifiedBetaFull(env, request, saveId);
  const base = betaFull ? betaFullPublicView(publicView(ent)) : publicView(ent);
  const view = admin ? adminPublicView(publicView(ent)) : { ...base, admin: false };
  // §373: o que ainda cabe na troca de hoje. `bitsPackLeft` (campo antigo) só aparece quando a conta já trocou HOJE; `bitsLeftToday`
  // e `bitsResetAt` (§386) vêm sempre, no dia do JOGADOR (a âncora gravada na conta; sem ela, a do pedido; sem nada, UTC).
  const agora = Date.now();
  const ancora = ancoraDeLeitura(ent, tzDe(url.searchParams.get('zone'), url.searchParams.get('off')), agora);
  const trocaHoje = bitsBoughtToday(ent, agora, ancora) > 0 ? { bitsPackLeft: bitsPackLeftToday(ent, agora, ancora) } : {};
  return json({
    ...view, ...trocaHoje,
    bitsLeftToday: bitsPackLeftToday(ent, agora, ancora), bitsResetAt: bitsDayResetAt(agora, ancora),
    adsEnabled: env.ADMOB_SSV_ENABLED === 'true',
  });
}

async function onRequestPostBruto({ request, env }) {
  const url = new URL(request.url);
  const action = url.searchParams.get('action');

  // Antes de tudo — inclusive do 500 de KV: a cortesia autentica o ADMIN, não
  // o dono do save, e sem a chave no ambiente ela não existe. Ver a nota no topo.
  if (action === 'grant') return handleGrant(request, env);

  if (!kv(env)) return json({ error: 'Storage not bound' }, 500);

  const body = await request.json().catch(() => null);
  const saveId = body?.id;
  if (!saveId || !VALID_ID.test(saveId)) return json({ error: 'Invalid save ID' }, 400);

  // Gastar crédito alheio seria vandalismo com custo real pro dono.
  const auth = await authorizeSaveAccess(request, env, saveId);
  if (!auth.ok) return json({ error: auth.reason }, authStatus(auth));

  // O admin é decidido pelo TOKEN (nunca por `body.admin`) e só sobre o próprio save.
  const { admin } = await verifiedAdmin(env, request, saveId);
  const { betaFull } = admin ? { betaFull: false } : await verifiedBetaFull(env, request, saveId);
  const view = (ent) => admin ? adminPublicView(publicView(ent))
    : { ...(betaFull ? betaFullPublicView(publicView(ent)) : publicView(ent)), admin: false };

  if (action === 'spend') {
    // §373: a troca LIVRE "X Créditos por 10X Bits" acabou; a troca agora é por pacote (`buy-bits`), com câmbio e teto do servidor.
    // Um cliente em cache que ainda pede a troca antiga recebe recusa clara SEM débito (aceitá-la deixaria o cliente creditar 10 Bits
    // por Crédito, o câmbio velho, fora do teto). Nenhum outro `reason` muda.
    // 404 `gone`, NÃO 410 (§381, mesma decisão de §375): wrappers do app leem 410 como conta excluída e deslogam o cliente antigo.
    if (body?.reason === 'exchange-bits') return json({ ok: false, reason: 'exchange-moved', error: 'gone' }, 404);
    // `flask-` é o espaço de chaves da compra do frasco: gasto avulso ali valeria como pagamento dele.
    if (String(body?.opId ?? '').startsWith('flask-')) return json({ ok: false, reason: 'bad-op' }, 400);
    const amount = Number(body?.amount);
    if (admin) {
      // Admin NÃO debita: nada é escrito em `ent:` nem em `spend:`.
      if (!Number.isInteger(amount) || amount <= 0) return json({ ok: false, reason: 'insufficient' }, 402);
      logAdminSession('spend');
      return json({ ok: true, ...view(await readEntitlement(env, saveId)) });
    }
    // WP5.3 — `opId` é por GESTO. Repetir o mesmo gesto (retry de rede, dois
    // toques, aba duplicada) devolve o mesmo resultado em vez de cobrar de
    // novo dinheiro real.
    const ent = await spendCredits(env, saveId, amount, body?.opId);
    if (!ent) return json({ ok: false, reason: 'insufficient' }, 402);
    return json({ ok: true, ...view(ent) });
  }

  if (action === 'buy-essence') {
    // CAMBISTA (§205): essência por Créditos. O PREÇO é do servidor (`_essenceShop.js`, pela composição do elemento),
    // nunca do corpo; `opId` é OBRIGATÓRIO (dinheiro real, gesto novo — não há cliente antigo desta rota).
    const element = body?.element;
    const qty = Number(body?.qty);
    const opId = body?.opId;
    if (typeof opId !== 'string' || !/^[A-Za-z0-9_-]{8,64}$/.test(opId)) return json({ ok: false, reason: 'bad-op' }, 400);
    const store = kv(env);
    const replayKey = `essbuy:${saveId}:${opId}`;
    // Repetição do MESMO gesto: a mesma resposta, sem cobrar e sem reconferir (o saldo/teto já mudaram por causa dele).
    const anterior = await store?.get(replayKey);
    if (anterior) { try { return json({ ...JSON.parse(anterior), replay: true }); } catch { /* segue */ } }
    if (!isKnownEssenceElement(element)) return json({ ok: false, reason: 'unknown-element' }, 400);
    const price = essencePackPrice(element, qty);
    if (!price) return json({ ok: false, reason: 'bad-qty' }, 400);
    // Trancado (???) e teto: lidos do save GRAVADO no servidor (a Biblioteca é `defeatedElements`).
    let state = null;
    try { state = JSON.parse((await store?.get(saveId)) || 'null'); } catch { state = null; }
    const dex = Array.isArray(state?.defeatedElements) ? state.defeatedElements : [];
    if (!dex.includes(element)) return json({ ok: false, reason: 'locked' }, 403);
    const have = Number(state?.essences?.[element]) || 0;
    if (have + qty > ESSENCE_MAX_PER_ELEMENT) return json({ ok: false, reason: 'cap' }, 409);
    let ent;
    if (admin) { logAdminSession('buy-essence'); ent = await readEntitlement(env, saveId); }
    else {
      ent = await spendCredits(env, saveId, price, opId);
      if (!ent) return json({ ok: false, reason: 'insufficient' }, 402);
    }
    const out = { ok: true, element, qty, price, ...view(ent) };
    if (!admin) await store?.put(replayKey, JSON.stringify(out), { expirationTtl: 24 * 60 * 60 });
    log('essence-buy', saveId, { element, qty, price, admin });
    return json(out);
  }

  if (action === 'survey-submit' || action === 'survey-ack') {
    const { status = 200, ...r } = action === 'survey-submit'
      ? await submitSurvey(env, saveId, body, (await verifiedBetaFull(env, request, saveId)).betaFull)
      : await ackSurvey(env, saveId);
    log(action, saveId, { ok: r.ok });
    return json(r, status);
  }

  if (action === 'bb-generic') {
    // §P5-BB-DEMORA: só conta completa verificada (admin/beta-full vêm do token). Quem concede o Golden é o servidor.
    if (!admin && !betaFull && (await readEntitlement(env, saveId)).tier !== 'paid') return json({ ok: false, reason: 'paid-tier-required' }, 402);
    const consultar = body?.consultar === true;
    const r = await escolherBBGenerico(env, saveId, { consultar });
    if (!consultar) log('bb-generic', saveId, { ok: r.ok, dourado: r.dourado === true });
    return json(r, r.ok || consultar ? 200 : 409);
  }

  if (action === 'claim-member-pack') {
    // PACOTE MENSAL DA ASSINATURA (`_memberPack.js`): direito, período e número são do servidor; o corpo não manda nada.
    const r = await claimMemberPack(env, saveId, Date.now(), betaFull);
    if (r.ok && !r.replay) log('member-pack', saveId, { n: r.n });
    return json(r, r.ok ? 200 : 403);
  }

  if (action === 'buy-flask' || action === 'claim-flask-gift') {
    // FRASCO DE ALMA (`_flaskShop.js`): preço e quantidade são do servidor; `opId` obrigatório.
    const opId = body?.opId;
    // 58: sobra espaço para o prefixo `flask-` dentro do limite de 64 do `spendCredits`.
    if (typeof opId !== 'string' || !/^[A-Za-z0-9_-]{8,58}$/.test(opId)) return json({ ok: false, reason: 'bad-op' }, 400);
    if (action === 'claim-flask-gift') {
      const r = await claimFlaskGift(env, saveId, opId);
      log('flask-gift', saveId, { ok: r.ok });
      return json(r, r.ok ? 200 : 409);
    }
    let ent;
    if (admin) { logAdminSession('buy-flask'); ent = await readEntitlement(env, saveId); }
    else {
      // Prefixo: um `opId` já gasto em outra compra não vale como pagamento do frasco.
      ent = await spendCredits(env, saveId, FLASK_PRICE, `flask-${opId}`);
      if (!ent) return json({ ok: false, reason: 'insufficient' }, 402);
    }
    log('flask-buy', saveId, { price: FLASK_PRICE, admin });
    return json({ ok: true, qty: 1, price: FLASK_PRICE, ...view(ent) });
  }

  if (action === 'claim-conquista') {
    // CRÉDITOS POR CONQUISTA (`_conquistaCreditos.js`): o corpo só diz QUAL conquista; abrir, valor, idempotência e teto são do servidor.
    // O admin não recebe (conta de teste do dono não infla o extrato).
    if (admin) return json({ ok: false, reason: 'admin' }, 403);
    const r = await claimConquistaCreditos(env, saveId, body?.key);
    if (!r.ok) { log('conquista-credits.refused', saveId, { reason: r.reason }); return json({ ok: false, reason: r.reason }, r.status); }
    if (r.granted) log('conquista-credits', saveId, { key: body.key, amount: r.amount });
    return json({ ok: true, granted: r.granted, amount: r.amount, ...(r.duplicate ? { duplicate: true } : {}), ...view(r.ent) });
  }

  if (action === 'claim-cuidado') {
    // 🫂 TAREFA SPECIAL (D-101, `_cuidado.js`): o corpo diz QUAL Special e de qual ciclo; valor e janela de 30 dias são do servidor.
    if (admin) return json({ ok: false, reason: 'admin' }, 403);
    const r = await claimCuidado(env, saveId, body?.k, body?.at);
    if (!r.ok) return json({ ok: false, reason: r.reason }, 403);
    log(r.granted ? 'cuidado-credits' : 'cuidado-credits.refused', saveId, r.granted ? { amount: r.amount } : { reason: r.reason });
    return json({ ok: true, granted: r.granted, amount: r.granted ? r.amount : 0, ...view(r.ent) });
  }

  if (action === 'buy-recovery') {
    // EXCHANGER (24/11/2026): "Recuperar energia"/"Recuperar vida" por Créditos. Preço, teto SEMANAL (1 de cada, semana ISO) e idempotência
    // são do servidor (`_recoveryShop.js`); o cliente só manda `kind` + `opId` e aplica o efeito quando `ok` (e checa "cheio" antes).
    const r = await buyRecovery(env, saveId, body?.kind, body?.opId, { admin });
    if (!r.ok) {
      log('recovery-buy.refused', saveId, { reason: r.reason });
      return json({ ok: false, reason: r.reason }, r.status);
    }
    if (admin) logAdminSession('buy-recovery');
    log('recovery-buy', saveId, { kind: r.kind, price: r.price, admin });
    return json({ ok: true, kind: r.kind, restores: r.restores, price: r.price, leftThisWeek: r.leftThisWeek, ...(r.replay ? { replay: true } : {}), ...view(r.ent) });
  }

  if (action === 'buy-bits') {
    // PACOTES DE BITS (§373): o pacote, o preço em Créditos, o teto do dia e a idempotência são do servidor (`_bitsPacks.js`).
    // O cliente só credita os `bits` desta resposta, e só quando `ok`.
    // §386: `zone`/`off` = a âncora do dia do jogador (o teto vira à meia-noite dela); `bitsLeftToday`/`bitsResetAt` são aditivos.
    const r = await buyBitsPack(env, saveId, body?.pack, body?.opId, { admin, replayOnly: body?.replayOnly === true, tz: tzDe(body?.zone, body?.off) });
    const doDia = {
      ...(typeof r.leftToday === 'number' ? { leftToday: r.leftToday, bitsLeftToday: r.leftToday } : {}),
      ...(typeof r.resetAt === 'number' ? { bitsResetAt: r.resetAt } : {}),
    };
    if (!r.ok) {
      log('bits-pack.refused', saveId, { reason: r.reason });
      return json({ ok: false, reason: r.reason, ...doDia }, r.status);
    }
    if (admin) logAdminSession('buy-bits');
    log('bits-pack', saveId, { pack: r.pack, price: r.price, replay: !!r.replay, admin });
    return json({ ok: true, pack: r.pack, bits: r.bits, price: r.price, ...doDia, ...(r.replay ? { replay: true } : {}), ...view(r.ent) });
  }

  if (action === 'rebirth-reset') {
    // Trava 2: a prova mora no save do próprio titular (ver a nota no topo).
    // `kv(env)` já foi conferido acima (500 se ausente); a variável local é o
    // que deixa o typecheck enxergar isso.
    const store = kv(env);
    let state = null;
    try { state = JSON.parse((await store?.get(saveId)) || 'null'); } catch { state = null; }
    const r = state?.rebirth;
    const renasceu = !!r && typeof r === 'object'
      && typeof r.at === 'string' && r.at.length > 0
      && typeof r.fromStage === 'string' && r.fromStage.length > 0;
    if (!renasceu) return json({ ok: false, reason: 'rebirth-not-found' }, 409);

    // PR13 (MEDIO-4): o PORTAO do Renascimento tambem vale no servidor — conta PAGA + Vinculo (`GATES.renascimento`), as mesmas
    // duas regras de `rebirthRefusal` no app. Antes bastava `state.rebirth` forjado no save para zerar `aiLifetime.sprite` de graca.
    // O tier vem do entitlement do servidor (ou do admin pelo token), nunca do save; o Vinculo, do `totalXP` do save (limite
    // honesto de sempre: o cliente escreve o save). Conta que renasceu legitimamente passa nas duas.
    const tierAtual = (admin || betaFull) ? 'paid' : publicView(await readEntitlement(env, saveId)).tier;
    if (tierAtual !== 'paid') return json({ ok: false, reason: 'not-paid' }, 403);
    if (!gateFor('renascimento', bondLevelFor(state?.totalXP)).open) return json({ ok: false, reason: 'low-bond' }, 403);

    const { ent, jaFeito } = await resetSpriteLifetimeOnRebirth(env, saveId);
    // `jaFeito` não é erro: retry de rede e duplo toque respondem 200 igual,
    // como o `opId` de `spend`. O que o corpo diz é se ALGO mudou agora.
    return json({ ok: true, jaFeito, ...view(ent) });
  }

  if (action === 'ad') {
    // Desligado enquanto não houver verificação real do AdMob — ver nota no
    // topo. Sem isto, `curl` vira máquina de crédito grátis.
    if (env.ADMOB_SSV_ENABLED !== 'true') {
      return json({ ok: false, reason: 'ads-not-configured' }, 501);
    }
    const ent = await grantAdReward(env, saveId);
    if (!ent) return json({ ok: false, reason: 'daily-cap' }, 429);
    return json({ ok: true, ...publicView(ent) });
  }

  // 404 "Not found", o MESMO corpo e status de `handleGrant` sem chave no
  // ambiente. Quando isto era 400 "Unknown action", uma sonda sem chave
  // distinguia `?action=grant` (404) de `?action=qualquer` (400) — e o 404
  // que existia para esconder a rota passava a confirmá-la (achado B1 da
  // segurança, rodada A). Padrão de `metrics.js`: o que não está configurado
  // e o que não existe respondem igual.
  return json({ error: 'Not found' }, 404);
}

// `ent:` ilegível vira 503 com log (`_entitlements.js` › `EntitlementIlegivelError`), nunca 500 genérico.
export const onRequestGet = comEntitlementLegivel(onRequestGetBruto, CORS);
export const onRequestPost = comEntitlementLegivel(onRequestPostBruto, CORS);
