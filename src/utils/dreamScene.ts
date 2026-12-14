/**
 * A CENA DO SONHO (S47, 06/12/2026) — dono único da arte e da escolha do item. Mesma geometria do Passeio (`utils/strollScene.ts`:
 * panorama 2:1, chão em 80%, o Soulmon em 25% e a vaga do achado em 75%); a arte vem da P6 em `src/assets/dream/cena-sonho-*.webp`.
 * O ITEM não tem arte nova: é o sonho da noite na coleção (Laboratório > Perfil > Arquivo, `DREAM_CATALOG`), pela arte do card (`DREAM_ART`), com o emoji só de reserva.
 */
import { DREAM_CATALOG, type Dream, type RestState } from './restWindow';
import { hashDayKey } from './nightmares';

export { SCENE_RATIO, SCENE_GROUND_Y, SCENE_PLAYER_X, SCENE_FOUND_X, panOffsetPx } from './strollScene';

const ART = import.meta.glob('../assets/dream/cena-*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const byName = (name: string) => Object.entries(ART).find(([k]) => k.endsWith(`/${name}.webp`))?.[1];

/**
 * O panorama da noite: o do PRÓPRIO sonho (`cena-<id do sonho>.webp`, lista em `docs/design/SONHOS-CENARIOS.md`) quando já foi instalado;
 * senão uma das cenas genéricas `cena-sonho-*` pela semente (a mesma noite mostra sempre a mesma).
 */
export function dreamSceneArt(seed: number, dreamId?: string | null): string | undefined {
  const own = dreamId ? byName(`cena-${dreamId}`) : undefined;
  if (own) return own;
  const urls = Object.keys(ART).filter((k) => /\/cena-sonho-[^/]*\.webp$/.test(k)).sort().map((k) => ART[k]);
  return urls.length ? urls[(seed >>> 0) % urls.length] : undefined;
}

/** O sonho que a noite `dayKey` deixou na coleção (data gravada em `dreamDates`); `null` se a coleta ainda não aconteceu. */
export function dreamOfNight(rest: RestState | undefined, dayKey: string): Dream | null {
  // `lastDream` cobre sonho repetido; `dreamDates` (só a 1ª data) é o fallback de saves antigos.
  const id = rest?.lastDream?.dayKey === dayKey ? rest.lastDream.id
    : Object.entries(rest?.dreamDates ?? {}).find(([, d]) => d === dayKey)?.[0];
  return DREAM_CATALOG.find((d) => d.id === id) ?? null;
}

export const dreamSceneSeed = (dayKey: string) => hashDayKey(`dream-scene|${dayKey}`);
