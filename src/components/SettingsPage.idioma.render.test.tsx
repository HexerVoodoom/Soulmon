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
  it('nenhum extra habilitado: só PT e EN, como hoje', () => {
    montar();
    expect(opcoes()).toHaveLength(2);
    expect(screen.queryByText('Español')).toBeNull();
  });
  it('extra habilitado (preview ?locale=): aparece depois de PT/EN', () => {
    window.history.replaceState({}, '', '/?locale=es-419');
    montar();
    expect(opcoes()).toHaveLength(3);
    expect(screen.getByText('Español')).toBeTruthy();
  });
});
