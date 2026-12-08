import { Segment } from './form/FormKit';
import { useUiSkinOpcional } from '../contexts/UiSkinContext';
import { UI_SKIN_OPTION_ENABLED, type UiSkin } from '../utils/uiSkin';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';

function UiSkinRowInner({ language }: { language: Language }) {
  const ctx = useUiSkinOpcional();
  if (!ctx) return null;
  const { skin, setSkin } = ctx;
  const isPt = language === 'pt-BR';
  const opcoes: { k: UiSkin; l: string }[] = [
    { k: 'arte', l: tx('Padrão (com arte)', 'Standard (with art)') },
    { k: 'minimal', l: tx('Minimalista', 'Minimal') },
  ];
  return (
    <div className="sm2-conta-rg">
      <span className="sm2-conta-rg-lb" id="sm-conta-ui-lb">{tx('Interface', 'Interface')}</span>
      <div role="radiogroup" aria-labelledby="sm-conta-ui-lb" className="sm2-conta-rg-seg">
        {opcoes.map(o => (
          <Segment key={o.k} tonal alvo={`ui-${o.k}`} selected={skin === o.k} onSelect={() => setSkin(o.k)} label={o.l} />
        ))}
      </div>
    </div>
  );
}

/**
 * Opção "Interface" de Configurações, controlada por `UI_SKIN_OPTION_ENABLED`
 * (ver `utils/uiSkin.ts`). Desligada (ou fora do `UiSkinProvider`), não renderiza
 * nada.
 */
export function UiSkinRow({ language, enabled = UI_SKIN_OPTION_ENABLED }: { language: Language; enabled?: boolean }) {
  if (!enabled) return null;
  return <UiSkinRowInner language={language} />;
}
