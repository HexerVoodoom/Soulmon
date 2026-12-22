/**
 * COSMÉTICOS DO NÍVEL 3 DAS CONQUISTAS (S45, dono 06/12/2026). Cada decoração é ganha ao alcançar o nível 3 da conquista e entra em
 * `ownedFurniture` (nunca comprável; `shop.ts` → `CONCESSOES_ITEMS`). DERIVADO na leitura e idempotente: quem já está no nível 3 recebe
 * na próxima abertura; nunca remove nada. A vitrine é do Drive completo (degrau 4, `driveConquista.ts`).
 */
import { achievementLevels, marcosAlcancados, pontosDaConta, PONTOS_MAXIMOS, type AchievementId, type ConquistasPagasState } from './achievements';
import { driveDegrausAbertos } from './driveConquista';

type Slice = Parameters<typeof achievementLevels>[0] & ConquistasPagasState & {
  ownedFurniture?: string[]; ownedFrames?: string[]; ownedBackgrounds?: string[]; grants?: Record<string, true>; gamePoints?: number;
};

export const CONQUISTA_DECOR: ReadonlyArray<{ id: string; achievement: AchievementId | 'drive' }> = [
  { id: 'conq-vitrine', achievement: 'drive' },
  { id: 'conq-portal', achievement: 'rift-depth' },
  { id: 'conq-tapete', achievement: 'rift-kills' },
  { id: 'conq-lampada', achievement: 'rest-nights' },
  { id: 'conq-pedestal', achievement: 'forms' },
];

/**
 * CONQUISTA "Pontos de Conquista" (dono, 22/12/2026). Um nivel por marco (`marcoDePontos`): todos dao 1 Frasco de Alma (concedido pelo
 * servidor, `_flaskShop.js`); os pares dao tambem Bits, o 4o a moldura e o 5o a decoracao. O nivel maximo (todas as outras
 * conquistas) da o fundo da Sala do Trono. Nao rende pontos a si mesma.
 */
export const PONTOS_BITS: Readonly<Record<number, number>> = { 2: 150, 4: 300 };
export const PONTOS_MOLDURA = { marco: 4, id: 'conquista-gloria' } as const;
export const PONTOS_DECOR = { marco: 5, id: 'conq-trono' } as const;
export const PONTOS_FUNDO = 'bg-throne-room';
const marcaBits = (n: number) => `pontos_bits_${n}`;

function pendente(s: Slice) {
  const niv = achievementLevels(s);
  const drive4 = driveDegrausAbertos(s.defeatedElements).includes(4);
  const pontos = pontosDaConta(s);
  const marcos = marcosAlcancados(pontos);
  const tem = new Set(s.ownedFurniture ?? []);
  const decor = CONQUISTA_DECOR.filter(d => (d.achievement === 'drive' ? drive4 : niv[d.achievement] >= 3)).map(d => d.id);
  if (marcos >= PONTOS_DECOR.marco) decor.push(PONTOS_DECOR.id);
  return {
    decor: decor.filter(id => !tem.has(id)),
    moldura: marcos >= PONTOS_MOLDURA.marco && !s.ownedFrames?.includes(PONTOS_MOLDURA.id) ? [PONTOS_MOLDURA.id] : [],
    fundo: pontos >= PONTOS_MAXIMOS && !s.ownedBackgrounds?.includes(PONTOS_FUNDO) ? [PONTOS_FUNDO] : [],
    bits: Object.keys(PONTOS_BITS).map(Number).filter(n => n <= marcos && !s.grants?.[marcaBits(n)]),
  };
}

/** Recompensas que o save ja merece e ainda nao tem (ids e marcas de Bits). */
export function conquistaDecorPendente(s: Slice): string[] {
  const p = pendente(s);
  return [...p.decor, ...p.moldura, ...p.fundo, ...p.bits.map(marcaBits)];
}

/** Concede (idempotente; mesma referência se nada a conceder). Nunca remove nada. */
export function conceder<T extends Slice>(s: T): T {
  if (conquistaDecorPendente(s).length === 0) return s;
  const p = pendente(s);
  return {
    ...s,
    ...(p.decor.length ? { ownedFurniture: [...(s.ownedFurniture ?? []), ...p.decor] } : {}),
    ...(p.moldura.length ? { ownedFrames: [...(s.ownedFrames ?? []), ...p.moldura] } : {}),
    ...(p.fundo.length ? { ownedBackgrounds: [...(s.ownedBackgrounds ?? []), ...p.fundo] } : {}),
    ...(p.bits.length ? {
      gamePoints: (s.gamePoints ?? 0) + p.bits.reduce((n, m) => n + PONTOS_BITS[m], 0),
      grants: { ...(s.grants ?? {}), ...Object.fromEntries(p.bits.map(m => [marcaBits(m), true as const])) },
    } : {}),
  };
}
