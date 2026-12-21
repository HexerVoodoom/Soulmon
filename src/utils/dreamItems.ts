/**
 * O OBJETO DE CADA SONHO (dono, 20/12/2026): o sonho da noite deixa um objeto simbólico, registrado no Arquivo de Sonhos (lista em
 * `E:/Soulmon-marketing/sonho-2026-12-20/itens-dos-sonhos.md`). Funções e dados PUROS (sem PNG, como `DREAM_CATALOG`); a arte mora em `dreamItemArt.ts`.
 *
 * DECORAÇÃO (decisão do dono, 20/12/2026, substitui o "gêmeo da loja" de 01/10/2026 e a ideia dos 3%): só o sonho LENDÁRIO, e só na
 * PRIMEIRA vez que o jogador o sonha, transforma o objeto em decoração equipável (`ownedFurniture`, com "Equipar"). Repetir o lendário
 * dá só o objeto simbólico; sonho comum ou raro nunca dá decoração. Quem já tem as decorações antigas (sofá, fogueira...) as mantém: a posse é do save.
 */
import type { SlotId } from './petStage';
import type { Dream } from './restWindow';

/** Chave = `Dream.id`; a ordem segue `DREAM_CATALOG`. */
export const DREAM_ITEMS: Readonly<Record<string, { en: string; pt: string }>> = {
  'dream-pillow-cloud': { en: 'Cloud Tuft', pt: 'Tufo de Nuvem' },
  'dream-flower-field': { en: 'Pressed Daisy', pt: 'Margarida Prensada' },
  'dream-rainy-window': { en: 'Bottled Raindrop', pt: 'Gota no Vidrinho' },
  'dream-warm-blanket': { en: 'Warm Patch', pt: 'Retalho Quentinho' },
  'dream-campfire': { en: 'Sleeping Ember', pt: 'Brasa Adormecida' },
  'dream-window-sun': { en: 'Sunbeam Shard', pt: 'Caco de Sol' },
  'dream-old-couch': { en: 'Lost Couch Button', pt: 'Botão do Sofá' },
  'dream-quiet-library': { en: 'Dream Bookmark', pt: 'Marcador de Sonho' },
  'dream-little-boat': { en: 'Paper Boat', pt: 'Barquinho de Papel' },
  'dream-lantern-river': { en: 'Tiny Lantern', pt: 'Lanterninha' },
  'dream-snow-hollow': { en: 'Unmelting Snowflake', pt: 'Floco que Não Derrete' },
  'dream-treetop-nest': { en: 'Speckled Egg', pt: 'Ovo Pintado' },
  'dream-tide-pool': { en: 'Tide Shell', pt: 'Concha da Maré' },
  'dream-night-train': { en: 'Night Train Ticket', pt: 'Bilhete do Trem Noturno' },
  'dream-on-the-moon': { en: 'Moon Pebble', pt: 'Pedrinha da Lua' },
  'dream-between-stars': { en: 'Bottled Starlight', pt: 'Luz de Estrela no Frasco' },
  'dream-aurora': { en: 'Aurora Ribbon', pt: 'Fita de Aurora' },
  'dream-whale-sky': { en: 'Whale Song Conch', pt: 'Búzio do Canto da Baleia' },
  'dream-silver-tree-blood-lake': { en: 'Silver Leaf', pt: 'Folha de Prata' },
  'dream-dew-sprout': { en: 'Morning Dewdrop', pt: 'Gota de Orvalho' },
  'dream-paper-kite': { en: 'Kite Tail Bow', pt: 'Laço da Rabiola' },
  'dream-mossy-stone': { en: 'Moss Pebble', pt: 'Seixo de Musgo' },
  'dream-quilt-fort': { en: 'Fort Flag', pt: 'Bandeirinha do Forte' },
  'dream-ember-circle': { en: 'Hearth Charm', pt: 'Amuleto da Lareira' },
  'dream-firefly-jar': { en: 'Firefly Jar', pt: 'Pote de Vaga-lume' },
  'dream-paper-umbrella': { en: 'Paper Umbrella', pt: 'Sombrinha de Papel' },
  'dream-sea-glass': { en: 'Sea Glass', pt: 'Vidrinho do Mar' },
  'dream-storm-lantern': { en: 'Storm Wick', pt: 'Pavio da Tempestade' },
  'dream-comet-tail': { en: 'Comet Dust', pt: 'Poeira de Cometa' },
  'dream-planetarium': { en: 'Brass Star Chart', pt: 'Mapa Estelar de Latão' },
  'dream-snowglobe': { en: 'Tiny Snow Globe', pt: 'Globinho de Neve' },
};

/** Nome do objeto no idioma; sem entrada, o nome da cena (nunca vazio). */
export function dreamItemName(dream: Pick<Dream, 'id' | 'labelEn' | 'labelPt'>, isPt: boolean): string {
  const it = DREAM_ITEMS[dream.id];
  return it ? (isPt ? it.pt : it.en) : (isPt ? dream.labelPt : dream.labelEn);
}

/** As 9 decorações dos sonhos lendários: nunca à venda; `slot` = o encaixe de palco mais natural entre os existentes. */
export const DREAM_DECOR: Readonly<Record<string, { id: string; slot: SlotId }>> = {
  'dream-on-the-moon': { id: 'furn-dream-moon-pebble', slot: 'floor-right' },
  'dream-between-stars': { id: 'furn-dream-starlight', slot: 'floor-left' },
  'dream-aurora': { id: 'furn-dream-aurora-ribbon', slot: 'wall' },
  'dream-whale-sky': { id: 'furn-dream-whale-conch', slot: 'floor-left' },
  'dream-silver-tree-blood-lake': { id: 'furn-dream-silver-leaf', slot: 'wall' },
  'dream-mossy-stone': { id: 'furn-dream-moss-pebble', slot: 'floor-right' },
  'dream-firefly-jar': { id: 'furn-dream-firefly-jar', slot: 'floor-left' },
  'dream-storm-lantern': { id: 'furn-dream-storm-wick', slot: 'floor-right' },
  'dream-snowglobe': { id: 'furn-dream-snow-globe', slot: 'floor-right' },
};
export const DREAM_DECOR_ICON: Readonly<Record<string, string>> = {
  'dream-on-the-moon': '🌙', 'dream-between-stars': '✨', 'dream-aurora': '🌌', 'dream-whale-sky': '🐋', 'dream-silver-tree-blood-lake': '🍃',
  'dream-mossy-stone': '🪨', 'dream-firefly-jar': '🪔', 'dream-storm-lantern': '🏮', 'dream-snowglobe': '🔮',
};
