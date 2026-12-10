/**
 * Brasão de cada tipo (pedido do dono, 10/12/2026): reuso do GLIFO (`AlignmentIcons`) e das cores da árvore de evolução
 * (`ARVORE_COR` no aro, `CAMINHO_COR` no glifo). Vetor, sem arte nova. Decorativo: o nome acessível é de quem o usa.
 */
import { PowerIcon, HarmonyIcon, BenevolenceIcon } from '../AlignmentIcons';
import { ARVORE_COR, ATTR_ON_FILL_INK, CAMINHO_COR, type BranchType } from '../../types/attributes';

const GLIFO = { power: PowerIcon, harmony: HarmonyIcon, benevolence: BenevolenceIcon } as const;
const ESCUDO = 'M32 4 L57 11 V33 C57 47 46 55 32 61 C18 55 7 47 7 33 V11 Z';

export function BrasaoAtributo({ attr, size }: { attr: BranchType; size: number }) {
  const Glifo = GLIFO[attr];
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" data-brasao={attr} style={{ display: 'block', flex: 'none' }}>
      <path d={ESCUDO} fill="none" stroke={ATTR_ON_FILL_INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={ESCUDO} fill={ATTR_ON_FILL_INK} />
      <path d={ESCUDO} fill={ARVORE_COR[attr]} fillOpacity={0.28} stroke={ARVORE_COR[attr]} strokeWidth={3.5} strokeLinejoin="round" />
      {/* Filete interno: é o que faz o escudo ler como brasão, e não como botão chapado. */}
      <path d={ESCUDO} transform="translate(32 32) scale(.8) translate(-32 -32)" fill="none" stroke={CAMINHO_COR[attr]} strokeOpacity={0.45} strokeWidth={1.5} />
      {/* O triângulo tem o peso embaixo: desce menos que os outros para ficar no centro óptico do escudo. */}
      <g transform={`translate(15 ${attr === 'power' ? 12 : 13})`}>
        <Glifo size={34} color={CAMINHO_COR[attr]} strokeWidth={2.4} />
      </g>
    </svg>
  );
}
