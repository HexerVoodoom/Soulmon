import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  DUNGEON_LINE_SPRITES, DUNGEON_LINE_NAMES, getDungeonEnemySprite,
  RETIRED_LINE_IDS, RETIRED_LINE_STAND_IN, resolveArtLineId, getSpriteForStage, STARTER_SPRITES,
} from './sprites';
import { PREMADE_CHARACTERS } from './monetization';
import { STARTER_IDS, STARTER_NAMES } from './sprites';
import { LIBRARY_NPCS } from './libraryNpcs';
import { SHADOW_SLOTS } from './nightmareShadows';

/**
 * WP4.9 — o roster da masmorra é `DUNGEON_LINE_SPRITES` (linhas NOSSAS — 6 até
 * 15/09/2026, 9 desde que igni/nautilu/astrase entraram na pré-seleção, D1).
 *
 * ⚠️ Este arquivo importava `LEGACY_FORM_TIERS` para provar que o sorteio não
 * a usava. A tabela foi APAGADA em 07/09/2026: eram 57 ids de espécie de outra
 * franquia que iam no bundle de produção, justificados por uma compatibilidade
 * de save para jogadores que nunca existiram (o dono confirmou que ninguém
 * usou o app em produção).
 *
 * O guard ficou mais forte por causa disso: em vez de provar que UMA função
 * não lê UMA tabela, ele varre o `src/` inteiro atrás dos nomes. É a regra do
 * `CLAUDE.md` ("nada de terceiro entra no bundle") virando teste — antes ela
 * era só uma frase, e a tabela viveu meses debaixo dela.
 */
describe('roster da masmorra (WP4.9)', () => {
  const lines = Object.keys(DUNGEON_LINE_SPRITES);

  it('tem exatamente 4 linhas (sem orrin/serah/nautilu/ignar/lumel), cada uma com as 4 artes = 16 artes', () => {
    expect(lines).toHaveLength(4);
    expect(lines.length * 4).toBe(16);
    for (const l of lines) {
      for (const stage of ['rookie', 'champion', 'ultimate', 'mega'] as const) {
        expect(typeof DUNGEON_LINE_SPRITES[l][stage]).toBe('string');
      }
    }
  });

  it('getDungeonEnemySprite só devolve linhas nossas, com nome, para todo tier', () => {
    for (const tier of ['baby-i', 'baby-ii', 'rookie', 'champion', 'ultimate', 'mega', 'ultra']) {
      for (let i = 0; i < 30; i++) {
        const e = getDungeonEnemySprite(tier);
        expect(lines).toContain(e.line);
        expect(e.name.length).toBeGreaterThan(0);
      }
    }
  });

  it('excludeLine tira a linha do jogador do sorteio', () => {
    for (let i = 0; i < 50; i++) expect(getDungeonEnemySprite('rookie', 'igni').line).not.toBe('igni');
  });
});

/** Amostra dos nomes que estavam em `LEGACY_FORM_TIERS`. Não é a lista toda
 *  de propósito — a lista toda em teste é a lista toda no repositório. */
const NOMES_DE_FRANQUIA = [
  'agumon', 'gabumon', 'greymon', 'garurumon', 'patamon', 'veemon', 'tapirmon',
  'salamon', 'gatomon', 'angemon', 'angewomon', 'devimon', 'ladydevimon',
  'imperialdramon', 'gaioumon', 'mastemon', 'ophanimon', 'etemon', 'numemon',
];

describe('nada de terceiro entra no bundle', () => {
  /**
   * ⚠️ O guard olha o BUNDLE (`dist/`), não o fonte, e a diferença é o ponto:
   * comentário é apagado no build, então um comentário-lápide que CITA o nome
   * proibido (há vários, de propósito — é assim que se registra o que não pode
   * voltar) não é risco nenhum. O que vai para a Cloudflare e para a Play
   * Store é o `.js` compilado, e é ele que precisa estar limpo.
   *
   * `dist/` é commitado (ver CLAUDE.md), e o gate manda rodar `npm run build`
   * antes de todo commit — então o artefato aqui é sempre o do commit atual.
   */
  const bundles = (() => {
    try {
      return readdirSync('dist/assets')
        .filter(f => f.endsWith('.js'))
        // 06/10/2026 (decisão do dono): o chunk do pool do bestiário é o corpus
        // do Besti-rio- sem allowlist de PI — única exceção. Ver
        // `bestiary/bundleSemFranquia.contract.test.ts`, que prende a exceção a um chunk.
        .filter(f => !/^pool-[A-Za-z0-9_-]+\.js$/.test(f))
        .map(f => join('dist/assets', f));
    } catch {
      return [];
    }
  })();

  it('existe bundle para conferir', () => {
    // Sem isto, o teste passaria vazio e diria "limpo" sobre nada.
    expect(bundles.length).toBeGreaterThan(0);
  });

  it('nenhum nome de franquia foi servido ao usuário', () => {
    const achados: string[] = [];
    for (const arquivo of bundles) {
      const texto = readFileSync(arquivo, 'utf8').toLowerCase();
      for (const nome of NOMES_DE_FRANQUIA) {
        // `\b` não basta: "soulmon" contém "mon" e o bundle é minificado.
        if (new RegExp(`\\b${nome}\\b`).test(texto)) achados.push(`${arquivo}: ${nome}`);
      }
    }
    expect(achados).toEqual([]);
  });

  it('e nenhum sprite da franquia sobrou no APK', () => {
    // Outra ÁRVORE, e foi por isso que ela passou meses despercebida: o
    // `Attributions.md` declarava que a arte da Bandai "saiu tudo", e tinha
    // saído só do bundle web. `android/res/drawable` guardava 40 sprites, e
    // `resolveSprite` caía em `triceramon_dot` para TODO usuário, sempre.
    const drawables = readdirSync('android/app/src/main/res/drawable');
    const proibidos = drawables.filter(f =>
      NOMES_DE_FRANQUIA.some(n => f.toLowerCase().includes(n)));
    expect(proibidos).toEqual([]);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
/**
 * O SUFIXO `-mon` NÃO VOLTA — e agora a regra é executável.
 *
 * O `CLAUDE.md` proíbe sufixo fixo `-mon` em nome de criatura desde a limpeza
 * da herança: prefixo somado a sufixo fixo é o que soletra nome de franquia
 * alheia (War + -mon = WarGreymon; Omni + -mon = Omnimon, que é a própria
 * fusão dos três Megas — exatamente o conceito do Ultra aqui). A regra estava
 * só escrita, e o produto a contradizia: os três personagens prontos se
 * chamavam Pyrakamon, Akashaoimon e Nimbratamon. Achado na sessão de QA de
 * 08/09/2026; o dono decidiu que a regra vale para eles também.
 *
 * Comentário não impede reincidência — este teste impede.
 */
describe('nenhum nome de criatura leva sufixo fixo `-mon`', () => {
  const proibido = (nome: string) => /mon$/i.test(nome.trim());

  it('as linhas de sprite (o dono dos nomes)', () => {
    const ruins = Object.entries(DUNGEON_LINE_NAMES)
      .filter(([, nome]) => proibido(nome))
      .map(([id, nome]) => `${id} → ${nome}`);
    expect(ruins).toEqual([]);
  });

  it('os personagens prontos e os NPCs da Biblioteca LEEM do dono, não repetem', () => {
    // Se alguém reintroduzir a string à mão em vez de ler `DUNGEON_LINE_NAMES`,
    // o nome pode divergir sem nada ficar vermelho — foi assim que os três
    // acabaram escritos em três arquivos. Este caso amarra os três.
    // 07/10/2026: os pré-prontos são os 5 INICIAIS, e o dono do nome deles é
    // `STARTER_NAMES` (os 6 antigos seguem em `DUNGEON_LINE_NAMES`, como linhas da masmorra).
    expect(PREMADE_CHARACTERS.map(c => c.name))
      .toEqual(STARTER_IDS.map(id => STARTER_NAMES[id]));
    expect(LIBRARY_NPCS.map(n => n.petName))
      .toEqual([STARTER_NAMES.meteoro, STARTER_NAMES.alento, STARTER_NAMES.nascente]);
    for (const c of PREMADE_CHARACTERS) expect(proibido(c.name)).toBe(false);
    for (const n of LIBRARY_NPCS) expect(proibido(String(n.petName))).toBe(false);
  });

  it('o `id` das linhas NÃO mudou — ele resolve sprite, save e arquivo de arte', () => {
    // O rótulo é cosmético; o id não é. Trocar um id renomearia arquivo de
    // arte e quebraria todo save com `demoCharacterId`.
    // 15/09/2026: +igni/nautilu/astrase (D1) — acrescentar é permitido, renomear não.
    // D-78 (19/10/2026): orrin/serah/nautilu aposentadas — SAIR do roster é permitido (R4 do dono), renomear não.
    expect(Object.keys(DUNGEON_LINE_SPRITES).sort())
      .toEqual(['astrase', 'igni', 'kaelen', 'thalindra']); // 20/10/2026: ignar/lumel saíram
  });

  it('D-78: as 3 linhas aposentadas não aparecem em NENHUMA lista visível (arte nem nome)', () => {
    for (const id of RETIRED_LINE_IDS) {
      expect(DUNGEON_LINE_SPRITES[id], id).toBeUndefined();
      expect(DUNGEON_LINE_NAMES[id], id).toBeUndefined();
    }
    for (let i = 0; i < 200; i++) expect(RETIRED_LINE_IDS).not.toContain(getDungeonEnemySprite('mega').line);
    // sombras do Pesadelo e NPCs da Biblioteca: nenhuma linha aposentada, e o NPC não se chama Akashai/Serah/Nautil
    for (const slot of SHADOW_SLOTS.flat()) expect(RETIRED_LINE_IDS, slot.id).not.toContain(slot.line);
    for (const n of LIBRARY_NPCS) expect(['Akashai', 'Serah', 'Nautil']).not.toContain(n.petName);
  });

  it('D-78: id aposentado em save/perfil antigo segue VÁLIDO, mas desenha o inicial de reserva', () => {
    for (const id of RETIRED_LINE_IDS) {
      const reserva = RETIRED_LINE_STAND_IN[id];
      expect(resolveArtLineId(id)).toBe(reserva);
      for (const stage of ['rookie', 'champion', 'ultimate', 'mega', 'ultra']) {
        expect(getSpriteForStage(stage, id), `${id}:${stage}`).toBe(STARTER_SPRITES[reserva]);
      }
    }
    expect(resolveArtLineId('ignar')).toBe('meteoro'); // 20/10/2026
    expect(resolveArtLineId('lumel')).toBe('alento');
    expect(resolveArtLineId('igni')).toBe('industrial'); // 26/12/2026: linha de boss
    expect(resolveArtLineId(undefined)).toBeUndefined();
  });
});

/**
 * D-104 (20/10/2026) — RÉGUA: nenhuma tela desenha arte DEFASADA. A árvore genérica (gato-coruja) e as formas das linhas aposentadas
 * saíram do repositório; o piso de quem não tem linha nem sprite próprio é um INICIAL atual. Esta régua reprova a volta de qualquer um.
 */
describe('D-104: arte defasada reprovada em todo o app', () => {
  const ASSETS = join(__dirname, '..', 'assets', 'soulmon');
  const SRC_DIR = join(__dirname, '..');
  const todos = (dir: string, out: string[] = []): string[] => {
    for (const n of readdirSync(dir)) {
      const p = join(dir, n);
      if (statSync(p).isDirectory()) todos(p, out); else out.push(p);
    }
    return out;
  };

  it('os 11 PNG da árvore genérica não existem mais em assets/soulmon', () => {
    const genericos = readdirSync(ASSETS).filter(f => /^(rookie|ultra|(champion|ultimate|mega)-(power|harmony|benevolence))\.png$/.test(f));
    expect(genericos).toEqual([]);
  });

  it('nenhum arquivo de arte das linhas aposentadas (orrin/serah/nautilu/ignar/lumel) em assets/soulmon', () => {
    const velhos = todos(ASSETS).filter(f => /(^|[\/])(orrin|serah|nautilu|ignar|lumel)-[^\/]*\.png$/.test(f));
    expect(velhos).toEqual([]);
  });

  it('nenhum código importa a árvore genérica nem `SOULMON_SPRITES`', () => {
    const ruins: string[] = [];
    for (const f of todos(SRC_DIR)) {
      if (!/\.(ts|tsx)$/.test(f) || /\.test\./.test(f)) continue;
      const src = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      if (/assets\/soulmon\/(rookie|ultra|(champion|ultimate|mega)-(power|harmony|benevolence))\.png/.test(src) || /\bSOULMON_SPRITES\b/.test(src)) ruins.push(f);
    }
    expect(ruins).toEqual([]);
  });

  it('todo PNG de assets/soulmon/lines/*.png é importado por sprites.ts (nenhuma arte de linha órfã)', () => {
    const fonte = readFileSync(join(SRC_DIR, 'utils', 'sprites.ts'), 'utf8');
    const orfaos = readdirSync(join(ASSETS, 'lines')).filter(f => f.endsWith('.png') && !fonte.includes(`lines/${f}`));
    expect(orfaos).toEqual([]);
  });

  it('sem linha de arte (jogador sem demoCharacterId, id legado, ramo da árvore) → SEMPRE um inicial atual, estável por estágio', () => {
    const iniciais = new Set(Object.values(STARTER_SPRITES));
    for (const st of ['rookie', 'champion-power', 'champion-harmony', 'ultimate-benevolence', 'mega-power', 'ultra', 'agumon', 'xyz-123']) {
      const a = getSpriteForStage(st);
      expect(iniciais.has(a), st).toBe(true);
      expect(getSpriteForStage(st)).toBe(a);
      expect(getSpriteForStage(st, undefined, 256)).toBe(a);
    }
  });
});
