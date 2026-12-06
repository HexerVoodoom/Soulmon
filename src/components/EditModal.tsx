/**
 * EDITAR HÁBITO / TAREFA REPETIDA (a `Activity`). Dono, 29/11/2026: o editar é o MESMO formulário do criar (`CreateModal`);
 * aqui só se decide o tipo (hábito = todo dia; dias específicos = tarefa), o preenchimento e a ficha do hábito no topo.
 */
import { CreateModal } from './CreateModal';
import { SM2_SHADOW_CARD } from './form/FormKit';
import { HabitConstancy } from './HabitConstancy';
import { NivelNoEditar } from './NivelNoEditar';
import type { PassoNivel } from '../utils/habitoNivel';
import { activityBucket } from '../utils/atividadesLista';
import { normalizeSchedule, type HabitAnchor, type Schedule } from '../types/taskModel';
import type { ItemFormInitialData } from '../hooks/useItemForm';
import type { HabitRhythm } from '../utils/habitRhythm';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';

interface Step {
  id: string;
  label: string;
  completed: boolean;
}

type DadosDaTarefa = Parameters<Parameters<typeof CreateModal>[0]['onSaveTask']>[0];

interface EditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    name: string;
    category: string;
    emoji: string;
    steps: Step[];
    /** Escrito junto de `schedule`: é o campo que o widget Android e o app de
     *  desktop leem, e nenhum dos dois carrega o motor de recorrência novo. */
    weekDays: number[];
    alarm?: { time: string };
    schedule?: Schedule;
    anchor?: HabitAnchor;
  }) => void;
  /** Marcaram "Uma vez": a atividade vira tarefa pontual. Ausente = a opção não aparece. */
  onConvertToTask?: (data: DadosDaTarefa) => void;
  onDelete?: () => void;
  /** O botãozinho de editar do nível (atributo e observação do nível atual). */
  onNivelChange?: (passos: PassoNivel[]) => void;
  /** A FICHA do hábito (janela de 7, maturidade, escudos), num card no topo. */
  rhythm?: HabitRhythm;
  now?: Date;
  hideMetrics?: boolean;
  initialData?: {
    id?: string;
    name: string;
    category: string;
    emoji: string;
    steps?: Step[];
    weekDays?: number[];
    alarm?: { time: string };
    schedule?: Schedule;
    anchor?: HabitAnchor;
    level?: 1 | 2 | 3;
    levelPassos?: PassoNivel[];
  };
  language?: Language;
  canEditWeekdays?: boolean; // Se a atividade foi criada quando podia selecionar dias
}

export function EditModal({
  isOpen, onClose, onSave, onConvertToTask, onDelete, onNivelChange, initialData, language = 'en-US', canEditWeekdays = true,
  rhythm, now, hideMetrics = false,
}: EditModalProps) {
  const isPt = language === 'pt-BR';
  const kind = initialData && activityBucket(initialData) === 'scheduled' ? 'task' : 'habit';
  const campos: ItemFormInitialData | undefined = initialData && {
    ...initialData,
    alarm: initialData.alarm?.time ? { type: 'custom', time: initialData.alarm.time } : undefined,
  };

  return (
    <CreateModal
      isOpen={isOpen}
      initialKind={kind}
      onClose={onClose}
      onSaveActivity={onSave}
      onSaveTask={(data) => onConvertToTask?.(data)}
      language={language}
      edicao={{
        campos,
        agenda: initialData,
        umaVez: false,
        converte: Boolean(onConvertToTask),
        diasEditaveis: canEditWeekdays,
        onDelete,
        nivel: initialData && onNivelChange && (initialData.level ?? 1) > 1
          ? <NivelNoEditar key={`${initialData.level}-${initialData.levelPassos?.length ?? 0}`} habito={initialData} language={language} onChange={onNivelChange} />
          : undefined,
        topo: rhythm && initialData ? (
          <section
            aria-label={tx('Ficha do hábito', 'Habit card')}
            style={{
              backgroundColor: 'var(--sm2-surface)', border: '1px solid var(--sm2-line)',
              borderRadius: 'var(--sm2-radius-md)', padding: 12, boxShadow: SM2_SHADOW_CARD,
            }}
          >
            <HabitConstancy
              rhythm={rhythm}
              schedule={normalizeSchedule(initialData)}
              now={now ?? new Date()}
              language={language}
              hideMetrics={hideMetrics}
            />
          </section>
        ) : undefined,
      }}
    />
  );
}
