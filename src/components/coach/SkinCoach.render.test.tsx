// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, cleanup, fireEvent } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { SkinCoach } from './SkinCoach';
import { GroupCard } from '../form/FormKit';
import { markCoachSeen } from '../../utils/coachSeen';
import { SKIN_COACH_KEY, shouldStartSkinCoach } from '../../utils/homeCoach';

afterEach(() => { cleanup(); document.body.innerHTML = ''; });

const q = (s: string) => document.querySelector<HTMLElement>(s);
const texto = () => q('[data-coach-texto]')!.textContent;

describe('SkinCoach', () => {
  it('mostra uma vez: elegível antes, nunca depois do visto; nem no dia do onboarding nem com a Rosa já equipada', () => {
    const base = { firstDayIsToday: false, temRosa: true, skinAtual: undefined };
    const save = { coachSeen: [] as string[] };
    expect(shouldStartSkinCoach({ ...base, coachSeen: save.coachSeen })).toBe(true);
    const visto = markCoachSeen(save, SKIN_COACH_KEY);
    expect(shouldStartSkinCoach({ ...base, coachSeen: visto.coachSeen })).toBe(false);
    expect(shouldStartSkinCoach({ ...base, coachSeen: [], firstDayIsToday: true })).toBe(false);
    expect(shouldStartSkinCoach({ ...base, coachSeen: [], skinAtual: 'rosa' })).toBe(false);
    expect(shouldStartSkinCoach({ ...base, coachSeen: [], temRosa: false })).toBe(false);
  });

  it('em 360px percorre avatar → Claro → Minimalista → Home → Rosa → Salvar pelos toques reais e acaba (D-92)', () => {
    Object.defineProperty(window, 'innerWidth', { value: 360, configurable: true });
    document.body.innerHTML = `
      <button data-profile-avatar-btn></button><button data-segment="tema-light"></button><button data-segment="ui-minimal"></button><button data-edit-home-open></button>
      <button data-edit-skin-option="rosa"></button><button data-edit-home-save></button>`;
    const onFim = vi.fn();
    render(<SkinCoach language="pt-BR" onFim={onFim} />);
    expect(texto()).toMatch(/tema/);
    fireEvent.click(q('[data-coach-continuar]')!);
    for (const sel of ['[data-profile-avatar-btn]', '[data-segment="tema-light"]', '[data-segment="ui-minimal"]', '[data-edit-home-open]', '[data-edit-skin-option="rosa"]', '[data-edit-home-save]']) {
      expect(q('[data-coach-luva]')).not.toBeNull();
      const antes = texto();
      fireEvent.click(q(sel)!);
      expect(texto()).not.toBe(antes);
    }
    expect(onFim).not.toHaveBeenCalled();
    fireEvent.click(q('[data-coach-continuar]')!);
    expect(onFim).toHaveBeenCalledTimes(1);
  });

  it('D-74: o passo da skin descreve o que o dedo aponta (a prévia rosa) e dá o nome, em PT e EN', () => {
    for (const [language, fala] of [['pt-BR', /prévia rosa.*Algodão-doce/], ['en-US', /pink preview.*Cotton candy/]] as const) {
      document.body.innerHTML = `<button data-profile-avatar-btn></button><button data-segment="tema-light"></button><button data-segment="ui-minimal"></button><button data-edit-home-open></button><button data-edit-skin-option="rosa"></button>`;
      const r = render(<SkinCoach language={language} onFim={() => {}} />);
      fireEvent.click(q('[data-coach-continuar]')!);
      for (const sel of ['[data-profile-avatar-btn]', '[data-segment="tema-light"]', '[data-segment="ui-minimal"]', '[data-edit-home-open]']) fireEvent.click(q(sel)!);
      expect(texto()).toMatch(fala);
      r.unmount();
    }
  });

  it('o tema mora num grupo FECHADO das Configurações: o tutorial abre o grupo para o dedo alcançar o botão', () => {
    vi.useFakeTimers();
    render(<>
      <button data-profile-avatar-btn></button>
      <GroupCard collapsible title="Soulmon"><button data-segment="tema-light"></button></GroupCard>
      <SkinCoach language="en-US" onFim={() => {}} />
    </>);
    fireEvent.click(q('[data-coach-continuar]')!);
    fireEvent.click(q('[data-profile-avatar-btn]')!);
    act(() => { vi.advanceTimersByTime(400); });
    act(() => { vi.advanceTimersByTime(400); });
    expect(q('[data-segment="tema-light"]')!.closest('[hidden]')).toBeNull();
    expect(q('[data-coach-luva]')).not.toBeNull();
    vi.useRealTimers();
  });

  it('Pular encerra', () => {
    const onFim = vi.fn();
    render(<SkinCoach language="en-US" onFim={onFim} />);
    fireEvent.click(q('[data-coach-pular]')!);
    expect(onFim).toHaveBeenCalledTimes(1);
  });
});

describe('um tutorial por abertura', () => {
  it('viu outro coach nesta abertura → skin não aparece; próxima abertura → aparece', async () => {
    vi.resetModules();
    const p = { coachSeen: [], firstDayIsToday: false, temRosa: true, skinAtual: undefined };
    const a1 = await import('../../utils/coachSeen');
    const h1 = await import('../../utils/homeCoach');
    a1.marcarTutorialNestaAbertura();
    expect(h1.shouldStartSkinCoach(p)).toBe(false);
    vi.resetModules();
    const h2 = await import('../../utils/homeCoach');
    expect(h2.shouldStartSkinCoach(p)).toBe(true);
  });
});

describe('intro de prédio conta como tutorial', () => {
  it('areaIntro nesta abertura → skin não aparece; item comum não conta', async () => {
    const p = { coachSeen: [], firstDayIsToday: false, temRosa: true, skinAtual: undefined };
    vi.resetModules();
    const a = await import('../../utils/coachSeen');
    const h = await import('../../utils/homeCoach');
    a.marcarSeTutorial('levelUp');
    expect(h.shouldStartSkinCoach(p)).toBe(true);
    a.marcarSeTutorial('areaIntro');
    expect(h.shouldStartSkinCoach(p)).toBe(false);
  });
});
