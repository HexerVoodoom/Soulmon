// @vitest-environment jsdom
import { describe, expect, it, vi, afterEach, beforeEach } from 'vitest';
import { act, fireEvent, cleanup, render, screen } from '@testing-library/react';

const plugin = vi.hoisted(() => ({ wallpaperInfo: vi.fn(), openWallpaperSetup: vi.fn(async () => {}) }));
vi.mock('../plugins/SoulmonWidgetPlugin', () => ({ SoulmonWidget: plugin }));
import { WallpaperRow } from './WallpaperRow';

const monta = async () => { await act(async () => { render(<WallpaperRow />); }); };

describe('WallpaperRow', () => {
  afterEach(cleanup);
  beforeEach(() => { plugin.openWallpaperSetup.mockClear(); });
  it('abre a tela nativa quando o aparelho aceita', async () => {
    plugin.wallpaperInfo.mockResolvedValue({ supported: true });
    await monta();
    fireEvent.click(screen.getByRole('button'));
    expect(plugin.openWallpaperSetup).toHaveBeenCalledOnce();
  });
  it.each([
    ['APK antigo (rejeita)', () => Promise.reject(new Error('not implemented'))],
    ['aparelho sem suporte', () => Promise.resolve({ supported: false })],
  ])('some: %s', async (_n, r) => {
    plugin.wallpaperInfo.mockImplementation(r);
    await monta();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
