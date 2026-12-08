// @vitest-environment jsdom
/** D-72 na tela Sua conta: copiar o código (toast) e compartilhar o convite (folha nativa, share mockado). */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

const { toast } = vi.hoisted(() => ({ toast: vi.fn() }));
vi.mock('sonner', () => ({ toast }));
const { nativo, shareNativo } = vi.hoisted(() => ({ nativo: { v: false }, shareNativo: vi.fn(async (_o: { text?: string; files?: string[] }) => ({})) }));
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => nativo.v } }));
vi.mock('@capacitor/share', () => ({ Share: { share: shareNativo } }));
const { writeFile } = vi.hoisted(() => ({ writeFile: vi.fn(async (_o: unknown) => ({ uri: 'file:///cache/soulmon-convite.png' })) }));
vi.mock('@capacitor/filesystem', () => ({ Directory: { Cache: 'CACHE' }, Filesystem: { writeFile } }));
vi.mock('../utils/community', () => ({ getIndicacao: async () => ({ codigo: 'ABC123', indicados: 1, meta: 5 }) }));

import { IndicacaoCodigo } from './IndicacaoCodigo';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); toast.mockClear(); shareNativo.mockClear(); writeFile.mockClear(); nativo.v = false; });

const T = { timeout: 8000 };

describe('IndicacaoCodigo', () => {
  it('copia o código e mostra o toast', async () => {
    const writeText = vi.fn(async (_t: string) => {});
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    render(<IndicacaoCodigo saveId="s" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Copy code' }, T));
    expect(writeText).toHaveBeenCalledWith('ABC123');
    await waitFor(() => expect(toast).toHaveBeenCalledWith('Code copied'));
  });

  it('compartilha a mensagem com código, link da Play e a imagem quando o aparelho aceita arquivo', async () => {
    const share = vi.fn(async () => {});
    vi.stubGlobal('navigator', { ...navigator, share, canShare: () => true });
    vi.stubGlobal('fetch', vi.fn(async () => ({ blob: async () => new Blob(['x'], { type: 'image/png' }) })));
    render(<IndicacaoCodigo saveId="s" />);
    const botao = await screen.findByRole('button', { name: 'Share invite' }, T);
    await new Promise(r => setTimeout(r, 0)); // a imagem é buscada no mount
    fireEvent.click(botao);
    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    const dados = (share.mock.calls[0] as unknown as [ShareData])[0];
    expect(dados.text).toContain('ABC123');
    expect(dados.text).toContain('https://play.google.com/store/apps/details?id=com.soulmon');
    expect(dados.text).toContain('1-week Glitchtama');
    expect(dados.files?.[0].type).toBe('image/png');
  });

  it('sem arquivo aceito, compartilha só o texto', async () => {
    const share = vi.fn(async () => {});
    vi.stubGlobal('navigator', { ...navigator, share, canShare: () => false });
    vi.stubGlobal('fetch', vi.fn(async () => ({ blob: async () => new Blob(['x'], { type: 'image/png' }) })));
    render(<IndicacaoCodigo saveId="s" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Share invite' }, T));
    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    expect((share.mock.calls[0] as unknown as [ShareData])[0].files).toBeUndefined();
  });

  it('sem Web Share (WebView), copia o convite inteiro e avisa', async () => {
    const writeText = vi.fn(async (_t: string) => {});
    vi.stubGlobal('navigator', { ...navigator, share: undefined, clipboard: { writeText } });
    render(<IndicacaoCodigo saveId="s" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Share invite' }, T));
    expect(writeText.mock.calls[0]?.[0]).toContain('ABC123');
    await waitFor(() => expect(toast).toHaveBeenCalledWith('Invite copied'));
  });

  it('no app nativo usa o Share do Capacitor com o convite e a imagem do cache', async () => {
    nativo.v = true;
    vi.stubGlobal('fetch', vi.fn(async () => ({ blob: async () => new Blob(['x'], { type: 'image/png' }) })));
    const share = vi.fn(async () => {});
    vi.stubGlobal('navigator', { ...navigator, share });
    render(<IndicacaoCodigo saveId="s" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Share invite' }, T));
    await waitFor(() => expect(shareNativo).toHaveBeenCalledTimes(1));
    expect(shareNativo.mock.calls[0][0].text).toContain('ABC123');
    expect(shareNativo.mock.calls[0][0].files).toEqual(['file:///cache/soulmon-convite.png']);
    expect(share).not.toHaveBeenCalled();
  });

  it('no app nativo, se gravar a imagem falha, manda só o texto e registra no log', async () => {
    nativo.v = true;
    writeFile.mockRejectedValueOnce(new Error('disco'));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<IndicacaoCodigo saveId="s" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Share invite' }, T));
    await waitFor(() => expect(shareNativo).toHaveBeenCalledTimes(1));
    expect(shareNativo.mock.calls[0][0].files).toBeUndefined();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
