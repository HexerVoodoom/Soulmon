// @vitest-environment jsdom
/** D-102: o campo "Tem um código?" do cadastro aceita o código de criador inteiro e mostra o prêmio ou o motivo da recusa. */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { screen, fireEvent, act, waitFor } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { SoulmonOnboarding } from './SoulmonOnboarding';
import { STORAGE_KEYS } from '../utils/storageKeys';

const { estado } = vi.hoisted(() => ({ estado: { codigos: [] as string[], falha: null as string | null } }));

vi.mock('../utils/auth', async () => {
  const real = await vi.importActual<typeof import('../utils/auth')>('../utils/auth');
  return { ...real, isAuthConfigured: () => true, getCurrentEmail: async () => null, entrarComGoogle: async () => ({ ok: true, email: 'fa@gmail.com' }) };
});
vi.mock('../utils/cloudSave', async () => {
  const real = await vi.importActual<typeof import('../utils/cloudSave')>('../utils/cloudSave');
  return { ...real, checarContaExcluidaNoLogin: async () => null, restaurarContaNoLogin: async () => 'sem-save' as const };
});
vi.mock('../utils/community', async () => {
  const real = await vi.importActual<typeof import('../utils/community')>('../utils/community');
  return {
    ...real,
    usarIndicacao: async (_id: string, code: string) => {
      estado.codigos.push(code);
      if (estado.falha) throw new Error(estado.falha);
      return { ok: true as const, promo: false, criador: true, nome: 'Nookrium' };
    },
  };
});

const botao = (nome: string) => fireEvent.click(screen.getByRole('button', { name: nome }));

async function ateOCodigo() {
  renderWithCss(<SoulmonOnboarding onComplete={() => {}} />);
  await act(async () => {});
  await act(async () => { botao('Continue with Google'); });
  await screen.findByText('Before we start');
  fireEvent.click(screen.getByText('I have read and agree to the Terms of Use and the Privacy Policy'));
  fireEvent.click(screen.getByText('I am 18 or older'));
  botao('Continue');
  botao('I have one');
}

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(STORAGE_KEYS.LANGUAGE, 'en-US');
  estado.codigos = [];
  estado.falha = null;
});

describe('código de criador no cadastro', () => {
  it('aceita o código longo inteiro e avisa que o Rookie é por conta da casa', async () => {
    await ateOCodigo();
    const campo = screen.getByLabelText('Code') as HTMLInputElement;
    fireEvent.change(campo, { target: { value: 'SOULMON-NOMEDOCANALGRANDE' } });
    expect(campo.value).toBe('SOULMON-NOMEDOCANALGRANDE');
    await act(async () => { botao('Enter code'); });
    await waitFor(() => expect(estado.codigos).toEqual(['SOULMON-NOMEDOCANALGRANDE']));
    expect(await screen.findByText('Code from Nookrium accepted! Your Rookie generation is on us.')).toBeTruthy();
  });
  it('código esgotado mostra o motivo', async () => {
    estado.falha = 'exhausted';
    await ateOCodigo();
    fireEvent.change(screen.getByLabelText('Code'), { target: { value: 'SOULMON-X' } });
    await act(async () => { botao('Enter code'); });
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('That code has reached its use limit.'));
  });
});
