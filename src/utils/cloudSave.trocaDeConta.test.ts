/**
 * D-23 (07/12/2026): troca de conta Google A → B no mesmo aparelho. O `SAVE_ID` local ainda é o de A; o estado
 * local é de A. A reconciliação não pode subir o estado de A sob a chave de B (nem com B vazia, nem com B sem
 * progresso — a guarda de regressão de 17/11 fazia o "local vence" exatamente aqui), e o local de A vai para o anel.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { emailToSaveId, reconcileSaveId, __resetRetryBudgets } from './cloudSave';
import { STORAGE_KEYS } from './storageKeys';

const A = 'conta-a@exemplo.com';
const B = 'conta-b@exemplo.com';
const ESTADO_A = { soulmonMeta: { nome: 'da-conta-a' }, totalXP: 900 };
const memoria = new Map<string, string>();

beforeEach(() => {
  memoria.clear();
  __resetRetryBudgets();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => memoria.get(k) ?? null,
    setItem: (k: string, v: string) => { memoria.set(k, v); },
    removeItem: (k: string) => { memoria.delete(k); },
  });
});
afterEach(() => { vi.unstubAllGlobals(); });

function servidor(nuvem: Record<string, unknown> = {}) {
  const posts: Array<{ id: string; state: unknown }> = [];
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const id = new URL(url, 'https://x').searchParams.get('id')!;
    if (init?.method === 'POST') {
      posts.push({ id, state: (JSON.parse(String(init.body)) as { state: unknown }).state });
      return Response.json({ ok: true });
    }
    return id in nuvem ? Response.json({ found: true, state: nuvem[id] }) : Response.json({ found: false });
  });
  return posts;
}

async function logadoEmA() {
  memoria.set(STORAGE_KEYS.USER_EMAIL, A);
  memoria.set(STORAGE_KEYS.SAVE_ID, await emailToSaveId(A));
  memoria.set(STORAGE_KEYS.GAME_STATE, JSON.stringify(ESTADO_A));
}

describe('troca de conta A → B', () => {
  it('B sem save na nuvem: nada sobe, identidade vira B, local de A some do jogo e fica no anel', async () => {
    await logadoEmA();
    const posts = servidor();
    const r = await reconcileSaveId(B, ESTADO_A);
    expect(posts).toEqual([]);
    expect(r.estado).toBe('adotado');
    expect(memoria.get(STORAGE_KEYS.SAVE_ID)).toBe(await emailToSaveId(B));
    expect(memoria.get(STORAGE_KEYS.USER_EMAIL)).toBe(B);
    expect(memoria.get(STORAGE_KEYS.GAME_STATE)).toBeUndefined();
    expect(memoria.get(STORAGE_KEYS.BACKUP_RING)).toContain('da-conta-a');
  });

  it('B com save SEM progresso: a guarda de regressão não sobe o estado de A por cima de B', async () => {
    await logadoEmA();
    const idB = await emailToSaveId(B);
    const posts = servidor({ [idB]: { gamePoints: 0 } });
    const r = await reconcileSaveId(B, ESTADO_A);
    expect(posts).toEqual([]);
    expect(r.estado).toBe('adotado');
    expect(JSON.parse(memoria.get(STORAGE_KEYS.GAME_STATE)!)).toEqual({ gamePoints: 0 });
    expect(memoria.get(STORAGE_KEYS.BACKUP_RING)).toContain('da-conta-a');
  });

  it('B com progresso: adota B, sem POST', async () => {
    await logadoEmA();
    const idB = await emailToSaveId(B);
    const posts = servidor({ [idB]: { totalXP: 5 } });
    expect((await reconcileSaveId(B, ESTADO_A)).estado).toBe('adotado');
    expect(posts).toEqual([]);
    expect(memoria.get(STORAGE_KEYS.SAVE_ID)).toBe(idB);
  });
});
