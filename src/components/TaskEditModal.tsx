/**
 * EDITAR TAREFA PONTUAL. Dono, 29/11/2026: o editar é o MESMO formulário do criar (`CreateModal`), com "Uma vez" marcado.
 */
import { CreateModal } from './CreateModal';
import type { Language } from '../utils/i18n';
import type { Effort } from '../types/taskModel';

type DadosDaAtividade = Parameters<Parameters<typeof CreateModal>[0]['onSaveActivity']>[0];

interface TaskEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    name: string;
    category: string;
    emoji: string;
    steps?: { id: string; label: string; completed: boolean }[];
    deadline?: { date: string; time: string };
    alarm?: { type: '2h' | '1h' | '30min' | 'custom'; time?: string };
    effort?: Effort;
    /** Quando pretendo fazer — só isto traz a tarefa para o Hoje. */
    startDate?: string;
    lastTouchedAt?: string;
  }) => void;
  /** Desmarcaram "Uma vez": a tarefa vira atividade repetida. Ausente = a opção não aparece. */
  onConvertToActivity?: (data: DadosDaAtividade) => void;
  onDelete?: () => void;
  initialData?: {
    id?: string;
    name: string;
    category: string;
    emoji: string;
    steps?: { id: string; label: string; completed: boolean }[];
    deadline?: { date: string; time: string };
    alarm?: { type: '2h' | '1h' | '30min' | 'custom'; time?: string };
    effort?: Effort;
    startDate?: string;
  };
  language?: Language;
}

export function TaskEditModal({
  isOpen,
  onClose,
  onSave,
  onConvertToActivity,
  onDelete,
  initialData,
  language = 'en-US',
}: TaskEditModalProps) {
  return (
    <CreateModal
      isOpen={isOpen}
      initialKind="task"
      onClose={onClose}
      onSaveTask={onSave}
      onSaveActivity={(data) => onConvertToActivity?.(data)}
      language={language}
      edicao={{ campos: initialData, umaVez: true, converte: Boolean(onConvertToActivity), onDelete }}
    />
  );
}
