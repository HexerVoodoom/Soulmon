import { describe, it, expect } from 'vitest';
import { applyMail, hasPendingReward, rewardText, sumGrants, type MailItem, type MailState } from './mensageiro';
import { BETA_AVATAR_FRAME_ID } from './betaTester';
import { BETA_WIDGET_FRAME_ID, effectiveOwnedFrames, resolveWidgetFrame, widgetFramePreview, widgetFrameRows } from './widgetFrames';
import { sanitizeEntitlement } from './entitlements';
import { BETA_TESTER_MOLDURA } from './betaTesterCatalogo';
import { frameArt, frameAvailable } from './frames';

const carta: MailItem = { mid: 'global:pre-lancamento-2026-11', bodyPt: 'x', bodyEn: 'x', bits: 0, emblems: 0, kind: 'global', widgetFrame: BETA_WIDGET_FRAME_ID, avatarFrame: BETA_AVATAR_FRAME_ID };

describe('beta tester no cliente', () => {
  it('o catálogo usa o id definitivo', () => {
    expect(BETA_TESTER_MOLDURA.id).toBe(BETA_AVATAR_FRAME_ID);
  });

  it('a carta tem item a resgatar, com texto PT e EN, inclusive no total', () => {
    expect(hasPendingReward(carta)).toBe(true);
    expect(hasPendingReward({ ...carta, claimedAt: 1 })).toBe(false);
    expect(rewardText(carta, true)).toBe('Skin de widget, moldura de avatar de beta tester e acesso vitalício ao Soulmon');
    expect(rewardText(sumGrants([carta]), false)).toBe('Beta tester widget skin, avatar frame and lifetime access to Soulmon');
  });

  it('o resgate põe a moldura na posse uma vez só', () => {
    const um = applyMail<MailState>({ ownedFrames: ['loja-brasa'] }, carta);
    expect(um.ownedFrames).toEqual(['loja-brasa', BETA_AVATAR_FRAME_ID]);
    expect(applyMail(um, carta)).toBe(um);
    expect(applyMail<MailState>(um, { ...carta, mid: 'outra' }).ownedFrames).toHaveLength(2);
  });

  it('a skin do widget só vale pela posse do servidor e só aparece para quem a tem', () => {
    expect(effectiveOwnedFrames([BETA_WIDGET_FRAME_ID], [])).toEqual([]);
    const posse = effectiveOwnedFrames([], sanitizeEntitlement({ tier: 'demo', credits: 0, frames: [BETA_WIDGET_FRAME_ID] })?.frames);
    expect(resolveWidgetFrame(BETA_WIDGET_FRAME_ID, posse)).toBe(BETA_WIDGET_FRAME_ID);
    expect(widgetFrameRows(posse, '', 'pt-BR')[0]).toMatchObject({ id: BETA_WIDGET_FRAME_ID, element: 'Beta Tester', status: 'owned' });
    expect(widgetFrameRows([], '', 'pt-BR').map(r => r.id)).not.toContain(BETA_WIDGET_FRAME_ID);
  });

  it('há arte nos caminhos definitivos', () => {
    expect(frameArt(BETA_AVATAR_FRAME_ID)).toBeTruthy();
    expect(widgetFramePreview(BETA_WIDGET_FRAME_ID)).toBeTruthy();
    expect(frameAvailable(BETA_TESTER_MOLDURA, { owned: [], lifetimeTierId: 'diamante', seatIds: [] })).toBe(false);
  });
});
