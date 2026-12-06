// @vitest-environment jsdom
/**
 * Cartões de missão e "Ir" (dono, 14/10/2026, REGISTRO §62): um CARTÃO por missão em todas as abas, o "!" é o amarelo da paleta,
 * toda missão com lugar LEVA até ele (prédio fechado mostra o requisito em vez de navegar) e o "This week" não tem "!" na frente.
 */
import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest';
import { cleanup, fireEvent, waitFor } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { MissionsSheet } from './MissionsSheet';
import { MissionsLink } from './MissionsLink';
import { CROSSINGS_EMPTY } from '../../types/travessias';
import { bumpDaily, dailyMissionsFor } from '../../utils/dailyMissions';
import { dailyTarget, weeklyTarget, achievementTarget } from '../../utils/missionTargets';
import { weeklyMissionPool, type WeeklyMission } from '../../utils/weeklyMissions';

afterEach(cleanup);

// O 1º `render` da folha pagava, DENTRO do teto do teste, o import frio dos três painéis lazy (ShopShelf, MercadoSheets,
// DailyMissionBoard — grafo grande, ~3x mais lento com a suíte inteira rodando). Paga aqui, num hook com teto próprio;
// os casos passam a esperar só o ESTADO (o painel montado), e a espera deixa de ser o teto do runner.
beforeAll(async () => {
  await Promise.all([import('../mercado/ShopShelf'), import('../mercado/MercadoSheets'), import('./DailyMissionBoard')]);
}, 120_000);

const DAY = '2026-10-14';
const semanal = (id: WeeklyMission['id']): WeeklyMission => weeklyMissionPool().find(m => m.id === id)!;
const T = { timeout: 20000 };

const mk = (over: Partial<Parameters<typeof MissionsSheet>[0]> = {}) => (
  <MissionsSheet
    open onClose={() => {}} language="en-US" crossings={CROSSINGS_EMPTY} onClaimStroll={vi.fn()} todayKey={DAY}
    weekly={[]} onClaimWeekly={vi.fn()} missionProgress={{}} marks={{ daily: 'available', torneio: 'available', conquistas: null }}
    bondLevel={99} onGoBuilding={vi.fn()}
    dailies={{ state: undefined, day: DAY, bondLevel: 99, onClaim: vi.fn() }}
    firsts={{ state: undefined, bondLevel: 99, onClaim: vi.fn() }}
    {...over}
  />
);

describe('um cartão por missão, com o "!" amarelo', () => {
  it('Diárias: o passeio, as 8 do dia e as primeiras vezes são cartões separados, cada um com seu "!" dourado e sem azul', async () => {
    render(mk());
    await waitFor(() => expect(document.querySelectorAll('[data-first-time]').length).toBeGreaterThan(0), T);
    const cartoes = [...document.querySelectorAll('li[data-mission-card]')];
    const dosDias = document.querySelectorAll('[data-daily-mission]').length;
    expect(dosDias).toBe(8);
    expect(cartoes.length).toBe(1 + dosDias + document.querySelectorAll('[data-first-time]').length);
    for (const c of cartoes) {
      expect(c.parentElement!.tagName).toBe('UL');
      expect(c.querySelector('[data-mission-mark="available"][data-mission-tone="gold"]')).not.toBeNull();
    }
    expect(document.querySelector('[data-quest-tone="blue"], [data-mission-tone="blue"]')).toBeNull();
  });

  it('Semanal: cada missão é um cartão, o "!" é dourado (não azul) e NÃO há "!" na frente de "This week"', async () => {
    render(mk({ initialTab: 'weekly', weekly: [semanal('rest-nights'), semanal('dungeon-runs')].map(mission => ({ mission, count: 0, done: false, claimed: false })) }));
    await waitFor(() => expect(document.querySelector('[data-missions-section="weekly"]')).not.toBeNull(), T);
    const sec = document.querySelector('[data-missions-section="weekly"]')!;
    expect(sec.getAttribute('aria-label')).toBe('This week');
    expect(sec.querySelector('h3 [data-mission-mark]')).toBeNull();
    expect(sec.querySelectorAll('li[data-mission-card]').length).toBe(2);
    expect(sec.querySelector('[data-mission-tone="blue"]')).toBeNull();
    expect(sec.querySelector('[data-mission-mark="available"][data-mission-tone="gold"]')).not.toBeNull();
  });

  it('Conquistas: continua um cartão por conquista', async () => {
    render(mk({ initialTab: 'achievements' }));
    await waitFor(() => expect(document.querySelector('[data-conquistas]')).not.toBeNull(), T);
    const itens = document.querySelectorAll('[data-conquistas] li[data-mission]');
    expect(itens.length).toBeGreaterThan(0);
    for (const li of itens) expect(li.parentElement!.tagName).toBe('UL');
  });

  it('o ícone da Home usa o "!" dourado, sem círculo (sem fundo nem borda)', () => {
    const { container } = render(<MissionsLink mark="available" tone="gold" label="Missions" markLabel="Quest available" onClick={() => {}} />);
    const b = container.querySelector<HTMLElement>('[data-missions-link]')!;
    expect(b.getAttribute('data-mission-tone')).toBe('gold');
    expect(b.style.background).toBe('transparent');
    expect(b.style.border === 'none' || b.style.borderStyle === 'none').toBe(true);
  });
});

describe('toda missão com lugar leva até ele', () => {
  it('diária de minijogo: tocar no título chama onGoBuilding com o prédio; cuidado leva à Home', async () => {
    const onGo = vi.fn();
    render(mk({ onGoBuilding: onGo }));
    await waitFor(() => expect(document.querySelectorAll('[data-daily-mission]').length).toBe(8), T);
    const lista = dailyMissionsFor(DAY, 99);
    const predio = lista.find(m => dailyTarget(m) !== 'home' && dailyTarget(m) !== null);
    if (predio) {
      fireEvent.click(document.querySelector(`[data-daily-mission="${predio.id}"] [data-mission-go]`)!);
      expect(onGo).toHaveBeenLastCalledWith(predio.building);
    }
    const cuidado = lista.find(m => dailyTarget(m) === 'home');
    if (cuidado) {
      fireEvent.click(document.querySelector(`[data-daily-mission="${cuidado.id}"] [data-mission-go]`)!);
      expect(onGo).toHaveBeenLastCalledWith('home');
    }
    expect(predio || cuidado).toBeTruthy();
  });

  it('primeira vez de prédio leva ao prédio; a estreia do passeio leva ao Passeio', async () => {
    const onGo = vi.fn();
    render(mk({ onGoBuilding: onGo }));
    await waitFor(() => expect(document.querySelector('[data-first-time="visit:hall.feira"]')).not.toBeNull(), T);
    fireEvent.click(document.querySelector('[data-first-time="visit:hall.feira"] [data-mission-go]')!);
    expect(onGo).toHaveBeenLastCalledWith('hall.feira');
    fireEvent.click(document.querySelector('[data-first-time="first-stroll"] [data-mission-go]')!);
    expect(onGo).toHaveBeenLastCalledWith('exploracao.passeio');
  });

  it('semanal com prédio aberto leva até ele', async () => {
    const onGo = vi.fn();
    render(mk({ initialTab: 'weekly', onGoBuilding: onGo, weekly: [{ mission: semanal('dungeon-runs'), count: 0, done: false, claimed: false }] }));
    await waitFor(() => expect(document.querySelector('[data-weekly-mission="dungeon-runs"] [data-mission-go]')).not.toBeNull(), T);
    fireEvent.click(document.querySelector('[data-weekly-mission="dungeon-runs"] [data-mission-go]')!);
    expect(onGo).toHaveBeenCalledWith('exploracao.fenda');
  });

  it('sem prédio fechado por Vínculo (12/11/2026): no Vínculo 1 o Torneio mostra "Ir" e nenhum cadeado', async () => {
    const onGo = vi.fn();
    render(mk({ initialTab: 'weekly', bondLevel: 1, onGoBuilding: onGo, weekly: [{ mission: semanal('tournament-match'), count: 0, done: false, claimed: false }] }));
    await waitFor(() => expect(document.querySelector('[data-weekly-mission="tournament-match"]')).not.toBeNull(), T);
    const c = document.querySelector('[data-weekly-mission="tournament-match"]')!;
    expect(c.querySelector('[data-mission-go]')).not.toBeNull();
    expect(c.querySelector('[data-mission-lock]')).toBeNull();
  });

  it('conquista de Masmorra leva à Masmorra', async () => {
    const onGo = vi.fn();
    render(mk({ initialTab: 'achievements', onGoBuilding: onGo, missionsClaimed: [] }));
    await waitFor(() => expect(document.querySelector('[data-conquistas]')).not.toBeNull(), T);
    fireEvent.click(document.querySelector('[data-conquistas] [role="tab"][data-tab-key="dungeon"]')!);
    await waitFor(() => expect(document.querySelector('[data-conquistas] [data-mission-go]')).not.toBeNull());
    fireEvent.click(document.querySelector('[data-conquistas] [data-mission-go]')!);
    expect(onGo).toHaveBeenCalledWith('exploracao.fenda');
  });
});

describe('tabela de destinos', () => {
  it('toda semanal e toda categoria de conquista têm destino resolvido (prédio, Home ou nenhum)', () => {
    for (const m of weeklyMissionPool()) expect(weeklyTarget(m.id) === null || typeof weeklyTarget(m.id) === 'string').toBe(true);
    expect(weeklyTarget('dungeon-runs')).toBe('exploracao.fenda');
    expect(weeklyTarget('tournament-match')).toBe('arena.torneio');
    expect(weeklyTarget('shower')).toBe('home');
    expect(achievementTarget('constancy')).toBeNull();
    expect(achievementTarget('games')).toBe('jogos.salao');
  });
});

describe('recompensa: só quando PRONTA (dono, 15/10/2026), exceto na lista do DIA, que a mostra sempre (dono, 12/11/2026)', () => {
  it('diária: o cartão mostra a recompensa já ao abrir (nome do material); pronto mostra o Claim; resgatado vira concluído e a recompensa CONTINUA à vista (§318)', async () => {
    const m = dailyMissionsFor(DAY, 99)[0];
    const { rerender } = render(mk());
    await waitFor(() => expect(document.querySelector(`[data-daily-mission="${m.id}"]`)).not.toBeNull(), T);
    const card = () => document.querySelector(`[data-daily-mission="${m.id}"]`)!;
    expect(card().getAttribute('data-status')).toBe('available');
    expect(card().querySelector('[data-mission-reward-text]')!.textContent).toMatch(/\+1 \S+/);
    const pronta = bumpDaily(undefined, DAY, m.event, m.target);
    rerender(mk({ dailies: { state: pronta, day: DAY, bondLevel: 99, onClaim: vi.fn() } }));
    expect(card().getAttribute('data-status')).toBe('ready');
    expect(card().querySelector('[data-mission-reward-text]')!.textContent).toMatch(/\+1 \S+/);
    expect(card().querySelector('[data-claim-daily]')).not.toBeNull();
    rerender(mk({ dailies: { state: { ...pronta, claimed: [m.id] }, day: DAY, bondLevel: 99, onClaim: vi.fn() } }));
    expect(card().getAttribute('data-status')).toBe('claimed');
    expect(card().querySelector('[data-mission-reward-text]')!.textContent).toMatch(/\+1 \S+/);
  });

  it('semanal: a Honra (+N) fica numa PÍLULA sempre (dono, 02/12/2026); pronta troca o "!" pelo botão [✓ Claim]', async () => {
    const mission = semanal('dungeon-runs');
    const { rerender } = render(mk({ initialTab: 'weekly', weekly: [{ mission, count: 0, done: false, claimed: false }] }));
    await waitFor(() => expect(document.querySelector('[data-weekly-mission="dungeon-runs"]')).not.toBeNull(), T);
    const card = () => document.querySelector('[data-weekly-mission="dungeon-runs"]')!;
    expect(card().querySelector('[data-reward-pill]')!.textContent).toContain(`+${mission.emblems}`);
    expect(card().querySelector('[data-mission-mark="available"]')).not.toBeNull();
    rerender(mk({ initialTab: 'weekly', weekly: [{ mission, count: mission.target, done: true, claimed: false }] }));
    expect(card().querySelector('[data-mission-mark]')).toBeNull();
    expect([...card().querySelectorAll('button')].pop()!.textContent).toMatch(/Claim$/);
  });

  it('primeira vez: recompensa só quando pronta', async () => {
    render(mk());
    await waitFor(() => expect(document.querySelector('[data-first-time]')).not.toBeNull(), T);
    for (const c of document.querySelectorAll('[data-first-time]')) expect(c.querySelector('[data-mission-reward-text]')).toBeNull();
    cleanup();
    render(mk({ firsts: { state: { done: ['first-minigame'], claimed: [] }, bondLevel: 99, onClaim: vi.fn() } }));
    await waitFor(() => expect(document.querySelector('[data-first-time="first-minigame"]')).not.toBeNull(), T);
    expect(document.querySelector('[data-first-time="first-minigame"] [data-mission-reward-text]')!.textContent).toBe('+1 material');
  });
});
