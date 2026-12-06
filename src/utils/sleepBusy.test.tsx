// @vitest-environment jsdom
/** S43: dormir × atividade nos dois sentidos (06/12/2026). */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { soulmonBusyKind, scheduledSleepDue, sleepBusyCopy } from './sleepBusy';
import { wakePromptCopy, needsWakeToEnter } from './wakeToEnter';
import { SleepBusyPrompt } from '../components/SleepBusyPrompt';

afterEach(cleanup);
const NOW = Date.parse('2026-12-06T12:00:00Z');

describe('em atividade = não dorme (agendável)', () => {
  it('descida idle e missão da Feira deixam o Soulmon ocupado; em casa, não', () => {
    expect(soulmonBusyKind({}, NOW)).toBeNull();
    expect(soulmonBusyKind({ dungeonAway: { any: 1 } }, NOW)).toBe('descent');
    expect(soulmonBusyKind({ guildMission: { day: 'x', returnAt: NOW + 60_000 } }, NOW)).toBe('mission');
    expect(soulmonBusyKind({ guildMission: { day: 'x', returnAt: NOW - 1 } }, NOW)).toBeNull(); // a missão já voltou
  });
  it('o sono agendado só deita quando a atividade acaba; sem agendamento nunca deita', () => {
    expect(scheduledSleepDue(true, 'descent')).toBe(false);
    expect(scheduledSleepDue(true, null)).toBe(true);
    expect(scheduledSleepDue(false, null)).toBe(false);
  });
  it('mensagem clara em PT e EN, com o botão de agendar', () => {
    expect(sleepBusyCopy(true, 'descent').schedule).toBe('Dormir quando concluir a atividade');
    expect(sleepBusyCopy(false, 'mission').schedule).toBe('Sleep when the activity ends');
    expect(sleepBusyCopy(false, 'mission').question).toMatch(/Fair mission/);
  });
  it('o modal agenda ou fecha', () => {
    const onSchedule = vi.fn(); const onLater = vi.fn();
    render(<SleepBusyPrompt open language="pt-BR" kind="descent" onSchedule={onSchedule} onLater={onLater} />);
    expect(document.querySelector('[data-sleep-busy-question]')?.textContent).toMatch(/na descida/);
    fireEvent.click(screen.getByText('Dormir quando concluir a atividade'));
    expect(onSchedule).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText('Agora não'));
    expect(onLater).toHaveBeenCalledTimes(1);
  });
});

describe('dormindo = não faz atividade (modal mantido, mensagem clara)', () => {
  it('o modal "Quer acordá-lo?" diz que dormindo não faz atividades, PT e EN', () => {
    expect(wakePromptCopy(true, true).note).toBe('Ele só faz atividades acordado.');
    expect(wakePromptCopy(false, true).note).toMatch(/can’t do activities until it wakes up/);
    expect(needsWakeToEnter('arena.duelo', { isSleeping: true, dayWakePending: false })).toBe(true);
  });
});

describe('fiação no App', () => {
  const app = readFileSync('src/App.tsx', 'utf8');
  it('o botão dormir pergunta quando ocupado e o sono automático não deita durante a atividade', () => {
    expect(app).toMatch(/if \(!isSleeping && busyRef\.current\) \{ setSleepBusyAsk\(busyRef\.current\); return; \}/);
    expect(app).toMatch(/if \(inWindow && busyRef\.current\) \{ sleepAfterBusyRef\.current = true; return; \}/);
  });
});
