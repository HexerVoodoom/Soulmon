/**
 * FRONTEIRA DE ARTE DO NÓ: o aro do estágio em PNG (29/11/2026, spec §25.1; `slot`) ou, sem ele e na pele sem arte, o anel fino de 2px em CSS (`.sm2-evo-no-arte`, 24/11/2026), sem
 * preenchimento: o nó não tem mais a bola preta com brilho atrás do sprite, o fundo da tela aparece. O estado vem do contorno:
 *   ATUAL = anel aceso na cor do ramo (o glow do contorno é do `SoulNode`) · ALCANÇADO = sólido · PREVISTO = tracejado · BLOQUEADO = apagado.
 * A cor do RAMO entra pela variável `--sm2-no-cor`. Contrato: `(visual) → um quadrado NODE_SIZE²`, decorativo (`aria-hidden`), centrado no vidro.
 */
import { useMolduraAtiva } from '../../contexts/UiSkinContext';
import slot1 from '../../assets/soulmon/evo/slot-evo-1.png';
import slot2 from '../../assets/soulmon/evo/slot-evo-2.png';
import slot3 from '../../assets/soulmon/evo/slot-evo-3.png';
import slot4 from '../../assets/soulmon/evo/slot-evo-4.png';
import slot5 from '../../assets/soulmon/evo/slot-evo-5.png';

/** Estados VISUAIS do nó. O significado de jogo é resolvido por quem chama. */
export type SoulNodeSlot = 1 | 2 | 3 | 4 | 5;

/** Os 5 aros do Centro de Evolução (spec §25.1, arte da P6, 192²). `furo` = lado do miolo transparente e o centro dele (medidos no PNG); `topo`/`base` = caixa visível. */
const SLOTS: Record<SoulNodeSlot, { src: string; furo: number; cy: number; topo: number; base: number }> = {
  1: { src: slot1, furo: 79, cy: 92, topo: 48, base: 143 },
  2: { src: slot2, furo: 84, cy: 93, topo: 40, base: 151 },
  3: { src: slot3, furo: 87, cy: 102, topo: 22, base: 169 },
  4: { src: slot4, furo: 94, cy: 106.5, topo: 6, base: 185 },
  5: { src: slot5, furo: 96, cy: 100.5, topo: 1, base: 191 },
};
/** Diâmetro do miolo na tela (o sprite de 64 cabe, com os cantos transparentes dele). */
const FURO_NA_TELA = 60;

/** Onde o PNG fica para o MIOLO cair no centro do nó, e quanto o aro passa da caixa em cima e embaixo. */
export function medidasDoSlot(slot: SoulNodeSlot, furo = FURO_NA_TELA, caixa = NODE_SIZE) {
  const s = SLOTS[slot];
  const k = furo / s.furo;
  const meio = caixa / 2;
  return {
    src: s.src, lado: Math.round(192 * k), left: Math.round(meio - 95.5 * k), top: Math.round(meio - s.cy * k),
    sobraEmCima: Math.max(0, Math.ceil((s.cy - s.topo) * k - meio)), sobraEmBaixo: Math.max(0, Math.ceil((s.base - s.cy) * k - meio)),
  };
}

/** O estágio da forma → o aro (1 = primeiro estágio, 5 = ápice). */
export function slotDaForma(formId: string): SoulNodeSlot {
  const p = formId.split('@')[0].split('-')[0];
  return p === 'champion' ? 2 : p === 'ultimate' ? 3 : p === 'mega' ? 4 : p === 'ultra' ? 5 : 1;
}

/** Estados VISUAIS do nó. O significado de jogo é resolvido por quem chama. */
export type SoulNodeVisual =
  /** Forma atual do pet. */
  | 'current'
  /** Forma já alcançada/desbloqueada. */
  | 'reached'
  /** Próximo passo previsto (galho que os atributos apontam). */
  | 'forecast'
  /** Forma futura ainda trancada. */
  | 'locked';

/** Lado do SVG (88), do vidro circular (80) e do sprite dentro dele (64 = 0,25× de 256²). */
export const NODE_SIZE = 88;
export const NODE_GLASS = 80;
export const NODE_SPRITE = 64;

export interface NodeArtProps {
  visual: SoulNodeVisual;
  /** O Oráculo está desenhando esta forma: a moldura pulsa/tracejada some — só marca `data-busy` (a animação é do CSS global). */
  busy?: boolean;
  /** Rodada 7 (I3): a COR do ramo (Poder verde, Harmonia azul, Ultra amarelo). */
  ringColor?: string;
  /** O aro de arte do estágio. Sem ele (ou na pele sem arte), o anel em CSS. */
  slot?: SoulNodeSlot;
}

/** O anel do nó: um círculo vazio de borda 2px (CSS em `index.css`); `ringColor` troca a cor via `--sm2-no-cor`. */
export function NodeArt({ visual, busy = false, ringColor, slot }: NodeArtProps) {
  const comArte = useMolduraAtiva();
  if (slot && comArte) {
    const m = medidasDoSlot(slot);
    return (
      <img aria-hidden="true" alt="" draggable={false} src={m.src} data-node-art={visual} data-node-slot={slot} data-busy={busy ? 'true' : undefined}
        className="sm2-evo-aro" width={m.lado} height={m.lado}
        style={{ position: 'absolute', zIndex: 1, left: m.left, top: m.top, width: m.lado, height: m.lado, maxWidth: 'none', pointerEvents: 'none', ...(ringColor ? { ['--sm2-no-cor' as string]: ringColor } : null) }} />
    );
  }
  return (
    <span
      aria-hidden="true"
      data-node-art={visual}
      data-busy={busy ? 'true' : undefined}
      className="sm2-evo-no-arte"
      style={{ position: 'absolute', inset: 0, display: 'block', ...(ringColor ? { ['--sm2-no-cor' as string]: ringColor } : null) }}
    />
  );
}
