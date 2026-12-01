/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';

const m = vi.hoisted(() => ({ ent: vi.fn(), gerar: vi.fn(), toast: vi.fn(), escolher: vi.fn() }));
vi.mock('../utils/entitlements', () => ({ fetchEntitlement: m.ent, escolherBBGenerico: m.escolher }));
vi.mock('../utils/bbNascimento', () => ({ gerarBBPeloPipeline: m.gerar }));
vi.mock('sonner', () => ({ toast: m.toast }));
import { useBBExclusivo, ateAmanhaUTC, BB_RETENTAR_MS, BB_DEMORA_MS, BB_SONECA_MS, BB_RECONSULTA_MS, BB_AVISO_ESGOTADO } from './useBBExclusivo';

const GRANTS = { reset_geral_2026_12: true };
const STAGES = [{ stage: 'rookie', imagePrompt: 'um corvo azul', imagePromptFallback: 'um corvo' }];
const adotar = vi.fn();
const escolheuGenerico = vi.fn();
const doPool = vi.fn(async () => '/assets/bb-fogo-01.png');
const rodar = async (over: Partial<Parameters<typeof useBBExclusivo>[0]> = {}) => {
  const args = { ativo: true, state: { grants: GRANTS, soulmonStages: STAGES }, marcador: { pago: false }, noCristalSemArte: true, podeAvisar: true, isPt: true, adotar, doPool, desistir: vi.fn(), escolheuGenerico, ...over };
  const h = renderHook(() => useBBExclusivo(args));
  await act(async () => { await vi.advanceTimersByTimeAsync(0); });
  return h;
};
const passar = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

beforeEach(() => {
  vi.useFakeTimers(); vi.clearAllMocks(); localStorage.clear();
  m.escolher.mockResolvedValue({ ok: true, dourado: true, entregue: false });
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
  it('paga com falha: espera, mostra o aviso, tenta com intervalo, sem genérico sozinho', async () => {
    m.gerar.mockRejectedValue(new Error('image republish failed'));
    const h = await rodar();
    expect(h.result.current.demorando).toBe(true);
    await passar(BB_RETENTAR_MS[0] - 1);
    expect(m.gerar).toHaveBeenCalledTimes(1);
    await passar(1);
    expect(m.gerar).toHaveBeenCalledTimes(2);
    expect(doPool).not.toHaveBeenCalled();
    expect(adotar).not.toHaveBeenCalled();
  });
  it('teto do dia no servidor: não martela e volta no dia seguinte', async () => {
    vi.setSystemTime(new Date('2026-12-02T12:00:00Z'));
    m.gerar.mockRejectedValue(new Error('sprite-bb-daily'));
    await rodar();
    await passar(ateAmanhaUTC() - 1000);
    expect(m.gerar).toHaveBeenCalledTimes(1);
    await passar(1000);
    expect(m.gerar).toHaveBeenCalledTimes(2);
  });
  it('aviso aos 180 s sem resposta; "esperar" cala por um tempo e a geração segue', async () => {
    m.gerar.mockReturnValue(new Promise(() => {}));
    const h = await rodar();
    await passar(BB_DEMORA_MS - 1);
    expect(h.result.current.demorando).toBe(false);
    await passar(1);
    expect(h.result.current.demorando).toBe(true);
    act(() => h.result.current.esperar());
    expect(h.result.current.demorando).toBe(false);
    await passar(BB_SONECA_MS - 1000);
    expect(h.result.current.demorando).toBe(false);
    await passar(1000);
    expect(h.result.current.demorando).toBe(true);
  });
  it('genérico: registra no servidor, grava no save e adota o do pool; o desenho em voo é ignorado', async () => {
    let soltar: (u: string) => void = () => {};
    m.gerar.mockReturnValue(new Promise<string>(r => { soltar = r; }));
    const h = await rodar();
    await passar(BB_DEMORA_MS);
    await act(async () => { h.result.current.pegarGenerico(); await vi.advanceTimersByTimeAsync(0); });
    expect(escolheuGenerico).toHaveBeenCalledWith(true);
    await act(async () => { soltar('https://x.test/exclusivo.png'); await vi.advanceTimersByTimeAsync(0); });
    expect(adotar.mock.calls).toEqual([['/assets/bb-fogo-01.png']]);
  });
  it('servidor ainda não libera: sem aviso; pergunta de novo', async () => {
    m.escolher.mockResolvedValueOnce({ ok: false, reason: 'bb-not-yet' });
    m.gerar.mockRejectedValue(new Error('ai-daily-budget-reached'));
    const h = await rodar();
    expect(h.result.current.demorando).toBe(false);
    await passar(BB_RECONSULTA_MS);
    expect(h.result.current.demorando).toBe(true);
    expect(escolheuGenerico).not.toHaveBeenCalled();
  });
  it('bebê já pronto (bb-delivered) durante o recuo até amanhã: busca agora, uma vez', async () => {
    m.escolher.mockResolvedValue({ ok: false, reason: 'bb-delivered' });
    m.gerar.mockRejectedValueOnce(new Error('ai-daily-budget-reached'));
    await rodar();
    await passar(0);
    expect(adotar).toHaveBeenCalledWith('https://x.test/api/sprite-image?k=1');
    expect(m.gerar).toHaveBeenCalledTimes(2);
  });
  it('bb-delivered e a busca segue recusada: não vira laço', async () => {
    m.escolher.mockResolvedValue({ ok: false, reason: 'bb-delivered' });
    m.gerar.mockRejectedValue(new Error('ai-daily-budget-reached'));
    await rodar();
    await passar(BB_RECONSULTA_MS * 3);
    expect(m.gerar).toHaveBeenCalledTimes(2);
  });
  it('arte entregue e perdida: oferece o genérico (sem Golden)', async () => {
    m.escolher.mockResolvedValue({ ok: true, dourado: false, entregue: true });
    m.gerar.mockRejectedValue(new Error('sprite-form-cap'));
    const h = await rodar();
    expect(h.result.current.demorando).toBe(true);
    expect(h.result.current.oferta).toEqual({ dourado: false, entregue: true });
  });
  it('genérico sem servidor: nada muda', async () => {
    m.escolher.mockResolvedValue({ ok: false, reason: 'network' });
    m.gerar.mockRejectedValue(new Error('x'));
    const h = await rodar();
    await act(async () => { h.result.current.pegarGenerico(); await vi.advanceTimersByTimeAsync(0); });
    expect(adotar).not.toHaveBeenCalled();
    expect(escolheuGenerico).not.toHaveBeenCalled();
  });
  it('save que já escolheu o genérico: nunca gera; no cristal usa o pool', async () => {
    await rodar({ state: { grants: GRANTS, soulmonStages: STAGES, bbGenerico: true } as never });
    expect(m.gerar).not.toHaveBeenCalled();
    expect(adotar).toHaveBeenCalledWith('/assets/bb-fogo-01.png');
    await rodar({ noCristalSemArte: false, state: { grants: GRANTS, soulmonStages: STAGES, bbGenerico: true } as never });
    expect(m.gerar).not.toHaveBeenCalled();
  });
  it('servidor diz que a conta já escolheu (outro aparelho): adota o genérico', async () => {
    m.gerar.mockRejectedValue(new Error('sprite-bb-generic'));
    await rodar();
    expect(escolheuGenerico).toHaveBeenCalled();
    expect(adotar).toHaveBeenCalledWith('/assets/bb-fogo-01.png');
  });
  it.each(['sprite-form-cap'])('falha durante a abertura (%s): o aviso espera o Toaster e sai uma vez', async erro => {
    m.gerar.mockRejectedValue(new Error(erro));
    const args = { ativo: true, state: { grants: GRANTS, soulmonStages: STAGES }, marcador: { pago: false }, noCristalSemArte: true, podeAvisar: false, isPt: true, adotar, doPool, desistir: vi.fn(), escolheuGenerico };
    const h = renderHook((p: typeof args) => useBBExclusivo(p), { initialProps: args });
    await passar(0);
    expect(m.toast).not.toHaveBeenCalled();
    h.rerender({ ...args, podeAvisar: true });
    h.rerender({ ...args, podeAvisar: false });
    h.rerender({ ...args, podeAvisar: true });
    expect(m.toast).toHaveBeenCalledTimes(1);
  });
  it('entrega já usada e arte perdida: para, com aviso de suporte', async () => {
    m.gerar.mockRejectedValue(new Error('sprite-form-cap'));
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
