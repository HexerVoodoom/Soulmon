import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { toast } from 'sonner';
import { CheckRow, Field, TimeField, AlertLine, sm2Button, sm2Hint, sm2Label } from './form/FormKit';
import { CategoryChips, QuandoDias } from './CreateModal';
import { Icon } from './ui/Icon';
import { ModalInfo } from './ui/InfoTip';
import { useDialogA11y } from '../hooks/useDialogA11y';
import CAPA from '../assets/soulmon/ui/agenda/caderno-capa.webp';
import ESPIRAL from '../assets/soulmon/ui/agenda/caderno-espiral.webp';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';
import { localeAtivo } from '../utils/formato';
import { weekdayShort } from '../utils/weekdays';
import { LIFE_AREA_LABEL, type ActivityCategory } from '../types/categories';
import {
  AGENDA_MAX_ITEMS, AGENDA_MAX_NAME, agendaDoDia, AGENDA_MIN_BLOCK_PX, AGENDA_ROW_H, agendaLanes, isDone, newAgendaId, removeItem, skipOn, splitCrossMidnight,
  toggleDone, upsertItem, type AgendaItem, type AgendaState,
} from '../utils/agendaSave';
import { formatHHMM, parseHHMM } from '../../functions/api/_mealRhythm.js';

/**
 * A GRADE DO DIA (06/12/2026; visual do hi-fi de 08/12, `E:/Soulmon-assets/prints-qa/planejar-dia/hifi/NOTA.md`).
 *
 * Abre rolada na hora atual; as horas que passaram ficam acima, apagadas de leve, e continuam marcáveis. Tocar numa hora abre o pop-up
 * "Novo compromisso" POR CIMA da folha (fechar o pop-up devolve à folha). O check do compromisso vale por dia (`agenda.done`) e não dá
 * recompensa; só "Plano ok" conta o hábito (PD-9). Sensível (como o Caderno): o nome nunca sai daqui para IA/telemetria. Quem grava é o pai.
 */
const ROW_H = AGENDA_ROW_H;
const GUTTER = 56; // margem de cobre do caderno
const COL = 60; // início da coluna dos blocos
const HOURS = Array.from({ length: 24 }, (_, h) => h);
const DRAG_PX = 8; // arrastar mais que isso rola e não abre a hora
// Caderno v2 (DONO, 08/12; E:/Soulmon-assets/planejar-dia-caderno/v2/CONCEITO.md): tema único claro, não segue o tema do jogador.
const BLOCO_BG = 'color-mix(in srgb, var(--sm2-primary-ink) 16%, var(--cad-papel))';
const PASSADO_BG = 'color-mix(in srgb, var(--cad-pauta) 35%, var(--cad-papel))';

/** A capa de couro (9-slice da arte) com X | título | (i) no topo, a folha com espiral no meio e o botão no rodapé. Substitui o ModalSheet aqui. */
function Capa({ title, onClose, language, info, footer, children, pop, zIndex, dismissOnBackdrop = true }: {
  title: string; onClose: () => void; language: Language; info?: { label: string; content: ReactNode }; footer: ReactNode; children: ReactNode;
  pop?: boolean; zIndex: number; dismissOnBackdrop?: boolean;
}) {
  const ref = useDialogA11y<HTMLDivElement>(true, onClose);
  const comecouNoVeu = useRef(false);
  return (
    <div data-modal-backdrop className="sm2-sheet-fade sm2-capa-veu" data-pop={pop ? '' : undefined} style={{ zIndex }}
      onPointerDown={e => { comecouNoVeu.current = e.target === e.currentTarget; }}
      onClick={e => { if (dismissOnBackdrop && comecouNoVeu.current && e.target === e.currentTarget) onClose(); comecouNoVeu.current = false; }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className="sm2-capa" style={{ borderImageSource: `url(${CAPA})` }}>
        <div className="sm2-capa-topo">
          <button type="button" className="sm2-capa-bt" onClick={onClose} aria-label={tx('Fechar', 'Close')}><Icon name="close" size={24} tone="inherit" /></button>
          <h2 className="sm2-capa-titulo">{title}</h2>
          {info ? <span className="sm2-capa-info"><ModalInfo language={language} label={info.label}>{info.content}</ModalInfo></span> : <span style={{ width: 44, flex: 'none' }} />}
        </div>
        <div className="sm2-capa-folha sm2-caderno">
          <div aria-hidden data-caderno-espiral className="sm2-capa-espiral" style={{ backgroundImage: `url(${ESPIRAL})` }} />
          <div aria-hidden className="sm2-capa-furos" />
          {children}
        </div>
        <div className="sm2-capa-pe">{footer}</div>
      </div>
    </div>
  );
}

interface Draft { id: string; isNew: boolean; name: string; category?: ActivityCategory; start: number; end: number; once: boolean; days: number[]; day: string }

export function AgendaSheet({ language, todayIso, agenda, onChange, onConfirm, onClose, onOpenLista }: {
  language: Language;
  /** O dia do jogador (`YYYY-MM-DD`). */
  todayIso: string;
  agenda: AgendaState;
  onChange: (f: (a: AgendaState) => AgendaState) => void;
  /** "Plano ok": o pai conta o hábito do dia (idempotente). */
  onConfirm: () => void;
  onClose: () => void;
  /** D-134: atalho para a Lista (a aba List do widget); sem ele o botão não aparece. */
  onOpenLista?: () => void;
}) {
  const isPt = language === 'pt-BR';
  const [draft, setDraft] = useState<Draft | null>(null);
  const [apagando, setApagando] = useState(false);
  const [tocouTitulo, setTocouTitulo] = useState(false);
  const gradeRef = useRef<HTMLDivElement>(null);
  const toque = useRef<{ x: number; y: number; moveu: boolean } | null>(null);
  const catApi = useRef({ open: false, close: () => {} });
  const agora = new Date();
  const nowMin = agora.getHours() * 60 + agora.getMinutes(); // shortcut: relógio do aparelho, não `playerDayTz`; trocar se os dois divergirem na prática
  const horaAtual = Math.floor(nowMin / 60);
  const hoje = useMemo(() => agendaDoDia(agenda, todayIso), [agenda, todayIso]);
  const lanes = useMemo(() => agendaLanes(hoje), [hoje]);
  const locale = localeAtivo(isPt);
  const cat = (c: ActivityCategory) => (isPt ? LIFE_AREA_LABEL[c].pt : LIFE_AREA_LABEL[c].en);
  const faixa = (a: number, b: number) => `${formatHHMM(a)}–${formatHHMM(b)}`;
  const listaDias = (d: readonly number[]) => new Intl.ListFormat(locale, { type: 'conjunction' }).format(d.map(x => weekdayShort(x, language).toLowerCase()));
  const diaMes = (iso: string) => new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit' }).format(new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)));


  // PD-3: abre com a hora atual no topo; o que passou fica acima, apagado.
  useEffect(() => { gradeRef.current?.querySelector(`[data-agenda-hora="${horaAtual}"]`)?.scrollIntoView?.({ block: 'start' }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const novo = (h: number): Draft => ({ id: newAgendaId(Date.now(), agenda.items.length), isNew: true, name: '', start: h * 60, end: h === 23 ? 1439 : (h + 1) * 60, once: true, days: [], day: todayIso });
  const editar = (i: AgendaItem): Draft => ({ id: i.id, isNew: false, name: i.name, category: i.category, start: i.start, end: i.end, once: i.repeat === 'once', days: i.repeat === 'once' ? [] : i.repeat, day: i.day ?? todayIso });
  const abrir = (d: Draft) => { setDraft(d); setTocouTitulo(false); setApagando(false); };
  const original = draft && !draft.isNew ? agenda.items.find(i => i.id === draft.id) : undefined;
  const diasOriginais = original && original.repeat !== 'once' ? original.repeat : null;
  const cruza = !!draft && draft.end > 0 && draft.end < draft.start;
  const cheia = !!draft && draft.isNew && agenda.items.length >= AGENDA_MAX_ITEMS - (cruza ? 1 : 0);
  const semTitulo = !!draft && draft.name.trim().length === 0;
  const fimIgual = !!draft && draft.end === draft.start;
  const semDias = !!draft && !draft.once && draft.days.length === 0;
  const semData = !!draft && draft.once && !(draft.day >= todayIso);
  const semCategoria = !!draft && draft.isNew && !draft.category; // D-119
  const podeSalvar = !!draft && !semCategoria && !semTitulo && !fimIgual && !cheia && !semDias && !semData;
  const motivo = cheia ? tx('Agenda cheia.', 'Plan full.') : semTitulo ? tx('Escreva um título para salvar.', 'Write a title to save.')
    : fimIgual ? tx('Ajuste o horário para salvar.', 'Adjust the time to save.') : semDias ? tx('Escolha pelo menos um dia.', 'Pick at least one day.')
    : semData ? tx('Escolha hoje ou uma data futura.', 'Pick today or a future date.')
    : semCategoria ? tx('Escolha uma categoria para salvar.', 'Pick a category to save.') : null;

  const salvar = () => {
    if (!draft || !podeSalvar) return;
    const item: AgendaItem = { id: draft.id, name: draft.name.trim(), category: draft.category as ActivityCategory, start: draft.start, end: draft.end, repeat: draft.once ? 'once' : draft.days, ...(draft.once ? { day: draft.day } : {}) };
    onChange(a => splitCrossMidnight(item).reduce(upsertItem, a));
    toast(draft.once && draft.day !== todayIso ? tx('Salvo para {data}', 'Saved for {data}').replace('{data}', diaMes(draft.day)) : tx('Compromisso salvo', 'Appointment saved'), { id: 'agenda-salvo' });
    setDraft(null);
  };
  const apagar = (modo: 'hoje' | 'sempre') => {
    if (!draft) return;
    onChange(a => (modo === 'hoje' ? skipOn(a, draft.id, todayIso) : removeItem(a, draft.id)));
    setDraft(null); setApagando(false);
  };
  // O Escape do diálogo chega antes do da lista de categoria: com a lista aberta, fecha só ela.
  const fechaForm = () => { if (catApi.current.open) { catApi.current.close(); return; } setDraft(null); setApagando(false); };

  // PD-5: abre só ao soltar, e arrastar para rolar não abre.
  const onDown = (e: RPointerEvent) => { toque.current = { x: e.clientX, y: e.clientY, moveu: false }; };
  const onMove = (e: RPointerEvent) => { const t = toque.current; if (t && Math.hypot(e.clientX - t.x, e.clientY - t.y) > DRAG_PX) t.moveu = true; };
  const tocou = () => { const moveu = !!toque.current?.moveu; toque.current = null; return !moveu; };

  const sched = draft && {
    weekDays: draft.days,
    setWeekDays: (d: number[]) => setDraft({ ...draft, days: d }),
    toggleWeekDay: (d: number) => setDraft({ ...draft, days: draft.days.includes(d) ? draft.days.filter(x => x !== d) : [...draft.days, d].sort((a, b) => a - b) }),
  };

  return (
    <>
      <Capa
        zIndex={120}
        title={tx('Planejar o dia', 'Plan the day')}
        onClose={onClose}
        language={language}
        info={{ label: tx('Planejar o dia', 'Plan the day'), content: tx('Toque numa hora para criar um compromisso. O check vale só para hoje; "Plano ok" conta o hábito do dia.', 'Tap an hour to add an appointment. The check counts only for today; "Plan ok" counts the daily habit.') }}
        footer={(
          <div style={{ display: 'grid', gap: 8, width: '100%' }}>
            <button type="button" data-agenda-ok onClick={() => { onConfirm(); onClose(); }} style={{ ...sm2Button('primary'), width: '100%' }}>{tx('Plano ok', 'Plan ok')}</button>
            {onOpenLista && <button type="button" data-agenda-lista onClick={onOpenLista} style={{ ...sm2Button('quiet'), width: '100%' }}>{tx('Lista (widget)', 'List (widget)')}</button>}
          </div>
        )}
      >
        <div data-agenda-grade ref={gradeRef} className="sm2-capa-rola">
          <div style={{ position: 'relative' }}>
            <div aria-hidden className="sm2-caderno-margem" style={{ position: 'absolute', left: GUTTER - 2, top: 0, bottom: 0, width: 4 }} />
            {HOURS.map(h => {
              const passou = h < horaAtual;
              return (
                <button key={h} type="button" className="sm2-agenda-hora" data-agenda-hora={h} data-passou={passou ? '' : undefined}
                  onPointerDown={onDown} onPointerMove={onMove} onClick={() => { if (tocou()) abrir(novo(h)); }}
                  aria-label={`${tx('Novo compromisso', 'New appointment')} ${faixa(h * 60, (h + 1) * 60)}`}
                  style={{
                    display: 'flex', alignItems: 'flex-start', width: '100%', height: ROW_H, boxSizing: 'border-box', padding: '4px 0 0 10px', border: 0, borderTop: '1px solid var(--cad-pauta)', cursor: 'pointer', textAlign: 'left',
                    opacity: passou ? 0.55 : undefined, color: passou ? 'var(--sm2-muted)' : 'var(--sm2-ink)',
                    font: '500 16px/20px var(--sm2-font-text)', fontVariantNumeric: 'tabular-nums',
                  }}>
                  <span>{formatHHMM(h * 60)}</span>
                </button>
              );
            })}
            {hoje.map(i => {
              const l = lanes.get(i.id) ?? { lane: 0, lanes: 1 };
              const alt = Math.max(AGENDA_MIN_BLOCK_PX, ((i.end - i.start) / 60) * ROW_H - 4);
              const feito = isDone(agenda, i.id, todayIso);
              const passou = i.end <= nowMin;
              const rotulo = `${i.name}, ${faixa(i.start, i.end)}, ${cat(i.category)}`;
              return (
                <div key={i.id} data-agenda-bloco={i.id} data-passou={passou ? '' : undefined}
                  style={{
                    position: 'absolute', zIndex: 2, boxSizing: 'border-box', display: 'flex', alignItems: 'flex-start', overflow: 'hidden', paddingRight: 6,
                    top: (i.start / 60) * ROW_H + 1, height: alt,
                    left: `calc(${COL}px + (100% - ${COL + 8}px) * ${l.lane} / ${l.lanes})`, width: `calc((100% - ${COL + 8}px) / ${l.lanes} - ${l.lanes > 1 ? 3 : 0}px)`,
                    borderRadius: 'var(--sm2-radius-sm)', background: passou ? PASSADO_BG : BLOCO_BG,
                    border: `1px solid ${passou ? 'var(--sm2-line)' : 'color-mix(in srgb, var(--sm2-primary-ink) 45%, transparent)'}`, opacity: passou ? 0.7 : undefined,
                  }}>
                  {/* O toque no check só marca/desmarca (vale por dia, sem recompensa); no resto do bloco, edita. */}
                  <span data-agenda-check={i.id} style={{ width: 44, height: 44, flex: 'none', display: 'grid', placeItems: 'center' }}>
                    <CheckRow checked={feito} onChange={() => onChange(a => toggleDone(a, i.id, todayIso))}><span className="sm2-sr-only">{rotulo}</span></CheckRow>
                  </span>
                  <button type="button" data-agenda-editar={i.id} onClick={() => abrir(editar(i))} aria-label={rotulo} title={rotulo}
                    style={{ flex: 1, minWidth: 0, alignSelf: 'stretch', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', textAlign: 'left', background: 'none', border: 0, padding: '12px 0 0', cursor: 'pointer', color: passou ? 'var(--sm2-muted)' : 'var(--sm2-ink)', font: '500 16px/20px var(--sm2-font-text)' }}>
                    <span style={{ display: '-webkit-box', WebkitLineClamp: alt >= 76 ? 2 : 1, WebkitBoxOrient: 'vertical', overflow: 'hidden', textDecoration: feito ? 'line-through' : undefined, textDecorationColor: 'var(--sm2-muted)' }}>{i.name}</span>
                    {alt >= 56 && <span style={{ display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', font: '400 12px/1.45 var(--sm2-font-text)', color: 'var(--sm2-muted)', fontVariantNumeric: 'tabular-nums' }}>{faixa(i.start, i.end)}</span>}
                  </button>
                </div>
              );
            })}
            {/* Linha de agora em cobre: z 1, por baixo dos blocos (z 2, fundo opaco). */}
            <div aria-hidden data-agenda-agora style={{ position: 'absolute', left: GUTTER, right: 0, top: (nowMin / 60) * ROW_H - 1, height: 2, background: 'var(--sm2-gold-ink)', zIndex: 1, pointerEvents: 'none' }} />
            {hoje.length === 0 && (
              <p data-agenda-vazio style={{ ...sm2Hint, position: 'absolute', left: COL + 4, right: 12, top: horaAtual * ROW_H + 110, margin: 0, textAlign: 'center', padding: '20px 12px', background: 'var(--sm2-surface)', zIndex: 2, pointerEvents: 'none' }}>
                <b style={{ display: 'block', font: '600 16px var(--sm2-font-text)', color: 'var(--sm2-ink)', marginBottom: 4 }}>{tx('Dia livre', 'Free day')}</b>
                {tx('Toque numa hora para criar um compromisso.', 'Tap an hour to create an appointment.')}
              </p>
            )}
          </div>
        </div>
      </Capa>

      {draft && sched && (
        <Capa
          pop
          zIndex={130}
          dismissOnBackdrop={false}
          title={draft.isNew ? tx('Novo compromisso', 'New appointment') : tx('Editar compromisso', 'Edit appointment')}
          onClose={fechaForm}
          language={language}
          footer={(
            <div style={{ display: 'grid', gap: 8, width: '100%' }}>
              {apagando ? (
                <div role="group" aria-label={tx('Excluir compromisso que se repete', 'Delete a repeating appointment')} style={{ display: 'grid', gap: 8 }}>
                  <p style={{ margin: 0, font: '600 14px/1.45 var(--sm2-font-text)' }}>
                    {tx('Excluir "{nome}"? Ele se repete {dias}.', 'Delete "{nome}"? It repeats {dias}.').replace('{nome}', original?.name ?? '').replace('{dias}', listaDias(diasOriginais ?? []))}
                  </p>
                  <div className="sm2-acoes">
                    <button type="button" data-agenda-apagar-sempre onClick={() => apagar('sempre')} style={sm2Button('danger')}>{tx('Sempre', 'Always')}</button>
                    <button type="button" data-agenda-apagar-hoje onClick={() => apagar('hoje')} style={sm2Button('outline')}>{tx('Este dia', 'This day')}</button>
                    <button type="button" data-agenda-manter onClick={() => setApagando(false)} style={sm2Button('outline')}>{tx('Manter', 'Keep')}</button>
                  </div>
                </div>
              ) : (
                <>
                  <button type="button" data-agenda-salvar disabled={!podeSalvar} onClick={salvar} style={{ ...sm2Button('primary', !podeSalvar), width: '100%' }}>{tx('Salvar', 'Save')}</button>
                  {motivo && <p data-agenda-motivo style={{ ...sm2Hint, margin: 0, textAlign: 'center' }}>{motivo}</p>}
                  {!draft.isNew && <button type="button" data-agenda-apagar onClick={() => (diasOriginais ? setApagando(true) : apagar('sempre'))} style={{ ...sm2Button('quiet'), width: '100%', color: 'var(--sm2-danger-ink)' }}>{tx('Excluir compromisso', 'Delete appointment')}</button>}
                </>
              )}
            </div>
          )}
        >
          <div data-agenda-form className="sm2-capa-rola sm2-caderno-ficha" style={{ display: 'grid', gap: 4, alignContent: 'start' }}>
            {/* F4: editar um recorrente vale para todas as ocorrências; "só este dia" existe só no Excluir. */}
            {diasOriginais && (
              <p data-agenda-muda style={{ ...sm2Hint, margin: 0, display: 'flex', gap: 6, alignItems: 'center' }}>
                <Icon name="event_note" size={20} tone="primary" />
                {tx('Muda em {dias}.', 'Changes on {dias}.').replace('{dias}', listaDias(diasOriginais))}
              </p>
            )}
            {cheia && <AlertLine>{tx('A agenda está cheia. Exclua um compromisso para criar outro.', 'Your plan is full. Delete an appointment to add another.')}</AlertLine>}
            <div>
              <label htmlFor="agenda-nome" style={sm2Label}>{tx('Título', 'Title')}</label>
              <Field id="agenda-nome" value={draft.name} maxLength={AGENDA_MAX_NAME} autoComplete="off" autoFocus warn={tocouTitulo && semTitulo}
                placeholder={tx('ex.: ir pra escola', 'e.g. go to school')} onBlur={() => setTocouTitulo(true)} onChange={e => setDraft({ ...draft, name: e.target.value })} />
              {tocouTitulo && semTitulo && <AlertLine>{tx('Escreva um título.', 'Write a title.')}</AlertLine>}
            </div>
            <CategoryChips dropdown apiRef={catApi} category={draft.category} setCategory={c => setDraft({ ...draft, category: c })} isPt={isPt} />
            <div data-quando>
              <QuandoDias sched={sched} language={language} disabled={draft.once} />
              <CheckRow checked={draft.once} onChange={v => setDraft({ ...draft, once: v })}>{tx('Uma vez', 'Once')}</CheckRow>
            </div>
            {draft.once && (
              <div>
                <label htmlFor="agenda-data" style={sm2Label}>{tx('Data', 'Date')}</label>
                <Field id="agenda-data" type="date" value={draft.day} min={todayIso} onChange={e => setDraft({ ...draft, day: e.target.value })} />
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div>
                <span style={sm2Label}>{tx('Início', 'Start')}</span>
                <TimeField value={formatHHMM(draft.start)} ariaLabel={tx('Início', 'Start')} onChange={v => { const m = parseHHMM(v); if (!Number.isNaN(m)) setDraft({ ...draft, start: m }); }} />
              </div>
              <div>
                <span style={sm2Label}>{tx('Fim', 'End')}</span>
                <TimeField value={formatHHMM(draft.end)} ariaLabel={tx('Fim', 'End')} onChange={v => { const m = parseHHMM(v); if (!Number.isNaN(m)) setDraft({ ...draft, end: m }); }} />
              </div>
            </div>
            {fimIgual && <AlertLine>{tx('O fim precisa ser diferente do início.', 'The end must differ from the start.')}</AlertLine>}
            {cruza && !fimIgual && <p data-agenda-cruza style={{ ...sm2Hint, margin: 0 }}>{tx('Passa da meia-noite: vamos dividir em dois compromissos, até 23:59 e a partir de 00:00 no dia seguinte.', 'Crosses midnight: we will split it in two, up to 23:59 and from 00:00 the next day.')}</p>}
          </div>
        </Capa>
      )}
    </>
  );
}
