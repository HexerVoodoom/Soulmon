import { useMemo } from 'react';
import { NpcSequence, type NpcSequenceLine } from './NpcSequence';
import { AREA_INTRO_COPY } from '../utils/areaIntroCopy';
import { lotNpcVoice } from '../utils/areaNpcVoice';
import { lotNpcArt } from '../assets/soulmon/npcs';
import { areaLabel, type AreaId } from '../navigation';
import type { Language } from '../utils/i18n';

/**
 * O NPC apresenta o PRÉDIO na 1ª visita (29/11/2026). Intersticial da fila (`areaIntro`): `NpcSequence` em tela cheia, toque
 * avança, "Pular" encerra. Quem monta grava o visto (ao MOSTRAR); este componente não grava nada, não toca som, não recompensa.
 */
export function AreaIntro({ area, language, onFinish }: { area: AreaId; language: Language; onFinish: (how: 'done' | 'skip') => void }) {
  const isPt = language === 'pt-BR';
  const lines = useMemo<NpcSequenceLine[]>(() => AREA_INTRO_COPY[area].map(l => ({
    speaker: lotNpcVoice(area, l.lot, language).name,
    art: lotNpcArt(area, l.lot),
    text: isPt ? l.pt : l.en,
    busto: area === 'arena' && l.lot === 'duelo',
  })), [area, language, isPt]);

  return <NpcSequence lines={lines} language={language} label={areaLabel(area, isPt)} onFinish={onFinish} />;
}

export default AreaIntro;
