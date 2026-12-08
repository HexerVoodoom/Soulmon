import type { CSSProperties } from 'react';
import { NpcSequence, type NpcSequenceLine } from './NpcSequence';
import { SoulLinkCard } from './SoulLinkCard';
import { LOT_NPC_ART } from '../assets/soulmon/npcs';
import type { Entitlement } from '../utils/entitlements';
import { tx } from '../utils/i18n';

/**
 * D-29 (spec PEDIDO-DONO-ROOKIE-SOULLINK §4): a parede do Champion. Com a barra cheia e a evolução paga, o botão vira
 * "Equipar Soul Link" e o toque abre o Mysterious Summon (o mesmo corvo do receptáculo, D-27) vendendo o Soul Link
 * pelo mesmo card da Vesca (D-30, SKU `soulmon.unlock.full`).
 */
export function SoulLinkParede({ language, onUnlocked, onFallback, onClose }: {
  language: 'pt-BR' | 'en-US';
  onUnlocked: (ent: Entitlement) => void;
  onFallback: () => void;
  onClose: () => void;
}) {
  const fala: NpcSequenceLine = {
    speaker: tx('Summon misterioso', 'Mysterious Summon'),
    art: LOT_NPC_ART['laboratorio:perfil'],
    text: tx('Para evoluir mais, você precisa desse equipamento.', 'To evolve further, you need this equipment.'),
  };
  return (
    <div data-soul-link-parede>
      <NpcSequence
        language={language}
        label={tx('Summon misterioso', 'Mysterious Summon')}
        lines={[fala]}
        closeOnTap={false}
        /* A janela do NPC é sempre escura: o texto do card segue a tinta do balão, não a do tema. */
        action={<div style={{ '--sm2-ink': 'var(--sm2-balao-ink, #E9F5F2)', '--sm2-muted': 'var(--sm2-balao-ink, #E9F5F2)' } as CSSProperties}>
          <SoulLinkCard isPt={language === 'pt-BR'} onUnlocked={onUnlocked} onFallback={onFallback} naParede />
        </div>}
        onFinish={onClose}
      />
    </div>
  );
}

