// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const h = vi.hoisted(() => ({ native: true, build: '38', openStore: vi.fn(async () => {}) }));
vi.mock('@capacitor/core', async (orig) => {
  const real = await orig<typeof import('@capacitor/core')>();
  return { ...real, Capacitor: { ...real.Capacitor, isNativePlatform: () => h.native } };
});
vi.mock('@capacitor/app', () => ({ App: { getInfo: async () => ({ build: h.build }) } }));
vi.mock('../plugins/SoulmonReviewPlugin', () => ({ SoulmonReview: { openStore: h.openStore } }));

import { AppUpdateGate, SNOOZE_KEY } from './AppUpdateGate';

let recommended = 39;
const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ minVersionCode: 36, recommendedVersionCode: recommended }) }));
const abrir = () => render(<AppUpdateGate language="en-US" />);
const tick = () => new Promise(r => setTimeout(r, 20));
const news = () => document.querySelector('[data-widget-news]');

beforeEach(() => { h.native = true; h.build = '38'; recommended = 39; localStorage.clear(); vi.stubGlobal('fetch', fetchMock); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

describe('pop-up de novidades do widget (versionCode 39)', () => {
  it('versão antiga com o interruptor ligado: mockup do celular com alt, Update e Update Later', async () => {
    abrir();
    await screen.findByRole('dialog');
    expect(news()).not.toBeNull();
    const imgs = [...news()!.querySelectorAll('img')];
    expect(imgs).toHaveLength(1);
    expect(imgs.every(i => (i.getAttribute('alt') ?? '').length > 10)).toBe(true);
    expect(screen.getByRole('button', { name: 'Update Later' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(h.openStore).toHaveBeenCalledOnce();
  });

  it('quem já tem a 39 não vê nada', async () => {
    h.build = '39';
    abrir(); await tick();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('web não vê nada nem consulta o servidor', async () => {
    h.native = false;
    abrir(); await tick();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('interruptor desligado (recomendada < 39): sem novidades do widget', async () => {
    recommended = 31;
    abrir(); await tick();
    expect(news()).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Update Later (e Esc) silencia por 1 dia, depois volta', async () => {
    abrir();
    fireEvent.click(await screen.findByRole('button', { name: 'Update Later' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    cleanup(); abrir(); await tick();
    expect(screen.queryByRole('dialog')).toBeNull();
    localStorage.setItem(SNOOZE_KEY, String(Date.now() - 25 * 60 * 60 * 1000));
    cleanup(); abrir();
    await screen.findByRole('dialog');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(Date.now() - Number(localStorage.getItem(SNOOZE_KEY))).toBeLessThan(5000);
  });
});
