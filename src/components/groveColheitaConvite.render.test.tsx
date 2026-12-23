// @vitest-environment jsdom
/** D-137: a Lilia convida a colher o fruto do Grove (no máx. 1×/dia, só com fruto colhível). */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { GroveColheitaConviteModal } from './GroveColheitaConviteModal';
import { shouldShowGroveColheitaConvite } from '../utils/groveColheitaConvite';
import { bosqueColhivel } from '../hooks/useGroveAtaque';
import { sanitizePlantio } from '../utils/claApi';

afterEach(cleanup);

const ok = { active: true, demo: false, colhivel: true, visto: null, saveId: 's1', dia: '2026-12-13' };

describe('shouldShowGroveColheitaConvite', () => {
  it('só com fruto colhível, fora da demo, depois do onboarding e 1× por dia por jogador', () => {
    expect(shouldShowGroveColheitaConvite(ok)).toBe(true);
    expect(shouldShowGroveColheitaConvite({ ...ok, colhivel: false })).toBe(false);
    expect(shouldShowGroveColheitaConvite({ ...ok, demo: true })).toBe(false);
    expect(shouldShowGroveColheitaConvite({ ...ok, active: false })).toBe(false);
    expect(shouldShowGroveColheitaConvite({ ...ok, visto: 's1|2026-12-13' })).toBe(false);
    expect(shouldShowGroveColheitaConvite({ ...ok, visto: 's1|2026-12-12' })).toBe(true);
    expect(shouldShowGroveColheitaConvite({ ...ok, visto: 'outro|2026-12-13' })).toBe(true);
  });
  it('bosqueColhivel: nunca quando já colheu na semana (canHarvest=false) ou a árvore não amadureceu', () => {
    expect(bosqueColhivel({ planted: true, mature: true, canHarvest: true })).toBe(true);
    expect(bosqueColhivel({ planted: true, mature: true, canHarvest: false })).toBe(false);
    expect(bosqueColhivel({ planted: true, mature: false, canHarvest: true })).toBe(false);
    expect(bosqueColhivel(null)).toBe(false);
  });
  it('1 fruto de cada árvore: a Lilia avisa enquanto QUALQUER árvore do clã tiver fruto por colher, mesmo sem planta madura agora', () => {
    const t = (a: boolean, b: boolean) => ({ planted: false, mature: false, canHarvest: a || b, trees: [{ species: 'abobora' as const, tier: 1, canHarvest: a }, { species: 'pinheiro' as const, tier: 1, canHarvest: b }] });
    expect(bosqueColhivel(t(false, true))).toBe(true);
    expect(bosqueColhivel(t(true, false))).toBe(true);
    expect(bosqueColhivel(t(false, false))).toBe(false); // colheu todas: nada de convite
  });
});

describe('sanitizePlantio.trees', () => {
  const base = { season: 'verao', species: 'cacto' };
  it('higieniza (espécie legada migra, lixo cai) e some em servidor antigo', () => {
    const v = sanitizePlantio({ ...base, trees: [{ species: 'melancia', tier: 2, canHarvest: true }, { species: 'x', tier: 1, canHarvest: true }, { species: 'abobora', tier: 99, canHarvest: 'sim' }] });
    expect(v?.trees).toEqual([{ species: 'cacto', tier: 2, canHarvest: true }, { species: 'abobora', tier: 9, canHarvest: false }]);
    expect(sanitizePlantio(base)?.trees).toBeUndefined();
  });
});

describe('GroveColheitaConviteModal', () => {
  it.each([['pt-BR', 'Colher', 'Agora não'], ['en-US', 'Harvest', 'Not now']] as const)('%s: Lilia em modal de NPC, CTA e texto, aceitar e recusar', (lang, yes, no) => {
    const onAccept = vi.fn(); const onDecline = vi.fn();
    render(<GroveColheitaConviteModal language={lang} onAccept={onAccept} onDecline={onDecline} />);
    expect(document.querySelector('[data-modal-npc]')).toBeTruthy();
    expect(document.querySelector('.sm2-moldura-modal--dono')).toBeTruthy();
    const decl = document.querySelector<HTMLElement>('[data-grove-colheita="decline"]')!;
    expect(decl.style.border === '0px' || decl.style.border === '0').toBe(true); expect(decl.style.background).toBe('none');
    fireEvent.click(screen.getByRole('button', { name: no })); expect(onDecline).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: yes })); expect(onAccept).toHaveBeenCalledTimes(1);
  });
});
