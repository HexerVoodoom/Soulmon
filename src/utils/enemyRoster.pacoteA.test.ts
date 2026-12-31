import { describe, it, expect } from 'vitest';
import { ENEMY_ROSTER, pickEnemy } from './enemyRoster';
import { FORMAS_ART } from './enemyRosterArt';
import { essenceComposition } from './elementDex';
import { rosterSpriteOf, rosterSpriteOfUltra } from './novosSoulmon';
import { ARENA_CHEFES_ULTRA } from './arena';
import { mulberry32 } from './combate/rng';

/** O roster sem os 15 ramos legados (§445) e os 4 rookies e as 8 formas do lote 5 (P5, 23/11/2026), que vão no FIM de tudo (o pacote A fica logo antes deles). */
const ROSTER_SEM_LEGADO = ENEMY_ROSTER.slice(0, -84);

describe('formas do pacote A: 1 por combinação no estágio dela (dono, 16/11/2026)', () => {
  const pacote = ROSTER_SEM_LEGADO.slice(-205);
  const alvo: Record<number, string> = { 2: 'champion', 3: 'ultimate', 4: 'mega' };
  it('205 entradas no fim de tudo (o #N do Bestiário não muda), kind forma, com arte própria e nome único', () => {
    expect(pacote).toHaveLength(205);
    expect(pacote.every(e => e.kind === 'forma')).toBe(true);
    expect(new Set(pacote.map(e => e.name)).size).toBe(205);
    expect(new Set(pacote.map(e => rosterSpriteOf(e))).size).toBe(205);
    const nomes = ENEMY_ROSTER.map(e => e.name);
    for (const e of pacote) {
      expect(rosterSpriteOf(e), e.key).toBe(FORMAS_ART[e.artFile!]);
      expect(nomes.filter(n => n === e.name), e.name).toHaveLength(1);
    }
  });
  it('toda combinação de 2, 3 e 4 elementos tem ao menos uma forma no estágio-alvo (champion, ultimate, mega)', () => {
    for (const k of [2, 3, 4]) {
      const elementos = new Set(ENEMY_ROSTER.filter(e => e.kind === 'combinado' && essenceComposition(e.element)?.length === k).map(e => e.element));
      for (const el of elementos) {
        expect(ENEMY_ROSTER.some(e => e.element === el && e.stage === alvo[k] && e.kind !== 'mascote'), `${el} (${k}) sem ${alvo[k]}`).toBe(true);
      }
    }
  });
  it('lote 5 (dono, 23/11/2026): fantasma, morto_vivo, sangue e furia têm champion e ultimate com nome próprio aprovado, no FIM de tudo', () => {
    const nomes: Record<string, [string, string]> = { fantasma: ['Spectrane', 'Spectrarch'], morto_vivo: ['Revenoxar', 'Revenolord'], sangue: ['Hemocarax', 'Hemocolossa'], furia: ['Furiozar', 'Furiotitan'] };
    expect(ENEMY_ROSTER.slice(-65, -57).every(e => e.kind === 'forma')).toBe(true);
    for (const [el, [c, u]] of Object.entries(nomes)) {
      const formas = ENEMY_ROSTER.filter(e => e.element === el && e.kind === 'forma');
      expect(formas.map(e => [e.stage, e.name]), el).toEqual([['champion', c], ['ultimate', u]]);
      for (const e of formas) expect(rosterSpriteOf(e), e.key).toBe(FORMAS_ART[e.artFile!]);
    }
  });
  it('fora do sorteio comum: só saem com o elemento pedido', () => {
    const chaves = new Set(pacote.map(e => e.key));
    for (let seed = 1; seed <= 1500; seed++) for (const st of ['champion', 'ultimate', 'mega'] as const) {
      expect(chaves.has(pickEnemy(40, mulberry32(seed), { stage: st }).key)).toBe(false);
    }
  });
});

describe('linha completa do Embaha (dono, 31/12/2026)', () => {
  it('3 ramos × champion/ultimate/mega no FIM de tudo, elemento por forma, componentes do rookie, arte própria e Ultra da Arena com arte', () => {
    const linha = ENEMY_ROSTER.slice(-9);
    expect(linha.map(e => [e.key, e.name, e.element])).toEqual([
      ['embahapoder-champion', 'Embarok', 'chama_demoniaca'], ['embahapoder-ultimate', 'Cranivorn', 'ragnarok'], ['embahapoder-mega', 'Mortagnar', 'ragnarok'],
      ['embahaharmonia-champion', 'Pyrelith', 'chama_azul'], ['embahaharmonia-ultimate', 'Pyrelune', 'chama_demoniaca'], ['embahaharmonia-mega', 'Sepulume', 'ragnarok'],
      ['embahabenevolencia-champion', 'Embaward', 'chama_azul'], ['embahabenevolencia-ultimate', 'Vigilantern', 'chama_azul'], ['embahabenevolencia-mega', 'Ossanctor', 'ragnarok'],
    ]);
    for (const e of linha) {
      expect(e.elements).toEqual(['fogo', 'morte']);
      expect(ENEMY_ROSTER.filter(x => x.name === e.name), e.name).toHaveLength(1);
      expect(rosterSpriteOf(e), e.key).toBe(FORMAS_ART[e.artFile!]);
      expect(rosterSpriteOf(e), e.key).toBeTruthy();
    }
    expect(ARENA_CHEFES_ULTRA.at(-1)).toEqual({ id: 'embaha', element: 'ragnarok', elements: ['fogo', 'morte'], name: 'Trinosseth' });
    expect(rosterSpriteOfUltra('embaha')).toBe(FORMAS_ART['009-chama_azul-ultra']);
    expect(rosterSpriteOfUltra('embaha')).toBeTruthy();
  });
});
