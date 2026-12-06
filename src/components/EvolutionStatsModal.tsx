import { ModalSheet, sm2Button, sm2Text } from './form/FormKit';
import iconHp from '../assets/soulmon/icones-ui/hp.png';
import iconAtk from '../assets/soulmon/icones-ui/stat-ataque.png';
import iconDef from '../assets/soulmon/icones-ui/stat-defesa.png';
import iconSpd from '../assets/soulmon/icones-ui/stat-velocidade.png';
import { formatDelta, type EvoStatId, type EvoStatsDelta } from '../utils/evolutionStatsDelta';
import { soulLevelLabel } from '../utils/soulXP';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';

/**
 * O MODALZINHO DEPOIS DA EVOLUÇÃO (05/11/2026, pedido do dono): quanto subiu cada atributo do Soulmon, "antes → depois (+N)".
 * Os números vêm de `utils/evolutionStatsDelta.ts` (a derivação do combate); aqui só se desenha. Entra na fila central como
 * `evoStats`, depois da cerimônia. Sem animação própria: o fade do `ModalSheet` já respeita `prefers-reduced-motion`.
 * Delta 0 aparece como "+0" em peso 400. Não existe "−N": evoluir nunca reduz um atributo (REGISTRO §229).
 */
const STATS: Record<EvoStatId, { art: string; pt: string; en: string }> = {
  hp: { art: iconHp, pt: 'Vida', en: 'HP' },
  atk: { art: iconAtk, pt: 'Ataque', en: 'Attack' },
  def: { art: iconDef, pt: 'Defesa', en: 'Defense' },
  spd: { art: iconSpd, pt: 'Velocidade', en: 'Speed' },
};

export function EvolutionStatsModal({ delta, stageName, language, onClose }: { delta: EvoStatsDelta; stageName: string; language: Language; onClose: () => void }) {
  const isPt = language === 'pt-BR';
  const title = tx('Seus atributos', 'Your stats');
  return (
    <ModalSheet
      open
      placement="center"
      onClose={onClose}
      language={language}
      title={title}
      maxWidth={340}
      footer={<button type="button" onClick={onClose} style={{ ...sm2Button('primary'), width: '100%' }} data-evo-stats-ok>{tx('Ótimo', 'Great')}</button>}
    >
      <div data-evo-stats-modal>
        <p style={{ ...sm2Text, margin: '0 0 8px' }}>
          {isPt ? `${stageName} chegou a ${soulLevelLabel(delta.levelAfter)}.` : `${stageName} reached ${soulLevelLabel(delta.levelAfter)}.`}
        </p>
        <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {delta.rows.map(r => {
            const s = STATS[r.id];
            const label = isPt ? s.pt : s.en;
            const subiu = r.delta > 0;
            return (
              <li
                key={r.id}
                data-evo-stat={r.id}
                data-evo-delta={r.delta}
                style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 32 }}
              >
                <img src={s.art} alt="" aria-hidden="true" draggable={false} width={20} height={20} data-evo-stat-icon={r.id} style={{ width: 20, height: 20, objectFit: 'contain', imageRendering: 'pixelated', opacity: subiu ? 1 : 0.6 }} />
                <span style={{ ...sm2Text, flex: 1, margin: 0 }}>{label}</span>
                <span className="sm2-num" style={{ ...sm2Text, margin: 0, fontWeight: 500 }}>
                  <span style={{ color: 'var(--sm2-muted)', fontWeight: 400 }}>{r.before}</span>
                  <span aria-hidden="true">{' \u2192 '}</span>
                  <span className="sm2-sr-only">{tx(' para ', ' to ')}</span>
                  {r.after}
                  {' '}
                  <span style={{ color: subiu ? 'var(--sm2-primary-ink)' : 'var(--sm2-muted)', fontWeight: subiu ? 500 : 400 }}>({formatDelta(r.delta)})</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </ModalSheet>
  );
}
