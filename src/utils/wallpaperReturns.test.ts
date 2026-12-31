import { beforeEach, describe, expect, it, vi } from 'vitest';

const plugin = vi.hoisted(() => ({ peekWallpaperReturns: vi.fn(), ackWallpaperReturns: vi.fn(async () => {}) }));
vi.mock('../plugins/SoulmonWidgetPlugin', () => ({ SoulmonWidget: plugin }));
vi.mock('./auth', () => ({ authHeaders: async () => ({}) }));
import { deliverWallpaperReturns } from './wallpaperReturns';

const rede = vi.fn();
vi.stubGlobal('fetch', rede);

describe('deliverWallpaperReturns', () => {
  beforeEach(() => { rede.mockReset(); plugin.ackWallpaperReturns.mockClear(); plugin.peekWallpaperReturns.mockResolvedValue({ ids: ['a', 'b'] }); });

  it('entrega, confirma no aparelho só o que o servidor tratou e devolve o que o servidor pagou', async () => {
    rede.mockResolvedValue(Response.json({ paid: 5, left: 1, handled: ['a'] }));
    expect(await deliverWallpaperReturns('id')).toBe(5);
    expect(plugin.ackWallpaperReturns).toHaveBeenCalledWith({ ids: ['a'] });
  });

  it('sem resposta boa, a volta continua guardada no aparelho', async () => {
    rede.mockResolvedValueOnce(Response.json({}, { status: 503 })).mockRejectedValueOnce(new Error('offline'));
    expect(await deliverWallpaperReturns('id')).toBe(0);
    expect(await deliverWallpaperReturns('id')).toBe(0);
    expect(plugin.ackWallpaperReturns).not.toHaveBeenCalled();
  });

  it('APK antigo ou sem voltas nem chama o servidor', async () => {
    plugin.peekWallpaperReturns.mockRejectedValueOnce(new Error('not implemented')).mockResolvedValueOnce({ ids: [] });
    expect(await deliverWallpaperReturns('id')).toBe(0);
    expect(await deliverWallpaperReturns('id')).toBe(0);
    expect(rede).not.toHaveBeenCalled();
  });
});
