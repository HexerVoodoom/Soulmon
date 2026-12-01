/**
 * Título da temporada na tela de abertura (dono, 30/11/2026): "Epílogo"/"Epilogue" (Monumento), só na pre-season,
 * até 31/12/2026 na virada UTC da temporada da Arena (`arenaSeasonKey`).
 */
import monumentoPt from '../assets/brand/temporada/monumento-pt.webp';
import monumentoEn from '../assets/brand/temporada/monumento-en.webp';
import { arenaSeasonKey } from './arenaLadder';
import { resolveLanguage } from './i18n';
import { readLocal } from './safeStorage';
import { STORAGE_KEYS } from './storageKeys';

export function tituloDaTemporada(agora: Date | number = Date.now()): { src: string; alt: string } | null {
  if (arenaSeasonKey(agora) > '2026-12') return null;
  return resolveLanguage(readLocal(STORAGE_KEYS.LANGUAGE)) === 'pt-BR'
    ? { src: monumentoPt, alt: 'Epílogo' }
    : { src: monumentoEn, alt: 'Epilogue' };
}
