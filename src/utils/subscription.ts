import { useSyncExternalStore } from 'react';
import type { Entitlement } from './entitlements';
import type { Language } from './i18n';

/**
 * ASSINATURA — o lado do CLIENTE (D10, `docs/ASSINATURA-SPEC.md`).
 *
 * O que ela abre hoje: o conjunto cosmético (cenário + decoração), SEM teste grátis.
 * A compra está ESCONDIDA até a tela Membership (a seção saiu das Configurações).
 *
 * A vigência mora FORA do GameState de propósito: ela vem do servidor (que
 * perguntou à Google), fica numa store de módulo e só é lida pela vitrine e pela
 * tela de Configurações. Ficar fora do save é o que impede regra de jogo de
 * esbarrar nela — o guard `src/security/subscriptionBoundary.contract.test.ts`
 * trava o resto.
 */

/** Ids das assinaturas no Play Console (espelham `MEMBER_SKUS` do servidor; paridade em `subscription.test.ts`). */
export const MEMBER_SKUS = ['soulmon_member_1m', 'soulmon_member_3m', 'soulmon_member_6m', 'soulmon_member_12m'] as const;
/** O plano mensal: o que a compra e o link "Gerenciar" usam por padrão. */
export const SUBSCRIPTION_SKU: string = MEMBER_SKUS[0];

/** `applicationId` do app — o `package` do link da Central de assinaturas. */
export const ANDROID_PACKAGE = 'com.soulmon';

/**
 * Link oficial para gerenciar/cancelar uma assinatura específica na Play
 * (https://developer.android.com/google/play/billing/subscriptions#deep-link).
 */
export function manageSubscriptionUrl(sku: string = SUBSCRIPTION_SKU, pkg: string = ANDROID_PACKAGE): string {
  return `https://play.google.com/store/account/subscriptions?sku=${encodeURIComponent(sku)}&package=${encodeURIComponent(pkg)}`;
}

// ───────────────────────────────────────────────────────────── a store ──

export interface SubscriptionStatus {
  /** A vitrine da assinatura está aberta (servidor + Google disseram que sim). */
  active: boolean;
  /** Fim do período atual, epoch ms (0 = nunca assinou). */
  until: number;
  /** Id do produto do plano vigente, quando o servidor informa. */
  sku?: string;
}

const NEVER: SubscriptionStatus = { active: false, until: 0 };
let current: SubscriptionStatus = NEVER;
const listeners = new Set<() => void>();

export function getSubscriptionStatus(): SubscriptionStatus {
  return current;
}

/**
 * Atualiza a store com a resposta do servidor. `null` (offline, sem sessão) NÃO
 * fecha a vitrine: na dúvida mantém o último estado conhecido — o servidor é
 * quem manda, e o que já foi resgatado vive no save de qualquer forma.
 */
export function setSubscriptionFromEntitlement(ent: Pick<Entitlement, 'subActive' | 'subUntil' | 'subPlan'> | null): void {
  if (!ent) return;
  const sku = ent.subPlan ? MEMBER_SKUS.find(s => s.endsWith(`_${ent.subPlan}`)) : undefined;
  const next: SubscriptionStatus = { active: ent.subActive === true, until: ent.subUntil ?? 0, ...(sku ? { sku } : {}) };
  if (next.active === current.active && next.until === current.until && next.sku === current.sku) return;
  current = next;
  listeners.forEach(l => l());
}

/** O plano vigente é o de 12 meses? (Skins Vitral e Noite estrelada; vencido ou sem plano = não, e quem as usava volta ao padrão.) */
export function isPlano12Meses(status: Pick<SubscriptionStatus, 'active' | 'sku'> = current): boolean {
  return status.active && status.sku === 'soulmon_member_12m';
}

/** Logout: o selo de assinatura é da conta que saiu (`utils/sessionReset.ts`). */
export function clearSubscriptionStatus(): void { _resetSubscriptionStatus(); }

/** Só para os testes. */
export function _resetSubscriptionStatus(): void {
  current = NEVER;
  listeners.forEach(l => l());
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function useSubscriptionStatus(): SubscriptionStatus {
  return useSyncExternalStore(subscribe, getSubscriptionStatus, getSubscriptionStatus);
}

// ─────────────────────────────────────────────────── texto de divulgação ──

/**
 * O período ISO 8601 da Play → "a cada 3 meses". `null` quando o período não é
 * um que sabemos dizer: sem frase certa não se oferece a compra.
 */
export function periodPhrase(period: string, language: Language): string | null {
  const pt = language === 'pt-BR';
  switch (period) {
    case 'P1W': return pt ? 'a cada semana' : 'every week';
    case 'P1M': return pt ? 'todo mês' : 'every month';
    case 'P2M': return pt ? 'a cada 2 meses' : 'every 2 months';
    case 'P3M': return pt ? 'a cada 3 meses' : 'every 3 months';
    case 'P6M': return pt ? 'a cada 6 meses' : 'every 6 months';
    case 'P1Y': return pt ? 'todo ano' : 'every year';
    default: return null;
  }
}

/**
 * A divulgação PRÉ-COMPRA (política de assinaturas da Play): preço localizado,
 * periodicidade, renovação automática, como cancelar — e o que a assinatura entrega.
 * Voz do app: diz o que é, sem pressão, sem urgência fabricada.
 */
export function subscriptionDisclosure(language: Language, price: string, period: string): string[] | null {
  const when = periodPhrase(period, language);
  if (!when) return null;
  if (language === 'pt-BR') {
    return [
      'A cada 30 dias de assinatura ativa: 1 Golden Glitchtama (+5% de progresso de evolução por 30 dias), 2 Coraçõezinhos e 2 Faíscas de Alma, entregues ao abrir o app. Um período sem abrir o app não acumula.',
      'A cada mês de assinatura ativa: 1 Frasco de Alma extra, recebido no Laboratório. O mês sem receber não acumula.',
      'Enquanto ativa, você também resgata os cenários e a decoração da assinatura. A assinatura não dá Diamantes e não tem item sorteado.',
      `${price} ${when}. A assinatura renova sozinha ${when} até você cancelar. A cobrança é da Google Play.`,
      'O que você já recebeu ou resgatou fica seu para sempre, mesmo se cancelar.',
      'Para cancelar ou trocar de plano, toque em "Gerenciar assinatura" (Google Play). Cancelar vale a partir da próxima renovação: o período já pago continua.',
    ];
  }
  return [
    'Every 30 days of active membership: 1 Golden Glitchtama (+5% evolution progress for 30 days), 2 Little Hearts and 2 Soul Sparks, delivered when you open the app. A period you do not open the app does not stack.',
    'Every calendar month of active membership: 1 extra Soul Flask, claimed in the Laboratory. A month not claimed does not stack.',
    'While active you can also claim the membership scenery and decor. It gives no Diamonds and has no random items.',
    `${price} ${when}. The subscription renews automatically ${when} until you cancel. Google Play handles billing.`,
    'Everything you already received or claimed stays yours, even if you cancel.',
    'To cancel or change plans, tap "Manage subscription" (Google Play). Canceling takes effect at the next renewal: the period you already paid for continues.',
  ];
}
