// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { aoEquiparHomeSkin } from './uiSkin';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';
import { UiSkinProvider, useUiSkin } from '../contexts/UiSkinContext';

let api: { equipar: (id: string | null) => void; setMode: (m: 'light' | 'dark') => void; setSkin: (s: 'arte' | 'minimal') => void };
let equipada: string | null = null;
function Sonda() {
  const { mode, setMode } = useTheme();
  const { skin, setSkin } = useUiSkin();
  api = {
    equipar: id => { aoEquiparHomeSkin(equipada, id, (ui, tema) => { setSkin(ui); setMode(tema); }); equipada = id; },
    setMode, setSkin,
  };
  return <p data-testid="s">{`${mode}|${skin}`}</p>;
}
const montar = () => render(<ThemeProvider><UiSkinProvider><Sonda /></UiSkinProvider></ThemeProvider>);
const estado = () => screen.getByTestId('s').textContent;

beforeEach(() => {
  cleanup();
  localStorage.clear();
  equipada = null;
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }) });
});

describe('evento "trocou a skin da Home"', () => {
  it('só dispara quando a skin TROCA; null e "padrao" são a mesma Home', () => {
    const aplicar = vi.fn();
    aoEquiparHomeSkin(null, 'padrao', aplicar);
    aoEquiparHomeSkin('rosa', 'rosa', aplicar);
    expect(aplicar).not.toHaveBeenCalled();
    aoEquiparHomeSkin(null, 'rosa', aplicar);
    aoEquiparHomeSkin('rosa', null, aplicar);
    expect(aplicar.mock.calls).toEqual([['minimal', 'light'], ['arte', 'dark']]);
  });
  it('Rosa liga minimal + claro; Padrão liga base + escuro; cada troca reaplica', () => {
    montar();
    expect(estado()).toBe('system|arte');
    act(() => api.equipar('rosa'));
    expect(estado()).toBe('light|minimal');
    act(() => api.equipar('padrao'));
    expect(estado()).toBe('dark|arte');
    act(() => api.equipar('rosa'));
    expect(estado()).toBe('light|minimal');
  });
  it('a escolha do menu persiste até a próxima troca (re-equipar e reabrir não sobrescrevem)', () => {
    montar();
    act(() => api.equipar('rosa'));
    act(() => { api.setMode('dark'); api.setSkin('arte'); });
    act(() => api.equipar('rosa'));
    expect(estado()).toBe('dark|arte');
    cleanup();
    montar();
    expect(estado()).toBe('dark|arte');
  });
});
