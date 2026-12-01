import { LoadingBar } from './LoadingBar';
import type { Language } from '../../utils/i18n';

/**
 * O LOADER PADRÃO de toda tela de loading (dono, 01/12/2026): texto em fonte pixel + a barra segmentada, sempre na mesma
 * posição (`--sm2-loader-b`, ~35% da altura de baixo para cima: o centro da faixa de baixo). Os fundos mudam; ele não.
 * Posiciona-se na tela cheia (o pai é `position: fixed/absolute`). Sem `progress` a barra é simulada e nunca passa de 94%.
 */
export function Loader({ language = 'en-US', progress }: { language?: Language; progress?: number }) {
  const pt = language === 'pt-BR';
  return (
    <div className="sm2-loader" data-loader>
      <p className="sm2-loader-texto" aria-hidden="true">{pt ? 'Estabelecendo conexão…' : 'Establishing link…'}</p>
      <LoadingBar language={language} progress={progress} />
    </div>
  );
}
