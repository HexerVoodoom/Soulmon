/**
 * Brasão de cada tipo (dono, 10/12/2026): arte v6 aprovada, recortada do magenta. Decorativo: o nome acessível é de quem o usa.
 */
import power from '../../assets/soulmon/rps/brasao-power.png';
import harmony from '../../assets/soulmon/rps/brasao-harmony.png';
import benevolence from '../../assets/soulmon/rps/brasao-benevolence.png';
import type { BranchType } from '../../types/attributes';

const ARTE = { power, harmony, benevolence } as const;

export function BrasaoAtributo({ attr, size }: { attr: BranchType; size: number }) {
  return <img src={ARTE[attr]} alt="" width={size} height={size} data-brasao={attr} style={{ display: 'block', flex: 'none' }} />;
}
