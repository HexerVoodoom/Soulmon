/** Entrega ao servidor as voltas da exploração do papel de parede vivo. Quem decide e credita (por carta) é `/api/wallpaper-return`. */
import { SoulmonWidget } from '../plugins/SoulmonWidgetPlugin';
import { authHeaders } from './auth';

/** Os Bits que saíram por carta agora. APK sem o recurso, sem voltas ou sem rede = 0; o que não teve resposta fica no aparelho para a próxima. */
export async function deliverWallpaperReturns(saveId: string): Promise<number> {
  try {
    const { ids } = await SoulmonWidget.peekWallpaperReturns();
    if (!Array.isArray(ids) || ids.length === 0) return 0;
    const res = await fetch(`/api/wallpaper-return?id=${encodeURIComponent(saveId)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
      body: JSON.stringify({ ids }),
    });
    if (!res.ok) return 0;
    const { paid, handled } = await res.json() as { paid?: number; handled?: string[] };
    if (Array.isArray(handled) && handled.length > 0) await SoulmonWidget.ackWallpaperReturns({ ids: handled });
    return typeof paid === 'number' ? paid : 0;
  } catch {
    return 0;
  }
}
