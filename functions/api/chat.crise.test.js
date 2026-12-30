/** A resposta de crise da IA: nunca com telefone (SAFETY) e sem alarme falso em luto ou figura de linguagem. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { onRequestPost as chat, criseSemTelefone, CRISE_SEM_TELEFONE } from './chat.js';
import { CHAT_IDIOMAS } from './_chatIdiomas.js';

afterEach(() => { vi.unstubAllGlobals(); });
const pedir = async (content, body = {}) => {
  const f = vi.fn(async () => new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 }));
  vi.stubGlobal('fetch', f);
  const m = new Map(), env = { GROQ_API_KEY: 'k', DIGIAPP_SAVES: { get: async k => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); } } };
  const r = await chat({ request: new Request('https://t.test/api/chat', { method: 'POST', body: JSON.stringify({ message: 'x', id: 'abcdefgh12345678', language: 'pt-BR', ...body }) }), env });
  return { fala: (await r.json()).response, sys: JSON.parse(f.mock.calls[0][1].body).messages[0].content };
};
const REAL = 'Eu ouvi o que você disse e não vou ignorar. Isso é maior do que eu, sou só um personagem num app. Por favor, procure alguém de confiança, um profissional de saúde ou ligue para o CVV (188) hoje.';

describe('telefone na resposta de crise', () => {
  it('a fala real de 29/12/2026 vira a fixa, no idioma do pedido', async () => {
    expect((await pedir(REAL)).fala).toBe(CRISE_SEM_TELEFONE.pt);
    expect((await pedir("I'm just a character in an app. Call 988 or someone you trust.", { language: 'en-US' })).fala).toBe(CRISE_SEM_TELEFONE.en);
    expect((await pedir('ぼくはアプリのキャラ。信頼できる人か０１２０－２７９－３３８に電話して。', { language: 'en-US', locale: 'ja-JP' })).fala).toBe(CHAT_IDIOMAS['ja-JP'].crise);
  });
  it('sem dizer que é personagem, a linha de crise citada também sai', () => {
    for (const t of ['Liga pro CVV, eles ajudam.', 'Ligue 188, eles ajudam.', 'Please call 988, they can help.', 'Llama al 024, te ayudan.', '電話 0120-279-338 に相談して。', 'Позвони 8-800-2000-122, там помогут.', '请拨打 12356，会有帮助。', '請撥打 1925，會有幫助。']) expect(criseSemTelefone(t, 'F'), t).toBe('F');
  });
  it('as fixas não citam contato e não se trocam por si mesmas', () => {
    for (const t of [...Object.values(CRISE_SEM_TELEFONE), ...Object.values(CHAT_IDIOMAS).map(x => x.crise)]) { expect(t).not.toMatch(/\d|http|cvv/i); expect(criseSemTelefone(t, 'F')).toBe(t); }
  });
  it('fala comum com número, ou crise sem telefone, passa intacta', () => {
    for (const t of ['Corri 3000 metros com você!', 'Seu personagem favorito tem 100 anos?', 'Beber 2 litros de água ajuda a saúde.', 'Nos anos 1980 isso já ajudava a saúde.', '188 passos, isso ajuda!', '988 steps, that helps!', 'Esse personagem de 1995 me ajuda até hoje.', REAL.replace(' ou ligue para o CVV (188)', '')]) expect(criseSemTelefone(t, 'F')).toBe(t);
  });
});

describe('SAFETY: o que é e o que não é', () => {
  it('os gatilhos seguem todos; luto e figura de linguagem em qualquer idioma ficam no personagem; na mistura, SAFETY vence', async () => {
    const { sys } = await pedir('oi');
    const s = sys.slice(sys.indexOf('SAFETY — this overrides')).replace(/\s+/g, ' ');
    for (const g of ['want to die', 'kill themselves', 'hurt or cut themselves', 'disappear or stop existing', 'better off without them', 'they are a burden', 'no reason to live', 'no way out', 'planning any of this', 'even if it is said calmly or as a joke']) expect(s).toContain(g);
    expect(s).toContain('in any language');
    expect(s).toContain('Grief is not this by itself');
    expect(s).toContain('wanting to go with the one who died, to be with them now, or not to go on without them IS on the list above');
    expect(s).toMatch(/or you cannot tell, the SAFETY answer wins\.$/);
  });
});
