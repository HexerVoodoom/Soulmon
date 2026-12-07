import { describe, it, expect } from 'vitest';
import { onRequest } from './gen-fail.js';
// Sem mocks: a política REAL. Sem FIREBASE_PROJECT_ID o POST é recusado (503) e nada vai à KV.
describe('gen-fail sem FIREBASE_PROJECT_ID (fail-closed de verdade)', () => {
  it('503 e nenhuma escrita', async () => {
    const puts = [];
    const store = { get: async () => null, put: async (...a) => { puts.push(a); }, delete: async () => {}, list: async () => ({ keys: [], list_complete: true }) };
    const req = new Request('https://s/api/gen-fail', { method: 'POST', body: JSON.stringify({ id: 'abcdef0123456789', forma: 'ultra', estagio: 'ultra', tipo: 'error', falhas: 2, versaoApp: '1.0.0', plataforma: 'exe' }) });
    const r = await onRequest({ request: req, env: { SOULMON_SAVES: store } });
    expect(r.status).toBe(503);
    expect(puts).toEqual([]);
  });
});
