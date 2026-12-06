// @vitest-environment jsdom
/** Retratos redondos (29/11/2026): todo avatar com moldura é recortado em círculo, com medalhão grosso. */
import { describe, it, expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { installDomGlobals } from '../../test/renderEnv';
import { RetratoRedondo } from './RetratoRedondo';
import { AvatarFrame } from './AvatarFrame';
import { ChatPanel } from '../ChatPanel';
import { FRAMES, FRAME_ROUND_ART, FRAME_ROUND_ART_CANVAS, FRAME_ROUND_ART_OPENING, frameById } from '../../utils/frames';

installDomGlobals();
afterEach(cleanup);

const clip = (c: Element) => c.querySelector<HTMLElement>('[data-avatar-clip]')!;

describe('retrato redondo', () => {
  it('moldura com arte redonda: recorte circular e imagem pela geometria 256/176', () => {
    const { container } = render(<RetratoRedondo frameId="rank-ouro" size={64}><img alt="" src="x.png" /></RetratoRedondo>);
    expect(clip(container).style.borderRadius).toBe('50%');
    expect(clip(container).style.overflow).toBe('hidden');
    const art = container.querySelector<HTMLImageElement>('[data-avatar-frame="rank-ouro"] > img')!;
    expect(art.getAttribute('src')).toBe(FRAME_ROUND_ART['rank-ouro']);
    expect(art.width).toBe(Math.round(64 * (FRAME_ROUND_ART_CANVAS / FRAME_ROUND_ART_OPENING) * 0.94));
  });
  it('básica e id desconhecido: anel grosso redondo de CSS', () => {
    const { container } = render(<RetratoRedondo frameId="nao-existe" size={48} />);
    const f = container.querySelector<HTMLElement>('[data-avatar-frame="basico"]')!;
    expect(f.style.borderRadius).toBe('50%');
    expect(parseInt(f.style.outline.match(/(\d+)px/)![1], 10)).toBeGreaterThanOrEqual(4);
  });
  it('moldura sem nenhuma arte (placeholder): medalhão redondo, mais grosso que 3 px', () => {
    const sem = { ...frameById('basico')!, id: 'sem-arte', origin: 'event' as const };
    const { container } = render(<AvatarFrame frame={sem} size={48}><span /></AvatarFrame>);
    const f = container.querySelector<HTMLElement>('[data-avatar-frame="sem-arte"]')!;
    expect(f.style.borderRadius).toBe('50%');
    expect(parseInt(f.style.outline.match(/(\d+)px/)![1], 10)).toBeGreaterThanOrEqual(5);
  });
  it('toda moldura do catálogo base (fora a básica) tem arte redonda', () => {
    const faltam = FRAMES.filter(f => f.id !== 'basico' && !FRAME_ROUND_ART[f.id]).map(f => f.id);
    expect(faltam).toEqual([]);
  });
  it('chat em tela cheia: o Soulmon vira retrato redondo com a moldura equipada', () => {
    render(<ChatPanel modo="cheia" msgs={[]} petName="Bo" spriteSrc="x.png" frameId="rank-prata" isPt carregando={false}
      onFechar={() => {}} onMaximizar={() => {}} onRestaurar={() => {}} slotRef={{ current: null }} />);
    expect(document.querySelector('[data-avatar-frame="rank-prata"] [data-chat-sprite]')).not.toBeNull();
  });
});
