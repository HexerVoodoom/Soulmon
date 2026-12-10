// @vitest-environment jsdom
/** D-72: colar o código de um amigo (ou SOULMON) abre o pop-up e o onboarding segue. */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { screen, fireEvent, act, waitFor } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { SoulmonOnboarding } from './SoulmonOnboarding';
import { STORAGE_KEYS } from '../utils/storageKeys';

const { estado } = vi.hoisted(() => ({ estado: { codigos: [] as string[], promo: false } }));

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
      return estado.promo ? { ok: true as const, promo: true as const } : { ok: true as const, promo: false as const, nome: 'Bia', amigo: true };
    },
  };
});

const botao = (nome: string) => fireEvent.click(screen.getByRole('button', { name: nome }));
const popup = () => screen.queryByText('Code accepted');

async function ateOCodigo() {
  renderWithCss(<SoulmonOnboarding onComplete={() => {}} />);
  await act(async () => {});
  await act(async () => { botao('Continue with Google'); });
  await screen.findByText('Before we start');
  fireEvent.click(screen.getByText('I have read and agree to the Terms of Use and the Privacy Policy'));
  fireEvent.click(screen.getByText('I am 18 or older'));
  botao('Continue');
  expect(screen.getByText('Got a code?')).toBeTruthy();
}

async function colar(codigo: string) {
  botao('I have one');
  fireEvent.change(screen.getByLabelText('Code'), { target: { value: codigo } });
  await act(async () => { botao('Enter code'); });
}

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(STORAGE_KEYS.LANGUAGE, 'en-US');
  estado.codigos = [];
  estado.promo = false;
});

describe('colar código no cadastro (D-72)', () => {
  it.each([
    [false, 'ABCD2345', 'Bia was added to your friends list. A Glitchtama is waiting in your mailbox.'],
    [true, 'SOULMON', 'SOULMON code accepted! A Glitchtama is waiting in your mailbox.'],
  ])('promo=%s: pop-up certo e Continuar segue o onboarding', async (promo, codigo, mensagem) => {
    estado.promo = promo;
    await ateOCodigo();
    await colar(codigo);
    await waitFor(() => expect(popup()).not.toBeNull());
    expect(estado.codigos).toEqual([codigo]);
    expect(screen.getByText(mensagem)).toBeTruthy();
    await act(async () => { botao('Continue'); });
    expect(popup()).toBeNull();
    expect(screen.queryByText('Got a code?')).toBeNull();
  });
  it('"Não tenho" segue sem validar nada nem abrir pop-up', async () => {
    await ateOCodigo();
    await act(async () => { botao("I don't"); });
    expect(screen.queryByText('Got a code?')).toBeNull();
    expect(popup()).toBeNull();
    expect(estado.codigos).toEqual([]);
  });
});
