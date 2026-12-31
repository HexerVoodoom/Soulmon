import { useEffect, useState } from 'react';
import { SoulmonWidget } from '../plugins/SoulmonWidgetPlugin';
import { ActionRow } from './form/FormKit';
import { tx } from '../utils/i18n';

/** Entrada do papel de parede vivo: só aparece no APK que o tem e no aparelho que o aceita. */
export function WallpaperRow() {
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    SoulmonWidget.wallpaperInfo().then(r => setSupported(r.supported === true), () => {});
  }, []);
  if (!supported) return null;
  return <ActionRow label={tx('Papel de parede vivo', 'Live wallpaper')} onClick={() => { SoulmonWidget.openWallpaperSetup().catch(() => {}); }} />;
}
