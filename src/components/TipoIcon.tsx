import habito from '../assets/soulmon/tipos/icon-tipo-habito.png';
import tarefa from '../assets/soulmon/tipos/icon-tipo-tarefa.png';

/** Ícone de TIPO (spec §3.4): hábito × tarefa. Decorativo: o título do modal e o da seção já dizem o tipo em palavra. */
export function TipoIcon({ kind, size = 32 }: { kind: 'habit' | 'task'; size?: number }) {
  return <img data-tipo-icone={kind} src={kind === 'habit' ? habito : tarefa} alt="" width={size} height={size} draggable={false} style={{ flex: 'none', display: 'block' }} />;
}
