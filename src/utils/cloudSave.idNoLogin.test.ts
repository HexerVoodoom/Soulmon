// @vitest-environment jsdom
/** Conta nova: o login já troca o `SAVE_ID` aleatório pelo do e-mail (compra no onboarding, 14/12/2026). */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { restaurarContaNoLogin, emailToSaveId } from './cloudSave';
import { STORAGE_KEYS } from './storageKeys';
import { readLocal } from './safeStorage';

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(STORAGE_KEYS.SAVE_ID, 'uuid-aleatorio');
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ found: false }), { status: 200 })));
});
afterEach(() => vi.unstubAllGlobals());

describe('restaurarContaNoLogin — conta sem save', () => {
  it('grava o id derivado do e-mail', async () => {
    expect(await restaurarContaNoLogin('nova@exemplo.com')).toBe('sem-save');
    expect(readLocal(STORAGE_KEYS.SAVE_ID)).toBe(await emailToSaveId('nova@exemplo.com'));
  });
  it('com o aparelho ainda de OUTRA conta, não mexe no id', async () => {
    localStorage.setItem(STORAGE_KEYS.USER_EMAIL, 'outra@exemplo.com');
    await restaurarContaNoLogin('nova@exemplo.com');
    expect(readLocal(STORAGE_KEYS.SAVE_ID)).toBe('uuid-aleatorio');
  });
});
