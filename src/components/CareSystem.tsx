import { useEffect, useState } from 'react';
import { GROUND_Y } from '../utils/petStage';
import { ANIM_ART } from '../utils/animArt';
import { SpriteAnim } from './pixel/SpriteAnim';
import foodSprite from 'figma:asset/90d2794255a0abd49ab9e2ca8c9f1c54b45d7cd0.png';
import { tx } from '../utils/i18n';

/* O cocô SAIU do `figma:asset/9087…` (156×145, herança do DigiApp) em
   16/09/2026 — canvas Home, achado 4 / PetDeckEstados: o adereço é o FX
   próprio `anim-poop-plop` do `animArt`, na grade 64 × 2 do vidro. A folha
   toca UMA vez (`forwards`) e PARA no quadro 3/3 — o quadro final É o cocô
   assentado; não existe mais um PNG estático por cima. Sob movimento
   reduzido a animação encolhe para o fim e o quadro 3 aparece direto. */
/* Quadro final do `anim-poop-plop` na grade 64: arte entre x 15..50, base em y 60. */
const CELL = 64, ART_W = 35, ART_CX = 32.5, ART_BASE = 60;
/** O cocô mede ~40% do Soulmon; o quadro anda em passos de 32 px (pixel inteiro em tela 2x). */
export const poopFramePx = (petPx: number) => 32 * Math.max(1, Math.round((petPx * 0.4 * CELL) / ART_W / 32));
/* P8 (beta-2): o x do cocô/comida. Em 66% o objeto caía EM CIMA do botão da mochila (a coluna dos cuidados ocupa de ~65% à borda direita do
   cenário em 390 px) e o toque ia para o objeto sem querer. 55% fica na faixa livre entre a vitrine (47%) e os botões. */
export const CARE_X_PCT = 55;

export interface CareEvent {
  type: 'poop' | 'food';
  requestTime: number;
  showSprite: boolean;
}

interface CareSystemProps {
  careEvent: CareEvent | null;
  onCareEventComplete: () => void;
  language?: 'pt-BR' | 'en-US';
  /** Lado maior visível do Soulmon na cena (px): dá o tamanho e o lugar do cocô. */
  petPx?: number;
  /** Linha dos pés do Soulmon na composição (px do topo). */
  footY?: number;
}

export function CareSystem({ careEvent, onCareEventComplete, language = 'en-US', petPx = 127, footY = 185 }: CareSystemProps) {
  const isPt = language === 'pt-BR';
  if (!careEvent || !careEvent.showSprite) {
    return null;
  }

  const isPoop = careEvent.type === 'poop';
  if (isPoop) {
    const size = poopFramePx(petPx);
    const k = size / CELL;
    // ao lado do Soulmon (centrado), sem encostar; nunca passa da borda direita
    const left = `min(calc(50% + ${Math.round(petPx / 2 + 4 + (ART_W / 2 - ART_CX) * k)}px), calc(100% - ${Math.round((ART_CX + ART_W / 2) * k)}px))`;
    return (
      <div
        className="absolute z-10"
        data-care-poop
        role="img"
        aria-label={tx('Cocô para limpar — dê um banho', 'Poop to clean — use the shower')}
        style={{ left, top: footY - Math.round(ART_BASE * k), width: size, height: size, pointerEvents: 'none' }}
      >
        <SpriteAnim
          key={`plop-${careEvent.requestTime}`}
          sheet={ANIM_ART.poopPlop}
          size={size}
          durationMs={450}
          hold
          style={{ position: 'absolute', left: 0, top: 0 }}
        />
      </div>
    );
  }

  // Cocô/comida ficam APOIADOS no chão do palco, como toda a decoração
  // (utils/petStage.ts). Antes eram `bottom-3 right-3` — uma regra anterior ao
  // palco, que os deixava boiando abaixo da linha do piso. O x é `CARE_X_PCT`: a faixa
  // livre entre a vitrine (47%) e a coluna dos cuidados (a partir de ~65%).
  const SIZE = 48;
  return (
    <div
      className="absolute z-10 animate-in fade-in slide-in-from-bottom-2 duration-300"
      style={{ left: `${CARE_X_PCT}%`, top: `${GROUND_Y}%`, marginLeft: -SIZE / 2, marginTop: -SIZE }}
    >
      <img
        src={foodSprite}
        alt={tx('Comida', 'Food')}
        onClick={onCareEventComplete}
        className="w-12 h-12 object-contain transition-transform cursor-pointer hover:scale-110 active:scale-95"
        title={tx('Alimentar', 'Feed')}
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
}

// getCareMessage foi removida: devolvia "Complete a task!" como resposta a
// fome e cocô — cobrança, e factualmente errada (o cocô é agendado por tempo).
// Não era renderizada em lugar nenhum, mas voltaria a viver com uma linha.

export function scheduleCareEvents(
  lastResetDate: string,
  hasIncompleteTasks: boolean
): { nextPoopTime: number | null; nextFoodTimes: number[] } {
  if (!hasIncompleteTasks) {
    return { nextPoopTime: null, nextFoodTimes: [] };
  }

  const today = new Date();
  const todayStr = today.toDateString();
  
  // Only schedule if we're on the same day
  if (todayStr !== lastResetDate) {
    return { nextPoopTime: null, nextFoodTimes: [] };
  }

  const startOfDay = new Date(today);
  startOfDay.setHours(0, 0, 0, 0);
  
  // Random time for poop (once per day, between 8 AM and 8 PM)
  const poopHour = 8 + Math.random() * 12; // 8 AM to 8 PM
  const nextPoopTime = startOfDay.getTime() + (poopHour * 60 * 60 * 1000);

  // Two random times for food (between 8 AM and 8 PM, at least 3 hours apart)
  const firstFoodHour = 8 + Math.random() * 6; // 8 AM to 2 PM
  const secondFoodHour = 14 + Math.random() * 6; // 2 PM to 8 PM
  
  const nextFoodTimes = [
    startOfDay.getTime() + (firstFoodHour * 60 * 60 * 1000),
    startOfDay.getTime() + (secondFoodHour * 60 * 60 * 1000),
  ];

  return { nextPoopTime, nextFoodTimes };
}
