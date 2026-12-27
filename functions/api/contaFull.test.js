// CONTA FULL (`_contaFull.js`): o vitalício do beta (allowlist, derivado do token) redesenha como quem comprou.
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { onRequestPost } from './generate-sprite.js';
import { ENT_PREFIX } from './_entitlements.js';
import { emailToSaveId } from './_auth.js';
import { OTHER, installJwks, token, envWith } from './admin.testkit.js';

const BETA = 'beta@example.test';

beforeAll(async () => {
  await installJwks();
  const jwks = globalThis.fetch;
  vi.stubGlobal('fetch', vi.fn(async (url, init) => (String(url).includes('generativelanguage')
    ? new Response(JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ inlineData: { mimeType: 'image/png', data: 'AAAA' } }] } }] }), { headers: { 'Content-Type': 'application/json' } })
    : jwks(url, init))));
});
afterAll(() => vi.unstubAllGlobals());

async function redesenhar(email, extra = {}) {
  const id = await emailToSaveId(email);
  const env = envWith({ ADMIN_EMAILS: '', BETA_EMAILS: BETA, GEMINI_API_KEY: 'k', SPRITE_GEMINI_IMAGE: '1', ...extra });
  await env.DIGIAPP_SAVES.put(ENT_PREFIX + id, JSON.stringify({ tier: 'demo', credits: 120, aiForms: { rookie: 1 } }));
  const res = await onRequestPost({
    env,
    request: new Request('https://x/api/generate-sprite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await token(email)}` },
      body: JSON.stringify({ prompt: 'um bicho fofo', id, formId: 'rookie', regenPaid: true, opId: 'op-aaaaaaaa-0001' }),
    }),
  });
  return { status: res.status, corpo: await res.json(), ent: JSON.parse(await env.DIGIAPP_SAVES.get(ENT_PREFIX + id)) };
}

describe('"Gerar de novo" e o vitalício do beta', () => {
  it('allowlist: redesenha, paga 50 Créditos como todo assinante e o tier gravado não muda', async () => {
    const r = await redesenhar(BETA);
    expect(r).toMatchObject({ status: 200, corpo: { regen: true, credits: 70 } });
    expect(r.ent.tier).toBe('demo');
  });
  it('conta grátis: 402, nada cobrado', async () => {
    const r = await redesenhar(OTHER);
    expect(r).toMatchObject({ status: 402, corpo: { error: 'paid-tier-required' }, ent: { credits: 120 } });
  });
  it('direito expirado (saiu da allowlist): 402, nada cobrado', async () => {
    const r = await redesenhar(BETA, { BETA_EMAILS: 'outra@pessoa.test' });
    expect(r).toMatchObject({ status: 402, ent: { credits: 120 } });
  });
});
