import { describe, expect, it } from 'vitest';
import { ENEMY_ROSTER, tipoDoInimigo, tipoDoInimigoComRegra } from './enemyRoster';
import { writeFileSync } from 'fs';
import { NOVOS_DATA } from './novosSoulmonData';
import { RAMOS_INIMIGOS_DATA, ELENCO_ORACULO_DATA, LINHAS_COMBINADOS_DATA } from './enemyRosterData';
import { arenaFoeWithElement, type ArenaPlayerCfg } from './arena';
import { dungeonFight } from './dungeonFight';
import { typeAdvantage } from './typeAdvantage';

const BR = { poder: 'power', harmonia: 'harmony', benevolencia: 'benevolence' } as const;

describe('tipo do inimigo = canônico da espécie (12/12/2026), nunca sorteado', () => {
  it('invariante: para todo o roster, o tipo é o do dado canônico (ou null onde não há dado)', () => {
    for (const e of ENEMY_ROSTER) {
      const t = tipoDoInimigo(e.key);
      const base = NOVOS_DATA.find(n => n.id === e.id);
      const ramo = RAMOS_INIMIGOS_DATA.find(([c, , r]) => `${c}${r}` === e.id);
      const oraculo = ELENCO_ORACULO_DATA.flatMap(([id, , , , , rs]) => Object.keys(rs).map(r => [`${id}${r}`, r] as const)).find(([id]) => id === e.id);
      const linha = LINHAS_COMBINADOS_DATA.flatMap(([, l, rs]) => Object.keys(rs).map(r => [`${l}${r}`, r] as const)).find(([id]) => id === e.id);
      const esperado = base ? BR[base.line] : ramo ? BR[ramo[2] as keyof typeof BR] : oraculo ? BR[oraculo[1] as keyof typeof BR] : linha ? BR[linha[1] as keyof typeof BR] : null;
      if (esperado) expect(t, e.key).toBe(esperado);
      else if (t) expect(['combinado', 'forma', 'paralelo', 'ramo'], e.key).toContain(e.kind); // só derivado por regra de origem
      expect(tipoDoInimigo(e.key)).toBe(t); // estável
    }
  });
  it('as 3 formas de uma criatura têm 3 tipos distintos (base + 2 ramos), cada uma fixa', () => {
    expect(tipoDoInimigo('embrit-champion')).toBe('power');
    expect(tipoDoInimigo('embritbenevolencia-mega')).toBe('benevolence');
    expect(tipoDoInimigo('embritharmonia-ultimate')).toBe('harmony');
    expect(tipoDoInimigo('embrit-ultra')).toBe('power'); // chefe da Arena
  });
  it('regra de origem: legados e combinados/formas de uma só linha derivam; ambíguos e api/corvo ficam neutros', () => {
    expect(tipoDoInimigo('lgvibri-champion')).toBe('harmony'); // vibri é harmonia
    const linhas = ENEMY_ROSTER.map(e => ({ e, r: tipoDoInimigoComRegra(e.key) }));
    for (const { e, r } of linhas) if ((e.kind === 'api' && r?.regra !== 'sufixo do ramo') || e.kind === 'mascote') expect(r, e.key).toBeNull();
    const derivadas = linhas.filter(l => l.r && !['linha da criatura base', 'sufixo do ramo'].includes(l.r.regra));
    expect(derivadas.length).toBeGreaterThan(0);
    for (const { e } of linhas) expect(tipoDoInimigo(e.key)).toBe(tipoDoInimigo(e.key)); // determinístico
    const csv = ['chave;tipo;regra', ...derivadas.map(l => `${l.e.key};${l.r!.tipo};${l.r!.regra}`)].join(String.fromCharCode(10));
    if (process.env.TIPOS_CSV) writeFileSync(process.env.TIPOS_CSV, csv);
    if (process.env.TIPOS_CSV) writeFileSync(process.env.TIPOS_CSV + '.resumo', JSON.stringify({ total: linhas.length, comTipo: linhas.filter(l => l.r).length, neutras: linhas.filter(l => !l.r).reduce((a: Record<string, number>, l) => { a[l.e.kind] = (a[l.e.kind] ?? 0) + 1; return a; }, {}) }));
    expect(tipoDoInimigo('cmb003-rookie') === null || typeof tipoDoInimigo('cmb003-rookie') === 'string').toBe(true);
    expect(tipoDoInimigo(undefined)).toBeNull();
  });
  it('a luta usa o tipo da espécie: mesmo inimigo, mesmo resultado em qualquer semente', () => {
    const p = { combatant: { level: 5, atk: 1, def: 1, spd: 1, hp: 100, bonus: 0 }, family: 'forca', tipo: 'harmony' } as never;
    const foe = { combatant: { level: 5, atk: 1, def: 1, spd: 1, hp: 100, bonus: 0 } } as never;
    const hp = (seed: number) => dungeonFight(p, foe, seed, true, tipoDoInimigo('embrit-champion')).foes[0].combatant.hp;
    const hps = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(hp));
    expect(hps.size).toBe(1);
    expect(typeAdvantage('harmony', tipoDoInimigo('embrit-champion'))).toBe(-1);
  });
  it('Arena: arenaFoeWithElement usa o tipo recebido', () => {
    const f = { combatant: { level: 1, atk: 1, def: 1, spd: 1, hp: 100, bonus: 0 } } as never;
    const p = { tipo: 'power' } as unknown as ArenaPlayerCfg;
    const a = arenaFoeWithElement(f, p, undefined, tipoDoInimigo('runix-champion')); // harmonia: poder vence
    const b = arenaFoeWithElement(f, p, undefined, tipoDoInimigo('embrit-champion')); // poder: igual
    expect(a.combatant.hp).not.toBe(100);
    expect(b.combatant.hp).toBe(100);
  });
});
