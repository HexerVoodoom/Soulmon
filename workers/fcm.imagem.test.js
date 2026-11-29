// A mensagem FCM leva a imagem do tipo (com o app fechado quem desenha é o Android, não o nosso código).
import { describe, it, expect, vi, afterEach } from 'vitest';
import { sendFcmPush } from './fcm.js';

afterEach(() => { vi.unstubAllGlobals(); });

async function enviar(tag, baseUrl) {
  const fetchMock = vi.fn(async () => new Response('{}', { status: 200 }));
  vi.stubGlobal('fetch', fetchMock);
  await sendFcmPush('tok', { title: 't', body: 'b', tag }, 'p', 'a', baseUrl);
  return JSON.parse(fetchMock.mock.calls[0][1].body).message.android.notification;
}

describe('sendFcmPush — imagem', () => {
  it('usa a faixa do tipo da tag', async () => {
    expect((await enviar('meal-lunch', 'https://app.example')).image).toBe('https://app.example/push/comida-wide.png');
  });
  it('tipo sem arte própria leva a chama', async () => {
    expect((await enviar('pet-nudge-10', 'https://app.example')).image).toBe('https://app.example/push/chama-wide.png');
  });
  it('sem endereço do app não manda imagem', async () => {
    expect(await enviar('meal-lunch', undefined)).not.toHaveProperty('image');
  });
  it('o toque segue no padrão do Android (abre o launcher): sem click_action', async () => {
    expect(await enviar('meal-lunch', 'https://app.example')).not.toHaveProperty('click_action');
  });
});
