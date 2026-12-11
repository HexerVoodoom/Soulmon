import { describe, it, expect, vi, beforeEach } from 'vitest';

const h = vi.hoisted(() => ({ build: '35', register: vi.fn() }));
vi.mock('@capacitor/core', async (orig) => {
  const real = await orig<typeof import('@capacitor/core')>();
  return { ...real, Capacitor: { ...real.Capacitor, getPlatform: () => 'android' } };
});
vi.mock('@capacitor/app', () => ({ App: { getInfo: async () => ({ build: h.build }) } }));
vi.mock('@capacitor/push-notifications', () => ({
  PushNotifications: {
    checkPermissions: async () => ({ receive: 'granted' }),
    addListener: vi.fn(),
    register: h.register,
  },
}));

import { registerForPushNotifications } from './notifications';

// vc35 saiu sem google-services.json: register() nativo derruba o processo.
describe('push no build sem Firebase', () => {
  beforeEach(() => h.register.mockClear());

  it('versionCode 35 nunca chama o register nativo', async () => {
    h.build = '35';
    expect(await registerForPushNotifications('Pet', 'pt-BR')).toBe(false);
    expect(h.register).not.toHaveBeenCalled();
  });

  it('os outros builds registram normalmente', async () => {
    h.build = '36';
    expect(await registerForPushNotifications('Pet', 'pt-BR')).toBe(true);
    expect(h.register).toHaveBeenCalledOnce();
  });
});
