/**
 * Passeio do Soulmon na tela do computador (app de desktop / Steam).
 *
 * A ponte `window.soulmonDesktopPet` vem de `desktop/electron/auth-preload.js`
 * e só existe dentro do Electron: no navegador e no Android nada aparece.
 */
import { useEffect, useState } from 'react';

export interface DesktopPetBridge {
  isOut(): Promise<boolean>;
  walk(sprite: string, facesLeft: boolean): void;
  onChange(cb: (out: boolean) => void): () => void;
}

const ponte = () => (window as unknown as { soulmonDesktopPet?: DesktopPetBridge }).soulmonDesktopPet;

/** O ponteiro soltou fora da área do app? (arrastar o Soulmon para fora) */
export function soltouFora(x: number, y: number, largura: number, altura: number): boolean {
  return x < 0 || y < 0 || x > largura || y > altura;
}

export function useDesktopPet() {
  const [fora, setFora] = useState(false);
  useEffect(() => {
    const bridge = ponte();
    if (!bridge) return;
    void bridge.isOut().then(setFora);
    return bridge.onChange(setFora);
  }, []);
  return {
    disponivel: !!ponte(),
    fora,
    passear(sprite: string, facesLeft: boolean) {
      ponte()?.walk(new URL(sprite, window.location.href).href, facesLeft);
    },
  };
}
