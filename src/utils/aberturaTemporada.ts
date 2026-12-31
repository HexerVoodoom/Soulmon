/**
 * Abertura da temporada (dono, 01/12/2026): "PRELÚDIO"/"PRELUDE", uma arte única 9:16 que substitui a splash e o vídeo da
 * intro até 31/12/2026 (virada UTC da temporada da Arena, `arenaSeasonKey`). Janeiro de 2027: "BEYOND THE GATES"/"ALÉM DOS PORTÕES"
 * (§ALEM-DOS-PORTOES); depois some e volta a abertura de sempre.
 * Só a URL entra na entrada (o arquivo é um asset à parte, ~155 KB).
 */
import preludioPt from '../assets/brand/temporada/preludio-pt.webp';
import preludioEn from '../assets/brand/temporada/preludio-en.webp';
import portoesPt from '../assets/brand/temporada/alem-dos-portoes-pt.webp';
import portoesEn from '../assets/brand/temporada/alem-dos-portoes-en.webp';
import { arenaSeasonKey } from './arenaLadder';
import { resolveLanguage } from './i18n';
import { readLocal } from './safeStorage';
import { STORAGE_KEYS } from './storageKeys';

export function aberturaDaTemporada(agora: Date | number = Date.now()): { src: string; alt: string } | null {
  const mes = arenaSeasonKey(agora);
  if (mes > '2027-01') return null;
  const pt = resolveLanguage(readLocal(STORAGE_KEYS.LANGUAGE)) === 'pt-BR';
  if (mes === '2027-01') {
    return pt ? { src: portoesPt, alt: 'Soulmon: Além dos Portões' } : { src: portoesEn, alt: 'Soulmon: Beyond the Gates' };
  }
  return pt
    ? { src: preludioPt, alt: 'Soulmon: Prelúdio' }
    : { src: preludioEn, alt: 'Soulmon: Prelude' };
}
