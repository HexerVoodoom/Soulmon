import { useEffect, useState } from 'react';
import { ModalSheet } from './form/FormKit';
import { readLocal } from '../utils/safeStorage';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { resolveLanguage, tx } from '../utils/i18n';
import { definirVolumeEfeitos, definirVolumeMusica, volumeEfeitos, volumeMusica } from '../utils/audioBus';

interface PonteSom { onOpen(cb: () => void): () => void }

/**
 * Modal de som da versão desktop (Steam): efeitos e música com volume independente.
 * Abre pelo botão de nota da moldura (frame.html → `open-sound` → `soulmonDesktopSound`); fora do Electron nunca monta.
 */
export function DesktopSoundModal() {
  const [open, setOpen] = useState(false);
  const [sfx, setSfx] = useState(() => volumeEfeitos());
  const [musica, setMusica] = useState(() => volumeMusica());
  const language = resolveLanguage(readLocal(STORAGE_KEYS.LANGUAGE));

  useEffect(() => {
    const ponte = (window as unknown as { soulmonDesktopSound?: PonteSom }).soulmonDesktopSound;
    return ponte?.onOpen(() => { setSfx(volumeEfeitos()); setMusica(volumeMusica()); setOpen(true); });
  }, []);

  const linha = (rotulo: string, valor: number, mudar: (v: number) => void, aoMudar: (v: number) => void) => (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span>{rotulo}: {Math.round(valor * 100)}%</span>
      <input type="range" min={0} max={100} step={5} value={Math.round(valor * 100)} aria-label={rotulo}
        onChange={e => { const v = Number(e.target.value) / 100; mudar(v); aoMudar(v); }} />
    </label>
  );

  return (
    <ModalSheet open={open} onClose={() => setOpen(false)} language={language} placement="center" maxWidth={360}
      title={tx('Som', 'Sound')}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {linha(tx('Efeitos sonoros', 'Sound effects'), sfx, setSfx, definirVolumeEfeitos)}
        {linha(tx('Música', 'Music'), musica, setMusica, definirVolumeMusica)}
      </div>
    </ModalSheet>
  );
}
