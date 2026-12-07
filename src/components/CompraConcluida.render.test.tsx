// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { screen, fireEvent, act, cleanup, waitFor } from '@testing-library/react';
import { render } from '../test/renderTx';
import { setTxLanguage } from '../utils/i18n';
import { installDomGlobals } from '../test/renderEnv';
import { SOUL_LINK_ARTE } from './SoulLinkCard';
import { CompraConcluida } from './CompraConcluida';
import { CreditsModal } from './CreditsModal';
import { UnlockAccountModal } from './UnlockAccountModal';
import { compraVista, cartasLocais, pendentesViramCartas, registrarCompra, ritualPendente, ritualConcluido, haRitualPendente } from '../utils/avisoCompra';

beforeEach(() => { installDomGlobals(); localStorage.clear(); });
afterEach(() => cleanup());

vi.mock('../utils/playBilling', async (orig) => ({
  ...(await orig<typeof import('../utils/playBilling')>()),
  isBillingAvailable: () => true,
  useStoreOpen: () => true,
  purchase: vi.fn(async () => ({ ok: true, ent: { tier: 'paid', credits: 0 }, orderKey: 'u1' })),
}));
vi.mock('../utils/entitlements', async (orig) => ({
  ...(await orig<typeof import('../utils/entitlements')>()),
  fetchEntitlement: async () => null,
}));

describe('CompraConcluida (D-17 / D-31)', () => {
  it('créditos: luz (sem confete), quantidade e "Parabéns…"; um toque em qualquer ponto fecha', () => {
    const onClose = vi.fn();
    setTxLanguage('pt-BR');
    render(<CompraConcluida kind="credits" amount={60} onClose={onClose} />);
    const tela = document.querySelector('[data-compra-concluida="credits"]')!;
    expect(tela.getAttribute('aria-modal')).toBe('true');
    expect(tela.querySelector('[data-potion-rays]')).not.toBeNull();
    expect(tela.querySelector('[data-confete]')).toBeNull();
    expect(tela.querySelector('[data-credit-icon]')).not.toBeNull();
    expect(screen.getByText('+60 diamantes')).toBeTruthy();
    expect(screen.getByText('Parabéns, sua compra foi concluída com sucesso')).toBeTruthy();
    fireEvent.click(tela);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('item desbloqueado (Soul Link): "Parabéns, você desbloqueou o item", sem quantidade; Esc fecha', () => {
    const onClose = vi.fn();
    render(<CompraConcluida kind="unlock" onClose={onClose} />);
    const tela = document.querySelector('[data-compra-concluida="unlock"]')!;
    expect(screen.getByText('Congratulations, you unlocked the item')).toBeTruthy();
    expect(tela.querySelector('[data-compra-art]')?.getAttribute('src')).toBe(SOUL_LINK_ARTE); // D-32: a arte é o item
    expect(tela.querySelector('[data-compra-qtd]')).toBeNull();
    act(() => { fireEvent.keyDown(tela, { key: 'Escape' }); });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('D-32b: "Depois" fecha SEM seguir para o ritual (onClose não roda); sem onDepois não há botão', () => {
    const onClose = vi.fn(); const onDepois = vi.fn();
    setTxLanguage('pt-BR');
    render(<CompraConcluida kind="unlock" onClose={onClose} onDepois={onDepois} />);
    fireEvent.click(screen.getByText('Depois'));
    expect(onDepois).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(document.querySelector('[data-compra-concluida]')!, { key: 'Escape' }); // Esc adia, não abre o ritual
    expect(onDepois).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByText('Fazer o ritual'));
    expect(onClose).toHaveBeenCalledTimes(1);
    cleanup();
    render(<CompraConcluida kind="credits" amount={1} onClose={onClose} />);
    expect(document.querySelector('[data-compra-depois]')).toBeNull();
  });

  it('CreditsModal: nada no clique; o pop-up só aparece depois de o servidor confirmar', async () => {
    let confirmar!: (k: string | false) => void;
    const onBuyPack = vi.fn(() => new Promise<string | false>(r => { confirmar = r; }));
    render(<CreditsModal language="pt-BR" credits={0} accountTier="paid" canReroll={false}
      onWatchAd={async () => false} onBuyPack={onBuyPack} onReroll={() => {}} onClose={() => {}} />);
    fireEvent.click(screen.getAllByText(/^\d+ Diamantes$/)[0].closest('button')!);
    expect(onBuyPack).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[data-compra-concluida]')).toBeNull();
    await act(async () => { confirmar(false); });
    expect(document.querySelector('[data-compra-concluida]')).toBeNull();
    fireEvent.click(screen.getAllByText(/^\d+ Diamantes$/)[0].closest('button')!);
    await act(async () => { confirmar('tok1'); });
    await waitFor(() => expect(document.querySelector('[data-compra-concluida="credits"]')).not.toBeNull());
  });
});

describe('D-31: desbloqueio confirmado', () => {
  it('sync na confirmação; o pop-up é só visual; cerimônias só no toque; app fechado com o pop-up aberto já sincronizou', async () => {
    const onConfirmed = vi.fn();
    const onUnlocked = vi.fn();
    const { unmount } = render(<UnlockAccountModal language="pt-BR" reason="task-limit" onConfirmed={onConfirmed} onUnlocked={onUnlocked} onClose={() => {}} />);
    await act(async () => { fireEvent.click(screen.getByText(/^Desbloquear/).closest('button')!); });
    await waitFor(() => expect(document.querySelector('[data-compra-concluida="unlock"]')).not.toBeNull());
    expect(onConfirmed).toHaveBeenCalledWith({ tier: 'paid', credits: 0 });
    expect(onUnlocked).not.toHaveBeenCalled();
    unmount(); // o app fechou com o pop-up aberto
    expect(onConfirmed).toHaveBeenCalledTimes(1);
    expect(onUnlocked).not.toHaveBeenCalled();
  });
  it('o toque no pop-up solta as cerimônias', async () => {
    const onUnlocked = vi.fn();
    render(<UnlockAccountModal language="pt-BR" reason="task-limit" onConfirmed={() => {}} onUnlocked={onUnlocked} onClose={() => {}} />);
    await act(async () => { fireEvent.click(screen.getByText(/^Desbloquear/).closest('button')!); });
    fireEvent.click(await waitFor(() => document.querySelector('[data-compra-concluida="unlock"]')!));
    expect(onUnlocked).toHaveBeenCalledTimes(1);
  });
});

describe('aviso por carta quando o pop-up não leva OK', () => {
  it('sem OK → 1 carta com a quantidade; boot de novo → continua 1', () => {
    registrarCompra('tok1', 60);
    pendentesViramCartas();
    pendentesViramCartas();
    const cartas = cartasLocais();
    expect(cartas).toHaveLength(1);
    expect(cartas[0].mid).toBe('compra:tok1');
    expect(cartas[0].bodyEn).toContain('60');
    expect(cartas[0].bits).toBe(0);
  });
  it('com OK → 0 cartas', () => {
    registrarCompra('tok2', 300);
    compraVista('tok2');
    pendentesViramCartas();
    expect(cartasLocais()).toHaveLength(0);
  });
  it('a mesma compra registrada de novo depois de virar carta não duplica', () => {
    registrarCompra('tok3', 60);
    pendentesViramCartas();
    registrarCompra('tok3', 60);
    pendentesViramCartas();
    expect(cartasLocais()).toHaveLength(1);
  });
});

describe('D-31: a flag do ritual só sai quando o ritual TERMINA', () => {
  /** O boot do App: `useState(haRitualPendente)`; só `handleUpgradeRevealed` chama `ritualConcluido`. */
  const boot = haRitualPendente;
  it('abriu o ritual e fechou o app no meio → volta na abertura seguinte', () => {
    ritualPendente();
    expect(boot()).toBe(true); // abriu
    expect(boot()).toBe(true); // reabriu sem terminar
  });
  it('cancelou o ritual → volta na abertura seguinte', () => {
    ritualPendente();
    expect(boot()).toBe(true); // onCancel só fecha a tela, não mexe na flag
    expect(boot()).toBe(true);
  });
  it('terminou o ritual → não volta mais', () => {
    ritualPendente();
    expect(boot()).toBe(true);
    ritualConcluido();
    expect(boot()).toBe(false);
    expect(boot()).toBe(false);
  });
});
