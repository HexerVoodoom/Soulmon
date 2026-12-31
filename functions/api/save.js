// Cloud save do estado do jogo.
//
// IMPORTANTE — modelo de confiança: este endpoint grava o que o CLIENTE mandar.
// Portanto tudo aqui é dado não confiável. Campos que envolvem dinheiro real
// (`accountTier`, `credits`) são REMOVIDOS do que o cliente envia e servidos a
// partir do registro de entitlement (ver _entitlements.js), que só o servidor
// escreve. Sem isso, bastava editar o localStorage para virar assinante ou se
// dar créditos infinitos.

import { VALID_ID, readEntitlement, writeEntitlement, publicView, comEntitlementLegivel, comTravaDoEnt, spendCredits } from './_entitlements.js';
import { goldenConcedidos } from './_memberPack.js';
import { enforceWidgetFramesOwned, isWidgetFrameDoCatalogo } from './_widgetFrames.js';
import { authorizeSaveAccess, authStatus } from './_auth.js';
import { betaGate, BETA_CLOSED_MESSAGE } from './_betaAccess.js';
import { takeIpQuota } from './_ipHash.js';
import { verifiedAdmin, ADMIN_CREDITS_DISPLAY } from './_admin.js';
import { verifiedBetaFull } from './_betaFull.js';
import { kv, kvOrThrow } from './_kv.js';
import { aplicarResetGeral, precisaDoResetGeral, temResetGeral, RESET_GERAL_CORTE_MS } from './_resetGeral.js';
import { detectarRegressao, intencaoDeRegressao, guardarBackupAntesDeRegressao } from './_saveGuard.js';
import { gateTombstone } from './_accountTombstone.js';
import { bondLevelFor } from './_bond.js';
import { sanitizeTalentPicks } from './_talents.js';
import { sanitizeEquipment, sanitizeBitsOrigin } from './_equipment.js';
import { sanitizeForge } from './_forge.js';
import { enforceStoredHexOwned, forgeOnServer } from './_hexsmith.js';
import { renameOnServer } from './_hexRename.js';
import { feiraLigada } from './_feira.js';
import { feiraHexOnServer, validarCompraFeiraLoja, marcarCompraFeiraLoja, diaDoJogadorValido } from './_feiraLoja.js';
import { sanitizeBuildingQuests } from './_buildingQuests.js';
import { sanitizeDailyMissions, sanitizeFeats, sanitizeFirstTimes, sanitizeMissionsClaimed } from './_dailyMissions.js';
import { sanitizeFocusLoot } from './_focusLoot.js';
import { recordJournalDays, enforceWeeklyMissions, enforceDailyMissions } from './_missionEvents.js';
import { sanitizeDefeatedElements } from './_elementDex.js';
import { sanitizeLibraryAck, sanitizeStrayPlayersSeen } from './_libraryAck.js';
import { sanitizeLibrarySeen, sanitizeLibraryForms } from './_libraryMemory.js';
import { touchLastLogin, recoverStrayFromSave } from './_strays.js';
import { manterMarcasDeFrasco } from './_flaskShop.js';
import { sanitizeConquistasPagas, sanitizeConquistasNiveisPagas, sanitizeConquistasExtrasPagas, sanitizeConquistaBase, sanitizeConquistaContagem } from './_conquistas.js';
import { sanitizeMercMission } from './_mercMission.js';
import { sanitizeBossShards } from './_bossShards.js';
import { sanitizeDayPlan } from './_dayPlan.js';
import { sanitizeMarkKitchen } from './_markKitchen.js';
import { normalizeAgenda } from './_agenda.js';
import { sanitizeCoachSeen } from './_coachSeen.js';
import { sanitizeAreaIntrosSeen } from './_areaIntros.js';
import { sanitizeNightmares } from './_nightmares.js';
import { clampHabitValores } from './_habitValores.js';
import { clampDiaAtipico } from './_diaAtipico.js';
import { sanitizeCuidado } from './_cuidado.js';
import { sanitizeFichaJornada, enforceImmutableFicha } from './_fichaJornada.js';
import { enforceImmutableElementoJornada } from './_elementoJornada.js';
import { enforceFunTickets } from './_funTickets.js';
import { enforceDuelInvites } from './_duelInvites.js';
import { enforceGlitchtamaUsadoEm } from './_glitchtama.js';
import { enforceDungeonDaily, enforceCheckIns, enforceArenaReroll, enforceArenaSeason, enforceEssenceAway, bumpRiftLayers } from './_dayCounters.js';
import { enforceEssences, enforceEssenceSpent } from './_essences.js';
import { sanitizeRegenUsed } from './_spriteRegen.js';
import { frameIdOrNull } from './_frames.js';
import { BETA_AVATAR_FRAME, BETA_WIDGET_FRAME, garantirVitalicio } from './_betaTester.js';
import { avatarIdOrNull } from './_avatares.js';
import { homeSkinIdOrNull, clampOwnedHomeSkins } from './_homeSkins.js';
import { enforceFundador, grantFundadorOnServer } from './_fundador.js';
import { enforceEarlyAccess, diaBrasilia } from './_earlyAccess.js';
import { enforceNatal, natalConcede, assinaturaNoNatal, arcoDeJaneiro } from './_natal.js';
import { avaliarConvidado, convidadosDeNatal } from './_natalConvite.js';
import { ligarAmizadePendente } from './_indicacao.js';
import { presentesDeNatal } from './_amigos.js';
import { clientKey, takeTokenShared, tooManyRequests } from './_rateLimit.js';
import { deltaCredito, aplicarTeto } from './_deltaCredito.js';
import { medirOrcamentoDeBits, registrarObservacao, metaDoOrcamentoGravada, metaDoSaldo } from './_bitsOrcamento.js';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  // `Authorization` PRECISA estar aqui: o cliente manda `Bearer <idToken>` e o
  // overlay Electron chama esta URL de OUTRA origem (`file://`), o que dispara
  // preflight. Sem anunciar o header, o navegador bloqueia a chamada antes de
  // ela sair e a falha chega no app como "erro de rede", não como 401.
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

/** Campos que o cliente NUNCA define — sempre vêm do entitlement do servidor. */
const SERVER_OWNED_FIELDS = ['accountTier', 'credits'];
const isPlainObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * Teto do save serializado. O KV aceita 25 MB por chave; sem teto nenhum, um
 * cliente com bug (ou alguém mal-intencionado) enche o namespace de graça.
 * 5 MB é ~50× o maior save real observado e ainda cabe sprite embutido.
 */
/** Mesmos tetos de `src/utils/cadernoSave.ts` (há teste de paridade). */
const CADERNO_MAX_ENTRIES = 120;
const CADERNO_MAX_CHARS = 2000;
function clampCaderno(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const e of raw) {
    if (!e || typeof e !== 'object') continue;
    if (typeof e.id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(e.id)) continue;
    if (typeof e.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.day)) continue;
    if (!['tres-coisas', 'gratidao', 'aprendi', 'importa', 'livre'].includes(e.formato)) continue;
    if (typeof e.text !== 'string' || !e.text.trim() || !Number.isFinite(Number(e.at))) continue;
    out.push({ id: e.id, day: e.day, formato: e.formato, text: e.text.slice(0, CADERNO_MAX_CHARS), at: Number(e.at) });
    if (out.length >= CADERNO_MAX_ENTRIES) break;
  }
  return out;
}

/** Lista de compras do widget (D-134): só a forma; mesmos tetos de `src/utils/listaCompras.ts` (100 x 60). */
function clampLista(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  const vistos = new Set();
  for (const e of raw) {
    if (out.length >= 100) break;
    if (!e || typeof e !== 'object' || typeof e.id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(e.id) || vistos.has(e.id)) continue;
    const name = typeof e.name === 'string' ? e.name.replace(/\s+/g, ' ').trim().slice(0, 60) : '';
    if (!name) continue;
    vistos.add(e.id);
    out.push({ id: e.id, name, done: e.done === true });
  }
  return out;
}

/**
 * Molduras de avatar (R8, 04/10/2026) — COSMÉTICA. O servidor só garante a FORMA: `equippedFrame` é um id
 * do catálogo fechado (`_frames.js`) ou `null`; `ownedFrames` é uma lista de ids no formato, sem repetição, com teto. Nunca valida
 * se o jogador "merece" a moldura (rank/loja/conquista são do cliente e não dão poder algum) e nada daqui
 * entra em economia. Mesmos formato e teto de `src/utils/frames.ts` (há teste de paridade).
 */
const FRAME_ID_RE = /^[a-z0-9-]{1,40}$/;
const FRAMES_MAX_OWNED = 200;
/** Perfil (Tarefa C): a moldura EQUIPADA e a foto so valem se estiverem nas LISTAS FECHADAS (`_frames.js`, `_avatares.js`). */

function clampOwnedFrames(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const v of raw) {
    if (typeof v === 'string' && FRAME_ID_RE.test(v) && !out.includes(v)) out.push(v);
    if (out.length >= FRAMES_MAX_OWNED) break;
  }
  return out;
}

const MAX_STATE_BYTES = 5 * 1024 * 1024;
/**
 * PR13 (MEDIO-6): teto do CORPO, conferido ANTES de ler/parsear. O envelope e o state mais um pouco (id, campos soltos).
 * `Content-Length` acima disso = 413 sem ler nada; sem o header, o texto lido e medido antes do `JSON.parse`.
 */
const MAX_BODY_BYTES = MAX_STATE_BYTES + 64 * 1024;
/**
 * Tetos de gravacao (amortecedor de CUSTO, como `_rateLimit.js`: por isolate, nao e controle exato). Por IP (cobrado
 * antes de ler o corpo) e por CONTA (depois da autorizacao). O app grava por debounce, bem abaixo disto.
 */
const SAVE_WRITE_RATE_IP = { limit: 120, windowMs: 60_000 };
const SAVE_WRITE_RATE_ACCOUNT = { limit: 30, windowMs: 60_000 };

/**
 * Prazo do save na nuvem, RENOVADO A CADA ACESSO (decisão do dono, 07/09/2026).
 *
 * O prazo existia como efeito colateral de um literal no `put`, e só a ESCRITA
 * o renovava. Uma leitura não renovava nada: quem abre o app, olha o bicho e
 * fecha sem gerar escrita ia envelhecendo o próprio save até perdê-lo. Isso
 * colide de frente com o guardrail nº 1 do produto — "quem volta encontra
 * saudade, não fatura".
 *
 * Agora a LEITURA também renova, mas de forma preguiçosa: renovar a cada GET
 * custaria uma escrita de KV por leitura. O `put` grava a data em metadata e o
 * GET só reescreve quando o registro passou de `RENEW_AFTER_SECONDS` — no
 * máximo uma escrita extra por mês por save, e o prazo nunca chega perto de
 * vencer para quem usa o app.
 *
 * Save sem metadata é save gravado ANTES desta mudança: renova na primeira
 * leitura, que é exatamente o comportamento desejado para quem estava perto de
 * expirar.
 */
const SAVE_TTL_SECONDS = 86400 * 365;

/**
 * O `f` do metadata (1ª gravação, ms) se for um número positivo e finito; senão `{}` (nunca inventa data).
 * @param {unknown} metadata
 * @returns {{ f?: number }}
 */
function firstSeenMeta(metadata) {
  const f = metadata && typeof metadata === 'object' ? Number(/** @type {any} */ (metadata).f) : NaN;
  return Number.isFinite(f) && f > 0 ? { f } : {};
}
const RENEW_AFTER_SECONDS = 86400 * 30;
const PRERESET_TTL_SECONDS = 86400 * 90;

/**
 * Reset geral (`_resetGeral.js`) no save GRAVADO, no 1º acesso depois do corte: copia o raw para `prereset:<saveId>` (90 dias) e
 * grava o resetado com revisão +1, para o aparelho antigo levar 409 e adotar a nuvem. Quem manda na idade é `f` (do servidor).
 * Falha aqui LANÇA de propósito: sem cópia não se reseta, e atender o pedido deixaria o save velho vencer.
 */
async function resetarGravado(env, saveId) {
  if (Date.now() < RESET_GERAL_CORTE_MS) return;
  const lido = await kvOrThrow(env).getWithMetadata(saveId);
  if (!lido?.value) return;
  let gravado;
  try { gravado = JSON.parse(lido.value); } catch { return; }
  const nasceu = firstSeenMeta(lido.metadata).f;
  if (!precisaDoResetGeral(gravado, nasceu)) return;
  // A prova de conta do beta (`_betaTester.js`) lê o `t`, que esta escrita renova: concede antes.
  await garantirVitalicio(env, saveId);
  await kvOrThrow(env).put(`prereset:${saveId}`, lido.value, { expirationTtl: PRERESET_TTL_SECONDS });
  const novo = JSON.stringify(aplicarResetGeral(gravado, nasceu));
  await kvOrThrow(env).put(saveId, novo, {
    expirationTtl: SAVE_TTL_SECONDS,
    // Save sem `f` ganha a data antiga aqui: sem ela o próximo POST gravaria `f = agora` e o aparelho velho passaria pela trava 409.
    metadata: { .../** @type {any} */ (lido.metadata), f: nasceu ?? Math.min(Number(/** @type {any} */ (lido.metadata)?.t) || RESET_GERAL_CORTE_MS - 1, RESET_GERAL_CORTE_MS - 1), t: Date.now(), r: revisionOf(lido.metadata) + 1, h: await sha256Hex(novo) },
  });
}

/**
 * Revisão (ADR-004, contrato ADITIVO): `r` no METADATA da chave; o VALOR segue sendo o state JSON cru, então o código
 * antigo (rollback) lê igual e só perde `r`/`h` no próximo put (volta à revisão 0). Sem `r` válido = revisão 0.
 * @param {unknown} metadata
 * @returns {number}
 */
function revisionOf(metadata) {
  const r = metadata && typeof metadata === 'object' ? /** @type {any} */ (metadata).r : undefined;
  return Number.isInteger(r) && r >= 0 ? r : 0;
}

/** `r`/`h` do metadata a PRESERVAR na renovação de TTL (só o que é válido; nunca inventa). */
function revisionMeta(metadata) {
  const h = metadata && typeof metadata === 'object' ? /** @type {any} */ (metadata).h : undefined;
  const out = {};
  const r = metadata && typeof metadata === 'object' ? /** @type {any} */ (metadata).r : undefined;
  if (Number.isInteger(r) && r >= 0) out.r = r;
  if (typeof h === 'string' && h) out.h = h;
  return out;
}

/** SHA-256 hex do texto gravado (reconhece reenvio idempotente de um 200 perdido). */
async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
}

export async function onRequestOptions() {
  return new Response(null, { headers: CORS });
}

async function onRequestBruto({ request, env }) {
  const url = new URL(request.url);
  // Só o POST tem corpo. Lemos antes de resolver o id porque o id pode vir
  // dele (ver abaixo).
  let body = null;
  if (request.method === 'POST') {
    const ipGate = await takeTokenShared(env, 'save-write-ip', clientKey(request), SAVE_WRITE_RATE_IP);
    if (!ipGate.ok) return tooManyRequests(ipGate.retryAfter, CORS);
    const declared = Number(request.headers.get('content-length'));
    if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
      console.warn('save: POST recusado antes de ler, corpo acima do teto', { bytes: declared });
      return Response.json({ error: 'State too large' }, { status: 413, headers: CORS });
    }
    const text = await request.text().catch(() => '');
    if (text.length > MAX_BODY_BYTES) {
      console.warn('save: POST recusado antes do parse, corpo acima do teto', { chars: text.length });
      return Response.json({ error: 'State too large' }, { status: 413, headers: CORS });
    }
    try { body = JSON.parse(text); } catch { body = null; }
  }

  // O contrato canônico é `?id=` no query string. Aceitamos também `body.id` no
  // POST por RETROCOMPATIBILIDADE: existem builds já instaladas (o overlay de
  // desktop, e potencialmente APKs antigos) que mandam o id só no corpo. Um
  // servidor que só conserta o cliente deixa essas builds quebradas até o
  // usuário atualizar — e no desktop/Steam isso é "o app nunca salvou".
  // A superfície não aumenta: o id passa pelo MESMO VALID_ID e pela MESMA
  // autorização; e se vierem os dois divergentes, recusamos em vez de escolher.
  const queryId = url.searchParams.get('id');
  const bodyId = typeof body?.id === 'string' ? body.id : null;
  if (queryId && bodyId && queryId !== bodyId) {
    return Response.json({ error: 'Conflicting save ID' }, { status: 400, headers: CORS });
  }
  const saveId = queryId || bodyId;

  if (!saveId || !VALID_ID.test(saveId)) {
    return Response.json({ error: 'Invalid save ID' }, { status: 400, headers: CORS });
  }

  if (!kv(env)) {
    return Response.json({ error: 'Storage not bound — add a KV binding named SOULMON_SAVES (or DIGIAPP_SAVES) in the Cloudflare dashboard' }, { status: 500, headers: CORS });
  }

  // Só o dono do e-mail que gerou este saveId pode ler ou escrever. Enquanto
  // FIREBASE_PROJECT_ID não estiver configurado isto passa direto (ver _auth.js).
  const auth = await authorizeSaveAccess(request, env, saveId);
  if (!auth.ok) {
    if (auth.reason === 'account-deleted') {
      console.warn('save: recusado, conta apagada (lápide)', { saveIdPrefix: saveId.slice(0, 8), method: request.method });
    }
    const corpo = auth.reason === 'account-deleted' ? { error: auth.reason, deletedAt: auth.deletedAt }
      : auth.reason === 'beta-closed' ? { error: auth.reason, message: BETA_CLOSED_MESSAGE }
      : { error: auth.reason };
    return Response.json(corpo, { status: authStatus(auth), headers: CORS });
  }

  // CONTA APAGADA → 410, em GET e POST, DEPOIS da autorização (quem não é o
  // dono não descobre daqui que a conta existiu). Sem isto, outro aparelho do
  // titular ainda logado recriava o save 3 s depois da exclusão — ver
  // `_accountTombstone.js`. O POST é recusado ANTES de ler o corpo por
  // tamanho/forma: nada do que vier é gravado sob um saveId com lápide.
  //
  // Desde a QA rodada 2 o portão mora em `authorizeSaveAccess` (toda rota
  // herda). O save confere de novo SÓ quando a autorização não trouxe o
  // veredito (um `authorizeSaveAccess` substituído em teste, por exemplo):
  // este é o endpoint que a lápide existe para proteger, e ele não confia
  // que alguém conferiu por ele. Reabertura por login posterior à exclusão
  // (`auth_time` > `tombstone.at`) segue com a lápide já apagada.
  const tombstone = auth.tombstone ?? await gateTombstone(env, saveId, auth.authTime);
  if (tombstone.deleted) {
    console.warn('save: recusado, conta apagada (lápide)', { saveIdPrefix: saveId.slice(0, 8), method: request.method });
    return Response.json({ error: 'account-deleted', deletedAt: tombstone.at }, { status: 410, headers: CORS });
  }

  // BETA FECHADO (`_betaAccess.js`): com `BETA_CLOSED`, quem não está em
  // `BETA_EMAILS` loga mas não lê nem grava save — o app mostra a tela "beta fechado".
  if (betaGate(env, auth, 'core')) {
    return Response.json({ error: 'beta-closed', message: BETA_CLOSED_MESSAGE }, { status: 403, headers: CORS });
  }

  await resetarGravado(env, saveId);

  if (request.method === 'GET') {
    // Vitalício do beta tester: ANTES da renovação de prazo, que reescreve o `t` (a prova de um save antigo sem `f`).
    await garantirVitalicio(env, saveId);
    const { value: raw, metadata } = await kvOrThrow(env).getWithMetadata(saveId);
    if (!raw) return Response.json({ found: false }, { headers: CORS });
    // Renovação preguiçosa do prazo — ver SAVE_TTL_SECONDS. Falha aqui não
    // pode derrubar a leitura: o jogador veio buscar o save, e não conseguir
    // esticar o prazo é um problema de amanhã, não de agora.
    //
    // ⚠️ A renovação REESCREVE O CONTEÚDO — o KV não tem "renovar só o prazo"
    // nem compare-and-set. Um POST que chegue entre o `getWithMetadata` e o
    // `put` daqui é sobrescrito pelo save VELHO, com 200 para os dois lados
    // (`save.concorrencia.qa.test.js`, `04-dados-r2` §3). MITIGAÇÃO, não
    // conserto: reler imediatamente antes do `put` e só renovar se o disco
    // ainda tem o MESMO raw que foi lido. Isso encolhe a janela ao intervalo
    // `get`→`put` (a mesma técnica de `community.js` › `renovarPrazos`); não
    // a fecha. A revisão (ADR-004) agora existe e protege o POST contra save velho,
    // mas esta renovação NÃO passa por ela: a corrida segue mitigada como antes
    // (reler antes do put) — e o `it.fails` daquele arquivo continua aberto de propósito.
    const gravadoEm = Number(metadata?.t) || 0;
    if ((Date.now() - gravadoEm) / 1000 > RENEW_AFTER_SECONDS) {
      try {
        const aindaIgual = (await kvOrThrow(env).get(saveId)) === raw;
        if (aindaIgual) {
          await kvOrThrow(env).put(saveId, raw, {
            expirationTtl: SAVE_TTL_SECONDS,
            // `f` (1ª gravação) atravessa a renovação: ela só renova o PRAZO, nunca a data que o teto S1 lê.
            metadata: { t: Date.now(), ...firstSeenMeta(metadata), ...revisionMeta(metadata), ...metaDoOrcamentoGravada(metadata), ...metaDoSaldo(/** @type {any} */ (metadata)?.g) },
          });
        } else {
          console.info('save: renovação de TTL pulada, conteúdo mudou entre leitura e renovação', { saveIdPrefix: saveId.slice(0, 8) });
        }
      } catch (err) {
        console.warn('save: renovação de TTL falhou, leitura segue', { saveIdPrefix: saveId.slice(0, 8), err: String(err) });
      }
    }
    // Último acesso (§213, desgarrados): abrir o app logado = GET do save. No máximo 1 escrita/dia; falha não derruba a leitura.
    await touchLastLogin(env, saveId);
    const state = JSON.parse(raw);
    // Sobrepõe com a verdade do servidor — o que estiver gravado no save é
    // apenas um espelho e pode estar desatualizado (ou ter sido forjado).
    const rawEnt = await readEntitlement(env, saveId);
    const ent = publicView(rawEnt);
    // ADMIN (`_admin.js`): tier efetivo derivado do TOKEN, nunca gravado.
    const { admin } = await verifiedAdmin(env, request, saveId);
    // BETA-FULL (`_betaFull.js`): allowlist = plano pago, derivado do token.
    const betaFull = admin ? false : (await verifiedBetaFull(env, request, saveId)).betaFull;
    state.accountTier = (admin || betaFull) ? 'paid' : ent.tier;
    state.credits = admin ? ADMIN_CREDITS_DISPLAY : ent.credits;
    // Moldura de beta tester: a posse é do servidor; devolve ao save que a perdeu (outro aparelho, renascimento).
    if (rawEnt.avatarFrames?.includes(BETA_AVATAR_FRAME) && !state.ownedFrames?.includes?.(BETA_AVATAR_FRAME)) {
      state.ownedFrames = [...(Array.isArray(state.ownedFrames) ? state.ownedFrames : []), BETA_AVATAR_FRAME];
    }
    return Response.json({ found: true, state, revision: revisionOf(metadata) }, { headers: CORS });
  }

  // FORJA DA HEXSMITH (REGISTRO §216): `POST ?id=&action=hexForge { itemId, baseRevision? }`. Lê o save GRAVADO, confere o saldo,
  // debita e entrega o HEX na MESMA escrita (revisão +1; ADR-004: mesmo intervalo residual get->put do POST normal). Item já possuído
  // = 200 `already`, sem cobrar nem gravar. Devolve os campos que mudaram para o cliente aplicar.
  if (request.method === 'POST' && url.searchParams.get('action') === 'hexForge') {
    const acctGate = await takeTokenShared(env, 'save-write', saveId, SAVE_WRITE_RATE_ACCOUNT);
    if (!acctGate.ok) return tooManyRequests(acctGate.retryAfter, CORS);
    const prev = await kvOrThrow(env).getWithMetadata(saveId);
    if (typeof prev?.value !== 'string') return Response.json({ error: 'no-save' }, { status: 404, headers: CORS });
    const cur = revisionOf(prev.metadata);
    const base = body?.baseRevision;
    if (Number.isInteger(base) && base >= 0 && base !== cur) {
      return Response.json({ error: 'conflict', revision: cur }, { status: 409, headers: CORS });
    }
    let stored;
    try { stored = JSON.parse(prev.value); } catch { stored = null; }
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return Response.json({ error: 'no-save' }, { status: 404, headers: CORS });
    const r = forgeOnServer(stored, body?.itemId);
    if (!r.ok) return Response.json({ error: r.reason }, { status: r.reason === 'invalid' ? 400 : 402, headers: CORS });
    const campos = (st) => ({ hexsmith: st.hexsmith, gamePoints: st.gamePoints, foodInventory: st.foodInventory, equipment: st.equipment, bitsOrigin: st.bitsOrigin });
    if (r.already) return Response.json({ ok: true, already: true, revision: cur, ...campos(stored) }, { headers: CORS });
    const serialized = JSON.stringify(r.state);
    const h = await sha256Hex(serialized);
    const f = firstSeenMeta(prev.metadata).f ?? Date.now();
    await kvOrThrow(env).put(saveId, serialized, { expirationTtl: SAVE_TTL_SECONDS, metadata: { t: Date.now(), f, r: cur + 1, h, ...metaDoOrcamentoGravada(prev.metadata), ...metaDoSaldo(r.state.gamePoints) } });
    return Response.json({ ok: true, already: false, revision: cur + 1, ...campos(r.state) }, { headers: CORS });
  }

  // CONCEDENTE DEV do Conjunto Fundador (23/11/2026, `_fundador.js`): `POST ?id=&action=fundadorGrant`. SÓ o e-mail do dono (`ADMIN_EMAILS`, token
  // verificado e DESTE save): concede os 4 prêmios + posse na própria conta, na mesma escrita (revisão +1). Qualquer outro caso = 403 idêntico.
  // Idempotente (200 `already`). Nunca loga e-mail nem saveId completo.
  if (request.method === 'POST' && url.searchParams.get('action') === 'fundadorGrant') {
    if (!(await verifiedAdmin(env, request, saveId)).admin) return Response.json({ error: 'forbidden' }, { status: 403, headers: CORS });
    const prev = await kvOrThrow(env).getWithMetadata(saveId);
    if (typeof prev?.value !== 'string') return Response.json({ error: 'no-save' }, { status: 404, headers: CORS });
    const cur = revisionOf(prev.metadata);
    let stored;
    try { stored = JSON.parse(prev.value); } catch { stored = null; }
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return Response.json({ error: 'no-save' }, { status: 404, headers: CORS });
    const r = grantFundadorOnServer(stored);
    const campos = (st) => ({ fundadorDias: st.fundadorDias, fundadorPremios: st.fundadorPremios, ownedBackgrounds: st.ownedBackgrounds, ownedFrames: st.ownedFrames, ownedFurniture: st.ownedFurniture });
    if (r.already) return Response.json({ ok: true, already: true, revision: cur, ...campos(stored) }, { headers: CORS });
    const serialized = JSON.stringify(r.state);
    const h = await sha256Hex(serialized);
    const f = firstSeenMeta(prev.metadata).f ?? Date.now();
    await kvOrThrow(env).put(saveId, serialized, { expirationTtl: SAVE_TTL_SECONDS, metadata: { t: Date.now(), f, r: cur + 1, h, ...metaDoOrcamentoGravada(prev.metadata), ...metaDoSaldo(r.state.gamePoints) } });
    console.log(JSON.stringify({ event: 'fundador_grant_dev' }));
    return Response.json({ ok: true, already: false, revision: cur + 1, ...campos(r.state) }, { headers: CORS });
  }

  // RENOMEAR NA HEXSMITH (11/11/2026, `_hexRename.js`): `POST ?id=&action=hexRename { kind: 'pet'|'especial', nome, baseRevision? }`.
  // Valida o nome (mesma régua do apelido), debita HEX_RENAME_COST Bits GANHOS e grava o nome na MESMA escrita (revisão +1). Mesmo nome = 200 `already`.
  if (request.method === 'POST' && url.searchParams.get('action') === 'hexRename') {
    const acctGate = await takeTokenShared(env, 'save-write', saveId, SAVE_WRITE_RATE_ACCOUNT);
    if (!acctGate.ok) return tooManyRequests(acctGate.retryAfter, CORS);
    const prev = await kvOrThrow(env).getWithMetadata(saveId);
    if (typeof prev?.value !== 'string') return Response.json({ error: 'no-save' }, { status: 404, headers: CORS });
    const cur = revisionOf(prev.metadata);
    const base = body?.baseRevision;
    if (Number.isInteger(base) && base >= 0 && base !== cur) {
      return Response.json({ error: 'conflict', revision: cur }, { status: 409, headers: CORS });
    }
    let stored;
    try { stored = JSON.parse(prev.value); } catch { stored = null; }
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return Response.json({ error: 'no-save' }, { status: 404, headers: CORS });
    const r = renameOnServer(stored, body?.kind, body?.nome, Date.now(), body?.restore === true);
    if (!r.ok) return Response.json({ error: r.reason }, { status: r.reason === 'bits' ? 402 : 400, headers: CORS });
    const campos = (st) => ({ gamePoints: st.gamePoints, bitsOrigin: st.bitsOrigin, soulmonMeta: st.soulmonMeta, especialNome: st.especialNome, especialNomeAt: st.especialNomeAt, hexPetRenames: st.hexPetRenames });
    if (r.already) return Response.json({ ok: true, already: true, revision: cur, ...campos(stored) }, { headers: CORS });
    // D-95: da 2ª troca do nome do Soulmon em diante, Diamantes do entitlement (mesmo opId = mesmo débito). Sem saldo = 402 e nada grava.
    let credits;
    if (r.diamonds) {
      // Troca paga sem revisão = duas abas poderiam cobrar 2x e uma gravação se perder.
      if (!(Number.isInteger(base) && base >= 0)) return Response.json({ error: 'conflict', revision: cur }, { status: 409, headers: CORS });
      const ent = await spendCredits(env, saveId, r.diamonds, body?.opId);
      if (!ent) return Response.json({ error: 'diamonds' }, { status: 402, headers: CORS });
      credits = ent.credits;
    }
    const serialized = JSON.stringify(r.state);
    const h = await sha256Hex(serialized);
    const f = firstSeenMeta(prev.metadata).f ?? Date.now();
    await kvOrThrow(env).put(saveId, serialized, { expirationTtl: SAVE_TTL_SECONDS, metadata: { t: Date.now(), f, r: cur + 1, h, ...metaDoOrcamentoGravada(prev.metadata), ...metaDoSaldo(r.state.gamePoints) } });
    return Response.json({ ok: true, already: false, revision: cur + 1, ...campos(r.state), ...(credits === undefined ? {} : { credits }) }, { headers: CORS });
  }

  // ITEM DA HEXSMITH NA FEIRA DE VERDADE (10/11/2026, `_feiraLoja.js`): `POST ?id=&action=hexFair { itemId, dayKey, baseRevision? }`.
  // A posse de HEX é do servidor (§216), então a compra do item com desconto também é: confere que o item está na OFERTA de hoje (sorteada
  // e gravada pelo servidor), que não foi comprado, e debita SÓ o preço da oferta em Bits ganhos (sem ingredientes). Mesma escrita da forja.
  if (request.method === 'POST' && url.searchParams.get('action') === 'hexFair') {
    const acctGate = await takeTokenShared(env, 'save-write', saveId, SAVE_WRITE_RATE_ACCOUNT);
    if (!acctGate.ok) return tooManyRequests(acctGate.retryAfter, CORS);
    if (!feiraLigada(env)) return Response.json({ error: 'not available' }, { status: 404, headers: CORS });
    if (!diaDoJogadorValido(body?.dayKey)) return Response.json({ error: 'invalid' }, { status: 400, headers: CORS });
    const v = await validarCompraFeiraLoja(env, saveId, body.dayKey, typeof body?.itemId === 'string' ? body.itemId : '');
    if (!v.ok) return Response.json({ error: v.reason }, { status: v.reason === 'no-offer' ? 404 : 409, headers: CORS });
    if (v.item.type !== 'hex') return Response.json({ error: 'not hex' }, { status: 409, headers: CORS });
    const prev = await kvOrThrow(env).getWithMetadata(saveId);
    if (typeof prev?.value !== 'string') return Response.json({ error: 'no-save' }, { status: 404, headers: CORS });
    const cur = revisionOf(prev.metadata);
    const base = body?.baseRevision;
    if (Number.isInteger(base) && base >= 0 && base !== cur) {
      return Response.json({ error: 'conflict', revision: cur }, { status: 409, headers: CORS });
    }
    let stored;
    try { stored = JSON.parse(prev.value); } catch { stored = null; }
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return Response.json({ error: 'no-save' }, { status: 404, headers: CORS });
    const r = feiraHexOnServer(stored, v.item.id, v.item.price);
    if (!r.ok) return Response.json({ error: r.reason }, { status: r.reason === 'invalid' ? 400 : 402, headers: CORS });
    const campos = (st) => ({ hexsmith: st.hexsmith, gamePoints: st.gamePoints, bitsOrigin: st.bitsOrigin });
    if (r.already) return Response.json({ ok: true, already: true, revision: cur, ...campos(stored) }, { headers: CORS });
    const serialized = JSON.stringify(r.state);
    const h = await sha256Hex(serialized);
    const f = firstSeenMeta(prev.metadata).f ?? Date.now();
    await kvOrThrow(env).put(saveId, serialized, { expirationTtl: SAVE_TTL_SECONDS, metadata: { t: Date.now(), f, r: cur + 1, h, ...metaDoOrcamentoGravada(prev.metadata), ...metaDoSaldo(r.state.gamePoints) } });
    await marcarCompraFeiraLoja(env, saveId, body.dayKey, v.item.id);
    return Response.json({ ok: true, already: false, price: v.item.price, revision: cur + 1, ...campos(r.state) }, { headers: CORS });
  }

  if (request.method === 'POST') {
    const acctGate = await takeTokenShared(env, 'save-write', saveId, SAVE_WRITE_RATE_ACCOUNT);
    if (!acctGate.ok) return tooManyRequests(acctGate.retryAfter, CORS);
    // `!body?.state` só barrava falsy. `state: 1` passava e `{ ...1 }` é `{}`:
    // o save inteiro do jogador (dias perfeitos, árvore, inventário) virava um
    // objeto vazio, sem erro nenhum. `state: "oi"` gravava {"0":"o","1":"i"}.
    // Um save é um OBJETO — array e primitivo são recusados, não convertidos.
    const incoming = body?.state;
    if (typeof incoming !== 'object' || incoming === null || Array.isArray(incoming)) {
      console.warn('save: POST recusado, state não é objeto', { saveIdPrefix: saveId.slice(0, 8), tipo: Array.isArray(incoming) ? 'array' : typeof incoming });
      return Response.json({ error: 'Missing or invalid state' }, { status: 400, headers: CORS });
    }
    const state = { ...incoming };
    for (const field of SERVER_OWNED_FIELDS) delete state[field];
    // Caderno (04/10/2026): dado sensível do titular. O servidor só o ACEITA como lista de entradas no
    // formato do cliente (`utils/cadernoSave.ts`: 120 x 2000 caracteres) e descarta o resto — nunca o
    // lê, interpreta ou envia a IA/métricas. 120 x 2000 (menos de ~1 MB em UTF-8) cabe nos 5 MB.
    if ('caderno' in state) state.caderno = clampCaderno(state.caderno);
    // Agenda do dia (06/12/2026): dado sensível como o Caderno. Só a forma (`_agenda.js`, espelho de `utils/agendaSave.ts`); nunca lida nem enviada a IA/métricas.
    if ('agenda' in state) state.agenda = normalizeAgenda(state.agenda);
    if ('lista' in state) state.lista = clampLista(state.lista);
    if ('agendaSeeded' in state && state.agendaSeeded !== true) delete state.agendaSeeded;
    // Recibos da jornada do foco já creditados (§247): só a forma. Quem paga é `/api/focus-journey` (razão `fjd:`).
    if ('journeyCredited' in state) {
      const j = state.journeyCredited;
      const dia = d => (d && typeof d === 'object' && typeof d.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.day) && Array.isArray(d.ids)
        ? { day: d.day, ids: [...new Set(d.ids.filter(x => typeof x === 'string' && x.length > 0 && x.length <= 60))].slice(-80) } : null);
      const base = dia(j);
      const older = dia(j?.older);
      if (base) state.journeyCredited = older && older.day < base.day ? { ...base, older } : base;
      else delete state.journeyCredited;
    }
    // Cartas do Mensageiro já creditadas (§241): só a forma e o teto.
    if ('mailClaimed' in state) {
      const q = Array.isArray(state.mailClaimed) ? state.mailClaimed.filter(x => typeof x === 'string' && x.length > 0 && x.length <= 80).slice(-100) : [];
      if (q.length) state.mailClaimed = q; else delete state.mailClaimed;
    }
    // Chave do Calabouço (§239): só a forma; como `focusKeyDay` e `rogueDungeon`, nasce de sessão guardada no aparelho, o servidor não a prova.
    if ('dungeonKeyDay' in state && !(typeof state.dungeonKeyDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(state.dungeonKeyDay))) delete state.dungeonKeyDay;
    if ('equippedFrame' in state) state.equippedFrame = frameIdOrNull(state.equippedFrame);
    if ('equippedHomeSkin' in state) state.equippedHomeSkin = homeSkinIdOrNull(state.equippedHomeSkin); // §P5-SKIN-HOME: só a forma (cosmético)
    if ('ownedHomeSkins' in state) state.ownedHomeSkins = clampOwnedHomeSkins(state.ownedHomeSkins);
    if ('avatarId' in state) state.avatarId = avatarIdOrNull(state.avatarId);
    if ('ownedFrames' in state) state.ownedFrames = clampOwnedFrames(state.ownedFrames);
    if ('widgetFrame' in state && !isWidgetFrameDoCatalogo(state.widgetFrame) && state.widgetFrame !== BETA_WIDGET_FRAME) state.widgetFrame = null;
    // Moldura de beta tester: sem posse no entitlement, o id sai da lista e da equipada.
    if ((state.equippedFrame === BETA_AVATAR_FRAME || state.ownedFrames?.includes?.(BETA_AVATAR_FRAME))
      && !(await readEntitlement(env, saveId)).avatarFrames?.includes(BETA_AVATAR_FRAME)) {
      if (state.equippedFrame === BETA_AVATAR_FRAME) state.equippedFrame = null;
      if (Array.isArray(state.ownedFrames)) state.ownedFrames = state.ownedFrames.filter(f => f !== BETA_AVATAR_FRAME);
    }
    // Talentos (Combate v3 / PR7): o vetor e VALIDADO contra o Vinculo do proprio save (`totalXP` -> `bondLevelFor`,
    // o teto de pontos = level). Invalido (id desconhecido, grau a mais, pontos a mais) e DESCARTADO, nunca
    // corrigido. Limite honesto: `totalXP` tambem e escrito pelo cliente (ver `_bond.js`); o teto de 5% do canal
    // de bonus limita o que um XP forjado rende.
    if ('talentPicks' in state) state.talentPicks = sanitizeTalentPicks(state.talentPicks, bondLevelFor(state.totalXP));
    // Equipamento (Combate v3 / PR8): item fora do catalogo, slot forjado e posse repetida sao DESCARTADOS peca a peca; os
    // fragmentos sao clampados. O bonus do duelo e recalculado daqui (`_duel.js`) e o teto de 5% limita um save forjado.
    if ('equipment' in state) state.equipment = sanitizeEquipment(state.equipment);
    if ('forge' in state) state.forge = sanitizeForge(state.forge);
    if ('bitsOrigin' in state) {
      const o = sanitizeBitsOrigin(state.bitsOrigin);
      if (o) state.bitsOrigin = o; else delete state.bitsOrigin;
    }
    // Missao por predio + materiais (07/10/2026): lista fechada de materiais, estoque clampado 0..99, ids de predio so no
    // formato `<area>.<lote>` fora do Mercado. Sem forma = ausente (nunca recusa o save).
    if ('buildingQuests' in state) {
      const q = sanitizeBuildingQuests(state.buildingQuests);
      if (q) state.buildingQuests = q; else delete state.buildingQuests;
    }
    // Missoes diarias dos outros recursos e primeiras vezes (14/10/2026): listas fechadas, contagem 0..99. Sem forma = ausente.
    if ('dailyMissions' in state) {
      const q = sanitizeDailyMissions(state.dailyMissions);
      if (q) state.dailyMissions = q; else delete state.dailyMissions;
    }
    if ('missionsClaimed' in state) {
      const q = sanitizeMissionsClaimed(state.missionsClaimed);
      if (q) state.missionsClaimed = q; else delete state.missionsClaimed;
    }
    if ('feats' in state) {
      const q = sanitizeFeats(state.feats);
      if (q) state.feats = q; else delete state.feats;
    }
    if ('firstTimes' in state) {
      const q = sanitizeFirstTimes(state.firstTimes);
      if (q) state.firstTimes = q; else delete state.firstTimes;
    }
    if ('focusLoot' in state) {
      const q = sanitizeFocusLoot(state.focusLoot);
      if (q) state.focusLoot = q; else delete state.focusLoot;
    }
    // Dex de elementos (27/10/2026): lista de ids saneada (forma, sem repetir, teto 210). Espelho de `sanitizeDefeatedElements` (cliente).
    if ('defeatedElements' in state) {
      const q = sanitizeDefeatedElements(state.defeatedElements);
      if (q) state.defeatedElements = q; else delete state.defeatedElements;
    }
    // Biblioteca (01/11/2026): contadores do aviso "NEW" e desgarrados de jogadores vistos (§213). Espelhos de forma do cliente.
    if ('libraryAck' in state) {
      const q = sanitizeLibraryAck(state.libraryAck);
      if (q) state.libraryAck = q; else delete state.libraryAck;
    }
    if ('strayPlayersSeen' in state) {
      const q = sanitizeStrayPlayersSeen(state.strayPlayersSeen);
      if (q) state.strayPlayersSeen = q; else delete state.strayPlayersSeen;
    }
    // Memória da Biblioteca (10/11/2026): ids vistos (≤ 500) e formas vistas por jogador (≤ 500 × 8). Espelhos de `sanitizeSeenIds`/`sanitizeFormsMap` (cliente).
    if ('librarySeen' in state) {
      const q = sanitizeLibrarySeen(state.librarySeen);
      if (q) state.librarySeen = q; else delete state.librarySeen;
    }
    if ('libraryForms' in state) {
      const q = sanitizeLibraryForms(state.libraryForms);
      if (q) state.libraryForms = q; else delete state.libraryForms;
    }
    // Conquistas pagas (30/10/2026): lista fechada de ids. Espelho de `sanitizeConquistasPagas` (cliente).
    if ('conquistasPagas' in state) {
      const q = sanitizeConquistasPagas(state.conquistasPagas);
      if (q) state.conquistasPagas = q; else delete state.conquistasPagas;
    }
    // Conquistas em 3 níveis (30/11/2026): níveis pagos, foto do reset e contagem, só a forma (`_conquistas.js`).
    if ('conquistasNiveisPagas' in state) {
      const q = sanitizeConquistasNiveisPagas(state.conquistasNiveisPagas);
      if (q) state.conquistasNiveisPagas = q; else delete state.conquistasNiveisPagas;
    }
    if ('conquistasExtrasPagas' in state) {
      const q = sanitizeConquistasExtrasPagas(state.conquistasExtrasPagas);
      if (q) state.conquistasExtrasPagas = q; else delete state.conquistasExtrasPagas;
    }
    if ('conquistaBase' in state) {
      const q = sanitizeConquistaBase(state.conquistaBase);
      if (q) state.conquistaBase = q; else delete state.conquistaBase;
    }
    if ('conquistaContagem' in state) {
      const q = sanitizeConquistaContagem(state.conquistaContagem);
      if (q) state.conquistaContagem = q; else delete state.conquistaContagem;
    }
    // Guilda dos Mercenarios (30/10/2026): {day, ordem, activityId, done}, so a forma. Espelho de `sanitizeMercMission` (cliente).
    // Fragmento de Boss (03/11/2026): inteiro 0..1e6, so a forma. Espelho de `sanitizeBossShards` (cliente).
    if ('bossShards' in state) {
      const q = sanitizeBossShards(state.bossShards);
      if (q !== undefined) state.bossShards = q; else delete state.bossShards;
    }
    if ('mercMission' in state) {
      const q = sanitizeMercMission(state.mercMission);
      if (q) state.mercMission = q; else delete state.mercMission;
    }
    // Plano do dia (15/10/2026, REGISTRO §66): dia ISO + listas de ids saneadas (teto 200). Sem forma = ausente.
    if ('markKitchen' in state) {
      const q = sanitizeMarkKitchen(state.markKitchen);
      if (q) state.markKitchen = q; else delete state.markKitchen;
    }
    if ('dayPlan' in state) {
      const q = sanitizeDayPlan(state.dayPlan);
      if (q) state.dayPlan = q; else delete state.dayPlan;
    }
    // Tutoriais de apontar vistos (`coachSeen`): chaves curtas, teto 50. Espelho de `sanitizeCoachSeen` (cliente).
    if ('coachSeen' in state) {
      const q = sanitizeCoachSeen(state.coachSeen);
      if (q.length) state.coachSeen = q; else delete state.coachSeen;
    }
    // Intros de prédio vistas (`areaIntrosSeen`): só ids de área. Espelho de `sanitizeAreaIntrosSeen` (cliente).
    if ('areaIntrosSeen' in state) {
      const q = sanitizeAreaIntrosSeen(state.areaIntrosSeen);
      if (q.length) state.areaIntrosSeen = q; else delete state.areaIntrosSeen;
    }
    // Pesadelos (15/10/2026): `fought` so strings, ciclo do sonho bom (`lurkDays` <= 6, `goodDream` booleano, `goodDreams` 0..9999).
    // Espelho de `sanitizeNightmareState` (cliente); nunca recusa o save.
    if ('nightmares' in state) state.nightmares = sanitizeNightmares(state.nightmares);
    // Valor feito no check (SPEC-v5 §3b): só a forma de `habitRhythms[id].valores`; nunca recusa o save.
    if ('habitRhythms' in state) state.habitRhythms = clampHabitValores(state.habitRhythms, Date.now());
    // Dia atípico (SPEC-v5 §4.4): só a forma e os limites (2/semana, 1 `poupou`/mês), derivados da lista; nunca recusa o save.
    if ('diaAtipico' in state) state.diaAtipico = clampDiaAtipico(state.diaAtipico, Date.now());
    // Tarefas Special (D-101): só a forma. Espelho de `sanitizeCuidado` (cliente); nunca recusa o save. Diamantes não passam por aqui.
    if ('cuidado' in state) { const q = sanitizeCuidado(state.cuidado); if (q) state.cuidado = q; else delete state.cuidado; }
    // "Gerar de novo" (rodada 5): `spriteLibrary.regenUsed` e so ESPELHO de tela do mes ja usado por forma (o autoritativo e o `ent.aiRegen`,
    // `_spriteRegen.js`); aqui so a FORMA: formas validas -> `AAAA-MM`, o resto some. Espelho de `sanitizeRegenUsed` (cliente). Nunca recusa o save.
    const acervoSprites = state.spriteLibrary;
    if (acervoSprites && typeof acervoSprites === 'object' && !Array.isArray(acervoSprites)) {
      const ru = sanitizeRegenUsed(acervoSprites.regenUsed);
      if (ru) acervoSprites.regenUsed = ru; else delete acervoSprites.regenUsed;
    }
    // `prev` e lido ANTES de serializar: a imutabilidade da ficha da jornada compara com o que ja esta gravado.
    const prev = await kvOrThrow(env).getWithMetadata(saveId);
    // Molduras do WIDGET V-Pet (04/11/2026): o SERVIDOR decide a posse (`_widgetFrames.js`). O `widgetFramesOwned` do cliente NUNCA entra: vale o
    // que já estava gravado (moldura legítima de quem já tem não some) mais a do elemento do pet, para quem evoluiu. A comprada vive só em `ent.frames`.
    if ('widgetFramesOwned' in state) {
      let gravado;
      if (typeof prev?.value === 'string' && prev.value.includes('"widgetFramesOwned"')) {
        try { gravado = JSON.parse(prev.value).widgetFramesOwned; } catch { gravado = undefined; }
      }
      state.widgetFramesOwned = enforceWidgetFramesOwned(state, gravado);
    }
    // Chave do Calabouço (§247): dia NOVO só entra se a jornada do foco daquele dia foi concluída no razão do servidor (`fjd:`);
    // o que já estava gravado fica. Fecha a brecha do §239 (a chave nascia só no aparelho).
    if (typeof state.dungeonKeyDay === 'string') {
      let gravado;
      if (typeof prev?.value === 'string' && prev.value.includes('"dungeonKeyDay"')) {
        try { gravado = JSON.parse(prev.value).dungeonKeyDay; } catch { gravado = undefined; }
      }
      if (state.dungeonKeyDay !== gravado) {
        let razao = null;
        try { razao = JSON.parse((await kvOrThrow(env).get(`fjd:${saveId}:${state.dungeonKeyDay}`)) || 'null'); } catch { razao = null; }
        if (!(Number(razao?.done) >= 1)) {
          if (typeof gravado === 'string') state.dungeonKeyDay = gravado; else delete state.dungeonKeyDay;
        }
      }
    }
    // Ficha da jornada (Combate v3 / PR15c): a FORMA e saneada (estagio valido, galhos finitos e com teto, `at` plausivel,
    // `familia` na lista fechada, `plano` recalculado dos galhos) e um estagio JA gravado no servidor nao e sobrescrito.
    // So parseia o gravado quando o campo existe nele (save de 5 MB nao e relido a toa). NUNCA recusa o save: o que nao
    // tem forma vira ausente e o resto do estado segue. Sem o campo no que chegou, nada muda (reset/renascimento o apagam).
    if ('fichaJornada' in state) {
      let guardado;
      if (typeof prev?.value === 'string' && prev.value.includes('"fichaJornada"')) {
        try { guardado = JSON.parse(prev.value).fichaJornada; } catch { guardado = undefined; }
      }
      const { ficha, mexeu } = enforceImmutableFicha(state.fichaJornada, guardado);
      if (mexeu.length) console.warn('save: estagio da fichaJornada ja gravado, mantido o do servidor', { saveIdPrefix: saveId.slice(0, 8), estagios: mexeu });
      if (ficha) state.fichaJornada = ficha; else delete state.fichaJornada;
    }
    // §232: sorte e estágio já gravados não mudam. Sem o campo no que chegou, nada muda (reset/renascimento o apagam).
    if ('elementoJornada' in state) {
      let guardado;
      if (typeof prev?.value === 'string' && prev.value.includes('"elementoJornada"')) {
        try { guardado = JSON.parse(prev.value).elementoJornada; } catch { guardado = undefined; }
      }
      const el = enforceImmutableElementoJornada(state.elementoJornada, guardado);
      if (el) state.elementoJornada = el; else delete state.elementoJornada;
    }
    // Pagamento da Hexsmith (REGISTRO §216, `_hexsmith.js` › `enforceHexPayment`): HEX novo na posse sem a queda correspondente de
    // poções/fragmentos/Bits em relação ao gravado é REVERTIDO (o resto do save segue). Só parseia o gravado quando há item da posse ausente do texto gravado.
    // Hexsmith (REGISTRO §216): a POSSE de HEX só cresce pela ação `hexForge` (o servidor debita e entrega). Aqui `owned` = o do save
    // GRAVADO, sempre; o `equipped` do cliente vale para item possuído no slot certo (o duelo lê os overrides daqui, `_duel.js`).
    // Só parseia o gravado quando ele tem o campo.
    {
      const gravadoTemHex = typeof prev?.value === 'string' && prev.value.includes('"hexsmith"');
      if (gravadoTemHex || 'hexsmith' in state) {
        let gravado;
        if (gravadoTemHex) { try { gravado = JSON.parse(prev.value); } catch { gravado = undefined; } }
        const veio = 'hexsmith' in state ? state.hexsmith : undefined;
        state.hexsmith = enforceStoredHexOwned(veio, gravado);
        const pedidos = Array.isArray(veio?.owned) ? veio.owned : [];
        const ignorados = pedidos.filter((id) => typeof id === 'string' && !state.hexsmith.owned.includes(id));
        if (ignorados.length) console.warn('save: HEX fora da posse gravada ignorado', { saveIdPrefix: saveId.slice(0, 8), ignorados: ignorados.slice(0, 10) });
      }
    }
    // Marca de Frasco de Alma entregue nunca some (`_flaskShop.js`): reiniciar o save nao reabre frasco, que vale dinheiro.
    if (typeof prev?.value === 'string' && (prev.value.includes('"frasco_') || prev.value.includes('"pontos_bits_'))) {
      try { manterMarcasDeFrasco(JSON.parse(prev.value), state); } catch { /* gravado ilegivel: nada a preservar */ }
    }
    // D-95: o contador de trocas do nome do Soulmon só sobe (zerar no cliente daria a troca grátis de novo).
    if (typeof prev?.value === 'string' && prev.value.includes('"hexPetRenames"')) {
      let g;
      try { g = JSON.parse(prev.value).hexPetRenames; } catch { g = 0; }
      if (typeof g === 'number' && g > (typeof state.hexPetRenames === 'number' ? state.hexPetRenames : 0)) state.hexPetRenames = g;
    }
    // Conjunto Fundador (23/11/2026, `_fundador.js`): dias nunca diminuem, ids de prêmio em UNIÃO com o gravado (cliente antigo pode regravar sem o campo).
    {
      const temGravado = typeof prev?.value === 'string' && prev.value.includes('"fundador');
      if (temGravado || 'fundadorDias' in state || 'fundadorUltimoDia' in state || 'fundadorPremios' in state || 'fundadorAvisados' in state) {
        let gravado;
        if (temGravado) { try { gravado = JSON.parse(prev.value); } catch { gravado = undefined; } }
        enforceFundador(state, gravado);
      }
    }
    // Prêmios do early access (29/11/2026, `_earlyAccess.js`): o servidor conta os dias e concede. Roda DEPOIS das molduras de widget.
    let earlyAccess;
    {
      const temGravado = typeof prev?.value === 'string' && prev.value.includes('"eaDias"');
      let gravado;
      if (temGravado) { try { gravado = JSON.parse(prev.value); } catch { gravado = undefined; } }
      earlyAccess = enforceEarlyAccess(state, gravado, Date.now()).info ?? undefined;
    }
    // Natal (§P3-NATAL, `_natal.js`). Roda DEPOIS do early access (usa os `eaDias` que ele derivou). Falha no contador não derruba o save.
    let natal;
    {
      const temGravado = typeof prev?.value === 'string' && prev.value.includes('"natal');
      let gravado;
      if (temGravado) { try { gravado = JSON.parse(prev.value); } catch { gravado = undefined; } }
      const agora = Date.now();
      let contados = 0;
      if (natalConcede(diaBrasilia(agora)) && !(gravado?.natalPresentes >= 25)) {
        try { contados = await presentesDeNatal(env, saveId); } catch (err) {
          console.warn('save: contador de presentes de Natal indisponivel', { saveIdPrefix: saveId.slice(0, 8), erro: String(err?.message ?? err) });
        }
      }
      let convidados = 0;
      if (natalConcede(diaBrasilia(agora))) {
        await avaliarConvidado(env, saveId, state, agora); // nunca lança; paga o convidado e conta para quem convidou
        if (!(gravado?.natalConvidados >= 3)) {
          try { convidados = await convidadosDeNatal(env, saveId); } catch (err) {
            console.warn('save: contador de convites de Natal indisponivel', { saveIdPrefix: saveId.slice(0, 8), erro: String(err?.message ?? err) });
          }
        }
      }
      const { betaFull } = await verifiedBetaFull(env, request, saveId);
      // Moldura de janeiro (§ALEM-DOS-PORTOES): mesma máquina, janela própria.
      const direitos = { ...await assinaturaNoNatal(env, saveId, gravado, state, agora, betaFull), ...await arcoDeJaneiro(env, saveId, gravado, agora, betaFull) };
      natal = enforceNatal(state, gravado, agora, contados, direitos, convidados).info ?? undefined;
    }
    await ligarAmizadePendente(env, saveId); // D-72: amizade da indicação que ficou pendente no cadastro (nunca lança)
    // Missoes validadas no servidor (12/11/2026, REGISTRO §307, `_missionEvents.js`): semanais journal-days / focus-days / gift-sent e a diaria
    // d-presente so contam o que o servidor confirmou (entrada do Caderno salva, jornada do foco concluida com recibo, presente aceito).
    // O journal e registrado AQUI (as entradas vem neste POST), antes da conferencia; o resto ja foi gravado pelas rotas dos eventos.
    // Monotonico: nunca baixa o ja gravado, nunca sobe alem do razao. Melhor esforco: falha de KV no razao nao recusa o save.
    {
      const temSemanal = isPlainObj(state.weeklyMissions) && (state.weeklyMissions.counts !== undefined || state.weeklyMissions.claimed !== undefined);
      const temDiaria = isPlainObj(state.dailyMissions);
      if (Array.isArray(state.caderno) && state.caderno.length) {
        try { await recordJournalDays(kvOrThrow(env), saveId, state.caderno); } catch (err) { console.warn('save: razao do journal indisponivel', { saveIdPrefix: saveId.slice(0, 8), erro: String(err?.message ?? err) }); }
      }
      if (temSemanal || temDiaria) {
        let gravado = {};
        if (typeof prev?.value === 'string' && (prev.value.includes('"weeklyMissions"') || prev.value.includes('"dailyMissions"'))) {
          try { gravado = JSON.parse(prev.value) ?? {}; } catch { gravado = {}; }
        }
        try {
          if (temSemanal) state.weeklyMissions = await enforceWeeklyMissions(kvOrThrow(env), saveId, state.weeklyMissions, gravado.weeklyMissions);
          if (temDiaria) state.dailyMissions = await enforceDailyMissions(kvOrThrow(env), saveId, state.dailyMissions, gravado.dailyMissions);
        } catch (err) {
          // Sem o razao nao ha como provar: o que veio de NOVO nessas missoes e descartado (volta ao gravado), o resto do save segue.
          console.warn('save: razao das missoes indisponivel, mantido o gravado', { saveIdPrefix: saveId.slice(0, 8), erro: String(err?.message ?? err) });
          if (temSemanal) { if (gravado.weeklyMissions !== undefined) state.weeklyMissions = gravado.weeklyMissions; else delete state.weeklyMissions; }
          if (temDiaria) { if (gravado.dailyMissions !== undefined) state.dailyMissions = gravado.dailyMissions; else delete state.dailyMissions; }
        }
      }
    }
    // Contadores DIARIOS monotonicos (beta-2 6.1/4.1, `_dayCounters.js`): camadas da masmorra e janelas de check-in do dia do jogador so
    // crescem dentro do dia e o dia so anda para a frente (ate o dia do servidor + 1). Apagar o save local ou voltar o contador nao
    // devolve camada nem janela; omitir o campo mantem o gravado. So parseia o gravado quando algum dos dois campos existe nele.
    let ddAntes; let ddDepois; let recAntes; let recDepois;
    {
      const temGravado = typeof prev?.value === 'string' && (prev.value.includes('"dungeonDaily"') || prev.value.includes('"checkIns"') || prev.value.includes('"arenaReroll"') || prev.value.includes('"arenaLadder"') || prev.value.includes('"arenaSeason"') || prev.value.includes('"essences"') || prev.value.includes('"essenceAway"') || prev.value.includes('"essenceSpent"'));
      if (temGravado || 'dungeonDaily' in state || 'checkIns' in state || 'arenaReroll' in state || 'arenaLadder' in state || 'arenaSeason' in state || 'essences' in state || 'essenceAway' in state || 'essenceSpent' in state) {
        let gravado = {};
        if (temGravado) { try { gravado = JSON.parse(prev.value) ?? {}; } catch { gravado = {}; } }
        const dd = enforceDungeonDaily(state.dungeonDaily, gravado.dungeonDaily);
        ddAntes = gravado.dungeonDaily; ddDepois = dd;
        // Recorde de profundidade (`dungeonDepthRecord`): só LIDO, para ancorar o lastro do Endless Rift (`_dayCounters.js`); o save segue intacto.
        recAntes = gravado.dungeonDepthRecord; recDepois = state.dungeonDepthRecord;
        if (dd) state.dungeonDaily = dd; else delete state.dungeonDaily;
        const ci = enforceCheckIns(state.checkIns, gravado.checkIns);
        if (ci) state.checkIns = ci; else delete state.checkIns;
        const ar = enforceArenaReroll(state.arenaReroll, gravado.arenaReroll);
        if (ar) state.arenaReroll = ar; else delete state.arenaReroll;
        const al = enforceArenaSeason({ ladder: state.arenaLadder, season: state.arenaSeason }, { ladder: gravado.arenaLadder, season: gravado.arenaSeason });
        if (al.ladder > 0) state.arenaLadder = al.ladder; else delete state.arenaLadder;
        if (al.season) state.arenaSeason = al.season; else delete state.arenaSeason;
        // Essências (28/10/2026, REGISTRO §183): por elemento só crescem; o contador da descida automática segue a regra do arenaReroll.
        const es = enforceEssences(state.essences, gravado.essences, state.essenceSpent, gravado.essenceSpent);
        if (es && Object.keys(es).length) state.essences = es; else delete state.essences;
        // Gasto acumulado (Poção de Elemento, 30/10/2026): monotônico; é ele que autoriza o saldo a baixar.
        const esp = enforceEssenceSpent(state.essenceSpent, gravado.essenceSpent);
        if (esp && Object.keys(esp).length) state.essenceSpent = esp; else delete state.essenceSpent;
        const ea = enforceEssenceAway(state.essenceAway, gravado.essenceAway);
        if (ea) state.essenceAway = ea; else delete state.essenceAway;
      }
    }
    // Tickets dos minijogos (09/11/2026, `_funTickets.js`): gasto so desce, lote novo so com posse viva <= 2, teto 5, validade 24 h.
    {
      const temGravado = typeof prev?.value === 'string' && prev.value.includes('"funTickets"');
      if (temGravado || 'funTickets' in state) {
        let gravado = {};
        if (temGravado) { try { gravado = JSON.parse(prev.value) ?? {}; } catch { gravado = {}; } }
        const ft = enforceFunTickets(state.funTickets, gravado.funTickets);
        if (ft) state.funTickets = ft; else delete state.funTickets;
      }
    }
    // Convite de Duelo (REGISTRO §458, `_duelInvites.js`): gasto só desce; aumento só com carimbo novo, teto 7.
    {
      const temGravado = typeof prev?.value === 'string' && prev.value.includes('"duelInvites"');
      if (temGravado || 'duelInvites' in state) {
        let gravado = {};
        if (temGravado) { try { gravado = JSON.parse(prev.value) ?? {}; } catch { gravado = {}; } }
        const di = enforceDuelInvites(state.duelInvites, gravado.duelInvites);
        if (di) state.duelInvites = di; else delete state.duelInvites;
      }
    }
    // Bebê genérico (§P5-BB-DEMORA): escolha gravada não volta atrás (aparelho antigo sem o campo não apaga).
    if (typeof prev?.value === 'string' && prev.value.includes('"bbGenerico":true')) {
      try { if (JSON.parse(prev.value)?.bbGenerico === true) state.bbGenerico = true; } catch { /* gravado ilegível: nada a preservar */ }
    }
    // Cooldown/buff do 🌀 Glitchtama (10/11/2026, `_glitchtama.js`): o instante do último uso só anda para a frente — apagar o save local ou
    // voltar o relógio não devolve o uso semanal. Só parseia o gravado quando ele tem o campo.
    {
      const temGravado = typeof prev?.value === 'string' && prev.value.includes('"glitchtamaUsadoEm"');
      if (temGravado || 'glitchtamaUsadoEm' in state) {
        let gravado = {};
        if (temGravado) { try { gravado = JSON.parse(prev.value) ?? {}; } catch { gravado = {}; } }
        const gu = enforceGlitchtamaUsadoEm(state.glitchtamaUsadoEm, gravado.glitchtamaUsadoEm);
        if (gu !== undefined) state.glitchtamaUsadoEm = gu; else delete state.glitchtamaUsadoEm;
      }
    }
    // 🌟 Golden Glitchtama (Membership, 13/11/2026): mesmo espelho monotônico do 🌀 (`enforceGlitchtamaUsadoEm` é genérico: só anda para a
    // frente, futuro > 1 dia do relógio do servidor é recusado). Janela de 30 dias, buff de +5% — ver `src/utils/goldenGlitchtama.ts`.
    {
      const temGravado = typeof prev?.value === 'string' && prev.value.includes('"goldenGlitchtamaUsadoEm"');
      if (temGravado || 'goldenGlitchtamaUsadoEm' in state) {
        let gravado = {};
        if (temGravado) { try { gravado = JSON.parse(prev.value) ?? {}; } catch { gravado = {}; } }
        const gg = enforceGlitchtamaUsadoEm(state.goldenGlitchtamaUsadoEm, gravado.goldenGlitchtamaUsadoEm);
        if (gg !== undefined) state.goldenGlitchtamaUsadoEm = gg; else delete state.goldenGlitchtamaUsadoEm;
      }
    }
    let goldenUsoPendente = 0;
    // 🌟 Golden Glitchtama: origens = compensação do bebê genérico (`ent.bbDourado`) e pacote mensal da assinatura
    // (`ent.memberPack.n`). Estoque no save <= concedidos - usados; cada uso (o instante, monotônico acima, andando para a
    // frente) é contado no servidor, em `ent.goldenUsed`. Entitlement ilegível não deixa a contagem subir.
    {
      const usadoEm = Number(state.goldenGlitchtamaUsadoEm) || 0;
      if (Number(state.foodInventory?.['🌟']) > 0 || usadoEm > 0) {
        let teto = 0;
        try {
          const ent = await readEntitlement(env, saveId);
          // O uso novo entra no teto já aqui, mas só é CONTADO depois que o save for gravado (um 409/429 não gasta o item).
          const novo = usadoEm > (Number(ent.goldenUsed?.at) || 0);
          if (novo) goldenUsoPendente = usadoEm;
          teto = Math.max(0, goldenConcedidos(ent) - (Number(ent.goldenUsed?.n) || 0) - (novo ? 1 : 0));
        } catch (err) {
          console.error('save: entitlement ilegível para o Golden', err?.message);
          let gravado = {};
          if (typeof prev?.value === 'string') { try { gravado = JSON.parse(prev.value) ?? {}; } catch { gravado = {}; } }
          teto = Number(gravado.foodInventory?.['🌟']) || 0;
        }
        if (Number(state.foodInventory?.['🌟']) > 0) {
          const n = Math.min(teto, 12, Math.floor(Number(state.foodInventory['🌟'])));
          if (n > 0) state.foodInventory['🌟'] = n; else delete state.foodInventory['🌟'];
        }
      }
    }
    // JSON aninhado fundo cabe no teto de bytes mas estoura a pilha em `JSON.stringify` (RangeError → exceção solta/500): recusa 400.
    let serialized;
    try { serialized = JSON.stringify(state); } catch {
      console.warn('save: POST recusado, state não serializa (aninhamento profundo demais)', { saveIdPrefix: saveId.slice(0, 8) });
      return Response.json({ error: 'Missing or invalid state' }, { status: 400, headers: CORS });
    }
    // BYTES, nao caracteres (PR13): UTF-8 chega a 3 bytes por caractere. So mede de verdade quando o pior caso poderia estourar.
    const bytes = serialized.length * 3 > MAX_STATE_BYTES ? new TextEncoder().encode(serialized).length : serialized.length;
    if (bytes > MAX_STATE_BYTES) {
      console.warn('save: POST recusado, state acima do teto', { saveIdPrefix: saveId.slice(0, 8), bytes });
      return Response.json({ error: 'State too large' }, { status: 413, headers: CORS });
    }
    // `f` = a data da 1ª gravação deste save, em ms (teto S1 do duelo, `_duel.js` › `maxLevelFor`). É o ÚNICO
    // relógio que o cliente não toca: o servidor a escreve e a preserva em toda gravação seguinte. Save sem `f`
    // (gravado antes desta regra) recebe `f = agora` aqui. NADA vai para o state: a contagem de campos não muda.
    // CONTA NOVA (1ª gravação deste saveId): limite de contas novas por
    // ip-hash/dia (`_ipHash.js`; sem `IP_HASH_SALT` não vale e nada é gravado).
    if (prev?.value == null) {
      const porIp = await takeIpQuota(env, request, 'newAccount');
      if (!porIp.ok) {
        console.warn('save: conta nova recusada pelo limite por ip-hash');
        return Response.json({ error: porIp.reason }, { status: 429, headers: CORS });
      }
    }
    // Concorrência (ADR-004): `baseRevision` do cliente contra a revisão gravada. O KV NÃO tem compare-and-set: dois POST
    // dentro da janela get→put (e da consistência eventual ~60 s entre PoPs, ADR-005) ainda podem ler a mesma revisão
    // e ambos gravar — intervalo residual declarado. Isto fecha a janela de HORAS (aparelho velho sobrescrevendo), não a de segundos.
    const cur = revisionOf(prev?.metadata);
    const base = body?.baseRevision;
    const temBase = Number.isInteger(base) && base >= 0;
    const h = await sha256Hex(serialized);
    if (!temBase) {
      console.info('save: escrita sem baseRevision', { saveIdPrefix: saveId.slice(0, 8) });
    } else if (base !== cur) {
      if (typeof prev?.metadata?.h === 'string' && prev.metadata.h === h) {
        return Response.json({ ok: true, revision: cur, duplicate: true, ...(earlyAccess ? { earlyAccess } : {}), ...(natal ? { natal } : {}) }, { headers: CORS });
      }
      console.warn('save: 409 conflito de revisão', { saveIdPrefix: saveId.slice(0, 8), base, cur });
      return Response.json({ error: 'conflict', revision: cur }, { status: 409, headers: CORS });
    }
    // D-35 (dono, 09/12): clamp do crédito. DEPOIS de `h`: o hash é o do pedido, senão o reenvio idempotente viraria 409.
    // Isentos: restore de backup (aqui) e gravado sem `evolutionPoints` (`aplicarTeto`).
    if (typeof prev?.value === 'string' && intencaoDeRegressao(url) !== 'restore') {
      try {
        const gravado = JSON.parse(prev.value);
        const d = deltaCredito(gravado, state);
        if (aplicarTeto(gravado, state)) {
          serialized = JSON.stringify(state);
          console.warn('save: crédito cortado no teto (D-35)', { saveIdPrefix: saveId.slice(0, 8), evolucao: d.evolucao, comida: d.comida });
        }
      } catch { /* gravado ilegível: sem base, não corta */ }
    }
    // GUARDA DE REGRESSAO (incidente 17/11/2026, `_saveGuard.js`): save COM progresso nao e trocado por um SEM progresso (ou com
    // totalXP < 50% do gravado) sem gesto explicito (`?allowRegression=restore|rebirth|reset`). Antes de qualquer regressao o raw
    // anterior vai para `savebak:`. Sem gravado parseavel = sem guarda (conta nova / save ilegivel).
    if (typeof prev?.value === 'string') {
      let gravadoParaGuarda;
      try { gravadoParaGuarda = JSON.parse(prev.value); } catch { gravadoParaGuarda = undefined; }
      const regressao = detectarRegressao(gravadoParaGuarda, state);
      if (regressao) {
        const intencao = intencaoDeRegressao(url);
        await guardarBackupAntesDeRegressao(kvOrThrow(env), saveId, prev.value);
        if (!intencao) {
          console.warn('save: 409 regressao recusada', { saveIdPrefix: saveId.slice(0, 8), motivo: regressao.motivo });
          return Response.json({ error: 'regression', revision: cur }, { status: 409, headers: CORS });
        }
        console.warn('save: regressao PERMITIDA por intencao explicita', { saveIdPrefix: saveId.slice(0, 8), motivo: regressao.motivo, intencao });
      }
    }
    // Reset geral: aparelho que não adotou o reset (sem a flag) não grava por cima, mesmo sem `baseRevision`.
    if (typeof prev?.value === 'string' && prev.value.includes('"reset_geral_') && !temResetGeral(state)
      && !((firstSeenMeta(prev.metadata).f ?? 0) >= RESET_GERAL_CORTE_MS)) {
      return Response.json({ error: 'conflict', revision: cur }, { status: 409, headers: CORS });
    }
    const f = firstSeenMeta(prev?.metadata).f ?? Date.now();
    // Orçamento de Bits (REGISTRO §387, `_bitsOrcamento.js`), MODO 'cortar' (S-01): mede, registra e o POST grava o saldo cortado (`corte`). Engolir a falha é o correto: é instrumentação, e um erro dela (KV, `ent:` ilegível) não pode custar o save do
    // jogador. Sem medida, o metadata sai sem `g`/`ob`/`ot` e a conta recomeça cheia na próxima gravação.
    let orcamento = null;
    try {
      orcamento = await medirOrcamentoDeBits({
        env, saveId, prev, gamePoints: state.gamePoints, agora: Date.now(), playerDayTz: state.playerDayTz,
        ehAdmin: async () => (await verifiedAdmin(env, request, saveId)).admin,
      });
    } catch (err) {
      console.warn('save: orçamento de Bits não medido, save segue', { saveIdPrefix: saveId.slice(0, 8), erro: String(err?.message ?? err) });
    }
    if (orcamento?.corte != null) {
      // S-01 (modo 'cortar'): o saldo que passou da folga do orçamento não é gravado. Depois de `h` (o hash é o do pedido).
      state.gamePoints = orcamento.corte;
      serialized = JSON.stringify(state);
    }
    await kvOrThrow(env).put(saveId, serialized, {
      expirationTtl: SAVE_TTL_SECONDS,
      metadata: { t: Date.now(), f, r: cur + 1, h, ...(orcamento?.meta ?? {}) },
    });
    if (goldenUsoPendente) {
      // Falha aqui não derruba o save já gravado: o uso é contado no próximo (o instante continua à frente).
      await comTravaDoEnt(env, saveId, async () => {
        const atual = await readEntitlement(env, saveId);
        if (goldenUsoPendente > (Number(atual.goldenUsed?.at) || 0)) {
          atual.goldenUsed = { n: (Number(atual.goldenUsed?.n) || 0) + 1, at: goldenUsoPendente };
          await writeEntitlement(env, saveId, atual);
        }
      }).catch(err => console.warn('save: uso do Golden não registrado, save segue', { saveIdPrefix: saveId.slice(0, 8), erro: String(err?.message ?? err) }));
    }
    if (orcamento?.observacao) {
      console.warn('save: crescimento de Bits acima do orçamento (cortado)', { saveIdPrefix: saveId.slice(0, 8), excedente: orcamento.observacao.excedente });
      // Mesmo motivo do `try` acima: o save já está gravado, e o registro é só para a decisão de 28/11/2026.
      await registrarObservacao(env, saveId, orcamento.observacao).catch((err) => {
        console.warn('save: registro do orçamento de Bits falhou, save segue', { saveIdPrefix: saveId.slice(0, 8), erro: String(err?.message ?? err) });
      });
    }
    // Camadas do Endless Rift no MES (so cresce; lastro do score aceito em /api/rankings). Falha aqui nunca derruba o save.
    await bumpRiftLayers(kvOrThrow(env), saveId, ddAntes, ddDepois, Date.now(), { recordAntes: recAntes, recordDepois: recDepois }).catch(() => {});
    // §213 emenda: desgarrado recupera com 2 dias completos seguidos, recalculados AQUI a partir do save gravado.
    await recoverStrayFromSave(env, saveId, state);
    return Response.json({ ok: true, revision: cur + 1, ...(earlyAccess ? { earlyAccess } : {}), ...(natal ? { natal } : {}) }, { headers: CORS });
  }

  return Response.json({ error: 'Method not allowed' }, { status: 405, headers: CORS });
}

// `ent:` ilegível vira 503 com log (`_entitlements.js` › `EntitlementIlegivelError`), nunca 500 genérico.
export const onRequest = comEntitlementLegivel(onRequestBruto, CORS);
