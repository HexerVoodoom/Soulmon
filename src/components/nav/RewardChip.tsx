import type { ReactNode } from 'react';
import { BitsIcon } from '../ui/BitsIcon';
import { Icon } from '../ui/Icon';
import { MaterialIcon } from '../MaterialIcon';
import { MATERIALS } from '../../utils/buildingQuestsCopy';
import { tx } from '../../utils/i18n';

/** O que uma missão paga. `material` leva o id do material; os demais não têm id. */
export type RewardKind = 'bits' | 'xp' | 'credits' | 'material';

/**
 * `rewardIcon` — o ponto ÚNICO que escolhe o ícone de uma recompensa (12/11/2026, pedido do dono: "usa os ícones").
 * REAIS: Bits (`BitsIcon`) e os 16 materiais (`MaterialIcon`, arte pixel de `assets/soulmon/materiais`).
 * FALLBACK (ainda sem arte própria): XP e Créditos viram uma pílula com um glifo existente do app. Quando a arte chegar, é só trocar aqui.
 */
const ICON_ACTION = 20;
export function rewardIcon(kind: RewardKind, materialId?: string, size = 20): ReactNode {
  if (kind === 'bits') return <BitsIcon size={size} />;
  if (kind === 'material') {
    const mat = MATERIALS.find(x => x.id === materialId);
    if (mat) return <MaterialIcon id={mat.id} emoji={mat.icon} size={size} />;
  }
  const glyph = kind === 'xp' ? 'bolt' : kind === 'credits' ? 'diamond' : 'inventory_2';
  return (
    <span aria-hidden="true" data-reward-fallback style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, borderRadius: 999, border: '1px solid var(--sm2-line)', flex: 'none' }}>
      <Icon name={glyph} size={ICON_ACTION} fill={1} tone="gold" />
    </span>
  );
}

/** A PÍLULA da recompensa (dono, 02/12/2026): ícone + valor dentro de uma pílula, em toda missão (diária, semanal, conquista). */
export function RewardPill({ children }: { children: ReactNode }) {
  return (
    <span data-reward-pill style={{ display: 'inline-flex', alignItems: 'center', gap: 6, alignSelf: 'flex-start', minHeight: 28, padding: '2px 12px 2px 8px', boxSizing: 'border-box', borderRadius: 999, border: '1px solid var(--sm2-line)', backgroundColor: 'var(--sm2-surface-2)', fontFamily: 'var(--sm2-font-text)', fontSize: 'var(--sm2-text-sm)', fontWeight: 600, color: 'var(--sm2-ink)', whiteSpace: 'nowrap' }}>
      {children}
    </span>
  );
}

/** Recompensa em ícone + quantidade (`+1 [ícone] Tinta`); o nome também fica em `aria-label` para leitor de tela. */
export function RewardChip({ kind, materialId, amount = 1, name, isPt }: { kind: RewardKind; materialId?: string; amount?: number; name: string; isPt: boolean }) {
  return (
    <span data-reward-chip={kind} role="img" aria-label={`${tx('Recompensa', 'Reward')}: +${amount} ${name}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      {rewardIcon(kind, materialId)}
      <span aria-hidden="true">+{amount} {name}</span>
    </span>
  );
}
