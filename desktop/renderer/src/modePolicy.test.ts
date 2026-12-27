import { describe, it, expect } from 'vitest';
// `?raw` pelo mesmo motivo documentado em `authBridge.test.ts`.
import fonte from '../../electron/modePolicy.js?raw';

import { AREAS } from '../../../src/navigation';

const modulo = { exports: {} as {
  isAppMode(pkg: unknown, env?: object): boolean;
  resolveUiMode(prefs: unknown, env?: object): 'map3d' | 'classic';
  sanitizeArea(v: unknown): string | null;
  restoreMapPosition(salvo: unknown, tamanho: { width: number; height: number }, areas: Array<{ x: number; y: number; width: number; height: number }>): { x: number; y: number } | null;
  MAP_AREAS: string[];
  DEFAULT_UI_MODE: string;
} };
new Function('module', 'exports', fonte)(modulo, modulo.exports);
const { isAppMode, resolveUiMode, sanitizeArea, restoreMapPosition, MAP_AREAS, DEFAULT_UI_MODE } = modulo.exports;

describe('modo app x overlay', () => {
  it('o padrao continua sendo o overlay', () => {
    expect(isAppMode({}, {})).toBe(false);
    expect(isAppMode({ appMode: 'false' }, {})).toBe(false);
    expect(isAppMode(null)).toBe(false);
  });
  it('liga pela marca do empacotamento (booleano ou string) ou pela env', () => {
    expect(isAppMode({ appMode: true }, {})).toBe(true);
    expect(isAppMode({ appMode: 'true' }, {})).toBe(true);
    expect(isAppMode({}, { SOULMON_DESKTOP_MODE: 'app' })).toBe(true);
  });
});

// ---- casca do desktop: mapa 3D (padrão) × interface clássica ----

describe('casca do desktop (resolveUiMode)', () => {
  it('o padrão é o mapa 3D', () => {
    expect(DEFAULT_UI_MODE).toBe('map3d');
    expect(resolveUiMode(undefined, {})).toBe('map3d');
    expect(resolveUiMode({}, {})).toBe('map3d');
  });
  it('a escolha gravada do jogador vale', () => {
    expect(resolveUiMode({ ui: 'classic' }, {})).toBe('classic');
    expect(resolveUiMode({ ui: 'map3d' }, {})).toBe('map3d');
  });
  it('preferência corrompida cai no padrão, nunca em erro', () => {
    for (const lixo of [null, 'classic', 7, [], { ui: 'outra' }, { ui: 1 }, { ui: null }]) expect(resolveUiMode(lixo, {})).toBe('map3d');
  });
  it('a variável de ambiente vence a escolha gravada; valor inválido é ignorado', () => {
    expect(resolveUiMode({ ui: 'map3d' }, { SOULMON_DESKTOP_UI: 'classic' })).toBe('classic');
    expect(resolveUiMode({ ui: 'classic' }, { SOULMON_DESKTOP_UI: 'qualquer' })).toBe('classic');
  });
});

describe('área pedida pelo mapa 3D (sanitizeArea)', () => {
  it('a lista do processo principal é a MESMA do app (AREAS)', () => {
    expect([...MAP_AREAS]).toEqual([...AREAS]);
  });
  it('só passa uma das sete áreas', () => {
    for (const a of AREAS) expect(sanitizeArea(a)).toBe(a);
    for (const lixo of ['home', 'map', 'area:mercado', 'https://x.example', '', null, undefined, 3, {}]) expect(sanitizeArea(lixo)).toBeNull();
  });
});

describe('posição salva da janela do mapa (restoreMapPosition)', () => {
  const tela = [{ x: 0, y: 0, width: 1920, height: 1040 }];
  const tam = { width: 560, height: 620 };
  it('devolve a posição que ainda cabe numa tela', () => {
    expect(restoreMapPosition({ x: 1300, y: 380 }, tam, tela)).toEqual({ x: 1300, y: 380 });
  });
  it('monitor que sumiu, lixo ou ausência = null (a janela volta ao canto padrão)', () => {
    expect(restoreMapPosition({ x: 2600, y: 300 }, tam, tela)).toBeNull();
    expect(restoreMapPosition({ x: -900, y: 300 }, tam, tela)).toBeNull();
    expect(restoreMapPosition({ x: 100, y: 5000 }, tam, tela)).toBeNull();
    for (const lixo of [null, undefined, {}, { x: 'a', y: 1 }, { x: NaN, y: 2 }, 'x']) expect(restoreMapPosition(lixo, tam, tela)).toBeNull();
  });
});
