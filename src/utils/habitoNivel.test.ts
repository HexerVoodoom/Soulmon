import { describe, it, expect } from 'vitest';
import { adiarConvite, editarPassoAtual, limpaObs, nivelDe, podeReperguntar, subirNivel, textoDoNivel, NIVEL_MAX, OBS_MAX, REPERGUNTAR_DIAS } from './habitoNivel';
import { pickCatalogLevelInviteCandidate } from './catalogLevelSignal';
import { dayKeyOf } from './habitRhythm';

const AGORA = new Date(2026, 11, 2, 12);

describe('nível do hábito', () => {
  it('hábito antigo (sem campos) é nível 1; valor inválido também', () => {
    expect(nivelDe({})).toBe(1);
    expect(nivelDe({ level: 9 as never })).toBe(1);
  });
  it('subir guarda o que aumentou e a observação limpa; nunca passa do nível 3', () => {
    const a = subirNivel({}, { atributo: 'frequencia', obs: `  ${'x'.repeat(OBS_MAX + 50)} ` }, AGORA);
    expect(a.level).toBe(2);
    expect(a.levelPassos[0]).toMatchObject({ nivel: 2, atributo: 'frequencia' });
    expect(a.levelPassos[0].obs).toHaveLength(OBS_MAX);
    const b = subirNivel({ level: 2, levelPassos: a.levelPassos }, { atributo: 'frequencia' }, AGORA);
    expect(b.level).toBe(3);
    expect(b.levelPassos.map(p => p.nivel)).toEqual([2, 3]); // pode repetir o mesmo atributo
    expect(subirNivel({ level: NIVEL_MAX }, undefined, AGORA).level).toBe(NIVEL_MAX);
  });
  it('atributo inválido é ignorado; obs vazia some', () => {
    const a = subirNivel({}, { atributo: 'xx' as never, obs: '   ' }, AGORA);
    expect(a.levelPassos[0].atributo).toBeUndefined();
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
  it('editar o passo atual muda atributo e observação sem mudar o nível', () => {
    const a = subirNivel({}, { atributo: 'intensidade', obs: 'a' }, AGORA);
    const passos = editarPassoAtual({ level: 2, levelPassos: a.levelPassos }, { atributo: 'duracao', obs: 'b' }, AGORA);
    expect(passos).toHaveLength(1);
    expect(passos[0]).toMatchObject({ nivel: 2, atributo: 'duracao', obs: 'b' });
  });
  it('tooltip: atributo aumentado + observação; catálogo sem atributo usa o texto do nível', () => {
    const p = subirNivel({}, { atributo: 'duracao', obs: 'mais 5 min' }, AGORA);
    expect(textoDoNivel({ level: 2, levelPassos: p.levelPassos }, true)).toEqual({ linha: 'Esta tarefa está com duração aumentada.', obs: 'mais 5 min' });
    expect(textoDoNivel({ level: 2 }, false, '3 good things').linha).toBe('Level 2: 3 good things.');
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
});
