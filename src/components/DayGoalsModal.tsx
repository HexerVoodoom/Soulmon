import { useRef, useState } from 'react';
import type { Language } from '../utils/i18n';
import { dayPlanFocusIds, type DayMarks, type DayPlanCandidate, type DayPlanFocusSource } from '../utils/dayPlan';
import { addMark, hasMark, markIds, MARK_KINDS, removeMark, type MarkKind } from '../utils/dayMarks';
import { DayMarksTray, DragGhost, useMarkDrag } from './dayMarks/DayMarksTray';
import { markText, MarkIcon } from './dayMarks/markArt';
import { GestureCoach } from './GestureCoach';
import { MAX_DAILY_FOCUS } from '../types/taskModel';
import type { CatalogItem } from '../types/activityCatalog';
import { CheckRow, ModalSheet, sm2Button, sm2Hint } from './form/FormKit';
import { tx } from '../utils/i18n';

/**
 * REAFIRMAR O DIA (15/10/2026, pedido do dono; REGISTRO §66) — a lista de caixas de marcar com o que a pessoa JÁ cadastrou
 * (hábitos, tarefas, agendadas que caem hoje). Todo dia ela diz o que quer fazer: as caixas nascem DESMARCADAS (isto
 * substitui o "todas marcadas" do 7.3) e só o que ela marcar aparece no Hoje. O que ficar de fora não cobra nada.
 *
 * Modal CENTRALIZADO como os outros do começo do dia, na fila central (`dayGoals`). Fechar sem confirmar é permitido
 * (sem cobrança): a lista fica vazia com um convite discreto. A caixa é a `CheckRow` do kit (rótulo inteiro = alvo de 44,
 * contorno bronze, check turquesa). Apresentacional: quem grava é o pai.
 *
 * "HOJE" = metas + compromisso NUMA tela só (19/10/2026, dono — REGISTRO §111, D-64). Com `fuse`, este modal é o "Hoje" do início
 * de dia: o `checkIn` (compromisso com o foco) deixa de ser um modal à parte. As TAREFAS marcadas viram o foco do dia (até
 * `MAX_DAILY_FOCUS`, as pendências de ontem primeiro — `dayPlanFocusIds`), a oferta reduzida do "nunca falte duas vezes" (5 minutos)
 * continua aqui, e o `onConfirm` devolve também os ids do foco. Sem `fuse`, nada muda.
 */
export interface DayGoalsModalProps {
  candidates: readonly DayPlanCandidate[];
  language: Language;
  /** Já marcadas (reabrir o modal no mesmo dia, antes de confirmar). */
  initiallyPicked?: readonly string[];
  /** `focusIds` só vem preenchido com `fuse` (as tarefas marcadas, até 3). */
  onConfirm: (pickedIds: string[], focusIds: string[], marks?: DayMarks) => void;
  /** Sapo e grilo já gravados hoje (reabrir o modal no mesmo dia). */
  initialMarks?: DayMarks;
  onClose: () => void;
  /** DEMO: atividades do catálogo oferecidas pré-preenchidas (desmarcadas). Nada é criado sem o toque; as marcadas viram atividade via `onAcceptSuggestions`, que devolve os ids criados. */
  suggestions?: readonly CatalogItem[];
  onAcceptSuggestions?: (items: CatalogItem[]) => string[] | Promise<string[]>;
  /** "Comprometer-me com uma tarefa" (menu do +): o MESMO modal, mas o pai já filtrou só o que NÃO foi comprometido. Confirmar só ACRESCENTA; sem oferta reduzida, sem sugestões, sem "Hoje não". */
  mode?: 'add';
  /** Modo "Hoje" (metas + compromisso). */
  fuse?: {
    /** O que o motor do check-in sabe: ordem do foco (ontem primeiro) e a oferta reduzida. */
    plan: DayPlanFocusSource & { tinyOffer?: readonly string[] };
    /** Ids das TAREFAS do save (só elas viram foco; atividade agendada não). */
    taskIds: ReadonlySet<string>;
    /** Marcar a versão bufada (reduzida) a registra como tarefa bônus do dia (acumula: várias bufadas valem todas). */
    onTinyHabit?: (activityId: string) => void;
    /** O "o que costuma atrapalhar?" do onboarding, para a oferta reduzida reconhecê-lo. */
    soulStruggle?: string;
    /** Tutorial do gesto: `seen` = a flag já está no save; `onSeen` a grava (1º gesto real ou "Pular"). */
    coach?: { seen: boolean; onSeen: () => void };
  };
}

export function DayGoalsModal({ candidates, language, initiallyPicked = [], initialMarks = {}, onConfirm, onClose, fuse, suggestions = [], onAcceptSuggestions, mode }: DayGoalsModalProps) {
  const isPt = language === 'pt-BR';
  const [picked, setPicked] = useState<ReadonlySet<string>>(() => new Set(initiallyPicked));
  const toggle = (id: string, on: boolean) => setPicked(prev => {
    const next = new Set(prev);
    if (on) next.add(id); else next.delete(id);
    return next;
  });
  const [marks, setMarks] = useState<DayMarks>(initialMarks);
  const [held, setHeld] = useState<MarkKind | null>(null);
  const [coachOver, setCoachOver] = useState(false);
  const frogRef = useRef<HTMLButtonElement>(null);
  const firstRowRef = useRef<HTMLDivElement>(null);
  const buffedIds: ReadonlySet<string> = new Set(fuse && mode !== 'add' && fuse.onTinyHabit ? candidates.filter(c => c.kind === 'habit' && (fuse.plan.tinyOffer ?? []).includes(c.id)).map(c => c.id) : []);
  const habits = candidates.filter(c => c.kind === 'habit' && !buffedIds.has(c.id));
  const tasks = candidates.filter(c => c.kind === 'task');
  const count = candidates.filter(c => picked.has(c.id)).length + suggestions.filter(i => picked.has(`sug:${i.id}`)).length;
  const withMarks = !!fuse && mode !== 'add';
  /** Só tarefa do save ou hábito diário, e já marcado: agendada e grade não recebem sapo/grilo. */
  const eligible = (c: DayPlanCandidate) => c.kind === 'habit' || !!fuse?.taskIds.has(c.id);
  const markable = (c: DayPlanCandidate) => picked.has(c.id) && eligible(c);
  const firstEligible = candidates.find(eligible);
  /** Desmarcar o item tira o ícone dele. */
  const liveMarks = MARK_KINDS.reduce<DayMarks>((m, k) => markIds(marks, k).reduce((acc, id) => (candidates.some(c => c.id === id && markable(c)) ? addMark(acc, k, id) : acc), m), {});
  // o texto do tutorial diz "tarefa": aponta uma tarefa antes de um hábito (revisão de design D-40)
  const coachTarget = candidates.find(c => markable(c) && c.kind === 'task') ?? candidates.find(markable) ?? candidates.find(c => c.kind === 'task' && eligible(c)) ?? firstEligible;
  const coachActive = withMarks && !!fuse?.coach && !fuse.coach.seen && !coachOver && !!firstEligible;
  const endCoach = () => { if (!coachActive) return; setCoachOver(true); fuse?.coach?.onSeen(); };
  /** Linha de onde o ícone está sendo arrastado (mover um grilo tira o da origem); `null` = veio da bandeja. */
  const movingFrom = useRef<string | null>(null);
  const place = (k: MarkKind, id: string | null) => {
    setHeld(null);
    const from = movingFrom.current;
    movingFrom.current = null;
    if (id === null) return from ? setMarks(m => removeMark(m, k, from)) : undefined;
    const c = candidates.find(x => x.id === id);
    if (!c || !markable(c)) return;
    endCoach(); // só um soltar VÁLIDO encerra o tutorial
    setMarks(m => addMark(from ? removeMark(m, k, from) : m, k, id));
  };
  const { drag, begin, suppressClick } = useMarkDrag(place, coachActive);
  const confirm = async () => {
    const chosen = suggestions.filter(i => picked.has(`sug:${i.id}`));
    const created = chosen.length > 0 && onAcceptSuggestions ? await onAcceptSuggestions([...chosen]) : [];
    const ids = [...candidates.filter(c => picked.has(c.id)).map(c => c.id), ...created];
    // Marcar a versão bufada (hábito com oferta de 5 min) É aceitar: vira a tarefa bônus de hoje, na MESMA linha — sem duplicata
    // da original e sem segunda ação (REGISTRO §474). Cada bufada marcada vira bônus; nenhuma sobrescreve a outra.
    for (const id of ids) if (tinyIds.has(id)) fuse?.onTinyHabit?.(id);
    onConfirm(ids, fuse ? dayPlanFocusIds(ids, fuse.taskIds, fuse.plan, MAX_DAILY_FOCUS) : [], ...(withMarks ? [liveMarks] : []));
  };
  const adding = mode === 'add';
  const tinyIds = buffedIds;
  const buffed = candidates.filter(c => buffedIds.has(c.id));

  const row = (c: DayPlanCandidate) => (
      <div key={c.id} ref={coachTarget?.id === c.id ? firstRowRef : undefined} className="sm2-conta-card" data-day-goal={c.id} data-mark-over={drag?.overId === c.id ? 'true' : undefined}
        style={{ padding: '2px 12px', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 6, outline: drag?.overId === c.id || (held && markable(c)) ? '2px solid var(--sm2-primary)' : undefined }}>
        <div style={{ flex: 1, minWidth: 0 }}>
        <CheckRow checked={picked.has(c.id)} onChange={on => toggle(c.id, on)}>
          {tinyIds.has(c.id)
            /* A bufada: MESMA linha, caixa e cartão das demais; só o texto muda — negrito e dourado (`gold-ink`, AA nos dois temas). */
            ? <span data-day-goals-bonus style={{ fontWeight: 700, color: 'var(--sm2-gold-ink)' }}>{`${c.name || tx('Esse hábito', 'This habit')} · ${tx('bônus de 5 min', '5-min bonus')}`}</span>
            : <span style={{ fontWeight: 600 }}>{c.name || tx('Sem nome', 'Unnamed')}</span>}
        </CheckRow>
        </div>
        {withMarks && MARK_KINDS.map(k => {
          if (hasMark(liveMarks, k, c.id)) {
            return (
              <button key={k} type="button" data-mark-on={k} aria-label={`${markText(k, 'aria')}. ${tx('Tocar remove', 'Tap to remove')}`} onPointerDown={e => { movingFrom.current = c.id; begin(k, e); }}
                onClick={() => { if (!suppressClick.current) { movingFrom.current = c.id; place(k, null); } }} style={{ background: 'none', border: 0, padding: 0, minWidth: 44, minHeight: 44, display: 'grid', placeItems: 'center', touchAction: 'none' }}>
                <MarkIcon kind={k} size={40} />
              </button>
            );
          }
          return held === k && markable(c) ? (
            <button key={k} type="button" data-mark-apply={k} aria-label={`${markText(k, 'apply')}: ${c.name}`} onClick={() => place(k, c.id)}
              style={{ background: 'none', border: 0, padding: 0, minWidth: 44, minHeight: 44, display: 'grid', placeItems: 'center' }}>
              <MarkIcon kind={k} size={40} />
            </button>
          ) : null;
        })}
      </div>
  );

  const group = (key: string, label: string, items: readonly DayPlanCandidate[]) => items.length === 0 ? null : (
    <section key={key} data-day-goals-group={key} aria-label={label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <h3 style={{ ...sm2Hint, margin: 0, letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>{label}</h3>
      {items.map(c => row(c))}
    </section>
  );

  return (
    <ModalSheet
      open
      title={adding ? tx('Comprometer-me com uma tarefa', 'Commit to a task') : fuse ? tx('Meu compromisso de hoje', 'My commitment today') : tx('Metas de hoje', "Today's goals")}
      onClose={onClose}
      dismissOnBackdrop={false}
      placement="center"
      language={language}
      maxWidth={420}
      footer={(
        <>
          {/* D-115: a escolha de sapo OU grilos fica num quadro próprio ABAIXO da lista, fixo (não rola com ela). */}
          {withMarks && !!firstEligible && (
            <div className="sm2-conta-card" style={{ padding: 10, marginBottom: 8 }}>
              <DayMarksTray ref={frogRef} marks={liveMarks} held={held} suppressClick={suppressClick}
                onHold={k => { setHeld(h => (h === k ? null : k)); }} onPointerDown={(k, e) => { movingFrom.current = null; begin(k, e); }} />
            </div>
          )}
          <button type="button" data-day-goals-confirm onClick={confirm} style={{ ...sm2Button('primary'), width: '100%' }}>
            {tx('Confirmar', 'Confirm')}
          </button>
          {fuse && !adding && (
            <button type="button" data-day-goals-skip onClick={onClose} style={{ ...sm2Button('outline'), width: '100%', marginTop: 8 }}>
              {tx('Hoje não, obrigado', 'Not today, thanks')}
            </button>
          )}
          {/* depois do quadro na árvore: o coach mede o `frogRef` num layout effect, que precisa do ref já preso. */}
          {coachActive && <GestureCoach key={coachTarget?.id} from={frogRef} to={firstRowRef} gesture="drag" onDone={endCoach} text={tx('Arraste o sapo para a tarefa mais difícil do dia', "Drag the frog onto today's hardest task")} />}
        </>
      )}
    >
      {!fuse && (
        <p style={sm2Hint}>
          {adding
            ? tx('Marque o que você quer fazer hoje. O que já está no seu compromisso não aparece aqui e não sai de lá.', "Check what you want to do today. What you already committed to isn't listed here and stays committed.")
            : tx('Marque o que você quer fazer hoje. O que ficar de fora não aparece na lista e não cobra nada.', 'Check what you want to do today. What stays out is not on your list and costs nothing.')}
        </p>
      )}
      {group('habits', tx('Hábitos', 'Habits'), habits)}
      {group('tasks', tx('Tarefas', 'Tasks'), tasks)}
      {!adding && suggestions.length > 0 && (
        <section data-day-goals-group="suggestions" aria-label={tx('Sugestões', 'Suggestions')} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <h3 style={{ ...sm2Hint, margin: 0, letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>{tx('Sugestões', 'Suggestions')}</h3>
          {suggestions.map(i => (
            <div key={i.id} className="sm2-conta-card" data-day-suggestion={i.id} style={{ padding: '2px 12px' }}>
              <CheckRow checked={picked.has(`sug:${i.id}`)} onChange={on => toggle(`sug:${i.id}`, on)}>
                <span style={{ fontWeight: 600 }}>
                  <span aria-hidden="true" data-day-suggestion-icon style={{ marginRight: 8 }}>{i.emoji}</span>
                  {isPt ? i.name.pt : i.name.en}
                </span>
              </CheckRow>
            </div>
          ))}
        </section>
      )}
      {/* A oferta reduzida (nunca falte duas vezes): a linha do hábito vira a tarefa BÔNUS do dia ao marcar (`utils/bonusTask.ts`); sem botão de recusar — desmarcada, não cobra nada. */}
      {buffed.length > 0 && (
        <section role="group" aria-labelledby="day-goals-buff-txt" data-day-goals-group="buffed" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <hr aria-hidden="true" data-day-goals-buff-sep style={{ border: 0, borderTop: '1px solid var(--sm2-line)', margin: '8px 0 4px', width: '100%' }} />
          <p id="day-goals-buff-txt" data-day-goals-tiny style={sm2Hint}>
            {tx('Você está com dificuldade de cumprir estas tarefas. Elas receberam um buff, espero que ajude.', "You've been struggling to complete these tasks. They got a buff — hope it helps.")}
          </p>
          {buffed.map(c => row(c))}
        </section>
      )}
      <p role="status" aria-live="polite" data-day-goals-count style={sm2Hint}>
        {isPt ? `${count} marcadas` : `${count} checked`}
      </p>
      <DragGhost drag={drag} />
    </ModalSheet>
  );
}
