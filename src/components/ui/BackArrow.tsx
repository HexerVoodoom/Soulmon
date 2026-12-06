import type { CSSProperties } from 'react';
import { Icon } from './Icon';
import { NavGlyph } from './NavGlyphs';
import { BackCircleButton } from './BackCircleButton';
import { tx } from '../../utils/i18n';

/**
 * `BackArrow` — o "voltar" PADRÃO do app (checklist do dono 01/10/2026, B6/I3):
 * uma seta `arrow_back` 24 PELADA (ícone nunca em box) num alvo de toque 44,
 * no canto SUPERIOR ESQUERDO, ACIMA do título da tela. Nada de botão "Voltar"
 * com texto no pé da tela.
 *
 * O rótulo vive só no nome acessível (`aria-label`), nos dois idiomas. A
 * classe `sm2-ora-back` (index.css, footgun 1: só classe que existe aplica)
 * dá o alvo 44, o foco visível e o `:active`; o `style` inline só cuida do
 * encaixe — a seta encosta na margem esquerda (o -10 compensa o respiro
 * interno do alvo de 44 para o desenho da seta alinhar com o texto abaixo).
 *
 * Uso: `<BackArrow onClick={voltar} language={language} />` como PRIMEIRO
 * elemento da tela, antes do título.
 *
 * I3 (02/10/2026): o FECHAR de um modal/folha SIMPLES mora no MESMO lugar
 * (canto superior ESQUERDO, acima do título) — `icon="close"`, o rótulo
 * padrão vira Fechar/Close. O X à DIREITA existe só onde fechar ENCERRA uma
 * atividade em andamento (luta, minijogo, run).
 */
export function BackArrow({
  onClick, language, label, style, icon = 'arrow_back', minimal = false,
}: {
  onClick: () => void;
  language: 'pt-BR' | 'en-US';
  /** Nome acessível próprio (ex.: "Fechar a loja"); padrão = Voltar/Back
   *  (ou Fechar/Close com `icon="close"`). */
  label?: string;
  /** `arrow_back` = voltar (padrão); `close` = fechar um modal/folha simples. */
  icon?: 'arrow_back' | 'close';
  style?: CSSProperties;
  /** Onboarding (dono, 25/11/2026): só o glifo, sem círculo e sem arte; alvo 44 (`.sm2-onb-voltar`). */
  minimal?: boolean;
}) {
  const isPt = language === 'pt-BR';
  /* L2 (rodada 6): o voltar de tela cheia é SEMPRE o círculo padrão
     (`BackCircleButton`). O `icon="close"` sobrou só para diálogos pequenos
     (RitualKit/ferramenta de dev) e segue pelado. */
  if (minimal) {
    const nome = label ?? tx('Voltar', 'Back');
    return (
      <div data-back-arrow style={{ display: 'flex', justifyContent: 'flex-start', margin: '0 0 4px -10px', ...style }}>
        <button type="button" className="sm2-onb-voltar" onClick={onClick} aria-label={nome} title={nome}>
          <NavGlyph name="arrow_back" size={24} tone="inherit" />
        </button>
      </div>
    );
  }
  if (icon !== 'close') {
    return (
      <div data-back-arrow style={{ display: 'flex', justifyContent: 'flex-start', margin: '0 0 4px 0', ...style, marginLeft: 0 }}>
        <BackCircleButton onClick={onClick} label={label} language={language} />
      </div>
    );
  }
  return (
    <div data-back-arrow style={{ display: 'flex', justifyContent: 'flex-start', margin: '0 0 4px -10px', ...style }}>
      <button
        type="button"
        className="sm2-ora-back"
        onClick={onClick}
        aria-label={label ?? tx('Fechar', 'Close')}
      >
        <Icon name={icon} size={24} tone="inherit" />
      </button>
    </div>
  );
}
