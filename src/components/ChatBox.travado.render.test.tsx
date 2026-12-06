// @vitest-environment jsdom
/** Envio pendurado (token/fetch que nunca resolve): em 35 s o "..." sai e o Soulmon responde com a cópia de erro. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent, act, cleanup } from '@testing-library/react';
import { render } from '../test/renderTx';

vi.mock('../utils/aiClient', () => ({ aiFetch: () => new Promise(() => {}) }));
vi.mock('../utils/serverConfig', () => ({
  fetchServerConfig: () => Promise.resolve({ authRequired: false, transcribeAvailable: true }),
  peekServerConfig: () => ({ authRequired: false, transcribeAvailable: true }),
  resetServerConfigCache: () => {},
}));
vi.mock('sonner', () => ({ toast: Object.assign(vi.fn(), { warning: vi.fn(), error: vi.fn(), info: vi.fn(), success: vi.fn() }) }));

import { ChatBox } from './ChatBox';
import { CHAT_ERR } from '../utils/chatErrorCopy';

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('chat pendurado', () => {
  it('aos 35 s responde serverError e libera o campo', async () => {
    vi.useFakeTimers();
    const onSend = vi.fn();
    render(<ChatBox petName="Bito" mood="idle" evolutionStage="rookie" useAI language="en-US" onSendMessage={onSend} />);
    const campo = screen.getByRole('textbox') as HTMLInputElement;
    await act(async () => { fireEvent.change(campo, { target: { value: 'hello there' } }); });
    await act(async () => { fireEvent.keyDown(campo, { key: 'Enter' }); });
    expect(onSend).not.toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(34_000); });
    expect(onSend).not.toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(2_000); });
    expect(onSend).toHaveBeenCalledWith(CHAT_ERR.serverError.en);
    expect(campo.getAttribute('aria-busy')).toBeNull();
  });
});
