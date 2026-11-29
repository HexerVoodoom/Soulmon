/**
 * Tamanho do Soulmon por estágio (REGISTRO §150): fatores, raridade, caixa visível e fiação nas telas.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  SCALE_STAGES, STAGE_TARGET, SCALE_MIN, SCALE_MAX, ROOKIE_MAX_TARGET, HUGE_RATE, TINY_RATE, sizeNotice, PROFILE_FACTOR,
  seedUnit, sizeProfileFor, targetFor, petScaleFor, petScaleStyle, scaleStageOf, fillFromRGBA, sizeSeedOf,
} from './spriteScale';

const seeds = Array.from({ length: 4000 }, (_, i) => `criatura-${i}-2026-10-20T10:00:00.000Z`);

describe('alvo por estágio', () => {
  it('padrão: rookie ≤ champion ≤ ultimate ≤ mega ≤ ultra, e o rookie é pequeno', () => {
    const t = SCALE_STAGES.map((s) => STAGE_TARGET[s]);
    for (let i = 1; i < t.length; i++) expect(t[i]).toBeGreaterThanOrEqual(t[i - 1]);
    expect(STAGE_TARGET.rookie).toBeLessThanOrEqual(0.6);
    expect(STAGE_TARGET.rookie).toBeLessThan(STAGE_TARGET.champion);
  });

  it('monotonia vale para TODO porte e toda semente', () => {
    for (const seed of seeds) {
      const perfil = sizeProfileFor(seed);
      const t = SCALE_STAGES.map((s) => targetFor(s, perfil));
      for (let i = 1; i < t.length; i++) expect(t[i]).toBeGreaterThanOrEqual(t[i - 1]);
    }
  });

  it('bebê é o menor; todo rookie (o enorme inclusive) cabe no quadrado do dono; ultimate/mega ≈ o tamanho cheio de antes', () => {
    expect(STAGE_TARGET.bb).toBeLessThan(STAGE_TARGET.rookie);
    for (const p of ['standard', 'small', 'tiny', 'huge'] as const) expect(targetFor('rookie', p)).toBeLessThanOrEqual(ROOKIE_MAX_TARGET);
    for (const s of ['ultimate', 'mega'] as const) expect(STAGE_TARGET[s]).toBeGreaterThanOrEqual(0.85);
    expect(scaleStageOf('bb')).toBe('bb');
  });

  it('estágios com sufixo e entrada ruim caem na escada', () => {
    expect(scaleStageOf('champion-power')).toBe('champion');
    expect(scaleStageOf('mega-x')).toBe('mega');
    expect(scaleStageOf('ultra')).toBe('ultra');
    expect(scaleStageOf('qualquer')).toBe('rookie');
    expect(scaleStageOf(undefined)).toBe('rookie');
  });

  it('chave de INIMIGO do roster (`<id>-<estágio>`) vale o estágio do fim — não é rookie (LumenMantralun)', () => {
    expect(scaleStageOf('mantralun-ultimate')).toBe('ultimate');
    expect(scaleStageOf('aegis_x-champion')).toBe('champion');
    expect(scaleStageOf('thalindra-mega')).toBe('mega');
    expect(scaleStageOf('mantralun-rookie')).toBe('rookie');
    expect(scaleStageOf('thalindra-baby-i')).toBe('rookie');
  });
});

describe('variação por criatura', () => {
  it('é determinística (mesma semente, mesmo porte e mesmo fator)', () => {
    for (const seed of seeds.slice(0, 200)) {
      expect(seedUnit(seed)).toBe(seedUnit(seed));
      expect(petScaleFor('rookie', seed, 0.8)).toBe(petScaleFor('rookie', seed, 0.8));
    }
    expect(sizeProfileFor('')).toBe('standard');
    expect(sizeProfileFor(undefined)).toBe('standard');
  });

  it('enorme é raro, minúsculo existe, e cada um multiplica todos os estágios', () => {
    const taxa = (p: string) => seeds.filter((s) => sizeProfileFor(s) === p).length / seeds.length;
    expect([HUGE_RATE, TINY_RATE]).toEqual([0.05, 0.05]); // dono, 29/11/2026
    expect(Math.abs(taxa('huge') - 0.05)).toBeLessThan(0.01);
    expect(Math.abs(taxa('tiny') - 0.05)).toBeLessThan(0.01);
    for (const s of SCALE_STAGES) {
      expect(targetFor(s, 'huge')).toBeGreaterThan(targetFor(s));
      expect(targetFor(s, 'tiny')).toBeLessThan(targetFor(s));
    }
  });

  it('minúsculo = 50% do NORMAL em todo estágio (dono, 29/11/2026); os outros portes não mudam', () => {
    for (const s of SCALE_STAGES) expect(targetFor(s, 'tiny')).toBeCloseTo(targetFor(s) * 0.5, 10);
    expect(PROFILE_FACTOR).toEqual({ standard: 1, small: 0.88, tiny: 0.5, huge: 1.22 });
  });

  it('na tela o minúsculo também é 50% do normal; só o bebê encosta no piso legível `SCALE_MIN`', () => {
    const [normal, tiny] = ['standard', 'tiny'].map((p) => seeds.find((s) => sizeProfileFor(s) === p)!);
    for (const s of SCALE_STAGES.filter((x) => x !== 'bb')) expect(petScaleFor(s, tiny, 0.85) / petScaleFor(s, normal, 0.85)).toBeCloseTo(0.5, 10);
    expect(petScaleFor('bb', tiny, 0.85)).toBe(SCALE_MIN);
    expect(SCALE_MIN).toBeLessThan(petScaleFor('bb', normal, 0.85));
  });

  it('aviso de nascimento só para enorme e minúsculo, nos dois idiomas', () => {
    const de = (p: string) => seeds.find((s) => sizeProfileFor(s) === p)!;
    expect(sizeNotice(de('huge'), false)).toBe('Woah! This Soulmon is huge!');
    expect(sizeNotice(de('huge'), true)).toBe('Uau! Este Soulmon é enorme!');
    expect(sizeNotice(de('tiny'), false)).toBe('This Soulmon is tiny!');
    expect(sizeNotice(de('tiny'), true)).toBe('Este Soulmon é minúsculo!');
    expect(sizeNotice(de('standard'), false)).toBeNull();
    expect(sizeNotice('', false)).toBeNull();
  });
});

describe('caixa visível (não o canvas)', () => {
  it('a mesma criatura cheia (fill 1) e a folgada (fill 0,5) acabam com a MESMA caixa visível', () => {
    const seed = seeds.find((s) => sizeProfileFor(s) === 'standard')!;
    const cheia = petScaleFor('champion', seed, 1) * 1;
    const folgada = petScaleFor('champion', seed, 0.6) * 0.6;
    expect(cheia * 1).toBeCloseTo(STAGE_TARGET.champion, 5);
    expect(folgada).toBeCloseTo(STAGE_TARGET.champion, 5);
  });

  it('o fator é preso a [SCALE_MIN, SCALE_MAX] e fill ruim cai no padrão', () => {
    expect(petScaleFor('ultra', 'x', 0.1)).toBeLessThanOrEqual(SCALE_MAX);
    expect(petScaleFor('rookie', 'x', 5)).toBeGreaterThanOrEqual(SCALE_MIN);
    expect(petScaleFor('rookie', 'x', NaN)).toBe(petScaleFor('rookie', 'x'));
  });

  it('fillFromRGBA mede a bbox do alfa (lado maior ÷ canvas)', () => {
    const w = 8, h = 8, data = new Uint8ClampedArray(w * h * 4);
    for (let y = 2; y <= 3; y++) for (let x = 1; x <= 4; x++) data[(y * w + x) * 4 + 3] = 255; // 4×2
    expect(fillFromRGBA(data, w, h)).toBeCloseTo(4 / 8, 5);
    expect(fillFromRGBA(new Uint8ClampedArray(w * h * 4), w, h)).toBeGreaterThan(0); // vazio → padrão
  });

  it('o estilo aplicado só escala (propriedade `scale`), com origem nos pés', () => {
    // string: um número viraria "0.7px" no React 18 e o navegador descartaria.
    expect(petScaleStyle(0.7)).toEqual({ scale: '0.7', transformOrigin: '50% 100%' });
    expect(petScaleStyle(0.7, 'center').transformOrigin).toBe('50% 50%');
  });

  it('a semente do save vem de demoCharacterId, senão bornAt, senão createdAt', () => {
    expect(sizeSeedOf({ soulmonMeta: { seed: 42 }, bornAt: 'x' })).toBe('seed:42');
    expect(sizeSeedOf({ demoCharacterId: 'kaelen', bornAt: 'x' })).toBe('kaelen');
    expect(sizeSeedOf({ bornAt: '2026-10-01' })).toBe('2026-10-01');
    expect(sizeSeedOf({ createdAt: 'c' })).toBe('c');
    expect(sizeSeedOf({})).toBe('');
  });
});

/* ── Fiação: toda tela que desenha o bicho do jogador usa o dono único ── */
const RAIZ = join(__dirname, '..', '..');
const ler = (rel: string) => readFileSync(join(RAIZ, rel), 'utf8');

describe('toda tela que desenha o bicho do jogador usa o dono único', () => {
  const TELAS = [
    'src/components/CompanionHUD.tsx',
    'src/components/PetPage.tsx',
    'src/components/DungeonGame.tsx',
    'src/components/ArenaGame.tsx',
    'src/components/NightmareBattle.tsx',
    'src/components/DuelScreen.tsx',
    'src/components/TournamentPage.tsx',
  ];
  /* Rodada 4 (N2): o porte reduzido vale SÓ na Home e nos combates; nos minigames o bicho tem o tamanho cheio. */
  const MINIGAMES = [
    'src/components/Match3Game.tsx',
    'src/components/DinoGame.tsx',
    'src/components/GoodDream.tsx',
    'src/components/mente/RevisaoGame.tsx',
    'src/components/mente/EcoGame.tsx',
    'src/components/mente/BolhasGame.tsx',
    'src/components/mente/PatchesGame.tsx',
    'src/components/mente/ZipGame.tsx',
    'src/components/refugio/RespiracaoGame.tsx',
  ];
  it.each(MINIGAMES)('%s NÃO reduz o bicho (tamanho cheio)', (rel) => {
    const src = ler(rel);
    expect(src).not.toMatch(/usePetScale/);
    expect(src).toMatch(/PET_SCALE_MINIGAME = 1/);
  });
  it.each(TELAS)('%s lê o fator de usePetScale', (rel) => {
    const src = ler(rel);
    expect(src).toMatch(/usePetScale/);
    // Escala pelo dono: nada de `width: 70`-tipo por conta da tela; o fator vem do hook.
    expect(src).not.toMatch(/STAGE_TARGET|SCALE_MIN|PROFILE_FACTOR/);
  });

  it('o palco de batalha escala o lutador que traz `scale` e o inimigo rookie (`stage`); o resto fica a 100%', () => {
    const src = ler('src/components/games/BattleStage.tsx');
    expect(src).toMatch(/scale !== undefined \? petScaleStyle\(scale\)/);
    expect(src).toMatch(/scaleStageOf\(f\.stage\) === 'rookie'/);
  });

  it('nenhuma tela redeclara a escada de portes (dono único: utils/spriteScale.ts)', () => {
    for (const rel of [...TELAS, ...MINIGAMES]) expect(ler(rel)).not.toMatch(/HUGE_RATE|sizeProfileFor|targetFor\(/);
  });

  it('o App escreve a semente do save em render', () => {
    expect(ler('src/App.tsx')).toMatch(/setPetSizeSeed\(sizeSeedOf\(gameState\)\)/);
  });
});

describe('o alvo vale na tela', () => {
  it('o fator vem do estágio e da caixa visível, não do tamanho do canvas: mesmo bicho, canvas folgado ou justo → mesma altura na tela', () => {
    for (const fill of [1, 0.8]) {
      expect(petScaleFor('rookie', '', fill) * fill).toBeCloseTo(STAGE_TARGET.rookie, 6);
      expect(petScaleFor('champion', '', fill) * fill).toBeCloseTo(STAGE_TARGET.champion, 6);
    }
  });
});

describe('ancoragem pelo pé', () => {
  it('bottomFromRGBA acha a última linha opaca; vazio = padrão', async () => {
    const m = await import('./spriteScale');
    const w = 4, h = 10, d = new Uint8Array(w * h * 4);
    d[(6 * w + 1) * 4 + 3] = 255; // última linha opaca = y 6
    expect(m.bottomFromRGBA(d, w, h)).toBeCloseTo(0.7, 6);
    expect(m.bottomFromRGBA(new Uint8Array(w * h * 4), w, h)).toBe(m.DEFAULT_BOTTOM);
  });
  it('feetShiftPx: pé já no padrão = 0; padding embaixo desce; escala reduz o vão; preso a ±45%', async () => {
    const m = await import('./spriteScale');
    expect(m.feetShiftPx(m.DEFAULT_BOTTOM, 1, 200)).toBe(0);
    expect(m.feetShiftPx(0.7, 1, 200)).toBe(48); // (0,3 − 0,06) × 200
    expect(m.feetShiftPx(0.7, 0.5, 200)).toBe(18); // (0,15 − 0,06) × 200
    expect(m.feetShiftPx(0.2, 1, 200)).toBe(90);
    expect(m.feetShiftPx(NaN, 1, 200)).toBe(0);
    expect(m.feetShiftPx(0.7, 1, 0)).toBe(0);
  });
});

describe('o pé não flutua (05/11/2026)', () => {
  const hud = readFileSync(join(__dirname, '../components/CompanionHUD.tsx'), 'utf8');
  it('o <img>, a descida do pé e a sombra seguem a MESMA escala, aplicada por `petScaleStyle` (string)', () => {
    expect(hud).toMatch(/\.\.\.petScaleStyle\(petScale\)/);
    expect(hud).toMatch(/useGroundDrop\(sprite, petScale, PET_RENDER\)/);
    expect(hud).not.toMatch(/scale: petScale/);
  });
  it('a sombra ancora nos pés (borda de baixo da caixa), não 68 px acima dela', () => {
    expect(hud).toMatch(/bottom: -Math\.round\(PET_RENDER \* 0\.12 \* 0\.4\)/);
    expect(hud).not.toMatch(/bottom: PET_GROUND_KEEP \+ PET_LIFT,\s*\n\s*transform: 'translateX\(-50%\)',\s*\n\s*width/);
  });
  it('a conta: com a folga de 9,4% numa caixa de 128, escala 1 desce 12 px e escala 0,25 só 3', () => {
    const drop = (s: number) => Math.round((1 - 0.906) * s * 128);
    expect([drop(1), drop(0.25)]).toEqual([12, 3]);
  });
});
