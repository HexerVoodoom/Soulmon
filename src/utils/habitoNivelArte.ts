import lv1 from '../assets/soulmon/habito/habito-lv1.webp';
import lv2 from '../assets/soulmon/habito/habito-lv2.webp';
import lv3 from '../assets/soulmon/habito/habito-lv3.webp';

/** Arte do nível de um hábito (cristal → cristal com folhas → cristal florido); igual para todos os hábitos. Nível sem arte usa a do mais alto disponível. */
const ARTES: readonly string[] = [lv1, lv2, lv3];

export function arteDoNivel(nivel: number): string {
  const i = Math.min(ARTES.length, Math.max(1, Math.floor(nivel) || 1));
  return ARTES[i - 1];
}
