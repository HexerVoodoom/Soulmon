import { useEffect, useState } from 'react';
import { fetchServerConfig, peekServerConfig } from './serverConfig';
import { verifyPurchase, type Entitlement } from './entitlements';
import { readLocal } from './safeStorage';
import { STORAGE_KEYS } from './storageKeys';

// Google Play Billing — ponte com o plugin nativo.
//
// ESTADO ATUAL: nenhum plugin de billing está instalado ainda (ver
// docs/BILLING-SETUP.md para o passo a passo). Este módulo já define o
// contrato e detecta o plugin em tempo de execução, então:
//   - No navegador/PWA: `isBillingAvailable()` é false e a UI mostra
//     "disponível no app Android" em vez de um botão que não faz nada.
//   - No app Android com o plugin instalado: funciona de verdade.
// Em NENHUM caso este arquivo finge uma compra — sem plugin, `purchase()`
// devolve { ok: false, reason: 'unavailable' }.
//
// Fluxo completo de uma compra:
//   1. plugin.purchase(sku)            → abre a UI da Play, devolve purchaseToken
//   2. /api/billing?action=verify      → o SERVIDOR pergunta à Google se é real
//   3. servidor concede no entitlement → devolve o novo saldo/tier
//   4. plugin.consume(token)           → só para consumíveis (pacotes de crédito),
//      senão o jogador não consegue recomprar o mesmo pacote
//
// O passo 2 é o que impede fraude: um purchaseToken inventado é rejeitado pela
// própria Google, então o benefício nunca é concedido.

/** Forma mínima que o plugin nativo precisa expor para esta ponte funcionar. */
interface BillingPlugin {
  /** WP0.6 — `saveId` amarra a compra à conta do jogo (obfuscatedAccountId). */
  purchase(options: { productId: string; saveId?: string; productType?: 'subs' }): Promise<{ purchaseToken: string }>;
  /** WP5.8 — preço do Play já formatado na moeda do país da conta. Para
   *  `productType:'subs'` devolve também o período da oferta base (ISO 8601, ex. `P3M`). */
  getLocalizedPrice?(options: { productId: string; productType?: 'subs' }): Promise<{ formattedPrice: string; billingPeriod?: string }>;
  consume(options: { purchaseToken: string }): Promise<void>;
  /** Reconhece a compra (não consumível) — SÓ depois do verify do servidor
   *  (QA rodada 2, 01-seguranca §8). Plugin antigo sem o método: o servidor
   *  já concedeu; a Play estorna em 3 dias e o restore reverifica. */
  acknowledge?(options: { purchaseToken: string }): Promise<void>;
  /** Compras não consumidas/não consumíveis da conta — usado na reconciliação automática. */
  getPurchases?(options?: { productType?: 'subs' }): Promise<{ purchases: Array<{ productId: string; purchaseToken: string }> }>;
}

/**
 * Procura o plugin registrado no Capacitor. Ao instalar um plugin de billing,
 * registre-o com o nome 'Billing' (ou ajuste a chave aqui) — ver
 * docs/BILLING-SETUP.md.
 */
function getPlugin(): BillingPlugin | null {
  const cap = (globalThis as unknown as {
    Capacitor?: { isNativePlatform?: () => boolean; Plugins?: Record<string, unknown> };
  }).Capacitor;
  if (!cap?.isNativePlatform?.()) return null;
  const plugin = cap.Plugins?.Billing as BillingPlugin | undefined;
  if (!plugin || typeof plugin.purchase !== 'function') return null;
  return plugin;
}

/**
 * WP5.8 — o preço que o Play VAI cobrar, na moeda de quem está olhando.
 *
 * O app mostrava um rótulo fixo em BRL escrito no cliente; fora do Brasil isso
 * é um número errado numa tela de compra, e número errado ali é lido como
 * promessa. Devolve `null` quando não dá para consultar (web, plugin antigo,
 * Play indisponível) — e aí quem chama CAI NO RÓTULO de sempre, nunca numa
 * tela em branco.
 */
export async function getLocalizedPrice(productId: string): Promise<string | null> {
  const plugin = getPlugin();
  if (!plugin || typeof plugin.getLocalizedPrice !== 'function') return null;
  try {
    const r = await plugin.getLocalizedPrice({ productId });
    const preco = r?.formattedPrice;
    return typeof preco === 'string' && preco.trim() ? preco : null;
  } catch {
    return null;
  }
}

/** true só quando dá para comprar de verdade (app Android + plugin presente). */
export function isBillingAvailable(): boolean {
  return getPlugin() !== null;
}

/**
 * KILL-SWITCH `BILLING_DISABLED` (BETA-CONTINGENCIA §0). `isBillingAvailable`
 * continua dizendo só "há plugin" — RESTAURAR precisa funcionar com a loja
 * fechada. Compra NOVA consulta `/api/config` antes de abrir a Play: com a loja
 * fechada nada é cobrado. O servidor recusa de novo (`billing-disabled`) por
 * garantia. Só consulta a rede quando há plugin (app Android).
 */
export async function isStoreOpen(): Promise<boolean> {
  if (!getPlugin()) return false;
  const { billingDisabled } = await fetchServerConfig();
  return !billingDisabled;
}

/** Texto amigável da loja fechada (mesmo do servidor, `_killSwitch.js`). */
export function billingDisabledMessage(isPt: boolean): string {
  return isPt
    ? 'A lojinha está fechada por um tempinho enquanto ajeitamos umas coisas. Nada foi cobrado — tente de novo mais tarde.'
    : 'The shop is closed for a little while as we tidy things up. Nothing was charged — please try again later.';
}

/** Hook para ESCONDER botões de compra nova. `null` = ainda consultando. */
export function useStoreOpen(): boolean | null {
  const [open, setOpen] = useState<boolean | null>(() => (getPlugin() ? null : false));
  useEffect(() => {
    if (!getPlugin()) return;
    let vivo = true;
    void isStoreOpen().then(o => { if (vivo) setOpen(o); });
    return () => { vivo = false; };
  }, []);
  return open;
}

/** A venda da assinatura está aberta (`MEMBERSHIP_SALE_OPEN`)? `null` = ainda consultando; falha de rede = fechada. */
export function useMembershipSaleOpen(): boolean | null {
  const [open, setOpen] = useState<boolean | null>(() => peekServerConfig()?.membershipSaleOpen ?? null);
  useEffect(() => {
    let vivo = true;
    void fetchServerConfig().then(c => { if (vivo) setOpen(c.membershipSaleOpen); });
    return () => { vivo = false; };
  }, []);
  return open;
}

export type PurchaseResult =
  /** `orderKey`: id curto e estável da compra (fim do purchaseToken), chave do aviso por carta (D-17). */
  | { ok: true; ent: Entitlement; orderKey?: string }
  | { ok: false; reason: 'unavailable' | 'cancelled' | 'invalid-purchase' | 'billing-not-configured' | string };

/**
 * Compra um SKU e só devolve ok:true depois que o SERVIDOR confirmou a compra
 * junto à Google. Nunca conceda benefício sem esse ok.
 */
export async function purchase(productId: string): Promise<PurchaseResult> {
  comprasEmCurso += 1;
  try {
    if (reconciliando) await reconciliando.catch(() => null);
    return await purchaseInterno(productId);
  } finally {
    comprasEmCurso -= 1;
  }
}

async function purchaseInterno(productId: string): Promise<PurchaseResult> {
  const plugin = getPlugin();
  if (!plugin) return { ok: false, reason: 'unavailable' };
  if (!(await isStoreOpen())) return { ok: false, reason: 'billing-disabled' };

  let purchaseToken: string;
  try {
    /* WP0.6 — o `saveId` viaja com a compra (`setObfuscatedAccountId`), para
       o servidor poder conferir DE QUEM ela é. `claimOrder` já impedia
       reutilizar um comprovante, mas não sabia dizer a quem ele pertencia.
       Ausente (usuário sem save derivado ainda) não bloqueia nada: o servidor
       só EXIGE o vínculo com `PLAY_REQUIRE_ACCOUNT_BINDING=true`, e ligar isso
       antes do APK com esta linha recusaria toda compra. */
    const result = await plugin.purchase({ productId, saveId: readLocal(STORAGE_KEYS.SAVE_ID) ?? undefined });
    purchaseToken = result?.purchaseToken;
    if (!purchaseToken) return { ok: false, reason: 'cancelled' };
  } catch (err) {
    // O usuário fechar a janela da Play cai aqui — não é erro nosso. Mas SÓ ISSO é "cancelada": o plugin rejeita com o
    // motivo real (`pending`, `product-not-found`, `billing-error-N`, `billing-unavailable`…) e antes tudo virava
    // "Compra cancelada." (20/10/2026: testadora com cartão de teste aprovado via "cancelada" e ninguém via o motivo).
    if (import.meta.env.DEV) console.warn('[billing] purchase aborted:', err);
    const msg = String((err as { message?: unknown } | null)?.message ?? err ?? '');
    if (msg === 'billing-error-7') return jaPossui(plugin, productId); // ITEM_ALREADY_OWNED: quem já comprou não fica travado
    return { ok: false, reason: msg === '' || msg === 'cancelled' ? 'cancelled' : msg };
  }

  const verified = await verificarComReenvio(productId, purchaseToken);
  if (!verified.ok) return { ok: false, reason: await liberarEstorno(plugin, verified) };

  await fecharNaPlay(plugin, purchaseToken, verified.consumeToken);
  return { ok: true, ent: verified.ent, orderKey: purchaseToken.slice(-24) };
}

/**
 * A Play diz que a conta Google JÁ possui o SKU (ITEM_ALREADY_OWNED, ex.: `soulmon.unlock.full` comprado antes,
 * reinstalação, ack que falhou). Não é erro: pega o comprovante que a Play guarda e manda ao SERVIDOR, que decide
 * como numa compra nova (concede uma vez por pedido). Sem comprovante ou recusa → devolve o motivo, nunca finge.
 */
async function jaPossui(plugin: BillingPlugin, productId: string): Promise<PurchaseResult> {
  try {
    const { purchases } = (await plugin.getPurchases?.()) ?? {};
    const p = purchases?.find(x => x.productId === productId);
    if (!p) return { ok: false, reason: 'billing-error-7' };
    const verified = await verificarComReenvio(productId, p.purchaseToken);
    if (!verified.ok) return { ok: false, reason: await liberarEstorno(plugin, verified) };
    await fecharNaPlay(plugin, p.purchaseToken, verified.consumeToken);
    return { ok: true, ent: verified.ent, orderKey: p.purchaseToken.slice(-24) };
  } catch {
    return { ok: false, reason: 'billing-error-7' };
  }
}

/**
 * Compra estornada que o aparelho ainda "possui": o SERVIDOR confirmou o estorno junto à Google e devolveu
 * `releaseToken`; consumir solta o item para uma compra nova. Sem `releaseToken`, nunca consome.
 */
async function liberarEstorno(plugin: BillingPlugin, recusa: { reason: string; releaseToken?: string }): Promise<string> {
  if (!recusa.releaseToken) return recusa.reason;
  try {
    await plugin.consume({ purchaseToken: recusa.releaseToken });
    return 'refunded-released';
  } catch (err) {
    if (import.meta.env.DEV) console.warn('[billing] release failed:', err);
    return recusa.reason;
  }
}

/** Motivos que dizem "não deu para falar com o servidor/loja agora" — não "esta compra é inválida". */
function falhaTransitoria(reason: string): boolean {
  return reason === 'network' || reason === 'verification-failed' || /^http-5\d\d$/.test(reason);
}

/** Esperas antes de cada reenvio. Teto de 2 reenvios: não prende a tela por minutos. */
export const VERIFY_RETRY_DELAYS_MS = [1500, 4000];

/**
 * QA1 (rodada 6): a compra JÁ foi cobrada na Play. Se a verificação cai por rede
 * ou 5xx, reenvia o MESMO comprovante (o servidor é idempotente por `orderId` e
 * `claimOrder` aceita a mesma conta) em vez de devolver "não deu" a quem pagou.
 * Recusa definitiva (`order-in-use`, `account-mismatch`…) devolve na hora.
 */
async function verificarComReenvio(productId: string, purchaseToken: string) {
  let r = await verifyPurchase(productId, purchaseToken);
  for (const espera of VERIFY_RETRY_DELAYS_MS) {
    if (r.ok || !falhaTransitoria(r.reason)) return r;
    await new Promise<void>(resolve => { setTimeout(resolve, espera); });
    r = await verifyPurchase(productId, purchaseToken);
  }
  return r;
}

/**
 * Fecha a compra na Play DEPOIS do servidor ter concedido: consumível é
 * consumido (o consumo já reconhece), não-consumível é reconhecido. A ordem é
 * a regra (01-seguranca §8): reconhecer ANTES do verify fechava a janela de
 * estorno automático de 3 dias de uma compra que o servidor podia recusar.
 * Falhar aqui não desfaz nada: o benefício já foi concedido, e o restore
 * reverifica e fecha na próxima abertura.
 */
async function fecharNaPlay(plugin: BillingPlugin, purchaseToken: string, consumeToken?: string): Promise<void> {
  if (consumeToken) {
    try {
      await plugin.consume({ purchaseToken: consumeToken });
    } catch (err) {
      // O crédito JÁ foi concedido no servidor; falhar aqui só significa que a
      // Play ainda considera o item "em posse". O restore resolve na próxima.
      if (import.meta.env.DEV) console.warn('[billing] consume failed:', err);
    }
    return;
  }
  if (typeof plugin.acknowledge !== 'function') return;
  try {
    await plugin.acknowledge({ purchaseToken });
  } catch (err) {
    if (import.meta.env.DEV) console.warn('[billing] acknowledge failed:', err);
  }
}

/**
 * CRÉDITO AUTOMÁTICO (REGISTRO §49) — substitui o antigo botão "Restaurar compras".
 *
 * Ninguém aperta nada: o app chama isto ao abrir e ao voltar ao primeiro plano.
 * Pergunta à Play o que está PENDENTE na conta Google (compra paga cujo fluxo foi
 * interrompido: app fechado, rede caiu, pagamento que ficou "pendente" e depois
 * aprovou, consumo/reconhecimento que falhou) e manda cada comprovante ao
 * SERVIDOR, que é quem decide. O servidor concede UMA vez por pedido (histórico
 * da conta + `order_claims`), então:
 *  - pacote de Créditos já entregue/gasto NUNCA é recreditado (a Play nem o lista
 *    depois de consumido; se listar, o servidor responde `duplicate`);
 *  - o desbloqueio permanente é reconhecido uma vez; reconhecer de novo é no-op;
 *  - comprovante de OUTRA conta (ou de conta excluída) volta `order-in-use` e é
 *    ignorado em silêncio.
 * Silencioso: falha não incomoda ninguém; a próxima abertura tenta de novo.
 * Devolve o entitlement mais recente quando algo foi (re)confirmado, senão `null`.
 */
let reconciliando: Promise<Entitlement | null> | null = null;
/** >0 enquanto uma compra manual está de pé: a reconciliação espera, senão dois verify do MESMO pedido correriam juntos
 *  (o voltar ao primeiro plano depois da janela da Play) e o saldo poderia ser lido/gravado em duplicidade. */
let comprasEmCurso = 0;

export function reconcilePurchases(): Promise<Entitlement | null> {
  if (reconciliando) return reconciliando;
  const plugin = getPlugin();
  if (!plugin?.getPurchases || comprasEmCurso > 0) return Promise.resolve(null);
  reconciliando = (async () => {
    try {
      const { purchases } = await plugin.getPurchases!();
      let latest: Entitlement | null = null;
      for (const p of purchases ?? []) {
        const verified = await verifyPurchase(p.productId, p.purchaseToken);
        if (verified.ok) {
          latest = verified.ent;
          await fecharNaPlay(plugin, p.purchaseToken, verified.consumeToken);
        } else await liberarEstorno(plugin, verified);
      }
      return latest;
    } catch (err) {
      if (import.meta.env.DEV) console.warn('[billing] reconcile failed:', err);
      return null;
    } finally {
      reconciliando = null;
    }
  })();
  return reconciliando;
}

export type RestoreResult =
  | { ok: true; ent: Entitlement }
  | { ok: false; reason: 'nothing-to-restore' | 'order-in-use' | string };

/** Texto do motivo real de um restore recusado (PT/EN). `null` = motivo sem texto próprio, a UI usa o genérico. */
export function restoreReasonText(reason: string, pt: boolean): string | null {
  const t = (a: string, b: string) => (pt ? a : b);
  if (reason === 'account-mismatch') return t('A Play registrou a compra para outro login do Soulmon. Entre com o e-mail usado na compra ou fale com o suporte.', 'Google Play tied this purchase to another Soulmon login. Sign in with the email used at purchase or contact support.');
  if (reason === 'not-purchased' || reason === 'pending') return t('A compra ainda está pendente na Google Play. Quando ela for aprovada, toque de novo.', 'The purchase is still pending on Google Play. Tap again once it is approved.');
  if (reason === 'refunded-released') return t('A compra anterior foi estornada e já liberamos o item. Toque em Desbloquear para comprar de novo.', 'The earlier purchase was refunded and the item is free again. Tap Unlock to buy it again.');
  if (reason === 'refunded') return t('Essa compra foi estornada, mas ainda não deu para liberar o item. Tente de novo em instantes ou fale com o suporte.', 'That purchase was refunded, but the item could not be released yet. Try again shortly or contact support.');
  if (reason === 'billing-error-7') return t('A Google Play diz que este item já é seu, mas a compra ainda está em processamento. Espere a Play terminar e toque em Restaurar compras.', 'Google Play says you already own this item, but the purchase is still processing. Wait for Play to finish, then tap Restore purchases.');
  if (reason === 'beta-closed') return t('O teste está fechado para este e-mail.', 'The test is closed for this email.');
  if (reason === 'already-consumed') return t('Esta compra já foi usada.', 'This purchase was already used.');
  if (reason === 'no-save') return t('Entre na sua conta Soulmon para restaurar a compra.', 'Sign in to your Soulmon account to restore the purchase.');
  if (reason === 'invalid-purchase' || reason === 'verification-failed') return t('A Google Play não confirmou a compra agora. Tente de novo em instantes; se repetir, fale com o suporte.', 'Google Play did not confirm the purchase right now. Try again shortly; if it repeats, contact support.');
  if (/^http-5/.test(reason) || reason === 'error' || reason === 'network' || reason === 'billing-not-configured' || reason === 'billing-misconfigured') return t('O servidor não respondeu agora. Tente de novo em instantes.', 'The server did not respond. Please try again shortly.');
  return null;
}

/**
 * Restaurar compras (botão MANTIDO pelo dono, REGISTRO §49) — reenvia ao servidor o que a conta Google possui.
 * Só RECONHECE o que a conta já comprou: o servidor concede uma vez por pedido, consumível já entregue/gasto
 * volta `duplicate`/`already-consumed` e NUNCA recredita. Compra feita pelo fluxo normal já credita sozinha
 * (`reconcilePurchases`); este botão é o gesto manual do mesmo caminho.
 * Necessário para o usuário que reinstalou o app ou trocou de aparelho
 * recuperar o desbloqueio completo (compra não consumível).
 *
 * `order-in-use` merece tratamento próprio na UI: significa que a compra é
 * real, mas pertence a OUTRA conta Soulmon (o servidor amarra cada comprovante
 * a uma conta — ver claimOrder em functions/api/_entitlements.js). É o caso do
 * usuário que trocou de e-mail; sem uma mensagem específica ele acharia que
 * simplesmente perdeu o que pagou.
 */
export async function restorePurchases(): Promise<RestoreResult> {
  const plugin = getPlugin();
  if (!plugin?.getPurchases) return { ok: false, reason: 'unavailable' };
  if (reconciliando) await reconciliando.catch(() => null);
  comprasEmCurso += 1;
  try {
    const { purchases } = await plugin.getPurchases();
    let latest: Entitlement | null = null;
    let blocked: string | null = null; // order-in-use tem prioridade; senão o 1º motivo recusado pelo servidor
    for (const p of purchases ?? []) {
      const verified = await verifyPurchase(p.productId, p.purchaseToken);
      if (verified.ok) {
        latest = verified.ent;
        await fecharNaPlay(plugin, p.purchaseToken, verified.consumeToken);
      } else {
        const motivo = await liberarEstorno(plugin, verified);
        if (motivo === 'order-in-use' || !blocked) blocked = motivo;
      }
    }
    if (latest) return { ok: true, ent: latest };
    return { ok: false, reason: blocked ?? 'nothing-to-restore' };
  } catch (err) {
    if (import.meta.env.DEV) console.warn('[billing] restore failed:', err);
    return { ok: false, reason: 'error' };
  } finally {
    comprasEmCurso -= 1;
  }
}

// ─────────────────────────────────────────────── Assinatura (D10) ──
//
// Mesmo desenho do vitalício: o plugin abre o fluxo e devolve o token; o
// SERVIDOR pergunta à Google (`subscriptionsv2`), reconhece e grava a vigência.
// Aqui nada decide vigência: a resposta do servidor é o que a UI mostra.
// Docs: docs/ASSINATURA-SPEC.md.

/** O que a Play vai cobrar pela assinatura, já na moeda de quem olha. */
export interface SubscriptionOffer {
  /** `formattedPrice` do ProductDetails (ex. "R$ 9,90"). */
  price: string;
  /** Período da oferta base, ISO 8601 (ex. "P3M"). */
  period: string;
}

/**
 * Preço e período REAIS da oferta base. `null` = não deu para saber (web, plugin
 * antigo, Play fora, produto ainda não criado no Console) — a UI então NÃO oferece
 * a compra: preço escrito à mão numa tela de compra seria lido como promessa.
 */
export async function getSubscriptionOffer(productId: string): Promise<SubscriptionOffer | null> {
  const plugin = getPlugin();
  if (!plugin || typeof plugin.getLocalizedPrice !== 'function') return null;
  try {
    const r = await plugin.getLocalizedPrice({ productId, productType: 'subs' });
    const price = typeof r?.formattedPrice === 'string' ? r.formattedPrice.trim() : '';
    const period = typeof r?.billingPeriod === 'string' ? r.billingPeriod.trim() : '';
    return price && period ? { price, period } : null;
  } catch {
    return null;
  }
}

/** Assina. `ok:true` só depois do servidor confirmar com a Google. */
export async function purchaseSubscription(productId: string): Promise<PurchaseResult> {
  comprasEmCurso += 1;
  try {
    if (reconciliando) await reconciliando.catch(() => null);
    return await purchaseSubscriptionInterno(productId);
  } finally {
    comprasEmCurso -= 1;
  }
}

async function purchaseSubscriptionInterno(productId: string): Promise<PurchaseResult> {
  const plugin = getPlugin();
  if (!plugin) return { ok: false, reason: 'unavailable' };
  if (!(await isStoreOpen())) return { ok: false, reason: 'billing-disabled' };

  let purchaseToken: string;
  try {
    const result = await plugin.purchase({ productId, productType: 'subs', saveId: readLocal(STORAGE_KEYS.SAVE_ID) ?? undefined });
    purchaseToken = result?.purchaseToken;
    if (!purchaseToken) return { ok: false, reason: 'cancelled' };
  } catch (err) {
    if (import.meta.env.DEV) console.warn('[billing] subscription aborted:', err);
    // `pending` (pagamento em análise) e `no-base-offer` não são "cancelei".
    const msg = String((err as { message?: unknown })?.message ?? err);
    return { ok: false, reason: msg === 'pending' || msg === 'no-base-offer' ? msg : 'cancelled' };
  }

  const verified = await verificarComReenvio(productId, purchaseToken);
  if (!verified.ok) return { ok: false, reason: verified.reason };
  // O servidor já reconheceu; reconhecer aqui também é só cinto e suspensório (idempotente).
  await fecharNaPlay(plugin, purchaseToken);
  return { ok: true, ent: verified.ent };
}

/**
 * Reconcilia a assinatura na abertura do app: `queryPurchases(SUBS)` → servidor.
 * É o que reabre a vitrine depois de reinstalar, trocar de aparelho ou perder um
 * aviso do RTDN. Silencioso: falha não incomoda ninguém, a vigência no servidor
 * não muda por causa dela.
 */
export async function reconcileSubscription(productIds: readonly string[]): Promise<Entitlement | null> {
  const plugin = getPlugin();
  if (!plugin?.getPurchases) return null;
  try {
    const { purchases } = await plugin.getPurchases({ productType: 'subs' });
    let latest: Entitlement | null = null;
    for (const p of purchases ?? []) {
      if (!productIds.includes(p.productId)) continue;
      const verified = await verifyPurchase(p.productId, p.purchaseToken);
      if (verified.ok) { latest = verified.ent; await fecharNaPlay(plugin, p.purchaseToken); }
    }
    return latest;
  } catch (err) {
    if (import.meta.env.DEV) console.warn('[billing] subscription reconcile failed:', err);
    return null;
  }
}
