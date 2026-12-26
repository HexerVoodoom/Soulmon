import { describe, it, expect } from 'vitest';
import { artFacesLeft, LEFT_FACING_LINES, DUNGEON_LINE_SPRITES } from './sprites';

describe('para onde a arte olha', () => {
  it('linhas de perfil esquerdo são declaradas; as demais olham para a direita/de frente', () => {
    expect(artFacesLeft('rookie', 'igni')).toBe(false); // 26/12/2026: linha de boss → inicial
    expect(artFacesLeft('champion', 'nautilu')).toBe(false); // D-78: aposentada → inicial de reserva (de frente)
    expect(artFacesLeft('rookie', 'kaelen')).toBe(false);
    expect(artFacesLeft('rookie', 'corvo')).toBe(true);
    expect(artFacesLeft('ultra', 'corvo')).toBe(true);
    for (const f of ['champion-power', 'ultimate-harmony', 'mega-benevolence']) expect(artFacesLeft(f, 'corvo'), f).toBe(false);
    expect(artFacesLeft('rookie', 'thalindra')).toBe(false);
    expect(artFacesLeft('champion-power')).toBe(false); // árvore do Soulmon
  });
  it('só declara linhas que existem', () => {
    for (const l of LEFT_FACING_LINES) if (l !== 'corvo') expect(DUNGEON_LINE_SPRITES[l]).toBeTruthy();
  });
});

// 14/10/2026 — auditoria dos 5 iniciais (docs/AUDITORIA-FACING-GRATUITOS.md): o Bolid (`meteoro`) olhava para a ESQUERDA;
// 20/10/2026 — os 5 sprites foram trocados pelos novos do dono (todos à direita ou de frente): a lista ficou vazia.
describe('os iniciais: para onde a arte olha', () => {
  it('nenhum inicial declara a esquerda (direita ou de frente)', async () => {
    const { artFacesLeft, STARTER_IDS, LEFT_FACING_STARTERS } = await import('./sprites');
    for (const id of STARTER_IDS) expect(artFacesLeft('rookie', id), id).toBe(false);
    expect([...LEFT_FACING_STARTERS]).toEqual([]);
  });
});

describe('spriteUrlFacesLeft (o combate lê a URL)', () => {
  it('arte de perfil esquerdo é reconhecida; direita/de frente/própria não', async () => {
    const { spriteUrlFacesLeft, getSpriteForStage } = await import('./sprites');
    expect(spriteUrlFacesLeft(DUNGEON_LINE_SPRITES.igni.rookie)).toBe(true);
    expect(spriteUrlFacesLeft(getSpriteForStage('rookie', 'meteoro'))).toBe(false);
    expect(spriteUrlFacesLeft(getSpriteForStage('rookie', 'thalindra'))).toBe(false);
    expect(spriteUrlFacesLeft(getSpriteForStage('rookie', 'nascente'))).toBe(false);
    expect(spriteUrlFacesLeft('https://cdn/sprite-gerado.png')).toBe(false);
    expect(spriteUrlFacesLeft(getSpriteForStage('rookie', 'corvo'))).toBe(true);
    expect(spriteUrlFacesLeft(getSpriteForStage('mega-power', 'corvo'))).toBe(false);
    expect(spriteUrlFacesLeft(undefined)).toBe(false);
  });
});
