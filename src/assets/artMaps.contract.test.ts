import { FLASK_KEY } from '../utils/potionCosts';
/**
 * CONTRATO mapa-de-arte → arquivo — a fronteira `id do domínio ↔ PNG`.
 *
 * O `assets.contract.test.ts` abre PNG e mede pixel; este NÃO abre imagem
 * nenhuma. Ele fecha o buraco que aquele deixa: um mapa `*Art.ts` cuja CHAVE é
 * um id do jogo (conquista, linha, cenário, comida, sonho, achado, mobília) e
 * cujo VALOR é um arquivo que pode não existir. Import estático que falta
 * quebra o build; chave que falta num `import.meta.glob` **não quebra nada** —
 * o consumidor recebe `undefined` e desenha nada, em silêncio (o achado das
 * 924 auras com chave errada em 20/09/2026 nasceu exatamente assim).
 *
 * Três direções, por mapa:
 *  (a) todo id do DOMÍNIO tem arte (id → arquivo);
 *  (b) toda arte na pasta do glob é alcançada por algum id (arquivo → id);
 *  (c) todo `import x from '../assets/...'` dos `*Art.ts` resolve em disco.
 *
 * QA Rodada 2 (22/09/2026). Autoverificação: um id inventado tem de devolver
 * `undefined` — se devolvesse arte, o mapa estaria mentindo.
 */
import { premiumKey } from '../utils/premiumFood';
import { NEUTRAL_FOOD_EMOJI } from '../constants/labels';
import { potionKey, POTION_ELEMENT_IDS } from '../utils/elementPotion';
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

import { ACHIEVEMENT_IDS, EMBLEMAS_SEM_ARTE } from '../utils/achievements';
import { emblemArt, EMBLEM_COUNT } from '../utils/emblemArt';
import { DUNGEON_LINE_NAMES } from '../utils/sprites';
import { lineIcon, LINE_ICON_COUNT } from '../utils/lineIcons';
import { RESET_POINTS_EMOJI } from '../utils/betaResetGrant';
import { LINE_FULL_ART, lineFullSprite } from '../utils/lineFullArt';
import { DUELO_OPONENTE_ART, dueloOponenteArt } from '../utils/dueloArt';
import { PET_BACKGROUNDS } from '../utils/backgrounds';
import { FOOD_BY_CATEGORY, FRUIT_FOOD, fruitKey, type FruitSpecies } from '../constants/labels';
import { CHIP_EMOJI, BIG_CHIP_EMOJI, PRISM_CHIP_EMOJI, TRIPLE_CHIP_EMOJI, REDUCE_CHIP_EMOJI, HEART_ITEM_EMOJI, GLITCHTAMA_EMOJI, SPARK_ITEM_EMOJI, ALL_SHOP_ITEMS, isDreamReward } from '../utils/shop';
import { ITEM_ART, BOSS_SHARD_KEY, EXTRA_MATERIAL_ART } from '../utils/itemArt';
import { EXTRA_MATERIALS } from '../utils/materialGuide';
import { DREAM_CATALOG } from '../utils/restWindow';
import { DREAM_ART } from '../utils/dreamArt';
import { ADVENTURE_CATALOG } from '../utils/adventure';
import { ADVENTURE_ART } from '../utils/adventureArt';
import { REGIONS } from '../data/travessiasCatalog';
import { DECOR_ART } from '../utils/decorArt';
import { elementIcon } from '../utils/elementIconArt';
import { rogueBonusIcon, rogueBonusArtKeys, ROGUE_BONUS_ICON_KEY } from '../utils/rogueBonusArt';
import { BONUS_KINDS } from '../utils/rogueDungeonSave';
import { DISH_SPECIAL_ITEMS } from '../utils/dishItems';

const SRC = path.resolve(process.cwd(), 'src');
const ASSETS = path.join(SRC, 'assets');
const ls = (dir: string, re = /\.png$/) =>
  fs.readdirSync(path.join(ASSETS, dir)).filter(f => re.test(f)).map(f => f.replace(/\.png$/, ''));

describe('emblemas — ACHIEVEMENT_IDS ↔ assets/soulmon/emblems', () => {
  it('(a) toda conquista tem emblema', () => {
    const sem = ACHIEVEMENT_IDS.filter(id => !emblemArt(id) && !EMBLEMAS_SEM_ARTE.includes(id));
    expect(sem, `conquistas sem emblema: ${sem.join(', ')}`).toEqual([]);
  });
  it('(b) nenhum emblema órfão na pasta', () => {
    const orfaos = ls('soulmon/emblems').filter(f => !(ACHIEVEMENT_IDS as readonly string[]).includes(f));
    expect(orfaos, `emblemas sem conquista: ${orfaos.join(', ')}`).toEqual([]);
    expect(EMBLEM_COUNT).toBe(ACHIEVEMENT_IDS.length - EMBLEMAS_SEM_ARTE.length);
  });
});

describe('ícones de linha — DUNGEON_LINE_NAMES × 4 tiers × 2 tamanhos ↔ assets/soulmon/lines/icons', () => {
  const TIERS = ['rookie', 'champion', 'ultimate', 'mega'] as const;
  const SIZES = [32, 64] as const;
  it('(a) toda linha tem os 8 ícones', () => {
    const faltam: string[] = [];
    for (const line of Object.keys(DUNGEON_LINE_NAMES))
      for (const tier of TIERS) for (const size of SIZES)
        if (!lineIcon(line, tier, size)) faltam.push(`${line}:${tier}:${size}`);
    expect(faltam, `ícones faltando: ${faltam.join(', ')}`).toEqual([]);
  });
  it('(b) a pasta tem exatamente linhas × 4 × 2 e nenhum arquivo fora do padrão', () => {
    const esperado = Object.keys(DUNGEON_LINE_NAMES).length * TIERS.length * SIZES.length;
    expect(LINE_ICON_COUNT).toBe(esperado);
    const arquivos = ls('soulmon/lines/icons');
    expect(arquivos.length, 'arquivo na pasta que o regex do glob não lê').toBe(esperado);
    const linhas = new Set(Object.keys(DUNGEON_LINE_NAMES));
    const estranhos = arquivos.filter(f => !linhas.has(f.split('-')[0]));
    expect(estranhos, `ícones de linha inexistente: ${estranhos.join(', ')}`).toEqual([]);
  });
});

describe('miniaturas da loja — PET_BACKGROUNDS ↔ assets/backgrounds/thumbs', () => {
  it('(a)+(b) 1:1 entre cenário e miniatura', () => {
    const ids = Object.keys(PET_BACKGROUNDS).sort();
    const thumbs = ls('backgrounds/thumbs').sort();
    expect(thumbs).toEqual(ids);
  });
  it('(c) todo cenário PINTADO (`url(...)`) aponta para arquivo do bundle', () => {
    // Em vitest o import de PNG vira URL `/src/assets/...png`; conferimos que o arquivo existe.
    let pintados = 0;
    for (const [id, bg] of Object.entries(PET_BACKGROUNDS)) {
      const m = /url\(([^)]+)\)/.exec(bg.css);
      if (!m) continue;
      pintados++;
      const rel = m[1].replace(/^\/?(src\/)?/, '').split('?')[0];
      const abs = path.join(process.cwd(), 'src', rel);
      expect(fs.existsSync(abs), `${id}: ${m[1]} não resolve em disco`).toBe(true);
    }
    expect(pintados).toBeGreaterThan(0);
  });
});

describe('recursos extras da aba Materiais ↔ EXTRA_MATERIAL_ART', () => {
  it('todo EXTRA_MATERIALS tem arte, e nenhuma arte sobra', () => {
    const ids = EXTRA_MATERIALS.map(x => x.id).sort();
    expect(Object.keys(EXTRA_MATERIAL_ART).sort()).toEqual(ids);
  });
});

describe('itens — comidas e especiais ↔ ITEM_ART', () => {
  it('(a) toda comida de FOOD_BY_CATEGORY e todo especial tem arte', () => {
    const emojis = [
      ...Object.values(FOOD_BY_CATEGORY).map(f => f.emoji),
      ...Object.values(FOOD_BY_CATEGORY).map(f => premiumKey(f.emoji)), // comida premium (★) reusa a arte da base
      ...Object.values(CHIP_EMOJI), HEART_ITEM_EMOJI, GLITCHTAMA_EMOJI, SPARK_ITEM_EMOJI,
    ];
    const sem = emojis.filter(e => !ITEM_ART[e]);
    expect(sem, `itens sem arte: ${sem.join(' ')}`).toEqual([]);
  });
  it('(b) nenhuma arte de item sem item', () => {
    const conhecidos = new Set([
      ...Object.values(FOOD_BY_CATEGORY).map(f => f.emoji),
      ...Object.values(FOOD_BY_CATEGORY).map(f => premiumKey(f.emoji)), // comida premium (★) reusa a arte da base
      ...POTION_ELEMENT_IDS.map(potionKey), // Poção de Elemento: a arte é o ícone do elemento
      FLASK_KEY, // Frasco de Alma (30/11/2026): ingrediente de poção
      ...Object.keys(FRUIT_FOOD).flatMap(e => [1, 2, 3].map(t => fruitKey(e as FruitSpecies, t))), // fruto do Grove (14/12/2026)
      NEUTRAL_FOOD_EMOJI, // D-33: comida neutra do dia atípico (fora do FOOD_BY_CATEGORY)
      BOSS_SHARD_KEY, // Fragmento de Boss (moeda do save, não item de mochila): ícone da linha de resultado
      ...Object.keys(DISH_SPECIAL_ITEMS), // prato do Restaurante (`dish:<id>`, §455): item da pastinha com arte própria
      ...Object.values(CHIP_EMOJI), ...Object.values(BIG_CHIP_EMOJI), PRISM_CHIP_EMOJI, TRIPLE_CHIP_EMOJI, ...Object.values(REDUCE_CHIP_EMOJI), HEART_ITEM_EMOJI, GLITCHTAMA_EMOJI, SPARK_ITEM_EMOJI, RESET_POINTS_EMOJI, '🌟', // Golden Glitchtama; Zerador de Pontos do beta (betaResetGrant)
    ]);
    const orfaos = Object.keys(ITEM_ART).filter(k => !conhecidos.has(k));
    expect(orfaos).toEqual([]);
  });
});

describe('sonhos — DREAM_CATALOG ↔ DREAM_ART', () => {
  it('(a)+(b) 1:1', () => {
    const ids = DREAM_CATALOG.map(d => d.id).sort();
    expect(Object.keys(DREAM_ART).sort()).toEqual(ids);
    expect(ls('soulmon/dreams').sort()).toEqual(ids);
  });
});

describe('achados da aventura — ADVENTURE_CATALOG (+ postais das Travessias) ↔ ADVENTURE_ART', () => {
  it('(a)+(b) 1:1', () => {
    // Rodada 3 (30/09/2026): os 48 postais `trv-*` (chegada + achados de cada região,
    // `data/travessiasCatalog.ts`) entraram no MESMO mapa, arquivo `adv-trv-*.png`.
    const trv = REGIONS.flatMap(r => [r.arrival.id, ...r.finds.map(f => f.id)]);
    const ids = [...ADVENTURE_CATALOG.map(a => a.id), ...trv].sort();
    expect(Object.keys(ADVENTURE_ART).sort()).toEqual(ids);
    expect(ls('soulmon/adventures').sort()).toEqual([...ADVENTURE_CATALOG.map(a => a.id), ...trv.map(t => `adv-${t}`)].sort());
  });
});

describe('mobílias — SHOP_ITEMS kind=furniture ↔ DECOR_ART ↔ assets/decor', () => {
  const furn = ALL_SHOP_ITEMS.filter(i => i.kind === 'furniture').map(i => i.id).sort();
  it('(a) toda mobília da loja tem arte', () => {
    // as 9 decorações dos sonhos lendários esperam o PNG do ChatGPT (`dream-items/`); até lá o palco usa o ícone
    const sem = furn.filter(id => !DECOR_ART[id] && !isDreamReward({ id }));
    expect(sem, `mobílias sem arte: ${sem.join(', ')}`).toEqual([]);
  });
  it('(b) nenhuma arte de mobília sem item na loja', () => {
    const orfaos = Object.keys(DECOR_ART).filter(k => !furn.includes(k));
    expect(orfaos, `DECOR_ART sem item: ${orfaos.join(', ')}`).toEqual([]);
    const naPasta = ls('decor').filter(f => !Object.keys(DECOR_ART).includes(f));
    expect(naPasta, `PNG em assets/decor fora do mapa: ${naPasta.join(', ')}`).toEqual([]);
  });
});

describe('árvore completa das linhas — assets/soulmon/lines/full ↔ lineFullArt', () => {
  it('(b) todo PNG da pasta é alcançado por uma chave do mapa', () => {
    const orfaos = ls('soulmon/lines/full').filter(f => !LINE_FULL_ART[f]);
    expect(orfaos, `PNG em lines/full fora do mapa: ${orfaos.join(', ')}`).toEqual([]);
    expect(Object.keys(LINE_FULL_ART).length).toBe(ls('soulmon/lines/full').length);
  });
  it('(a) igni tem os 3 estágios × 3 galhos + o ultra', () => {
    for (const line of ['igni']) {
      for (const stage of ['champion', 'ultimate', 'mega'] as const) {
        for (const branch of ['power', 'harmony', 'benevolence'] as const) {
          expect(lineFullSprite(line, stage, branch), `${line}-${stage}-${branch}`).toBeTruthy();
        }
      }
      expect(lineFullSprite(line, 'ultra'), `${line}-ultra`).toBeTruthy();
    }
  });
  it('D-104: orrin, serah e nautilu (aposentadas) não têm arte aqui; astrase ainda não tem; id inventado devolve undefined', () => {
    for (const l of ['orrin', 'serah', 'nautilu', 'ignar', 'lumel']) expect(lineFullSprite(l, 'ultra'), l).toBeUndefined();
    expect(lineFullSprite('astrase', 'mega', 'power')).toBeUndefined();
    expect(lineFullSprite('zzz', 'champion', 'power')).toBeUndefined();
  });
});

describe('retratos de oponente do duelo — assets/soulmon/duelo ↔ dueloArt', () => {
  it('os 6 PNG da pasta são os 6 do mapa, e a escolha por chave é estável', () => {
    expect(ls('soulmon/duelo').length).toBe(DUELO_OPONENTE_ART.length);
    expect(new Set(DUELO_OPONENTE_ART).size).toBe(6);
    expect(dueloOponenteArt('amigo-1')).toBe(dueloOponenteArt('amigo-1'));
    expect(DUELO_OPONENTE_ART).toContain(dueloOponenteArt(123456));
  });
});

describe('(c) todo import estático de asset nos mapas `*Art.ts` resolve em disco', () => {
  it('nenhum caminho quebrado', () => {
    const mapas = fs.readdirSync(path.join(SRC, 'utils')).filter(f => /Art\.ts$/.test(f) || f === 'dungeonScenes.ts' || f === 'sprites.ts' || f === 'backgrounds.ts');
    const quebrados: string[] = [];
    for (const f of mapas) {
      const abs = path.join(SRC, 'utils', f);
      const s = fs.readFileSync(abs, 'utf8');
      for (const m of s.matchAll(/from\s+['"](\.{1,2}\/[^'"]+\.(?:png|webp|mp4|svg))['"]/g)) {
        if (!fs.existsSync(path.resolve(path.dirname(abs), m[1]))) quebrados.push(`${f}: ${m[1]}`);
      }
    }
    expect(quebrados).toEqual([]);
    expect(mapas.length).toBeGreaterThan(10);
  });
});

describe('bônus da incursão roguelike — BONUS_KINDS ↔ assets/soulmon/dungeon-rogue', () => {
  it('(a) todo bônus do jogo tem ícone e o ícone existe na pasta', () => {
    const sem = BONUS_KINDS.filter(k => !rogueBonusIcon(k));
    expect(sem, `bônus sem ícone: ${sem.join(', ')}`).toEqual([]);
    const chaves = new Set(ls('soulmon/dungeon-rogue').map(f => f.replace(/^bonus-/, '')));
    for (const k of BONUS_KINDS) expect(chaves.has(ROGUE_BONUS_ICON_KEY[k]), `${k}: arquivo bonus-${ROGUE_BONUS_ICON_KEY[k]}.png`).toBe(true);
  });
  it('(b) o glob enxerga a pasta inteira (12 ícones, estoque incluído) e nada fora do padrão', () => {
    const arquivos = ls('soulmon/dungeon-rogue');
    expect(arquivos.every(f => f.startsWith('bonus-')), 'arquivo que o regex do glob não lê').toBe(true);
    expect(rogueBonusArtKeys().sort()).toEqual(arquivos.map(f => f.replace(/^bonus-/, '')).sort());
    expect(arquivos.length).toBe(12);
  });
});

describe('autoverificação — id inventado não ganha arte', () => {
  it('os mapas por glob devolvem undefined para chave desconhecida', () => {
    expect(emblemArt('nao-existe' as never)).toBeUndefined();
    expect(lineIcon('zzz', 'rookie', 64)).toBeUndefined();
    expect(elementIcon('nao-existe')).toBeUndefined();
    expect(DREAM_ART['dream-nao-existe']).toBeUndefined();
    expect(rogueBonusIcon('nao-existe')).toBeUndefined();
  });
});
