import { describe, it, expect } from 'vitest';
// `?raw` pelo mesmo motivo documentado em `authBridge.test.ts`.
import fonte from '../../electron/modePolicy.js?raw';

const modulo = { exports: {} as { isAppMode(pkg: unknown, env?: object): boolean } };
new Function('module', 'exports', fonte)(modulo, modulo.exports);
const { isAppMode } = modulo.exports;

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
