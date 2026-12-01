/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';

const m = vi.hoisted(() => ({ ent: vi.fn(), gerar: vi.fn(), toast: vi.fn() }));
vi.mock('../utils/entitlements', () => ({ fetchEntitlement: m.ent }));
vi.mock('../utils/bbNascimento', () => ({ gerarBBPeloPipeline: m.gerar }));
vi.mock('sonner', () => ({ toast: m.toast }));
import { useBBExclusivo, BB_RETENTAR_MS, BB_AVISO_ESGOTADO } from './useBBExclusivo';

const GRANTS = { reset_geral_2026_12: true };
const STAGES = [{ stage: 'rookie', imagePrompt: 'um corvo azul', imagePromptFallback: 'um corvo' }];
const adotar = vi.fn();
const doPool = vi.fn(async () => '/assets/bb-fogo-01.png');
const rodar = async (over: Partial<Parameters<typeof useBBExclusivo>[0]> = {}) => {
  const args = { ativo: true, state: { grants: GRANTS, soulmonStages: STAGES }, marcador: { pago: false }, noCristalSemArte: true, podeAvisar: true, isPt: true, adotar, doPool, desistir: vi.fn(), ...over };
  const h = renderHook(() => useBBExclusivo(args));
  await act(async () => { await vi.advanceTimersByTimeAsync(0); });
  return h;
};
const passar = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

beforeEach(() => {
  vi.useFakeTimers(); vi.clearAllMocks();
  m.ent.mockResolvedValue({ tier: 'paid' });
  m.gerar.mockResolvedValue('https://x.test/api/sprite-image?k=1');
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('useBBExclusivo', () => {
  it('conta completa: bebê exclusivo derivado do rookie, nunca o pool', async () => {
    await rodar();
    expect(m.gerar.mock.calls[0][0]).toMatch(/BABY version.*um corvo azul/);
    expect(adotar).toHaveBeenCalledWith('https://x.test/api/sprite-image?k=1');
    expect(doPool).not.toHaveBeenCalled();
  });
  it('free confirmado: pool, sem gerar', async () => {
    m.ent.mockResolvedValue({ tier: 'demo' });
    await rodar();
    expect(adotar).toHaveBeenCalledWith('/assets/bb-fogo-01.png');
    expect(m.gerar).not.toHaveBeenCalled();
  });
  it('tier desconhecido: não decide; pergunta de novo', async () => {
    m.ent.mockResolvedValueOnce(null);
    await rodar();
    expect(adotar).not.toHaveBeenCalled();
    await passar(BB_RETENTAR_MS[0]);
    expect(adotar).toHaveBeenCalledTimes(1);
    expect(doPool).not.toHaveBeenCalled();
  });
  it('paga com falha: espera, avisa uma vez, tenta com intervalo, sem genérico', async () => {
    m.gerar.mockRejectedValue(new Error('ai-daily-budget-reached'));
    await rodar();
    await passar(BB_RETENTAR_MS[0] - 1);
    expect(m.gerar).toHaveBeenCalledTimes(1);
    await passar(1);
    expect(m.gerar).toHaveBeenCalledTimes(2);
    expect(m.toast).toHaveBeenCalledTimes(1);
    expect(doPool).not.toHaveBeenCalled();
    expect(adotar).not.toHaveBeenCalled();
  });
  it('no máximo 3 falhas por sessão; o cristal segue avisado, sem genérico', async () => {
    m.gerar.mockRejectedValue(new Error('image republish failed'));
    await rodar();
    for (let i = 0; i < 6; i++) await passar(BB_RETENTAR_MS[3]);
    expect(m.gerar).toHaveBeenCalledTimes(3);
    expect(m.toast).toHaveBeenCalledTimes(1);
    expect(adotar).not.toHaveBeenCalled();
    expect(doPool).not.toHaveBeenCalled();
  });
  it.each(['ai-daily-budget-reached', 'sprite-lifetime-cap', 'sprite-bb-exhausted'])('falha durante a abertura (%s): o aviso espera o Toaster e sai uma vez', async erro => {
    m.gerar.mockRejectedValue(new Error(erro));
    const args = { ativo: true, state: { grants: GRANTS, soulmonStages: STAGES }, marcador: { pago: false }, noCristalSemArte: true, podeAvisar: false, isPt: true, adotar, doPool, desistir: vi.fn() };
    const h = renderHook((p: typeof args) => useBBExclusivo(p), { initialProps: args });
    await passar(0);
    expect(m.toast).not.toHaveBeenCalled();
    h.rerender({ ...args, podeAvisar: true });
    h.rerender({ ...args, podeAvisar: false });
    h.rerender({ ...args, podeAvisar: true });
    expect(m.toast).toHaveBeenCalledTimes(1);
  });
  it('tentativas esgotadas no servidor: para', async () => {
    m.gerar.mockRejectedValue(new Error('sprite-bb-exhausted'));
    await rodar();
    await passar(BB_RETENTAR_MS[3] * 3);
    expect(m.gerar).toHaveBeenCalledTimes(1);
    expect(m.toast.mock.calls).toEqual([[BB_AVISO_ESGOTADO.pt]]);
  });
  it('bb-birth-only (antes do sync) não consome falhas: gera quando o save chega', async () => {
    for (let i = 0; i < 4; i++) m.gerar.mockRejectedValueOnce(new Error('bb-birth-only'));
    await rodar();
    for (let i = 0; i < 5; i++) await passar(BB_RETENTAR_MS[3]);
    expect(adotar).toHaveBeenCalledTimes(1);
  });
  it('forma já gasta no servidor: para nesta abertura', async () => {
    m.gerar.mockRejectedValue(new Error('sprite-form-cap'));
    await rodar();
    await passar(BB_RETENTAR_MS[3] * 3);
    expect(m.gerar).toHaveBeenCalledTimes(1);
    expect(doPool).not.toHaveBeenCalled();
  });
  it('sem identidade (inicial/demo): não gera imagem; pool no cristal', async () => {
    await rodar({ state: { grants: GRANTS } });
    expect(m.gerar).not.toHaveBeenCalled();
    expect(doPool).toHaveBeenCalled();
  });
  it('troca do veterano já evoluído: só com a flag e sem BB próprio', async () => {
    const comArte = (url: string) => ({ grants: GRANTS, soulmonStages: STAGES, spriteLibrary: { sprites: { bb: { url } } } });
    await rodar({ noCristalSemArte: false, state: comArte('/assets/bb-fogo-01.png') });
    expect(m.gerar).toHaveBeenCalledTimes(1);
    await rodar({ noCristalSemArte: false, state: comArte('https://x.test/meu.png') });
    await rodar({ noCristalSemArte: false, state: { soulmonStages: STAGES } });
    expect(m.gerar).toHaveBeenCalledTimes(1);
  });
});
