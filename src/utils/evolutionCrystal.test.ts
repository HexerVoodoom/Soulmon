import { describe, it, expect } from 'vitest';
import {
  activeCrystal, crystalBlocksLot, crystalPhase, crystalRefusalText, sanitizeCrystal, startCrystal,
  CRYSTAL_ATTEMPT_TIMEOUT_MS, CRYSTAL_BLOCKED_LOTS, CRYSTAL_RETRY_EVERY_MS, contaComoFalhaDoCristal, cristalPodeTentar, deveRelatarFalhaCristal, registrarFalhaCristal,
} from './evolutionCrystal';
import { emptySpriteLibrary, recordFailure, recordSprite } from './spriteLibrary';
import { spriteBatch } from './spriteTrigger';

const NOW = new Date('2026-10-31T12:00:00Z');
const c = startCrystal('rookie', 'champion-power', 'power', NOW);

describe('cristal da evolução — estado', () => {
  it('nasce com o destino decidido no toque e sobrevive ao save (sanitize)', () => {
    expect(c).toEqual({ v: 1, from: 'rookie', to: 'champion-power', branch: 'power', since: NOW.toISOString() });
    expect(sanitizeCrystal(JSON.parse(JSON.stringify(c)))).toEqual(c);
  });
  it('save corrompido não vira cristal', () => {
    expect(sanitizeCrystal(null)).toBeUndefined();
    expect(sanitizeCrystal({ from: 'rookie' })).toBeUndefined();
    expect(sanitizeCrystal({ from: 'a', to: 'a', since: 'x' })).toBeUndefined();
    expect(sanitizeCrystal({ ...c, branch: 'xx' })?.branch).toBe('harmony');
  });
  it('só vale enquanto o estágio é o de partida (queda/renascer desfazem)', () => {
    expect(activeCrystal({ evolutionCrystal: c, evolutionStage: 'rookie' })).toBe(c);
    expect(activeCrystal({ evolutionCrystal: c, evolutionStage: 'baby' })).toBeNull();
    expect(activeCrystal({ evolutionStage: 'rookie' })).toBeNull();
  });
});

describe('cristal — bloqueios (decisão do dono: Masmorra, Fenda, Feira, Grove, Arena)', () => {
  it('fecha exatamente os sete prédios', () => {
    expect([...CRYSTAL_BLOCKED_LOTS].sort()).toEqual(
      ['arena.duelo', 'arena.guerra', 'arena.torneio', 'exploracao.dungeon', 'exploracao.fenda', 'hall.feira', 'hall.grove'].sort(),
    );
    expect(crystalBlocksLot('arena', 'torneio')).toBe(true);
    expect(crystalBlocksLot('exploracao', 'fenda')).toBe(true);
    expect(crystalBlocksLot('hall', 'grove')).toBe(true);
  });
  it('o resto segue aberto (passeio, minijogos, mercado, laboratório, clã)', () => {
    expect(crystalBlocksLot('exploracao', 'passeio')).toBe(false);
    expect(crystalBlocksLot('jogos', 'pedra')).toBe(false);
    expect(crystalBlocksLot('laboratorio', 'evolucao')).toBe(false);
    expect(crystalBlocksLot('hall', 'guilda')).toBe(false);
    expect(crystalBlocksLot('arena', null)).toBe(false);
  });
  it('a mensagem é curta e clara, PT e EN', () => {
    expect(crystalRefusalText(true)).toMatch(/^Seu Soulmon está no cristal, evoluindo/);
    expect(crystalRefusalText(false)).toMatch(/^Your Soulmon is in the crystal, evolving/);
  });
});

describe('cristal — fase (gerando · falhou · pronto)', () => {
  const base = { crystal: c, library: emptySpriteLibrary(), canGenerate: true, generating: [] as string[], now: NOW.getTime() };
  it('sem arte ainda: gerando', () => {
    expect(crystalPhase(base)).toBe('gerando');
    expect(crystalPhase({ ...base, generating: ['champion-power'] })).toBe('gerando');
  });
  it('arte da forma-destino chegou: pronto', () => {
    const lib = recordSprite(emptySpriteLibrary(), { url: 'https://example.com/a.png', formId: 'champion-power', at: 1 }, { adopt: 'now' });
    expect(crystalPhase({ ...base, library: lib })).toBe('pronto');
  });
  it('quem não gera arte própria (demo, sem árvore) evolui direto com a reserva', () => {
    expect(crystalPhase({ ...base, canGenerate: false })).toBe('pronto');
  });
  it('falha da geração não vira "preso": 2 falhas seguidas = aviso, e "seguir" explícito do jogador continua valendo', () => {
    expect(crystalPhase({ ...base, crystal: { ...c, fails: 2 } })).toBe('falhou');
    expect(crystalPhase({ ...base, crystal: { ...c, fails: 2 }, skipped: true })).toBe('pronto');
  });
  it('teto da forma ou da conta: segue com a reserva', () => {
    expect(crystalPhase({ ...base, library: recordFailure(emptySpriteLibrary(), 'champion-power', 'form-cap') })).toBe('pronto');
    expect(crystalPhase({ ...base, library: recordFailure(emptySpriteLibrary(), 'outra', 'lifetime-cap') })).toBe('pronto');
  });
  it('SEM arte de reserva e sem relógio de "preso": muito tempo sem falha registrada continua gerando', () => {
    expect(crystalPhase({ ...base, now: NOW.getTime() + 24 * 60 * 60 * 1000 })).toBe('gerando');
    expect(crystalPhase({ ...base, generating: ['champion-power'], now: NOW.getTime() + 24 * 60 * 60 * 1000 })).toBe('gerando');
  });
  it('2 falhas seguidas: "falhou" (= está demorando, aviso sem culpa); com tentativa em curso volta a gerando', () => {
    const f2 = { ...c, fails: 2 };
    expect(crystalPhase({ ...base, crystal: { ...c, fails: 1 } })).toBe('gerando');
    expect(crystalPhase({ ...base, crystal: f2 })).toBe('falhou');
    expect(crystalPhase({ ...base, crystal: f2, generating: ['champion-power'] })).toBe('gerando');
  });
});

describe('cristal — máquina de tentativas (7 min, 2 falhas, aviso, a cada 10 min, sucesso)', () => {
  it('tentativa → timeout 7 min → retry na hora → 2ª falha: aviso+protocolo → espera 10 min → retry → sucesso', () => {
    let cr = c; const t0 = NOW.getTime();
    expect(cristalPodeTentar(cr, t0)).toBe(true); // 1ª tentativa
    // estoura o timeout de 7 min da tentativa
    const t1 = t0 + CRYSTAL_ATTEMPT_TIMEOUT_MS;
    const f1 = registrarFalhaCristal(cr, t1); cr = f1.crystal;
    expect(f1.avisar).toBe(false);
    expect(cristalPodeTentar(cr, t1)).toBe(true); // tenta de novo na hora
    expect(crystalPhase({ crystal: cr, library: emptySpriteLibrary(), canGenerate: true, generating: [], now: t1 })).toBe('gerando');
    // 2ª tentativa também estoura
    const t2 = t1 + CRYSTAL_ATTEMPT_TIMEOUT_MS;
    const f2 = registrarFalhaCristal(cr, t2); cr = f2.crystal;
    expect(f2.avisar).toBe(true); // aviso + protocolo UMA vez
    expect(cr.fails).toBe(2);
    expect(crystalPhase({ crystal: cr, library: emptySpriteLibrary(), canGenerate: true, generating: [], now: t2 })).toBe('falhou');
    // espera 10 min; antes disso não insiste
    expect(cristalPodeTentar(cr, t2 + CRYSTAL_RETRY_EVERY_MS - 1)).toBe(false);
    expect(cristalPodeTentar(cr, t2 + CRYSTAL_RETRY_EVERY_MS)).toBe(true);
    // 3ª falha: não avisa de novo, segue de 10 em 10 min
    const f3 = registrarFalhaCristal(cr, t2 + CRYSTAL_RETRY_EVERY_MS); cr = f3.crystal;
    expect(f3.avisar).toBe(false);
    expect(cr.next).toBe(t2 + 2 * CRYSTAL_RETRY_EVERY_MS);
    // sucesso: a arte chega → pronto
    const lib = recordSprite(emptySpriteLibrary(), { url: 'https://example.com/a.png', formId: 'champion-power', at: 1 }, { adopt: 'now' });
    expect(crystalPhase({ crystal: cr, library: lib, canGenerate: true, generating: [], now: t2 + 3 * CRYSTAL_RETRY_EVERY_MS })).toBe('pronto');
  });
  it('save preso (cristal antigo sem fails/next) retoma a geração real ao abrir; fails/next sobrevivem ao save', () => {
    const velho = sanitizeCrystal({ from: 'ultimate-power', to: 'mega-power', since: '2026-12-01T00:00:00.000Z', branch: 'power' })!;
    expect(cristalPodeTentar(velho, NOW.getTime())).toBe(true);
    expect(crystalPhase({ crystal: velho, library: emptySpriteLibrary(), canGenerate: true, generating: [], now: NOW.getTime() })).toBe('gerando');
    const salvo = sanitizeCrystal(JSON.parse(JSON.stringify({ ...velho, fails: 3, next: 123456789 })))!;
    expect(salvo.fails).toBe(3);
    expect(salvo.next).toBe(123456789);
    expect(sanitizeCrystal({ ...velho, fails: -5, next: 'x' })).not.toHaveProperty('fails');
  });
});

describe('cristal — o lote da próxima forma só parte NO cristal', () => {
  const input = {
    evolutionStage: 'rookie', currentBranch: 'power' as const, unlockedEvolutions: ['egg', 'baby', 'rookie'],
    evolutionPoints: 9999, points: { power: 10, harmony: 0, benevolence: 0 },
    reading: { confident: false, pattern: null } as never, library: emptySpriteLibrary(),
  };
  it('barra cheia, fora do cristal: não gera', () => {
    expect(spriteBatch({ ...input, crystalFormId: null })).toBeNull();
  });
  it('no cristal: gera só a forma que o toque decidiu', () => {
    expect(spriteBatch({ ...input, crystalFormId: 'champion-harmony' })).toEqual({ occasion: 'C', formIds: ['champion-harmony'] });
  });
});

describe('chave congelada do cristal (REGISTRO §404)', () => {
  it('sobrevive ao ciclo de save e só vale se for da PRÓPRIA forma-destino', () => {
    const c = { ...startCrystal('rookie', 'champion-power', 'power', new Date(0)), key: 'champion-power@fogo' };
    expect(sanitizeCrystal(JSON.parse(JSON.stringify(c)))?.key).toBe('champion-power@fogo');
    expect(sanitizeCrystal({ ...c, key: 'champion-harmony' })?.key).toBeUndefined();
    expect(sanitizeCrystal({ ...c, key: 'x@../../y' })?.key).toBeUndefined();
    expect(sanitizeCrystal({ ...c, key: undefined })?.key).toBeUndefined();
  });
});

describe('deveRelatarFalhaCristal (D-19)', () => {
  it("'sem-prompt' relata já na 1ª falha (repetir não cura)", () => {
    expect(deveRelatarFalhaCristal('sem-prompt', 1)).toBe(true);
    expect(deveRelatarFalhaCristal('sem-prompt', 0)).toBe(false);
  });
  it("'pending' e 'error' só da 2ª em diante", () => {
    for (const k of ['pending', 'error']) {
      expect(deveRelatarFalhaCristal(k, 1)).toBe(false);
      expect(deveRelatarFalhaCristal(k, 2)).toBe(true);
    }
  });
  it("'pending' e 'sem-prompt' contam no cristal", () => {
    expect(contaComoFalhaDoCristal('pending')).toBe(true);
    expect(contaComoFalhaDoCristal('sem-prompt')).toBe(true);
  });
});

describe('contaComoFalhaDoCristal / cristalPodeTentar', () => {
  it('offline (nem chegou ao servidor) não conta; o resto conta', () => {
    expect(contaComoFalhaDoCristal('offline')).toBe(false);
    for (const k of ['error', 'budget', 'daily-limit', 'auth']) expect(contaComoFalhaDoCristal(k)).toBe(true);
  });
  it('sem next pode; com next no futuro não; depois dele pode', () => {
    expect(cristalPodeTentar({}, 1000)).toBe(true);
    expect(cristalPodeTentar({ next: 2000 }, 1000)).toBe(false);
    expect(cristalPodeTentar({ next: 2000 }, 2000)).toBe(true);
  });
});
