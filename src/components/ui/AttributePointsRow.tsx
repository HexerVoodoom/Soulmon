import { PowerIcon, HarmonyIcon, BenevolenceIcon } from '../AlignmentIcons';
import { ATTR_INK, ATTR_LABEL, type AttributePoints, type BranchType } from '../../types/attributes';
import { sm2Hint } from '../form/FormKit';

/** Os 3 valores (Poder/Harmonia/Benevolência) com ícone e cor do caminho. */
export function AttributePointsRow({ attributes, isPt }: { attributes: AttributePoints; isPt: boolean }) {
  const keys: BranchType[] = ['power', 'harmony', 'benevolence'];
  const Icons = { power: PowerIcon, harmony: HarmonyIcon, benevolence: BenevolenceIcon };
  return (
    <div data-testid="category-points" className="sm2-attr-box" style={sm2Hint}>
      {keys.map(a => {
        const AttrIcon = Icons[a];
        const label = isPt ? ATTR_LABEL[a].pt : ATTR_LABEL[a].en;
        const value = attributes[a];
        // Zero fica todo cinza (ícone, nome e número); positivo ganha a cor do
        // atributo em negrito; o +2 (o atributo dominante) vira destaque em pílula.
        const state = value === 0 ? 'zero' : value >= 2 ? 'high' : 'low';
        const tone = state === 'zero' ? 'var(--sm2-muted)' : ATTR_INK[a];
        return (
          <span
            key={a}
            data-attr={a}
            data-points={state}
            style={{
              color: tone,
              fontWeight: state === 'zero' ? 400 : 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              ...(state === 'high'
                ? { padding: '2px 5px', borderRadius: 999, boxShadow: `inset 0 0 0 1.5px ${ATTR_INK[a]}`, background: 'color-mix(in srgb, currentColor 14%, transparent)' }
                : null),
            }}
          >
            <AttrIcon size={18} color={tone} />
            {label}{' '}<span className="sm2-num">{value < 0 ? `−${-value}` : `+${value}`}</span>
          </span>
        );
      })}
    </div>
  );
}
