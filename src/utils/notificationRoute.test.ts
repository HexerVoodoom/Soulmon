// @vitest-environment jsdom
// Toque na notificação → tela. O destino é um id de lista fechada, nunca uma URL vinda do payload.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { PUSH_DESTINATIONS, pushDestination } from '../../functions/api/_pushArt.js';
import { sanitizeDestination, destinationFromUrl, emitNotificationDestination } from './notificationRoute';
import { useDestinoDaNotificacao } from '../hooks/useDestinoDaNotificacao';
import type { ViewType } from '../navigation';

afterEach(() => { vi.useRealTimers(); window.history.replaceState(null, '', '/'); });

describe('destinos', () => {
  it('a tag decide o destino; sem rota clara é a Home', () => {
    const casos: Array<[string | undefined, string]> = [
      ['pet-pantry', 'comida'], ['meal-lunch', 'comida'], ['poop-event-0', 'banho'], ['pet-sleep-reminder', 'sono'],
      ['pet-goodnight', 'sono'], ['foco-fim', 'foco'], ['feira-missao-volta', 'feira'], ['task-1', 'home'],
      ['activity-1', 'home'], ['pet-progress', 'home'], ['pet-energy-full', 'home'], ['pet-nudge-10', 'home'], [undefined, 'home'],
    ];
    for (const [tag, d] of casos) expect(pushDestination(tag), String(tag)).toBe(d);
  });
  it('só passa id da lista: URL, caminho ou objeto viram Home', () => {
    for (const d of PUSH_DESTINATIONS) expect(sanitizeDestination(d)).toBe(d);
    for (const x of ['https://mal.example', '//mal.example', '/?x', 'page:settings', 'javascript:alert(1)', {}, 7]) expect(sanitizeDestination(x)).toBe('home');
    expect(sanitizeDestination(undefined)).toBe(null);
  });
  it('lê ?dest= da URL', () => {
    expect(destinationFromUrl('?src=push&dest=feira')).toBe('feira');
    expect(destinationFromUrl('?dest=https%3A%2F%2Fmal')).toBe('home');
    expect(destinationFromUrl('?src=push')).toBe(null);
  });
});

type Props = { pronto: boolean; view: ViewType; modais: number };
function montar(inicial: Partial<Props> = {}) {
  const irPara = vi.fn(); const abrirFolha = vi.fn(); const abrirMochila = vi.fn();
  const r = renderHook((p: Props) => useDestinoDaNotificacao({ ...p, irPara, abrirFolha, abrirMochila }),
    { initialProps: { pronto: true, view: 'home', modais: 0, ...inicial } as Props });
  return { ...r, irPara, abrirFolha, abrirMochila };
}

describe('useDestinoDaNotificacao', () => {
  it('app fechado: espera ficar pronto e sem modal, e abre a folha da Feira', () => {
    window.history.replaceState(null, '', '/?src=push&dest=feira');
    const h = montar({ pronto: false });
    expect(h.irPara).not.toHaveBeenCalled();
    h.rerender({ pronto: true, view: 'home', modais: 1 });
    expect(h.irPara).not.toHaveBeenCalled();
    h.rerender({ pronto: true, view: 'home', modais: 0 });
    expect(h.abrirFolha).toHaveBeenCalledWith({ area: 'hall', lot: 'feira' });
    expect(h.irPara).toHaveBeenCalledWith('area:hall');
    h.rerender({ pronto: true, view: 'area:hall', modais: 0 });
    expect(h.irPara).toHaveBeenCalledTimes(1);
  });
  it('app aberto: foco leva à oficina da Forja', () => {
    const h = montar();
    act(() => emitNotificationDestination('foco'));
    expect(h.abrirFolha).toHaveBeenCalledWith({ area: 'forja', lot: 'oficina' });
    expect(h.irPara).toHaveBeenCalledWith('area:forja');
  });
  it('comida: volta à Home e só então abre a Mochila, uma vez', () => {
    const h = montar({ view: 'area:mercado' });
    act(() => emitNotificationDestination('comida'));
    expect(h.irPara).toHaveBeenCalledWith('home');
    expect(h.abrirMochila).not.toHaveBeenCalled();
    h.rerender({ pronto: true, view: 'home', modais: 0 });
    h.rerender({ pronto: true, view: 'home', modais: 0 });
    expect(h.abrirMochila).toHaveBeenCalledTimes(1);
  });
  it('já na área do destino: passa pelo Mapa para a folha abrir', () => {
    const h = montar({ view: 'area:hall' });
    act(() => emitNotificationDestination('feira'));
    expect(h.irPara).toHaveBeenLastCalledWith('map');
    h.rerender({ pronto: true, view: 'map', modais: 0 });
    expect(h.irPara).toHaveBeenLastCalledWith('area:hall');
  });
  it('não arranca o jogador de uma área de atividade, nem depois', () => {
    const h = montar({ view: 'area:jogos' });
    act(() => emitNotificationDestination('banho'));
    h.rerender({ pronto: true, view: 'home', modais: 0 });
    expect(h.irPara).not.toHaveBeenCalled();
  });
  it('pedido velho (modal aberto por muito tempo) é descartado', () => {
    vi.useFakeTimers();
    const h = montar({ modais: 1 });
    act(() => emitNotificationDestination('feira'));
    vi.advanceTimersByTime(121_000);
    h.rerender({ pronto: true, view: 'home', modais: 0 });
    expect(h.irPara).not.toHaveBeenCalled();
  });
  it('mensagem do service worker passa pela lista', () => {
    const sw = new EventTarget();
    Object.defineProperty(navigator, 'serviceWorker', { value: sw, configurable: true });
    const h = montar();
    act(() => { sw.dispatchEvent(new MessageEvent('message', { data: { type: 'NOTIFICATION_DEST', dest: 'foco' } })); });
    expect(h.irPara).toHaveBeenCalledWith('area:forja');
    delete (navigator as unknown as Record<string, unknown>).serviceWorker;
  });
});
