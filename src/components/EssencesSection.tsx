import { useState } from 'react';
import { elementIcon } from '../utils/elementIconArt';
import { nightmareIcon } from '../utils/nightmareElement';
import { essenceName } from '../utils/essences';
import { ElementBaseSlots, emptySlots } from './ElementBaseSlots';
import { elementMatchesBases } from '../utils/elementPotion';
import { tx } from '../utils/i18n';

/**
 * ESSÊNCIAS (Laboratório > Arquivo, logo abaixo da coleção de Sonhos; 28/10/2026, REGISTRO §183). Só as com quantidade > 0.
 * Cada uma é o ÍCONE DO PRÓPRIO ELEMENTO (sem arte nova, nunca dentro de caixa) + a quantidade; tocar mostra o nome (EN/PT).
 * Pesadelo: só coleta (a dica diz "ainda sem uso", sem prometer nada). Sem nenhuma, a seção nem aparece.
 */
export function EssencesSection({ essences, language = 'en-US' }: { essences: Record<string, number> | undefined; language?: string }) {
  const isPt = language === 'pt-BR';
  const [openId, setOpenId] = useState<string | null>(null);
  // Filtro por bases (o mesmo do Cambista, `ElementBaseSlots` + regra E de `elementMatchesBases`).
  const [bases, setBases] = useState<(string | null)[]>(emptySlots);
  const all = Object.entries(essences ?? {}).filter(([, n]) => n > 0);
  if (all.length === 0) return null;
  const list = all.filter(([id]) => elementMatchesBases(id, bases));
  return (
    <section data-essences aria-label={tx('Essências', 'Essences')}>
      <p className="sm2-lib-s" style={{ margin: '0 0 8px' }}>{tx('Essências', 'Essences')}</p>
      <div style={{ margin: '0 0 12px' }} data-base-filter>
        <ElementBaseSlots slots={bases} isPt={isPt} onChange={(i, v) => { setBases(s => s.map((x, j) => (j === i ? v : x))); setOpenId(null); }} />
      </div>
      {list.length === 0 && (
        <p className="sm2-lib-s" data-filter-empty style={{ margin: 0 }}>{tx('Nenhuma essência com essas bases.', 'No essence with these bases.')}</p>
      )}
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {list.map(([id, n]) => {
          const icon = id === 'pesadelo' ? nightmareIcon() : elementIcon(id);
          const name = essenceName(id, isPt);
          return (
            <li key={id} data-essence={id}>
              <button type="button" aria-label={`${name}: ${n}`} aria-pressed={openId === id} onClick={() => setOpenId(openId === id ? null : id)}
                className="sm2-lab-essence">
                {!icon && <span className="sm2-lib-s">{name}</span>}
                {icon && <img src={icon} alt="" aria-hidden="true" width={24} height={24} draggable={false} style={{ width: 24, height: 24, imageRendering: 'pixelated' }} />}
                <span className="sm2-num">{n}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {openId && (
        <p role="status" data-essence-tip className="sm2-lib-s" style={{ margin: '8px 0 0', color: 'var(--sm2-ink)' }}>
          {essenceName(openId, isPt)}
          {openId === 'pesadelo' && <span data-essence-sem-uso>{tx(' · ainda sem uso, só guardar.', ' · no use yet, just keep it.')}</span>}
        </p>
      )}
    </section>
  );
}
