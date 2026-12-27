// @vitest-environment jsdom
/** As conquistas COM NÍVEL na aba da Ambra (Missões): as 36, nível, progresso e prêmio vindos do save. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor, screen } from '@testing-library/react';
import { AchievementLevelList } from './AchievementLevelList';
import { ConquistasSheet } from './mercado/MercadoSheets';
import { MissionsSheet } from './nav/MissionsSheet';
import { CROSSINGS_EMPTY } from '../types/travessias';
import { ACHIEVEMENT_IDS, achievementBitsOf, achievementProgress } from '../utils/achievements';

afterEach(cleanup);

// 7 estilhaços: nível I já aberto em boss-shards, próximo alvo > 7.
const progress = achievementProgress({ totalPerfectDays: 0, perfectDays: 0, habitRhythms: {}, unlockedEvolutions: [], evolutionStage: 'rookie', dungeonRunsCompleted: 0, trophies: [], totalXP: 0, ownedBackgrounds: [], bossShards: 7 } as never);
const item = (id: string) => document.querySelector(`[data-achievement-level="${id}"]`)!;

describe('AchievementLevelList', () => {
  it('lista as 36, com nível, "agora / meta" e prêmio do próximo nível', () => {
    render(<AchievementLevelList progress={progress} language="en-US" />);
    expect(ACHIEVEMENT_IDS).toHaveLength(36);
    expect(document.querySelectorAll('[data-achievement-level]')).toHaveLength(36);
    const p = progress['boss-shards'];
    expect(p.nivel).toBeGreaterThan(0);
    const li = item('boss-shards');
    expect(li.querySelector('[data-achievement-estado]')!.textContent).toBe(`Level ${['', 'I', 'II', 'III'][p.nivel]}`);
    expect(li.querySelector('[data-achievement-meta]')!.textContent).toContain(`${Math.min(p.agora, p.meta!)} / ${p.meta}`);
    expect(li.querySelector('[role="progressbar"]')!.getAttribute('aria-valuemax')).toBe(String(p.meta));
    expect(li.querySelector('[data-achievement-premio]')!.textContent).toContain(String(p.pontos));
    expect(p.bits).toBe(achievementBitsOf(`boss-shards@${p.nivel + 1}` as never));
  });

  it('mais perto do próximo nível primeiro; máximo por último; sem barra no máximo', () => {
    const feito = { ...progress, 'perfect-day': { nivel: 3, agora: 99, meta: null, bits: 0, pontos: 0 } };
    render(<AchievementLevelList progress={feito} language="pt-BR" />);
    const ids = Array.from(document.querySelectorAll('[data-achievement-level]')).map(e => e.getAttribute('data-achievement-level'));
    expect(ids[ids.length - 1]).toBe('perfect-day');
    expect(item('perfect-day').querySelector('[role="progressbar"]')).toBeNull();
    expect(item('perfect-day').querySelector('[data-achievement-estado]')!.textContent).toMatch(/^(Max|Máximo)$/);
    const razao = (id: string) => { const e = progress[id as keyof typeof progress]; return e.meta ? e.agora / e.meta : 0; };
    const antes = ids.slice(0, 5).map(i => razao(i!));
    expect(antes).toEqual([...antes].sort((a, b) => b - a));
  });
});

describe('as duas abas', () => {
  it('com conquista a resgatar, abre em Missões na categoria dela', () => {
    render(<ConquistasSheet language="en-US" missionProgress={{ 'mission-kills-100': 100 }} claimed={[]} onClaim={vi.fn()} achievementProgress={progress} />);
    expect(document.querySelector('[data-claim-mission="mission-kills-100"]')).not.toBeNull();
  });

  it('ConquistasSheet abre em "Com nível" e deixa ir às missões antigas', () => {
    render(<ConquistasSheet language="pt-BR" missionProgress={{}} achievementProgress={progress} />);
    expect(document.querySelectorAll('[data-achievement-level]')).toHaveLength(36);
    expect(document.querySelector('[data-achievements-auto]')!.textContent).toMatch(/paid automatically|pagos automaticamente/);
    fireEvent.click(screen.getByRole('tab', { name: /Miss(ões|ions)/ }));
    expect(document.querySelectorAll('[data-achievement-level]')).toHaveLength(0);
    expect(document.querySelector('[data-mission]')).not.toBeNull();
  });

  it('Ambra (MissionsSheet > Conquistas) mostra as 36', async () => {
    render(
      <MissionsSheet initialTab="achievements" open onClose={() => {}} language="en-US" crossings={CROSSINGS_EMPTY} onClaimStroll={vi.fn()}
        todayKey="2026-10-07" weekly={[]} onClaimWeekly={vi.fn()} missionProgress={{}} marks={{ daily: null, torneio: null, conquistas: null }}
        achievementProgress={progress}
        buildings={{ state: undefined, day: '2026-10-07', bondLevel: 1, onClaim: vi.fn() }} />,
    );
    await waitFor(() => expect(document.querySelectorAll('[data-achievement-level]')).toHaveLength(36));
    expect(document.querySelector('[data-achievements-hint]')).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: /Miss(ões|ions)$/ }));
    expect(document.querySelector('[data-achievements-hint]')!.textContent).toContain('Market');
  });
});
