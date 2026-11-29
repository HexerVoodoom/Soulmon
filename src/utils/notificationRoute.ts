/**
 * TOQUE NA NOTIFICAÇÃO → TELA (29/11/2026). O que chega de fora é um ID de lista fechada (`PUSH_DESTINATIONS`, em
 * `functions/api/_pushArt.js`), nunca uma URL ou um nome de view: valor desconhecido vira Home. Quem navega é
 * `hooks/useDestinoDaNotificacao.ts`.
 */
import { PUSH_DESTINATIONS } from '../../functions/api/_pushArt.js';
import type { AreaId } from '../navigation';

export type NotificationDestination = 'home' | 'comida' | 'banho' | 'sono' | 'foco' | 'feira';

/** Ausente = `null` (não houve toque); presente e fora da lista = Home. */
export function sanitizeDestination(value: unknown): NotificationDestination | null {
  if (value === undefined || value === null) return null;
  return typeof value === 'string' && PUSH_DESTINATIONS.includes(value) ? (value as NotificationDestination) : 'home';
}

export const destinationFromUrl = (search: string): NotificationDestination | null =>
  sanitizeDestination(new URLSearchParams(search || '').get('dest'));

/** Destinos com folha própria no Mapa; os demais são a Home. */
export const DESTINATION_LOT: Partial<Record<NotificationDestination, { area: AreaId; lot: string }>> = {
  foco: { area: 'forja', lot: 'oficina' },
  feira: { area: 'hall', lot: 'feira' },
};

export const NOTIFICATION_DEST_EVENT = 'soulmon:notification-dest';

/** Toque tratado dentro da própria página (notificação do navegador, aviso com o app aberto). */
export function emitNotificationDestination(dest: unknown): void {
  window.dispatchEvent(new CustomEvent(NOTIFICATION_DEST_EVENT, { detail: dest }));
}
