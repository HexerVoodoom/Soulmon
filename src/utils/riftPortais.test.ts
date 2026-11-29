import { describe, expect, it } from 'vitest';
import { RIFT_SET_COUNT } from './riftSets';
import {
  RIFT_PORTAL_COUNT, markPortalsSeen, parkAtPortal, riftPortalHere, riftPortalLayer, riftPortalNodeIndex, riftPortalOfLayer, riftPortalOfNode,
  riftPortalRedirect, riftPortalsUnlocked, riftTeleportRefusal, sanitizePortalsSeen, teleportToPortal, firstFloorOfSet, type RiftMapSave,
  isRiftPortalLayer, riftCombatLayer, riftPortalY, riftNodeY, riftMapNode, riftVisibleRange, sanitizeResumeLayer,
} from './riftMap';

describe('portais do Rift (REGISTRO §471)', () => {
  it('um portal a cada 50 camadas: 10 portais, cada um no 2º andar do nó que contém a camada', () => {
    expect(RIFT_PORTAL_COUNT).toBe(10);
    expect(RIFT_SET_COUNT * 2).toBe(546);
    for (let k = 1; k <= 10; k++) {
      expect(riftPortalLayer(k)).toBe(50 * k);
      expect(riftPortalNodeIndex(k)).toBe(25 * k - 1);
      expect(firstFloorOfSet(riftPortalNodeIndex(k)) + 1).toBe(50 * k); // 50 é sempre o 2º andar do nó (49-50)
      expect(riftPortalOfNode(riftPortalNodeIndex(k))).toBe(k);
      expect(riftPortalOfLayer(50 * k)).toBe(k);
    }
    expect(riftPortalOfLayer(49)).toBeUndefined();
    expect(riftPortalOfLayer(550)).toBeUndefined();
    expect(riftPortalOfNode(0)).toBeUndefined();
  });
  it('desbloqueio sai do recorde, é um prefixo e é idempotente; save antigo (sem campo) funciona', () => {
    expect(riftPortalsUnlocked({})).toBe(0);
    expect(riftPortalsUnlocked({ dungeonDepthRecord: 49 })).toBe(0);
    expect(riftPortalsUnlocked({ dungeonDepthRecord: 50 })).toBe(1);
    expect(riftPortalsUnlocked({ dungeonDepthRecord: 999 })).toBe(10);
    const a = markPortalsSeen<RiftMapSave>({ dungeonDepthRecord: 120 });
    expect(a.riftPortalsSeen).toBe(2);
    expect(markPortalsSeen(a)).toBe(a);
    expect(sanitizePortalsSeen('x')).toBe(0);
    expect(sanitizePortalsSeen(99)).toBe(10);
    expect(sanitizePortalsSeen(-3)).toBe(0);
  });
  it('o portal é etapa própria: sem luta, fica entre o nó do 49 e o do 51, e o nó mostra só o andar de combate', () => {
    expect(isRiftPortalLayer(100)).toBe(true);
    expect(riftCombatLayer(100)).toBe(101);
    expect(riftCombatLayer(99)).toBe(99);
    const i = riftPortalNodeIndex(2);
    expect(riftMapNode(i, {}).label).toBe('99');
    expect(riftMapNode(i + 1, {}).label).toBe('101-102');
    expect(riftPortalY(2)).toBeGreaterThan(riftNodeY(i));
    expect(riftPortalY(2)).toBeLessThan(riftNodeY(i + 1));
    expect(riftNodeY(i + 1) - riftNodeY(i)).toBeGreaterThan(riftNodeY(i) - riftNodeY(i - 1));
  });
  it('a janela visível cobre o nó que está na tela mesmo depois de vários portais', () => {
    for (const i of [0, 24, 25, 120, 249, 250, RIFT_SET_COUNT - 1]) {
      const r = riftVisibleRange(riftNodeY(i) - 300, 640);
      expect(r.from).toBeLessThanOrEqual(i);
      expect(r.to).toBeGreaterThanOrEqual(i);
    }
  });
  it('teleporte só de portal para portal liberado, sem descida em andamento', () => {
    const s = { dungeonDepthRecord: 150, dungeonResumeLayer: 51 }; // logo depois do portal 50, com 50/100/150 liberados
    expect(riftPortalHere(s)).toBe(1);
    expect(riftTeleportRefusal(s, 3)).toBeUndefined();
    expect(riftTeleportRefusal(s, 4)).toBe('locked');
    expect(riftTeleportRefusal(s, 1)).toBe('same');
    expect(riftTeleportRefusal(s, 11)).toBe('invalid');
    expect(riftTeleportRefusal({ ...s, dungeonAway: { layer: 51 } }, 3)).toBe('busy');
    expect(riftTeleportRefusal({ dungeonDepthRecord: 150, dungeonResumeLayer: 53 }, 3)).toBe('not-at-portal');
    const t = teleportToPortal(s, 3);
    expect(t.dungeonResumeLayer).toBe(151); // o andar logo depois do portal 150
    expect(sanitizeResumeLayer(t.dungeonResumeLayer)).toBe(151);
    expect(t.dungeonDepthRecord).toBe(150); // recorde intacto
    expect(teleportToPortal(s, 4)).toBe(s);
    expect(teleportToPortal(s, 1)).toBe(s);
  });
  it('a descida para no portal só se há outro mais fundo liberado; parkAtPortal deixa o jogador no portal', () => {
    expect(riftPortalRedirect({ dungeonDepthRecord: 50 }, 50)).toBeUndefined(); // o mais fundo: segue a descida
    expect(riftPortalRedirect({ dungeonDepthRecord: 100 }, 50)).toBe(1);
    expect(riftPortalRedirect({ dungeonDepthRecord: 100 }, 49)).toBeUndefined();
    const p = parkAtPortal<RiftMapSave>({ dungeonDepthRecord: 150 }, 2);
    expect(p.dungeonResumeLayer).toBe(101);
    expect(riftPortalHere(p)).toBe(2);
    expect(parkAtPortal(p, 2)).toBe(p);
  });
});
