// @vitest-environment jsdom
/** D-137: a Lilia convida a colher o fruto do Grove (no máx. 1×/dia, só com fruto colhível). */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { GroveColheitaConviteModal } from './GroveColheitaConviteModal';
import { shouldShowGroveColheitaConvite } from '../utils/groveColheitaConvite';
import { bosqueColhivel } from '../hooks/useGroveAtaque';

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
});

describe('GroveColheitaConviteModal', () => {
  it.each([['pt-BR', 'Ir colher', 'Agora não'], ['en-US', 'Go pick', 'Not now']] as const)('%s: Lilia, dois botões, aceitar e recusar', (lang, yes, no) => {
    const onAccept = vi.fn(); const onDecline = vi.fn();
    render(<GroveColheitaConviteModal language={lang} onAccept={onAccept} onDecline={onDecline} />);
    expect(document.querySelector('[data-grove-colheita-lilia] img')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: no })); expect(onDecline).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: yes })); expect(onAccept).toHaveBeenCalledTimes(1);
  });
});
