/** Prêmios do early access: o servidor conta os dias, concede, ignora o que o cliente forja e é idempotente. */
import { describe, it, expect } from 'vitest';
import { enforceEarlyAccess, EA_ATRASO_DIAS, EA_MARCOS, EA_INICIO_MS, EA_FIM_MS, diaBrasilia } from './_earlyAccess.js';
import { enforceWidgetFramesOwned } from './_widgetFrames.js';
import { frameIdOrNull } from './_frames.js';
import * as cliente from '../../src/utils/earlyAccess';

/** Meio-dia em Brasília do dia N de dezembro. */
const dia = (n) => Date.UTC(2026, 11, n, 15);
const iso = (n) => new Date(dia(n)).toISOString();
/** Simula um jogador que sincroniza a cada dia concluído. */
function jogar(diasN, inicial) {
  let gravado = inicial;
  const feitos = [];
  let info = null;
  for (const n of diasN) {
    feitos.push({ id: `t${n}`, completedAt: iso(n) });
    const r = enforceEarlyAccess({ completedTasks: [...feitos] }, gravado, dia(n) + 1000);
    gravado = r.state; info = r.info;
  }
  return { gravado, info };
}

describe('early access (servidor)', () => {
  it('paridade com o cliente: janela, marcos e posse', () => {
    expect(EA_INICIO_MS).toBe(cliente.EA_INICIO_MS);
    expect(EA_FIM_MS).toBe(cliente.EA_FIM_MS);
    expect(EA_MARCOS.map(({ dias, premio }) => ({ dias, premio }))).toEqual(cliente.EA_MARCOS);
    for (const m of EA_MARCOS) expect(cliente.curarPosseEarlyAccess({ eaPremios: [m.premio] })[m.campo]).toEqual([m.premio]);
  });
  it('marcos 3/7/14/21 com dias não consecutivos', () => {
    expect(jogar([1, 2]).gravado.eaPremios).toBeUndefined();
    expect(jogar([1, 5, 9]).gravado.eaPremios).toEqual(['ea-fundo']);
    const r = jogar(Array.from({ length: 21 }, (_, i) => i + 1));
    expect(r.gravado.eaPremios).toEqual(cliente.EA_PREMIOS);
    expect(r.gravado.ownedBackgrounds).toContain('ea-fundo');
    expect(r.gravado.ownedFrames).toContain('ea-moldura');
    expect(r.gravado.widgetFramesOwned).toContain('ea_dezembro');
    expect(r.gravado.ownedFurniture).toContain('furn-ea-farol');
    expect(r.info.dias).toHaveLength(21);
  });
  it('hábito (activityLog) conta e o mesmo dia conta uma vez', () => {
    const r = enforceEarlyAccess({ activityLog: [iso(2), iso(2)], completedTasks: [{ completedAt: iso(2) }] }, undefined, dia(2) + 1);
    expect(r.state.eaDias).toEqual(['2026-12-02']);
  });
  it('virada em Brasília: 30/11 23:59 e 01/01 00:00 não contam', () => {
    expect(diaBrasilia(EA_INICIO_MS)).toBe('2026-12-01');
    const antes = new Date(EA_INICIO_MS - 60000).toISOString();
    expect(enforceEarlyAccess({ activityLog: [antes] }, undefined, EA_INICIO_MS + 1).state.eaDias).toBeUndefined();
    const depois = new Date(EA_FIM_MS).toISOString();
    expect(enforceEarlyAccess({ activityLog: [depois] }, undefined, EA_FIM_MS + 1).state.eaDias).toBeUndefined();
    const ultimo = new Date(EA_FIM_MS - 60000).toISOString();
    expect(enforceEarlyAccess({ activityLog: [ultimo] }, undefined, EA_FIM_MS + 3600_000).state.eaDias).toEqual(['2026-12-31']);
  });
  it('antes do evento: sem info e nada concedido', () => {
    const r = enforceEarlyAccess({ activityLog: [iso(1)] }, undefined, EA_INICIO_MS - 1);
    expect(r.info).toBeNull();
    expect(r.state.eaDias).toBeUndefined();
  });
  it('futuro e atraso maior que a janela são recusados', () => {
    expect(enforceEarlyAccess({ activityLog: [iso(10)] }, undefined, dia(2)).state.eaDias).toBeUndefined();
    expect(enforceEarlyAccess({ activityLog: [iso(1), iso(20)] }, undefined, dia(20) + 1).state.eaDias).toEqual(['2026-12-20']);
  });
  it('atraso offline: aceita até 3 dias, recusa o 4º', () => {
    expect(EA_ATRASO_DIAS).toBe(3);
    const r = enforceEarlyAccess({ activityLog: [iso(6), iso(7), iso(10)] }, undefined, dia(10) + 1);
    expect(r.state.eaDias).toEqual(['2026-12-07', '2026-12-10']);
  });
  it('campos e posse forjados pelo cliente são descartados', () => {
    const r = enforceEarlyAccess({
      eaDias: ['2026-12-01', '2026-12-02', '2026-12-03'], eaPremios: [...cliente.EA_PREMIOS], eaAvisados: ['ea-fundo'],
      ownedBackgrounds: ['ea-fundo', 'founder-fundo'], ownedFrames: ['ea-moldura'], widgetFramesOwned: ['ea_dezembro'], ownedFurniture: ['furn-ea-farol'],
    }, undefined, dia(3));
    expect(r.state.eaPremios).toBeUndefined();
    expect(r.state.eaAvisados).toBeUndefined();
    expect(r.state.ownedBackgrounds).toEqual(['founder-fundo']);
    expect([r.state.ownedFrames, r.state.widgetFramesOwned, r.state.ownedFurniture]).toEqual([[], [], []]);
  });
  it('idempotente, nunca perde o gravado (cliente antigo/reset) e avisados em união', () => {
    const { gravado } = jogar([1, 2, 3]);
    const a = enforceEarlyAccess({ eaAvisados: ['ea-fundo'] }, gravado, dia(20)).state;
    const b = enforceEarlyAccess({}, a, dia(40)).state;
    expect(b.eaDias).toEqual(gravado.eaDias);
    expect(b.eaPremios).toEqual(['ea-fundo']);
    expect(b.eaAvisados).toEqual(['ea-fundo']);
    expect(b.ownedBackgrounds).toEqual(['ea-fundo']);
  });
  it('a moldura e a skin passam pelas listas fechadas do servidor', () => {
    expect(frameIdOrNull('ea-moldura')).toBe('ea-moldura');
    expect(enforceWidgetFramesOwned({}, ['ea_dezembro', 'lixo'])).toEqual(['ea_dezembro']);
  });
});
