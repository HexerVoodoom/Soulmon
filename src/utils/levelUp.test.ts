import { describe, it, expect } from 'vitest';
import { levelUpPending, levelUpBaseline, levelUpGains, levelUpToChain, sanitizeCelebratedLevel } from './levelUp';
import { xpForLevel } from './bond';
import { CATEGORIA_DO_SOM, OFFSET_POR_SOM_DB } from './loudness';

describe('levelUpPending — o evento é DERIVADO, o save guarda só o último celebrado', () => {
  it('campo ausente (save anterior): NÃO celebra o passado — a linha de base é o nível de agora', () => {
    expect(levelUpPending(xpForLevel(9), undefined)).toBeNull();
    expect(levelUpBaseline(xpForLevel(9))).toBe(9);
  });
  it('nível subiu desde o último celebrado: evento from → to', () => {
    expect(levelUpPending(xpForLevel(6), 4)).toEqual({ from: 4, to: 6 });
  });
  it('sem subida (ou campo à frente): null; nunca um evento "descendo"', () => {
    expect(levelUpPending(xpForLevel(4), 4)).toBeNull();
    expect(levelUpPending(xpForLevel(3), 5)).toBeNull();
  });
  it('sobrevive a fechar o app: o mesmo par (totalXP, celebrado) devolve o mesmo evento no próximo load', () => {
    const a = levelUpPending(xpForLevel(8), 5);
    const b = levelUpPending(xpForLevel(8), 5);
    expect(a).toEqual(b);
    expect(a).not.toBeNull();
  });
  it('demo local não celebra', () => {
    expect(levelUpPending(xpForLevel(8), 2, true)).toBeNull();
  });
  it('lixo vindo do save vira ausente', () => {
    for (const v of [null, 'x', -3, 0, NaN, Infinity, {}, []]) expect(sanitizeCelebratedLevel(v)).toBeUndefined();
    expect(sanitizeCelebratedLevel(4.9)).toBe(4);
    expect(sanitizeCelebratedLevel(1e9)).toBe(1000);
  });
});

describe('levelUpGains — vem dos donos, não de número escrito aqui', () => {
  it('1 ponto de talento por nível', () => {
    expect(levelUpGains(4, 5).talentPoints).toBe(1);
    expect(levelUpGains(1, 6).talentPoints).toBe(5);
  });
  it('passado o teto de talentos, 0', () => {
    expect(levelUpGains(30, 31).talentPoints).toBe(1);
    expect(levelUpGains(48, 49).talentPoints).toBe(0);
  });
  it('recompensas do Vínculo dos níveis cruzados, do mais alto ao mais baixo, no máximo 3', () => {
    const g = levelUpGains(1, 13);
    expect(g.rewards.length).toBeLessThanOrEqual(3);
    expect(g.rewards.map(r => r.level)).toEqual([...g.rewards.map(r => r.level)].sort((a, b) => b - a));
  });
  it('portões que abriram nesta subida (e só nela)', () => {
    // dono 12/11/2026: só a Ranqueada mantém limite (Vínculo 5); o resto abre no 1
    expect(levelUpGains(2, 3).gates).toEqual([]);
    expect(levelUpGains(4, 5).gates).toEqual(['ranqueada']);
    expect(levelUpGains(5, 6).gates).toEqual([]);
  });
});

describe('o som do level up está na política (R-CAT: o EVENTO decide)', () => {
  it('categoria `marco` e offset calibrado e plausível', () => {
    expect(CATEGORIA_DO_SOM.playLevelUp).toBe('marco');
    expect(Math.abs(OFFSET_POR_SOM_DB.playLevelUp)).toBeLessThanOrEqual(20);
  });
});

describe('D-125: encadear o level-up que chegou com o display aberto', () => {
  const ev = { from: 4, to: 5 };
  it('display fechado + evento pendente + item da fila atual = mostra o evento (antes a fila ficava presa em branco)', () => {
    expect(levelUpToChain(null, ev, true)).toEqual(ev);
  });
  it('display aberto, ou o item não é o da tela, ou nada pendente: não encadeia', () => {
    expect(levelUpToChain({ from: 3, to: 4 }, ev, true)).toBeNull();
    expect(levelUpToChain(null, ev, false)).toBeNull();
    expect(levelUpToChain(null, null, true)).toBeNull();
  });
});
