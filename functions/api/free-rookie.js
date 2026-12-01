// POST /api/free-rookie — rookie grátis por e-mail (D6/D20; vaga: `_freeSlot.js`).
//   {id, action: 'reserve'}                          → {slot: boolean}  (nunca diz quantas há)
//   {id, formId: 'rookie', prompt, promptFallback?}  → {image} | {image: null, fallback: true}; só para quem tem vaga.
// Reusa o fluxo de `generate-sprite` (cotas, teto, lock, chroma); `__freeGen` só existe no env montado AQUI
// (o cliente não consegue ligá-lo) e libera apenas o portão de tier. Referências do cliente são descartadas (D20).
import { authorizeSaveAccess, authStatus } from './_auth.js';
import { freeRookie } from './_freeGen.js';
import { reservarVaga, vagaDe } from './_freeSlot.js';
import { requirePaidTier, comEntitlementLegivel } from './_entitlements.js';
import { verifiedBetaFull } from './_betaFull.js';
import { onRequestPost as generateSprite } from './generate-sprite.js';

async function post({ request, env }) {
  const corpo = await request.json().catch(() => null);
  const reserva = corpo?.action === 'reserve';
  if (!corpo || typeof corpo.id !== 'string' || (!reserva && (typeof corpo.formId !== 'string' || typeof corpo.prompt !== 'string'))) {
    return Response.json({ error: 'bad-request' }, { status: 400 });
  }
  // O grátis é só do rookie: qualquer outra forma é recusada aqui, antes de tudo.
  if (!reserva && corpo.formId !== 'rookie') return Response.json({ error: 'invalid-form-id' }, { status: 400 });
  const auth = await authorizeSaveAccess(request, env, corpo.id);
  if (!auth.ok) return Response.json({ error: auth.reason }, { status: authStatus(auth) });
  const { id, formId, prompt, promptFallback } = corpo;
  if (reserva) {
    // Quem já paga (ou é beta-full) segue a regra de pagante e não ocupa vaga.
    const pago = (await requirePaidTier(env, id)).ok || (await verifiedBetaFull(env, request, id)).betaFull;
    return Response.json({ slot: !pago && await reservarVaga(env, request, auth.email, id, auth.provider) });
  }
  const hash = await vagaDe(env, auth.email);
  if (!hash) return Response.json({ image: null, fallback: true });
  const generate = async () => {
    const req = new Request(request.url, {
      method: 'POST',
      headers: request.headers,
      body: JSON.stringify({ id, formId, prompt, promptFallback }), // sem referenceImageUrls, sem regenerate
    });
    const r = await generateSprite({ request: req, env: { ...env, __freeGen: true } });
    if (r.status === 200) return await r.json().catch(() => null);
    // 500/502 = o provedor foi chamado e falhou ou recusou; o resto parou antes dele e não gasta tentativa.
    return r.status === 500 || r.status === 502 ? null : { semTentativa: true };
  };
  return Response.json(await freeRookie(env, id, generate, hash));
}

export const onRequestPost = comEntitlementLegivel(post, {});
