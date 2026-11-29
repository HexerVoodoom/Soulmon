import { useEffect, useId, useRef, useState, type KeyboardEvent, type MutableRefObject } from 'react';
import { ACTIVITY_CATEGORIES } from '../types/categories';
import { Icon } from './ui/Icon';
import { categoryIconArt } from '../assets/soulmon/icons/categories';
import { PowerIcon, HarmonyIcon, BenevolenceIcon } from './AlignmentIcons';
import { InfoTip } from './ui/InfoTip';
import {
  CATEGORY_ATTRIBUTES, ATTR_INK, ATTR_LABEL,
  ActivityCategory, type BranchType, type AttributePoints,
} from '../types/attributes';
import { CATEGORY_ICONS, CATEGORY_ICON_NAME, categoryLabel } from '../types/category-icons';
import { Language, useTranslation } from '../utils/i18n';
import { WEEKDAY_INDEXES, weekdayFull, weekdayShort } from '../utils/weekdays';
import { ROUTINE_PRESETS, presetDeRotina, type RoutinePreset } from '../types/taskModel';
import {
  CheckRow, Chip, Field, ModalSheet, Segment, sm2Button, sm2Hint, sm2Label,
} from './form/FormKit';
import { DaySquares, type WeekDay } from './DaySquares';
import { ESCOLHEDOR_ICON_ART } from '../assets/soulmon/icones-ui/interacao';
import {
  useItemForm, useHabitSchedule, anchorSentence, todayIso,
  type Step, type ScheduleKind,
} from '../hooks/useItemForm';
import { UnlockNudge } from './UnlockAccountModal';
import { sm2Tag } from './TaskMeta';
import { minimumViableHint } from '../utils/taskSuggestions';
import { parseQuickAdd, type QuickAddResult } from '../utils/quickAdd';
import { categoryExample } from '../utils/categoryExamples';
import type { Effort, HabitAnchor, Schedule } from '../types/taskModel';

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
  /** Tipo inicial escolhido no atalho “+”; continua alterável no formulário. */
  initialKind?: 'task' | 'habit';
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

export function HabitScheduleFields({ sched, language }: { sched: HabitScheduleState; language: Language }) {
  const isPt = language === 'pt-BR';
  /** Qual preset descreve a seleção atual — `null` quando é personalizada. */
  const presetAtual = presetDeRotina(sched.weekDays);
  /** A grade só é escondida quando um preset descreve a escolha. Quem está
   *  editando algo personalizado abre com a grade JÁ aberta, senão o controle
   *  esconderia a própria configuração da pessoa. */
  const [gradeAberta, setGradeAberta] = useState(false);
  const t = {
    repeat: isPt ? 'Repetição' : 'Repeat',
    weekdays: isPt ? 'Dias da semana' : 'Weekdays',
    timesPerWeek: isPt ? 'N× por semana' : 'N× per week',
    everyNDays: isPt ? 'A cada N dias' : 'Every N days',
    timesHelp: isPt
      ? 'Você escolhe os dias na hora — um dia ruim é uma remarcação, não uma falha.'
      : 'You pick the days as you go — a bad day is a reschedule, not a failure.',
    diario: isPt ? 'Todo dia' : 'Every day',
    uteis: isPt ? 'Dias úteis' : 'Weekdays',
    leve: isPt ? 'Leve' : 'Light',
    personalizar: isPt ? 'Personalizar' : 'Customize',
    levePista: isPt ? 'Seg · Qua · Sex' : 'Mon · Wed · Fri',
    uteisPista: isPt ? 'Seg a Sex' : 'Mon to Fri',
    fromCompletion: isPt ? 'Contar de quando eu concluir' : 'Count from when I complete it',
    fromCompletionOn: isPt ? 'Nunca acumula atrasadas.' : 'It never piles up overdue copies.',
    fromCompletionOff: isPt
      ? 'Se você pular uma, a próxima já nasce atrasada.'
      : 'If you skip one, the next is already late.',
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

      {/* PRESETS DE ROTINA (P4) — três escolhas de um toque no lugar de uma
          decisão de sete partes. A pesquisa do dossiê é conclusiva: ninguém
          planeja a semana num app de hábito, e nenhum benchmark resolve isso
          com um planejador; todos resolvem com preset na criação.
          A grade completa NÃO sumiu — ela fica atrás de "Personalizar", e
          abre sozinha quando os dias escolhidos não são nenhum preset (é o
          caso de quem está editando algo que já era personalizado). */}
      {sched.kind === 'weekdays' && (
        <div>
          <div role="group" aria-label={t.repeat} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(['diario', 'uteis', 'leve'] as RoutinePreset[]).map(nome => (
              <Chip
                key={nome}
                selected={presetAtual === nome}
                onToggle={() => { sched.setWeekDays([...ROUTINE_PRESETS[nome]]); setGradeAberta(false); }}
                title={nome === 'uteis' ? t.uteisPista : nome === 'leve' ? t.levePista : t.diario}
                ariaLabel={t[nome]}
                style={{ padding: '0 12px' }}
              >
                {/* Chip de escolha com a PISTA em 2ª linha (canvas
                    `CriarAtividade`: "Weekdays / Mon to Fri") — em tinta,
                    12/400, nunca alfa. */}
                <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2, textAlign: 'left' }}>
                  {t[nome]}
                  {nome !== 'diario' && (
                    <span style={{ fontSize: 'var(--sm2-text-xs)', fontWeight: 400, color: presetAtual === nome ? 'var(--sm2-primary-ink)' : 'var(--sm2-muted)' }}>
                      {nome === 'uteis' ? t.uteisPista : t.levePista}
                    </span>
                  )}
                </span>
              </Chip>
            ))}
            <Chip
              selected={gradeAberta || presetAtual === null}
              onToggle={() => setGradeAberta(v => !v)}
              title={t.personalizar}
              ariaLabel={t.personalizar}
              style={{ padding: '0 12px' }}
            >
              {t.personalizar}
            </Chip>
          </div>

          {(gradeAberta || presetAtual === null) && (
            <div
              role="group"
              aria-label={t.weekdays}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, marginTop: 10 }}
            >
              {WEEKDAY_INDEXES.map(index => (
                <Chip
                  key={index}
                  selected={sched.weekDays.includes(index)}
                  onToggle={() => sched.toggleWeekDay(index)}
                  title={weekdayFull(index, language)}
                  ariaLabel={weekdayFull(index, language)}
                  style={{ padding: 0, minWidth: 44 }}
                >
                  {weekdayShort(index, language)}
                </Chip>
              ))}
            </div>
          )}
        </div>
      )}

      {sched.kind === 'timesPerWeek' && (
        <div>
          <div role="radiogroup" aria-label={isPt ? 'Vezes por semana' : 'Times per week'} style={{ display: 'flex', gap: 6 }}>
            {[1, 2, 3, 4, 5, 6, 7].map(n => (
              <Segment
                key={n}
                selected={sched.timesPerWeek === n}
                onSelect={() => sched.setTimesPerWeek(n)}
                ariaLabel={`${n}× ${isPt ? 'por semana' : 'per week'}`}
                label={<span className="sm2-num">{n}×</span>}
              />
            ))}
          </div>
          <HintTip language={language} label={isPt ? 'Sobre os dias da semana' : 'About the weekly days'}>{t.timesHelp}</HintTip>
        </div>
      )}

      {sched.kind === 'everyNDays' && (
        <div>
          <label style={sm2Label} htmlFor="sm-every-n">{isPt ? 'Intervalo (dias)' : 'Interval (days)'}</label>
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
          <HintTip language={language} label={isPt ? 'Sobre contar da conclusão' : 'About counting from completion'}>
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
  const label = isPt ? 'Âncora (opcional)' : 'Anchor (optional)';
  const afterPh = isPt ? 'Depois do café da manhã' : 'After breakfast';
  const wherePh = isPt ? 'Na mesa da cozinha' : 'At the kitchen table';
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
function CategorySelect({ category, setCategory, isPt, apiRef }: { category: ActivityCategory; setCategory: (c: ActivityCategory) => void; isPt: boolean; apiRef?: MutableRefObject<{ open: boolean; close: () => void }> }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const uid = useId();
  const listId = `${uid}-lista`;
  const label = isPt ? 'Categoria' : 'Category';
  useEffect(() => {
    if (!open) return undefined;
    const fora = (e: PointerEvent) => { if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', fora);
    return () => document.removeEventListener('pointerdown', fora);
  }, [open]);
  // O Escape do diálogo (captura no document) fecha a folha antes de qualquer handler daqui: o dono da folha pergunta a esta ref se há lista aberta.
  useEffect(() => { if (apiRef) apiRef.current = { open, close: () => setOpen(false) }; }, [apiRef, open]);
  const abrir = () => { setActive(Math.max(0, CATEGORIES.indexOf(category))); setOpen(true); };
  const escolher = (c: ActivityCategory) => { setCategory(c); setOpen(false); triggerRef.current?.focus(); };
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape' && open) { e.stopPropagation(); e.preventDefault(); setOpen(false); triggerRef.current?.focus(); return; }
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
        <CatIcon cat={category} isPt={isPt} selected />
        <span className="sm2-cat-select__nome">{categoryLabel(category, isPt)}</span>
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
  category: ActivityCategory;
  setCategory: (c: ActivityCategory) => void;
  isPt: boolean;
  /** Dono (24/11/2026): na criação a categoria é um drop-down; as telas de edição seguem com os chips. */
  dropdown?: boolean;
  apiRef?: MutableRefObject<{ open: boolean; close: () => void }>;
}) {
  if (dropdown) return <CategorySelect category={category} setCategory={setCategory} isPt={isPt} apiRef={apiRef} />;
  return (
    <div className="sm2-nova-cat">
      <label style={{ ...sm2Label, marginBottom: 0 }}>{isPt ? 'Categoria' : 'Category'}</label>
      <div role="group" aria-label={isPt ? 'Categoria' : 'Category'} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {CATEGORIES.map(cat => (
          <Chip key={cat} selected={category === cat} onToggle={() => setCategory(cat)} style={{ padding: '0 12px' }}>
            {categoryIconArt(cat)
              ? <img data-cat-icon={cat} src={categoryIconArt(cat)} alt={categoryLabel(cat, isPt)} width={24} height={24} draggable={false} style={{ flexShrink: 0, objectFit: 'contain' }} />
              : <Icon name={CATEGORY_ICON_NAME[cat]} size={20} fill={category === cat ? 1 : 0} tone="inherit" />}
            {categoryLabel(cat, isPt)}
          </Chip>
        ))}
      </div>
      <StrengthensLine category={category} isPt={isPt} />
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

/** Os 3 valores (Poder/Harmonia/Benevolência) com ícone e cor do caminho. */
export function AttributePointsRow({ attributes, isPt }: { attributes: AttributePoints; isPt: boolean }) {
  const keys: BranchType[] = ['power', 'harmony', 'benevolence'];
  const Icons = { power: PowerIcon, harmony: HarmonyIcon, benevolence: BenevolenceIcon };
  return (
    <div data-testid="category-points" className="sm2-attr-box" style={sm2Hint}>
      {keys.map(a => {
        const AttrIcon = Icons[a];
        const label = isPt ? ATTR_LABEL[a].pt : ATTR_LABEL[a].en;
        const value = attributes[a];
        // Zero fica todo cinza (ícone, nome e número); positivo ganha a cor do
        // atributo em negrito; o +2 (o atributo dominante) vira destaque em pílula.
        const state = value <= 0 ? 'zero' : value >= 2 ? 'high' : 'low';
        const tone = state === 'zero' ? 'var(--sm2-muted)' : ATTR_INK[a];
        return (
          <span
            key={a}
            data-attr={a}
            data-points={state}
            style={{
              color: tone,
              fontWeight: state === 'zero' ? 400 : 700,
              opacity: state === 'zero' ? 0.75 : 1,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              ...(state === 'high'
                ? { padding: '2px 8px', borderRadius: 999, boxShadow: `inset 0 0 0 1.5px ${ATTR_INK[a]}`, background: 'color-mix(in srgb, currentColor 14%, transparent)' }
                : null),
            }}
          >
            <AttrIcon size={18} color={tone} />
            {label}{' '}<span className="sm2-num">+{value}</span>
          </span>
        );
      })}
    </div>
  );
}

/** A arte própria de cada tipo (a mesma do escolhedor do "+") ao lado do nome: Hábito e Tarefa se distinguem pela forma (spec 3.4). */
function TipoRotulo({ tipo, texto }: { tipo: 'habit' | 'task'; texto: string }) {
  const arte = tipo === 'habit' ? ESCOLHEDOR_ICON_ART.habito : ESCOLHEDOR_ICON_ART.tarefa;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
      {arte && <img data-tipo-icone={tipo} src={arte} alt="" width={24} height={24} draggable={false} />}
      {texto}
    </span>
  );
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
        <label style={{ ...sm2Label, marginBottom: 0 }}>{isPt ? 'Passos (opcional)' : 'Steps (optional)'}</label>
        {/* `ghost sm` 44 (canvas): ação leve em ciano, sem borda. */}
        <button type="button" onClick={onAdd} style={{ ...sm2Button('ghost', false, 'sm'), padding: '0 8px' }}>
          <Icon name="add" size={20} />{isPt ? 'Adicionar' : 'Add'}
        </button>
      </div>
      {steps.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {steps.map((step, index) => (
            <div key={step.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="sm2-num" style={{ ...sm2Hint, margin: 0, flexShrink: 0 }}>{index + 1}.</span>
              <Field type="text" value={step.label} onChange={(e) => onLabel(step.id, e.target.value)}
                aria-label={`${isPt ? 'Passo' : 'Step'} ${index + 1}`}
                placeholder={`${isPt ? 'Passo' : 'Step'} ${index + 1}`} />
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
  const label = isPt ? 'Esforço' : 'Effort';
  const opts: Array<[Effort, string, string]> = [
    [1, isPt ? 'Rápida' : 'Quick', isPt ? 'minutos' : 'minutes'],
    [2, isPt ? 'Média' : 'Medium', isPt ? 'uma sentada' : 'one sitting'],
    [3, isPt ? 'Projeto' : 'Project', isPt ? 'vários dias' : 'several days'],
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

export function CreateModal({ isOpen, initialKind = 'habit', onClose, onSaveTask, onSaveActivity, language = 'en-US', evolutionStage = 'rookie', activitiesCount = 0, activitiesCap = 2, capIsDemoBoundary = false, onUnlock }: CreateModalProps) {
  const isPt = language === 'pt-BR';
  const t = useTranslation(language);

  /* Hábito = TODO DIA (sempre no Hoje). Tarefa = pontual OU em dias específicos
     (a cada X dias, dias da semana). A tarefa em dias específicos é gravada como
     atividade com `schedule`; o Hoje a mostra só nos dias dela (14/10/2026). */
  const [kind, setKind] = useState<'habit' | 'task'>(initialKind === 'task' ? 'task' : 'habit');
  /* "Uma vez" (checkbox do Quando): tarefa pontual. Desmarcado = dias da semana (ou o schedule do quick-add). */
  const [oneTime, setOneTime] = useState(false);
  const isSingleExecution = kind === 'task' && oneTime;
  const setIsSingleExecution = (single: boolean) => { setKind(single ? 'task' : 'habit'); setOneTime(single); };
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
  } = useItemForm({ isOpen });

  const sched = useHabitSchedule({ isOpen });

  // Nudge de tarefa mínima (utils/taskSuggestions.ts): o gargalo do modelo de
  // Fogg é Habilidade, não Motivação.
  const minHint = minimumViableHint(name, isPt ? 'pt-BR' : 'en-US');

  // Tarefa avulsa (`isSingleExecution`) NUNCA bate no teto — D-12: ela é o uso
  // espontâneo, e no desenho antigo custava a mesma cota de um hábito.
  // Só o HÁBITO (todo dia) gasta cota; a tarefa em dias específicos também não (dono, 14/10/2026).
  const isAtCap = kind === 'habit' && Number.isFinite(activitiesCap) && activitiesCount >= activitiesCap; // teto infinito = sem teto (nunca imprime "até Infinity")
  const isBlocked = isAtCap;
  const currentEmoji = CATEGORY_ICONS[category];
  /** Sem dia marcado e sem "Uma vez" não há quando: Salvar fica bloqueado. */
  const quandoInvalido = kind === 'task' && !isSingleExecution && !sched.isValid;

  const handleSave = () => {
    if (!name.trim()) return;

    const nowIso = new Date().toISOString();
    if (isSingleExecution) {
      onSaveTask({
        name,
        category,
        emoji: currentEmoji,
        steps: steps.length > 0 ? steps : undefined,
        deadline: buildDeadline(),
        alarm: buildAlarm(),
        effort,
        startDate: buildStartDate(),
        status: 'open',
        createdAt: nowIso,
        lastTouchedAt: nowIso,
      });
    } else {
      // HÁBITO = todo dia, sem perguntar. Só a TAREFA lê o Quando (dias marcados).
      const isHabit = kind === 'habit';
      if (!isHabit && !sched.isValid) {
        return;
      }
      const schedule: Schedule = isHabit ? { kind: 'weekdays', days: [0, 1, 2, 3, 4, 5, 6] } : sched.buildSchedule();
      onSaveActivity({
        name,
        category,
        emoji: currentEmoji,
        steps,
        weekDays: isHabit ? [0, 1, 2, 3, 4, 5, 6] : sched.buildWeekDays(),
        alarm: customAlarmTime ? { time: customAlarmTime } : undefined,
        schedule,
        anchor: kind === 'habit' ? sched.buildAnchor() : undefined,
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
    setName(parsed.name);
    if (parsed.category) setCategory(parsed.category);
    if (parsed.effort) setEffort(parsed.effort);
    if (parsed.schedule) {
      setKind('task');
      setOneTime(false);
      sched.applySchedule(parsed.schedule);
    } else if (parsed.date) {
      setIsSingleExecution(true);
      // Data solta é "quando pretendo fazer", não prazo: é o que traz a tarefa
      // para o Hoje. Quem quiser prazo marca o prazo, que é outra decisão.
      setHasStart(true);
      setStartDate(parsed.date);
    }
    if (parsed.time) handleCustomTimeChange(parsed.time);
    setQuickTokens(parsed.tokens);
    setQuickText(parsed.name);
    appliedQuick.current = parsed.name.trim();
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
    kindLabel: isPt ? 'Tipo' : 'Type',
    habit: isPt ? 'Hábito' : 'Habit',
    task: isPt ? 'Tarefa' : 'Task',
    kindHint: isPt
      ? 'Hábito: acontece todo dia e aparece sempre no Hoje. Tarefa: pontual ou em dias específicos, do seu jeito.'
      : 'Habit: happens every day and always shows in Today. Task: one-off or on specific days, your way.',
    oneTime: isPt ? 'Uma vez' : 'One-time',
    allDays: isPt ? 'Marcar todos' : 'Mark all',
    quandoHint: isPt ? 'Marque ao menos um dia ou "Uma vez".' : 'Pick at least one day or "One-time".',
    onDays: isPt ? 'Dias específicos' : 'Specific days',
    frequency: isPt ? 'Quando' : 'When',
    when: isPt ? 'Quando pretendo fazer' : 'When I plan to do it',
    whenHint: isPt ? 'Só o "quando" traz a tarefa para o Hoje.' : 'Only the "when" brings the task into Today.',
    deadline: isPt ? 'Prazo' : 'Deadline',
    alarm: isPt ? 'Alarme' : 'Alarm',
    before: isPt ? 'antes' : 'before',
    cancel: isPt ? 'Cancelar' : 'Cancel',
    save: isPt ? 'Salvar' : 'Save',
    limitReached: isPt ? 'Limite atingido' : 'Limit reached',
    demoCapHint: isPt
      ? `Modo grátis: até ${activitiesCap} hábitos ativos. Tarefas (pontuais ou em dias específicos) continuam sem limite; `
        + 'evoluir com seu próprio Soulmon é o que aumenta esse teto.'
      : `Free mode: up to ${activitiesCap} active habits. Tasks (one-off or on specific days) stay unlimited; `
        + 'evolving your own Soulmon is what raises this ceiling.',
    /* §385: o limite fora da conta grátis (teto do estágio), em texto VISÍVEL — antes só no `title`. */
    stageCapHint: isPt
      ? `Neste estágio, até ${activitiesCap} hábitos diários ativos. Tarefas (pontuais ou em dias específicos) continuam sem limite.`
      : `At this stage, up to ${activitiesCap} active daily habits. Tasks (one-off or on specific days) stay unlimited.`,
    projectSteps: isPt
      ? 'Projeto é grande demais para uma linha só. Que tal quebrar em passos?'
      : 'A project is too big for a single line. How about breaking it into steps?',
    openSteps: isPt ? 'Adicionar passos' : 'Add steps',
  };

  const footer = (
    <>
      {/* O botão desabilitado explica o limite, mas não oferece a saída —
          é aqui, com a tarefa já escrita, que a compra faz sentido. */}
      {isAtCap && capIsDemoBoundary && onUnlock && (
        <div style={{ marginBottom: 10 }}>
          <UnlockNudge language={language} reason="task-limit" onOpen={onUnlock} />
        </div>
      )}
      <div style={{ display: 'flex', gap: 12 }}>
        <button type="button" onClick={onClose} style={{ ...sm2Button('outline'), flex: 1 }}>{txt.cancel}</button>
        {/* Save com 1.4 do Cancel (canvas): o primário é o único e é o maior. */}
        <button
          type="button"
          onClick={handleSave}
          disabled={!name.trim() || quandoInvalido || isBlocked}
          style={{ ...sm2Button('primary', !name.trim() || quandoInvalido || isBlocked), flex: 1.4 }}
          aria-describedby={isAtCap ? 'sm-create-cap-hint' : undefined}
        >
          {isAtCap ? txt.limitReached : txt.save}
        </button>
      </div>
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
      moldura="dono"
      fundoVazio
      title={isPt ? (kind === 'task' ? 'Nova tarefa' : 'Novo hábito') : (kind === 'task' ? 'New task' : 'New habit')}
      onClose={() => { if (catApi.current.open) catApi.current.close(); else onClose(); }}
      language={language}
      footer={footer}
    >
      {/* Um filho só: o respiro do topo/rodapé e o gap entre seções são tokens do CSS (`.sm2-nova-corpo`). */}
      <div className="sm2-nova-corpo">
      {/* 1. CAPTURA RÁPIDA — o caminho primário. */}
      <div>
        <Field
          id="sm-quick-add"
          type="text"
          autoComplete="off"
          aria-label={isPt ? 'Captura rápida' : 'Quick add'}
          value={quickText}
          maxLength={60}
          onChange={(e) => onQuickChange(e.target.value)}
          onBlur={applyQuickAdd}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyQuickAdd(); } }}
          placeholder={categoryExample(category, isPt)}
        />
      </div>

      {/* O que foi entendido (chips da captura e a dica). O nome vive no próprio campo;
          não há campo Name duplicado (spec 3.1b). */}
      {name.trim() && (quickTokens.length > 0 || minHint) && (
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

            <div>
              <label style={sm2Label}>{txt.kindLabel}</label>
              <div role="radiogroup" aria-label={txt.kindLabel} style={{ display: 'flex', gap: 8 }}>
                <Segment selected={kind === 'habit'} onSelect={() => { setKind('habit'); setOneTime(false); }} label={<TipoRotulo tipo="habit" texto={txt.habit} />} />
                <Segment selected={kind === 'task'} onSelect={() => { setKind('task'); }} label={<TipoRotulo tipo="task" texto={txt.task} />} />
              </div>
              <HintTip language={language} label={isPt ? 'Hábito ou tarefa?' : 'Habit or task?'}>{txt.kindHint}</HintTip>
            </div>

            {/* QUANDO — 7 quadrados Dom→Sáb (desmarcados na criação), "Marcar todos" ao lado
                do título e "Uma vez" abaixo, que desliga os quadrados. */}
            {kind === 'task' && (
            <div data-quando>
              <div data-quando-titulo>
                <label style={{ ...sm2Label, marginBottom: 0 }}>{txt.frequency}</label>
                {sched.kind === 'weekdays' && (
                  <CheckRow
                    checked={sched.weekDays.length === 7}
                    disabled={isSingleExecution}
                    onChange={(v) => sched.setWeekDays(v ? [0, 1, 2, 3, 4, 5, 6] : [])}
                  >
                    {txt.allDays}
                  </CheckRow>
                )}
              </div>
              {sched.kind === 'weekdays' ? (
                <DaySquares
                  mode="multi"
                  language={language}
                  days={sched.weekDays as WeekDay[]}
                  onToggle={(d) => sched.toggleWeekDay(d)}
                  groupLabel={txt.frequency}
                  disabled={isSingleExecution}
                />
              ) : (
                <HabitScheduleFields sched={sched} language={language} />
              )}
              <CheckRow checked={isSingleExecution} onChange={(v) => (v ? setIsSingleExecution(true) : setOneTime(false))}>
                {txt.oneTime}
              </CheckRow>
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
                  <HintTip language={language} label={isPt ? 'Sobre o "quando"' : 'About the "when"'}>{txt.whenHint}</HintTip>
                </div>

                <div>
                  <CheckRow checked={hasDeadline} onChange={setHasDeadline}>{txt.deadline}</CheckRow>
                  {hasDeadline && (
                    <div style={{ display: 'flex', gap: 10 }}>
                      <Field type="date" value={deadlineDate} aria-label={isPt ? 'Data do prazo' : 'Deadline date'}
                        onChange={(e) => setDeadlineDate(e.target.value)} />
                      <Field type="time" value={deadlineTime} aria-label={isPt ? 'Hora do prazo' : 'Deadline time'}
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
                {isSingleExecution ? txt.alarm : kind === 'habit' ? txt.frequency : isPt ? 'Horário (opcional)' : 'Time (optional)'}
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
            <StrengthensLine category={category} isPt={isPt} />
          </div>
        )}
      </div>
      </div>
    </ModalSheet>
  );
}
