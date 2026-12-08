import { describe, it, expect, vi } from 'vitest';

// A agenda (06/12/2026) vive em `state.agenda` no save do titular: o servidor só aceita a forma do cliente,
// a exportação da conta a devolve e a exclusão a apaga junto com o save.
vi.mock('./_auth.js', () => ({
  requireVerifiedOwner: async () => ({ ok: true, email: 'quem@exemplo.com' }),
  authorizeSaveAccess: async () => ({ ok: true, enforced: false }),
}));
const { onRequest: save } = await import('./save.js');
const { onRequest: account } = await import('./account.js');

const ID = 'b'.repeat(32);
function fakeKV() {
  const store = new Map();
  return {
    store,
    get: async k => store.get(k) ?? null,
    getWithMetadata: async k => ({ value: store.get(k) ?? null, metadata: null }),
    put: async (k, v) => { store.set(k, v); },
    delete: async k => { store.delete(k); },
    list: async ({ prefix = '' }) => ({ keys: [...store.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }),
  };
}
const mk = () => ({ DIGIAPP_SAVES: fakeKV(), FIREBASE_PROJECT_ID: 'soulmon-test' });
const item = { id: 'a1', name: 'reunião secreta', category: 'foco', start: 540, end: 600, repeat: [1], };
const postSave = (e, state) => save({
  request: new Request(`https://x/api/save?id=${ID}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ state }) }),
  env: e,
});

describe('save.js — agenda no save', () => {
  it('guarda a forma válida, descarta lixo e vira vazia se não for objeto', async () => {
    const e = mk();
    await postSave(e, { agenda: { items: [item, { id: 'x', name: '' }], skips: [{ id: 'a1', day: '2026-12-07' }] }, agendaSeeded: true });
    const salvo = JSON.parse(e.DIGIAPP_SAVES.store.get(ID));
    expect(salvo.agenda.items).toHaveLength(1);
    expect(salvo.agenda.skips).toEqual([{ id: 'a1', day: '2026-12-07' }]);
    expect(salvo.agendaSeeded).toBe(true);
    const e2 = mk();
    await postSave(e2, { agenda: 5, agendaSeeded: 'sim' });
    const s2 = JSON.parse(e2.DIGIAPP_SAVES.store.get(ID));
    expect(s2.agenda).toEqual({ items: [], skips: [], done: [] });
    expect('agendaSeeded' in s2).toBe(false);
  });
  it('save sem o campo não ganha o campo', async () => {
    const e = mk();
    await postSave(e, { petName: 'x' });
    expect('agenda' in JSON.parse(e.DIGIAPP_SAVES.store.get(ID))).toBe(false);
  });
  it('exportar devolve a agenda e excluir a apaga', async () => {
    const e = mk();
    await postSave(e, { agenda: { items: [item], skips: [] } });
    const exp = await (await account({ request: new Request(`https://x/api/account?action=export&id=${ID}`), env: e })).json();
    expect(exp.data[`${ID} (save)`].agenda.items[0].name).toBe('reunião secreta');
    const post = (qs, body) => new Request(`https://x/api/account?${qs}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? {}) });
    const { confirmToken } = await (await account({ request: post(`action=delete-request&id=${ID}`), env: e })).json();
    expect((await account({ request: post(`action=delete-confirm&id=${ID}`, { confirmToken }), env: e })).status).toBe(200);
    expect([...e.DIGIAPP_SAVES.store.values()].join('')).not.toContain('reunião secreta');
  });
});
