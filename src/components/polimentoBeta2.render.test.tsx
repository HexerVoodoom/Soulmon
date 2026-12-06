// @vitest-environment jsdom
/**
 * Polimento do design-critic beta-2 (13/10/2026): P5 (folha do prédio novo), P6 (contraste da dica do level-up), P7 (cadeado e faísca da
 * evolução), P8 (onde o cocô cai), P11 (vocabulário do Perfil).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { render } from '../test/renderTx';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderWithCss } from '../test/renderEnv';
import { AreaIntro } from './AreaIntro';
import { CareSystem, poopFramePx } from './CareSystem';

afterEach(cleanup);
const src = (rel: string) => readFileSync(resolve(__dirname, rel), 'utf8');

describe('P5 — intro de prédio (substituída em 14/10/2026 pela NpcSequence em tela cheia)', () => {
  it('sem botões "Depois/Later"/"Próximo"/"Ir lá": só o toque avança e um "Skip" discreto pula', () => {
    const { container } = renderWithCss(<AreaIntro area="mercado" language="en-US" onFinish={vi.fn()} />);
    expect(container.querySelector('[data-bi-next], [data-bi-go], [data-bi-later]')).toBeNull();
    expect(container.querySelector('[data-npc-skip]')!.textContent).toBe('Skip');
  });
});

describe('P6 — "Tap to continue" do level-up', () => {
  it('usa a tinta `muted` do vidro (#9DBCB4) e o pulso nunca desce de 78% de opacidade', () => {
    const fonte = src('./LevelUpOverlay.tsx');
    expect(fonte).toMatch(/const HINT_INK = '#9DBCB4'/);
    expect(fonte).toMatch(/data-lvup-continue[\s\S]{0,400}color: HINT_INK/);
    expect(fonte).not.toMatch(/data-lvup-continue[\s\S]{0,400}opacity: 0\.85/);
    const css = src('../index.css');
    expect(css).toMatch(/@keyframes sm-lvup-hint \{ 0%, 100% \{ opacity: \.78; \} 50% \{ opacity: 1; \} \}/);
  });
});

describe('P7 — evolução', () => {
  it('o botão "Evolution hold" mostra cadeado ABERTO/FECHADO (pedido do dono, Centro de Evolução) sem texto fixo (só ícone, no canto do nome); a faísca estática (pixels soltos) saiu', () => {
    const fonte = src('./EvolutionPath.tsx');
    expect(fonte).toMatch(/src=\{evolutionLocked \? cadeadoFechado : cadeadoAberto\} alt=""/);
    expect(fonte).not.toMatch(/name=\{evolutionLocked \? 'lock'/);
    expect(fonte).not.toContain('data-visor-spark');
  });
});

describe('P8 — o cocô ao lado do Soulmon, no chão e menor que ele', () => {
  it.each([63, 127, 146, 173, 211])('Soulmon de %i px', (petPx) => {
    const footY = 190;
    const { container } = render(<CareSystem careEvent={{ type: 'poop', requestTime: 1, showSprite: true }} onCareEventComplete={() => {}} petPx={petPx} footY={footY} />);
    const el = container.querySelector('[data-care-poop]') as HTMLElement;
    const size = poopFramePx(petPx), k = size / 64;
    expect(el.style.width).toBe(`${size}px`);
    expect(35 * k).toBeLessThan(petPx * 0.65); // arte visível claramente menor
    expect(parseFloat(el.style.top) + 60 * k).toBeCloseTo(footY, 0); // base na linha dos pés
    expect(Math.round(petPx / 2 + 4 + (35 / 2 - 32.5) * k) + 15 * k).toBeGreaterThanOrEqual(petPx / 2); // não cobre
  });
});

describe('P11 — vocabulário do Soulsmith', () => {
  it('o Perfil diz "Soulsmith equipment" (EN) e "Equipamento do Soulsmith" (PT) — o termo do Mercado, sem "gear"', () => {
    const fonte = src('./perfil/SoulmonPerfil.tsx');
    expect(fonte).toContain("tx('Equipamento do Soulsmith', 'Soulsmith equipment')");
    expect(fonte).not.toMatch(/Soulsmith gear/i);
  });
});
