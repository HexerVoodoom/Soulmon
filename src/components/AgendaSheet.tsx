import { useMemo, useState, type CSSProperties } from 'react';
import { Chip, Field, ModalSheet, Segment, TimeField, AlertLine, sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';
import { LIFE_AREAS, LIFE_AREA_LABEL, type ActivityCategory } from '../types/categories';
import {
  AGENDA_MAX_ITEMS, AGENDA_MAX_NAME, agendaDoDia, AGENDA_MIN_BLOCK_PX, AGENDA_ROW_H, agendaLanes, newAgendaId, removeItem, skipOn, splitCrossMidnight, upsertItem, weekdayOfDay,
  type AgendaItem, type AgendaState,
} from '../utils/agendaSave';
import { formatHHMM, parseHHMM } from '../../functions/api/_mealRhythm.js';

/**
 * A GRADE DO DIA (06/12/2026, `docs/discovery/planejar-dia/`): faixas de 1 h; tocar numa faixa abre a criação já com ela preenchida.
 *
 * As atividades daqui são SEPARADAS de hábitos e tarefas: sem check, sem pontos, sem "feito". Sobreposição é livre (blocos lado a
 * lado). O plano de hoje é calculado das atividades (`agendaDoDia`) e aparece pronto. O hábito "Planejar o dia" é o único que
 * pontua: `onConfirm` é chamado em "Plano ok" e em qualquer ajuste (criar/editar/apagar); o pai o marca no máximo 1×/dia.
 * Sensível (como o Caderno): o nome da atividade nunca sai daqui para IA/telemetria. Apresentacional: quem grava é o pai.
 */
const ROW_H = AGENDA_ROW_H;
const LABEL_W = 52;
const WEEK = [
  { d: 0, pt: 'Dom', en: 'Sun' }, { d: 1, pt: 'Seg', en: 'Mon' }, { d: 2, pt: 'Ter', en: 'Tue' }, { d: 3, pt: 'Qua', en: 'Wed' },
  { d: 4, pt: 'Qui', en: 'Thu' }, { d: 5, pt: 'Sex', en: 'Fri' }, { d: 6, pt: 'Sáb', en: 'Sat' },
];
const HOURS = Array.from({ length: 24 }, (_, h) => h);

interface Draft { id: string; isNew: boolean; name: string; category: ActivityCategory; start: number; end: number; weekly: boolean; days: number[] }

export function AgendaSheet({ language, todayIso, agenda, onChange, onConfirm, onClose }: {
  language: Language;
  /** O dia do jogador (`YYYY-MM-DD`). */
  todayIso: string;
  agenda: AgendaState;
  onChange: (f: (a: AgendaState) => AgendaState) => void;
  /** "Plano ok" ou qualquer ajuste: o pai conta o hábito do dia (idempotente). */
  onConfirm: () => void;
  onClose: () => void;
}) {
  const isPt = language === 'pt-BR';
  const [draft, setDraft] = useState<Draft | null>(null);
  const [apagando, setApagando] = useState(false);
  const hoje = useMemo(() => agendaDoDia(agenda, todayIso), [agenda, todayIso]);
  const lanes = useMemo(() => agendaLanes(hoje), [hoje]);
  const dow = weekdayOfDay(todayIso);
  const cat = (c: ActivityCategory) => (isPt ? LIFE_AREA_LABEL[c].pt : LIFE_AREA_LABEL[c].en);
  const faixa = (a: number, b: number) => `${formatHHMM(a)}–${formatHHMM(b)}`;

  const novo = (h: number): Draft => ({ id: newAgendaId(Date.now(), agenda.items.length), isNew: true, name: '', category: 'proposito', start: h * 60, end: h === 23 ? 1439 : (h + 1) * 60, weekly: false, days: [dow] });
  const editar = (i: AgendaItem): Draft => ({ id: i.id, isNew: false, name: i.name, category: i.category, start: i.start, end: i.end, weekly: i.repeat !== 'once', days: i.repeat === 'once' ? [dow] : i.repeat });
  const recorrente = !!draft && !draft.isNew && agenda.items.find(i => i.id === draft.id)?.repeat !== 'once';
  const cruza = !!draft && draft.end > 0 && draft.end < draft.start;
  const cheia = !!draft && draft.isNew && agenda.items.length >= AGENDA_MAX_ITEMS - (cruza ? 1 : 0);
  const erro = draft && draft.end === draft.start ? tx('O fim precisa ser diferente do início.', 'The end must differ from the start.')
    : cheia ? tx('A agenda está cheia. Apague uma atividade para criar outra.', 'Your plan is full. Delete an activity to add another.') : null;
  const podeSalvar = !!draft && draft.name.trim().length > 0 && !erro && (!draft.weekly || draft.days.length > 0);

  const salvar = () => {
    if (!draft || !podeSalvar) return;
    const item: AgendaItem = { id: draft.id, name: draft.name.trim(), category: draft.category, start: draft.start, end: draft.end, repeat: draft.weekly ? draft.days : 'once', ...(draft.weekly ? {} : { day: todayIso }) };
    onChange(a => splitCrossMidnight(item).reduce(upsertItem, a));
    setDraft(null);
    onConfirm();
  };
  const apagar = (modo: 'hoje' | 'sempre') => {
    if (!draft) return;
    onChange(a => (modo === 'hoje' ? skipOn(a, draft.id, todayIso) : removeItem(a, draft.id)));
    setDraft(null); setApagando(false);
    onConfirm();
  };
  const fechaForm = () => { setDraft(null); setApagando(false); };

  const bloco: CSSProperties = {
    position: 'absolute', boxSizing: 'border-box', overflow: 'hidden', textAlign: 'left', padding: '2px 8px', cursor: 'pointer', zIndex: 1,
    borderRadius: 'var(--sm2-radius-sm, 8px)', border: '1px solid var(--sm2-primary-ink)', backgroundColor: 'var(--sm2-primary-soft)', color: 'var(--sm2-primary-ink)',
    fontFamily: 'var(--sm2-font-text)', fontSize: 'var(--sm2-text-sm)', lineHeight: 1.2, minHeight: 24,
  };

  return (
    <ModalSheet
      open
      title={draft ? (draft.isNew ? tx('Nova atividade', 'New activity') : tx('Editar atividade', 'Edit activity')) : tx('Planejar o dia', 'Plan the day')}
      onClose={draft ? fechaForm : onClose}
      language={language}
      maxWidth={480}
      footer={draft ? (
        <div style={{ display: 'grid', gap: 8, width: '100%' }}>
          <button type="button" data-agenda-salvar disabled={!podeSalvar} onClick={salvar} style={{ ...sm2Button('primary'), width: '100%' }}>{tx('Salvar', 'Save')}</button>
          {!draft.isNew && !apagando && <button type="button" data-agenda-apagar onClick={() => (recorrente ? setApagando(true) : apagar('sempre'))} style={{ ...sm2Button('quiet'), width: '100%' }}>{tx('Apagar', 'Delete')}</button>}
          {apagando && (
            <div role="group" aria-label={tx('Apagar atividade que se repete', 'Delete a repeating activity')} style={{ display: 'grid', gap: 8 }}>
              <button type="button" data-agenda-apagar-hoje onClick={() => apagar('hoje')} style={{ ...sm2Button('outline'), width: '100%' }}>{tx('Este dia', 'This day')}</button>
              <button type="button" data-agenda-apagar-sempre onClick={() => apagar('sempre')} style={{ ...sm2Button('danger'), width: '100%' }}>{tx('Sempre', 'Always')}</button>
            </div>
          )}
        </div>
      ) : (
        <button type="button" data-agenda-ok onClick={() => { onConfirm(); onClose(); }} style={{ ...sm2Button('primary'), width: '100%' }}>{tx('Plano ok', 'Plan ok')}</button>
      )}
    >
      {draft ? (
        <div data-agenda-form style={{ display: 'grid', gap: 12 }}>
          <label htmlFor="agenda-nome" style={{ ...sm2Text, fontWeight: 600 }}>{tx('O que fazer', 'What to do')}</label>
          <Field id="agenda-nome" value={draft.name} maxLength={AGENDA_MAX_NAME} autoComplete="off" autoFocus
            placeholder={tx('ex.: ir pra escola', 'e.g. go to school')} onChange={e => setDraft({ ...draft, name: e.target.value })} />
          <div role="group" aria-label={tx('Categoria', 'Category')} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {LIFE_AREAS.map(c => <Chip key={c} selected={draft.category === c} onToggle={() => setDraft({ ...draft, category: c })}>{cat(c)}</Chip>)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <TimeField value={formatHHMM(draft.start)} ariaLabel={tx('Início', 'Start')} onChange={v => { const m = parseHHMM(v); if (!Number.isNaN(m)) setDraft({ ...draft, start: m }); }} />
            <TimeField value={formatHHMM(draft.end)} ariaLabel={tx('Fim', 'End')} onChange={v => { const m = parseHHMM(v); if (!Number.isNaN(m)) setDraft({ ...draft, end: m }); }} />
          </div>
          {erro && <AlertLine>{erro}</AlertLine>}
          {cruza && !erro && <p data-agenda-cruza style={{ ...sm2Hint, margin: 0 }}>{tx('Passa da meia-noite: vamos dividir em duas atividades, até 23:59 e a partir de 00:00 no dia seguinte.', 'Crosses midnight: we will split it in two, up to 23:59 and from 00:00 the next day.')}</p>}
          <div role="radiogroup" aria-label={tx('Repetição', 'Repeat')} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <Segment selected={!draft.weekly} onSelect={() => setDraft({ ...draft, weekly: false })} label={tx('Uma vez', 'Once')} />
            <Segment selected={draft.weekly} onSelect={() => setDraft({ ...draft, weekly: true })} label={tx('Dias da semana', 'Weekdays')} />
          </div>
          {draft.weekly && (
            <div role="group" aria-label={tx('Dias da semana', 'Weekdays')} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {WEEK.map(w => (
                <Chip key={w.d} selected={draft.days.includes(w.d)}
                  onToggle={() => setDraft({ ...draft, days: draft.days.includes(w.d) ? draft.days.filter(x => x !== w.d) : [...draft.days, w.d].sort() })}>
                  {isPt ? w.pt : w.en}
                </Chip>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div data-agenda-grade>
          <p style={{ ...sm2Hint, margin: '0 0 8px' }}>{tx('Toque numa faixa para adicionar. Sem marcar feito: é só o seu dia.', 'Tap a slot to add. Nothing to check off: it is just your day.')}</p>
          <div style={{ position: 'relative' }}>
            {HOURS.map(h => (
              <button key={h} type="button" data-agenda-hora={h} onClick={() => setDraft(novo(h))}
                aria-label={`${tx('Adicionar atividade', 'Add activity')} ${formatHHMM(h * 60)}–${formatHHMM((h + 1) * 60)}`}
                style={{ display: 'flex', alignItems: 'flex-start', width: '100%', height: ROW_H, boxSizing: 'border-box', padding: '4px 0 0', background: 'none', border: 0, borderTop: '1px solid var(--sm2-line)', cursor: 'pointer', ...sm2Hint }}>
                <span style={{ width: LABEL_W, textAlign: 'left', fontVariantNumeric: 'tabular-nums' }}>{formatHHMM(h * 60)}</span>
              </button>
            ))}
            {hoje.map(i => {
              const l = lanes.get(i.id) ?? { lane: 0, lanes: 1 };
              return (
                <button key={i.id} type="button" data-agenda-bloco={i.id} onClick={() => setDraft(editar(i))}
                  aria-label={`${i.name}, ${faixa(i.start, i.end)}, ${cat(i.category)}`}
                  style={{
                    ...bloco, top: (i.start / 60) * ROW_H, height: Math.max(AGENDA_MIN_BLOCK_PX, ((i.end - i.start) / 60) * ROW_H - 2),
                    left: `calc(${LABEL_W}px + (100% - ${LABEL_W}px) * ${l.lane} / ${l.lanes})`, width: `calc((100% - ${LABEL_W}px) / ${l.lanes} - 2px)`,
                  }}>
                  <strong style={{ fontWeight: 600 }}>{i.name}</strong>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </ModalSheet>
  );
}
