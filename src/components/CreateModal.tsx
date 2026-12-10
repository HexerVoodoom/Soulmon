import { useEffect, useId, useRef, useState, type KeyboardEvent, type MutableRefObject, type ReactNode } from 'react';
import { ACTIVITY_CATEGORIES } from '../types/categories';
import { Icon } from './ui/Icon';
import { categoryIconArt } from '../assets/soulmon/icons/categories';
import { AttributePointsRow } from './ui/AttributePointsRow';
import { InfoTip } from './ui/InfoTip';
import {
  CATEGORY_ATTRIBUTES,
  ActivityCategory,
} from '../types/attributes';
import { CATEGORY_ICONS, CATEGORY_ICON_NAME, categoryLabel } from '../types/category-icons';
import { Language, useTranslation, tx } from '../utils/i18n';
import { WEEKDAY_INDEXES, weekdayFull, weekdayShort } from '../utils/weekdays';
import { ROUTINE_PRESETS, presetDeRotina, type RoutinePreset } from '../types/taskModel';
import {
  CheckRow, Chip, Field, ModalSheet, Segment, sm2Button, sm2Hint, sm2Label, sm2Text,
} from './form/FormKit';
import { DaySquares, type WeekDay } from './DaySquares';
import { TipoIcon } from './TipoIcon';
import { CaixaAbertaContext, type CaixaAberta } from './caixaAberta';
import {
  useItemForm, useHabitSchedule, anchorSentence, todayIso, chaveDoItem,
  type Step, type ScheduleKind, type ItemFormInitialData,
} from '../hooks/useItemForm';
import { UnlockNudge } from './UnlockAccountModal';
import { sm2Tag } from './TaskMeta';
import { minimumViableHint } from '../utils/taskSuggestions';
import { parseQuickAdd, type QuickAddResult } from '../utils/quickAdd';
import { categoryExample } from '../utils/categoryExamples';
import { normalizeSchedule, weekDaysForSchedule, type Effort, type HabitAnchor, type Schedule } from '../types/taskModel';

/** O que o formulário precisa para EDITAR em vez de criar (`EditModal` e `TaskEditModal`). */
export interface EdicaoDoItem {
  /** Campos do formulário; o `id` é o que decide quando recarregar. */
  campos?: ItemFormInitialData;
  /** Agenda da atividade repetida (ausente na tarefa pontual). */
  agenda?: { schedule?: Schedule; weekDays?: number[]; anchor?: HabitAnchor };
  /** A tarefa nasceu pontual ("Uma vez")? */
  umaVez: boolean;
  /** `false` = a tela de quem salva não sabe converter pontual ↔ repetida; "Uma vez" some. */
  converte: boolean;
  /** `false` = os dias não se editam: "Quando" some e a agenda original fica. */
  diasEditaveis?: boolean;
  /** Bloco acima do formulário (a ficha do hábito). */
  topo?: ReactNode;
  /** Abaixo do nome: o nível do hábito (`NivelNoEditar`). */
  nivel?: ReactNode;
  onDelete?: () => void;
}

/**
 * ONDA 5 — o formulário de criação sobre as primitivas limpas de
 * `form/FormKit` (tokens `--sm2-*`), e o QUICK-ADD COMO CAMINHO PRIMÁRIO: uma
 * linha, os chips do que foi reconhecido, e o formulário inteiro atrás de
 * "mais opções". Os dois abertos ao mesmo tempo eram a maior fonte de poluição
 * do app.
 *
 * Os blocos de campo abaixo são exportados porque `EditModal` e `TaskEditModal`
 * desenham exatamente os mesmos — três usos reais, não abstração antecipada.
 */

interface CreateModalProps {
  isOpen: boolean;
  /** Tipo escolhido no atalho “+”; não muda com o modal aberto. */
  edicao?: EdicaoDoItem;
  initialKind?: 'task' | 'habit';
  /** Criação: dias do "Quando" já marcados (o convite do fim de semana passa sábado e domingo). */
  presetWeekDays?: readonly number[];
  /** Título já preenchido na criação (chip de sugestão do convite do fim de semana). */
  presetName?: string;
  onClose: () => void;
  onSaveTask: (data: {
    name: string;
    category: string;
    emoji: string;
    steps?: Step[];
    deadline?: { date: string; time: string };
    alarm?: { type: '2h' | '1h' | '30min' | 'custom'; time?: string };
    /** 1 rápida · 2 média · 3 projeto — a recompensa escala com isto. */
    effort?: Effort;
    /** Quando pretendo fazer (Things 3). Só isto traz a tarefa para o Hoje. */
    startDate?: string;
    /** Repete a cada N dias contados da CONCLUSÃO (tarefas de saves antigos; o formulário não preenche mais). */
    repeatEveryDays?: number;
    status?: 'open';
    createdAt?: string;
    lastTouchedAt?: string;
  }) => void;
  onSaveActivity: (data: {
    name: string;
    category: string;
    emoji: string;
    steps: Step[];
    /** Continua sendo escrito ao lado de `schedule`: é o que o widget Android
     *  e o app de desktop leem — nenhum dos dois carrega o motor novo. */
    weekDays: number[];
    alarm?: { time: string };
    schedule?: Schedule;
    anchor?: HabitAnchor;
  }) => void;
  language?: Language;
  evolutionStage?: string;
  activitiesCount?: number;
  activitiesCap?: number;
  /** O teto que morde é a FRONTEIRA DO MODO GRÁTIS (D-12), e não o teto do
   *  estágio que o pagante também tem. Só nesse caso o convite de compra faz
   *  sentido: um pagante no teto dele não tem nada a comprar aqui. */
  capIsDemoBoundary?: boolean;
  /** Abre a oferta de desbloqueio (UnlockAccountModal). Só faz sentido junto
   *  com `capIsDemoBoundary` — é o momento em que o limite dói. */
  onUnlock?: () => void;
}

type HabitScheduleState = ReturnType<typeof useHabitSchedule>;

/**
 * O seletor de recorrência — três modos, um só lugar.
 *
 * Criação e edição precisam exatamente do mesmo controle, e uma segunda cópia
 * divergiria sem dar erro nenhum: o hábito passaria a cobrar num ritmo que o
 * usuário não escolheu, e ninguém veria isso num code review.
 */
/** I13 (02/10/2026): a dica de campo (antes um parágrafo `muted` sob o controle)
 *  vira um "?" alinhado à direita da linha. O texto continua inteiro no tooltip. */
function HintTip({ language, label, children }: { language: Language; label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
      <InfoTip language={language} label={label} align="right" style={{ minHeight: 28 }}>{children}</InfoTip>
    </div>
  );
}

/** "Quando": título com "Marcar todos" à direita e os 7 quadrados (spec 3.5). O mesmo na criação e na edição. */
export function QuandoDias({ sched, language, disabled = false }: { sched: { weekDays: number[]; setWeekDays: (d: number[]) => void; toggleWeekDay: (d: number) => void }; language: Language; disabled?: boolean }) {
  const isPt = language === 'pt-BR';
  const titulo = tx('Quando', 'When');
  return (
    <>
      <div data-quando-titulo>
        <label style={{ ...sm2Label, marginBottom: 0 }}>{titulo}</label>
        <CheckRow
          checked={sched.weekDays.length === 7}
          disabled={disabled}
          onChange={(v) => sched.setWeekDays(v ? [0, 1, 2, 3, 4, 5, 6] : [])}
        >
          {tx('Marcar todos', 'Mark all')}
        </CheckRow>
      </div>
      <DaySquares
        mode="multi"
        language={language}
        days={sched.weekDays as WeekDay[]}
        onToggle={(d) => sched.toggleWeekDay(d)}
        groupLabel={titulo}
        disabled={disabled}
      />
    </>
  );
}

export function HabitScheduleFields({ sched, language }: { sched: HabitScheduleState; language: Language }) {
  const isPt = language === 'pt-BR';
  const t = {
    repeat: tx('Repetição', 'Repeat'),
    weekdays: tx('Dias da semana', 'Weekdays'),
    timesPerWeek: tx('N× por semana', 'N× per week'),
    everyNDays: tx('A cada N dias', 'Every N days'),
    timesHelp: tx('Você escolhe os dias na hora — um dia ruim é uma remarcação, não uma falha.', 'You pick the days as you go — a bad day is a reschedule, not a failure.'),
    fromCompletion: tx('Contar de quando eu concluir', 'Count from when I complete it'),
    fromCompletionOn: tx('Nunca acumula atrasadas.', 'It never piles up overdue copies.'),
    fromCompletionOff: tx('Se você pular uma, a próxima já nasce atrasada.', 'If you skip one, the next is already late.'),
  };
  const modes: Array<[ScheduleKind, string]> = [
    ['weekdays', t.weekdays],
    ['timesPerWeek', t.timesPerWeek],
    ['everyNDays', t.everyNDays],
  ];
  return (
    <div>
      <label style={sm2Label}>{t.repeat}</label>
      <div role="radiogroup" aria-label={t.repeat} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        {modes.map(([k, label]) => (
          <Segment key={k} selected={sched.kind === k} onSelect={() => sched.setKind(k)} label={label} />
        ))}
      </div>

      {sched.kind === 'weekdays' && (
        <div data-quando>
          <QuandoDias sched={sched} language={language} />
        </div>
      )}

      {sched.kind === 'timesPerWeek' && (
        <div>
          <div role="radiogroup" aria-label={tx('Vezes por semana', 'Times per week')} style={{ display: 'flex', gap: 6 }}>
            {[1, 2, 3, 4, 5, 6, 7].map(n => (
              <Segment
                key={n}
                selected={sched.timesPerWeek === n}
                onSelect={() => sched.setTimesPerWeek(n)}
                ariaLabel={`${n}× ${tx('por semana', 'per week')}`}
                label={<span className="sm2-num">{n}×</span>}
              />
            ))}
          </div>
          <HintTip language={language} label={tx('Sobre os dias da semana', 'About the weekly days')}>{t.timesHelp}</HintTip>
        </div>
      )}

      {sched.kind === 'everyNDays' && (
        <div>
          <label style={sm2Label} htmlFor="sm-every-n">{tx('Intervalo (dias)', 'Interval (days)')}</label>
          <Field
            id="sm-every-n"
            type="number"
            min={1}
            max={365}
            value={String(sched.everyN)}
            onChange={(e) => {
              const n = parseInt(e.target.value, 10);
              sched.setEveryN(Number.isFinite(n) ? Math.min(365, Math.max(1, n)) : 1);
            }}
            style={{ maxWidth: 120 }}
          />
          <div style={{ marginTop: 4 }}>
            <CheckRow checked={sched.fromCompletion} onChange={sched.setFromCompletion}>
              {t.fromCompletion}
            </CheckRow>
          </div>
          <HintTip language={language} label={tx('Sobre contar da conclusão', 'About counting from completion')}>
            {sched.fromCompletion ? t.fromCompletionOn : t.fromCompletionOff}
          </HintTip>
        </div>
      )}
    </div>
  );
}

/** Os dois campos curtos da âncora + a frase montada. Opcional, e a UI diz. */
export function HabitAnchorFields({ sched, language }: { sched: HabitScheduleState; language: Language }) {
  const isPt = language === 'pt-BR';
  const label = tx('Âncora (opcional)', 'Anchor (optional)');
  const afterPh = tx('Depois do café da manhã', 'After breakfast');
  const wherePh = tx('Na mesa da cozinha', 'At the kitchen table');
  const sentence = anchorSentence({ after: sched.anchorAfter, where: sched.anchorWhere }, language);
  return (
    <div>
      <label style={sm2Label}>{label}</label>
      <div style={{ display: 'flex', gap: 10 }}>
        <Field type="text" maxLength={40} value={sched.anchorAfter} aria-label={afterPh}
          onChange={(e) => sched.setAnchorAfter(e.target.value)} placeholder={afterPh} />
        <Field type="text" maxLength={40} value={sched.anchorWhere} aria-label={wherePh}
          onChange={(e) => sched.setAnchorWhere(e.target.value)} placeholder={wherePh} />
      </div>
      {/* A frase montada É a explicação: dizer "quando e onde ajuda" ao lado
          dela era a mesma informação duas vezes. */}
      {sentence && <p style={{ ...sm2Hint, color: 'var(--sm2-ink)' }}>{sentence}</p>}
    </div>
  );
}

const CATEGORIES: ActivityCategory[] = ACTIVITY_CATEGORIES as ActivityCategory[];

/** Chips de categoria com o ícone VETOR de 20 (D-A7: `CATEGORY_ICON_NAME`,
 *  todos no subset — o PNG `icon-cat-*` fora do visor saiu). */
function CatIcon({ cat, isPt, selected }: { cat: ActivityCategory; isPt: boolean; selected: boolean }) {
  return categoryIconArt(cat)
    ? <img data-cat-icon={cat} src={categoryIconArt(cat)} alt="" width={24} height={24} draggable={false} style={{ flexShrink: 0, objectFit: 'contain' }} />
    : <Icon name={CATEGORY_ICON_NAME[cat]} size={20} fill={selected ? 1 : 0} tone="inherit" />;
}

/** DROP-DOWN de categoria (dono, 24/11/2026): um campo com a categoria atual (ícone + nome) que abre a lista com todas. Combobox/listbox:
 *  ↑/↓ movem, Enter/Espaço escolhem, Esc e toque fora fecham (o Esc NÃO fecha a folha), escolher fecha. Alvo ≥ 44. A lista abre em fluxo
 *  (empurra o formulário), então a folha rolável nunca a recorta. O selecionado é o `primary-fill` SÓLIDO com `on-primary`. */
function CategorySelect({ category, setCategory, isPt, apiRef }: { category: ActivityCategory | undefined; setCategory: (c: ActivityCategory) => void; isPt: boolean; apiRef?: MutableRefObject<{ open: boolean; close: () => void }> }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const uid = useId();
  const listId = `${uid}-lista`;
  const label = tx('Categoria', 'Category');
  useEffect(() => {
    if (!open) return undefined;
    const fora = (e: PointerEvent) => { if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', fora);
    return () => document.removeEventListener('pointerdown', fora);
  }, [open]);
  // O Escape do diálogo escuta na captura do `document`; a captura do `window` vem antes, então a lista aberta fecha sozinha em qualquer folha.
  useEffect(() => {
    if (!open) return undefined;
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation(); e.preventDefault(); setOpen(false); triggerRef.current?.focus();
    };
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, [open]);
  // O X e o Voltar do aparelho passam pelo `onClose` da folha: o dono dela pergunta a esta ref se há lista aberta.
  useEffect(() => { if (apiRef) apiRef.current = { open, close: () => setOpen(false) }; }, [apiRef, open]);
  const abrir = () => { setActive(Math.max(0, category ? CATEGORIES.indexOf(category) : 0)); setOpen(true); };
  const escolher = (c: ActivityCategory) => { setCategory(c); setOpen(false); triggerRef.current?.focus(); };
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) { abrir(); return; }
      setActive(a => (a + (e.key === 'ArrowDown' ? 1 : -1) + CATEGORIES.length) % CATEGORIES.length);
    } else if (open && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault(); escolher(CATEGORIES[active]);
    }
  };
  return (
    <div className="sm2-nova-cat" ref={rootRef} onKeyDown={onKey}>
      <label id={`${uid}-rot`} style={{ ...sm2Label, marginBottom: 0 }}>{label}</label>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={`${uid}-rot`}
        aria-activedescendant={open ? `${uid}-op-${CATEGORIES[active]}` : undefined}
        className="sm2-cat-select__campo"
        data-cat-select
        onClick={() => (open ? setOpen(false) : abrir())}
      >
        {category && <CatIcon cat={category} isPt={isPt} selected />}
        <span className="sm2-cat-select__nome">{category ? categoryLabel(category, isPt) : tx('Escolha uma categoria', 'Choose a category')}</span>
        <Icon name="expand_more" size={24} tone="inherit" />
      </button>
      {open && (
        <div id={listId} role="listbox" aria-label={label} className="sm2-cat-select__lista" data-cat-list>
          {CATEGORIES.map((cat, i) => (
            <div
              key={cat}
              id={`${uid}-op-${cat}`}
              role="option"
              aria-selected={cat === category}
              data-active={i === active ? '' : undefined}
              className="sm2-cat-select__op"
              onPointerEnter={() => setActive(i)}
              onClick={() => escolher(cat)}
            >
              <CatIcon cat={cat} isPt={isPt} selected={cat === category} />
              <span className="sm2-cat-select__nome">{categoryLabel(cat, isPt)}</span>
              {cat === category && <Icon name="check" size={20} tone="inherit" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CategoryChips({
  category, setCategory, isPt, dropdown = false, apiRef,
}: {
  /** `undefined` = ainda não escolhida (D-119: a criação não tem categoria padrão). */
  category: ActivityCategory | undefined;
  setCategory: (c: ActivityCategory) => void;
  isPt: boolean;
  /** Dono (24/11/2026): na criação a categoria é um drop-down; as telas de edição seguem com os chips. */
  dropdown?: boolean;
  apiRef?: MutableRefObject<{ open: boolean; close: () => void }>;
}) {
  if (dropdown) return <CategorySelect category={category} setCategory={setCategory} isPt={isPt} apiRef={apiRef} />;
  return (
    <div className="sm2-nova-cat">
      <label style={{ ...sm2Label, marginBottom: 0 }}>{tx('Categoria', 'Category')}</label>
      <div role="group" aria-label={tx('Categoria', 'Category')} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {CATEGORIES.map(cat => (
          <Chip key={cat} selected={category === cat} onToggle={() => setCategory(cat)} style={{ padding: '0 12px' }}>
            {categoryIconArt(cat)
              ? <img data-cat-icon={cat} src={categoryIconArt(cat)} alt={categoryLabel(cat, isPt)} width={24} height={24} draggable={false} style={{ flexShrink: 0, objectFit: 'contain' }} />
              : <Icon name={CATEGORY_ICON_NAME[cat]} size={20} fill={category === cat ? 1 : 0} tone="inherit" />}
            {categoryLabel(cat, isPt)}
          </Chip>
        ))}
      </div>
    </div>
  );
}

/**
 * Uma linha para categoria → atributo → galho. Antes eram TRÊS leituras do
 * mesmo fato: os três "+N" coloridos, o "Fortalece X" e um parágrafo dizendo
 * que o atributo mais alto decide o galho.
 */
export function StrengthensLine({ category, isPt }: { category: ActivityCategory; isPt: boolean }) {
  const attributes = CATEGORY_ATTRIBUTES[category];
  if (!attributes) return null; // categoria fora do catálogo (save velho): sem a linha, em vez de derrubar a folha
  return <AttributePointsRow attributes={attributes} isPt={isPt} />;
}

/** A lista de passos, idêntica nos três formulários. */
export function StepsFields({
  steps, isPt, onAdd, onLabel, onDelete,
}: {
  steps: Step[];
  isPt: boolean;
  onAdd: () => void;
  onLabel: (id: string, label: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <label style={{ ...sm2Label, marginBottom: 0 }}>{tx('Passos (opcional)', 'Steps (optional)')}</label>
        {/* `ghost sm` 44 (canvas): ação leve em ciano, sem borda. */}
        <button type="button" onClick={onAdd} style={{ ...sm2Button('ghost', false, 'sm'), padding: '0 8px' }}>
          <Icon name="add" size={20} />{tx('Adicionar', 'Add')}
        </button>
      </div>
      {steps.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {steps.map((step, index) => (
            <div key={step.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="sm2-num" style={{ ...sm2Hint, margin: 0, flexShrink: 0 }}>{index + 1}.</span>
              <Field type="text" value={step.label} onChange={(e) => onLabel(step.id, e.target.value)}
                aria-label={`${tx('Passo', 'Step')} ${index + 1}`}
                placeholder={`${tx('Passo', 'Step')} ${index + 1}`} />
              {/* "Remove step N": alvo 44 (achado 7), ✕ 24 simples na cor de perigo (dono, 24/11/2026), sem fundo e sem arte. */}
              <button type="button" onClick={() => onDelete(step.id)}
                aria-label={isPt ? `Remover passo ${index + 1}` : `Remove step ${index + 1}`}
                style={{ width: 44, height: 44, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', cursor: 'pointer', borderRadius: 'var(--sm2-radius-md)', color: 'var(--sm2-danger-ink)' }}>
                <Icon name="close" size={24} tone="inherit" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Os três níveis de esforço. A dica sob cada botão já diz a escala. */
export function EffortFields({
  effort, setEffort, isPt,
}: {
  effort: Effort;
  setEffort: (e: Effort) => void;
  isPt: boolean;
}) {
  const label = tx('Esforço', 'Effort');
  const opts: Array<[Effort, string, string]> = [
    [1, tx('Rápida', 'Quick'), tx('minutos', 'minutes')],
    [2, tx('Média', 'Medium'), tx('uma sentada', 'one sitting')],
    [3, tx('Projeto', 'Project'), tx('vários dias', 'several days')],
  ];
  return (
    <div>
      <label style={sm2Label}>{label}</label>
      <div role="radiogroup" aria-label={label} style={{ display: 'flex', gap: 8 }}>
        {opts.map(([value, text, hint]) => (
          <Segment key={value} selected={effort === value} onSelect={() => setEffort(value)}
            label={text} hint={hint} ariaLabel={`${text}, ${hint}`} />
        ))}
      </div>
    </div>
  );
}

export function CreateModal({ isOpen, initialKind = 'habit', presetWeekDays, presetName, onClose, onSaveTask, onSaveActivity, language = 'en-US', evolutionStage = 'rookie', activitiesCount = 0, activitiesCap = 2, capIsDemoBoundary = false, onUnlock, edicao }: CreateModalProps) {
  const isPt = language === 'pt-BR';
  const t = useTranslation(language);

  /* Hábito = TODO DIA (sempre no Hoje). Tarefa = pontual OU em dias específicos
     (a cada X dias, dias da semana). A tarefa em dias específicos é gravada como
     atividade com `schedule`; o Hoje a mostra só nos dias dela (14/10/2026). */
  /* O TIPO vem do "+" (escolhedor) e NÃO muda com o modal aberto (dono, 29/11/2026). */
  const kind: 'habit' | 'task' = initialKind === 'task' ? 'task' : 'habit';
  /* "Uma vez" (checkbox do Quando): tarefa pontual. Desmarcado = dias da semana (ou o schedule do quick-add). */
  const [oneTime, setOneTime] = useState(edicao?.umaVez ?? false);
  const chaveEdicao = chaveDoItem(edicao?.campos);
  useEffect(() => { if (isOpen) setOneTime(edicao?.umaVez ?? false); }, [isOpen, chaveEdicao, edicao?.umaVez]);
  const diasEditaveis = edicao?.diasEditaveis !== false;
  const isSingleExecution = kind === 'task' && oneTime;
  // Captura rápida: uma linha vira o formulário inteiro. Não é enfeite — se
  // cadastrar custa três telas, a pessoa para de cadastrar, e um app de tarefas
  // onde ninguém cadastra não é usado errado, é desinstalado.
  const [quickText, setQuickText] = useState('');
  // Último texto que o parser já aplicou: evita reaplicar (e apagar os chips) no blur.
  const appliedQuick = useRef('');
  const [quickTokens, setQuickTokens] = useState<string[]>([]);
  // O formulário inteiro atrás de UMA divulgação. Antes conviviam abertos a
  // captura rápida, o formulário e um segundo accordion de passos/alarme.

  const {
    name, setName,
    category, setCategory,
    steps, setSteps,
    effort, setEffort,
    hasStart, setHasStart,
    startDate, setStartDate,
    buildStartDate,
    hasDeadline, setHasDeadline,
    deadlineDate, setDeadlineDate,
    deadlineTime, setDeadlineTime,
    selectedPreset,
    customAlarmTime,
    handlePresetClick,
    handleCustomTimeChange,
    handleAddStep,
    handleUpdateStepLabel,
    handleDeleteStep,
    buildAlarm,
    buildDeadline,
  } = useItemForm({ isOpen, initialData: edicao?.campos });

  const sched = useHabitSchedule({ isOpen, initial: edicao?.agenda });
  // Convite do fim de semana: na CRIAÇÃO os dias já vêm marcados (depois do reset do hook, que roda antes na ordem dos efeitos).
  useEffect(() => { if (isOpen && !edicao && presetWeekDays) sched.setWeekDays([...presetWeekDays]); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);
  useEffect(() => { if (isOpen && !edicao && presetName) { setName(presetName); setQuickText(presetName); appliedQuick.current = presetName; } // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, presetName]);

  // Nudge de tarefa mínima (utils/taskSuggestions.ts): o gargalo do modelo de
  // Fogg é Habilidade, não Motivação.
  const minHint = minimumViableHint(name, isPt ? 'pt-BR' : 'en-US');

  // Tarefa avulsa (`isSingleExecution`) NUNCA bate no teto — D-12: ela é o uso
  // espontâneo, e no desenho antigo custava a mesma cota de um hábito.
  // Só o HÁBITO (todo dia) gasta cota; a tarefa em dias específicos também não (dono, 14/10/2026).
  const isAtCap = !edicao && kind === 'habit' && Number.isFinite(activitiesCap) && activitiesCount >= activitiesCap; // teto infinito = sem teto (nunca imprime "até Infinity")
  const isBlocked = isAtCap;
  const currentEmoji = category ? CATEGORY_ICONS[category] : '';
  /** D-119: nada se CRIA sem o jogador escolher; na edição, item antigo sem categoria segue como está. */
  const faltaCategoria = !edicao && !category;
  /** Sem dia marcado e sem "Uma vez" não há quando: Salvar fica bloqueado. */
  const quandoInvalido = kind === 'task' && !isSingleExecution && diasEditaveis && !sched.isValid;
  /* O alarme por antecedência ("1h antes") não tem horário no campo: sem isto, salvar a edição o apagaria. */
  const alarmeDaTarefa = () => buildAlarm() ?? (edicao && selectedPreset ? { type: selectedPreset } : undefined);

  const handleSave = () => {
    if (!name.trim() || faltaCategoria) return;

    const nowIso = new Date().toISOString();
    if (isSingleExecution) {
      onSaveTask({
        name,
        category: category as ActivityCategory,
        emoji: currentEmoji,
        steps: steps.length > 0 ? steps : undefined,
        deadline: buildDeadline(),
        alarm: alarmeDaTarefa(),
        effort,
        startDate: buildStartDate(),
        ...(edicao ? {} : { status: 'open' as const, createdAt: nowIso }),
        lastTouchedAt: nowIso,
      });
    } else {
      // HÁBITO = todo dia, sem perguntar. Só a TAREFA lê o Quando (dias marcados).
      const isHabit = kind === 'habit';
      if (!isHabit && diasEditaveis && !sched.isValid) {
        return;
      }
      // Editando hábito, ou sem edição de dias, a agenda original fica (renomear não pode zerá-la).
      const mantida = edicao && (isHabit || !diasEditaveis) ? normalizeSchedule(edicao.agenda ?? {}) : undefined;
      const schedule: Schedule = mantida ?? (isHabit ? { kind: 'weekdays', days: [0, 1, 2, 3, 4, 5, 6] } : sched.buildSchedule());
      onSaveActivity({
        name,
        category: category as ActivityCategory,
        emoji: currentEmoji,
        steps,
        weekDays: mantida ? weekDaysForSchedule(mantida) : isHabit ? [0, 1, 2, 3, 4, 5, 6] : sched.buildWeekDays(),
        alarm: customAlarmTime ? { time: customAlarmTime } : undefined,
        schedule,
        anchor: kind === 'habit' || edicao ? sched.buildAnchor() : undefined,
      });
    }
    onClose();
  };

  /**
   * Aplica o que o parser entendeu ao formulário. Nada é salvo aqui: o usuário
   * VÊ o nome e os chips do que foi reconhecido antes de confirmar. Parsing
   * invisível que erra é como o app perde a confiança dele.
   */
  const catApi = useRef({ open: false, close: () => {} });
  const applyQuickAdd = () => {
    const raw = quickText.trim();
    // O campo agora É o nome: reaplicar o texto já aplicado apagaria os chips.
    if (!raw || raw === appliedQuick.current) return;
    const parsed: QuickAddResult = parseQuickAdd(raw, {
      now: new Date(),
      language: isPt ? 'pt-BR' : 'en',
    });
    // Hábito é todo dia: data ou repetição no texto não mudam nada, e o texto fica inteiro no nome.
    const ignoraQuando = kind === 'habit' && Boolean(parsed.schedule || parsed.date);
    const nome = ignoraQuando ? raw : parsed.name;
    setName(nome);
    if (parsed.category) setCategory(parsed.category);
    if (parsed.effort) setEffort(parsed.effort);
    if (kind === 'task' && parsed.schedule) {
      setOneTime(false);
      sched.applySchedule(parsed.schedule);
    } else if (kind === 'task' && parsed.date) {
      setOneTime(true);
      // Data solta é "quando pretendo fazer", não prazo: é o que traz a tarefa
      // para o Hoje. Quem quiser prazo marca o prazo, que é outra decisão.
      setHasStart(true);
      setStartDate(parsed.date);
    }
    if (parsed.time) handleCustomTimeChange(parsed.time);
    setQuickTokens(ignoraQuando ? [] : parsed.tokens);
    setQuickText(nome);
    appliedQuick.current = nome.trim();
  };

  /** O nome acompanha o que está digitado (salvar sem blur funciona; apagar zera). */
  const onQuickChange = (value: string) => {
    setQuickText(value);
    setName(value.trim() ? value : '');
    if (!value.trim()) {
      setQuickTokens([]);
      appliedQuick.current = '';
    }
  };

  // Habit e Task: tudo visível (sem 'Mais opções'), um só campo de nome (a captura).

  const txt = {
    oneTime: tx('Uma vez', 'One-time'),
    quandoHint: tx('Marque ao menos um dia ou "Uma vez".', 'Pick at least one day or "One-time".'),
    onDays: tx('Dias específicos', 'Specific days'),
    frequency: tx('Quando', 'When'),
    when: tx('Quando pretendo fazer', 'When I plan to do it'),
    whenHint: tx('Só o "quando" traz a tarefa para o Hoje.', 'Only the "when" brings the task into Today.'),
    deadline: tx('Prazo', 'Deadline'),
    alarm: tx('Alarme', 'Alarm'),
    before: tx('antes', 'before'),
    cancel: tx('Cancelar', 'Cancel'),
    save: tx('Salvar', 'Save'),
    limitReached: tx('Limite atingido', 'Limit reached'),
    demoCapHint: isPt
      ? `Modo grátis: até ${activitiesCap} hábitos ativos. Tarefas (pontuais ou em dias específicos) continuam sem limite; `
        + 'evoluir com seu próprio Soulmon é o que aumenta esse teto.'
      : `Free mode: up to ${activitiesCap} active habits. Tasks (one-off or on specific days) stay unlimited; `
        + 'evolving your own Soulmon is what raises this ceiling.',
    /* §385: o limite fora da conta grátis (teto do estágio), em texto VISÍVEL — antes só no `title`. */
    stageCapHint: isPt
      ? `Neste estágio, até ${activitiesCap} hábitos diários ativos. Tarefas (pontuais ou em dias específicos) continuam sem limite.`
      : `At this stage, up to ${activitiesCap} active daily habits. Tasks (one-off or on specific days) stay unlimited.`,
    projectSteps: tx('Projeto é grande demais para uma linha só. Que tal quebrar em passos?', 'A project is too big for a single line. How about breaking it into steps?'),
    openSteps: tx('Adicionar passos', 'Add steps'),
  };

  // Editar: UMA caixa aberta por vez (o passo do nível ou o "Excluir?"); a que abre fecha a outra (SPEC-v4, Wireframe C).
  const [caixa, setCaixa] = useState<CaixaAberta>(null);
  const passoAberto = caixa === 'passo';
  const motivoRef = useRef<HTMLParagraphElement>(null);
  const excluirRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (caixa === 'excluir') excluirRef.current?.focus(); }, [caixa]);
  const salvarBloqueado = !name.trim() || faltaCategoria || quandoInvalido || isBlocked;

  const footer = (
    <>
      {/* O botão desabilitado explica o limite, mas não oferece a saída —
          é aqui, com a tarefa já escrita, que a compra faz sentido. */}
      {isAtCap && capIsDemoBoundary && onUnlock && (
        <div style={{ marginBottom: 10 }}>
          <UnlockNudge language={language} reason="task-limit" onOpen={onUnlock} />
        </div>
      )}
      <div className="sm2-acoes">
        <button
          type="button"
          onClick={passoAberto ? () => motivoRef.current?.focus() : handleSave}
          disabled={salvarBloqueado}
          aria-disabled={passoAberto || undefined}
          style={{ ...sm2Button('primary', salvarBloqueado || passoAberto) }}
          aria-describedby={passoAberto ? 'sm-create-passo-motivo' : isAtCap ? 'sm-create-cap-hint' : undefined}
        >
          {isAtCap ? txt.limitReached : txt.save}
        </button>
        <button type="button" onClick={onClose} style={{ ...sm2Button('outline') }}>{txt.cancel}</button>
      </div>
      {passoAberto && (
        <p id="sm-create-passo-motivo" ref={motivoRef} tabIndex={-1} data-create-passo-motivo style={{ ...sm2Hint, margin: '8px 0 0', outline: 'none' }}>
          {tx('Salve ou cancele o passo para continuar.', 'Save or cancel the step to continue.')}
        </p>
      )}
      {faltaCategoria && name.trim() && !isAtCap && (
        <p data-create-cat-hint style={{ ...sm2Hint, margin: '8px 0 0' }}>{tx('Escolha uma categoria para salvar.', 'Pick a category to save.')}</p>
      )}
      {isAtCap && (
        <p id="sm-create-cap-hint" data-create-cap-hint style={{ ...sm2Hint, margin: '8px 0 0' }}>
          {capIsDemoBoundary ? txt.demoCapHint : txt.stageCapHint}
        </p>
      )}
    </>
  );

  return (
    <ModalSheet
      open={isOpen}
      dismissOnBackdrop={false} /* formulário com texto digitado */
      placement="center" /* pop-up central (SPEC-v4 §2, dono 06/12/2026) */
      titulo="inline"
      maxWidth={420}
      fundoVazio
      sobreTelas={Boolean(edicao)} /* a edição abre também de dentro do `View all` */
      title={edicao
        ? (isPt ? (kind === 'task' ? 'Editar tarefa' : 'Editar hábito') : (kind === 'task' ? 'Edit task' : 'Edit habit'))
        : (isPt ? (kind === 'task' ? 'Nova tarefa' : 'Novo hábito') : (kind === 'task' ? 'New task' : 'New habit'))}
      onClose={() => { if (caixa) setCaixa(null); else if (catApi.current.open) catApi.current.close(); else onClose(); }}
      language={language}
      footer={footer}
    >
      {/* Um filho só: o respiro do topo/rodapé e o gap entre seções são tokens do CSS (`.sm2-nova-corpo`). */}
      <CaixaAbertaContext.Provider value={{ aberta: caixa, abrir: setCaixa }}>
      <div className="sm2-nova-corpo" data-edit-corpo={edicao?.onDelete ? 'excluir' : undefined}>
      {edicao?.topo}
      {/* 1. CAPTURA RÁPIDA — o caminho primário. Na edição o mesmo campo é só o nome (o parser não reescreve o que já existe). */}
      <div className="sm2-nova-nome">
        <TipoIcon kind={kind} />
        {edicao ? (
          <Field id="sm-edit-name" type="text" autoComplete="off" aria-label={tx('Nome', 'Name')} value={name} maxLength={60}
            onChange={(e) => setName(e.target.value)} placeholder={categoryExample(category ?? 'sono', isPt)} />
        ) : <Field
          id="sm-quick-add"
          type="text"
          autoComplete="off"
          aria-label={tx('Captura rápida', 'Quick add')}
          value={quickText}
          maxLength={60}
          onChange={(e) => onQuickChange(e.target.value)}
          onBlur={applyQuickAdd}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyQuickAdd(); } }}
          placeholder={categoryExample(category ?? 'sono', isPt)}
        />}
      </div>
      {edicao?.nivel}

      {/* O que foi entendido (chips da captura e a dica). O nome vive no próprio campo;
          não há campo Name duplicado (spec 3.1b). */}
      {!edicao && name.trim() && (quickTokens.length > 0 || minHint) && (
        <div>
          {quickTokens.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {quickTokens.map((tk, i) => (
                <span key={`${tk}-${i}`} style={{ ...sm2Tag, color: 'var(--sm2-primary-ink)' }}>{tk}</span>
              ))}
            </div>
          )}
          {minHint && <p style={sm2Hint}>{minHint}</p>}
        </div>
      )}

      {/* 2. O formulário inteiro, sempre aberto (sem More/Fewer options). */}
      <div>
        {(
          <div className="sm2-nova-form">
            <CategoryChips dropdown apiRef={catApi} category={category} setCategory={setCategory} isPt={isPt} />

            {/* QUANDO — 7 quadrados Dom→Sáb (desmarcados na criação), "Marcar todos" ao lado
                do título e "Uma vez" abaixo, que desliga os quadrados. */}
            {kind === 'task' && (diasEditaveis || isSingleExecution) && (
            <div data-quando>
              {sched.kind === 'weekdays' || isSingleExecution ? (
                <QuandoDias sched={sched} language={language} disabled={isSingleExecution} />
              ) : (
                <HabitScheduleFields sched={sched} language={language} />
              )}
              {(!edicao || edicao.converte) && (
                <CheckRow checked={isSingleExecution} onChange={setOneTime}>
                  {txt.oneTime}
                </CheckRow>
              )}
              {quandoInvalido && <p data-quando-hint style={sm2Hint}>{txt.quandoHint}</p>}
            </div>
            )}

            {kind === 'habit' && <HabitAnchorFields sched={sched} language={language} />}

            {isSingleExecution && (
              <>
                <div>
                  <EffortFields effort={effort} setEffort={setEffort} isPt={isPt} />
                  {/* Sugestão, nunca obrigação: projeto sem passos continua salvável. */}
                  {effort === 3 && steps.length === 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
                      <span style={{ ...sm2Hint, margin: 0, flex: 1, minWidth: 180 }}>{txt.projectSteps}</span>
                      <button type="button" onClick={handleAddStep} style={{ ...sm2Button('ghost', false, 'sm'), padding: '0 8px', minWidth: 44 }}>
                        {txt.openSteps}
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <CheckRow checked={hasStart} onChange={(v) => { setHasStart(v); if (v && !startDate) setStartDate(todayIso()); }}>
                    {txt.when}
                  </CheckRow>
                  {hasStart && (
                    <Field type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                      aria-label={txt.when} />
                  )}
                  <HintTip language={language} label={tx('Sobre o "quando"', 'About the "when"')}>{txt.whenHint}</HintTip>
                </div>

                <div>
                  <CheckRow checked={hasDeadline} onChange={setHasDeadline}>{txt.deadline}</CheckRow>
                  {hasDeadline && (
                    <div style={{ display: 'flex', gap: 10 }}>
                      <Field type="date" value={deadlineDate} aria-label={tx('Data do prazo', 'Deadline date')}
                        onChange={(e) => setDeadlineDate(e.target.value)} />
                      <Field type="time" value={deadlineTime} aria-label={tx('Hora do prazo', 'Deadline time')}
                        onChange={(e) => setDeadlineTime(e.target.value)} />
                    </div>
                  )}
                </div>
              </>
            )}

            <StepsFields steps={steps} isPt={isPt} onAdd={handleAddStep}
              onLabel={handleUpdateStepLabel} onDelete={handleDeleteStep} />

            <div>
              <label style={sm2Label} htmlFor="sm-create-alarm">
                {isSingleExecution ? txt.alarm : kind === 'habit' ? txt.frequency : tx('Horário (opcional)', 'Time (optional)')}
              </label>
              {isSingleExecution && hasDeadline && (
                <div role="radiogroup" aria-label={txt.alarm} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  {(['2h', '1h', '30min'] as const).map(preset => (
                    <Segment key={preset} selected={selectedPreset === preset}
                      onSelect={() => handlePresetClick(preset)} label={`${preset} ${txt.before}`} />
                  ))}
                </div>
              )}
              <Field id="sm-create-alarm" type="time" value={customAlarmTime}
                onChange={(e) => handleCustomTimeChange(e.target.value)} />
            </div>

            {/* Recompensa da categoria, abaixo das configurações (spec 3.3, 29/11/2026). */}
            {category && <StrengthensLine category={category} isPt={isPt} />}
          </div>
        )}
      </div>
      {edicao?.onDelete && (caixa === 'excluir' ? (
        <section data-excluir-caixa aria-label={isPt ? 'Excluir' : 'Delete'} style={{ display: 'grid', gap: 10, padding: '12px 0 4px' }}>
          <p ref={excluirRef} tabIndex={-1} style={{ ...sm2Text, margin: 0, fontWeight: 600, outline: 'none' }}>
            {kind === 'task'
              ? (isPt ? 'Excluir esta tarefa? Ela some.' : 'Delete this task? It is removed.')
              : (isPt ? 'Excluir este hábito? O histórico dele some.' : 'Delete this habit? Its history is removed.')}
          </p>
          <div className="sm2-acoes">
            <button type="button" data-excluir-confirmar onClick={edicao.onDelete} style={sm2Button('danger')}>{isPt ? 'Excluir' : 'Delete'}</button>
            <button type="button" data-excluir-manter onClick={() => setCaixa(null)} style={sm2Button('outline')}>{isPt ? 'Manter' : 'Keep'}</button>
          </div>
        </section>
      ) : (
        <button type="button" data-excluir-link onClick={() => setCaixa('excluir')}
          style={{ ...sm2Button('quiet'), width: '100%', minHeight: 44, color: 'var(--sm2-danger-ink)' }}>
          {kind === 'task' ? (isPt ? 'Excluir tarefa' : 'Delete task') : (isPt ? 'Excluir hábito' : 'Delete habit')}
        </button>
      ))}
      </div>
      </CaixaAbertaContext.Provider>
    </ModalSheet>
  );
}
