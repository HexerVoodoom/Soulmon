/**
 * O BOTÃO "EVOLUIR" (B3, rodada 3 do dono, 02/10/2026).
 *
 * O dono pediu o botão mais dramático, CENTRALIZADO no alto da área do pet e
 * com acabamento próprio da identidade. Ele aparece só quando a evolução está
 * pronta (`canEvolve`), então o drama é o ponto: é o único CTA que faz o jogo
 * avançar.
 *
 * ── ACABAMENTO ─────────────────────────────────────────────────────────────
 * CSS puro, na língua do vidro (index.css › `.sm2-evolve-btn`): cantos
 * CHANFRADOS em degraus de pixel (clip-path), moldura dupla (ciano de
 * `--sm2-primary-ink` por fora, ouro de `--sm2-gold-ink` por dentro), placa
 * `--sm2-viewport-bg`, faíscas ✦ nas pontas e um brilho que PULSA — o pulso é
 * só de `box-shadow`/`filter` (nada de mexer no layout) e some com
 * `prefers-reduced-motion` (a mesma regra, em CSS e pelo hook do componente).
 *
 * ── PONTO DE TROCA PARA A ARTE FINAL ───────────────────────────────────────
 * A arte final será uma imagem gerada pelo dono. Basta soltar o arquivo em
 * `src/assets/icons/evoluir-btn.png`: se ele existir, é usado como MOLDURA/
 * fundo do botão (9-slice não é necessário: `background-size: 100% 100%`); se
 * não existir, vale o CSS. Nada mais muda. ARTE INSTALADA em 04/10/2026
 * (trocada em 29/11/2026 pela placa dourada exclusiva, alfa real, 633×146 para 240×56): com ela, o CSS de
 * `[data-evolve-art="image"]` (fim do `index.css`) tira a placa, o contorno de
 * `box-shadow` e o pulso — a moldura é a imagem. O RÓTULO continua sendo texto vivo
 * ("Evoluir"/"Evolve", PT+EN, acessível) por cima da arte — por isso a imagem
 * deve vir SEM texto. `import.meta.glob` com arquivo ausente devolve `{}`, não
 * quebra o build.
 */
import type { CSSProperties } from 'react';
import { tx } from '../../utils/i18n';
import { isDesktopStore } from '../../utils/desktopStore';

const artMods =import.meta.glob('../../assets/icons/evoluir-btn.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;
/** URL da arte do dono, quando ela existir; `undefined` = acabamento em CSS. */
export const EVOLVE_BTN_ART: string | undefined = Object.values(artMods)[0];

const pressMods = import.meta.glob('../../assets/icons/evoluir-btn-press.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;
/** Arte do botão afundado (P6, 29/11/2026): o CSS a troca no `:active` pela variável `--sm2-evolve-press`. */
export const EVOLVE_BTN_PRESS_ART: string | undefined = Object.values(pressMods)[0];
// Pré-carga: sem ela o primeiro toque mostra o botão sem moldura enquanto a imagem chega.
if (EVOLVE_BTN_PRESS_ART && typeof Image !== 'undefined') new Image().src = EVOLVE_BTN_PRESS_ART;

/** Altura do botão (o balão de fala desce esta altura quando ele está na tela). */
export const EVOLVE_BTN_H = 56;

export function EvolveButton({
  language,
  onClick,
  reducedMotion,
  style,
  label: rotulo,
}: {
  language: 'pt-BR' | 'en-US';
  onClick?: () => void;
  /** Movimento reduzido: sem pulso, o brilho fica fixo. */
  reducedMotion: boolean;
  /** Posição (quem monta decide onde ele mora). */
  style?: CSSProperties;
  /** Outro rótulo (D-29: "Equipar Soul Link" na parede do Champion). */
  label?: string;
}) {
  const label = rotulo ?? tx('Evoluir', 'Evolve');
  return (
    <button
      type="button"
      onClick={onClick}
      data-evolve-btn
      data-label-long={rotulo ? '' : undefined}
      data-evolve-art={EVOLVE_BTN_ART ? 'image' : 'css'}
      className="sm2-evolve-btn"
      aria-label={label}
      style={{
        ...style,
        minHeight: EVOLVE_BTN_H,
        backgroundImage: EVOLVE_BTN_ART ? `url(${EVOLVE_BTN_ART})` : undefined,
        ...(EVOLVE_BTN_PRESS_ART ? ({ '--sm2-evolve-press': `url(${EVOLVE_BTN_PRESS_ART})` } as CSSProperties) : null),
        animation: reducedMotion ? 'none' : undefined,
      }}
    >
      {/* Com a arte do dono, os cristais das pontas já são dela: as faíscas ✦ saem. */}
      {!EVOLVE_BTN_ART && <span aria-hidden="true" className="sm2-evolve-spark">✦</span>}
      <span className="sm2-evolve-label">{label}</span>
      {!EVOLVE_BTN_ART && <span aria-hidden="true" className="sm2-evolve-spark">✦</span>}
    </button>
  );
}

/** O rótulo do botão de evoluir: na parede do Champion ele vira "Equipar Soul Link" (D-29); no desktop (sem Play), fica "Evoluir". */
export const rotuloEvoluir = (paga: boolean): string | undefined => (paga && !isDesktopStore() ? tx('Equipar Soul Link', 'Equip Soul Link') : undefined);
