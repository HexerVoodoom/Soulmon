/**
 * COSMÉTICOS DO NÍVEL 3 DAS CONQUISTAS (S45, dono 06/12/2026). Cada decoração é ganha ao alcançar o nível 3 da conquista e entra em
 * `ownedFurniture` (nunca comprável; `shop.ts` → `CONCESSOES_ITEMS`). DERIVADO na leitura e idempotente: quem já está no nível 3 recebe
 * na próxima abertura; nunca remove nada. A vitrine é do Drive completo (degrau 4, `driveConquista.ts`).
 */
import { achievementLevels, type AchievementId } from './achievements';
import { driveDegrausAbertos } from './driveConquista';

type Slice = Parameters<typeof achievementLevels>[0] & { ownedFurniture?: string[] };

export const CONQUISTA_DECOR: ReadonlyArray<{ id: string; achievement: AchievementId | 'drive' }> = [
  { id: 'conq-vitrine', achievement: 'drive' },
  { id: 'conq-portal', achievement: 'rift-depth' },
  { id: 'conq-tapete', achievement: 'rift-kills' },
  { id: 'conq-lampada', achievement: 'rest-nights' },
  { id: 'conq-pedestal', achievement: 'forms' },
];

/** Ids de decoração que o save já merece e ainda não tem. */
export function conquistaDecorPendente(s: Slice): string[] {
  const niv = achievementLevels(s);
  const drive4 = driveDegrausAbertos(s.defeatedElements).includes(4);
  const tem = new Set(s.ownedFurniture ?? []);
  return CONQUISTA_DECOR.filter(d => !tem.has(d.id) && (d.achievement === 'drive' ? drive4 : niv[d.achievement] >= 3)).map(d => d.id);
}

/** Concede (idempotente; mesma referência se nada a conceder). */
export function conceder<T extends Slice>(s: T): T {
  const novos = conquistaDecorPendente(s);
  return novos.length ? { ...s, ownedFurniture: [...(s.ownedFurniture ?? []), ...novos] } : s;
}
