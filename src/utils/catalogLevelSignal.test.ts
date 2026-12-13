import { describe, it, expect, beforeAll } from 'vitest';
import { diasSeguidosAbaixoDaMeta, constanciaParaSubir, catalogLevelSignal, pickCatalogLevelInviteCandidate } from './catalogLevelSignal';
import { emptyRhythm, completeHabit, applyMissedDay, dayKeyOf } from './habitRhythm';
import type { HabitRhythm } from './habitRhythm';
import { ACTIVITY_CATALOG } from '../data/activityCatalog';
import { loadCatalog } from '../data/catalogoCarga';

const HOJE = new Date('2026-09-28T12:00:00');

function dia(n: number): Date {
  return new Date(HOJE.getTime() - n * 86400000);
}

describe('diasSeguidosAbaixoDaMeta (SPEC-v5 §3, marcou = cumpriu)', () => {
  const faltas = (r: HabitRhythm, de: number, ate: number) => { for (let i = de; i <= ate; i++) r = applyMissedDay(r, dayKeyOf(dia(i))); return r; };

  it('sem histórico: 0', () => {
    expect(diasSeguidosAbaixoDaMeta(emptyRhythm(), HOJE)).toBe(0);
  });
  it('2 dias devidos seguidos sem cumprir NÃO oferece; 3 oferece (descer)', () => {
    const dois = faltas(emptyRhythm(), 1, 2);
    expect(diasSeguidosAbaixoDaMeta(dois, HOJE)).toBe(2);
    expect(catalogLevelSignal({ currentLevel: 2, rhythm: dois, now: HOJE, levelSetAt: dia(60).toISOString() })).toBeNull();
    const tres = faltas(emptyRhythm(), 1, 3);
    expect(diasSeguidosAbaixoDaMeta(tres, HOJE)).toBe(3);
    expect(catalogLevelSignal({ currentLevel: 2, rhythm: tres, now: HOJE, levelSetAt: dia(60).toISOString() })).toBe('down');
  });
  it('um dia FEITO no meio zera a contagem', () => {
    let r = faltas(emptyRhythm(), 1, 2);
    r = completeHabit(r, dayKeyOf(dia(3)));
    r = faltas(r, 4, 9);
    expect(diasSeguidosAbaixoDaMeta(r, HOJE)).toBe(2);
  });
  it('dia protegido por escudo e ausência NÃO contam e NÃO quebram', () => {
    let r = faltas(emptyRhythm(), 1, 1);
    r = { ...r, shielded: [...r.shielded, dayKeyOf(dia(2))] }; // escudo
    r = faltas(r, 4, 5); // o dia 3 fica sem registro: ausência
    expect(diasSeguidosAbaixoDaMeta(r, HOJE)).toBe(3);
  });
  it('LV1 nunca recebe a oferta de descer', () => {
    const r = faltas(emptyRhythm(), 1, 10);
    expect(catalogLevelSignal({ currentLevel: 1, rhythm: r, now: HOJE, levelSetAt: dia(60).toISOString() })).toBeNull();
  });
});

describe('catalogLevelSignal', () => {
  it('sugere SUBIR quando constância de 21 dias é alta e o item já está no nível há tempo suficiente', () => {
    let r = emptyRhythm();
    for (let i = 1; i <= 21; i++) r = completeHabit(r, dayKeyOf(dia(i)));
    const signal = catalogLevelSignal({
      currentLevel: 1, rhythm: r, now: HOJE,
      levelSetAt: dia(30).toISOString(),
    });
    expect(signal).toBe('up');
  });

  it('NÃO sugere subir se levelSetAt está ausente (nunca assume tempo não observado)', () => {
    let r = emptyRhythm();
    for (let i = 1; i <= 21; i++) r = completeHabit(r, dayKeyOf(dia(i)));
    const signal = catalogLevelSignal({ currentLevel: 1, rhythm: r, now: HOJE });
    expect(signal).not.toBe('up');
  });

  it('NUNCA sugere subir em item optInOnly, mesmo com constância perfeita', () => {
    let r = emptyRhythm();
    for (let i = 1; i <= 21; i++) r = completeHabit(r, dayKeyOf(dia(i)));
    const signal = catalogLevelSignal({
      currentLevel: 1, optInOnly: true, rhythm: r, now: HOJE, levelSetAt: dia(30).toISOString(),
    });
    expect(signal).not.toBe('up');
  });

  it('sugere DESCER com 3 dias devidos seguidos sem cumprir', () => {
    let r = emptyRhythm();
    for (let i = 1; i <= 30; i++) r = applyMissedDay(r, dayKeyOf(dia(i)));
    const signal = catalogLevelSignal({
      currentLevel: 2, rhythm: r, now: HOJE, levelSetAt: dia(60).toISOString(),
    });
    expect(signal).toBe('down');
  });

  it('item optInOnly ainda pode descer', () => {
    let r = emptyRhythm();
    for (let i = 1; i <= 30; i++) r = applyMissedDay(r, dayKeyOf(dia(i)));
    const signal = catalogLevelSignal({
      currentLevel: 2, optInOnly: true, rhythm: r, now: HOJE, levelSetAt: dia(60).toISOString(),
    });
    expect(signal).toBe('down');
  });

  it('cooldown após recusa bloqueia nova oferta de descer', () => {
    let r = emptyRhythm();
    for (let i = 1; i <= 30; i++) r = applyMissedDay(r, dayKeyOf(dia(i)));
    const signal = catalogLevelSignal({
      currentLevel: 2, rhythm: r, now: HOJE, levelSetAt: dia(60).toISOString(),
      lastDownDeclineAt: dia(2).toISOString(),
    });
    expect(signal).toBeNull();
  });

  it('nada quando a constância está no meio do caminho', () => {
    let r = emptyRhythm();
    for (let i = 1; i <= 10; i++) r = i % 2 === 0 ? completeHabit(r, dayKeyOf(dia(i))) : applyMissedDay(r, dayKeyOf(dia(i)));
    const signal = catalogLevelSignal({ currentLevel: 2, rhythm: r, now: HOJE, levelSetAt: dia(30).toISOString() });
    expect(signal).toBeNull();
  });
});

describe('convite de SUBIR: ausência conta como perdida (21 dias)', () => {
  const feitos = (de: number, ate: number) => { let r = emptyRhythm(); for (let i = de; i <= ate; i++) r = completeHabit(r, dayKeyOf(dia(i))); return r; };
  const desde = (n: number) => dia(n).toISOString();

  it('feitos nos dias 8..20 e sumiu os últimos 7: 13/20 = 65% (antes 100%) -> sem convite', () => {
    const r = feitos(8, 20);
    expect(constanciaParaSubir(r, HOJE, desde(30))).toBeCloseTo(13 / 20);
    expect(catalogLevelSignal({ currentLevel: 1, rhythm: r, now: HOJE, levelSetAt: desde(30) })).toBeNull();
  });
  it('ausência de 2 dias no meio (18/20 = 90%) ainda convida', () => {
    let r = feitos(1, 20);
    r = { ...r, done: r.done.filter((k) => k !== dayKeyOf(dia(5)) && k !== dayKeyOf(dia(6))) };
    expect(catalogLevelSignal({ currentLevel: 1, rhythm: r, now: HOJE, levelSetAt: desde(30) })).toBe('up');
  });
  it('dias antes do início do nível não contam; hoje sem marcar não conta', () => {
    expect(constanciaParaSubir(feitos(1, 10), HOJE, desde(10))).toBe(1);
  });
  it('escudo conta como feito; sem início = 0', () => {
    const r = { ...feitos(2, 20), shielded: [dayKeyOf(dia(1))] };
    expect(constanciaParaSubir(r, HOJE, desde(30))).toBe(1);
    expect(constanciaParaSubir(r, HOJE, undefined)).toBe(0);
  });
  it('DESCER segue perdoando ausência: sem registros nenhum dia = sem oferta', () => {
    expect(catalogLevelSignal({ currentLevel: 2, rhythm: emptyRhythm(), now: HOJE, levelSetAt: desde(60) })).toBeNull();
  });
});

describe('pickCatalogLevelInviteCandidate', () => {
  // O catálogo carrega sob demanda no app; aqui ele é carregado antes.
  beforeAll(async () => { await loadCatalog(); });
  const item = ACTIVITY_CATALOG.find((i) => !i.optInOnly)!;
  const optInItem = ACTIVITY_CATALOG.find((i) => i.optInOnly)!;

  function rhythmSubindo(): HabitRhythm {
    let r = emptyRhythm();
    for (let i = 1; i <= 21; i++) r = completeHabit(r, dayKeyOf(dia(i)));
    return r;
  }

  it('respeita o teto de 1 convite por dia — devolve null se já mostrou hoje', () => {
    const activities = [{ id: 'a1', catalogId: item.id, level: 1 as const, catalogLevelSetAt: dia(30).toISOString() }];
    const habitRhythms = { a1: rhythmSubindo() };
    const candidate = pickCatalogLevelInviteCandidate(activities, habitRhythms, HOJE, dayKeyOf(HOJE));
    expect(candidate).toBeNull();
  });

  it('sem teto atingido, devolve o primeiro hábito com sugestão pendente, na ORDEM do array', () => {
    const activities = [
      { id: 'sem-catalogo' }, // sem catalogId — ignorado
      { id: 'a1', catalogId: item.id, level: 1 as const, catalogLevelSetAt: dia(30).toISOString() },
      { id: 'a2', catalogId: item.id, level: 1 as const, catalogLevelSetAt: dia(30).toISOString() },
    ];
    const habitRhythms = { a1: rhythmSubindo(), a2: rhythmSubindo() };
    const candidate = pickCatalogLevelInviteCandidate(activities, habitRhythms, HOJE, undefined);
    expect(candidate?.activity.id).toBe('a1');
    expect(candidate?.suggestion).toBe('up');
  });

  it('devolve null quando nenhuma atividade tem catalogId', () => {
    const activities = [{ id: 'a1' }, { id: 'a2' }];
    const candidate = pickCatalogLevelInviteCandidate(activities, {}, HOJE, undefined);
    expect(candidate).toBeNull();
  });

  it('item optInOnly pode aparecer como candidato de DESCER, nunca de SUBIR', () => {
    let r = emptyRhythm();
    for (let i = 1; i <= 30; i++) r = applyMissedDay(r, dayKeyOf(dia(i)));
    const activities = [{ id: 'a1', catalogId: optInItem.id, level: 2 as const, catalogLevelSetAt: dia(60).toISOString() }];
    const candidate = pickCatalogLevelInviteCandidate(activities, { a1: r }, HOJE, undefined);
    expect(candidate?.suggestion).toBe('down');
  });

  it('catalogId que não existe no pool é ignorado, sem lançar', () => {
    const activities = [{ id: 'a1', catalogId: 'id-que-nao-existe', level: 1 as const }];
    expect(() => pickCatalogLevelInviteCandidate(activities, {}, HOJE, undefined)).not.toThrow();
    expect(pickCatalogLevelInviteCandidate(activities, {}, HOJE, undefined)).toBeNull();
  });
});

describe('diasSeguidosAbaixoDaMeta com meta (SPEC-v5 §3b, PR3b)', () => {
  const k = (n: number) => dayKeyOf(dia(n));
  const feito = (r: HabitRhythm, n: number, v?: number) => {
    const c = completeHabit(r, k(n));
    return v === undefined ? c : { ...c, valores: { ...c.valores, [k(n)]: v } };
  };
  it('marcado com valor < meta conta como abaixo; 3 oferece', () => {
    const r = feito(feito(feito(emptyRhythm(), 1, 5), 2, 5), 3, 9);
    expect(diasSeguidosAbaixoDaMeta(r, HOJE, 10)).toBe(3);
    expect(diasSeguidosAbaixoDaMeta(r, HOJE)).toBe(0); // sem meta: marcar cumpre
    expect(catalogLevelSignal({ currentLevel: 3, rhythm: r, now: HOJE, levelSetAt: dia(60).toISOString(), meta: 10 })).toBe('down');
  });
  it('valor >= meta no meio zera; done legado sem valor = meta atingida', () => {
    expect(diasSeguidosAbaixoDaMeta(feito(feito(emptyRhythm(), 1, 5), 2, 10), HOJE, 10)).toBe(1);
    expect(diasSeguidosAbaixoDaMeta(feito(feito(emptyRhythm(), 1, 5), 2), HOJE, 10)).toBe(1);
  });
  it('escudo e ausência seguem perdoados', () => {
    let r = feito(emptyRhythm(), 1, 2);
    r = { ...r, shielded: [...r.shielded, k(2)] };
    r = feito(r, 4, 2);
    expect(diasSeguidosAbaixoDaMeta(r, HOJE, 10)).toBe(2);
  });
});
