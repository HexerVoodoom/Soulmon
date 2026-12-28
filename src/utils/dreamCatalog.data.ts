/** Tabela dos sonhos (só dados). A regra mora em `restWindow.ts`, que a reexporta; separada para sair do JS de entrada (`dados-entrada`, vite.config.ts). */
import type { Dream } from './restWindow';

export const DREAM_CATALOG: readonly Dream[] = [
  // --- common ---
  { id: 'dream-pillow-cloud', emoji: '☁️', labelEn: 'Napping on a cloud', labelPt: 'Cochilando numa nuvem', rarity: 'common' },
  { id: 'dream-flower-field', emoji: '🌼', labelEn: 'Curled in a flower field', labelPt: 'Enroscado num campo de flores', rarity: 'common' },
  { id: 'dream-rainy-window', emoji: '🌧️', labelEn: 'Sleeping under the rain', labelPt: 'Dormindo sob a chuva', rarity: 'common' },
  { id: 'dream-warm-blanket', emoji: '🛏️', labelEn: 'Buried in blankets', labelPt: 'Enterrado nos cobertores', rarity: 'common' },
  { id: 'dream-campfire', emoji: '🔥', labelEn: 'Dozing by the campfire', labelPt: 'Cochilando na fogueira', rarity: 'common' },
  { id: 'dream-window-sun', emoji: '🌤️', labelEn: 'Sunbeam on the floor', labelPt: 'No quadrado de sol do chão', rarity: 'common' },
  { id: 'dream-old-couch', emoji: '🛋️', labelEn: 'Sprawled on the couch', labelPt: 'Esparramado no sofá', rarity: 'common' },
  { id: 'dream-quiet-library', emoji: '📚', labelEn: 'Asleep in a library', labelPt: 'Dormindo numa biblioteca', rarity: 'common' },

  // --- rare ---
  { id: 'dream-little-boat', emoji: '⛵', labelEn: 'Adrift on a little boat', labelPt: 'À deriva num barquinho', rarity: 'rare' },
  { id: 'dream-lantern-river', emoji: '🏮', labelEn: 'Among floating lanterns', labelPt: 'Entre lanternas flutuantes', rarity: 'rare' },
  { id: 'dream-snow-hollow', emoji: '❄️', labelEn: 'Snug in a snow hollow', labelPt: 'Aninhado numa toca de neve', rarity: 'rare' },
  { id: 'dream-treetop-nest', emoji: '🌳', labelEn: 'Nested in a treetop', labelPt: 'Num ninho na copa da árvore', rarity: 'rare' },
  { id: 'dream-tide-pool', emoji: '🐚', labelEn: 'Beside a tide pool', labelPt: 'Ao lado de uma poça de maré', rarity: 'rare' },
  { id: 'dream-night-train', emoji: '🚃', labelEn: 'On the night train', labelPt: 'No trem noturno', rarity: 'rare' },

  // --- legendary ---
  { id: 'dream-on-the-moon', emoji: '🌙', labelEn: 'Sleeping on the moon', labelPt: 'Dormindo numa lua', rarity: 'legendary' },
  { id: 'dream-between-stars', emoji: '✨', labelEn: 'Drifting between stars', labelPt: 'Boiando entre estrelas', rarity: 'legendary' },
  { id: 'dream-aurora', emoji: '🌌', labelEn: 'Under the aurora', labelPt: 'Sob a aurora', rarity: 'legendary' },
  { id: 'dream-whale-sky', emoji: '🐋', labelEn: 'Riding a sky whale', labelPt: 'Montado numa baleia do céu', rarity: 'legendary' },
  { id: 'dream-silver-tree-blood-lake', emoji: '🌳', labelEn: 'Beneath the silver tree', labelPt: 'Sob a árvore de prata', rarity: 'legendary' },

  // -------------------------------------------------------------------------
  // SONHOS SAZONAIS (`utils/seasons.ts`) — três por estação, um de cada
  // raridade, para que nenhuma faixa fique parada enquanto as outras crescem.
  //
  // **Eles vivem AQUI, no mesmo catálogo, e nunca saem dele.** Não existe uma
  // segunda lista "sazonal" nem um filtro por data em lugar nenhum: a estação
  // mexe SÓ no peso do sorteio. É por isso que fechar o Dex continua sendo
  // possível em qualquer época do ano, e é a diferença entre calendário e
  // battle pass.
  // -------------------------------------------------------------------------

  // 🌱 Estação do Broto (mar–mai)
  { id: 'dream-dew-sprout', emoji: '🌱', labelEn: 'Tucked under a sprout', labelPt: 'Abrigado debaixo de um broto', rarity: 'common', season: 'season-sprout' },
  { id: 'dream-paper-kite', emoji: '🪁', labelEn: 'Tangled in a kite string', labelPt: 'Enroscado na linha da pipa', rarity: 'rare', season: 'season-sprout' },
  { id: 'dream-mossy-stone', emoji: '🍃', labelEn: 'Asleep on a mossy stone', labelPt: 'Dormindo numa pedra de musgo', rarity: 'legendary', season: 'season-sprout' },

  // 🔥 Estação da Brasa (jun–ago)
  { id: 'dream-quilt-fort', emoji: '🧶', labelEn: 'Inside a blanket fort', labelPt: 'Dentro de um forte de cobertor', rarity: 'common', season: 'season-ember' },
  { id: 'dream-ember-circle', emoji: '🪵', labelEn: 'Warm in the ember circle', labelPt: 'Quentinho na roda de brasa', rarity: 'rare', season: 'season-ember' },
  { id: 'dream-firefly-jar', emoji: '🪔', labelEn: 'Lit by a jar of fireflies', labelPt: 'À luz de um pote de vaga-lumes', rarity: 'legendary', season: 'season-ember' },

  // 🌊 Estação da Maré (set–nov)
  { id: 'dream-paper-umbrella', emoji: '☂️', labelEn: 'Under a paper umbrella', labelPt: 'Sob um guarda-chuva de papel', rarity: 'common', season: 'season-tide' },
  { id: 'dream-sea-glass', emoji: '🫧', labelEn: 'Counting sea glass', labelPt: 'Contando vidrinhos do mar', rarity: 'rare', season: 'season-tide' },
  { id: 'dream-storm-lantern', emoji: '🌊', labelEn: 'Lulled by the storm lantern', labelPt: 'Embalado pela lanterna da tempestade', rarity: 'legendary', season: 'season-tide' },

  // ✨ Estação Estrelada (dez–fev)
  { id: 'dream-comet-tail', emoji: '☄️', labelEn: 'Curled in a comet tail', labelPt: 'Enroscado na cauda de um cometa', rarity: 'common', season: 'season-starlit' },
  { id: 'dream-planetarium', emoji: '🔭', labelEn: 'Dozing in a planetarium', labelPt: 'Cochilando num planetário', rarity: 'rare', season: 'season-starlit' },
  { id: 'dream-snowglobe', emoji: '🔮', labelEn: 'Dreaming inside a snow globe', labelPt: 'Sonhando dentro de um globo de neve', rarity: 'legendary', season: 'season-starlit' },
] as const;
