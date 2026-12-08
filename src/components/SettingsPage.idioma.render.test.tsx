// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { SettingsPage } from './SettingsPage';
import { ThemeProvider } from '../contexts/ThemeContext';

const montar = () => renderWithCss(
  <ThemeProvider>
    <SettingsPage
      useAI={false} onToggleAI={() => {}} language="en-US" onChangeLanguage={() => {}} onOpenGuide={() => {}} onOpenGlossary={() => {}}
      notificationsEnabled={false} onToggleNotifications={() => {}}
      onRestoreFromCloud={async () => true} onLoginWithEmail={async () => 'loaded' as const}
    />
  </ThemeProvider>,
);
const opcoes = () => Array.from(document.querySelectorAll('[aria-labelledby="sm-conta-lang-lb"] > *')).map(e => e.textContent);

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }) });
  localStorage.clear();
  window.history.replaceState({}, '', '/');
});

describe('Configurações › idioma', () => {
  it('extras ligados: PT, EN e os 5 idiomas', () => {
    montar();
    expect(opcoes()).toHaveLength(7);
    expect(screen.getByText('Español')).toBeTruthy();
  });
  it('extra desligado (preview ?locale=): aparece depois dos ligados', () => {
    window.history.replaceState({}, '', '/?locale=fr-FR');
    montar();
    expect(opcoes()).toHaveLength(8);
    expect(screen.getByText('Français')).toBeTruthy();
  });
});

describe('Configurações › idioma é dropdown', () => {
  it('um <select> com todos os idiomas e o atual marcado', () => {
    montar();
    const sel = document.querySelector('select[aria-labelledby="sm-conta-lang-lb"]') as HTMLSelectElement;
    expect(sel).toBeTruthy();
    expect(Array.from(sel.options).map(o => o.value)).toEqual(['en-US', 'pt-BR', 'es-419', 'ja-JP', 'zh-Hans', 'zh-Hant', 'ru']);
    expect(sel.value).toBe('en-US');
  });
});
