/**
 * Ícones de UI em pixel art (minimal-ui, correção pós-F3) — o set do squad de
 * arte (`gpt_image_2 --background transparent`, alfa real conferido com
 * Pillow), mesma linguagem dos prédios e NPCs. Originais em
 * `E:/Soulmon-assets/iso-20260923/home/final/icones/` e
 * `.../home/ui/chip-moeda.png`; aqui recortados na bounding box do alfa e
 * reduzidos para 128px no lado maior (ícone exibido a 24–32 CSS px, 3× DPR
 * cabe folgado) — a moldura de moeda para 256×92. O build converte para WebP.
 *
 * Pasta `icones-ui/` e não `ui/`: `ui/` é o nome do kit 9-slice de botão
 * aposentado, e o guard `ZERO PNG` de `assets.contract.test.ts` mantém ESSA
 * pasta fora do repo. Aqui são ícones e uma moldura de texto, não botão.
 *
 * Fatias F1–F3 tinham usado glifos vetoriais (`NavGlyphs`) no lugar deles por
 * engano; estes são o material aprovado.
 */
import iconMapa from './mapa.png';
import iconHome from './home.png';
import iconItens from './itens.png';
import iconDormir from './dormir.png';
import iconBanho from './banho.png';
import iconAcoes from './acoes.png';
import iconEnviar from './enviar.png';
import iconHp from './hp.png';
import iconEnergia from './energia.png';
import chipMoeda from './chip-moeda.png';
import barrinhaSlot from './barrinha-slot-bronze.png';
import barrinhaFaixa from './barrinha-faixa-fundo.png';
// Rodada 3 (30/09/2026, aprovada pelo dono): a mochila do passeio (32², ao pé do pet)
// e o sol de "Acordar" (128²), no lugar do emoji 🎒 e do glifo `wb_sunny`.
import iconMochila from './mochila.png';
import iconAcordar from './sol-acordar.png';
// Rodada 3, leva `extras` (22 ícones). Ver os mapas no fim do arquivo.
import ceuSol from './ceu-sol.png';
import ceuLuaNova from './ceu-lua-nova.png';
import ceuLuaCrescente from './ceu-lua-crescente.png';
import ceuLuaQuarto from './ceu-lua-quarto.png';
import ceuLuaGibosa from './ceu-lua-gibosa.png';
import ceuLuaCheia from './ceu-lua-cheia.png';
import masmorraPorta from './masmorra-porta.png';
import masmorraBauFechado from './masmorra-bau-fechado.png';
import masmorraBauAberto from './masmorra-bau-aberto.png';
import masmorraEscada from './masmorra-escada.png';
import moedaBits from './moeda-bits.png';
// 24/11/2026: a Honra "B compacta" (alfa real; 64 é o arquivo único da chave, como os demais ícones de moeda).
import moedaEmblema from './icone-honra-B-compacta-64.png';
import moedaCreditos from './moeda-creditos.png';
import atributoPoder from './atributo-poder.png';
import atributoHarmonia from './atributo-harmonia.png';
import atributoBenevolencia from './atributo-benevolencia.png';
import atributoHabilidade from './atributo-habilidade.png';
// 04/10/2026 (bloco 40 do dono): o "?" de quest em pixel, ouro com faísca turquesa, 96².
import iconQuest from './quest.png';
// 05/10/2026: o "!" de quest, a mesma linha do "?" (ouro, faísca turquesa), 96².
import iconQuestExclamacao from './quest-exclamacao.png';
import rankMadeira from '../ranks/rank-madeira.png';
import rankBronze from '../ranks/rank-bronze.png';
import rankPrata from '../ranks/rank-prata.png';
import rankOuro from '../ranks/rank-ouro.png';
import rankPlatina from '../ranks/rank-platina.png';
import rankDiamante from '../ranks/rank-diamante.png';
import rankMestre from '../ranks/rank-mestre.png';
import rankGraoMestre from '../ranks/rank-grao-mestre.png';

export const UI_ICON_ART = {
  mapa: iconMapa,
  home: iconHome,
  itens: iconItens,
  dormir: iconDormir,
  banho: iconBanho,
  acoes: iconAcoes,
  enviar: iconEnviar,
  hp: iconHp,
  energia: iconEnergia,
  mochila: iconMochila,
  acordar: iconAcordar,
} as const;

export type UiIconArt = keyof typeof UI_ICON_ART;

/**
 * O "?" de QUEST (missão escolhida, esperando o "Fiz"): `MissionMark`, `MissionsLink` e a aba Missões do
 * Torneio. O "!" (missões para escolher) é `QUEST_EXCLAMACAO_ART` desde 05/10/2026 (antes, o glifo `exclamation`).
 */
export const QUEST_ART: string = iconQuest;
export const QUEST_EXCLAMACAO_ART: string = iconQuestExclamacao;

/** Moldura de pílula (cobre + cristais), 256×92, para 9-slice via
 *  `border-image`. Fatias medidas por amostragem de pixel: tampa lateral
 *  ~48px (cristais), borda de cima 18, de baixo 18. */
export const CHIP_MOEDA_ART = chipMoeda;

/** BARRINHA DO TOPO (24/11/2026, P6): a faixa fina fixa com Corações, Energia, Créditos, Honra e Bits (`components/nav/TopStatusBar.tsx`). Arte @2x (o PNG é o dobro
 *  do CSS): `slot` = a bordinha de bronze de cada valor, 132×56 (9-slice horizontal, tampas de 20 px = 10 CSS px); `faixa` = o fundo, 824×80 (fio de cobre + turquesa
 *  embaixo). Os dois entram pelo `url()` de `.sm2-topbar*` no index.css; o export mantém o par à vista do contrato de assets. */
export const TOPBAR_ART = { slot: barrinhaSlot, faixa: barrinhaFaixa } as const;
export const CHIP_MOEDA_SLICE = { top: 18, right: 48, bottom: 18, left: 48 } as const;

/**
 * Insígnias das faixas do Torneio, por `id` de `utils/tournamentTiers.ts`. Consumidor: o card "Sua faixa" do
 * `TournamentPage`, que cai no glifo Material (`Icon`, sem box) quando a faixa não tem arte.
 *
 * VAZIO desde a rodada 7 / A1 (04/10/2026): as faixas viraram Madeira→Mestre e as 5 insígnias antigas (aro de
 * cobre, tema Semente→Lendário, `insignia-faixa-*.png`, ainda em disco) não casam mais; as 7 faixas usam o
 * glifo. Arte nova de metal por faixa = prompt P3 do dono (`docs/AJUSTES-RODADA-7-2026-10-04.md`).
 */
export const TIER_INSIGNIA_ART: Partial<Record<string, string>> = {
  // Rodada 5 (03/11/2026): os 6 brasões de metal (`ranks/rank-<faixa>.png`, fatiados de `folha-ranks.png`); Mestre e Grão-Mestre entraram em 29/11/2026.
  madeira: rankMadeira, bronze: rankBronze, prata: rankPrata, ouro: rankOuro, platina: rankPlatina, diamante: rankDiamante,
  mestre: rankMestre, 'grao-mestre': rankGraoMestre,
};

/** Céu do visor (64²): sol + 5 fases da lua. ⚠️ SEM CHAMADA (30/09/2026): nenhum visor
 *  desenha céu/fase da lua hoje — a arte espera o consumidor. */
export const SKY_ART = {
  sol: ceuSol,
  'lua-nova': ceuLuaNova,
  'lua-crescente': ceuLuaCrescente,
  'lua-quarto': ceuLuaQuarto,
  'lua-gibosa': ceuLuaGibosa,
  'lua-cheia': ceuLuaCheia,
} as const;

/** Masmorra (96²): porta, baú fechado/aberto, escada. ⚠️ SEM CHAMADA (30/09/2026): a
 *  `DungeonGame` não tem porta, baú nem escada desenhados hoje. */
export const DUNGEON_PROP_ART = {
  porta: masmorraPorta,
  'bau-fechado': masmorraBauFechado,
  'bau-aberto': masmorraBauAberto,
  escada: masmorraEscada,
} as const;

/** Moedas (64²). ⚠️ SEM CHAMADA: desde 19/10/2026 os Bits têm ícone, mas via `BitsIcon`/`BitsAmount`
 *  (vetorial, REGISTRO §105 revogado pela D-62), não por este PNG; Honra/Créditos ficam na UI de
 *  sistema, que é vetorial (D2).
 *  EXCEÇÃO (18/11/2026): `creditos` (256², diamante turquesa com chama da alma) TEM chamada: `components/ui/CreditIcon.tsx`, em todos os pontos de Créditos.
 *  `emblema` é a Honra "B compacta" (`HonorIcon`: pílulas, Torneio, Mercado, resultado) — a moeda do Torneio (campo `emblems`, rótulo "Honra"/"Honor" na UI). */
export const CURRENCY_ART = {
  bits: moedaBits,
  emblema: moedaEmblema,
  creditos: moedaCreditos,
} as const;

/** Atributos (64², medalhão redondo). ⚠️ SEM CHAMADA (30/09/2026). Se um dia virarem
 *  ícone solto, a regra "ícone nunca dentro de box" (manual 04 §5.4) pede recortar só o
 *  símbolo do medalhão. */
export const ATTRIBUTE_ART = {
  power: atributoPoder,
  harmony: atributoHarmonia,
  benevolence: atributoBenevolencia,
  habilidade: atributoHabilidade,
} as const;

// Beta-2 (14/10/2026, escolhidos pelo dono): fome em carne no osso (3 estados), ícone do Pedra-papel-tesoura e a placa de madeira (9-slice).
export { default as fomeCheio } from './fome-cheio.png';
export { default as fomeMedio } from './fome-medio.png';
export { default as fomeFaminto } from './fome-faminto.png';
export { default as iconePpt } from './ppt.png';
export { default as placaMadeira } from './placa-madeira.png';

// Arte P2 (14/10/2026, Higgsfield gpt_image_2_5 flare, alfa real, 64²): atributo principal e forma de ataque da folha do Perfil.
// Silhuetas próprias (sem raio, escudo nem punho, que têm outro dono): bíceps, toco com raízes, pena; lâmina curta e arco com seta.
export { default as perfilForca } from './perfil-forca.png';
export { default as perfilResistencia } from './perfil-resistencia.png';
export { default as perfilAgilidade } from './perfil-agilidade.png';
export { default as perfilAtaqueCorpo } from './perfil-ataque-corpo.png';
export { default as perfilAtaqueDistancia } from './perfil-ataque-distancia.png';

// P1-09 (28/10/2026, aprovado pelo dono; ChatGPT, alfa binário em 128, 128²): glifos da pasta e da luz do display. Em uso desde 30/10/2026 nos botões Mochila e Dormir do CompanionHUD.
// Lista de Amigos (pedido do dono, 24/11/2026): aperto de mãos = dar presente (20 Bits); bandeira = duelo amistoso (treino com amigo). 96², alfa real.
export { default as amigosPresente } from './amigos-presente.png';
export { default as amigosDueloAmistoso } from './amigos-duelo-amistoso.png';
export { default as pastaGlifo } from './pasta.png';
export { default as pastaAbertaGlifo } from './pasta-aberta.png';
export { default as displayLuzAcesa } from './display-luz-acesa.png';
export { default as displayLuzApagada } from './display-luz-apagada.png';
