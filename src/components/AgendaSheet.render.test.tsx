// @vitest-environment jsdom
/** Planejar o dia (06/12/2026): a grade do dia. Tocar na faixa pré-preenche a criação; sobreposição lado a lado; apagar recorrente; "Plano ok". */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useState } from 'react';
import { fireEvent, within, cleanup } from '@testing-library/react';
import { render as renderWithCss } from '../test/renderTx';
import { setTxLanguage } from '../utils/i18n';
import { AgendaSheet } from './AgendaSheet';
import { DailyRituals } from './DailyRituals';
import { agendaDoDia, normalizeAgenda, type AgendaState, type AgendaItem } from '../utils/agendaSave';
import { atividadesParaAutoCheck } from '../utils/tarefaLink';
import { escolherCategoria } from '../test/metasOnboarding';
import type { Activity } from '../contexts/GameStateContext';

const SEG = '2026-12-07'; // segunda
const item = (o: Partial<AgendaItem>): AgendaItem => ({ id: 'a1', name: 'Escola', category: 'aprendizado', start: 420, end: 540, repeat: [1], ...o });

function Harness({ inicial, onConfirm = () => {}, onState }: { inicial: AgendaState; onConfirm?: () => void; onState?: (a: AgendaState) => void }) {
  const [ag, setAg] = useState(inicial);
  return <AgendaSheet language="pt-BR" todayIso={SEG} agenda={ag} onConfirm={onConfirm} onClose={() => {}}
    onChange={f => setAg(prev => { const n = f(prev); onState?.(n); return n; })} />;
}
const body = () => within(document.body);
beforeEach(() => setTxLanguage('pt-BR'));
afterEach(cleanup);

describe('grade do dia', () => {
  it('agenda cheia (100): nova atividade não salva e avisa, em vez de sumir calada', () => {
    const cheia = { items: Array.from({ length: 100 }, (_, n) => item({ id: `x${n}`, repeat: [3] })), skips: [], done: [] };
    const onConfirm = vi.fn();
    renderWithCss(<Harness inicial={cheia} onConfirm={onConfirm} />);
    fireEvent.click(document.querySelector('[data-agenda-hora="7"]')!);
    fireEvent.change(body().getByLabelText('Título'), { target: { value: 'Mais uma' } });
    expect((document.querySelector('[data-agenda-salvar]') as HTMLButtonElement).disabled).toBe(true);
    expect(body().getByText(/A agenda está cheia/)).toBeTruthy();
    expect(onConfirm).not.toHaveBeenCalled();
  });
  it('tocar na faixa 7h–8h abre a criação com a faixa preenchida e editável; salvar cria só-hoje e NÃO marca o hábito (PD-9: o check automático sem desfazer travava e deixava feito)', () => {
    const onConfirm = vi.fn();
    let ultimo: AgendaState = { items: [], skips: [], done: [] };
    renderWithCss(<Harness inicial={{ items: [], skips: [], done: [] }} onConfirm={onConfirm} onState={a => { ultimo = a; }} />);
    fireEvent.click(document.querySelector('[data-agenda-hora="7"]')!);
    expect((body().getByLabelText('Início') as HTMLInputElement).value).toBe('07:00');
    expect((body().getByLabelText('Fim') as HTMLInputElement).value).toBe('08:00');
    fireEvent.change(body().getByLabelText('Título'), { target: { value: 'Ir pra escola' } });
    fireEvent.change(body().getByLabelText('Fim'), { target: { value: '09:30' } });
    if (/Escolha uma categoria|Choose a category/.test(document.querySelector('[data-cat-select]')?.textContent ?? '')) escolherCategoria(); // D-119
    fireEvent.click(document.querySelector('[data-agenda-salvar]')!);
    expect(ultimo.items).toHaveLength(1);
    expect(ultimo.items[0]).toMatchObject({ name: 'Ir pra escola', start: 420, end: 570, repeat: 'once', day: SEG });
    expect(onConfirm).not.toHaveBeenCalled();
    expect(document.querySelector('[data-agenda-bloco]')).not.toBeNull();
  });

  it('Salvar desativado diz o motivo', () => {
    renderWithCss(<Harness inicial={{ items: [], skips: [], done: [] }} />);
    fireEvent.click(document.querySelector('[data-agenda-hora="9"]')!);
    expect(document.querySelector('[data-agenda-motivo]')!.textContent).toBe('Escreva um título para salvar.');
    fireEvent.change(body().getByLabelText('Título'), { target: { value: 'X' } });
    fireEvent.change(body().getByLabelText('Data'), { target: { value: '2026-12-01' } });
    expect(document.querySelector('[data-agenda-motivo]')!.textContent).toBe('Escolha hoje ou uma data futura.');
  });

  it('fim igual ao início bloqueia o salvar (com aviso), sem travar o resto', () => {
    renderWithCss(<Harness inicial={{ items: [], skips: [], done: [] }} />);
    fireEvent.click(document.querySelector('[data-agenda-hora="9"]')!);
    fireEvent.change(body().getByLabelText('Título'), { target: { value: 'X' } });
    fireEvent.change(body().getByLabelText('Fim'), { target: { value: '09:00' } });
    expect((document.querySelector('[data-agenda-salvar]') as HTMLButtonElement).disabled).toBe(true);
    expect(body().getAllByRole('alert').some(a => /diferente do início/.test(a.textContent ?? ''))).toBe(true);
  });

  it('fim antes do início cruza a meia-noite: nota na tela e salva em 2 atividades', () => {
    let ultimo: AgendaState = { items: [], skips: [], done: [] };
    renderWithCss(<Harness inicial={{ items: [], skips: [], done: [] }} onState={a => { ultimo = a; }} />);
    fireEvent.click(document.querySelector('[data-agenda-hora="23"]')!);
    fireEvent.change(body().getByLabelText('Título'), { target: { value: 'Sono' } });
    fireEvent.change(body().getByLabelText('Fim'), { target: { value: '07:00' } });
    expect(document.querySelector('[data-agenda-cruza]')).not.toBeNull();
    if (/Escolha uma categoria|Choose a category/.test(document.querySelector('[data-cat-select]')?.textContent ?? '')) escolherCategoria(); // D-119
    fireEvent.click(document.querySelector('[data-agenda-salvar]')!);
    expect(ultimo.items.map(i => [i.start, i.end]).sort()).toEqual([[0, 420], [1380, 1439]]);
  });

  it('blocos no mesmo horário aparecem lado a lado, sem bloqueio', () => {
    const ag = normalizeAgenda({ items: [item({ id: 'x', name: 'Aula' }), item({ id: 'y', name: 'Estágio', start: 480, end: 600 })] });
    renderWithCss(<Harness inicial={ag} />);
    const [a, b] = ['x', 'y'].map(id => document.querySelector(`[data-agenda-bloco="${id}"]`) as HTMLElement);
    expect(a.style.width).toBe(b.style.width);
    expect(a.style.width).toContain('0.5'); // metade da largura cada
    expect(a.style.left).not.toBe(b.style.left);
  });

  it('apagar recorrente: "Este dia" pula a ocorrência; "Sempre" apaga', () => {
    let ultimo: AgendaState = { items: [], skips: [], done: [] };
    const ag = normalizeAgenda({ items: [item({})] });
    const { unmount } = renderWithCss(<Harness inicial={ag} onState={a => { ultimo = a; }} />);
    fireEvent.click(document.querySelector('[data-agenda-editar="a1"]')!);
    fireEvent.click(document.querySelector('[data-agenda-apagar]')!);
    fireEvent.click(document.querySelector('[data-agenda-apagar-hoje]')!);
    expect(ultimo.items).toHaveLength(1);
    expect(agendaDoDia(ultimo, SEG)).toEqual([]);
    expect(agendaDoDia(ultimo, '2026-12-14')).toHaveLength(1);
    unmount();
    const onConfirm = vi.fn();
    renderWithCss(<Harness inicial={ag} onConfirm={onConfirm} onState={a => { ultimo = a; }} />);
    fireEvent.click(document.querySelector('[data-agenda-editar="a1"]')!);
    fireEvent.click(document.querySelector('[data-agenda-apagar]')!);
    fireEvent.click(document.querySelector('[data-agenda-apagar-sempre]')!);
    expect(ultimo.items).toEqual([]);
    expect(onConfirm).not.toHaveBeenCalled(); // PD-9: apagar também não marca o hábito
  });

  it('"Plano ok" confirma sem exigir nada', () => {
    const onConfirm = vi.fn();
    renderWithCss(<Harness inicial={normalizeAgenda({ items: [item({})] })} onConfirm={onConfirm} />);
    fireEvent.click(document.querySelector('[data-agenda-ok]')!);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('o check marca e desmarca só hoje (agenda.done), não abre a edição e não confirma o hábito', () => {
    let ultimo: AgendaState = { items: [], skips: [], done: [] };
    const onConfirm = vi.fn();
    renderWithCss(<Harness inicial={normalizeAgenda({ items: [item({})] })} onConfirm={onConfirm} onState={a => { ultimo = a; }} />);
    const check = () => document.querySelector('[data-agenda-check="a1"] input') as HTMLInputElement;
    fireEvent.click(check());
    expect(ultimo.done).toEqual([{ id: 'a1', day: SEG }]);
    expect(check().checked).toBe(true);
    expect(document.querySelector('[data-agenda-form]')).toBeNull();
    fireEvent.click(check());
    expect(ultimo.done).toEqual([]);
    expect(check().checked).toBe(false);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('pop-up abre por cima da folha; fechar o pop-up mantém a folha aberta (PD-6)', () => {
    renderWithCss(<Harness inicial={{ items: [], skips: [], done: [] }} />);
    fireEvent.click(document.querySelector('[data-agenda-hora="10"]')!);
    expect(body().getAllByRole('dialog', { hidden: true })).toHaveLength(2); // a folha fica inerte por baixo do pop-up
    expect(body().getByRole('dialog', { name: 'Novo compromisso' })).toBeTruthy();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(document.querySelector('[data-agenda-form]')).toBeNull();
    expect(document.querySelector('[data-agenda-grade]')).not.toBeNull();
  });

  it('caderno v2: capa própria com espiral, (i) e um tema só (não lê o tema do jogador)', () => {
    document.documentElement.dataset.theme = 'dark';
    renderWithCss(<Harness inicial={{ items: [], skips: [], done: [] }} />);
    const folha = body().getByRole('dialog', { name: 'Planejar o dia' });
    expect(folha.className).toContain('sm2-capa');
    expect(folha.querySelector('[data-caderno-espiral]')).not.toBeNull();
    expect(folha.querySelector('.sm2-capa-info button')).not.toBeNull();
    expect(folha.querySelector('[data-theme]')).toBeNull();
    fireEvent.click(document.querySelector('[data-agenda-hora="10"]')!);
    expect(body().getByRole('dialog', { name: 'Novo compromisso' }).querySelector('[data-caderno-espiral]')).not.toBeNull();
    delete document.documentElement.dataset.theme;
  });

  it('arrastar mais de 8px na hora rola e não abre (PD-5)', () => {
    renderWithCss(<Harness inicial={{ items: [], skips: [], done: [] }} />);
    const h = document.querySelector('[data-agenda-hora="10"]')!;
    fireEvent.pointerDown(h, { clientX: 10, clientY: 10 });
    fireEvent.pointerMove(h, { clientX: 10, clientY: 40 });
    fireEvent.click(h);
    expect(document.querySelector('[data-agenda-form]')).toBeNull();
    fireEvent.pointerDown(h, { clientX: 10, clientY: 10 });
    fireEvent.click(h);
    expect(document.querySelector('[data-agenda-form]')).not.toBeNull();
  });

  it('data diferente de hoje salva para aquele dia e fica fora da grade de hoje', () => {
    let ultimo: AgendaState = { items: [], skips: [], done: [] };
    renderWithCss(<Harness inicial={{ items: [], skips: [], done: [] }} onState={a => { ultimo = a; }} />);
    fireEvent.click(document.querySelector('[data-agenda-hora="10"]')!);
    fireEvent.change(body().getByLabelText('Título'), { target: { value: 'Dentista' } });
    fireEvent.change(body().getByLabelText('Data'), { target: { value: '2026-12-09' } });
    if (/Escolha uma categoria|Choose a category/.test(document.querySelector('[data-cat-select]')?.textContent ?? '')) escolherCategoria(); // D-119
    fireEvent.click(document.querySelector('[data-agenda-salvar]')!);
    expect(ultimo.items[0]).toMatchObject({ name: 'Dentista', repeat: 'once', day: '2026-12-09' });
    expect(agendaDoDia(ultimo, SEG)).toEqual([]);
    expect(document.querySelector('[data-agenda-bloco]')).toBeNull();
  });

  it('editar um recorrente avisa "Muda em" com os dias e salva para todos', () => {
    let ultimo: AgendaState = { items: [], skips: [], done: [] };
    renderWithCss(<Harness inicial={normalizeAgenda({ items: [item({ repeat: [1, 3, 5] })] })} onState={a => { ultimo = a; }} />);
    fireEvent.click(document.querySelector('[data-agenda-editar="a1"]')!);
    expect(document.querySelector('[data-agenda-muda]')!.textContent).toContain('Muda em seg, qua e sex.');
    fireEvent.change(body().getByLabelText('Título'), { target: { value: 'Academia' } });
    if (/Escolha uma categoria|Choose a category/.test(document.querySelector('[data-cat-select]')?.textContent ?? '')) escolherCategoria(); // D-119
    fireEvent.click(document.querySelector('[data-agenda-salvar]')!);
    expect(ultimo.items).toEqual([expect.objectContaining({ id: 'a1', name: 'Academia', repeat: [1, 3, 5] })]);
  });
});

describe('o hábito "Planejar o dia" abre a grade e é o único que pontua', () => {
  const hab = { id: 'p', name: 'Planejar o dia', category: 'proposito', emoji: 'x', steps: [], weekDays: [0, 1, 2, 3, 4, 5, 6], schedule: { kind: 'weekdays', days: [0, 1, 2, 3, 4, 5, 6] }, catalogId: 'proposito-planejar-dia' } as unknown as Activity;
  it('a seta da linha chama onOpenAgenda (não o Caderno) sem marcar a linha', () => {
    const abrir = vi.fn(); const ir = vi.fn(); const marcar = vi.fn();
    const { container } = renderWithCss(
      <DailyRituals tasks={[]} activities={[hab]} completedTasks={[]} language="pt-BR" now={new Date('2026-12-07T12:00:00')} expanded={{}} onExpand={() => {}}
        onToggleTask={() => {}} onEditTask={() => {}} onPostponeNudge={() => {}} onEditActivity={() => {}} onToggleActivity={marcar} onUpdateStep={() => {}}
        onRestoreTask={() => {}} onCreate={() => {}} ctaLabel="Add" emptyMessage="vazio" variant="home" onGoToBuilding={ir} onOpenAgenda={abrir} />,
    );
    const btn = container.querySelector('button[data-ritual-action]') as HTMLButtonElement;
    expect(btn.getAttribute('aria-label')).toBe('Abrir o plano do dia');
    fireEvent.click(btn);
    expect(abrir).toHaveBeenCalledTimes(1);
    expect(ir).not.toHaveBeenCalled();
    expect(marcar).not.toHaveBeenCalled();
  });
  it('o gatilho `agenda` marca só o hábito adotado, 1×/dia (chave de hoje já registrada = nada)', () => {
    const now = new Date('2026-12-07T12:00:00');
    const base = { activities: [hab as never], now };
    expect(atividadesParaAutoCheck('agenda', base)).toEqual(['p']);
    expect(atividadesParaAutoCheck('agenda', { ...base, tarefaAuto: ['2026-12-07|p'] })).toEqual([]);
    expect(atividadesParaAutoCheck('caderno', base)).toEqual([]);
  });
});
