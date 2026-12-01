import { describe, it, expect } from 'vitest';
import { onRequest } from './save.js';

const ID = 'a'.repeat(32);

describe('save: arte do BB do pool', () => {
  it('o servidor grava e devolve o caminho do app sem mexer', async () => {
    const store = new Map();
    const meta = new Map();
    const env = { DIGIAPP_SAVES: {
      get: async (k) => store.get(k) ?? null,
      getWithMetadata: async (k) => ({ value: store.get(k) ?? null, metadata: meta.get(k) ?? null }),
      put: async (k, v, o) => { store.set(k, v); if (o?.metadata) meta.set(k, o.metadata); },
      delete: async (k) => { store.delete(k); },
      list: async () => ({ keys: [] }),
    } };
    const url = `https://x/api/save?id=${ID}`;
    const state = { evolutionStage: 'bb', spriteLibrary: { sprites: { bb: { url: '/assets/bb-fogo-01-Ab_c-12.webp', formId: 'bb', at: 1 } } } };
    const post = await onRequest({ env, request: new Request(url, { method: 'POST', body: JSON.stringify({ state }) }) });
    expect(post.status).toBe(200);
    const lido = await (await onRequest({ env, request: new Request(url) })).json();
    expect(lido.state.spriteLibrary.sprites.bb.url).toBe(state.spriteLibrary.sprites.bb.url);
  });
});
