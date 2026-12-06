// @vitest-environment jsdom
/**
 * REGRESSÃO (dono, 02/12/2026, Focus Workshop em produção): (1) não dava para PARAR a sessão e (2) não dava para concluir a tarefa pelo checkbox, porque
 * a folha Sim/Não (`EndSessionModal`) abria ATRÁS da jornada (folha z 120 < tela z 210): a tela parecia travada. Aqui: a folha fica ACIMA da jornada, as
 * DUAS saídas funcionam — (a) encerrar sem concluir a tarefa; (b) concluir a tarefa (15.3: "Você concluiu essa tarefa?" -> "Deseja encerrar a sessão?"),
 * que conta mesmo se a sessão continuar. O piso do baú tem o teste do servidor (`functions/api/focus-journey.piso.test.js`).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { JourneyScreen } from './JourneyScreen';
import { JOURNEY_MODAL_Z } from './EndSessionModal';
import type { ActiveJourney } from '../../utils/focusJourneyApi';
import type { DockTask } from './FocusTaskDock';

afterEach(cleanup);
const ACTIVE = (): ActiveJourney => ({ sid: 's1', seed: 7, mode: 'p25', env: 'forest', keys: [], day: '2026-12-02', startAt: Date.now(), pausedMs: 0, pausedAt: null, pauses: 0 } as ActiveJourney);
const TASKS: DockTask[] = [{ id: 't1', name: 'Pagar conta', completed: false }];
const q = (s: string) => document.querySelector(s) as HTMLElement | null;
const z = (el: HTMLElement | null) => Number(el?.closest('[data-dismiss-on-backdrop]')?.getAttribute('style')?.match(/z-index:\s*(\d+)/)?.[1] ?? 0);
const montar = (over: Partial<Parameters<typeof JourneyScreen>[0]> = {}) => {
  const f = { onEnd: vi.fn(), onToggleTask: vi.fn(), onClose: vi.fn() };
  render(<JourneyScreen language="pt-BR" active={ACTIVE()} delta={0} lastItems={null} focusTaskId="t1" tasks={TASKS}
    onToggleStep={() => {}} onPause={() => {}} onResume={() => {}} onClaim={() => {}} {...f} {...over} />);
  return f;
};
const marcarTarefa = () => fireEvent.click(document.querySelector('[data-focus-dock] button[aria-label*="Marcar"], [data-focus-dock] [role="checkbox"], [data-focus-dock] button') as HTMLElement);

describe('Focus Workshop: parar a sessão e concluir a tarefa', () => {
  it('a folha Sim/Não abre ACIMA da jornada (z maior que o da tela)', () => {
    montar();
    const tela = Number(q('[data-journey]')?.style.zIndex);
    expect(JOURNEY_MODAL_Z).toBeGreaterThan(tela);
    fireEvent.click(q('[data-journey-end]')!);
    expect(q('[data-end-session]')).not.toBeNull();
    expect(z(q('[data-end-session]'))).toBeGreaterThan(tela);
  });
  it('(a) PARAR: Encerrar -> Sim encerra a sessão SEM tocar na tarefa; Não mantém a sessão', () => {
    const f = montar();
    fireEvent.click(q('[data-journey-end]')!);
    fireEvent.click(q('[data-end-session-no]')!);
    expect(f.onEnd).not.toHaveBeenCalled();
    expect(q('[data-end-session]')).toBeNull();
    fireEvent.click(q('[data-journey-end]')!);
    fireEvent.click(q('[data-end-session-yes]')!);
    expect(f.onEnd).toHaveBeenCalledTimes(1);
    expect(f.onToggleTask).not.toHaveBeenCalled();
  });
  it('(b) CONCLUIR: checkbox -> "Você concluiu essa tarefa?" (acima da jornada) -> Sim registra a tarefa e pergunta se encerra; Não do encerrar mantém a sessão e a tarefa conta', () => {
    const f = montar();
    marcarTarefa();
    const ask = q('[data-task-done-ask]');
    expect(ask).not.toBeNull();
    expect(z(ask)).toBeGreaterThan(Number(q('[data-journey]')?.style.zIndex));
    expect(f.onToggleTask).not.toHaveBeenCalled();
    fireEvent.click(q('[data-end-session-yes]')!); // sim, concluí
    expect(f.onToggleTask).toHaveBeenCalledWith('t1'); // registrada AGORA, antes da pergunta de encerrar
    expect(q('[data-end-session]')).not.toBeNull(); // "Deseja encerrar a sessão?"
    fireEvent.click(q('[data-end-session-no]')!); // não encerra
    expect(f.onEnd).not.toHaveBeenCalled();
    expect(f.onToggleTask).toHaveBeenCalledTimes(1); // a tarefa segue contada mesmo sem encerrar
  });
  it('(b) CONCLUIR e encerrar: Sim, Sim -> tarefa registrada e sessão encerrada', () => {
    const f = montar();
    marcarTarefa();
    fireEvent.click(q('[data-end-session-yes]')!);
    fireEvent.click(q('[data-end-session-yes]')!);
    expect(f.onToggleTask).toHaveBeenCalledWith('t1');
    expect(f.onEnd).toHaveBeenCalledTimes(1);
  });
  it('"Não" à pergunta da tarefa: nada é registrado e a sessão continua', () => {
    const f = montar();
    marcarTarefa();
    fireEvent.click(q('[data-end-session-no]')!);
    expect(f.onToggleTask).not.toHaveBeenCalled();
    expect(q('[data-end-session]')).toBeNull();
    expect(q('[data-task-done-ask]')).toBeNull();
  });
});
