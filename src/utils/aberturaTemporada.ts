/**
 * Abertura da temporada (dono, 01/12/2026): "PRELÚDIO"/"PRELUDE", uma arte única 9:16 que substitui a splash e o vídeo da
 * intro até 31/12/2026 (virada UTC da temporada da Arena, `arenaSeasonKey`); depois some e volta a abertura de sempre.
 * Só a URL entra na entrada (o arquivo é um asset à parte, ~155 KB).
 */
import preludioPt from '../assets/brand/temporada/preludio-pt.webp';
import preludioEn from '../assets/brand/temporada/preludio-en.webp';
import { arenaSeasonKey } from './arenaLadder';
import { resolveLanguage } from './i18n';
import { readLocal } from './safeStorage';
import { STORAGE_KEYS } from './storageKeys';

export function aberturaDaTemporada(agora: Date | number = Date.now()): { src: string; alt: string } | null {
  if (arenaSeasonKey(agora) > '2026-12') return null;
  return resolveLanguage(readLocal(STORAGE_KEYS.LANGUAGE)) === 'pt-BR'
    ? { src: preludioPt, alt: 'Soulmon: Prelúdio' }
    : { src: preludioEn, alt: 'Soulmon: Prelude' };
}
