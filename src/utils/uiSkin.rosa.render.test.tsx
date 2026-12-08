// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { aoEquiparHomeSkin } from './uiSkin';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';
import { UiSkinProvider, useUiSkin } from '../contexts/UiSkinContext';

let api: { equipar: (id: string | null) => void; setMode: (m: 'light' | 'dark') => void; setSkin: (s: 'arte' | 'minimal') => void };
function Sonda() {
  const { mode, setMode } = useTheme();
  const { skin, setSkin } = useUiSkin();
  api = { equipar: id => aoEquiparHomeSkin(id, () => { setSkin('minimal'); setMode('light'); }), setMode, setSkin };
  return <p data-testid="s">{`${mode}|${skin}`}</p>;
}
const montar = () => render(<ThemeProvider><UiSkinProvider><Sonda /></UiSkinProvider></ThemeProvider>);
const estado = () => screen.getByTestId('s').textContent;

beforeEach(() => {
  cleanup();
  localStorage.clear();
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }) });
});

describe('evento "equipou a Rosa"', () => {
  it('liga minimal + claro uma vez', () => {
    const aplicar = vi.fn();
    aoEquiparHomeSkin('padrao', aplicar);
    aoEquiparHomeSkin(null, aplicar);
    aoEquiparHomeSkin('rosa', aplicar);
    aoEquiparHomeSkin('rosa', aplicar);
    expect(aplicar).toHaveBeenCalledTimes(1);
  });
  it('a escolha manual depois persiste: re-equipar e reabrir o app não sobrescrevem', () => {
    montar();
    expect(estado()).toBe('system|arte');
    act(() => api.equipar('rosa'));
    expect(estado()).toBe('light|minimal');
    act(() => { api.setMode('dark'); api.setSkin('arte'); });
    act(() => { api.equipar('padrao'); api.equipar('rosa'); });
    expect(estado()).toBe('dark|arte');
    cleanup();
    montar();
    expect(estado()).toBe('dark|arte');
  });
});
