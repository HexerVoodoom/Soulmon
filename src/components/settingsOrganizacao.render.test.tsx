// @vitest-environment jsdom
/** Organização das Configurações (dono, 30/11/2026): 4 cartões, "Seus dados" dentro da conta, Sobre dentro da Ajuda, herói no Perfil do laboratório. */
import { describe, it, expect, beforeEach } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { SettingsPage } from './SettingsPage';
import { SoulmonPerfil } from './perfil/SoulmonPerfil';
import { ThemeProvider } from '../contexts/ThemeContext';
import { xpForLevel } from '../utils/bond';

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: (q: string) => ({ matches: false, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false }) });
  localStorage.clear();
});

const n = () => {};
const base = { saveId: 'abc', avatarId: null, equippedFrame: null, ownedFrames: [] as string[], petStage: 'rookie', onChangeAvatar: n, onChangeFrame: n };

function render(language: 'pt-BR' | 'en-US') {
  const r = renderWithCss(
    <ThemeProvider>
      <SettingsPage useAI={false} onToggleAI={n} onToggleSound={n} language={language} onChangeLanguage={n} onOpenGuide={n} onOpenGlossary={n}
        onOpenStudyCards={n} onChangeVoiceMode={n} notificationsEnabled={false} onToggleNotifications={n}
        onRestoreFromCloud={async () => true} onLoginWithEmail={async () => 'loaded' as const}
        profile={{ ...base, totalXP: xpForLevel(18) }} steps={<p data-fake-steps>passos</p>} />
    </ThemeProvider>,
  );
  document.querySelectorAll<HTMLButtonElement>('[data-group-toggle]').forEach(b => fireEvent.click(b));
  return r;
}
const grupo = (nome: RegExp) => screen.getByRole('button', { name: nome }).closest('section')!;

describe.each([
  ['en-US', ['Your account', 'Soulmon', 'Help', 'Your rhythm'], 'Bond level 18'],
  ['pt-BR', ['Sua conta', 'Soulmon', 'Ajuda', 'Seu ritmo'], 'Vínculo nível 18'],
] as const)('Configurações organizadas — %s', (lang, titulos, vinculo) => {
  it('quatro cartões; dados dentro da conta; passos dentro do ritmo; nível do Vínculo na barra da evolução', () => {
    render(lang);
    expect(Array.from(document.querySelectorAll('[data-group-toggle] > span:first-child')).map(e => e.textContent)).toEqual([...titulos]);
    expect(document.querySelector('[data-your-data]')!.closest('section')).toBe(grupo(new RegExp(`^${titulos[0]}`)));
    expect(grupo(new RegExp(`^${titulos[3]}`)).querySelector('[data-fake-steps]')).toBeTruthy();
    expect(screen.getByText(vinculo)).toBeTruthy();
    expect(document.querySelector('[data-bond-xp] .sm2-evo-barra [data-bond-xp-fill]')).toBeTruthy();
  });
  it('Soulmon junta aparência, som e avisos, sem virar/voar e sem o texto do jeito', () => {
    render(lang);
    const g = grupo(/^Soulmon/);
    expect(g.querySelectorAll('[role="radiogroup"]').length).toBeGreaterThanOrEqual(2); // tema e jeito; o idioma virou <select> (07/12)
    expect(g.querySelector('select[aria-labelledby="sm-conta-lang-lb"]')).toBeTruthy();
    expect(g.querySelectorAll('[role="switch"]').length).toBeGreaterThanOrEqual(4);
    expect(g.textContent).not.toMatch(/Flip Soulmon|Soulmon flying|Virar Soulmon|Soulmon voando/);
    expect(g.textContent).not.toMatch(/balances yours|equilibra o seu/);
  });
  it('Ajuda: cartões de estudo ocultos; o resto só depois de abrir Sobre', () => {
    render(lang);
    expect(screen.queryByRole('button', { name: /study cards|cartões de estudo/i })).toBeNull();
    expect(screen.queryByRole('link', { name: /Terms of Use|Termos de Uso/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /^(About|Sobre)$/ }));
    expect(screen.getByRole('link', { name: /Terms of Use|Termos de Uso/ })).toBeTruthy();
  });
});

describe('Perfil do laboratório — herói', () => {
  it('a primeira coisa é o Soulmon grande, sem fundo nem moldura', () => {
    renderWithCss(<SoulmonPerfil language="en-US" input={{ evolutionStage: 'rookie' } as never} petName="Brasa" petSprite="/x.png" />);
    const hero = document.querySelector('[data-perfil]')!.firstElementChild as HTMLImageElement;
    expect(hero.matches('img[data-perfil-hero]')).toBe(true);
    expect(hero.getAttribute('src')).toBe('/x.png');
    expect(hero.style.width).toBe('100%');
    expect(hero.style.background + hero.style.border + hero.style.boxShadow + hero.style.filter).toBe('');
  });
});
