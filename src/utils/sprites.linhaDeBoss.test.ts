import { describe, it, expect } from 'vitest';
import { BOSS_LINE_STAND_IN, DUNGEON_LINE_SPRITES, STARTER_SPRITES, getLineSpriteForStage, getSpriteForStage, isBossSprite } from './sprites';
import { opponentIcon, opponentSprite } from './opponentArt';
import { spriteForMember } from './groveStage';
import { LIBRARY_NPCS } from './libraryNpcs';

const ESTAGIOS = ['rookie', 'champion-power', 'ultimate-harmony', 'mega-benevolence', 'ultra'];

describe('arte de boss nunca representa um Soulmon (dono, 26/12/2026)', () => {
  it('toda linha da masmorra tem reserva: linha nova de boss sem ela reprova', () => {
    expect(Object.keys(BOSS_LINE_STAND_IN).sort()).toEqual(Object.keys(DUNGEON_LINE_SPRITES).sort());
    for (const l of Object.values(DUNGEON_LINE_SPRITES)) for (const u of Object.values(l)) expect(isBossSprite(u)).toBe(true);
  });
  it('save e perfil antigos com linha de boss: o mesmo inicial em todo estágio, sem ícone-ficha da linha velha', () => {
    for (const [linha, inicial] of Object.entries(BOSS_LINE_STAND_IN)) for (const stage of ESTAGIOS) {
      const esperado = STARTER_SPRITES[inicial];
      expect(getSpriteForStage(stage, linha), `${linha}/${stage}`).toBe(esperado);
      expect(getLineSpriteForStage(stage, linha)).toBe(esperado);
      expect(opponentSprite({ stage, artLine: linha, id: 'x' })).toBe(esperado);
      expect(opponentIcon({ stage, artLine: linha, id: 'x' }, 64)).toBeUndefined();
    }
  });
  it('membro do Bosque/Guerra sem sprite público, com ou sem linha, é um inicial', () => {
    const iniciais = Object.values(STARTER_SPRITES);
    for (let i = 0; i < 40; i++) expect(iniciais).toContain(spriteForMember(`m${i}`));
    for (const linha of Object.keys(BOSS_LINE_STAND_IN)) expect(iniciais).toContain(spriteForMember('m', linha));
  });
  it('NPCs da Biblioteca', () => {
    for (const n of LIBRARY_NPCS) expect(isBossSprite(n.spriteUrl), n.id).toBe(false);
  });
});
