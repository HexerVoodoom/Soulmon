import { createPortal } from 'react-dom';
import { useBackLayer } from '../../utils/backStack';
import { useId, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { Icon } from '../ui/Icon';
import { BackArrow } from '../ui/BackArrow';
import { ModalFrame } from '../ui/ModalFrame';
import { useMolduraAtiva } from '../../contexts/UiSkinContext';
import { SheetFrame, MOLDURA_HOME_DIALOGOS, MOLDURA_HOME_FOLHAS } from '../ui/SheetFrame';
import { InfoTip, ModalInfo, ModalInfoSlotProvider, useModalInfoSlot } from '../ui/InfoTip';
import { resolveLanguage, type Language, tx } from '../../utils/i18n';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { useModalArea } from '../ui/ModalFrame';
import { readLocal } from '../../utils/safeStorage';
import { STORAGE_KEYS } from '../../utils/storageKeys';

/** Texto só para leitor de tela (não existe classe `sr-only` no `index.css`;
 *  o CSS é o do WebAIM, inline de propósito — footgun 1). */
const SR_ONLY: CSSProperties = {
  position: 'absolute', width: 1, height: 1, padding: 0, margin: -1,
  overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0,
};

/**
 * ONDA 5 — O FORMULÁRIO SAI DO FLIPERAMA
 * ======================================
 *
 * O kit `sm-px-*` (9-slice, chanfro, borda de cobre) recuou de formulário,
 * lista, modal, loja e configurações: ele fica dentro do visor e nas telas de
 * arcade. Aqui é superfície limpa sobre os tokens `--sm2-*` — raio 12 em card,
 * 20 no topo do bottom sheet, e as duas sombras do sistema.
 *
 * Estas primitivas moram num arquivo só porque SEIS superfícies desenham os
 * mesmos campos, chips e botões. Uma segunda cópia divergiria em silêncio
 * (footgun 9), e é exatamente assim que um app volta a ter duas linguagens.
 *
 * Tudo por `style` inline e nada por classe utilitária: o Tailwind daqui é
 * pré-compilado, então classe que não existe no `index.css` não aplica nada e
 * não avisa (footgun 1).
 *
 * CANVAS "SISTEMA" (16/09/2026, `docs/design/wireframes/sistema/identidade/`,
 * `DECISOES-WIREFRAME.md` §18): os primitivos daqui seguem a tabela
 * "FormKit hoje × canvas" dos artboards `Botoes`/`Cards`/`FolhaNav`:
 *  · botão `primary / outline / ghost / quiet`, raio 12, sm 44/14 · md 48/16 ·
 *    lg 56/16; foco 2px `primary-ink` offset 3; pressed `primary-deep`;
 *  · chip TONAL (`surface-2` + `muted`; selecionado `primary-soft` +
 *    `primary-ink` + check) — não mais o fill sólido;
 *  · campo filled com fronteira `muted` 1px (F2: `line` dá 1,3:1), raio 12,
 *    anel por `box-shadow` (código vence no mecanismo), aviso em ÂMBAR;
 *  · `ModalSheet` fica como está — o canvas copiou os literais daqui.
 *
 * Os estados que `style` inline NÃO alcança (`:focus-visible`, `:active`,
 * `::placeholder`, o quadrado do checkbox) vivem nas classes `.sm2-form-*` no
 * fim do `index.css`, mesmo padrão do `.sm2-kit-*` do `PixelKit`. Os 100+
 * chamadores de `sm2Button()` continuam passando só `style`: a variante vai
 * junto como a custom property `--sm2-btn`, e é ela que o CSS lê
 * (`[style*="--sm2-btn:primary"]:active`) para pintar o pressed — a única
 * forma de dar estado de CSS a um primitivo que é só um objeto de estilo,
 * sem tocar em cada chamador.
 */

/** As duas sombras do sistema: card (elevação curta) e sheet (vem de baixo). */
export const SM2_SHADOW_CARD = '0 1px 2px rgba(4, 18, 20, .10), 0 4px 12px rgba(4, 18, 20, .10)';
export const SM2_SHADOW_SHEET = '0 -2px 8px rgba(4, 18, 20, .12), 0 -12px 32px rgba(4, 18, 20, .22)';

export const sm2Text: CSSProperties = {
  fontFamily: 'var(--sm2-font-text)',
  fontSize: 'var(--sm2-text-sm)',
  lineHeight: 'var(--sm2-leading-body)',
  color: 'var(--sm2-ink)',
};

/** Legenda. Piso de 12px — não existe texto menor no app. */
export const sm2Hint: CSSProperties = {
  fontFamily: 'var(--sm2-font-text)',
  fontSize: 'var(--sm2-text-xs)',
  lineHeight: 'var(--sm2-leading-body)',
  color: 'var(--sm2-muted)',
  margin: 0,
};

export const sm2Label: CSSProperties = {
  ...sm2Hint,
  display: 'block',
  marginBottom: 6,
  fontWeight: 500,
};

/** Título em Cinzel. `sm2-title` já traz família, cor e entrelinha. */
export const sm2TitleStyle: CSSProperties = {
  fontSize: 'var(--sm2-text-lg)',
  fontWeight: 600,
  margin: 0,
};

export type Sm2ButtonVariant = 'primary' | 'outline' | 'ghost' | 'quiet' | 'danger';
/** sm 44/14 · md 48/16 · lg 56/16 (canvas `Botoes`). */
export type Sm2ButtonSize = 'sm' | 'md' | 'lg';

/**
 * Botão do sistema. Devolve só `style` porque é assim que os chamadores o
 * consomem (`style={{ ...sm2Button('primary'), flex: 1 }}`).
 *
 *  · `primary`  — fill ciano + `on-primary`; pressed `primary-deep`.
 *  · `outline`  — `surface` + fronteira `muted` 1px + `ink` (era o `ghost`
 *                 antigo; renomeado pelo canvas, chamadores migrados).
 *  · `ghost`    — ação leve em ciano, sem borda; pressed `primary-soft`.
 *  · `quiet`    — sair sem peso ("Not now"): `muted`, sem borda.
 *
 *  · `danger`   — ação destrutiva: no `style` é o fill `danger-fill` + `on-primary`;
 *                 com a arte ligada (`html:not([data-ui="minimal"])`) vira o botão vermelho.
 *
 * Além de `--sm2-btn` (variante, ou `disabled`), o `style` grava `--sm2-btn-kind`
 * (a variante, mesmo desabilitado) e `--sm2-btn-h` (altura em px): o CSS da arte
 * (`html:not([data-ui="minimal"])`, `index.css`) lê os dois para escolher o 9-slice e o tamanho
 * da ponta. Nada do inline visual muda.
 *
 * Desativado (qualquer variante): `surface-2` + `muted`, sem borda. O foco
 * visível e o pressed ficam em `.sm2-form-*` no `index.css` (ver cabeçalho).
 */
export function sm2Button(
  variant: Sm2ButtonVariant,
  disabled = false,
  size: Sm2ButtonSize = 'md',
  opts?: { wide?: boolean },
): CSSProperties {
  const metric: CSSProperties = size === 'lg'
    ? { minHeight: 56, padding: '0 24px', fontSize: 'var(--sm2-text-md)' }
    : size === 'sm'
      ? { minHeight: 44, padding: '0 16px', fontSize: 'var(--sm2-text-sm)' }
      : { minHeight: 48, padding: '0 20px', fontSize: 'var(--sm2-text-md)' };
  const base: CSSProperties = {
    ...metric,
    boxSizing: 'border-box',
    borderRadius: 'var(--sm2-radius-md)',
    fontFamily: 'var(--sm2-font-text)',
    fontWeight: 500,
    lineHeight: 'var(--sm2-leading-body)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    transition: 'background-color var(--sm2-dur-tap) var(--sm2-ease), color var(--sm2-dur-tap) var(--sm2-ease)',
    // Marcador lido pelo CSS (`[style*="--sm2-btn:…"]`) para o pressed.
    ['--sm2-btn' as string]: disabled ? 'disabled' : variant,
    // Lidos só pelo CSS da arte (`html:not([data-ui="minimal"])`): variante fixa e altura em px.
    ['--sm2-btn-kind' as string]: variant,
    ['--sm2-btn-h' as string]: `${metric.minHeight}px`,
    // `sm` = chip inline (bordinha, sem arte de gema): o CSS da arte exclui `--sm2-btn-chip`.
    // `wide: true` = botão de AÇÃO largo (width 100% / flex: 1) em altura `sm`: leva a arte.
    ...(size === 'sm' && !opts?.wide ? { ['--sm2-btn-chip' as string]: '1' } : {}),
  };
  if (disabled) {
    if (variant === 'ghost' || variant === 'quiet') {
      return { ...base, border: 'none', background: 'none', color: 'var(--sm2-muted)' };
    }
    return { ...base, border: '1px solid transparent', backgroundColor: 'var(--sm2-surface-2)', color: 'var(--sm2-muted)' };
  }
  if (variant === 'danger') {
    return { ...base, border: '1px solid transparent', backgroundColor: 'var(--sm2-danger-fill)', color: 'var(--sm2-on-primary)' };
  }
  if (variant === 'primary') {
    // Texto sobre fill usa `--sm2-on-*`, nunca o `*-ink` do mesmo acento.
    return { ...base, border: '1px solid transparent', backgroundColor: 'var(--sm2-primary-fill)', color: 'var(--sm2-on-primary)' };
  }
  if (variant === 'ghost') {
    return { ...base, border: 'none', background: 'none', color: 'var(--sm2-primary-ink)' };
  }
  if (variant === 'quiet') {
    return { ...base, border: 'none', background: 'none', color: 'var(--sm2-muted)' };
  }
  return { ...base, border: '1px solid var(--sm2-muted)', backgroundColor: 'var(--sm2-surface)', color: 'var(--sm2-ink)' };
}

/** Dono (26/12/2026): "Cancelar" é SEMPRE só texto sublinhado, sem arte nem caixa. Todo Cancelar do app usa este estilo (régua: `cancelarSoTexto.contract.test.ts`). */
export const sm2Cancelar = (disabled = false, size: Sm2ButtonSize = 'md'): CSSProperties => ({ ...sm2Button('quiet', disabled, size), textDecoration: 'underline', textUnderlineOffset: 3 });

/** Dono 08/12: botão simples (tela Sua conta), sem placa de arte. `sm` marca `--sm2-btn-chip`, que o CSS da arte exclui; a altura volta a 48. */
export const sm2ButtonSimples = (variant: Sm2ButtonVariant, disabled = false): CSSProperties => ({ ...sm2Button(variant, disabled, 'sm'), minHeight: 48 });

/**
 * Campo de texto/data/hora. Nativo, e não o `Input` do shadcn: aquele sorteia
 * `id`/`name` a cada montagem (o que quebra `htmlFor`) e traz
 * `--foreground`/`--background`, a raiz documentada do footgun 10.
 *
 * Filled (canvas `Cards`): `surface-2` + fronteira `muted` 1px, raio 12, 16px
 * (também evita o zoom do iOS ao focar). Foco = fronteira + anel 2px
 * `primary-ink` por `box-shadow` (inline, porque `:focus-visible` não existe
 * em style prop — e o código vence no mecanismo). `warn` é AVISO, em âmbar
 * (`gold-ink`), nunca vermelho: o texto ao lado convida ("Dá um nome pra sua
 * criatura poder torcer por ela"), não cobra — HANDOFF §7.
 */
export function Field({ warn = false, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { warn?: boolean }) {
  const [focus, setFocus] = useState(false);
  const { style, onFocus, onBlur, className, ...rest } = props;
  const ring = focus ? 'var(--sm2-primary-ink)' : warn ? 'var(--sm2-gold-ink)' : null;
  return (
    <input
      {...rest}
      className={className ? `sm2-form-field ${className}` : 'sm2-form-field'}
      spellCheck={false}
      onFocus={(e) => {
        setFocus(true);
        onFocus?.(e);
        // Teclado virtual (QA L06-02): sem isto o campo e o botão "Continuar" ficavam sob o teclado e a página
        // não se mexia. Espera o teclado abrir (o viewport encolhe) e traz o campo para o meio da área visível.
        const el = e.currentTarget;
        if (typeof window !== 'undefined' && typeof el.scrollIntoView === 'function') {
          window.setTimeout(() => { try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch { /* enfeite */ } }, 320);
        }
      }}
      onBlur={(e) => { setFocus(false); onBlur?.(e); }}
      style={{
        width: '100%',
        boxSizing: 'border-box',
        minHeight: 44,
        padding: '10px 12px',
        borderRadius: 'var(--sm2-radius-md)',
        border: `1px solid ${ring ?? 'var(--sm2-muted)'}`,
        backgroundColor: 'var(--sm2-surface-2)',
        fontFamily: 'var(--sm2-font-text)',
        fontSize: 'var(--sm2-text-md)',
        lineHeight: 'var(--sm2-leading-body)',
        color: 'var(--sm2-ink)',
        outline: 'none',
        boxShadow: ring ? `0 0 0 2px ${ring}` : 'none',
        transition: 'border-color var(--sm2-dur-tap) var(--sm2-ease), box-shadow var(--sm2-dur-tap) var(--sm2-ease)',
        ...style,
      }}
    />
  );
}

/**
 * Aviso de campo: âmbar + convite. Vai logo abaixo do `Field` com `warn`, e o
 * chamador liga os dois por `aria-describedby`/`id`.
 */
export function FieldWarn({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} style={{ ...sm2Hint, color: 'var(--sm2-gold-ink)', marginTop: 4 }}>
      {children}
    </p>
  );
}

/**
 * Opção de escolha única em LINHA inteira (o `.sm-px-choice` de antes, agora
 * vetor — canvas Conta §29): 44 de piso, `surface` + fronteira `line`;
 * selecionada = `primary-fill` + `on-primary`. `CityPicker` e `SoulTestItem`
 * a usam quando o chamador não passa a sua.
 */
export function choiceStyle(selected: boolean): CSSProperties {
  return {
    width: '100%', boxSizing: 'border-box', textAlign: 'left',
    minHeight: 44, padding: '12px 14px', marginBottom: 8, borderRadius: 'var(--sm2-radius-md)',
    fontFamily: 'var(--sm2-font-text)',
    fontSize: 'var(--sm2-text-sm)',
    lineHeight: 'var(--sm2-leading-body)',
    fontWeight: selected ? 500 : 400,
    cursor: 'pointer',
    border: selected ? '1px solid transparent' : '1px solid var(--sm2-line)',
    backgroundColor: selected ? 'var(--sm2-primary-fill)' : 'var(--sm2-surface)',
    color: selected ? 'var(--sm2-on-primary)' : 'var(--sm2-ink)',
    transition: 'background-color var(--sm2-dur-tap) var(--sm2-ease)',
  };
}

/**
 * Chip de escolha, TONAL (canvas `Cards`, M3 filter chip): não selecionado =
 * `surface-2` + fronteira `muted`; selecionado = `primary-soft` + fronteira e
 * tinta `primary-ink` + check 20 (pista de forma além da cor; 18 é só dentro
 * de checkbox 24 — `iconScale.contract`). Alvo 44. Foco com
 * `outline-offset: 2` em `.sm2-form-chip`.
 */
export function Chip({
  selected, onToggle, children, ariaLabel, title, style, disabled = false,
}: {
  selected: boolean;
  onToggle: () => void;
  children: ReactNode;
  ariaLabel?: string;
  title?: string;
  style?: CSSProperties;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className="sm2-form-chip"
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={selected}
      aria-label={ariaLabel}
      title={title}
      style={{
        boxSizing: 'border-box',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        minHeight: 44,
        padding: '0 14px',
        borderRadius: 999,
        cursor: disabled ? 'default' : 'pointer',
        fontFamily: 'var(--sm2-font-text)',
        fontSize: 'var(--sm2-text-sm)',
        fontWeight: 500,
        lineHeight: 'var(--sm2-leading-body)',
        /* Inerte = fronteira `line` + tinta `muted` (Home E7) — nunca `opacity`,
           que derruba o contraste do rótulo inteiro (canvas Atividades, D-A3). */
        border: `1px solid ${disabled ? 'var(--sm2-line)' : selected ? 'var(--sm2-primary-ink)' : 'var(--sm2-muted)'}`,
        backgroundColor: selected && !disabled ? 'var(--sm2-primary-soft)' : 'var(--sm2-surface-2)',
        color: disabled ? 'var(--sm2-muted)' : selected ? 'var(--sm2-primary-ink)' : 'var(--sm2-ink)',
        transition: 'background-color var(--sm2-dur-tap) var(--sm2-ease), border-color var(--sm2-dur-tap) var(--sm2-ease), color var(--sm2-dur-tap) var(--sm2-ease)',
        ...style,
      }}
    >
      {selected && <Icon name="check" size={20} fill={1} tone="inherit" />}
      {children}
    </button>
  );
}

/**
 * Um segmento de controle segmentado (radiogroup). Sólido (canvas `Dados`:
 * "segmento sólido como o `FormKit.Segment`"): não selecionado `surface-2` +
 * `muted`; selecionado fill + `on-primary`. Raio 12. O sublinhado ciano é das
 * TABS/nav, não do segmento.
 */
export function Segment({
  selected, onSelect, label, hint, ariaLabel, tonal = false, onPreview, alvo,
}: {
  selected: boolean;
  /** Vira `data-segment` (alvo de tutorial, ex.: D-92 da Ambra). */
  alvo?: string;
  onSelect: () => void;
  label: ReactNode;
  hint?: string;
  ariaLabel?: string;
  /** Ativo TONAL (canvas Loja D-L5 / Pet D-P1): `primary-soft` + `primary-ink`
   *  + borda `primary-ink` — "onde estou" não é ação, a placa cheia é do
   *  primário. O padrão sólido continua sendo o dos formulários. */
  tonal?: boolean;
  /** Hover/foco: dica para pré-carregar o que a seleção vai pedir. */
  onPreview?: () => void;
}) {
  const onColor = tonal ? 'var(--sm2-primary-ink)' : 'var(--sm2-on-primary)';
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={ariaLabel}
      data-segment={alvo}
      onClick={onSelect}
      onPointerEnter={onPreview}
      onFocus={onPreview}
      className="sm2-form-segment"
      style={{
        flex: 1,
        boxSizing: 'border-box',
        minHeight: 44,
        padding: '8px 8px',
        borderRadius: 'var(--sm2-radius-md)',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        fontFamily: 'var(--sm2-font-text)',
        fontSize: 'var(--sm2-text-sm)',
        fontWeight: 500,
        lineHeight: 'var(--sm2-leading-body)',
        border: selected ? `1px solid ${tonal ? 'var(--sm2-primary-ink)' : 'transparent'}` : '1px solid var(--sm2-muted)',
        backgroundColor: selected ? (tonal ? 'var(--sm2-primary-soft)' : 'var(--sm2-primary-fill)') : 'var(--sm2-surface-2)',
        color: selected ? onColor : 'var(--sm2-ink)',
        transition: 'background-color var(--sm2-dur-tap) var(--sm2-ease), border-color var(--sm2-dur-tap) var(--sm2-ease)',
      }}
    >
      <span>{label}</span>
      {/* A pista em TINTA (X5 do canvas Atividades): `muted` no inativo,
          `on-primary` no ativo — nunca `opacity`. */}
      {hint && <span style={{ fontSize: 'var(--sm2-text-xs)', fontWeight: 400, color: selected ? onColor : 'var(--sm2-muted)' }}>{hint}</span>}
    </button>
  );
}

/**
 * Caixa de seleção com rótulo. O rótulo inteiro é o alvo, com 44px de altura.
 * A caixa é 24 com raio 4 (canvas `Cards`): `appearance: none` em
 * `.sm2-form-check` — o nativo não aceita raio nem a fronteira `muted` 2px,
 * vazia = contorno BRONZE (`--sm2-check-fill`); marcada = o mesmo contorno com o check TURQUESA (`--sm2-primary-ink`) e glow baixo, como na lista de atividades.
 */
export function CheckRow({
  checked, onChange, children, disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44, cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.4 : undefined }}>
      <input
        type="checkbox"
        className="sm2-form-check"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        /* `flexShrink: 0` NÃO é zelo. O `label` é um flex row, e sem isto a
           caixa é o item que cede quando o rótulo quebra em duas linhas:
           medido no aparelho de 375 px, no portão de conta, a caixa dos Termos
           renderizava 14,95 × 20 e a do 18+ renderizava 20 × 20 — duas caixas de
           tamanhos diferentes, uma achatada, lado a lado, no controle que
           carrega o aceite legal. Em tela de 320 px o esmagamento é maior. */
        style={{ width: 24, height: 24, flexShrink: 0, margin: 0 }}
      />
      <span style={sm2Text}>{children}</span>
    </label>
  );
}

/**
 * Bottom sheet (ou, com `placement="center"`, modal CENTRALIZADO). Vem de baixo porque o polegar chega lá — o botão primário de um
 * formulário longo no topo da tela é um alvo que ninguém alcança de uma mão.
 * Foco preso, Escape fecha e o foco volta para quem abriu (`useDialogA11y`).
 */
export function ModalSheet({
  open, title, onClose, language, children, footer, maxWidth = 480, closeSide = 'start', onBack, info, dismissOnBackdrop, placement = 'bottom', sobreTelas = false, zIndex = 120, titulo = 'inline', fundo, moldura, titleNode, fundoVazio, npcArt, fixedTop,
}: {
  /** 24/11/2026 (dono): só na folha de BAIXO com moldura. `'dono'` = a moldura final (`.sm2-moldura-modal--dono`, arte `moldura/npc-*`): placa teal, ✕ CENTRADO no medalhão esquerdo, (i) no ornamento direito. O padrão não muda. */
  moldura?: 'dono';
  /** 24/11/2026 (dono): fundo VAZIO (turquesa escuro liso, sem pedra/runas/lote) nas folhas/popups com moldura. Classe `sm2-moldura-modal--vazio`. */
  fundoVazio?: boolean;
  /** Faixa FIXA entre o título e a área rolável (ex.: peças arrastáveis que não podem sair da tela); só o `children` rola. */
  fixedTop?: ReactNode;
  /** Conteúdo rico do título inline (ex.: nome + clã); `title` segue como texto simples. */
  titleNode?: ReactNode;
  /** 24/11/2026: só no popup central com moldura. URL de UM tile só, grande (cover, sem repetir), em opacidade baixa atrás do conteúdo. */
  fundo?: string;
  /** 23/11/2026 (dono, teste A/B): só no popup CENTRAL com moldura. `'placa'` (padrão) = título na placa de bronze sobre o topo; `'inline'` = SEM placa:
   *  fechar redondo no canto superior DIREITO e o título logo abaixo, dentro do modal (até 2 linhas, sem truncar). Exceção documentada ao "fechar à esquerda"
   *  (`voltarFechar`): vale só para esta variante; com `onBack` volta a ser `'placa'`. */
  titulo?: 'placa' | 'inline';
  open: boolean;
  title: string;
  onClose: () => void;
  language: Language;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: number;
  /** I3 (02/10/2026): onde mora o fechar. `'start'` (padrão) = canto superior
   *  ESQUERDO, acima do título (o mesmo lugar do voltar). `'end'` = canto
   *  superior DIREITO, só para a folha cujo fechar ENCERRA uma atividade em
   *  andamento. `'none'` (beta-2, F4): SEM fechar — só o fluxo de definição de metas no primeiro passo (C11: sem "pular"); exige `dismissOnBackdrop={false}`
   *  (e, se houver passo anterior, `onBack` não renderiza a seta: use `'start'` a partir do segundo passo). */
  closeSide?: 'start' | 'end' | 'none';
  /** Folha com sub-tela interna (ex.: o aviso do catálogo): a peça do canto
   *  superior ESQUERDO vira a SETA de voltar à tela anterior da folha, e não o
   *  fechar. Sem ele, é o fechar (`close`). */
  onBack?: () => void;
  /** Rodada 7 (I2): O "i" ÚNICO da folha — canto superior DIREITO do cabeçalho,
   *  explicando TUDO que há nela (várias seções curtas dentro do mesmo tooltip). */
  info?: { label: string; content: ReactNode };
  /** Clicar/tocar FORA da folha (no véu) fecha — o padrão de todo modal (pedido do dono,
   *  11/10/2026). Por padrão é `true`, exceto quando o fechar vai à direita (`closeSide` end; o fechar encerra uma
   *  atividade em andamento) ou `none` (sem fechar). Passe `false` só em folha que bloqueia DE PROPÓSITO: confirmação
   *  destrutiva e formulário com texto digitado (um toque fora não pode perder o que a pessoa
   *  escreveu). A lista vive em `docs/BETA-AJUSTES-UI.md`. */
  dismissOnBackdrop?: boolean;
  /** 14/10/2026 (dono): os modais do COMEÇO DO DIA (resumo do dia, escolha das primeiras metas) NÃO são folha de baixo —
   *  são o modal CENTRALIZADO. `'center'` centra o painel na tela, com cantos arredondados nos quatro lados, sem
   *  alça e sem subir de baixo (só o véu e o painel aparecem com fade). Tudo o mais (foco, Esc, véu, safe-area,
   *  rodapé) é igual ao `'bottom'`, o padrão. */
  placement?: 'bottom' | 'center';
  /** 14/10/2026 (bug do `View all`): a folha que abre POR CIMA de uma tela cheia em portal (`AllActivitiesScreen`, z 80 no `<body>`).
   *  O container do `App` é `position: fixed` (cria contexto de empilhamento), então um véu z 120 de DENTRO dele ficava ATRÁS da tela
   *  — a edição abria escondida e a tela, inerte, parecia travada. Com `sobreTelas` a folha vai para o `<body>` (portal) e registra a
   *  camada do voltar do sistema (o voltar fecha a folha, não a tela de baixo). */
  sobreTelas?: boolean;
  /** Camada da folha (padrão 120). A Jornada do foco e a sala de descanso são telas cheias em z 210: o aviso que abre sobre elas passa de 210. */
  zIndex?: number;
  /** MODAL DE NPC (obrigatório quando quem fala é um NPC): folha de BAIXO fora do miolo, NPC acima do painel, sobre o véu, apoiado na borda superior; o painel
   *  ocupa no máximo ~metade da tela (55dvh) e o conteúdo rola dentro. O NPC encolhe em tela baixa, nunca cobre o painel. Régua: `modalDeNpc.contract.test.ts`. */
  npcArt?: string;
}) {
  const isPt = language === 'pt-BR';
  const centered = placement === 'center';
  const dialogRef = useDialogA11y<HTMLDivElement>(open, onClose);
  const tituloId = `${useId()}-titulo`;
  const fechaNoVeu = dismissOnBackdrop ?? closeSide === 'start';
  /* O toque tem de COMEÇAR e TERMINAR no véu: arrastar uma seleção de texto de dentro
     da folha para fora solta o clique no ancestral comum (o véu) e fecharia sem querer. */
  const comecouNoVeu = useRef(false);
  const { slot, slotRef } = useModalInfoSlot();
  useBackLayer(open && sobreTelas && closeSide !== 'none', onClose);
  // Dentro de um modal com moldura: a folha ocupa o MIOLO dela (encaixe do `ModalFrame`), e não a tela inteira. `sobreTelas` segue indo ao <body>.
  const area = useModalArea();
  const noMiolo = !!area && !sobreTelas;
  // A moldura própria da folha só vale fora do miolo de outra moldura (no miolo ela já está dentro do quadro do modal pai).
  const peleComMoldura = useMolduraAtiva();
  const framed = !noMiolo && peleComMoldura && (centered ? MOLDURA_HOME_DIALOGOS : MOLDURA_HOME_FOLHAS);
  const Casca: ElementType = framed ? (centered ? ModalFrame : SheetFrame) : 'div';
  const inline = framed && centered && titulo === 'inline';
  const donoSheet = !!framed && !centered && moldura === 'dono' && closeSide === 'start';
  if (!open) return null;
  const folha = (
    <ModalInfoSlotProvider slot={slot} inherit={noMiolo}>
    <div
      className="sm2-sheet-fade"
      data-modal-backdrop
      data-dismiss-on-backdrop={fechaNoVeu ? 'true' : 'false'}
      data-no-miolo={noMiolo ? '' : undefined}
      onPointerDown={(e) => { comecouNoVeu.current = e.target === e.currentTarget; }}
      onClick={(e) => {
        if (fechaNoVeu && comecouNoVeu.current && e.target === e.currentTarget) onClose();
        comecouNoVeu.current = false;
      }}
      style={{
        ...(noMiolo ? { position: 'relative' as const, flex: 1, minHeight: 0 } : { position: 'fixed' as const, inset: 0 }), zIndex,
        background: noMiolo ? 'transparent' : 'rgba(4, 18, 20, .55)',
        display: 'flex', alignItems: noMiolo ? 'stretch' : centered ? 'center' : 'flex-end', justifyContent: 'center',
        ...(npcArt ? { flexDirection: 'column' as const, alignItems: 'center', justifyContent: 'flex-end', paddingTop: 'env(safe-area-inset-top, 0px)' } : null),
        ...(centered && !noMiolo ? { padding: 'calc(16px + env(safe-area-inset-top, 0px)) 16px calc(16px + env(safe-area-inset-bottom, 0px))', boxSizing: 'border-box' as const } : null),
      }}
    >
      {npcArt && (
        <img src={npcArt} alt="" aria-hidden="true" draggable={false} data-modal-npc
          style={{ flex: '0 1 33dvh', minHeight: 0, maxWidth: '80%', objectFit: 'contain', objectPosition: 'bottom', pointerEvents: 'none', filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.6))' }} />
      )}
      <Casca
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        {...(inline ? { 'aria-labelledby': tituloId } : { 'aria-label': title })}
        data-placement={placement}
        {...(framed && fundoVazio ? { fundoVazio: true } : null)}
        {...(inline && fundo ? { fundo, fillOpacity: 0.12, 'data-fundo-unico': '' } : null)}
        className={centered ? (inline ? 'sm2-sheet-fade sm2-moldura-modal--titulo-inline' : 'sm2-sheet-fade') : donoSheet ? 'sm2-sheet-rise sm2-moldura-modal--dono' : 'sm2-sheet-rise'}
        {...(framed && centered ? { variante: 'cristal' } : null)}
        {...(framed ? { 'data-theme': 'dark', title: inline ? undefined : title, info: info ? { label: info.label, content: info.content, language } : undefined } : null)}
        style={{
          ...(noMiolo
            ? { width: '100%', height: '100%', maxWidth: 'none', maxHeight: 'none', backgroundColor: 'transparent', borderRadius: 0, boxShadow: 'none' }
            : framed
              ? { width: '100%', maxWidth, maxHeight: centered ? '88dvh' : '92vh', ...(centered ? { minHeight: 'min(calc(var(--u, 1vw) * 70), 80dvh)' } : null), boxShadow: SM2_SHADOW_SHEET }
              : { width: '100%', maxWidth, maxHeight: centered ? '88dvh' : '92vh', backgroundColor: 'var(--sm2-surface)', borderRadius: centered ? 20 : '20px 20px 0 0', boxShadow: SM2_SHADOW_SHEET }),
          // F3 (hi-fi Planejar o dia): contexto de empilhamento próprio; sem ele o `::before` z 1 do check da Home atravessava a folha.
          display: 'flex', flexDirection: 'column', overflow: 'hidden', isolation: 'isolate',
          // REGRA DE MODAL DE NPC (01/12/2026, dono): NPC visível acima, painel em ~metade da tela, o conteúdo rola dentro.
          ...(npcArt ? { flexShrink: 0, maxHeight: '55dvh' } : null),
        }}
      >
        {/* O GRABBER — a alcinha. É a convenção que diz "isto vem de baixo e
            é uma folha", e sem ela o sheet lê como um card que apareceu do
            nada colado no rodapé. Não é um controle: arrastar-para-fechar não
            existe aqui (fechar é o X e o Escape, os dois já acessíveis), então
            ele é `aria-hidden` — anunciar uma alça que não arrasta seria pior
            que não ter alça nenhuma. */}
        {centered || framed || noMiolo ? null : (
        <div
          aria-hidden="true"
          style={{
            width: 36, height: 4, margin: '8px auto 0',
            borderRadius: 2,
            backgroundColor: 'var(--sm2-line)',
            flexShrink: 0,
          }}
        />
        )}

        {inline ? (
          /* 24/11/2026 (dono): SEM placa; título em TEXTO na MESMA linha do ✕ (glifo à direita). Com `onBack` a seta de voltar ocupa o lado esquerdo. */
          <div className="sm2-popup-cabeca" data-tem-info={info ? '' : undefined}>
            {onBack ? <BackArrow icon="arrow_back" onClick={onBack} language={language} style={{ margin: '0 0 0 -10px' }} /> : null}
            <h2 id={tituloId} className="sm2-popup-titulo" data-popup-titulo>{titleNode ?? title}</h2>
            {closeSide !== 'none' && !onBack && (
              <button type="button" className="sm2-popup-fechar" onClick={onClose} aria-label={tx('Fechar', 'Close')}>
                <Icon name="close" size={24} tone="inherit" />
              </button>
            )}
          </div>
        ) : closeSide === 'start' ? (
          /* I3: o fechar é a mesma peça do voltar (`BackArrow`, ícone `close`),
             no canto superior ESQUERDO, numa linha PRÓPRIA acima do título. */
          <div className={donoSheet ? 'sm2-modal-fechar-linha sm2-moldura-dono__fechar' : 'sm2-modal-fechar-linha'} style={{ padding: framed ? '0 6px 0 6px' : '2px 18px 0 18px', flexShrink: 0 }}>
            <BackArrow icon={onBack ? 'arrow_back' : 'close'} onClick={onBack ?? onClose} language={language} style={{ margin: donoSheet ? 0 : '0 0 0 -10px' }} />
          </div>
        ) : null}
        {framed && (closeSide !== 'end' || inline) ? null : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: framed ? 'flex-end' : undefined, padding: framed ? '0 4px' : closeSide === 'start' ? '0 18px 12px 18px' : closeSide === 'none' ? '14px 18px 12px 18px' : '10px 8px 12px 18px' }}>
          {framed ? null : <span className="sm2-title" style={{ ...sm2TitleStyle, flex: 1 }}>{title}</span>}
          {/* O encaixe do "i" ÚNICO da folha (`ModalInfo`): canto direito, na linha do título (com a moldura, o encaixe é o disco do canto). */}
          {framed ? null : <span ref={slotRef} data-modal-info-slot style={{ display: 'contents' }} />}
          {!framed && info && <ModalInfo language={language} label={info.label}>{info.content}</ModalInfo>}
          {closeSide === 'end' && (
            <button
              type="button"
              data-fechar
              onClick={onClose}
              aria-label={tx('Fechar', 'Close')}
              style={{
                width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'none', border: 'none', cursor: 'pointer',
              }}
            >
              <Icon name="close" size={24} tone="muted" />
            </button>
          )}
        </div>
        )}

        {/* SAFE AREA. O sheet encosta no fundo da tela por definição, e o fundo
            da tela é justamente onde moram a barra de gestos do Android e a
            home indicator do iOS. Sem `env(safe-area-inset-bottom)` o botão
            PRIMÁRIO do formulário fica embaixo da barra do sistema — alvo
            inalcançável exatamente no controle que conclui a tarefa.
            Vale nos dois casos: com rodapé, ele carrega a folga; sem rodapé,
            ela vai para o fim do conteúdo rolável. */}
        {fixedTop && (
          <div data-modal-fixed-top style={{ flexShrink: 0, padding: framed && centered ? 'calc(var(--sm2-moldura-pad-t) + 8px) calc(var(--sm2-moldura-pad-x) + 4px) 0' : '4px 18px 0' }}>
            {fixedTop}
          </div>
        )}
        <div
          style={{
            overflowY: 'auto', ...(framed ? { flex: 1, minHeight: 0 } : null),
            /* Moldura dono (folha de baixo): a rolagem COMEÇA abaixo da placa de título (`--sm2-moldura-pad-t`, como o `AreaSheet`), então o 1º campo
               nunca fica atrás dela, nem rolando nem com o teclado aberto; o `padding-top` é só o respiro. */
            ...(donoSheet ? { marginTop: 'var(--sm2-moldura-pad-t)' } : null),
            padding: fixedTop ? (framed && centered ? '14px calc(var(--sm2-moldura-pad-x) + 4px) 20px' : '14px 18px 18px') : framed && centered
              /* Popup central com moldura: o respiro vem dos tokens da moldura (texto não encosta na placa nem nas bordas). */
              ? 'calc(var(--sm2-moldura-pad-t) + 8px) calc(var(--sm2-moldura-pad-x) + 4px) 20px'
              : footer
                ? `${donoSheet ? 8 : 4}px 18px 18px`
                : `${donoSheet ? 8 : 4}px 18px calc(18px + env(safe-area-inset-bottom, 0px))`,
            display: 'flex', flexDirection: 'column', gap: 18,
          }}
        >
          {children}
        </div>

        {footer && (
          <div
            style={{
              padding: framed && centered
                ? '16px calc(var(--sm2-moldura-pad-x) + 4px) calc(var(--sm2-moldura-pad-b) + 8px)'
                : '16px 16px calc(16px + env(safe-area-inset-bottom, 0px))',
              borderTop: '1px solid var(--sm2-line)',
            }}
          >
            {footer}
          </div>
        )}
      </Casca>
    </div>
    </ModalInfoSlotProvider>
  );
  if (noMiolo && area) return createPortal(folha, area);
  return sobreTelas && typeof document !== 'undefined' ? createPortal(folha, document.body) : folha;
}

/* ────────────────────────────────────────────────────────────────────────────
 * CANVAS "CONTA" (20/09/2026, `docs/design/wireframes/conta/identidade/`,
 * `DECISOES-WIREFRAME.md` §29, D-K1). As linhas de ajuste e o card por
 * intenção moravam no `AISettingsModal` e na `SettingsPage`; a `RestWindowCard`
 * e o `StepsCard` (segundo uso real) desenhavam o mesmo card com o kit pixel.
 * Passam para cá — um desenho só. As classes `.sm2-conta-*` vivem no bloco
 * `CONTA (canvas §29)` no fim do `index.css` (footgun 1).
 * ──────────────────────────────────────────────────────────────────────────── */

/**
 * O grupo por intenção = card SIS-03 (surface, fronteira `line` 1px, raio 12,
 * padding 12) com o título Cinzel 20 — o `h2` do código. Sem ícone ao lado.
 *
 * G2 (navegação do dono, 01/10/2026): nas Configurações cada grupo vira
 * ACORDEÃO FECHADO por padrão — só o título + `expand_more`. `collapsible`
 * liga o modo; sem ele o card é o de sempre (o GM e quem mais usar o card
 * continuam iguais). O corpo fechado fica MONTADO com `hidden` (não
 * desmontado): o estado interno das seções (busca do plano, região viva,
 * o pedido de exclusão em andamento) sobrevive a fechar e abrir.
 * `open`/`onOpenChange` deixam o dono controlar (o "?" de Seus dados abre o
 * card); `titleAside` é o canto direito da linha do título, FORA do botão
 * (botão dentro de botão é HTML inválido).
 */
export function GroupCard({
  title, children, style, titleAs = 'h2', collapsible = false, defaultOpen = false,
  open: openProp, onOpenChange, titleAside,
}: {
  title: string;
  children: ReactNode;
  style?: CSSProperties;
  titleAs?: 'h2' | 'h3';
  collapsible?: boolean;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  titleAside?: ReactNode;
}) {
  const Title = titleAs;
  const [openState, setOpenState] = useState(defaultOpen);
  const bodyId = useId();
  if (!collapsible) {
    return (
      <section className="sm2-conta-card" style={style}>
        <Title className="sm2-title sm2-conta-h2">{title}</Title>
        {children}
      </section>
    );
  }
  const open = openProp ?? openState;
  const toggle = () => {
    const next = !open;
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };
  return (
    <section className="sm2-conta-card sm2-conta-fold" data-group-open={open ? 'true' : 'false'} style={style}>
      <div className="sm2-conta-head">
        <Title className="sm2-title sm2-conta-h2" style={{ flex: 1, minWidth: 0 }}>
          <button
            type="button"
            className="sm2-conta-head-btn"
            aria-expanded={open}
            aria-controls={bodyId}
            data-group-toggle
            onClick={toggle}
          >
            <span style={{ flex: 1, minWidth: 0 }}>{title}</span>
            <Icon name={open ? 'expand_less' : 'expand_more'} size={24} tone="muted" />
          </button>
        </Title>
        {titleAside}
      </div>
      <div id={bodyId} hidden={!open} className="sm2-conta-body">
        {children}
      </div>
    </section>
  );
}

/**
 * A LINHA DE CONFIGURAÇÃO — o alvo é a linha inteira (`role="switch"`), 44 de
 * piso: rótulo 14/500 em `ink` + linha 12 `muted` + o `.switch` 52×32 (D-K1).
 * Ligado = trilho `primary-fill` + bolinha `on-primary`; desligado = trilho
 * `surface-2` + bolinha `muted` (D-K5: inerte por superfície, nunca alfa).
 * O trilho reusa `.sm2-kit-switch-track/-knob` — o mesmo desenho do kit.
 */
export function SwitchRow({
  checked, onToggle, label, hint, ariaLabel, info, infoLabel, language,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
  hint?: string;
  ariaLabel?: string;
  /** I13 (02/10/2026): a explicação da linha mora atrás de um "?" (`InfoTip`) FORA
   *  do `role="switch"` (botão dentro de botão é HTML inválido). Exige `infoLabel` e `language`. */
  info?: ReactNode;
  infoLabel?: string;
  language?: Language;
}) {
  const row = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onToggle}
      className="sm2-conta-swrow"
    >
      <span className="sm2-conta-swrow-tx">
        <span className="sm2-conta-t">{label}</span>
        {hint && <span className="sm2-conta-s">{hint}</span>}
      </span>
      <span aria-hidden="true" className={checked ? 'sm2-conta-switch sm2-kit-switch-on' : 'sm2-conta-switch'}>
        <span className="sm2-kit-switch-track"><span className="sm2-kit-switch-knob" /></span>
      </span>
    </button>
  );
  if (info === undefined || !infoLabel || !language) return row;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <div style={{ flex: 1, minWidth: 0 }}>{row}</div>
      <InfoTip language={language} label={infoLabel} align="right">{info}</InfoTip>
    </div>
  );
}

/** Linha que LEVA a algum lugar (outro painel, o guia, a política): 44 com
 *  `chevron_right` 24 `muted` pelado. Com `href` é um link na mesma linha. */
export function ActionRow({
  label, hint, onClick, href, language, disabled, icon, opensDialog,
}: {
  /** Glifo antes do texto (decorativo). */
  icon?: ReactNode;
  /** A linha abre um diálogo (o valor vai em `data-opens`). */
  opensDialog?: string;
  label: string;
  hint?: string;
  onClick?: () => void;
  /** Inativa (sem toque, `aria-disabled`, esmaecida): so para linhas de acao (nao `href`). */
  disabled?: boolean;
  href?: string;
  /** Idioma do sufixo acessível "(abre em nova aba)" de `href` externo
   *  (A5, QA rodada 2 — a mesma regra do `TermsUpdateBanner`). Sem ele,
   *  PT só quando o aparelho é PT (`resolveLanguage`). */
  language?: Language;
}) {
  // `_blank` DIZ que abre em aba nova no nome acessível — o texto fica
  // visualmente escondido (mesmo padrão do banner de Termos, A3 de 21/09).
  const externo = !!href && !href.startsWith('mailto:');
  const pt = (language ?? resolveLanguage(readLocal(STORAGE_KEYS.LANGUAGE))) === 'pt-BR';
  const novaAba = tx('(abre em nova aba)', '(opens in a new tab)');
  const inner = (
    <>
      {icon}
      <span className="sm2-conta-swrow-tx">
        <span className="sm2-conta-t">
          {label}
          {externo && <>{' '}<span style={SR_ONLY}>{novaAba}</span></>}
        </span>
        {hint && <span className="sm2-conta-s">{hint}</span>}
      </span>
      {/* `chevron_right` nos dois casos: `open_in_new` NÃO está no inventário
          da fonte subsetada, e nome fora dele não renderiza glifo nenhum e
          não dá erro (o pior modo de falha que existe). */}
      <Icon name="chevron_right" size={24} tone="muted" />
    </>
  );
  if (href) {
    // `mailto:` não abre aba: `_blank` nele deixava uma aba em branco atrás
    // do app de e-mail em alguns navegadores (design-critic B2, 21/09/2026).
    if (href.startsWith('mailto:')) return <a href={href} className="sm2-conta-arow">{inner}</a>;
    return <a href={href} target="_blank" rel="noopener noreferrer" className="sm2-conta-arow">{inner}</a>;
  }
  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      aria-haspopup={opensDialog ? 'dialog' : undefined}
      data-opens={opensDialog}
      className="sm2-conta-arow"
      style={disabled ? { opacity: 0.6, cursor: 'default' } : undefined}
    >
      {inner}
    </button>
  );
}

/**
 * Revelação — o que é avançado não fica empilhado. A mesma linha 44, 14/500
 * em `ink`, com `expand_more`/`expand_less` 24 `muted` (abrir para baixo, não
 * navegar). `aria-controls` liga o botão ao corpo.
 */
export function Disclosure({ label, children, defaultOpen = false }: { label: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={id}
        className="sm2-conta-disc"
      >
        <span className="sm2-conta-t" style={{ flex: 1, minWidth: 0 }}>{label}</span>
        <Icon name={open ? 'expand_less' : 'expand_more'} size={24} tone="muted" />
      </button>
      {open && <div id={id} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>{children}</div>}
    </div>
  );
}

/**
 * Campo de HORA (D-K3): `.inp` 44 com `schedule` 20 `muted` + o valor em mono
 * `tabular-nums` 16. O `<input type="time">` nativo fica transparente dentro
 * da casca; o anel de foco é `:focus-within` no CSS.
 */
export function TimeField({ value, onChange, ariaLabel, id }: {
  value: string;
  onChange: (v: string) => void;
  ariaLabel: string;
  id?: string;
}) {
  return (
    <label className="sm2-conta-time">
      <Icon name="schedule" size={20} tone="muted" />
      <input
        id={id}
        type="time"
        value={value}
        aria-label={ariaLabel}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

/** O `role=alert` da família (D-K7): filete 3px + tinta `gold-ink` 500 — âmbar
 *  de convite, nunca vermelho. */
export function AlertLine({ children, id }: { children: ReactNode; id?: string }) {
  return <p role="alert" id={id} className="sm2-conta-alert">{children}</p>;
}

export default ModalSheet;
