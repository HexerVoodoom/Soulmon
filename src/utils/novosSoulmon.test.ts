import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { NOVOS_SOULMON, FORMAS_ALTAS_ART, novoSoulmonOfStage, novoPreferenceOfTier } from './novosSoulmon';
import { NOVOS_DATA, FORMAS_ALTAS, pickNovo } from './novosSoulmonData';
import { LEGADO_DATA } from './enemyRosterLegado.data';
import { COMBINADOS_LOTE5_DATA } from './elementosLote5.data';
import { buildArenaRound, ARENA_ROUNDS } from './arena';
import { buildDungeonWave, LADDER_TIERS } from './dungeon';
import { DUNGEON_LINE_NAMES, DUNGEON_LINE_SPRITES } from './sprites';
import { VISUAL_ELEMENTS, fxElementId, elementStrikeForm, dungeonEnemyElement, dungeonFoeSpecialLabel, familiaDoNomeInimigo } from './combatFx';
import { mulberry32 } from './combate/rng';
import { maxFoeStage, stageForFoeHp } from './estagioPorHp';

const DIR = join(process.cwd(), 'src/assets/soulmon/novos');

describe('os 20 novos Soulmon da masmorra (17 + fada/industrial/planta)', () => {
  it('um por elemento base, divisão 7/7/6, ids únicos', () => {
    expect(NOVOS_SOULMON).toHaveLength(20);
    expect([...NOVOS_SOULMON.map(n => n.element)].sort()).toEqual([...VISUAL_ELEMENTS].sort());
    const por = (l: string) => NOVOS_SOULMON.filter(n => n.line === l).length;
    expect([por('poder'), por('harmonia'), por('benevolencia')]).toEqual([7, 7, 6]);
    expect(new Set(NOVOS_SOULMON.map(n => n.id)).size).toBe(20);
  });

  it('nomes finais (renomeados), sem -mon, e ataques PT/EN preenchidos', () => {
    const nomes = NOVOS_SOULMON.flatMap(n => [n.name('rookie'), n.name('champion')]);
    for (const f of ['Gravul', 'Umbrae', 'Solion', 'Aurolion', 'Cirruwing', 'Voltrix']) expect(nomes).toContain(f);
    for (const old of ['Grava', 'Umbrat', 'Solleon', 'Auroram', 'Windhawk', 'Voltix']) expect(nomes).not.toContain(old);
    for (const n of NOVOS_SOULMON) {
      for (const nm of [n.name('rookie'), n.name('champion')]) expect(nm).not.toMatch(/mon$/i);
      for (const a of [n.basico, n.especial]) { expect(a.pt.length).toBeGreaterThan(2); expect(a.en.length).toBeGreaterThan(2); }
    }
  });

  it('arte 256² RGBA, 100 arquivos (20×5 formas) sem órfão, peso < 150 KB', () => {
    const files = readdirSync(DIR).filter(f => f.endsWith('.png'));
    expect(files).toHaveLength(100);
    for (const n of NOVOS_SOULMON) for (const st of ['rookie', 'champion', 'ultimate', 'mega', 'ultra']) expect(files).toContain(`${n.element}-${st}.png`);
    for (const f of files) {
      const b = readFileSync(join(DIR, f));
      expect(b.readUInt32BE(16)).toBe(256);
      expect(b.readUInt32BE(20)).toBe(256);
      expect(b[25]).toBe(6); // RGBA
      expect(b.length).toBeLessThan(150_000);
    }
  });

  it('todo elemento tem FX próprio (sem cair no neutro) e forma de golpe própria', () => {
    for (const n of NOVOS_SOULMON) {
      expect(fxElementId(n.element)).toBe(n.element); // inclusive planta/industrial (alias apagado em 27/10/2026)
      expect(elementStrikeForm(n.element, 'basica')).toBeTruthy();
    }
  });

  it('formas altas: as 20 têm ultimate/mega/ultra, com nome PT/EN (iguais), arte própria e sem colisão', () => {
    const todos = new Set<string>();
    for (const n of NOVOS_SOULMON) {
      expect(NOVOS_DATA.find(d => d.id === n.id)).toBeDefined();
      for (const st of ['ultimate', 'mega', 'ultra'] as const) {
        const nome = FORMAS_ALTAS[n.id]?.[st];
        expect(nome, `${n.id} ${st}`).toMatch(/^[A-Z][a-z]{4,14}$/);
        expect(n.name(st)).toBe(nome);
        expect(FORMAS_ALTAS_ART[n.id][st]).toBeTruthy();
        expect(n.sprite(st)).not.toBe(n.sprite('champion'));
        todos.add(nome!);
      }
      for (const nm of [n.rookie, n.champion]) todos.add(nm);
    }
    expect(todos.size).toBe(20 * 5);
    expect(new Set(Object.values(FORMAS_ALTAS_ART).flatMap(o => Object.values(o))).size).toBe(60);
  });

  it('a escada: slots rookie/champion/ultimate/mega = criaturas novas com elemento', () => {
    expect(LADDER_TIERS.map(t => novoPreferenceOfTier(t)[0])).toEqual(['rookie', 'rookie', 'rookie', 'champion', 'ultimate', 'mega']);
    expect(Object.keys(FORMAS_ALTAS)).toHaveLength(20);
    for (let seed = 1; seed <= 20; seed++) {
      // M10: a forma de ARTE do slot é limitada pelo level (`enemyRoster.ts`); level 30 libera a escada inteira.
      const wave = buildDungeonWave(1 + seed % 4, 'mega', mulberry32(seed), 30);
      // Coerência estágio × HP (11/11/2026): a forma do slot sobe até a faixa do HP real do inimigo (teto Mega: não há arte de Ultra).
      const slotForma = ['rookie', 'rookie', 'rookie', 'champion', 'ultimate', 'mega'] as const;
      const forma = wave.map((e, i) => { const m = maxFoeStage(slotForma[i], stageForFoeHp(e.foe.combatant.hp)); return (m === 'ultra' ? 'mega' : m) as 'rookie' | 'champion' | 'ultimate' | 'mega'; });
      wave.forEach((e, i) => {
        const n = novoSoulmonOfStage(e.stage);
        if (!n) { expect(e.stage, e.stage).toMatch(/^(cmb\d{3}-(rookie|champion|ultimate|mega)|[a-z]+-(rookie|champion|ultimate|mega))$/); return; } // combinado (M10; REGISTRO §437: formas de arte alta entram pela tabela)
        expect(n, e.stage).toBeDefined();
        expect(e.element).toBe(n.element);
        expect(e.name).toBe(n.name(forma[i]));
        expect(e.sprite).toBe(n.sprite(forma[i]));
        expect(dungeonEnemyElement(e)).toBe(n.element);
        // 16/11/2026 (REGISTRO §443): o nome da tabela da criatura vale só no dano direto; cura/escudo/buff/DoT/debuff levam o nome da FAMÍLIA
        const familia = familiaDoNomeInimigo(e.foe.special);
        if (!familia || familia === 'direct') {
          expect(dungeonFoeSpecialLabel(true, e, e.element, e.name)).toBe(n.especial.pt);
          expect(dungeonFoeSpecialLabel(false, e, e.element, e.name)).toBe(n.especial.en);
        } else {
          expect(dungeonFoeSpecialLabel(false, e, e.element, e.name)).not.toBe(n.especial.en);
        }
      });
    }
  });

  it('o valor (HP/poder) do encontro não mudou: só o sabor', () => {
    const a = buildDungeonWave(3, 'rookie', mulberry32(7));
    const b = buildDungeonWave(3, 'rookie', mulberry32(99));
    // o TIPO do especial varia com a criatura (REGISTRO §290); o valor (HP/poder) e a existência do especial não
    expect(a.map(e => ({ ...e.foe, special: !!e.foe.special }))).toEqual(b.map(e => ({ ...e.foe, special: !!e.foe.special })));
  });

  it('sem repetição: as criaturas novas da onda (6 slots) são todas diferentes', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const ids = buildDungeonWave(1, 'rookie', mulberry32(seed), 30).map(e => e.stage.split('-')[0]);
      expect(ids).toHaveLength(6);
      expect(new Set(ids).size, ids.join()).toBe(6);
    }
  });

  it('pickNovo: forma sem arte -> null; com `used` esgotado reaproveita', () => {
    const rng = () => 0.3;
    expect(pickNovo(['ultra', 'mega', 'champion'], new Set(), rng)!.stage).toBe('ultra');
    expect(pickNovo(['mega'], new Set(NOVOS_DATA.map(n => n.id)), rng)!.stage).toBe('mega');
    expect(pickNovo(['ultimate'], new Set(), () => 0)!.data.id).toBe(NOVOS_DATA[0].id);
    expect(pickNovo(['rookie'], new Set(NOVOS_DATA.map(n => n.id)), rng)).not.toBeNull();
  });

  it('Arena: inimigo é criatura nova, com o elemento dela, determinístico e sem repetir na rodada', () => {
    for (let seed = 1; seed <= 50; seed++) {
      for (let r = 1; r <= ARENA_ROUNDS; r++) {
        const a = buildArenaRound(r, 1, mulberry32(seed + r), []);
        expect(buildArenaRound(r, 1, mulberry32(seed + r), [])).toEqual(a);
        expect(new Set(a.map(e => e.creature ?? e.ramoKey)).size).toBe(a.length);
        for (const e of a) {
          expect(e.ramoKey).toBeUndefined(); // §222: sem escada não há ramo
          const n = NOVOS_SOULMON.find(x => x.id === e.creature)!;
          expect(e.elements).toEqual([n.element]);
          if (e.artFile) continue;
          expect(e.form).toBe('rookie'); // §222: escada 0 = só Rookies
          expect(e.namePt).toBe(n.name(e.form!));
        }
      }
    }
  });
});

describe('arquivo de ramos e combinados (fora do bundle salvo pelo enemyRosterArt)', () => {
  const ARQ = join(process.cwd(), 'src/assets/soulmon/novos-arquivo');
  it('manifest bate com os PNGs (120 ramos + 267 combinados) + 4 rookies do lote 5 fora dele, 256² RGBA, sem órfão', () => {
    const m = JSON.parse(readFileSync(join(ARQ, 'manifest.json'), 'utf8'));
    expect(m.branches).toHaveLength(120);
    expect(m.combined).toHaveLength(267);
    const listados = new Set<string>([...m.branches, ...m.combined].map((x: { file: string }) => x.file));
    const LOTE5 = new Set(COMBINADOS_LOTE5_DATA.map(([n, s]) => `${n}-${s}.png`)); // 268-271 (23/11/2026): rookie com arte própria, ainda fora do manifest
    const reais = [...readdirSync(join(ARQ, 'combinados')).filter(f => !LOTE5.has(f)).map(f => `combinados/${f}`),
      ...readdirSync(join(ARQ, 'ramos')).flatMap(d => readdirSync(join(ARQ, 'ramos', d)).map(f => `ramos/${d}/${f}`))];
    expect(new Set(reais)).toEqual(listados);
    for (const f of [...reais, ...[...LOTE5].map(x => `combinados/${x}`)]) {
      const b = readFileSync(join(ARQ, f));
      expect([b.readUInt32BE(16), b.readUInt32BE(20), b[25]], f).toEqual([256, 256, 6]);
    }
  });
  it('legado (§445, 16/11): 15 PNGs 256² RGBA < 150 KB, um por (id, estágio) de LEGADO_DATA, sem órfão', () => {
    const d = join(ARQ, 'legado');
    const fs = readdirSync(d);
    const esperados = LEGADO_DATA.flatMap(([id]) => ['champion', 'ultimate', 'mega'].map(st => `${id}-${st}.png`));
    expect(fs.sort()).toEqual(esperados.sort());
    expect(fs).toHaveLength(15);
    for (const f of fs) {
      const b = readFileSync(join(d, f));
      expect([b.readUInt32BE(16), b.readUInt32BE(20), b[25]], f).toEqual([256, 256, 6]);
      expect(b.length, f).toBeLessThan(150_000);
    }
  });
  it('formas champion/ultimate/mega dos 50 curados (212-261) + 205 do pacote A (16/11) + 8 do lote 5 (23/11) + 48 dos 16 promovidos (26/12): 411 PNGs (+10 da linha do Embaha) 256² com alfa (RGBA, ou paleta com tRNS nos do pacote A)', () => {
    const d = join(ARQ, 'combinados-formas');
    const fs = readdirSync(d);
    expect(fs).toHaveLength(150 + 205 + 8 + 48 + 10); // + a linha do Embaha (9 formas e o Ultra, 31/12)
    for (const f of fs) {
      const b = readFileSync(join(d, f));
      // 6 = RGBA; 3 = paleta de 256 cores (pacote A, 16/11/2026) e só vale com o bloco tRNS, que carrega o alfa
      expect([b.readUInt32BE(16), b.readUInt32BE(20)], f).toEqual([256, 256]);
      expect(b[25] === 6 || (b[25] === 3 && b.includes(Buffer.from('tRNS'))), f).toBe(true);
    }
  });
  it('nenhum arquivo de src fora do enemyRosterArt importa o arquivo', () => {
    const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(e =>
      e.isDirectory() ? (e.name === 'assets' ? [] : walk(join(d, e.name))) : /\.(ts|tsx)$/.test(e.name) ? [join(d, e.name)] : []);
    for (const f of walk(join(process.cwd(), 'src'))) {
      if (f.endsWith('novosSoulmon.test.ts')) continue;
      if (/enemyRoster(Art|Data)?\.ts$/.test(f)) continue; // M10: `enemyRosterArt.ts` é o ÚNICO consumidor (glob dos combinados e, §220, dos 120 ramos; `combinados-formas/` é lido por `FORMAS_ART`, 09/11/2026); os outros só citam o caminho em comentário
      expect(readFileSync(f, 'utf8'), f).not.toContain('novos-arquivo');
    }
  });
});
