// NPCs de teste pra Biblioteca — reaproveita 3 dos INICIAIS (nunca arte de boss, dono 26/12/2026) só pra dar conteúdo
// à página sem precisar de contas reais. Marcados com `isNpc` (sem
// friend/gift — não existe profile de verdade no KV pra esses ids).
import { STARTER_SPRITES, STARTER_NAMES } from './sprites';
import type { DirectoryPlayer } from './community';

export interface LibraryNpc extends DirectoryPlayer {
  isNpc: true;
  spriteUrl: string;
}

export const LIBRARY_NPCS: LibraryNpc[] = [
  {
    id: 'npc-pyraka', name: 'Kaelen', petName: STARTER_NAMES.meteoro,
    stage: 'champion-power', unlockedStages: ['rookie', 'champion-power'],
    pvpEnabled: false, daysPlaying: 47,
    isNpc: true, spriteUrl: STARTER_SPRITES.meteoro,
  },
  {
    id: 'npc-orrin', name: 'Orrin', petName: STARTER_NAMES.alento,
    stage: 'ultimate-harmony', unlockedStages: ['rookie', 'champion-harmony', 'ultimate-harmony'],
    pvpEnabled: false, daysPlaying: 88,
    isNpc: true, spriteUrl: STARTER_SPRITES.alento,
  },
  {
    id: 'npc-thalindra', name: 'Thalindra', petName: STARTER_NAMES.nascente,
    stage: 'mega-benevolence', unlockedStages: ['rookie', 'champion-benevolence', 'ultimate-benevolence', 'mega-benevolence'],
    pvpEnabled: false, daysPlaying: 133,
    isNpc: true, spriteUrl: STARTER_SPRITES.nascente,
  },
];
