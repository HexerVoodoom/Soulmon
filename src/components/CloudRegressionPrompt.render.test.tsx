// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, fireEvent, waitFor, cleanup, act } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { CloudRegressionPrompt } from './CloudRegressionPrompt';
import { CLOUD_REGRESSION_EVENT, avisarRegressao, dispensarRegressao } from '../utils/cloudRegression';
import { STORAGE_KEYS } from '../utils/storageKeys';

const { lerNuvem, restaurarCopia } = vi.hoisted(() => ({ lerNuvem: vi.fn(), restaurarCopia: vi.fn() }));
vi.mock('../utils/cloudSave', () => ({ lerNuvem: (...a: unknown[]) => lerNuvem(...a) }));
vi.mock('../utils/backupRestore', () => ({ restaurarCopia: (...a: unknown[]) => restaurarCopia(...a) }));

beforeEach(() => { localStorage.setItem(STORAGE_KEYS.SAVE_ID, 'abc'); lerNuvem.mockReset(); restaurarCopia.mockReset(); dispensarRegressao(); });
afterEach(() => { cleanup(); localStorage.clear(); });

const abrir = () => act(() => { window.dispatchEvent(new Event(CLOUD_REGRESSION_EVENT)); });

describe('CloudRegressionPrompt', () => {
  it('fica fechado até o evento; "Not now" dispensa sem restaurar', () => {
    renderWithCss(<CloudRegressionPrompt language="en-US" reload={vi.fn()} />);
    expect(screen.queryByText(/cloud save has more progress/i)).toBeNull();
    abrir();
    expect(screen.getByText(/cloud save has more progress/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Not now/ }));
    expect(screen.queryByText(/cloud save has more progress/i)).toBeNull();
    expect(restaurarCopia).not.toHaveBeenCalled();
  });

  it('R2-03: recusa com o prompt desmontado abre ao montar; "Not now" não volta a abrir', () => {
    act(() => { avisarRegressao(); });
    renderWithCss(<CloudRegressionPrompt language="en-US" reload={vi.fn()} />);
    expect(screen.getByText(/cloud save has more progress/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Not now/ }));
    cleanup();
    renderWithCss(<CloudRegressionPrompt language="en-US" reload={vi.fn()} />);
    expect(screen.queryByText(/cloud save has more progress/i)).toBeNull();
  });

  it('Restore lê a nuvem, restaura com o estado dela e recarrega', async () => {
    const reload = vi.fn();
    lerNuvem.mockResolvedValue({ estado: 'encontrado', state: { totalXP: 9 }, revision: 3 });
    restaurarCopia.mockResolvedValue('ok');
    renderWithCss(<CloudRegressionPrompt language="en-US" reload={reload} />);
    abrir();
    fireEvent.click(screen.getByRole('button', { name: /^Restore$/ }));
    await waitFor(() => expect(reload).toHaveBeenCalled());
    expect(lerNuvem).toHaveBeenCalledWith('abc');
    expect(restaurarCopia).toHaveBeenCalledWith({ totalXP: 9 });
  });

  it('falha ao restaurar: mostra erro, não recarrega', async () => {
    const reload = vi.fn();
    lerNuvem.mockResolvedValue({ estado: 'indeterminado' });
    renderWithCss(<CloudRegressionPrompt language="en-US" reload={reload} />);
    abrir();
    fireEvent.click(screen.getByRole('button', { name: /^Restore$/ }));
    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy());
    expect(reload).not.toHaveBeenCalled();
  });
});
