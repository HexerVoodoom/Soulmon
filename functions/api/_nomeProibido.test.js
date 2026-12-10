import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { temNomeProibido, semNomeProibido } from './_nomeProibido.js';
import { SIMULADOS } from './_simulados.data.js';
import { upsertSimulado } from './_simulados.js';
import { claimNick, nickKey } from './_profile.js';
import { ENEMY_ROSTER } from '../../src/utils/enemyRoster';

const vetados = (nomes) => nomes.filter(temNomeProibido);

describe('nenhum nome nosso contém "bru"', () => {
  it('o filtro pega variações e o corretor as remove', () => {
    for (const n of ['Brume', 'Rubrume', 'bru.costa', 'B-rú', 'Brewix']) expect(temNomeProibido(n), n).toBe(true);
    for (const n of ['Brume', 'Sabrux', 'Brooka']) expect(temNomeProibido(semNomeProibido(n)), n).toBe(false);
  });
  it('simulados e roster de inimigos', () => {
    expect(vetados(SIMULADOS.flatMap((s) => [s.nick, s.petName]))).toEqual([]);
    expect(ENEMY_ROSTER.length).toBeGreaterThan(200);
    expect(vetados(ENEMY_ROSTER.map((e) => e.name))).toEqual([]);
  });
  it('manifests de arte', () => {
    const dir = new URL('../../src/assets/soulmon/', import.meta.url);
    const arquivos = readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('manifest.json'));
    const nomes = arquivos.flatMap((f) => [...readFileSync(new URL(f.replaceAll(String.fromCharCode(92), '/'), dir), 'utf8').matchAll(/"name":\s*"([^"]*)"/g)].map((m) => m[1]));
    expect(nomes.length).toBeGreaterThan(100);
    expect(vetados(nomes)).toEqual([]);
  });
  it('bancos do gerador de nomes, e o gerador passa pelo filtro', () => {
    const motor = readFileSync(new URL('../../src/utils/oracle/motor.ts', import.meta.url), 'utf8');
    const bancos = motor.slice(motor.indexOf('const ELEMENT_NAME_STEMS'), motor.indexOf('const CHAMPION_SHAPES'));
    const nomes = [...bancos.matchAll(/'([A-Za-z]+)'/g)].map((m) => m[1]);
    expect(nomes.length).toBeGreaterThan(100);
    expect(vetados(nomes)).toEqual([]);
    expect(motor).toContain('const baseName = semNomeProibido(');
  });
});

describe('bot já gravado com apelido vetado', () => {
  it('troca o nome, solta a reserva antiga e reserva a nova', async () => {
    const store = new Map();
    const env = { SOULMON_SAVES: {
      get: async (k) => store.get(k) ?? null,
      put: async (k, v) => { store.set(k, v); },
      delete: async (k) => { store.delete(k); },
    } };
    const p = SIMULADOS.find((s) => s.id === 'sim_0094');
    const agora = new Date('2026-12-10T10:00:00Z');
    await upsertSimulado(env, { ...p, nick: 'bru.costa' }, '2026-12-10', agora);
    expect(store.get(nickKey('bru.costa'))).toBe(p.id);

    const r = await upsertSimulado(env, p, '2026-12-10', agora);
    expect(r).toEqual({ wrote: true, name: 'lu.costa' });
    expect(store.has(nickKey('bru.costa'))).toBe(false);
    expect(store.get(nickKey('lu.costa'))).toBe(p.id);
    expect(JSON.parse(store.get(`profile:${p.id}`)).name).toBe('lu.costa');
    expect(await claimNick(env, 'outra-conta', 'lu.costa')).toBe(false);
  });
});
