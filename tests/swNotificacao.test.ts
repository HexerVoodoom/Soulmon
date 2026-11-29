// `public/sw.js` real num ambiente falso: imagem por tag e toque na notificação.
import { describe, it, expect, vi } from 'vitest';
import fonteSw from '../public/sw.js?raw';
import { PUSH_ART_PREFIXES, pushDestination, pushWebIcon } from '../functions/api/_pushArt.js';

const ORIGEM = 'https://soulmon.mateus-sprnd.workers.dev';
type Cliente = { url: string; focus: ReturnType<typeof vi.fn>; postMessage: ReturnType<typeof vi.fn> };
const cliente = (caminho: string, focus = vi.fn(() => Promise.resolve('focado'))): Cliente => ({ url: ORIGEM + caminho, focus, postMessage: vi.fn() });

function montar(clientes: Cliente[] = []) {
  const handlers: Record<string, (e: unknown) => void> = {};
  const openWindow = vi.fn(() => Promise.resolve(null));
  const show = vi.fn((_t: string, _o: { icon: string }) => Promise.resolve());
  const self = {
    location: { origin: ORIGEM },
    addEventListener: (t: string, fn: (e: unknown) => void) => { handlers[t] = fn; },
    skipWaiting: () => {},
    clients: { claim: () => Promise.resolve(), matchAll: () => Promise.resolve(clientes), openWindow },
    registration: { showNotification: show },
  };
  new Function('self', 'caches', 'fetch', fonteSw)(self, {}, () => {});
  const disparar = async (tipo: string, evento: Record<string, unknown>) => {
    let p: Promise<unknown> = Promise.resolve();
    handlers[tipo]({ ...evento, waitUntil: (x: Promise<unknown>) => { p = x; } });
    await p;
  };
  const tocar = (tag?: string, data?: unknown) => disparar('notificationclick', { notification: { close: () => {}, tag, data } });
  return { disparar, tocar, openWindow, show };
}

describe('sw.js — imagem por tipo', () => {
  const tags = [...PUSH_ART_PREFIXES.map(([p]) => `${p}x`), 'pet-nudge-10', undefined];
  it.each(tags)('push com tag %s usa o mesmo ícone do dono único', async (tag) => {
    const sw = montar();
    await sw.disparar('push', { data: { json: () => ({ title: 't', body: 'b', tag }) } });
    expect(sw.show.mock.calls[0][1].icon).toBe(pushWebIcon(tag));
  });
  it('a mensagem do app também ganha o ícone da tag', async () => {
    const sw = montar();
    await sw.disparar('message', { data: { type: 'SHOW_NOTIFICATION', title: 't', tag: 'foco-fim' } });
    expect(sw.show.mock.calls[0][1].icon).toBe('/push/foco.png');
  });
});

describe('sw.js — toque', () => {
  it('foca o app já aberto', async () => {
    const app = cliente('/?x=1');
    const sw = montar([app]);
    await sw.tocar();
    expect(app.focus).toHaveBeenCalled();
    expect(sw.openWindow).not.toHaveBeenCalled();
  });
  it('sem janela, abre o app', async () => {
    const sw = montar();
    await sw.tocar();
    expect(sw.openWindow).toHaveBeenCalledWith('/?src=push');
  });
  it('página solta da mesma origem (privacidade) não conta como app', async () => {
    const pagina = cliente('/privacidade.html');
    const sw = montar([pagina]);
    await sw.tocar();
    expect(pagina.focus).not.toHaveBeenCalled();
    expect(sw.openWindow).toHaveBeenCalledWith('/?src=push');
  });
  it('se o foco é recusado, abre o app', async () => {
    const sw = montar([cliente('/', vi.fn(() => Promise.reject(new Error('not allowed'))))]);
    await sw.tocar();
    expect(sw.openWindow).toHaveBeenCalledWith('/?src=push');
  });
});

describe('sw.js — destino do toque', () => {
  const tags = [...PUSH_ART_PREFIXES.map(([p]) => `${p}x`), 'pet-nudge-10'];
  it.each(tags)('app fechado, tag %s: abre com o destino do dono único', async (tag) => {
    const sw = montar();
    await sw.tocar(tag);
    const d = pushDestination(tag);
    expect(sw.openWindow).toHaveBeenCalledWith(d === 'home' ? '/?src=push' : `/?src=push&dest=${d}`);
  });
  it('app aberto: manda o destino para a janela', async () => {
    const app = cliente('/');
    await montar([app]).tocar('feira-missao-volta');
    expect(app.postMessage).toHaveBeenCalledWith({ type: 'NOTIFICATION_DEST', dest: 'feira' });
  });
  it('URL no payload é ignorada', async () => {
    const sw = montar();
    await sw.tocar('x', { url: 'https://mal.example' });
    expect(sw.openWindow).toHaveBeenCalledWith('/?src=push');
  });
});
