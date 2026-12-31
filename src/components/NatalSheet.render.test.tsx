// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { render } from '../test/renderTx';
import { installDomGlobals } from '../test/renderEnv';
import { NatalSheet } from './NatalSheet';
import { EarlyAccessAvisoModal } from './EarlyAccessAvisoModal';
import { MissionsSheet } from './nav/MissionsSheet';
import { CROSSINGS_EMPTY } from '../types/travessias';
import { waitFor } from '@testing-library/react';
import { setTxLanguage } from '../utils/i18n';
import { aplicarNatal, natalPendentes, marcarNatalAvisados, NATAL_PREMIOS, ARCO_ID } from '../utils/natal';

installDomGlobals();
afterEach(() => { cleanup(); vi.useRealTimers(); });
const estado = { natalDias: ['2026-12-01', '2026-12-02'], natalPresentes: 12, natalPremios: ['furn-natal-caixa'] };
const missoes = (natal?: typeof estado) => render(<MissionsSheet open onClose={() => {}} language="pt-BR" crossings={CROSSINGS_EMPTY} onClaimStroll={() => {}} todayKey="2026-12-20" weekly={[]} onClaimWeekly={() => {}} missionProgress={{}} marks={{ daily: null, torneio: null, conquistas: null }} natal={natal} />);

describe('Natal', () => {
  it.each([['pt-BR', 'Ganho', 'Moldura Guirlanda'], ['en-US', 'Earned', 'Garland Frame']] as const)('tela %s: metas grátis e premium, progresso e ganho', (language, ganho, nome) => {
    setTxLanguage(language);
    render(<NatalSheet natal={estado} />);
    const v = (id: string) => document.querySelector(`[data-natal-meta="${id}"] [data-natal-estado]`)?.textContent;
    expect([v('natal-fundo'), v('furn-natal-caixa'), v('furn-natal-caixas')]).toEqual(['2/10', ganho, '12/25']);
    expect(document.body.textContent).toContain(nome);
    expect(document.querySelectorAll('[data-natal-meta]')).toHaveLength(8);
  });
  it.each([['2026-12-15T02:59:00Z', false], ['2026-12-15T03:00:00Z', true], ['2027-01-06T02:59:00Z', true], ['2027-01-06T03:00:00Z', false]])('aba Evento nas Missões em %s = %s', async (iso, tem) => {
    vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(iso));
    missoes(estado);
    await waitFor(() => expect(document.querySelector('[role="tablist"]')).not.toBeNull());
    expect(!!document.querySelector('[role="tab"][data-tab-key="event"]')).toBe(tem);
  });
  it('a aba Evento abre a tela Winterveil, à esquerda de Diárias; o Mapa não tem mais a porta', async () => {
    vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-12-20T12:00:00Z'));
    setTxLanguage('pt-BR');
    missoes(estado);
    await waitFor(() => expect(document.querySelector('[role="tablist"]')).not.toBeNull());
    const abas = [...document.querySelectorAll('[role="tab"]')].map(x => x.getAttribute('data-tab-key'));
    expect(abas).toEqual(['event', 'daily', 'weekly', 'achievements']);
    vi.useRealTimers();
    fireEvent.click(document.querySelector('[role="tab"][data-tab-key="event"]')!);
    expect(await screen.findByText('Pilha de presentes')).toBeTruthy();
    expect(document.querySelector('[data-natal-porta]')).toBeNull();
  });
  it('aviso da moldura de janeiro: mesma máquina, título de Além dos Portões', () => {
    render(<EarlyAccessAvisoModal language="pt-BR" premio={ARCO_ID} onClose={() => {}} onEquip={() => {}} />);
    expect(document.body.textContent).toContain('Além dos Portões');
    expect(document.body.textContent).toContain('Arco do Portão');
    expect(document.body.textContent).not.toContain('Winterveil');
    expect(document.querySelector('[data-ea-equip]')).not.toBeNull();
  });
  it.each(NATAL_PREMIOS.filter(id => id !== ARCO_ID))('aviso de %s: título Winterveil; equipar só fundos e moldura', id => {
    render(<EarlyAccessAvisoModal language="pt-BR" premio={id} onClose={() => {}} onEquip={() => {}} />);
    expect(document.body.textContent).toContain('Prêmio Winterveil');
    expect(!!document.querySelector('[data-ea-equip]')).toBe(['natal-fundo', 'natal-moldura', 'natal-fundo-neve'].includes(id));
  });
  it('resposta do servidor aplica posse e avisa uma vez', () => {
    const s = aplicarNatal({}, { dias: [], premios: ['natal-moldura'], presentes: 0 });
    expect(s).toMatchObject({ ownedFrames: ['natal-moldura'] });
    expect(natalPendentes(s)).toEqual(['natal-moldura']);
    expect(natalPendentes(marcarNatalAvisados(s, ['natal-moldura']))).toEqual([]);
    expect(aplicarNatal(s, { dias: [], premios: [], presentes: 0 })).toBe(s);
  });
});
