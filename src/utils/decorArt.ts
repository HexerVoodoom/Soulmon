// Arte pixel real das 33 peças de decoração (geradas via Higgsfield, ver
// docs/BRIEF-ARTE-DECORACAO.md). Cada PNG foi desenhado EXATAMENTE para a
// caixa do slot que ocupa (DECOR_SLOTS em utils/petStage.ts) — nada aqui
// redimensiona de forma não-uniforme, só encaixa.
import { DECOR_ART_ALIASES } from './artAliases';
import { DREAM_DECOR } from './dreamItems';
import { DREAM_ITEM_ART } from './dreamItemArt';
import furnSofa from '../assets/decor/furn-sofa.png';
import furnChair from '../assets/decor/furn-chair.png';
import furnBooks from '../assets/decor/furn-books.png';
import furnLamp from '../assets/decor/furn-lamp.png';
import furnRug from '../assets/decor/furn-rug.png';
import furnPlant from '../assets/decor/furn-plant.png';
import furnPicture from '../assets/decor/furn-picture.png';
import furnCampfire from '../assets/decor/furn-campfire.png';
import furnTent from '../assets/decor/furn-tent.png';
import furnRock from '../assets/decor/furn-rock.png';
import furnitureChampionBanner from '../assets/decor/furniture-champion-banner.png';
import furnitureMedalWall from '../assets/decor/furniture-medal-wall.png';
import furnitureTrophyShelf from '../assets/decor/furniture-trophy-shelf.png';
import furniturePodium from '../assets/decor/furniture-podium.png';
// Segunda leva (kit v1.2) — 19 peças, ver docs/BRIEF-ARTE-DECORACAO.md.
import furnGrass from '../assets/decor/furn-grass.png';
import furnSand from '../assets/decor/furn-sand.png';
import furnStoneTiles from '../assets/decor/furn-stone-tiles.png';
import furnDeck from '../assets/decor/furn-deck.png';
import furnCircuitMat from '../assets/decor/furn-circuit-mat.png';
import furnArcadeCab from '../assets/decor/furn-arcade-cab.png';
import furnCauldron from '../assets/decor/furn-cauldron.png';
import furnCrystal from '../assets/decor/furn-crystal.png';
import furnWell from '../assets/decor/furn-well.png';
import furnLantern from '../assets/decor/furn-lantern.png';
import furnMushrooms from '../assets/decor/furn-mushrooms.png';
import furnHourglass from '../assets/decor/furn-hourglass.png';
import furnFoodBowl from '../assets/decor/furn-food-bowl.png';
import furnShelfSimple from '../assets/decor/furn-shelf-simple.png';
import furnCrate from '../assets/decor/furn-crate.png';
import furnWindow from '../assets/decor/furn-window.png';
import furnGarland from '../assets/decor/furn-garland.png';
import furnWindChime from '../assets/decor/furn-wind-chime.png';
import furnClock from '../assets/decor/furn-clock.png';

// Concha da Maré (`trophy-concha-mare`, conquista da Guilda) — arte real da rodada 3
// (30/09/2026, 92×100), no lugar do placeholder em SVG que vivia aqui.
import trophyConchaMare from '../assets/decor/trophy-concha-mare.png';
// S45: decorações de nível 3 das conquistas (arte aprovada pelo dono, 06/12/2026).
import conqVitrine from '../assets/decor/conq-vitrine.png';
import conqPortal from '../assets/decor/conq-portal.png';
import conqLampada from '../assets/decor/conq-lampada.png';
import conqTapete from '../assets/decor/conq-tapete.png';
import conqPedestal from '../assets/decor/conq-pedestal.png';
// shortcut: arte provisoria do Trono da Gloria (pedestal) ate a peca propria.
const conqTrono = conqPedestal;

/** Chave = id do item em utils/shop.ts (kind: 'furniture'). */
export const DECOR_ART: Record<string, string> = {
  'conq-vitrine': conqVitrine, 'conq-portal': conqPortal, 'conq-lampada': conqLampada, 'conq-tapete': conqTapete, 'conq-pedestal': conqPedestal, 'conq-trono': conqTrono,
  'furn-sofa': furnSofa,
  'furn-chair': furnChair,
  'furn-books': furnBooks,
  'furn-lamp': furnLamp,
  'furn-rug': furnRug,
  'furn-plant': furnPlant,
  'furn-picture': furnPicture,
  'furn-campfire': furnCampfire,
  'furn-tent': furnTent,
  'furn-rock': furnRock,
  'furniture-champion-banner': furnitureChampionBanner,
  'furniture-medal-wall': furnitureMedalWall,
  'furniture-trophy-shelf': furnitureTrophyShelf,
  'furniture-podium': furniturePodium,
  'trophy-concha-mare': trophyConchaMare,
  'furn-grass': furnGrass,
  'furn-sand': furnSand,
  'furn-stone-tiles': furnStoneTiles,
  'furn-deck': furnDeck,
  'furn-circuit-mat': furnCircuitMat,
  'furn-arcade-cab': furnArcadeCab,
  'furn-cauldron': furnCauldron,
  'furn-crystal': furnCrystal,
  'furn-well': furnWell,
  'furn-lantern': furnLantern,
  'furn-mushrooms': furnMushrooms,
  'furn-hourglass': furnHourglass,
  'furn-food-bowl': furnFoodBowl,
  'furn-shelf-simple': furnShelfSimple,
  'furn-crate': furnCrate,
  'furn-window': furnWindow,
  'furn-garland': furnGarland,
  'furn-wind-chime': furnWindChime,
  'furn-clock': furnClock,
};

// As 9 decorações dos sonhos lendários usam a MESMA arte do objeto (`dream-items/<dream-id>.png`); sem PNG, o palco cai no ícone.
for (const [dreamId, { id }] of Object.entries(DREAM_DECOR)) if (DREAM_ITEM_ART[dreamId]) DECOR_ART[id] = DREAM_ITEM_ART[dreamId];

// Decorações novas que usam a arte de outra por ora (`artAliases.ts`): outro id, mesma imagem.
function aplicarAliasesDeDecor(): void {
  for (const [id, from] of Object.entries(DECOR_ART_ALIASES)) {
    if (DECOR_ART[from]) DECOR_ART[id] = DECOR_ART[from];
  }
}
aplicarAliasesDeDecor();

/**
 * Arte das decorações de tema/elemento (04/11/2026, `assets/decor/<id>.webp`) e de Honra (14–15/11/2026, `assets/decor/hon-*.webp`):
 * vivem num chunk lazy (REGISTRO §498) e entram aqui por `catalogosNovos.ts`; os aliases são refeitos depois.
 */
export function injetarArteDeDecor(...tabelas: ReadonlyArray<Readonly<Record<string, string>>>): void {
  for (const t of tabelas) Object.assign(DECOR_ART, t);
  aplicarAliasesDeDecor();
}

/**
 * Camada de fogo animado em TIRA de quadros (a Fogueira tem a sua, em 2 camadas, no `PetStageDecor`). `src` = folha de `quadros` quadros
 * quadrados lado a lado, sobreposta ao quadro da arte do suporte; o CSS (`sm-decor-chama`) a percorre em `steps(quadros - 1)`.
 * Vazio na entrada: as peças entram por `injetarChamasDeDecor` (chunk lazy `catalogosNovos.ts`).
 */
export interface DecorChama { src: string; quadros: number }
export const DECOR_CHAMA: Record<string, DecorChama> = {};
export function injetarChamasDeDecor(t: Readonly<Record<string, DecorChama>>): void { Object.assign(DECOR_CHAMA, t); }

/** Arte própria de peça 'noite' com a luz apagada (pisca-pisca); sem entrada, vale o filtro de brilho. */
export const DECOR_ACESA: Record<string, string> = {};
export function injetarArteAcesa(t: Readonly<Record<string, string>>): void { Object.assign(DECOR_ACESA, t); }

/** Dois quadros de luzes que se alternam por cima da arte (Natal); com movimento reduzido somem e fica a arte parada. */
export const DECOR_PISCA: Record<string, readonly [string, string]> = {};
export function injetarPisca(t: Readonly<Record<string, readonly [string, string]>>): void { Object.assign(DECOR_PISCA, t); }

// Estado APAGADA das 6 luzes de decoração (modo 'luz' de decorLuz.ts): arte própria, mesma caixa da acesa; substitui o filtro escurecido quando o pet dorme.
import apagadaLamp from '../assets/decor-apagadas/lamp-apagada.png';
import apagadaLantern from '../assets/decor-apagadas/lantern-apagada.png';
import apagadaCampfire from '../assets/decor-apagadas/campfire-apagada.png';
import apagadaCerejeiraLanterna from '../assets/decor-apagadas/cerejeira-lanterna-de-petalas-apagada.png';
import apagadaLavaAltar from '../assets/decor-apagadas/lava-altar-de-magma-apagada.png';
import apagadaLavaFlor from '../assets/decor-apagadas/lava-flor-de-brasa-apagada.png';
export const DECOR_APAGADA: Readonly<Record<string, string>> = {
  'furn-lamp': apagadaLamp,
  'furn-lantern': apagadaLantern,
  'furn-campfire': apagadaCampfire,
  'furn-cerejeira-lanterna-de-petalas': apagadaCerejeiraLanterna,
  'furn-lava-altar-de-magma': apagadaLavaAltar,
  'furn-lava-flor-de-brasa': apagadaLavaFlor,
};
