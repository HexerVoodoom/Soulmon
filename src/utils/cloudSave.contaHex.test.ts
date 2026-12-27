// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { cloudHexForge, cloudHexFair, __resetEnviosEmDuvida } from './cloudSave';

vi.mock('./auth', () => ({ authHeaders: async () => ({}) }));

const ID = 'a'.repeat(32);
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

beforeEach(() => { localStorage.clear(); __resetEnviosEmDuvida(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe('Q-04 — recusa de conta na forja e na Feira não vira erro genérico', () => {
  it.each([401, 403])('%i na ação vira kind auth', async status => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => url.includes('action=') ? json(status, { error: 'x' }) : json(200, { ok: true, revision: 1 })));
    expect(await cloudHexForge(ID, {}, 'garra:agua')).toEqual({ ok: false, kind: 'auth' });
    expect(await cloudHexFair(ID, {}, 'x', '2026-01-01')).toEqual({ ok: false, kind: 'auth' });
  });

  it('401 já no envio do estado vira kind auth', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(401, { error: 'x' })));
    expect(await cloudHexForge(ID, {}, 'garra:agua')).toEqual({ ok: false, kind: 'auth' });
  });
});
