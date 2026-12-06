/**
 * Passeio do Soulmon na tela do computador (app de desktop / Steam).
 *
 * A ponte `window.soulmonDesktopPet` vem de `desktop/electron/auth-preload.js`
 * e só existe dentro do Electron: no navegador e no Android nada aparece.
 */
import { useEffect, useState } from 'react';
import { scaleStageOf, sizeProfileFor, getPetSizeSeed, PROFILE_FACTOR, type ScaleStage, type SizeProfile } from './spriteScale';

/** Dados do Soulmon que o overlay precisa (tamanho e cartão ao clicar). Casca antiga ignora o 3º argumento. */
export interface DesktopPetInfo {
  scale: number;
  name: string;
  stageName: string;
  hearts: number;
  maxHearts: number;
  energy: number;
  maxEnergy: number;
}

export interface DesktopPetBridge {
  isOut(): Promise<boolean>;
  walk(sprite: string, facesLeft: boolean, info?: DesktopPetInfo): void;
  onChange(cb: (out: boolean) => void): () => void;
}

const ponte = () => (window as unknown as { soulmonDesktopPet?: DesktopPetBridge }).soulmonDesktopPet;

/**
 * Tamanho do Soulmon na barra, em múltiplos do bebê (dono, 06/12/2026: bebê = o tamanho de hoje, cada estágio maior,
 * Ultra = o triplo). Só o overlay do desktop usa; o app segue com `STAGE_TARGET`.
 */
export const DESKTOP_STAGE_SCALE: Readonly<Record<ScaleStage, number>> = {
  bb: 1, rookie: 1.25, champion: 1.6, ultimate: 2, mega: 2.5, ultra: 3,
};

/** Mini (`tiny`) e Huge mudam o tamanho; `small` segue o fator do app. */
const DESKTOP_PROFILE_FACTOR: Readonly<Record<SizeProfile, number>> = { ...PROFILE_FACTOR, tiny: 0.7, huge: 1.4 };

/** Escala do pet atual: o porte (Mini/Huge) vem da semente do save, como no app. */
export function desktopPetScaleAtual(stage: string | undefined | null): number {
  return desktopPetScale(stage, sizeProfileFor(getPetSizeSeed()));
}

export function desktopPetScale(stage: string | undefined | null, profile: SizeProfile = 'standard'): number {
  return DESKTOP_STAGE_SCALE[scaleStageOf(stage)] * DESKTOP_PROFILE_FACTOR[profile];
}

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
    passear(sprite: string, facesLeft: boolean, info?: DesktopPetInfo) {
      ponte()?.walk(new URL(sprite, window.location.href).href, facesLeft, info);
    },
  };
}
