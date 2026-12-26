/**
 * LOTE 4 dos elementos "curados" (05/11/2026, `planos/curados-novos.md`): os 6 que faltavam para Planta, Industrial e Fada deixarem
 * de parar em 2 componentes em `elementoCombinado` (§232, emenda). 3 trios e 3 quádruplos. Dados puros.
 * [número, slug = id do elemento, nome do Soulmon, elemento 1 (dominante: dá os golpes e a arte de reserva), elemento 2, elemento 3, (elemento 4)].
 * Números 262-267 (lote 3 = 246-261). Não existem no class-system vendorizado: a receita mora aqui.
 * Sem arte própria ainda: `enemyRosterArt.ts` cai para o rookie da criatura base do elemento dominante; ícone e FX entram por glob
 * (`elementos/el-<id>.png`, `fx-ataque/fx-<id>-*.png`) e a lista do que falta está em `docs/ASSETS-A-GERAR.md`.
 */
export type Lote4Row = readonly [string, string, string, string, string, string] | readonly [string, string, string, string, string, string, string];

export const COMBINADOS_LOTE4_DATA: ReadonlyArray<Lote4Row> = [
  ['262', 'clareira', 'Glaedryn', 'planta', 'luz', 'vida'],
  ['263', 'alto_forno', 'Furnarok', 'industrial', 'fogo', 'terra'],
  ['264', 'bencao_feerica', 'Blessylle', 'fada', 'luz', 'vida'],
  ['265', 'floresta_ancestral', 'Eldrowan', 'planta', 'terra', 'tempo', 'arcano'],
  ['266', 'colosso_blindado', 'Colossarm', 'industrial', 'eletricidade', 'vigor', 'marcial'],
  ['267', 'corte_feerica', 'Faecourt', 'fada', 'arcano', 'luz', 'som'],
];

/**
 * Os 19 elementos que JÁ existiam no roster (nº 193-211: 3 promovidos em 05/11/2026, 16 em 26/12/2026; `enemyRosterData.ts`, arte e ícone na main) e agora entram no catálogo curado.
 * Não geram roster (os `cmb193`..`cmb211` já existem, com 2 componentes nos golpes). Receita = a do motor (`vendor/class-system`).
 */
export const CURADOS_PROMOVIDOS_DATA: ReadonlyArray<readonly [string, string, ...string[]]> = [
  ['193', 'chama_demoniaca', 'fogo', 'vileza', 'morte'],
  ['194', 'paradoxo', 'tempo', 'arcano', 'morte'],
  ['195', 'big_bang', 'espaco', 'gravidade', 'tempo'],
  ['196', 'sinfonia', 'som', 'luz', 'vida'],
  ['197', 'furacao', 'agua', 'ar', 'eletricidade'],
  ['198', 'selva', 'agua', 'terra', 'vida'],
  ['199', 'abominacao', 'sombra', 'morte', 'vileza'],
  ['200', 'eclipse', 'luz', 'sombra', 'arcano'],
  ['201', 'reencarnacao', 'vida', 'morte', 'arcano'],
  ['202', 'sobrecarga', 'eletricidade', 'arcano', 'vigor'],
  ['203', 'ascensao', 'luz', 'vida', 'vigor'],
  ['204', 'nucleo', 'fogo', 'terra', 'eletricidade'],
  ['205', 'pestilencia', 'planta', 'morte', 'vileza'],
  ['206', 'maldicao', 'fada', 'sombra', 'vileza'],
  ['207', 'cyber', 'industrial', 'eletricidade', 'arcano'],
  ['208', 'avatar_de_guerra', 'marcial', 'vigor', 'arcano'],
  ['209', 'primordial', 'fogo', 'agua', 'terra', 'ar', 'eletricidade'],
  ['210', 'ciclo', 'vida', 'morte', 'luz', 'sombra'],
  ['211', 'nulo', 'fogo', 'agua', 'terra', 'ar', 'eletricidade', 'arcano', 'sombra', 'luz', 'vileza', 'morte', 'vida', 'vigor', 'marcial', 'tempo', 'som', 'gravidade', 'espaco', 'fada', 'industrial', 'planta'],
];
