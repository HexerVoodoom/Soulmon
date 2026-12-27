import { kv, kvOrThrow } from './_kv.js';
import { BETA_MEMBER_UNTIL } from './_betaFull.js';
import { readTombstone } from './_accountTombstone.js';
import { MEMBER_SKUS, SUB_PLANS, SUB_ENTITLED_STATES, sha256Hex } from './_billing.js';
// Entitlements — FONTE DA VERDADE de tudo que envolve dinheiro real.
//
// Regra de ouro: o cliente NUNCA dita tier nem saldo de créditos. O save do
// jogo (functions/api/save.js) é gravado pelo próprio cliente e portanto é
// dado NÃO CONFIÁVEL — qualquer pessoa consegue editar o localStorage ou
// fazer um POST direto no /api/save. Por isso `accountTier` e `credits` vivem
// num registro separado (`ent:<saveId>`) que só este módulo escreve, a partir
// de eventos verificados no servidor (compra validada na Play, anúncio dentro
// do cap diário).
//
// O KV do Cloudflare não tem transação: dois ler-modificar-gravar simultâneos
// da mesma conta perdiam uma escrita (dois débitos viravam um; Créditos de
// compra sumiam sob uma auditoria). Com o D1 ligado (`env.DB`, produção), TODO
// escritor de `ent:<saveId>` passa por `comTravaDoEnt` (§381): uma linha
// `entlock:<saveId>` em `order_claims` serializa a conta. Sem D1 (dev/teste
// local) a janela de corrida continua, e o fim dela de verdade seria Durable
// Objects (que serializam por chave).

export const ENT_PREFIX = 'ent:';
/** Comprovante de compra → conta Soulmon que o resgatou (ver claimOrder). */
export const ORDER_PREFIX = 'ord:';
export const VALID_ID = /^[a-zA-Z0-9_-]{8,64}$/;

/**
 * RETENÇÃO de `ent:` e `ord:` — **5 anos**, decisão do dono (item 3.1 do
 * `GUIA-DO-DONO.md`). Até aqui os dois eram gravados sem TTL nenhum, ou seja:
 * para sempre.
 *
 * O raciocínio dele, registrado aqui porque número de política sem o porquê
 * vira número mágico na primeira refatoração: cinco anos cobrem o prazo do CDC
 * para reclamação de vício/fato do produto e o prazo fiscal usual de guarda —
 * e depois disso o dado some sozinho. É o MENOR prazo que ainda protege numa
 * disputa de compra, e fecha a ponta solta de guardar indefinidamente um
 * identificador derivado de e-mail.
 *
 * ## O prazo é RENOVADO a cada escrita, e isso é a metade que importa
 *
 * A pergunta que este TTL responde é **"essa conta ainda existe?"**, não
 * "quando ela nasceu?". Mesmo precedente já decidido no cloud save
 * (`save.js`), onde até uma escrita recusada renova: o que mantém o registro
 * vivo é o SINAL DE VIDA, não o sucesso da operação.
 *
 * Isso não é detalhe de implementação — é o que impede o TTL de estragar duas
 * coisas que dependem de `ent:` durar:
 *
 *  1. **O tier pago.** Um prazo fixo contado do nascimento tiraria o `paid` de
 *     quem comprou e continua jogando, cinco anos depois, sem nada ter
 *     acontecido. Isso não seria retenção de dados: seria tomar de volta o que
 *     a pessoa pagou.
 *  2. **O teto VITALÍCIO de IA** (`aiLifetime`/`aiForms`, ver `_aiGuard.js`,
 *     que afirma em texto que "teto vitalício que expira não é vitalício").
 *     Com renovação, o teto NÃO reseta para ninguém que jogue: toda geração de
 *     sprite é uma escrita neste registro, e toda leitura de saldo de uma conta
 *     com compra escreve a conferência de reembolso (`auditRefunds`, no máximo
 *     1×/dia). O registro só morre depois de **5 anos de silêncio absoluto** —
 *     e aí ele morre INTEIRO, não só o contador.
 *
 * O que sobra de reset é, então: quem some por cinco anos e volta chega como
 * conta nova, com 26 gerações de novo (R$ 2,63 de custo). É consequência
 * QUERIDA, não efeito colateral — quem apagou o rastro tem que poder recomeçar,
 * e o direito pago volta pelo caminho que já existe (restaurar compra, que
 * reverifica o recibo NA LOJA).
 *
 * O caminho **D1** de `claimOrder` (`order_claims`) obedece à MESMA decisão, por
 * outro mecanismo: banco não expira linha sozinho, então a linha carrega o
 * próprio vencimento na coluna `expires_at` (derivada desta constante) e quem
 * passa por lá apaga o que venceu. Renova do mesmo jeito. Ver `claimOrderAtomic`
 * e `migrations/0002_order_claims_expires_at.sql`.
 */
export const RETENTION_TTL_SECONDS = 5 * 365 * 24 * 60 * 60;

/**
 * Portão de TIER para as rotas que gastam COGS de IA (hoje só a geração de
 * sprite, a mais cara do app).
 *
 * `docs/PLANO-PRODUTO.md` sempre afirmou que o custo de IA está "travado atrás
 * de `accountTier:'paid'`, então só quem paga gera" — mas o servidor nunca
 * implementou isso: `generate-sprite` passava só pelo `_aiGuard`, que mede
 * VOLUME, não DIREITO. Qualquer um gerava sprite pago, e o denominador da tese
 * ("custo de IA por usuário pago ≤ R$ 8") media uma população que não era a
 * pagante.
 *
 * Aqui não se inventa mecanismo novo: o tier é lido de `ent:<saveId>`, o mesmo
 * registro que só `applyVerifiedPurchase` escreve. O cliente segue sem voto.
 *
 * **FAIL-CLOSED, e isso é a regra.** Tier indeterminável (KV não ligado, leitura
 * que explode, saveId inválido) RECUSA. O fail-open do `_auth.js`
 * (`if (!projectId) return { ok: true }`) é exatamente o defeito que a auditoria
 * encontrou: uma variável desligada virou porta aberta. Numa rota que queima
 * dinheiro real, a dúvida custa a fatura — então a dúvida nega.
 *
 * @returns {Promise<{ ok: true, tier: 'paid' } | { ok: false, status: number, reason: string }>}
 */
export async function requirePaidTier(env, saveId) {
  if (!saveId || !VALID_ID.test(saveId)) {
    return { ok: false, status: 400, reason: 'missing-save-id' };
  }
  if (!kv(env)) {
    return { ok: false, status: 503, reason: 'tier-unavailable' };
  }
  let ent;
  try {
    ent = await readEntitlement(env, saveId);
  } catch {
    // Não deu para saber o tier → não gasta. Ver o parágrafo FAIL-CLOSED acima.
    return { ok: false, status: 503, reason: 'tier-unavailable' };
  }
  if (ent?.tier !== 'paid') {
    return { ok: false, status: 402, reason: 'paid-tier-required' };
  }
  return { ok: true, tier: 'paid' };
}

/** Recompensa por anúncio assistido e teto diário — espelham utils/monetization.ts. */
export const AD_REWARD_CREDITS = 5;
export const AD_DAILY_CAP = 3;

const today = () => new Date().toISOString().slice(0, 10);

/** Registro zerado — conta nova começa em demo, sem créditos. */
function emptyEntitlement() {
  return {
    tier: 'demo',
    credits: 0,
    /** orderIds já creditados — impede reprocessar a mesma compra (replay). */
    consumedOrders: [],
    /**
     * O que cada compra concedeu, para poder ser DESFEITO num reembolso.
     * `consumedOrders` guarda só o id: sem estes detalhes o servidor sabe que
     * a compra existiu, mas não quanto devolver. Ver auditRefunds.
     * `{ orderId, provider, productId, purchaseToken, grantTier, grantCredits, voided? }`
     */
    orderDetails: [],
    /** Epoch ms da última conferência de reembolso (0 = nunca). */
    auditedAt: 0,
    /**
     * Consumo VITALÍCIO de IA cara, por bucket (`{ sprite: 7 }`). Mora aqui, e
     * não numa chave `ai:*` com TTL, porque teto vitalício que expira não é
     * teto vitalício — é um teto diário com nome comprido. Ver `_aiGuard.js`.
     */
    aiLifetime: {},
    /**
     * Consumo VITALÍCIO por FORMA da árvore (`{ 'mega-power': 3 }`). Mesma casa
     * e mesmo motivo do `aiLifetime`: teto por forma que se perde no reset do
     * dia é teto nenhum. Dicionário fechado nas 11 formas que existem — o
     * `_aiGuard` valida o id antes de escrever (`VALID_FORM_ID`), senão o
     * cliente inflaria este registro com uma chave por requisição.
     */
    aiForms: {},
    /**
     * ASSINATURA (D10 + Membership). `{ rootHash, tokenHash, product, plan, since, startedAt, until, state, test, updatedAt }`
     * ou `null`: a cadeia que vale (`bestSub`). Todas as cadeias da conta ficam em `subs` (só existe depois da 1ª escrita). `until` (epoch ms) é o `expiryTime` que a GOOGLE devolveu — só
     * `applySubscriptionState` escreve, e só a partir de uma consulta à Google.
     * NUNCA é lido por regra de jogo: abre a vitrine da assinatura e mais nada
     * (guard: src/security/subscriptionBoundary.contract.test.ts). Fica FORA de
     * `orderDetails` de propósito: o reembolso do vitalício (auditRefunds) não
     * pode tocar nela, e ela não concede tier nem Créditos.
     */
    sub: null,
    /**
     * MOLDURAS DO WIDGET V-PET compradas (ids de elemento base). Só `applyVerifiedPurchase` escreve (a partir de uma compra
     * verificada na Play); `auditRefunds` tira a do pedido reembolsado. COSMÉTICO: nada de regra de jogo lê isto.
     */
    frames: [],
    adDate: today(),
    adCount: 0,
    updatedAt: Date.now(),
  };
}

/**
 * Registro `ent:` existe mas não é legível (decisão do dono, 31/10/2026). Antes, `readEntitlement` devolvia um registro
 * VAZIO nesse caso, e a próxima gravação sobrescrevia a conta: tier pago, Créditos e `consumedOrders` sumiam sem aviso.
 * Agora a leitura FALHA com este erro tipado — quem chamou não chega a gravar nada — e a rota responde 503
 * (`respostaEntitlementIlegivel` / `comEntitlementLegivel`). O registro corrompido fica intacto para o dono examinar.
 */
export class EntitlementIlegivelError extends Error {
  constructor(saveId) {
    super('entitlement-unreadable');
    this.name = 'EntitlementIlegivelError';
    this.status = 503;
    this.code = 'entitlement-unavailable';
    this.saveIdPrefix = String(saveId).slice(0, 8);
  }
}

/** A Response 503 do erro acima, ou `null` se `err` for outra coisa (aí quem chamou relança). */
export function respostaEntitlementIlegivel(err, headers) {
  if (err instanceof EntitlementOcupadoError) return Response.json({ ok: false, reason: err.code }, { status: err.status, headers });
  if (!(err instanceof EntitlementIlegivelError)) return null;
  return Response.json({ error: err.code }, { status: err.status, headers });
}

/** Envolve um handler de rota: `EntitlementIlegivelError` vira 503 e `EntitlementOcupadoError` vira `409 busy`, com os cabeçalhos da rota; o resto segue o caminho de sempre. */
export function comEntitlementLegivel(handler, headers) {
  return async (context) => {
    try {
      return await handler(context);
    } catch (err) {
      const r = respostaEntitlementIlegivel(err, headers);
      if (r) return r;
      throw err;
    }
  };
}

export async function readEntitlement(env, saveId) {
  const raw = await kvOrThrow(env).get(ENT_PREFIX + saveId);
  if (!raw) return emptyEntitlement();
  let parsed;
  try { parsed = JSON.parse(raw); } catch { parsed = undefined; }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    // O log sai AQUI, uma vez, para valer também para quem captura o erro e recusa por conta própria (`requirePaidTier`, `_aiGuard`).
    console.error(JSON.stringify({ event: 'entitlement.unreadable', saveIdPrefix: String(saveId).slice(0, 8), bytes: raw.length }));
    throw new EntitlementIlegivelError(saveId);
  }
  return { ...emptyEntitlement(), ...parsed };
}

export async function writeEntitlement(env, saveId, ent) {
  ent.updatedAt = Date.now();
  // O TTL vai em TODA escrita, e não só na primeira: é assim que ele renova.
  // Ver RETENTION_TTL_SECONDS — sem a renovação, o teto vitalício de IA e o
  // tier pago passariam a expirar em 5 anos para quem nunca parou de jogar.
  await kvOrThrow(env).put(
    ENT_PREFIX + saveId,
    JSON.stringify(ent),
    { expirationTtl: RETENTION_TTL_SECONDS },
  );
  return ent;
}

/**
 * TRAVA ÚNICA DO ENTITLEMENT (§381; generaliza a `bitslock:` de §373/§378). Uma linha `entlock:<saveId>` em `order_claims`
 * (PRIMARY KEY, sem schema novo, o mesmo truque do `grant:`): quem ganha o INSERT é o único que lê-modifica-grava `ent:<saveId>`
 * até soltar. A trava vence sozinha em `ENT_LOCK_TTL_MS` (worker que morreu no meio não prende a conta) e só é solta por quem a pegou
 * (`claimed_at`/`expires_at` identificam a posse, §378).
 *
 * Sem `env.DB` (dev/teste local) não há trava: o comportamento é o de antes de §381, com a janela de corrida do KV.
 * O KV continua eventualmente consistente ENTRE colos; a trava fecha a corrida do mesmo ponto de presença, que é onde a mesma conta
 * pede em paralelo (dois toques, retry, abas).
 */
export const ENT_LOCK_PREFIX = 'entlock:';
export const ENT_LOCK_TTL_MS = 30_000;
/** Espera padrão por uma trava ocupada: cobre o ler-gravar de outro escritor (dezenas de ms) sem o jogador perceber. */
export const ENT_LOCK_ESPERA_MS = 2_000;
/** Compra verificada, reembolso, prêmio e exclusão não recusam por `busy`: esperam mais que o TTL, então até a trava de um worker morto vence antes. */
export const ENT_LOCK_ESPERA_LONGA_MS = ENT_LOCK_TTL_MS + 5_000;

/** A trava não veio dentro da espera. Rota envolvida por `comEntitlementLegivel` responde `409 { ok:false, reason:'busy' }`. */
export class EntitlementOcupadoError extends Error {
  constructor(saveId) {
    super('entitlement-busy');
    this.name = 'EntitlementOcupadoError';
    this.status = 409;
    this.code = 'busy';
    this.saveIdPrefix = String(saveId).slice(0, 8);
  }
}

async function tentarTravaDoEnt(env, saveId, nowMs) {
  const row = ENT_LOCK_PREFIX + saveId;
  // Trava vencida sai ANTES da disputa, como em `claimOrderAtomic`.
  await env.DB.prepare('DELETE FROM order_claims WHERE order_id = ? AND expires_at IS NOT NULL AND expires_at <= ?').bind(row, nowMs).run();
  try {
    await env.DB.prepare('INSERT INTO order_claims (order_id, save_id, claimed_at, expires_at) VALUES (?, ?, ?, ?)')
      .bind(row, saveId, nowMs, nowMs + ENT_LOCK_TTL_MS).run();
  } catch (err) {
    if (!ehViolacaoDeChave(err)) throw err;
    return null;
  }
  return async () => {
    try {
      await env.DB.prepare('DELETE FROM order_claims WHERE order_id = ? AND claimed_at = ? AND expires_at = ?')
        .bind(row, nowMs, nowMs + ENT_LOCK_TTL_MS).run();
    } catch (err) {
      console.warn(JSON.stringify({ event: 'entitlement.lock.release-failed', saveIdPrefix: String(saveId).slice(0, 8), error: err?.message ?? String(err) }));
    }
  };
}

/**
 * Pega a trava da conta, tentando de novo com recuo exponencial (e jitter) até `esperaMs`.
 * `nowMs`: relógio da primeira tentativa (testes simulam o vencimento por ele); as seguintes somam o tempo real decorrido.
 * @returns {Promise<{ ok: boolean, release: () => Promise<void> }>}
 */
export async function tomarTravaDoEnt(env, saveId, { nowMs = Date.now(), esperaMs = 0 } = {}) {
  if (!env?.DB) return { ok: true, release: async () => {} };
  const inicio = Date.now();
  let pausa = 25;
  for (;;) {
    const decorrido = Date.now() - inicio;
    const release = await tentarTravaDoEnt(env, saveId, nowMs + decorrido);
    if (release) return { ok: true, release };
    if (decorrido >= esperaMs) return { ok: false, release: async () => {} };
    const resta = esperaMs - decorrido;
    await new Promise(r => setTimeout(r, Math.min(resta, pausa / 2 + Math.random() * pausa)));
    pausa = Math.min(pausa * 2, 500);
  }
}

/**
 * Roda `fn` (o ler-modificar-gravar inteiro de `ent:<saveId>`) com a trava da conta; solta no `finally`.
 * Trava que não vem dentro de `esperaMs` lança `EntitlementOcupadoError`. NÃO é reentrante: `fn` não pode chamar outro escritor travado.
 */
export async function comTravaDoEnt(env, saveId, fn, { esperaMs = ENT_LOCK_ESPERA_MS } = {}) {
  const trava = await tomarTravaDoEnt(env, saveId, { esperaMs });
  if (!trava.ok) throw new EntitlementOcupadoError(saveId);
  try {
    return await fn();
  } finally {
    await trava.release();
  }
}

/**
 * De onde veio o tier pago em vigor: o `provider` da compra mais recente que
 * concedeu `paid` e não foi desfeita (`play`/`steam`/`courtesy`). `null` para
 * conta sem tier pago. Existe porque a cortesia (`grantCourtesy`) precisa ser
 * DISTINGUÍVEL de uma compra de verdade — no painel do dono, no `curl` de
 * conferência e na leitura que decide se um "vínculo" medido veio de quem
 * pagou ou de quem ganhou. `orderDetails` inteiro continua não saindo.
 */
/**
 * Marca (epoch ms) de que o RENASCIMENTO já zerou o teto vitalício de sprite
 * desta conta. Existe para o reset ser **uma vez só**, do mesmo jeito que o
 * renascimento é um por save — sem ela, quem descobrisse a rota teria
 * geração de sprite infinita a R$ 0,10 cada (o teto vitalício era 26; desde a release/beta-1 é 15 e o renascimento não zera mais, REGISTRO §34).
 */
export const REBIRTH_SPRITE_RESET_FIELD = 'rebirthSpriteResetAt';

/**
 * **#62** (decisão do dono, 22/09/2026): o renascimento zera
 * `aiLifetime.sprite`.
 *
 * Por quê: o Rebirth dá uma ÁRVORE NOVA (`src/utils/rebirth.ts`) — formas
 * novas, que pedem sprites novos. Com o contador vitalício intacto, quem
 * renasceu com 20 das 26 gerações gastas via a recompensa da escada inteira
 * virar seis imagens. O teto continua existindo; ele só reconhece que a
 * coleção recomeçou.
 *
 * O que NUNCA é zerado aqui:
 *  · `aiForms` — é teto por FORMA (`{ 'mega-power': 3 }`), e as formas de
 *    depois do renascimento são outras; zerá-lo daria 3 gerações extras em
 *    cada forma JÁ gerada, que é exatamente o abuso que o teto por forma
 *    existe para fechar;
 *  · `aiLifetime.chat`/`.suggest` — não têm teto vitalício hoje, e a decisão
 *    do dono fala de sprite;
 *  · nada de dinheiro (`tier`, `credits`, `consumedOrders`).
 *
 * **Idempotente por construção**: `REBIRTH_SPRITE_RESET_FIELD` é gravado junto,
 * e a segunda chamada devolve `{ ent, jaFeito: true }` sem escrever. O
 * renascimento é um por save; o reset também.
 *
 * @returns {Promise<{ ent: any, jaFeito: boolean, anterior: number }>}
 */
export async function resetSpriteLifetimeOnRebirth(env, saveId) {
  return comTravaDoEnt(env, saveId, async () => {
    const ent = await readEntitlement(env, saveId);
    if (Number(ent[REBIRTH_SPRITE_RESET_FIELD] ?? 0) > 0) {
      return { ent, jaFeito: true, anterior: 0 };
    }
    // ⚰️ release/beta-1 (dono, 11/10/2026): "o usuário NÃO pode ficar regerando
    // o Soulmon". O renascimento NÃO zera mais o vitalício: as formas já geradas
    // reusam a arte do cache (`sprite:img:<saveId>:<formId>`) e as que nunca foram
    // geradas ainda podem sair UMA vez cada (dentro do vitalício). A marca segue
    // gravada para a rota continuar idempotente.
    const anterior = Number(ent.aiLifetime?.sprite ?? 0) || 0;
    ent[REBIRTH_SPRITE_RESET_FIELD] = Date.now();
    await writeEntitlement(env, saveId, ent);
    return { ent, jaFeito: false, anterior };
  });
}

export function paidProviderOf(ent) {
  const details = Array.isArray(ent?.orderDetails) ? ent.orderDetails : [];
  // Do mais recente para o mais antigo, pulando o que foi ANULADO. Assim uma
  // Play reembolsada não esconde a cortesia que ainda vale — e, no sentido
  // inverso, uma Play válida vinda DEPOIS da cortesia é ela que aparece: quem
  // pagou de verdade não vê `provider: 'courtesy'` no próprio saldo. Play
  // válida vinda ANTES da cortesia continua reportando `courtesy` (o pedido
  // mais recente não anulado) — para trocar isso seria preciso ranquear
  // provedores, e ninguém pediu essa regra ainda.
  let presente = null;
  for (let i = details.length - 1; i >= 0; i--) {
    const o = details[i];
    if (!o || o.grantTier !== 'paid' || o.voided) continue;
    // O vitalício de presente não esconde a compra de quem pagou: só aparece se for o único pedido pago vivo.
    if (o.provider === GIFT_PROVIDER) { presente = GIFT_PROVIDER; continue; }
    return typeof o.provider === 'string' ? o.provider : null;
  }
  return presente;
}

/** Visão pública (o que o cliente pode saber) do entitlement. */
export function publicView(ent) {
  const sameDay = ent.adDate === today();
  const used = sameDay ? ent.adCount : 0;
  const provider = ent.tier === 'paid' ? paidProviderOf(ent) : null;
  return {
    tier: ent.tier,
    credits: ent.credits,
    adsLeft: Math.max(0, AD_DAILY_CAP - used),
    // Só aparece quando há o que dizer: cliente antigo e os testes que fixam a
    // forma `{ tier, credits, adsLeft }` não veem campo novo em conta demo.
    ...(provider ? { provider } : {}),
    // Só quando a conta já teve assinatura: contas sem ela mantêm o formato de sempre.
    // Só quando há alguma: contas sem moldura mantêm o formato de sempre.
    ...(Array.isArray(ent.frames) && ent.frames.length ? { frames: [...ent.frames] } : {}),
    ...(ent.sub ? subView(ent) : {}),
    ...(isBetaLifetime(ent) ? { subActive: true, memberActive: true, subUntil: BETA_MEMBER_UNTIL } : {}),
  };
}

function subView(ent, now = Date.now()) {
  const s = bestSub(ent, now);
  const member = isMemberActive(ent, now);
  return {
    subActive: member,
    subUntil: Number(s.until) || 0,
    subPlan: SUB_PLANS[s.product],
    subSince: Number(s.since) || 0,
    memberActive: member,
  };
}

/** Todas as cadeias de assinatura da conta (registro antigo só tem `sub`). */
export function subChains(ent) {
  if (Array.isArray(ent?.subs) && ent.subs.length) return ent.subs;
  return ent?.sub ? [ent.sub] : [];
}

/** A cadeia que vale agora: vigente antes de vencida; entre iguais, a que vai mais longe. */
function bestSub(ent, now = Date.now()) {
  const live = (s) => (Number(s.until) > now ? 1 : 0);
  return [...subChains(ent)].sort((a, b) => live(b) - live(a) || (Number(b.until) || 0) - (Number(a.until) || 0))[0] ?? null;
}

/** Vitalício GRAVADO do beta (`garantirVitalicio`): assinante para os bônus (dono, 22/12/2026). Conta excluída não volta a ter. */
export function isBetaLifetime(ent) {
  return !ent?.accountDeletedAt && !!ent?.orderDetails?.some((o) => o?.productId === 'beta-lifetime' && !o.voided);
}

/** MEMBRO: algum plano `soulmon_member_*` vigente. É o que abre a vitrine; `until` vem da Google. Pura. */
export function isMemberActive(ent, now = Date.now()) {
  return isBetaLifetime(ent) || subChains(ent).some(s => MEMBER_SKUS.includes(s.product) && Number(s.until) > now);
}

/** Estados em que a Google VAI cobrar de novo (renovação ligada). CANCELADA com período pago não conta: não renova. */
const SUB_RENOVA = new Set(['SUBSCRIPTION_STATE_ACTIVE', 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD']);

/** Há um plano `soulmon_member_*` vigente que AINDA RENOVA? É o que impede excluir a conta (a exclusão não cancela na Google). Pura. */
export function subscriptionRenews(ent, now = Date.now()) {
  return subChains(ent).some(s => MEMBER_SKUS.includes(s.product) && Number(s.until) > now && SUB_RENOVA.has(s.state));
}

/** Folga entre o fim de um período e o começo do próximo sem quebrar a sequência (`since`). */
export const SUB_STREAK_GAP_MS = 3 * 24 * 60 * 60 * 1000;
const SUB_CHAINS_MAX = 20;

/**
 * Início da sequência contínua (Loyalty). Herda da própria cadeia (sem interrupção observada) e de outra cadeia que ainda
 * emendava nesta.
 * shortcut: só enxerga interrupção que o servidor observou, ou troca de token com buraco; sem RTDN, renovação não vista
 * seguida de troca de plano recomeça a contagem. Rever quando o Loyalty Path for implementado.
 */
function streakStart(prev, others, next, tokenChanged, now) {
  const start = next.startedAt > 0 && next.startedAt <= now ? next.startedAt : now;
  const joins = (s) => SUB_ENTITLED_STATES.has(s.state) && Number(s.until) + SUB_STREAK_GAP_MS >= start;
  const own = !!prev && SUB_ENTITLED_STATES.has(prev.state) && (!tokenChanged || joins(prev));
  const inherited = [own ? prev : null, ...others.filter(joins)].map(s => Number(s?.since)).filter(n => n > 0);
  if (inherited.length) return Math.min(...inherited);
  // Mesma compra que caiu e voltou: recomeça agora, não no `startTime` antigo do token.
  return prev && !tokenChanged ? now : start;
}

const DIAS_DO_PLANO = { '1m': 31, '3m': 93, '6m': 186, '12m': 366 };

/** A cadeia com o período `[fim - plano, fim]` anotado como estornado. Mesmo objeto se já constava. */
function comEstorno(chain, fim, product) {
  const de = fim - (DIAS_DO_PLANO[SUB_PLANS[product]] ?? 31) * 86400000;
  const atuais = chain.estornos ?? [];
  // O mesmo estorno chega por dois avisos (revogação e voided): períodos que terminam juntos (3 dias) contam um.
  if (atuais.some(([, a]) => Math.abs(a - fim) < 3 * 86400000)) return chain;
  return { ...chain, estornos: [...atuais, [de, fim]].slice(-12) };
}

/**
 * Grava o estado da assinatura que a GOOGLE acabou de reportar. Quem chama já
 * consultou `subscriptionsv2` — esta função nunca recebe vigência do cliente.
 *
 * Ignorados (aviso fora de ordem): cadeia desconhecida sem direito quando já há outra; token ANTIGO de uma cadeia que já
 * andou (troca de plano/reassinatura); token novo sem direito (pagamento pendente) sobre um período ainda vigente.
 * Fechar nunca retira o que já foi entregue (posse mora no save, não aqui).
 *
 * @returns {Promise<{ ent: any, changed: boolean }>}
 */
export async function applySubscriptionState(env, saveId, { rootHash, tokenHash, product, startedAt = 0, until, state, entitled, test = false, voided = false }, now = Date.now()) {
  return comTravaDoEnt(env, saveId, async () => {
    const ent = await readEntitlement(env, saveId);
    const chains = subChains(ent);
    const prev = chains.find(s => s.rootHash === rootHash);
    const others = chains.filter(s => s.rootHash !== rootHash);
    const tokenChanged = !!(prev?.tokenHash && tokenHash && prev.tokenHash !== tokenHash);
    if (!prev && !entitled && others.length && !voided) return { ent, changed: false };
    if (tokenChanged) {
      const older = startedAt > 0 && startedAt < prev.startedAt;
      const newerExpired = startedAt > prev.startedAt && state === 'SUBSCRIPTION_STATE_EXPIRED';
      if (older || (!entitled && Number(prev.until) > now && !newerExpired)) {
        // Estorno de um token antigo: anota o período devolvido sem mexer na vigência paga.
        if (!voided) return { ent, changed: false };
        const marcado = comEstorno(prev, Number(until) || now, product);
        if (marcado === prev) return { ent, changed: false };
        ent.subs = [...others, marcado];
        ent.sub = bestSub(ent, now);
        await writeEntitlement(env, saveId, ent);
        return { ent, changed: true };
      }
    }
    let next = {
      rootHash, tokenHash, product, plan: SUB_PLANS[product], startedAt, since: Number(prev?.since) || 0,
      until: Math.max(0, Number(until) || 0), state: String(state ?? ''), test: !!test, updatedAt: now,
      // Períodos estornados desta cadeia (a Play avisa uma vez; aviso posterior não apaga).
      ...(prev?.estornos ? { estornos: prev.estornos } : {}),
    };
    if (voided) next = comEstorno(next, Math.max(Number(prev?.until) || 0, next.until), product);
    if (entitled) next.since = streakStart(prev, others, next, tokenChanged, now);
    if (prev && ['tokenHash', 'product', 'since', 'until', 'state', 'test', 'estornos'].every(k => prev[k] === next[k])) {
      return { ent, changed: false };
    }
    ent.subs = [...others, next].slice(-SUB_CHAINS_MAX);
    ent.sub = bestSub(ent, now);
    await writeEntitlement(env, saveId, ent);
    return { ent, changed: true };
  }, { esperaMs: ENT_LOCK_ESPERA_LONGA_MS });
}

/** Quem reivindicou este comprovante? `null` = ninguém. */
export async function lookupOrderOwner(env, orderId) {
  if (env.DB) {
    const row = await env.DB.prepare('SELECT save_id FROM order_claims WHERE order_id = ?').bind(orderId).first();
    return row?.save_id ?? null;
  }
  return (await kvOrThrow(env).get(ORDER_PREFIX + orderId)) ?? null;
}

/** Retenção da dedupe de mensagens do Pub/Sub: a Google reentrega por até 7 dias. */
export const RTDN_DEDUPE_TTL_SECONDS = 8 * 24 * 60 * 60;
const RTDN_KV_PREFIX = 'rtdn:';

/** Já processamos esta `messageId`? */
export async function rtdnSeen(env, messageId) {
  if (env.DB) {
    const row = await env.DB.prepare('SELECT 1 AS x FROM rtdn_messages WHERE message_id = ? AND expires_at > ?').bind(messageId, Date.now()).first();
    return !!row;
  }
  return !!(await kvOrThrow(env).get(RTDN_KV_PREFIX + messageId));
}

/** Marca a mensagem como processada (chamar só DEPOIS do efeito). Idempotente. */
export async function rtdnMarkSeen(env, messageId, now = Date.now()) {
  if (env.DB) {
    await env.DB.prepare('DELETE FROM rtdn_messages WHERE expires_at <= ?').bind(now).run();
    try {
      await env.DB.prepare('INSERT INTO rtdn_messages (message_id, received_at, expires_at) VALUES (?, ?, ?)')
        .bind(messageId, now, now + RTDN_DEDUPE_TTL_SECONDS * 1000).run();
    } catch (err) {
      if (!ehViolacaoDeChave(err)) throw err;
    }
    return;
  }
  await kvOrThrow(env).put(RTDN_KV_PREFIX + messageId, '1', { expirationTtl: RTDN_DEDUPE_TTL_SECONDS });
}

/**
 * Gasta créditos. Retorna null se não houver saldo — quem chama deve tratar
 * isso como "compra recusada" e NÃO aplicar o efeito no jogo.
 *
 * WP5.3 — IDEMPOTÊNCIA POR `opId`.
 *
 * Créditos são comprados com DINHEIRO REAL, e até aqui a única proteção
 * contra debitar duas vezes era `healInFlightRef`, uma guarda de CLIENTE: dois
 * toques rápidos, um retry de rede ou uma aba duplicada cobravam duas vezes
 * pelo mesmo gesto. Guarda de cliente não protege dinheiro — o cliente é
 * editável e a rede repete sozinha.
 *
 * Agora cada GESTO carrega um `opId`, e o servidor guarda `spend:<saveId>:<opId>`
 * com o resultado. A repetição devolve **o mesmo resultado**, sem debitar de
 * novo — e sem devolver erro, porque para quem chamou duas vezes o correto é
 * "sua compra foi feita", não "falhou".
 *
 * TTL de 24h: a janela de retry de qualquer cliente razoável é de segundos, e
 * guardar para sempre transformaria a chave numa lista infinita de gestos.
 * Sem `opId` (cliente antigo), o comportamento é o de antes — nunca uma recusa
 * por causa de um campo que o app instalado não manda.
 */
const SPEND_TTL_SECONDS = 24 * 60 * 60;
/**
 * §381: os últimos gestos de gasto também ficam no PRÓPRIO `ent` (`spendOps`), gravados na mesma escrita do débito (padrão de
 * `bitsBuyOps`). A chave `spend:` segue gravada e lida (worker da versão anterior só conhece ela).
 * Lança `EntitlementOcupadoError` se a trava da conta não vier na espera padrão (a rota responde `409 busy`; o cliente reenvia o mesmo opId).
 */
const SPEND_OPS_MAX = 20;

export async function spendCredits(env, saveId, amount, opId) {
  if (!Number.isInteger(amount) || amount <= 0) return null;

  const opValido = typeof opId === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(opId);
  const chave = opValido ? `spend:${saveId}:${opId}` : null;
  return comTravaDoEnt(env, saveId, async () => {
    if (chave) {
      const anterior = await kvOrThrow(env).get(chave);
      // Repetição do MESMO gesto: devolve o que já aconteceu. Debitar de novo
      // seria cobrar duas vezes; recusar seria mentir sobre uma compra feita.
      if (anterior) { try { return JSON.parse(anterior); } catch { return null; } }
    }

    const ent = await readEntitlement(env, saveId);
    const ops = Array.isArray(ent.spendOps) ? ent.spendOps.filter(o => typeof o === 'string') : [];
    // O mesmo gesto que já debitou, visto pela lista do próprio `ent` (a chave `spend:` acima é eventual entre colos).
    if (opValido && ops.includes(opId)) return ent;
    if (ent.credits < amount) return null;
    ent.credits -= amount;
    if (opValido) ent.spendOps = [...ops, opId].slice(-SPEND_OPS_MAX);
    await writeEntitlement(env, saveId, ent);
    if (chave) {
      await kvOrThrow(env).put(chave, JSON.stringify(ent), { expirationTtl: SPEND_TTL_SECONDS });
    }
    return ent;
  });
}

/** Credita a recompensa de um anúncio, respeitando o teto diário do servidor. */
export async function grantAdReward(env, saveId) {
  return comTravaDoEnt(env, saveId, async () => {
    const ent = await readEntitlement(env, saveId);
    if (ent.adDate !== today()) {
      ent.adDate = today();
      ent.adCount = 0;
    }
    if (ent.adCount >= AD_DAILY_CAP) return null;
    ent.adCount += 1;
    ent.credits += AD_REWARD_CREDITS;
    await writeEntitlement(env, saveId, ent);
    return ent;
  });
}

/**
 * Amarra um comprovante de compra a UMA conta Soulmon — globalmente.
 *
 * ## Por que `consumedOrders` não basta
 *
 * A lista `consumedOrders` vive DENTRO de cada entitlement. Ela impede
 * processar a mesma compra duas vezes *na mesma conta*, mas não vê nada fora
 * dela: em toda conta nova o mesmo comprovante é "inédito". Isso abre o mesmo
 * furo nas duas lojas:
 *
 *   • Play — o desbloqueio completo é NÃO consumível, então `getPurchases()`
 *     devolve ele para sempre. Bastava sair, entrar com outro e-mail e tocar em
 *     "Restaurar compras" para clonar a conta paga quantas vezes quisesse.
 *   • Steam — o benefício vem da *posse do app*, um estado permanente e
 *     reconsultável. Mesma história.
 *
 * Este registro é a trava que faltava: um comprovante pertence a exatamente uma
 * conta. O primeiro que resgatar fica com ele; reprocessar na MESMA conta
 * continua permitido (é o que faz o "restaurar compras" funcionar de verdade).
 *
 * ## Sobre a atomicidade — leia antes de confiar nisto sozinho
 *
 * O caminho do KV é **best-effort, não uma trava**. Uma versão anterior deste
 * comentário dizia que a corrida "exige tempo de propagação na casa dos
 * milissegundos". Está errado: o Workers KV é eventualmente consistente, com
 * janela de propagação de até ~60 segundos, e o `get()` mantém cache de borda
 * por 60s **inclusive para chave inexistente**. Não é preciso simultaneidade
 * nenhuma — basta as requisições caírem em colos que ainda não viram a
 * escrita. Um recibo vira N contas pagas com um laço de `curl` por N proxies
 * regionais.
 *
 * Por isso a defesa REAL é o vínculo do recibo com a conta na origem
 * (`obfuscatedExternalAccountId` na Play, session ticket na Steam — ver
 * `_billing.js`): lá a própria loja diz de quem é a compra, e recibo alheio
 * não vale em conta nenhuma.
 *
 * Aqui, quando existe um binding **D1** (`env.DB`), a reivindicação passa a ser
 * de verdade atômica: `INSERT` com `order_id` como PRIMARY KEY falha se outra
 * conta chegou primeiro, e o banco resolve a corrida. Sem D1, cai no KV com a
 * limitação acima. O schema é versionado em `migrations/` (ver o README de lá);
 * `docs/BILLING-SETUP.md` explica quando vale a pena ligar.
 *
 * @returns {Promise<{ ok: true } | { ok: false, reason: 'order-in-use' }>}
 */
export async function claimOrder(env, saveId, orderId) {
  if (env.DB) return claimOrderAtomic(env, saveId, orderId);

  const key = ORDER_PREFIX + orderId;
  const owner = await kvOrThrow(env).get(key);
  if (owner && owner !== saveId) return { ok: false, reason: 'order-in-use' };
  // Reivindicação nova OU do MESMO dono: as duas gravam, e a segunda existe só
  // para RENOVAR o prazo. Reprocessar na mesma conta é o "restaurar compras" —
  // um recibo que continua sendo exercido é um recibo vivo, e a pergunta que o
  // TTL faz aqui é essa. Sem a renovação, o vínculo morreria 5 anos depois da
  // COMPRA mesmo com o comprador jogando, e a trava anti-fraude (um recibo, uma
  // conta) cairia junto, de graça, para quem só esperasse.
  //
  // A escrita não muda o dono: `owner === saveId` ou não existe dono. Tentativa
  // alheia recusa ANTES desta linha, e portanto nem renova nem reescreve.
  await kvOrThrow(env).put(key, saveId, { expirationTtl: RETENTION_TTL_SECONDS });
  return { ok: true };
}

/**
 * Reivindicação atômica via D1. O `INSERT` é a própria disputa: só um vencedor
 * é possível, porque `order_id` é PRIMARY KEY. Reprocessar na MESMA conta
 * continua valendo (é o que faz o "restaurar compras" funcionar).
 *
 * ## O prazo aqui é COLUNA, e a limpeza é na leitura
 *
 * `RETENTION_TTL_SECONDS` é um recurso do KV: a chave morre sozinha. Banco não
 * apaga linha sozinho, e por um tempo isso deixou os dois backends com
 * políticas DIFERENTES para o mesmo dado — o `ord:` do KV com prazo de 5 anos,
 * a linha equivalente do D1 para sempre.
 *
 * O desenho que fecha a paridade: a linha carrega o próprio vencimento em
 * `expires_at` (o prazo vira DADO, não convenção guardada em código de job), e
 * quem passa por este caminho apaga a linha que venceu ANTES de decidir a
 * disputa. Sem cron, sem infra nova, e a limpeza custa uma busca por PRIMARY
 * KEY — o mesmo índice que a disputa já usa.
 *
 * A ordem não é acidental: se o DELETE viesse depois do INSERT, uma linha
 * vencida ainda estaria lá na hora de decidir, e o recibo ficaria travado para
 * sempre por um vínculo morto — exatamente o problema que o prazo existe para
 * não ter.
 *
 * ## Reivindicar RENOVA — a metade que importa, igual ao KV
 *
 * Chegar aqui pelo mesmo dono é o "restaurar compras", e recibo em uso é recibo
 * vivo: o UPDATE empurra `expires_at`, e só ele. `claimed_at` continua sendo
 * quando a linha nasceu — renovar é sinal de vida, não novo nascimento. A
 * tentativa ALHEIA recusa antes de qualquer escrita: não muda dono e não renova
 * prazo de vínculo que ninguém exerce.
 *
 * ## Vencido e reivindicado de novo: restauração, não fraude
 *
 * A trava anti-fraude (um recibo, uma conta) vale DENTRO do prazo, e continua
 * inteira: linha viva de outra conta recusa. Depois de 5 anos de silêncio
 * absoluto, porém, NENHUMA conta exerceu aquele recibo — e o caminho do KV já
 * se comporta exatamente assim há tempo (a chave `ord:` expira e some, e o
 * recibo volta a ser reivindicável). Divergir aqui seria criar a segunda
 * política. Além disso, quem reivindica ainda precisa de um recibo que a LOJA
 * valide e vincule à conta na origem (`obfuscatedExternalAccountId` na Play,
 * session ticket na Steam — ver `_billing.js`), que é a defesa REAL: recibo
 * alheio não vale em conta nenhuma, vencido ou não. Quem volta depois do prazo
 * é, na prática, o comprador voltando.
 *
 * ## Linha legada (`expires_at` NULL) não é vítima disto
 *
 * A tabela existiu antes da coluna. Num banco onde o backfill da migração não
 * rodou, `expires_at` é NULL — e NULL é prazo DESCONHECIDO, não prazo vencido.
 * Como apagar é irreversível, o desempate é a favor de manter: a linha continua
 * travando, e ganha prazo na primeira renovação do próprio dono.
 *
 * @returns {Promise<{ ok: true } | { ok: false, reason: 'order-in-use' }>}
 */
/** `UNIQUE constraint failed` / `PRIMARY KEY` — o texto que o SQLite do D1 devolve. */
export function ehViolacaoDeChave(err) {

  const msg = String(err?.message ?? err?.cause?.message ?? err ?? '');
  return /UNIQUE|PRIMARY KEY/i.test(msg);
}

/** @returns {Promise<{ ok: true } | { ok: false, reason: 'order-in-use' }>} */
async function claimOrderAtomic(env, saveId, orderId) {
  const agora = Date.now();
  const vence = agora + RETENTION_TTL_SECONDS * 1000;

  // Limpeza na leitura, ANTES da disputa. `expires_at IS NOT NULL` protege a
  // linha legada; `<=` faz o vencimento valer no instante em que chega.
  await env.DB
    .prepare('DELETE FROM order_claims WHERE order_id = ? AND expires_at IS NOT NULL AND expires_at <= ?')
    .bind(orderId, agora)
    .run();

  try {
    await env.DB
      .prepare('INSERT INTO order_claims (order_id, save_id, claimed_at, expires_at) VALUES (?, ?, ?, ?)')
      .bind(orderId, saveId, agora, vence)
      .run();
    return { ok: true };
  } catch (err) {
    // SÓ a violação de chave cai aqui. Qualquer outro erro (D1 fora do ar no
    // meio, coluna ausente) SOBE — vira 500 honesto e retry, em vez de cair
    // no SELECT, achar `null` e responder `order-in-use` acusando o comprador
    // (QA rodada 2, `04-dados-r2` §5).
    if (!ehViolacaoDeChave(err)) throw err;
    // Violou a PRIMARY KEY: alguém já reivindicou, e a linha não estava vencida
    // (se estivesse, o DELETE acima teria aberto caminho). Quem?
    const row = await env.DB
      .prepare('SELECT save_id FROM order_claims WHERE order_id = ?')
      .bind(orderId)
      .first();
    if (row?.save_id !== saveId) return { ok: false, reason: /** @type {const} */ ('order-in-use') };

    // Mesmo dono: renova o prazo e só ele.
    await env.DB
      .prepare('UPDATE order_claims SET expires_at = ? WHERE order_id = ?')
      .bind(vence, orderId)
      .run();
    return { ok: true };
  }
}

/**
 * Dono SENTINELA de um comprovante cuja conta foi EXCLUÍDA (decisão do dono,
 * 14/10/2026, REGISTRO §49: "excluiu a conta e criou outra, paga de novo").
 * Não é `saveId` válido (`VALID_ID` exige 8+ caracteres e este tem 7), portanto
 * nenhuma conta o iguala: `claimOrder` devolve `order-in-use` para TODAS,
 * inclusive a que volta com o mesmo e-mail. Não carrega dado pessoal — o hash
 * do e-mail some do vínculo; fica só o id do pedido da loja.
 */
export const CLAIM_EXCLUIDA = 'deleted';

/**
 * Na exclusão de conta: o vínculo comprovante -> conta PERMANECE (prazo de 5
 * anos preservado), mas passa a apontar para `CLAIM_EXCLUIDA`. Melhor esforço
 * por pedido; devolve os que falharam para a exclusão reportar.
 * @param {string[]} orderIds
 * @returns {Promise<string[]>} pedidos que não deu para anonimizar
 */
export async function anonimizarClaims(env, orderIds) {
  const falhou = [];
  const anonimizar = async (id) => {
    if (env.DB) {
      await env.DB.prepare('UPDATE order_claims SET save_id = ? WHERE order_id = ?').bind(CLAIM_EXCLUIDA, id).run();
      await env.DB.prepare('UPDATE order_claims SET save_id = ? WHERE order_id = ?').bind(CLAIM_EXCLUIDA, GRANT_PREFIX + id).run();
    } else {
      await kvOrThrow(env).put(ORDER_PREFIX + id, CLAIM_EXCLUIDA, { expirationTtl: RETENTION_TTL_SECONDS });
    }
  };
  for (const orderId of orderIds) {
    try {
      await anonimizar(orderId);
      // Aliases de elos da cadeia (`claimSubscriptionAliases`) também apontam para a conta: anonimiza junto.
      if (orderId.startsWith('play:sub:')) {
        const idx = SUB_ALIAS_IDX + orderId.slice('play:sub:'.length);
        let hashes = [];
        try { hashes = JSON.parse((await kvOrThrow(env).get(idx)) || '[]'); } catch { hashes = []; }
        for (const h of Array.isArray(hashes) ? hashes : []) await anonimizar(`play:sub:${h}`);
        await kvOrThrow(env).delete(idx);
      }
    } catch { falhou.push(orderId); }
  }
  return falhou;
}

/** Índice `subals:<rootHash>` → hashes dos aliases da cadeia (só para a exclusão de conta achá-los). */
const SUB_ALIAS_IDX = 'subals:';
const SUB_ALIAS_MAX = 50;
/** `subroot:<aliasHash>` → hash da RAIZ: um alias nunca vira raiz (a identidade da assinatura não muda). */
const SUB_ROOT_OF = 'subroot:';

/** O hash da raiz de uma assinatura: o próprio, ou a raiz de que ele é apelido. */
export async function canonicalSubHash(env, hash) {
  return (await kvOrThrow(env).get(SUB_ROOT_OF + hash)) || hash;
}

/**
 * Reivindica um ALIAS `play:sub:<hash>` para cada token percorrido da cadeia que não é a raiz: a próxima
 * subida para no primeiro alias reivindicado (ver `resolveSubscriptionRoot`), sem depender de a Google
 * ainda lembrar dos elos antigos. Melhor esforço: alias é otimização, nunca derruba a compra; token
 * já reivindicado por OUTRA conta é ignorado (nunca vira dono dele).
 * @param {string[]} tokens
 */
export async function claimSubscriptionAliases(env, saveId, rootHash, tokens) {
  const novos = [];
  for (const t of Array.isArray(tokens) ? tokens : []) {
    try {
      const h = await sha256Hex(t);
      if (h === rootHash) continue;
      if (!(await claimOrder(env, saveId, `play:sub:${h}`)).ok) continue;
      await kvOrThrow(env).put(SUB_ROOT_OF + h, rootHash, { expirationTtl: RETENTION_TTL_SECONDS });
      novos.push(h);
    } catch { /* alias é só otimização */ }
  }
  if (!novos.length) return;
  try {
    const store = kvOrThrow(env);
    let atuais = [];
    try { atuais = JSON.parse((await store.get(SUB_ALIAS_IDX + rootHash)) || '[]'); } catch { atuais = []; }
    const lista = [...new Set([...(Array.isArray(atuais) ? atuais : []), ...novos])].slice(-SUB_ALIAS_MAX);
    await store.put(SUB_ALIAS_IDX + rootHash, JSON.stringify(lista), { expirationTtl: RETENTION_TTL_SECONDS });
  } catch { /* sem índice o alias só não é anonimizado pelo caminho da raiz */ }
}

/** Prefixo da linha de `order_claims` que trava a CONCESSÃO (não o vínculo) de um pedido. */
const GRANT_PREFIX = 'grant:';

/** Teto das listas de histórico de pedidos guardadas no entitlement. */
export const ORDER_HISTORY_MAX = 200;

/**
 * Poda `orderDetails` ao teto SEM nunca descartar um pedido pago VIVO
 * (`grantTier === 'paid'` e não `voided`).
 *
 * Por que (QA rodada 2, `00-skeptic-r2` #3): o `slice(-200)` cego podava o
 * pedido que sustenta o tier; na conferência seguinte `auditRefunds` derivava
 * `tier` de `paidProviderOf(ent)` — que não achava mais nada — e REBAIXAVA
 * uma conta paga para demo. Precisava de 200 pedidos de crédito depois da
 * compra do tier, o que é raro, mas é dinheiro real virando demo sem nenhum
 * evento que explique. Os pedidos pagos vivos ficam todos (nunca são mais do
 * que um punhado: Play, Steam, cortesia); o resto é o mais recente até o teto.
 */
export function podarOrderDetails(details, max = ORDER_HISTORY_MAX) {
  if (!Array.isArray(details) || details.length <= max) return details;
  const pagosVivos = details.filter(o => o?.grantTier === 'paid' && !o?.voided);
  const resto = details.filter(o => !(o?.grantTier === 'paid' && !o?.voided));
  const vaga = Math.max(0, max - pagosVivos.length);
  const recentes = vaga > 0 ? resto.slice(-vaga) : [];
  // Preserva a ordem original (cronológica) do que sobrou.
  const fica = new Set([...pagosVivos, ...recentes]);
  return details.filter(o => fica.has(o));
}

/**
 * Aplica uma compra JÁ VERIFICADA na loja. `orderId` é único por transação —
 * se já foi consumido, a chamada é ignorada (o cliente pode reenviar o mesmo
 * token em retries/restore sem duplicar crédito).
 *
 * `provider`/`productId`/`purchaseToken` são guardados só para o reembolso
 * saber o que desfazer depois (ver auditRefunds).
 */
export async function applyVerifiedPurchase(env, saveId, compra) {
  // Compra verificada não recusa por `busy` (a loja já cobrou): espera a trava mais que o TTL dela (§381).
  return comTravaDoEnt(env, saveId, () => aplicarCompraVerificada(env, saveId, compra), { esperaMs: ENT_LOCK_ESPERA_LONGA_MS });
}

async function aplicarCompraVerificada(env, saveId, {
  orderId, grantTier, grantCredits, grantFrame, grantAvatarFrame, provider, productId, purchaseToken,
}) {
  const ent = await readEntitlement(env, saveId);
  if (orderId && ent.consumedOrders.includes(orderId)) {
    return { ent, duplicate: true };
  }
  // CONCESSÃO ATÔMICA (QA3, decisão do dono 15/10/2026): com D1, quem ganha a linha `grant:<orderId>` (PRIMARY KEY de
  // `order_claims`, sem schema novo) é o único a somar. Duas requisições simultâneas do MESMO pedido liam o mesmo
  // `consumedOrders` no KV (sem CAS) e creditavam duas vezes; a perdedora agora responde `duplicate`.
  let grantRow = null;
  if (orderId && env.DB) {
    grantRow = GRANT_PREFIX + orderId;
    const agora = Date.now();
    try {
      await env.DB
        .prepare('INSERT INTO order_claims (order_id, save_id, claimed_at, expires_at) VALUES (?, ?, ?, ?)')
        .bind(grantRow, saveId, agora, agora + RETENTION_TTL_SECONDS * 1000)
        .run();
    } catch (err) {
      if (!ehViolacaoDeChave(err)) throw err;
      return { ent: await readEntitlement(env, saveId), duplicate: true };
    }
  }
  if (grantTier === 'paid') ent.tier = 'paid';
  if (grantCredits > 0) ent.credits += grantCredits;
  if (typeof grantFrame === 'string') {
    if (!Array.isArray(ent.frames)) ent.frames = [];
    if (!ent.frames.includes(grantFrame)) ent.frames.push(grantFrame);
  }
  // Moldura de AVATAR que só o servidor concede (beta tester): o save e o perfil são conferidos contra esta lista.
  if (typeof grantAvatarFrame === 'string') {
    if (!Array.isArray(ent.avatarFrames)) ent.avatarFrames = [];
    if (!ent.avatarFrames.includes(grantAvatarFrame)) ent.avatarFrames.push(grantAvatarFrame);
  }
  if (orderId) {
    ent.consumedOrders.push(orderId);
    ent.orderDetails.push({
      orderId, provider, productId, purchaseToken,
      grantTier: grantTier ?? null,
      grantCredits: grantCredits ?? 0,
      ...(typeof grantFrame === 'string' ? { grantFrame } : {}),
    });
    // Mantém as listas limitadas — só precisamos do histórico recente.
    if (ent.consumedOrders.length > ORDER_HISTORY_MAX) ent.consumedOrders = ent.consumedOrders.slice(-ORDER_HISTORY_MAX);
    ent.orderDetails = podarOrderDetails(ent.orderDetails);
  }
  try {
    await writeEntitlement(env, saveId, ent);
  } catch (err) {
    // A gravação falhou: solta a trava, senão o retry do cliente responderia `duplicate` sem nunca ter creditado.
    if (grantRow) { try { await env.DB.prepare('DELETE FROM order_claims WHERE order_id = ?').bind(grantRow).run(); } catch { /* expira em 5 anos */ } }
    throw err;
  }
  return { ent, duplicate: false };
}

// ---------------------------------------------------------------------------
// CORTESIA — tier pago SEM compra, concedido pelo dono (decisão #12 do QA
// GERAL, 21/09/2026).
//
// Por que existe: o diferencial do produto (o Oráculo, a criatura própria)
// mora atrás de `accountTier:'paid'`, e até a Play existir NENHUM humano tem
// como comprá-lo. Os 10 primeiros testadores conhecidos veriam só o demo —
// e toda leitura sobre "vínculo" sairia inválida. Esta é a peça mais barata e
// mais bloqueante da rodada (`08-produto-maestro.md` §2.b item 2).
//
// O que ela é, e o que NÃO é:
//  · Passa por `applyVerifiedPurchase`, como qualquer compra: `consumedOrders`,
//    `orderDetails` e `auditRefunds` a veem igual. Não existe um segundo
//    caminho de escrita do tier — o registro continua sendo escrito por uma
//    porta só.
//  · `orderId = courtesy:<saveId>` é DERIVADO da conta, por isso é idempotente
//    por construção (a segunda chamada cai em `duplicate`) e não precisa de
//    `ord:` — um "recibo" que já carrega o dono no nome não pode ser resgatado
//    por outra conta.
//  · NUNCA concede crédito. Crédito é a moeda que gera custo de IA por
//    unidade; o tier é um portão. Cortesia abre o portão, não paga a conta.
//  · TETO GLOBAL (`courtesy:count`, padrão COURTESY_DEFAULT_MAX). Chave de
//    admin vazada sem teto = tier pago ilimitado; com teto, o dano cabe em um
//    número que o dono escolheu. O contador só sobe (não há "descortesia"):
//    apagar a conta não devolve a vaga, porque a vaga mediu o RISCO assumido,
//    não o estoque atual. Mesma limitação de leitura-modificação-escrita do
//    resto do arquivo — a corrida pode passar do teto por 1 ou 2, nunca por
//    ordem de grandeza.
//  · `auditRefunds` pergunta à loja se a compra foi reembolsada; cortesia não
//    tem loja. `entitlements.js` devolve `false` (mantém) para esse provider —
//    ver o GET de lá.
// ---------------------------------------------------------------------------

export const COURTESY_PROVIDER = 'courtesy';
/** Presente do dono em Créditos (carta-presente): entra pela via das compras, mas não tem loja para conferir reembolso. */
export const GIFT_PROVIDER = 'gift';
export const COURTESY_COUNT_KEY = 'courtesy:count';
/** Teto padrão de contas de cortesia. Sobe/desce por `COURTESY_MAX_ACCOUNTS`. */
export const COURTESY_DEFAULT_MAX = 25;

export function courtesyOrderId(saveId) {
  return `${COURTESY_PROVIDER}:${saveId}`;
}

/** Lê o teto do ambiente; qualquer coisa que não seja inteiro ≥ 0 cai no padrão. */
export function courtesyMaxFrom(env) {
  const n = Number.parseInt(String(env?.COURTESY_MAX_ACCOUNTS ?? ''), 10);
  return Number.isInteger(n) && n >= 0 ? n : COURTESY_DEFAULT_MAX;
}

/**
 * Concede o tier pago por cortesia. Idempotente por conta.
 *
 * @returns {Promise<
 *   | { ok: true, ent: object, duplicate: boolean, count: number, max: number }
 *   | { ok: false, reason: 'courtesy-cap', count: number, max: number }>}
 */
export async function grantCourtesy(env, saveId, max = courtesyMaxFrom(env)) {
  const orderId = courtesyOrderId(saveId);
  const store = kvOrThrow(env);

  const raw = await store.get(COURTESY_COUNT_KEY);
  const count = Number.parseInt(raw ?? '0', 10) || 0;

  // Repetição NÃO consome vaga nem esbarra no teto: a conta já está dentro.
  const ent = await readEntitlement(env, saveId);
  if (ent.consumedOrders.includes(orderId)) {
    return { ok: true, ent, duplicate: true, count, max };
  }

  if (count >= max) return { ok: false, reason: 'courtesy-cap', count, max };

  // O contador sobe ANTES da concessão. Se a escrita do entitlement falhar no
  // meio, perde-se uma vaga — e a próxima tentativa da MESMA conta ainda
  // funciona (não está em `consumedOrders`). O inverso (conceder e depois
  // contar) deixaria uma conta paga fora do teto, que é o que o teto existe
  // para impedir. Na dúvida, a vaga some; o tier não aparece.
  await store.put(COURTESY_COUNT_KEY, String(count + 1), { expirationTtl: RETENTION_TTL_SECONDS });

  const { ent: granted } = await applyVerifiedPurchase(env, saveId, {
    orderId,
    grantTier: 'paid',
    grantCredits: 0,
    grantFrame: null,
    provider: COURTESY_PROVIDER,
    productId: COURTESY_PROVIDER,
    purchaseToken: null,
  });
  return { ok: true, ent: granted, duplicate: false, count: count + 1, max };
}

/** Quanto tempo entre duas conferências de reembolso da mesma conta. */
export const AUDIT_INTERVAL_MS = 24 * 60 * 60 * 1000;
/** Teto de compras conferidas por rodada — evita estourar a quota da loja. */
const AUDIT_MAX_ORDERS = 20;

/**
 * Desfaz as compras que a loja passou a reportar como reembolsadas.
 *
 * ## Por que é preguiçoso (sem cron)
 *
 * A alternativa clássica é um job periódico lendo a Voided Purchases API. Isso
 * exigiria um worker novo, com deploy e secrets próprios. Para a escala deste
 * app, conferir na leitura do saldo — no máximo 1× por dia por conta — chega no
 * mesmo lugar sem nada disso, e se auto-corrige: a conta reembolsada perde o
 * benefício na primeira vez que abrir o app.
 *
 * O preço: quem reembolsa e nunca mais abre o app fica marcado como pago no
 * banco. Como ele não abre o app, isso não vale nada para ele.
 *
 * @param {(order) => Promise<boolean|null>} isVoided Consulta a loja. `true` =
 *   reembolsada/cancelada, `false` = válida, `null` = não deu para saber (a
 *   compra é MANTIDA — na dúvida nunca se tira o que o jogador pagou).
 * @returns {Promise<{ ent: object, revoked: string[] }>}
 */
export async function auditRefunds(env, saveId, isVoided, now = Date.now()) {
  const ent = await readEntitlement(env, saveId);
  if (now - (ent.auditedAt || 0) < AUDIT_INTERVAL_MS) return { ent, revoked: [] };

  const pending = ent.orderDetails.filter(o => !o.voided && o.provider !== GIFT_PROVIDER).slice(-AUDIT_MAX_ORDERS);
  // Nada a conferir: sai SEM gravar. Senão toda leitura de uma conta que nunca
  // comprou criaria um registro no KV só para anotar a data da conferência.
  if (pending.length === 0) return { ent, revoked: [] };

  // FASE 1 — só consulta a loja (até 20 chamadas, centenas de ms cada). Nada
  // aqui muda nem grava o `ent` lido: durante essa espera o jogador pode comprar,
  // gastar ou ter o RTDN aplicado, e gravar o objeto inteiro depois apagaria isso
  // (L07-01: crédito pago sumia e, com D1, o retry respondia duplicate sem creditar).
  const voidedIds = [];
  for (const order of pending) {
    let voided;
    try {
      voided = await isVoided(order);
    } catch {
      voided = null;
    }
    if (voided === true) voidedIds.push(order.orderId);
  }

  // FASE 2 — relê o registro ATUAL e aplica só o delta, sob a trava da conta
  // (§381): compra ou gasto simultâneo espera, e nenhum dos dois apaga o outro.
  return comTravaDoEnt(env, saveId, () => aplicarReembolsos(env, saveId, voidedIds, now), { esperaMs: ENT_LOCK_ESPERA_LONGA_MS });
}

/** Fase 2 de `auditRefunds`; só roda com a trava da conta na mão. */
async function aplicarReembolsos(env, saveId, voidedIds, now) {
  const fresh = await readEntitlement(env, saveId);
  // Outra auditoria concorrente terminou enquanto esta esperava a loja.
  if (now - (fresh.auditedAt || 0) < AUDIT_INTERVAL_MS) return { ent: fresh, revoked: [] };

  const revoked = [];
  for (const id of voidedIds) {
    const order = fresh.orderDetails.find(o => o.orderId === id);
    // Sumiu ou já desfeito: idempotente, não desconta crédito duas vezes.
    if (!order || order.voided) continue;

    order.voided = true;
    revoked.push(order.orderId);
    // Créditos já gastos não voltam do nada: o saldo nunca fica negativo.
    // O jogador que reembolsa depois de gastar sai no lucro dessa diferença —
    // cobrar dele um saldo que não existe mais só criaria uma conta travada.
    if (order.grantCredits > 0) fresh.credits = Math.max(0, fresh.credits - order.grantCredits);
    // Moldura de widget comprada e reembolsada: sai da conta (outra compra viva do MESMO elemento a mantém).
    if (typeof order.grantFrame === 'string' && Array.isArray(fresh.frames)
        && !fresh.orderDetails.some(o => o !== order && !o.voided && o.grantFrame === order.grantFrame)) {
      fresh.frames = fresh.frames.filter(f => f !== order.grantFrame);
    }
  }

  // O TIER É DERIVADO, não decrementado. A versão anterior fazia
  // `if (order.grantTier === 'paid') ent.tier = 'demo'` por pedido desfeito,
  // sem olhar se OUTRO pedido pago ainda valia. Enquanto só havia um pedido
  // pago por conta isso era inalcançável; a cortesia (`grantCourtesy`) criou o
  // segundo, e com ele o estado em que `ent.tier === 'demo'` com
  // `paidProviderOf(ent) === 'courtesy'` — o mesmo arquivo dando duas respostas
  // para "esta conta é paga?" (QA rodada 1, `_entitlements.tierDerivado.qa.test.js`).
  //
  // Invariante: `tier === 'paid'` SE E SOMENTE SE existe pedido pago não
  // desfeito. Consequência PROVISÓRIA (pendente do dono, `PERGUNTAS-DO-DONO`):
  // a cortesia SOBREVIVE ao reembolso da Play, porque a loja não tem como
  // desfazer um pedido que não é dela. Se o dono decidir que reembolso derruba
  // a cortesia também, o conserto é marcar o pedido `courtesy:*` como `voided`
  // aqui — a derivação abaixo continua certa.
  fresh.tier = paidProviderOf(fresh) ? 'paid' : 'demo';

  fresh.auditedAt = now;
  await writeEntitlement(env, saveId, fresh);
  return { ent: fresh, revoked };
}

/** Teto de marcas de prêmio guardadas no ent (uma por mês de fechamento; 24 meses bastam para qualquer reprocessamento). */
const RANK_PRIZES_MAX = 24;

/**
 * Credita Créditos como PRÊMIO de ranking (exceção "Crédito como prêmio", REGISTRO §M6, dono 25/10/2026:
 * top 3 mensal do Endless Rift). Só o servidor chama isto, e só `_riftPayout.js` (aprovação do dono na página GM).
 * Nunca toca `consumedOrders`/`orderDetails` (não é compra; o reembolso não desfaz prêmio).
 *
 * IDEMPOTÊNCIA DENTRO DO PRÓPRIO `ent` (QA beta3 R1): `markKey` (ex.: `rift:2026-10`) entra em `ent.rankPrizes` na MESMA
 * escrita que soma os Créditos — um único ler-modificar-gravar. Não depende de trava em KV eventual: a segunda chamada
 * lê a marca e devolve `{ duplicate: true }` sem creditar. Conta APAGADA (`accountDeletedAt` no resíduo minimizado, ou lápide)
 * não recebe: o prêmio não ressuscita um `ent` excluído.
 * @param {number} [since] epoch ms de quando o prêmio foi ganho; ver acima.
 * @returns {Promise<{ ent: any|null, granted: boolean, duplicate?: boolean, refused?: 'deleted'|'invalid' }>}
 */
export async function grantRankPrize(env, saveId, amount, markKey, since = 0) {
  if (!Number.isInteger(amount) || amount <= 0 || typeof markKey !== 'string' || !markKey) return { ent: null, granted: false, refused: 'invalid' };
  // `since` = quando o prêmio foi GANHO (fechamento do mês). Exclusão a partir daí recusa; quem apagou ANTES e voltou depois (conta nova) não é barrado.
  const tomb = await readTombstone(env, saveId).catch(() => null);
  // Prêmio aprovado pelo dono não recusa por `busy`: espera a trava (§381).
  return comTravaDoEnt(env, saveId, () => creditarPremio(env, saveId, amount, markKey, since, tomb), { esperaMs: ENT_LOCK_ESPERA_LONGA_MS });
}

async function creditarPremio(env, saveId, amount, markKey, since, tomb) {
  const ent = await readEntitlement(env, saveId);
  const delAt = Math.max(tomb ? Number(tomb.at) || 1 : 0, Number(ent.accountDeletedAt) || 0);
  if (delAt > 0 && delAt >= since) return { ent: null, granted: false, refused: 'deleted' };
  const marks = Array.isArray(ent.rankPrizes) ? ent.rankPrizes : [];
  if (marks.includes(markKey)) return { ent, granted: false, duplicate: true };
  ent.credits += amount;
  ent.rankPrizes = [...marks, markKey].slice(-RANK_PRIZES_MAX);
  await writeEntitlement(env, saveId, ent);
  return { ent, granted: true };
}

/** Teto de entradas do registro de conquistas no `ent` (uma por chave; há menos chaves que isto). */
const CONQUISTAS_MAX = 64;

/**
 * CRÉDITOS POR CONQUISTA (06/12/2026). Mesmo desenho de `grantRankPrize`: um único ler-modificar-gravar sob a trava do `ent`, com a
 * marca de pago DENTRO do `ent` (`ent.conquistas`, `{ k, n, at }`), de modo que repetir devolve `duplicate` sem creditar. O que difere:
 * (1) o registro é próprio, separado de compra (`orderDetails`/`consumedOrders`), então reembolso e Play Billing nunca o tocam; (2) o
 * total vitalício concedido por esta porta nunca passa de `teto` (defesa em profundidade contra tabela errada ou save forjado).
 * Conta apagada não recebe.
 * @returns {Promise<{ ent: any|null, granted: boolean, duplicate?: boolean, refused?: 'deleted'|'invalid'|'cap' }>}
 */
export async function grantConquista(env, saveId, amount, key, teto) {
  if (!Number.isInteger(amount) || amount <= 0 || typeof key !== 'string' || !/^[a-z0-9-]{1,32}$/.test(key) || !Number.isInteger(teto) || teto <= 0) {
    return { ent: null, granted: false, refused: 'invalid' };
  }
  const tomb = await readTombstone(env, saveId).catch(() => null);
  return comTravaDoEnt(env, saveId, async () => {
    const ent = await readEntitlement(env, saveId);
    if (tomb || Number(ent.accountDeletedAt) > 0) return { ent: null, granted: false, refused: 'deleted' };
    const reg = Array.isArray(ent.conquistas) ? ent.conquistas : [];
    if (reg.some(r => r?.k === key)) return { ent, granted: false, duplicate: true };
    const total = reg.reduce((n, r) => n + (Number(r?.n) || 0), 0);
    // Nunca descartar entradas: apagar a mais antiga reabriria a duplicata e baixaria o total. Registro cheio = recusa.
    if (total + amount > teto || reg.length >= CONQUISTAS_MAX) return { ent, granted: false, refused: 'cap' };
    ent.credits += amount;
    ent.conquistas = [...reg, { k: key, n: amount, at: Date.now() }];
    await writeEntitlement(env, saveId, ent);
    return { ent, granted: true };
  }, { esperaMs: ENT_LOCK_ESPERA_LONGA_MS });
}
