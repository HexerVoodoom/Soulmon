// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { SkinCoach } from './SkinCoach';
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

  it('em 360px percorre avatar → Home → Rosa → Salvar pelos toques reais e acaba', () => {
    Object.defineProperty(window, 'innerWidth', { value: 360, configurable: true });
    document.body.innerHTML = `
      <button data-profile-avatar-btn></button><button data-edit-home-open></button>
      <button data-edit-skin-option="rosa"></button><button data-edit-home-save></button>`;
    const onFim = vi.fn();
    render(<SkinCoach language="pt-BR" onFim={onFim} />);
    expect(texto()).toMatch(/skins/);
    fireEvent.click(q('[data-coach-continuar]')!);
    for (const sel of ['[data-profile-avatar-btn]', '[data-edit-home-open]', '[data-edit-skin-option="rosa"]', '[data-edit-home-save]']) {
      expect(q('[data-coach-luva]')).not.toBeNull();
      const antes = texto();
      fireEvent.click(q(sel)!);
      expect(texto()).not.toBe(antes);
    }
    expect(onFim).not.toHaveBeenCalled();
    fireEvent.click(q('[data-coach-continuar]')!);
    expect(onFim).toHaveBeenCalledTimes(1);
  });

  it('Pular encerra', () => {
    const onFim = vi.fn();
    render(<SkinCoach language="en-US" onFim={onFim} />);
    fireEvent.click(q('[data-coach-pular]')!);
    expect(onFim).toHaveBeenCalledTimes(1);
  });
});
