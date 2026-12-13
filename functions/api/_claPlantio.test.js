import { describe, it, expect } from 'vitest';
import { fakeKV } from './_claKv.testkit.js';
import {
  estacaoDoDia, arvoreDe, frutoDe, avaliarCrescimento, plantar, regar, proteger, sortear, colher, vistaDoPlantio, funcaoAtribuida,
  PLANTIO_DIAS, ARVORE_TIER_MAX, migrarEspecie, normalizarPlanta, normalizarMembro, lerPlanta, plantioKey, arvoresKey,
} from './_claPlantio.js';
import { diaDeNum, numDia } from './_coop.js';
import { readMail } from './_mensageiro.js';

const env = () => ({ DIGIAPP_SAVES: fakeKV() });
const A = 'saveA', B = 'saveB', C = 'saveC';
const grupo = (members = [A, B]) => ({ id: 'g1', members, desde: {} });
const dia = (base, n) => diaDeNum(numDia(base) + n);
/** D2 (dono, 01/11/2026): a função do dia é ATRIBUÍDA pelo servidor — 1 'protect' por clã/dia, os demais 'water'. */
const protetorDe = (g, d) => g.members.find(m => funcaoAtribuida(g, m, d) === 'protect');
const reganteDe = (g, d) => g.members.find(m => funcaoAtribuida(g, m, d) === 'water');

describe('plantio: calendário', () => {
  it('estação e espécie por mês (hemisfério sul)', () => {
    const cas = { '2026-09-01': 'cerejeira', '2026-11-30': 'cerejeira', '2026-12-01': 'cacto', '2027-02-28': 'cacto',
      '2026-03-01': 'abobora', '2026-05-31': 'abobora', '2026-06-01': 'pinheiro', '2026-08-31': 'pinheiro' };
    for (const [d, esp] of Object.entries(cas)) expect(estacaoDoDia(d).especie).toBe(esp);
  });
  it('janeiro/fevereiro pertencem ao verão que começou em dezembro', () => {
    expect(estacaoDoDia('2026-12-15').key).toBe('2026-verao');
    expect(estacaoDoDia('2027-01-10').key).toBe('2026-verao');
    expect(estacaoDoDia('2027-02-28').key).toBe('2026-verao');
    expect(estacaoDoDia('2027-03-01').key).toBe('2027-outono');
  });
});

describe('plantio: uma por estação', () => {
  it('segunda tentativa na mesma estação é recusada; estação nova com a planta crescendo também', async () => {
    const e = env(); const g = grupo();
    expect((await plantar(e, g, A, '2026-04-02')).ok).toBe(true);
    expect(await plantar(e, g, B, '2026-05-30')).toEqual({ ok: false, reason: 'already-planted' });
    expect((await plantar(e, g, B, '2026-06-02')).reason).toBe('not-grown');
  });
  it('rega 1x por dia por membro (só quem tem a função water); sem planta = no-plant', async () => {
    const e = env(); const g = grupo();
    expect((await regar(e, g, A, '2026-04-02')).reason).toBe('no-plant');
    await plantar(e, g, A, '2026-04-02');
    const r = reganteDe(g, '2026-04-02');
    // Cliente antigo (sem claSortear): a função atribuída vale do mesmo jeito.
    expect((await regar(e, g, r, '2026-04-02')).ok).toBe(true);
    expect((await regar(e, g, r, '2026-04-02')).reason).toBe('already-watered');
    expect((await regar(e, g, protetorDe(g, '2026-04-02'), '2026-04-02')).reason).toBe('no-draw');
  });
  it('proteção: só o protetor do dia, 1 por clã/dia', async () => {
    const e = env(); const g = grupo();
    await plantar(e, g, A, '2026-04-02');
    const p = protetorDe(g, '2026-04-02');
    expect((await proteger(e, g, reganteDe(g, '2026-04-02'), '2026-04-02')).reason).toBe('no-draw');
    expect((await proteger(e, g, p, '2026-04-02')).ok).toBe(true);
    expect((await proteger(e, g, p, '2026-04-02')).reason).toBe('already-protected');
  });
  it('D2: sortear devolve a função atribuída (idempotente) e ninguém fica sem ação', async () => {
    const e = env(); const g = grupo([A, B, C]); const d = '2026-04-02';
    await plantar(e, g, A, d);
    const kinds = [];
    for (const m of g.members) {
      const k = (await sortear(e, g, m, d)).kind;
      expect((await sortear(e, g, m, d)).kind).toBe(k);
      kinds.push(k);
      expect((await (k === 'water' ? regar : proteger)(e, g, m, d)).ok).toBe(true);
    }
    expect(kinds.filter(k => k === 'protect')).toHaveLength(1);
  });
});

describe('plantio: atribuição da função do dia', () => {
  const g = { id: 'clã-x', members: ['s1', 's2', 's3', 's4', 's5'], desde: {} };
  it('exatamente 1 protect por (clã, dia), determinístico', () => {
    for (let i = 0; i < 60; i++) {
      const d = dia('2026-04-01', i);
      const f = g.members.map(m => funcaoAtribuida(g, m, d));
      expect(f.filter(x => x === 'protect')).toHaveLength(1);
      expect(g.members.map(m => funcaoAtribuida(g, m, d))).toEqual(f);
    }
  });
  it('o protetor varia entre os dias (não é sempre o mesmo membro)', () => {
    const ps = new Set(Array.from({ length: 60 }, (_, i) => protetorDe(g, dia('2026-04-01', i))));
    expect(ps.size).toBeGreaterThan(1);
  });
  it('quem entra no meio do dia recebe water, e a entrada não muda o protetor de hoje', () => {
    const d = '2026-04-10';
    const antes = protetorDe(g, d);
    const g2 = { ...g, members: [...g.members, 'novo'], desde: { novo: d } };
    expect(funcaoAtribuida(g2, 'novo', d)).toBe('water');
    expect(protetorDe(g2, d)).toBe(antes);
  });
  it('clã criado hoje (todos com desde = hoje): o primeiro membro protege', () => {
    const d = '2026-04-10';
    const g3 = { id: 'novo', members: ['f', 'x'], desde: { f: d, x: d } };
    expect(funcaoAtribuida(g3, 'f', d)).toBe('protect');
    expect(funcaoAtribuida(g3, 'x', d)).toBe('water');
  });
});

describe('plantio: crescimento, atraso e colheita', () => {
  // D2: o protetor é o atribuído do dia e não rega. `semProtecao` pula a proteção; `nRegam` limita quantos regam.
  const cuidar = async (e, g, d, { semProtecao = false, nRegam } = {}) => {
    const protetor = protetorDe(g, d);
    const regam = g.members.filter(m => m !== protetor).slice(0, nRegam ?? g.members.length);
    for (const m of regam) await regar(e, g, m, d);
    if (!semProtecao) await proteger(e, g, protetor, d);
  };
  it('14 dias cuidados completam; o dia seguinte já não rega', async () => {
    const e = env(); const g = grupo(); const ini = '2026-04-01';
    await plantar(e, g, A, ini);
    for (let i = 0; i < PLANTIO_DIAS; i++) await cuidar(e, g, dia(ini, i));
    const v = await vistaDoPlantio(e, g, A, dia(ini, PLANTIO_DIAS - 1));
    expect(v).toMatchObject({ mature: true, stage: 4, progress: 100, delayed: false });
    expect((await regar(e, g, A, dia(ini, PLANTIO_DIAS))).reason).toBe('grown');
  });
  it('dia sem proteção OU sem metade da rega = +1 dia de atraso; nunca mata nem baixa a qualidade', async () => {
    const e = env(); const g = grupo([A, B, C]); const ini = '2026-04-01';
    await plantar(e, g, A, ini);
    await cuidar(e, g, dia(ini, 0));                                     // ok
    await cuidar(e, g, dia(ini, 1), { semProtecao: true });  // sem proteção
    await cuidar(e, g, dia(ini, 2), { nRegam: 1 });          // 1 de 3 < metade (2)
    await cuidar(e, g, dia(ini, 3), { nRegam: 2 });          // 2 de 3 = ok
    const v = await vistaDoPlantio(e, g, A, dia(ini, 4)); // hoje (dia 4) sem nada: pendente, não atraso
    expect(v.progress).toBe(Math.round((2 / PLANTIO_DIAS) * 100));
    expect(v.delayed).toBe(true);
    expect(v.mature).toBe(false);
    expect(v.tier).toBe(1);
    const c = avaliarCrescimento({ plantedDay: ini, today: dia(ini, 4), membros: g.members.map(m => ({ save: m })), membro: { [A]: { water: [], prot: [] } } });
    expect(c.delays).toBe(4); // sem registro nenhum: todos os dias passados são atraso, e a planta continua viva
    expect(c.mature).toBe(false);
  });
  it('membro que entrou depois não conta no denominador dos dias anteriores', () => {
    const membros = [{ save: A }, { save: B, desde: '2026-04-03' }];
    const membro = { [A]: { water: ['2026-04-01'], prot: ['2026-04-01'] }, [B]: { water: [], prot: [] } };
    expect(avaliarCrescimento({ plantedDay: '2026-04-01', today: '2026-04-01', membros, membro }).cared).toBe(1);
  });
  it('colheita: só madura, 1 fruto por semana ISO por membro, volta na semana seguinte', async () => {
    const e = env(); const g = grupo(); const ini = '2026-04-01';
    await plantar(e, g, A, ini);
    expect((await colher(e, g, A, ini)).reason).toBe('not-grown');
    for (let i = 0; i < PLANTIO_DIAS; i++) await cuidar(e, g, dia(ini, i));
    const fim = dia(ini, PLANTIO_DIAS - 1);
    const r = await colher(e, g, A, fim);
    expect(r.ok).toBe(true);
    expect(r.fruit).toMatchObject({ especie: 'abobora', tier: 1, bits: 5 });
    const rep1 = await colher(e, g, A, fim);          // repetir na mesma semana = mesma entrega, mesmo recibo
    expect(rep1).toMatchObject({ ok: true, repeat: true, receipt: r.receipt, fruit: r.fruit });
    expect((await colher(e, g, A, dia(fim, 1))).receipt).toBe(r.receipt);
    expect((await colher(e, g, B, fim)).ok).toBe(true);
    expect((await colher(e, g, A, dia(fim, 7))).ok).toBe(true);
    expect((await vistaDoPlantio(e, g, A, dia(fim, 7))).mine.canHarvest).toBe(false);
  });
  it('vista não vaza saveId nem contagem por pessoa', async () => {
    const e = env(); const g = grupo();
    await plantar(e, g, A, '2026-04-01');
    await cuidar(e, g, '2026-04-01');
    const txt = JSON.stringify(await vistaDoPlantio(e, g, B, '2026-04-01'));
    expect(txt).not.toContain(A);
    expect(txt).not.toContain('"water"');
    expect(txt).not.toContain('"prot"');
  });
});

describe('plantio: árvore persiste (D-17)', () => {
  it('nível = 1 + anos completados ANTES; tier acompanha, com teto', () => {
    expect(arvoreDe(undefined, 2027)).toEqual({ nivel: 1, tier: 1 });
    expect(arvoreDe([2027], 2027)).toEqual({ nivel: 1, tier: 1 });
    expect(arvoreDe([2026], 2027)).toEqual({ nivel: 2, tier: 2 });
    expect(arvoreDe([2026, 2027], 2029)).toEqual({ nivel: 3, tier: 3 });
    expect(arvoreDe([2026, 2027, 2028, 2029], 2035).tier).toBe(ARVORE_TIER_MAX);
    expect(frutoDe('abobora', 99).tier).toBe(ARVORE_TIER_MAX);
    expect(frutoDe('abobora', 2)).toMatchObject({ id: 'fruto-abobora-t2', bits: 10 });
  });
  const completar = async (e, g, ini) => {
    for (let i = 0; i < PLANTIO_DIAS; i++) {
      const d = dia(ini, i), protetor = protetorDe(g, d);
      for (const m of g.members) if (m !== protetor) await regar(e, g, m, d);
      await proteger(e, g, protetor, d);
    }
  };
  it('primeira completa é a etapa 1; no ano seguinte sobe para a 2', async () => {
    const e = env(); const g = grupo();
    expect((await plantar(e, g, A, '2027-04-01')).planta).toMatchObject({ species: 'abobora', nivel: 1, tier: 1 });
    await completar(e, g, '2027-04-01');
    await vistaDoPlantio(e, g, A, dia('2027-04-01', PLANTIO_DIAS - 1));
    const p = await plantar(e, g, A, '2028-04-01');
    expect(p.planta).toMatchObject({ nivel: 2, tier: 2 });
    expect((await vistaDoPlantio(e, g, B, '2028-04-01')).completed).toEqual({ abobora: [2027] });
  });
  it('completou e ninguém olhou: a vista da estação seguinte ainda anota, antes do próximo plantio', async () => {
    const e = env(); const g = grupo();
    await plantar(e, g, A, '2026-04-01');
    await completar(e, g, '2026-04-01');
    await e.DIGIAPP_SAVES.delete(arvoresKey(g.id));
    const v = await vistaDoPlantio(e, g, A, '2026-06-01');
    expect(v).toMatchObject({ planted: false, canPlant: true, completed: { abobora: [2026] } });
  });
  it('o registro de completas NÃO expira (com TTL de 400 dias o nível voltava a 1)', async () => {
    const e = env(); const g = grupo(); const kv = e.DIGIAPP_SAVES; const put = kv.put.bind(kv);
    const opcoes = [];
    kv.put = (k, v, o) => { if (k === arvoresKey(g.id)) opcoes.push(o); return put(k, v, o); };
    await kv.put(arvoresKey(g.id), JSON.stringify({ abobora: 2025 }));
    opcoes.length = 0;
    await plantar(e, g, A, '2026-04-01');
    await completar(e, g, '2026-04-01');
    await vistaDoPlantio(e, g, A, dia('2026-04-01', PLANTIO_DIAS - 1));
    expect(opcoes).toEqual([undefined]); // gravado uma vez, sem expirationTtl
    expect(JSON.parse(await kv.get(arvoresKey(g.id)))).toEqual({ abobora: 2025, completas: { abobora: [2026] } });
  });
});

describe('plantio: migração das espécies aposentadas (D-38)', () => {
  it('girassol -> cerejeira, melancia -> cacto; espécie nova e lixo passam intactos (idempotente)', () => {
    expect(migrarEspecie('girassol')).toBe('cerejeira');
    expect(migrarEspecie('melancia')).toBe('cacto');
    for (const e of ['abobora', 'pinheiro', 'cerejeira', 'cacto', 'x', undefined]) expect(migrarEspecie(e)).toBe(e);
    expect(migrarEspecie(migrarEspecie('girassol'))).toBe('cerejeira');
  });
  it('planta salva com girassol continua plantada (não some) e vira cerejeira', () => {
    const velho = { v: 1, season: '2026-primavera', species: 'girassol', plantedDay: '2026-09-02', by: 'a', nivel: 1, tier: 1 };
    const novo = normalizarPlanta(velho);
    expect(novo).toMatchObject({ species: 'cerejeira', season: '2026-primavera' });
    expect(normalizarPlanta(novo)).toEqual(novo);
  });
  it('fruto guardado como última colheita migra id e espécie, 2x dá o mesmo', () => {
    const m = normalizarMembro({ last: { week: '2026-W40', receipt: 'r', fruit: { id: 'fruto-melancia-t1', especie: 'melancia', tier: 1, bits: 5 } } });
    expect(m.last.fruit).toMatchObject({ id: 'fruto-cacto-t1', especie: 'cacto' });
    expect(normalizarMembro(m).last.fruit).toEqual(m.last.fruit);
  });
  it('KV com planta antiga: lerPlanta devolve a espécie nova', async () => {
    const e = env();
    await e.DIGIAPP_SAVES.put(plantioKey('g1'), JSON.stringify({ v: 1, season: '2026-verao', species: 'melancia', plantedDay: '2026-12-02', by: 'a', nivel: 1, tier: 1 }));
    expect((await lerPlanta(e, 'g1')).species).toBe('cacto');
  });
});

describe('plantio: uma por vez (dono, 30/11/2026)', () => {
  const crescer = async (e, g, ini) => {
    for (let i = 0; i < PLANTIO_DIAS; i++) {
      const d = dia(ini, i), protetor = protetorDe(g, d);
      for (const m of g.members) if (m !== protetor) await regar(e, g, m, d);
      await proteger(e, g, protetor, d);
    }
  };
  it('imatura segue sendo cuidada na estação seguinte e trava o plantio; madura atrasada libera', async () => {
    const e = env(); const g = grupo();
    await plantar(e, g, A, '2026-05-25');
    const v = await vistaDoPlantio(e, g, A, '2026-06-02');
    expect(v).toMatchObject({ planted: true, canPlant: false, season: 'outono', species: 'abobora', carriedYear: 2026 });
    expect((await plantar(e, g, A, '2026-06-02')).reason).toBe('not-grown');
    await crescer(e, g, '2026-06-02');
    const fim = dia('2026-06-02', PLANTIO_DIAS - 1);
    expect(await vistaDoPlantio(e, g, A, fim)).toMatchObject({ planted: true, mature: true, canPlant: true, upgrade: false });
    expect((await plantar(e, g, A, fim)).planta).toMatchObject({ species: 'pinheiro' });
  });
  it('estação que já tem árvore completa oferece melhorar', async () => {
    const e = env(); const g = grupo();
    await plantar(e, g, A, '2026-04-01');
    await crescer(e, g, '2026-04-01');
    await vistaDoPlantio(e, g, A, dia('2026-04-01', PLANTIO_DIAS - 1));
    expect(await vistaDoPlantio(e, g, A, '2027-04-01')).toMatchObject({ planted: false, canPlant: true, upgrade: true });
    expect(await vistaDoPlantio(e, g, A, '2027-06-02')).toMatchObject({ canPlant: true, upgrade: false });
  });
  it('D-53: "Melhorar" olha a espécie PLANTADA, e a oferta dá os Bits do fruto por espécie', async () => {
    const e = env(); const g = grupo();
    await plantar(e, g, A, '2026-04-01');
    await crescer(e, g, '2026-04-01');
    await vistaDoPlantio(e, g, A, dia('2026-04-01', PLANTIO_DIAS - 1));
    const v = await vistaDoPlantio(e, g, A, '2027-06-02');
    expect(v.offer).toMatchObject({ abobora: { upgrade: true, level: 2, bits: 10 }, pinheiro: { upgrade: false, bits: 5 } });
    await plantar(e, g, A, '2027-06-02', 'abobora');
    expect(await vistaDoPlantio(e, g, A, '2027-06-02')).toMatchObject({ species: 'abobora', seasonSpecies: 'pinheiro', upgrade: true });
  });
});

describe('D-53: o clã escolhe a árvore no modal da Lilia', () => {
  it('planta a espécie escolhida (fora da estação também); inválida cai na da estação', async () => {
    const e = env(); const g = grupo();
    expect((await plantar(e, g, A, '2026-04-02', 'cerejeira')).planta).toMatchObject({ species: 'cerejeira', season: '2026-outono' });
    expect(await vistaDoPlantio(e, g, A, '2026-04-02')).toMatchObject({ species: 'cerejeira', seasonSpecies: 'abobora', planted: true });
    const e2 = env();
    expect((await plantar(e2, g, A, '2026-04-02', 'girassol')).planta.species).toBe('abobora');
    expect((await plantar(env(), g, A, '2026-04-02')).planta.species).toBe('abobora');
  });
});

describe('D-52: a Lilia avisa por carta quando a árvore cresce', () => {
  const cuidar = async (e, g, d) => {
    const protetor = protetorDe(g, d);
    for (const m of g.members.filter(x => x !== protetor)) await regar(e, g, m, d);
    await proteger(e, g, protetor, d);
  };
  const caixa = async (e, id) => (await readMail(e, e.DIGIAPP_SAVES, id)).filter(m => m.kind === 'guild-grove');
  it('uma carta da Lilia por estágio (1..4) para TODOS os membros, sem repetir na releitura', async () => {
    const e = env(); const g = grupo([A, B, C]); const ini = '2026-04-01';
    await plantar(e, g, A, ini);
    expect(await caixa(e, A)).toEqual([]);
    for (let i = 0; i < PLANTIO_DIAS; i++) { await cuidar(e, g, dia(ini, i)); await vistaDoPlantio(e, g, A, dia(ini, i + 1)); }
    await vistaDoPlantio(e, g, B, dia(ini, PLANTIO_DIAS + 1));
    for (const m of [A, B, C]) {
      const cartas = await caixa(e, m);
      expect(cartas.map(c => c.mid.split(':').pop()).sort()).toEqual(['1', '2', '3', '4']);
      expect(cartas.every(c => c.npc === 'lilia')).toBe(true);
    }
    expect((await caixa(e, A)).find(c => c.mid.endsWith(':4')).titlePt).toBe('A árvore do clã amadureceu');
  });
});

describe('D-135: ninguém planta sozinho e fica visível quem plantou', () => {
  it('árvore madura não replanta sozinha; a vista mostra quem plantou depois que alguém escolhe', async () => {
    const e = env(); const g = grupo(); const ini = '2026-04-01';
    await plantar(e, g, A, ini, 'pinheiro');
    for (let n = 0; n < PLANTIO_DIAS; n++) {
      const d = dia(ini, n);
      await regar(e, g, reganteDe(g, d), d); await proteger(e, g, protetorDe(g, d), d);
    }
    const fim = dia(ini, 70); // estação seguinte: a madura sai de cena e NINGUÉM foi plantado
    const vazia = await vistaDoPlantio(e, g, B, fim);
    expect(vazia).toMatchObject({ planted: false, canPlant: true });
    expect(await lerPlanta(e, 'g1')).toMatchObject({ by: A, species: 'pinheiro' }); // a antiga segue gravada; nada novo
    await plantar(e, g, B, fim, 'cacto');
    const nomes = { [B]: 'Bia' };
    const v = await vistaDoPlantio(e, g, A, fim, async s => nomes[s] ?? null);
    expect(v).toMatchObject({ planted: true, plantedBy: 'Bia', plantedByMe: false, species: 'cacto' });
    expect(await vistaDoPlantio(e, g, B, fim)).toMatchObject({ plantedByMe: true });
  });
});
