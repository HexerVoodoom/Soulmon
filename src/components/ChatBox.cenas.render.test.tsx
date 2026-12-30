// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

const { aiFetch } = vi.hoisted(() => ({ aiFetch: vi.fn() }));
vi.mock('../utils/aiClient', () => ({ aiFetch }));

import { ChatBox } from './ChatBox';
import { installDomGlobals } from '../test/renderEnv';
import { setExtraLookup, setTxLanguage } from '../utils/i18n';
import es from '../locales/es-419.json';
import { setPetVoiceArchetype } from '../utils/petVoice';
import { CHAT_VOICE_LINES } from '../utils/chatVoiceLines';
import { SCENE_LINES } from '../utils/chatScenes';
import { dayKeyOf } from '../utils/habitRhythm';
import type { ChatLookRef } from '../utils/chatLook';

const falas = vi.fn();
const HABITO = 'Tocar violão';
const dia = (n: number) => { const d = new Date(); return dayKeyOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() - n)); };
/** Um hábito diário que passou os 3 últimos dias em branco. */
const estadoQuieto = () => ({
  activities: [{ id: 'h', name: HABITO, category: 'mente', days: [0, 1, 2, 3, 4, 5, 6], createdAt: new Date(Date.now() - 30 * 864e5).toISOString() }],
  tasks: [], completedTasks: [], habitRhythms: { h: { done: [], shielded: [], missed: [dia(1), dia(2), dia(3)] } },
});
const montar = (state: unknown, useAI = false, language: 'pt-BR' | 'en-US' = 'pt-BR') => {
  const appLook = { current: { state } } as unknown as ChatLookRef;
  return render(<ChatBox petName="Lumo" mood="happy" evolutionStage="rookie" useAI={useAI} onSendMessage={falas} appLook={appLook} language={language} />);
};
async function mandar(texto: string) {
  const campo = screen.getByRole('textbox');
  await act(async () => { fireEvent.focus(campo); });
  await act(async () => { fireEvent.change(campo, { target: { value: texto } }); });
  await act(async () => { fireEvent.keyDown(campo, { key: 'Enter' }); });
  await act(async () => { await vi.advanceTimersByTimeAsync(2000); });
  return falas.mock.calls.at(-1)?.[0] as string;
}
const dificil = () => SCENE_LINES.dia_dificil.direto.map(l => l[0]);

beforeEach(() => {
  installDomGlobals(); localStorage.clear(); aiFetch.mockReset(); falas.mockReset();
  setTxLanguage('pt-BR'); setPetVoiceArchetype('direto');
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
});
afterEach(() => { cleanup(); setExtraLookup(null); delete document.documentElement.dataset.locale; vi.useRealTimers(); setPetVoiceArchetype('neutro'); setTxLanguage('en-US'); });

describe('chat: cenas e voz do arquétipo', () => {
  it('sem IA, a resposta local sai na voz do Soulmon', async () => {
    montar({ activities: [], tasks: [] });
    expect(CHAT_VOICE_LINES.direto.compliment.pt).toContain(await mandar('que fofo'));
    expect(CHAT_VOICE_LINES.direto.sad.pt).toContain(await mandar('hoje foi horrível'));
    expect(CHAT_VOICE_LINES.direto.defaultLong.pt).toContain(await mandar('a chuva estragou meu piquenique inteiro'));
  });

  it('"onde tenho dificuldade?" cita o hábito na tela; à IA vai só o id da cena, e ao histórico, sem o nome', async () => {
    montar(estadoQuieto(), true);
    const responde = (corpo: unknown) => aiFetch.mockResolvedValueOnce(new Response(JSON.stringify(corpo), { status: 200 }));
    responde({ response: 'Bora de { hábito } mini?', scene: true });
    expect(await mandar('onde tenho dificuldade?')).toBe(`Bora de ${HABITO} mini?`);
    expect(aiFetch.mock.calls[0][1].scene).toEqual({ ids: ['habito_quieto'] });
    expect(JSON.stringify(aiFetch.mock.calls[0][1])).not.toContain(HABITO);
    aiFetch.mockClear();
    aiFetch.mockResolvedValue(new Response(JSON.stringify({ response: 'oi' }), { status: 200 }));
    await mandar('me explica o que é constância');
    const corpo = JSON.stringify(aiFetch.mock.calls[0][1]);
    expect(corpo).toContain('esse hábito');
    expect(corpo).not.toContain(HABITO);
    expect(corpo).not.toContain('%s');
    expect(JSON.stringify({ ...localStorage })).not.toContain(HABITO);
  });

  it('IA sem marcador, com marcador repetido, no limite, com erro ou fora do ar: vale a fala pronta', async () => {
    montar(estadoQuieto(), true);
    const prontas = SCENE_LINES.habito_quieto.direto.map(l => l[0].replace('%s', HABITO));
    for (const r of [{ response: 'Bora?', scene: true }, { response: '{habit} e {habit}', scene: true }, { response: 'Bora de {habit}?', limited: true }, 500, null]) {
      if (r === null) aiFetch.mockRejectedValueOnce(new TypeError('rede'));
      else aiFetch.mockResolvedValueOnce(new Response(JSON.stringify(r), { status: r === 500 ? 500 : 200 }));
      expect(prontas).toContain(await mandar('onde tenho dificuldade?'));
    }
  });

  it('dia difícil não sai do aparelho, mesmo com IA', async () => {
    montar({ activities: [], tasks: [], diaAtipico: [{ day: new Date().toLocaleDateString('sv'), sim: true, esc: 0, pts: 1 }] }, true);
    expect(dificil()).toContain(await mandar('como estou indo?'));
    expect(aiFetch).not.toHaveBeenCalled();
  });

  it('num "oi" fala do hábito quieto uma vez só no dia', async () => {
    montar(estadoQuieto());
    expect(await mandar('oi')).toContain(HABITO);
    expect(await mandar('oi')).not.toContain(HABITO);
  });

  it('contou que o dia foi ruim: nem o "oi" nem a pergunta propõem nada', async () => {
    montar(estadoQuieto());
    await mandar('hoje foi péssimo');
    expect(dificil()).toContain(await mandar('oi'));
    const r = await mandar('como estou indo?');
    expect(r).not.toContain(HABITO);
    expect(dificil()).toContain(r);
  });

  it('com IA, um "oi" com assunto junto segue para a conversa', async () => {
    montar(estadoQuieto(), true);
    aiFetch.mockResolvedValue(new Response(JSON.stringify({ response: 'claro' }), { status: 200 }));
    expect(await mandar('oi, me explica a loja da Panora')).toBe('claro');
  });

  it('chama pelo nick na tela; à IA vai só o marcador, nunca o nome', async () => {
    localStorage.setItem('soulmon-user-name', 'Corvo Azul');
    const r = vi.spyOn(Math, 'random').mockReturnValue(0);
    montar({ activities: [], tasks: [] }, true);
    aiFetch.mockImplementation(async () => new Response(JSON.stringify({ response: 'Boa, {nick}!' }), { status: 200 }));
    expect(await mandar('me conta uma história')).toBe('Boa, Corvo Azul!');
    await mandar('e depois disso?');
    const corpo = aiFetch.mock.calls[1][1];
    expect(corpo.nick).toBe(true);
    expect(JSON.stringify(corpo)).toContain('Boa, {nick}!');
    expect(JSON.stringify(corpo)).not.toContain('Corvo');
    aiFetch.mockImplementation(async () => new Response('{}', { status: 503 }));
    expect(await mandar('hoje foi horrível')).toMatch(/^Corvo Azul, /);
    r.mockRestore();
  });

  it('em inglês: voz, cena e acolhimento saem em inglês', async () => {
    setTxLanguage('en-US');
    montar(estadoQuieto(), false, 'en-US');
    expect(CHAT_VOICE_LINES.direto.compliment.en).toContain(await mandar('so cute'));
    const r = await mandar('where do I struggle?');
    expect(SCENE_LINES.habito_quieto.direto.map(l => l[1].replace('%s', HABITO))).toContain(r);
    expect(CHAT_VOICE_LINES.direto.sad.en).toContain(await mandar('today was awful'));
    expect(SCENE_LINES.dia_dificil.direto.map(l => l[1])).toContain(await mandar('how am I doing?'));
  });

  it('com idioma extra, a IA recebe só o código do idioma; se falhar, cena e fala local saem no idioma', async () => {
    const dict = es as Record<string, string>;
    const emEs = (en: readonly string[]) => en.map(l => dict[`${l}##chat`]);
    document.documentElement.dataset.locale = 'es-419'; setExtraLookup(k => dict[k]);
    montar(estadoQuieto(), true, 'en-US');
    expect(emEs(SCENE_LINES.habito_quieto.direto.map(l => l[1])).map(l => l.replace('%s', HABITO))).toContain(await mandar('¿dónde tengo más dificultad?'));
    expect(aiFetch.mock.calls[0][1]).toMatchObject({ locale: 'es-419', scene: { ids: ['habito_quieto'] } });
    expect(JSON.stringify(aiFetch.mock.calls)).not.toContain(HABITO);
    cleanup(); localStorage.clear();
    aiFetch.mockResolvedValue(new Response(JSON.stringify({ scene: true, response: '¿Hacemos {habit} hoy?' }), { status: 200 }));
    montar(estadoQuieto(), true, 'en-US');
    expect(await mandar('¿dónde tengo más dificultad?')).toBe(`¿Hacemos ${HABITO} hoy?`);
    cleanup();
    montar({ activities: [], tasks: [] }, false, 'en-US');
    expect(emEs(CHAT_VOICE_LINES.direto.sad.en)).toContain(await mandar('hoy fue un día horrible'));
  });

  it('a IA falhou: notícia ruim ainda é acolhida; o resto diz que perdeu o fio', async () => {
    montar({ activities: [], tasks: [] }, true);
    aiFetch.mockImplementation(async () => new Response('{}', { status: 503 }));
    expect(CHAT_VOICE_LINES.direto.sad.pt).toContain(await mandar('fui demitido hoje'));
    expect(await mandar('me conta uma história')).toMatch(/perdi o fio/i);
  });
});
