// @vitest-environment jsdom
/** D-93: salvar a skin fecha o editor e vai à Home. D-81: a skin selecionada (e só ela) tem outer glow. */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { useState } from 'react';
import { renderWithCss } from '../../test/renderEnv';
import { SettingsPage } from '../SettingsPage';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { SkinCarousel } from './SkinCarousel';
import { HOME_SKINS_VISIVEIS } from '../../utils/homeSkin';

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: (q: string) => ({ matches: false, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false }) });
});
afterEach(cleanup);

const q = (s: string) => document.querySelector<HTMLElement>(s);
const ids = HOME_SKINS_VISIVEIS.map(s => s.id);

describe('D-93: salvar a skin', () => {
  it('chama onSave com a skin escolhida e fecha o editor', () => {
    const onSave = vi.fn();
    renderWithCss(
      <ThemeProvider>
        <SettingsPage useAI={false} onToggleAI={() => {}} language="pt-BR" onChangeLanguage={() => {}} onOpenGuide={() => {}} onOpenGlossary={() => {}}
          notificationsEnabled={false} onToggleNotifications={() => {}} onRestoreFromCloud={async () => true} onLoginWithEmail={async () => 'loaded' as const}
          profile={{
            saveId: 'a'.repeat(32), avatarId: null, equippedFrame: null, ownedFrames: [], petStage: 'rookie', onChangeAvatar() {}, onChangeFrame() {},
            editHome: { ownedFurniture: [], equippedDecor: {} as never, equippedBackground: null, ownedBackgrounds: [], homeSkins: { owned: ids, equipped: null }, onSave },
          }} />
      </ThemeProvider>,
    );
    document.querySelectorAll<HTMLButtonElement>('[data-group-toggle][aria-expanded="false"]').forEach(b => fireEvent.click(b));
    fireEvent.click(q('[data-edit-home-open]')!);
    fireEvent.click(q('[data-edit-skin-option="rosa"]')!);
    fireEvent.click(q('[data-edit-home-save]')!);
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave.mock.calls[0][2]).toBe('rosa');
    expect(q('[data-edit-home-save]')).toBeNull();
  });

  // A navegação mora no App.tsx, que não monta em teste: contrato de fonte.
  it('o App leva à Home depois de gravar', () => {
    expect(readFileSync('src/App.tsx', 'utf8')).toMatch(/onSave:\s*\(d, b, s\) => \{ handleSaveHomeDecor\(d, b, s\); goTo\('home'\); \}/);
  });
});

describe('D-81: glow da skin selecionada', () => {
  it('só a selecionada brilha, e o glow acompanha a troca', () => {
    expect(ids.length).toBeGreaterThan(1);
    function Harness() {
      const [v, setV] = useState(ids[0]);
      return <SkinCarousel language="pt-BR" owned={ids} value={v} onChange={setV} />;
    }
    renderWithCss(<Harness />);
    const comGlow = () => ids.filter(id => q(`[data-edit-skin-option="${id}"]`)!.style.boxShadow.includes('12px'));
    expect(comGlow()).toEqual([ids[0]]);
    fireEvent.click(q(`[data-edit-skin-option="${ids[1]}"]`)!);
    expect(comGlow()).toEqual([ids[1]]);
  });
});
