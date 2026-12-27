/** A copy dos talentos e a linha "Agora / No grau máximo": os números saem da tabela que o jogo consome, e a copy não promete nem apressa. */
import { describe, it, expect, afterEach } from 'vitest';
import { TALENT_TREE } from './talents';
import { TALENT_COPY, talentEffectLine } from './talentCopy';
import { NODE_ART, talentArtNames } from './talentArt';
import { setTxLanguage } from './i18n';

afterEach(() => setTxLanguage('en-US'));

describe('talentEffectLine', () => {
  it('todo nó tem a linha, em todo grau, nas duas línguas, sem buraco', () => {
    for (const lang of ['pt-BR', 'en-US'] as const) {
      setTxLanguage(lang);
      for (const n of TALENT_TREE) for (let g = 0; g <= n.maxRank; g++) {
        expect(talentEffectLine(n.id, g), n.id).toMatch(lang === 'pt-BR' ? /^Agora: .+\. No grau máximo: .+\.$/ : /^Now: .+\. At top rank: .+\.$/);
        expect(talentEffectLine(n.id, g), n.id).not.toMatch(/undefined|NaN|\{[a-z]\}/);
      }
    }
    expect(talentEffectLine('tal-pvp-01', 1)).toBeNull();
  });
  it('os números são os da tabela', () => {
    setTxLanguage('pt-BR');
    expect(talentEffectLine('com-defesa', 0)).toBe('Agora: nada ainda. No grau máximo: +1% de defesa.');
    expect(talentEffectLine('com-cura', 1)).toBe('Agora: +0,5% do HP máximo na cura entre camadas. No grau máximo: +1,5% do HP máximo na cura entre camadas.');
    setTxLanguage('en-US');
    expect(talentEffectLine('tar-bits', 1)).toBe('Now: +5 Bits on a complete day. At top rank: +15 Bits on a complete day.');
    expect(talentEffectLine('sor-desconto', 3)).toBe('Now: 12% off Bits prices. At top rank: 12% off Bits prices.');
    expect(talentEffectLine('sor-essencia', 1)).toBe('Now: 1 bonus essence every 12 foes, up to 34 a day on automatic runs. At top rank: 1 bonus essence every 4 foes, up to 42 a day on automatic runs.');
  });
});

describe('a copy', () => {
  it('todo nó tem nome e descrição nas duas línguas, e nenhum texto sobra', () => {
    expect(Object.keys(TALENT_COPY).sort()).toEqual(TALENT_TREE.map((n) => n.id).sort());
    for (const [id, c] of Object.entries(TALENT_COPY)) for (const t of [c.namePt, c.nameEn, c.descPt, c.descEn]) expect(t.length, id).toBeGreaterThan(3);
  });
  it('não cobra, não apressa e não fala em dinheiro', () => {
    for (const c of Object.values(TALENT_COPY)) for (const t of [c.namePt, c.nameEn, c.descPt, c.descEn]) {
      expect(t).not.toMatch(/última chance|só hoje|corra|acaba em|expira|termina em|limited|hurry|last chance|ends in|expires|R\$|\$|nível|\blevel\b/i);
    }
  });
  it('cada nó tem a sua arte: existe na pasta e não se repete', () => {
    const artes = TALENT_TREE.map((n) => NODE_ART[n.id]);
    expect(new Set(artes).size).toBe(TALENT_TREE.length);
    for (const a of artes) expect(talentArtNames()).toContain(a);
  });
});
