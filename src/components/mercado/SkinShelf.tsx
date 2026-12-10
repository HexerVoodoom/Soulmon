import { useState } from 'react';
import { BitsAmount } from '../ui/BitsAmount';
import { sm2Button, sm2Hint, sm2Text } from '../form/FormKit';
import { HOME_SKINS_VISIVEIS as HOME_SKINS, type HomeSkin } from '../../utils/homeSkin';
import { ACHIEVEMENT_LABELS } from '../../utils/achievements';
import { HOME_SKIN_THUMBS } from '../../utils/homeSkinArt';
import type { Language } from '../../utils/i18n';
import { tx } from '../../utils/i18n';

export interface HomeSkinsPanel {
  /** Ids que o jogador pode usar (compradas, grátis e de conquista abertas). */
  posse: readonly string[];
  /** Compra em Bits. Devolve false na recusa. */
  onBuy: (id: string) => boolean;
}

/**
 * A prateleira de SKINS DA HOME da Panora (§P5-SKIN-HOME): o 4º tipo da lojinha, ao lado de Backgrounds, Frames e Widget.
 * Só as de origem `shop` se compram (Bits, dois toques); as demais mostram COMO se abrem. D-55: a possuída não aparece; equipar é em Perfil › Home.
 * A regra é de `utils/homeSkin.ts`.
 */
export function SkinShelf({ language, balance, panel }: { language: Language; balance: number; panel: HomeSkinsPanel }) {
  const isPt = language === 'pt-BR';
  const [confirmando, setConfirmando] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const como = (k: HomeSkin): string => {
    if (k.achievementId && (k.origin === 'achievement')) {
      const c = ACHIEVEMENT_LABELS[k.achievementId];
      return isPt ? `Conquista: ${c.pt}.` : `Achievement: ${c.en}.`;
    }
    if (k.origin === 'plano12m') return (isPt ? k.howPt : k.howEn) ?? '';
    return (isPt ? k.howPt : k.howEn) ?? '';
  };

  const aVenda = HOME_SKINS.filter(k => !panel.posse.includes(k.id));

  return (
    <div data-skin-shelf style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {aviso && <p role="status" style={{ ...sm2Hint, margin: 0 }}>{aviso}</p>}
      {aVenda.length === 0 && <p data-skin-shelf-empty style={{ ...sm2Hint, textAlign: 'center', padding: '16px 0', margin: 0 }}>{tx('Tudo daqui já é seu.', 'Everything here is already yours.')}</p>}
      {aVenda.map(k => {
        const nome = isPt ? k.namePt : k.nameEn;
        const price = k.price ?? 0;
        const thumb = HOME_SKIN_THUMBS[k.id];
        return (
          <div key={k.id} data-skin-item={k.id} style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 72, padding: '8px 12px', boxSizing: 'border-box', borderRadius: 'var(--sm2-radius-lg)', background: 'var(--sm2-surface-2)' }}>
            <span aria-hidden="true" style={{ flex: 'none', width: 40, height: 56, borderRadius: 6, overflow: 'hidden', background: `linear-gradient(160deg, ${k.bg}, ${k.accent})`, border: `2px solid ${k.accent}` }}>
              {thumb && <img src={thumb} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />}
            </span>
            <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ ...sm2Text, fontWeight: 500, overflowWrap: 'anywhere' }}>{nome}</span>
              {k.origin !== 'shop' && <span style={sm2Hint}>{como(k)}</span>}
            </span>
            {k.origin === 'shop' ? (
              confirmando === k.id ? (
                <button type="button" data-skin-confirm={k.id} aria-label={isPt ? `Confirmar ${price} Bits` : `Confirm ${price} Bits`} style={{ ...sm2Button('primary', false, 'sm'), flex: 'none' }}
                  onClick={() => {
                    const ok = panel.onBuy(k.id);
                    setConfirmando(null);
                    setAviso(ok ? (isPt ? `${nome} comprada.` : `${nome} purchased.`) : tx('Não deu para comprar agora.', "Couldn't buy it right now."));
                  }}>
                  {tx('Confirmar', 'Confirm')}
                </button>
              ) : (
                <button type="button" data-skin-buy={k.id} disabled={balance < price} style={{ ...sm2Button('outline', balance < price, 'sm'), flex: 'none' }}
                  onClick={() => { setAviso(null); setConfirmando(k.id); }}>
                  <BitsAmount value={price} />
                </button>
              )
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
