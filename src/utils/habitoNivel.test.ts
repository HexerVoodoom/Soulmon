import { describe, it, expect } from 'vitest';
import { adiarConvite, contagemAtributos, editarPassoAtual, limiteDeItens, limpaObs, nivelDe, podeReperguntar, subirNivel, textoDoNivel, NIVEL_MAX, OBS_MAX, REPERGUNTAR_DIAS } from './habitoNivel';
import { pickCatalogLevelInviteCandidate } from './catalogLevelSignal';
import { dayKeyOf } from './habitRhythm';

const AGORA = new Date(2026, 11, 2, 12);

describe('nível do hábito', () => {
  it('hábito antigo (sem campos) é nível 1; valor inválido também', () => {
    expect(nivelDe({})).toBe(1);
    expect(nivelDe({ level: 9 as never })).toBe(1);
  });
  it('limite de itens: 1 para ir ao nível 2, 2 para ir ao nível 3', () => {
    expect(limiteDeItens(2)).toBe(1);
    expect(limiteDeItens(3)).toBe(2);
  });
  it('nível 2 guarda UM item; nível 3 guarda até DOIS; excesso, repetido e inválido saem; nunca passa do nível 3', () => {
    const a = subirNivel({}, { atributos: ['frequencia', 'duracao'], obs: `  ${'x'.repeat(OBS_MAX + 50)} ` }, AGORA);
    expect(a.level).toBe(2);
    expect(a.levelPassos[0]).toMatchObject({ nivel: 2, atributos: ['frequencia'] });
    expect(a.levelPassos[0].obs).toHaveLength(OBS_MAX);
    const b = subirNivel({ level: 2, levelPassos: a.levelPassos }, { atributos: ['frequencia', 'frequencia', 'xx' as never, 'duracao', 'intensidade'] }, AGORA);
    expect(b.level).toBe(3);
    expect(b.levelPassos.map(p => p.nivel)).toEqual([2, 3]);
    expect(b.levelPassos[1].atributos).toEqual(['frequencia', 'duracao']);
    expect(subirNivel({ level: NIVEL_MAX }, undefined, AGORA).level).toBe(NIVEL_MAX);
  });
  it('repetir o item do nível 2 no nível 3 vira x2', () => {
    const a = subirNivel({}, { atributos: ['intensidade'] }, AGORA);
    const b = subirNivel({ level: 2, levelPassos: a.levelPassos }, { atributos: ['intensidade', 'duracao'] }, AGORA);
    const c = { level: 3 as const, levelPassos: b.levelPassos };
    expect(contagemAtributos(c)).toEqual({ intensidade: 2, duracao: 1 });
    expect(contagemAtributos(c, 3)).toEqual({ intensidade: 1 }); // o que valia ANTES do nível 3 (a lista mostra "x2")
    const t = textoDoNivel(c, true);
    expect(t.itens).toEqual([
      { atributo: 'intensidade', texto: 'intensidade aumentada', x: 2 },
      { atributo: 'duracao', texto: 'duração aumentada', x: 1 },
    ]);
  });
  it('forma antiga (um só `atributo`) ainda é lida', () => {
    expect(contagemAtributos({ level: 2, levelPassos: [{ nivel: 2, atributo: 'duracao', em: '' }] })).toEqual({ duracao: 1 });
  });
  it('obs vazia some', () => {
    expect(subirNivel({}, { atributos: ['duracao'], obs: '   ' }, AGORA).levelPassos[0].obs).toBeUndefined();
    expect(limpaObs('  ')).toBeUndefined();
  });
  it('"Agora não" adia por 10 dias e só depois reaparece', () => {
    expect(REPERGUNTAR_DIAS).toBe(10);
    const { nivelAdiadoAte } = adiarConvite(AGORA);
    expect(nivelAdiadoAte).toBe(dayKeyOf(new Date(2026, 11, 12)));
    expect(podeReperguntar({ nivelAdiadoAte }, new Date(2026, 11, 11, 23))).toBe(false);
    expect(podeReperguntar({ nivelAdiadoAte }, new Date(2026, 11, 12, 0, 5))).toBe(true);
    expect(podeReperguntar({}, AGORA)).toBe(true);
  });
  it('editar o passo atual muda os itens e a observação sem mudar o nível, respeitando o limite', () => {
    const a = subirNivel({}, { atributos: ['intensidade'], obs: 'a' }, AGORA);
    const passos = editarPassoAtual({ level: 2, levelPassos: a.levelPassos }, { atributos: ['duracao', 'frequencia'], obs: 'b' }, AGORA);
    expect(passos).toHaveLength(1);
    expect(passos[0]).toMatchObject({ nivel: 2, atributos: ['duracao'], obs: 'b' });
  });
  it('tooltip do catálogo (sem itens) usa o texto do nível', () => {
    expect(textoDoNivel({ level: 2 }, false, '3 good things').linha).toBe('LV2: 3 good things.');
  });
});

describe('convite para hábito criado pela pessoa', () => {
  const rit = (dias: number) => ({ done: Array.from({ length: dias }, (_, i) => dayKeyOf(new Date(AGORA.getTime() - (i + 1) * 86400000))), missed: [], shielded: [] } as never);
  const act = (x: object) => ({ id: 'h1', createdAt: new Date(AGORA.getTime() - 40 * 86400000).toISOString(), ...x }) as never;
  it('constância alta há 21+ dias convida a subir, sem catálogo', () => {
    const c = pickCatalogLevelInviteCandidate([act({})], { h1: rit(21) }, AGORA, undefined);
    expect(c?.suggestion).toBe('up');
    expect(c?.item).toBeUndefined();
  });
  it('"Agora não" some com o convite enquanto o adiamento vale', () => {
    const adiado = act({ nivelAdiadoAte: adiarConvite(AGORA).nivelAdiadoAte });
    expect(pickCatalogLevelInviteCandidate([adiado], { h1: rit(21) }, AGORA, undefined)).toBeNull();
  });
  it('nível 3 não convida', () => {
    expect(pickCatalogLevelInviteCandidate([act({ level: 3 })], { h1: rit(21) }, AGORA, undefined)).toBeNull();
  });

  it('D-44: quantidade é item válido e aparece no histórico', () => {
    const a = subirNivel({}, { atributos: ['quantidade'] }, AGORA);
    expect(textoDoNivel({ level: 2, levelPassos: a.levelPassos }, false).itens).toEqual([{ atributo: 'quantidade', texto: 'amount increased', x: 1 }]);
  });
});
