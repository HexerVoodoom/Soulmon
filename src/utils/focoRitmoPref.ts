import { readJson, writeJson } from './safeStorage';
import { STORAGE_KEYS } from './storageKeys';
import { DEFAULT_FOCO_MODE, isFocoMode, type FocoModeId } from './focoModos';

/** O ritmo escolhido (lápis) mora na preferência da jornada, só no aparelho. FocusBoard e Oficina leem e gravam aqui: um valor só. */
export const loadRitmoPref = (): FocoModeId => {
  const r = readJson<{ mode?: unknown } | null>(STORAGE_KEYS.FOCO_JOURNEY_PREFS, null);
  return isFocoMode(r?.mode) ? r.mode : DEFAULT_FOCO_MODE;
};
/** Grava só o ritmo e preserva o resto da preferência (cenário). */
export const saveRitmoPref = (mode: FocoModeId): void => {
  const r = readJson<Record<string, unknown> | null>(STORAGE_KEYS.FOCO_JOURNEY_PREFS, null);
  writeJson(STORAGE_KEYS.FOCO_JOURNEY_PREFS, { ...(r && typeof r === 'object' ? r : {}), mode }, { silent: true });
};
