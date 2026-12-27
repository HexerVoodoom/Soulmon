/**
 * Ícone de MATERIAL (REGISTRO §88, D1): a arte de `assets/soulmon/materiais/` (nome em `materialCopy.ts`), carregada
 * SOB DEMANDA (não entra no chunk de entrada). Sem arte (ou enquanto carrega) cai no emoji de `MaterialDef.icon`.
 */
import { useEffect, useState } from 'react';
import { MATERIAL_COPY } from '../utils/materialCopy';
import type { MaterialId } from '../utils/buildingQuests';

const mods = import.meta.glob<string>('../assets/soulmon/materiais/*.{png,webp}', { import: 'default' });
const porId = new Map<string, () => Promise<string>>();
for (const [caminho, load] of Object.entries(mods)) porId.set(caminho.split('/').pop()!.replace(/\.(png|webp)$/, ''), load);

const artOf = (id: string) => porId.get(MATERIAL_COPY[id as MaterialId]?.art ?? '');

export function MaterialIcon({ id, emoji, size = 18 }: { id: string; emoji: string; size?: number }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    const load = artOf(id);
    if (load) void load().then((u) => { if (vivo) setUrl(u); }).catch(() => {});
    return () => { vivo = false; };
  }, [id]);
  if (!url) return <span aria-hidden="true">{emoji}</span>;
  return <img src={url} alt="" aria-hidden="true" draggable={false} width={size} height={size} style={{ width: size, height: size, verticalAlign: '-0.3em', imageRendering: 'pixelated' }} />;
}
