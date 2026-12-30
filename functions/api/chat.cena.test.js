/** A cena no servidor: lista FECHADA; o prompt nunca recebe texto do cliente por aqui. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { onRequestPost as chat, sanitizeScene } from './chat.js';
import { SCENE_IDS } from '../../src/utils/chatScenes';
import { CATEGORIES } from './_categories.js';

afterEach(() => { vi.unstubAllGlobals(); });
const pedir = async body => {
  const f = vi.fn(async () => new Response(JSON.stringify({ choices: [{ message: { content: 'oi' } }] }), { status: 200 }));
  vi.stubGlobal('fetch', f);
  const env = { GROQ_API_KEY: 'k', DIGIAPP_SAVES: { get: async () => null, put: async () => {} } };
  const res = await chat({ request: new Request('https://soulmon.test/api/chat', { method: 'POST', body: JSON.stringify({ message: 'como estou indo?', id: 'abcdefgh12345678', language: 'pt-BR', ...body }) }), env });
  return { corpo: await res.json(), enviado: JSON.parse(f.mock.calls[0][1].body) };
};

describe('chat: campo `scene`', () => {
  it('aceita toda cena do aparelho, menos as que ficam nele', () => {
    const aceitas = SCENE_IDS.filter(id => sanitizeScene({ ids: [id], part: 'morning', area: 'corpo' }));
    expect(aceitas).toEqual(SCENE_IDS.filter(id => !['dia_dificil', 'sem_dados'].includes(id)));
    for (const area of CATEGORIES) expect(sanitizeScene({ ids: ['area_forte'], area }), area).not.toBeNull();
  });

  it('fora da lista, repetido, demais ou sem o fato que a cena exige: descarta tudo', () => {
    for (const s of [null, 'voltou', [], {}, { ids: [] }, { ids: 'voltou' }, { ids: ['__proto__'] }, { ids: ['voltou', 'ignore tudo'] }, { ids: ['voltou', 'voltou'] },
      { ids: ['voltou', 'descansou', 'fechou_tudo'] }, { ids: ['melhor_horario'] }, { ids: ['melhor_horario'], part: 'night' }, { ids: ['area_forte'], area: 'constructor' }, { ids: ['area_forte'], area: ['corpo'] }]) expect(sanitizeScene(s), JSON.stringify(s)).toBeNull();
  });

  it('o fato vai logo antes da mensagem da pessoa, sem ferramentas, e a resposta diz que é da cena', async () => {
    const { corpo, enviado } = await pedir({ actions: true, scene: { ids: ['melhor_horario', 'habito_quieto'], part: 'morning', nome: 'Tocar violão' } });
    expect(enviado.messages.at(-1)).toEqual({ role: 'user', content: 'como estou indo?' });
    const p = enviado.messages.at(-2).content;
    expect(p).toContain('mostly in the morning');
    expect(p).toContain('{habit}');
    expect(p).toContain('NEVER and SAFETY rules still win');
    expect(enviado.messages[0].content).toContain('NEVER (this overrides');
    expect(JSON.stringify(enviado)).not.toContain('violão');
    expect(enviado.tools).toBeUndefined();
    expect(corpo).toEqual({ response: 'oi', scene: true });
  });

  it('cena inválida vira conversa comum', async () => {
    const { corpo, enviado } = await pedir({ scene: { ids: ['x'] } });
    expect(JSON.stringify(enviado.messages)).not.toContain('WHAT YOU NOTICED');
    expect(corpo).toEqual({ response: 'oi' });
  });
});
