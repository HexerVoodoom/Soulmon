import { describe, it, expect } from 'vitest';
import { sanitizeAreaIntrosSeen, pendingAreaIntro, markAreaIntroSeen } from './areaIntro';
import { AREA_INTRO_COPY } from './areaIntroCopy';
import { AREAS } from '../navigation';
import { LOT_NPC_VOICE } from './areaNpcVoice';
import { LOT_NPC_ART } from '../assets/soulmon/npcs';

describe('intro por prédio', () => {
  it('cada uma das 7 áreas tem intro, com NPC (nome e busto) próprio e EN + PT', () => {
    expect(Object.keys(AREA_INTRO_COPY).sort()).toEqual([...AREAS].sort());
    for (const area of AREAS) for (const l of AREA_INTRO_COPY[area]) {
      expect(LOT_NPC_VOICE[`${area}:${l.lot}`], `${area}:${l.lot}`).toBeDefined();
      expect(LOT_NPC_ART[`${area}:${l.lot}`], `${area}:${l.lot}`).toBeTruthy();
      expect(l.en.length).toBeGreaterThan(0);
      expect(l.pt.length).toBeGreaterThan(0);
    }
  });
  it('Arena (torneio, depois arena) e Forja (Vitra, depois refúgio) têm dois NPCs; as outras, um', () => {
    expect(AREA_INTRO_COPY.arena.map(l => l.lot)).toEqual(['torneio', 'duelo']);
    expect(AREA_INTRO_COPY.forja.map(l => l.lot)).toEqual(['ferreiro', 'refugio']);
    for (const a of AREAS.filter(x => x !== 'arena' && x !== 'forja')) expect(AREA_INTRO_COPY[a]).toHaveLength(1);
  });
  it('1ª visita apresenta; o Mapa e a Home não; vista não volta', () => {
    for (const v of ['home', 'map', 'page:settings', 'area:nada']) expect(pendingAreaIntro(v, [])).toBeNull();
    expect(pendingAreaIntro('area:hall', undefined)).toBe('hall');
    const s = markAreaIntroSeen({ areaIntrosSeen: [] as string[] }, 'hall');
    expect(pendingAreaIntro('area:hall', s.areaIntrosSeen)).toBeNull();
    expect(markAreaIntroSeen(s, 'hall')).toBe(s);
  });
  it('save sem o campo (ou lixo) = nada visto: todos veem cada intro uma vez', () => {
    for (const lixo of [undefined, null, 'x', 3, {}]) expect(sanitizeAreaIntrosSeen(lixo)).toEqual([]);
    expect(sanitizeAreaIntrosSeen(['arena', 'arena', 'mercado.itens', 1])).toEqual(['arena']);
  });
});
