// @vitest-environment jsdom
// `showNotification` sem service worker: ícone do tipo e toque que foca o app.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { showNotification } from './notifications';

afterEach(() => { vi.unstubAllGlobals(); });

describe('showNotification (fallback sem service worker)', () => {
  it('usa o ícone da tag e o toque foca a janela e fecha o aviso', () => {
    const criadas: Array<{ opts: NotificationOptions; onclick?: () => void; close: () => void }> = [];
    class Falsa {
      static permission = 'granted';
      onclick?: () => void;
      close = vi.fn();
      constructor(_t: string, public opts: NotificationOptions) { criadas.push(this); }
    }
    vi.stubGlobal('Notification', Falsa);
    const focus = vi.spyOn(window, 'focus').mockImplementation(() => {});
    showNotification('t', { body: 'b', tag: 'poop-event-0' });
    expect(criadas[0].opts.icon).toBe('/push/banho.png');
    criadas[0].onclick?.();
    expect(focus).toHaveBeenCalled();
    expect(criadas[0].close).toHaveBeenCalled();
  });
});
