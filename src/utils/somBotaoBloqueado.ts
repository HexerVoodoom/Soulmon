import { playErro } from './sounds';

/**
 * Toque em botão bloqueado (`aria-disabled`): o "erro" num lugar só, por delegação. Botão com `disabled` nativo não
 * dispara clique e fica mudo. Devolve a função que desliga.
 */
export function ouvirBotaoBloqueado(): () => void {
  const aoClicar = (e: Event) => {
    if ((e.target as Element | null)?.closest?.('[aria-disabled="true"]')) playErro();
  };
  document.addEventListener('click', aoClicar, true);
  return () => document.removeEventListener('click', aoClicar, true);
}
