import type { Language } from '../../utils/i18n';

/** "Pular" do canto inferior direito das telas de loading: só se desenha quando a carga já terminou (`esperarMinimo`). */
export function BotaoPular({ language, onClick }: { language: Language; onClick: () => void }) {
  return (
    <button type="button" className="sm2-pular" data-pular onClick={e => { e.stopPropagation(); onClick(); }}>
      {language === 'pt-BR' ? 'Pular' : 'Skip'}
    </button>
  );
}
